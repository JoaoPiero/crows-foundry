import { test } from "node:test";
import assert from "node:assert/strict";
import { CrowsLoot } from "../module/loot.mjs";
import { _onPostTraitToChat } from "../module/sheets/inventory-actions.mjs";
import { openDamageAllocationDialog } from "../module/apps/damage-dialog.mjs";

globalThis.ActorSheet = class {};
const { CrowsActorSheet } = await import("../module/sheets/actor-sheet.mjs");
const name = '<img src=x onerror="alert(1)"> & Crow';
const escaped = '&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; Crow';
const event = { preventDefault() {}, stopPropagation() {}, currentTarget: { dataset: { itemId: "item", slotNum: "1" } } };

function captureMessages() {
  const messages = [];
  globalThis.ChatMessage = { getSpeaker: () => ({}), create: async data => messages.push(data) };
  return messages;
}

test("loot announcements escape names for pickup, transfer, and storage", async () => {
  const messages = captureMessages();
  globalThis.game = { settings: { get: () => true } };
  for (const [source, target] of [["loot", "crow"], ["crow", "crow"], ["crow", "loot"]]) {
    await CrowsLoot._announce("player", { type: target, name }, { type: source, name }, name);
  }
  assert.equal(messages.length, 3);
  for (const { content } of messages) {
    assert.ok(content.includes(escaped));
    assert.ok(!content.includes(name));
  }
});

test("trait cards escape names and metadata while preserving rich descriptions", async () => {
  const messages = captureMessages();
  globalThis.$ = () => ({ data: () => "item" });
  const trait = { name, img: 'icon.png" title="unexpected', system: {
    tree: name, tier: name, prerequisites: name, description: "<p><strong>Rich description</strong></p>"
  } };
  for (const type of ["crow", "monster"]) {
    await _onPostTraitToChat.call({ actor: { type, name, items: new Map([["item", trait]]) } }, event);
  }
  for (const { content, flavor } of messages) {
    assert.ok(content.includes(escaped));
    assert.ok(flavor.includes(escaped));
    assert.ok(!content.includes(name));
    assert.ok(!flavor.includes(name));
    assert.ok(content.includes(trait.system.description));
  }
  assert.ok(messages[0].content.includes('src="icon.png&quot; title=&quot;unexpected"'));
});

test("backpack retrieval and dump cards escape item and actor names", async () => {
  const messages = captureMessages();
  globalThis.Roll = class {
    async evaluate() { this.total = 10; }
    async toMessage(data) { messages.push(data); }
  };
  const item = { id: "item", name, system: { location: "backpack1" } };
  const items = [item]; items.get = () => item;
  const actor = { name, items, getActiveTokens: () => [], updateEmbeddedDocuments: async () => {} };
  await CrowsActorSheet.prototype._onRetrieveItem.call({ actor }, event);
  await CrowsActorSheet.prototype._onDumpBackpack.call({ actor }, event);
  assert.equal(messages.length, 2);
  for (const { content, flavor = "" } of messages) {
    assert.ok(content.includes(escaped));
    assert.ok(!content.includes(name));
    assert.ok(!flavor.includes(name));
  }
});

test("damage dialog, preview, result, and GM whisper escape actor and armor names", async () => {
  for (const type of ["crow", "monster"]) {
    const messages = captureMessages(), handlers = new Map(), fragments = new Map();
    globalThis.jQuery = class {
      find(selector) {
        return { val: () => 2, on() {}, change() {}, click: callback => handlers.set(selector, callback),
          html: value => fragments.set(selector, value) };
      }
    };
    let dialogContent;
    globalThis.Dialog = class {
      constructor(options) { this.options = options; dialogContent = options.content; }
      render() { this.options.render(new jQuery()); }
      close() {}
    };
    globalThis.game = { users: [{ id: "gm", isGM: true }] };
    const armor = { id: "armor", name, system: { isArmor: true, location: "backpack1", armor: { defense: 5, maxDefense: 5 } } };
    const items = [armor]; items.contents = items; items.get = id => items.find(item => item.id === id);
    armor.toObject = () => ({ name, system: armor.system });
    const actor = { type, name, items, system: { stamina: { value: 10, max: 10 } }, toObject() { return { system: this.system }; } };
    await openDamageAllocationDialog.call(actor, 2, { commit: async alloc => ({ ...alloc, woundedSlotNames: [] }) });
    assert.ok(dialogContent.includes(escaped));
    assert.ok(fragments.get("#damage-preview-breakdown").includes(escaped));
    await handlers.get("#btn-apply-damage-alloc")({ preventDefault() {}, currentTarget: { disabled: false } });
    assert.equal(messages.length, type === "crow" ? 1 : 2);
    for (const { content, flavor } of messages) {
      assert.ok(content.includes(escaped));
      assert.ok(!content.includes(name));
      assert.ok(!flavor.includes(name));
    }
  }
});

test("loot socket ignores travel requests and replies while continuing to handle loot", async () => {
  let receive;
  const emitted = [], executed = [];
  globalThis.game = { user: { id: "gm", isGM: true }, users: { activeGM: { id: "gm" } }, system: { socket: true },
    socket: { on: (_channel, callback) => { receive = callback; }, emit: (_channel, data) => emitted.push(data) } };
  globalThis.Hooks = { on() {} };
  const original = CrowsLoot._execute;
  CrowsLoot._execute = async (...args) => { executed.push(args); return true; };
  try {
    CrowsLoot.activateSocket();
    for (const packet of [{ channel: "travel", request: { action: "vote" } }, { channel: "travel", reply: true }, { channel: "chat-actions" }]) await receive(packet);
    assert.deepEqual(executed, []);
    assert.deepEqual(emitted, []);
    await receive({ action: "transfer", payload: { item: "one" }, userId: "player", requestId: "request" });
    assert.deepEqual(executed, [["transfer", { item: "one" }, "player"]]);
    assert.equal(emitted[0].ok, true);
  } finally { CrowsLoot._execute = original; }
});
