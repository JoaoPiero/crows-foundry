import { LIBRARY_ITEMS, LIBRARY_CATEGORIES } from "../library-data.mjs";

export class CrowsItemLibrary extends Application {
  constructor(options = {}) {
    super(options);
    this._filter   = "all";
    this._search   = "";
    this._selected = null;
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id:        "crows-item-library",
      title:     "PT3 Item Library",
      template:  "systems/fvtt-crows-system/templates/item-library.html",
      width:     780,
      height:    520,
      resizable: true,
      classes:   ["crows", "crows-library"],
    });
  }

  getData() {
    const q = this._search.trim().toLowerCase();
    const items = LIBRARY_ITEMS.filter(item =>
      (this._filter === "all" || item.category === this._filter) &&
      (!q || item.name.toLowerCase().includes(q) || (item.system?.tree ?? "").toLowerCase().includes(q))
    );
    return {
      categories:   LIBRARY_CATEGORIES,
      activeFilter: this._filter,
      search:       this._search,
      items,
      selected:     this._selected ? LIBRARY_ITEMS.find(i => i.id === this._selected) : null,
    };
  }

  activateListeners(html) {
    super.activateListeners(html);

    html.find(".lib-search").on("input", ev => {
      this._search   = ev.currentTarget.value;
      this._selected = null;
      this._softRender(html);
    });

    html.find(".lib-filter-btn").on("click", ev => {
      this._filter   = ev.currentTarget.dataset.filter;
      this._selected = null;
      this._softRender(html);
    });

    html.find(".lib-item").on("click", ev => {
      const id = ev.currentTarget.dataset.id;
      this._selected = this._selected === id ? null : id;
      this._softRender(html);
    });

    html.find(".lib-add-btn").on("click", () => this._addSelected());
    html.find(".lib-add-btn").on("dblclick", ev => ev.stopPropagation());

    // Drag support
    html.find(".lib-item").attr("draggable", true).on("dragstart", ev => {
      const id   = ev.currentTarget.dataset.id;
      const item = LIBRARY_ITEMS.find(i => i.id === id);
      if (!item) return;
      ev.originalEvent.dataTransfer.setData("text/plain", JSON.stringify({
        type: "Item",
        data: this._buildItemData(item),
      }));
    });
  }

  /** Re-render only the list and preview without full template reload. */
  _softRender(html) {
    const q = this._search.trim().toLowerCase();
    // Filter list items
    html.find(".lib-item").each((_, el) => {
      const name     = (el.dataset.name ?? "").toLowerCase();
      const category = el.dataset.category ?? "";
      const tree     = (el.dataset.tree ?? "").toLowerCase();
      const show =
        (this._filter === "all" || category === this._filter) &&
        (!q || name.includes(q) || tree.includes(q));
      el.style.display = show ? "" : "none";
      el.classList.toggle("selected", el.dataset.id === this._selected);
    });
    // Filter buttons
    html.find(".lib-filter-btn").each((_, el) => {
      el.classList.toggle("active", el.dataset.filter === this._filter);
    });
    // Update preview
    this._updatePreview(html);
  }

  _updatePreview(html) {
    const preview = html.find(".lib-preview");
    const item    = this._selected ? LIBRARY_ITEMS.find(i => i.id === this._selected) : null;
    html.find(".lib-add-btn").prop("disabled", !item);
    if (!item) {
      preview.html('<p class="lib-hint">Select an item to preview it.</p>');
      return;
    }
    preview.html(this._buildPreviewHTML(item));
  }

  _buildPreviewHTML(item) {
    const s = item.system ?? {};
    let rows = `<div class="lib-preview-title">${item.name}</div>`;
    rows += `<div class="lib-preview-type">${this._categoryLabel(item.category)}${s.tree ? ` — ${s.tree} Tree` : ""}</div>`;

    const field = (label, val) =>
      val ? `<div class="lib-pfield"><span class="lib-plabel">${label}</span><span class="lib-pval">${val}</span></div>` : "";

    if (item.type === "equipment") {
      if (s.isWeapon) {
        rows += field("Attack",      s.weapon?.attackFormula);
        rows += field("Range",       s.weapon?.range);
        rows += field("Tier 2 dmg",  s.weapon?.tier2Damage || "— (see card)");
        rows += field("Tier 3 dmg",  s.weapon?.tier3Damage || "— (see card)");
      }
      if (s.isArmor) {
        rows += field("AD",     s.armor?.defense ? `${s.armor.defense}` : "—");
      }
      if (s.isConsumable && s.consumable?.usageDice) {
        rows += field("Usage Die", s.consumable.usageDice);
      }
      rows += field("Slots",    String(s.slots ?? 1));
      rows += field("Cost",     s.cost ? `${s.cost} gc` : "—");
      rows += field("Qualities", s.traits || "—");
      if (s.shortDescription) {
        rows += `<p class="lib-pdesc">${s.shortDescription}</p>`;
      }
      // Consumable effects
      if (s.isConsumable) {
        const c = s.consumable ?? {};
        if (c.tier1Effect) rows += `<div class="lib-tier tier1"><strong>T1:</strong> ${c.tier1Effect}</div>`;
        if (c.tier2Effect) rows += `<div class="lib-tier tier2"><strong>T2:</strong> ${c.tier2Effect}</div>`;
        if (c.tier3Effect) rows += `<div class="lib-tier tier3"><strong>T3:</strong> ${c.tier3Effect}</div>`;
      }
    } else if (item.type === "attack") {
      rows += field("Bonus",      s.bonus);
      rows += field("Range",      s.range);
      rows += field("Tier 2 dmg", s.tier2Damage);
      rows += field("Tier 3 dmg", s.tier3Damage);
    } else if (item.type === "trait") {
      rows += field("Tree",          s.tree);
      rows += field("Tier",          s.tier);
      rows += field("Cost",          s.cost ? `${s.cost} XP` : "—");
      rows += field("Prerequisites", s.prerequisites || "None");
      if (s.description) {
        rows += `<div class="lib-pdesc-rich">${s.description}</div>`;
      }
    }

    return `<div class="lib-preview-body">${rows}</div>`;
  }

  _categoryLabel(cat) {
    return LIBRARY_CATEGORIES.find(c => c.key === cat)?.label ?? cat;
  }

  _buildItemData(item) {
    // Strip the library-only `category` and `id` fields; return Foundry-compatible item data
    const { id: _id, category: _cat, ...rest } = item;
    return rest;
  }

  async _addSelected() {
    if (!this._selected) return;
    const item   = LIBRARY_ITEMS.find(i => i.id === this._selected);
    if (!item) return;

    // Find target: selected token's actor, or last open owned actor sheet
    let actor = canvas.tokens?.controlled?.[0]?.actor;
    if (!actor) {
      for (const a of game.actors) {
        if (a.isOwner && a.sheet?.rendered) { actor = a; break; }
      }
    }
    if (!actor) {
      ui.notifications.warn("Select a token or open an actor sheet before adding items.");
      return;
    }
    if (item.type === "trait" && actor.type !== "crow") {
      ui.notifications.warn("Traits can only be added to Crow characters.");
      return;
    }
    if (item.type === "attack" && actor.type !== "monster") {
      ui.notifications.warn("Monster attacks can only be added to monster actors.");
      return;
    }

    await actor.createEmbeddedDocuments("Item", [this._buildItemData(item)]);
    ui.notifications.info(`${item.name} added to ${actor.name}.`);
  }

  // ─── Singleton open ────────────────────────────────────────────────────

  static open() {
    if (!CrowsItemLibrary._instance || CrowsItemLibrary._instance._state < 1) {
      CrowsItemLibrary._instance = new CrowsItemLibrary();
    }
    CrowsItemLibrary._instance.render(true);
    return CrowsItemLibrary._instance;
  }
}

CrowsItemLibrary._instance = null;
