/** Village records are embedded Items, so editing one record cannot replace another. */
export const VILLAGE_ENTRY_TYPE = "villageEntry";
export const VILLAGE_KINDS = ["institution", "npc", "quest", "crow", "grave"];
export const VILLAGE_STATUSES = {
  institution: { active: "Active", planned: "Planned", damaged: "Damaged", closed: "Closed" },
  npc: { resident: "Resident", visiting: "Visiting", missing: "Missing", departed: "Departed", deceased: "Deceased" },
  quest: { open: "Open", active: "In progress", completed: "Completed", failed: "Failed", abandoned: "Abandoned" },
  crow: { resident: "Resident", away: "Away", retired: "Retired", deceased: "Deceased" },
  grave: { interred: "Interred" }
};
export const VILLAGE_LABELS = { institution: "Institution", npc: "NPC", quest: "Quest", crow: "Crow & NPC connection", grave: "Grave" };
export const escapeVillageText = value => String(value ?? "").replace(/[&<>"']/g,
  char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

// ─── PT3 canonical option lists ──────────────────────────────────────────────
// Source for all lists: Crows Character Booklet for Playtest 3
// Update these when the Character Booklet is revised.

/** 10 crypt boons a deceased Crow can grant (Character Booklet p.51). */
export const CRYPT_BOONS = [
  "Cooperation", "Disappearance", "Escape", "Flight", "Fury",
  "Greed", "Knowledge", "Rescue", "Swiftness", "Vitality"
];

/** 10 canonical NPC connection benefit types (Character Booklet p.49). */
export const CROW_BENEFITS = [
  "Animal Lover", "Caretaker", "Concerned", "Crafty", "Foodie",
  "Magic Enthusiast", "Money Bags", "Monster Collector", "Rival", "Smarty Pants"
];

/** Common NPC roles — suggestions only, not a closed list from the rules. */
export const NPC_ROLES = [
  "Merchant", "Artisan", "Guard", "Healer", "Sage", "Elder",
  "Wanderer", "Farmer", "Innkeeper", "Criminal", "Noble", "Priest"
];

// ─── PT3 institution catalog ──────────────────────────────────────────────────
/** PT3 institution catalog — all 13 institutions with mechanical data from the Character Booklet. */
export const INSTITUTION_CATALOG = [
  {
    name: "Alchemist", foundingCost: 500, maxLevel: 4,
    levelCosts: [1000, 2000, 4000],
    services: "Artisan: craft alchemy items (crafting bonus = level). Merchant: buy/sell alchemy items (complexity ≤ level), alchemist’s tools, crafting materials; Identify Alchemy 10 gc/item; Alchemy Workshop 5 gc/day.\n[L2+] Potent Poisons: +25% for +1 UD duration on potions/poisons.\n[L3+] Big Bombs: +25% for +1 bomb area size.\n[L4, Prosperity 10] Loyalty Health Potions: free healing potion on first purchase each cycle."
  },
  {
    name: "Auction House", foundingCost: 250, maxLevel: 5,
    levelCosts: [500, 1000, 2000, 4000],
    services: "Merchant: Buy Any Item (d100 availability: 20%/30%/40%/50%/60% by level; even roll = 1d6×10% discount, odd = 1d6×10% markup); Sell Anything (1d10 × (10 + Prosperity)% of base value).\n[L5, Prosperity 10] High Roller Auction: minimum 80% sale price on all items sold."
  },
  {
    name: "Barracks", foundingCost: 500, maxLevel: 5,
    levelCosts: [1000, 2000, 4000, 8000],
    services: "Merchant: hire hirelings (max power 2/4/6/8/10 by level).\n[L5, Prosperity 10] Provisions: each hired hireling starts with an extra 12 rations."
  },
  {
    name: "Beacon", foundingCost: 1000, maxLevel: 5,
    levelCosts: [2000, 4000, 8000, 16000],
    services: "Disperses Miasma in a radius of 1–5 hexes (increases each level). Fade Out: travel to any hex within beacon radius at 100 gc/hex. Fade In: buy a beacon medallion (500 gc); break it to teleport back to the beacon with up to 4 allies.\n[L5, Prosperity 10] Burn Bright: radius expands to 6 hexes."
  },
  {
    name: "Blacksmith", foundingCost: 500, maxLevel: 4,
    levelCosts: [1000, 2000, 4000],
    services: "Artisan: craft blacksmithing items (crafting bonus = level). Merchant: buy/sell blacksmithing items (complexity ≤ level), blacksmith’s tools, crafting materials; Armor Repair 5 gc/suit or shield; Workshop 5 gc/day.\n[L2+] Extra Quality I: +25% to add Brutal or Pummeling quality to a purchased weapon.\n[L3+] Extra Quality II: +25% to add Defensive or Dismembering quality.\n[L4, Prosperity 10] Hone Weapon: 500 gc gives a weapon +1 damage (lost on doom result)."
  },
  {
    name: "Bookseller", foundingCost: 500, maxLevel: 6,
    levelCosts: [1000, 2000, 4000, 6000, 12000],
    services: "Merchant: buy/sell spellbooks (rank ≤ level−1; L1=rank 0, L6=rank 5); lore books (standard L1, fine L3, masterwork L5).\n[L6, Prosperity 10] Read A Little Longer: add 1 UD to a spellbook for 250 gc."
  },
  {
    name: "Crow Guild House", foundingCost: 125, maxLevel: 5,
    levelCosts: [250, 500, 1000, 2000],
    services: "Free for all crows: Crows Stay Free; Item Swap (trade magic items up to 1,000×level gc, level swaps/cycle); Monster Catalogue (5 catalogued → Minor Treasure, 20 → Major Treasure); Shared Information (ask a crow about a known POI, level answers/cycle); What’s in the Hex (reveal nearby POIs/dungeons/villages, level uses/cycle)."
  },
  {
    name: "Crypt", foundingCost: 125, maxLevel: 5,
    levelCosts: [250, 500, 1000, 2000],
    services: "Honor the Fallen: interred crows grant a boon once/cycle to a praying crow. Boon power scales with crypt level. Boons: Cooperation, Disappearance, Escape, Flight, Fury, Greed, Knowledge, Rescue, Swiftness, Vitality.\n[L5, Prosperity 10] Acts as 6th level for all boon effects."
  },
  {
    name: "Enchanter", foundingCost: 500, maxLevel: 4,
    levelCosts: [1000, 2000, 4000],
    services: "Artisan: craft enchanting items and enchant weapons/armor (crafting bonus = level). Merchant: buy/sell enchanting items and enchanted gear (complexity ≤ level), enchanter’s tools, crafting materials; Workshop 5 gc/day.\n[L2+] Retrofit: +10% to change wearable magic item into another wearable form.\n[L3+] Last Longer: +50% for +1 UD on items with UD.\n[L4, Prosperity 10] Ward: 500 gc grants a creature 10 AD."
  },
  {
    name: "General Store", foundingCost: 500, maxLevel: 3,
    levelCosts: [1000, 2000],
    services: "Merchant: buy/sell mundane adventuring gear (standard at L1, fine at L2, masterwork at L3); buy art objects and gems.\n[L3, Prosperity 10] Buy 3, Get 1: buy 3 of a ration, oil pint, or torch and get 1 free."
  },
  {
    name: "Inn", foundingCost: 125, maxLevel: 5,
    levelCosts: [250, 500, 1000, 2000],
    services: "Night stay: 5 gc includes food. Gambling (rest activity): Over/Under 7 (2d6, doubles bet) or Guess the Number (1d6, ×5 bet). Max bet by level: 15/25/35/45/60 gc + Prosperity.\n[L5, Prosperity 10] Find It Here: once/cycle, buy any priced item from a traveling merchant at +25% cost."
  },
  {
    name: "Stables", foundingCost: 500, maxLevel: 5,
    levelCosts: [1000, 2000, 4000, 8000],
    services: "Merchant: buy/sell pets (max power 2/4/6/8/10 by level), vehicles, animal feed; Vehicle Repair (5 gc per Stamina restored).\n[L5, Prosperity 10] Buy 3, Get 1: buy 3 days of animal feed and get 1 free."
  },
  {
    name: "Temple", foundingCost: 250, maxLevel: 5,
    levelCosts: [500, 1000, 2000, 4000],
    services: "Artisan: craft alchemy, blacksmithing, and enchanting items (crafting bonus = level). Merchant: Blessed Armor (200 gc donation → +2×level AD on armor or shield); Greed Exchange (chest of Three exchanges magic items for random treasure); Heal Wounds (100 gc donation → heals level wounds); Mount’s Prayer (100 gc → pet gains +3 speed for level days); Prayer of Returning (50% item value → retrieves lost item within 5×level days).\n[L5, Prosperity 10] Higher Authority: temple acts as 6th level for all services."
  }
];

export function salePercentage(prosperity) {
  if (!Number.isInteger(prosperity) || prosperity < -10 || prosperity > 10) throw new Error("Prosperity must be an integer from -10 to 10.");
  if (prosperity === -10) return 30;
  if (prosperity <= -6) return 40;
  if (prosperity <= -2) return 45;
  if (prosperity <= 1) return 50;
  if (prosperity <= 5) return 55;
  if (prosperity <= 9) return 60;
  return 70;
}

export function newVillageEntry(kind, name) {
  if (!VILLAGE_KINDS.includes(kind)) throw new Error("Unknown village record type.");
  return { name: name ?? `New ${VILLAGE_LABELS[kind]}`, type: VILLAGE_ENTRY_TYPE,
    img: { institution: "icons/svg/house.svg", npc: "icons/svg/mystery-man.svg", quest: "icons/svg/book.svg", crow: "icons/svg/cowled.svg", grave: "icons/svg/tombstone.svg" }[kind],
    system: { kind, status: Object.keys(VILLAGE_STATUSES[kind])[0] } };
}

export function startingInstitutions(existing = []) {
  const names = new Set(Array.from(existing).filter(i => i.type === VILLAGE_ENTRY_TYPE && i.system.kind === "institution")
    .map(i => (i.system.category || i.name).trim().toLowerCase()));
  return ["Blacksmith", "Crypt", "General Store", "Inn", "Temple"]
    .filter(name => !names.has(name.toLowerCase()))
    .map(name => {
      const cat = INSTITUTION_CATALOG.find(c => c.name === name);
      const data = newVillageEntry("institution", name);
      Object.assign(data.system, { category: name, level: 1, maxLevel: cat?.maxLevel ?? 5,
        services: cat?.services ?? "" });
      return data;
    });
}

export function crowVillageEntry(crow, { copyConnection = true } = {}) {
  if (crow.type !== "crow") throw new Error("Choose a Crow actor.");
  const connection = copyConnection ? crow.flags?.["fvtt-crows-system"]?.creation?.connection : null;
  const data = newVillageEntry("crow", crow.name);
  // One stable record per Crow per village; Foundry enforces embedded document ID uniqueness.
  data._id = crow.id;
  Object.assign(data.system, { actorId: crow.id, npcName: connection?.name ?? "",
    relationship: connection?.relationship ?? "", benefit: connection?.benefit ?? "",
    benefitDescription: connection?.description ?? "" });
  return data;
}

export function villageEntries(items) {
  const groups = Object.fromEntries(VILLAGE_KINDS.map(kind => [kind, []]));
  for (const item of items) if (item.type === VILLAGE_ENTRY_TYPE && groups[item.system.kind]) groups[item.system.kind].push(item);
  return groups;
}

export function validateVillageEntry(data) {
  const { kind, status } = data;
  if (!VILLAGE_KINDS.includes(kind) || !Object.hasOwn(VILLAGE_STATUSES[kind], status)) throw new Error("Choose a valid record status.");
  if (kind === "institution") {
    const level = Number(data.level), max = Number(data.maxLevel), pending = Number(data.pendingLevel || 0);
    if (![level, max, pending].every(Number.isInteger) || level < 1 || max > 6 || level > max || pending < 0 || pending > max) {
      throw new Error("Institution levels must be between 1 and the maximum (up to 6). Pending level may be 0 for none.");
    }
    if (pending && (!Number.isInteger(Number(data.readyCycle)) || Number(data.readyCycle) < 1)) throw new Error("Set the cycle when the pending level becomes available.");
  }
}

function requireVillageOwner(village) {
  if (village?.type !== "village" || !village.isOwner) throw new Error("You do not have permission to edit this village.");
}

export async function addCrowToVillage(village, crow, { copyConnection = crow?.flags?.["fvtt-crows-system"]?.homeVillageId === village?.id } = {}) {
  requireVillageOwner(village);
  if (!crow?.visible || crow.type !== "crow") throw new Error("Choose a Crow actor you can view.");
  const old = Array.from(village.items).find(item => item.type === VILLAGE_ENTRY_TYPE && item.system.kind === "crow" && item.system.actorId === crow.id);
  if (old) return old;
  if (village.items.get(crow.id)) throw new Error("This record ID is already in use in the village.");
  const [created] = await village.createEmbeddedDocuments("Item", [crowVillageEntry(crow, { copyConnection })], { keepId: true });
  return created;
}

export async function rollVillageEvent(village) {
  requireVillageOwner(village);
  const prosperity = village.system.prosperity;
  salePercentage(prosperity); // Validate before rolling.
  const roll = await new Roll(`1d10 ${prosperity < 0 ? "-" : "+"} ${Math.abs(prosperity)}`).evaluate();
  return roll.toMessage({ speaker: { alias: village.name },
    flavor: `Village Event — ${escapeVillageText(village.name)} — Cycle ${village.system.cycle}, Prosperity ${prosperity}. Resolve using the Village Event table.` });
}
