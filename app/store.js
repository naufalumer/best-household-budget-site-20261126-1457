// HearthLedger store — the household's data, kept in localStorage, and the sums
// every page reads. One job: hold state, persist it, and answer questions about it.

import { BUDGETS, CATEGORIES, GOALS, BILLS, TRANSACTIONS, LATEST_MONTH, categoryById } from './data.js';
import { monthKeyOf } from './format.js';

const STORAGE_KEY = 'hearthledger-v1';

function seedState() {
  return {
    transactions: TRANSACTIONS.map(([id, date, payee, category, amount, note]) => (
      { id, date, payee, category, amount, note: note || '' }
    )),
    budgets: JSON.parse(JSON.stringify(BUDGETS)),
    goals: JSON.parse(JSON.stringify(GOALS)),
    bills: JSON.parse(JSON.stringify(BILLS)),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export const state = loadState();

export function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the page still works for this visit.
  }
}

export function resetDemo() {
  const fresh = seedState();
  state.transactions = fresh.transactions;
  state.budgets = fresh.budgets;
  state.goals = fresh.goals;
  state.bills = fresh.bills;
  save();
}

export function monthsAvailable() {
  const keys = new Set(state.transactions.map((t) => monthKeyOf(t.date)));
  Object.keys(state.budgets).forEach((k) => keys.add(k));
  return [...keys].sort().reverse();
}

export function currentMonth() {
  const months = monthsAvailable();
  return months.includes(LATEST_MONTH) ? LATEST_MONTH : months[0];
}

export function transactionsFor(month) {
  return state.transactions
    .filter((t) => monthKeyOf(t.date) === month)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function totalsFor(month) {
  const txs = transactionsFor(month);
  let income = 0;
  let spent = 0;
  let saved = 0;
  const byCategory = new Map();
  for (const t of txs) {
    const cat = categoryById(t.category);
    if (cat.kind === 'income') income += t.amount;
    else if (cat.kind === 'savings') saved += -t.amount;
    else spent += -t.amount;
    byCategory.set(t.category, (byCategory.get(t.category) || 0) + -t.amount);
  }
  return { income, spent, saved, left: income - spent - saved, byCategory };
}

export function budgetsFor(month) {
  const monthBudgets = state.budgets[month] || {};
  return CATEGORIES
    .filter((c) => c.kind !== 'income')
    .map((c) => {
      const limit = monthBudgets[c.id] ?? 0;
      const spent = totalsFor(month).byCategory.get(c.id) || 0;
      return { ...c, limit, spent, remaining: limit - spent };
    });
}

export function budgetTotal(month) {
  return budgetsFor(month).reduce((s, b) => s + b.limit, 0);
}

export function addTransaction({ date, payee, category, amount, note }) {
  const id = `u${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
  const tx = { id, date, payee, category, amount, note: note || '' };
  state.transactions.push(tx);
  save();
  return tx;
}

export function updateTransaction(id, patch) {
  const tx = state.transactions.find((t) => t.id === id);
  if (!tx) return null;
  Object.assign(tx, patch);
  save();
  return tx;
}

export function deleteTransaction(id) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i === -1) return false;
  state.transactions.splice(i, 1);
  save();
  return true;
}

export function setBudget(month, categoryId, limit) {
  if (!state.budgets[month]) state.budgets[month] = {};
  state.budgets[month][categoryId] = Math.max(0, Math.round(limit * 100) / 100);
  save();
}

export function addToGoal(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return null;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  save();
  return goal;
}

export function addGoal({ name, target, saved, monthly, note }) {
  const id = `g${Date.now().toString(36)}`;
  const goal = { id, name, target, saved: saved || 0, monthly: monthly || 0, note: note || '' };
  state.goals.push(goal);
  save();
  return goal;
}

export function deleteGoal(goalId) {
  const i = state.goals.findIndex((g) => g.id === goalId);
  if (i === -1) return false;
  state.goals.splice(i, 1);
  save();
  return true;
}

export function upcomingBills(limit = 6) {
  return [...state.bills]
    .sort((a, b) => (a.due < b.due ? -1 : 1))
    .slice(0, limit);
}

export function topPayees(month, limit = 5) {
  const sums = new Map();
  for (const t of transactionsFor(month)) {
    if (t.amount >= 0) continue;
    sums.set(t.payee, (sums.get(t.payee) || 0) + -t.amount);
  }
  return [...sums.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([payee, total]) => ({ payee, total }));
}

export function toCsv(month) {
  const rows = [['Date', 'Payee', 'Category', 'Amount (USD)', 'Note']];
  for (const t of transactionsFor(month).slice().reverse()) {
    const q = (s) => `"${String(s).replaceAll('"', '""')}"`;
    rows.push([t.date, q(t.payee), categoryById(t.category).name, t.amount.toFixed(2), q(t.note || '')]);
  }
  return rows.map((r) => r.join(',')).join('\n');
}
