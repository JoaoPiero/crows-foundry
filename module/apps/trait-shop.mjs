import { LIBRARY_ITEMS } from "../library-data.mjs";
import { getActorLevel } from "../level-system.mjs";

const ALL_TRAITS = LIBRARY_ITEMS.filter(i => i.type === "trait");
const TREES = [...new Set(ALL_TRAITS.map(i => i.system.tree))].sort();

function ownedTraitNames(actor) {
  return new Set(actor.items.filter(i => i.type === "trait").map(i => i.name));
}

function prereqMet(prereqString, owned) {
  if (!prereqString?.trim()) return true;
  // Prerequisites are comma-separated names
  return prereqString.split(",").map(s => s.trim()).filter(Boolean).every(p => owned.has(p));
}

export class CrowsTraitShop extends Application {
  constructor(actor, options = {}) {
    super(options);
    this._actor    = actor;
    this._filter   = "all";
    this._search   = "";
    this._selected = null;
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id:        "crows-trait-shop",
      title:     "Trait Advancement",
      template:  "systems/fvtt-crows-system/templates/trait-shop.html",
      width:     800,
      height:    540,
      resizable: true,
      classes:   ["crows", "crows-trait-shop"],
    });
  }

  getData() {
    const actor  = this._actor;
    const owned  = ownedTraitNames(actor);
    const totalXP = actor.system?.totalXP ?? 0;
    const spentXP = actor.system?.spentXP  ?? 0;
    const availableXP = Math.max(0, totalXP - spentXP);
    const q = this._search.trim().toLowerCase();

    const traits = ALL_TRAITS
      .filter(t =>
        (this._filter === "all" || t.system.tree === this._filter) &&
        (!q || t.name.toLowerCase().includes(q) || t.system.tree.toLowerCase().includes(q))
      )
      .map(t => {
        const isOwned   = owned.has(t.name);
        const prereqOk  = prereqMet(t.system.prerequisites, owned);
        const canAfford = availableXP >= t.system.cost;
        let status = "locked";
        if (isOwned)              status = "owned";
        else if (!prereqOk)       status = "prereq";
        else if (!canAfford)      status = "poor";
        else                      status = "available";
        return { ...t, status, isOwned, prereqOk, canAfford };
      });

    const selected = this._selected
      ? traits.find(t => t.id === this._selected) ?? null
      : null;

    return {
      actor,
      level:        getActorLevel(actor),
      totalXP,
      spentXP,
      availableXP,
      trees:        [{ key: "all", label: "All Trees" }, ...TREES.map(t => ({ key: t, label: t }))],
      activeFilter: this._filter,
      search:       this._search,
      traits,
      selected,
    };
  }

  activateListeners(html) {
    super.activateListeners(html);

    html.find(".ts-search").on("input", ev => {
      this._search   = ev.currentTarget.value;
      this._selected = null;
      this.render();
    });

    html.find(".ts-tree-btn").on("click", ev => {
      this._filter   = ev.currentTarget.dataset.tree;
      this._selected = null;
      this.render();
    });

    html.find(".ts-trait-row").on("click", ev => {
      const id = ev.currentTarget.dataset.id;
      this._selected = this._selected === id ? null : id;
      this.render();
    });

    html.find(".ts-buy-btn").on("click", () => this._buySelected());
  }

  async _buySelected() {
    if (!this._selected) return;
    const actor  = this._actor;
    const owned  = ownedTraitNames(actor);
    const totalXP = actor.system?.totalXP ?? 0;
    const spentXP = actor.system?.spentXP  ?? 0;
    const avail   = Math.max(0, totalXP - spentXP);

    const trait = ALL_TRAITS.find(t => t.id === this._selected);
    if (!trait) return;

    if (owned.has(trait.name)) {
      ui.notifications.warn(`${actor.name} already has ${trait.name}.`); return;
    }
    if (!prereqMet(trait.system.prerequisites, owned)) {
      ui.notifications.warn(`Prerequisite not met: ${trait.system.prerequisites}.`); return;
    }
    if (avail < trait.system.cost) {
      ui.notifications.warn(`Not enough XP (need ${trait.system.cost}, have ${avail}).`); return;
    }

    const { id: _id, category: _cat, status: _st, isOwned: _io, prereqOk: _po, canAfford: _ca, ...itemData } = trait;
    await actor.createEmbeddedDocuments("Item", [itemData]);
    await actor.update({ "system.spentXP": spentXP + trait.system.cost });
    ui.notifications.info(`${trait.name} purchased! (${trait.system.cost} XP spent)`);
    this._selected = null;
    this.render();
  }

  // ─── Singleton per actor ───────────────────────────────────────────────

  static open(actor) {
    const key = `crows-trait-shop-${actor.id}`;
    if (!CrowsTraitShop._instances) CrowsTraitShop._instances = {};
    if (!CrowsTraitShop._instances[key] || CrowsTraitShop._instances[key]._state < 1) {
      CrowsTraitShop._instances[key] = new CrowsTraitShop(actor);
    }
    CrowsTraitShop._instances[key].render(true);
    return CrowsTraitShop._instances[key];
  }
}
