/**
 * PT3 item library data.
 * Weapon damage values are estimates — verify from physical item cards.
 * Each entry matches Foundry's createEmbeddedDocuments payload format.
 */

// ─── Weapons ───────────────────────────────────────────────────────────────

const WEAPONS = [
  // Bashing
  { name: "Hammer",     type: "equipment", category: "weapon", system: { isWeapon: true, slots: 1, cost: 50,  traits: "Bashing, Light",       shortDescription: "Light bashing weapon", weapon: { range: "Melee 1", attackFormula: "2d10 + S", tier2Damage: "2+S dam", tier3Damage: "4+S dam" } } },
  { name: "Mace",       type: "equipment", category: "weapon", system: { isWeapon: true, slots: 1, cost: 100, traits: "Bashing",               shortDescription: "Standard bashing weapon", weapon: { range: "Melee 1", attackFormula: "2d10 + S", tier2Damage: "3+S dam", tier3Damage: "6+S dam" } } },
  { name: "Flail",      type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 200, traits: "Bashing, Reach",         shortDescription: "Two-handed reach bashing weapon", weapon: { range: "Melee 1-2", attackFormula: "2d10 + S", tier2Damage: "3+S dam", tier3Damage: "6+S dam" } } },
  { name: "Maul",       type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 300, traits: "Bashing, Heavy",         shortDescription: "Two-handed heavy bashing weapon", weapon: { range: "Melee 1", attackFormula: "2d10 + S", tier2Damage: "4+S dam", tier3Damage: "8+S dam" } } },
  // Chopping
  { name: "Handaxe",    type: "equipment", category: "weapon", system: { isWeapon: true, slots: 1, cost: 50,  traits: "Chopping, Light",        shortDescription: "Light chopping weapon, can be thrown", weapon: { range: "Melee 1 or Thrown 5", attackFormula: "2d10 + S", tier2Damage: "2+S dam", tier3Damage: "4+S dam" } } },
  { name: "Axe",        type: "equipment", category: "weapon", system: { isWeapon: true, slots: 1, cost: 100, traits: "Chopping",               shortDescription: "Standard chopping weapon", weapon: { range: "Melee 1", attackFormula: "2d10 + S", tier2Damage: "3+S dam", tier3Damage: "6+S dam" } } },
  { name: "Halberd",    type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 200, traits: "Chopping, Reach",         shortDescription: "Two-handed polearm with chopping head", weapon: { range: "Melee 1-2", attackFormula: "2d10 + S", tier2Damage: "3+S dam", tier3Damage: "6+S dam" } } },
  { name: "Greataxe",   type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 300, traits: "Chopping, Heavy",         shortDescription: "Two-handed heavy chopping weapon", weapon: { range: "Melee 1", attackFormula: "2d10 + S", tier2Damage: "4+S dam", tier3Damage: "8+S dam" } } },
  // Slashing
  { name: "Knife",      type: "equipment", category: "weapon", system: { isWeapon: true, slots: 1, cost: 25,  traits: "Slashing, Light",        shortDescription: "Light slashing weapon, can be thrown", weapon: { range: "Melee 1 or Thrown 5", attackFormula: "2d10 + A", tier2Damage: "2+A dam", tier3Damage: "4+A dam" } } },
  { name: "Sword",      type: "equipment", category: "weapon", system: { isWeapon: true, slots: 1, cost: 100, traits: "Slashing",               shortDescription: "Standard slashing weapon", weapon: { range: "Melee 1", attackFormula: "2d10 + A", tier2Damage: "3+A dam", tier3Damage: "6+A dam" } } },
  { name: "Glaive",     type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 200, traits: "Slashing, Reach",         shortDescription: "Two-handed polearm with slashing blade", weapon: { range: "Melee 1-2", attackFormula: "2d10 + A", tier2Damage: "3+A dam", tier3Damage: "6+A dam" } } },
  { name: "Greatsword", type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 300, traits: "Slashing, Heavy",         shortDescription: "Two-handed heavy slashing weapon", weapon: { range: "Melee 1", attackFormula: "2d10 + A", tier2Damage: "4+A dam", tier3Damage: "8+A dam" } } },
  // Stabbing
  { name: "Stiletto",   type: "equipment", category: "weapon", system: { isWeapon: true, slots: 1, cost: 50,  traits: "Stabbing, Light",        shortDescription: "Light stabbing weapon, good for armor gaps", weapon: { range: "Melee 1", attackFormula: "2d10 + A", tier2Damage: "2+A dam", tier3Damage: "4+A dam" } } },
  { name: "Spear",      type: "equipment", category: "weapon", system: { isWeapon: true, slots: 1, cost: 100, traits: "Stabbing",               shortDescription: "Standard stabbing weapon, can be thrown", weapon: { range: "Melee 1 or Thrown 5", attackFormula: "2d10 + A", tier2Damage: "3+A dam", tier3Damage: "6+A dam" } } },
  { name: "Pike",       type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 200, traits: "Stabbing, Reach",         shortDescription: "Two-handed polearm with stabbing head", weapon: { range: "Melee 1-2", attackFormula: "2d10 + A", tier2Damage: "3+A dam", tier3Damage: "6+A dam" } } },
  { name: "Warpick",    type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 300, traits: "Stabbing, Heavy",         shortDescription: "Two-handed heavy stabbing weapon, penetrating", weapon: { range: "Melee 1", attackFormula: "2d10 + A", tier2Damage: "4+A dam", tier3Damage: "8+A dam" } } },
  // Bows
  { name: "Shortbow",   type: "equipment", category: "weapon", system: { isWeapon: true, slots: 1, cost: 100, traits: "Bow, Light",             shortDescription: "Short-range bow, 1 slot", weapon: { range: "Ranged 10", attackFormula: "2d10 + A", tier2Damage: "2+A dam", tier3Damage: "4+A dam" } } },
  { name: "Longbow",    type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 200, traits: "Bow",                    shortDescription: "Long-range bow, requires Archery expertise", weapon: { range: "Ranged 15", attackFormula: "2d10 + A", tier2Damage: "3+A dam", tier3Damage: "6+A dam" } } },
  { name: "Crossbow",   type: "equipment", category: "weapon", system: { isWeapon: true, slots: 2, cost: 300, traits: "Bow, Reload",            shortDescription: "Powerful ranged weapon, slow to reload", weapon: { range: "Ranged 15", attackFormula: "2d10 + A", tier2Damage: "4+A dam", tier3Damage: "7+A dam" } } },
];

