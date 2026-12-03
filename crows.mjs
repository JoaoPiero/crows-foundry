import { rollEncounterCheck } from "./module/encounter-check.mjs";
import { EXPERTISES_CONFIG } from "./module/expertises.mjs";
import { rollMiasmaEffect } from "./module/miasma.mjs";
import { rollChaos } from "./module/magic-rules.mjs";
import { CrowsContentImport, IMPORT_PACKS } from "./module/import-content.mjs";
import { CrowsChatActions } from "./module/chat-actions.mjs";
import { CrowDataModel, EquipmentDataModel, MonsterDataModel, LootDataModel, AttackDataModel, TraitDataModel } from "./module/data-models.mjs";
import { CrowsActor, CrowsItem } from "./module/documents.mjs";
import { CrowsActorSheet } from "./module/sheets/actor-sheet.mjs";
import { CrowsMonsterSheet } from "./module/sheets/monster-sheet.mjs";
import { CrowsLootSheet } from "./module/sheets/loot-sheet.mjs";
import { CrowsItemSheet } from "./module/sheets/item-sheet.mjs";
import { VillageDataModel, VillageEntryDataModel } from "./module/village-data-models.mjs";
import { BoonDataModel } from "./module/boon-data-model.mjs";
import { CrowsVillageSheet } from "./module/sheets/village-sheet.mjs";
import { CrowsVillageEntrySheet } from "./module/sheets/village-entry-sheet.mjs";
import { CrowsLoot } from "./module/loot.mjs";
import { CrowsLootDrag } from "./module/loot-drag.mjs";
import { CrowsToken } from "./module/token.mjs";
import { CrowsDungeonTimer } from "./module/apps/dungeon-timer.mjs";
import { CrowsPDFImporter } from "./module/apps/pdf-importer.mjs";
import { CrowsSetupGuide } from "./module/apps/setup-guide.mjs";
import { CrowsTravel } from "./module/travel.mjs";
import { CrowsTravelHelper, addTravelButton, addTravelToDocumentDirectory, refreshTravelButton } from "./module/apps/travel-helper.mjs";
import { repairWorldIcons } from "./module/icon-repairs.mjs";
import { onHotbarDrop, useItemShortcut } from "./module/hotbar.mjs";
import { CrowsCombat, bindCombatTrackerHook } from "./module/combat.mjs";
import { CrowsCharacterCreator, addCharacterCreatorButton, addCharacterCreatorToDocumentDirectory,
  refreshCharacterCreatorButtons } from "./module/apps/character-creator.mjs";
import { CrowsRest, CrowsRestDialog } from "./module/rest-automation.mjs";
import { CrowsXPDialog } from "./module/xp-distributor.mjs";
import { CrowsItemLibrary } from "./module/apps/item-library.mjs";
import { CrowsTraitShop } from "./module/apps/trait-shop.mjs";
import { CrowsBestiary } from "./module/apps/bestiary.mjs";
import { CrowsOracle } from "./module/apps/oracle.mjs";
import { CrowsDoom } from "./module/doom-state.mjs";
import { CrowsDoomTracker } from "./module/apps/doom-tracker.mjs";
import { activateLevelSystem, getActorLevel, levelFromXP, LEVEL_THRESHOLDS } from "./module/level-system.mjs";

bindCombatTrackerHook();

function _addDirectoryButton(cls, icon, label, onClick, gmOnly = false) {
  return (app, html = app?.element) => {
    if (gmOnly && !game.user.isGM) return;
    const root = html?.querySelector ? html : html?.[0];
    if (!root?.querySelector) return;
    if (root.querySelector(`.${cls}`)) return;
    const doc = root.ownerDocument ?? document;
    const btn = doc.createElement("button");
    btn.type = "button"; btn.className = cls;
    btn.innerHTML = `<i class="fas ${icon}"></i> ${label}`;
    btn.style.cssText = "width:100%;margin-top:4px;background:#21262d;border:1px solid #30363d;color:#c9d1d9;padding:4px 8px;border-radius:4px;cursor:pointer;font-size:12px;";
    btn.addEventListener("click", onClick);
    btn.addEventListener("mouseenter", () => { btn.style.background = "#2d333b"; });
    btn.addEventListener("mouseleave", () => { btn.style.background = "#21262d"; });
    const footer = root.matches?.(".directory-footer") ? root : root.querySelector(".directory-footer");
    if (footer) footer.append(btn);
    else root.append(btn);
  };
}

