#!/usr/bin/env python3
"""
crow_agent.py — Two-agent coder for the Crows Foundry project.

Analyst (claude-opus-4-5) explores the codebase and designs a plan.
Executor (claude-sonnet-4-5) implements the plan and runs tests.
Analyst reviews the result and iterates if needed.

Usage:
    python tools/crow_agent.py "implement a doom tracker for PT3"

Requires ANTHROPIC_API_KEY in environment.
"""

import anthropic
import glob as gl
import json
import re
import subprocess
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).parent.parent.resolve()
client = anthropic.Anthropic()


# ── Path safety ──────────────────────────────────────────────────────────────

def _safe_path(raw: str) -> Path:
    p = (PROJECT_ROOT / raw).resolve()
    if not p.is_relative_to(PROJECT_ROOT):
        raise ValueError(f"Path escapes project root: {raw!r}")
    return p


# ── Tool implementations ─────────────────────────────────────────────────────

def impl_read_file(path: str) -> str:
    p = _safe_path(path)
    if not p.exists():
        return f"File not found: {path}"
    size = p.stat().st_size
    if size > 200_000:
        return f"File too large ({size} bytes): {path}"
    return p.read_text(encoding="utf-8", errors="replace")


def impl_list_files(path: str = ".", pattern: str = "**/*.mjs") -> str:
    base = _safe_path(path)
    if not base.is_dir():
        return f"Not a directory: {path}"
    files = sorted(f for f in base.glob(pattern) if f.is_file())
    lines = [str(f.relative_to(PROJECT_ROOT)) for f in files]
    return "\n".join(lines[:500]) or "(empty)"


def impl_grep(pattern: str, path: str = ".", glob_pat: str = "**/*.mjs") -> str:
    rx = re.compile(pattern, re.IGNORECASE)
    base = _safe_path(path)
    hits = []
    for f in sorted(base.glob(glob_pat)):
        if not f.is_file():
            continue
        try:
            text = f.read_text(encoding="utf-8", errors="replace")
        except Exception:
            continue
        for i, line in enumerate(text.splitlines(), 1):
            if rx.search(line):
                hits.append(f"{f.relative_to(PROJECT_ROOT)}:{i}: {line.rstrip()}")
    return "\n".join(hits[:300]) or "(no matches)"


def impl_write_file(path: str, content: str) -> str:
    p = _safe_path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(content, encoding="utf-8")
    return f"Written {path} ({len(content):,} chars)"


def impl_run_tests(test_glob: str = "tests/*.test.mjs") -> str:
    matches = sorted(gl.glob(str(PROJECT_ROOT / test_glob)))
    if not matches:
        return f"No test files matched: {test_glob}"
    cmd = ["node", "--test"] + matches
    try:
        r = subprocess.run(cmd, cwd=str(PROJECT_ROOT), capture_output=True, text=True, timeout=60)
        out = r.stdout + r.stderr
        return out[-8000:] if len(out) > 8000 else out
    except subprocess.TimeoutExpired:
        return "Tests timed out after 60s."
    except Exception as e:
        return f"Error running tests: {e}"


# ── Tool schemas ──────────────────────────────────────────────────────────────

_READ_FILE = {
    "name": "read_file",
    "description": "Read a project file. path is relative to project root.",
    "input_schema": {"type": "object", "properties": {"path": {"type": "string"}}, "required": ["path"]},
}

_LIST_FILES = {
    "name": "list_files",
    "description": "List files matching a glob. Both path and pattern are relative to project root.",
    "input_schema": {
        "type": "object",
        "properties": {
            "path":    {"type": "string", "default": "."},
            "pattern": {"type": "string", "default": "**/*.mjs"},
        },
    },
}

_GREP = {
    "name": "grep",
    "description": "Search file contents with a regex. Returns file:line matches.",
    "input_schema": {
        "type": "object",
        "properties": {
            "pattern":  {"type": "string"},
            "path":     {"type": "string", "default": "."},
            "glob_pat": {"type": "string", "default": "**/*.mjs"},
        },
        "required": ["pattern"],
    },
}

_WRITE_FILE = {
    "name": "write_file",
    "description": "Create or overwrite a project file.",
    "input_schema": {
        "type": "object",
        "properties": {
            "path":    {"type": "string"},
            "content": {"type": "string"},
        },
        "required": ["path", "content"],
    },
}

_RUN_TESTS = {
    "name": "run_tests",
    "description": "Run node --test on files matching test_glob (relative to project root).",
    "input_schema": {
        "type": "object",
        "properties": {"test_glob": {"type": "string", "default": "tests/*.test.mjs"}},
    },
}

_EXECUTE_PLAN = {
    "name": "execute_plan",
    "description": (
        "Delegate an implementation plan to the executor agent. "
        "The executor reads existing files, writes code, and runs tests. "
        "Returns the executor's final report. Call again with corrections if needed."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "plan": {
                "type": "string",
                "description": (
                    "Full implementation plan: which files to create/modify, "
                    "code patterns to follow, what tests to write and run."
                ),
            }
        },
        "required": ["plan"],
    },
}

ANALYST_TOOLS  = [_READ_FILE, _LIST_FILES, _GREP, _EXECUTE_PLAN]
EXECUTOR_TOOLS = [_READ_FILE, _LIST_FILES, _GREP, _WRITE_FILE, _RUN_TESTS]


# ── Tool dispatch ─────────────────────────────────────────────────────────────

