// HearthLedger shared UI — the modal, the toast, the month picker and the
// add/edit transaction form. One job: the pieces every page reuses.

import { CATEGORIES, categoryById } from './data.js';
import { escapeHtml, monthLabel } from './format.js';
import { addTransaction, monthsAvailable, updateTransaction } from './store.js';

const modalRoot = document.getElementById('modalRoot');
const toastRoot = document.getElementById('toastRoot');

export function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRoot.appendChild(el);
  window.setTimeout(() => el.remove(), 3200);
}

export function openModal(html) {
  modalRoot.innerHTML = `<div class="modal-backdrop"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const backdrop = modalRoot.firstElementChild;
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  return modalRoot.querySelector('.modal');
}

export function closeModal() {
  modalRoot.innerHTML = '';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

export function fillMonthSelect(select, current) {
  select.innerHTML = monthsAvailable()
    .map((m) => `<option value="${m}"${m === current ? ' selected' : ''}>${monthLabel(m)}</option>`)
    .join('');
}

export function setActiveNav(route) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === route);
  });
}

function categoryOptions(selectedId) {
  return CATEGORIES.map((c) => (
    `<option value="${c.id}"${c.id === selectedId ? ' selected' : ''}>${c.name}</option>`
  )).join('');
}

// The add/edit transaction form, as a modal. `onSaved` runs after a successful save.
export function transactionForm({ tx = null, onSaved }) {
  const isEdit = Boolean(tx);
  const today = new Date().toISOString().slice(0, 10);
  const modal = openModal(`
    <h2>${isEdit ? 'Edit transaction' : 'Add a transaction'}</h2>
    <form id="txForm">
      <div class="form-row">
        <label>Date
          <input type="date" name="date" required value="${tx ? tx.date : today}">
        </label>
        <label>Amount (USD)
          <span class="hint">Positive for money in, negative for money out.</span>
          <input type="number" name="amount" step="0.01" required value="${tx ? tx.amount : ''}" placeholder="-86.40">
        </label>
      </div>
      <label>Payee
        <input type="text" name="payee" required maxlength="80" value="${tx ? escapeHtml(tx.payee) : ''}" placeholder="Green Valley Market">
      </label>
      <label>Category
        <select name="category">${categoryOptions(tx ? tx.category : 'groceries')}</select>
      </label>
      <label>Note <span class="hint">Optional — what was it for?</span>
        <input type="text" name="note" maxlength="120" value="${tx ? escapeHtml(tx.note || '') : ''}" placeholder="Weekly shop">
      </label>
      <div class="form-actions">
        <button class="btn" type="button" data-close>Cancel</button>
        <button class="btn btn-primary" type="submit">${isEdit ? 'Save changes' : 'Add transaction'}</button>
      </div>
    </form>`);
  modal.querySelector('[data-close]').addEventListener('click', closeModal);
  modal.querySelector('#txForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const values = {
      date: String(data.get('date')),
      payee: String(data.get('payee')).trim(),
      category: String(data.get('category')),
      amount: Math.round(Number(data.get('amount')) * 100) / 100,
      note: String(data.get('note') || '').trim(),
    };
    if (!values.payee || !Number.isFinite(values.amount) || values.amount === 0) {
      toast('Give the transaction a payee and a non-zero amount.');
      return;
    }
    if (isEdit) updateTransaction(tx.id, values);
    else addTransaction(values);
    closeModal();
    toast(isEdit ? 'Transaction updated.' : 'Transaction added.');
    if (onSaved) onSaved();
  });
  const first = modal.querySelector('input[name="date"]');
  if (first) first.focus();
}

export function categoryPill(categoryId) {
  const c = categoryById(categoryId);
  return `<span class="pill" style="background:${c.color}22;color:${c.color}">${escapeHtml(c.name)}</span>`;
}
