/** Imported reference RollTables, found by name in the world or the Ref Tables compendium. */
const normalizeTableName = name => String(name ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
export function findTravelReferenceTable(tables, name) {
  const expected = normalizeTableName(name);
  const aliases = new Set([expected, expected.replace("interesting ", "")]);
  const matches = table => {
    const key = table.flags?.["fvtt-crows-system"]?.importSource?.key;
    return aliases.has(normalizeTableName(table.name)) || (key && aliases.has(normalizeTableName(key.replace(/^[^:]*:/, ""))));
  };
  const exact = tables.find(matches);
  if (exact) return exact;
  // Ref-book source pages identify renamed imported tables without result-text matching.
  const pages = expected.startsWith("major ") ? [14] : expected.startsWith("minor ") ? [12, 13] : [];
  if (!pages.length) return null;
  return tables.find(table => {
    const source = table.flags?.["fvtt-crows-pdf-importer"]?.source;
    const actual = source?.pages ?? [source?.page];
    return source?.set === "ref" && actual.length === pages.length && pages.every(page => actual.includes(page));
  }) ?? null;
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
