import { test } from "node:test";
import assert from "node:assert/strict";
import { isWearable, isMagicLocation, wearableState, wearableSlots, wearableMigrationUpdates } from "../module/wearables.mjs";
import { fits, validAnchor, spanFor, occupancy } from "../module/inventory.mjs";

const gear = (id, location, system = {}, flags = {}) => ({ _id: id, id, type: "equipment", name: `Custom ${id}`,
  system: { location, slots: 1, quantity: 1, description: `<p>Local note ${id}</p>`, ...system }, flags });
const actor = (items, type = "crow", system = {}) => ({ type, items, system });
const imported = { "fvtt-crows-pdf-importer": { wearable: true, sourcePage: 7 } };
function apply(items, updates) {
  for (const update of updates) {
    const item = items.find(item => item._id === update._id);
    for (const [key, value] of Object.entries(update)) if (key.startsWith("system.")) item.system[key.slice(7)] = value;
  }
}

test("wearable eligibility supports custom and imported gear, respects No and excludes armor", () => {
  assert.equal(isWearable(gear("custom", "backpack1", { isWearable: true })), true);
  assert.equal(isWearable(gear("import", "backpack1", {}, imported)), true);
  assert.equal(isWearable(gear("override", "backpack1", { isWearable: false }, imported)), false);
  assert.equal(isWearable(gear("legacy", "backpack1", {}, { "fvtt-crows-pdf-importer": { magicSlot: "ring" } })), true);
  for (const magicSlot of ["Hand", "Arms", "Finger", "Feet"]) {
    assert.equal(isWearable(gear("legacy-card", "backpack1", {}, { "fvtt-crows-pdf-importer": { magicSlot } })), true);
  }
  for (const system of [{}, { isArmor: true }, { isWeapon: true }, { isSpellbook: true }, { isGold: true }, { contentsType: "arrows" }]) {
    assert.equal(isWearable(gear("ordinary", "backpack1", system)), false);
  }
  for (const system of [{ isArmor: true }, { isShield: true }]) {
    assert.equal(isWearable(gear("armor", "magic1", { ...system, isWearable: true }, imported)), false);
  }
  assert.equal(isWearable({ type: "trait", system: { isWearable: true } }), false);
});

test("conversion preserves six old occupants, duplicate placements and local edits without losing overflow", () => {
  const items = [gear("current", "magic1", { isWearable: true }),
    ...["head", "neck", "waist", "gloves", "ring", "boots", "ring"].map((slot, i) => gear(`old${i}`, slot)),
    gear("old-armor", "head", { isArmor: true, armor: { defense: 2, maxDefense: 8 } }),
    gear("no", "neck", { isWearable: false }),
    gear("duplicate", "magic1", { isWearable: true }),
    gear("pack", "backpack2", { quantity: 3 })];
  const a = actor(items), before = structuredClone(items), updates = wearableMigrationUpdates(a);
  apply(items, updates);
  assert.equal(items.length, before.length);
  for (let n = 0; n < items.length; n++) {
    const { location, isWearable, ...rest } = items[n].system;
    const { location: oldLocation, isWearable: oldWearable, ...oldRest } = before[n].system;
    assert.deepEqual(rest, oldRest);
    assert.equal(items[n]._id, before[n]._id);
    assert.deepEqual(items[n].flags, before[n].flags);
    if (n < 8) assert.equal(isWearable, true);
  }
  assert.equal(items[0].system.location, "magic1");
  assert.equal(items.at(-1).system.location, "backpack2");
  assert.equal(new Set(items.slice(0, -1).map(item => item.system.location)).size, items.length - 1);
  assert.equal(wearableState(a).wornCount, 9);
  assert.equal(wearableState(a).reviewCount, 2);
  assert.equal(wearableState(a).overLimit, true);
  assert.deepEqual(wearableMigrationUpdates(a), []);
  assert.equal(wearableSlots(a).filter(row => row.item).length, items.length - 1);
  const newerOldItem = gear("later-import", "boots");
  items.push(newerOldItem);
  apply(items, wearableMigrationUpdates(a));
  assert.equal(newerOldItem.system.isWearable, true);
  assert.equal(isMagicLocation(newerOldItem.system.location), true);
  assert.deepEqual(wearableMigrationUpdates(a), []);
});

test("NPC and unlinked token data use the same conversion without touching their base actor", () => {
  const base = actor([gear("ring", "ring")], "monster");
  const token = structuredClone(base);
  token.isToken = true;
  apply(token.items, wearableMigrationUpdates(token));
  assert.equal(token.items[0].system.location, "magic1");
  assert.equal(base.items[0].system.location, "ring");
  assert.deepEqual(wearableMigrationUpdates({ ...base, type: "loot" }), []);
});