// ─── Armor ─────────────────────────────────────────────────────────────────

const ARMOR = [
  { name: "Light Armor",  type: "equipment", category: "armor", system: { isArmor: true, slots: 2, cost: 200, shortDescription: "AD 5. Flexible and quiet, good for scouts.", traits: "Light",  armor: { defense: 5,  maxDefense: 5  } } },
  { name: "Medium Armor", type: "equipment", category: "armor", system: { isArmor: true, slots: 3, cost: 400, shortDescription: "AD 10. Balanced protection and mobility.", traits: "Medium", armor: { defense: 10, maxDefense: 10 } } },
  { name: "Heavy Armor",  type: "equipment", category: "armor", system: { isArmor: true, slots: 4, cost: 600, shortDescription: "AD 15. Maximum protection, impedes movement.", traits: "Heavy",  armor: { defense: 15, maxDefense: 15 } } },
  { name: "Shield",       type: "equipment", category: "armor", system: { isArmor: true, isShield: true, slots: 1, cost: 100, shortDescription: "AD 5. Can be used offhand with any armor.", traits: "Shield", armor: { defense: 5, maxDefense: 5 } } },
];

// ─── Gear & Consumables ────────────────────────────────────────────────────

const GEAR = [
  // Consumables
  { name: "Ration",          type: "equipment", category: "consumable", system: { isConsumable: true, slots: 1, cost: 5,   maxStack: 10, shortDescription: "One day's food. Required for a full rest benefit.", consumable: { usageDice: "", currentUD: 0, maxUD: 0, udTrigger: "Rest", tier2Effect: "Satisfies hunger for one rest." } } },
  { name: "Torch",           type: "equipment", category: "consumable", system: { isConsumable: true, slots: 1, cost: 1,   maxStack: 6,  shortDescription: "Burns for ~1 hour. Light radius 10. Usage die d6.", consumable: { usageDice: "d6", currentUD: 1, maxUD: 1, udTrigger: "DT", tier2Effect: "Provides light in a 10-square radius." } } },
  { name: "Lantern Oil",     type: "equipment", category: "consumable", system: { isConsumable: true, slots: 1, cost: 5,   maxStack: 4,  shortDescription: "Fuel for a hooded lantern. Usage die d10.", consumable: { usageDice: "d10", currentUD: 1, maxUD: 1, udTrigger: "DT", tier2Effect: "Powers lantern for extended use." } } },
  { name: "Rope (50 ft)",    type: "equipment", category: "gear",       system: { slots: 1, cost: 10, shortDescription: "Sturdy hemp rope, 50 feet long." } },
  { name: "Grappling Hook",  type: "equipment", category: "gear",       system: { slots: 1, cost: 25, shortDescription: "Iron hook for scaling walls. Use with rope." } },
  { name: "Lockpicks",       type: "equipment", category: "gear",       system: { slots: 1, cost: 25, shortDescription: "Set of tools for opening locks (Thievery expertise)." } },
  { name: "Healing Potion (Small)", type: "equipment", category: "consumable", system: { isConsumable: true, slots: 1, cost: 100, maxStack: 3, shortDescription: "Restore stamina. Usage die d4.", consumable: { usageDice: "d4", currentUD: 1, maxUD: 1, udTrigger: "Activate", tier2Effect: "Restore 2d6 Stamina as a quick action.", tier3Effect: "Restore 3d6 Stamina as a quick action." } } },
  { name: "Healing Potion (Large)", type: "equipment", category: "consumable", system: { isConsumable: true, slots: 1, cost: 250, maxStack: 2, shortDescription: "Greater stamina restoration. Usage die d8.", consumable: { usageDice: "d8", currentUD: 1, maxUD: 1, udTrigger: "Activate", tier2Effect: "Restore 4d6 Stamina as a quick action.", tier3Effect: "Restore 5d6 Stamina as a quick action." } } },
  { name: "Bomb",            type: "equipment", category: "consumable", system: { isConsumable: true, slots: 1, cost: 75,  maxStack: 3, shortDescription: "Thrown explosive. Area 2 burst on impact.", consumable: { usageDice: "", currentUD: 1, maxUD: 1, udTrigger: "Activate", tier1Effect: "Miss — no effect.", tier2Effect: "2d6 damage to all in area 2.", tier3Effect: "3d6 damage to all in area 2, prone." } } },
  { name: "Alchemical Fire",  type: "equipment", category: "consumable", system: { isConsumable: true, slots: 1, cost: 100, maxStack: 2, shortDescription: "Thrown fire vial. Burns on contact.", consumable: { usageDice: "", currentUD: 1, maxUD: 1, udTrigger: "Activate", tier1Effect: "Miss — scattered harmlessly.", tier2Effect: "1d6 fire damage, burning (1d4 each turn).", tier3Effect: "2d6 fire damage, burning (1d6 each turn)." } } },
  { name: "Poison Vial",     type: "equipment", category: "consumable", system: { isConsumable: true, slots: 1, cost: 100, maxStack: 2, shortDescription: "Applies to a blade (1 use). Poisons on hit.", consumable: { usageDice: "", currentUD: 1, maxUD: 1, udTrigger: "Activate", tier2Effect: "Weapon deal +1d4 poison damage for 1 hit.", tier3Effect: "Weapon deals +1d6 poison damage for 1 hit, poisoned." } } },
  { name: "Arrows (Quiver)", type: "equipment", category: "gear",       system: { slots: 1, cost: 10, contentsType: "arrows", contentsQuantity: 20, contentsMax: 20, maxStack: 2, shortDescription: "20 arrows for shortbow or longbow." } },
  { name: "Bolts (Case)",    type: "equipment", category: "gear",       system: { slots: 1, cost: 10, contentsType: "bolts",  contentsQuantity: 20, contentsMax: 20, maxStack: 2, shortDescription: "20 bolts for crossbow." } },
  { name: "Spellbook",       type: "equipment", category: "gear",       system: { isSpellbook: true, slots: 1, cost: 150, shortDescription: "Blank spellbook for recording spells." } },
  { name: "Campfire Kit",    type: "equipment", category: "gear",       system: { slots: 1, cost: 10, shortDescription: "Flint and tinder for starting fires. Required for Camping activities." } },
  { name: "Backpack",        type: "equipment", category: "gear",       system: { slots: 1, cost: 20, shortDescription: "Provides 2 extra slots worth of carrying capacity." } },
  { name: "Climbing Kit",    type: "equipment", category: "gear",       system: { slots: 2, cost: 50, shortDescription: "Ropes, pitons, and harness. Assists with climbing." } },
  { name: "Alchemist's Kit", type: "equipment", category: "gear",       system: { slots: 2, cost: 200, shortDescription: "Required for Alchemy trait tree activities." } },
  { name: "Blacksmith's Tools", type: "equipment", category: "gear",   system: { slots: 2, cost: 200, shortDescription: "Required for Blacksmithing trait tree activities." } },
  { name: "Enchanting Focus", type: "equipment", category: "gear",     system: { slots: 1, cost: 150, shortDescription: "Required for Enchantment trait tree activities." } },
];

