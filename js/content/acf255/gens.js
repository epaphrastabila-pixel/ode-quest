// ACF 255 generated practice: fresh scenarios and amounts every time; answers are computed, never typed in.
// Each generator only asks about ideas its world teaches first (see the learn steps in a1…a8).
import { pick, int, shuffle, mcq } from '../../engine/discrete.js';
import { n, ghs, balance, tacc, tbTable } from './kit.js';

const gen = (make) => ({ type: 'gen', make });
/** A money answer: commas, "GHS" and brackets for negatives are all accepted. */
export const cash = (q, num, explain, extra = {}) => ({ type: 'input', money: true, q, num, tol: 0.5, prefix: 'GHS', show: ghs(num), explain, ...extra });
const round = (rand, lo, hi, step = 100) => int(rand, lo / step, hi / step) * step;
/** Choose a [scenario, answer] row and offer the other categories as wrong answers. */
const classify = (bank, ask, why) => () => gen((rand) => {
  const [s, a] = pick(rand, bank), others = shuffle(rand, Object.keys(why).filter((x) => x !== a)).slice(0, 3);
  return mcq(`${s}<br><b>${ask}</b>`, a, others, { explain: `<b>${a}</b>: ${why[a]}` });
});

// ---------- World 1 ----------
export const gOrg = classify([
  ['Yaa runs a kenkey joint by herself and keeps all the profit.', 'Sole proprietorship'],
  ['If the shop cannot pay its debts, its only owner may have to sell their own car to pay them.', 'Sole proprietorship'],
  ['Three friends sign an agreement to run a printing press and share the profits.', 'Partnership'],
  ['Two doctors own a clinic together and are both personally liable for its debts.', 'Partnership'],
  ['Thousands of shareholders own the business; a board of directors runs it.', 'Company'],
  ['An owner sells their shares to a stranger and the business carries on unaffected.', 'Company'],
  ['The owners can lose only what they agreed to pay for their shares.', 'Company'],
  ['The business has an annual audit because the law requires it, and it raises money from the public on the Ghana Stock Exchange.', 'Company'],
], 'Which form of business is this?', {
  'Sole proprietorship': 'one owner, who takes all the profit, decides quickly and has unlimited liability.',
  Partnership: 'two or more owners (the slides say up to 20) who pool money and skills, share profit and are personally liable.',
  Company: 'owned by shareholders, a separate legal person, usually with limited liability, and strictly regulated.',
});
export const gActivity = classify([
  ['A factory turns cocoa beans into chocolate bars.', 'Manufacturing'], ['A workshop in Suame builds metal gates from steel.', 'Manufacturing'], ['A bakery turns flour into bread.', 'Manufacturing'],
  ['A supermarket buys tinned milk from a distributor and sells it on.', 'Merchandising'], ['A trader at Kejetia buys cloth in bulk and retails it.', 'Merchandising'], ['A phone shop imports handsets and sells them.', 'Merchandising'],
  ['A barber cuts hair.', 'Service'], ['A transport company carries passengers from Kumasi to Accra.', 'Service'], ['An accounting firm prepares tax returns for clients.', 'Service'],
], 'Which type of activity is this?', { Manufacturing: 'it turns inputs into a different good.', Merchandising: 'it buys finished goods and sells them on unchanged.', Service: 'it sells work or an experience, not a good.' });