def _dispatch(name: str, inp: dict, allowed_tools: list) -> str:
    allowed = {t["name"] for t in allowed_tools}
    if name not in allowed:
        return f"Tool {name!r} not available in this agent."
    try:
        if name == "read_file":   return impl_read_file(inp["path"])
        if name == "list_files":  return impl_list_files(inp.get("path", "."), inp.get("pattern", "**/*.mjs"))
        if name == "grep":        return impl_grep(inp["pattern"], inp.get("path", "."), inp.get("glob_pat", "**/*.mjs"))
        if name == "write_file":  return impl_write_file(inp["path"], inp["content"])
        if name == "run_tests":   return impl_run_tests(inp.get("test_glob", "tests/*.test.mjs"))
        return f"Unknown tool: {name}"
    except Exception as e:
        return f"Tool error in {name!r}: {e}"


# ── Executor agent (B) ────────────────────────────────────────────────────────

EXECUTOR_SYSTEM = f"""You are a code implementation agent for the Crows Foundry project.
Project: Foundry VTT v13 system for PT3 (MCDM Crows/Cornath RPG).
Project root: {PROJECT_ROOT}

Key files:
- crows.mjs            — entry point; Hooks.on("init"), Hooks.on("ready"), game.crows API
- module/combat.mjs    — CrowsCombat; phase state in combat flags
- module/apps/         — ApplicationV1 singletons (oracle, bestiary, travel-helper, etc.)
- templates/           — Handlebars templates
- styles/crows.css     — CSS; uses CSS variables for theming
- tests/               — node:test tests (run with: node --test tests/<name>.test.mjs)

Rules:
1. Read existing similar files BEFORE writing — match existing patterns exactly.
2. Write minimal, clean code. No extra comments beyond non-obvious WHY.
3. After implementing, run the relevant tests. Fix failures before reporting done.
4. Report what files were created/modified and final test results.
"""

def run_executor(plan: str) -> str:
    _log("executor", "starting")
    messages = [{"role": "user", "content": f"Implement this plan:\n\n{plan}"}]

    while True:
        resp = client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=8192,
            system=EXECUTOR_SYSTEM,
            tools=EXECUTOR_TOOLS,
            messages=messages,
        )

        _log_content("executor", resp.content)

        if resp.stop_reason == "end_turn":
            return "\n".join(b.text for b in resp.content if hasattr(b, "text"))

        if resp.stop_reason == "tool_use":
            messages.append({"role": "assistant", "content": resp.content})
            results = []
            for block in resp.content:
                if block.type != "tool_use":
                    continue
                _log("executor", f"→ {block.name}({_fmt_keys(block.input)})")
                result = _dispatch(block.name, block.input, EXECUTOR_TOOLS)
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": result})
            messages.append({"role": "user", "content": results})
            continue

        return f"[executor stopped: {resp.stop_reason}]"


# ── Analyst agent (A) ─────────────────────────────────────────────────────────

ANALYST_SYSTEM = f"""You are a senior architect for the Crows Foundry project.
Project: Foundry VTT v13 system for PT3 (MCDM Crows/Cornath RPG).
Project root: {PROJECT_ROOT}

Your job:
1. Explore the codebase thoroughly — read relevant files, grep for patterns.
2. Design a detailed implementation plan that includes:
   - Files to create or modify (with paths relative to project root)
   - Code patterns to follow (reference existing files)
   - Test file name and specific assertions to verify behavior
3. Call execute_plan with the full plan.
4. Review the executor's report. If tests failed or something is missing, call execute_plan again with a correction.
5. Once satisfied, summarize what was implemented.

Be thorough in exploration. The executor has no memory of your analysis.
"""

def run_analyst(task: str) -> str:
    _log("analyst", f"task: {task}")
    messages = [{"role": "user", "content": task}]

    while True:
        resp = client.messages.create(
            model="claude-opus-4-5",
            max_tokens=8192,
            system=ANALYST_SYSTEM,
            tools=ANALYST_TOOLS,
            messages=messages,
        )

        _log_content("analyst", resp.content)

        if resp.stop_reason == "end_turn":
            return "\n".join(b.text for b in resp.content if hasattr(b, "text"))

        if resp.stop_reason == "tool_use":
            messages.append({"role": "assistant", "content": resp.content})
            results = []
            for block in resp.content:
                if block.type != "tool_use":
                    continue
                if block.name == "execute_plan":
                    _log("analyst", "→ delegating to executor")
                    result = run_executor(block.input["plan"])
                    _log("analyst", "← executor done")
                else:
                    _log("analyst", f"→ {block.name}({_fmt_keys(block.input)})")
                    result = _dispatch(block.name, block.input, ANALYST_TOOLS)
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": result})
            messages.append({"role": "user", "content": results})
            continue

        return f"[analyst stopped: {resp.stop_reason}]"


# ── Logging helpers ───────────────────────────────────────────────────────────

def _log(agent: str, msg: str):
    prefix = "[analyst]" if agent == "analyst" else "  [executor]"
    print(f"{prefix} {msg}", flush=True)

def _log_content(agent: str, content):
    for block in content:
        if hasattr(block, "text") and block.text.strip():
            snippet = block.text.strip().replace("\n", " ")[:200]
            _log(agent, snippet)

def _fmt_keys(inp: dict) -> str:
    keys = list(inp.keys())
    if "path" in inp:
        return f"path={inp['path']!r}"
    if "pattern" in inp:
        return f"pattern={inp['pattern']!r}"
    return ", ".join(keys)


# ── Entry point ───────────────────────────────────────────────────────────────

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python tools/crow_agent.py \"<task description>\"")
        sys.exit(1)

    task = " ".join(sys.argv[1:])
    print(f"Project root: {PROJECT_ROOT}\n")

    final = run_analyst(task)
    print("\n─── Final report ───────────────────────────────────────")
    print(final)
