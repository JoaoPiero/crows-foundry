import { test } from "node:test";
import assert from "node:assert/strict";

function isProneLike(statuses) {
  return statuses.has("prone") || statuses.has("unconscious");
}

function suggestCircumstance(rangeStr, isProne) {
  if (!isProne) return "standard";
  if (/^melee/i.test(rangeStr)) return "edge";
  if (/^ranged/i.test(rangeStr)) return "bane";
  return "standard";
}

test("prone target + melee → edge", () => {
  assert.equal(suggestCircumstance("Melee 1", true), "edge");
});

test("prone target + ranged → bane", () => {
  assert.equal(suggestCircumstance("Ranged 10", true), "bane");
});

test("not prone → standard", () => {
  assert.equal(suggestCircumstance("Melee 1", false), "standard");
  assert.equal(suggestCircumstance("Ranged 5", false), "standard");
});

test("unconscious is also prone-like", () => {
  const statuses = new Set(["unconscious"]);
  assert.ok(isProneLike(statuses));
});

test("range string case-insensitive", () => {
  assert.equal(suggestCircumstance("MELEE 2", true), "edge");
  assert.equal(suggestCircumstance("RANGED 5", true), "bane");
});

test("no range string → standard (not melee/ranged)", () => {
  assert.equal(suggestCircumstance("", true), "standard");
});

test("prone with non-melee/ranged range → standard", () => {
  assert.equal(suggestCircumstance("Area 3", true), "standard");
});
