import { DUNGEON_EN, encounterOutcome, validateEN } from "./encounter-rules.mjs";

/** Shared by standalone checks and the timer's combined end-of-turn card. */
export async function evaluateEncounterCheck(en = DUNGEON_EN) {
  validateEN(en);
  const roll = new Roll("1d10");
  await roll.evaluate();
  return { roll, result: roll.total, en, outcome: encounterOutcome(roll.total, en) };
}

export function encounterOutcomeHTML({ result, en, outcome }, { travel = false, rest = false } = {}) {
  if (outcome === "immediate") return `<div class="outcome doom"><i class="fas fa-skull-crossbones"></i> IMMEDIATE ENCOUNTER! (Rolled 1)</div>
    <p class="flavor-sub">An encounter occurs immediately. The Ref determines its nature.</p>`;
  if (outcome === "warning") return `<div class="outcome mixed"><i class="fas fa-exclamation-triangle"></i> ENCOUNTER WARNING (Rolled ${result} &le; EN ${en})</div>
    <p class="flavor-sub">The party detects signs/sounds of a coming encounter. ${rest ? "The Ref decides when the encounter occurs during the rest." : travel ? "The Ref decides when the encounter occurs during the travel day." : "The encounter occurs during the next Dungeon Turn."}</p>`;
  return `<div class="outcome success"><i class="fas fa-shield-alt"></i> ALL QUIET (Rolled ${result} &gt; EN ${en})</div>
    <p class="flavor-sub">${rest ? "No rest encounter on this check." : travel ? "No travel encounter on this check." : "No encounter this turn."}</p>`;
}

export async function rollEncounterCheck(en = DUNGEON_EN, { travel = false, rest = false } = {}) {
  const check = await evaluateEncounterCheck(en);
  const heading = rest ? "Rest Encounter Check" : travel ? "Travel Encounter Check" : "Dungeon Encounter Check";
  const content = `<div class="crows-roll-card">
    <div class="card-header danger"><i class="fas fa-dungeon"></i> ${heading} (EN ${en})</div>
    <div class="card-body">
      <div class="dice-roll-total">D10 Check: <strong>${check.result}</strong> vs EN ${en}</div>
      ${encounterOutcomeHTML(check, { travel, rest })}
    </div>
  </div>`;
  await check.roll.toMessage({ flavor: `${heading} (EN ${en})`, content });
  return { result: check.result, en };
}
