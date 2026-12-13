// ACF 255 bookkeeping helpers: every total, balance and trial balance shown in the lessons is computed here from
// the entries themselves, never typed in. Amounts are whole Ghana cedis.
export const n = (x) => (x < 0 ? `(${Math.abs(x).toLocaleString('en-US')})` : x.toLocaleString('en-US'));
export const ghs = (x) => `GHS ${n(x)}`;
const sum = (rows) => rows.reduce((a, [, v]) => a + v, 0);

/** Balance one account. dr / cr: [[detail, amount], …] → totals, the size of the balance and its side ('Dr' | 'Cr' | null). */
export function balance(dr, cr) {
  const d = sum(dr), c = sum(cr);
  return { dr: d, cr: c, total: Math.max(d, c), bal: Math.abs(d - c), side: d > c ? 'Dr' : c > d ? 'Cr' : null };
}

/** A T-account as HTML. closed: balance it off with c/d, totals and b/d. */
export function tacc(name, dr, cr, { closed = true } = {}) {
  const b = balance(dr, cr), L = dr.map((x) => [...x]), R = cr.map((x) => [...x]);
  if (closed && b.side) (b.side === 'Dr' ? R : L).push(['Balance c/d', b.bal, 'cd']);
  const k = Math.max(L.length, R.length), cell = (x) => (x ? `<td class="${x[2] || ''}">${x[0]}</td><td class="amt ${x[2] || ''}">${n(x[1])}</td>` : '<td></td><td></td>');
  const body = Array.from({ length: k }, (_, i) => `<tr>${cell(L[i])}${cell(R[i])}</tr>`).join('');
  const bd = ['Balance b/d', b.bal, 'bd'];
  const foot = closed ? `<tr class="tot"><td></td><td class="amt">${n(b.total)}</td><td></td><td class="amt">${n(b.total)}</td></tr>${b.side ? `<tr>${cell(b.side === 'Dr' ? bd : null)}${cell(b.side === 'Cr' ? bd : null)}</tr>` : ''}` : '';
  return `<div class="taccw"><table class="tacc"><tr><th>Dr</th><th colspan="2" class="nm">${name}</th><th>Cr</th></tr>${body}${foot}</table></div>`;
}

/** Post journal entries [{ dr, cr, amt }] to accounts: { name: { dr: [[other account, amt]], cr: […] } } */
export function post(entries) {
  const L = {}, a = (k) => (L[k] ||= { dr: [], cr: [] });
  for (const e of entries) { a(e.dr).dr.push([e.cr, e.amt]); a(e.cr).cr.push([e.dr, e.amt]); }
  return L;
}
/** Trial balance of a ledger: rows [name, debit, credit] and both totals. */
export function trial(L) {
  const rows = Object.entries(L).map(([k, v]) => { const b = balance(v.dr, v.cr); return [k, b.side === 'Dr' ? b.bal : 0, b.side === 'Cr' ? b.bal : 0]; }).filter((r) => r[1] || r[2]);
  return { rows, dr: rows.reduce((a, r) => a + r[1], 0), cr: rows.reduce((a, r) => a + r[2], 0) };
}
export const tbTable = (rows, { totals = true, hide } = {}) => {
  const c = (r, i) => (hide === r[0] && r[i] ? '<b>?</b>' : r[i] ? n(r[i]) : '');
  const t = (i) => n(rows.reduce((a, r) => a + r[i], 0));
  return `<div class="taccw"><table class="tacc tb"><tr><th class="nm">Account</th><th>Dr</th><th>Cr</th></tr>${rows.map((r) => `<tr><td>${r[0]}</td><td class="amt">${c(r, 1)}</td><td class="amt">${c(r, 2)}</td></tr>`).join('')}${totals ? `<tr class="tot"><td>Totals</td><td class="amt">${t(1)}</td><td class="amt">${t(2)}</td></tr>` : ''}</table></div>`;
};
/** A journal entry with its narration. */
export const jrnl = (lines, note) => `<div class="taccw"><table class="tacc tb"><tr><th class="nm">Details</th><th>Dr</th><th>Cr</th></tr>${lines.map(([a, d, c]) => `<tr><td${c ? ' class="ind"' : ''}>${a}</td><td class="amt">${d ? n(d) : ''}</td><td class="amt">${c ? n(c) : ''}</td></tr>`).join('')}${note ? `<tr><td colspan="3"><i>(${note})</i></td></tr>` : ''}</table></div>`;
/** Simple statement: [label, amount, 'sub' | 'tot'?] */
export const stmt = (title, rows) => `<div class="taccw"><table class="tacc tb"><tr><th class="nm">${title}</th><th>GHS</th></tr>${rows.map(([a, v, k]) => `<tr class="${k === 'tot' ? 'tot' : ''}"><td${k === 'head' ? ' colspan="2"' : ''}>${k ? `<b>${a}</b>` : a}</td>${k === 'head' ? '' : `<td class="amt">${k ? `<b>${n(v)}</b>` : n(v)}</td>`}</tr>`).join('')}</table></div>`;

