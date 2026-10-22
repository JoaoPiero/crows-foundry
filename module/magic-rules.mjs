const hasRank = value => value !== null && value !== undefined && value !== "";

/** Rank 0 is valid; a blank or unknown rank must never become 0 by coercion. */
export function validateSpellRank(value) {
  if (typeof value === "string" && /^[0-5]$/.test(value.trim())) return Number(value.trim());
  if (typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 5) return value;
  throw new Error("Choose a spell rank from 0 to 5 before rolling Chaos.");
}

/** Explicit system rank wins. Conflicting legacy hints require the caster to confirm a rank. */
export function spellRankFor(item) {
  const explicit = item?.system?.spellRank;
  try {
    if (hasRank(explicit)) return validateSpellRank(explicit);
    const imported = item?.flags?.["fvtt-crows-pdf-importer"]?.spell?.rank;
    // Older imports displayed an unknown rank as "Rank 0". Do not trust that fallback text.
    if (imported === null) return null;
    const name = String(item?.name ?? "").match(/\bR(\d+)\s*$/i)?.[1];
    const traits = String(item?.system?.traits ?? "").split(/[,;]/)
      .map(trait => trait.trim().match(/^Rank\s+(\S+)$/i)?.[1]).filter(hasRank);
    const ranks = [imported, name, ...traits].filter(hasRank).map(validateSpellRank);
    return ranks.length && ranks.every(rank => rank === ranks[0]) ? ranks[0] : null;
  } catch { return null; }
}

/** Playtest casting follow-ups are derived from the current, possibly Effort-adjusted state. */
export function spellReminderFor(state) {
  if (state.kind !== "spell") return "";
  let rank;
  try { rank = validateSpellRank(state.spellRank); } catch { rank = null; }
  const addRank = rank === null ? "spell rank" : `${rank} (spell rank)`;
  const missing = rank === null ? "Confirm the spell's rank (0-5) before any Chaos or backlash roll. " : "";
  const backlash = `The Ref rolls 1d100 + ${addRank} for a backlash instead of the spell.`;
  const duration = " Spell and backlash duration dice are separate from book usage.";
  if (state.isDoom) return `${missing}Doom causes a backlash directly; do not roll Chaos. ${backlash} Then roll spellbook usage dice.${duration}`;
  const chaos = `roll 1d10 + ${addRank} for Chaos; a total of 8 or higher causes a backlash instead of the spell`;
  if (state.isCrit) return `${missing}Resolve tier 3, or choose a lower result manually. The card keeps the rolled tier. If you choose tier 1, ${chaos}. Do not roll spellbook usage dice on a critical casting. If a lowered critical casting causes backlash, ask the Ref to settle the conflicting book-usage rules.${duration}`;
  const result = state.tier === 1
    ? `After any Effort increase, if the final result is still tier 1, ${chaos}.`
    : `No Chaos is needed for the displayed tier ${state.tier}. You may choose a lower result manually; the card keeps its tier. If you choose tier 1, ${chaos}.`;
  return `${missing}${result} Settle the final tier before resolving Chaos or effects. If Chaos causes backlash, the Ref rolls 1d100 + ${addRank} on the Backlashes table instead of resolving the spell. Otherwise, resolve the chosen spell effect. Then roll spellbook usage dice.${duration}`;
}

/** Existing no-argument macros prompt for the unidentified spell's rank, never assume one. */
function promptChaosRank() {
  return new Promise((resolve, reject) => {
    let submitted = false;
    new Dialog({ title: "Chaos: choose spell rank",
      content: `<form class="crows-dialog-form"><p>Use the final tier after Effort and any lower-result choice. Roll Chaos only for a non-doom tier 1 casting.</p>
        <div class="form-group"><label>Spell rank</label><select name="spellRank"><option value="" selected>Choose rank</option>
          ${[0, 1, 2, 3, 4, 5].map(rank => `<option value="${rank}">${rank}</option>`).join("")}</select></div></form>`,
      buttons: { roll: { label: "Roll Chaos", callback: async html => {
        if (submitted) return;
        submitted = true;
        try { resolve(await rollChaos(validateSpellRank(html.find('[name="spellRank"]').val()))); }
        catch (error) { reject(error); }
      } }, cancel: { label: "Cancel", callback: () => { if (!submitted) resolve(null); } } },
      close: () => { if (!submitted) resolve(null); }, default: "roll"
    }, { classes: ["crows", "dialog", "crows-dialog"] }).render(true);
  });
}

/** Standalone follow-up only: it never spends Effort, applies effects, or rolls book usage. */
export async function rollChaos(spellRank) {
  if (spellRank === undefined || spellRank === null) return promptChaosRank();
  const rank = validateSpellRank(spellRank);
  const formula = `1d10 + ${rank}`;
  const roll = new Roll(formula);
  await roll.evaluate();
  const total = roll.total;
  const backlash = total >= 8;
  const outcome = backlash
    ? `<div class="outcome doom"><i class="fas fa-bolt"></i> MAGICAL BACKLASH! (8 or higher)</div>
       <p class="flavor-sub">The backlash replaces the spell. The Ref rolls 1d100 + ${rank} on the Backlashes table in the Rules Book.</p>`
    : `<div class="outcome success"><i class="fas fa-check-circle"></i> NO BACKLASH (below 8)</div>
       <p class="flavor-sub">Resolve the chosen tier 1 spell effect.</p>`;
  const message = await roll.toMessage({ flavor: `Chaos Roll (${formula})`,
    content: `<div class="crows-roll-card"><div class="card-header"><i class="fas fa-magic"></i> Chaos Roll (${formula})</div>
      <div class="card-body"><div class="dice-roll-total">Result: <strong>${total}</strong> (${total - rank} + rank ${rank})</div>
        ${outcome}<p>Check spellbook usage separately after resolving this casting. Duration dice are separate.</p></div></div>` });
  return { roll, rank, total, backlash, message };
}
