import { test } from "node:test";
import assert from "node:assert/strict";
import { findTravelReferenceTable, resolveTravelReference } from "../module/reference-tables.mjs";

test("current treasure title wins over a legacy alias regardless of collection order", () => {
  const old = { name: "Minor Interesting Things" }, current = { name: "Minor Treasures" };
  assert.equal(findTravelReferenceTable([old, current], "Minor Treasures"), current);
  assert.equal(findTravelReferenceTable([current, old], "Minor Interesting Things"), old);
  assert.equal(findTravelReferenceTable([old], "Minor Treasures"), old);
  assert.equal(findTravelReferenceTable([{ name: " MAJOR  Things " }], "Major Treasures").name, " MAJOR  Things ");
});

test("renamed references use import identity or complete edition-specific pages, never arbitrary prefixes", () => {
  const from = (pages, key) => ({ name: "Custom", flags: {
    "fvtt-crows-pdf-importer": { source: { set: "ref", pages } },
    ...(key ? { "fvtt-crows-system": { importSource: { key } } } : {})
  } });
  const v2 = from([14]), v3 = from([15, 16]);
  assert.equal(findTravelReferenceTable([v2, v3], "Major Treasures"), v3);
  assert.equal(findTravelReferenceTable([v3, v2], "Major Interesting Things"), v2);
  assert.equal(findTravelReferenceTable([from([13, 14])], "Minor Treasures").name, "Custom");
  assert.equal(findTravelReferenceTable([from([14])], "Minor Treasures"), null);
  assert.equal(findTravelReferenceTable([v2], "Major Disasters"), null);
  assert.equal(findTravelReferenceTable([from([13, 14], "RollTable:unrelated table")], "Minor Treasures"), null);
  const tracked = from([99], "RollTable:minor treasures");
  assert.equal(findTravelReferenceTable([tracked], "Minor Treasures"), tracked);
});

test("world treasure overrides still win and compendium aliases resolve without creating world copies", async () => {
  const world = { name: "Minor Treasures" };
  assert.equal(await resolveTravelReference("Minor Treasures", [world], { get() { throw new Error("unexpected pack read"); } }), world);
  const document = { name: "Major Treasures", drawn: false };
  const packs = new Map([["world.crows-ref-tables", { documentName: "RollTable",
    async getIndex() { return { contents: [{ _id: "major", name: "Major Treasures" }] }; },
    async getDocument(id) { assert.equal(id, "major"); return document; }
  }]]);
  assert.equal(await resolveTravelReference("Major Interesting Things", [], packs), document);
});
