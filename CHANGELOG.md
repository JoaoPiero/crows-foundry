# Changelog

## 0.3.0 — prepared

First release for the third playtest packet (Playtest 3).

- Integrate Crow Effort into the header beside Stamina, with matching Manage buttons for Effort and AD and a labelled Rest button beneath the portrait. Show temporary sources and their expertise restrictions in a compact header row, and wrap the resource cards into two rows at larger text sizes.
- Integrate NPC Effort into the sidebar resources with matching Effort/AD Manage buttons and Rest beneath the portrait. Replace the separate Effort instructions with compact temporary-source labels, including custom expertise restrictions and zero-point grants.
- Rebuild Manage Effort with a separate temporary-source list: add several grants, edit their names, remaining points and expertise restrictions, or remove them before saving. Cancel discards the draft. Replace long rules explanations with a Rules Booklet reference, and keep controls and validation errors readable on the dark background.
- Expand Rest to refill Stamina, recover normal Effort outside Miasma, expire temporary grants, clear player-selected wound slots, and recharge selected carried equipment marked Rest. Offer optional Cruelty clearing outside Miasma, with a recovery preview and book references. Keep rations, activities, special bonuses and ongoing effects manual; add new Good Night’s Rest Effort through Manage after resting. Preserve the excess-wearable warning and readable controls at larger text sizes.
- Travel guidance now follows v3 safe/risky tasks and role limits, Minor Treasures references, POI timing, and rest/exhaustion rules. Existing assignments, notes, checks and journals are retained; task consequences and rest eligibility remain manual.
- Magic wearables now share three slots, with an editable allowance and visible overflow. Old body locations convert without dropping items, including unlinked scene tokens. Excess wearables warn that rest is unavailable and 1d6 wounds are due each DT; the Ref applies consequences. Armor remains separate.
- Correct Chaos to 1d10 + spell rank, with backlash at 8+. Imported and custom ranks stay distinct from unknown ranks; old no-argument Chaos macros prompt. Casting reminders follow Effort changes and explain manual lower-result choices, separate book usage and duration dice.
- Village calendars accept days 1–20 without rewriting existing dates or pending upgrades. Update trade, crafting, event and Crypt guidance while preserving custom records and prices.
- Recognize Playtest 3 treasure-table names alongside older aliases, preferring the requested title when both editions coexist. Noble backgrounds now map the printed Magical Lore spelling to supported Magic Lore training; unknown starting expertise names are rejected instead of silently disappearing.
- **Existing-world PDF imports:** differences in NPC naming will likely leave a few orphaned NPC entries in the Bestiary compendium after importing the Playtest 3 PDFs. Older entries are not removed automatically. Compare the old and new entries and remove obsolete copies manually, keeping any customized versions you still use.
- Restore Foundry's Defeated status so tracker toggles can resolve their configured effect. Complete Weakened, Prone and Unconscious reminders; conditions and combat phases remain manually adjudicated.

- Encounter checks now use Playtest 3: 1d10 at or below EN, with 1 triggering an immediate encounter. The dungeon timer’s Check EN and End Turn share the same roller and outcome rendering as travel/rest checks.
- Dungeon EN defaults to 3, with presets 4 for crowded or chaotic and 5 for both, plus a custom EN control. Travel/rest pace defaults are 2/4/6. The travel helper tracks two daytime checks and one outdoor-rest check; extra checks and Ref overrides remain available.
- Convert old timer settings and active travel ENs once, preserving resolved checks and completed-day history. The Before Play popup includes EN conversion advice. EN cannot fall below 1; values above 10 remain valid for tracking modifiers.

- Add a Before Play checklist for existing worlds, available in Settings to players and Refs. Dismissal is personal; updated advice appears again. New empty worlds keep the setup welcome.
- Begin the Playtest 3 update with shared Effort: expertise training checkboxes, a shared Crow/NPC resource, coordinated chat spending and Ref refunds, temporary grants, and recovery through Rest.
- Existing Crow training migrates without losing depleted expertises; initial Effort follows the v3 level table. New Crows start at 2/2. Review migrated resource amounts before play. Level-ups, NPC/pet bonuses, spell durations, and crafting remain manual.
- Roll cards from before this update cannot spend/refund the new resource; newer cards retain the exact Effort source for review and undo. Rest or manual edits prevent stale refunds.

Pair with Crows PDF Importer v0.3.0 for Playtest 3 and Miasma Effects table imports.

- Miasma effect cards persist application status across reloads and coordinate competing clients. Interrupted actions require Ref review; older untracked effect cards ask you to check the sheet and add manually.
- Miasma effect chat buttons use readable text and backgrounds in their normal, hovered, and disabled states, including existing saved cards.
- Miasma resistance rolls now offer expertise. Greed gold bonuses round down, and the end-of-turn checklist includes Blessed, Vulnerable, and knocked-out NPCs waking up.
- Actor/item names and trait metadata are escaped in damage, loot, trait, and backpack cards and related dialogs.
- Travel socket traffic no longer reaches the loot action handler.