// ---------- World 2 ----------
export const gUser = classify([
  ['“Will this shop be able to pay my invoice in 30 days?”', 'Suppliers'], ['“How high should I set this customer\'s credit limit?”', 'Suppliers'],
  ['“Can they repay the principal and the interest over five years?”', 'Loan providers'],
  ['“What dividend and return will my shares bring?”', 'Investors'], ['“Should I buy more shares or sell?”', 'Investors'],
  ['“How much tax is due from this business?”', 'Government'], ['“What do these reports tell us for setting policy?”', 'Government'],
  ['“Is there enough profit to ask for a pay rise, and is my job safe?”', 'Employees and unions'],
  ['“Will they still be around to supply me and honour my warranty?”', 'Customers'],
], 'Who is asking?', {
  Suppliers: 'they care most about liquidity: will they be paid on time, and how much credit is safe?', 'Loan providers': 'they care about solvency and liquidity: interest and principal must both be paid.',
  Investors: 'they want to judge return, dividends and the growth of their wealth.', Government: 'it assesses taxes and gathers data for policy and regulation.',
  'Employees and unions': 'they bargain for better conditions and judge job security.', Customers: 'they need the business to survive and keep supplying.',
});
export const gStatement = classify([
  ['The total amount owed to suppliers on 31 December.', 'Statement of financial position'], ['The inventory and equipment the business holds today.', 'Statement of financial position'],
  ['The revenue earned during the year.', 'Statement of profit or loss'], ['The wages and rent expenses of the year.', 'Statement of profit or loss'],
  ['Cash collected from customers during the month.', 'Statement of cash flows'], ['Why the bank balance rose although profit fell.', 'Statement of cash flows'],
  ['The owner\'s drawings and the profit added to capital during the year.', 'Statement of changes in equity'], ['Dividends paid, and new shares issued, between the two year-ends.', 'Statement of changes in equity'],
  ['The depreciation policy the business follows.', 'Notes to the accounts'], ['Extra detail about a court case not shown in the figures.', 'Notes to the accounts'],
], 'Where would you look for this?', {
  'Statement of financial position': 'it shows assets, liabilities and equity at <b>one point in time</b>.', 'Statement of profit or loss': 'it shows income and expenses <b>over a period</b>.',
  'Statement of cash flows': 'it shows where cash came from and where it went over a period.', 'Statement of changes in equity': 'it explains how the owners\' interest moved over the period.',
  'Notes to the accounts': 'they give the policies used and additional detail.',
});
export const gProfit = () => gen((rand) => {
  const rev = round(rand, 20000, 90000, 1000), cos = Math.round(rev * pick(rand, [0.5, 0.6, 0.7]) / 100) * 100, oth = round(rand, 0, 3000, 500), rent = round(rand, 1000, 4000, 500), wages = round(rand, 2000, 9000, 500);
  const gross = rev - cos, net = gross + oth - rent - wages, T = `revenue ${ghs(rev)}, cost of sales ${ghs(cos)}, other income ${ghs(oth)}, rent ${ghs(rent)}, wages ${ghs(wages)}`;
  if (rand() < 0.4) return cash(`A trader has: ${T}. What is the <b>gross profit</b>?`, gross, `Gross profit = revenue − cost of sales = ${n(rev)} − ${n(cos)} = ${ghs(gross)}. Other income and expenses come later.`);
  return cash(`A trader has: ${T}. What is the <b>net profit</b>? (Type a loss as a negative.)`, net, `Gross profit = ${n(rev)} − ${n(cos)} = ${n(gross)}. Add other income ${n(oth)}, take away expenses ${n(rent)} + ${n(wages)} = ${n(rent + wages)}. Net ${net < 0 ? 'loss' : 'profit'} = ${ghs(net)}.`, { hint: 'Gross profit first, then + other income − expenses.' });
});

// ---------- World 3 ----------
export const gQuality = classify([
  ['The accounts help an investor predict next year\'s profit.', 'Relevance'], ['Results confirm that last year\'s forecast was right.', 'Relevance'],
  ['The report includes the bad news as well as the good, with nothing left out.', 'Faithful representation'], ['The figures are complete, neutral and free from material error.', 'Faithful representation'],
  ['An analyst sets this year\'s figures beside last year\'s, and beside a rival\'s.', 'Comparability'], ['Two firms use the same method, so their profits can be set side by side.', 'Comparability'],
  ['Two independent accountants check the same documents and broadly agree on the figure.', 'Verifiability'], ['A stock count by an outside auditor supports the reported quantity.', 'Verifiability'],
  ['The report reaches the bank before it decides on the loan, not six months after.', 'Timeliness'], ['The accounts are published soon after the year-end.', 'Timeliness'],
  ['The report is clearly classified and laid out, so an informed reader can follow it.', 'Understandability'],
], 'Which quality of useful information is this?', {
  Relevance: 'it can make a difference to a decision, by predicting or confirming.', 'Faithful representation': 'it shows economic reality completely, neutrally and free from material error.',
  Comparability: 'it lets users see similarities and differences.', Verifiability: 'independent, knowledgeable people could broadly agree on it.',
  Timeliness: 'it arrives while it can still influence the decision.', Understandability: 'informed users can grasp its meaning.',
});