// ---------- Mr Apino's football-shirt stall (Lesson 3, slide 6), one row per transaction ----------
// change to [bank & cash, motor van, stall, inventory, payables, loan, equity]
export const APINO = [
  ['Puts GHS 3,000 into the business bank account', [3000, 0, 0, 0, 0, 0, 3000]],
  ['Borrows GHS 4,000 from his brother to purchase a motor van', [0, 4000, 0, 0, 0, 4000, 0]],
  ['Buys a market stall for GHS 500 by cheque', [-500, 0, 500, 0, 0, 0, 0]],
  ['Buys shirts for GHS 1,800 on credit', [0, 0, 0, 1800, 1800, 0, 0]],
  ['Pays suppliers GHS 1,000 by cheque', [-1000, 0, 0, 0, -1000, 0, 0]],
  ['Sells shirts that cost GHS 900 for GHS 1,200 cash', [1200, 0, 0, -900, 0, 0, 300]],
  ['Sells shirts that cost GHS 500 for GHS 900 cash', [900, 0, 0, -500, 0, 0, 400]],
  ['Takes GHS 2,000 cash and shirts worth GHS 200 for himself', [-2000, 0, 0, -200, 0, 0, -2200]],
];
/** Running totals after k transactions: { A, L, E, parts } */
export function apino(k) {
  const p = APINO.slice(0, k).reduce((a, [, d]) => a.map((x, i) => x + d[i]), [0, 0, 0, 0, 0, 0, 0]);
  return { A: p[0] + p[1] + p[2] + p[3], L: p[4] + p[5], E: p[6], parts: p };
}
export const apinoTable = (from, to) => `<div class="taccw"><table class="tacc tb"><tr><th class="nm">After transaction…</th><th>Assets</th><th>Liabilities</th><th>Equity</th></tr>${APINO.slice(from, to).map(([t], i) => { const s = apino(from + i + 1); return `<tr><td>${from + i + 1}. ${t}</td><td class="amt">${n(s.A)}</td><td class="amt">${n(s.L)}</td><td class="amt">${n(s.E)}</td></tr>`; }).join('')}</table></div>`;

// ---------- Ama's provisions shop: the whole cycle in one month (World 8 mission) ----------
export const AMA = [
  { d: 1, t: 'Ama starts the business by paying GHS 10,000 of her savings into a business bank account', dr: 'Bank', cr: 'Capital', amt: 10000, book: 'Cash book' },
  { d: 2, t: 'Buys goods on credit from Kofi Wholesale, GHS 4,000', dr: 'Purchases', cr: 'Kofi Wholesale', amt: 4000, book: 'Purchases day book' },
  { d: 5, t: 'Buys a display fridge by cheque, GHS 2,500', dr: 'Equipment', cr: 'Bank', amt: 2500, book: 'Cash book' },
  { d: 8, t: 'Sells goods on credit to Adwoa, GHS 1,800', dr: 'Adwoa', cr: 'Sales', amt: 1800, book: 'Sales day book' },
  { d: 12, t: 'Sells goods for GHS 3,200, paid straight into the bank', dr: 'Bank', cr: 'Sales', amt: 3200, book: 'Cash book' },
  { d: 15, t: 'Adwoa returns spoiled goods, GHS 200', dr: 'Returns inwards', cr: 'Adwoa', amt: 200, book: 'Returns inwards day book' },
  { d: 18, t: 'Ama returns damaged goods to Kofi Wholesale, GHS 500', dr: 'Kofi Wholesale', cr: 'Returns outwards', amt: 500, book: 'Returns outwards day book' },
  { d: 20, t: 'Pays Kofi Wholesale GHS 2,000 by cheque', dr: 'Kofi Wholesale', cr: 'Bank', amt: 2000, book: 'Cash book' },
  { d: 25, t: 'Receives a cheque for GHS 1,000 from Adwoa', dr: 'Bank', cr: 'Adwoa', amt: 1000, book: 'Cash book' },
  { d: 28, t: 'Pays rent by cheque, GHS 600', dr: 'Rent', cr: 'Bank', amt: 600, book: 'Cash book' },
  { d: 30, t: 'Withdraws GHS 400 from the bank for her own use', dr: 'Drawings', cr: 'Bank', amt: 400, book: 'Cash book' },
];
