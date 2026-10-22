# Playing the playtest

The sheets do a fair bit of bookkeeping, but the Ref still calls the shots. Keep the books and item descriptions handy. A button usually performs one action; it doesn't check every rule that might make that action available.

Before the first session, review [player permissions and loot setup](README.md#gm-setup-player-permissions).

## Tests, attacks, and expertise

Drag an item onto the hotbar to create a shortcut: weapons open Attack, spellbooks open Cast, and stat-block attacks open their attack dialog. Other items open their sheet for reference, including consumables, traits, armor, and boons. Directory and compendium items open for reference; drag from a Crow or NPC inventory to create an action shortcut.

Weapon and spellbook shortcuts require the original item to be equipped in a hand. This is checked again when confirming the roll. Shortcuts retain the original actor and item, regardless of the selected token; deleting or transferring the item requires a new shortcut. Spellbook depletion is checked by the normal casting flow. Consumable effects, ammunition, and trait exceptions remain manual.

**Handled:** characteristic tests, weapon attacks, stat-block attacks, and casting use the system's 2d10 roll flow. Choose standard, edge, bane, double edge, or double bane in the dialog. The roll applies that choice and shows its tier, including crit or doom. Weapon attacks use the item's configured tier damage; stat-block attacks use their printed bonus and tier text.

**Your call:** which characteristic and circumstance apply, whether a target is in range, cover, line of sight, weapon qualities, and what the result means in the scene. Condition icons don't automatically change your roll. Enter situational modifiers and select circumstances manually.

On supported Crow and NPC roll cards, **Spend 1 Effort** uses a shared resource and raises the result by one tier (maximum 3). Expertises record training, with no individual use counters. Agree on an applicable expertise with the Ref, then choose it and an available Effort source. Use this before applying damage or resolving a spell. Doom, tier 3, and rolls with a resolved tracked action cannot be upgraded. Effects resolved outside the card are not tracked; do not upgrade afterward. The Ref may also let training bypass a simple test without spending Effort.

The Ref can use **Undo Effort** to refund the original source and restore the previous tier. It does not undo applied damage. After a rest, expired grant, or manual Effort edit, older spends require manual Ref correction instead of an automatic refund. Pending or uncertain updates must be reviewed first. Roll cards created before the Effort update retain their results but cannot spend or refund the new resource.

Use **Manage** in the Effort panel to correct normal Effort and its maximum, or add and remove temporary grants. A Lore Book grant is restricted to its selected expertise and grants temporary training, even after its Effort is spent. An unrestricted grant, such as Mind Gift, can exceed the normal maximum but still requires applicable training. Remove spell grants when their duration ends; item/spell effects do not create or expire these grants automatically.

New Crows start at 2/2 Effort. Existing Crows retain training from their old expertise maximums (including depleted expertises) and initially receive full Effort from the v3 level table: 2 initially, 3 at 1,250 TXP, 4 at 5,000, and 5 at 30,000. Review this initial pool before play. Future advancement and permanent bonuses are manual; Manage shows the level-table suggestion. NPCs start with 0 Effort until configured from their rules or pet traits. Adding an NPC expertise does not automatically increase Effort.

If a card shows **Review uncertain action (Ref/GM)**, inspect the actor and correct any partial resource changes first. **Record Applied** means the intended result is now complete; **Record Cancelled** means its resource changes have been restored. Confirm that you checked the actor, and optionally add a review note. These buttons reconcile the card only: they never spend, refund, heal, or apply damage again. New expertise actions also retain their before/after tiers so reconciliation can restore the matching card state. Older uncertain expertise cards without that information must be restored manually, cancelled, and rolled again.

Weapon qualities are shown as reference text. Resolve special effects, ammunition, reloads, thrown-weapon retrieval, extra actions, counterattacks, and positioning manually. Adjust the damage amount in the allocation dialog if a quality or other effect changes it.

Before a bow attack, put matching ammunition in a belt slot; update its count manually. Review starting kits too: the creator may stow ammunition in the backpack. Heavy concerns material upgrades and is not an automatic attack penalty.

Combat order remains manual. Each round, roll 1d10: on 6+, PCs/allies are Group A; otherwise they are Group B. Resolve A fast, B fast, A slow, B slow. Once a side's fast phase has passed, its remaining creatures take slow turns. Independent allied NPCs follow their side; owned pets act through Command and have no separate turn. Foundry's ordinary initiative list does not implement this procedure.

Surprised creatures miss their first-round turn and attacks against them gain an edge. Weakened creatures take a bane on tests and attacks against them gain an edge. Settle Effort before miss consequences. Counters use a reaction and the appropriate wielded melee weapon result; ranged misses and opportunity-attack misses do not grant ordinary counters. Flee needs speed 1+, moves up to twice speed, and gives enemies an edge on opportunity attacks during that movement. Critical attacks grant an extra action; use it immediately if gained outside your turn. The Ref handles these consequences and reaction limits.

## Applying damage, armor, and wounds

**Handled after confirmation:** Apply Damage opens an allocation dialog. Review the amount and the AD sources, then confirm. It updates armor/temporary AD, Stamina, and wound slots as appropriate. New attack cards remember applied damage per target to help prevent repeated clicks from applying it twice.

The rolling player doesn't gain permission to change an enemy. The target's owner or GM applies damage. If the roll or target changes while the dialog is open, reopen it for a fresh preview. If an update says it is pending or needs review, check the actor and chat before making a manual correction.

For **Crows**, wounds mark backpack slots. For **Human or Animal NPCs**, they use the actor's configured inventory capacity: set **Type** to Human or Animal and configure **Slots**. Other NPC types don't use that same slot-wound model. Overflow damage fills available wound slots from the highest slot downward, skipping slots already wounded. An occupied wounded slot reduces the displayed speed; the sheet also calculates the death state.

**Piercing damage** ("3 P dam") is labelled on the card, and the dialog opens with armor and temporary AD unchecked so the damage goes straight to Stamina. Damage written with dice ("2d6 dam") isn't applied automatically: roll it, then enter the total in the dialog from the target's sheet.

**Manual:** healing, choosing a different wound location, special damage rules, and the consequences of death. Move a wound by clearing its old slot and marking another. Editing a Stamina field isn't the same as using the damage dialog and doesn't create overflow wounds.

Armor must be active to contribute AD. Only one suit of armor is worn at a time, and it must be in backpack slots: wearing a suit takes off any other, a second suit you pick up arrives stowed, and moving a suit to the belt, a hand, or storage takes it off. A Crow's shield must be in a hand; moving it to the backpack, belt, or storage removes its contribution. After returning it to a hand, enable **Worn** again. Use **Shield (hand only)** for a custom or renamed shield. Human/Animal NPC inventory doesn't have the Crow's separate hand layout, so review their equipped shield manually.

Repair/AD controls change the numbers. They don't check whether you've had enough time, paid a cost, or met the repair requirements.

## Spellbooks

Imported spellbooks are marked **Spellbook** and include their usage pool and available tier effects. For a custom book, enable **Spellbook** on its equipment sheet and configure those fields. Re-importing updates compendium entries through review; it doesn't update copies already on character sheets.

Set **Spell rank** to 0–5 on a custom or edited book. A blank field uses compatible imported metadata or an exact rank marker; conflicting or missing metadata stays unknown. The casting dialog can override rank for that casting, and the chat card retains that rank. The standalone `game.crows.rollChaos(rank)` helper uses the supplied rank; calling it without a rank opens a blank prompt and cancelling rolls nothing.

**Handled:** placing a book in a hand exposes **Cast** on its inventory card and **Cast Spell** on its owned item sheet. You can also drag the owned book to the hotbar. The shortcut checks that the book is still equipped in a hand, both when opening the dialog and when confirming the roll. Trait exceptions to that requirement need to be resolved separately.

**Cast** rolls Mind with your chosen circumstance and situational modifier, then shows the configured effect for the resulting tier. On a Crow's eligible chat card, **Spend 1 Effort** spends shared Effort, raises the tier, and updates the effect text and chaos/usage reminders. Apply expertise before resolving the spell. A book with a configured usage maximum and no dice left is blocked from casting.

After the final tier is settled:

1. A non-doom tier 1 result requires **1d10 + spell rank** for Chaos; 8 or higher causes a backlash instead of the spell. Doom goes directly to backlash. The Ref rolls **1d100 + rank** on the Backlashes table. The casting card provides reminders; it does not make these follow-up rolls or apply their effects.
2. Resolve targets, areas, damage/healing, conditions, and other spell effects with the Ref. Displayed tier text doesn't apply those effects to actors.
3. When a book usage check is due, click its **UD** button. The system rolls the current d6 pool, removes dice showing 1 or 2, saves the remaining pool, and posts the result. **Cast** does not trigger this check itself. A critical casting skips the book's usage check; reaching tier 3 through expertise is not itself a critical casting.

Effect duration and any separate duration dice still need tracking at the table. The book's **UD** button checks the book's remaining uses; it doesn't track a spell's duration. **Restore usage dice** refills the book after you confirm that the required rest or replenishment has happened. Consult the current packet for spell rules and trait exceptions.

You can choose a lower casting result after seeing the roll. Resolve that choice manually before Chaos and effects; the card continues to display its rolled or Effort-adjusted tier. A critical casting normally skips book usage. If you lower a critical result to tier 1 and Chaos causes backlash, ask the Ref to settle the conflicting critical/backlash usage instructions in the booklet.

## Items, retrieval, and supplies

Slot placement checks space, including multi-slot equipment. It doesn't check action costs or stop you moving gear at the wrong time. The backpack **DC** button rolls retrieval and reports success or failure; move the item into your hand manually after a successful result.

**Magic wearables** use three shared slots by default, with an editable allowance for Ref-approved exceptions. Set **Wearable** on custom equipment; Automatic recognizes importer metadata and old body-slot accessories. Armor and shields use their normal rules. More than one ring can be worn when physically compatible; compatibility is a Ref judgment. Overflow stays visible and can be placed, but exceeding the allowance prevents rest and causes **1d6 wounds at the end of each DT**, applied by the Ref. Mind Protection, Strong Back, and Fast Feet give their printed resistance-roll benefits; they do not grant extra magic slots or automatically change characteristics.

The active Ref converts old worn locations on world actors and unlinked scene tokens, retaining item IDs, quantities, and local notes. Repeating conversion is harmless. Invalid old occupants remain visible for review. Older actor imports are converted when created; untouched compendium entries are recognized when copied to actors. This does not rewrite compendium content or replace embedded copies with newly imported definitions.

**Dump Backpack → Scatter on Map Floor** uses the Ref-coordinated item transfer flow. If scattering stops partway through, items already moved remain on the map and unmoved items remain in the backpack. Check both before retrying; a second click using the old item list is rejected after anything has moved. A connected Ref is required for map drops.

A trait can grant extra belt slots once you fill in its **Extra belt slots** and **Slot restrictions** fields. The Crow gains those labelled slots automatically. The label doesn't filter what can go there, and automatic item placement doesn't interpret it. Check the item type manually.

Purse and ammunition counts are manual: an attack doesn't spend an arrow, and a purchase doesn't debit a purse. Usage dice are different: clicking a usage check rolls the current pool and removes dice showing 1 or 2. A depleted item remains in the inventory. See [Supply items](SUPPLIES.md) for the controls and refill behavior.

Usage checks and sheet damage are coordinated by the active Ref (or locally when only one user is connected). If another action changes the usage pool or damage target first, the stale request is rejected. Reopen a stale damage dialog to review the current defenses. If a request times out, check the item or actor before trying again; a missing chat message does not mean the resource update failed.

Greed stickers change the item's configured bonus and displayed value. Choose the appropriate bonus manually; dropping or discovering an item doesn't assign it based on the hourglass. Selling it doesn't add gold or change a village's Prosperity progress.

## Miasma and cruelty

The Crow sheet has a Mind resistance roll, cruelty controls, an effect-table roll, and a list for saved effects. Available chat controls can add or clear cruelty; rolling the effect table shows a result that can be saved to the sheet. The effect text comes from the **Miasma Effects** table imported from your Rules Book with Crows PDF Importer; without it, the card shows the roll total so you can look it up in the book and record it with **Add Miasma Effect**. The tier-three option to help another character is resolved manually.

Saving an effect records its text. It doesn't apply its bonuses, consume food, destroy an item, change behavior, or turn a Crow into an NPC for you. Likewise, clearing cruelty isn't a complete rest action. Handle effect timing and removal with the Ref.

## Rest, advancement, and downtime

Use **Rest** after completing an eligible rest. It refills Stamina, refills normal Effort outside Miasma, and expires previous temporary Effort and Lore Book training. In Miasma, normal Effort stays unchanged. The preview shows the pending recovery before you apply it.

Choose the exact wounded slots to clear; none are selected automatically. Include exhaustion wounds and any extra healing you have agreed with the Ref. Carried equipment that recharges on Rest appears in a separate list, selected by default, and refills to its recorded maximum usage pool. Uncheck items to leave them unchanged. **Clear Cruelty** is optional outside Miasma; uncheck it for location exceptions. In Miasma, resolve the human's resistance test separately. Saved Miasma effects are never removed by Rest.

Rations, rest activities, special bonuses, repairs, temporary AD, ongoing effects, trait uses, timing and advancement remain manual. For **Good Night’s Rest**, add the new bonus through **Manage Effort** after applying Rest, including in Miasma. **Restore usage dice** remains available for individual manual refills. See Rules Booklet (Playtest 3), PDF pages 13, 15–17 and 27–28.

If a Rest submission fails or times out, check the character and selected gear before reopening it. Recovery can span actor and item updates; an error does not mean nothing changed.

Crafting remains manual. Adjust Effort in Manage and apply +4 to the crafting total per Effort, rather than a tier increase. Normally only 1 Effort can be spent; Enchanting Epiphany allows 2 on one crafting roll. Do not also use a chat card's Effort button for that roll.

Check food, safe resting conditions, healing eligibility and any special costs or benefits manually. Travel roles, crafting, purchases, and special trait effects are also manual.

A rest takes 6 uninterrupted hours, including at least 4 hours of sleep, and requires food. Choose one activity, including Good Night’s Rest when selected. Seclude Camp can reduce rest EN by 1, minimum 1, once for the group before its check, even if the rest is later interrupted. Mark one exhaustion wound per day without completed rest; completing a rest clears all exhaustion wounds. Track their source manually and select those slots in Rest along with any other healing.

Tend Wounds helps another resting creature with at least two wounds lose two instead of one. After finishing a rest, wait at least 6 hours or 3 DTs before beginning another eligible rest. See Rules PDF pages 15–17 for activities outside rest and their exceptions.

On **Traits**, record all earned XP as **Total XP (TXP)** and purchases as **Spent XP**. The sheet calculates available XP and flags overspending. Adding a trait doesn't pay its cost, validate prerequisites, or apply advancement benefits. Spending XP doesn't lower TXP. Apply purchases and advancement when the rules allow them.

## Dungeon Turn hourglass

The Ref can set the turn number, duration, and encounter number (EN), then start or pause the shared timer. It keeps time through background tabs and reloads. Pause it when the group takes a break.

Playtest 3 checks trigger on 1d10 **at or below EN**. A 1 is immediate; other encounters give a warning for the next DT. EN starts at 3; choose 4 if the dungeon is crowded or left in chaos, and 5 if both apply. Settings also accept a custom EN, minimum 1. **Check EN** makes an extra check without ending the turn.

Old saved presets 9/8/7 convert to 3/4/5; other values convert to 11 minus the old EN, minimum 1. Review the converted value before play. Conversion leaves the running clock, turn number, and any pending resolution intact.

Running out of sand stops the clock. **End Turn** rolls the encounter check, posts the result and reminders, advances the turn, and leaves the new timer paused. Only the active GM changes the shared timer; players can view it.

Beginning rest ends the current DT without the usual end-turn encounter check. Use **Pause**, not **End Turn**, just to begin rest. Halfway through, end effects that normally expire or check usage dice at DT end. A new DT begins when rest ends or is interrupted; the Ref uses the timer's set/reset controls to record that transition.

The checklist is a reminder. Click each relevant item's UD button when its check is due. End Turn doesn't roll all usage dice, remove conditions, spawn monsters, schedule the warned encounter, assign greed to loot, or adjust token lighting. Resolve those steps at the table. If turn resolution fails partway through, check chat before resetting or repeating it.

Item-driven lighting isn't implemented. Manage lighting manually with Foundry's token or scene lighting tools. Depleting a torch's usage dice doesn't extinguish a light automatically.

## Imported Ref tables

The importer can create **Crows Ref Tables** from your Ref book. Roll a table through Foundry to select a result using its imported ranges. Multi-page result text, source references, and the Bad Weather odd/even reminder are included.

You still decide when a table applies and resolve its result. References to creatures or other tables don't spawn tokens or roll follow-up tables. Handle Bad Weather's odd/even roll and seasonal choice manually. The v3 Minor and Major Treasures tables retain their **101+** results for modified rolls; their ordinary formulas are d100. Don't normalize their ranges. Older Interesting Things names remain supported for compatibility.

## Village and crypt reminders

Villages help the group keep records and store equipment. A cycle lasts **20 days**. Existing calendar values and pending upgrades are preserved; agree any corrections with the Ref. Set cycle/day counters, costs, payments, Prosperity changes, and event consequences manually. Paid founding and upgrades become available at the start of the next cycle; the due-level control applies only the saved level and does not deduct gold. Roll village events at cycle end for the following cycle. Prosperity progress manually tracks gc spent on merchant goods this cycle toward 10,000 gc; apply any exceptions and reset it manually for the next cycle. Stock, service limits, crafting commissions, and their costs and completion dates remain manual.

**Claim boon** copies a custom grave boon to a Crow, asking before replacing an existing boon. It doesn't check eligibility or institution level, enforce a cycle limit, apply effects, or update the grave's holder/uses. Edit the Crow's boon and the grave separately. See [Villages](README.md#villages) for the full workflow.