const _addOracleButton      = _addDirectoryButton("crows-oracle-btn",       "fa-scroll", "Oracle",       () => CrowsOracle.open(),       true);
const _addBestiaryButton    = _addDirectoryButton("crows-bestiary-btn",      "fa-dragon", "Bestiary",     () => CrowsBestiary.open(),     true);
const _addItemLibraryButton = _addDirectoryButton("crows-item-library-btn",  "fa-book",   "Item Library", () => CrowsItemLibrary.open());

Hooks.on("renderActorDirectory", addCharacterCreatorButton);
Hooks.on("renderActorDirectory", addTravelButton);
Hooks.on("renderActorDirectory", _addItemLibraryButton);
Hooks.on("renderActorDirectory", _addBestiaryButton);
Hooks.on("renderActorDirectory", _addOracleButton);
Hooks.on("renderDocumentDirectory", app => {
  if (app?.documentName === "Actor" || app?.collection?.documentName === "Actor" || app?.tabName === "actors") {
    _addItemLibraryButton(app);
    _addBestiaryButton(app);
    _addOracleButton(app);
  }
});
Hooks.on("renderDocumentDirectory", addTravelToDocumentDirectory);
Hooks.on("renderSidebar", refreshTravelButton);
Hooks.once("ready", refreshTravelButton);
for (const hook of ["createActor", "updateActor", "deleteActor", "updateUser", "userConnected", "createRollTable", "updateRollTable", "deleteRollTable"]) {
  Hooks.on(hook, () => CrowsTravelHelper.sync());
}
Hooks.on("hotbarDrop", onHotbarDrop);
Hooks.on("renderDocumentDirectory", addCharacterCreatorToDocumentDirectory);
Hooks.on("renderSidebar", refreshCharacterCreatorButtons);
Hooks.once("ready", refreshCharacterCreatorButtons);
Hooks.once("ready", () => CrowsSetupGuide.showOnFirstVisit());

// Add Trait Advancement button to crow actor sheet header
Hooks.on("renderActorSheet", (app, html) => {
  if (app.actor?.type !== "crow") return;
  const root = html?.[0] ?? html;
  if (!root?.querySelector) return;
  if (root.querySelector(".crows-trait-shop-btn")) return;
  const header = root.querySelector(".window-header .window-title") ?? root.querySelector(".sheet-header");
  if (!header) return;
  const btn = root.ownerDocument.createElement("button");
  btn.type = "button"; btn.className = "crows-trait-shop-btn";
  btn.title = "Open Trait Advancement";
  btn.innerHTML = '<i class="fas fa-graduation-cap"></i> Traits';
  btn.style.cssText = "font-size:11px;padding:3px 8px;margin-left:4px;background:#21262d;border:1px solid #30363d;border-radius:4px;color:#c9d1d9;cursor:pointer;white-space:nowrap;";
  btn.addEventListener("click", ev => { ev.preventDefault(); CrowsTraitShop.open(app.actor); });
  btn.addEventListener("mouseenter", () => { btn.style.background = "#2d333b"; });
  btn.addEventListener("mouseleave", () => { btn.style.background = "#21262d"; });
  header.after(btn);
});
Hooks.on("updateUser", user => {
  if (user.id === game.user.id) refreshCharacterCreatorButtons();
});
Hooks.on("updateSetting", setting => {
  if (setting.key === "core.permissions") refreshCharacterCreatorButtons();
});

