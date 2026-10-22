import { CrowsChatActions } from "../chat-actions.mjs";
import { escapeHTML } from "../chat-state.mjs";
import { effortMaximumForXP, effortSnapshot, expertiseChoices } from "../effort.mjs";
import { expertiseLabel } from "../expertise-pools.mjs";
import { EXPERTISES_CONFIG } from "../expertises.mjs";
import { showRestDialog } from "./rest-dialog.mjs";

const labels = Object.fromEntries(Object.values(EXPERTISES_CONFIG).flat().map(e => [e.key, e.label]));

export function renderEffortPanel(actor, editable) {
  const effort = actor.system.effort;
  if (!effort) return "";
  return `<section class="crows-effort-panel" aria-label="Effort">
    <div class="effort-heading"><strong>Effort: ${effort.value} / ${effort.max}</strong>
      ${editable ? '<button type="button" data-effort-action="manage">Manage</button><button type="button" data-effort-action="rest">Rest</button>' : ""}</div>
    ${effort.bonuses.map(b => `<div>${escapeHTML(b.label)}: <strong>${b.value}</strong>${b.expertise ? ` — ${escapeHTML(expertiseLabel(actor, b.expertise, labels))} only; temporarily trained` : ""}</div>`).join("")}
    <p>Use an expertise on a roll’s chat card to spend 1 Effort for +1 tier.</p>
  </section>`;
}

export function bindEffortControls(html, actor) {
  html.find('[data-effort-action]').click(event => {
    event.preventDefault(); event.stopPropagation();
    if (!actor.isOwner) return;
    if (event.currentTarget.dataset.effortAction === "rest") showRestDialog(actor);
    else showEffortDialog(actor);
  });
}

function renderEffortGrant(actor, bonus) {
  const choices = expertiseChoices(actor);
  const options = choices.map(([key]) => `<option value="${escapeHTML(key)}"${key === bonus.expertise ? " selected" : ""}>${escapeHTML(expertiseLabel(actor, key, labels))}</option>`).join("");
  const missing = bonus.expertise && !choices.some(([key]) => key === bonus.expertise);
  return `<li class="effort-grant" data-grant-id="${escapeHTML(bonus.id)}">
    <label class="effort-grant-source">Source<input type="text" data-grant-label value="${escapeHTML(bonus.label)}" placeholder="Lore Book, Mind Gift…" required></label>
    <label class="effort-grant-value">Remaining<input type="number" data-grant-value value="${bonus.value}" min="0" step="1" required></label>
    <label class="effort-grant-restriction">Expertise<select data-grant-expertise><option value=""${!bonus.expertise ? " selected" : ""}>Any trained expertise</option>${options}${missing ? `<option value="${escapeHTML(bonus.expertise)}" selected>${escapeHTML(bonus.expertise)} (unavailable)</option>` : ""}</select></label>
    <button type="button" class="effort-grant-remove" data-remove-grant aria-label="Remove temporary Effort source">Remove</button>
  </li>`;
}

export function showEffortDialog(actor) {
  const snapshot = effortSnapshot(actor);
  const effort = JSON.parse(snapshot);
  let saving = false;
  const dialog = new Dialog({ title: `${actor.name}: Manage Effort`,
    content: `<form class="crows-dialog-form crows-effort-editor">
      <section class="effort-normal">
        <h3>Normal Effort</h3>
        <div class="effort-fields"><label>Current<input type="number" name="value" min="0" step="1" value="${effort.value}" required></label>
        <label>Maximum<input type="number" name="max" min="0" step="1" value="${effort.max}" required></label></div>
        ${actor.type === "crow" ? `<p class="effort-hint">Level-table maximum at current TXP: ${effortMaximumForXP(actor.system.totalXP)}.</p>` : ""}
      </section>
      <section class="effort-temporary" aria-label="Temporary Effort">
        <div class="effort-list-heading"><h3>Temporary Effort</h3><button type="button" data-add-grant aria-label="Add temporary Effort"><i class="fas fa-plus" aria-hidden="true"></i> Add</button></div>
        <ul class="effort-grants" data-grants aria-label="Temporary Effort sources">${effort.bonuses.map(bonus => renderEffortGrant(actor, bonus)).join("")}</ul>
        <p class="effort-empty" data-empty${effort.bonuses.length ? " hidden" : ""}>No temporary Effort. Add a source to get started.</p>
      </section>
      <p class="effort-book-reference">Rules Booklet (Playtest 3), PDF p. 8: Effort &amp; Expertise. For temporary grants, see the source item or spell.</p>
      <p data-error role="alert" hidden></p>
      <footer class="effort-editor-footer"><span class="effort-hint">Changes apply on save.</span><div class="effort-editor-actions"><button type="button" data-cancel>Cancel</button><button type="button" data-save>Save Effort</button></div></footer>
    </form>`,
    buttons: {},
    render: html => {
      const form = html.find('.crows-effort-editor')[0];
      const list = form.querySelector('[data-grants]');
      const empty = form.querySelector('[data-empty]');
      const errorMessage = form.querySelector('[data-error]');
      const addButton = form.querySelector('[data-add-grant]');
      const number = input => {
        const text = input.value.trim();
        return text ? Number(text) : NaN;
      };
      addButton.addEventListener('click', () => {
        if (saving) return;
        list.insertAdjacentHTML('beforeend', renderEffortGrant(actor, {
          id: foundry.utils.randomID(), label: "", value: 1, expertise: ""
        }));
        empty.hidden = true;
        dialog.setPosition({ height: "auto" });
        list.lastElementChild.querySelector('[data-grant-label]').focus();
      });
      list.addEventListener('click', event => {
        if (saving || !event.target.closest('[data-remove-grant]')) return;
        const row = event.target.closest('[data-grant-id]');
        const next = row.nextElementSibling ?? row.previousElementSibling;
        row.remove();
        empty.hidden = list.children.length > 0;
        dialog.setPosition({ height: "auto" });
        (next?.querySelector('[data-grant-label]') ?? addButton).focus();
      });
      form.querySelector('[data-cancel]').addEventListener('click', () => { if (!saving) dialog.close(); });
      form.querySelector('[data-save]').addEventListener('click', async () => {
        if (saving || !form.reportValidity()) return;
        saving = true;
        errorMessage.hidden = true;
        const controls = form.querySelectorAll('input, select, button');
        controls.forEach(control => { control.disabled = true; });
        try {
          const bonuses = Array.from(list.children, row => ({
            id: row.dataset.grantId, label: row.querySelector('[data-grant-label]').value,
            value: number(row.querySelector('[data-grant-value]')), expertise: row.querySelector('[data-grant-expertise]').value
          }));
          await CrowsChatActions.request({ action: "effort-edit", actorUuid: actor.uuid, snapshot,
            draft: { value: number(form.querySelector('[name="value"]')), max: number(form.querySelector('[name="max"]')), bonuses } });
          await dialog.close();
        } catch (error) {
          errorMessage.textContent = error.message;
          errorMessage.hidden = false;
          dialog.setPosition({ height: "auto" });
        } finally {
          saving = false;
          controls.forEach(control => { control.disabled = false; });
        }
      });
    }
  }, { width: 560, classes: ["crows", "dialog", "crows-dialog", "crows-effort-dialog"] });
  return dialog.render(true);
}
