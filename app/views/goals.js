// HearthLedger goals page — the household's savings jars: what each goal costs, how
// much is in the jar, and how far there is to go. Money can be added to a jar, a new
// jar started, and a finished jar closed. One job: make saving visible and concrete.

import { escapeHtml, money0, pct } from '../format.js';
import { addGoal, addToGoal, deleteGoal, state } from '../store.js';
import { closeModal, openModal, toast } from '../ui.js';

function goalCard(g) {
  const share = g.target > 0 ? g.saved / g.target : 0;
  const done = g.saved >= g.target;
  return `<section class="card goal-card ${done ? 'done' : ''}" aria-label="${escapeHtml(g.name)}">
    <div class="goal-top">
      <h2 style="margin:0">${escapeHtml(g.name)}</h2>
      ${done ? '<span class="pill" style="background:var(--gold-soft);color:#7a5c10">Reached</span>' : ''}
    </div>
    <p class="sub">${escapeHtml(g.note || '')}</p>
    <div style="display:flex;justify-content:space-between;align-items:baseline">
      <span class="saved">${money0(g.saved)}</span>
      <span class="target">of ${money0(g.target)} · ${pct(share)} there</span>
    </div>
    <div class="bar ${share >= 1 ? 'warm' : ''}"><span style="width:${Math.min(100, Math.round(share * 100))}%"></span></div>
    <div class="goal-foot">
      <span>${g.monthly > 0 ? `${money0(g.monthly)} a month goes in` : 'No standing transfer'}</span>
      <span>${money0(Math.max(0, g.target - g.saved))} to go</span>
    </div>
    <div class="form-actions" style="margin-top:.8rem">
      <button class="btn btn-small btn-danger" type="button" data-remove-goal="${g.id}">Remove</button>
      <button class="btn btn-small btn-green" type="button" data-add-goal="${g.id}">+ Add money</button>
    </div>
  </section>`;
}

export function renderGoals(app) {
  const goals = state.goals;
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  const monthly = goals.reduce((s, g) => s + g.monthly, 0);

  app.innerHTML = `
  <div class="page-head">
    <div>
      <h1>Savings goals</h1>
      <p>Four jars on the kitchen shelf. ${money0(totalSaved)} of ${money0(totalTarget)} is already in them,
      and ${money0(monthly)} a month goes in on payday, before anything else gets spent.</p>
    </div>
    <button class="btn btn-primary" type="button" id="newGoalBtn">+ New goal</button>
  </div>

  <div class="grid grid-2">
    ${goals.map(goalCard).join('')}
  </div>

  <div class="callout" style="margin-top:1rem">
    <p><b>Why jars, not one pot:</b> a single savings balance gets spent on the first emergency.
    Named jars stay put — the road trip money is never quietly eaten by a broken washing machine,
    because the washing machine has a jar of its own.</p>
  </div>`;

  app.querySelectorAll('[data-add-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const goal = goals.find((g) => g.id === btn.dataset.addGoal);
      if (!goal) return;
      const modal = openModal(`
        <h2>Add money to “${escapeHtml(goal.name)}”</h2>
        <form id="goalForm">
          <label>Amount (USD)
            <span class="hint">${money0(goal.saved)} in the jar now, ${money0(goal.target)} is the goal.</span>
            <input type="number" name="amount" min="0.01" step="0.01" required value="${goal.monthly || ''}" placeholder="50.00">
          </label>
          <div class="form-actions">
            <button class="btn" type="button" data-close>Cancel</button>
            <button class="btn btn-primary" type="submit">Add to jar</button>
          </div>
        </form>`);
      modal.querySelector('[data-close]').addEventListener('click', closeModal);
      modal.querySelector('#goalForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const value = Number(new FormData(e.target).get('amount'));
        if (!Number.isFinite(value) || value <= 0) {
          toast('Add more than $0.');
          return;
        }
        addToGoal(goal.id, value);
        closeModal();
        toast(`${money0(value)} added to ${goal.name}.`);
        renderGoals(app);
      });
    });
  });

  app.querySelectorAll('[data-remove-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const goal = goals.find((g) => g.id === btn.dataset.removeGoal);
      if (!goal) return;
      const modal = openModal(`
        <h2>Remove “${escapeHtml(goal.name)}”?</h2>
        <p>The jar holds ${money0(goal.saved)}. Removing it does not move the money anywhere —
        move it to another jar first if it still matters.</p>
        <div class="form-actions">
          <button class="btn" type="button" data-close>Keep it</button>
          <button class="btn btn-danger" type="button" id="confirmRemoveGoal">Remove goal</button>
        </div>`);
      modal.querySelector('[data-close]').addEventListener('click', closeModal);
      modal.querySelector('#confirmRemoveGoal').addEventListener('click', () => {
        deleteGoal(goal.id);
        closeModal();
        toast('Goal removed.');
        renderGoals(app);
      });
    });
  });

  app.querySelector('#newGoalBtn').addEventListener('click', () => {
    const modal = openModal(`
      <h2>Start a new goal</h2>
      <form id="newGoalForm">
        <label>What are you saving for?
          <input type="text" name="name" required maxlength="60" placeholder="A new bike for Leo">
        </label>
        <div class="form-row">
          <label>Target (USD)
            <input type="number" name="target" min="1" step="1" required placeholder="300">
          </label>
          <label>Already saved (USD)
            <input type="number" name="saved" min="0" step="0.01" value="0">
          </label>
        </div>
        <label>Monthly transfer (USD) <span class="hint">Optional — what goes in on payday.</span>
          <input type="number" name="monthly" min="0" step="1" value="0">
        </label>
        <label>Note <span class="hint">Optional — why this jar matters.</span>
          <input type="text" name="note" maxlength="120" placeholder="For Leo’s birthday in March">
        </label>
        <div class="form-actions">
          <button class="btn" type="button" data-close>Cancel</button>
          <button class="btn btn-primary" type="submit">Create goal</button>
        </div>
      </form>`);
    modal.querySelector('[data-close]').addEventListener('click', closeModal);
    modal.querySelector('#newGoalForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      const target = Number(data.get('target'));
      if (!String(data.get('name')).trim() || !Number.isFinite(target) || target <= 0) {
        toast('Give the goal a name and a target above $0.');
        return;
      }
      addGoal({
        name: String(data.get('name')).trim(),
        target,
        saved: Math.max(0, Number(data.get('saved')) || 0),
        monthly: Math.max(0, Number(data.get('monthly')) || 0),
        note: String(data.get('note') || '').trim(),
      });
      closeModal();
      toast('Goal created.');
      renderGoals(app);
    });
  });
}