Hooks.once("init", async () => {
  console.log("Crows | Initializing MCDM Crows System (Playtest 3)");

  // General-purpose Handlebars helpers
  Handlebars.registerHelper("eq",  (a, b) => a === b);
  Handlebars.registerHelper("neq", (a, b) => a !== b);
  Handlebars.registerHelper("gt",  (a, b) => a > b);
  Handlebars.registerHelper("lt",  (a, b) => a < b);

  // Configure custom Document implementations
  CONFIG.Actor.documentClass = CrowsActor;
  CONFIG.Item.documentClass = CrowsItem;
  CONFIG.Token.objectClass = CrowsToken;
  CONFIG.Combat.documentClass = CrowsCombat;

  // Configure System Data Models
  CONFIG.Actor.dataModels = {
    crow: CrowDataModel,
    monster: MonsterDataModel,
    loot: LootDataModel,
    village: VillageDataModel
  };
  CONFIG.Item.dataModels = {
    equipment: EquipmentDataModel,
    attack: AttackDataModel,
    trait: TraitDataModel,
    villageEntry: VillageEntryDataModel,
    boon: BoonDataModel
  };

  // Display NPC while preserving saved actor types and sheet selections.
  CONFIG.Actor.typeLabels.monster = "TYPES.Actor.monster";

  // Register Sheets
  Actors.unregisterSheet("core", ActorSheet);
  Actors.registerSheet("crows", CrowsActorSheet, { types: ["crow"], makeDefault: true });
  Actors.registerSheet("crows", CrowsMonsterSheet, { types: ["monster"], label: "NPC Sheet", makeDefault: true });
  Actors.registerSheet("crows", CrowsLootSheet, { types: ["loot"], makeDefault: true });
  Actors.registerSheet("crows", CrowsVillageSheet, { types: ["village"], makeDefault: true });

  Items.unregisterSheet("core", ItemSheet);
  Items.registerSheet("crows", CrowsItemSheet, { types: ["equipment", "attack", "trait", "boon"], makeDefault: true });
  Items.registerSheet("crows", CrowsVillageEntrySheet, { types: ["villageEntry"], makeDefault: true });

  // Register Synchronized World Setting for Dungeon Turn Timer
  game.settings.register("fvtt-crows-system", "dungeonTimerState", {
    name: "Dungeon Timer State",
    hint: "Synchronized state for the real-world MCDM Crows Dungeon Turn timer.",
    scope: "world",
    config: false,
    type: Object,
    default: {
      turn: 1,
      durationMinutes: 30,
      remainingSeconds: 1800,
      isRunning: false,
      en: 9,
      lastTick: Date.now()
    },
    onChange: () => {
      if (game.crows?.timerHUD) {
        game.crows.timerHUD.render();
      }
    }
  });

  // Doom Tracker world setting
  CrowsDoom.register(() => { if (game.crows?.doomHUD) game.crows.doomHUD.render(false); });

  // Ground loot chat settings
  CrowsLoot.registerSettings();
  CrowsTravel.register(() => CrowsTravelHelper.sync());
  CrowsRest.register(state => {
    if (state.open) CrowsRestDialog.open();
    else CrowsRestDialog.closeAll();
  });
  game.settings.registerMenu("fvtt-crows-system", "travelHelper", {
    name: "Travel Together", label: "Open Travel Helper",
    hint: "Coordinate the traveling party, pace votes, roles, and the daily procedure.",
    icon: "fas fa-route", type: CrowsTravelHelper, restricted: false
  });

  game.settings.registerMenu("fvtt-crows-system", "setupGuide", {
    name: "Start Here", label: "Open Setup Guide",
    hint: "Enable the PDF importer, select your packet folder, and bring your playtest content into Foundry.",
    icon: "fas fa-book-open", type: CrowsSetupGuide, restricted: false
  });

  // GM menu: extract and review the user's playtest PDFs.
  game.settings.registerMenu("fvtt-crows-system", "importer", {
    name: "Import Playtest Content",
    label: "Open Importer",
    hint: "Open Crows PDF Importer to extract and review your own MCDM playtest packet.",
    icon: "fas fa-download",
    type: CrowsPDFImporter,
    restricted: true
  });

  // Available to players as well as GMs; creation checks Actor permissions.
  game.settings.registerMenu("fvtt-crows-system", "characterCreator", {
    name: "Character Creator", label: "Create a Crow", hint: "Create a new crow from your imported playtest content.",
    icon: "fas fa-feather", type: CrowsCharacterCreator, restricted: false
  });

  // Playtest 3 Conditions
  CONFIG.statusEffects = [
    {
      id: "frightened",
      name: "Frightened",
      img: "icons/svg/terror.svg",
      description: "Can't willingly move closer to the source of fear."
    },
    {
      id: "slowed",
      name: "Slowed",
      img: "icons/svg/stagger.svg",
      description: "Speed −2."
    },
    {
      id: "weakened",
      name: "Weakened",
      img: "icons/skills/melee/unarmed-punch-fist.webp",
      description: "−2 to all characteristics on power rolls."
    },
    {
      id: "restrained",
      name: "Restrained",
      img: "icons/svg/net.svg",
      description: "Speed 0. Can't move."
    },
    {
      id: "grabbed",
      name: "Grabbed",
      img: "icons/weapons/fist/claw-grey-black.webp",
      description: "Speed 0. Can't move away from the grabber."
    },
    {
      id: "prone",
      name: "Prone",
      img: "icons/svg/falling.svg",
      description: "Speed −1. Bane on power rolls. Melee attacks against you gain edge, ranged attacks gain bane."
    },
    {
      id: "unconscious",
      name: "Unconscious",
      img: "icons/svg/unconscious.svg",
      description: "Prone. Speed 0. Can't take actions or maneuvers. Auto-doom on AGI/STR tests."
    },
  ];

  // Trackable attributes for tokens
  CONFIG.Actor.trackableAttributes = {
    crow: {
      bar: ["stamina"],
      value: ["derivedSpeed", "totalWounds", "carriedGold"]
    },
    monster: {
      bar: ["stamina"],
      value: []
    },
    loot: {
      bar: [],
      value: ["coins"]
    }
  };
  await loadTemplates([
    "systems/fvtt-crows-system/templates/inventory-controls.html",
    "systems/fvtt-crows-system/templates/usage-dice.html"
  ]);
});