- **Miasma Effects text is no longer bundled.** Effect rolls read the Miasma Effects table imported from your Rules Book. Without it, the card shows the roll total and points to Rules Book p. 28.
- Armor follows the one-suit rule: only one suit counts toward AD, and only from backpack slots. Wearing a suit takes off any other; a second suit you pick up arrives stowed. Worlds where several suits were marked Worn count the one in the lowest backpack slot.
- Weapons with AD (such as Parry) are treated as hand-held defenses, so they can be equipped in hand slots and contribute AD alongside a worn armor suit.
- Moving a Crow's weapon into either hand automatically equips it; moving it elsewhere stows it. Weapons dropped or transferred onto a Crow follow the same rule.
- Piercing damage ("P dam") is labelled on roll cards, and its damage dialog starts with armor and temporary AD unchecked.
- Damage written with dice ("2d6 dam") is no longer applied as a flat number; roll it and enter the total.
- The legacy content builder imports NPC tokens at rules sizes (Large 2×2, Huge 3×3, Holy Shit! 4×4).

<!-- world-checklist:start -->
### Before play: existing worlds

Before continuing an existing game, review these with your Ref. This list will grow as more Playtest 3 changes are implemented.

**Players and Refs**

- [ ] **Check permanent expertise training.** Old expertises stay trained even if their uses were exhausted. Check your training against your character. If an old expertise came only from a Lore Book, record it as temporary training instead.
- [ ] **Review current and maximum Effort.** Migrated Crows start with full Effort; loading the world does not mean they rested. Agree on the current amount with the Ref. Base maximum: 2; 3 at 1,250 TXP; 4 at 5,000; 5 at 30,000. Add permanent bonuses in Effort → Manage.
- [ ] **Record active temporary grants.** In Effort → Manage, add remaining Good Night’s Rest, Lore Book, or Mind Gift Effort. Choose the expertise restriction for a Lore Book; that grant also supplies temporary training. Remove expired grants. Existing items and spells do not add these automatically.
- [ ] **Check pets and NPCs you control.** NPC Effort starts at 0. Set current and maximum Effort from the creature’s rules and traits, including pet bonuses. Its expertise list records training; adding an expertise does not add Effort.
- [ ] **Settle unfinished rolls with the Ref.** Older roll cards cannot spend or refund shared Effort. Resolve any pending result or uncertain resource change with the Ref before continuing. Use new cards for new tests; do not repeat damage or effects already applied.
- [ ] **Use the new encounter direction.** Encounter checks now trigger on 1d10 at or below EN; a 1 is immediate. Higher EN means more danger. Review old notes, macros, and effects that raise or lower EN.
- [ ] **Review shared magic item slots.** Wearable accessories share three magic item slots; the sheet can record a different allowance agreed with the Ref. Old body-slot items and overflow are retained. Check items marked for review and custom Wearable settings. Magic armor follows armor rules. Wearing more than the allowance prevents rest and causes 1d6 wounds at each DT end; the Ref applies the wounds. Mind Protection, Strong Back, and Fast Feet affect resistance rolls, not this allowance.
- [ ] **Check spellbook rank and casting follow-ups.** Review ranks and usage pools on existing books. Imported metadata or an exact rank marker can supply the rank; set Spell rank on a custom or edited book when needed. Chaos is 1d10 + rank, with backlash at 8+. Settle Effort and any lower-result choice first. Book usage and duration dice remain separate. Compendium reimports do not replace books already carried by actors or scene tokens.
- [ ] **Review the content your character uses.** Check old traits, spellbooks, equipment and companions against the current packet. A previously created Noble may need Magic Lore training checked manually. Before a bow attack, put matching ammunition in a belt slot and update its count manually. Wound Closure has conflicting printed ranks across the v3 core and dungeon cards; choose the intended version with the Ref. Reimporting does not replace your carried copies.

**Refs also check**

- [ ] **Review the dungeon timer’s EN.** Old timer presets 9/8/7 become 3/4/5. Use 3 normally, 4 for a crowded dungeon or one left in chaos, and 5 for both. Other saved thresholds convert to 11 minus the old EN, minimum 1. Review custom rulings and pending turn resolutions before using Check EN or End Turn.
- [ ] **Review an ongoing travel day.** Travel and rest start at EN 2/4/6 for slow/normal/fast pace. Active days convert untouched defaults; custom totals preserve their old chance where possible and recorded EN modifiers reverse sign. Review totals against v3 role outcomes. Make two daytime checks and one when resting outdoors, counting any checks already resolved. Completed days and old check results remain historical records.
- [ ] **Check existing scene tokens too.** Review unlinked Crow and NPC tokens on scenes you will use. They can have their own resources, training and embedded equipment. Wearable conversion includes unlinked tokens on every scene, but correcting an Actor-directory entry does not otherwise correct those copies. Check converted slots and any flagged items after reloading.
- [ ] **Review the village calendar and pending work.** Village cycles now last 20 days. Existing cycle/day counters, pending levels, and ready-cycle dates are kept. Agree the current date and pending completion dates with the group; no fictional time is converted automatically. Founding and paid upgrades take effect at the start of the next cycle. Review old service, stock, and price notes against the Playtest 3 Character booklet.
- [ ] **Review travel tasks and rest timing.** Travel normally uses one guide and one scout; supporters and trackers have no limit. Scout for Places allows a second scout with a different task, assigned by the Ref. Keep old outcomes and agree new safe or risky choices before rolling. Review exhaustion wounds and rest activities against v3. Starting rest ends the DT without the usual end-turn encounter check; handle the rest check and timing separately.
- [ ] **Refresh compendiums and character creation.** Import the Playtest 3 packet with the updated importer. Review conflicting definitions and preserved creatures before saving; Force overwrite replaces selected imported data. Enable Update character-creation content after resolving its dependencies. Enchanted loot now has enchantment suffixes; check older, locally edited entries preserved under their original names. Review obsolete v2 entries too. Check table warnings, including the missing printed Miasma-Touched Humans result 29.
- [ ] **Review older item and trait copies.** Check your group's old traits, spellbooks, equipment, pets and NPCs against the current PDFs. Review changed names and references to expertise uses. Greater Animal Form BooK now imports as a rank-3 spellbook; older misclassified or renamed copies remain for review. Reimporting compendiums does not update copies on actors or scenes, delete obsolete entries, or resolve conflicting source rules. Combat order, NPC equipment reconstruction and economic operations remain manual.
<!-- world-checklist:end -->

