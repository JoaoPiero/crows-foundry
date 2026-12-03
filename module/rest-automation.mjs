/**
 * PT3 rest automation — shared dialog, socket-synced state.
 * GM opens the dialog → it appears on all clients → each player edits their own row
 * → GM clicks Execute → effects applied and dialog closes everywhere.
 *
 * To remove: comment out the import + CrowsRest.register/activate lines in crows.mjs,
 * and remove game.crows.rest.
 */

const SCOPE = "fvtt-crows-system";
const SOCKET = `system.${SCOPE}`;

export const REST_ACTIVITY_CONFIG = {
  none:             { label: "Normal Sleep",           description: "No special activity." },
  craft:            { label: "Craft Equipment",        description: "Make 1 crafting roll to craft an item." },
  good_nights_rest: { label: "Good Night's Rest",      description: "Gain 1 extra temporary Effort (lasts until used or next rest). Works even in Miasma." },
  harvest:          { label: "Harvest Monster Parts",  description: "Harvest from 1 monster corpse: 1d6 parts (Med), 2d6 (Large), 3d6 (Huge), 4d6 (Holy Shit)." },
  identify:         { label: "Identify Magic Item",    description: "Learn properties of 1 magic item at this rest's end." },
  repair_armor:     { label: "Repair Armor",           description: "Restore 1 suit of armor or shield to full AD." },
  seclude:          { label: "Seclude Camp",           description: "Lower rest EN by 1. Only 1 person per rest. Works even if rest is interrupted." },
  tend_wounds:      { label: "Tend Wounds",            description: "One chosen ally loses 2 wounds instead of 1. Only 1 Tend Wounds per rest." }
};

function initialRestState() {
  return { open: false, inMiasma: false, assignments: {} };
}

// ─── Shared state manager ────────────────────────────────────────────────────

export class CrowsRest {
  static queue = Promise.resolve();
  static pending = new Map();

  /** Call once in Hooks.once("init"). onChange fires on every client when state changes. */
  static register(onChange) {
    game.settings.register(SCOPE, "restState", {
      scope: "world", config: false, type: Object,
      default: initialRestState(), onChange
    });
  }

  /** Call once in Hooks.once("ready"). Listens for socket messages from non-GMs. */
  static activate() {
    game.socket.on(SOCKET, async packet => {
      if (packet?.channel !== "rest") return;
      if (packet.reply) {
        const pending = this.pending.get(packet.id);
        if (!pending || packet.recipient !== game.user.id) return;
        clearTimeout(pending.timer);
        this.pending.delete(packet.id);
        packet.error ? pending.reject(new Error(packet.error)) : pending.resolve();
        return;
      }
      if (!game.user.isGM || game.users.activeGM?.id !== game.user.id) return;
      let error;
      try { await this.execute(packet.payload); }
      catch (err) { error = err.message; }
      game.socket.emit(SOCKET, { channel: "rest", reply: true, id: packet.id, recipient: packet.userId, error });
    });
  }

