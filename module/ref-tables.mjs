/**
 * ref-tables.mjs
 * All rollable reference tables from "Crows The Ref for Playtest 3".
 * Each table: { id, name, category, die, entries: [{min, max, result}] }
 * For d6/d10 sequential tables: min===max===d value.
 */

// ---------------------------------------------------------------------------
// HELPERS
// ---------------------------------------------------------------------------
function seq(entries) {
  return entries.map((result, i) => ({ min: i + 1, max: i + 1, result }));
}

// ---------------------------------------------------------------------------
// ENCOUNTER TABLES
// ---------------------------------------------------------------------------
export const TRAVEL_ENCOUNTERS_TABLE = {
  id: "travel-encounters", name: "Travel Encounters", category: "encounters", die: "d100",
  entries: [
    { min: 1,  max: 20,  result: "Any Monster — roll on the Any Monster Encounter table (d10), then Monster Outdoor Behaviors (d100) for attitude." },
    { min: 21, max: 40,  result: "Nearby Monster — roll on the encounter table of the monster type in the nearest dungeon, then Monster Outdoor Behaviors (d100) for attitude." },
    { min: 41, max: 45,  result: "Bad Weather — a weather event based on habitat/season lasts 24 hours." },
    { min: 46, max: 50,  result: "Merchant — a merchant caravan; roll Merchant Sales (d100) for institution, Merchant Guards (d100) for escort composition." },
    { min: 51, max: 70,  result: "Miasma-Touched — roll 1d6 times on Miasma-Touched Humans (d100) for stat blocks, then Miasma-Touched Encounters (d100) for their reaction." },
    { min: 71, max: 75,  result: "Strong Miasma — every PC takes a bane on RRs vs. Miasma for 24 hours; guides/scouts/trackers take a bane on travel role tests. If the party is lost, they are transported 1d10 hexes in a random direction." },
    { min: 76, max: 80,  result: "Traveler — 1d10 other humans on the road; roll Travelers (d100) for stat blocks, then Traveler Encounters (d10) for the situation." },
    { min: 81, max: 100, result: "Wild Animal — roll on the habitat animal table (Coastal/Cold/Desert/Forest/Grassland/Hill/Marsh), then Wild Animal Reaction (d100)." },
  ]
};

export const ANY_MONSTER_TABLE = {
  id: "any-monster", name: "Any Monster Encounter", category: "encounters", die: "d10",
  entries: seq([
    "Angel Dungeon Encounters",
    "Angel Dungeon Encounters",
    "Blood Dungeon Encounters",
    "Blood Dungeon Encounters",
    "Demon Dungeon Encounters",
    "Demon Dungeon Encounters",
    "Plant Dungeon Encounters",
    "Plant Dungeon Encounters",
    "Undead Dungeon Encounters",
    "Undead Dungeon Encounters",
  ])
};

export const COMBAT_TERRAIN_TABLE = {
  id: "combat-terrain", name: "Combat Terrain", category: "encounters", die: "d10",
  entries: seq([
    "Cliff: One or more deadly drop-offs. Distance: 3d6 squares.",
    "Flat: Open and level (clearing, plains). Distance: 6d6 squares.",
    "Flooded: Ankle-high water or mud in many places (difficult terrain). Distance: 4d6 squares.",
    "Hilly: Small rises and valleys — high-ground opportunities. Distance: 4d6 squares.",
    "Rocky: Several boulders (cover or improvised weapons). Distance: 4d6 squares.",
    "Ruin: Remnants of an old building, possibly collapsing or trapped. Distance: 4d6 squares.",
    "Thin Growth: A few small, easy-to-climb trees or plants. Distance: 3d6 squares.",
    "Thick Growth: Plants packed tightly together. Distance: 2d6 squares.",
    "Unstable: Uneven ground ready to collapse in places. Distance: 4d6 squares.",
    "Water Feature: A river, lake, waterfall, or ocean coast nearby. Distance: 4d6 squares.",
  ])
};

export const MONSTER_OUTDOOR_BEHAVIORS_TABLE = {
  id: "monster-outdoor-behaviors", name: "Monster Outdoor Behaviors", category: "encounters", die: "d100",
  entries: [
    { min: 1,  max: 5,  result: "Chasing — the monsters chase an animal or human of your choice." },
    { min: 6,  max: 8,  result: "Cowering — the monsters cower from a bigger threat or overwhelming amount of something they hate." },
    { min: 9,  max: 18, result: "Eating — the monsters devour prey." },
    { min: 19, max: 28, result: "Guarding — the monsters guard something they like." },
    { min: 29, max: 38, result: "Hating — the monsters attack something they hate." },
    { min: 39, max: 58, result: "Hunting — the monsters hunt for prey." },
    { min: 59, max: 68, result: "Stalking — the monsters have already noticed the PCs and wait for a vulnerable moment to attack." },
    { min: 69, max: 78, result: "Trapped — one monster is restrained in a trap or hazard; the others try to free them." },
    { min: 79, max: 98, result: "Traveling — the monsters are heading back to a dungeon or POI they call home." },
    { min: 99, max: 100,result: "Unconscious — the monsters are unconscious." },
  ]
};

// ---------------------------------------------------------------------------
// DUNGEON ENCOUNTER TABLES (all share the same structure)
// ---------------------------------------------------------------------------
function dungeonTable(type, id) {
  const T = type;
  return {
    id, name: `${T} Encounters`, category: "dungeons", die: "d100",
    entries: [
      { min: 1,   max: 9,   result: `1d6 ${T} A` },
      { min: 10,  max: 18,  result: `2d6 ${T} A` },
      { min: 19,  max: 27,  result: `1d6 ${T} B` },
      { min: 28,  max: 36,  result: `1 ${T} C` },
      { min: 37,  max: 42,  result: `1 ${T} C and 1d6 ${T} A` },
      { min: 43,  max: 48,  result: `1 ${T} C and 1d6 ${T} B` },
      { min: 49,  max: 54,  result: `2 ${T} C` },
      { min: 55,  max: 60,  result: `1 ${T} D` },
      { min: 61,  max: 65,  result: `1 ${T} D and 1d6 ${T} A` },
      { min: 66,  max: 69,  result: `1 ${T} D and 1d6 ${T} B` },
      { min: 70,  max: 73,  result: `2 ${T} D` },
      { min: 74,  max: 77,  result: `1 ${T} E` },
      { min: 78,  max: 80,  result: `1 ${T} E and 1d6 ${T} A` },
      { min: 81,  max: 83,  result: `1 ${T} E and 1d6 ${T} B` },
      { min: 84,  max: 86,  result: `2 ${T} E` },
      { min: 87,  max: 89,  result: `1 ${T} F` },
      { min: 90,  max: 91,  result: `1 ${T} F and 1d6 ${T} A` },
      { min: 92,  max: 93,  result: `1 ${T} F and 1d6 ${T} B` },
      { min: 94,  max: 95,  result: `2 ${T} F` },
      { min: 96,  max: 96,  result: `1 ${T} G` },
      { min: 97,  max: 97,  result: `1 ${T} G and 1d6 ${T} A` },
      { min: 98,  max: 98,  result: `1 ${T} G and 1d6 ${T} B` },
      { min: 99,  max: 99,  result: `1 ${T} H` },
      { min: 100, max: 100, result: `1 ${T} H and 1d6 ${T} A` },
    ]
  };
}

