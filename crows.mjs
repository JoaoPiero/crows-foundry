import { DUNGEON_EN, ENCOUNTER_RULES } from "./module/encounter-rules.mjs";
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
import { CrowsWorldChecklist } from "./module/apps/world-checklist.mjs";
import { CrowsTravel } from "./module/travel.mjs";
import { CrowsTravelHelper, addTravelButton, addTravelToDocumentDirectory, refreshTravelButton } from "./module/apps/travel-helper.mjs";
import { repairWorldIcons } from "./module/icon-repairs.mjs";
import { migrateActorWearables, migrateWorldWearables } from "./module/wearable-migration.mjs";
import { onHotbarDrop, useItemShortcut } from "./module/hotbar.mjs";
import { CrowsCharacterCreator, addCharacterCreatorButton, addCharacterCreatorToDocumentDirectory,
  refreshCharacterCreatorButtons } from "./module/apps/character-creator.mjs";

Hooks.on("renderActorDirectory", addCharacterCreatorButton);
Hooks.on("renderActorDirectory", addTravelButton);
Hooks.on("renderDocumentDirectory", addTravelToDocumentDirectory);
Hooks.on("renderSidebar", refreshTravelButton);
Hooks.once("ready", refreshTravelButton);
for (const hook of ["createActor", "updateActor", "deleteActor", "updateUser", "userConnected", "createRollTable", "updateRollTable", "deleteRollTable"]) {
  Hooks.on(hook, () => CrowsTravelHelper.sync());
}
Hooks.on("hotbarDrop", onHotbarDrop);
// Older actor exports and unlinked token copies can arrive after the startup scan.
const convertWearables = actor => migrateActorWearables(actor).catch(error => {
  console.error("Crows | Wearable conversion failed", actor?.uuid, error);
  ui.notifications.warn("A wearable conversion could not finish. Items are retained; reload and review the actor with the Ref.");
});
Hooks.on("createActor", actor => { if (game.ready) return convertWearables(actor); });
Hooks.on("createToken", token => { if (game.ready && !token.actorLink && token.actor) return convertWearables(token.actor); });
Hooks.on("renderDocumentDirectory", addCharacterCreatorToDocumentDirectory);
Hooks.on("renderSidebar", refreshCharacterCreatorButtons);
Hooks.once("ready", refreshCharacterCreatorButtons);
Hooks.once("ready", () => CrowsWorldChecklist.onReady().catch(error => {
  console.error("Crows | Could not open the before-play checklist", error);
}));
Hooks.on("updateUser", user => {
  if (user.id === game.user.id) refreshCharacterCreatorButtons();
});
Hooks.on("updateSetting", setting => {
  if (setting.key === "core.permissions") refreshCharacterCreatorButtons();
});

