// Compatibility exports for callers that identify training by configured key or NPC ID.
import { expertiseChoices, spendEffort } from "./effort.mjs";

export function expertisePools(actor) {
  return expertiseChoices(actor);
}

export function expertisePool(actor, key) {
  return expertisePools(actor).find(([id]) => id === key)?.[1];
}

export function expertiseLabel(actor, key, labels = {}) {
  return actor?.type === "monster" ? expertisePool(actor, key)?.name ?? key : labels[key] ?? key;
}

export const spendChatExpertise = spendEffort;
