import { rollPowerRoll, weakenedPenalty } from "./power-roll.mjs";

/** Full task config per role. Used by the Travel Helper to show selectors and by rollTravelTasks to post chat cards. */
export const TRAVEL_TASK_CONFIG = {
  supporter: {
    tasks: {
      safe_miasma: {
        label: "Safe: Fight the Miasma",
        risky: false,
        description: "Choose 1 ally. They gain +1 on their next Miasma RR this travel day."
      },
      risky_support: {
        label: "Risky: Support Everyone",
        risky: true,
        chars: ["mind", "strength"],
        tier1: "Chosen allies take a −1 penalty on their role tests today.",
        tier2: "Up to 3 chosen allies gain +1 on role tests today.",
        tier3: "Up to 3 chosen allies gain +2 on role tests today."
      }
    }
  },
  guide: {
    tasks: {
      safe_route: {
        label: "Safe: Normal Route",
        risky: false,
        description: "Group moves 1 more hex than pace today (Ref: apply to Hexes in overview)."
      },
      risky_secret: {
        label: "Risky: Secret Path",
        risky: true,
        chars: ["agility", "mind"],
        tier1: "Group gets LOST! (Ref: apply Lost status in overview.)",
        tier2: "Travel EN −1 today, but group moves 1 hex slower.",
        tier3: "Travel EN −2 today."
      },
      risky_shortcut: {
        label: "Risky: Shortcut",
        risky: true,
        chars: ["agility", "mind"],
        tier1: "Group gets LOST! (Ref: apply Lost status in overview.)",
        tier2: "Group moves 1 hex faster than pace; Travel EN +1.",
        tier3: "Group moves 2 hexes faster than pace!"
      }
    }
  },
  scout: {
    tasks: {
      safe_danger: {
        label: "Safe: Scout for Danger",
        risky: false,
        description: "Travel EN −1 today (Ref: apply to Travel EN in overview)."
      },
      safe_places: {
        label: "Safe: Scout for Places",
        risky: false,
        description: "Discover unknown POIs, dungeons, or villages in this hex. A 2nd Scout may take a different task."
      },
      risky_shelter: {
        label: "Risky: Scout for Shelter",
        risky: true,
        chars: ["agility", "mind"],
        tier1: "Extra encounter check next rest.",
        tier2: "Rest EN −1 (but Travel EN +1 today).",
        tier3: "Safe ruin found — good for resting outside the Miasma (10% chance inhabited)."
      },
      risky_treasure: {
        label: "Risky: Treasure Hunt",
        risky: true,
        chars: ["mind", "strength"],
        tier1: "Extra encounter check during travel today.",
        tier2: "Roll Minor Treasure table + extra encounter check.",
        tier3: "Roll Minor Treasure table!"
      }
    }
  },
  tracker: {
    tasks: {
      safe_forage: {
        label: "Safe: Forage",
        risky: false,
        description: "Gain food equivalent to 1 ration."
      },
      risky_hunt: {
        label: "Risky: Hunt",
        risky: true,
        chars: ["agility", "strength"],
        tier1: "Extra encounter check during travel.",
        tier2: "Gain 1d6 rations; Travel EN +1.",
        tier3: "Gain 3d6 rations + 1d6 animal parts!"
      },
      risky_track: {
        label: "Risky: Track Specific Creature",
        risky: true,
        chars: ["agility", "mind"],
        tier1: "Extra encounter check during travel.",
        tier2: "Sign of creature found; 1 hex detour required.",
        tier3: "You encounter the creature!"
      }
    }
  }
};

const ROLE_ROLL_ORDER = ["supporter", "guide", "scout", "tracker"];
const CHAR_LABEL = { agility: "A", mind: "M", strength: "S" };

function cap(str) { return str ? str.charAt(0).toUpperCase() + str.slice(1) : ""; }

