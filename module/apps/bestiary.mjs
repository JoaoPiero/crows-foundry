import { BESTIARY, BESTIARY_CATEGORIES } from "../bestiary-data.mjs";

export class CrowsBestiary extends Application {
  constructor(options = {}) {
    super(options);
    this._filter   = "all";
    this._search   = "";
    this._selected = null;
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id:        "crows-bestiary",
      title:     "Monster Bestiary",
      template:  "systems/fvtt-crows-system/templates/bestiary.html",
      width:     780,
      height:    520,
      resizable: true,
      classes:   ["crows", "crows-bestiary"],
    });
  }

  getData() {
    const q = this._search.trim().toLowerCase();
    const monsters = BESTIARY.filter(m =>
      (this._filter === "all" || m.category === this._filter) &&
      (!q || m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q))
    );
    return {
      categories:   BESTIARY_CATEGORIES,
      activeFilter: this._filter,
      search:       this._search,
      monsters,
      selected:     this._selected ? BESTIARY.find(m => m.id === this._selected) : null,
      isGM:         game.user?.isGM ?? false,
    };
  }

  activateListeners(html) {
    super.activateListeners(html);

    html.find(".bst-search").on("input", ev => {
      this._search   = ev.currentTarget.value;
      this._selected = null;
      this.render();
    });

    html.find(".bst-filter-btn").on("click", ev => {
      this._filter   = ev.currentTarget.dataset.filter;
      this._selected = null;
      this.render();
    });

    html.find(".bst-monster-row").on("click", ev => {
      const id = ev.currentTarget.dataset.id;
      this._selected = this._selected === id ? null : id;
      this.render();
    });

    html.find(".bst-create-btn").on("click", () => this._createSelected());
    html.find(".bst-create-scene-btn").on("click", () => this._createSelected(true));
  }

  async _createSelected(placeOnScene = false) {
    if (!this._selected) return;
    const entry = BESTIARY.find(m => m.id === this._selected);
    if (!entry) return;
    if (!game.user.isGM) { ui.notifications.warn("Only the Ref can create monsters."); return; }

    // Create the monster actor
    const { items: embeddedItems, ...actorData } = entry.actor;
    const actor = await Actor.create({ ...actorData, img: "icons/svg/mystery-man.svg" });
    if (!actor) { ui.notifications.error("Failed to create actor."); return; }

    // Add embedded items (attacks + traits)
    if (embeddedItems?.length) {
      await actor.createEmbeddedDocuments("Item", embeddedItems);
    }

    ui.notifications.info(`${entry.name} created in the Actors directory.`);

    // Optionally place token on current scene
    if (placeOnScene && canvas.scene) {
      const { x, y } = canvas.tokens.placeableObjects.length
        ? { x: 100, y: 100 }
        : { x: canvas.scene.width / 2, y: canvas.scene.height / 2 };
      await canvas.scene.createEmbeddedDocuments("Token", [{
        actorId: actor.id,
        x, y,
        name: actor.name,
        actorLink: false,
      }]);
      ui.notifications.info(`${entry.name} token placed on scene.`);
    }
  }

  static open() {
    if (!CrowsBestiary._instance || CrowsBestiary._instance._state < 1) {
      CrowsBestiary._instance = new CrowsBestiary();
    }
    CrowsBestiary._instance.render(true);
    return CrowsBestiary._instance;
  }
}

CrowsBestiary._instance = null;
