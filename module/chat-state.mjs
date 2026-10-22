import { spellReminderFor } from "./magic-rules.mjs";
export const CHAT_SCOPE = "fvtt-crows-system";
export const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g,
  char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

/** Preserve only the formatting emitted by weapon damage evaluation. */
export function formatDamage(value) {
  return String(value ?? "").split(/(<\/?strong>|<span class="formula"(?: style="font-size: 0\.85em; opacity: 0\.85;")?>|<\/span>)/g)
    .map((part, index) => index % 2
      ? (part.startsWith("<span") ? '<span class="formula">' : part)
      : escapeHTML(part)).join("");
}

export function createRollState(actor, data) {
  return { version: 1, effortRules: 3, actorUuid: actor.uuid, actorName: actor.name,
    expertiseAllowed: actor.type === "crow" || (actor.type === "monster" && !!actor.system?.customExpertises?.length), revision: 0, actions: {},
    targets: Array.from(game.user.targets ?? []).filter(t => t.actor).map(t => ({
      uuid: t.document?.uuid ?? t.uuid, name: t.name
    })), ...data };
}

export function rollFlags(state) { return { [CHAT_SCOPE]: { rollState: state } }; }
export function getRollState(message) { return message.getFlag(CHAT_SCOPE, "rollState"); }

export function renderUndoExpertise(state) {
  if (state?.effortRules !== 3 || !state?.expertise || state.actions?.expertise?.status !== "applied"
    || Object.values(state.actions).some(action => ["pending", "needs review"].includes(action.status))) return "";
  return '<button type="button" class="crows-state-action crows-action-expertise" data-action="undo-expertise" title="Restore the original tier and refund 1 Effort">Undo Effort (Ref/GM)</button>';
}

export function renderReviewActions(state) {
  return Object.entries(state?.actions ?? {}).filter(([, action]) => ["pending", "needs review"].includes(action.status))
    .map(([key]) => `<button type="button" class="crows-state-action" data-action="review" data-key="${escapeHTML(key)}">Review uncertain action (Ref/GM)</button>`).join("");
}

/** Render from persisted data; HTML is never read back to determine a roll's result. */
export function renderRollState(state) {
  if (state.kind === "miasma-effect") return renderMiasmaEffectState(state);
  const outcome = state.special && !state.expertise ? state.special : state.outcomes[state.tier];
  const busy = Object.values(state.actions).some(action => action.status !== "cancelled");
  let actions = "";
  if (state.effortRules === 3 && state.expertiseAllowed && !state.isDoom && state.tier < 3 && !state.expertise && !busy) {
    actions += '<button type="button" class="crows-state-action crows-action-expertise" data-action="expertise">Spend 1 Effort (+1 Tier)</button>';
  }
  if (outcome.numericDamage > 0) {
    for (const [index, target] of (state.targets.length ? state.targets : [null]).entries()) {
      const saved = target && state.actions[`damage:${target.uuid}`];
      const applied = saved?.status !== "cancelled" && saved;
      actions += `<button type="button" class="crows-state-action crows-action-damage" data-action="damage" data-target-index="${target ? index : -1}" ${applied ? "disabled" : ""}>
        ${applied ? escapeHTML(`${applied.status}${applied.damageTotal != null ? ` (${applied.damageTotal} damage)` : ""}`) : `Apply ${outcome.numericDamage}${outcome.piercing ? " Piercing" : ""} Damage to ${escapeHTML(target?.name ?? "Target")}`}</button>`;
    }
  }
  actions += renderUndoExpertise(state);
  actions += renderReviewActions(state);
  if (state.kind === "miasma" && (!state.actions.miasma || state.actions.miasma.status === "cancelled")) {
    if (state.tier === 1) actions += '<button type="button" class="crows-state-action crows-action-miasma crows-action-gain" data-action="gain">Gain +1 Cruelty & Roll Miasma Effect</button>';
    if (state.tier === 3) actions += '<button type="button" class="crows-state-action crows-action-miasma crows-action-purge" data-action="clear">Purge All Cruelty</button>';
  }
  const spellReminder = spellReminderFor(state);
  return `<div class="crows-roll-card"><div class="card-header">${escapeHTML(state.title)}</div>
    <div class="card-body"><div class="dice-roll-total">Roll: <strong>${state.total}</strong> <span class="formula">(${escapeHTML(state.formula)})</span></div>
    <div class="outcome ${escapeHTML(outcome.tierClass ?? "success")}">${escapeHTML(outcome.tierTitle)}</div>
    ${outcome.damageDesc ? `<div class="damage-block">${formatDamage(outcome.damageDesc)}</div>` : ""}
    ${spellReminder ? `<p class="spell-reminder">${escapeHTML(spellReminder)}</p>` : ""}
    ${state.meta ? `<div class="weapon-meta">${escapeHTML(state.meta)}</div>` : ""}
    ${state.expertise ? `<div class="expertise-applied-tag">${escapeHTML(state.expertise.label)} applied (+1 Tier${state.effortRules === 3 ? "; 1 Effort spent" : ""})</div>` : ""}
    ${state.reviews?.length ? `<p>Ref reviewed ${state.reviews.length} uncertain action(s). Latest: ${escapeHTML(state.reviews.at(-1).resolution)}${state.reviews.at(-1).note ? ` — ${escapeHTML(state.reviews.at(-1).note)}` : ""}. Actor resources were corrected manually.</p>` : ""}
    ${state.expertiseUndone && Object.entries(state.actions).some(([key, action]) => key.startsWith("damage:") && action.status === "applied")
      ? '<p>Expertise was undone. Previously applied damage is unchanged; the Ref/GM must check and correct it manually.</p>' : ""}
    ${Object.values(state.actions).some(action => action.status === "needs review" || action.status === "pending")
      ? '<p>A document update is pending or needs GM review. Do not repeat it manually without checking the actor.</p>' : ""}
    <div class="crows-chat-actions flexcol">${actions}</div></div></div>`;
}

/** A token UUID must never fall back to its base world actor if the token was deleted. */
export async function resolveActor(uuid) {
  const document = await fromUuid(uuid);
  return document?.documentName === "Token" ? document.actor : document;
}

export function damageSnapshot(actor) {
  return JSON.stringify({ system: actor.toObject().system,
    items: actor.items.contents.map(item => item.toObject()).sort((a, b) => a._id.localeCompare(b._id)) });
}

/** Rebuild the effect card from saved content and its coordinated action status. */
function renderMiasmaEffectState(state) {
  const { effect, total, cruelty, isFinal } = state;
  const action = state.actions["miasma-effect"];
  const claimed = action && action.status !== "cancelled";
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
            <button type="button" class="crows-state-action" data-action="miasma-effect" ${claimed ? "disabled" : ""}>
              ${claimed ? escapeHTML(action.status === "applied" ? "Added to Character Sheet" : action.status) : '<i class="fas fa-plus-circle"></i> Add Effect to Character Sheet'}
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
        <div class="crows-chat-actions">${renderReviewActions(state)}</div>
        ${["pending", "needs review"].includes(action?.status) ? '<p>Check the character sheet before retrying. This effect needs Ref/GM review.</p>' : ""}
      </div>
    `;

  return cardHtml;
}
