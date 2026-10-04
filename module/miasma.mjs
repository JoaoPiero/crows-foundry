import { resolveTravelReference } from "./reference-tables.mjs";

/** Effect text comes from the user's imported Rules Book table; none is bundled. */
export const MIASMA_TABLE_NAME = "Miasma Effects";
/** The table's last row ends further Miasma effects, so it isn't recorded as an ongoing effect. */
export const MIASMA_FINAL_RESULT = 13;

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g,
  char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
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

  const body = effect ? `
        <div class="miasma-effects-body" style="font-size:0.85rem; line-height:1.45; color:#e2e8f0; display:flex; flex-direction:column; gap:8px;">
          <div class="effect-box primary-effect" style="background:rgba(0,0,0,0.3); border-left:3px solid #c084fc; padding:6px 10px; border-radius:0 4px 4px 0;">
            <strong style="color:#e9d5ff;"><i class="fas fa-exclamation-triangle"></i> 1st Effect:</strong>
            <p style="margin:4px 0 0 0;">${escapeHTML(effect.firstEffect)}</p>
          </div>
          <div class="effect-box secondary-effect" style="background:rgba(0,0,0,0.3); border-left:3px solid #38bdf8; padding:6px 10px; border-radius:0 4px 4px 0;">
            <strong style="color:#bae6fd;"><i class="fas fa-shield-alt"></i> 2nd Effect:</strong>
            <p style="margin:4px 0 0 0;">${escapeHTML(effect.secondEffect)}</p>
          </div>
        </div>
        ${!isFinal ? `
          <div class="crows-chat-actions" style="margin-top: 10px;">
            <button type="button" class="crows-miasma-apply-effect-btn" data-actor-id="${escapeHTML(actor.id)}" data-roll="${total}" data-title="${escapeHTML(effect.title)}" data-first="${encodeURIComponent(effect.firstEffect)}" data-second="${encodeURIComponent(effect.secondEffect)}" style="background: linear-gradient(135deg, #7e22ce, #6b21a8); border: 1px solid #a855f7; color: #f3e8ff; width: 100%; padding: 6px; border-radius: 4px; font-weight: 700; cursor: pointer;">
              <i class="fas fa-plus-circle"></i> Add Effect to Character Sheet
            </button>
          </div>` : ""}` : `
        <p class="miasma-table-missing" style="font-size:0.85rem; line-height:1.45; color:#e2e8f0; margin:0;">
          Look up <strong>${total}</strong> on the Miasma Effects table (Rules Book, p. 28) and record it with <em>Add Miasma Effect</em> on the character sheet.
          Import the Rules Book with Crows PDF Importer to show the result here.
        </p>`;

  const cardHtml = `
      <div class="crows-item-card miasma-effect-card" style="background: linear-gradient(135deg, #1e112a 0%, #100a18 100%); border: 1px solid rgba(168, 85, 247, 0.45); border-radius: 6px; padding: 10px 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);">
        <div class="card-header flexrow" style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(168, 85, 247, 0.3); padding-bottom:6px; margin-bottom:8px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <i class="fas fa-skull-crossbones" style="color:#c084fc; font-size:1.2rem;"></i>
            <div>
              <h3 style="margin:0; font-size:1.05rem; font-weight:700; color:#f3e8ff;">Miasma Effect${effect ? `: ${escapeHTML(effect.title)}` : ""}</h3>
              <div style="font-size:0.75rem; color:#d8b4fe;">Roll: <strong>${total}</strong> <span style="opacity:0.8;">(1d10 + ${cruelty} Cruelty)</span></div>
            </div>
          </div>
          <span class="badge" style="background:${isFinal ? '#7f1d1d' : '#581c87'}; color:#f3e8ff; border:1px solid ${isFinal ? '#ef4444' : '#9333ea'};">
            ${isFinal ? 'Final result' : 'Miasma Roll'}
          </span>
        </div>
        ${body}
      </div>
    `;

  await roll.toMessage({
    speaker: ChatMessage.getSpeaker({ actor: actor }),
    flavor: `${actor.name} rolled on the Miasma Effects table`,
    content: cardHtml
  });
  return { total, effect };
}