test("shared slots accept multiple rings and over-limit placement while ordinary inventory still fits", () => {
  const a = actor([1, 2, 3].map(n => gear(`ring${n}`, `magic${n}`, { isWearable: true })));
  const incoming = gear("fourth-ring", "backpack1", { isWearable: true, slots: 2 });
  assert.equal(fits(a, "magic4", 2, null, incoming), true);
  assert.equal(fits(a, "magic1", 2, null, incoming), false);
  assert.equal(fits(a, "magic1", 1, "ring1", incoming), true);
  assert.deepEqual(spanFor("magic4", 2), ["magic4"]);
  for (const location of ["head", "magic0", "magic-1", "magic01", "magic9007199254740992"]) assert.equal(validAnchor(a, location, 1, incoming), false);
  assert.equal(validAnchor(a, "magic4", 1, gear("tool", "backpack1")), false);
  assert.equal(validAnchor(a, "magic4", 1, gear("armor", "backpack1", { isArmor: true, isWearable: true })), false);
  assert.equal(fits(a, "backpack9", 2), true);
  assert.equal(fits(a, "backpack10", 2), false);
  assert.equal(fits(a, "belt3", 2), true);
  assert.equal(fits(a, "belt4", 2), false);
  assert.equal(fits(a, "hand1", 2), true);
  incoming.system.location = "magic4";
  a.items.push(incoming);
  assert.equal(occupancy(a).magic4, incoming);
  assert.equal(wearableState(a).wornCount, 4);
  assert.equal(wearableState(a).excess, 1);
  assert.match(wearableState(a).warning, /Cannot rest; gain 1d6 wounds/);
  a.system.magicItemLimit = 4;
  assert.equal(wearableState(a).overLimit, false);
  a.system.magicItemLimit = 0;
  assert.equal(wearableState(a).excess, 4);
});

test("allowances do not come from Enchantment trait names and duplicate rows remain visible before conversion", () => {
  const a = actor([gear("one", "ring"), gear("two", "ring"),
    ...["Mind Protection", "Strong Back", "Fast Feet"].map(name => ({ type: "trait", name, system: {} }))]);
  assert.equal(wearableState(a).limit, 3);
  assert.equal(wearableState(a).wornCount, 2);
  assert.equal(wearableSlots(a).filter(row => row.item).length, 2);
  assert.equal(wearableSlots(a).at(-1).id, "magic4");
});

test("document updates preserve legacy eligibility and reserve invalid placement for migration only", async () => {
  globalThis.Actor = class {};
  globalThis.Item = class { async _preCreate() {} async _preUpdate() {} updateSource(changes) {
    for (const [key, value] of Object.entries(changes)) this.system[key.slice(7)] = value;
  } };
  globalThis.foundry = { utils: { expandObject: changes => ({ system: changes.system ?? Object.fromEntries(
    Object.entries(changes).filter(([key]) => key.startsWith("system.")).map(([key, value]) => [key.slice(7), value])) }) } };
  globalThis.ui = { notifications: { warn() {} } };
  const { CrowsItem } = await import("../module/documents.mjs");
  const standalone = Object.assign(new CrowsItem(), gear("import", "backpack1", { isWearable: null }, imported));
  await standalone._preCreate({}, {}, {});
  assert.equal(standalone.system.isWearable, null);
  assert.equal(isWearable(standalone), true);
  const old = Object.assign(new CrowsItem(), gear("old", "ring"), { parent: actor([]) });
  const move = { "system.location": "backpack1" };
  assert.notEqual(await old._preUpdate(move, {}, {}), false);
  assert.equal(move["system.isWearable"], true);
  await old._preCreate({}, {}, {});
  assert.equal(old.system.isWearable, true);
  assert.equal(old.system.location, "magic1");
  const armor = Object.assign(new CrowsItem(), gear("armor", "head", { isArmor: true }), { parent: actor([]) });
  assert.equal(await armor._preUpdate({ "system.location": "magic2" }, {}, {}), false);
  assert.notEqual(await armor._preUpdate({ "system.location": "magic2" }, { crowsWearableMigration: true }, {}), false);
  const changed = { system: { isWearable: false, location: "backpack1" } };
  assert.notEqual(await old._preUpdate(changed, {}, {}), false);
  assert.equal(changed.system.isWearable, false);
});

test("item sheet supports explicit wearable overrides and blank custom spell rank without guessing zero", async () => {
  globalThis.ItemSheet = class { async _updateObject(event, data) { return data; } };
  const { CrowsItemSheet } = await import("../module/sheets/item-sheet.mjs");
  const sheet = new CrowsItemSheet();
  const automatic = await sheet._updateObject({}, { "system.isWearable": "", "system.spellRank": "" });
  assert.equal(automatic["system.isWearable"], null);
  assert.equal(automatic["system.spellRank"], null);
  assert.equal((await sheet._updateObject({}, { "system.isWearable": "false" }))["system.isWearable"], false);
  assert.equal((await sheet._updateObject({}, { "system.isWearable": "true", "system.spellRank": 0 }))["system.spellRank"], 0);
});