Hooks.once("init", async () => {
  console.log("Crows | Initializing MCDM Crows System (Playtest 3 & Physical Ground Loot)");

  // Configure custom Document implementations
  CONFIG.Actor.documentClass = CrowsActor;
  CONFIG.Item.documentClass = CrowsItem;
  CONFIG.Token.objectClass = CrowsToken;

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
      en: DUNGEON_EN,
      encounterRules: ENCOUNTER_RULES,
      lastTick: Date.now()
    },
    onChange: () => {
      if (game.crows?.timerHUD) {
        game.crows.timerHUD.render();
      }
    }
  });

  // Ground loot chat settings
  CrowsLoot.registerSettings();
  CrowsTravel.register(() => CrowsTravelHelper.sync());
  CrowsWorldChecklist.register();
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

  // Playtest 3 conditions plus Foundry's tracker status; effects remain manually resolved.
  CONFIG.specialStatusEffects.DEFEATED = "dead";
  CONFIG.statusEffects = [
    {
      id: "dead",
      name: "Defeated",
      img: "icons/svg/skull.svg",
      description: "Marked defeated by the Ref; does not change Stamina or wounds."
    },
    {
      id: "weakened",
      name: "Weakened",
      img: "icons/skills/melee/unarmed-punch-fist.webp",
      description: "You take a bane on all tests, and attacks against you gain an edge. Ends at the end of a Dungeon Turn (DT)."
    },
    {
      id: "vulnerable",
      name: "Vulnerable",
      img: "icons/skills/wounds/injury-pain-body-orange.webp",
      description: "Each time you take damage, you take an additional 1d6 damage. Ends at the end of a DT."
    },
    {
      id: "blessed",
      name: "Blessed",
      img: "icons/magic/holy/prayer-hands-glowing-yellow.webp",
      description: "You gain an edge on all tests, and attacks deal additional damage equal to the characteristic used. Ends at the end of a DT."
    },
    {
      id: "grabbed",
      name: "Grabbed",
      img: "icons/weapons/fist/claw-grey-black.webp",
      description: "Speed is 0, can't flank, attacks against you gain an edge."
    },
    {
      id: "prone",
      name: "Prone",
      img: "icons/svg/falling.svg",
      description: "Speed halved; cannot flank; bane on melee attacks; melee attacks against you gain edge; ranged attacks against you take bane. Stand up with a maneuver if speed is at least 1."
    },
    {
      id: "unconscious",
      name: "Unconscious",
      img: "icons/svg/unconscious.svg",
      description: "Prone, speed 0, no actions, maneuvers, or reactions; automatic doom on Agility/Strength tests; double bane on Mind notices. Attacks against you achieve tier 3 (roll to check for a crit). Damage wakes you; loud noises wake sleepers within 10 squares."
    }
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
    const actorId = btn.data("actorId");
    const actor = (message.speaker?.token ? game.scenes.get(message.speaker.scene)?.tokens.get(message.speaker.token)?.actor : game.actors.get(actorId));
    if (!actor) {
      ui.notifications.error("Actor not found.");
      return;
    }
    if (!actor.isOwner && !game.user.isGM) {
      ui.notifications.warn("You do not have permission for this actor.");
      return;
    }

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
    const actorId = btn.data("actorId");
    const actor = (message.speaker?.token ? game.scenes.get(message.speaker.scene)?.tokens.get(message.speaker.token)?.actor : game.actors.get(actorId));
    if (!actor) {
      ui.notifications.error("Actor not found.");
      return;
    }
    if (!actor.isOwner && !game.user.isGM) {
      ui.notifications.warn("You do not have permission for this actor.");
      return;
    }

    await actor.clearCruelty();
    ui.notifications.info(`${actor.name} purged all levels of cruelty (Cruelty: 0).`);
    btn.prop("disabled", true).text(`Cruelty Purged to 0`);
  });

  // Older effect cards have no durable application history. Do not replay them.
  html.find(".crows-miasma-apply-effect-btn").prop("disabled", true)
    .text("Older result: check the sheet and add manually");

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
  CrowsChatActions.activate([...EXPERTISES_CONFIG.general, ...EXPERTISES_CONFIG.spellcasting, ...EXPERTISES_CONFIG.weapon]);
  repairWorldIcons().catch(error => console.error("Crows | Icon repair failed", error));
  migrateWorldWearables().then(report => {
    if (!report.failures.length) return;
    console.error("Crows | Wearable conversions need review", report.failures);
    ui.notifications.warn("Some wearable conversions need Ref review. Items are retained; check the console and reload to retry.");
  }).catch(error => console.error("Crows | Wearable conversion failed", error));
  CrowsLoot.migrateGold().catch(error => {
    console.error("Crows | Gold conversion failed", error);
    ui.notifications.error("Gold conversion could not finish. Check the console before retrying.");
  });

  // Initialize and render the Hourglass Dungeon Turn HUD
  const timerHUD = new CrowsDungeonTimer();
  timerHUD.render(true);

  // Expose system helper utilities
  game.crows = {
    travel: { show: () => CrowsTravelHelper.show() },
    useItemShortcut,
    createCrow: () => new CrowsCharacterCreator().render(true),
    timerHUD: timerHUD,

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
     * Rolls a d10 Encounter Check (Playtest 3: roll at or below EN; 1 is immediate)
     */
    rollEncounterCheck,

    /**
     * Rolls 1d10 + spell rank (0–5); 8+ triggers backlash. Missing rank opens a prompt.
     */
    rollChaos,

    importEquipment: () => importContent([IMPORT_PACKS[0]]),
    importDungeonLoot: () => importContent([IMPORT_PACKS[1]]),
    importTraits: () => importContent([IMPORT_PACKS[2]]),
    importMonsters: () => importContent([IMPORT_PACKS[3]]),
    importPlaytestItems: () => importContent(IMPORT_PACKS)
  };
  CrowsTravelHelper.sync();
});