  /** Any user: send payload to GM (or execute directly if this user is GM). */
  static request(payload) {
    if (game.users.activeGM?.id === game.user.id) return this.execute(payload);
    if (!game.users.activeGM) {
      ui.notifications.warn("O Mestre precisa estar conectado para gerenciar o descanso.");
      return Promise.resolve();
    }
    const id = foundry.utils.randomID();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("Rest update timed out."));
      }, 10000);
      this.pending.set(id, { resolve, reject, timer });
      game.socket.emit(SOCKET, { channel: "rest", id, userId: game.user.id, payload });
    });
  }

  static getState() {
    return game.settings.get(SCOPE, "restState") ?? initialRestState();
  }

  /** GM-only: apply a payload action and persist. */
  static execute(payload) {
    const pending = this.queue.then(async () => {
      if (!game.user.isGM || game.users.activeGM?.id !== game.user.id) {
        throw new Error("Only the active Ref can update rest state.");
      }
      const state = structuredClone(this.getState());

      switch (payload.action) {
        case "open": {
          state.open = true;
          state.inMiasma = false;
          state.assignments = {};
          for (const actor of game.actors.filter(a => a.type === "crow" && !a.system?.isDead)) {
            state.assignments[actor.id] = { activity: "none", hasRation: true };
          }
          break;
        }
        case "close": {
          state.open = false;
          break;
        }
        case "miasma": {
          state.inMiasma = Boolean(payload.value);
          break;
        }
        case "assign": {
          if (!state.assignments[payload.actorId]) {
            state.assignments[payload.actorId] = { activity: "none", hasRation: true };
          }
          if (payload.field === "activity") state.assignments[payload.actorId].activity = payload.value;
          if (payload.field === "hasRation") state.assignments[payload.actorId].hasRation = Boolean(payload.value);
          break;
        }
        case "execute": {
          state.open = false;
          await game.settings.set(SCOPE, "restState", state);
          const assignments = Object.entries(state.assignments)
            .map(([actorId, a]) => ({ actorId, ...a }));
          // Run async without blocking the socket reply
          setTimeout(() => executeRest(assignments, state.inMiasma), 0);
          return;
        }
      }

      await game.settings.set(SCOPE, "restState", state);
    });
    this.queue = pending.catch(() => {});
    return pending;
  }
}

// ─── Dialog ──────────────────────────────────────────────────────────────────

export class CrowsRestDialog extends Application {
  static _instance = null;

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "crows-rest-dialog",
      title: "Make Camp & Rest",
      template: "systems/fvtt-crows-system/templates/rest-dialog.html",
      width: 580,
      height: "auto",
      resizable: true,
      classes: ["crows", "crows-dialog"]
    });
  }

  /** Open (or re-render) the shared dialog on this client. */
  static open() {
    if (!this._instance || this._instance._state < 1) {
      this._instance = new this();
    }
    return this._instance.render(true);
  }

  /** Close the shared dialog on this client. */
  static closeAll() {
    if (this._instance) {
      this._instance.close({ force: true });
      this._instance = null;
    }
  }

  getData() {
    const state = CrowsRest.getState();
    const characters = game.actors.filter(a => a.type === "crow" && !a.system?.isDead);
    const activityList = Object.entries(REST_ACTIVITY_CONFIG).map(([id, act]) => ({ id, label: act.label }));

    return {
      isGM: game.user.isGM,
      inMiasma: state.inMiasma,
      characters: characters.map(a => {
        const assign = state.assignments[a.id] ?? { activity: "none", hasRation: true };
        const canEdit = game.user.isGM || a.isOwner;
        return {
          id: a.id,
          name: a.name,
          img: a.img,
          wounds: a.system?.wounds ?? 0,
          effortValue: a.system?.effort?.value ?? 0,
          effortMax: a.system?.effort?.max ?? 2,
          hasRation: assign.hasRation,
          canEdit,
          activities: activityList.map(act => ({
            id: act.id,
            label: act.label,
            selected: act.id === assign.activity
          }))
        };
      })
    };
  }

  activateListeners(html) {
    super.activateListeners(html);

    html.find("[name='inMiasma']").on("change", async event => {
      if (!game.user.isGM) return;
      await CrowsRest.request({ action: "miasma", value: event.currentTarget.checked });
    });

    html.find(".ration-check").on("change", async event => {
      const row = event.currentTarget.closest(".rest-character-row");
      if (!row) return;
      await CrowsRest.request({ action: "assign", actorId: row.dataset.id, field: "hasRation", value: event.currentTarget.checked });
    });

    html.find(".activity-select").on("change", async event => {
      const row = event.currentTarget.closest(".rest-character-row");
      if (!row) return;
      await CrowsRest.request({ action: "assign", actorId: row.dataset.id, field: "activity", value: event.currentTarget.value });
    });

    html.find(".execute-rest").on("click", async event => {
      event.preventDefault();
      if (!game.user.isGM) { ui.notifications.warn("Only the Ref can execute rest."); return; }
      await CrowsRest.request({ action: "execute" });
    });

    html.find(".cancel-rest").on("click", async event => {
      event.preventDefault();
      if (!game.user.isGM) return;
      await CrowsRest.request({ action: "close" });
    });
  }

  async close(options) {
    CrowsRestDialog._instance = null;
    return super.close(options);
  }
}

