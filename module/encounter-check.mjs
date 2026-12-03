import { TABLES_BY_ID, ANY_MONSTER_TABLE, TRAVELER_ENCOUNTERS_TABLE, MIASMA_ENCOUNTERS_TABLE } from "./ref-tables.mjs";

// Dungeon-type d10 → table id mapping for auto-roll
const DUNGEON_TABLE_BY_TYPE = {
  "Angel Dungeon Encounters":        "angel-encounters",
  "Blood Dungeon Encounters":        "blood-encounters",
  "Demon Dungeon Encounters":        "demon-encounters",
  "Plant Dungeon Encounters":        "plant-encounters",
  "Undead Dungeon Encounters":       "undead-encounters",
};

const TRAVEL_ENCOUNTERS = [
  { min: 1,  max: 20,  name: "Any Monster",     color: "#ef4444", icon: "fa-skull",           sub: "anyMonster" },
  { min: 21, max: 40,  name: "Nearby Monster",  color: "#ef4444", icon: "fa-skull",           sub: "nearbyMonster" },
  { min: 41, max: 45,  name: "Bad Weather",     color: "#60a5fa", icon: "fa-cloud-showers-heavy", sub: null },
  { min: 46, max: 50,  name: "Merchant",        color: "#fbbf24", icon: "fa-coins",           sub: "merchant" },
  { min: 51, max: 70,  name: "Miasma-Touched",  color: "#a855f7", icon: "fa-biohazard",       sub: "miasma" },
  { min: 71, max: 75,  name: "Strong Miasma",   color: "#7c3aed", icon: "fa-skull-crossbones",sub: null },
  { min: 76, max: 80,  name: "Traveler",        color: "#34d399", icon: "fa-hiking",          sub: "traveler" },
  { min: 81, max: 100, name: "Wild Animal",     color: "#fb923c", icon: "fa-paw",             sub: "wildAnimal" },
];


function rollTable(table, die) {
  return table.find(e => die >= e.min && die <= e.max) ?? table[table.length - 1];
}

