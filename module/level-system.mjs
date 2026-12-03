/**
 * PT3 Level System
 * Tracks XP thresholds, auto-updates Effort max on level up,
 * and prompts for characteristic advancement when applicable.
 */

export const LEVEL_THRESHOLDS = [
  { level: 1,  minXP: 0,     effort: 2, charIncrease: false },
  { level: 2,  minXP: 100,   effort: 2, charIncrease: false },
  { level: 3,  minXP: 500,   effort: 2, charIncrease: false },
  { level: 4,  minXP: 1250,  effort: 3, charIncrease: false },
  { level: 5,  minXP: 2250,  effort: 3, charIncrease: true  },
  { level: 6,  minXP: 3500,  effort: 3, charIncrease: false },
  { level: 7,  minXP: 5000,  effort: 4, charIncrease: false },
  { level: 8,  minXP: 7000,  effort: 4, charIncrease: true  },
  { level: 9,  minXP: 9250,  effort: 4, charIncrease: false },
  { level: 10, minXP: 11750, effort: 5, charIncrease: true  },
];

export function levelFromXP(xp) {
  let level = 1;
  for (const t of LEVEL_THRESHOLDS) {
    if (xp >= t.minXP) level = t.level;
  }
  return level;
}

export function thresholdForLevel(level) {
  return LEVEL_THRESHOLDS.find(t => t.level === level);
}

export function xpForNextLevel(currentXP) {
  const nextThreshold = LEVEL_THRESHOLDS.find(t => t.minXP > currentXP);
  return nextThreshold ? nextThreshold.minXP : null;
}

// ─── Characteristic Advancement Dialog ──────────────────────────────────────

class CharAdvanceDialog extends Dialog {
  constructor(actor, callback) {
    const content = `
      <p style="margin-bottom:12px">Your crow advances to a new tier — choose one characteristic to increase by 1:</p>
      <div style="display:flex;gap:8px;justify-content:center;margin:8px 0">
        ${["agility","mind","strength"].map(c => `
          <button type="button" class="char-pick" data-char="${c}" style="
            flex:1;padding:10px 6px;background:#21262d;border:1px solid #30363d;
            border-radius:6px;color:#c9d1d9;cursor:pointer;font-size:13px;text-transform:capitalize;
          ">
            <div style="font-size:18px;font-weight:700;color:#c4ab77">${actor.system.characteristics[c] ?? 0}</div>
            <div>${c.charAt(0).toUpperCase() + c.slice(1)}</div>
            <div style="color:#6e7681;font-size:11px">→ ${(actor.system.characteristics[c] ?? 0) + 1}</div>
          </button>`).join("")}
      </div>`;

    super({
      title: "Characteristic Advancement",
      content,
      buttons: {},
      render: html => {
        html.find(".char-pick").on("click", ev => {
          const char = ev.currentTarget.dataset.char;
          callback(char);
          this.close();
        });
      }
    });
  }
}

// ─── Level-up handler ───────────────────────────────────────────────────────

async function handleLevelUp(actor, fromLevel, toLevel) {
  if (!actor.isOwner) return;

  const newThreshold = thresholdForLevel(toLevel);
  if (!newThreshold) return;

  const updates = {};

  // Auto-update effort max (never decrease)
  const currentEffortMax = actor.system.effort?.max ?? 2;
  if (newThreshold.effort > currentEffortMax) {
    updates["system.effort.max"] = newThreshold.effort;
    updates["system.effort.value"] = newThreshold.effort; // also refill
  }

  if (Object.keys(updates).length) await actor.update(updates);

  // Notify in chat
  const nextXP = xpForNextLevel(actor.system.totalXP);
  const chatMsg = newThreshold.effort > (thresholdForLevel(fromLevel)?.effort ?? 2)
    ? ` Effort maximum increased to ${newThreshold.effort}.`
    : "";
  ChatMessage.create({
    content: `<div style="font-family:'Inter',sans-serif;padding:8px 12px;background:#1a2840;border:1px solid #c4ab77;border-radius:6px">
      <strong style="color:#c4ab77">⬆ ${actor.name} reached Level ${toLevel}!</strong>
      <div style="margin-top:4px;font-size:12px;color:#c9d1d9">${chatMsg}${newThreshold.charIncrease ? " Characteristic advancement available." : ""}
      ${nextXP ? ` Next level: ${nextXP} XP.` : " Maximum level reached!"}</div>
    </div>`,
    speaker: { alias: "Crows System" }
  });

  // Prompt for characteristic increase (only for the owning user)
  if (newThreshold.charIncrease && actor.isOwner) {
    await new Promise(resolve => {
      new CharAdvanceDialog(actor, async char => {
        const current = actor.system.characteristics?.[char] ?? 0;
        await actor.update({ [`system.characteristics.${char}`]: current + 1 });
        ui.notifications.info(`${actor.name}'s ${char.charAt(0).toUpperCase() + char.slice(1)} increased to ${current + 1}!`);
        resolve();
      }).render(true);
    });
  }
}

// ─── Activation ─────────────────────────────────────────────────────────────

export function activateLevelSystem() {
  // Store old level before update
  Hooks.on("preUpdateActor", (actor, changes) => {
    if (actor.type !== "crow") return;
    if (!("totalXP" in (changes.system ?? {}))) return;
    actor._preUpdateLevel = levelFromXP(actor.system.totalXP);
  });

  // Compare after update
  Hooks.on("updateActor", (actor, changes) => {
    if (actor.type !== "crow") return;
    if (!("totalXP" in (changes.system ?? {}))) return;
    if (actor._preUpdateLevel === undefined) return;
    const fromLevel = actor._preUpdateLevel;
    delete actor._preUpdateLevel;
    const toLevel = levelFromXP(actor.system.totalXP);
    if (toLevel > fromLevel) {
      handleLevelUp(actor, fromLevel, toLevel).catch(err =>
        console.error("Crows | Level-up handler failed:", err));
    }
  });
}

/** Derive level from stored XP — usable anywhere. */
export function getActorLevel(actor) {
  return levelFromXP(actor.system?.totalXP ?? 0);
}
