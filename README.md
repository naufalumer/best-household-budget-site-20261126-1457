# best-household-budget-site-20261126-1457

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/naufalumer/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/naufalumer/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

HearthLedger — a household budget book: track income and spending, set category budgets, save for goals, and see where the money goes, with real figures for a family of four. Works offline from static files, no account, no tracking.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser or on a phone.

## What is inside

- `app/` — the site itself: five pages on hash routes (dashboard, transactions, budgets, goals, reports), hand-drawn canvas charts, a working ledger with add/edit/delete, budget limits, savings jars, month-to-month reports, and CSV export. No build step, no network requests, no external fonts or libraries. Data is stored only in the browser's localStorage.
- `app/data.js` — the demo household (the Alvarez family: two adults, two children, one dog), with two months of real-figure transactions, budgets, goals, and recurring bills.
- `screenshots/` — four real renders of the site, one at phone size.
- `main.ts` — the hand-in program: copies `app/` and `screenshots/` to the output directory and writes `dossier.json` (Node 22).

---

<sub>Entered on [make.fun](https://make.fun/?ref=bye4mn13&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
