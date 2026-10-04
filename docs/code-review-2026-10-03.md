# Code review findings — 2026-10-03

Review of `fvtt-crows-system` v0.2.3 and `fvtt-crows-pdf-importer` v0.1.2 against the Playtest 2 Rules, Characters, and Ref books. Baselines: system 224/224 Node tests passing; importer 51/51 Node tests passing, with zero recorded differences in the saved character and card comparisons. Check items off as they are fixed; add the fixing commit or PR beside each. Importer findings are in their own section at the end; paths there are relative to the importer repo.

Follow-up validation (system f114ee2, importer 536a4ea): 244/244 system and 55/55 importer Node tests pass; release-tooling tests pass (6 system, 4 importer). The eight follow-up fixes below reference their implementation commits. Live Foundry multiplayer/UI checks remain listed in `UNRELEASED-TEST-CHECKLIST.md`.

## High priority

- [x] **Miasma Effects table text is bundled verbatim.** *Fixed in 1d39ec4 (importer 3fad6a6): `miasma.mjs` reads the imported table, with a total-only fallback; table lookup moved to `module/reference-tables.mjs`.* `module/miasma.mjs` (`MIASMA_EFFECTS_TABLE`) copies the Rules Book table word for word. It's the only verbatim rulebook text in the system, it conflicts with shipping content-free, and it will drift when the packet changes. Move the table into importer-provided content (for example, a RollTable). Keep a content-free fallback that only shows the roll total and asks the Ref to consult the book. Update the README sentence about "a few fixed tables" to match. **Cross-repo:** the table is in the Rules Book, which the importer doesn't read yet (see importer item I1).
- [x] **Armor AD stacks from every carried suit.** *Fixed in c00cd1f: `activeDefense`/`wornSuit`/`wearSuitUpdates` in `equipment-rules.mjs`; second suits arrive stowed; displaced suits stay in the backpack.* `activeDefense` (`module/equipment-rules.mjs:11`) counts any armor not on the ground/stash, and `isEquipped` defaults to `true` (`module/data-models.mjs:73`). Rules: only one suit (not a shield) is worn, and it must be in backpack slots. Today, looting a second suit stacks both ADs automatically, and a suit in a hand or belt slot also counts. Fix this in the shared rule (see the duplication item below) so sheets, the damage dialog, and `applyDamage` agree. Consider defaulting `isEquipped` to false for suits arriving by transfer or drop.
- [x] **Piercing damage isn't modeled.** *Fixed in f1b3947: `weaponDamage` returns `piercing`; cards label it and the damage dialog starts with AD unchecked.* `"3 P dam"` becomes 3 ordinary damage (`module/damage.mjs:20`), and the damage dialog starts with every armor source turned on (`module/apps/damage-dialog.mjs:132`). Parse the P marker into the roll outcome and default armor sources and temp AD to off for piercing damage.
- [x] **Dice damage is read as a flat number.** *Fixed in f1b3947: dice amounts stay reference text with no apply button.* `"2d6 dam"` → 2 and `"1d6 P damage"` → 1 (flat regex in `module/damage.mjs:20`), so the card offers "Apply 2 Damage". Don't match when `d` follows the number. Either roll the expression or leave it as reference text for manual resolution.

## Rules accuracy

- [x] **End-of-turn checklist only mentions Weakened** *Fixed in f114ee2: The reminder now includes Blessed, Vulnerable, and waking knocked-out NPCs.* (`module/apps/dungeon-timer.mjs:423`). Blessed and Vulnerable also end at the end of a DT, and knocked-out NPCs wake up then.
- [x] **Expertise is blocked on the Miasma resistance roll** *Fixed in 26d3fe9: Miasma resistance offers coordinated expertise spending and updates the resulting tier/actions.* (`module/chat-state.mjs:41`, `state.kind !== "miasma"`). The rules allow expertise on any RR (Endurance is named for Mind RRs); resting in the Miasma only prevents regaining uses. If the block was deliberate, document why.
- [x] **Travel EN can exceed 10** *Fixed in f114ee2: Overview and role adjustments now reject travel/rest EN above 10, without capping hexes.* through `overview` and `role-adjust` (`module/travel-state.mjs:192`, `:211`). The rules cap EN at 10; the `en` action already enforces this.
- [x] **Greed bonus rounds to nearest** *Fixed in f114ee2: Greed gold bonuses use floor rounding.* (`module/documents.mjs:468`, `Math.round`). The rules say always round down.

## Bugs and robustness

