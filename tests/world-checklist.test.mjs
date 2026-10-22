import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { WORLD_CHECKLIST, checklistEntries, checklistRevision, hasExistingWorldContent, checklistMarkdown } from "../module/world-checklist.mjs";

globalThis.FormApplication = class {
  static get defaultOptions() { return {}; }
  render(force) { this.rendered = force; opened.push(this.constructor.name); return this; }
  async close() { this.rendered = false; this.closed = true; }
};
const { CrowsWorldChecklist } = await import("../module/apps/world-checklist.mjs");
let opened;

function user(id, isGM) {
  const flags = {};
  return { id, isGM, flags, getFlag: (scope, key) => flags[key], async setFlag(scope, key, value) { flags[key] = value; } };
}

function fixture({ existing = true, asPlayer = false, initialized = false } = {}) {
  opened = [];
  CrowsWorldChecklist.instance = undefined;
  const gm = user("gm", true), player = user("player", false), users = [gm, player];
  users.activeGM = gm;
  const stored = new Map(), definitions = new Map(), menus = new Map(), writes = [];
  if (initialized) stored.set("worldChecklistBaseline", { revision: checklistRevision(), existing });
  globalThis.ui = { windows: {} };
  globalThis.game = { user: asPlayer ? player : gm, users, actors: new Map(existing ? [["actor", {}]] : []),
    settings: {
      register(scope, key, data) { definitions.set(key, data); if (!stored.has(key)) stored.set(key, data.default); },
      registerMenu(scope, key, data) { menus.set(key, data); },
      get(scope, key) { return stored.get(key); },
      async set(scope, key, value) { writes.push({ user: game.user.id, key, value }); stored.set(key, value); definitions.get(key)?.onChange?.(value); }
    } };
  CrowsWorldChecklist.register();
  return { gm, player, stored, definitions, menus, writes };
}

test("existing-world startup shows one checklist instead of the new-world welcome", async () => {
  const { writes, stored } = fixture();
  await CrowsWorldChecklist.onReady();
  assert.deepEqual(opened, ["CrowsWorldChecklist"]);
  assert.equal(writes.length, 1);
  assert.equal(stored.get("worldChecklistBaseline").existing, true);
  const refEntries = CrowsWorldChecklist.instance.getData().ref;
  assert.ok(refEntries.some(entry => entry.id === "village-cycle"));
  assert.ok(refEntries.some(entry => entry.id === "effort-scene-tokens"));
  assert.ok(refEntries.every(entry => entry.audience === "gm"));
});

test("empty worlds keep Start Here and do not get a conversion popup after creating their first Crow", async () => {
  const { gm, stored, writes } = fixture({ existing: false });
  await CrowsWorldChecklist.onReady();
  assert.deepEqual(opened, ["CrowsSetupGuide"]);
  assert.equal(stored.get("worldChecklistBaseline").existing, false);
  gm.flags.setupGuideSeen = true;
  game.actors.set("new-crow", {});
  opened.length = 0;
  await CrowsWorldChecklist.onReady();
  assert.deepEqual(opened, []);
  assert.equal(writes.length, 1);
});

test("scene-only worlds and prior setup visits count as existing worlds", () => {
  assert.equal(hasExistingWorldContent({ scenes: new Map([["scene", {}]]) }), true);
  assert.equal(hasExistingWorldContent({ users: [{ getFlag: () => true }] }), true);
  assert.equal(hasExistingWorldContent({ actors: new Map(), users: [] }), false);
});

test("players wait for the Ref's baseline and receive their own role-appropriate reminder", async () => {
  const { gm, player, writes } = fixture({ asPlayer: true });
  await CrowsWorldChecklist.onReady();
  assert.deepEqual(opened, []);
  assert.equal(writes.length, 0);
  // A setting change from the connected Ref reaches this player's client.
  await game.settings.set("fvtt-crows-system", "worldChecklistBaseline", { revision: checklistRevision(), existing: true });
  const app = CrowsWorldChecklist.instance;
  const common = app.getData().common.map(entry => entry.id);
  for (const id of ["effort-grants", "magic-wearables", "spell-ranks", "character-content"]) assert.ok(common.includes(id));
  assert.ok(!common.includes("village-cycle"));
  assert.deepEqual(app.getData().ref, []);
  await app.dismiss();
  assert.equal(player.flags.worldChecklistSeen, checklistRevision(false));
  assert.equal(gm.flags.worldChecklistSeen, undefined);
  assert.equal(CrowsWorldChecklist.showIfNeeded(), undefined);
});

test("Later and the window close leave the next-load reminder; Got it dismisses only this user's revision", async () => {
  const { gm, player } = fixture({ initialized: true });
  await CrowsWorldChecklist.onReady();
  await CrowsWorldChecklist.instance.close();
  assert.equal(gm.flags.worldChecklistSeen, undefined);
  await CrowsWorldChecklist.onReady();
  await CrowsWorldChecklist.instance.dismiss();
  opened.length = 0;
  await CrowsWorldChecklist.onReady();
  assert.deepEqual(opened, [], "Do not replace a dismissed upgrade notice with Start Here");
  game.user = player;
  assert.equal(CrowsWorldChecklist.showIfNeeded().rendered, true);
});

test("a failed dismissal stays open and can be retried without losing the reminder", async () => {
  const { gm } = fixture({ initialized: true });
  const app = CrowsWorldChecklist.showIfNeeded();
  const save = gm.setFlag;
  gm.setFlag = async () => { throw new Error("offline"); };
  await assert.rejects(app.dismiss(), /offline/);
  assert.equal(app.rendered, true);
  assert.equal(gm.flags.worldChecklistSeen, undefined);
  gm.setFlag = save;
  await app.dismiss();
  assert.equal(app.rendered, false);
});

test("menu access stays available to players after dismissal", async () => {
  const { menus } = fixture({ asPlayer: true, initialized: true });
  assert.equal(menus.get("worldChecklist").restricted, false);
  assert.equal(menus.get("worldChecklist").type, CrowsWorldChecklist);
  await CrowsWorldChecklist.showIfNeeded().dismiss();
  assert.equal(new CrowsWorldChecklist().render(true).rendered, true);
});

test("new advice reopens an existing world's reminder, while Ref-only changes do not re-notify players", async () => {
  const { gm, player } = fixture({ initialized: true });
  gm.flags.worldChecklistSeen = checklistRevision(true);
  player.flags.worldChecklistSeen = checklistRevision(false);
  const entry = WORLD_CHECKLIST.entries.find(entry => entry.audience === "gm");
  entry.revision++;
  try {
    await CrowsWorldChecklist.onReady();
    assert.equal(CrowsWorldChecklist.instance.rendered, true);
    await CrowsWorldChecklist.instance.close();
    game.user = player;
    assert.equal(CrowsWorldChecklist.showIfNeeded(), undefined);
  } finally { entry.revision--; }
});

test("published change notes contain exactly the same checklist as the popup", async () => {
  const markdown = await readFile(new URL("../CHANGELOG.md", import.meta.url), "utf8");
  const block = markdown.replace(/\r\n/g, "\n").split("<!-- world-checklist:start -->")[1]?.split("<!-- world-checklist:end -->")[0]?.trim();
  assert.equal(block, checklistMarkdown());
  assert.equal(new Set(WORLD_CHECKLIST.entries.map(entry => entry.id)).size, WORLD_CHECKLIST.entries.length);
  assert.ok(checklistEntries(false).every(entry => entry.audience === "all"));
});
