// HearthLedger reports page — the month in context: income against spending across
// the months on file, the categories ranked, the biggest payees, and a few plain
// sentences about what changed. One job: turn the ledger into a story the household
// can act on, and hand the month over as a CSV.

import { categoryById } from '../data.js';
import { escapeHtml, money, money0, monthLabel, monthShort, pct } from '../format.js';
import { monthsAvailable, toCsv, topPayees, totalsFor } from '../store.js';
import { drawCategoryBars, drawMonthBars } from '../charts.js';

function insightHtml(text) {
  return `<div class="insight">${text}</div>`;
}

export function renderReports(app, month) {
  const months = monthsAvailable().slice().reverse();
  const current = totalsFor(month);
  const other = months.find((m) => m !== month);
  const prev = other ? totalsFor(other) : null;
  const monthRows = months.map((m) => {
    const t = totalsFor(m);
    return { label: monthShort(m), income: t.income, spent: t.spent };
  });
  const cats = [...current.byCategory.entries()]
    .filter(([id]) => categoryById(id).kind === 'expense')
    .map(([id, value]) => ({ name: categoryById(id).name, value, color: categoryById(id).color }))
    .sort((a, b) => b.value - a.value);
  const payees = topPayees(month, 5);
  const biggest = [...current.byCategory.entries()]
    .filter(([id]) => categoryById(id).kind === 'expense')
    .sort((a, b) => b[1] - a[1])[0];

  const insights = [];
  if (prev) {
    const dSpend = current.spent - prev.spent;
    insights.push(dSpend <= 0
      ? `<b>Spending fell ${money0(-dSpend)}</b> against ${monthLabel(other)} — the household kept ${pct(Math.abs(dSpend) / Math.max(1, prev.spent))} more of its money.`
      : `<b>Spending rose ${money0(dSpend)}</b> against ${monthLabel(other)} (${pct(dSpend / Math.max(1, prev.spent))} more). Check the categories below for where it went.`);
    const dIncome = current.income - prev.income;
    insights.push(dIncome >= 0
      ? `<b>Income is up ${money0(dIncome)}</b> on ${monthLabel(other)}, mostly Maya’s freelance work.`
      : `<b>Income is down ${money0(-dIncome)}</b> on ${monthLabel(other)} — freelance was quieter this month.`);
  }
  if (biggest) {
    insights.push(`<b>${escapeHtml(categoryById(biggest[0]).name)} is the biggest cost</b> at ${money0(biggest[1])} — ${pct(biggest[1] / Math.max(1, current.spent))} of everything spent. Rent alone is most of it, which is normal for a household; the part worth watching is what comes after rent.`);
  }
  const grocery = current.byCategory.get('groceries') || 0;
  insights.push(`<b>Groceries ran to ${money0(grocery)}</b> across ${monthLabel(month)} — about ${money0(grocery / 4)} a week for four people and a dog. That is the category where a small change (one fewer top-up shop a week) shows up fastest.`);

  app.innerHTML = `
  <div class="page-head">
    <div>
      <h1>Reports — ${monthLabel(month)}</h1>
      <p>Two months on file so far. The bars compare income with spending; the lists rank where the money went and to whom.</p>
    </div>
    <button class="btn btn-green" type="button" id="exportCsv">Download ${monthLabel(month)} as CSV</button>
  </div>

  <div class="grid grid-2">
    <section class="card" aria-labelledby="trend-title">
      <h2 id="trend-title">Income against spending</h2>
      <p class="sub">Green is money in, terracotta is money out, by month.</p>
      <div class="chart-wrap"><canvas class="chart" id="monthBars" aria-label="Bar chart of income and spending by month"></canvas></div>
      <div class="chart-legend">
        <span><span class="dot" style="background:#1d4d3b"></span>Income</span>
        <span><span class="dot" style="background:#c65d3b"></span>Spent</span>
      </div>
      <p style="margin-top:.8rem">November kept <b>${money0(current.left + current.saved)}</b> of its
      ${money0(current.income)} income — ${money0(current.saved)} moved to savings jars and
      ${money0(current.left)} left unspent.</p>
    </section>

    <section class="card" aria-labelledby="cats-title">
      <h2 id="cats-title">Spending by category</h2>
      <p class="sub">Ranked, largest first. Savings transfers are not spending and are left out.</p>
      <div class="chart-wrap"><canvas class="chart" id="catBars" aria-label="Bar chart of spending by category"></canvas></div>
    </section>
  </div>

  <div class="grid grid-2" style="margin-top:1rem">
    <section class="card" aria-labelledby="insights-title">
      <h2 id="insights-title">What changed</h2>
      <p class="sub">Read off the ledger, not guessed.</p>
      ${insights.map(insightHtml).join('')}
    </section>

    <section class="card" aria-labelledby="payees-title">
      <h2 id="payees-title">Biggest payees</h2>
      <p class="sub">Who got the most of ${monthLabel(month)}’s money.</p>
      ${payees.map((p, i) => `
        <div class="bill-row">
          <div><strong>${i + 1}. ${escapeHtml(p.payee)}</strong></div>
          <div><strong>${money(p.total)}</strong></div>
        </div>`).join('')}
      <p style="margin-top:.8rem">The weekly shop dominates because it is really seven small shops added together —
      <a href="#/transactions">the Transactions page</a> shows each one.</p>
    </section>
  </div>`;

  const bars = app.querySelector('#monthBars');
  if (bars) drawMonthBars(bars, monthRows);
  const catBars = app.querySelector('#catBars');
  if (catBars) drawCategoryBars(catBars, cats.slice(0, 10));

  app.querySelector('#exportCsv').addEventListener('click', () => {
    const blob = new Blob([toCsv(month)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hearthledger-${month}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });
}
