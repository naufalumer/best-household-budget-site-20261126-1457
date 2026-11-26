// Money, date and percent formatting for HearthLedger. One job: turn numbers into
// the strings a household reads, the same way on every page.

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const num = new Intl.NumberFormat('en-US');

export function money(n) {
  return usd.format(n);
}

export function money0(n) {
  return usd0.format(n);
}

export function signedMoney(n) {
  return (n < 0 ? '−' : '+') + usd.format(Math.abs(n));
}

export function plain(n) {
  return num.format(n);
}

export function pct(n, digits = 0) {
  return `${(n * 100).toFixed(digits)}%`;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function monthKey(year, month) {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function monthShort(key) {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS_SHORT[m - 1]} ${String(y).slice(2)}`;
}

export function monthKeyOf(dateStr) {
  return dateStr.slice(0, 7);
}

export function dateLabel(dateStr) {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${MONTHS_SHORT[m - 1]} ${d}`;
}

export function fullDateLabel(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

export function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

export function todayKey() {
  const t = new Date();
  return monthKey(t.getFullYear(), t.getMonth() + 1);
}

export function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