## 0.2.3 — prepared

Requires Foundry 14. Pair with Crows PDF Importer v0.1.2 for structured NPC speed imports. No PDFs or extracted game content are bundled.

- Guide travel through party selection, pace votes, roles, encounters, rest, and completing a day, with saved multiplayer progress and Ref overrides. Reference imported Ref tables directly.
- Save each journey to its own editable journal, including opening details, daily outcomes, encounter checks, and notes. Choose player or Trusted Player editing, or disable automatic journal saving.
- Place new Crow and Human/Animal NPC wounds from the highest available slot downward, skipping existing wounds. Healing and moving wounds remain manual.
- Improve character-creator navigation and preserve sheet input during routine edits.

- Apply NPC expertises from new chat roll cards for characteristic tests and attacks. Spend a standard or custom expertise use to raise the tier, with coordinated duplicate-click protection and Ref/GM undo. Existing chat cards retain their original controls.

- NPC speeds now have an editor for base speed and additional movement types (such as climb, swim, fly, and burrow). Wound penalties reduce every speed, to a minimum of zero.
- **Existing NPC speeds:** Re-import the Ref book with the updated Crows PDF Importer to populate structured speeds in imported compendium entries, or use the pencil beside Speed to review and save an NPC's speeds manually. Re-importing does not update actors already copied into a world or scene; adjust those actors individually. Existing speed text is retained, and unrecognized details are carried into movement notes when edited. Review converted values and notes, especially custom or unusual movement text; locally edited compendium entries may be preserved by the import review.
- Route backpack scattering through ordinary coordinated transfers, retaining unmoved items if scattering stops.
- Coordinate usage-dice checks and sheet damage with chat actions; reject stale resource requests and overlapping local usage clicks.
- Add Ref reconciliation controls for pending or uncertain chat actions, including an audit note and explicit applied/cancelled outcomes. Reconciliation never reapplies resource changes.
- Share damage calculation, weapon damage parsing, slot validation, expertise definitions, and inventory controls. Separate the damage dialog and Miasma behavior from actor documents and sheets.
- Reject unknown inventory anchors and avoid interpreting numbers embedded in non-damage prose as damage. Preserve reference text for manual resolution.
- Refresh affected sheets once per document-hook burst, and run regression tests before packaging tagged releases.

## 0.2.2 — prepared

- Import Ref book RollTables with Crows PDF Importer v0.1.1, including reviewed updates and preservation of local edits.
- Drag owned weapons, spellbooks, monster attacks, and reference items to the hotbar. Shortcuts reuse existing macros and check ownership, equipment availability, and stale items before rolling.
- Keep item-card location and DC badges at the bottom-right corner.
- Refresh the user guide with sheet screenshots and separate legacy builder instructions. Clarify spellbook casting, separate usage checks, and the remaining manual steps.

Requires Foundry 14. Pair with Crows PDF Importer v0.1.1 for Ref table imports. Travel-branch features are deferred. No PDFs or extracted game content are bundled.

## 0.2.1 — prepared

This system release adds the integration needed by the companion Crows PDF Importer module. The Ref selects their own playtest PDFs in a browser, chooses entries, reviews the changes, and imports them into world compendiums. A successful complete import can publish backgrounds, NPC connections, and starting kits for Create a Crow.

- Start Here and Import Playtest Content guide the Ref to install and enable the companion module.
- Re-import reviews distinguish new, updated, unchanged, and preserved entries. Local edits and custom artwork are preserved by default; force overwrite is an explicit reviewed option.
- The character creator reads published module content, including backgrounds and starting kits.
- The documentation and release checklist cover the paired system/module workflow.

Requires Foundry 14, Crows PDF Importer v0.1.0, and the user's own supported playtest packet. The importer module must be available before this release is published. Neither the packet nor extracted game content ships with the system.
