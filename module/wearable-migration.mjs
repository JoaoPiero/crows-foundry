import { enqueueAction } from "./action-queue.mjs";
import { wearableMigrationUpdates } from "./wearables.mjs";

const isAuthority = () => game.user?.isGM && game.users?.activeGM?.id === game.user.id;

/** Recompute minimal patches inside the same client queue as transfers and resources. */
export function migrateActorWearables(actor) {
  return enqueueAction(async () => {
    if (!isAuthority() || actor?.pack || !["crow", "monster"].includes(actor?.type)) return 0;
    const updates = wearableMigrationUpdates(actor);
    if (updates.length) await actor.updateEmbeddedDocuments("Item", updates, { crowsWearableMigration: true });
    return updates.length;
  });
}

/** Include inactive scenes' unlinked tokens; linked tokens share their world actor. */
export async function migrateWorldWearables() {
  const report = { actors: 0, items: 0, failures: [] };
  if (!isAuthority()) return report;
  const actors = new Map(Array.from(game.actors ?? [], actor => [actor.uuid ?? actor, actor]));
  for (const scene of game.scenes ?? []) for (const token of scene.tokens ?? []) {
    if (!token.actorLink && token.actor) actors.set(token.actor.uuid ?? token.actor, token.actor);
  }
  for (const actor of actors.values()) {
    if (!isAuthority()) break;
    try {
      const count = await migrateActorWearables(actor);
      if (count) { report.actors++; report.items += count; }
    } catch (error) {
      report.failures.push({ uuid: actor.uuid, name: actor.name, error: error.message });
    }
  }
  return report;
}
