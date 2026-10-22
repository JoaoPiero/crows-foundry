import { test } from "node:test";
import assert from "node:assert/strict";
import { migrateActorWearables, migrateWorldWearables } from "../module/wearable-migration.mjs";
import { enqueueAction } from "../module/action-queue.mjs";
import { CrowsLoot } from "../module/loot.mjs";
import { showRestDialog } from "../module/apps/rest-dialog.mjs";

function actor(uuid, locations = ["ring"]) {
  return { uuid, name: uuid, type: "crow", system: {},
    items: locations.map((location, index) => ({ id: `${uuid}-${index}`, type: "equipment", name: `Custom ${index}`,
      system: { location, slots: 1, quantity: 1, description: "Keep this local note" } })),
    writes: [], async updateEmbeddedDocuments(type, updates, options) {
      assert.equal(type, "Item");
      assert.equal(options.crowsWearableMigration, true);
      this.writes.push(structuredClone(updates));
      for (const update of updates) for (const [key, value] of Object.entries(update)) {
        if (key.startsWith("system.")) this.items.find(item => item.id === update._id).system[key.slice(7)] = value;
      }
    }
  };
}

function world(actors = [], scenes = []) {
  const gm = { id: "gm", isGM: true };
  globalThis.game = { user: gm, users: { activeGM: gm, get: id => id === "gm" ? gm : null }, actors, scenes,
    settings: { get: () => false } };
  globalThis.ui = { notifications: { warn() {} } };
  return gm;
}

test("wearable startup covers inactive unlinked tokens once and preserves IDs, local edits and overflow", async () => {
  const base = actor("Actor.base", ["ring", "boots", "neck", "gloves"]);
  const token = actor("Scene.inactive.Token.copy.Actor.base", ["ring"]);
  const pack = actor("Compendium.actor"); pack.pack = "world.bestiary";
  world([base, pack], [{ tokens: [{ actorLink: true, actor: base }] },
    { tokens: [{ actorLink: false, actor: token }, { actorLink: false, actor: token }] }]);
  const ids = base.items.map(item => item.id);
  assert.deepEqual(await migrateWorldWearables(), { actors: 2, items: 5, failures: [] });
  assert.deepEqual(base.items.map(item => item.id), ids);
  assert.equal(base.items.length, 4);
  assert.equal(base.items[3].system.location, "magic4");
  assert.ok(base.items.every(item => item.system.description === "Keep this local note"));
  assert.equal(token.items[0].system.location, "magic1");
  assert.equal(pack.writes.length, 0);
  assert.deepEqual(await migrateWorldWearables(), { actors: 0, items: 0, failures: [] });
  assert.equal(base.writes.length, 1);
  assert.equal(token.writes.length, 1);
});

test("migration checks the active Ref inside the queue and reads the latest location", async () => {
  const crow = actor("Actor.crow");
  world([crow]);
  const preceding = enqueueAction(async () => { crow.items[0].system.location = "backpack1"; });
  const conversion = migrateActorWearables(crow);
  await preceding;
  assert.equal(await conversion, 0);
  crow.items[0].system.location = "ring";
  const authorityChange = enqueueAction(async () => { game.users.activeGM = { id: "other" }; });
  const denied = migrateActorWearables(crow);
  await authorityChange;
  assert.equal(await denied, 0);
  assert.equal(crow.writes.length, 0);
  game.user = { id: "player", isGM: false };
  game.users.activeGM = game.user;
  assert.equal(await migrateActorWearables(crow), 0);
});

test("one failed migration leaves items intact, continues other actors, and can retry", async () => {
  const broken = actor("Actor.broken"), good = actor("Actor.good");
  world([broken, good]);
  const update = broken.updateEmbeddedDocuments;
  broken.updateEmbeddedDocuments = async () => { throw new Error("offline"); };
  const report = await migrateWorldWearables();
  assert.equal(report.failures[0].uuid, broken.uuid);
  assert.equal(broken.items[0].system.location, "ring");
  assert.equal(good.items[0].system.location, "magic1");
  broken.updateEmbeddedDocuments = update;
  assert.deepEqual(await migrateWorldWearables(), { actors: 1, items: 1, failures: [] });
});

test("transfer preserves old custom wearable classification and rejects ordinary gear in magic slots", async () => {
  world();
  globalThis.foundry = { utils: { setProperty(object, key, value) { object.system[key.slice(7)] = value; } } };
  const source = { uuid: "Actor.source", type: "crow" };
  const target = { uuid: "Actor.target", name: "Recipient", type: "crow", items: [], system: {}, created: [],
    async createEmbeddedDocuments(_type, data) { this.created.push(...data); return data; } };
  let deleted = 0;
  const item = { uuid: "Actor.source.Item.ring", parent: source, name: "Custom ring", type: "equipment",
    system: { location: "ring", slots: 1 }, toObject() { return { name: this.name, type: this.type, system: { ...this.system } }; },
    async delete() { deleted++; } };
  globalThis.fromUuid = async uuid => uuid === item.uuid ? item : uuid === target.uuid ? target : null;
  const request = { itemUuid: item.uuid, targetUuid: target.uuid, location: "magic4" };
  await CrowsLoot._transferNow(request, "gm");
  assert.equal(deleted, 1);
  assert.equal(target.created[0].system.location, "magic4");
  assert.equal(target.created[0].system.isWearable, true);
  item.system = { location: "backpack1", slots: 1, isWearable: false };
  assert.equal(await CrowsLoot._transferNow(request, "gm"), null);
  assert.equal(deleted, 1);
  assert.equal(target.created.length, 1);
});

test("directory copies use wearable eligibility and retain classification without modifying the source", async () => {
  world();
  globalThis.foundry = { utils: { deepClone: structuredClone } };
  const target = { uuid: "Actor.target", type: "crow", items: [], system: {}, created: [],
    async createEmbeddedDocuments(_type, data) { this.created.push(...data); return data; } };
  const item = { uuid: "Item.legacy", name: "Local necklace", type: "equipment", system: { location: "neck", slots: 1 },
    toObject() { return { name: this.name, type: this.type, system: { ...this.system } }; } };
  globalThis.fromUuid = async uuid => uuid === item.uuid ? item : target;
  const request = { itemUuid: item.uuid, targetUuid: target.uuid, location: "magic5" };
  await CrowsLoot._copyItem(request, "gm");
  assert.equal(target.created[0].system.location, "magic5");
  assert.equal(target.created[0].system.isWearable, true);
  assert.equal(item.system.location, "neck");
  item.system.isArmor = true;
  assert.equal(await CrowsLoot._copyItem(request, "gm"), null);
  assert.equal(target.created.length, 1);
});

test("rest shows the excess-wearable warning without applying wounds or changing Effort", () => {
  let dialog;
  globalThis.Dialog = class { constructor(data) { dialog = data; } render() { return this; } };
  const crow = actor("Actor.crow", ["magic1", "magic2", "magic3", "magic4"]);
  crow.system.effort = { value: 0, max: 2, bonuses: [] };
  crow.items.forEach(item => { item.system.isWearable = true; });
  const before = structuredClone(crow.system);
  showRestDialog(crow);
  assert.match(dialog.content, /Cannot rest; gain 1d6 wounds/);
  assert.deepEqual(crow.system, before);
  assert.equal(crow.writes.length, 0);
});