export const ANGEL_ENCOUNTERS_TABLE  = dungeonTable("Angel",  "angel-encounters");
export const BLOOD_ENCOUNTERS_TABLE  = dungeonTable("Blood Creature", "blood-encounters");
export const DEMON_ENCOUNTERS_TABLE  = dungeonTable("Demon",  "demon-encounters");
export const PLANT_ENCOUNTERS_TABLE  = dungeonTable("Plant",  "plant-encounters");
export const UNDEAD_ENCOUNTERS_TABLE = dungeonTable("Undead", "undead-encounters");

// ---------------------------------------------------------------------------
// ANIMAL TABLES
// ---------------------------------------------------------------------------
export const COASTAL_ANIMALS_TABLE = {
  id: "animals-coastal", name: "Coastal Animals", category: "animals", die: "d10",
  entries: seq([
    "1 crocodile", "2 crocodiles", "1d6 giant crows", "1 hawk", "1 monitor lizard",
    "2 monitor lizards", "1 constrictor snake", "1 venomous snake", "1 giant venomous snake", "1 giant spider",
  ])
};

export const COLD_ANIMALS_TABLE = {
  id: "animals-cold", name: "Cold Climate Animals", category: "animals", die: "d10",
  entries: seq([
    "1 bear", "2 bears", "1 cave bear", "2 cave bears", "2d6 deer",
    "1d6 oxen", "2d6 oxen", "1d6 wolves", "1 dire wolf", "1 dire wolf and 1d6 wolves",
  ])
};

export const DESERT_ANIMALS_TABLE = {
  id: "animals-desert", name: "Desert Animals", category: "animals", die: "d100",
  entries: [
    { min: 1,  max: 7,   result: "1 big cat" },
    { min: 8,  max: 13,  result: "1d6 big cats" },
    { min: 14, max: 20,  result: "2d6 dogs" },
    { min: 21, max: 27,  result: "1 elephant" },
    { min: 28, max: 33,  result: "2d6 elephants" },
    { min: 34, max: 40,  result: "1 monitor lizard" },
    { min: 41, max: 46,  result: "2 monitor lizards" },
    { min: 47, max: 53,  result: "1 giant scorpion" },
    { min: 54, max: 59,  result: "2 giant scorpions" },
    { min: 60, max: 66,  result: "1 constrictor snake" },
    { min: 67, max: 73,  result: "1 venomous snake" },
    { min: 74, max: 80,  result: "1 giant venomous snake" },
    { min: 81, max: 87,  result: "2d6 venomous snakes" },
    { min: 88, max: 94,  result: "1 giant spider" },
    { min: 95, max: 100, result: "2 giant spiders" },
  ]
};

export const FOREST_ANIMALS_TABLE = {
  id: "animals-forest", name: "Forest Animals", category: "animals", die: "d100",
  entries: [
    { min: 1,  max: 5,   result: "1 ape" },
    { min: 6,  max: 10,  result: "1d6 apes" },
    { min: 11, max: 15,  result: "1 bear" },
    { min: 16, max: 20,  result: "2 bears" },
    { min: 21, max: 25,  result: "1 big cat" },
    { min: 26, max: 30,  result: "1 wildcat" },
    { min: 31, max: 35,  result: "1d6 giant crows" },
    { min: 36, max: 40,  result: "2d6 deer" },
    { min: 41, max: 45,  result: "2d6 dogs" },
    { min: 46, max: 50,  result: "1 elephant" },
    { min: 51, max: 55,  result: "2d6 elephants" },
    { min: 56, max: 60,  result: "1 hawk" },
    { min: 61, max: 65,  result: "1 constrictor snake" },
    { min: 66, max: 70,  result: "1 venomous snake" },
    { min: 71, max: 75,  result: "1 giant venomous snake" },
    { min: 76, max: 80,  result: "1 giant venomous snake and 1d6 venomous snakes" },
    { min: 81, max: 85,  result: "1 giant spider" },
    { min: 86, max: 90,  result: "2 giant spiders" },
    { min: 91, max: 95,  result: "1d6 wolves" },
    { min: 96, max: 100, result: "1 dire wolf and 1d6 wolves" },
  ]
};

export const GRASSLAND_ANIMALS_TABLE = {
  id: "animals-grassland", name: "Grassland Animals", category: "animals", die: "d100",
  entries: [
    { min: 1,  max: 5,   result: "1 bear" },
    { min: 6,  max: 10,  result: "2 bears" },
    { min: 11, max: 15,  result: "1 big cat" },
    { min: 16, max: 20,  result: "1d6 big cats" },
    { min: 21, max: 25,  result: "1 wildcat" },
    { min: 26, max: 30,  result: "1d6 deer" },
    { min: 31, max: 35,  result: "2d6 deer" },
    { min: 36, max: 40,  result: "1 dog" },
    { min: 41, max: 45,  result: "2d6 dogs" },
    { min: 46, max: 50,  result: "1 elephant" },
    { min: 51, max: 55,  result: "2d6 elephants" },
    { min: 56, max: 60,  result: "1 hawk" },
    { min: 61, max: 65,  result: "2 hawks" },
    { min: 66, max: 70,  result: "1 constrictor snake" },
    { min: 71, max: 75,  result: "1 venomous snake" },
    { min: 76, max: 80,  result: "1 giant venomous snake" },
    { min: 81, max: 85,  result: "1 giant venomous snake and 1d6 venomous snakes" },
    { min: 86, max: 90,  result: "1d6 wolves" },
    { min: 91, max: 95,  result: "1 dire wolf" },
    { min: 96, max: 100, result: "1 dire wolf and 1d6 wolves" },
  ]
};

export const HILL_ANIMALS_TABLE = {
  id: "animals-hill", name: "Hill / Mountain Animals", category: "animals", die: "d100",
  entries: [
    { min: 1,  max: 5,   result: "1 bear" },
    { min: 6,  max: 10,  result: "2 bears" },
    { min: 11, max: 15,  result: "1 cave bear" },
    { min: 16, max: 20,  result: "1 big cat" },
    { min: 21, max: 25,  result: "1d6 big cats" },
    { min: 26, max: 30,  result: "1 wildcat" },
    { min: 31, max: 35,  result: "1d6 deer" },
    { min: 36, max: 40,  result: "2d6 deer" },
    { min: 41, max: 45,  result: "1 dog" },
    { min: 46, max: 50,  result: "2d6 dogs" },
    { min: 51, max: 55,  result: "2d6 goats" },
    { min: 56, max: 60,  result: "1 hawk" },
    { min: 61, max: 65,  result: "1 giant scorpion" },
    { min: 66, max: 70,  result: "1 constrictor snake" },
    { min: 71, max: 75,  result: "1 venomous snake" },
    { min: 76, max: 80,  result: "1 giant venomous snake" },
    { min: 81, max: 85,  result: "1 giant venomous snake and 1d6 venomous snakes" },
    { min: 86, max: 90,  result: "1 giant spider" },
    { min: 91, max: 95,  result: "1d6 wolves" },
    { min: 96, max: 100, result: "1 dire wolf and 1d6 wolves" },
  ]
};

