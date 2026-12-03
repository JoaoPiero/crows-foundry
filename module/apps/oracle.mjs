import { ALL_TABLES, TABLES_BY_ID, CATEGORY_LABELS, rollTable } from "../ref-tables.mjs";

const CATEGORY_ICONS = {
  encounters: "fa-dragon",
  dungeons:   "fa-dungeon",
  animals:    "fa-paw",
  npcs:       "fa-users",
  treasure:   "fa-coins",
};

export class CrowsOracle extends Application {
  constructor(options = {}) {
    super(options);
    this._category   = "encounters";
    this._tableId    = ALL_TABLES[0].id;
    this._lastResult = null;
    this._history    = [];
  }

  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id:        "crows-oracle",
      title:     "Ref Oracle — Rollable Tables",
      template:  "systems/fvtt-crows-system/templates/oracle.html",
      width:     780,
      height:    520,
      resizable: true,
      classes:   ["crows", "crows-oracle"],
    });
  }

  static open() {
    if (!game.user.isGM) { ui.notifications.warn("The Oracle is a Ref tool."); return; }
    if (!CrowsOracle._instance || CrowsOracle._instance._state < 1) {
      CrowsOracle._instance = new CrowsOracle();
    }
    CrowsOracle._instance.render(true);
    return CrowsOracle._instance;
  }

  getData() {
    const categories = Object.entries(CATEGORY_LABELS).map(([id, label]) => ({
      id,
      label,
      icon: CATEGORY_ICONS[id] ?? "fa-scroll",
      active: id === this._category,
    }));

    const tables = ALL_TABLES.filter(t => t.category === this._category).map(t => ({
      id:     t.id,
      name:   t.name,
      die:    t.die,
      count:  t.entries.length,
      active: t.id === this._tableId,
    }));

    const selectedTable = TABLES_BY_ID[this._tableId];

    return {
      categories,
      tables,
      selectedTable,
      lastResult: this._lastResult,
      history:    this._history.slice(0, 8),
      isGM:       game.user?.isGM ?? false,
    };
  }

  activateListeners(html) {
    super.activateListeners(html);

    html.find(".or-cat-btn").on("click", ev => {
      this._category = ev.currentTarget.dataset.category;
      const first = ALL_TABLES.find(t => t.category === this._category);
      if (first) this._tableId = first.id;
      this._lastResult = null;
      this.render();
    });

    html.find(".or-table-row").on("click", ev => {
      this._tableId = ev.currentTarget.dataset.id;
      this._lastResult = null;
      this.render();
    });

    html.find(".or-roll-btn").on("click", () => this._roll());

    html.find(".or-post-btn").on("click", () => this._postToChat(false));
    html.find(".or-whisper-btn").on("click", () => this._postToChat(true));

    html.find(".or-hist-row").on("click", ev => {
      const idx = parseInt(ev.currentTarget.dataset.idx);
      if (!isNaN(idx) && this._history[idx]) {
        this._lastResult = this._history[idx];
        this.render();
      }
    });
  }

  async _roll() {
    const tbl = TABLES_BY_ID[this._tableId];
    if (!tbl) return;
    const roll = new Roll(tbl.die.replace("d", "1d"));
    await roll.evaluate();
    const dieVal = roll.total;
    const entry  = tbl.entries.find(e => dieVal >= e.min && dieVal <= e.max)
                ?? tbl.entries[tbl.entries.length - 1];

    this._lastResult = {
      tableId:   tbl.id,
      tableName: tbl.name,
      die:       tbl.die,
      roll:      dieVal,
      min:       entry.min,
      max:       entry.max,
      result:    entry.result,
      timestamp: Date.now(),
    };

    this._history.unshift(this._lastResult);
    if (this._history.length > 20) this._history.pop();

    this.render();
  }

  async _postToChat(gmOnly = true) {
    if (!this._lastResult) { ui.notifications.warn("Roll something first."); return; }
    const r = this._lastResult;
    const whisper = gmOnly
      ? game.users.filter(u => u.isGM).map(u => u.id)
      : [];

    const rangeStr = r.min === r.max ? `${r.min}` : `${r.min}–${r.max}`;
    const content = `
      <div class="crows-roll-card">
        <div class="card-header" style="background:linear-gradient(135deg,#1e1b2e,#13101f);border-bottom:1px solid rgba(167,139,250,0.3);">
          <i class="fas fa-scroll" style="color:#a78bfa;"></i>
          <strong style="color:#e2d9f3;">${r.tableName}</strong>
          <span style="margin-left:auto;font-size:0.75rem;color:#8b949e;">${r.die}: <strong>${r.roll}</strong> (${rangeStr})</span>
        </div>
        <div class="card-body">
          <div style="font-size:0.9rem;color:#c9d1d9;line-height:1.5;">${r.result}</div>
        </div>
      </div>
    `;
    await ChatMessage.create({ content, whisper, speaker: ChatMessage.getSpeaker() });
    if (gmOnly) ui.notifications.info("Posted to GM chat (whisper).");
  }
}

CrowsOracle._instance = null;