// Register Canvas Drop Hook for Ground Loot
Hooks.on("dropCanvasData", (canvas, data) => {
  if (data.type !== "Item") return;
  CrowsLoot.onDropCanvasData(canvas, data).catch(err => {
    console.error("Crows | Item drop failed", err);
    ui.notifications.error("Could not move the item.");
  });
  return false;
});
Hooks.on("canvasReady", () => CrowsLootDrag.start());
Hooks.on("canvasTearDown", () => CrowsLootDrag.stop());

// Crow token defaults apply only at creation, preserving explicit settings on copies/imports.
Hooks.on("preCreateActor", (doc, data) => {
  if (doc.type !== "crow") return;
  const creationData = foundry.utils.expandObject(data);
  const defaults = {
    "prototypeToken.actorLink": true,
    "prototypeToken.sight.enabled": true,
    "prototypeToken.disposition": CONST.TOKEN_DISPOSITIONS.FRIENDLY,
    "prototypeToken.bar1.attribute": "stamina",
    "prototypeToken.displayBars": CONST.TOKEN_DISPLAY_MODES.OWNER,
    "prototypeToken.displayName": CONST.TOKEN_DISPLAY_MODES.HOVER,
    "prototypeToken.lockRotation": true
  };
  const updates = {};
  for (const [path, value] of Object.entries(defaults)) {
    if (foundry.utils.getProperty(creationData, path) === undefined) updates[path] = value;
  }
  if (Object.keys(updates).length) doc.updateSource(updates);
});

// Set initial loot visibility and Ref-controlled contents access.
Hooks.on("preCreateActor", (doc, data) => CrowsLoot.onPreCreateActor(doc, data));

