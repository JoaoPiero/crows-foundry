/**
 * Crows PT3 side-based initiative system.
 *
 * Each round, one d10 roll determines who is Group A (goes first) vs Group B.
 * Play resolves in four phases:
 *   1. Group A fast turns  (maneuver OR action)
 *   2. Group B fast turns
 *   3. Group A slow turns  (maneuver AND action, or two maneuvers)
 *   4. Group B slow turns
 *
 * State is stored as a Combat flag so all clients stay in sync.
 */

const FLAG_NS = "fvtt-crows-system";
const FLAG_KEY = "groupInitiative";

const PHASES = [
  null,
  { groupA: true,  fast: true,  label: "Phase 1 — {groupA} Fast Turns" },
  { groupA: false, fast: true,  label: "Phase 2 — {groupB} Fast Turns" },
  { groupA: true,  fast: false, label: "Phase 3 — {groupA} Slow Turns" },
  { groupA: false, fast: false, label: "Phase 4 — {groupB} Slow Turns" },
];

function defaultState() {
  return { rolled: false, roll: null, pcsAreGroupA: null, phase: 0, actedThisPhase: [] };
}

export class CrowsCombat extends Combat {
  get groupInitiativeState() {
    return this.getFlag(FLAG_NS, FLAG_KEY) ?? defaultState();
  }

  /**
   * Roll 1d10 to determine Group A/B for this round, post the result to
   * chat, and sort the tracker (Group A on top).
   */
  async rollGroupInitiative() {
    if (!game.user.isGM) return;

    const roll = new Roll("1d10");
    await roll.evaluate();
    const result = roll.total;
    const pcsAreGroupA = result >= 6;

    const state = { rolled: true, roll: result, pcsAreGroupA, phase: 1 };
    await this.setFlag(FLAG_NS, FLAG_KEY, state);

    // Sort tracker: Group A combatants get initiative 10, Group B get 5.
    const updates = this.combatants.map(c => {
      const isPC = c.actor?.type === "crow";
      const inGroupA = isPC === pcsAreGroupA;
      return { _id: c.id, initiative: inGroupA ? 10 : 5 };
    });
    if (updates.length) await this.updateEmbeddedDocuments("Combatant", updates);

    const groupA = pcsAreGroupA ? "PCs & Allies" : "Enemies";
    const groupB = pcsAreGroupA ? "Enemies" : "PCs & Allies";

    const content = `
      <div class="crows-roll-card">
        <div class="card-header">
          <i class="fas fa-dice-d10"></i> Initiative Roll
        </div>
        <div class="card-body">
          <div class="dice-roll-total">D10: <strong>${result}</strong></div>
          <div class="outcome ${result >= 6 ? "success" : "mixed"}">
            ${result >= 6
              ? `<i class="fas fa-users"></i> <strong>${groupA}</strong> go first (Group A)`
              : `<i class="fas fa-skull"></i> <strong>${groupA}</strong> go first (Group A)`}
          </div>
          <ol class="crows-phase-list">
            <li><strong>Phase 1:</strong> ${groupA} fast turns</li>
            <li><strong>Phase 2:</strong> ${groupB} fast turns</li>
            <li><strong>Phase 3:</strong> ${groupA} slow turns</li>
            <li><strong>Phase 4:</strong> ${groupB} slow turns</li>
          </ol>
          <p class="flavor-sub">Fast turn: maneuver <em>or</em> action. Slow turn: maneuver <em>and</em> action (or two maneuvers).</p>
        </div>
      </div>`;

    await roll.toMessage({ flavor: `Initiative — ${groupA} go first`, content });
    return this;
  }

  /**
   * Advance to the next phase. After phase 4 the round ends and state resets.
   */
  async advancePhase() {
    if (!game.user.isGM) return;
    const state = this.groupInitiativeState;
    if (!state.rolled) return this.rollGroupInitiative();

    if (state.phase >= 4) {
      await this.setFlag(FLAG_NS, FLAG_KEY, defaultState());
      await ChatMessage.create({
        content: `<div class="crows-roll-card"><div class="card-header"><i class="fas fa-sync-alt"></i> Round Ends</div></div>`,
        speaker: { alias: "Combat" }
      });
      await this.nextRound();
    } else {
      const nextPhase = state.phase + 1;
      await this.setFlag(FLAG_NS, FLAG_KEY, { ...state, phase: nextPhase, actedThisPhase: [] });
      const phaseInfo = PHASES[nextPhase];
      const groupAName = state.pcsAreGroupA ? "PCs & Allies" : "Enemies";
      const groupBName = state.pcsAreGroupA ? "Enemies" : "PCs & Allies";
      const groupName = phaseInfo.groupA ? groupAName : groupBName;
      const speedType = phaseInfo.fast
        ? "Fast Turn — maneuver <em>or</em> action"
        : "Slow Turn — maneuver <em>and</em> action (or two maneuvers)";
      const label = phaseInfo.label.replace("{groupA}", groupAName).replace("{groupB}", groupBName);
      await ChatMessage.create({
        content: `<div class="crows-roll-card"><div class="card-header"><i class="fas fa-forward"></i> ${label}</div><div class="card-body"><p><strong>${groupName}:</strong> ${speedType}</p></div></div>`,
        speaker: { alias: "Combat" }
      });
    }
  }

