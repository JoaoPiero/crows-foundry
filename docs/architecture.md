# System architecture

The system supports changing playtest rules, selective automation, and explicit Ref corrections. Preserve those properties when extending it.

## Rules and presentation

- `encounter-rules.mjs` owns EN validation, v3 outcomes, pace defaults, and versioned migration of timer/active travel state. `encounter-check.mjs` evaluates the one shared d10 roll and renders its outcome; the timer reuses both in its single end-turn message. Legacy completed days and check records retain their original EN semantics. Reads normalize without writes; the next authorized state update persists migration.
- `power-roll.mjs` resolves roll tiers and circumstances.
- `damage.mjs` interprets supported weapon damage and calculates an allocation without writing documents. `allocationForActor` recomputes a submitted allocation from current armor, Stamina, and the chosen source order. Weapon properties should extend the structured calculation before presentation or application; do not implement separate versions in sheets and chat.
- `apps/damage-dialog.mjs` presents the allocation and Ref choices. It submits a snapshot with sheet damage; chat damage additionally checks the card revision.
- `inventory.mjs` owns slot spans, capacity, recognized anchors, occupancy, and stack compatibility. Character creation and document slot reporting use these same rules. Starting-kit placement order is a separate policy.
- `wearables.mjs` owns accessory eligibility, shared `magicN` anchors, allowance/overflow presentation and minimal legacy item patches. Nullable equipment `isWearable` preserves importer compatibility and explicit local overrides; Crow/NPC `magicItemLimit` defaults to 3. `wearable-migration.mjs` recomputes patches in the action queue on the active Ref, scanning world actors and every unlinked scene token; post-ready creation hooks cover older exports. It retains identities, invalid old occupants and overflow, and has no global migration skip that could strand later imports. This is not a lock against manual document edits.
- `expertises.mjs` defines expertise identities used by the schema, sheets, and chat labels. `effort.mjs` migrates legacy training and manages shared/temporary Effort. The coordinator serializes spending, editing, and rest updates; chat receipts identify the original source and recovery epoch for safe refunds. Legacy per-expertise counts remain available for old imports but are no longer spent. Migration must respect partial document updates.
- `rest.mjs` snapshots recovery state and plans Stamina, Effort, selected wound slots, optional Cruelty and selected Rest-recharging equipment. `apps/rest-dialog.mjs` presents those choices and a preview, then submits the `rest` coordinator action. Rations, eligibility, activities, bonuses, repairs and ongoing effects stay manual. The older `effort-rest` action and `actor.recoverEffort()` remain Effort-only APIs.
- `magic-rules.mjs` owns casting follow-up reminders and the chaos helper. `spellcasting.mjs` performs casting; `miasma.mjs` can roll effects without a sheet instance.
- Casting saves nullable `spellRank` in roll state. Explicit cast/item ranks override imported metadata; unknown or conflicting rank evidence remains unknown. Chaos takes a validated rank 0–5 or prompts when omitted. Reminders derive from the current Effort-adjusted tier. Choosing a lower tier, effects, Chaos invocation, backlash and book/duration usage remain separate manual procedures.
- Village calendars validate days 1–20 without converting fictional time or pending completion cycles. Institutions and economic records remain customizable and do not spend resources automatically.
- `world-checklist.mjs` owns the existing-world advice shown by `apps/world-checklist.mjs`. Add entries here as migrations grow, and bump an entry's revision when its advice changes. Copy `checklistMarkdown()` between the marked blocks in `CHANGELOG.md`; the test suite checks that they agree. The active Ref records whether the world already had content when a checklist revision first arrived. Dismissal is per user and visible-entry revision; no actor data is edited.

## Coordinated writes

`action-queue.mjs` serializes inventory transfers and coordinated resource actions on the executing client. Player requests are handled by the active Ref. This is client coordination, not a server database transaction or a lock against manual document edits.

`loot.mjs` handles map presentation, access checks, transfer execution, and routing. Backpack scattering moves each item through the same operation as an ordinary map drop. Completed moves stay complete if a later move fails; it never bulk-deletes the originals after a scatter attempt. Creation-only scatter helpers remain available for callers deliberately creating new loot.

`chat-actions.mjs` checks ownership and saved state before applying resources. Usage checks resolve the item again and compare its current pool. Sheet damage and `actor.applyDamage` compare document snapshots. `actor.applyAllocatedDamage` remains the low-level writer for the coordinator; new UI code should submit an action instead of calling it directly.

Rest resolves the actor UUID again, including synthetic token actors, then validates ownership, the recovery snapshot and all chosen wounds/items before writing. It updates actor resources first, advancing the Effort epoch so a repeated submission cannot run again, then updates selected embedded items. An item-write failure can leave actor recovery complete; the error asks the user to inspect the character and gear. The dialog disables retries after failure and requires reopening after review.

Chat actions persist claims before resource writes. Pending/uncertain actions can be reconciled by the Ref after manually inspecting and correcting resources. Reconciliation records the decision and original claim and adjusts card state, without repeating the resource write. This distinction matters after a partially completed operation.

Manual edits and direct low-level document calls remain possible. Network failures spanning multiple documents still require Ref inspection; do not describe these operations as atomic or promise automatic rollback after a disconnect.

## Containers and imported content

Containers are not implemented in this pass. Current ground loot still represents one item. Keep private Ref preparation, discovering a scene object, inspecting contents, and taking/depositing items as separate design decisions. Do not expose prepared world actors merely to enable scene interaction.

The PDF ingestion module is external. Existing importer entry points and content contracts are preserved. No parser or content pipeline redesign is included here.

## Verification

Run `node --test tests/*.test.mjs`. Release automation runs this suite before packaging. Local generated-content integration checks skip when that content is absent.

The Node suite uses Foundry stubs. Before release, also verify with a Ref and two player clients: partial backpack scatter, simultaneous usage checks, stale damage and Rest dialogs, ownership rejection, recovery after an uncertain chat action or partial Rest update, and existing map-loot visibility. Check the large damage and Rest dialogs in Foundry after moving them between windows and changing text size. Automated tests do not replace that live check.
