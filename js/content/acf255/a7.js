// ACF 255 · WORLD 7 — Ledger Keep. Lessons 4 & 5 slides 3–13: ledgers, types of accounts, the T-account,
// posting from the day books, and balancing off.
import { gPost, gLedger, gBalance, gDrCr, cash } from './gens.js';
import { tacc } from './kit.js';

export default {
  id: 'a7', num: 7, name: 'Ledger Keep', icon: '🏰', color: '#7c3aed',
  blurb: 'The king of all books. Open T-accounts, post each entry to the right ledger, and balance accounts off with c/d and b/d.',
  source: 'ACF 255 Lessons 4 & 5 (slides 3–13)',
  levels: [
    { id: 'a7-1', type: 'quest', title: 'Ledgers and Accounts', desc: 'Three ledgers, three types of account.', steps: [
      { type: 'learn', html: `<h3>Why a ledger?</h3>
        <p>The journal lists events by date. But ask “how much does Abena owe us?” and you would have to read every page. The <b>ledger</b> regroups the same information <b>by item</b>.</p>
        <p>An <b>account</b> is a record of all similar transactions in one place: one for Cash, one for Rent, one for Abena. The <b>ledger</b> is the book that holds the accounts. It is called the <b>king of all books</b> because every journal entry must end up there.</p>
        <table class="ct"><tr><th>Ledger</th><th>Holds</th></tr>
        <tr><td><b>Sales ledger</b> (subsidiary)</td><td>Personal accounts of <b>customers</b></td></tr>
        <tr><td><b>Purchases ledger</b> (subsidiary)</td><td>Personal accounts of <b>suppliers</b></td></tr>
        <tr><td><b>General ledger</b> (main)</td><td>All other double-entry accounts</td></tr></table>
        <div class="tip"><b>Common trap:</b> the <b>Sales account</b> is <b>not</b> in the sales ledger. The sales ledger holds people. Sales, Purchases, Rent and Capital are all in the general ledger.</div>` },
      { type: 'learn', html: `<h3>Types of accounts</h3>
        <table class="ct"><tr><th>Type</th><th>What</th><th>Example</th></tr>
        <tr><td><b>Personal</b></td><td>Debtors (customers) and creditors (suppliers)</td><td>Abena, Mensah Ltd</td></tr>
        <tr><td><b>Real</b> (impersonal)</td><td>Possessions of all kinds</td><td>Buildings, machinery, inventory, cash</td></tr>
        <tr><td><b>Nominal</b> (impersonal)</td><td>Expenses, income and capital</td><td>Rent, Sales, Capital</td></tr></table>
        <p>A <b>debtor</b> owes us. A <b>creditor</b> is someone we owe.</p>
        <h3>The T-account</h3>
        <p>Left is debit, right is credit. Each side has columns for <b>Date, Detail, Folio</b> (page reference) and <b>Amount</b>. In the detail column you write the name of the <b>other</b> account, so you can follow the entry to its partner.</p>
        ${tacc('Bank', [['Capital', 5000]], [['Rent', 600]], { closed: false })}
        <p>Read it: “5,000 came in from Capital; 600 went out for Rent.”</p>` },
      { type: 'sort', q: 'Personal, real or nominal?', buckets: ['Personal', 'Real', 'Nominal'], items: [['Abena, a customer', 0], ['Motor vans', 1], ['Electricity', 2], ['Osei Ltd, a supplier', 0], ['Sales', 2], ['Inventory', 1]], explain: 'People and firms we trade with: personal. Possessions: real. Expenses, income and capital: nominal.' },
      gLedger(), gLedger(),
      { type: 'mcq', q: 'In the Bank account you see “Rent 600” on the right. What happened?', options: ['GHS 600 was paid from the bank for rent', 'GHS 600 of rent was received', 'Rent is owed', 'The bank paid us interest'], answer: 0, explain: 'The right side of Bank is credit: money out. The detail names the other account, Rent.' },
    ] },
    { id: 'a7-2', type: 'quest', title: 'Posting to the Ledger', desc: 'Each item to the person, only the total to the general ledger.', steps: [
      { type: 'learn', html: `<h3>Posting a pair of entries</h3>
        <p><b>Posting</b> means copying an entry from a book of original entry into the ledger accounts. Every posting has two ends.</p>
        <p>Example: 3 May, bought equipment for GHS 2,000 from the bank (Dr Equipment, Cr Bank).</p>
        ${tacc('Equipment', [['Bank', 2000]], [], { closed: false })}${tacc('Bank', [], [['Equipment', 2000]], { closed: false })}
        <p>Each account names the other.</p>` },
      { type: 'learn', html: `<h3>Posting from the day books</h3>
        <p>In May the sales day book shows: Abena 700, Yaw 300, Esi 500. Total <b>1,500</b>.</p>
        <ul><li><b>Each sale separately</b> → the customer's account in the sales ledger: <b>debit</b> Abena 700, Yaw 300, Esi 500.</li><li><b>Only the total</b> → the Sales account in the general ledger: <b>credit</b> 1,500.</li></ul>
        <p>Debits 1,500 = credit 1,500. The Sales account gets one line a month, not hundreds.</p>
        <table class="ct"><tr><th>Day book</th><th>Personal account (each item)</th><th>General ledger (total only)</th></tr>
        <tr><td>Sales</td><td>Customer: <b>debit</b></td><td>Sales: <b>credit</b></td></tr>
        <tr><td>Purchases</td><td>Supplier: <b>credit</b></td><td>Purchases: <b>debit</b></td></tr>
        <tr><td>Returns inwards (credit notes)</td><td>Customer: <b>credit</b></td><td>Returns inwards: <b>debit</b></td></tr>
        <tr><td>Returns outwards (debit notes)</td><td>Supplier: <b>debit</b></td><td>Returns outwards: <b>credit</b></td></tr></table>
        <div class="tip"><b>Returns are mirror images.</b> Returns inwards undo sales, so every side flips. Returns outwards undo purchases. Learn two rows and you have all four.</div>` },
      { type: 'mcq', q: 'The purchases day book shows Mensah Ltd 900 and Osei Ltd 600. What goes to the Purchases account?', options: ['One debit of 1,500', 'Two debits: 900 and 600', 'One credit of 1,500', 'Two credits: 900 and 600'], answer: 0, explain: 'Only the total goes to the general ledger, as a debit. The 900 and the 600 are credited separately to the two suppliers.' },
      gPost(), gPost(),
      cash('The sales day book lists 420, 380 and 1,150. How much is credited to the Sales account?', 1950, '420 + 380 + 1,150 = GHS 1,950, as a single total.'),
      gDrCr(), gDrCr(),
    ] },
    { id: 'a7-3', type: 'quest', title: 'Balancing Off', desc: 'c/d, totals, b/d: five steps.', steps: [
      { type: 'learn', html: `<h3>What does balancing off mean?</h3>
        <p>At the end of a period we want <b>one</b> figure for each account: how much cash is left, how much Abena still owes. To <b>balance off</b> is to insert the <b>balancing figure</b> that makes both sides equal. That figure then starts the next period.</p>
        <div class="recipe"><b>The steps</b><ol><li><b>Cast</b> (add up) each side and note the totals.</li><li>The <b>larger</b> total becomes the total of <b>both</b> sides.</li><li>Find the <b>difference</b>: the balancing figure.</li><li>Insert it on the <b>smaller</b> side: <b>balance c/d</b> (carried down).</li><li>Bring it to the <b>opposite</b> side, below the totals: <b>balance b/d</b> (brought down).</li></ol></div>
        <p>c/d has the <b>last</b> day of the period (31 May); b/d has the <b>first</b> day of the next (1 June). You may also see c/f and b/f: carried and brought <b>forward</b>.</p>` },
      { type: 'learn', html: `<h3>Worked example</h3>
        <p>Before:</p>
        ${tacc('Bank', [['Capital', 5000], ['Sales', 1800]], [['Equipment', 2000], ['Rent', 600]], { closed: false })}
        <ol><li>Debits: 5,000 + 1,800 = 6,800. Credits: 2,000 + 600 = 2,600.</li><li>Larger: 6,800. It goes at the bottom of both sides.</li><li>Difference: 6,800 − 2,600 = 4,200.</li><li>c/d 4,200 on the credit (smaller) side.</li><li>b/d 4,200 on the debit side.</li></ol>
        <p>After:</p>
        ${tacc('Bank', [['Capital', 5000], ['Sales', 1800]], [['Equipment', 2000], ['Rent', 600]])}
        <h3>Naming the balance</h3>
        <p>The side of the <b>b/d</b> names it. Here: a <b>debit balance</b> of 4,200, so there is money in the bank. A credit balance on Bank would mean an overdraft.</p>
        <p><b>What to expect:</b> debit balances on assets and expenses; credit balances on liabilities, revenue and capital.</p>` },
      { type: 'order', q: 'Put the balancing-off steps in order.', items: ['Add up each side', 'Take the larger total as the total of both sides', 'Find the difference', 'Insert it on the smaller side as balance c/d', 'Bring it to the opposite side as balance b/d'], explain: 'Cast → larger total → difference → c/d → b/d.' },
      cash(`${tacc('Abena (a customer)', [['Sales', 700], ['Sales', 450]], [['Bank', 500], ['Returns inwards', 50]], { closed: false })}How much does Abena still owe?`, 600, `Debits 1,150 − credits 550 = GHS 600, a debit balance.${tacc('Abena', [['Sales', 700], ['Sales', 450]], [['Bank', 500], ['Returns inwards', 50]])}`),
      gBalance(), gBalance(), gBalance(),
      { type: 'mcq', q: 'An account is balanced off on 30 June. What date does the balance b/d carry?', options: ['1 July', '30 June', '31 July', 'No date'], answer: 0, explain: 'c/d: the last day of the period. b/d: the first day of the next.' },
    ] },
    { id: 'a7-boss', type: 'boss', title: 'BOSS: The King of Books', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90, steps: [
      { type: 'mcq', q: 'The purchases ledger contains…', options: ['suppliers\' personal accounts', 'the Purchases account', 'customers\' personal accounts', 'all expenses'], answer: 0 },
      { type: 'mcq', q: 'Balance c/d is placed on…', options: ['the side with the smaller total', 'the side with the larger total', 'always the debit side', 'always the credit side'], answer: 0 },
      { type: 'mcq', q: 'From the sales day book, the general ledger receives…', options: ['only the total', 'each sale separately', 'nothing', 'the customers\' names'], answer: 0 },
      { type: 'mcq', q: 'A credit balance is normal for…', options: ['Capital', 'Rent', 'Motor van', 'Drawings'], answer: 0 },
      gPost(), gLedger(), gBalance(), gDrCr(),
    ] },
  ],
  drills: [gBalance(), gPost(), gDrCr(), gLedger()],
  flashcards: [
    { id: 'fa7-1', front: 'Ledger', back: 'The book holding all accounts, posted from the books of original entry. “King of all books.”' },
    { id: 'fa7-2', front: 'Sales, purchases and general ledger', back: 'Customers\' accounts · suppliers\' accounts · everything else (including the Sales and Purchases accounts).' },
    { id: 'fa7-3', front: 'Personal, real, nominal', back: 'Debtors and creditors · possessions · expenses, income and capital.' },
    { id: 'fa7-4', front: 'Posting credit sales', back: 'Each sale: debit the customer (sales ledger). Total only: credit Sales (general ledger).' },
    { id: 'fa7-5', front: 'Posting credit purchases', back: 'Each purchase: credit the supplier (purchases ledger). Total only: debit Purchases (general ledger).' },
    { id: 'fa7-6', front: 'Posting returns', back: 'Inwards: credit customer, debit Returns inwards. Outwards: debit supplier, credit Returns outwards.' },
    { id: 'fa7-7', front: 'Balancing off in five steps', back: 'Add both sides → larger total on both → difference → c/d on the smaller side → b/d on the opposite side.' },
    { id: 'fa7-8', front: 'What names a balance?', back: 'The side on which balance b/d sits.' },
    { id: 'fa7-9', front: 'Normal balances', back: 'Debit: assets, expenses. Credit: liabilities, revenue, capital.' },
  ],
};
