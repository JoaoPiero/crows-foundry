import { test } from "node:test";
import assert from "node:assert/strict";
import { restEquipment, restSnapshot, restPlan } from "../module/rest.mjs";
import { CrowsChatActions } from "../module/chat-actions.mjs";

function patch(target, update) {
  for (const [key, value] of Object.entries(update)) {
    if (key === "_id") continue;
    const parts = key.split('.'), last = parts.pop();
    let node = target;
    for (const part of parts) node = node[part] ??= {};
    node[last] = structuredClone(value);
  }
}
function fixture() {
  const gear = (id, location = "backpack1", usageDice = "UD 2 (Rest; Activate)", current = 0) => ({
    id, type: "equipment", name: id, system: { location, quantity: 1, armor: { defense: 1, maxDefense: 5 },
      consumable: { usageDice, udTrigger: "DT", currentUD: current, maxUD: 2 } }
  });
  const actor = { uuid: "Scene.test.Token.test.Actor.crow", type: "crow", name: "Crow",
    system: { stamina: { value: 2, max: 10 }, effort: { value: 0, max: 3, epoch: 4, revision: 5,
      bonuses: [{ id: "lore", label: "Lore Book", value: 0, expertise: "magicLore" }] },
      cruelty: 4, tempAD: 6, miasmaEffects: [{ id: "keep" }], totalXP: 1250, spentXP: 0,
      woundedSlots: { slot1: true, slot3: true, slot9: true }, expertises: { athletics: { trained: true } } },
    items: new Map([
      ...[gear("book"), gear("ring", "magic1"), gear("stash", "stash"), gear("ground", "ground"),
        gear("torch", "belt1", "UD 1 (Useless; DT)"), gear("lantern", "hand1", "UD 2 (Refuel with oil; DT)"),
        gear("full", "backpack2", "UD 2 (Rest; Activate)", 2)].map(item => [item.id, item]),
      ["food", { id: "food", name: "Rations", type: "equipment", system: { location: "belt2", quantity: 6 } }]
    ]), writes: 0, gearWrites: 0,
    testUserPermission: user => user.id === "owner",
    async update(update) { this.writes++; patch(this, update); },
    async updateEmbeddedDocuments(type, updates) {
      assert.equal(type, "Item"); this.gearWrites++;
      for (const update of updates) patch(this.items.get(update._id), update);
    }
  };
  const users = { owner: { id: "owner" }, other: { id: "other" }, gm: { id: "gm", isGM: true } };
  globalThis.game = { user: users.gm, users: { activeGM: users.gm, get: id => users[id] } };
  globalThis.fromUuid = async uuid => uuid === actor.uuid ? { documentName: "Token", actor } : null;
  return actor;
}
const options = (extra = {}) => ({ inMiasma: false, clearCruelty: true, wounds: [9], rechargeItems: ["book"], ...extra });
const request = (actor, extra = {}) => ({ action: "rest", actorUuid: actor.uuid, snapshot: restSnapshot(actor), options: options(extra) });

test("completed rest recovers selected resources on the resolved token without applying manual benefits", async () => {
  const actor = fixture();
  await CrowsChatActions.execute(request(actor), "owner");
  assert.deepEqual(actor.system.stamina, { value: 10, max: 10 });
  assert.equal(actor.system.effort.value, 3);
  assert.equal(actor.system.effort.epoch, 5);
  assert.equal(actor.system.effort.revision, 6);
  assert.deepEqual(actor.system.effort.bonuses, []);
  assert.deepEqual(actor.system.woundedSlots, { slot1: true, slot3: true, slot9: false });
  assert.equal(actor.system.cruelty, 0);
  assert.equal(actor.items.get("book").system.consumable.currentUD, 2);
  assert.equal(actor.items.get("ring").system.consumable.currentUD, 0);
  assert.equal(actor.items.get("food").system.quantity, 6);
  assert.equal(actor.items.get("book").system.armor.defense, 1);
  assert.equal(actor.system.tempAD, 6);
  assert.deepEqual(actor.system.miasmaEffects, [{ id: "keep" }]);
  assert.deepEqual(actor.system.expertises, { athletics: { trained: true } });
  assert.equal(actor.system.spentXP, 0);
});

test("Miasma preserves normal Effort and Cruelty but still recovers Stamina and expires temporary grants", async () => {
  const actor = fixture();
  await CrowsChatActions.execute(request(actor, { inMiasma: true, clearCruelty: false, wounds: [], rechargeItems: [] }), "owner");
  assert.equal(actor.system.stamina.value, 10);
  assert.equal(actor.system.effort.value, 0);
  assert.equal(actor.system.cruelty, 4);
  assert.deepEqual(actor.system.effort.bonuses, []);
  assert.deepEqual(actor.system.woundedSlots, { slot1: true, slot3: true, slot9: true });
  assert.equal(actor.gearWrites, 0);
});

test("players may leave Cruelty untouched outside Miasma and choose several wounds", async () => {
  const actor = fixture();
  await CrowsChatActions.execute(request(actor, { clearCruelty: false, wounds: [1, 9] }), "owner");
  assert.equal(actor.system.cruelty, 4);
  assert.deepEqual(actor.system.woundedSlots, { slot1: false, slot3: true, slot9: false });
});