// Assign default icons to newly created items based on type and category.
Hooks.on("preCreateItem", (doc, _data, _options, _userId) => {
  const DEFAULT_ICONS = ["icons/svg/item-bag.svg", "icons/svg/mystery-man.svg"];
  if (!DEFAULT_ICONS.includes(doc.img) && doc.img) return;

  const SYS = "systems/fvtt-crows-system/icons";
  const system = doc.system ?? {};
  const name = (doc.name ?? "").toLowerCase();
  let img = null;

  if (doc.type === "equipment") {
    if (system.isWeapon) {
      const traits = system.traits ?? "";
      if (/Bashing/i.test(traits))       img = `${SYS}/weapon-bashing.svg`;
      else if (/Chopping/i.test(traits)) img = `${SYS}/weapon-chopping.svg`;
      else if (/Slashing/i.test(traits)) img = `${SYS}/weapon-slashing.svg`;
      else if (/Stabbing/i.test(traits)) img = `${SYS}/weapon-stabbing.svg`;
      else if (/Bow/i.test(traits))      img = `${SYS}/weapon-bow.svg`;
    } else if (system.isArmor) {
      img = system.isShield ? `${SYS}/shield.svg` : `${SYS}/armor.svg`;
    } else {
      const category = system.category ?? "";
      if (category === "consumable") {
        if (name.includes("potion"))             img = `${SYS}/consumable-potion.svg`;
        else if (name.includes("torch"))         img = `${SYS}/consumable-torch.svg`;
        else if (name.includes("lantern"))       img = `${SYS}/consumable-lantern.svg`;
        else if (name.includes("bomb"))          img = `${SYS}/consumable-bomb.svg`;
        else if (name.includes("fire"))          img = `${SYS}/consumable-fire.svg`;
        else if (name.includes("poison"))        img = `${SYS}/consumable-poison.svg`;
        else if (name.includes("ration"))        img = `${SYS}/consumable-food.svg`;
        else                                     img = `${SYS}/consumable-potion.svg`;
      } else if (category === "gear") {
        if (name.includes("rope"))                                   img = `${SYS}/gear-rope.svg`;
        else if (name.includes("grappling"))                         img = `${SYS}/gear-hook.svg`;
        else if (name.includes("lockpick"))                          img = `${SYS}/gear-lockpicks.svg`;
        else if (name.includes("arrow") || name.includes("quiver"))  img = `${SYS}/gear-arrows.svg`;
        else if (name.includes("bolt"))                              img = `${SYS}/gear-arrows.svg`;
        else if (name.includes("spellbook"))                         img = `${SYS}/gear-spellbook.svg`;
        else if (name.includes("backpack"))                          img = `${SYS}/gear-backpack.svg`;
        else if (name.includes("campfire") || name.includes("camp")) img = `${SYS}/gear-campfire.svg`;
        else if (name.includes("climbing"))                          img = `${SYS}/gear-climbing.svg`;
        else if (name.includes("alchemist"))                         img = `${SYS}/gear-alchemist.svg`;
        else if (name.includes("blacksmith"))                        img = `${SYS}/gear-blacksmith.svg`;
        else if (name.includes("enchanting") || name.includes("enchant")) img = `${SYS}/gear-enchanting.svg`;
        else if (name.includes("trap"))                              img = `${SYS}/gear-trap.svg`;
        else if (name.includes("gold") || name.includes("coin") || name.includes("pouch")) img = `${SYS}/gear-gold.svg`;
        else                                                         img = `${SYS}/gear-backpack.svg`;
      }
    }
  } else if (doc.type === "attack") {
    if (name.includes("claw") || name.includes("talon"))       img = `${SYS}/attack-claw.svg`;
    else if (name.includes("bite"))                            img = `${SYS}/attack-bite.svg`;
    else if (name.includes("fire"))                            img = `${SYS}/attack-fire.svg`;
    else if (name.includes("poison"))                          img = `${SYS}/attack-poison.svg`;
    else if (name.includes("web"))                             img = `${SYS}/attack-web.svg`;
    else if (name.includes("gaze") || name.includes("eye"))    img = `${SYS}/attack-eye.svg`;
    else if (name.includes("drain") || name.includes("life"))  img = `${SYS}/attack-drain.svg`;
    else                                                       img = `${SYS}/attack-generic.svg`;
  } else if (doc.type === "trait") {
    img = `${SYS}/trait.svg`;
  } else if (doc.type === "boon") {
    img = `${SYS}/boon.svg`;
  } else if (doc.type === "villageEntry") {
    img = `${SYS}/village.svg`;
  }

  if (img) doc.updateSource({ img });
});

