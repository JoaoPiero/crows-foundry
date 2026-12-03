import { test } from "node:test";
import assert from "node:assert/strict";
import { rollEncounterCheck } from "../module/encounter-check.mjs";

test("shared roller keeps dungeon wording and uses travel timing without rolling a table", async () => {
  let result = 8;
  const messages = [];    // public chat (toMessage)
  const gmMessages = [];  // GM-only whispers (ChatMessage.create)

  globalThis.Roll = class {
    constructor() {}
    async evaluate() { this.total = result; }
    async toMessage(message) { messages.push(message); }
  };
  globalThis.ChatMessage = { create: async msg => gmMessages.push(msg) };
  globalThis.game = { users: { filter: () => [] } };

  // Dungeon check: no table roll, public message mentions Dungeon Turn
  await rollEncounterCheck(8);
  assert.match(messages.at(-1).content, /next Dungeon Turn/);

  // Travel encounter: public message has outcome + timing, NOT table results
  await rollEncounterCheck(8, { travel: true });
  assert.match(messages.at(-1).content, /ENCOUNTER/);
  assert.match(messages.at(-1).content, /Ref decides when/);
  assert.doesNotMatch(messages.at(-1).content, /Dungeon Turn/);

  // Rest encounter: public message mentions rest timing
  await rollEncounterCheck(8, { rest: true });
  assert.match(messages.at(-1).content, /Rest Encounter Check/);
  assert.match(messages.at(-1).content, /during the rest/);
  assert.doesNotMatch(messages.at(-1).content, /travel day|Dungeon Turn/);

  // No encounter: ALL QUIET
  result = 7; await rollEncounterCheck(8, { travel: true });
  assert.match(messages.at(-1).content, /ALL QUIET/);

  // Immediate encounter (rolled 10): public message has IMMEDIATE, no table results
  result = 10; await rollEncounterCheck(10, { travel: true });
  assert.match(messages.at(-1).content, /IMMEDIATE ENCOUNTER/);
  assert.doesNotMatch(messages.at(-1).content, /Monsters|ambush/);

  // Roll below EN: ALL QUIET
  assert.deepEqual(await rollEncounterCheck(11, { travel: true }), { result: 10, en: 11 });
  assert.match(messages.at(-1).content, /ALL QUIET/);

  await assert.rejects(rollEncounterCheck(-1), /whole number/);
});
