import { test } from "node:test";
import assert from "node:assert/strict";
import { salePercentage, startingInstitutions, newVillageEntry, addCrowToVillage, validateVillageCalendar, validateVillageEntry, rollVillageEvent } from "../module/village.mjs";

function collection() { const map = new Map(); map[Symbol.iterator] = function* () { yield* this.values(); }; return map; }
function village(id = "village1") {
  return { id, type: "village", name: "Test <village>", isOwner: true, items: collection(), system: { prosperity: 0, cycle: 1 },
    async createEmbeddedDocuments(type, docs, options) { assert.equal(type, "Item"); assert.equal(options.keepId, true);
      for (const data of docs) this.items.set(data._id, { ...structuredClone(data), id: data._id }); return docs; } };
}
const crow = () => ({ id: "crow1", type: "crow", name: "Test Crow", visible: true, flags: { "fvtt-crows-system": {
  homeVillageId: "village1", creation: { connection: { name: "NPC", relationship: "Friend\nNeighbour", benefit: "Benefit", description: "Details" } } } } });

test("prosperity sale percentages include all boundaries and reject invalid values", () => {
  assert.deepEqual(Array.from({length:21}, (_, i) => salePercentage(i-10)), [30,40,40,40,40,45,45,45,45,50,50,50,55,55,55,55,60,60,60,60,70]);
  for (const value of [-11,11,0.5,NaN,"0"]) assert.throws(() => salePercentage(value));
});
test("village calendars accept all 20 days without converting an existing cycle", () => {
  for (let day = 1; day <= 20; day++) {
    const calendar = { cycle: 8, day };
    assert.doesNotThrow(() => validateVillageCalendar(calendar));
    assert.deepEqual(calendar, { cycle: 8, day });
  }
  for (const day of [0, 21, -1, 1.5, NaN, Infinity, undefined, ""]) {
    assert.throws(() => validateVillageCalendar({ cycle: 8, day }), /1 to 20/);
  }
  for (const cycle of [0, -1, 1.5, NaN, Infinity, undefined, ""]) {
    assert.throws(() => validateVillageCalendar({ cycle, day: 1 }), /cycle/);
  }
});
test("saved village schema allows days 11 through 20 and keeps its existing defaults", async () => {
  class Field { constructor(options) { this.options = options; } }
  globalThis.foundry = { abstract: { TypeDataModel: class {} }, data: { fields: { NumberField: Field, StringField: Field } } };
  const { VillageDataModel, VillageEntryDataModel } = await import("../module/village-data-models.mjs");
  const schema = VillageDataModel.defineSchema();
  assert.deepEqual(schema.day.options, { required: true, integer: true, initial: 1, min: 1, max: 20 });
  assert.equal(schema.cycle.options.initial, 1);
  assert.equal(schema.prosperity.options.initial, 0);
  assert.equal(schema.treasury.options.initial, 0);
  const entry = VillageEntryDataModel.defineSchema();
  assert.equal(entry.maxLevel.options.max, 6); // Booksellers and customized records still fit.
  assert.equal(entry.pendingLevel.options.initial, 0);
});
test("starting institutions preserve existing names, levels and custom records", () => {
  const existing = [{...newVillageEntry("institution", "Smithy"), system: {kind:"institution",category:"Blacksmith",level:3,
    maxLevel:6,pendingLevel:4,readyCycle:7,services:"Custom repair price: 3 gc",description:"Keep this note"}},
    {...newVillageEntry("institution", "Clockmaker"), system:{kind:"institution",category:"Clockmaker",level:2,maxLevel:6,pendingLevel:5,readyCycle:9}},
    newVillageEntry("npc","Inn")];
  const before = structuredClone(existing);
  const added = startingInstitutions(existing);
  assert.deepEqual(added.map(i=>i.name), ["Crypt","General Store","Inn","Temple"]);
  assert.deepEqual(existing,before);
  assert.equal(startingInstitutions([...existing,...added]).length,0);
});
test("starting defaults match the five fixed institutions without choosing the group's sixth", () => {
  assert.deepEqual(startingInstitutions().map(({ name, system }) => [name, system.level, system.maxLevel]),
    [["Blacksmith",1,4],["Crypt",1,5],["General Store",1,3],["Inn",1,5],["Temple",1,5]]);
});
test("home village copies a connection; other villages and independent NPCs remain separate", async () => {
  const home = village(), other = village("village2"), actor = crow();
  await addCrowToVillage(home,actor); await addCrowToVillage(other,actor);
  assert.equal(home.items.get(actor.id).system.npcName,"NPC");
  assert.equal(other.items.get(actor.id).system.npcName,"");
  home.items.get(actor.id).system.relationship="Edited locally";
  await addCrowToVillage(home,actor);
  assert.equal(home.items.size,1);
  assert.equal(home.items.get(actor.id).system.relationship,"Edited locally");
  assert.equal(actor.flags["fvtt-crows-system"].creation.connection.relationship,"Friend\nNeighbour");
  assert.equal(newVillageEntry("npc").system.status,"resident");
});
test("linking requires ownership and visible Crows and rejects record ID collisions", async () => {
  const v=village(), c=crow(); v.isOwner=false;
  await assert.rejects(addCrowToVillage(v,c),/permission/); v.isOwner=true;
  await assert.rejects(addCrowToVillage(v,{...c,visible:false}),/view/);
  await assert.rejects(addCrowToVillage(v,{...c,type:"monster"}),/Crow/);
  v.items.set(c.id,newVillageEntry("npc")); await assert.rejects(addCrowToVillage(v,c),/already in use/);
});
test("institution validation rejects impossible levels and undated pending changes", () => {
  const data={kind:"institution",status:"active",level:2,maxLevel:4,pendingLevel:3,readyCycle:2};
  assert.doesNotThrow(()=>validateVillageEntry(data));
  for (const patch of [{level:5},{pendingLevel:5},{maxLevel:7},{readyCycle:0},{level:1.5},{status:"completed"}]) assert.throws(()=>validateVillageEntry({...data,...patch}));
});
test("village events use the native Foundry Roll message and current prosperity", async () => {
  const calls=[];
  globalThis.Roll=class { constructor(formula){this.formula=formula;calls.push(this);} async evaluate(){this.evaluated=true;return this;} async toMessage(data,options){this.message=data;this.options=options;return data;} };
  const v=village(); v.system.prosperity=-3;
  await rollVillageEvent(v);
  assert.equal(calls[0].formula,"1d10 - 3"); assert.equal(calls[0].evaluated,true);
  assert.match(calls[0].message.flavor,/Test &lt;village&gt;/); assert.equal(calls[0].options,undefined);
  assert.match(calls[0].message.flavor,/next cycle/);
  assert.deepEqual(v.system,{prosperity:-3,cycle:1});
  v.isOwner=false; await assert.rejects(rollVillageEvent(v),/permission/); assert.equal(calls.length,1);
});
