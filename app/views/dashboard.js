// HearthLedger dashboard — the month at a glance: income, spending, what is left,
// where the money went, the budgets closest to their limit, the bills coming up,
// and the latest transactions. One job: answer "how are we doing this month?"

import { HOUSEHOLD, categoryById } from '../data.js';
import { dateLabel, daysInMonth, escapeHtml, money, money0, monthLabel, pct, todayKey } from '../format.js';
import { budgetsFor, currentMonth, state, totalsFor, transactionsFor, upcomingBills } from '../store.js';
import { drawDonut } from '../charts.js';
import { categoryPill } from '../ui.js';

function daysUntil(dateStr) {
  const msPerDay = 86400000;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${dateStr}T00:00:00`) - today) / msPerDay);
}

function statCard(label, value, note, tone) {
  return `<div class="card stat ${tone || ''}">
    <div class="label">${label}</div>
    <div class="value">${value}</div>
    <div class="note">${note}</div>
  </div>`;
}

export function renderDashboard(app) {
  const month = currentMonth();
  const totals = totalsFor(month);
  const savingsRate = totals.income > 0 ? totals.saved / totals.income : 0;
  const [my, mm] = month.split('-').map(Number);
  const daysLeft = month === todayKey()
    ? Math.max(0, daysInMonth(my, mm) - new Date().getDate())
    : 0;
  const dailyLeft = daysLeft > 0 ? totals.left / daysLeft : totals.left;
  const budgets = budgetsFor(month).filter((b) => b.limit > 0);
  const watched = [...budgets].sort((a, b) => (b.spent / b.limit) - (a.spent / a.limit)).slice(0, 4);
  const byCat = [...totals.byCategory.entries()]
    .filter(([id]) => categoryById(id).kind === 'expense')
    .map(([id, value]) => ({ name: categoryById(id).name, value, color: categoryById(id).color }))
    .sort((a, b) => b.value - a.value);
  const topCats = byCat.slice(0, 7);
  const bills = upcomingBills(5);
  const recent = transactionsFor(month).slice(0, 6);
  const spentShare = totals.income > 0 ? totals.spent / totals.income : 0;

  app.innerHTML = `
  <div class="page-head">
    <div>
      <h1>${monthLabel(month)} at home</h1>
      <p>${escapeHtml(HOUSEHOLD.name)} — ${escapeHtml(HOUSEHOLD.members)}. ${escapeHtml(HOUSEHOLD.home)}</p>
    </div>
    <a class="btn btn-green" href="#/transactions">See all transactions</a>
  </div>

  <div class="grid grid-4" style="margin-bottom:1rem">
    ${statCard('Income', money0(totals.income), 'Pay, freelance and everything coming in', 'good')}
    ${statCard('Spent', money0(totals.spent), `${pct(spentShare)} of income, on day-to-day living`, totals.spent > totals.income * 0.8 ? 'warn' : 'good')}
    ${statCard('Left to spend', money0(totals.left), totals.left >= 0
      ? daysLeft > 0
        ? `About ${money0(Math.max(0, dailyLeft))} a day for the rest of the month`
        : `Unspent at the end of ${monthLabel(month)}`
      : 'Over the month’s income — see Budgets', totals.left >= 0 ? 'good' : 'bad')}
    ${statCard('Saved this month', money0(totals.saved), `${pct(savingsRate)} of income moved to savings jars`, 'good')}
  </div>

  <div class="grid grid-2">
    <section class="card" aria-labelledby="spending-title">
      <h2 id="spending-title">Where the money went</h2>
      <p class="sub">Spending by category, ${monthLabel(month)} — rent is the big slice, as it should be.</p>
      <div class="chart-wrap"><canvas class="chart" id="donutChart" aria-label="Donut chart of spending by category"></canvas></div>
      <div class="chart-legend">${topCats.map((c) => (
        `<span><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.name)} · ${money0(c.value)}</span>`
      )).join('')}</div>
    </section>

    <section class="card" aria-labelledby="budgets-title">
      <h2 id="budgets-title">Budgets closest to the limit</h2>
      <p class="sub">Four categories to watch. <a href="#/budgets">All budgets</a></p>
      ${watched.map((b) => {
        const share = b.limit > 0 ? b.spent / b.limit : 0;
        const isSavings = b.kind === 'savings';
        const cls = isSavings ? '' : share >= 1 ? 'over' : share >= 0.85 ? 'warm' : '';
        const remainingText = isSavings
          ? b.remaining >= 0
            ? `${money0(b.remaining)} of the plan still to set aside`
            : `${money0(-b.remaining)} more than planned — saved ahead`
          : b.remaining >= 0
            ? `${money0(b.remaining)} left · ${pct(share)} used`
            : `${money0(-b.remaining)} over budget`;
        return `<div class="budget-row">
          <span class="cat"><span class="dot" style="background:${b.color}"></span>${escapeHtml(b.name)}</span>
          <span class="amounts">${money0(b.spent)} of ${money0(b.limit)}</span>
          <span class="bar ${cls}"><span style="width:${Math.min(100, Math.round(share * 100))}%"></span></span>
          <span class="remaining ${!isSavings && b.remaining < 0 ? 'over' : ''}">${remainingText}</span>
        </div>`;
      }).join('')}
    </section>
  </div>

  <div class="grid grid-2" style="margin-top:1rem">
    <section class="card" aria-labelledby="bills-title">
      <h2 id="bills-title">Bills coming up</h2>
      <p class="sub">The next five, in due order. Autopay is already set where it says so.</p>
      ${bills.map((bill) => `
        <div class="bill-row">
          <div><strong>${escapeHtml(bill.name)}</strong>${bill.autopay ? '<span class="autopay">Autopay</span>' : ''}
            <div class="meta">${bill.amountNote ? escapeHtml(bill.amountNote) : categoryById(bill.category).name}</div>
          </div>
          <div style="text-align:right">
            <strong>${money(bill.amount)}</strong>
            <div class="due ${daysUntil(bill.due) <= 12 ? 'soon' : ''}">due ${dateLabel(bill.due)}</div>
          </div>
        </div>`).join('')}
      <p style="margin-top:.8rem"><a href="#/budgets">Plan these into next month’s budgets</a></p>
    </section>

    <section class="card" aria-labelledby="recent-title">
      <h2 id="recent-title">Latest transactions</h2>
      <p class="sub">The newest six. <a href="#/transactions">All transactions</a></p>
      ${recent.map((t) => `
        <div class="tx-row">
          <div>
            <div class="payee" style="font-weight:600">${escapeHtml(t.payee)}</div>
            <div class="meta">${dateLabel(t.date)} · ${categoryPill(t.category)}</div>
          </div>
          <div class="num ${t.amount > 0 ? 'amount-in' : t.category === 'savings' ? 'amount-save' : 'amount-out'}">${money(t.amount)}</div>
        </div>`).join('')}
    </section>
  </div>

  <div class="callout" style="margin-top:1rem">
    <p><b>How to use this book:</b> add every transaction as it happens, check the budgets once a week,
    and move money to a goal on payday. The figures above are the Alvarez household’s real November —
    <a href="#/reports">the Reports page</a> shows how November compares with October.</p>
  </div>`;

  const donut = app.querySelector('#donutChart');
  if (donut) drawDonut(donut, topCats, totals.spent);
  return { month };
}

export function dashboardState() {
  return { month: currentMonth(), transactions: state.transactions.length };
}