export const MARSH_ANIMALS_TABLE = {
  id: "animals-marsh", name: "Marsh / Swamp Animals", category: "animals", die: "d10",
  entries: seq([
    "1 bear", "1d6 crocodiles", "1d6 giant crows", "1 monitor lizard", "2 monitor lizards",
    "1 constrictor snake", "1 venomous snake", "1 giant venomous snake",
    "1 giant venomous snake and 1d6 venomous snakes", "1 giant spider",
  ])
};

export const WILD_ANIMAL_REACTION_TABLE = {
  id: "wild-animal-reaction", name: "Wild Animal Reaction", category: "animals", die: "d100",
  entries: [
    { min: 1,  max: 5,  result: "Asleep — unconscious when the PCs find them. Waking causes violence." },
    { min: 6,  max: 10, result: "Attached — inexplicably attracted to a random PC. Follows and is friendly to that PC; frightened of all others." },
    { min: 11, max: 15, result: "Curious — approaches cautiously. Aggression → frightened. Calm → investigates then leaves. Sharing food → friendly." },
    { min: 16, max: 20, result: "Embattled — the animal is fighting other creatures; roll a second encounter. If PCs help the original group, one animal becomes friendly." },
    { min: 21, max: 25, result: "Friendly — follows PCs for an hour. PCs can test to become its owner. Meanness → it flees." },
    { min: 26, max: 35, result: "Frightened — freezes and stares. Anything but calm → flees (if outmatched) or fights until PCs flee (if cornered). Mind test with Handle Animal can shift to Curious." },
    { min: 36, max: 45, result: "Hungry — approaches when PCs eat. 1 ration → friendly. No food → attacks and tries to steal food." },
    { min: 46, max: 50, result: "Injured — Stamina at half max, visibly hurt. Frightened and cornered. Any PC who heals it → friendly." },
    { min: 51, max: 55, result: "Playful — energetically wants to play (fetch, chase, wrestling). Play along → friendly. Ignore → violent." },
    { min: 56, max: 65, result: "Protective — guards something; attacks anyone who approaches it. Fights to the death. Even result: guards 1d10 eggs/babies (can be sold). Odd result: guards Minor Treasure." },
    { min: 66, max: 70, result: "Stalking — follows from hiding until 1-2 PCs are alone, then pounces. May see PCs as prey, threat, or both." },
    { min: 71, max: 80, result: "Starved — desperate for food. Shows aggression from a distance. Attacks unless given a day's worth of food (by size), then flees. Carnivores may try to kill and carry off a PC." },
    { min: 81, max: 90, result: "Territorial — follows showing aggression but won't close in. Pursues until PCs leave the hex. If PCs linger, attacks to the death." },
    { min: 91, max: 95, result: "Treasure-Seeking — attracted to something shiny or food-like a PC carries. If not given the item, attacks." },
    { min: 96, max: 100,result: "Violent — out for blood due to past trauma or infection. Ambushes and attacks immediately." },
  ]
};

// ---------------------------------------------------------------------------
// NPC TABLES
// ---------------------------------------------------------------------------
export const MIASMA_TOUCHED_HUMANS_TABLE = {
  id: "miasma-humans", name: "Miasma-Touched Humans", category: "npcs", die: "d100",
  entries: [
    { min: 1,  max: 3,  result: "Alchemist" },
    { min: 4,  max: 6,  result: "Archer (Power 4)" },
    { min: 7,  max: 9,  result: "Archer (Power 7)" },
    { min: 10, max: 12, result: "Archer (Power 10)" },
    { min: 13, max: 16, result: "Blacksmith" },
    { min: 17, max: 18, result: "Conjurer (Power 2)" },
    { min: 19, max: 20, result: "Conjurer (Power 5)" },
    { min: 21, max: 22, result: "Conjurer (Power 8)" },
    { min: 23, max: 25, result: "Cultist (Power 4)" },
    { min: 26, max: 28, result: "Cultist (Power 7)" },
    { min: 30, max: 32, result: "Cultist (Power 10)" },
    { min: 33, max: 34, result: "Elementalist (Power 4)" },
    { min: 35, max: 36, result: "Elementalist (Power 7)" },
    { min: 37, max: 38, result: "Elementalist (Power 10)" },
    { min: 39, max: 41, result: "Enchanter" },
    { min: 42, max: 45, result: "Guide" },
    { min: 46, max: 47, result: "Illusionist (Power 2)" },
    { min: 48, max: 49, result: "Illusionist (Power 5)" },
    { min: 50, max: 51, result: "Illusionist (Power 8)" },
    { min: 52, max: 53, result: "Priest (Power 2)" },
    { min: 54, max: 55, result: "Priest (Power 5)" },
    { min: 56, max: 57, result: "Priest (Power 8)" },
    { min: 58, max: 60, result: "Sage (Power 3)" },
    { min: 61, max: 63, result: "Sage (Power 6)" },
    { min: 64, max: 66, result: "Thief (Power 3)" },
    { min: 67, max: 69, result: "Thief (Power 6)" },
    { min: 70, max: 72, result: "Thief (Power 9)" },
    { min: 73, max: 74, result: "Transmuter (Power 2)" },
    { min: 75, max: 76, result: "Transmuter (Power 5)" },
    { min: 77, max: 78, result: "Transmuter (Power 8)" },
    { min: 79, max: 82, result: "Trapper" },
    { min: 83, max: 85, result: "Pike Warrior (Power 4)" },
    { min: 86, max: 88, result: "Pike Warrior (Power 7)" },
    { min: 89, max: 91, result: "Pike Warrior (Power 10)" },
    { min: 92, max: 94, result: "Sword Warrior (Power 4)" },
    { min: 95, max: 97, result: "Sword Warrior (Power 7)" },
    { min: 98, max: 100,result: "Sword Warrior (Power 10)" },
  ]
};