// ---------- World 4 ----------
export const gConcept = classify([
  ['December\'s electricity is included in December\'s expenses although the bill is paid in January.', 'Accrual basis'], ['A sale on credit is recorded on the day of the sale, before any cash arrives.', 'Accrual basis'],
  ['The owner\'s child\'s school fees are kept out of the shop\'s expenses.', 'Business entity'], ['The owner\'s capital is treated as something the business owes to the owner.', 'Business entity'],
  ['A GHS 60 waste bin is expensed at once although it will last five years.', 'Materiality'], ['A tiny rounding difference is ignored because it would not change anyone\'s decision.', 'Materiality'],
  ['The business uses the same classification of items year after year.', 'Consistency'], ['A presentation is changed only because a new IFRS requires it.', 'Consistency'],
  ['A machine the business controls, but does not legally own, is shown as its asset.', 'Substance over form'],
  ['A delivery van\'s cost is spread over its ten useful years because the business is expected to last.', 'Going concern'], ['Rent paid in advance is shown as an asset because the business will be there to use it.', 'Going concern'],
], 'Which accounting concept is at work?', {
  'Accrual basis': 'record events when they happen, in the period they belong to, not when cash moves.', 'Business entity': 'the business is separate from its owner.',
  Materiality: 'what matters is whether the item could influence a user\'s decision.', Consistency: 'presentation and classification stay the same from period to period, unless an IFRS or a big change in operations requires otherwise.',
  'Substance over form': 'report the economic reality, even if the legal position differs.', 'Going concern': 'assume the business will keep operating for the foreseeable future.',
});
export const gElement = classify([
  ['Goods on the shelf waiting to be sold', 'Current asset'], ['Money customers owe the business', 'Current asset'], ['Insurance paid in advance for the next six months', 'Current asset'],
  ['A delivery van used for several years', 'Non-current asset'], ['A patent', 'Non-current asset'], ['The shop building', 'Non-current asset'],
  ['A bank overdraft', 'Current liability'], ['Wages earned by staff but not yet paid', 'Current liability'], ['A deposit a customer paid for goods not yet delivered', 'Current liability'],
  ['A bank loan repayable in six years', 'Non-current liability'], ['A 15-year mortgage', 'Non-current liability'],
  ['Retained profits', 'Equity'], ['Share capital', 'Equity'],
  ['Sales of goods to customers', 'Income'], ['Gain on selling an old van', 'Income'],
  ['Depreciation of machinery for the year', 'Expense'], ['Stock destroyed in a market fire', 'Expense'],
], 'What is it?', {
  'Current asset': 'cash, or something to be sold, collected or used up within a year.', 'Non-current asset': 'a resource that brings benefits for more than a year.',
  'Current liability': 'an obligation due within a year.', 'Non-current liability': 'an obligation not due within the next year.', Equity: 'the owners\' share of the business, after liabilities.',
  Income: 'it increases equity (other than money put in by the owners).', Expense: 'it decreases equity (other than money paid out to the owners). Losses count too.',
});

