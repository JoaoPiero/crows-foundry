/** Append checks as the Playtest 3 update grows. Bump an entry's revision when its advice changes. */
export const WORLD_CHECKLIST = {
  title: "Before play: existing worlds",
  subtitle: "Playtest 3 conversion — characters, equipment, travel & villages",
  introduction: "Before continuing an existing game, review these with your Ref. This list will grow as more Playtest 3 changes are implemented.",
  entries: [
    {
      id: "effort-training", revision: 1, audience: "all", title: "Check permanent expertise training",
      text: "Old expertises stay trained even if their uses were exhausted. Check your training against your character. If an old expertise came only from a Lore Book, record it as temporary training instead."
    },
    {
      id: "effort-pool", revision: 1, audience: "all", title: "Review current and maximum Effort",
      text: "Migrated Crows start with full Effort; loading the world does not mean they rested. Agree on the current amount with the Ref. Base maximum: 2; 3 at 1,250 TXP; 4 at 5,000; 5 at 30,000. Add permanent bonuses in Effort → Manage."
    },
    {
      id: "effort-grants", revision: 1, audience: "all", title: "Record active temporary grants",
      text: "In Effort → Manage, add remaining Good Night’s Rest, Lore Book, or Mind Gift Effort. Choose the expertise restriction for a Lore Book; that grant also supplies temporary training. Remove expired grants. Existing items and spells do not add these automatically."
    },
    {
      id: "effort-companions", revision: 1, audience: "all", title: "Check pets and NPCs you control",
      text: "NPC Effort starts at 0. Set current and maximum Effort from the creature’s rules and traits, including pet bonuses. Its expertise list records training; adding an expertise does not add Effort."
    },
    {
      id: "effort-old-rolls", revision: 1, audience: "all", title: "Settle unfinished rolls with the Ref",
      text: "Older roll cards cannot spend or refund shared Effort. Resolve any pending result or uncertain resource change with the Ref before continuing. Use new cards for new tests; do not repeat damage or effects already applied."
    },
    {
      id: "encounter-direction", revision: 1, audience: "all", title: "Use the new encounter direction",
      text: "Encounter checks now trigger on 1d10 at or below EN; a 1 is immediate. Higher EN means more danger. Review old notes, macros, and effects that raise or lower EN."
    },
    {
      id: "magic-wearables", revision: 1, audience: "all", title: "Review shared magic item slots",
      text: "Wearable accessories share three magic item slots; the sheet can record a different allowance agreed with the Ref. Old body-slot items and overflow are retained. Check items marked for review and custom Wearable settings. Magic armor follows armor rules. Wearing more than the allowance prevents rest and causes 1d6 wounds at each DT end; the Ref applies the wounds. Mind Protection, Strong Back, and Fast Feet affect resistance rolls, not this allowance."
    },
    {
      id: "spell-ranks", revision: 1, audience: "all", title: "Check spellbook rank and casting follow-ups",
      text: "Review ranks and usage pools on existing books. Imported metadata or an exact rank marker can supply the rank; set Spell rank on a custom or edited book when needed. Chaos is 1d10 + rank, with backlash at 8+. Settle Effort and any lower-result choice first. Book usage and duration dice remain separate. Compendium reimports do not replace books already carried by actors or scene tokens."
    },
    {
      id: "character-content", revision: 1, audience: "all", title: "Review the content your character uses",
      text: "Check old traits, spellbooks, equipment and companions against the current packet. A previously created Noble may need Magic Lore training checked manually. Before a bow attack, put matching ammunition in a belt slot and update its count manually. Wound Closure has conflicting printed ranks across the v3 core and dungeon cards; choose the intended version with the Ref. Reimporting does not replace your carried copies."
    },
    {
      id: "encounter-timer", revision: 1, audience: "gm", title: "Review the dungeon timer’s EN",
      text: "Old timer presets 9/8/7 become 3/4/5. Use 3 normally, 4 for a crowded dungeon or one left in chaos, and 5 for both. Other saved thresholds convert to 11 minus the old EN, minimum 1. Review custom rulings and pending turn resolutions before using Check EN or End Turn."
    },
    {
      id: "encounter-travel", revision: 1, audience: "gm", title: "Review an ongoing travel day",
      text: "Travel and rest start at EN 2/4/6 for slow/normal/fast pace. Active days convert untouched defaults; custom totals preserve their old chance where possible and recorded EN modifiers reverse sign. Review totals against v3 role outcomes. Make two daytime checks and one when resting outdoors, counting any checks already resolved. Completed days and old check results remain historical records."
    },
    {
      id: "effort-scene-tokens", revision: 2, audience: "gm", title: "Check existing scene tokens too",
      text: "Review unlinked Crow and NPC tokens on scenes you will use. They can have their own resources, training and embedded equipment. Wearable conversion includes unlinked tokens on every scene, but correcting an Actor-directory entry does not otherwise correct those copies. Check converted slots and any flagged items after reloading."
    },
    {
      id: "village-cycle", revision: 1, audience: "gm", title: "Review the village calendar and pending work",
      text: "Village cycles now last 20 days. Existing cycle/day counters, pending levels, and ready-cycle dates are kept. Agree the current date and pending completion dates with the group; no fictional time is converted automatically. Founding and paid upgrades take effect at the start of the next cycle. Review old service, stock, and price notes against the Playtest 3 Character booklet."
    },
    {
      id: "travel-tasks-rest", revision: 1, audience: "gm", title: "Review travel tasks and rest timing",
      text: "Travel normally uses one guide and one scout; supporters and trackers have no limit. Scout for Places allows a second scout with a different task, assigned by the Ref. Keep old outcomes and agree new safe or risky choices before rolling. Review exhaustion wounds and rest activities against v3. Starting rest ends the DT without the usual end-turn encounter check; handle the rest check and timing separately."
    },
    {
      id: "import-playtest3", revision: 2, audience: "gm", title: "Refresh compendiums and character creation",
      text: "Import the Playtest 3 packet with the updated importer. Review conflicting definitions and preserved creatures before saving; Force overwrite replaces selected imported data. Enable Update character-creation content after resolving its dependencies. Enchanted loot now has enchantment suffixes; check older, locally edited entries preserved under their original names. Review obsolete v2 entries too. Check table warnings, including the missing printed Miasma-Touched Humans result 29."
    },
    {
      id: "effort-existing-content", revision: 4, audience: "gm", title: "Review older item and trait copies",
      text: "Check your group's old traits, spellbooks, equipment, pets and NPCs against the current PDFs. Review changed names and references to expertise uses. Greater Animal Form BooK now imports as a rank-3 spellbook; older misclassified or renamed copies remain for review. Reimporting compendiums does not update copies on actors or scenes, delete obsolete entries, or resolve conflicting source rules. Combat order, NPC equipment reconstruction and economic operations remain manual."
    }
  ]
};

export function checklistEntries(isGM) {
  return WORLD_CHECKLIST.entries.filter(entry => isGM || entry.audience === "all");
}

export function checklistRevision(isGM = true) {
  return checklistEntries(isGM).map(entry => `${entry.id}:${entry.revision}`).join("|");
}

/** Called by the active Ref when a new checklist first reaches a world. */
export function hasExistingWorldContent(world) {
  return [world.actors, world.scenes, world.items, world.journal, world.messages].some(collection => collection?.size > 0)
    || world.users?.some(user => user.getFlag("fvtt-crows-system", "setupGuideSeen")) === true;
}

/** Keep the change notes and in-game advice identical. */
export function checklistMarkdown() {
  return `### ${WORLD_CHECKLIST.title}\n\n${WORLD_CHECKLIST.introduction}\n\n`
    + ["all", "gm"].map(audience => `**${audience === "all" ? "Players and Refs" : "Refs also check"}**\n\n`
      + WORLD_CHECKLIST.entries.filter(entry => entry.audience === audience)
        .map(entry => `- [ ] **${entry.title}.** ${entry.text}`).join("\n")).join("\n\n");
}
