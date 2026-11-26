// HearthLedger transactions page — the full ledger for a month: search, filter by
// category, add, edit and delete. One job: let the household see and fix every
// transaction, and nothing else.

import { CATEGORIES, categoryById } from '../data.js';
import { dateLabel, escapeHtml, money, monthLabel } from '../format.js';
import { deleteTransaction, totalsFor, transactionsFor } from '../store.js';
import { categoryPill, closeModal, openModal, toast, transactionForm } from '../ui.js';

let filterCategory = 'all';
let filterText = '';

function rowHtml(t) {
  const cat = categoryById(t.category);
  const amountClass = t.amount > 0 ? 'amount-in' : t.category === 'savings' ? 'amount-save' : 'amount-out';
  return `<tr>
    <td style="white-space:nowrap">${dateLabel(t.date)}</td>
    <td><span class="payee">${escapeHtml(t.payee)}</span>${t.note ? `<div class="meta">${escapeHtml(t.note)}</div>` : ''}</td>
    <td class="hide-phone">${categoryPill(t.category)}</td>
    <td class="num ${amountClass}">${money(t.amount)}</td>
    <td class="num" style="white-space:nowrap">
      <button class="btn btn-small" type="button" data-edit="${t.id}">Edit</button>
      <button class="btn btn-small btn-danger" type="button" data-delete="${t.id}">Delete</button>
    </td>
  </tr>`;
}

function filtered(month) {
  return transactionsFor(month).filter((t) => {
    if (filterCategory !== 'all' && t.category !== filterCategory) return false;
    if (filterText) {
      const hay = `${t.payee} ${t.note || ''} ${categoryById(t.category).name}`.toLowerCase();
      if (!hay.includes(filterText)) return false;
    }
    return true;
  });
}

export function renderTransactions(app, month) {
  const totals = totalsFor(month);
  const list = filtered(month);

  app.innerHTML = `
  <div class="page-head">
    <div>
      <h1>Transactions — ${monthLabel(month)}</h1>
      <p>${list.length} shown · ${money(totals.income)} in, ${money(totals.spent)} out, ${money(totals.saved)} to savings.
      Every row can be edited or deleted; changes are saved in your browser straight away.</p>
    </div>
    <button class="btn btn-primary" type="button" id="addTxBtn">+ Add transaction</button>
  </div>

  <div class="toolbar" role="search">
    <label><span>Search payee or note</span>
      <input type="search" id="txSearch" placeholder="e.g. market, pizza, payroll" value="${escapeHtml(filterText)}">
    </label>
    <label><span>Category</span>
      <select id="txCategory">
        <option value="all">All categories</option>
        ${CATEGORIES.map((c) => `<option value="${c.id}"${c.id === filterCategory ? ' selected' : ''}>${c.name}</option>`).join('')}
      </select>
    </label>
    <button class="btn" type="button" id="clearFilters">Clear</button>
  </div>

  <section class="card" aria-label="Transactions">
    ${list.length ? `<table>
      <thead><tr><th>Date</th><th>Payee</th><th class="hide-phone">Category</th><th class="num">Amount</th><th class="num">Actions</th></tr></thead>
      <tbody>${list.map(rowHtml).join('')}</tbody>
    </table>` : `<p class="empty">No transactions match. Try clearing the search or picking another category.</p>`}
  </section>`;

  app.querySelector('#addTxBtn').addEventListener('click', () => {
    transactionForm({ onSaved: () => renderTransactions(app, month) });
  });
  app.querySelector('#txSearch').addEventListener('input', (e) => {
    filterText = e.target.value.trim().toLowerCase();
    renderTransactions(app, month);
    const box = app.querySelector('#txSearch');
    box.focus();
    box.setSelectionRange(box.value.length, box.value.length);
  });
  app.querySelector('#txCategory').addEventListener('change', (e) => {
    filterCategory = e.target.value;
    renderTransactions(app, month);
  });
  app.querySelector('#clearFilters').addEventListener('click', () => {
    filterCategory = 'all';
    filterText = '';
    renderTransactions(app, month);
  });
  app.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tx = transactionsFor(month).find((t) => t.id === btn.dataset.edit);
      if (tx) transactionForm({ tx, onSaved: () => renderTransactions(app, month) });
    });
  });
  app.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tx = transactionsFor(month).find((t) => t.id === btn.dataset.delete);
      if (!tx) return;
      const modal = openModal(`
        <h2>Delete this transaction?</h2>
        <p><strong>${escapeHtml(tx.payee)}</strong> — ${money(tx.amount)} on ${dateLabel(tx.date)}.
        This cannot be undone.</p>
        <div class="form-actions">
          <button class="btn" type="button" data-close>Keep it</button>
          <button class="btn btn-danger" type="button" id="confirmDelete">Delete</button>
        </div>`);
      modal.querySelector('[data-close]').addEventListener('click', closeModal);
      modal.querySelector('#confirmDelete').addEventListener('click', () => {
        deleteTransaction(tx.id);
        closeModal();
        toast('Transaction deleted.');
        renderTransactions(app, month);
      });
    });
  });
}
