/** Completed-rest recovery. Food, eligibility, activities and special bonuses are manual. */
import { restEffortPlan } from "./effort.mjs";
import { woundCapacity, woundMap, woundUpdate } from "./equipment-rules.mjs";

const whole = value => Number.isSafeInteger(value) && value >= 0;
const itemsOf = actor => Array.from(actor.items?.values?.() ?? actor.items?.contents ?? []);
const carried = location => /^(?:hand[12]|(?:backpack|slot|belt|magic)[1-9]\d*|head|neck|waist|gloves|ring|boots)$/.test(location ?? "");

export function restEquipment(actor) {
  return itemsOf(actor).filter(item => {
    const system = item.system ?? {}, pool = system.consumable ?? {};
    // The printed recharge rule takes precedence over the legacy combined trigger field.
    const rule = /\b(?:rest|refuel|useless)\b/i.test(pool.usageDice ?? "") ? pool.usageDice : pool.udTrigger;
    return item.type === "equipment" && carried(system.location) && (system.quantity ?? 1) > 0
      && /\brest\b/i.test(rule ?? "") && whole(pool.maxUD) && pool.maxUD > 0
      && whole(pool.currentUD ?? pool.maxUD);
  }).map(item => ({ id: item.id ?? item._id, name: item.name, location: item.system.location,
    current: item.system.consumable.currentUD ?? item.system.consumable.maxUD,
    max: item.system.consumable.maxUD })).sort((a, b) => a.id.localeCompare(b.id));
}

export function restState(actor) {
  const capacity = woundCapacity(actor), wounds = woundMap(actor);
  return { type: actor.type, stamina: { value: actor.system.stamina?.value, max: actor.system.stamina?.max },
    effort: JSON.parse(JSON.stringify(actor.system.effort)), capacity,
    wounds: Array.from({ length: capacity }, (_, i) => i + 1).filter(n => wounds[`slot${n}`]),
    cruelty: actor.type === "crow" ? actor.system.cruelty ?? 0 : null, equipment: restEquipment(actor) };
}

export function restSnapshot(actor) { return JSON.stringify(restState(actor)); }

export function restPlan(actor, options) {
  const state = restState(actor);
  if (!["crow", "monster"].includes(actor.type) || !whole(state.stamina.max)) throw new Error("This actor cannot use Rest.");
  if (!options || typeof options.inMiasma !== "boolean" || typeof options.clearCruelty !== "boolean"
    || !Array.isArray(options.wounds) || !Array.isArray(options.rechargeItems)) throw new Error("Choose valid rest options.");
  if (new Set(options.wounds).size !== options.wounds.length || options.wounds.some(n => !state.wounds.includes(n)))
    throw new Error("Choose only currently wounded slots.");
  const gear = state.equipment.filter(item => item.current < item.max);
  if (new Set(options.rechargeItems).size !== options.rechargeItems.length
    || options.rechargeItems.some(id => !gear.some(item => item.id === id))) throw new Error("Choose only carried gear that recharges on rest.");
  if (options.clearCruelty && (actor.type !== "crow" || options.inMiasma))
    throw new Error("Cruelty can only be cleared here when resting outside Miasma.");
  const actorUpdates = { "system.stamina.value": state.stamina.max,
    "system.effort": restEffortPlan(actor, { inMiasma: options.inMiasma }) };
  if (options.wounds.length) {
    const map = woundMap(actor);
    for (const n of options.wounds) map[`slot${n}`] = false;
    Object.assign(actorUpdates, woundUpdate(actor, map));
  }
  if (options.clearCruelty) actorUpdates["system.cruelty"] = 0;
  const itemUpdates = gear.filter(item => options.rechargeItems.includes(item.id))
    .map(item => ({ _id: item.id, "system.consumable.currentUD": item.max }));
  return { actorUpdates, itemUpdates };
}

/** Called only by the resource coordinator after ownership checks. */
export async function applyRest(actor, request) {
  if (request.snapshot !== restSnapshot(actor)) throw new Error("The character or gear changed. Reopen Rest before trying again.");
  const plan = restPlan(actor, request.options);
  try {
    // Commit the Effort epoch first so a repeated request cannot reapply the rest after an item-write failure.
    await actor.update(plan.actorUpdates);
    if (plan.itemUpdates.length) await actor.updateEmbeddedDocuments("Item", plan.itemUpdates);
  } catch (error) {
    throw new Error(`Rest could not be fully confirmed. Check the character and selected gear before reopening Rest. ${error.message}`);
  }
  return { success: true };
}
