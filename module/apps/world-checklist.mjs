import { WORLD_CHECKLIST, checklistEntries, checklistRevision, hasExistingWorldContent } from "../world-checklist.mjs";
import { CrowsSetupGuide } from "./setup-guide.mjs";

const SYSTEM = "fvtt-crows-system";
const BASELINE = "worldChecklistBaseline";
const SEEN = "worldChecklistSeen";

/** Personal, dismissible advice. It never edits actors or their resources. */
export class CrowsWorldChecklist extends FormApplication {
  static instance;

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "crows-world-checklist", title: "Crows: Before Play",
      template: "systems/fvtt-crows-system/templates/world-checklist.html",
      classes: ["crows", "crows-setup-guide", "crows-world-checklist"],
      width: 640, height: 640, resizable: true, closeOnSubmit: false
    });
  }

  static register() {
    game.settings.register(SYSTEM, BASELINE, {
      scope: "world", config: false, type: Object, default: {},
      onChange: () => this.showIfNeeded()
    });
    game.settings.registerMenu(SYSTEM, "worldChecklist", {
      name: "Before Play: Existing Worlds", label: "Open Checklist",
      hint: "Review character and world checks after updating Crows. Available to players and Refs.",
      icon: "fas fa-list-check", type: this, restricted: false
    });
  }

  getData() {
    const entries = checklistEntries(game.user.isGM);
    return { ...WORLD_CHECKLIST, common: entries.filter(entry => entry.audience === "all"),
      ref: entries.filter(entry => entry.audience === "gm") };
  }

  render(force, options) {
    const existing = this.constructor.instance;
    if (existing && existing !== this && existing.rendered) {
      existing.bringToTop?.();
      return existing;
    }
    this.constructor.instance = this;
    return super.render(force, options);
  }

  static show() {
    this.instance ??= new this();
    if (!this.instance.rendered) this.instance.render(true);
    else this.instance.bringToTop?.();
    return this.instance;
  }

  static showIfNeeded() {
    if (!game.user) return;
    const baseline = game.settings.get(SYSTEM, BASELINE);
    if (baseline?.revision !== checklistRevision() || !baseline.existing
      || game.user.getFlag(SYSTEM, SEEN) === checklistRevision(game.user.isGM)) return;
    // Existing-world advice takes priority over a first-visit setup welcome.
    const welcome = Object.values(globalThis.ui?.windows ?? {}).find(app => app instanceof CrowsSetupGuide);
    welcome?.close();
    return this.show();
  }

  static async onReady() {
    if (game.users.activeGM?.id === game.user.id
      && game.settings.get(SYSTEM, BASELINE)?.revision !== checklistRevision()) {
      await game.settings.set(SYSTEM, BASELINE, {
        revision: checklistRevision(), existing: hasExistingWorldContent(game)
      });
    }
    const baseline = game.settings.get(SYSTEM, BASELINE);
    if (baseline?.revision === checklistRevision() && baseline.existing) return this.showIfNeeded();
    CrowsSetupGuide.showOnFirstVisit();
  }

  activateListeners(html) {
    super.activateListeners(html);
    html.find('[data-checklist-action="later"]').click(event => { event.preventDefault(); this.close(); });
    html.find('[data-checklist-action="dismiss"]').click(async event => {
      event.preventDefault();
      const button = event.currentTarget;
      if (button.disabled) return;
      button.disabled = true;
      try { await this.dismiss(); }
      catch (error) { ui.notifications.warn(`Could not save checklist dismissal: ${error.message}`); }
      finally { button.disabled = false; }
    });
  }

  async dismiss() {
    await game.user.setFlag(SYSTEM, SEEN, checklistRevision(game.user.isGM));
    return this.close();
  }

  async close(options) {
    const result = await super.close(options);
    if (this.constructor.instance === this) this.constructor.instance = undefined;
    return result;
  }

  async _updateObject() { /* Reading the checklist does not edit actors. */ }
}