// ---------- World 5 ----------
export const gEquation = () => gen((rand) => {
  const L = round(rand, 2000, 40000), E = round(rand, 3000, 60000), A = L + E, k = int(rand, 0, 2);
  if (k === 0) return cash(`A business has liabilities of ${ghs(L)} and equity of ${ghs(E)}. What are its total assets?`, A, `Assets = Liabilities + Equity = ${n(L)} + ${n(E)} = ${ghs(A)}.`);
  if (k === 1) return cash(`A business has assets of ${ghs(A)} and equity of ${ghs(E)}. What are its liabilities?`, L, `Liabilities = Assets − Equity = ${n(A)} − ${n(E)} = ${ghs(L)}.`);
  return cash(`A business has assets of ${ghs(A)} and liabilities of ${ghs(L)}. What is the owner\'s equity (net assets)?`, E, `Equity = Assets − Liabilities = ${n(A)} − ${n(L)} = ${ghs(E)}.`);
});
export const gBusinessEq = () => gen((rand) => {
  const open = round(rand, 20000, 90000, 1000), profit = round(rand, 3000, 30000, 1000) * (rand() < 0.3 ? -1 : 1), cap = round(rand, 1000, 20000, 1000), draw = round(rand, 1000, 18000, 1000), close = open + profit + cap - draw;
  const P = profit < 0 ? `made a loss of ${ghs(-profit)}` : `made a profit of ${ghs(profit)}`, F = 'Opening + Profit + Capital introduced − Drawings = Closing. ', sg = (x) => (x < 0 ? `− ${n(-x)}` : `+ ${n(x)}`);
  const hint = 'Opening + Profit (− Loss) + Capital introduced − Drawings = Closing.', k = int(rand, 0, 3);
  if (k === 0) return cash(`Opening net assets were ${ghs(open)}. During the year the business ${P}; the owner introduced ${ghs(cap)} and took drawings of ${ghs(draw)}. Find the <b>closing net assets</b>.`, close, `${F}${n(open)} ${sg(profit)} + ${n(cap)} − ${n(draw)} = ${ghs(close)}.`, { hint });
  if (k === 1) return cash(`Closing net assets are ${ghs(close)}. During the year the business ${P}; the owner introduced ${ghs(cap)} and took drawings of ${ghs(draw)}. Find the <b>opening net assets</b>.`, open, `${F}Undo each change: ${n(close)} ${sg(-profit)} − ${n(cap)} + ${n(draw)} = ${ghs(open)}.`, { hint });
  if (k === 2) return cash(`Net assets went from ${ghs(open)} to ${ghs(close)}. The owner introduced ${ghs(cap)} and took drawings of ${ghs(draw)}. Find the <b>profit</b> (type a loss as a negative).`, profit, `${F}Profit = closing − opening − capital introduced + drawings = ${n(close)} − ${n(open)} − ${n(cap)} + ${n(draw)} = ${ghs(profit)}${profit < 0 ? ', a loss' : ''}.`, { hint });
  return cash(`Net assets went from ${ghs(open)} to ${ghs(close)}. The business ${P} and the owner introduced ${ghs(cap)}. Find the <b>drawings</b>.`, draw, `${F}Drawings = opening ${profit < 0 ? '− loss' : '+ profit'} + capital introduced − closing = ${n(open)} ${sg(profit)} + ${n(cap)} − ${n(close)} = ${ghs(draw)}.`, { hint });
});

/** Everyday transactions: text, account debited, account credited, why, and the book of original entry. */
export const TX = [
  ['The owner pays {a} of savings into the business bank account', 'Bank', 'Capital', 'Bank (asset) goes up: debit. Capital (equity) goes up: credit.', 'Cash book'],
  ['Goods for resale are bought for {a} on credit from Mensah Ltd', 'Purchases', 'Mensah Ltd', 'Purchases (expense type) go up: debit. We owe the supplier more (liability): credit.', 'Purchases day book'],
  ['Goods are sold for {a} on credit to Abena', 'Abena', 'Sales', 'Abena owes us more (asset): debit. Sales (revenue) go up: credit.', 'Sales day book'],
  ['Goods are sold for {a} cash', 'Cash', 'Sales', 'Cash (asset) goes up: debit. Sales (revenue) go up: credit.', 'Cash book'],
  ['Rent of {a} is paid by cheque', 'Rent', 'Bank', 'Rent (expense) goes up: debit. Bank (asset) goes down: credit.', 'Cash book'],
  ['The business pays its supplier Mensah Ltd {a} by cheque', 'Mensah Ltd', 'Bank', 'We owe the supplier less (liability down): debit. Bank (asset) goes down: credit.', 'Cash book'],
  ['Abena, a customer who owes us money, pays {a} in cash', 'Cash', 'Abena', 'Cash (asset) goes up: debit. Abena owes us less (asset down): credit.', 'Cash book'],
  ['The owner withdraws {a} cash for personal use', 'Drawings', 'Cash', 'Drawings reduce equity: debit. Cash (asset) goes down: credit.', 'Cash book'],
  ['A bank loan of {a} is received into the bank account', 'Bank', 'Bank loan', 'Bank (asset) goes up: debit. The loan (liability) goes up: credit.', 'Cash book'],
  ['A delivery van is bought for {a} on credit from Kaya Motors', 'Motor van', 'Kaya Motors', 'The van (asset) goes up: debit. We owe Kaya Motors (liability): credit. A van is not goods for resale, so it is not Purchases.', 'General journal'],
  ['Abena returns goods worth {a} that she had bought on credit', 'Returns inwards', 'Abena', 'Returns inwards cancel some sales: debit. Abena owes us less: credit.', 'Returns inwards day book'],
  ['We return goods worth {a} bought on credit from Mensah Ltd', 'Mensah Ltd', 'Returns outwards', 'We owe Mensah Ltd less: debit. Returns outwards cancel some purchases: credit.', 'Returns outwards day book'],
];
const amount = (rand) => round(rand, 200, 9500, 50);
const pair = (d, c) => `Dr ${d}, Cr ${c}`;
/** upTo: use only the first k transactions (World 5 has not met returns yet). */
export const gDrCr = (upTo = TX.length) => gen((rand) => {
  const [t, d, c, why] = pick(rand, TX.slice(0, upTo)), a = amount(rand), o = shuffle(rand, ['Sales', 'Purchases', 'Capital', 'Bank', 'Cash'].filter((x) => x !== d && x !== c));
  return mcq(`${t.replace('{a}', ghs(a))}. What is the double entry?`, pair(d, c), [pair(c, d), pair(d, o[0]), pair(o[1], c)], { explain: why });
});
const FX = [
  ['The owner puts {a} cash into the business', 'Assets up, equity up', 'Cash rises; the owner\'s claim rises by the same amount.'],
  ['Goods are bought for {a} on credit', 'Assets up, liabilities up', 'Inventory rises; so does the amount owed to suppliers.'],
  ['Equipment is bought for {a} by cheque', 'One asset up, another asset down', 'Equipment rises and bank falls. Total assets do not change.'],
  ['A supplier is paid {a} by cheque', 'Assets down, liabilities down', 'Bank falls; so does the amount owed.'],
  ['The owner takes {a} cash for personal use', 'Assets down, equity down', 'Cash falls; drawings reduce the owner\'s claim.'],
  ['A customer who bought on credit now pays {a}', 'One asset up, another asset down', 'Cash rises and receivables fall. The sale was already recorded.'],
  ['A bank loan of {a} is received', 'Assets up, liabilities up', 'Bank rises; so does the loan owed.'],
  ['Wages of {a} are paid in cash', 'Assets down, equity down', 'Cash falls; an expense reduces profit, so equity falls.'],
];
export const gEffect = () => gen((rand) => {
  const [t, e, why] = pick(rand, FX), all = [...new Set(FX.map((x) => x[1]))];
  return mcq(`${t.replace('{a}', ghs(amount(rand)))}. What happens to the accounting equation?`, e, shuffle(rand, all.filter((x) => x !== e)).slice(0, 3), { explain: `${why} The equation still balances.` });
});

