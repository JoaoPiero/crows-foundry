/** Shared equipment and wound rules used by sheets and damage application. */
export function requiresHand(item) {
  return !!(item.system?.isShield || (item.system?.isArmor && (item.system.isWeapon || /\bshield\b/i.test(item.name))));
}

/** Has AD also covers weapons and shields, which are wielded rather than worn as suits. */
export function isSuit(item) {
  return !!item.system?.isArmor && !requiresHand(item);
}

const inBackpack = location => /^(?:backpack|slot)\d+$/.test(location ?? "");
// Foundry Collections, arrays and plain Maps all expose their documents through values().
const itemsOf = actor => Array.from(actor?.items?.values?.() ?? []);

export function canEquip(item, location = item.system?.location) {
  if (isSuit(item)) return inBackpack(location);
  if (requiresHand(item) && item.parent?.type === "monster") return inBackpack(location) || /^hand[12]$/.test(location ?? "");
  return !requiresHand(item) || /^hand[12]$/.test(location ?? "");
}

/** Only one suit is worn. Older data may mark several; the lowest backpack slot wins. */
export function wornSuit(actor) {
  let worn = null, wornSlot = Infinity;
  for (const item of itemsOf(actor)) {
    if (!isSuit(item) || item.system.isEquipped === false || !inBackpack(item.system.location)) continue;
    const slot = Number(/\d+$/.exec(item.system.location)[0]);
    if (slot < wornSlot) { worn = item; wornSlot = slot; }
  }
  return worn;
}

export function activeDefense(item) {
  if (!item.system?.isArmor || item.system.isEquipped === false
    || ["ground", "stash"].includes(item.system.location) || !canEquip(item)) return false;
  if (!isSuit(item) || !item.parent?.items) return true;
  const worn = wornSuit(item.parent);
  return worn === item || (worn?.id != null && worn.id === item.id);
}

/** Item updates that wear `item` and take off every other suit. */
export function wearSuitUpdates(actor, item) {
  return [{ _id: item.id, "system.isEquipped": true }, ...itemsOf(actor)
    .filter(other => other.id !== item.id && isSuit(other) && other.system.isEquipped !== false)
    .map(other => ({ _id: other.id, "system.isEquipped": false }))];
}

export function woundCapacity(actor) {
  if (actor.type === "crow") return 10;
  return actor.type === "monster" && /^(human|animal)$/i.test(actor.system.type?.trim() ?? "")
    ? Math.max(0, Number(actor.system.slots) || 0) : 0;
}

export function woundMap(actor) {
  return actor.type === "crow" ? { ...actor.system.woundedSlots }
    : Object.fromEntries((actor.system.woundSlots ?? []).map(n => [`slot${n}`, true]));
}

export function woundUpdate(actor, map) {
  return actor.type === "crow" ? { "system.woundedSlots": map }
    : { "system.woundSlots": Object.keys(map).filter(key => map[key]).map(key => Number(key.slice(4))).sort((a, b) => a - b) };
}

export function woundStats(actor) {
  const capacity = woundCapacity(actor), map = woundMap(actor), occupied = new Set();
  for (const item of actor.items) {
    if (item.type !== "equipment") continue;
    for (const slot of item.getOccupiedSlots?.() ?? [item.system.location]) {
      const match = /^(?:backpack|slot)(\d+)$/.exec(slot ?? "");
      if (match) occupied.add(Number(match[1]));
    }
  }
  let totalWounds = 0, speedPenalty = 0;
  for (let n = 1; n <= capacity; n++) {
    if (!map[`slot${n}`]) continue;
    totalWounds++;
    if (occupied.has(n)) speedPenalty++;
  }
  return { totalWounds, speedPenalty, woundCapacity: capacity,
    isDead: capacity > 0 ? totalWounds >= capacity : actor.system.stamina?.value === 0 };
}