// Interactive Chat Handler: Apply Expertise Post-Roll
Hooks.on("renderChatMessage", (message, html, data) => {
  CrowsChatActions.bind(message, html);
  // Historical cards lack trustworthy roll context; leave their text intact and ask for a new roll.
  html.find(".crows-apply-expertise-btn").click(event => {
    event.preventDefault();
    ui.notifications.warn("This older roll has no saved action state. Roll again to apply expertise.");
  });

  // Miasma Chat Handler: Gain Cruelty & Trigger Effect Roll
  html.find(".crows-miasma-gain-cruelty-btn").click(async (ev) => {
    ev.preventDefault();
    const btn = $(ev.currentTarget);
    const actor = requireChatActor(message, btn);
    if (!actor) return;

    const newCruelty = await actor.adjustCruelty(1);
    ui.notifications.warn(`${actor.name}'s Cruelty increased to ${newCruelty}!`);
    btn.prop("disabled", true).text(`+1 Cruelty Added (Now ${newCruelty})`);

    // Trigger Miasma effect roll
    await rollMiasmaEffect(actor);
  });

  // Miasma Chat Handler: Clear Cruelty
  html.find(".crows-miasma-clear-cruelty-btn").click(async (ev) => {
    ev.preventDefault();
    const btn = $(ev.currentTarget);
    const actor = requireChatActor(message, btn);
    if (!actor) return;

    await actor.clearCruelty();
    ui.notifications.info(`${actor.name} purged all levels of cruelty (Cruelty: 0).`);
    btn.prop("disabled", true).text(`Cruelty Purged to 0`);
  });

  // Miasma Chat Handler: Apply Miasma Effect to Sheet
  html.find(".crows-miasma-apply-effect-btn").click(async (ev) => {
    ev.preventDefault();
    const btn = $(ev.currentTarget);
    const actor = requireChatActor(message, btn);
    if (!actor) return;

    const title = btn.data("title");
    const firstEffect = decodeURIComponent(btn.data("first") || "");
    const secondEffect = decodeURIComponent(btn.data("second") || "");
    const rollTotal = parseInt(btn.data("roll"), 10) || 1;

    await actor.addMiasmaEffect({ title, firstEffect, secondEffect, rollTotal });
    ui.notifications.info(`Added "${title}" to ${actor.name}'s active Miasma effects.`);
    btn.prop("disabled", true).html(`<i class="fas fa-check"></i> Added to Character Sheet`);
  });

  // Interactive Chat Handler: Apply Damage to Target Dialog
  html.find(".crows-apply-damage-btn").click(async (ev) => {
    ev.preventDefault();
    const btn = $(ev.currentTarget);
    const damageAmount = parseInt(btn.data("damageAmount"), 10) || 1;
    const targetActorId = btn.data("targetActorId");
    const targetTokenId = btn.data("targetTokenId");

    // Legacy cards: token identity takes precedence and a deleted token never falls back to its base actor.
    let targetActor = targetTokenId
      ? game.scenes.get(message.speaker?.scene)?.tokens.get(targetTokenId)?.actor
      : targetActorId ? game.actors.get(targetActorId)
      : Array.from(game.user.targets)[0]?.actor || canvas.tokens.controlled[0]?.actor;

    if (!targetActor) {
      ui.notifications.warn("No target specified or currently selected. Please target or select a token to apply damage.");
      return;
    }

    if (!targetActor.isOwner && !game.user.isGM) {
      ui.notifications.warn(`You do not have permission to manage damage for ${targetActor.name}.`);
      return;
    }

    if (targetActor.openDamageAllocationDialog) {
      targetActor.openDamageAllocationDialog(damageAmount);
    } else {
      targetActor.applyDamage(damageAmount);
    }
  });
});

function requireChatActor(message, btn) {
  const actorId = btn.data("actorId");
  const actor = message.speaker?.token
    ? game.scenes.get(message.speaker.scene)?.tokens.get(message.speaker.token)?.actor
    : game.actors.get(actorId);
  if (!actor) { ui.notifications.error("Actor not found."); return null; }
  if (!actor.isOwner && !game.user.isGM) { ui.notifications.warn("You do not have permission for this actor."); return null; }
  return actor;
}