- [ ] **"Mark Defeated" probably throws.** Replacing `CONFIG.statusEffects` (`crows.mjs:141`) drops the core `dead` status, which the combat tracker's defeated toggle uses via `CONFIG.specialStatusEffects.DEFEATED`. Unverified on v14; confirm in Foundry. Fix by appending to the core list or including `dead` (and consider `invisible`/`blind`).
- [x] **Miasma "Add Effect to Character Sheet" can be applied twice.** *Fixed in 26d3fe9: New cards persist a coordinated action claim and support Ref reconciliation; older untracked cards require manual sheet checks.* The button is still emitted by `rollMiasmaEffect` (`module/miasma.mjs:85`) but handled by the uncoordinated legacy handler (`crows.mjs:289`). Its disabled state only lives in the DOM, so a reload or another client re-enables it. Move it into the `CrowsChatActions` tracked-state model like gain/clear.
- [x] **Loot socket handler doesn't ignore travel packets** *Fixed in 5c11202: The loot listener ignores travel requests and replies.* (`module/loot.mjs:65`). Every player travel request logs "unknown loot action" on the GM's console.
- [ ] **Untargeted "Apply Damage" button never shows as applied** (`module/chat-state.mjs:46`). Reapplying to the same token is still blocked; only the label is misleading.

## Performance

- [ ] **Map-loot drag handles recompute every frame.** `module/loot-drag.mjs:13` runs `looseItem` → `canPickUp` for every token on each ticker frame on every client. Each call scans scene tokens, measures paths, and reads a setting. Drive refreshes from token and canvas-pan hooks, or throttle them.
- [ ] **Travel journal ownership is rewritten too often.** It runs on every `updateUser`/`userConnected` (`module/travel.mjs:24`), and `updateUser` fires on scene switches. Limit it to user create/delete and role changes.

## Hygiene and maintainability

- [x] **Inconsistent HTML escaping in chat cards.** *Fixed in 5c11202: Damage dialogs/cards, loot announcements, trait metadata, and backpack cards use the shared escapeHTML helper; rich trait descriptions retain formatting.* Actor and item names (player-controlled) are interpolated raw in the damage result card (`module/apps/damage-dialog.mjs:462`, `:482`), loot announcements (`module/loot.mjs:507`, `:543`), crow trait cards (`module/sheets/inventory-actions.mjs:128`), and the retrieve and dump-backpack cards in `module/sheets/actor-sheet.mjs`. Reuse `escapeHTML` from `chat-state.mjs`.
- [ ] **Duplicated logic.**
  - The crow and NPC sheets duplicate the characteristic test dialog, drag/drop, item controls, and armor toggle.
  - The DT encounter check duplicates `encounter-check.mjs`.
  - The active-AD source list is built in three places (`module/documents.mjs:63`, `module/apps/damage-dialog.mjs:117`, `applyDamage`).
- [ ] **Deprecated Foundry APIs.** The system uses Application V1 (`ActorSheet`, `Dialog`, `FormApplication`, `Application`), the jQuery `renderChatMessage` hook, and globals such as `Actors`, `loadTemplates`, `TextEditor`, and `AudioHelper`. These work on v14 but have been deprecated since v13, so plan a migration. The `AudioHelper` call is wrapped in `try`, so the timer's drum sound may already fail silently.

---

# Importer (`fvtt-crows-pdf-importer` v0.1.2)

Overall: solid. The parsers are pure, PDF text is escaped everywhere (`safeBody`, `esc`, `textContent` in the UI), and the review re-checks the world before saving and refuses to save if anything changed since the review. Local edits are preserved by default. The four backgrounds that interleave in the PDF (Miner, Pugilist, Sage, Noble) parse correctly.

## High priority

- [x] **I1. Add Rules Book support so the Miasma table can be imported.** *Fixed in importer 3fad6a6: `rules` source, `parseRulesTables`; Backlashes not yet added.* `CARD_SETS` and `discoverPacket` (`scripts/packet.mjs`) only recognize inventory cards, the Ref book, and the Characters book. To remove the bundled Miasma text from the system, add a `rules` source that extracts the Miasma Effects table (Rules Book p. 28) into the `crows-ref-tables` pack, or a dedicated pack, and let the system read it from there. The Backlashes table (pp. 32–35) is a natural follow-on, since the system currently tells the Ref to look it up by hand.
- [x] **I2. NPC token sizes are wrong for Large and larger creatures.** *Fixed in importer 97c2e81, and in the system's legacy `tools/extract_monsters.py` in c4011f4.* `npcToActor` (`scripts/npc-parser.mjs:90`) maps Huge → 2, Holy Shit → 3, and everything else → 1. The rules (Creature Sizes table) put Large at 2×2, Huge at 3×3, and Holy Shit at 4×4. Verified: a Large blood creature C or bear imports as a 1×1 token. Already-imported compendium actors need a re-import or a one-time fix.
- [x] **I3. Armor items import with `isEquipped: true`** *No change needed: the system now stows a second suit on arrival, so stacking can't happen; changing importer output would mark every armor entry as updated.* (`scripts/item-mapper.mjs:250`). This feeds the system's armor-stacking bug: any suit dragged from the compendium arrives "worn". Import armor and shields with `isEquipped: false` and let placement decide, as character creation already does.

## Correctness

