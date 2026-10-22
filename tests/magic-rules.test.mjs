import { test } from "node:test";
import assert from "node:assert/strict";
import { rollChaos, spellRankFor, spellReminderFor, validateSpellRank } from "../module/magic-rules.mjs";
import { castSpell } from "../module/spellcasting.mjs";

function chaosFixture(die = 5) {
  const formulas = [], messages = [], dialogs = [];
  globalThis.Roll = class {
    constructor(formula) { formulas.push(formula); this.formula = formula; }
    async evaluate() { this.total = die + Number(this.formula.match(/\+ (\d+)$/)[1]); }
    async toMessage(data) { messages.push(data); return data; }
  };
  globalThis.Dialog = class {
    constructor(data) { dialogs.push(data); }
    render() { return this; }
  };
  return { formulas, messages, dialogs };
}

test("Chaos adds rank to a d10, with the boundary at totals 7 and 8", async () => {
  for (const [die, rank, total, backlash] of [[7, 0, 7, false], [8, 0, 8, true],
    [5, 2, 7, false], [6, 2, 8, true], [2, 5, 7, false], [3, 5, 8, true], [10, 5, 15, true]]) {
    const { formulas, messages } = chaosFixture(die);
    const result = await rollChaos(rank);
    assert.deepEqual(formulas, [`1d10 + ${rank}`]);
    assert.equal(result.total, total);
    assert.equal(result.rank, rank);
    assert.equal(result.backlash, backlash);
    assert.equal(messages.length, 1);
    assert.match(messages[0].content, new RegExp(`${die} \\+ rank ${rank}`));
    assert.match(messages[0].content, backlash ? /MAGICAL BACKLASH/ : /NO BACKLASH/);
    assert.match(messages[0].content, /usage separately/);
    if (backlash) assert.match(messages[0].content, new RegExp(`1d100 \\+ ${rank}`));
  }
});

test("invalid explicit ranks never evaluate dice or publish a message", async () => {
  const { formulas, messages } = chaosFixture();
  for (const invalid of [-1, 6, 1.5, NaN, Infinity, "", " ", "2 + 5", "2d10", false, {}, []]) {
    await assert.rejects(rollChaos(invalid), /rank from 0 to 5/);
    assert.throws(() => validateSpellRank(invalid), /rank from 0 to 5/);
  }
  assert.deepEqual(formulas, []);
  assert.deepEqual(messages, []);
  assert.equal(validateSpellRank(" 0 "), 0);
  assert.equal(validateSpellRank("5"), 5);
});

test("legacy no-rank Chaos calls start blank and cancellation rolls nothing", async () => {
  const { dialogs, formulas } = chaosFixture();
  const pending = rollChaos();
  assert.equal(dialogs.length, 1);
  assert.match(dialogs[0].content, /value="" selected>Choose rank/);
  dialogs[0].buttons.cancel.callback();
  dialogs[0].close();
  assert.equal(await pending, null);
  assert.deepEqual(formulas, []);
  const closed = rollChaos(null);
  dialogs[1].close();
  assert.equal(await closed, null);
});

test("a legacy Chaos prompt accepts rank 0 and cannot submit its roll twice", async () => {
  const { dialogs, formulas } = chaosFixture(8);
  const pending = rollChaos();
  const html = { find: () => ({ val: () => "0" }) };
  const first = dialogs[0].buttons.roll.callback(html);
  const second = dialogs[0].buttons.roll.callback(html);
  dialogs[0].buttons.cancel.callback();
  dialogs[0].close();
  await Promise.all([first, second]);
  assert.equal((await pending).backlash, true);
  assert.deepEqual(formulas, ["1d10 + 0"]);
});

test("submitting a blank legacy Chaos prompt does not assume rank zero", async () => {
  const { dialogs, formulas } = chaosFixture();
  const pending = rollChaos();
  const rejection = assert.rejects(pending, /rank from 0 to 5/);
  await dialogs[0].buttons.roll.callback({ find: () => ({ val: () => "" }) });
  await rejection;
  assert.deepEqual(formulas, []);
});

test("rank lookup supports imported, legacy, and custom books without changing item data", () => {
  const item = { name: "Example Book R2", system: { spellRank: null, traits: "Illusion, Rank 2, Action" },
    flags: { "fvtt-crows-pdf-importer": { spell: { rank: 2 } } } };
  const before = structuredClone(item);
  assert.equal(spellRankFor(item), 2);
  assert.deepEqual(item, before);
  assert.equal(spellRankFor({ name: "Old Book R0" }), 0);
  assert.equal(spellRankFor({ system: { traits: "Conjuration, Rank 5, Action" } }), 5);
  assert.equal(spellRankFor({ system: { spellRank: 0, traits: "Rank 4" } }), 0);
  assert.equal(spellRankFor({ ...item, system: { ...item.system, spellRank: 3 } }), 3);
  assert.equal(spellRankFor({ name: "Custom Book", system: { isSpellbook: true } }), null);
  assert.equal(spellRankFor(undefined), null);
});

