import { test } from "node:test";
import assert from "node:assert/strict";
import { castSpell, showSpellcastDialog } from "../module/spellcasting.mjs";
import { CHAT_SCOPE } from "../module/chat-state.mjs";
import { CrowsChatActions } from "../module/chat-actions.mjs";

function fixture({ dice = [4, 4] } = {}) {
  const player = { id: "player", targets: new Set(), isGM: false }, gm = { id: "gm", isGM: true };
  const formulas = [], messages = new Map(), dialogs = [], warnings = [];
  const actor = { uuid: "Actor.caster", name: "Crow", type: "crow", isOwner: true,
    system: { characteristics: { mind: 2 }, expertises: { illusion: { trained: true } },
      effort: { value: 2, max: 2, epoch: 0, revision: 0, bonuses: [] } },
    testUserPermission: user => user.id === "player",
    async update(data) { this.system.effort = structuredClone(data["system.effort"]); }
  };
  const book = { uuid: `${actor.uuid}.Item.book`, parent: actor, name: "Example Book R2",
    flags: { "fvtt-crows-pdf-importer": { spell: { rank: 2 } } },
    system: { isSpellbook: true, traits: "Illusion, Rank 2", consumable: { currentUD: 3, maxUD: 3,
      tier1Effect: "Small illusion", tier2Effect: "Illusion", tier3Effect: "Great illusion" } },
    async update() { assert.fail("Casting must not write the spellbook's usage pool"); }
  };
  globalThis.game = { user: player, users: { get: id => ({ player, gm })[id] }, messages };
  globalThis.foundry = { utils: { deepClone: structuredClone } };
  globalThis.fromUuid = async uuid => uuid === actor.uuid ? actor : uuid === book.uuid ? book : undefined;
  globalThis.ChatMessage = { getSpeaker: () => ({ actor: actor.uuid }) };
  globalThis.ui = { notifications: { warn: message => warnings.push(message) } };
  globalThis.Dialog = class { constructor(data) { dialogs.push(data); } render() { return this; } };
  globalThis.Roll = class {
    constructor(formula) { formulas.push(formula); this.result = formula; }
    async evaluate() {
      this.dice = [{ results: dice.map(result => ({ result })) }];
      this.total = dice.reduce((sum, die) => sum + die, 0) + Number(this.result.split("+ ")[1]);
    }
    async toMessage(data) {
      const message = { ...data, id: String(messages.size), author: player, whisper: [],
        state: structuredClone(data.flags[CHAT_SCOPE].rollState),
        getFlag() { return this.state; },
        async update(update) { this.state = structuredClone(update[`flags.${CHAT_SCOPE}.rollState`]); this.content = update.content; }
      };
      messages.set(message.id, message);
      return message;
    }
  };
  return { actor, book, formulas, messages, dialogs, warnings };
}

test("casting saves the rank and leaves all resource and follow-up actions separate", async () => {
  const { actor, book, formulas } = fixture();
  const message = await castSpell(actor, book, { modifier: 1 });
  assert.deepEqual(formulas, ["2d10 + 3"]);
  assert.equal(message.state.spellRank, 2);
  assert.equal(message.state.tier, 1);
  assert.deepEqual(message.state.actions, {});
  assert.equal(actor.system.effort.value, 2);
  assert.equal(book.system.consumable.currentUD, 3);
  assert.match(message.content, /Small illusion/);
  assert.match(message.content, /1d10 \+ 2 \(spell rank\)/);
});