export const MIASMA_ENCOUNTERS_TABLE = {
  id: "miasma-encounters", name: "Miasma-Touched Encounters", category: "npcs", die: "d100",
  entries: [
    { min: 1,  max: 10, result: "Bandits — threaten PCs: give 10d10×10 gc worth of goods or die. Only attack if they think they can win." },
    { min: 11, max: 14, result: "Cannibals — want to eat the PCs. Ambush if they outnumber PCs; approach as fellow travelers otherwise, then attack when PCs are vulnerable." },
    { min: 15, max: 18, result: "Competitive — want to prove superiority (strength, race, trivia). Wager an item from the loser — if PCs rub in a win, they attack." },
    { min: 19, max: 22, result: "Cruel — revel in cruelty. 50% chance they have a captive to torture. Otherwise pose as friendly before kidnapping a PC." },
    { min: 23, max: 32, result: "Cultists — a cult of a Necromancer. Will trade and perform favors for spellbooks; try to convert PCs and attack those who oppose their lord." },
    { min: 33, max: 36, result: "Death to the Gods — hate all religion. Attack any PC openly wearing or carrying religious material." },
    { min: 37, max: 40, result: "Deceitful — make up fanciful tales about nearby dungeons and try to lure PCs into a trap." },
    { min: 41, max: 44, result: "Despondent — trudge through the world in tears. Lash out verbally then physically at anyone who tries to comfort them." },
    { min: 45, max: 48, result: "Destructive — simmer with rage and try to bait PCs into a fight. If pointed at a target, go destroy it." },
    { min: 49, max: 52, result: "False Bravado — claim to be brave crows seeking dungeon treasure — and run the moment a fight breaks out." },
    { min: 53, max: 56, result: "Greedy — want everything for as little work as possible. Appear as beggars if outmatched, bandits if PCs seem weak." },
    { min: 57, max: 60, result: "Knowledge Seeker — pester PCs with questions until given a lore book or the day ends — then kidnap the most knowledgeable PC." },
    { min: 61, max: 64, result: "Mage Hunter — distrust mages and hunt them. Try to separate and ambush any PC openly carrying a spellbook." },
    { min: 65, max: 68, result: "Monster Hatred — hate a specific nearby monster type. Recruit PCs to help kill them — recklessly." },
    { min: 69, max: 72, result: "Monster Obsessed — love a specific nearby monster and try to lure PCs into a rigged dungeon." },
    { min: 73, max: 76, result: "Sluggish — claim to be lost but wander aimlessly. Slow travel by 1 hex/day if PCs take them; ambush PCs if abandoned." },
    { min: 77, max: 80, result: "Suspicious — friendly at first, then paranoid. Flee if outmatched; ambush later if they think they can win." },
    { min: 81, max: 84, result: "Thieves — befriend the PCs while eyeing their gear, then bolt with the most valuable item when opportunity comes." },
    { min: 85, max: 88, result: "Tyrant — one leader demands fealty from all they meet. Those who don't bow are killed." },
    { min: 89, max: 92, result: "Vane — value appearance above all. Praise well-groomed PCs; plot to kidnap and clean the dirty ones." },
    { min: 93, max: 96, result: "Violent — just want to kill something. Attack on sight; offer to stop if one PC agrees to die for the rest." },
    { min: 97, max: 100,result: "Wicked Crows — Miasma-corrupted crows who invite PCs to raid a dungeon, planning to eliminate them inside one by one." },
  ]
};

export const TRAVELERS_TABLE = {
  id: "travelers", name: "Travelers", category: "npcs", die: "d100",
  entries: [
    { min: 1,  max: 3,  result: "Alchemist" },
    { min: 4,  max: 6,  result: "Archer (Power 4)" },
    { min: 7,  max: 9,  result: "Archer (Power 7)" },
    { min: 10, max: 12, result: "Archer (Power 10)" },
    { min: 13, max: 15, result: "Blacksmith" },
    { min: 16, max: 24, result: "Commoner" },
    { min: 25, max: 26, result: "Conjurer (Power 2)" },
    { min: 27, max: 28, result: "Conjurer (Power 5)" },
    { min: 29, max: 30, result: "Conjurer (Power 8)" },
    { min: 31, max: 32, result: "Elementalist (Power 4)" },
    { min: 33, max: 34, result: "Elementalist (Power 7)" },
    { min: 35, max: 36, result: "Elementalist (Power 10)" },
    { min: 37, max: 39, result: "Enchanter" },
    { min: 40, max: 44, result: "Guide" },
    { min: 45, max: 46, result: "Illusionist (Power 2)" },
    { min: 47, max: 48, result: "Illusionist (Power 5)" },
    { min: 49, max: 50, result: "Illusionist (Power 8)" },
    { min: 51, max: 52, result: "Priest (Power 2)" },
    { min: 53, max: 54, result: "Priest (Power 5)" },
    { min: 55, max: 56, result: "Priest (Power 8)" },
    { min: 57, max: 59, result: "Sage (Power 3)" },
    { min: 60, max: 62, result: "Sage (Power 6)" },
    { min: 63, max: 65, result: "Thief (Power 3)" },
    { min: 66, max: 68, result: "Thief (Power 6)" },
    { min: 69, max: 71, result: "Thief (Power 9)" },
    { min: 72, max: 73, result: "Transmuter (Power 2)" },
    { min: 74, max: 75, result: "Transmuter (Power 5)" },
    { min: 76, max: 77, result: "Transmuter (Power 8)" },
    { min: 78, max: 82, result: "Trapper" },
    { min: 83, max: 85, result: "Pike Warrior (Power 4)" },
    { min: 86, max: 88, result: "Pike Warrior (Power 7)" },
    { min: 89, max: 91, result: "Pike Warrior (Power 10)" },
    { min: 92, max: 94, result: "Sword Warrior (Power 4)" },
    { min: 95, max: 97, result: "Sword Warrior (Power 7)" },
    { min: 98, max: 100,result: "Sword Warrior (Power 10)" },
  ]
};

export const TRAVELER_ENCOUNTERS_TABLE = {
  id: "traveler-encounters", name: "Traveler Encounters", category: "npcs", die: "d10",
  entries: seq([
    "Animal Hunt — travelers hunt an animal on the habitat table. If PCs help, they give a Traveler Reward.",
    "Battle — travelers are battling 2d6 Miasma-touched humans. Roll 1d6: 1-2 bandits, 3-4 cannibals, 5-6 cultists. PCs who help earn a Traveler Reward.",
    "Camping — travelers are camping. If PCs are friendly they share their meal — PCs need no rations at next rest.",
    "Crows — another crow band heading to a nearby dungeon. Roll 1d6: 1-2 invite PCs, 3-4 standoffish and share lore if shown kindness, 5-6 view PCs as business rivals (plan to kill them).",
    "Injured — one or more travelers has 1d6 wounds and a hurt leg. If PCs help by healing or lending a mount, travelers give a Traveler Reward.",
    "Lost — travelers are lost. If PCs spend a day helping them find their way, travelers give a Traveler Reward.",
    "Need an Escort — travelers lost many in a monster attack. Ask PCs to escort to nearest village for a Traveler Reward.",
    "Pursued by Monsters — travelers chased by monsters from the closest dungeon's encounter table. If PCs intervene, the travelers flee and may leave their dead behind.",
    "Starving — travelers are out of food. Give them food for 1d6 days and they give a Traveler Reward.",
    "Treasure Hunt — travelers search for one specific Major Treasure. If PCs help and hand it over, travelers give a Traveler Reward.",
  ])
};

export const TRAVELER_REWARDS_TABLE = {
  id: "traveler-rewards", name: "Traveler Rewards", category: "npcs", die: "d6",
  entries: seq([
    "Nothing. The travelers have nothing to give or consider virtue its own reward. Jerks.",
    "A piece of useful information about a nearby POI, dungeon, village, or treasure.",
    "1d6 × 100 gc",
    "2d10 × 100 gc",
    "An item from the Minor Treasures table.",
    "An item from the Major Treasures table.",
  ])
};

export const MERCHANT_SALES_TABLE = {
  id: "merchant-sales", name: "Merchant Sales", category: "npcs", die: "d100",
  entries: [
    { min: 1,  max: 10, result: "Alchemist (1st level)" },
    { min: 11, max: 15, result: "Alchemist (2nd level)" },
    { min: 16, max: 18, result: "Alchemist (3rd level)" },
    { min: 19, max: 20, result: "Alchemist (4th level)" },
    { min: 21, max: 30, result: "Blacksmith (1st level)" },
    { min: 31, max: 35, result: "Blacksmith (2nd level)" },
    { min: 36, max: 38, result: "Blacksmith (3rd level)" },
    { min: 39, max: 40, result: "Blacksmith (4th level)" },
    { min: 41, max: 50, result: "Bookseller (1st level)" },
    { min: 51, max: 55, result: "Bookseller (2nd level)" },
    { min: 56, max: 58, result: "Bookseller (3rd level)" },
    { min: 59, max: 60, result: "Bookseller (4th level)" },
    { min: 61, max: 70, result: "Enchanter (1st level)" },
    { min: 71, max: 75, result: "Enchanter (2nd level)" },
    { min: 76, max: 78, result: "Enchanter (3rd level)" },
    { min: 79, max: 80, result: "Enchanter (4th level)" },
    { min: 81, max: 90, result: "General Store (1st level)" },
    { min: 91, max: 95, result: "General Store (2nd level)" },
    { min: 96, max: 98, result: "General Store (3rd level)" },
    { min: 99, max: 100,result: "Roll twice — merchant operates as two different institutions." },
  ]
};

