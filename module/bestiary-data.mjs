/**
 * PT3 Pre-built monster templates.
 * Stamina and damage values are estimates based on Power rating.
 * Ref should adjust to fit their game.
 */

function woundSlots(stamina, count) {
  const step = Math.floor(stamina / (count + 1));
  return Array.from({ length: count }, (_, i) => step * (i + 1));
}

export const BESTIARY = [
  // ─── Power 1 — Minions ──────────────────────────────────────────────

  {
    id: "goblin",
    name: "Goblin",
    category: "humanoid",
    description: "Quick and cowardly. Attacks in packs and flees when isolated.",
    actor: {
      name: "Goblin",
      type: "monster",
      system: {
        power: 1, type: "Humanoid", size: "Small",
        stamina: { value: 18, max: 18 },
        characteristics: { agility: 2, mind: 1, strength: 0 },
        woundSlots: [9],
        coins: 5,
        description: "<p>Goblins fight in packs and use hit-and-run tactics. When half their number falls, the survivors usually flee.</p>",
      },
      items: [
        { name: "Crude Dagger",  type: "attack", system: { bonus: "+1", range: "Melee 1",   tier2Damage: "1+A dam",          tier3Damage: "3+A dam, bleeding" } },
        { name: "Thrown Rock",   type: "attack", system: { bonus: "+0", range: "Ranged 8",  tier2Damage: "1 dam",            tier3Damage: "2 dam, disrupted"  } },
      ],
    },
  },

  {
    id: "goblin-shaman",
    name: "Goblin Shaman",
    category: "humanoid",
    description: "A goblin with crude magical ability. Casts hexes and buffs allies.",
    actor: {
      name: "Goblin Shaman",
      type: "monster",
      system: {
        power: 2, type: "Humanoid", size: "Small",
        stamina: { value: 28, max: 28 },
        characteristics: { agility: 1, mind: 3, strength: 0 },
        woundSlots: [14],
        coins: 15,
        description: "<p>The shaman hangs back and buffs other goblins or hexes the PCs. Prioritized target by smart crows.</p>",
      },
      items: [
        { name: "Hex Bolt",    type: "attack", system: { bonus: "+2", range: "Ranged 10", tier2Damage: "1+M dam",          tier3Damage: "2+M dam, weakened"  } },
        { name: "Goblin Hex",  type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>As a quick action, one ally in range 5 gains edge on their next attack roll.</p>" } },
      ],
    },
  },

  {
    id: "bandit",
    name: "Bandit",
    category: "humanoid",
    description: "A road thug looking for an easy score.",
    actor: {
      name: "Bandit",
      type: "monster",
      system: {
        power: 1, type: "Humanoid", size: "Medium",
        stamina: { value: 22, max: 22 },
        characteristics: { agility: 1, mind: 1, strength: 1 },
        woundSlots: [11],
        coins: 10,
        description: "<p>Bandits will try to intimidate and surrender if outmatched. They know when they're beaten.</p>",
      },
      items: [
        { name: "Sword",         type: "attack", system: { bonus: "+0", range: "Melee 1",   tier2Damage: "2+A dam",          tier3Damage: "5+A dam"           } },
        { name: "Hand Crossbow", type: "attack", system: { bonus: "+0", range: "Ranged 8",  tier2Damage: "2+A dam",          tier3Damage: "3+A dam, prone"    } },
      ],
    },
  },

  {
    id: "wolf",
    name: "Wolf",
    category: "animal",
    description: "Pack hunters. Dangerous in numbers, cautious alone.",
    actor: {
      name: "Wolf",
      type: "monster",
      system: {
        power: 1, type: "Animal", size: "Medium",
        stamina: { value: 20, max: 20 },
        characteristics: { agility: 2, mind: 0, strength: 1 },
        woundSlots: [10],
        coins: 0,
        description: "<p>Wolves flank and use pack tactics. If the alpha falls, roll for pack morale.</p>",
      },
      items: [
        { name: "Bite",      type: "attack", system: { bonus: "+1", range: "Melee 1", tier2Damage: "2+S dam",          tier3Damage: "3+S dam, grabbed"  } },
        { name: "Pack Tactics", type: "trait", system: { tree: "General", tier: "Starting", cost: 0, description: "<p>If an ally is adjacent to the same target, this wolf gains edge on its attack roll.</p>" } },
      ],
    },
  },

  {
    id: "skeleton",
    name: "Skeleton",
    category: "undead",
    description: "An animated bone warrior. Mindless but relentless.",
    actor: {
      name: "Skeleton",
      type: "monster",
      system: {
        power: 1, type: "Undead", size: "Medium",
        stamina: { value: 18, max: 18 },
        characteristics: { agility: 1, mind: 0, strength: 1 },
        woundSlots: [],
        coins: 0,
        description: "<p>Immune to fear and morale effects. Resistant to piercing damage (Stabbing weapons deal −1 damage). Vulnerable to Bashing (+1 damage).</p>",
      },
      items: [
        { name: "Rusted Sword", type: "attack", system: { bonus: "+0", range: "Melee 1",  tier2Damage: "1+S dam",          tier3Damage: "3+S dam"          } },
        { name: "Undead Resilience", type: "trait", system: { tree: "General", tier: "Starting", cost: 0, description: "<p>Immune to poison and fear. Piercing weapons deal 1 less damage (min 1). Bashing weapons deal +1 damage.</p>" } },
      ],
    },
  },

  {
    id: "giant-bat",
    name: "Giant Bat",
    category: "animal",
    description: "A massive cave bat. Blindsight 10, flies silently.",
    actor: {
      name: "Giant Bat",
      type: "monster",
      system: {
        power: 1, type: "Animal", size: "Medium",
        stamina: { value: 15, max: 15 },
        characteristics: { agility: 3, mind: 0, strength: 0 },
        woundSlots: [],
        coins: 0,
        description: "<p>Flying (speed 8). Blindsight 10 (echolocation). Vulnerable to thunder damage.</p>",
      },
      items: [
        { name: "Swoop & Bite", type: "attack", system: { bonus: "+2", range: "Melee 1", tier2Damage: "1+A dam",          tier3Damage: "2+A dam, disrupted" } },
      ],
    },
  },

  // ─── Power 2–3 — Standard Foes ──────────────────────────────────────

  {
    id: "zombie",
    name: "Zombie",
    category: "undead",
    description: "A slow but relentless undead. Hard to kill.",
    actor: {
      name: "Zombie",
      type: "monster",
      system: {
        power: 2, type: "Undead", size: "Medium",
        stamina: { value: 42, max: 42 },
        characteristics: { agility: 0, mind: 0, strength: 2 },
        woundSlots: [21],
        coins: 0,
        description: "<p>Undead. Immune to poison and fear. When reduced to 0 Stamina, roll 1d10 — on 5+ it rises with 1 Stamina at the start of its next turn. Fire damage prevents rising.</p>",
      },
      items: [
        { name: "Slam",           type: "attack", system: { bonus: "+0", range: "Melee 1", tier2Damage: "2+S dam",          tier3Damage: "4+S dam, prone"    } },
        { name: "Undying Horror", type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>When reduced to 0 Stamina, roll 1d10. On 5+, the zombie rises next turn at 1 Stamina. Fire damage stops this.</p>" } },
      ],
    },
  },

  {
    id: "giant-spider",
    name: "Giant Spider",
    category: "monster",
    description: "An enormous arachnid that webs and poisons prey.",
    actor: {
      name: "Giant Spider",
      type: "monster",
      system: {
        power: 2, type: "Monster", size: "Medium",
        stamina: { value: 36, max: 36 },
        characteristics: { agility: 3, mind: 0, strength: 1 },
        woundSlots: [18],
        coins: 0,
        description: "<p>Climbs walls and ceilings. Web attacks restrain prey. Venom causes ongoing damage.</p>",
      },
      items: [
        { name: "Venomous Bite", type: "attack", system: { bonus: "+1", range: "Melee 1",  tier2Damage: "1+A dam, poisoned (1d4/turn)", tier3Damage: "2+A dam, poisoned (1d6/turn)" } },
        { name: "Web Spit",     type: "attack", system: { bonus: "+0", range: "Ranged 8",  tier2Damage: "Restrained",                   tier3Damage: "Restrained + immobilized"      } },
      ],
    },
  },

  {
    id: "orc-warrior",
    name: "Orc Warrior",
    category: "humanoid",
    description: "A brutal humanoid fighter. Rages when wounded.",
    actor: {
      name: "Orc Warrior",
      type: "monster",
      system: {
        power: 2, type: "Humanoid", size: "Medium",
        stamina: { value: 42, max: 42 },
        characteristics: { agility: 1, mind: 0, strength: 2 },
        woundSlots: [21],
        coins: 15,
        description: "<p>When first wounded (a wound slot fills), the orc flies into a rage: +2 to all attacks until end of combat.</p>",
      },
      items: [
        { name: "Greataxe",    type: "attack", system: { bonus: "+1", range: "Melee 1",  tier2Damage: "3+S dam",          tier3Damage: "7+S dam"           } },
        { name: "Battle Rage", type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>When a wound slot fills, the orc gains +2 to all attack bonuses until end of combat.</p>" } },
      ],
    },
  },

  {
    id: "skeleton-archer",
    name: "Skeleton Archer",
    category: "undead",
    description: "A skeletal marksman. Never misses at range.",
    actor: {
      name: "Skeleton Archer",
      type: "monster",
      system: {
        power: 2, type: "Undead", size: "Medium",
        stamina: { value: 24, max: 24 },
        characteristics: { agility: 2, mind: 0, strength: 1 },
        woundSlots: [],
        coins: 0,
        description: "<p>Undead. Prioritizes staying at range. If forced into melee, draws a shortsword.</p>",
      },
      items: [
        { name: "Bone Bow",     type: "attack", system: { bonus: "+2", range: "Ranged 15", tier2Damage: "2+A dam",          tier3Damage: "4+A dam, immobilized" } },
        { name: "Rusted Sword", type: "attack", system: { bonus: "+0", range: "Melee 1",   tier2Damage: "1+S dam",          tier3Damage: "2+S dam"             } },
      ],
    },
  },

  {
    id: "guard",
    name: "City Guard",
    category: "humanoid",
    description: "A trained soldier with armor and shield.",
    actor: {
      name: "City Guard",
      type: "monster",
      system: {
        power: 2, type: "Humanoid", size: "Medium",
        stamina: { value: 38, max: 38 },
        characteristics: { agility: 1, mind: 1, strength: 2 },
        woundSlots: [19],
        coins: 20,
        description: "<p>Wears medium armor (AD 10) and carries a shield (AD 5). Will attempt to restrain rather than kill civilians.</p>",
      },
      items: [
        { name: "Spear",          type: "attack", system: { bonus: "+1", range: "Melee 1",  tier2Damage: "2+A dam",          tier3Damage: "5+A dam, immobilized" } },
        { name: "Shield Bash",    type: "attack", system: { bonus: "+0", range: "Melee 1",  tier2Damage: "1 dam, pushes 1",  tier3Damage: "2 dam, prone"         } },
        { name: "Formation Guard",type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>Adjacent allies gain +1 AD.</p>" } },
      ],
    },
  },

  {
    id: "bear",
    name: "Bear",
    category: "animal",
    description: "A large predator with powerful claws and a crushing bite.",
    actor: {
      name: "Bear",
      type: "monster",
      system: {
        power: 3, type: "Animal", size: "Large",
        stamina: { value: 65, max: 65 },
        characteristics: { agility: 1, mind: 0, strength: 3 },
        woundSlots: [22, 44],
        coins: 0,
        description: "<p>When a wound slot fills, the bear roars — all creatures within 5 squares must roll Mind or be frightened until end of their next turn.</p>",
      },
      items: [
        { name: "Claw",    type: "attack", system: { bonus: "+1", range: "Melee 1", tier2Damage: "2+S dam",         tier3Damage: "5+S dam"          } },
        { name: "Bite",    type: "attack", system: { bonus: "+2", range: "Melee 1", tier2Damage: "3+S dam, grabbed",tier3Damage: "5+S dam, grabbed, 1d4/turn bleeding" } },
      ],
    },
  },

  {
    id: "bandit-captain",
    name: "Bandit Captain",
    category: "humanoid",
    description: "A seasoned outlaw leader with tactical cunning.",
    actor: {
      name: "Bandit Captain",
      type: "monster",
      system: {
        power: 3, type: "Humanoid", size: "Medium",
        stamina: { value: 55, max: 55 },
        characteristics: { agility: 2, mind: 2, strength: 2 },
        woundSlots: [28],
        coins: 50,
        description: "<p>Commands bandits. As a quick action once per round, can order a minion in range 5 to make an immediate attack.</p>",
      },
      items: [
        { name: "Twin Swords",   type: "attack", system: { bonus: "+2", range: "Melee 1",  tier2Damage: "3+A dam",          tier3Damage: "5+A dam, +1 attack on same target" } },
        { name: "Pistol Crossbow",type: "attack",system: { bonus: "+1", range: "Ranged 8", tier2Damage: "2+A dam",          tier3Damage: "4+A dam, prone"    } },
        { name: "Rally the Crew",type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>Quick action: a bandit minion in range 5 immediately makes a free attack.</p>" } },
      ],
    },
  },

  // ─── Power 4–5 — Elites & Bosses ─────────────────────────────────────

  {
    id: "wraith",
    name: "Wraith",
    category: "undead",
    description: "A spirit of pure malice. Drains life to sustain itself.",
    actor: {
      name: "Wraith",
      type: "monster",
      system: {
        power: 4, type: "Undead", size: "Medium",
        stamina: { value: 65, max: 65 },
        characteristics: { agility: 3, mind: 2, strength: 1 },
        woundSlots: [22, 44],
        coins: 0,
        description: "<p>Incorporeal: immune to nonmagical physical attacks. Life drain heals the wraith. Sunlight deals 2d6 damage per round.</p>",
      },
      items: [
        { name: "Life Drain",    type: "attack", system: { bonus: "+2", range: "Melee 1",  tier2Damage: "2+M dam; +3 Stamina to wraith",  tier3Damage: "3+M dam; +6 Stamina to wraith" } },
        { name: "Withering Touch",type:"attack", system: { bonus: "+1", range: "Melee 1",  tier2Damage: "1+M dam, vulnerable",             tier3Damage: "2+M dam, vulnerable, weakened"  } },
        { name: "Incorporeal",   type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>Immune to nonmagical piercing, slashing, and bashing damage. Can move through objects but not end turn inside them.</p>" } },
      ],
    },
  },

  {
    id: "dark-mage",
    name: "Dark Mage",
    category: "humanoid",
    description: "A rogue spellcaster wielding forbidden magic.",
    actor: {
      name: "Dark Mage",
      type: "monster",
      system: {
        power: 4, type: "Humanoid", size: "Medium",
        stamina: { value: 58, max: 58 },
        characteristics: { agility: 1, mind: 4, strength: 0 },
        woundSlots: [29],
        coins: 100,
        description: "<p>Spellcaster. If the mage's ward (a magical barrier) is active (AD 10), it absorbs damage first and must be dispelled.</p>",
      },
      items: [
        { name: "Arcane Bolt",   type: "attack", system: { bonus: "+3", range: "Ranged 15", tier2Damage: "2+M dam",          tier3Damage: "4+M dam, disrupted" } },
        { name: "Fireball",      type: "attack", system: { bonus: "+2", range: "Ranged 15", tier2Damage: "2d6 fire, area 2",  tier3Damage: "3d6 fire, area 2, burning (d6)" } },
        { name: "Arcane Ward",   type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>At the start of combat, the mage conjures an arcane ward (10 temp AD). The ward refreshes each round at the start of the mage's turn to max 10 as a free action — but only if the mage hasn't cast a spell that turn.</p>" } },
      ],
    },
  },

  {
    id: "orc-warchief",
    name: "Orc Warchief",
    category: "humanoid",
    description: "A brutal orc leader. The PCs' nightmare in melee.",
    actor: {
      name: "Orc Warchief",
      type: "monster",
      system: {
        power: 5, type: "Humanoid", size: "Large",
        stamina: { value: 95, max: 95 },
        characteristics: { agility: 2, mind: 1, strength: 4 },
        woundSlots: [32, 64],
        coins: 100,
        description: "<p>At the start of each of the warchief's turns, one orc minion in range 5 may make a free attack.</p>",
      },
      items: [
        { name: "Greatmaul",         type: "attack", system: { bonus: "+3", range: "Melee 1",  tier2Damage: "4+S dam, prone",   tier3Damage: "8+S dam, prone, knockback 3" } },
        { name: "Cleaving Sweep",    type: "attack", system: { bonus: "+2", range: "Melee 1-2",tier2Damage: "3+S dam, all arc", tier3Damage: "6+S dam, all arc, prone"     } },
        { name: "Warchief's Command",type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>At the start of the warchief's turn, one orc minion in range 5 immediately makes a free attack.</p>" } },
        { name: "Battle Rage",       type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>When a wound slot fills, +2 to all attacks and +2 damage until end of combat. Stacks.</p>" } },
      ],
    },
  },

  {
    id: "troll",
    name: "Troll",
    category: "monster",
    description: "A massive regenerating brute. Fire stops its healing.",
    actor: {
      name: "Troll",
      type: "monster",
      system: {
        power: 5, type: "Monster", size: "Large",
        stamina: { value: 102, max: 102 },
        characteristics: { agility: 1, mind: 0, strength: 4 },
        woundSlots: [34, 68],
        coins: 0,
        description: "<p>Regeneration: at the start of each of its turns, the troll regains 5 Stamina (max). Fire or acid damage stops regeneration until the start of its next turn.</p>",
      },
      items: [
        { name: "Rending Claws",  type: "attack", system: { bonus: "+2", range: "Melee 1", tier2Damage: "3+S dam",         tier3Damage: "6+S dam, bleeding (1d6/turn)"       } },
        { name: "Bite",           type: "attack", system: { bonus: "+3", range: "Melee 1", tier2Damage: "4+S dam, grabbed", tier3Damage: "7+S dam, grabbed + 2d4/turn while held" } },
        { name: "Regeneration",   type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>Regains 5 Stamina at start of each turn. Fire or acid damage suppresses this until start of next turn.</p>" } },
      ],
    },
  },

  // ─── Power 6+ — Legendary ─────────────────────────────────────────────

  {
    id: "miasma-horror",
    name: "Miasma Horror",
    category: "monster",
    description: "A creature born of pure corruption. Spreads miasma with every breath.",
    actor: {
      name: "Miasma Horror",
      type: "monster",
      system: {
        power: 6, type: "Monster", size: "Large",
        stamina: { value: 125, max: 125 },
        characteristics: { agility: 2, mind: 3, strength: 4 },
        woundSlots: [42, 83],
        coins: 0,
        description: "<p>At the start of each of the horror's turns, all creatures within 3 squares must roll a Miasma RR (Doom result adds 1 Cruelty). Immune to miasma effects. Dies when exposed to Artifact light.</p>",
      },
      items: [
        { name: "Corruption Strike",  type: "attack", system: { bonus: "+2", range: "Melee 1",  tier2Damage: "3+S dam, miasma contact", tier3Damage: "5+S dam, miasma contact, weakened" } },
        { name: "Miasma Breath",      type: "attack", system: { bonus: "+0", range: "Melee 1-5",tier2Damage: "2d6 corruption, cone, miasma RR", tier3Damage: "3d6 corruption, cone, miasma RR + frightened" } },
        { name: "Miasmic Aura",       type: "trait",  system: { tree: "General", tier: "Starting", cost: 0, description: "<p>At the start of its turn, all creatures within 3 require a Miasma RR. Doom results add 1 Cruelty.</p>" } },
      ],
    },
  },
];

export const BESTIARY_CATEGORIES = [
  { key: "all",      label: "All" },
  { key: "humanoid", label: "Humanoids" },
  { key: "animal",   label: "Animals" },
  { key: "undead",   label: "Undead" },
  { key: "monster",  label: "Monsters" },
];
