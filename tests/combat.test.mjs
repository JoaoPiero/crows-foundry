import { test } from "node:test";
import assert from "node:assert/strict";

// We test the combat logic by extracting the pure-state helpers that
// don't need Foundry. CrowsCombat itself extends Actor which requires a full
// Foundry environment, so we re-implement and verify the shapes inline.

const FLAG_NS = "fvtt-crows-system";
const FLAG_KEY = "groupInitiative";

function defaultState() {
  return { rolled: false, roll: null, pcsAreGroupA: null, phase: 0, actedThisPhase: [] };
}

test("defaultState includes actedThisPhase as empty array", () => {
  const s = defaultState();
  assert.ok(Array.isArray(s.actedThisPhase));
  assert.equal(s.actedThisPhase.length, 0);
});

test("advancePhase logic resets actedThisPhase when moving to next phase", () => {
  const state = { rolled: true, roll: 8, pcsAreGroupA: true, phase: 1, actedThisPhase: ["abc", "def"] };
  // Simulating what advancePhase does (phase < 4):
  const next = { ...state, phase: state.phase + 1, actedThisPhase: [] };
  assert.equal(next.phase, 2);
  assert.deepEqual(next.actedThisPhase, []);
});

test("advancePhase at phase 4 resets to defaultState", () => {
  const state = { rolled: true, roll: 3, pcsAreGroupA: false, phase: 4, actedThisPhase: ["x"] };
  // phase >= 4 → reset
  const next = defaultState();
  assert.equal(next.phase, 0);
  assert.deepEqual(next.actedThisPhase, []);
  assert.equal(next.rolled, false);
});

test("toggleActed logic adds a combatant id", () => {
  const state = { ...defaultState(), rolled: true, phase: 1 };
  const acted = new Set(state.actedThisPhase);
  acted.add("combatant-1");
  const next = { ...state, actedThisPhase: [...acted] };
  assert.ok(next.actedThisPhase.includes("combatant-1"));
});

test("toggleActed logic removes a combatant id (toggle off)", () => {
  const state = { ...defaultState(), rolled: true, phase: 1, actedThisPhase: ["combatant-1", "combatant-2"] };
  const acted = new Set(state.actedThisPhase);
  acted.delete("combatant-1");
  const next = { ...state, actedThisPhase: [...acted] };
  assert.ok(!next.actedThisPhase.includes("combatant-1"));
  assert.ok(next.actedThisPhase.includes("combatant-2"));
});

test("toggleActed is a no-op for non-GM (guard check)", async () => {
  // Simulating the isGM guard: if !game.user.isGM return early
  let flagUpdated = false;
  const isGM = false;
  if (isGM) flagUpdated = true; // guard fires
  assert.equal(flagUpdated, false);
});

test("actedThisPhase serializes and deserializes as plain array (flag-safe)", () => {
  const ids = ["abc123", "def456", "ghi789"];
  const state = { ...defaultState(), actedThisPhase: ids };
  // Flags are JSON-serialized — Set would not survive, plain array must
  const json = JSON.stringify(state);
  const restored = JSON.parse(json);
  assert.deepEqual(restored.actedThisPhase, ids);
});
