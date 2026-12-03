import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { weakenedPenalty, conditionCircumstance, isAutoDoomCondition } from "../module/power-roll.mjs";

describe("weakenedPenalty", () => {
  it("returns -2 when isWeakened is true", () => {
    assert.equal(weakenedPenalty({ system: { isWeakened: true } }), -2);
  });

  it("returns 0 when isWeakened is false", () => {
    assert.equal(weakenedPenalty({ system: { isWeakened: false } }), 0);
  });

  it("returns 0 for null actor", () => {
    assert.equal(weakenedPenalty(null), 0);
  });

  it("returns 0 for undefined actor", () => {
    assert.equal(weakenedPenalty(undefined), 0);
  });

  it("returns 0 when isWeakened is undefined (monsters)", () => {
    assert.equal(weakenedPenalty({ system: {} }), 0);
  });
});

describe("conditionCircumstance", () => {
  it("no actor → unchanged", () => {
    assert.equal(conditionCircumstance(null, "standard"), "standard");
  });

  it("actor not prone → unchanged", () => {
    assert.equal(conditionCircumstance({ statuses: new Set() }, "standard"), "standard");
  });

  it("prone shifts standard → bane", () => {
    assert.equal(conditionCircumstance({ statuses: new Set(["prone"]) }, "standard"), "bane");
  });

  it("unconscious shifts standard → bane", () => {
    assert.equal(conditionCircumstance({ statuses: new Set(["unconscious"]) }, "standard"), "bane");
  });

  it("prone shifts edge → standard", () => {
    assert.equal(conditionCircumstance({ statuses: new Set(["prone"]) }, "edge"), "standard");
  });

  it("prone on double-bane → stays double-bane", () => {
    assert.equal(conditionCircumstance({ statuses: new Set(["prone"]) }, "double-bane"), "double-bane");
  });
});

describe("isAutoDoomCondition", () => {
  it("not unconscious → false", () => {
    assert.equal(isAutoDoomCondition({ statuses: new Set() }, "strength"), false);
  });

  it("unconscious + strength → true", () => {
    assert.equal(isAutoDoomCondition({ statuses: new Set(["unconscious"]) }, "strength"), true);
  });

  it("unconscious + agility → true", () => {
    assert.equal(isAutoDoomCondition({ statuses: new Set(["unconscious"]) }, "agility"), true);
  });

  it("unconscious + mind → false", () => {
    assert.equal(isAutoDoomCondition({ statuses: new Set(["unconscious"]) }, "mind"), false);
  });

  it("null actor → false", () => {
    assert.equal(isAutoDoomCondition(null, "strength"), false);
  });
});