  /** Toggle a combatant's "acted this phase" marker. GM only. */
  async toggleActed(combatantId) {
    if (!game.user.isGM) return;
    const state = this.getFlag(FLAG_NS, FLAG_KEY) ?? defaultState();
    const acted = new Set(state.actedThisPhase ?? []);
    acted.has(combatantId) ? acted.delete(combatantId) : acted.add(combatantId);
    await this.setFlag(FLAG_NS, FLAG_KEY, { ...state, actedThisPhase: [...acted] });
  }

  // Prevent Foundry's individual "Roll All" / "Roll NPC" prompts.
  async rollAll() { return this.rollGroupInitiative(); }
  async rollNPC() { return this.rollGroupInitiative(); }

  async nextRound() {
    await this.setFlag(FLAG_NS, FLAG_KEY, defaultState());
    return super.nextRound();
  }

  async startCombat() {
    await this.setFlag(FLAG_NS, FLAG_KEY, defaultState());
    return super.startCombat();
  }
}

// ---------------------------------------------------------------------------
// Combat tracker UI injection
// ---------------------------------------------------------------------------

/** Builds and injects the initiative panel into the combat tracker sidebar. */
export function bindCombatTrackerHook() {
  Hooks.on("renderCombatTracker", (_app, html, _data) => {
    const combat = game.combat;
    if (!combat || !(combat instanceof CrowsCombat)) return;
    _injectInitiativePanel(html, combat);
  });

  // Re-render tracker when flag changes arrive via socket.
  Hooks.on("updateCombat", (combat, change) => {
    if (!foundry.utils.hasProperty(change, `flags.${FLAG_NS}.${FLAG_KEY}`)) return;
    if (combat === game.combat) ui.combat?.render(false);
  });
}

function _injectInitiativePanel(html, combat) {
  // In Foundry v13+, html is a plain HTMLElement — wrap once for jQuery helpers.
  const $html = html instanceof HTMLElement ? $(html) : html;

  $html.find(".crows-initiative-panel").remove();

  const state = combat.groupInitiativeState;
  const isGM = game.user.isGM;

  let content = "";

  if (!state.rolled) {
    content = isGM
      ? `<button class="crows-roll-init-btn"><i class="fas fa-dice-d10"></i> Roll Initiative</button>`
      : `<div class="crows-awaiting">Waiting for Ref to roll initiative…</div>`;
  } else {
    const groupA = state.pcsAreGroupA ? "PCs & Allies" : "Enemies";
    const groupB = state.pcsAreGroupA ? "Enemies" : "PCs & Allies";

    const phaseData = PHASES[state.phase];
    const phaseName = phaseData
      ? phaseData.label.replace("{groupA}", groupA).replace("{groupB}", groupB)
      : "Round complete";
    const isFast = phaseData?.fast;

    const advanceBtnLabel = state.phase >= 4 ? "End Round" : "Next Phase →";

    content = `
      <div class="crows-init-info">
        <span class="crows-roll-badge">D10: ${state.roll}</span>
        <span class="crows-group-badge group-a">A: ${groupA}</span>
        <span class="crows-group-badge group-b">B: ${groupB}</span>
      </div>
      <div class="crows-phase-badge ${isFast ? "fast" : "slow"}">
        ${phaseName}
        <span class="crows-turn-type">${isFast ? "(maneuver or action)" : "(maneuver + action)"}</span>
      </div>
      ${isGM ? `<button class="crows-advance-phase-btn">${advanceBtnLabel}</button>` : ""}
    `;
  }

  const panel = $(`<div class="crows-initiative-panel">${content}</div>`);
  $html.find(".combat-tracker-header").after(panel);

  panel.find(".crows-roll-init-btn").on("click", () => combat.rollGroupInitiative());
  panel.find(".crows-advance-phase-btn").on("click", () => combat.advancePhase());

  // Highlight combatants belonging to the active group; dim those who have acted.
  if (state.rolled && state.phase > 0) {
    const phaseData = PHASES[state.phase];
    const activeGroupIsPC = phaseData.groupA === state.pcsAreGroupA;
    const acted = new Set(state.actedThisPhase ?? []);
    $html.find(".combatant").each(function () {
      const combatantId = $(this).data("combatant-id");
      const combatant = combat.combatants.get(combatantId);
      if (!combatant) return;
      const isPC = combatant.actor?.type === "crow";
      $(this).toggleClass("crows-active-group", isPC === activeGroupIsPC && !acted.has(combatantId));
      $(this).toggleClass("crows-inactive-group", isPC !== activeGroupIsPC);
      $(this).toggleClass("crows-acted", acted.has(combatantId));
    });

    // Click the combatant name to toggle acted (GM only).
    if (game.user.isGM) {
      $html.find(".combatant[data-combatant-id]").each(function () {
        const combatantId = $(this).data("combatant-id");
        $(this).find(".token-name, .combatant-name")
          .off("click.crows-acted")
          .on("click.crows-acted", ev => {
            ev.stopImmediatePropagation();
            combat.toggleActed(combatantId);
          });
      });
    }
  }
}