// ─── Monster Attacks ───────────────────────────────────────────────────────

const ATTACKS = [
  // Basic physical
  { name: "Claw",            type: "attack", category: "attack", system: { bonus: "+1", range: "Melee 1",    tier2Damage: "2+S dam",           tier3Damage: "4+S dam" } },
  { name: "Bite",            type: "attack", category: "attack", system: { bonus: "+2", range: "Melee 1",    tier2Damage: "3+S dam",           tier3Damage: "6+S dam, grabbed" } },
  { name: "Slam",            type: "attack", category: "attack", system: { bonus: "+1", range: "Melee 1",    tier2Damage: "3+S dam",           tier3Damage: "5+S dam, knockback 2" } },
  { name: "Tail Sweep",      type: "attack", category: "attack", system: { bonus: "+0", range: "Melee 1-2",  tier2Damage: "2 dam, all in arc",  tier3Damage: "4 dam, all in arc, prone" } },
  { name: "Gore",            type: "attack", category: "attack", system: { bonus: "+2", range: "Melee 1",    tier2Damage: "3+S dam",           tier3Damage: "5+S dam, impaled" } },
  { name: "Trample",         type: "attack", category: "attack", system: { bonus: "+0", range: "Melee 1",    tier2Damage: "2+S dam, prone",    tier3Damage: "4+S dam, prone, knockback 3" } },
  // Ranged
  { name: "Spit Acid",       type: "attack", category: "attack", system: { bonus: "+0", range: "Ranged 10",  tier2Damage: "2 acid dam",        tier3Damage: "3 acid dam, burning (d4)" } },
  { name: "Thrown Rock",     type: "attack", category: "attack", system: { bonus: "+0", range: "Ranged 10",  tier2Damage: "2+S dam",           tier3Damage: "4+S dam, prone" } },
  { name: "Poison Breath",   type: "attack", category: "attack", system: { bonus: "+0", range: "Melee 1-3",  tier2Damage: "2 poison dam, cone", tier3Damage: "3 poison dam, cone, poisoned" } },
  { name: "Fire Breath",     type: "attack", category: "attack", system: { bonus: "+0", range: "Melee 1-5",  tier2Damage: "3 fire dam, cone",  tier3Damage: "5 fire dam, cone, burning (d6)" } },
  // Special / Utility
  { name: "Grab",            type: "attack", category: "attack", system: { bonus: "+1", range: "Melee 1",    tier2Damage: "1 dam, grabbed",    tier3Damage: "2 dam, grabbed, restrained" } },
  { name: "Wing Buffet",     type: "attack", category: "attack", system: { bonus: "+0", range: "Melee 1-2",  tier2Damage: "1 dam, knockback 2", tier3Damage: "2 dam, knockback 4, prone" } },
  { name: "Charge",          type: "attack", category: "attack", system: { bonus: "+1", range: "Melee 1",    tier2Damage: "3+S dam",           tier3Damage: "5+S dam, knockback 3, prone" } },
  { name: "Paralyzing Gaze", type: "attack", category: "attack", system: { bonus: "+0", range: "Ranged 5",   tier2Damage: "Slowed",            tier3Damage: "Paralyzed (save ends)" } },
  { name: "Life Drain",      type: "attack", category: "attack", system: { bonus: "+1", range: "Melee 1",    tier2Damage: "2 dam, +2 Stamina to attacker", tier3Damage: "3 dam, +4 Stamina to attacker" } },
  { name: "Web Spit",        type: "attack", category: "attack", system: { bonus: "+0", range: "Ranged 8",   tier2Damage: "Restrained",        tier3Damage: "Restrained, immobilized until freed" } },
];

// ─── Traits ────────────────────────────────────────────────────────────────
// Starter traits (500 XP) from each tree. Full list requires physical rulebook.

