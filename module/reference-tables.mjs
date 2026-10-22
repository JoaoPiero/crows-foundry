/** Imported reference RollTables, found by name in the world or the Ref Tables compendium. */
const normalizeTableName = name => String(name ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const treasureFamilies = [
  { names: ["minor treasures", "minor interesting things", "minor things"], pages: { 2: [12, 13], 3: [13, 14] } },
  { names: ["major treasures", "major interesting things", "major things"], pages: { 2: [14], 3: [15, 16] } }
];
export function findTravelReferenceTable(tables, name) {
  const expected = normalizeTableName(name);
  const family = treasureFamilies.find(group => group.names.includes(expected));
  const aliases = new Set(family?.names ?? [expected]);
  const sourceName = table => normalizeTableName(table.flags?.["fvtt-crows-system"]?.importSource?.key?.replace(/^[^:]*:/, ""));
  // A current title must win over an obsolete alias when both editions are present.
  const exact = tables.find(table => normalizeTableName(table.name) === expected)
    ?? tables.find(table => sourceName(table) === expected);
  if (exact) return exact;
  const alias = tables.find(table => aliases.has(normalizeTableName(table.name)) || aliases.has(sourceName(table)));
  if (alias) return alias;
  if (!family) return null;
  // Older imports omit edition metadata. Match only complete, known edition-specific page signatures.
  for (const edition of expected.endsWith("treasures") ? [3, 2] : [2, 3]) {
    const pages = family.pages[edition];
    const match = tables.find(table => {
      const identity = sourceName(table);
      if (identity && !aliases.has(identity)) return false;
      const source = table.flags?.["fvtt-crows-pdf-importer"]?.source;
      const actual = source?.pages ?? [source?.page];
      return source?.set === "ref" && actual.length === pages.length && pages.every(page => actual.includes(page));
    });
    if (match) return match;
  }
  return null;
}

const REF_TABLE_PACK = "world.crows-ref-tables";
export async function readTravelCompendiumIndex(packs) {
  const pack = packs?.get(REF_TABLE_PACK);
  if (!pack || pack.documentName !== "RollTable") return [];
  const index = await pack.getIndex({fields:["flags.fvtt-crows-system.importSource", "flags.fvtt-crows-pdf-importer.source"]});
  return index.contents;
}

export async function resolveTravelReference(name, worldTables, packs) {
  const worldTable = findTravelReferenceTable(worldTables, name);
  if (worldTable) return worldTable;
  const index = await readTravelCompendiumIndex(packs);
  const match = findTravelReferenceTable(index, name);
  return match ? packs.get(REF_TABLE_PACK).getDocument(match._id ?? match.id) : null;
}