async function rollTravelEncounterTable() {
  const d100 = new Roll("1d100");
  await d100.evaluate();
  const main = rollTable(TRAVEL_ENCOUNTERS, d100.total);

  let subHtml = "";

  if (main.sub === "anyMonster") {
    const d10 = new Roll("1d10");
    await d10.evaluate();
    const sub = rollTable(ANY_MONSTER_TABLE.entries, d10.total);
    // Also auto-roll on that dungeon's encounter table
    const dungeonTableId = sub ? DUNGEON_TABLE_BY_TYPE[sub.result] : null;
    const dungeonTable   = dungeonTableId ? TABLES_BY_ID[dungeonTableId] : null;
    let dungeonGroupHtml = "";
    if (dungeonTable) {
      const dRollR = new Roll("1d100"); await dRollR.evaluate();
      const dEntryR = dungeonTable.entries.find(e => dRollR.total >= e.min && dRollR.total <= e.max)
                   ?? dungeonTable.entries[dungeonTable.entries.length - 1];
      dungeonGroupHtml = `<div class="enc-sub" style="margin-top:4px;">
        <span class="enc-sub-label">Group (d100):</span>
        <strong>${dEntryR.result}</strong>
        <span class="enc-sub-roll">(${dRollR.total})</span>
      </div>`;
    }
    // Monster Outdoor Behaviors
    const mobTable = TABLES_BY_ID["monster-outdoor-behaviors"];
    const mobRoll  = new Roll("1d100"); await mobRoll.evaluate();
    const mobEntry = mobTable.entries.find(e => mobRoll.total >= e.min && mobRoll.total <= e.max)
                  ?? mobTable.entries[mobTable.entries.length - 1];
    subHtml = `<div class="enc-sub"><span class="enc-sub-label">Dungeon Type:</span> <strong>${sub?.result}</strong> <span class="enc-sub-roll">(d10: ${d10.total})</span></div>
               ${dungeonGroupHtml}
               <div class="enc-sub" style="margin-top:4px;"><span class="enc-sub-label">Behavior:</span> <strong>${mobEntry.result}</strong> <span class="enc-sub-roll">(d100: ${mobRoll.total})</span></div>`;
  } else if (main.sub === "nearbyMonster") {
    // Roll Monster Outdoor Behaviors for nearby dungeon monster
    const mobTable = TABLES_BY_ID["monster-outdoor-behaviors"];
    const mobRoll  = new Roll("1d100"); await mobRoll.evaluate();
    const mobEntry = mobTable.entries.find(e => mobRoll.total >= e.min && mobRoll.total <= e.max)
                  ?? mobTable.entries[mobTable.entries.length - 1];
    subHtml = `<div class="enc-sub-desc">Roll on the encounter table of the monster type in the nearest dungeon.</div>
               <div class="enc-sub" style="margin-top:4px;"><span class="enc-sub-label">Behavior:</span> <strong>${mobEntry.result}</strong> <span class="enc-sub-roll">(d100: ${mobRoll.total})</span></div>`;
  } else if (main.sub === "merchant") {
    const salesTable  = TABLES_BY_ID["merchant-sales"];
    const guardsTable = TABLES_BY_ID["merchant-guards"];
    const sRoll = new Roll("1d100"); await sRoll.evaluate();
    const gRoll = new Roll("1d100"); await gRoll.evaluate();
    const sEntry = salesTable.entries.find(e => sRoll.total >= e.min && sRoll.total <= e.max) ?? salesTable.entries[salesTable.entries.length - 1];
    const gEntry = guardsTable.entries.find(e => gRoll.total >= e.min && gRoll.total <= e.max) ?? guardsTable.entries[guardsTable.entries.length - 1];
    subHtml = `<div class="enc-sub"><span class="enc-sub-label">Institution:</span> <strong>${sEntry.result}</strong> <span class="enc-sub-roll">(d100: ${sRoll.total})</span></div>
               <div class="enc-sub"><span class="enc-sub-label">Guards:</span> <strong>${gEntry.result}</strong> <span class="enc-sub-roll">(d100: ${gRoll.total})</span></div>`;
  } else if (main.sub === "miasma") {
    const d100b = new Roll("1d100");
    await d100b.evaluate();
    const sub = rollTable(MIASMA_ENCOUNTERS_TABLE.entries, d100b.total);
    const [subName, ...rest] = (sub?.result ?? "").split(" — ");
    const subDesc = rest.join(" — ");
    subHtml = `<div class="enc-sub"><span class="enc-sub-label">Encounter:</span> <strong>${subName}</strong> <span class="enc-sub-roll">(d100: ${d100b.total})</span></div>
               <div class="enc-sub-desc">${subDesc}</div>`;
  } else if (main.sub === "traveler") {
    const d10 = new Roll("1d10");
    await d10.evaluate();
    const sub = TRAVELER_ENCOUNTERS_TABLE.entries.find(e => e.min === d10.total);
    const [subName, ...rest] = (sub?.result ?? "").split(" — ");
    const subDesc = rest.join(" — ");
    const travelersTable = TABLES_BY_ID["travelers"];
    const tRoll = new Roll("1d100"); await tRoll.evaluate();
    const tEntry = travelersTable.entries.find(e => tRoll.total >= e.min && tRoll.total <= e.max) ?? travelersTable.entries[travelersTable.entries.length - 1];
    subHtml = `<div class="enc-sub"><span class="enc-sub-label">Encounter:</span> <strong>${subName}</strong> <span class="enc-sub-roll">(d10: ${d10.total})</span></div>
               <div class="enc-sub-desc">${subDesc}</div>
               <div class="enc-sub" style="margin-top:4px;"><span class="enc-sub-label">NPC type:</span> <strong>${tEntry.result}</strong> <span class="enc-sub-roll">(d100: ${tRoll.total})</span></div>`;
  } else if (main.sub === "wildAnimal") {
    // Auto-roll Wild Animal Reaction (d100)
    const warTable = TABLES_BY_ID["wild-animal-reaction"];
    const warRoll  = new Roll("1d100"); await warRoll.evaluate();
    const warEntry = warTable.entries.find(e => warRoll.total >= e.min && warRoll.total <= e.max)
                  ?? warTable.entries[warTable.entries.length - 1];
    subHtml = `<div class="enc-sub-desc" style="font-size:0.8rem;color:#8b949e;margin-bottom:4px;">Roll on the habitat animal table to determine which animal. Then:</div>
               <div class="enc-sub"><span class="enc-sub-label">Reaction:</span> <strong>${warEntry.result.split(' — ')[0]}</strong> <span class="enc-sub-roll">(d100: ${warRoll.total})</span></div>
               <div class="enc-sub-desc">${warEntry.result.split(' — ').slice(1).join(' — ')}</div>`;
  }

  return { main, d100total: d100.total, subHtml };
}

