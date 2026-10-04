import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { rollMiasmaEffect, miasmaTableResult, MIASMA_TABLE_NAME } from "../module/miasma.mjs";

const results = [
  { name: "First <effect>. More text.", description: "Second &amp; effect", range: [1, 10] },
  { name: "Final first.", description: "Final second.", range: [13, Number.MAX_SAFE_INTEGER] }
];
const table = { name: MIASMA_TABLE_NAME, results };

function stubRoll(total, messages) {
  globalThis.Roll = class { constructor(formula) { this.formula = formula; }
    async evaluate() { this.total = total; } async toMessage(message) { messages.push({ formula: this.formula, ...message }); } };
  globalThis.ChatMessage = { getSpeaker: () => ({}) };
}
const actor = { id: "crow", name: "Crow", system: { cruelty: 2 } };

test("the system bundles no Miasma table text", async () => {
  const source = await readFile(new URL("../module/miasma.mjs", import.meta.url), "utf8");
  assert.doesNotMatch(source, /despondent|ravenous|deceitful|relish violence/i);
});

test("effects come from the imported table and are escaped on the card", async () => {
  const messages = [];
  stubRoll(5, messages);
  const { effect } = await rollMiasmaEffect(actor, { tables: [table], packs: new Map() });
  assert.equal(messages[0].formula, "1d10 + 2");
  assert.deepEqual(effect, { title: "First <effect>.", firstEffect: "First <effect>. More text.", secondEffect: "Second & effect" });
  assert.match(messages[0].content, /First &lt;effect&gt;\. More text\./);
  assert.match(messages[0].content, /Second &amp; effect/);
  assert.match(messages[0].content, /crows-miasma-apply-effect-btn/);
});

test("the final result is shown but not offered as an ongoing effect", async () => {
  const messages = [];
  stubRoll(14, messages);
  await rollMiasmaEffect(actor, { tables: [table], packs: new Map() });
  assert.match(messages[0].content, /Final first\./);
  assert.doesNotMatch(messages[0].content, /crows-miasma-apply-effect-btn/);
});

test("without an imported table the card shows only the total and a pointer to the book", async () => {
  const messages = [];
  stubRoll(7, messages);
  const { effect } = await rollMiasmaEffect(actor, { tables: [], packs: new Map() });
  assert.equal(effect, null);
  assert.match(messages[0].content, /Look up <strong>7<\/strong> on the Miasma Effects table/);
  assert.doesNotMatch(messages[0].content, /crows-miasma-apply-effect-btn/);
  const unreadable = { get: () => ({ documentName: "RollTable", getIndex: async () => { throw new Error("No permission"); } }) };
  assert.equal(await miasmaTableResult(7, { tables: [], packs: unreadable }), null);
});
