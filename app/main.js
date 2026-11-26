// HearthLedger boot and router — one job: read the hash, render the right page,
// and keep the month picker, the quick-add button and the footer wired up.

import { currentMonth, resetDemo } from './store.js';
import { fillMonthSelect, setActiveNav, toast, transactionForm } from './ui.js';
import { renderDashboard } from './views/dashboard.js';
import { renderTransactions } from './views/transactions.js';
import { renderBudgets } from './views/budgets.js';
import { renderGoals } from './views/goals.js';
import { renderReports } from './views/reports.js';

const app = document.getElementById('app');
const monthSelect = document.getElementById('monthSelect');

let month = currentMonth();
let route = 'dashboard';

function parseHash() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  const [name] = hash.split('/');
  return ['dashboard', 'transactions', 'budgets', 'goals', 'reports'].includes(name) ? name : 'dashboard';
}

function render() {
  route = parseHash();
  setActiveNav(route);
  fillMonthSelect(monthSelect, month);
  window.scrollTo(0, 0);
  if (route === 'dashboard') renderDashboard(app);
  else if (route === 'transactions') renderTransactions(app, month);
  else if (route === 'budgets') renderBudgets(app, month);
  else if (route === 'goals') renderGoals(app);
  else if (route === 'reports') renderReports(app, month);
}

monthSelect.addEventListener('change', () => {
  month = monthSelect.value;
  render();
});

document.getElementById('quickAddBtn').addEventListener('click', () => {
  transactionForm({ onSaved: render });
});

document.getElementById('resetDemoBtn').addEventListener('click', () => {
  resetDemo();
  month = currentMonth();
  toast('Demo data reset to the Alvarez household’s November.');
  render();
});

window.addEventListener('hashchange', render);
render();