// ---------- World 6 ----------
export const gBook = () => gen((rand) => {
  const extra = [['Goods worth {a} are destroyed by fire', 'General journal'], ['A bad debt of {a} is written off', 'General journal'], ['An error of {a} found in the books is corrected', 'General journal'], ['Opening assets and liabilities are entered to start a new year\'s books', 'General journal']];
  const [t, b] = pick(rand, [...TX.map((x) => [x[0], x[4]]), ...extra]), all = [...new Set(TX.map((x) => x[4]))];
  const why = { 'Cash book': 'money was received or paid (cash or cheque).', 'Sales day book': 'goods were sold on <b>credit</b>.', 'Purchases day book': 'goods for resale were bought on <b>credit</b>.', 'Returns inwards day book': 'a customer sent goods back to us.', 'Returns outwards day book': 'we sent goods back to a supplier.', 'General journal': 'no other book fits: it is unusual, or not a trade in goods.' };
  return mcq(`${t.replace('{a}', ghs(amount(rand)))}. Which book of original entry?`, b, shuffle(rand, all.filter((x) => x !== b)).slice(0, 3), { explain: `<b>${b}</b>: ${why[b]}` });
});
export const gDoc = classify([
  ['A shop sells goods on credit and asks the customer to pay in 30 days.', 'Invoice'], ['A customer pays cash and is given proof of payment.', 'Receipt'],
  ['We accept back faulty goods from a customer and reduce what they owe.', 'Credit note'], ['We send goods back to our supplier and tell them we are reducing what we owe.', 'Debit note'],
  ['The bank lists every deposit and withdrawal on our account this month.', 'Bank statement'],
], 'Which source document records this?', {
  Invoice: 'it asks for payment for goods sold or bought.', Receipt: 'it proves that money was paid.', 'Credit note': 'the seller issues it for <b>sales returns</b>: the customer\'s account is credited.',
  'Debit note': 'the buyer issues it for <b>purchase returns</b>: the supplier\'s account is debited.', 'Bank statement': 'it is the bank\'s own record of the account.',
});
export const gImprest = () => gen((rand) => {
  const fl = round(rand, 300, 1000, 100), names = ['postage', 'stationery', 'travel', 'fuel'], each = names.map(() => int(rand, 2, Math.floor(fl / 50)) * 10), sp = each.reduce((a, b) => a + b, 0);
  const T = `The petty cash float is ${ghs(fl)}. Spending this month: ${names.map((x, i) => `${x} ${ghs(each[i])}`).join(', ')}.`;
  if (rand() < 0.5) return cash(`${T} How much will the chief cashier reimburse?`, sp, `Imprest: reimburse exactly what was spent: ${each.join(' + ')} = ${ghs(sp)}. The float returns to ${ghs(fl)}.`);
  return cash(`${T} How much cash is left in the box <b>before</b> reimbursement?`, fl - sp, `Spent ${each.join(' + ')} = ${n(sp)}. Left: ${n(fl)} − ${n(sp)} = ${ghs(fl - sp)}.`);
});
export const gCashBook = () => gen((rand) => {
  const o = round(rand, 1000, 5000), s = round(rand, 500, 4000), r = round(rand, 200, 3000), rent = round(rand, 200, 900), w = round(rand, 100, 600), bal = o + s + r - rent - w;
  return cash(`A cash book opens with a debit balance of ${ghs(o)}. Cash sales ${ghs(s)}; received from a customer ${ghs(r)}; paid rent ${ghs(rent)}; paid wages ${ghs(w)}. What is the closing cash balance?`, bal, `Debit side (in): ${n(o)} + ${n(s)} + ${n(r)} = ${n(o + s + r)}. Credit side (out): ${n(rent)} + ${n(w)} = ${n(rent + w)}. Balance = ${ghs(bal)}.`, { hint: 'Money in is debit, money out is credit.' });
});

