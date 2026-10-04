import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.Actor = class { prepareDerivedData() {} };
globalThis.Item = class { prepareDerivedData() {} async _preCreate() {} updateSource(changes) {
  for (const [path, value] of Object.entries(changes)) this.system[path.replace(/^system\./, "")] = value;
} };
Math.clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const { activeDefense, canEquip, isSuit, wornSuit, wearSuitUpdates } = await import("../module/equipment-rules.mjs");
const { CrowsActor, CrowsItem } = await import("../module/documents.mjs");

function crow(entries) {
  const actor = new CrowsActor();
  Object.assign(actor, { type: "crow", system: { speed: 5, stamina: { value: 5, max: 5 }, woundedSlots: {} } });
  actor.items = entries.map(([id, name, location, defense, extra = {}]) => ({ id, name, type: "equipment", parent: actor,
    system: { isArmor: true, isEquipped: true, location, armor: { defense, maxDefense: defense }, ...extra } }));
  return actor;
}

test("only one suit of armor counts, and only from backpack slots", () => {
  const actor = crow([["heavy", "Heavy Armor", "backpack6", 15], ["light", "Light Armor", "backpack1", 5],
    ["shield", "Shield", "hand1", 5, { isShield: true }]]);
  const [heavy, light, shield] = actor.items;
  assert.equal(wornSuit(actor), light);
  assert.deepEqual(actor.items.map(activeDefense), [false, true, true]);
  actor.prepareDerivedData();
  assert.equal(actor.system.totalAD, 10);
  light.system.isEquipped = false;
  assert.equal(activeDefense(heavy), true);
  for (const location of ["belt1", "hand1", "stash"]) {
    heavy.system.location = location;
    assert.equal(canEquip(heavy), false, location);
    assert.equal(activeDefense(heavy), false, location);
  }
  assert.equal(isSuit(shield), false);
});

test("wearing a suit takes off every other suit but leaves shields alone", () => {
  const actor = crow([["light", "Light Armor", "backpack1", 5], ["medium", "Medium Armor", "backpack3", 10],
    ["shield", "Shield", "hand1", 5, { isShield: true }]]);
  assert.deepEqual(wearSuitUpdates(actor, actor.items[1]), [
    { _id: "medium", "system.isEquipped": true }, { _id: "light", "system.isEquipped": false }]);
});

test("a second suit arriving on a Crow is stowed; a first suit stays worn", async () => {
  const actor = crow([]);
  const arrive = async name => {
    const item = new CrowsItem();
    Object.assign(item, { name, type: "equipment", parent: actor,
      system: { isArmor: true, isEquipped: true, location: "backpack1", armor: { defense: 5, maxDefense: 5 } } });
    await item._preCreate({}, {}, {});
    return item;
  };
  const first = await arrive("Light Armor");
  assert.equal(first.system.isEquipped, true);
  actor.items.push(first);
  const second = await arrive("Medium Armor");
  assert.equal(second.system.isEquipped, false);
});
