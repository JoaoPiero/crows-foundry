# Changelog

## Unreleased

Pair with the next Crows PDF Importer release for Miasma Effects table imports.

- Miasma effect cards persist application status across reloads and coordinate competing clients. Interrupted actions require Ref review; older untracked effect cards ask you to check the sheet and add manually.
- Miasma resistance rolls now offer expertise. Travel/rest EN edits cannot exceed 10, Greed gold bonuses round down, and the end-of-turn checklist includes Blessed, Vulnerable, and knocked-out NPCs waking up.
- Actor/item names and trait metadata are escaped in damage, loot, trait, and backpack cards and related dialogs.
- Travel socket traffic no longer reaches the loot action handler.

- **Miasma Effects text is no longer bundled.** Effect rolls read the Miasma Effects table imported from your Rules Book. Without it, the card shows the roll total and points to Rules Book p. 28.
- Armor follows the one-suit rule: only one suit counts toward AD, and only from backpack slots. Wearing a suit takes off any other; a second suit you pick up arrives stowed. Worlds where several suits were marked Worn count the one in the lowest backpack slot.
- Piercing damage ("P dam") is labelled on roll cards, and its damage dialog starts with armor and temporary AD unchecked.
- Damage written with dice ("2d6 dam") is no longer applied as a flat number; roll it and enter the total.
- The legacy content builder imports NPC tokens at rules sizes (Large 2×2, Huge 3×3, Holy Shit! 4×4).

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