- [ ] **I4. Explore importing NPC equipment as items instead of parsing AD.** NPCs are imported with no equipment items. The stat block's AD (for example "AD: 14 (light armor, shield, sword)") goes into `system.tempAD` (`scripts/npc-parser.mjs:103`), which has no maximum and isn't restored by Repair All. Importing the Equipment line as items, matched against the imported inventory cards, would make NPC armor repairable and give NPCs real weapons and gear to loot. Feasibility check of the Playtest 2 Ref Book: Equipment lines are consistent with AD for every block except **Archer (Power 4)**, which lists "AD: 2 (from knife)" but no knife under Equipment. Sword warriors are light/medium/heavy armor + shield (5) + sword parry (4) = 14/19/24; pike warriors are armor only; thieves and the torchbearer get AD 2 from a listed knife. Needs a fallback for unmatched names (keep temp AD and flag it in the review) and a check that the summed item AD equals the printed AD.
- [ ] **I5. NPC attack parsing only accepts flat positive bonuses and flat damage.** The attack-row regex (`scripts/npc-parser.mjs:46`) requires `(+N)` and `N dam`. A negative bonus or a dice damage entry ends the attack table early. The stat block then fails with "unrecognized text after the attack table", which rejects the whole Ref book. No current stat block triggers this, but a homebrew or packet change would.
- [x] **I6. One failed PDF or unresolved starting kit blocks importing anything.** *Fixed in importer 536a4ea: Successful extracted entries remain reviewable/importable; incomplete packets cannot publish character-creation content, and document validation still applies.* `open-import` stays disabled if `report.errors` or `report.backgroundIssues` is non-empty (`scripts/packet-preview.mjs:173`). For example, extracting only the Characters book without the core inventory PDF raises a starting-kit issue, which also blocks importing its 276 traits. Allow importing the PDFs that succeeded and turn off only character-creation publishing.

## Robustness and maintainability

- [ ] **I7. Packet-version assumptions are scattered hard-coded constants.** These include the PDF.js version pin (`scripts/extract.mjs:94`), 276 traits (`:123`), 36 backgrounds and 10 connections (`scripts/characters-parser.mjs`), 12 traits per tree, Ref table page/row geometry (`scripts/ref-tables.mjs:235`), and the Minor Interesting Things range corrections. Each fails loudly, which is good, but Playtest 3 will trip several at once. Gather them into one per-packet profile so a new packet is a single, reviewable change. A Foundry patch that bumps PDF.js stops all extraction until the pin is updated.
- [ ] **I8. The importer imports a private system module by relative path.** `systemAdapter` loads `systems/fvtt-crows-system/module/import-content.mjs` (`scripts/import-content.mjs:15`) and calls `CrowsContentImport.importPack`, `sourceKey`, `fingerprint`, and `validateImport`. Any refactor of that system file silently breaks the importer, and `module.json` declares only a minimum system version. Expose these through a small, versioned system API (for example `game.system.api.importer`) and check its version.
- [ ] **I9. The character-creation snapshot copies whole compendiums into a world setting.** `creationSnapshot` (`scripts/import-content.mjs:126`) stores every equipment and trait document (roughly 1 MB+ given the 1.4 MB items baseline) in `characterContent`. Every client downloads world settings on load. If the copy is there to avoid compendium permission issues for players, consider storing only the starting-kit, trait, and pet entries the creator needs.
- [ ] **I10. Duplicated small helpers.** `parseNPCSpeeds` duplicates the system's `npcMovement`, and there are four copies of `escapeHTML`/`esc`/`escape` with slightly different rules (`ref-tables.mjs` doesn't escape `'`). Low risk; consolidate when touching those files.

---

# Nice to have (after the rules are finalized)

- [ ] **Roll-and-apply controls for rolled hazard damage.** No attack field uses dice: none of the 734 Playtest 2 weapon cards' tier damage, and none of the stat-block attacks. Rolled damage only appears in effects and hazards, which are currently resolved by hand. A small control could roll the dice and open the damage dialog pre-filled, setting the piercing flag where it applies. Candidates, roughly by how often they come up:
  - Falling: 1d6 P per 10 ft, reduced by 1d6/2d6 on the Agility RR (Rules Book p. 16).
  - Vulnerable: +1d6 each time damage is taken.
  - Suffocation: 1d6 per round after the breath limit.
  - Toppling objects: 1d10 + 2d10 per size category larger; a brute-force tier 2 costs 1d6 P.
  - Bear Trap (1d6) and lit oil (1d6 at end of turn).
  - Bad weather: blizzard, cold snap, and heat wave P damage by RR tier (Ref Book pp. 1–2).
  - Backlashes with damage or direct wounds, enchantments (Exploding, Vicious, Flaming, Gashing, Hungry, Passthrough, Telepathic Node), and traits with self-inflicted 1d6 P.

  Wait for the final rules: these values and effects are the most likely to change between playtest packets.
