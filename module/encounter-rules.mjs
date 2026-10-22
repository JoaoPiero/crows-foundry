export const ENCOUNTER_RULES = 3;
export const DUNGEON_EN = 3;
export const TRAVEL_PACE_META = {
  slow: { hexes: 1, en: 2, test: "Edge on role tests" },
  normal: { hexes: 2, en: 4, test: "Unmodified role tests" },
  fast: { hexes: 3, en: 6, test: "Bane on role tests" }
};
export const LEGACY_TRAVEL_EN = { slow: 8, normal: 7, fast: 6 };

export function validateEN(en) {
  if (!Number.isSafeInteger(en) || en < 1) throw new Error("EN must be a whole number of 1 or more.");
  return en;
}

export function encounterOutcome(result, en) {
  validateEN(en);
  if (!Number.isInteger(result) || result < 1 || result > 10) throw new Error("An encounter check must roll 1d10.");
  return result === 1 ? "immediate" : result <= en ? "warning" : "quiet";
}

// Preserve the old chance for custom thresholds, subject to v3's minimum EN 1.
const convertLegacyEN = en => Math.max(1, 11 - en);

/** Reads are pure; the next authorized state write persists the version marker. */
export function migrateDungeonEN(current) {
  if (current.encounterRules >= ENCOUNTER_RULES) return current;
  const old = current.en;
  const en = Number.isSafeInteger(old) ? ({9: 3, 8: 4, 7: 5}[old] ?? convertLegacyEN(old)) : DUNGEON_EN;
  return { ...current, en, encounterRules: ENCOUNTER_RULES, enMigration: { originalEN: old ?? null } };
}

export function migrateTravelEN(current) {
  if (current.encounterRules >= ENCOUNTER_RULES) return current;
  const state = structuredClone(current);
  state.encounterRules = 2;
  // A completed day is history. Only convert it if the Ref reopens a live step.
  if (!state.session || state.step === "complete") return state;
  state.enMigration = { travelEN: state.travelEN ?? null, restEN: state.restEN ?? null };
  state.adjusted ??= {};
  for (const field of ["travelEN", "restEN"]) {
    if (!Number.isSafeInteger(state[field])) continue;
    const untouched = current.adjusted && !current.adjusted[field] && state[field] === LEGACY_TRAVEL_EN[state.pace];
    state[field] = untouched ? TRAVEL_PACE_META[state.pace].en : convertLegacyEN(state[field]);
    if (!untouched) state.adjusted[field] = true;
  }
  // The sign of existing role adjustments follows the new direction of risk.
  for (const record of Object.values(state.records ?? {})) {
    for (const field of ["travelEN", "restEN"]) {
      if (Number.isSafeInteger(record[field])) record[field] = -record[field] || 0;
    }
  }
  state.encounters = (state.encounters ?? []).map(check => ({ ...check, encounterRules: check.encounterRules ?? 2 }));
  state.encounterRules = ENCOUNTER_RULES;
  return state;
}

/** Manual results count once filled in; blank placeholders do not count. */
export function encounterProgress(checks = []) {
  const completed = checks.filter(check => String(check.result ?? "").trim());
  return {
    travel: completed.filter(check => check.kind !== "Rest").length,
    rest: completed.filter(check => check.kind === "Rest").length
  };
}