const TRAITS = [
  // Alchemy
  { name: "Alchemical Basics",    type: "trait", category: "trait", system: { tree: "Alchemy",       tier: "Starting", cost: 500, prerequisites: "",              description: "<p>You can create basic alchemical items during a rest using the Alchemist's Kit. Roll Mind to determine potency and quantity.</p>" } },
  { name: "Toxicology",           type: "trait", category: "trait", system: { tree: "Alchemy",       tier: "Advanced", cost: 1000, prerequisites: "Alchemical Basics", description: "<p>You can create poisons and antidotes. Poisons crafted by you have a +1 bonus to their effect.</p>" } },
  // Archery
  { name: "Marksman",             type: "trait", category: "trait", system: { tree: "Archery",       tier: "Starting", cost: 500, prerequisites: "",              description: "<p>When making a ranged attack, you can spend 1 Effort after the roll to reroll one die (keep the new result).</p>" } },
  { name: "Quick Nock",           type: "trait", category: "trait", system: { tree: "Archery",       tier: "Advanced", cost: 1000, prerequisites: "Marksman",     description: "<p>You can make a ranged attack as a quick action once per turn.</p>" } },
  // Armor
  { name: "Armored Conditioning", type: "trait", category: "trait", system: { tree: "Armor",         tier: "Starting", cost: 500, prerequisites: "",              description: "<p>Wearing medium or heavy armor does not impose disadvantage on Agility checks or stealth rolls.</p>" } },
  { name: "Shield Expert",        type: "trait", category: "trait", system: { tree: "Armor",         tier: "Starting", cost: 500, prerequisites: "",              description: "<p>When an adjacent ally is attacked, you can interpose your shield as a reaction, adding your shield's AD to their defense for that attack.</p>" } },
  // Bashing
  { name: "Power Strike",         type: "trait", category: "trait", system: { tree: "Bashing",       tier: "Starting", cost: 500, prerequisites: "",              description: "<p>Once per turn when you hit with a bashing weapon, you can push the target up to 2 squares.</p>" } },
  { name: "Concussive Blow",      type: "trait", category: "trait", system: { tree: "Bashing",       tier: "Advanced", cost: 1000, prerequisites: "Power Strike",  description: "<p>On a tier 3 bashing attack, the target is dazed until the end of their next turn.</p>" } },
  // Benefaction
  { name: "Heal",                 type: "trait", category: "trait", system: { tree: "Benefaction",   tier: "Starting", cost: 500, prerequisites: "",              description: "<p>As an action, touch an ally to restore 1d6 + Mind Stamina. Can be used once per rest without spending Effort.</p>" } },
  { name: "Mend",                 type: "trait", category: "trait", system: { tree: "Benefaction",   tier: "Starting", cost: 500, prerequisites: "",              description: "<p>As a quick action, you can stabilize a dying ally (they stop dying and are at 1 Stamina).</p>" } },
  { name: "Greater Heal",         type: "trait", category: "trait", system: { tree: "Benefaction",   tier: "Advanced", cost: 1000, prerequisites: "Heal",         description: "<p>Your Heal restores 2d6 + Mind Stamina and can remove one negative condition.</p>" } },
  // Blacksmithing
  { name: "Field Repairs",        type: "trait", category: "trait", system: { tree: "Blacksmithing", tier: "Starting", cost: 500, prerequisites: "",              description: "<p>During a rest, you can repair damaged armor or weapons. Armor repaired this way restores 5 AD; weapons repaired function normally again.</p>" } },
  { name: "Reinforcement",        type: "trait", category: "trait", system: { tree: "Blacksmithing", tier: "Advanced", cost: 1000, prerequisites: "Field Repairs", description: "<p>You can permanently reinforce a piece of equipment, increasing its max durability or AD by 2.</p>" } },
  // Camping
  { name: "Expert Camp",          type: "trait", category: "trait", system: { tree: "Camping",       tier: "Starting", cost: 500, prerequisites: "",              description: "<p>During a rest, all Crows recover +1 Stamina. You can prepare one additional rest activity for the group.</p>" } },
  { name: "Night Watch",          type: "trait", category: "trait", system: { tree: "Camping",       tier: "Starting", cost: 500, prerequisites: "",              description: "<p>You cannot be surprised during a rest. Party encounters during rest grant you one round of free action before initiative.</p>" } },
  // Chopping
  { name: "Cleave",               type: "trait", category: "trait", system: { tree: "Chopping",      tier: "Starting", cost: 500, prerequisites: "",              description: "<p>On a tier 3 chopping attack, you can hit a second adjacent target for the tier 2 damage of the same attack.</p>" } },
  { name: "Fell the Tree",        type: "trait", category: "trait", system: { tree: "Chopping",      tier: "Advanced", cost: 1000, prerequisites: "Cleave",       description: "<p>Your chopping attacks against large or bigger targets deal +2 damage per tier.</p>" } },
  // Conjuration
  { name: "Summon Familiar",      type: "trait", category: "trait", system: { tree: "Conjuration",   tier: "Starting", cost: 500, prerequisites: "",              description: "<p>You have a magical familiar (small animal). It can carry messages and scout. It has 1 Stamina and reforms at the next rest if slain.</p>" } },
  { name: "Conjure Weapon",       type: "trait", category: "trait", system: { tree: "Conjuration",   tier: "Advanced", cost: 1000, prerequisites: "Summon Familiar", description: "<p>As an action, conjure a magical weapon of any type in hand. It vanishes at end of combat or when dismissed.</p>" } },
  // Elemental
  { name: "Elemental Affinity",   type: "trait", category: "trait", system: { tree: "Elemental",     tier: "Starting", cost: 500, prerequisites: "",              description: "<p>Choose fire, frost, lightning, or acid. Your spells of that element deal +1 damage per die.</p>" } },
  { name: "Elemental Burst",      type: "trait", category: "trait", system: { tree: "Elemental",     tier: "Advanced", cost: 1000, prerequisites: "Elemental Affinity", description: "<p>Once per combat, release an elemental burst: area 2 centered on you, tier 2 effect 2d6 dam of your element.</p>" } },
  // Enchantment
  { name: "Enchant Item",         type: "trait", category: "trait", system: { tree: "Enchantment",   tier: "Starting", cost: 500, prerequisites: "",              description: "<p>During a rest, temporarily enchant a weapon or armor. It gains +1 to attacks or +2 AD until next rest.</p>" } },
  // Illusion
  { name: "Minor Illusion",       type: "trait", category: "trait", system: { tree: "Illusion",      tier: "Starting", cost: 500, prerequisites: "",              description: "<p>Create a small static illusion (fits in a 1×1 square, lasts 1 minute). Concentration required to maintain.</p>" } },
  { name: "Illusory Disguise",    type: "trait", category: "trait", system: { tree: "Illusion",      tier: "Advanced", cost: 1000, prerequisites: "Minor Illusion", description: "<p>Change your apparent appearance for 1 hour. Requires Mind roll to fool those who interact with you closely.</p>" } },
  // Knowledge
  { name: "Lore",                 type: "trait", category: "trait", system: { tree: "Knowledge",     tier: "Starting", cost: 500, prerequisites: "",              description: "<p>Gain expertise in a Knowledge skill (History, Arcana, Nature, Religion, etc.). Once per rest, you can ask the Ref one question about the subject.</p>" } },
  { name: "Tactical Acumen",      type: "trait", category: "trait", system: { tree: "Knowledge",     tier: "Advanced", cost: 1000, prerequisites: "Lore",         description: "<p>Once per combat, designate a target. All allies get +1 to attacks against it until end of your next turn.</p>" } },
  // Leverage
  { name: "Feint",                type: "trait", category: "trait", system: { tree: "Leverage",      tier: "Starting", cost: 500, prerequisites: "",              description: "<p>As a quick action, feint against an adjacent enemy. On success (Agility vs Mind), your next attack against them this turn gets +2.</p>" } },
  // Necromancy
  { name: "Speak with Dead",      type: "trait", category: "trait", system: { tree: "Necromancy",    tier: "Starting", cost: 500, prerequisites: "",              description: "<p>Touch a corpse to ask it up to 3 questions. It knows only what it knew in life. Usable once per corpse.</p>" } },
  { name: "Raise Undead",         type: "trait", category: "trait", system: { tree: "Necromancy",    tier: "Advanced", cost: 1000, prerequisites: "Speak with Dead", description: "<p>Raise a humanoid corpse as a skeleton or zombie under your command. Max 1 at a time. Lasts until destroyed or dismissed.</p>" } },
  // Pets
  { name: "Animal Bond",          type: "trait", category: "trait", system: { tree: "Pets",          tier: "Starting", cost: 500, prerequisites: "",              description: "<p>You have a loyal animal companion (medium size or smaller). It acts on your turn and obeys simple commands.</p>" } },
  // Reputation
  { name: "Known Name",           type: "trait", category: "trait", system: { tree: "Reputation",    tier: "Starting", cost: 500, prerequisites: "",              description: "<p>Your reputation precedes you. NPCs aware of your deeds have an improved starting attitude toward you.</p>" } },
  // Slashing
  { name: "Disengage",            type: "trait", category: "trait", system: { tree: "Slashing",      tier: "Starting", cost: 500, prerequisites: "",              description: "<p>When you hit with a slashing attack, you can move up to 2 squares without provoking opportunity attacks as part of the same action.</p>" } },
  { name: "Bleed",                type: "trait", category: "trait", system: { tree: "Slashing",      tier: "Advanced", cost: 1000, prerequisites: "Disengage",    description: "<p>On a tier 3 slashing attack, the target bleeds: they take 1d4 damage at the start of each of their turns until they receive healing.</p>" } },
  // Stabbing
  { name: "Brutal Thrust",        type: "trait", category: "trait", system: { tree: "Stabbing",      tier: "Starting", cost: 500, prerequisites: "",              description: "<p>When you hit a target that hasn't acted yet this round with a stabbing weapon, deal +1d4 damage.</p>" } },
  { name: "Vitals Strike",        type: "trait", category: "trait", system: { tree: "Stabbing",      tier: "Advanced", cost: 1000, prerequisites: "Brutal Thrust", description: "<p>Once per combat, on a tier 3 stabbing attack, deal maximum damage instead of rolling.</p>" } },
  // Stealth / Thievery
  { name: "Sneak",                type: "trait", category: "trait", system: { tree: "Thievery",      tier: "Starting", cost: 500, prerequisites: "",              description: "<p>When you attack from hidden, deal +1d6 damage on a hit. You can attempt to hide as a quick action if obscured.</p>" } },
  { name: "Pickpocket",           type: "trait", category: "trait", system: { tree: "Thievery",      tier: "Starting", cost: 500, prerequisites: "",              description: "<p>As an action, make an Agility check to steal a small item from someone who isn't watching you closely.</p>" } },
  { name: "Lockpicking",          type: "trait", category: "trait", system: { tree: "Thievery",      tier: "Advanced", cost: 1000, prerequisites: "Pickpocket",   description: "<p>Open locks with lockpicks. Standard locks open automatically; complex locks require a Agility roll.</p>" } },
  // Travel
  { name: "Wayfinder",            type: "trait", category: "trait", system: { tree: "Travel",        tier: "Starting", cost: 500, prerequisites: "",              description: "<p>The group never gets lost in wilderness. You reduce travel time to known destinations by 20%.</p>" } },
  { name: "Hard March",           type: "trait", category: "trait", system: { tree: "Travel",        tier: "Advanced", cost: 1000, prerequisites: "Wayfinder",    description: "<p>The group can travel an extra hex per travel roll without risk of an encounter check penalty.</p>" } },
  // Unarmed
  { name: "Iron Fist",            type: "trait", category: "trait", system: { tree: "Unarmed",       tier: "Starting", cost: 500,  prerequisites: "",                  description: "<p>Your unarmed attacks deal 1+S damage (T2) or 3+S damage (T3) and count as a weapon for all purposes.</p>" } },
  { name: "Grapple Master",       type: "trait", category: "trait", system: { tree: "Unarmed",       tier: "Advanced", cost: 1000, prerequisites: "Iron Fist",        description: "<p>You have advantage on checks to initiate, maintain, or escape grapples. Grabbed targets you hold take +1 damage from all sources.</p>" } },
  { name: "Crushing Hold",        type: "trait", category: "trait", system: { tree: "Unarmed",       tier: "Expert",   cost: 1500, prerequisites: "Grapple Master",   description: "<p>Creatures you have grabbed take 1d6 damage at the start of their turn. You can move at half speed while maintaining a grapple.</p>" } },

  // ─── Expert & Master tiers for existing trees ───────────────────────────

  // Alchemy Expert/Master
  { name: "Master Distiller",     type: "trait", category: "trait", system: { tree: "Alchemy",       tier: "Expert",   cost: 1500, prerequisites: "Toxicology",        description: "<p>Your alchemical creations last twice as long and have double the effect. You can create Tier 2 items (healing potions, bombs) without rolling.</p>" } },
  { name: "Transmutation",        type: "trait", category: "trait", system: { tree: "Alchemy",       tier: "Master",   cost: 2500, prerequisites: "Master Distiller",  description: "<p>During a rest, transmute one material into another of similar value. Create extraordinary alchemical items from rare reagents.</p>" } },

  // Archery Expert/Master
  { name: "Pinning Shot",         type: "trait", category: "trait", system: { tree: "Archery",       tier: "Expert",   cost: 1500, prerequisites: "Quick Nock",        description: "<p>On a tier 3 ranged attack, the target is immobilized (save ends) as the arrow pins them to the ground or a wall.</p>" } },
  { name: "Deadeye",              type: "trait", category: "trait", system: { tree: "Archery",       tier: "Master",   cost: 2500, prerequisites: "Pinning Shot",      description: "<p>Your ranged attacks are never disrupted by cover or concealment. Once per combat, treat any tier roll as tier 3 on a ranged attack.</p>" } },

  // Armor Expert/Master
  { name: "Fortress Stance",      type: "trait", category: "trait", system: { tree: "Armor",         tier: "Expert",   cost: 1500, prerequisites: "Armored Conditioning", description: "<p>As a quick action, plant your feet. Until you move, all attacks against you have bane and you cannot be pushed or knocked prone.</p>" } },
  { name: "Impenetrable",         type: "trait", category: "trait", system: { tree: "Armor",         tier: "Master",   cost: 2500, prerequisites: "Fortress Stance",   description: "<p>Reduce all damage you take by 2 (min 1). Critical strikes (tier 3 against you) deal normal damage instead of bonus damage.</p>" } },

  // Bashing Expert/Master
  { name: "Knockdown Mastery",    type: "trait", category: "trait", system: { tree: "Bashing",       tier: "Expert",   cost: 1500, prerequisites: "Concussive Blow",   description: "<p>Your bashing attacks always knock targets prone on a tier 2 or higher result. Knocked prone creatures provoke opportunity attacks when they stand.</p>" } },
  { name: "Shattering Blow",      type: "trait", category: "trait", system: { tree: "Bashing",       tier: "Master",   cost: 2500, prerequisites: "Knockdown Mastery", description: "<p>Once per combat, a tier 3 bashing attack destroys a shield, breaks a weapon, or reduces armor by 5 AD permanently.</p>" } },

  // Benefaction Expert/Master
  { name: "Group Heal",           type: "trait", category: "trait", system: { tree: "Benefaction",   tier: "Expert",   cost: 1500, prerequisites: "Greater Heal",      description: "<p>Your Heal action can target all allies in range 3. Each heals 1d6 + Mind Stamina. Usable once per rest without Effort.</p>" } },
  { name: "Miracle",              type: "trait", category: "trait", system: { tree: "Benefaction",   tier: "Master",   cost: 2500, prerequisites: "Group Heal",        description: "<p>Once per session, perform a miracle: remove all wounds from one creature, cure all conditions, or restore a dying creature to full Stamina.</p>" } },

  // Blacksmithing Expert/Master
  { name: "Master Craft",         type: "trait", category: "trait", system: { tree: "Blacksmithing", tier: "Expert",   cost: 1500, prerequisites: "Reinforcement",     description: "<p>During a rest with the right materials, craft a standard item (weapon or armor) of any type. It has +1 to attacks or +3 AD compared to base.</p>" } },
  { name: "Legendary Smith",      type: "trait", category: "trait", system: { tree: "Blacksmithing", tier: "Master",   cost: 2500, prerequisites: "Master Craft",      description: "<p>Craft legendary weapons or armor over multiple rests. Legendary gear has unique properties (see Ref). Your repairs restore 10 AD instead of 5.</p>" } },

  // Camping Expert/Master
  { name: "Perfect Camp",         type: "trait", category: "trait", system: { tree: "Camping",       tier: "Expert",   cost: 1500, prerequisites: "Night Watch",       description: "<p>Your camp is supernaturally restorative. All Crows recover +2 Stamina during rest. Encounter checks during rest are made with bane.</p>" } },
  { name: "Sanctuary",            type: "trait", category: "trait", system: { tree: "Camping",       tier: "Master",   cost: 2500, prerequisites: "Perfect Camp",      description: "<p>Once per session, declare a campsite a Sanctuary. No random encounters occur here. Resting here removes one miasma effect from each crow.</p>" } },

  // Chopping Expert/Master
  { name: "Executioner",          type: "trait", category: "trait", system: { tree: "Chopping",      tier: "Expert",   cost: 1500, prerequisites: "Fell the Tree",     description: "<p>Your chopping attacks against wounded targets (a wound slot filled) deal double the tier 2 bonus damage.</p>" } },
  { name: "Reaping Blow",         type: "trait", category: "trait", system: { tree: "Chopping",      tier: "Master",   cost: 2500, prerequisites: "Executioner",       description: "<p>On a tier 3 chopping attack, you may make a free attack against a second adjacent target. This cannot trigger further free attacks.</p>" } },

  // Conjuration Expert/Master
  { name: "Summon Warrior",       type: "trait", category: "trait", system: { tree: "Conjuration",   tier: "Expert",   cost: 1500, prerequisites: "Conjure Weapon",    description: "<p>Summon a spectral warrior to fight alongside you. It acts on your turn and uses your characteristics. ST: 2×Mind. Lasts until destroyed or rest.</p>" } },
  { name: "Greater Conjuration",  type: "trait", category: "trait", system: { tree: "Conjuration",   tier: "Master",   cost: 2500, prerequisites: "Summon Warrior",    description: "<p>Your conjured beings last indefinitely (not just one combat). You can have two conjured beings at once and give them complex instructions.</p>" } },

  // Elemental Expert/Master
  { name: "Elemental Mastery",    type: "trait", category: "trait", system: { tree: "Elemental",     tier: "Expert",   cost: 1500, prerequisites: "Elemental Burst",   description: "<p>Your chosen element: enemies damaged by it have vulnerability to it until end of their next turn. Your burst recharges on a DT.</p>" } },
  { name: "Avatar of the Element",type: "trait", category: "trait", system: { tree: "Elemental",     tier: "Master",   cost: 2500, prerequisites: "Elemental Mastery", description: "<p>Gain immunity to your chosen element. Once per session, transform for 1 minute: fly, deal element damage on all melee attacks, and deal +2d6 elemental damage on all hits.</p>" } },

  // Illusion Expert/Master
  { name: "Perfect Illusion",     type: "trait", category: "trait", system: { tree: "Illusion",      tier: "Expert",   cost: 1500, prerequisites: "Illusory Disguise", description: "<p>Create a full-scale illusion (10×10 area) with sound, smell, and motion. Lasts 10 minutes without concentration.</p>" } },
  { name: "Master of Deception",  type: "trait", category: "trait", system: { tree: "Illusion",      tier: "Master",   cost: 2500, prerequisites: "Perfect Illusion",  description: "<p>Your illusions are indistinguishable without magical inspection. Once per session, make a creature believe an illusion is completely real for 24 hours.</p>" } },

  // Knowledge Expert/Master
  { name: "Encyclopedic Memory",  type: "trait", category: "trait", system: { tree: "Knowledge",     tier: "Expert",   cost: 1500, prerequisites: "Tactical Acumen",   description: "<p>You have expertise in all Knowledge skills. When you study a monster or location for 1 minute, the Ref must answer 2 questions about it truthfully.</p>" } },
  { name: "Master Strategist",    type: "trait", category: "trait", system: { tree: "Knowledge",     tier: "Master",   cost: 2500, prerequisites: "Encyclopedic Memory",description: "<p>Once per combat, declare a strategy. All allies gain edge on attacks against your designated primary target, and +1 to defenses against designated threats.</p>" } },

  // Necromancy Expert/Master
  { name: "Army of Bone",         type: "trait", category: "trait", system: { tree: "Necromancy",    tier: "Expert",   cost: 1500, prerequisites: "Raise Undead",      description: "<p>You can control up to Mind undead at once. Your undead last indefinitely and follow complex orders. Mindless undead obey instantly.</p>" } },
  { name: "Lich's Art",           type: "trait", category: "trait", system: { tree: "Necromancy",    tier: "Master",   cost: 2500, prerequisites: "Army of Bone",      description: "<p>You understand the secret of deathlessness. Once per session, when you would die, your soul transfers to a prepared vessel. This destroys the vessel permanently.</p>" } },

  // Slashing Expert/Master
  { name: "Flurry",               type: "trait", category: "trait", system: { tree: "Slashing",      tier: "Expert",   cost: 1500, prerequisites: "Bleed",             description: "<p>Once per turn, when you use Disengage after a hit, make a free light attack (tier 1 damage on hit) against the same target.</p>" } },
  { name: "Death by a Thousand Cuts", type: "trait", category: "trait", system: { tree: "Slashing", tier: "Master",   cost: 2500, prerequisites: "Flurry",            description: "<p>Your Bleed effect stacks. A target can have multiple Bleed instances, each dealing its damage separately. Bleed instances don't expire until healed.</p>" } },

  // Stabbing Expert/Master
  { name: "Assassin's Strike",    type: "trait", category: "trait", system: { tree: "Stabbing",      tier: "Expert",   cost: 1500, prerequisites: "Vitals Strike",     description: "<p>Once per combat, your Brutal Thrust deals +2d6 damage instead of +1d4. If the target was unaware of you, they must roll Strength or be incapacitated for 1 round.</p>" } },
  { name: "One Strike, One Kill", type: "trait", category: "trait", system: { tree: "Stabbing",      tier: "Master",   cost: 2500, prerequisites: "Assassin's Strike", description: "<p>Your stabbing attacks ignore all armor and damage reduction. A tier 3 stabbing attack against a surprised target deals triple damage.</p>" } },

  // Thievery Expert/Master
  { name: "Shadow Walk",          type: "trait", category: "trait", system: { tree: "Thievery",      tier: "Expert",   cost: 1500, prerequisites: "Lockpicking",       description: "<p>You can hide even while observed if there is any shadow nearby. Moving while hidden costs no extra action. You cannot be tracked in wilderness.</p>" } },
  { name: "Phantom",              type: "trait", category: "trait", system: { tree: "Thievery",      tier: "Master",   cost: 2500, prerequisites: "Shadow Walk",       description: "<p>Once per session, become completely invisible for 1 minute. You can pass through locks and thin barriers as if they weren't there while invisible.</p>" } },

  // Travel Expert/Master
  { name: "Terrain Mastery",      type: "trait", category: "trait", system: { tree: "Travel",        tier: "Expert",   cost: 1500, prerequisites: "Hard March",        description: "<p>Difficult terrain doesn't slow the group during travel tasks. Encounter checks in wilderness are made with bane when you are leading travel.</p>" } },
  { name: "Pathfinder",           type: "trait", category: "trait", system: { tree: "Travel",        tier: "Master",   cost: 2500, prerequisites: "Terrain Mastery",   description: "<p>The group can travel through any terrain at full speed. Once per session, find a hidden path that shortens a known journey by half.</p>" } },

  // Leverage Expert/Master
  { name: "Opportunist",          type: "trait", category: "trait", system: { tree: "Leverage",      tier: "Advanced", cost: 1000, prerequisites: "Feint",             description: "<p>Whenever an enemy misses you with an attack, you may immediately make a free light attack (tier 1 damage) against them as a reaction.</p>" } },
  { name: "Master Manipulator",   type: "trait", category: "trait", system: { tree: "Leverage",      tier: "Expert",   cost: 1500, prerequisites: "Opportunist",       description: "<p>As an action, you can force any enemy who can hear and understand you to make a Mind check or they cannot attack you on their next turn.</p>" } },

  // Pets Expert/Master
  { name: "Bestial Training",     type: "trait", category: "trait", system: { tree: "Pets",          tier: "Advanced", cost: 1000, prerequisites: "Animal Bond",       description: "<p>Your companion can attack as a quick action on your turn. It gains +1 to all attack rolls and damage.</p>" } },
  { name: "Apex Predator",        type: "trait", category: "trait", system: { tree: "Pets",          tier: "Expert",   cost: 1500, prerequisites: "Bestial Training",  description: "<p>Your animal companion's stamina increases to 3×Strength. It can flank enemies to give you edge and counts as a large threat to enemies.</p>" } },

  // Reputation Expert/Master
  { name: "Renowned",             type: "trait", category: "trait", system: { tree: "Reputation",    tier: "Advanced", cost: 1000, prerequisites: "Known Name",        description: "<p>Enemies who know your name must roll Mind (difficulty 10) or be frightened of you at the start of combat.</p>" } },
  { name: "Legend",               type: "trait", category: "trait", system: { tree: "Reputation",    tier: "Expert",   cost: 1500, prerequisites: "Renowned",          description: "<p>Once per session, invoke your legend: all enemies make a morale check and all allies gain +1 to attacks for the rest of combat. NPCs who know your name start friendly.</p>" } },

  // Enchantment Expert/Master
  { name: "Persistent Enchantment", type: "trait", category: "trait", system: { tree: "Enchantment", tier: "Advanced", cost: 1000, prerequisites: "Enchant Item",     description: "<p>Your enchantments last until the next rest of your choice — they don't expire automatically. You can maintain one enchantment per Mind point.</p>" } },
  { name: "True Enchantment",     type: "trait", category: "trait", system: { tree: "Enchantment",   tier: "Expert",   cost: 1500, prerequisites: "Persistent Enchantment", description: "<p>Permanently enchant one item per session with a unique magical property (see Ref for possibilities). The enchantment cannot be removed without destroying the item.</p>" } },
  { name: "Grand Enchanter",      type: "trait", category: "trait", system: { tree: "Enchantment",   tier: "Master",   cost: 2500, prerequisites: "True Enchantment",  description: "<p>Create artifacts — items with legendary properties that may have their own consciousness or powers. Each takes a full adventure to craft with rare materials.</p>" } },

  // Conjuration Expert/Master
  { name: "Planar Binding",       type: "trait", category: "trait", system: { tree: "Conjuration",   tier: "Master",   cost: 2500, prerequisites: "Greater Conjuration",description: "<p>Summon and bind a creature from another plane of existence. It serves you loyally for one task. After completing the task, it returns home.</p>" } },
  { name: "Alteration: Shift Form", type: "trait", category: "trait", system: { tree: "Alteration",  tier: "Starting", cost: 500, prerequisites: "",                   description: "<p>As an action, alter a minor physical feature (eye color, hair, skin, height within 20%). Lasts until you change it again.</p>" } },
  { name: "Alteration: Polymorph",type: "trait", category: "trait", system: { tree: "Alteration",    tier: "Advanced", cost: 1000, prerequisites: "Alteration: Shift Form", description: "<p>As an action, transform yourself or a willing target into a medium or smaller creature for up to 1 hour. The form has that creature's physical stats but your mental stats.</p>" } },
  { name: "Alteration: True Polymorph", type: "trait", category: "trait", system: { tree: "Alteration", tier: "Master", cost: 2500, prerequisites: "Alteration: Polymorph", description: "<p>Permanently transform yourself or another creature into any form. The transformation is complete — the original form is lost unless you maintain concentration or choose to end it.</p>" } },
];

// ─── Combined export ───────────────────────────────────────────────────────

export const LIBRARY_ITEMS = [
  ...WEAPONS.map(i => ({ ...i, id: `weapon-${i.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}` })),
  ...ARMOR.map(i  => ({ ...i, id: `armor-${i.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}`  })),
  ...GEAR.map(i   => ({ ...i, id: `gear-${i.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}`   })),
  ...ATTACKS.map(i => ({ ...i, id: `attack-${i.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}` })),
  ...TRAITS.map(i  => ({ ...i, id: `trait-${i.system.tree.toLowerCase()}-${i.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}` })),
];

export const LIBRARY_CATEGORIES = [
  { key: "all",        label: "All" },
  { key: "weapon",     label: "Weapons" },
  { key: "armor",      label: "Armor" },
  { key: "consumable", label: "Consumables" },
  { key: "gear",       label: "Gear" },
  { key: "attack",     label: "Monster Attacks" },
  { key: "trait",      label: "Traits" },
];