// ---------- World 7 ----------
const POSTS = [
  ['Credit sales', 'Sales ledger: customer debited. General ledger: Sales credited with the total'], ['Credit purchases', 'Purchases ledger: supplier credited. General ledger: Purchases debited with the total'],
  ['Returns inwards', 'Sales ledger: customer credited. General ledger: Returns inwards debited with the total'], ['Returns outwards', 'Purchases ledger: supplier debited. General ledger: Returns outwards credited with the total'],
];
export const gPost = () => gen((rand) => {
  const [t, a] = pick(rand, POSTS);
  return mcq(`<b>${t}</b> are posted from the day book. Which postings are right?`, a, POSTS.filter((x) => x[0] !== t).map((x) => x[1]), { explain: `${a}. Each item goes separately to the person\'s account; only the total goes to the general ledger.` });
});
export const gBalance = () => gen((rand) => {
  const kind = int(rand, 0, 2); let name, dr, cr;
  const a = round(rand, 2000, 9000), b = round(rand, 500, 4000), c = round(rand, 200, a - 500), d = round(rand, 100, 400);
  if (kind === 0) { name = 'Bank account'; dr = [['Capital', a], ['Sales', b]]; cr = [['Equipment', c], ['Rent', d]]; }
  else if (kind === 1) { name = 'Adjei (a customer)'; dr = [['Sales', a], ['Sales', b]]; cr = [['Bank', c], ['Returns inwards', d]]; }
  else { name = 'Osei Ltd (a supplier)'; cr = [['Purchases', a], ['Purchases', b]]; dr = [['Bank', c], ['Returns outwards', d]]; }
  const B = balance(dr, cr), T = tacc(name, dr, cr, { closed: false });
  if (rand() < 0.6) return cash(`${T}What is the balance on this account?`, B.bal, `Debits ${n(B.dr)}, credits ${n(B.cr)}. Difference: ${ghs(B.bal)}, a ${B.side === 'Dr' ? 'debit' : 'credit'} balance.${tacc(name, dr, cr)}`, { hint: 'Add each side, then subtract the smaller from the larger.' });
  const s = B.side === 'Dr' ? 'debit' : 'credit', o = s === 'debit' ? 'credit' : 'debit';
  return mcq(`${T}Balance this account off. Where do the two balance figures go?`, `c/d on the ${o} side, b/d on the ${s} side`, [`c/d on the ${s} side, b/d on the ${o} side`, 'both on the debit side', 'both on the credit side'], { explain: `The ${s} side is bigger, so c/d goes on the smaller (${o}) side. It is brought down to the opposite (${s}) side: a ${s} balance.${tacc(name, dr, cr)}` });
});
const LEDGER = [['Abena, a customer who buys on credit', 'Sales ledger'], ['Mensah Ltd, a supplier we buy from on credit', 'Purchases ledger'], ['Rent', 'General ledger'], ['Motor vans', 'General ledger'], ['Capital', 'General ledger'], ['The Sales account', 'General ledger'], ['The Purchases account', 'General ledger']];
export const gLedger = () => gen((rand) => {
  const [t, a] = pick(rand, LEDGER);
  return mcq(`Which ledger holds this account: <b>${t}</b>?`, a, ['Sales ledger', 'Purchases ledger', 'General ledger'].filter((x) => x !== a), { explain: 'Sales ledger: customers\' personal accounts. Purchases ledger: suppliers\' personal accounts. General ledger: everything else, including the Sales and Purchases accounts themselves.' });
});

