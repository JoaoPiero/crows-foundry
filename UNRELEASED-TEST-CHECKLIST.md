# Complete Playtest 3 test checklist — Foundry 14

This is the active checklist for the combined system and PDF importer candidate. It covers the earlier v3 Effort, encounter, importer and Bestiary work; the latest wearables, magic, village, travel and content integration; and existing gameplay that those changes could affect. Older [v0.2.2](RELEASE-TEST-CHECKLIST.md) and [v0.2.0](0.2.0-RELEASE-TEST-CHECKLIST.md) checklists are historical records, not additional lists to complete.

**Live testing was deferred on 15 October 2026. Every box below is initially NOT TESTED.** Earlier automated results are recorded separately at the end. This document does not authorize running migrations in an active campaign or publishing a release.

Check a box only after that case passes on the recorded candidate. For failures, blocked cases, or unavailable fixtures, leave it unchecked and record FAIL, BLOCKED, or N/A with a reason. Retest affected cases after fixes. For a case with several variants, record which variants passed.

## Setup and running order

- System commit / working-tree snapshot and version:
- Importer commit / working-tree snapshot and version:
- Foundry build / server OS / browser versions:
- Packet edition / optional supplement filenames:
- Date / testers:
- Disposable fresh world / backed-up disposable existing-world copy:
- Evidence and issue-log location:

Use separate Ref, ordinary Player, and Trusted Player sessions; add a second GM for coordination tests. Give players different owned Crows. Prepare a dead Crow, Human and Animal NPCs with different inventory capacities, another NPC type, and two unlinked tokens from the same base actor. Include an inactive scene with an unlinked token. Keep the console open.

For upgrade fixtures, preserve a copy from before conversion, including old expertise counters, timer/travel settings, six old wearable locations, and customized imported content. Record IDs, quantities, pools, dates, and notes before opening it. Test deliberate interruptions and failed writes only in disposable data.

Suggested first pass: SET-01–04, IMP-07, CRT-01, EFF-03, WEA-01/06, MAG-01/04, DMG-01/04, LOO-01/04, TIM-05, TRV-01, JRN-02, VIL-01 and SET-06. Then complete every remaining applicable case. Successful smoke tests alone are not release sign-off.

