/** Playtest 3: expertise is training; Effort is the shared, spendable resource. */
export function effortMaximumForXP(xp = 0) {
  return xp >= 30000 ? 5 : xp >= 5000 ? 4 : xp >= 1250 ? 3 : 2;
}

export function migrateExpertiseTraining(source, { partial = false } = {}) {
  for (const [key, legacy] of Object.entries(source.skills ?? {})) {
    source.expertises ??= {};
    source.expertises[key] ??= { trained: Number(legacy) > 0 };
  }
  for (const [key, entry] of Object.entries(source.expertises ?? {})) {
    if (typeof entry === "number") source.expertises[key] = { trained: entry > 0 };
    else if (entry && entry.trained === undefined && (!partial || "max" in entry || "value" in entry))
      entry.trained = Number(entry.max) > 0 || Number(entry.value) > 0;
  }
  if (!partial && !source.effort) {
    const max = effortMaximumForXP(source.totalXP);
    source.effort = { value: max, max, epoch: 0, revision: 0, bonuses: [] };
  }
  return source;
}

export function expertiseChoices(actor) {
  return actor?.type === "monster"
    ? (actor.system.customExpertises ?? []).map(entry => [entry.id, entry])
    : Object.entries(actor?.system.expertises ?? {});
}

export function hasExpertise(actor, key) {
  const entry = expertiseChoices(actor).find(([id]) => id === key)?.[1];
  if (!entry) return false;
  return actor.type === "monster" || entry.trained === true
    || (actor.system.effort?.bonuses ?? []).some(bonus => bonus.expertise === key);
}

export function effortSources(actor, key) {
  if (!hasExpertise(actor, key)) return [];
  const effort = actor.system.effort;
  if (!effort) return [];
  return [
    ...(effort.bonuses ?? []).filter(b => !b.expertise || b.expertise === key),
    { id: "base", label: "Shared Effort", value: effort.value }
  ].filter(source => source.value > 0);
}

export function effortSnapshot(actor) { return JSON.stringify(actor.system.effort); }
const copy = actor => JSON.parse(JSON.stringify(actor.system.effort));
const whole = value => Number.isSafeInteger(value) && value >= 0;

/** Compute before committing so uncertain chat actions retain their exact intended receipt. */
export function effortSpendPlan(actor, key, sourceId = "base") {
  const source = effortSources(actor, key).find(source => source.id === sourceId);
  if (!source) throw new Error("No Effort is available for this expertise.");
  const effort = copy(actor);
  const pool = sourceId === "base" ? effort : effort.bonuses.find(b => b.id === sourceId);
  pool.value--;
  effort.revision++;
  return { effort, remaining: pool.value, receipt: { sourceId, epoch: effort.epoch } };
}

export async function spendEffort(actor, key, sourceId = "base") {
  const result = effortSpendPlan(actor, key, sourceId);
  await actor.update({ "system.effort": result.effort });
  return { success: true, remaining: result.remaining, receipt: result.receipt };
}

export async function refundEffort(actor, receipt) {
  const effort = copy(actor);
  if (!receipt || receipt.epoch !== effort.epoch)
    throw new Error("Effort was rested or edited since this spend. The Ref must correct this older result manually.");
  const pool = receipt.sourceId === "base" ? effort : effort.bonuses.find(b => b.id === receipt.sourceId);
  if (!pool) throw new Error("The original bonus Effort has expired. The Ref must correct this older result manually.");
  if (receipt.sourceId === "base" && pool.value >= effort.max) throw new Error("The Effort pool is already full. The Ref must review this refund.");
  pool.value++;
  effort.revision++;
  await actor.update({ "system.effort": effort });
  return { remaining: pool.value };
}

/** Only Effort bookkeeping: other rest benefits and prerequisites remain with the table. */
export function restEffortPlan(actor, { inMiasma = false, goodNight = false } = {}, bonusId) {
  const effort = copy(actor);
  if (!inMiasma) effort.value = effort.max;
  effort.bonuses = goodNight ? [{ id: bonusId, label: "Good Night’s Rest", value: 1, expertise: "" }] : [];
  effort.epoch++;
  effort.revision++;
  return effort;
}

export function editEffortPlan(actor, draft) {
  if (!draft || !whole(draft.value) || !whole(draft.max) || draft.value > draft.max || !Array.isArray(draft.bonuses))
    throw new Error("Enter whole-number Effort between zero and the maximum. Use bonus Effort for temporary grants.");
  const keys = new Set(expertiseChoices(actor).map(([key]) => key));
  const ids = new Set(["base"]);
  const bonuses = draft.bonuses.map(bonus => {
    if (typeof bonus.id !== "string" || !bonus.id || ids.has(bonus.id) || !whole(bonus.value)
      || typeof bonus.label !== "string" || !bonus.label.trim() || typeof bonus.expertise !== "string"
      || (bonus.expertise && !keys.has(bonus.expertise))) throw new Error("Check the bonus Effort name, amount, and expertise.");
    ids.add(bonus.id);
    return { id: bonus.id, label: bonus.label.trim(), value: bonus.value, expertise: bonus.expertise };
  });
  return { value: draft.value, max: draft.max, bonuses, epoch: actor.system.effort.epoch + 1,
    revision: actor.system.effort.revision + 1 };
}