export const MERCHANT_GUARDS_TABLE = {
  id: "merchant-guards", name: "Merchant Guards", category: "npcs", die: "d100",
  entries: [
    { min: 1,  max: 10, result: "Archer (Power 4)" },
    { min: 11, max: 20, result: "Archer (Power 7)" },
    { min: 21, max: 30, result: "Archer (Power 8)" },
    { min: 31, max: 33, result: "Elementalist (Power 4)" },
    { min: 34, max: 37, result: "Elementalist (Power 7)" },
    { min: 38, max: 40, result: "Elementalist (Power 10)" },
    { min: 41, max: 50, result: "Pike Warrior (Power 4)" },
    { min: 51, max: 60, result: "Pike Warrior (Power 7)" },
    { min: 61, max: 70, result: "Pike Warrior (Power 10)" },
    { min: 71, max: 80, result: "Sword Warrior (Power 4)" },
    { min: 81, max: 90, result: "Sword Warrior (Power 7)" },
    { min: 91, max: 100,result: "Sword Warrior (Power 10)" },
  ]
};

// ---------------------------------------------------------------------------
// TREASURE TABLES
// ---------------------------------------------------------------------------
export const MINOR_TREASURES_TABLE = {
  id: "minor-treasures", name: "Minor Treasures", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 1,  result: "An angel creature corpse" },
    { min: 2,  max: 2,  result: "A blood creature corpse" },
    { min: 3,  max: 3,  result: "A demon corpse" },
    { min: 4,  max: 4,  result: "A plant creature corpse" },
    { min: 5,  max: 5,  result: "An undead creature's remains" },
    { min: 6,  max: 6,  result: "A map to a hidden POI" },
    { min: 7,  max: 7,  result: "A map to buried treasure" },
    { min: 8,  max: 8,  result: "Candle" },
    { min: 9,  max: 9,  result: "Card deck" },
    { min: 10, max: 10, result: "Chalk" },
    { min: 11, max: 11, result: "Empty coin purse" },
    { min: 12, max: 12, result: "1,000 feet of string" },
    { min: 13, max: 13, result: "Bucket" },
    { min: 14, max: 14, result: "Journal" },
    { min: 15, max: 15, result: "50 feet of rope" },
    { min: 16, max: 16, result: "Torch" },
    { min: 17, max: 17, result: "11-foot pole" },
    { min: 18, max: 18, result: "Ball bearings" },
    { min: 19, max: 19, result: "Caltrops" },
    { min: 20, max: 20, result: "Case of 2d10-1 crossbow bolts" },
    { min: 21, max: 21, result: "Quiver of 2d10-1 arrows" },
    { min: 22, max: 22, result: "10 feet of chain" },
    { min: 23, max: 23, result: "Hickory log" },
    { min: 24, max: 24, result: "Iron bar" },
    { min: 25, max: 25, result: "Net" },
    { min: 26, max: 26, result: "Oil flask" },
    { min: 27, max: 27, result: "Pitons" },
    { min: 28, max: 28, result: "Pot" },
    { min: 29, max: 29, result: "Quill & inkpot" },
    { min: 30, max: 30, result: "Soap" },
    { min: 31, max: 31, result: "Whistle" },
    { min: 32, max: 32, result: "Art object worth 10 gc" },
    { min: 33, max: 33, result: "Gem worth 10 gc" },
    { min: 34, max: 34, result: "Cold weather gear" },
    { min: 35, max: 35, result: "Compass" },
    { min: 36, max: 36, result: "Crowbar" },
    { min: 37, max: 37, result: "Grappling hook" },
    { min: 38, max: 38, result: "Melee weapon" },
    { min: 39, max: 39, result: "Ranged weapon" },
    { min: 40, max: 40, result: "Miner's pick" },
    { min: 41, max: 41, result: "Shovel" },
    { min: 42, max: 42, result: "Alchemist's tools" },
    { min: 43, max: 43, result: "Blacksmith's tools" },
    { min: 44, max: 44, result: "Cook's utensils" },
    { min: 45, max: 45, result: "Enchanter's Tools" },
    { min: 46, max: 46, result: "Holy symbol (Ref's choice of god)" },
    { min: 47, max: 47, result: "Acid vial" },
    { min: 48, max: 48, result: "Art object worth 25 gc" },
    { min: 49, max: 49, result: "Gem worth 25 gc" },
    { min: 50, max: 50, result: "Lantern" },
    { min: 51, max: 51, result: "Lockpick set" },
    { min: 52, max: 52, result: "Padlock" },
    { min: 53, max: 53, result: "Poison vial" },
    { min: 54, max: 54, result: "Ladder" },
    { min: 55, max: 55, result: "Art object worth 50 gc" },
    { min: 56, max: 56, result: "Gem worth 50 gc" },
    { min: 57, max: 57, result: "Lore book" },
    { min: 58, max: 58, result: "Merchant's scales" },
    { min: 59, max: 59, result: "Smoke bomb" },
    { min: 60, max: 60, result: "Yew log" },
    { min: 61, max: 61, result: "Art object worth 100 gc" },
    { min: 62, max: 62, result: "Gem worth 100 gc" },
    { min: 63, max: 63, result: "Block and tackle set" },
    { min: 64, max: 64, result: "Healing potion" },
    { min: 65, max: 65, result: "Magnifying glass" },
    { min: 66, max: 66, result: "Mirror" },
    { min: 67, max: 67, result: "Musical instrument (Ref's choice)" },
    { min: 68, max: 68, result: "Shield" },
    { min: 69, max: 69, result: "Speed potion" },
    { min: 70, max: 70, result: "Spyglass" },
    { min: 71, max: 71, result: "Surgical kit" },
    { min: 72, max: 72, result: "Tent" },
    { min: 73, max: 73, result: "Treated iron bar" },
    { min: 74, max: 74, result: "Glue pot" },
    { min: 75, max: 75, result: "Fine torch" },
    { min: 76, max: 76, result: "Light armor" },
    { min: 77, max: 77, result: "Art object worth 250 gc" },
    { min: 78, max: 78, result: "Gem worth 250 gc" },
    { min: 79, max: 79, result: "Bear trap" },
    { min: 80, max: 80, result: "Rank 0 spellbook" },
    { min: 81, max: 81, result: "Fire bomb" },
    { min: 82, max: 82, result: "Rage potion" },
    { min: 83, max: 83, result: "Strong acid vial" },
    { min: 84, max: 84, result: "Strong poison vial" },
    { min: 85, max: 85, result: "Truth poison" },
    { min: 86, max: 86, result: "Archmage willow log" },
    { min: 87, max: 87, result: "Masterwork torch" },
    { min: 88, max: 88, result: "Medium armor" },
    { min: 89, max: 89, result: "Steel shield" },
    { min: 90, max: 90, result: "Yew ranged weapon" },
    { min: 91, max: 91, result: "Archmage obsidian bar" },
    { min: 92, max: 92, result: "Art object worth 500 gc" },
    { min: 93, max: 93, result: "Gem worth 500 gc" },
    { min: 94, max: 94, result: "Fine alchemist's tools" },
    { min: 95, max: 95, result: "Fine blacksmith's tools" },
    { min: 96, max: 96, result: "Fine enchanter's tools" },
    { min: 97, max: 97, result: "Empty fine coin purse" },
    { min: 98, max: 98, result: "Rank 1 spellbook" },
    { min: 99, max: 99, result: "Steel melee weapon" },
    { min: 100,max: 100,result: "→ Roll on Major Treasures table instead" },
  ]
};