| Area | Cases |
| --- | --- |
| [Installation, sheets and persistence](#installation-sheets-and-persistence) | SET |
| [Before Play and existing-world advice](#before-play-and-existing-world-advice) | ADV |
| [PDF selection, review and saving](#pdf-selection-review-and-saving) | IMP |
| [Extracted content and tables](#extracted-content-and-tables) | DAT |
| [Bestiary and NPCs](#bestiary-and-npcs) | NPC |
| [Character creation and old content](#character-creation-and-old-content) | CRT |
| [Effort, training and advancement](#effort-training-and-advancement) | EFF |
| [Shared magic wearables](#shared-magic-wearables) | WEA |
| [Spellbooks, Chaos and usage](#spellbooks-chaos-and-usage) | MAG |
| [Rolls, shortcuts and combat](#rolls-shortcuts-and-combat) | ROL |
| [Damage, armor and wounds](#damage-armor-and-wounds) | DMG |
| [Inventory, supplies and gold](#inventory-supplies-and-gold) | INV |
| [Map loot and transfers](#map-loot-and-transfers) | LOO |
| [Miasma and uncertain actions](#miasma-and-uncertain-actions) | MIA |
| [Encounter checks and dungeon timer](#encounter-checks-and-dungeon-timer) | TIM |
| [Travel and roles](#travel-and-roles) | TRV |
| [Rest and POI guidance](#rest-and-poi-guidance) | RST |
| [Travel journals and permissions](#travel-journals-and-permissions) | JRN |
| [Villages and downtime](#villages-and-downtime) | VIL |
| [Final automation and release](#final-automation-and-release) | REL |

## Installation, sheets and persistence

- [ ] **SET-01** — Start a fresh Foundry 14 world with the candidate system and compatible importer. No startup errors; Start Here, settings links, Actors controls and compendiums open.
- [ ] **SET-02** — Open the disposable existing-world copy. Owned actors, inventory IDs, wounds, training, journals, macros and ownership survive startup and reload. Complete the specific conversion cases below before accepting the upgrade.
- [ ] **SET-03** — Disable or remove the importer and reopen the guide/import control. Installation guidance is actionable; previously imported content, wearable metadata, spell metadata and normal gameplay still work.
- [ ] **SET-04** — Open Crow, NPC, equipment, trait, attack, loot and village sheets plus creator, damage, Effort, travel and timer dialogs. At normal, narrow and short sizes, labels, dark-mode text, scrolling and footer actions remain usable.
- [ ] **SET-05** — Edit items/resources with affected sheets open in two clients. Both show saved state without disruptive render loops or lost text/focus. Non-owners cannot change protected data.
- [ ] **SET-06** — Restart the server and reconnect Ref and players after a mixed play session. Inventory, pools, wounds, wearables, supplies, timer/travel state, journals, village records and chat outcomes persist.
- [ ] **SET-07** — Use actor/item/armor/trait names containing angle brackets, quotes and ampersands. Dialogs, damage cards, trait cards, loot announcements and backpack cards show literal names safely; supported rich descriptions retain formatting.

## Before Play and existing-world advice

- [ ] **ADV-01** — An existing world prompts each user with Before Play. Common advice is visible to everyone; scene/content migration advice is Ref-only. A fresh empty world shows Start Here.
- [ ] **ADV-02** — Later and closing the popup defer it until reload. Got it dismisses the current advice for that user only. Settings reopens it; another user's dismissal is independent.
- [ ] **ADV-03** — In a controlled revision fixture, changed advice reappears. A Ref-only advice revision does not notify players who already dismissed their unchanged advice.
- [ ] **ADV-04** — Connect a player before the Ref, then a second GM. Check a world containing only scene content and a world where Start Here was previously visited. Advice selection and per-user dismissal remain correct.
- [ ] **ADV-05** — Read all current advice and linked guides: Effort, EN, wearables, ranks, old embedded copies, village dates, travel/rest and inactive-scene tokens are covered; no obsolete per-expertise-use or six-slot instructions remain.

## PDF selection, review and saving

Use one packet edition at a time. Repeat complete-packet and unchanged-reimport checks for both v3 and v2. Test v2 compatibility separately from the world's intended v3 library.

- [ ] **IMP-01** — Select a packet folder including subfolders, then select its six official PDFs individually. Known files are assigned correctly; renamed books can be assigned manually; duplicates and unrelated files can be skipped.
- [ ] **IMP-02** — Select multiple Additional inventory / spell cards PDFs, alone and alongside a packet. They remain separate repeatable sources with filename/page provenance; a renamed supplement works.
- [ ] **IMP-03** — Try a saved HTML page named .pdf, an unreadable PDF and a valid PDF together. Errors identify the affected source; valid extraction remains available. Retry, cancellation and closing during extraction leave no saved world content.
- [ ] **IMP-04** — Selection, extraction and review are distinct steps. Extraction alone saves nothing; Back retains file selection. Progress identifies the active file/page and failures.
- [ ] **IMP-05** — Search, filter categories and select/deselect visible entries. Hidden selections remain counted. Review shows create/update/unchanged/preserve outcomes and the exact selected subset.
- [ ] **IMP-06** — Supply genuinely conflicting definitions. Review requires an explicit choice and labels source filenames; it does not silently choose an arbitrary definition. Invalid Actor/Item/table data prevents saving invalid documents.
- [ ] **IMP-07** — Import each complete official packet and compare totals with the baseline table below. All five compendiums open and sampled documents render. With creator publishing enabled, 36 backgrounds and 10 connections are available.
- [ ] **IMP-08** — Reimport unchanged content. No duplicates; document IDs and Bestiary folder IDs stay stable. New nullable schema defaults and the default wearable allowance do not falsely report local edits.
- [ ] **IMP-09** — Edit imported text, an Actor's embedded inventory, artwork, an explicit wearable/rank override and a RollTable result. Ordinary reimport preserves each local edit and reports it. Untracked entries remain untouched.
- [ ] **IMP-10** — In disposable data, choose Force overwrite for a selected subset. The preview identifies replacements; only intended selected content is replaced, including embedded NPC Items/table results. Unselected content stays unchanged.
- [ ] **IMP-11** — After review, change selection, options, target data or relevant folders. Saving requires a fresh review. A locked pack and ambiguous destination produce actionable errors.
- [ ] **IMP-12** — Try importing as a player, a non-active GM and competing Ref sessions. Unauthorized or overlapping saves are rejected clearly without partial duplicate work.
- [ ] **IMP-13** — Stop during saving, and separately simulate a write failure. Stop takes effect after the current operation; per-entry states distinguish completed, failed and remaining work. Finish appears only for successful completion; retry does not duplicate completed work.
- [ ] **IMP-14** — Import Characters alone, and a packet missing inventory or containing one failed source. Successful valid entries remain reviewable; unavailable creator publication is explained and the prior published creator snapshot survives.
- [ ] **IMP-15** — Publish creator data only after a successful, dependency-complete selection. Partial/unresolved imports and standalone supplements preserve the prior snapshot; supplement ranks do not alter core starting kits.
- [ ] **IMP-16** — Exercise a large review at desktop, narrow and short sizes. Search, counts, conflict controls, progress, errors and footer buttons remain reachable throughout save, cancellation, failure and retry.
- [ ] **IMP-17** — Refresh a compendium, then inspect existing world Items, actor inventories and scene tokens. Embedded copies and obsolete names are not silently replaced/deleted; record the manual upgrades needed.

### Official packet baseline

Counts are for an unmodified complete packet with no additional import category or supplement. Card occurrences include repeats; imported document totals do not include creator choices.

| Packet | Card occurrences | Equipment | Dungeon loot | Traits | NPCs | Tables | Documents | Backgrounds | Connections |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| v3 | 984 | 209 | 76 | 276 | 117 | 38 | 716 | 36 | 10 |
| v2 | 735 | 134 | 41 | 276 | 71 | 22 | 544 | 36 | 10 |

Both official packets should have **zero unresolved definition conflicts**. Do not use historical 734-card or 543-document v2 snapshots as the current expected result.

## Extracted content and tables

- [ ] **DAT-01** — Sample small/wrapped titles, UD between title and Stack, joined Stack labels, multiline tier effects, emphasis, quantities, variants and crafting metadata against the source. Four v3 Unidentified Item cards without Stack labels remain distinct.
- [ ] **DAT-02** — Verify all ordinary/enchanted pairs survive: Steel Hammer (Flaming), EE Greataxe (Slaying (Human)), DH Light Armor (Silent), Greatsword (Flaming), NDT Longbow (Hungry). Both NDT Longbow definitions use two slots.
- [ ] **DAT-03** — The chosen Healing Potion includes the belt-slot/one-maneuver note. Only otherwise identical definitions receive that preference; price/effect differences still conflict. Only the known harmless Creature Part comma difference is ignored.
- [ ] **DAT-04** — Wrapped/combined spell range, target, duration and casting labels populate the correct fields. Book UD remains separate from duration data; descriptions retain details the structured fields cannot express.
- [ ] **DAT-05** — Lore Book (Monster), (Magic), (Nature) and (Historical) are distinct; unspecified Lore Book stays generic. Fine Coin Purse, including the recovered v2 card, retains its printed capacity.
- [ ] **DAT-06** — Greater Animal Form Book R3 imports with a normalized Book title, rank and spellbook controls. Unknown supplemental ranks show no fabricated Rank 0 badge/trait. Wound Closure core R1 and dungeon R0 remain distinct source variants.
- [ ] **DAT-07** — If the local five-page spell supplement is available, extract all 81 cards. Check simultaneous supplements, provenance, duplicate collapse, filename-labelled conflict choices, standalone import and unchanged reimport. Otherwise record the missing fixture.
- [ ] **DAT-08** — Trait trees retain XP costs, tier, prerequisite alternatives and connections. Starting traits remain identified; printed text and curated icons render correctly.
- [ ] **DAT-09** — Roll imported tables through Foundry. Weighted ranges, wrapped/multipage text, source references and Bad Weather's manual odd/even/season guidance survive import.
- [ ] **DAT-10** — V3 Minor and Major Treasures retain 101+ ranges while their ordinary formulas remain d100. Modified results can reach those rows; ranges are not normalized away.
- [ ] **DAT-11** — V3 Miasma-Touched Humans result 29 explicitly requires Ref choice/reroll; no invented result fills the gap. V2 corrections do not leak into v3 tables.
- [ ] **DAT-12** — Miasma Effects comes from the selected edition's Rules Book. With missing/unreadable table content, callers provide the rolled total and useful book/page guidance; they do not invent effects.
- [ ] **DAT-13** — Core icons resolve for fresh imports; known broken legacy icons are repaired where supported. Custom artwork is preserved. Missing optional creature artwork is not confused with a failed content import.

## Bestiary and NPCs

- [ ] **NPC-01** — Multiple stat blocks within one printed box, split blocks, wrapped damage/features and printed type/stat text produce distinct complete NPCs with their attacks and traits.
- [ ] **NPC-02** — The UI calls them NPCs while the saved Actor type remains monster. Imported base and alternate movement speeds persist; source notes remain readable; occupied-slot wound penalties affect each displayed movement mode.
- [ ] **NPC-03** — Place fresh or explicitly force-refreshed Large, Huge and Holy Shit! creatures: tokens are 2×2, 3×3 and 4×4 respectively. Existing embedded copies require separate review.
- [ ] **NPC-04** — Bestiary has Animal, Human, Monster and Unique, with Blood, Undead, Plant, Demon and Angel under Monster. Elemental of Regret is in Unique; other unknown types use Monster. No extra Elemental folder is required.
- [ ] **NPC-05** — Verify every folder population against the table below, including empty folders. Reimport preserves folder IDs and correct filing.
- [ ] **NPC-06** — Preserve custom folders and unselected Actors. Selected unfiled Actors are filed; selected Elementals in the old root Monster location move to Unique. Preserved local Actors are classified by their current type without replacing their content.
- [ ] **NPC-07** — Duplicate/ambiguous destination folders stop review. Interrupt folder creation or filing, then retry: partial progress is recoverable without duplicate folders or Actors.
- [ ] **NPC-08** — Add, rename, annotate, train and delete custom NPC expertises; configure Effort and slots; reload. Owners can edit and non-owners cannot; values and controls remain bounded. Adding expertise does not automatically grant Effort.
- [ ] **NPC-09** — Effort appears with Stamina and AD in the sidebar, with matching Manage buttons and Rest beneath the portrait. Open each control once by mouse and keyboard on every tab. Temporary sources show counts and current custom expertise names, including zero-point grants; no grants leaves no empty section. Check both themes, larger text, long names, many grants, sidebar scrolling and observer views without edit controls.

| Packet | Animal | Human | Monster root | Unique | Blood | Undead | Plant | Demon | Angel |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| v3 | 33 | 39 | 0 | 3 | 8 | 8 | 8 | 8 | 10 |
| v2 | 32 | 27 | 0 | 1 | 3 | 8 | 0 | 0 | 0 |

## Character creation and old content

- [ ] **CRT-01** — Create a Crow as Ref and as a player with Create Actors permission using published v3 content. Check characteristics, Stamina, speed, background, trait, trained expertises, connection, kit quantities and ownership.
- [ ] **CRT-02** — Without Create Actors permission, with incomplete creator content, or after a failed creation step, the error is actionable. No misleading success or unnoticed partial duplicate actor/pet remains; retry behavior is clear.
- [ ] **CRT-03** — Build representative kits with extra belt slots, multi-slot gear, overflow and a starting pet. All gear is accessible; restriction labels are present, with item suitability and pet Effort configured manually.
- [ ] **CRT-04** — Starting gold plus the background bonus goes into one purse; no duplicate loose-gold stack appears. Contents, capacity and ammunition counts match the selected kit.
- [ ] **CRT-05** — Create a Noble: Magical Lore maps to Magic Lore training. Unknown expertise labels produce an error instead of silently dropping training.
- [ ] **CRT-06** — Check v3 Merchant Equipment Inspection, Miner pick and spear, and Acolyte of the Smith Stamina 5. Confirm the creator is using the published v3 snapshot; a stale legacy fallback is not mistaken for new content.
- [ ] **CRT-07** — Review existing PCs for replaced traits: Lasting Benefaction → Lasting Blessing; Camping Plotting → Equipment Inspection; Illusion Telepathic Connection → Invisifriend; Leverage Fire Bomb → Oiled Up; Stabbing Get Over Here/Grappling Spear → You Go Here/Further Away; Travel Ambush/Specialized Hunter → Scout for Free/Guide for Free.
- [ ] **CRT-08** — Keep Conjuration Telepathic Connection and Fire Bomb equipment when reviewing similarly named replacements. Compendium imports do not delete old embedded traits or purchase new ones for a PC.
- [ ] **CRT-09** — Review pets with Tricks/Extra Tricks: each grants two chosen expertises and +1 maximum Effort, applied manually. Confirm old NPC equipment descriptions are not represented as fully reconstructed inventories.

## Effort, training and advancement

- [ ] **EFF-01** — Open old Crows with full and depleted expertise counters. Training survives; initial normal Effort matches TXP: 2 below 1,250, 3 at 1,250, 4 at 5,000, 5 at 30,000. Check immediately below/at each boundary.
- [ ] **EFF-02** — Explicitly untrain an expertise and reload; legacy counters do not retrain it. Spend Effort, then perform unrelated/legacy partial updates and reload; initialization does not refill the spent pool.
- [ ] **EFF-03** — A new Crow starts at 2/2. From an eligible tier-1 test, select applicable training and spend 1: the chosen pool decreases once and the card becomes tier 2. Repeat from tier 2 to tier 3.
- [ ] **EFF-04** — Exercise supported characteristic, attack, casting and Miasma cards for Crows and applicable NPC cards, including custom NPC expertises. Tier, damage/effect text and available follow-up actions update together.
- [ ] **EFF-05** — Reject spending without applicable training, without a point, on doom, at tier 3, after an existing upgrade, or after a tracked action resolves. The resource and card remain unchanged.
- [ ] **EFF-06** — With two clients and different roll cards, compete for the actor's last Effort. Exactly one succeeds. Rapid duplicate clicks on one card spend once; non-owners cannot spend.
- [ ] **EFF-07** — Add a restricted Lore Book grant. Only its selected expertise can use it; temporary training remains after the last granted point is spent, until the grant expires/is removed.
- [ ] **EFF-08** — Add an unrestricted Mind Gift grant. It can exceed the normal maximum but still requires training; spending it leaves the normal pool unchanged. Removing it does not remove unrelated permanent training.
- [ ] **EFF-09** — Ref undo restores the original source and previous tier once. Players cannot undo; a missing/expired grant cannot receive a refund, and undo does not reverse damage already applied.
- [ ] **EFF-10** — Rest or manually edit Effort after a spend, then try old undo. The old resource epoch is rejected and manual Ref correction is required. Old pre-v3 chat cards retain results but cannot spend/refund new Effort.
- [ ] **EFF-11** — Rest outside Miasma refills normal Effort; inside Miasma leaves it unchanged. In both locations previous temporary grants/training expire. No new activity bonus is added automatically; add Good Night's Rest through Manage after applying Rest, in either location.
- [ ] **EFF-12** — Open Manage/Rest, spend from another client, then submit the stale dialog. It cannot overwrite the newer resource state. Cancel changes nothing; reopening shows current values.
- [ ] **EFF-13** — Manage normal/max Effort and the temporary-source list, including NPC initial 0. Add several sources, edit names/points/restrictions, remove one, then save and reopen; source IDs and zero-point grants survive. Cancel discards additions/removals. Invalid values are rejected without losing the draft, and the long list scrolls with usable actions. Verify contrast, keyboard focus and the concise book reference. Future TXP changes show guidance without silently purchasing an advancement or resetting the pool.
- [ ] **EFF-14** — Enter TXP and spent XP. Available XP and overspending warning are correct; spending XP does not lower TXP. Adding traits does not debit XP, enforce prerequisites or apply benefits.
- [ ] **EFF-15** — Follow crafting guidance: manually spend for +4 per Effort, normally one point or two with Enchanting Epiphany. The ordinary chat tier-increase action is not used as a crafting bonus.
- [ ] **EFF-16** — On each Crow sheet tab, normal Effort appears beside Stamina, Rest sits beneath the portrait, and matching AD/Effort Manage buttons open their respective dialogs once by mouse and keyboard. Temporary sources show separate counts, restrictions and training even at zero points; no grants leaves no empty row. Test long names, many grants, both themes and larger text. Resource cards wrap without clipping, the temporary list scrolls, and observers see values without edit controls.

## Shared magic wearables

- [ ] **WEA-01** — On Crow and NPC sheets, wear eligible accessories in shared magic slots. Default allowance is 3; several rings are possible, with physical compatibility decided by the Ref.
- [ ] **WEA-02** — Automatic eligibility recognizes imported wearable flags and legacy body-slot metadata. Explicit Yes/No overrides work; armor/shields remain ineligible. Ordinary weapons, books, gold and containers are not inferred to be wearables.
- [ ] **WEA-03** — Set allowance to 0, a larger valid integer, and a very large value; reject negative/fractional values. Count worn quantity toward the allowance. Excess stays visible, with a usable extra drop row and no more than 20 empty rows at once.
- [ ] **WEA-04** — Move/swap/copy eligible items between magic slots and ordinary storage, including map transfers. Classification persists when leaving a legacy location. Invalid new placements fail without losing/displacing hidden items.
- [ ] **WEA-05** — Exceed the allowance and inspect sheet, rest and DT reminders. They explain blocked rest and 1d6 wounds per DT end; no automatic wound application or complete rest enforcement is implied.
- [ ] **WEA-06** — Convert actors containing all six old worn locations, duplicate anchors, custom accessories, invalid occupants and overflow. IDs, quantities, local notes and defense/usage pools survive; invalid old gear remains visible for correction.
- [ ] **WEA-07** — Repeat conversion and reload: no further changes. Import an old actor after startup, create an old unlinked token and copy old compendium gear to an actor; compatibility still applies.
- [ ] **WEA-08** — Convert unlinked tokens on active and inactive scenes. Verify persistence after scene changes and server restart; neither the base actor nor sibling tokens receive unintended changes.
- [ ] **WEA-09** — With two GMs, only the active Ref performs conversion. Queued conversion re-reads current data; a deliberate failure on one actor is reported without preventing later actors from converting or deleting gear.
- [ ] **WEA-10** — Check Mind Protection, Strong Back and Fast Feet descriptions for their 1/2/3-wearable resistance benefits. They do not grant extra slots or automatically change characteristics/speed.

## Spellbooks, Chaos and usage

- [ ] **MAG-01** — Cast an imported and a custom spellbook from the inventory, owned item sheet and hotbar. The book must be equipped in hand; Mind, circumstance, modifier and tier effect are correct.
- [ ] **MAG-02** — Test explicit item ranks 0–5 and a casting-dialog override. The card retains that casting's rank; blank/unknown or conflicting metadata stays unknown rather than guessing.
- [ ] **MAG-03** — Check compatible imported/name/trait rank hints and old fake Rank 0 metadata. Explicit imported unknown overrides a fabricated legacy zero; an intentionally configured rank 0 remains valid.
- [ ] **MAG-04** — Call game.crows.rollChaos(rank). It rolls 1d10 + rank; total 7 avoids backlash and 8 triggers it. Reject ranks outside 0–5, fractions and malformed values.
- [ ] **MAG-05** — Run an old no-argument Chaos macro. A blank rank prompt appears; cancellation rolls nothing. Double confirmation cannot produce duplicate rolls.
- [ ] **MAG-06** — Upgrade a casting with Effort before resolving it. Persisted tier/effect and Chaos/book-usage reminders update. Non-doom tier 1 calls for Chaos; doom goes directly to 1d100 + rank backlash guidance.
- [ ] **MAG-07** — A critical casting skips book UD; ordinary tier 3 achieved through Effort is not a critical. Cast itself does not spend UD or automatically roll/apply Chaos, backlash, damage, healing or duration.
- [ ] **MAG-08** — Choose a lower casting result manually before follow-ups. Guidance permits this while the card still displays its rolled/Effort-adjusted tier. Critical lowered to tier 1 with a backlash is explicitly a Ref ruling on book UD.
- [ ] **MAG-09** — Use the separate book UD control; it changes only the book's pool. Duration/backlash dice remain separate. A depleted book cannot cast; cancelled restore changes nothing and confirmed restore persists.
- [ ] **MAG-10** — Compare fresh imports with old embedded malformed Greater Animal Form and unknown-rank books. Record manual corrections; don't expect compendium refresh to replace copies. Zaziel's Book of Elation remains a multispell case, without one invented shared rank/pool.

## Rolls, shortcuts and combat

- [ ] **ROL-01** — Roll Crow and NPC tests/attacks with selected characteristics and modifiers. Check total boundaries 11/12 and 16/17, natural critical 19–20 and doom 2–3, edge/bane ±2 and double edge/bane tier behavior using deterministic fixtures where possible.
- [ ] **ROL-02** — Check numeric/formula weapon damage and reference prose containing numbers. Valid formulas resolve and format correctly; prose is not treated as damage. Manual damage adjustments are reflected in the allocation outcome.
- [ ] **ROL-03** — Create hotbar shortcuts for weapon, book, NPC attack and reference item; repeat a drop to verify macro reuse. Each resolves the original actor/item, including an unlinked token.
- [ ] **ROL-04** — Move, unequip or delete an item, or revoke ownership while its roll dialog is open. Confirmation rejects invalid use. A deleted-item macro warns; a weapon/book in storage cannot bypass placement checks.
- [ ] **ROL-05** — Walk through manual combat order: roll 1d10 each round, PCs/allies A on 6+ and B otherwise; A fast, B fast, A slow, B slow. Remaining creatures act slow after their side's fast phase; commanded pets have no independent turn.
- [ ] **ROL-06** — Toggle Mark Defeated and its token overlay on/off in the installed Foundry build, then reload. It uses the configured defeated status and leaves Stamina and wounds unchanged.
- [ ] **ROL-07** — Inspect condition descriptions: Weakened includes incoming edge; Prone includes no flanking and standing by maneuver at speed 1+; Unconscious includes no reactions and incoming tier-3 attacks with a roll for critical. Apply modifiers manually.
- [ ] **ROL-08** — Follow surprise, melee-counter, Flee and critical-action guidance. Surprise skips the first turn and gives incoming edge; normal counters use a reaction and appropriate melee result, not ranged/opportunity misses; Flee needs speed 1+ and allows twice speed with incoming opportunity edge; critical extra actions remain manual.
- [ ] **ROL-09** — Review matching bow ammunition in a belt slot and Heavy's material-upgrade meaning. Attacks do not automatically spend ammunition or impose a Heavy penalty; booklet/card disagreements remain documented.

## Damage, armor and wounds

- [ ] **DMG-01** — Allocate damage through temporary AD, chosen armor sources, Stamina and wounds. Preview, saved values and chat agree; cancelling changes nothing. Repeat via the sheet control and an unlinked token.
- [ ] **DMG-02** — On a Crow with slot 9 already wounded, apply three new wounds: 10, 8, then 7. Human/Animal NPCs begin at their configured highest slot, skip occupied wound marks and do not create out-of-range slots.
- [ ] **DMG-03** — Relocate/clear a wound. Only occupied wounded inventory slots impose their speed penalty; speed cannot drop below zero. Death follows applicable capacity; other NPC types do not acquire Crow-style slot wounds.
- [ ] **DMG-04** — Attack one of two unlinked copies of the same actor. Only the exact target changes; sibling/base actor stay unchanged. Change scenes and apply a saved targeted attack; deleting the original target fails clearly without retargeting.
- [ ] **DMG-05** — Change defenses, ownership or attack damage/tier while allocation is open. Stale or unauthorized confirmation is rejected and requires a new preview. The attacker's player cannot damage an unowned target.
- [ ] **DMG-06** — Competing clients apply the same card to the same target: it resolves once. Per-target records remain correct when applying to separate valid targets; reload preserves completed/pending state.
- [ ] **DMG-07** — Wear one suit, acquire a second and then choose to wear it. The new pickup arrives stowed; enabling the second takes off the first. Moving armor out of backpack slots removes its AD.
- [ ] **DMG-08** — Open an old Crow with two suits marked Worn: only the lower-backpack-slot suit counts. Drag gear onto its slot with free space elsewhere; the suit stays in the backpack.
- [ ] **DMG-09** — Move an equipped Crow shield from hand to backpack/belt/map/storage: its AD is unavailable. Return and re-enable it. Custom Shield (hand only) behaves the same; NPC shield placement is reviewed using its own inventory layout.
- [ ] **DMG-10** — A stat-block P dam attack says Piercing and starts with armor/temporary AD unchecked. Dice-written NPC damage remains reference text without an automatic apply button; a manually rolled total can be applied from the target sheet.

## Inventory, supplies and gold

- [ ] **INV-01** — Edit Crow characteristics, Stamina, two-line background and base speed, then reload. Base speed 8 remains 8 while an occupied wound displays adjusted speed 7; an intentional base 0 stays 0.
- [ ] **INV-02** — Move single/multi-slot gear across backpack rows and into valid hand/belt/NPC slots. Two-handed gear occupies both hands. Displaced gear stays accessible; insufficient space or invalid anchors reject the move without loss.
- [ ] **INV-03** — Stackable items show quantity controls at quantity 1 and persist changes in supported locations. Extra belt slots and restriction labels appear from traits; labels do not falsely claim to enforce item types.
- [ ] **INV-04** — Roll backpack retrieval DC. It reports success/failure without automatically moving the item or charging actions; move it manually afterward.
- [ ] **INV-05** — Roll equipment UD from Crow and NPC inventories. Only dice showing 1 or 2 are lost; the current pool, chat and persisted remainder agree. Zero remains visibly depleted after reload and cannot refill by rolling.
- [ ] **INV-06** — Competing usage clicks cannot spend the same stale pool twice. Cancelled restore leaves it unchanged; confirmed restore reaches the configured maximum without consuming unrelated supplies.
- [ ] **INV-07** — Configure Gold/Arrows/Bolts holders. Contents differ from item quantity, cannot increase past capacity, and remain when capacity is reduced below them with Over capacity shown. Changing contents type resets the count.
- [ ] **INV-08** — Empty, move, drop and pick up a holder: it remains an item and retains count/capacity. Holders do not stack together; attacks/purchases do not automatically change contents.
- [ ] **INV-09** — Crow gc totals include purses and loose Gold Coins but not village storage. The + control creates loose gold, up to 250 gc per one-slot stack, without filling a purse.
- [ ] **INV-10** — Convert an old numerical Crow balance, including 501 gc and an inventory with insufficient room. Available stacks respect 250 maximum; the remainder stays pending, then finishes after freeing space. Repeating/retrying does not duplicate gold.
- [ ] **INV-11** — Cycle Greed 0/10/20/30/0; labels, tags and values persist and stay clear of controls. A 19 gc item at 10% gains 1 gc for a total of 20 gc; transfers/sales do not assign Greed or pay proceeds automatically.

## Map loot and transfers

Current storage is individual map items and village inventory. Nested inventories and multi-item chest actors are outside the supported release.

- [ ] **LOO-01** — Drop an owned item on empty canvas: exactly one map item appears and the inventory loses it once. Drag it back to an owned Crow/NPC sheet or valid recipient token; quantity and metadata survive.
- [ ] **LOO-02** — A cancelled map-item drag over empty space leaves the original intact. Ref Shift-drag repositions it; normal opening still works.
- [ ] **LOO-03** — Test pickup distance in scene units, including elevation and an out-of-range token. Players need a nearby owned recipient in the same scene; Ref distance bypass works. Full inventory and wrong ownership fail without moving the item.
- [ ] **LOO-04** — Two players pick up the same item or gold stack simultaneously: only one receives it. The final successful pickup removes the empty loose-loot token without leaving an orphan or duplicate.
- [ ] **LOO-05** — With no active Ref available for a shared transfer, report failure clearly without claiming success. Reconnect and recover; check both source and destination before retrying an uncertain transfer.
- [ ] **LOO-06** — Scatter a backpack containing several items and worn armor. Each eligible item moves once; worn armor stays. Interrupt midway: completed drops remain, remaining items stay in the backpack, and replaying the stale list cannot duplicate them.
- [ ] **LOO-07** — Transfer ordinary, multi-slot, wearable and supply items among allowed actor/map/village destinations. Local notes, quantities, eligibility and pools survive; failed destination placement preserves source data.
- [ ] **LOO-08** — Send player travel vote/role requests while Ref loot handling is enabled. Both systems work without unknown-loot-action socket errors or crossed requests.

## Miasma and uncertain actions

- [ ] **MIA-01** — Roll Miasma resistance and inspect tier consequences. Spend Effort on tier 1: it becomes tier 2 and Gain Cruelty disappears. Doom/top-tier/resolved restrictions remain enforced.
- [ ] **MIA-02** — Gain/purge cruelty from a fresh card, with the sheet closed, then reopen/reload. Values persist and duplicate clicks cannot apply the same action again.
- [ ] **MIA-03** — As player and Ref, roll the imported Miasma Effects table. Both effects are shown and Add Effect saves the text. Missing/read-restricted compendium falls back to total and Rules Book guidance.
- [ ] **MIA-04** — Player and Ref simultaneously click Add Effect on the same new card: exactly one saved effect exists and both see Added after reload. Older cards request a manual sheet check.
- [ ] **MIA-05** — Interrupt a coordinated damage, Effort or Miasma write. The pending/uncertain state prevents blind replay; only the Ref can reconcile after acknowledging inspection. Review notes persist.
- [ ] **MIA-06** — Record Applied/Cancelled changes card state without spending, refunding, healing or applying resources again. Compare values before/after; unsupported old uncertain cards require manual correction.
- [ ] **MIA-07** — Saving/removing effect text and clearing cruelty do not pretend to resolve arbitrary spell/Miasma effects or a full rest. Tier-3 help for another creature remains manual.

## Encounter checks and dungeon timer

- [ ] **TIM-01** — Use Check EN and End Turn with controlled rolls 1, exactly EN, EN+1 and 10. Both use 1d10 ≤ EN; natural 1 is immediate, every other qualifying result is warned. With EN above 10, roll 10 is still not immediate.
- [ ] **TIM-02** — Dungeon presets are 3 normal, 4 crowded or chaotic, 5 both. Custom EN accepts integers ≥1, including above 10; invalid input leaves the previous value intact.
- [ ] **TIM-03** — Convert old presets 9/8/7 → 3/4/5 and custom values using max(1, 11 − old EN). Turn number, countdown and pending resolution survive; later writes/reloads do not convert again.
- [ ] **TIM-04** — Start/pause/reset, background the browser and reload while running. Clients agree on elapsed time; EN changes do not reset it. Expiry stops at zero without advancing; reset restores duration and pauses.
- [ ] **TIM-05** — End Turn posts one combined encounter/reminder card, advances once and leaves the new timer paused. Double clicks and competing Ref windows cannot duplicate resolution.
- [ ] **TIM-06** — Simulate failed chat publication during End Turn. The pending claim remains recoverable and does not silently permit another roll/advance; inspect before retrying.
- [ ] **TIM-07** — Players can view the timer; only the active Ref changes shared state. Check two GMs, disconnect/reconnect and control handover.
- [ ] **TIM-08** — Reminders include usage, Weakened/Blessed/Vulnerable, knocked-out NPCs waking, Greed and excess wearables. Ending a turn does not auto-roll every UD pool, remove conditions, spawn/schedule creatures, assign Greed or alter lighting.

## Travel and roles

- [ ] **TRV-01** — Open Travel from Actors and settings; close/reopen/reload mid-day. Saved state remains; only Ref can start/advance a day or edit Ref-only totals.
- [ ] **TRV-02** — Living Crows appear first, then named traveler entry, then collapsed other actors; dead actors are excluded. Add/remove NPCs and named travelers. Players cannot control someone else's actor or Ref-controlled named entries.
- [ ] **TRV-03** — Choose pace and player votes: slow/normal/fast gives 1/2/3 hex allowance and 2/4/6 base travel/rest EN. Roles appear on Choose roles, not Choose pace.
- [ ] **TRV-04** — Owners assign/reassign their roles and Ref can override/leave vacancies. Rows stay name-sorted. Ordinary players get one guide and one scout; supporters and trackers allow more than three participants.
- [ ] **TRV-05** — Ref can approve a second Scout for Places on a different task. Preserve approved exceptions and old extra assignments with a warning rather than deleting them.
- [ ] **TRV-06** — Safe tasks need no test; risky tasks use rolls. Guidance orders supporter → guide → scout → tracker and permits unassigned assistance. Result/outcome text alone does not change EN or distance.
- [ ] **TRV-07** — Apply and reverse each traveler's hex/travel-EN/rest-EN contribution once. Direct Ref adjustments remain independent. Pace changes update untouched defaults but preserve manual totals.
- [ ] **TRV-08** — Remove an adjusted traveler: totals remain for Ref arbitration. Set lost status and multiline notes. Hex allowance can exceed 10; EN accepts integers ≥1, including above 10, while invalid edits preserve contributions.
- [ ] **TRV-09** — Minor Treasures is the role reference, with v3 pages 13–14. Test exact new names alongside legacy Interesting Things/Things aliases: current-title precedence and matching world-table override work. Major Treasures remains available through the table picker.
- [ ] **TRV-10** — Missing reference tables show useful guidance without blocking travel. Page fallback is limited to recognized table families; travel/rest picker and import reminder do not recur on unrelated steps.
- [ ] **TRV-11** — Record two daytime checks and one outdoor-rest check using their respective EN. Blank manual records do not count; completed manual records do. Extra checks remain possible and counts persist after reload.
- [ ] **TRV-12** — Edit/delete a check record without altering its chat roll. From stale Ref windows, deleting one record cannot remove a different record; labels distinguish travel and rest.
- [ ] **TRV-13** — Convert an old active day's default/custom EN/chance values and modifier signs once. Preserve role notes and resolved historical check values/results. Saving a completed old day does not reinterpret history; reopening it converts only live totals.
- [ ] **TRV-14** — At destination, continue to rest or conclude early without rest. Next day and Finish Travel both work; latest typed notes are retained. Cancel is reachable and does not save a completed-day page; the removed timer button stays absent.

## Rest and POI guidance

These cases verify rest guidance and the recovery choices applied after a completed rest. Eligibility, timing, wound causes, food, activities and special bonuses remain player-managed.

- [ ] **RST-01** — At a POI, guidance uses DTs and today's travel EN. More than three DTs can reduce travel by one or more hexes at Ref discretion; concluding at an early destination does not count as a rest.
- [ ] **RST-02** — Rest guidance requires six uninterrupted hours, at least four asleep, food and one activity. A new eligible rest must wait six hours or three DTs after the last completed rest.
- [ ] **RST-03** — Seclude Camp reduces rest EN once per group by 1, minimum 1, before the check, even if rest is interrupted. Apply that contribution manually and verify no automatic second reduction.
- [ ] **RST-04** — Tend Wounds explains helping another resting creature with at least two wounds lose two rather than one. References distinguish activities outside rest and their exceptions.
- [ ] **RST-05** — A day without completed rest adds one exhaustion wound; completed rest clears all exhaustion wounds. Track sources and mark new wounds manually. Select the exhaustion slots to clear in Rest without erasing unrelated wounds.
- [ ] **RST-06** — Beginning rest uses Pause and a separate rest check, not ordinary End Turn. Halfway guidance covers DT-expiring effects/UD; rest end or interruption begins a new DT through Ref set/reset controls.
- [ ] **RST-07** — Open Rest with depleted Stamina and several wounds. No wound is preselected. Choose zero, one or several specific slots and verify the preview; Complete Rest refills Stamina and clears only those slots. Cancel changes nothing.
- [ ] **RST-08** — Outside Miasma, Clear Cruelty starts selected when Cruelty is positive and clears it on completion. Uncheck it for a location exception and verify Cruelty is retained. Choosing Miasma disables the option and preserves Cruelty and normal Effort; its resistance test remains manual. Switching back outside does not silently reselect the option.
- [ ] **RST-09** — Deplete several carried Rest-recharging items, including a book and wearable. They appear selected by default; uncheck one and verify only selected pools refill to their recorded maximum. Full pools, ground/stashed gear, zero-quantity items, and Refuel/Useless supplies are excluded. A pool above its recorded maximum is not reduced. Legacy Rest metadata still works.
- [ ] **RST-10** — Complete Rest with rations, temporary AD, damaged armor/shields, trait uses and saved Miasma effects. Their quantities and state stay unchanged. Activities and special bonuses, including Good Night's Rest and special usage dice, remain manual; the dialog uses concise guidance and book references.
- [ ] **RST-11** — Open Rest, then change Stamina, Effort, wounds, Cruelty or eligible gear from another client. Submission rejects stale choices without writes; close and reopen to review. Changing only rations or another manually managed field does not overwrite that change. Double submission applies recovery once, even with already-full pools.
- [ ] **RST-12** — Test as an owner, Ref and observer, and revoke ownership while Rest is open. Unauthorized submissions cannot recover resources. Repeat on an unlinked token: only that token actor changes. Human/Animal NPCs show their actual wounded slots, including sparse slots above 10, and never gain Crow Cruelty fields; other NPC types do not gain wound slots.
- [ ] **RST-13** — In a disposable test world, simulate an actor-write failure and a later equipment-write failure. The dialog displays an error and disables resubmission. An actor failure does not recharge gear; an equipment failure may leave actor recovery complete. Inspect resources before reopening; replaying the old request cannot repeat completed recovery. A timeout requires the same review.
- [ ] **RST-14** — Check Rest in both themes and at larger text sizes, including empty recovery lists and many items with long names. Labels and selected states remain readable, the location select is not clipped, lists scroll, and actions remain reachable. Use keyboard selection and Cancel. The excess-wearable warning remains visible.

## Travel journals and permissions

- [ ] **JRN-01** — Preview a day with roles, signed modifiers, direct adjustments, lost status, checks and multiline notes. Base/contribution/other/final totals reconcile; hex allowance is not described as actual distance traveled.
- [ ] **JRN-02** — Next day saves exactly one page before reset; Finish Travel also saves once, including text typed immediately before clicking. Party/progress carry forward sensibly.
- [ ] **JRN-03** — Reload and start a second trip. Older pages/edits stay unchanged; one trip shares its titled journal and a new trip starts at Day 1. Opening page retains starting location, goals and notes.
- [ ] **JRN-04** — Simulate journal-save failure. The day remains recoverable and retry saves without duplicate pages or silently advancing past unsaved data.
- [ ] **JRN-05** — Default ordinary/Trusted Players can read and edit. Switch to Trusted-only editing: ordinary players retain read access, Trusted Players retain edit; switching back restores editing.
- [ ] **JRN-06** — Check permissions on old/new pages, a newly added user and a changed role after reconnect. Live travel notes remain shared; no UI implies private Ref notes.
- [ ] **JRN-07** — Owner and Ref edits survive reopen/reconnect without dropped records. An unavailable active Ref causes a clear failed request rather than false success; reconnect permits recovery.

## Villages and downtime

- [ ] **VIL-01** — Accept days 1, 10, 11 and 20; reject 0, 21 and fractions. Reload at day 20 without changing cycle. Editing notes does not rewrite dates or pending work.
- [ ] **VIL-02** — Open an existing village with custom institutions, prices, services, maxima, notes and pendingLevel/readyCycle. All survive unchanged; no fictional ten-day-to-twenty-day time conversion is invented.
- [ ] **VIL-03** — Create starters: Blacksmith max 4, Crypt 5, General Store 3, Inn 5, Temple 5, each at level 1. Repeat without duplicating customized recognized types. Add the group-chosen sixth manually.
- [ ] **VIL-04** — Configure a Bookseller/custom maximum up to 6; bounds allow it without making every institution level 6. High-Prosperity conditional Temple/Crypt benefits remain manual.
- [ ] **VIL-05** — Apply a due planned level change: only level/status/pending fields change. Future-due or invalid-level records cannot apply early/out of bounds; money, Prosperity, calendar and custom notes are untouched.
- [ ] **VIL-06** — Roll village event: 1d10 + current Prosperity, at cycle end for the next cycle. Guidance handles absent PCs on return; rolling does not change village fields or reinterpret ambiguous event text.
- [ ] **VIL-07** — Check all sale bands 30/40/45/50/55/60/70% and their boundary values. Display says base home-village percentage; events, services and other-village pricing remain manual.
- [ ] **VIL-08** — Record Prosperity progress toward 10,000 gc of qualifying merchant spending. It is not stored gold. Deposits, withdrawals, purchases and sale proceeds do not silently change it.
- [ ] **VIL-09** — Deposit/withdraw equipment, purses and loose coins using an owned Crow. Quantities/contents persist, permissions are enforced, and stored money is excluded from the Crow's gc total.
- [ ] **VIL-10** — Claim a custom grave boon, cancel replacement, then confirm replacement of an existing boon. Crow and grave records remain independent; eligibility, institution/cycle limits and effects are not automatically applied.
- [ ] **VIL-11** — Open institution/grave records and expanded trade/service/crafting guidance at normal/narrow sizes. Stock, optional Crow Guild House, commissions and Crypt references are readable; existing prices/notes are not replaced by a service catalog.
- [ ] **VIL-12** — Compare owner and observer sessions after village edits and reload. Only permitted edits/transfers succeed; pending work, dates, equipment and boon records persist.

## Rules decisions and features outside this pass

Record Ref decisions alongside the test evidence; an unresolved printed rule is not proof that the system should invent an automated result.

| Review item | Expected handling |
| --- | --- |
| Wound Closure core R1 versus dungeon R0 | Retain both source variants; Ref chooses the applicable source. |
| Critical casting lowered to tier 1, then backlash | Ref resolves conflicting book-UD instructions. |
| Village event 7 refers to 5 while stock wording resembles 6 | Preserve guidance/source; Ref resolves the event. |
| Commission durations versus references to extra crafting rolls | No automatic conversion between rolls and days. |
| Maul, Greataxe, Greatsword and Warpick Heavy text differs between booklet/cards | Review with Ref; no invented automatic attack penalty. |
| Old traits, Nobles, malformed books, NPCs and scene copies | Manual review of embedded data; reimport is not a world-wide replacement. |
| Zaziel's Book of Elation | Review each spell; do not assume one rank/usage pool. |

Combat phase tracking, imported Backlashes tables, reconstructed NPC equipment inventories, separate creature artwork maintenance, item lighting, stack merging, nested/chest inventories, general crafting/economy automation and renaming saved monster Actor types remain outside the implemented scope. See [TODO](TODO.md) and [manual play boundaries](MANUAL-PLAY.md). Do not mark absent planned features as regressions in the delivered implementation.

## Final automation and release

These are final-candidate checks, separate from earlier recorded passes. Packaging/publication is a later release task, not an action taken by writing this checklist.

- [ ] **REL-01** — Rerun both Node suites on the final candidate; record pass/fail/skip totals and reasons. Run both repositories' release-tooling tests, including preparation and packaging tests; fix failures before signing off.
- [ ] **REL-02** — Run current real-PDF packet and browser harnesses sequentially for v3 and v2; compare baseline totals, zero conflicts, all 36 background plans, repeat preservation and Bestiary folders. Run review-browser and available supplemental-card coverage; label missing fixtures/skips.
- [ ] **REL-03** — Check whitespace/diffs and reconcile README, Start Here, manual, travel guide, Before Play generated changelog block and release notes with the actual implementation. Preserve deferred features as TODOs.
- [ ] **REL-04** — When preparing a release, align chosen system/importer versions, compatibility, manifests, download URLs and tags. Inspect ZIPs/checksums and runtime assets; exclude private PDFs, extracted game content, local reports and unlicensed artwork.
- [ ] **REL-05** — Install the actual built ZIPs into a clean setup. Repeat opening/import, creation, exact-target damage, wearable/rank controls and a complete travel-day/journal smoke pass; also verify the existing-world upgrade on a disposable copy.
- [ ] **REL-06** — Record remaining issues and untested cases, decide release blockers, and tie sign-off to the exact tested artifacts/commits. If later authorized to publish, publish the required companion importer first and verify public manifest/download assets afterward.

Useful commands (from the indicated repository root):

| Repository | Check | Command |
| --- | --- | --- |
| System | Node unit suite | node --test tests/*.test.mjs |
| System | Release-tooling tests | python -m unittest discover -s tests -p "test_release*.py" |
| System | Release preparation tests | python -m unittest discover -s tests -p "test_prepare_release.py" |
| Importer | Node unit suite | npm test |
| Importer | Release/package tests | npm run test:release |
| Importer | Release preparation tests | python -m unittest discover -s tests -p "test_prepare_release.py" |
| Importer | Current packet | npm run test:packet |
| Importer | Current packet in browser harness | npm run test:packet-browser |
| Importer | Review UI harness | npm run test:review-browser |

Set packet/PDF.js/Playwright paths as described in [importer development](../fvtt-crows-pdf-importer/docs/development.md); use CROWS_PLAYTEST_VERSION=3 and then 2 with their matching packet roots. Harnesses share output paths, so do not run them concurrently. Follow [release instructions](docs/RELEASING.md) for packaging; historical parser-oracle differences are not current packet failures.

## Automated evidence already obtained — 15 October 2026

This evidence belongs to the integrated working checkout on that date. It does not check off the live cases or certify a later modified/released candidate.

| Verification | Recorded result |
| --- | --- |
| System Node suite | 327 passed, 0 failed, 0 skipped |
| Importer Node suite | 96 passed, 0 failed, 0 skipped |
| V3 real-PDF packet and browser harness | Passed; zero conflicts; 716 documents unchanged on repeat |
| V2 real-PDF packet and browser harness | Passed; zero conflicts; 544 documents unchanged on repeat |
| Creator in packet harnesses | All 36 background plans per edition; publication to disposable in-memory worlds |
| Installed Foundry 14.368 Mark Defeated method path | Mark/unmark passed using in-memory persistence stubs; no Stamina/wound writes |
| Focused advice checks and final syntax/diff checks | Passed |

The browser harness uses real PDF.js and import logic with Foundry stand-ins; it does not prove live database writes, rendered sheets/overlays, migrations or multiplayer behavior. V2 extraction emitted a PDF font warning but passed assertions.

Local evidence: [integration note](../tmp/playtest3-handoffs/G-integration.md), [system tests](../tmp/playtest3-handoffs/system-full-tests.txt), [importer tests](../tmp/playtest3-handoffs/importer-full-tests.txt), [v3 packet](../tmp/playtest3-handoffs/v3-packet-tests.txt), [v3 browser](../tmp/playtest3-handoffs/v3-browser-tests.txt), [v2 packet](../tmp/playtest3-handoffs/v2-packet-tests.txt), [v2 browser](../tmp/playtest3-handoffs/v2-browser-tests.txt). These workspace-only logs and the [master handoff](../PLAYTEST-3-HANDOFF.md) are not release assets.

## Issue and sign-off record

Copy this for each failed/blocked case:

- Case ID / short issue title:
- Status: FAIL / BLOCKED / N/A
- Candidate / Foundry build / packet / world:
- Acting role and other connected clients:
- Actor/item/token IDs and scene, where relevant:
- Steps to reproduce:
- Expected / actual:
- Console error, screenshot or log:
- Fix reference:
- Retested candidate / result:

Final sign-off:

- Release blockers:
- Other known issues and agreed Ref rulings:
- Untested/blocked cases and missing fixtures:
- Fresh-world result:
- Existing-world and unlinked-token result:
- Multiplayer and permissions result:
- Packaged-install result:
- Exact approved artifacts/commits and testers/date:

Lost/duplicated resources, unauthorized edits or journal access, unsaved travel days, broken upgrades and broken packaged installs block release. Visual refinements and explicitly deferred features can be recorded separately.
