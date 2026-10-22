/** Playtest 3 wearable classification, presentation and lossless legacy conversion. */
export const LEGACY_MAGIC_SLOTS = ["head", "neck", "waist", "gloves", "ring", "boots"];
const LEGACY_CARD_SLOTS = new Set([...LEGACY_MAGIC_SLOTS, "hand", "hands", "arm", "arms", "finger", "fingers", "feet"]);
export const isMagicLocation = location => /^magic[1-9]\d*$/.test(location ?? "")
  && Number.isSafeInteger(Number(location.slice(5)));
export const isLegacyMagicLocation = location => LEGACY_MAGIC_SLOTS.includes(location);
const itemsOf = actor => Array.from(actor?.items?.values?.() ?? actor?.items ?? []);
const idOf = item => item.id ?? item._id;

/** Null uses compatibility metadata; an explicit false remains a local override. */
export function isWearable(item) {
  const system = item?.system;
  if (item?.type !== "equipment" || !system || system.isArmor || system.isShield) return false;
  if (typeof system.isWearable === "boolean") return system.isWearable;
  if (system.isWeapon || system.isSpellbook || system.isGold || system.contentsType) return false;
  const imported = item.flags?.["fvtt-crows-pdf-importer"] ?? {};
  return imported.wearable === true || LEGACY_CARD_SLOTS.has(String(imported.magicSlot ?? "").trim().toLowerCase())
    || isLegacyMagicLocation(system.location);
}

export function wearableState(actor) {
  const configured = actor?.system?.magicItemLimit;
  const limit = Number.isSafeInteger(configured) && configured >= 0 ? configured : 3;
  const placed = itemsOf(actor).filter(item => item.type === "equipment"
    && (isMagicLocation(item.system?.location) || isLegacyMagicLocation(item.system?.location)));
  const worn = placed.filter(isWearable);
  const wornCount = worn.reduce((sum, item) => sum + Math.max(0, Math.floor(Number(item.system.quantity) || 0)
    || (item.system.quantity == null ? 1 : 0)), 0);
  const excess = Math.max(0, wornCount - limit);
  return { limit, wornCount, excess, overLimit: excess > 0,
    reviewCount: placed.length - worn.length,
    warning: excess > 0 ? `Wearing ${wornCount} magic items exceeds the allowance of ${limit}. Cannot rest; gain 1d6 wounds at the end of each DT. The Ref applies these wounds.` : "" };
}

/** Minimal item updates; no names, descriptions, quantities, IDs or other edits change. */
export function wearableMigrationUpdates(actor) {
  if (!["crow", "monster"].includes(actor?.type)) return [];
  const items = itemsOf(actor).filter(item => item.type === "equipment");
  const reserved = new Set(items.map(item => item.system?.location).filter(isMagicLocation));
  const seen = new Set();
  const updates = [];
  let next = 1;
  for (const item of items) {
    const id = idOf(item);
    if (!id) continue;
    const update = { _id: id }, location = item.system?.location;
    // Persist compatibility evidence before replacing a legacy location.
    if (item.system?.isWearable == null && isWearable(item)) update["system.isWearable"] = true;
    if (isLegacyMagicLocation(location) || (isMagicLocation(location) && seen.has(location))) {
      while (reserved.has(`magic${next}`)) next++;
      update["system.location"] = `magic${next}`;
      reserved.add(`magic${next++}`);
    }
    if (isMagicLocation(location)) seen.add(location);
    if (Object.keys(update).length > 1) updates.push(update);
  }
  return updates;
}

/** Keep legacy, duplicate and invalid occupants visible until the Ref corrects them. */
export function wearableSlots(actor, items = itemsOf(actor)) {
  const placed = items.filter(item => item.type === "equipment"
    && (isMagicLocation(item.system?.location) || isLegacyMagicLocation(item.system?.location)));
  const used = new Set(placed.map(item => item.system.location));
  const { limit } = wearableState(actor);
  const rows = placed.map(item => ({ id: item.system.location, item, icon: "fas fa-ring",
    label: isMagicLocation(item.system.location) ? `Magic ${item.system.location.slice(5)}` : "Legacy worn item",
    needsReview: !isWearable(item) || isLegacyMagicLocation(item.system.location) }));
  // Large custom allowances do not need thousands of empty DOM nodes; the count remains exact.
  for (let n = 1; n <= Math.min(limit, 20); n++) if (!used.has(`magic${n}`)) {
    rows.push({ id: `magic${n}`, label: `Magic ${n}`, icon: "fas fa-ring" });
    used.add(`magic${n}`);
  }
  let next = 1;
  while (used.has(`magic${next}`)) next++;
  rows.sort((a, b) => (Number(a.id.slice(5)) || 0) - (Number(b.id.slice(5)) || 0));
  rows.push({ id: `magic${next}`, label: "Wear another item", icon: "fas fa-plus", extra: true });
  return rows;
}