export const MAJOR_TREASURES_TABLE = {
  id: "major-treasures", name: "Major Treasures", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 1,  result: "→ Roll on Minor Treasures table instead" },
    { min: 2,  max: 2,  result: "Blood hide light armor" },
    { min: 3,  max: 3,  result: "Boom wand" },
    { min: 4,  max: 4,  result: "Fine block and tackle set" },
    { min: 5,  max: 5,  result: "Fine ladder" },
    { min: 6,  max: 6,  result: "Fine spyglass" },
    { min: 7,  max: 7,  result: "Goat belt" },
    { min: 8,  max: 8,  result: "Greater healing potion" },
    { min: 9,  max: 9,  result: "Hurling wand" },
    { min: 10, max: 10, result: "Minor telekinesis ring" },
    { min: 11, max: 11, result: "Necklace of teeth" },
    { min: 12, max: 12, result: "Plague mask" },
    { min: 13, max: 13, result: "Sleep poison" },
    { min: 14, max: 14, result: "Weakening gas bomb" },
    { min: 15, max: 15, result: "3d6 × 10 pieces of steel ammunition" },
    { min: 16, max: 16, result: "Heavy armor" },
    { min: 17, max: 17, result: "Steel medium armor" },
    { min: 18, max: 18, result: "Fine crowbar" },
    { min: 19, max: 19, result: "Fine lockpick set" },
    { min: 20, max: 20, result: "Fine padlock" },
    { min: 21, max: 21, result: "Necromancer deathtree log" },
    { min: 22, max: 22, result: "Steel heavy armor" },
    { min: 23, max: 23, result: "Art object worth 1,000 gc" },
    { min: 24, max: 24, result: "Gem worth 1,000 gc" },
    { min: 25, max: 25, result: "Cart" },
    { min: 26, max: 26, result: "Death ring" },
    { min: 27, max: 27, result: "Demolition bomb" },
    { min: 28, max: 28, result: "Feather poulaines" },
    { min: 29, max: 29, result: "Fine lantern" },
    { min: 30, max: 30, result: "Fine lore book" },
    { min: 31, max: 31, result: "Hallucinogenic poison" },
    { min: 32, max: 32, result: "Life ring" },
    { min: 33, max: 33, result: "Masterwork alchemist's tools" },
    { min: 34, max: 34, result: "Masterwork blacksmith's tools" },
    { min: 35, max: 35, result: "Masterwork enchanter's tools" },
    { min: 36, max: 36, result: "Masterwork coin purse" },
    { min: 37, max: 37, result: "Masterwork ladder" },
    { min: 38, max: 38, result: "Masterwork spyglass" },
    { min: 39, max: 39, result: "Necromancer silver bar" },
    { min: 40, max: 40, result: "Phasing potion" },
    { min: 41, max: 41, result: "Spider box" },
    { min: 42, max: 42, result: "Whistle of dog summoning" },
    { min: 43, max: 43, result: "Masterwork crowbar" },
    { min: 44, max: 44, result: "Masterwork lockpick set" },
    { min: 45, max: 45, result: "Masterwork padlock" },
    { min: 46, max: 46, result: "Starwood log" },
    { min: 47, max: 47, result: "Archmage obsidian shield" },
    { min: 48, max: 48, result: "Archmage willow ranged weapon" },
    { min: 49, max: 49, result: "Masterwork lantern" },
    { min: 50, max: 50, result: "Masterwork lore book" },
    { min: 51, max: 51, result: "Star diamond bar" },
    { min: 52, max: 52, result: "Archmage obsidian melee weapon" },
    { min: 53, max: 53, result: "Art object worth 2,500 gc" },
    { min: 54, max: 54, result: "Gem worth 2,500 gc" },
    { min: 55, max: 55, result: "Earthfriend wand" },
    { min: 56, max: 56, result: "Force bomb" },
    { min: 57, max: 57, result: "Rank 2 spellbook" },
    { min: 58, max: 58, result: "Undead bone light armor" },
    { min: 59, max: 59, result: "3d6 × 10 pieces of archmage obsidian ammunition" },
    { min: 60, max: 60, result: "Archmage obsidian medium armor" },
    { min: 61, max: 61, result: "Archmage obsidian heavy armor" },
    { min: 62, max: 62, result: "Necromancer deathtree ranged weapon" },
    { min: 63, max: 63, result: "Necromancer silver shield" },
    { min: 64, max: 64, result: "Art object worth 5,000 gc" },
    { min: 65, max: 65, result: "Gem worth 5,000 gc" },
    { min: 66, max: 66, result: "Chicken bag" },
    { min: 67, max: 67, result: "Cozy cottage" },
    { min: 68, max: 68, result: "Demon hide light armor" },
    { min: 69, max: 69, result: "Necromancer silver melee weapon" },
    { min: 70, max: 70, result: "Puddle girdle" },
    { min: 71, max: 71, result: "Rank 3 spellbook" },
    { min: 72, max: 72, result: "Wagon" },
    { min: 73, max: 73, result: "3d6 × 10 pieces of necromancer silver ammunition" },
    { min: 74, max: 74, result: "Necromancer silver medium armor" },
    { min: 75, max: 75, result: "Necromancer silver heavy armor" },
    { min: 76, max: 76, result: "Star diamond shield" },
    { min: 77, max: 77, result: "Starwood ranged weapon" },
    { min: 78, max: 78, result: "Angel hide light armor" },
    { min: 79, max: 79, result: "Crown of lightning" },
    { min: 80, max: 80, result: "Monster trap" },
    { min: 81, max: 81, result: "Narration gloves" },
    { min: 82, max: 82, result: "Rank 4 spellbook" },
    { min: 83, max: 83, result: "Star diamond melee weapon" },
    { min: 84, max: 84, result: "3d6 × 10 pieces of star diamond ammunition" },
    { min: 85, max: 85, result: "Elemental essence ranged weapon" },
    { min: 86, max: 86, result: "Elemental essence shield" },
    { min: 87, max: 87, result: "Star diamond medium armor" },
    { min: 88, max: 88, result: "Elemental essence melee weapon" },
    { min: 89, max: 89, result: "Elemental essence light armor" },
    { min: 90, max: 90, result: "Freight wagon" },
    { min: 91, max: 91, result: "Rank 5 spellbook" },
    { min: 92, max: 92, result: "3d6 × 10 pieces of elemental essence ammunition" },
    { min: 93, max: 93, result: "Star diamond heavy armor" },
    { min: 94, max: 94, result: "Elemental essence medium armor" },
    { min: 95, max: 95, result: "Elemental essence heavy armor" },
    { min: 96, max: 100,result: "→ Enchanted weapon or armor — roll What's the Enchanted Item? (d6)" },
  ]
};