async function importContent(packs) {
  const report = await CrowsContentImport.run(packs);
  const summary = CrowsContentImport.describe(report);
  if (report.some(row => row.error)) ui.notifications.error(summary);
  else ui.notifications.info(summary);
  return report;
}

Hooks.once("ready", () => {
  // Loot transfers requested by players are executed by the active GM's client
  CrowsLoot.activateSocket();
  CrowsTravel.activate();
  CrowsRest.activate();
  CrowsChatActions.activate([...EXPERTISES_CONFIG.general, ...EXPERTISES_CONFIG.spellcasting, ...EXPERTISES_CONFIG.weapon]);
  activateLevelSystem();
  repairWorldIcons().catch(error => console.error("Crows | Icon repair failed", error));
  CrowsLoot.migrateGold().catch(error => {
    console.error("Crows | Gold conversion failed", error);
    ui.notifications.error("Gold conversion could not finish. Check the console before retrying.");
  });

  // Initialize and render the Hourglass Dungeon Turn HUD
  const timerHUD = new CrowsDungeonTimer();
  timerHUD.render(true);

  // Initialize and render the Doom Tracker HUD
  const doomHUD = new CrowsDoomTracker();
  doomHUD.render(true);

  // Expose system helper utilities
  game.crows = {
    travel: { show: () => CrowsTravelHelper.show() },
    rest: () => CrowsRest.request({ action: "open" }),
    xp: () => CrowsXPDialog.show(),
    useItemShortcut,
    createCrow: () => new CrowsCharacterCreator().render(true),
    itemLibrary: () => CrowsItemLibrary.open(),
    bestiary: () => CrowsBestiary.open(),
    oracle: () => CrowsOracle.open(),
    traitShop: actor => {
      if (!actor) actor = canvas.tokens?.controlled?.[0]?.actor;
      if (!actor || actor.type !== "crow") { ui.notifications.warn("Select a Crow to open Trait Advancement."); return; }
      return CrowsTraitShop.open(actor);
    },
    levelFromXP,
    getActorLevel,
    LEVEL_THRESHOLDS,
    timerHUD: timerHUD,
    doomHUD: doomHUD,
    doom: {
      get value() { return CrowsDoom.getState().value; },
      adjust: delta => CrowsDoom.adjust(delta),
      reset: () => CrowsDoom.reset(),
    },

    /**
     * Hourglass Dungeon Turn Timer API
     */
    timer: {
      start: async () => CrowsDungeonTimer.updateState({ isRunning: true }),
      pause: async () => CrowsDungeonTimer.updateState({ isRunning: false }),
      toggle: async () => {
        const state = CrowsDungeonTimer.getState();
        return CrowsDungeonTimer.updateState({ isRunning: !state.isRunning });
      },
      reset: async () => {
        const state = CrowsDungeonTimer.getState();
        return CrowsDungeonTimer.updateState({
          resolvingTurn: false,
          remainingSeconds: (state.durationMinutes || 30) * 60,
          isRunning: false
        });
      },
      nextTurn: async () => timerHUD.endTurn(),
      show: () => timerHUD.render(true),
      hide: () => timerHUD.close()
    },

    /**
     * Canvas Ground Loot API
     */
    loot: CrowsLoot,
    scatterLoot: CrowsLoot.scatterItemsOnCanvas,
    createLootToken: CrowsLoot.createLootToken,

    /**
     * Rolls a d10 Dungeon Encounter Check (Playtest 2 rule)
     */
    rollEncounterCheck,

    /**
     * Rolls a 1d6 Chaos Roll for non-doom Tier 1 spellcasting
     */
    rollChaos,

    importEquipment: () => importContent([IMPORT_PACKS[0]]),
    importDungeonLoot: () => importContent([IMPORT_PACKS[1]]),
    importTraits: () => importContent([IMPORT_PACKS[2]]),
    importMonsters: () => importContent([IMPORT_PACKS[3]]),
    importPlaytestItems: () => importContent(IMPORT_PACKS)
  };
  CrowsTravelHelper.seedOnPageLoad();
  CrowsTravelHelper.sync();
});