test("rest recharge recognizes printed Rest flags and excludes supplies, uncarried gear and empty stacks", () => {
  const actor = fixture();
  assert.deepEqual(restEquipment(actor).map(item => item.id), ["book", "full", "ring"]);
  actor.items.get("book").system.consumable.udTrigger = "Activate";
  actor.items.get("lantern").system.consumable.udTrigger = "Rest";
  assert.deepEqual(restEquipment(actor).map(item => item.id), ["book", "full", "ring"]);
  actor.items.get("ring").system.quantity = 0;
  actor.items.get("full").system.location = "unknown";
  assert.deepEqual(restEquipment(actor).map(item => item.id), ["book"]);
  actor.items.get("book").system.consumable.usageDice = "2d6";
  actor.items.get("book").system.consumable.udTrigger = "Rest";
  assert.equal(restEquipment(actor).length, 1);
});

test("NPC rest uses its sparse wound slots and does not create Crow-only fields", async () => {
  const actor = fixture(); actor.type = "monster";
  actor.system.type = "Animal"; actor.system.slots = 12; actor.system.woundSlots = [1, 8, 12];
  delete actor.system.woundedSlots; delete actor.system.cruelty;
  await CrowsChatActions.execute(request(actor, { clearCruelty: false, wounds: [8, 12] }), "owner");
  assert.deepEqual(actor.system.woundSlots, [1]);
  assert.equal(actor.system.cruelty, undefined);
  assert.equal(actor.system.woundedSlots, undefined);
  actor.system.type = "Demon";
  assert.throws(() => restPlan(actor, options({ clearCruelty: false, wounds: [1] })), /wounded slots/);
});

test("invalid selections and forged options are rejected before writing", async () => {
  for (const change of [{ wounds: [1, 1] }, { wounds: [2] }, { wounds: ["1"] }, { wounds: [11] },
    { rechargeItems: ["book", "book"] }, { rechargeItems: ["full"] }, { rechargeItems: ["food"] },
    { rechargeItems: ["stash"] }, { rechargeItems: ["lantern"] }, { rechargeItems: ["missing"] },
    { inMiasma: true }, { clearCruelty: "true" }, { inMiasma: "false" }]) {
    const actor = fixture();
    await assert.rejects(CrowsChatActions.execute(request(actor, change), "owner"));
    assert.equal(actor.writes, 0); assert.equal(actor.gearWrites, 0);
  }
});

test("non-owners and missing actors cannot rest; Ref can rest another actor", async () => {
  const actor = fixture(), submitted = request(actor);
  await assert.rejects(CrowsChatActions.execute(submitted, "other"), /permission/);
  await assert.rejects(CrowsChatActions.execute({ ...submitted, actorUuid: "missing" }, "owner"), /permission/);
  actor.testUserPermission = () => false;
  await assert.rejects(CrowsChatActions.execute(submitted, "owner"), /permission/);
  await CrowsChatActions.execute(submitted, "gm");
  assert.equal(actor.writes, 1);
});

test("changes to recovery state or recharge eligibility reject stale rest dialogs", async () => {
  for (const change of [a => a.system.stamina.value++, a => a.system.stamina.max++, a => a.system.effort.value++,
    a => a.system.effort.bonuses.pop(), a => a.system.woundedSlots.slot3 = false, a => a.system.cruelty++,
    a => a.items.get("book").system.consumable.currentUD++, a => a.items.get("book").system.consumable.maxUD++,
    a => a.items.get("book").system.location = "ground", a => a.items.get("book").system.quantity = 0,
    a => a.items.get("book").system.consumable.usageDice = "UD 2 (Useless; Activate)", a => a.items.delete("book")]) {
    const actor = fixture(), submitted = request(actor); change(actor);
    await assert.rejects(CrowsChatActions.execute(submitted, "owner"), /changed/);
    assert.equal(actor.writes, 0); assert.equal(actor.gearWrites, 0);
  }
});

test("manual ration and special-effect edits do not block rest or get overwritten", async () => {
  const actor = fixture(), submitted = request(actor);
  actor.items.get("food").system.quantity--;
  actor.system.tempAD = 9; actor.system.miasmaEffects = [];
  await CrowsChatActions.execute(submitted, "owner");
  assert.equal(actor.items.get("food").system.quantity, 5);
  assert.equal(actor.system.tempAD, 9);
  assert.deepEqual(actor.system.miasmaEffects, []);
});

test("concurrent rest submissions apply once, including a rest with already-full pools", async () => {
  const actor = fixture(); actor.system.stamina.value = 10; actor.system.effort.value = 3;
  const submitted = request(actor, { wounds: [], rechargeItems: [], clearCruelty: false });
  const results = await Promise.allSettled([CrowsChatActions.execute(submitted, "owner"), CrowsChatActions.execute(submitted, "owner")]);
  assert.equal(results.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(actor.writes, 1);
});

test("partial equipment failure reports review and the same rest cannot be replayed", async () => {
  const actor = fixture(), submitted = request(actor, { rechargeItems: ["book", "ring"] });
  actor.updateEmbeddedDocuments = async () => {
    actor.items.get("book").system.consumable.currentUD = 2;
    throw new Error("connection lost");
  };
  await assert.rejects(CrowsChatActions.execute(submitted, "owner"), /Check the character and selected gear/);
  assert.equal(actor.system.stamina.value, 10);
  assert.equal(actor.items.get("ring").system.consumable.currentUD, 0);
  await assert.rejects(CrowsChatActions.execute(submitted, "owner"), /changed/);
  assert.equal(actor.writes, 1);
});

test("an actor-write failure never proceeds to gear recovery", async () => {
  const actor = fixture(); actor.update = async () => { throw new Error("connection lost"); };
  await assert.rejects(CrowsChatActions.execute(request(actor), "owner"), /could not be fully confirmed/);
  assert.equal(actor.gearWrites, 0);
});