export const ART_OBJECT_TABLE = {
  id: "art-object", name: "What's the Art Object?", category: "treasure", die: "d10",
  entries: seq([
    "Ceremonial weapon (size varies)", "Chest (Small)", "Clothing (Small)", "Dishware (Tiny)", "Jewelry (Tiny)",
    "Painting (Small)", "Sculpture (Small)", "Statuette (Tiny)", "Tapestry (Medium)", "Vase (Small)",
  ])
};

export const GEM_TABLE = {
  id: "gem-type", name: "What's the Gem?", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 4,  result: "Agate" },
    { min: 5,  max: 8,  result: "Alexandrite" },
    { min: 9,  max: 12, result: "Amethyst" },
    { min: 13, max: 16, result: "Aquamarine" },
    { min: 17, max: 20, result: "Beryl" },
    { min: 21, max: 24, result: "Citrine" },
    { min: 25, max: 28, result: "Diamond" },
    { min: 29, max: 32, result: "Emerald" },
    { min: 33, max: 36, result: "Garnet" },
    { min: 37, max: 40, result: "Lapis Lazuli" },
    { min: 41, max: 44, result: "Malachite" },
    { min: 45, max: 48, result: "Moonstone" },
    { min: 49, max: 52, result: "Morganite" },
    { min: 53, max: 56, result: "Onyx" },
    { min: 57, max: 60, result: "Opal" },
    { min: 61, max: 64, result: "Pearl" },
    { min: 65, max: 68, result: "Peridot" },
    { min: 69, max: 72, result: "Rubellite" },
    { min: 73, max: 76, result: "Ruby" },
    { min: 77, max: 80, result: "Sapphire" },
    { min: 81, max: 84, result: "Tanzanite" },
    { min: 85, max: 88, result: "Topaz" },
    { min: 89, max: 92, result: "Tourmaline" },
    { min: 93, max: 96, result: "Turquoise" },
    { min: 97, max: 100,result: "Zircon" },
  ]
};

export const LORE_BOOK_TABLE = {
  id: "lore-book", name: "What's the Lore Book Expertise?", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 12, result: "Alchemy" },
    { min: 13, max: 24, result: "Blacksmithing" },
    { min: 25, max: 36, result: "Enchanting" },
    { min: 37, max: 49, result: "Historical Lore" },
    { min: 50, max: 62, result: "Magic Lore" },
    { min: 63, max: 74, result: "Monster Lore" },
    { min: 75, max: 87, result: "Nature Lore" },
    { min: 88, max: 100,result: "Religious Lore" },
  ]
};

export const SPELLBOOK_TABLE = {
  id: "spellbook", name: "What's the Spellbook Specialty?", category: "treasure", die: "d6",
  entries: seq(["Alteration", "Benefaction", "Conjuration", "Elemental", "Illusion", "Necromancy"])
};

export const ENCHANTED_ITEM_TABLE = {
  id: "enchanted-item", name: "What's the Enchanted Item?", category: "treasure", die: "d6",
  entries: [
    { min: 1, max: 2, result: "Armor — roll What's the Armor? (d6)" },
    { min: 3, max: 5, result: "Melee Weapon — roll What's the Melee Weapon? (d100)" },
    { min: 6, max: 6, result: "Ranged Weapon — roll What's the Ranged Weapon? (d6)" },
  ]
};

export const ARMOR_TYPE_TABLE = {
  id: "armor-type", name: "What's the Armor?", category: "treasure", die: "d6",
  entries: [
    { min: 1, max: 1, result: "Shield — roll Light Armor or Metal Materials" },
    { min: 2, max: 3, result: "Light Armor — roll Light Armor Materials (d100)" },
    { min: 4, max: 5, result: "Medium Armor — roll Metal Materials (d100)" },
    { min: 6, max: 6, result: "Heavy Armor — roll Metal Materials (d100)" },
  ]
};

export const MELEE_WEAPON_TABLE = {
  id: "melee-weapon", name: "What's the Melee Weapon?", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 6,  result: "Axe" },
    { min: 7,  max: 12, result: "Flail" },
    { min: 13, max: 18, result: "Glaive" },
    { min: 19, max: 24, result: "Greataxe" },
    { min: 25, max: 30, result: "Greatsword" },
    { min: 31, max: 36, result: "Halberd" },
    { min: 37, max: 43, result: "Hammer" },
    { min: 44, max: 50, result: "Handaxe" },
    { min: 51, max: 57, result: "Knife" },
    { min: 58, max: 63, result: "Mace" },
    { min: 64, max: 69, result: "Maul" },
    { min: 70, max: 75, result: "Pike" },
    { min: 76, max: 81, result: "Spear" },
    { min: 82, max: 88, result: "Stiletto" },
    { min: 89, max: 94, result: "Sword" },
    { min: 95, max: 100,result: "Warpick" },
  ]
};

export const RANGED_WEAPON_TABLE = {
  id: "ranged-weapon", name: "What's the Ranged Weapon?", category: "treasure", die: "d6",
  entries: [
    { min: 1, max: 2, result: "Crossbow" },
    { min: 3, max: 4, result: "Longbow" },
    { min: 5, max: 6, result: "Shortbow" },
  ]
};

export const AMMUNITION_TABLE = {
  id: "ammunition", name: "What's the Ammunition?", category: "treasure", die: "d6",
  entries: [
    { min: 1, max: 4, result: "Arrows" },
    { min: 5, max: 6, result: "Crossbow bolts" },
  ]
};

export const LIGHT_ARMOR_MATERIAL_TABLE = {
  id: "light-armor-material", name: "Light Armor Materials", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 25, result: "Leather" },
    { min: 26, max: 50, result: "Blood Hide" },
    { min: 51, max: 70, result: "Undead Bone" },
    { min: 71, max: 85, result: "Demon Hide" },
    { min: 86, max: 95, result: "Angel Hide" },
    { min: 96, max: 100,result: "Elemental Essence" },
  ]
};

export const METAL_MATERIAL_TABLE = {
  id: "metal-material", name: "Metal Weapon / Armor Materials", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 25, result: "Iron" },
    { min: 26, max: 50, result: "Steel" },
    { min: 51, max: 70, result: "Archmage Obsidian" },
    { min: 71, max: 85, result: "Necromancer Silver" },
    { min: 86, max: 95, result: "Star Diamond" },
    { min: 96, max: 100,result: "Elemental Essence" },
  ]
};

export const RANGED_MATERIAL_TABLE = {
  id: "ranged-material", name: "Ranged Weapon Materials", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 25, result: "Hickory" },
    { min: 26, max: 50, result: "Yew" },
    { min: 51, max: 70, result: "Archmage Willow" },
    { min: 71, max: 85, result: "Necromancer Deathtree" },
    { min: 86, max: 95, result: "Starwood" },
    { min: 96, max: 100,result: "Elemental Essence" },
  ]
};

