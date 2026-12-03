export { CrowsDoom, initialDoomState } from "../doom-state.mjs";
import { CrowsDoom } from "../doom-state.mjs";

export class CrowsDoomTracker extends Application {
  static get defaultOptions() {
    return foundry.utils.mergeObject(super.defaultOptions, {
      id: "crows-doom-tracker-hud",
      classes: ["crows", "crows-doom-tracker-app"],
      template: "systems/fvtt-crows-system/templates/doom-tracker.html",
      popOut: false,
      minimizable: false,
      resizable: false,
    });
  }

  getData() {
    const { value } = CrowsDoom.getState();
    return { value, isGM: game.user?.isGM ?? false };
  }

  _injectHTML(html) {
    let container = document.getElementById("crows-doom-tracker-layer");
    if (!container) {
      container = document.createElement("div");
      container.id = "crows-doom-tracker-layer";
      document.body.appendChild(container);

      try {
        const saved = JSON.parse(localStorage.getItem("crows-doom-tracker-pos") || "null");
        if (saved && typeof saved.left === "number" && typeof saved.top === "number") {
          container.style.left = `${saved.left}px`;
          container.style.top = `${saved.top}px`;
          container.style.bottom = "auto";
          container.style.right = "auto";
        }
      } catch (e) {}
    }
    container.innerHTML = "";
    container.appendChild(html[0]);
    this._element = html;
  }

  activateListeners(html) {
    super.activateListeners(html);
    this._activateDraggable(html);
    if (!game.user.isGM) return;

    html.find(".doom-plus").on("click", async ev => {
      ev.preventDefault();
      await CrowsDoom.adjust(1);
    });

    html.find(".doom-minus").on("click", async ev => {
      ev.preventDefault();
      await CrowsDoom.adjust(-1);
    });

    html.find(".doom-reset").on("click", async ev => {
      ev.preventDefault();
      await CrowsDoom.reset();
    });

    html.find(".doom-spend-btn").on("click", ev => {
      ev.preventDefault();
      const panel = html.find(".doom-spend-panel");
      panel.toggleClass("open");
    });

    html.find(".doom-spend-option").on("click", async ev => {
      ev.preventDefault();
      const cost = Number($(ev.currentTarget).data("cost"));
      const reason = $(ev.currentTarget).data("reason");
      await CrowsDoom.spend(cost, reason);
      html.find(".doom-spend-panel").removeClass("open");
    });
  }

  _activateDraggable(html) {
    this._dragCleanup?.();
    const header = html.find(".doom-header")[0];
    const container = document.getElementById("crows-doom-tracker-layer");
    if (!header || !container) return;

    let dragging = false, startX = 0, startY = 0, initLeft = 0, initTop = 0;

    const onDown = e => {
      if (e.button !== 0 || e.target.closest("button")) return;
      e.preventDefault();
      dragging = true;
      startX = e.clientX; startY = e.clientY;
      const rect = container.getBoundingClientRect();
      initLeft = rect.left; initTop = rect.top;
      container.style.bottom = "auto"; container.style.right = "auto";
      container.style.left = `${initLeft}px`; container.style.top = `${initTop}px`;
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    };

    const onMove = e => {
      if (!dragging) return;
      const newLeft = Math.max(10, Math.min(window.innerWidth - container.offsetWidth - 10, initLeft + e.clientX - startX));
      const newTop  = Math.max(10, Math.min(window.innerHeight - container.offsetHeight - 10, initTop + e.clientY - startY));
      container.style.left = `${newLeft}px`;
      container.style.top  = `${newTop}px`;
    };

    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
      const rect = container.getBoundingClientRect();
      try { localStorage.setItem("crows-doom-tracker-pos", JSON.stringify({ left: Math.round(rect.left), top: Math.round(rect.top) })); } catch (e) {}
    };

    header.addEventListener("mousedown", onDown);
    this._dragCleanup = () => {
      header.removeEventListener("mousedown", onDown);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }

  close(options = {}) {
    this._dragCleanup?.();
    return super.close(options);
  }
}
