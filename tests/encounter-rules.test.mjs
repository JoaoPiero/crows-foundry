import { test } from "node:test";
import assert from "node:assert/strict";
import { encounterOutcome, migrateDungeonEN, migrateTravelEN, encounterProgress } from "../module/encounter-rules.mjs";
import { rollEncounterCheck } from "../module/encounter-check.mjs";
import { initialTravelState, applyTravelAction } from "../module/travel-state.mjs";
import { travelJournalHTML } from "../module/travel-journal.mjs";

test("all d10 outcomes use roll-under EN, with only natural 1 immediate", () => {
  for (let en = 1; en <= 11; en++) {
    const outcomes = Array.from({length:10}, (_, i) => encounterOutcome(i + 1, en));
    assert.equal(outcomes.filter(value => value === "immediate").length, 1);
    assert.equal(outcomes[0], "immediate");
    assert.equal(outcomes.filter(value => value !== "quiet").length, Math.min(en, 10));
    if (en <= 10) assert.equal(outcomes[en - 1], en === 1 ? "immediate" : "warning");
  }
  for (const en of [0, -1, 1.5, NaN, Infinity, "3", Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => encounterOutcome(1, en), /whole number/);
  }
});

test("default standalone check is EN 3 and invalid EN never rolls or posts", async () => {
  let rolls = 0, posts = 0;
  globalThis.Roll = class {
    constructor(formula) { assert.equal(formula, "1d10"); rolls++; }
    async evaluate() { this.total = 3; }
    async toMessage(message) { posts++; assert.match(message.content, /Rolled 3 &le; EN 3/); }
  };
  await assert.rejects(rollEncounterCheck(0), /1 or more/);
  assert.equal(rolls, 0);
  assert.deepEqual(await rollEncounterCheck(), {result:3,en:3});
  assert.equal(rolls, 1);
  assert.equal(posts, 1);
});

test("timer migration converts presets and custom chances once, preserving clock and pending claim", () => {
  for (const [oldEN, en] of [[9,3],[8,4],[7,5],[6,5],[10,1],[11,1],[0,11]]) {
    const old = {en:oldEN,turn:6,isRunning:true,endsAt:45678,resolvingTurn:true};
    const next = migrateDungeonEN(old);
    assert.equal(next.en, en);
    assert.equal(next.enMigration.originalEN, oldEN);
    assert.deepEqual(migrateDungeonEN(JSON.parse(JSON.stringify(next))), next);
    assert.deepEqual({...next,en:oldEN,encounterRules:undefined,enMigration:undefined}, {...old,encounterRules:undefined,enMigration:undefined});
    assert.equal(old.en, oldEN);
  }
  assert.equal(migrateDungeonEN({en:9,encounterRules:3}).en, 9);
});

const oldDay = (overrides = {}) => ({...initialTravelState(), encounterRules:2, session:"old", step:"travel", pace:"slow", travelEN:8, restEN:8, ...overrides});
const act = (state, request) => applyTravelAction(state, {session:state.session,...request}, {
  user:{active:true,isGM:true},users:[],actors:[],sessionId:"new"
});

test("old active pace defaults convert; custom values and modifiers preserve their meaning once", () => {
  for (const [pace, oldEN, en] of [["slow",8,2],["normal",7,4],["fast",6,6]]) {
    const next = migrateTravelEN(oldDay({pace,travelEN:oldEN,restEN:oldEN}));
    assert.deepEqual([next.travelEN,next.restEN], [en,en]);
    assert.equal(next.encounterRules, 3);
  }
  const old = oldDay({travelEN:10,restEN:6,adjusted:{travelEN:true,restEN:true},
    records:{a:{travelEN:2,restEN:-2,hexes:1,notes:"Found a shortcut"}},
    encounters:[{result:"10",en:8,kind:"Travel",notes:"Already resolved"}]});
  const snapshot = structuredClone(old);
  const next = migrateTravelEN(old);
  assert.deepEqual([next.travelEN,next.restEN], [1,5]);
  assert.deepEqual(next.records.a, {travelEN:-2,restEN:2,hexes:1,notes:"Found a shortcut"});
  assert.deepEqual(next.encounters, [{...old.encounters[0],encounterRules:2}]);
  assert.deepEqual(migrateTravelEN(JSON.parse(JSON.stringify(next))), next);
  assert.deepEqual(old, snapshot);
  const legacy = oldDay({travelEN:9}); delete legacy.adjusted; delete legacy.encounterRules;
  assert.equal(act(legacy,{action:"pace",pace:"normal"}).travelEN, 2);
});

test("old completed days retain journal values; reopening converts live totals, never old results", () => {
  const old = oldDay({step:"complete",encounters:[{kind:"Travel",en:8,result:"9"}]});
  delete old.encounterRules;
  const historical = migrateTravelEN(old);
  assert.equal(historical.travelEN, 8);
  assert.match(travelJournalHTML(historical), /Encounter rules:<\/strong> Playtest 2/);
  assert.match(travelJournalHTML(historical), /Travel EN<\/td><td>8<\/td>/);
  const annotated = act(historical,{action:"overview",field:"notes",value:"A note for the journal"});
  assert.equal(annotated.travelEN,8);
  assert.equal(annotated.encounterRules,2);
  const finished = act(historical,{action:"finish"});
  assert.equal(migrateTravelEN(finished).travelEN, 8);
  const reopened = act(historical,{action:"step",step:"travel"});
  assert.equal(reopened.travelEN, 2);
  assert.equal(reopened.encounters[0].en, 8);
  assert.equal(reopened.encounters[0].result, "9");
  assert.equal(reopened.encounters[0].encounterRules, 2);
  assert.equal(act(historical,{action:"start"}).encounterRules, 3);
});

test("check progress separates rest, ignores empty placeholders, and counts earlier or manual results", () => {
  assert.deepEqual(encounterProgress([{kind:"Travel",result:""},{kind:"Rest",result:"   "}]), {travel:0,rest:0});
  assert.deepEqual(encounterProgress([{kind:"Travel",result:"9",encounterRules:2},{result:"Resolved at table"},{kind:"Rest",result:"1"}]), {travel:2,rest:1});
});

test("new pace and journal defaults agree and an explicit travel record keeps its original context", () => {
  for (const [pace,en] of [["slow",2],["normal",4],["fast",6]]) {
    const day = act(act(initialTravelState(),{action:"start"}),{action:"pace",pace});
    assert.deepEqual([day.travelEN,day.restEN],[en,en]);
    assert.match(travelJournalHTML(day), new RegExp(`Travel EN</td><td>${en}</td>`));
    const rest = {...day,step:"rest"};
    const next = act(rest,{action:"encounter",result:"3",en,kind:"Travel"});
    assert.equal(next.encounters[0].kind, "Travel");
    assert.equal(next.encounters[0].encounterRules, 3);
  }
});