test("ambiguous or invalid old rank metadata needs confirmation instead of a guessed fallback", () => {
  assert.equal(spellRankFor({ name: "Example Book R1", flags: { "fvtt-crows-pdf-importer": { spell: { rank: 2 } } } }), null);
  assert.equal(spellRankFor({ name: "Example Book R2", system: { traits: "Rank 1" } }), null);
  assert.equal(spellRankFor({ system: { traits: "Rank 1, Rank 2" } }), null);
  assert.equal(spellRankFor({ system: { traits: "Rank 9" } }), null);
  assert.equal(spellRankFor({ name: "Example Book R9", flags: { "fvtt-crows-pdf-importer": { spell: { rank: 2 } } } }), null);
  assert.equal(spellRankFor({ name: "Example Book R2", system: { spellRank: false } }), null);
  assert.equal(spellRankFor({ name: "Custom Book", system: { traits: "Has Rank 2 in its description" } }), null);
});

test("an explicitly unknown imported rank overrides fabricated legacy labels but allows an explicit item rank", () => {
  const item = { name: "Supplemental Book R0", system: { spellRank: null, traits: "Illusion, Rank 0" },
    flags: { "fvtt-crows-pdf-importer": { spell: { rank: null, discipline: "Illusion" } } } };
  const before = structuredClone(item);
  assert.equal(spellRankFor(item), null);
  assert.deepEqual(item, before);
  assert.equal(spellRankFor({ ...item, system: { ...item.system, spellRank: 0 } }), 0);
  assert.equal(spellRankFor({ ...item, flags: { "fvtt-crows-pdf-importer": { spell: { rank: 0 } } } }), 0);
  assert.equal(spellRankFor({ ...item, flags: {} }), 0);
  assert.equal(spellRankFor({ name: "Legacy Book R3", system: { traits: "Rank 3" } }), 3);
});

test("an explicit casting rank zero overrides unknown import metadata without changing the book", async () => {
  globalThis.game = { user: { targets: new Set() } };
  globalThis.ChatMessage = { getSpeaker: () => ({}) };
  globalThis.Roll = class {
    constructor(formula) { this.result = formula; }
    async evaluate() { this.total = 8; this.dice = [{ results: [{ result: 4 }, { result: 4 }] }]; }
    async toMessage(data) { return data; }
  };
  const actor = { uuid: "Actor.caster", isOwner: true, type: "crow", name: "Caster", system: {} };
  const book = { name: "Supplemental Book R0", uuid: "Actor.caster.Item.book", parent: actor,
    system: { isSpellbook: true, spellRank: null, traits: "Illusion, Rank 0" },
    flags: { "fvtt-crows-pdf-importer": { spell: { rank: null } } } };
  const ordinary = await castSpell(actor, book);
  assert.equal(ordinary.flags["fvtt-crows-system"].rollState.spellRank, null);
  assert.match(ordinary.content, /Confirm the spell&#39;s rank/);
  const explicit = await castSpell(actor, book, { spellRank: 0 });
  assert.equal(explicit.flags["fvtt-crows-system"].rollState.spellRank, 0);
  assert.equal(book.flags["fvtt-crows-pdf-importer"].spell.rank, null);
  assert.equal(book.system.spellRank, null);
});

test("reminders use the current tier, preserve doom/crit rules, and leave lower-result choices manual", () => {
  const state = { kind: "spell", tier: 1, spellRank: 2 };
  assert.match(spellReminderFor(state), /final result is still tier 1, roll 1d10 \+ 2/);
  state.tier = 2;
  assert.match(spellReminderFor(state), /No Chaos is needed for the displayed tier 2/);
  assert.doesNotMatch(spellReminderFor(state), /final result is still tier 1/);
  assert.match(spellReminderFor(state), /choose a lower result manually; the card keeps its tier/);
  state.tier = 3;
  assert.match(spellReminderFor(state), /Then roll spellbook usage dice/);
  assert.doesNotMatch(spellReminderFor(state), /Do not roll spellbook usage dice/);
  assert.match(spellReminderFor({ ...state, isCrit: true }), /Do not roll spellbook usage dice/);
  assert.match(spellReminderFor({ ...state, isCrit: true }), /lowered critical casting causes backlash, ask the Ref/);
  const doom = spellReminderFor({ ...state, isDoom: true });
  assert.match(doom, /do not roll Chaos/);
  assert.match(doom, /1d100 \+ 2/);
  assert.match(doom, /Then roll spellbook usage dice/);
  assert.doesNotMatch(doom, /choose a lower/);
  assert.match(spellReminderFor({ kind: "spell", tier: 1 }), /Confirm the spell's rank/);
  assert.equal(spellReminderFor({ kind: "weapon", tier: 1 }), "");
});
