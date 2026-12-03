const SCOPE = "fvtt-crows-system";
const DOOM_SETTING = "doomState";

export const initialDoomState = () => ({ value: 0 });

export class CrowsDoom {
  static register(onChange) {
    game.settings.register(SCOPE, DOOM_SETTING, {
      scope: "world",
      config: false,
      type: Object,
      default: initialDoomState(),
      onChange: onChange ?? (() => {}),
    });
  }

  static getState() {
    return game.settings.get(SCOPE, DOOM_SETTING) ?? initialDoomState();
  }

  static async adjust(delta) {
    if (!game.user.isGM) return;
    const { value } = this.getState();
    await game.settings.set(SCOPE, DOOM_SETTING, { value: Math.max(0, value + delta) });
  }

  static async reset() {
    if (!game.user.isGM) return;
    await game.settings.set(SCOPE, DOOM_SETTING, initialDoomState());
  }

  static async spend(amount, reason) {
    if (!game.user.isGM) return;
    const { value } = this.getState();
    if (value < amount) return;
    await game.settings.set(SCOPE, DOOM_SETTING, { value: value - amount });
    await ChatMessage.create({
      content: `<div class="crows-roll-card"><div class="card-header"><i class="fas fa-skull-crossbones"></i> Doom Spent: ${amount}</div><div class="card-body"><p>${reason}</p><p class="flavor-sub">Doom remaining: ${value - amount}</p></div></div>`,
      speaker: { alias: "The Ref" }
    });
  }
}