// ─── Rest execution (unchanged logic) ────────────────────────────────────────

async function executeRest(assignments, inMiasma) {
  const paceNote = inMiasma
    ? "In Miasma — Effort NOT recovered; resist after rest."
    : "Outside Miasma — Effort recovered.";
  await ChatMessage.create({
    content: `<div class="crows-roll-card">
      <div class="card-header${inMiasma ? " danger" : ""}"><i class="fas fa-campfire"></i> Make Camp &amp; Rest</div>
      <div class="card-body">
        <p>${paceNote}</p>
        <p class="flavor-sub">Resolving rest activities, wound removal, and recovery...</p>
      </div>
    </div>`,
    speaker: { alias: "Make Camp & Rest" }
  });

  const tenders = assignments.filter(a => a.activity === "tend_wounds");
  if (tenders.length > 1) {
    await ChatMessage.create({
      content: `<div class="crows-roll-card"><div class="card-header danger"><i class="fas fa-exclamation-triangle"></i> Multiple Tend Wounds</div><div class="card-body"><p>Only 1 Tend Wounds is allowed per rest. Ref: resolve manually.</p></div></div>`,
      speaker: { alias: "Make Camp & Rest" }
    });
  }

  for (const { actorId, activity, hasRation } of assignments) {
    const actor = game.actors.get(actorId);
    if (!actor) continue;
    await applyRestToActor(actor, activity, hasRation, inMiasma);
    await new Promise(r => setTimeout(r, 250));
  }

  if (inMiasma) {
    await ChatMessage.create({
      content: `<div class="crows-roll-card"><div class="card-header danger"><i class="fas fa-skull"></i> Miasma Resistance Required</div><div class="card-body"><p>Each human must resist the Miasma. Open <strong>Lore &amp; Notes → Miasma</strong> on each character sheet to roll resistance and apply effects.</p></div></div>`,
      speaker: { alias: "Make Camp & Rest" }
    });
  }
}

async function applyRestToActor(actor, activityKey, hasRation, inMiasma) {
  const actDef = REST_ACTIVITY_CONFIG[activityKey] ?? REST_ACTIVITY_CONFIG.none;
  const updates = {};
  const lines = [];

  if (hasRation) {
    const staminaMax = actor.system?.stamina?.max ?? 0;
    updates["system.stamina.value"] = staminaMax;
    lines.push(`<li>Stamina reset to ${staminaMax}</li>`);
  } else {
    lines.push(`<li class="rest-warn">No ration — Stamina not restored</li>`);
  }

  const currentWounds = actor.system?.wounds ?? 0;
  if (currentWounds > 0) {
    updates["system.wounds"] = currentWounds - 1;
    lines.push(`<li>Wounds: ${currentWounds} → ${currentWounds - 1}</li>`);
  } else {
    lines.push(`<li>Wounds: 0 (none to remove)</li>`);
  }

  if (!inMiasma) {
    const effortMax = actor.system?.effort?.max ?? 2;
    updates["system.effort.value"] = effortMax;
    lines.push(`<li>Effort recovered to ${effortMax}</li>`);
  } else {
    lines.push(`<li>Effort not recovered (Miasma)</li>`);
  }

  // PT3: expertise uses no longer exist; Effort already recovered above

  if (Object.keys(updates).length) await actor.update(updates);

  const actNote = activityKey !== "none"
    ? `<p><strong>Activity:</strong> ${actDef.label} — ${actDef.description}</p>` : "";

  await ChatMessage.create({
    content: `<div class="crows-roll-card">
      <div class="card-header"><i class="fas fa-moon"></i> ${actor.name} — Rest</div>
      <div class="card-body">
        <ul style="margin:4px 0;padding-left:18px">${lines.join("")}</ul>
        ${actNote}
      </div>
    </div>`,
    speaker: { alias: actor.name }
  });
}
