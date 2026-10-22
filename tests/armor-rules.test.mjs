import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.Actor = class { prepareDerivedData() {} };
globalThis.Item = class { prepareDerivedData() {} async _preCreate() {} async _preUpdate() {} updateSource(changes) {
  for (const [path, value] of Object.entries(changes)) this.system[path.replace(/^system\./, "")] = value;
} };
Math.clamp = (n, min, max) => Math.max(min, Math.min(max, n));
globalThis.foundry = { utils: { expandObject: changes => ({ system: changes.system ?? Object.fromEntries(
  Object.entries(changes).filter(([key]) => key.startsWith("system.")).map(([key, value]) => [key.slice(7), value])) }) } };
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

test("Parry weapons contribute AD alongside a suit and shield, only while wielded", () => {
  const actor = crow([["light", "Light Armor", "backpack1", 5],
    ["shield", "Shield", "hand1", 5, { isShield: true }],
    ["sword", "Sword", "hand2", 4, { isWeapon: true }]]);
  const sword = actor.items[2];
  assert.equal(isSuit(sword), false);
  assert.equal(wornSuit(actor), actor.items[0]);
  assert.deepEqual(wearSuitUpdates(actor, actor.items[0]), [{ _id: "light", "system.isEquipped": true }]);
  for (const location of ["hand1", "hand2"]) {
    sword.system.location = location;
    assert.equal(canEquip(sword), true);
    actor.prepareDerivedData();
    assert.equal(actor.system.totalAD, 14);
  }
  for (const location of ["backpack3", "belt1", "ground", "stash"]) {
    sword.system.location = location;
    assert.equal(activeDefense(sword), false, location);
    actor.prepareDerivedData();
    assert.equal(actor.system.totalAD, 10, location);
  }
  sword.system.location = "hand2";
  sword.system.isEquipped = false;
  assert.equal(activeDefense(sword), false);
});

test("AD weapon creation, hand placement, and preparation do not force it stowed", async () => {
  const actor = crow([["armor", "Light Armor", "backpack1", 5]]);
  const sword = new CrowsItem();
  Object.assign(sword, { name: "Sword", type: "equipment", parent: actor,
    system: { isWeapon: true, isArmor: true, isEquipped: true, location: "hand1", armor: { defense: 4, maxDefense: 4 } } });
  await sword._preCreate({}, {}, {});
  assert.equal(sword.system.isEquipped, true);
  for (const changes of [{ "system.location": "hand2" }, { system: { location: "hand1", isEquipped: true } }]) {
    await sword._preUpdate(changes, {}, {});
    assert.equal(changes["system.isEquipped"], true);
    if (changes.system) assert.equal(changes.system.isEquipped, true);
  }
  sword.prepareDerivedData();
  assert.equal(sword.system.isEquipped, true);
  // A weapon already saved as stowed can be explicitly equipped again.
  sword.system.isEquipped = false;
  const changes = { "system.isEquipped": true };
  await sword._preUpdate(changes, {}, {});
  assert.equal(changes["system.isEquipped"], true);
});

test("moving weapons equips either hand and stows every other Crow slot", async () => {
  for (const isArmor of [false, true]) {
    const weapon = new CrowsItem();
    Object.assign(weapon, { name: "Weapon", type: "equipment", parent: crow([]),
      system: { isWeapon: true, isArmor, isEquipped: false, location: "belt1" } });
    for (const location of ["hand1", "backpack1", "hand2", "belt1", "hand1", "ring", "stash", "ground"]) {
      for (const nested of [false, true]) {
        const expected = /^hand[12]$/.test(location);
        // Placement wins over an old equipped flag carried along with the update.
        const changes = nested ? { system: { location, isEquipped: !expected } }
          : { "system.location": location, "system.isEquipped": !expected };
        await weapon._preUpdate(changes, {}, {});
        assert.equal(changes["system.isEquipped"], expected, location);
        if (nested) assert.equal(changes.system.isEquipped, expected, location);
        Object.assign(weapon.system, { location, isEquipped: changes["system.isEquipped"] });
        weapon.prepareDerivedData();
        assert.equal(weapon.system.isEquipped, expected, location);
      }
    }
  }
});

test("new and transferred weapons use their destination on a Crow", async () => {
  for (const isArmor of [false, true]) {
    for (const location of ["hand1", "hand2", "backpack1", "belt1"]) {
      const expected = /^hand[12]$/.test(location);
      const weapon = new CrowsItem();
      Object.assign(weapon, { name: "Weapon", type: "equipment", parent: crow([]),
        system: { isWeapon: true, isArmor, isEquipped: !expected, location } });
      await weapon._preCreate({}, {}, {});
      assert.equal(weapon.system.isEquipped, expected, location);
    }
  }
});

test("automatic weapon placement leaves NPC equipment and unrelated edits alone", async () => {
  for (const type of ["monster", undefined]) {
    const weapon = new CrowsItem();
    Object.assign(weapon, { name: "Weapon", type: "equipment", parent: type ? { type } : null,
      system: { isWeapon: true, isArmor: false, isEquipped: true, location: "backpack1" } });
    await weapon._preCreate({}, {}, {});
    assert.equal(weapon.system.isEquipped, true);
    const changes = { "system.location": "backpack2" };
    await weapon._preUpdate(changes, {}, {});
    assert.equal("system.isEquipped" in changes, false);
  }
  const weapon = new CrowsItem();
  Object.assign(weapon, { name: "Weapon", type: "equipment", parent: crow([]),
    system: { isWeapon: true, isArmor: true, isEquipped: false, location: "hand1" } });
  const changes = { name: "Renamed weapon" };
  await weapon._preUpdate(changes, {}, {});
  assert.deepEqual(changes, { name: "Renamed weapon" });
});

test("NPC carried AD weapons remain usable alongside their armor suit", () => {
  const actor = crow([["armor", "Light Armor", "backpack1", 5],
    ["sword", "Sword", "backpack3", 4, { isWeapon: true }]]);
  actor.type = "monster";
  assert.deepEqual(actor.items.map(activeDefense), [true, true]);
  assert.deepEqual(wearSuitUpdates(actor, actor.items[0]), [{ _id: "armor", "system.isEquipped": true }]);
});