export async function rollEncounterCheck(en = 9, { travel = false, rest = false } = {}) {
  if (!Number.isInteger(en) || en < 0) throw new Error("EN must be a whole number of 0 or more.");
  const heading = rest ? "Rest Encounter Check" : travel ? "Travel Encounter Check" : "Dungeon Encounter Check";
  const roll = new Roll("1d10");
  await roll.evaluate();
  const result = roll.total;

  const isEncounter = result >= en;
  const isImmediate = result === 10 && isEncounter;
  const isOutdoor = travel || rest;

  let outcomeHtml = "";
  if (isImmediate) {
    outcomeHtml = `<div class="outcome doom"><i class="fas fa-skull-crossbones"></i> IMMEDIATE ENCOUNTER! (Rolled 10)</div>`;
  } else if (isEncounter) {
    outcomeHtml = `<div class="outcome mixed"><i class="fas fa-exclamation-triangle"></i> ENCOUNTER (Rolled ${result} &ge; EN ${en})</div>
                   <p class="flavor-sub">${rest ? "The Ref decides when the encounter occurs during the rest." : travel ? "The Ref decides when the encounter occurs during the travel day." : "The encounter occurs during the next Dungeon Turn."}</p>`;
  } else {
    outcomeHtml = `<div class="outcome success"><i class="fas fa-shield-alt"></i> ALL QUIET (Rolled ${result} &lt; EN ${en})</div>`;
  }

  // Public message: dice roll + encounter/no-encounter outcome (visible to all)
  const content = `
    <div class="crows-roll-card">
      <div class="card-header danger">
        <i class="fas fa-dungeon"></i> ${heading} (EN ${en})
      </div>
      <div class="card-body">
        <div class="dice-roll-total">D10 Check: <strong>${result}</strong> vs EN ${en}</div>
        ${outcomeHtml}
      </div>
    </div>
  `;

  await roll.toMessage({ flavor: `${heading} (EN ${en})`, content });

  // GM-only whisper: travel encounter table details (what the encounter IS)
  if (isEncounter && isOutdoor) {
    const { main, d100total, subHtml } = await rollTravelEncounterTable();
    const gmWhisper = game.users.filter(u => u.isGM).map(u => u.id);
    const gmContent = `
      <div class="crows-roll-card" style="border-left:3px solid #a855f7;">
        <div class="card-header" style="background:linear-gradient(135deg,#2a1a3e,#1a1028);">
          <i class="fas fa-eye-slash" style="color:#a855f7;"></i>
          <strong style="color:#d8b4fe;">Encounter Details (GM only)</strong>
        </div>
        <div class="card-body">
          <div class="enc-table-header" style="display:flex; align-items:center; gap:6px; margin-bottom:6px;">
            <i class="fas ${main.icon}" style="color:${main.color}; font-size:1rem;"></i>
            <strong style="color:${main.color}; font-size:0.95rem;">${main.name}</strong>
            <span style="margin-left:auto; font-size:0.75rem; color:#8b949e;">d100: ${d100total}</span>
          </div>
          ${subHtml}
        </div>
      </div>
    `;
    await ChatMessage.create({ content: gmContent, whisper: gmWhisper });
  }

  return { result, en };
}