// ---------- World 8 ----------
export const gTrial = () => gen((rand) => {
  const bank = round(rand, 2000, 9000), rec = round(rand, 500, 4000), equip = round(rand, 2000, 8000), pur = round(rand, 3000, 12000), rent = round(rand, 300, 1500), draw = round(rand, 200, 1500);
  const dr = bank + rec + equip + pur + rent + draw, sales = Math.round(dr * 0.45 / 100) * 100, pay = Math.round(dr * 0.15 / 100) * 100, cap = dr - sales - pay;
  const rows = [['Bank', bank, 0], ['Receivables', rec, 0], ['Equipment', equip, 0], ['Purchases', pur, 0], ['Rent', rent, 0], ['Drawings', draw, 0], ['Sales', 0, sales], ['Payables', 0, pay], ['Capital', 0, cap]];
  const r = pick(rand, rows), v = r[1] || r[2], side = r[1] ? 'debit' : 'credit';
  return cash(`${tbTable(rows, { totals: false, hide: r[0] })}The trial balance agrees. What is the missing figure?`, v, `The other column adds up to ${n(dr)}. The figures shown in the ${side} column add up to ${n(dr - v)}. Missing: ${n(dr)} − ${n(dr - v)} = ${ghs(v)}.`, { hint: 'Total the complete column first. The other column must match it.' });
});
const SIDES = [['Bank (money in the bank)', 0], ['Drawings', 0], ['Purchases', 0], ['Returns inwards', 0], ['Rent', 0], ['Receivables', 0], ['Motor van', 0], ['Wages', 0], ['Sales', 1], ['Capital', 1], ['Payables', 1], ['Bank loan', 1], ['Returns outwards', 1], ['Bank overdraft', 1]];
export const gSides = () => gen((rand) => {
  const items = shuffle(rand, [...shuffle(rand, SIDES.filter((x) => !x[1])).slice(0, 3), ...shuffle(rand, SIDES.filter((x) => x[1])).slice(0, 2)]);
  return { type: 'sort', q: 'Which column of the trial balance does each balance go in?', buckets: ['Debit', 'Credit'], items, explain: 'Debit: assets, expenses, drawings and returns inwards. Credit: liabilities, capital, revenue and returns outwards.' };
});
const ERR = [
  ['Rent was debited, but the matching credit to Bank was forgotten', true, 'One side is missing, so the columns differ.'], ['The debit side of the Cash account was added up wrongly', true, 'The balance is wrong on one side only.'],
  ['A debit balance was listed in the credit column', true, 'One column is too big and the other too small.'], ['A sale was never recorded at all', false, 'Both sides are missing, so the totals still agree: an error of omission.'],
  ['A sale to Kofi was debited to Kofi Mensah\'s account instead of Kofi Boateng\'s', false, 'The debit is the right size on the right side, only in the wrong person\'s account: an error of commission.'],
  ['A van was debited to the Purchases account', false, 'Right side, right amount, wrong kind of account: an error of principle.'], ['An invoice for GHS 540 was entered as GHS 450 on both sides', false, 'Both sides are wrong by the same amount: an error of original entry.'],
];
export const gError = () => gen((rand) => {
  const [t, yes, why] = pick(rand, ERR);
  return mcq(`${t}. Will the trial balance totals disagree?`, yes ? 'Yes, the totals will disagree' : 'No, the totals will still agree', [yes ? 'No, the totals will still agree' : 'Yes, the totals will disagree'], { explain: why });
});