export const ARMOR_ENCHANTMENT_TABLE = {
  id: "armor-enchantment", name: "Armor Suit Enchantments", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 7,  result: "Feather (Complexity 1)" },
    { min: 8,  max: 14, result: "Glow (1)" },
    { min: 15, max: 21, result: "Heavy (1)" },
    { min: 22, max: 28, result: "Luring (1)" },
    { min: 29, max: 35, result: "Silent (1)" },
    { min: 36, max: 42, result: "Slick (1)" },
    { min: 43, max: 49, result: "Spell-Storing (1)" },
    { min: 50, max: 56, result: "Waterwalking (1)" },
    { min: 57, max: 62, result: "Deep (2)" },
    { min: 63, max: 68, result: "Telepathic Node (2)" },
    { min: 69, max: 73, result: "Banishing (3)" },
    { min: 74, max: 78, result: "Speedy (3)" },
    { min: 79, max: 83, result: "Sustaining (3)" },
    { min: 84, max: 88, result: "Victory (3)" },
    { min: 89, max: 92, result: "Climbing (4)" },
    { min: 93, max: 96, result: "Passthrough (4)" },
    { min: 97, max: 100,result: "Revenge (4)" },
  ]
};

export const SHIELD_ENCHANTMENT_TABLE = {
  id: "shield-enchantment", name: "Shield Enchantments", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 17, result: "Demon's Head (1)" },
    { min: 18, max: 34, result: "Glow (1)" },
    { min: 35, max: 51, result: "Luring (1)" },
    { min: 52, max: 68, result: "Spell-Storing (1)" },
    { min: 69, max: 82, result: "Banishing (3)" },
    { min: 83, max: 96, result: "Dancing (3)" },
    { min: 97, max: 100,result: "Flying (4)" },
  ]
};

export const MELEE_ENCHANTMENT_TABLE = {
  id: "melee-enchantment", name: "Melee Weapon Enchantments", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 8,  result: "Absorbing (1)" },
    { min: 9,  max: 16, result: "Defending (1)" },
    { min: 17, max: 24, result: "Impact (1)" },
    { min: 25, max: 32, result: "Raging (1)" },
    { min: 33, max: 40, result: "Slaying (1)" },
    { min: 41, max: 48, result: "Vicious (1)" },
    { min: 49, max: 54, result: "Exploding (2)" },
    { min: 55, max: 60, result: "Frosty (2)" },
    { min: 61, max: 66, result: "Lightning (2)" },
    { min: 67, max: 72, result: "Poisoning (2)" },
    { min: 73, max: 78, result: "Sworn Foe (2)" },
    { min: 79, max: 82, result: "Dancing (3)" },
    { min: 83, max: 86, result: "Flaming (3)" },
    { min: 87, max: 90, result: "Hungry (3)" },
    { min: 91, max: 92, result: "Gashing (4)" },
    { min: 93, max: 94, result: "Hewing (4)" },
    { min: 95, max: 96, result: "Returning (4)" },
    { min: 97, max: 98, result: "Teleporting (4)" },
    { min: 99, max: 100,result: "Weakening (4)" },
  ]
};

export const RANGED_ENCHANTMENT_TABLE = {
  id: "ranged-enchantment", name: "Ranged Weapon Enchantments", category: "treasure", die: "d100",
  entries: [
    { min: 1,  max: 7,  result: "Absorbing (1)" },
    { min: 8,  max: 14, result: "Defending (1)" },
    { min: 15, max: 21, result: "Impact (1)" },
    { min: 22, max: 28, result: "Raging (1)" },
    { min: 29, max: 35, result: "Slaying (1)" },
    { min: 36, max: 42, result: "Vicious (1)" },
    { min: 43, max: 48, result: "Exploding (2)" },
    { min: 49, max: 54, result: "Frosty (2)" },
    { min: 55, max: 60, result: "Lightning (2)" },
    { min: 61, max: 66, result: "Poisoning (2)" },
    { min: 67, max: 72, result: "Sworn Foe (2)" },
    { min: 73, max: 76, result: "Dancing (3)" },
    { min: 77, max: 80, result: "Flaming (3)" },
    { min: 81, max: 84, result: "Hungry (3)" },
    { min: 85, max: 88, result: "Infinity (3)" },
    { min: 89, max: 92, result: "Gashing (4)" },
    { min: 93, max: 96, result: "Teleporting (4)" },
    { min: 97, max: 100,result: "Weakening (4)" },
  ]
};

// ---------------------------------------------------------------------------
// REGISTRY — all tables indexed by id and grouped by category
// ---------------------------------------------------------------------------
export const ALL_TABLES = [
  // Encounters
  TRAVEL_ENCOUNTERS_TABLE,
  ANY_MONSTER_TABLE,
  COMBAT_TERRAIN_TABLE,
  MONSTER_OUTDOOR_BEHAVIORS_TABLE,
  // Dungeons
  ANGEL_ENCOUNTERS_TABLE,
  BLOOD_ENCOUNTERS_TABLE,
  DEMON_ENCOUNTERS_TABLE,
  PLANT_ENCOUNTERS_TABLE,
  UNDEAD_ENCOUNTERS_TABLE,
  // Animals
  COASTAL_ANIMALS_TABLE,
  COLD_ANIMALS_TABLE,
  DESERT_ANIMALS_TABLE,
  FOREST_ANIMALS_TABLE,
  GRASSLAND_ANIMALS_TABLE,
  HILL_ANIMALS_TABLE,
  MARSH_ANIMALS_TABLE,
  WILD_ANIMAL_REACTION_TABLE,
  // NPCs
  MIASMA_TOUCHED_HUMANS_TABLE,
  MIASMA_ENCOUNTERS_TABLE,
  TRAVELERS_TABLE,
  TRAVELER_ENCOUNTERS_TABLE,
  TRAVELER_REWARDS_TABLE,
  MERCHANT_SALES_TABLE,
  MERCHANT_GUARDS_TABLE,
  // Treasure
  MINOR_TREASURES_TABLE,
  MAJOR_TREASURES_TABLE,
  ART_OBJECT_TABLE,
  GEM_TABLE,
  LORE_BOOK_TABLE,
  SPELLBOOK_TABLE,
  ENCHANTED_ITEM_TABLE,
  ARMOR_TYPE_TABLE,
  MELEE_WEAPON_TABLE,
  RANGED_WEAPON_TABLE,
  AMMUNITION_TABLE,
  LIGHT_ARMOR_MATERIAL_TABLE,
  METAL_MATERIAL_TABLE,
  RANGED_MATERIAL_TABLE,
  ARMOR_ENCHANTMENT_TABLE,
  SHIELD_ENCHANTMENT_TABLE,
  MELEE_ENCHANTMENT_TABLE,
  RANGED_ENCHANTMENT_TABLE,
];

export const TABLES_BY_ID = Object.fromEntries(ALL_TABLES.map(t => [t.id, t]));

export const CATEGORY_LABELS = {
  encounters: "Encounters",
  dungeons:   "Dungeons",
  animals:    "Animals",
  npcs:       "NPCs",
  treasure:   "Treasure",
};

export function rollTable(tableOrId) {
  const tbl = typeof tableOrId === "string" ? TABLES_BY_ID[tableOrId] : tableOrId;
  if (!tbl) return null;
  const sides = parseInt(tbl.die.slice(1));
  const roll = Math.ceil(Math.random() * sides);
  const entry = tbl.entries.find(e => roll >= e.min && roll <= e.max)
             ?? tbl.entries[tbl.entries.length - 1];
  return { table: tbl, roll, entry };
}
