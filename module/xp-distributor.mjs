/**
 * XP Distributor — splits treasure XP among active Crows and applies it to their sheets.
 * PT3 rule: XP per PC = total_gc / number_of_players (rounded down).
 * Remove or disable: comment out the import + game.crows.xp line in crows.mjs.
 */

/** PT3 level thresholds (Character Booklet p.7). */
const LEVEL_TABLE = [
  { level: 1, min: 0, max: 99 },
  { level: 2, min: 100, max: 499 },
  { level: 3, min: 500, max: 1249 },
  { level: 4, min: 1250, max: 2249 },
  { level: 5, min: 2250, max: 3499 },
  { level: 6, min: 3500, max: 4999 },
  { level: 7, min: 5000, max: 7999 },
  { level: 8, min: 8000, max: 14999 },
  { level: 9, min: 15000, max: 29999 },
  { level: 10, min: 30000, max: Infinity }
];

function levelFromTXP(txp) {
  return (LEVEL_TABLE.find(r => txp >= r.min && txp <= r.max) ?? LEVEL_TABLE[LEVEL_TABLE.length - 1]).level;
}

export class CrowsXPDialog extends Application {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "crows-xp-dialog",
      title: "Distribute Treasure XP",
      template: "systems/fvtt-crows-system/templates/xp-dialog.html",
      width: 480,
      height: "auto",
      resizable: true,
      classes: ["crows", "crows-dialog"]
    });
  }

  static show() { return new this().render(true); }

  getData() {
    const crows = game.actors.filter(a => a.type === "crow" && !a.system?.isDead);
    return {
      isGM: game.user.isGM,
      crows: crows.map(a => ({
        id: a.id,
        name: a.name,
        img: a.img,
        totalXP: a.system?.totalXP ?? 0,
        level: levelFromTXP(a.system?.totalXP ?? 0)
      })),
      crowCount: crows.length
    };
  }

  activateListeners(html) {
    super.activateListeners(html);

    // Live preview: update XP per player as gc input changes
    const gcInput = html.find("#xp-gc-total")[0];
    const updatePreview = () => {
      const gc = parseInt(gcInput?.value ?? "0") || 0;
      const count = this.getData().crowCount;
      const share = count > 0 ? Math.floor(gc / count) : 0;
      html.find(".xp-share-preview").text(share > 0 ? `${share} XP each` : "—");
    };
    html.find("#xp-gc-total").on("input", updatePreview);
    updatePreview();

    html.find(".xp-apply").on("click", async event => {
      event.preventDefault();
      if (!game.user.isGM) { ui.notifications.warn("Only the Ref can apply XP."); return; }

      const gc = parseInt(html.find("#xp-gc-total").val()) || 0;
      const note = html.find("#xp-note").val()?.trim() ?? "";
      if (gc <= 0) { ui.notifications.warn("Enter a treasure value greater than 0."); return; }

      const crows = game.actors.filter(a => a.type === "crow" && !a.system?.isDead);
      if (crows.length === 0) { ui.notifications.warn("No living Crows found."); return; }

      const share = Math.floor(gc / crows.length);
      this.close();
      await distributeXP(crows, gc, share, note);
    });
  }
}

async function distributeXP(crows, totalGC, share, note) {
  // Header card
  const header = `<div class="crows-roll-card">
    <div class="card-header"><i class="fas fa-coins"></i> Treasure XP — ${totalGC} gc</div>
    <div class="card-body">
      <p><strong>${share} XP</strong> each (${totalGC} gc ÷ ${crows.length} Crows)${note ? ` — ${note}` : ""}</p>
    </div>
  </div>`;
  await ChatMessage.create({ content: header, speaker: { alias: "Distribute XP" } });

  for (const actor of crows) {
    const prevTXP = actor.system?.totalXP ?? 0;
    const newTXP = prevTXP + share;
    const prevLevel = levelFromTXP(prevTXP);
    const newLevel = levelFromTXP(newTXP);
    const leveledUp = newLevel > prevLevel;

    await actor.update({ "system.totalXP": newTXP });

    const content = `<div class="crows-roll-card">
      <div class="card-header${leveledUp ? " danger" : ""}">
        <i class="fas fa-${leveledUp ? "level-up-alt" : "star"}"></i> ${actor.name}${leveledUp ? " — LEVEL UP!" : ""}
      </div>
      <div class="card-body">
        <p>+${share} XP → <strong>${newTXP} TXP</strong> (Level ${newLevel})${leveledUp ? `<br><em>🎉 Reached level ${newLevel}! Increase characteristics, Effort, Stamina+2, and gain an expertise on next rest.</em>` : ""}</p>
      </div>
    </div>`;
    await ChatMessage.create({ content, speaker: { alias: actor.name } });
    await new Promise(r => setTimeout(r, 200));
  }
}
