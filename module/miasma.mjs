import { escapeHTML, rollFlags, renderRollState } from "./chat-state.mjs";
import { resolveTravelReference } from "./reference-tables.mjs";

/** Effect text comes from the user's imported Rules Book table; none is bundled. */
export const MIASMA_TABLE_NAME = "Miasma Effects";
/** The table's last row ends further Miasma effects, so it isn't recorded as an ongoing effect. */
export const MIASMA_FINAL_RESULT = 13;

/** Imported descriptions are escaped text; reduce them to plain text before re-escaping. */
const plainText = value => String(value ?? "").replace(/<[^>]*>/g, " ")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, "&")
  .replace(/\s+/g, " ").trim();

/** Look up a total on the imported table. Returns null when it's missing or not readable by this user. */
export async function miasmaTableResult(total, { tables = game.tables?.contents ?? [], packs = game.packs } = {}) {
  let table;
  try { table = await resolveTravelReference(MIASMA_TABLE_NAME, tables, packs); }
  catch (error) { console.warn("Crows | Miasma Effects table unavailable", error); return null; }
  const result = table?.results?.find(entry => entry.range?.[0] <= total && total <= entry.range?.[1]);
  if (!result) return null;
  // Result names are plain text; descriptions are HTML.
  const firstEffect = String(result.name ?? result.text ?? "").replace(/\s+/g, " ").trim();
  const secondEffect = plainText(result.description);
  // The printed table has no titles; the first sentence of the first effect names it on the sheet.
  const title = /^.*?[.!?](?=\s|$)/.exec(firstEffect)?.[0] ?? firstEffect;
  return { title, firstEffect, secondEffect };
}

/** Callable from sheets, chat, or macros without a sheet instance. */
export async function rollMiasmaEffect(actor, options = {}) {
  const cruelty = Number(actor.system.cruelty) || 0;
  const roll = new Roll(`1d10 + ${cruelty}`);
  await roll.evaluate();
  const total = roll.total;
  const effect = await miasmaTableResult(total, options);
  const isFinal = total >= MIASMA_FINAL_RESULT;

  const state = { version: 1, kind: "miasma-effect", actorUuid: actor.uuid,
    revision: 0, actions: {}, total, cruelty, effect, isFinal };

  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor: actor }),
    flavor: `${escapeHTML(actor.name)} rolled on the Miasma Effects table`,
    content: renderRollState(state),
    flags: rollFlags(state)
  });
  return { total, effect };
}