test("custom casting overrides are validated before rolling and unknown ranks remain unknown", async () => {
  const { actor, book, formulas } = fixture();
  book.name = "Custom Book";
  book.flags = {};
  book.system.traits = "";
  const unknown = await castSpell(actor, book);
  assert.equal(unknown.state.spellRank, null);
  assert.match(unknown.content, /Confirm the spell&#39;s rank/);
  const rankZero = await castSpell(actor, book, { spellRank: "0" });
  assert.equal(rankZero.state.spellRank, 0);
  assert.equal(book.system.spellRank, undefined);
  const count = formulas.length;
  for (const spellRank of [-1, 6, false, " ", "1d6", 2.5]) {
    await assert.rejects(castSpell(actor, book, { spellRank }), /rank from 0 to 5/);
  }
  assert.equal(formulas.length, count);
});

test("coordinated Effort changes casting reminders once without rolling Chaos or book usage", async () => {
  const { actor, book, formulas } = fixture();
  const message = await castSpell(actor, book);
  const request = { messageId: message.id, action: "expertise", key: "illusion" };
  const results = await Promise.allSettled([CrowsChatActions.execute(request, "player"), CrowsChatActions.execute(request, "player")]);
  assert.equal(results.filter(result => result.status === "fulfilled").length, 1);
  assert.equal(actor.system.effort.value, 1);
  assert.equal(message.state.tier, 2);
  assert.equal(message.state.spellRank, 2);
  assert.match(message.content, /No Chaos is needed for the displayed tier 2/);
  assert.doesNotMatch(message.content, /final result is still tier 1/);
  assert.equal(formulas.length, 1);
  assert.equal(book.system.consumable.currentUD, 3);
  await CrowsChatActions.execute({ messageId: message.id, action: "undo-expertise", revision: message.state.revision }, "gm");
  assert.equal(actor.system.effort.value, 2);
  assert.equal(message.state.tier, 1);
  assert.match(message.content, /final result is still tier 1/);
});

test("Effort tier 3 is not a crit, natural crit skips usage, and doom cannot spend Effort", async () => {
  let f = fixture({ dice: [6, 6] });
  let message = await castSpell(f.actor, f.book);
  await CrowsChatActions.execute({ messageId: message.id, action: "expertise", key: "illusion" }, "player");
  assert.equal(message.state.tier, 3);
  assert.equal(message.state.isCrit, false);
  assert.match(message.content, /Then roll spellbook usage dice/);
  f = fixture({ dice: [9, 10] });
  message = await castSpell(f.actor, f.book);
  assert.equal(message.state.isCrit, true);
  assert.match(message.content, /Do not roll spellbook usage dice/);
  f = fixture({ dice: [1, 1] });
  message = await castSpell(f.actor, f.book);
  assert.equal(message.state.isDoom, true);
  assert.match(message.content, /do not roll Chaos/);
  assert.match(message.content, /Then roll spellbook usage dice/);
  await assert.rejects(CrowsChatActions.execute({ messageId: message.id, action: "expertise", key: "illusion" }, "player"), /no longer be upgraded/);
  assert.equal(f.actor.system.effort.value, 2);
  assert.equal(f.book.system.consumable.currentUD, 3);
});

test("caster ownership, book identity, and depleted books reject casting before dice", async () => {
  const { actor, book, formulas } = fixture();
  actor.isOwner = false;
  await assert.rejects(castSpell(actor, book), /own the caster/);
  actor.isOwner = true;
  book.parent = { uuid: "Actor.someoneElse" };
  await assert.rejects(castSpell(actor, book), /caster's spellbook/);
  book.parent = actor;
  book.system.consumable.currentUD = 0;
  await assert.rejects(castSpell(actor, book), /depleted/);
  assert.deepEqual(formulas, []);
});

test("casting dialog shows inferred rank, accepts a one-cast override, and ignores duplicate submission", async () => {
  const { actor, book, dialogs, formulas } = fixture();
  showSpellcastDialog(actor, book);
  assert.match(dialogs[0].content, /name="spellRank"[^>]+value="2"/);
  const html = { find: selector => ({ val: () => selector.includes("spellRank") ? "5" : selector.includes("modifier") ? "0" : "standard" }) };
  await Promise.all([dialogs[0].buttons.cast.callback(html), dialogs[0].buttons.cast.callback(html)]);
  assert.equal(formulas.length, 1);
  assert.equal(game.messages.get("0").state.spellRank, 5);
  assert.equal(book.flags["fvtt-crows-pdf-importer"].spell.rank, 2);
  book.flags = {};
  book.name = "Custom Book";
  book.system.traits = "";
  showSpellcastDialog(actor, book);
  assert.match(dialogs[1].content, /value="" placeholder="Unknown"/);
  assert.match(dialogs[1].content, /leaving this blank does not assume rank 0/);
});
