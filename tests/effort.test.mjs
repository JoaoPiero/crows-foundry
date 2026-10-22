import { test } from "node:test";
import assert from "node:assert/strict";
import { migrateExpertiseTraining, effortMaximumForXP, hasExpertise, effortSources,
  spendEffort, refundEffort, restEffortPlan, editEffortPlan } from "../module/effort.mjs";
import { renderEffortPanel } from "../module/apps/effort-dialog.mjs";

function actor() {
  return { type: "crow", system: { expertises: { athletics: { trained: true }, magicLore: { trained: false } },
    effort: { value: 2, max: 2, epoch: 0, revision: 0, bonuses: [] } },
    async update(data) { this.system.effort = structuredClone(data["system.effort"]); } };
}

test("migration preserves depleted training, explicit v3 choices, and legacy skills without summing old uses", () => {
  const source = { totalXP: 5000, skills: { stealth: 1 }, expertises: {
    athletics: { value: 0, max: 2 }, magicLore: { value: 0, max: 0 }, alchemy: 1,
    endurance: { trained: false, value: 2, max: 2 }
  } };
  migrateExpertiseTraining(source);
  assert.equal(source.expertises.athletics.trained, true);
  assert.equal(source.expertises.magicLore.trained, false);
  assert.equal(source.expertises.alchemy.trained, true);
  assert.equal(source.expertises.stealth.trained, true);
  assert.equal(source.expertises.endurance.trained, false);
  assert.equal(source.effort.max, 4);
  source.effort.value = 0;
  assert.equal(migrateExpertiseTraining(source).effort.value, 0, "Loading again must not refill Effort");
});

test("level table thresholds match v3, including levels 4, 7, and 10", () => {
  for (const [xp, expected] of [[0, 2], [1249, 2], [1250, 3], [4999, 3], [5000, 4], [29999, 4], [30000, 5], [60000, 5]])
    assert.equal(effortMaximumForXP(xp), expected);
});

test("partial document updates cannot refill Effort or reset unrelated training", () => {
  for (const update of [{ stamina: { value: 5 } }, { totalXP: 5000 }, { expertises: { athletics: { trained: false } } }]) {
    const original = structuredClone(update);
    assert.deepEqual(migrateExpertiseTraining(update, { partial: true }), original);
  }
});

test("Lore Book Effort grants training, is restricted, and persists as knowledge after spending", async () => {
  const crow = actor();
  crow.system.effort.bonuses = [{ id: "lore", label: "Lore Book", value: 1, expertise: "magicLore" }];
  assert.equal(hasExpertise(crow, "magicLore"), true);
  assert.deepEqual(effortSources(crow, "athletics").map(s => s.id), ["base"]);
  await assert.rejects(spendEffort(crow, "athletics", "lore"), /No Effort/);
  const spent = await spendEffort(crow, "magicLore", "lore");
  assert.equal(crow.system.effort.value, 2);
  assert.equal(crow.system.effort.bonuses[0].value, 0);
  assert.equal(hasExpertise(crow, "magicLore"), true);
  await spendEffort(crow, "magicLore");
  assert.equal(crow.system.effort.value, 1);
  await refundEffort(crow, spent.receipt);
  assert.equal(crow.system.effort.bonuses[0].value, 1);
  assert.equal(crow.system.effort.value, 1);
});

test("unrestricted gifts can exceed maximum but do not grant untrained expertise", async () => {
  const crow = actor();
  crow.system.effort.bonuses = [{ id: "gift", label: "Mind Gift", value: 6, expertise: "" }];
  await assert.rejects(spendEffort(crow, "magicLore", "gift"), /No Effort/);
  await spendEffort(crow, "athletics", "gift");
  assert.equal(crow.system.effort.bonuses[0].value, 5);
  assert.equal(crow.system.effort.value, 2);
});

test("rest clears previous grants, recovers only outside Miasma, and can give Good Night’s Rest in either location", () => {
  for (const inMiasma of [true, false]) for (const goodNight of [true, false]) {
    const crow = actor();
    crow.system.effort.value = 0;
    crow.system.effort.bonuses = [{ id: "lore", label: "Lore Book", value: 2, expertise: "magicLore" }];
    crow.system.effort = restEffortPlan(crow, { inMiasma, goodNight }, "new-rest");
    assert.equal(crow.system.effort.value, inMiasma ? 0 : 2);
    assert.equal(crow.system.effort.bonuses.length, goodNight ? 1 : 0);
    if (goodNight) assert.equal(crow.system.effort.bonuses[0].value, 1);
    assert.equal(hasExpertise(crow, "magicLore"), false);
    assert.equal(crow.system.effort.epoch, 1);
  }
});

test("rest, manual corrections, or an expired grant prevent stale refunds; full normal pools cannot overfill", async () => {
  for (const change of ["rest", "edit", "expired", "full"]) {
    const crow = actor();
    crow.system.effort.bonuses = [{ id: "gift", label: "Mind Gift", value: 1, expertise: "" }];
    const result = await spendEffort(crow, "athletics", change === "expired" ? "gift" : "base");
    if (change === "rest") crow.system.effort = restEffortPlan(crow);
    if (change === "edit") crow.system.effort = editEffortPlan(crow, crow.system.effort);
    if (change === "expired") crow.system.effort.bonuses = [];
    if (change === "full") crow.system.effort.value = crow.system.effort.max;
    const before = structuredClone(crow.system.effort);
    await assert.rejects(refundEffort(crow, result.receipt), /Ref/);
    assert.deepEqual(crow.system.effort, before);
  }
});

test("bonus validation rejects duplicate IDs, invalid quantities, and unknown restrictions", () => {
  const crow = actor(), valid = { id: "lore", label: "Lore", value: 1, expertise: "magicLore" };
  for (const bonuses of [[{ ...valid, value: -1 }], [{ ...valid, id: "base" }], [valid, valid],
    [{ ...valid, expertise: "missing" }], [{ ...valid, value: 0.5 }], [{ ...valid, label: " " }]])
    assert.throws(() => editEffortPlan(crow, { value: 2, max: 2, bonuses }));
  assert.throws(() => editEffortPlan(crow, { value: 3, max: 2, bonuses: [] }));
});

test("sheet Effort display distinguishes bonus sources and escapes their names", () => {
  const crow = actor();
  crow.system.effort.bonuses = [{ id: "x", label: "<script>bad()</script>", value: 1, expertise: "magicLore" }];
  const html = renderEffortPanel(crow, false);
  assert.match(html, /Effort: 2 \/ 2/);
  assert.match(html, /Magic Lore only; temporarily trained/);
  assert.doesNotMatch(html, /<script>|data-effort-action/);
});
