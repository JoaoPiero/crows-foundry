import { test } from "node:test";
import assert from "node:assert/strict";

const PHASES = [
  null,
  { groupA: true,  fast: true,  label: "Phase 1 — {groupA} Fast Turns" },
  { groupA: false, fast: true,  label: "Phase 2 — {groupB} Fast Turns" },
  { groupA: true,  fast: false, label: "Phase 3 — {groupA} Slow Turns" },
  { groupA: false, fast: false, label: "Phase 4 — {groupB} Slow Turns" },
];

function resolvePhaseLabel(phaseNum, pcsAreGroupA) {
  const info = PHASES[phaseNum];
  const groupA = pcsAreGroupA ? "PCs & Allies" : "Enemies";
  const groupB = pcsAreGroupA ? "Enemies" : "PCs & Allies";
  return info.label.replace("{groupA}", groupA).replace("{groupB}", groupB);
}

test("phase 1 pcsAreGroupA=true → PCs fast", () => {
  assert.equal(resolvePhaseLabel(1, true), "Phase 1 — PCs & Allies Fast Turns");
});
test("phase 2 pcsAreGroupA=true → Enemies fast", () => {
  assert.equal(resolvePhaseLabel(2, true), "Phase 2 — Enemies Fast Turns");
});
test("phase 3 pcsAreGroupA=false → Enemies slow", () => {
  assert.equal(resolvePhaseLabel(3, false), "Phase 3 — Enemies Slow Turns");
});
test("phase 4 pcsAreGroupA=false → PCs slow", () => {
  assert.equal(resolvePhaseLabel(4, false), "Phase 4 — PCs & Allies Slow Turns");
});
