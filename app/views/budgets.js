// HearthLedger budgets page — one card per category with its limit, what has been
// spent, and what is left; every limit is editable in place. One job: show whether
// the household is living inside its plan, and let it change the plan.

import { escapeHtml, money0, monthLabel, pct } from '../format.js';
import { budgetsFor, setBudget, totalsFor } from '../store.js';
import { closeModal, openModal, toast } from '../ui.js';

export function renderBudgets(app, month) {
  const budgets = budgetsFor(month).filter((b) => b.limit > 0 || b.spent > 0);
  const totals = totalsFor(month);
  const totalLimit = budgets.filter((b) => b.kind !== 'savings').reduce((s, b) => s + b.limit, 0);
  const totalSpent = budgets.reduce((s, b) => s + (b.kind === 'savings' ? 0 : b.spent), 0);
  const savingsPlanned = budgets.filter((b) => b.kind === 'savings').reduce((s, b) => s + b.limit, 0);

  app.innerHTML = `
  <div class="page-head">
    <div>
      <h1>Budgets — ${monthLabel(month)}</h1>
      <p>Fourteen envelopes for the month. Rent is fixed; the rest is a choice. Tap a limit
      to change it — the new figure is saved at once and the dashboard follows it.</p>
    </div>
    <div class="card" style="padding:.7rem 1rem">
      <div class="label" style="font-size:.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--muted)">Planned spending</div>
      <div style="font-family:Georgia,serif;font-size:1.4rem;font-weight:700;color:var(--green-deep)">${money0(totalSpent)} of ${money0(totalLimit)}</div>
    </div>
  </div>

  <div class="grid grid-2">
    ${budgets.map((b) => {
      const share = b.limit > 0 ? b.spent / b.limit : 0;
      const isSavings = b.kind === 'savings';
      const cls = isSavings ? '' : share >= 1 ? 'over' : share >= 0.85 ? 'warm' : '';
      const kindNote = isSavings
        ? b.remaining >= 0 ? 'Set aside, not spent' : 'Saved ahead of the plan — good'
        : '';
      const footText = isSavings
        ? b.remaining >= 0 ? `${money0(b.remaining)} still to set aside` : `${money0(-b.remaining)} more than planned`
        : b.remaining >= 0 ? `${money0(b.remaining)} left for the month` : `${money0(-b.remaining)} over the limit`;
      return `<section class="card" aria-label="${escapeHtml(b.name)} budget">
        <div class="goal-top">
          <h2 style="margin:0"><span class="dot" style="display:inline-block;width:11px;height:11px;border-radius:50%;background:${b.color};margin-right:.45rem"></span>${escapeHtml(b.name)}</h2>
          <button class="btn btn-small" type="button" data-budget="${b.id}">Edit limit</button>
        </div>
        <p class="sub">${kindNote || `${pct(share)} of the month’s plan used`}</p>
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <span style="font-family:Georgia,serif;font-size:1.5rem;font-weight:700;color:var(--green-deep)">${money0(b.spent)}</span>
          <span style="color:var(--muted)">of ${money0(b.limit)} planned</span>
        </div>
        <div class="bar ${cls}" style="margin:.5rem 0 .4rem"><span style="width:${Math.min(100, Math.round(share * 100))}%"></span></div>
        <div style="font-size:.9rem;color:${!isSavings && b.remaining < 0 ? 'var(--red)' : 'var(--ink-soft)'};font-weight:${!isSavings && b.remaining < 0 ? 700 : 400}">
          ${footText}
        </div>
      </section>`;
    }).join('')}
  </div>

  <div class="callout" style="margin-top:1rem">
    <p><b>A note on the plan:</b> the Alvarez budget leaves about ${money0(Math.max(0, totals.income - totalLimit - savingsPlanned))}
    of November’s ${money0(totals.income)} income unassigned on purpose — slack for the week nobody can predict.
    If a category runs over twice in a row, raise its limit and lower another; a budget that is never met is not a budget.</p>
  </div>`;

  app.querySelectorAll('[data-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const b = budgets.find((x) => x.id === btn.dataset.budget);
      if (!b) return;
      const modal = openModal(`
        <h2>${escapeHtml(b.name)} — monthly limit</h2>
        <form id="budgetForm">
          <label>Limit for ${monthLabel(month)} (USD)
            <span class="hint">Spent so far: ${money0(b.spent)}. Set 0 to remove this envelope.</span>
            <input type="number" name="limit" min="0" step="1" required value="${b.limit}">
          </label>
          <div class="form-actions">
            <button class="btn" type="button" data-close>Cancel</button>
            <button class="btn btn-primary" type="submit">Save limit</button>
          </div>
        </form>`);
      modal.querySelector('[data-close]').addEventListener('click', closeModal);
      modal.querySelector('#budgetForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const value = Number(new FormData(e.target).get('limit'));
        if (!Number.isFinite(value) || value < 0) {
          toast('The limit needs to be 0 or more.');
          return;
        }
        setBudget(month, b.id, value);
        closeModal();
        toast(`${b.name} limit set to ${money0(value)}.`);
        renderBudgets(app, month);
      });
    });
  });
}