function buildTravelHeaderCard(state) {
  const paceDesc = { slow: "Slow — 1 hex, edge on tests", normal: "Normal — 2 hexes", fast: "Fast — 3 hexes, bane on tests" }[state.pace] ?? state.pace;
  const roster = state.roster ?? [];
  const lines = ROLE_ROLL_ORDER.map(role => {
    const names = roster.filter(id => state.roles?.[id] === role).map(id => {
      const actor = game.actors.get(id);
      return actor?.name ?? state.guests?.[id] ?? id;
    });
    return names.length ? `<li><strong>${cap(role)}s:</strong> ${names.join(", ")}</li>` : null;
  }).filter(Boolean);
  return `<div class="crows-roll-card">
    <div class="card-header"><i class="fas fa-route"></i> Travel Day ${state.day ?? ""}</div>
    <div class="card-body">
      <p><strong>Pace:</strong> ${paceDesc}</p>
      ${lines.length ? `<ul style="margin:4px 0;padding-left:18px">${lines.join("")}</ul>` : ""}
      <p class="flavor-sub">Resolving tasks in order: Supporters → Guide → Scouts → Trackers</p>
    </div>
  </div>`;
}

async function postSafeTask(actorName, roleKey, task) {
  const content = `<div class="crows-roll-card">
    <div class="card-header"><i class="fas fa-shield-alt"></i> ${actorName} · ${cap(roleKey)}: ${task.label}</div>
    <div class="card-body">
      <div class="outcome success"><strong>Safe Task</strong></div>
      <p class="flavor-sub">${task.description}</p>
    </div>
  </div>`;
  await ChatMessage.create({ content, speaker: { alias: actorName } });
}

async function rollRiskyTask(actor, actorName, roleKey, task, charKey, circumstance) {
  const stat = actor?.system?.characteristics?.[charKey] ?? 0;
  const { roll, tier, isCrit, isDoom } = await rollPowerRoll({ modifier: stat + weakenedPenalty(actor), circumstance, actor, charKey });

  const charLabel = CHAR_LABEL[charKey] ?? charKey;
  const outcome = tier === 1 ? task.tier1 : tier === 2 ? task.tier2 : task.tier3;
  const outcomeClass = isCrit ? "crit" : isDoom ? "doom" : tier === 3 ? "success" : tier === 2 ? "mixed" : "failure";
  const headerClass = tier < 2 ? "danger" : "";
  const tierLabel = isCrit ? "Tier 3 — Crit!" : isDoom ? "Tier 1 — Doom!" : `Tier ${tier}`;

  const content = `<div class="crows-roll-card">
    <div class="card-header ${headerClass}"><i class="fas fa-dice"></i> ${actorName} · ${cap(roleKey)}: ${task.label}</div>
    <div class="card-body">
      <div class="dice-roll-total">2d10 + ${charLabel} (${stat}): <strong>${roll.total}</strong></div>
      <div class="outcome ${outcomeClass}"><strong>${tierLabel}</strong></div>
      <p class="flavor-sub">${outcome}</p>
    </div>
  </div>`;
  await roll.toMessage({ flavor: `${actorName} — ${task.label}`, content });
}

/** Roll all assigned travel tasks in PT3 order: Supporters → Guide → Scouts → Trackers. */
export async function rollTravelTasks(state) {
  if (!state.session) { ui.notifications.warn("Start a travel day first."); return; }
  if (!state.pace) { ui.notifications.warn("Choose the travel pace before rolling."); return; }

  const roster = state.roster ?? [];
  const anyTask = roster.some(id => state.records?.[id]?.task);
  if (!anyTask) {
    ui.notifications.warn("No tasks assigned yet — have players open 'Optional roll & notes' and select a task first.");
    return;
  }

  const circumstance = { slow: "edge", normal: "standard", fast: "bane" }[state.pace] ?? "standard";

  await ChatMessage.create({ content: buildTravelHeaderCard(state), speaker: { alias: "Travel Day" } });

  for (const roleName of ROLE_ROLL_ORDER) {
    for (const actorId of roster) {
      if (state.roles?.[actorId] !== roleName) continue;

      const record = state.records?.[actorId] ?? {};
      if (!record.task) continue;

      const taskDef = TRAVEL_TASK_CONFIG[roleName]?.tasks[record.task];
      if (!taskDef) continue;

      const actor = game.actors.get(actorId);
      const actorName = actor?.name ?? state.guests?.[actorId] ?? actorId;

      if (taskDef.risky) {
        const charKey = record.char || taskDef.chars?.[0] || "agility";
        await rollRiskyTask(actor, actorName, roleName, taskDef, charKey, circumstance);
      } else {
        await postSafeTask(actorName, roleName, taskDef);
      }

      await new Promise(r => setTimeout(r, 300));
    }
  }
}
