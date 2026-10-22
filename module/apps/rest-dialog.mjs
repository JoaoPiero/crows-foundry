import { CrowsChatActions } from "../chat-actions.mjs";
import { escapeHTML } from "../chat-state.mjs";
import { restState } from "../rest.mjs";
import { wearableState } from "../wearables.mjs";

export function showRestDialog(actor) {
  const state = restState(actor), snapshot = JSON.stringify(state), wearables = wearableState(actor);
  const gear = state.equipment.filter(item => item.current < item.max);
  let saving = false;
  const dialog = new Dialog({
    title: `${actor.name}: Rest`,
    content: `<form class="crows-dialog-form crows-rest-form">
      <p class="rest-intro">Apply recovery after a completed rest.</p>
      ${wearables.overLimit ? `<p class="rest-warning" role="alert">${escapeHTML(wearables.warning)}</p>` : ""}
      <div class="rest-location"><label>Rest location<select name="location"><option value="safe">Outside Miasma</option><option value="miasma">In Miasma</option></select></label>
        ${state.cruelty !== null ? `<label class="rest-choice rest-cruelty"><input type="checkbox" name="clearCruelty"${state.cruelty > 0 ? " checked" : ""}><span>Clear Cruelty <small>Current: ${state.cruelty}. Uncheck for location exceptions.</small></span></label>` : ""}
      </div>
      <section><h3>Wounds to clear</h3>
        ${state.wounds.length ? `<p class="rest-hint">Select the slots to heal. Include exhaustion or extra recovery as appropriate.</p>
        <div class="rest-wounds">${state.wounds.map(n => `<label class="rest-choice"><input type="checkbox" name="wound" value="${n}"><span>Slot ${n}</span></label>`).join("")}</div>` : '<p class="rest-hint">No wounds to clear.</p>'}
      </section>
      <section><h3>Recharge equipment</h3>
        ${gear.length ? `<p class="rest-hint">Selected items refill to their recorded maximum.</p><div class="rest-gear">${gear.map(item => `<label class="rest-choice"><input type="checkbox" name="rechargeItem" value="${escapeHTML(item.id)}" checked><span>${escapeHTML(item.name)}<small>${item.current} → ${item.max} UD</small></span></label>`).join("")}</div>` : '<p class="rest-hint">No carried gear needs a rest recharge.</p>'}
      </section>
      <section class="rest-preview" aria-label="Recovery preview"><h3>Recovery preview</h3><ul data-rest-preview aria-live="polite"></ul></section>
      <p class="rest-hint" data-miasma-reminder hidden>After resting in Miasma, resolve the human's resistance test on their sheet.</p>
      <p class="rest-hint">Rations, activities, special bonuses and ongoing effects must be managed manually.</p>
      <p class="rest-book-reference">Rules Booklet (Playtest 3), PDF pp. 13, 15–17, 27–28.</p>
      <p data-error role="alert" hidden></p>
      <footer class="rest-footer"><button type="button" data-cancel>Cancel</button><button type="button" data-complete-rest>Complete Rest</button></footer>
    </form>`, buttons: {}, render: html => {
      const form = html.find('.crows-rest-form')[0], location = form.elements.location;
      const cruelty = form.elements.clearCruelty, errorMessage = form.querySelector('[data-error]');
      const save = form.querySelector('[data-complete-rest]'), cancel = form.querySelector('[data-cancel]');
      const chosen = name => Array.from(form.querySelectorAll(`input[name="${name}"]:checked`), input => input.value);
      const options = () => ({
        inMiasma: location.value === "miasma", clearCruelty: !!cruelty?.checked && !cruelty.disabled,
        wounds: chosen('wound').map(Number), rechargeItems: chosen('rechargeItem')
      });
      const preview = () => {
        const value = options();
        const lines = [`Stamina: ${state.stamina.value} → ${state.stamina.max}`,
        `Normal Effort: ${state.effort.value} → ${value.inMiasma ? state.effort.value : state.effort.max}`,
        `Clear wounds: ${value.wounds.length ? value.wounds.map(n => `Slot ${n}`).join(", ") : "none selected"}`,
        ...(state.cruelty !== null ? [`Cruelty: ${state.cruelty} → ${value.clearCruelty ? 0 : state.cruelty}`] : []),
        `Recharge equipment: ${value.rechargeItems.length} selected`,
        `Expire temporary Effort sources and their training: ${state.effort.bonuses.length}`];
        form.querySelector('[data-rest-preview]').innerHTML = lines.map(line => `<li>${escapeHTML(line)}</li>`).join("");
        form.querySelector('[data-miasma-reminder]').hidden = !value.inMiasma;
      };
      location.addEventListener('change', () => {
        if (cruelty) { cruelty.disabled = location.value === "miasma"; if (cruelty.disabled) cruelty.checked = false; }
        preview(); dialog.setPosition({ height: "auto" });
      });
      form.addEventListener('change', preview);
      form.addEventListener('submit', event => event.preventDefault());
      cancel.addEventListener('click', () => { if (!saving) dialog.close(); });
      save.addEventListener('click', async () => {
        if (saving) return;
        const draft = options();
        saving = true;
        form.querySelectorAll('input, select, button').forEach(el => { el.disabled = true; });
        try {
          await CrowsChatActions.request({ action: "rest", actorUuid: actor.uuid, snapshot, options: draft });
          await dialog.close();
          ui.notifications.info(`${actor.name}: rest recovery applied.`);
        } catch (error) {
          errorMessage.textContent = error.message;
          errorMessage.hidden = false;
          cancel.textContent = "Close";
          dialog.setPosition({ height: "auto" });
        } finally { saving = false; cancel.disabled = false; }
      });
      preview();
    }
  }, { width: 560, classes: ["crows", "dialog", "crows-dialog", "crows-rest-dialog"] });
  return dialog.render(true);
}
