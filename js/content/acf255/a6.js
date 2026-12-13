// ACF 255 · WORLD 6 — Journal Junction. Lesson 3 slides 3–4 and 10–28: source documents, the books of original
// entry, the general journal, the cash book and the petty cash book.
import { gBook, gDoc, gImprest, gCashBook, cash } from './gens.js';
import { tacc, jrnl } from './kit.js';

export default {
  id: 'a6', num: 6, name: 'Journal Junction', icon: '📓', color: '#db2777',
  blurb: 'Where a transaction is first written down: the documents that prove it, the six books of original entry, the cash book and the petty cash box.',
  source: 'ACF 255 Lesson 3 (slides 3–4, 10–28)',
  levels: [
    { id: 'a6-1', type: 'quest', title: 'Source Documents', desc: 'The proof behind every entry.', steps: [
      { type: 'learn', html: `<h3>No document, no entry</h3>
        <p>A <b>source document</b> is the evidence that a transaction happened. It may be paper or electronic. It gives the date, the amount, the parties and the reason.</p>
        <table class="ct"><tr><th>Transaction</th><th>Source document</th></tr>
        <tr><td>Sales (credit and cash)</td><td><b>Invoices</b>, <b>receipts</b></td></tr>
        <tr><td>Sales returns (customers send goods back)</td><td><b>Credit notes</b></td></tr>
        <tr><td>Purchases (credit and cash)</td><td><b>Invoices</b>, <b>receipts</b></td></tr>
        <tr><td>Purchase returns (we send goods back)</td><td><b>Debit notes</b></td></tr>
        <tr><td>Bank transactions</td><td><b>Cheques</b>, <b>bank statements</b></td></tr></table>
        <p><b>Invoice</b>: “please pay”. <b>Receipt</b>: “you have paid”.</p>` },
      { type: 'learn', html: `<h3>Credit note or debit note?</h3>
        <p>Follow the account of the <b>other person</b>:</p>
        <ul><li>Abena bought on credit, so her account has a debit. She returns goods; we <b>credit</b> her account → we send a <b>credit note</b>.</li><li>We bought from Mensah Ltd, so their account has a credit. We return goods; we <b>debit</b> their account → we send a <b>debit note</b>.</li></ul>
        <h3>The documents in one purchase</h3>
        <p>Scenario: a school buys 50 desks.</p>
        <ol><li><b>Quotation</b>: the supplier states a price.</li><li><b>Purchase order</b>: the school orders.</li><li><b>Delivery note</b>: travels with the desks.</li><li><b>Goods received note</b>: the school records what really arrived.</li><li><b>Purchase invoice</b>: the supplier asks for payment.</li><li><b>Statement</b>: a monthly summary of what is owed.</li></ol>
        <p>Only the invoice leads to the purchase being entered in the books. An order is just a request.</p>` },
      gDoc(), gDoc(),
      { type: 'order', q: 'Put the purchase documents in order.', items: ['Quotation', 'Purchase order', 'Goods received note', 'Purchase invoice'], explain: 'Price → order → goods arrive → bill.' },
      { type: 'mcq', q: 'Why does the school compare the goods received note with the invoice before paying?', options: ['To pay only for goods that really arrived', 'To get a discount automatically', 'Because the law sets the price', 'To avoid keeping a ledger'], answer: 0, explain: 'If 48 desks arrived and the invoice says 50, the documents reveal it.' },
    ] },
    { id: 'a6-2', type: 'quest', title: 'The Books of Original Entry', desc: 'What a journal is, and which one to use.', steps: [
      { type: 'learn', html: `<h3>What is a journal?</h3>
        <p>A <b>journal</b> is a book that records transactions in <b>date order</b> (chronologically) and in detail. It is also called a <b>book of original entry</b>, <b>prime book</b> or <b>day book</b>. Transactions go here <b>first</b>, then to the ledger.</p>
        <p><b>Advantages:</b></p>
        <ul><li>Recorded the same day, so less chance of leaving something out.</li><li>The short explanation (the <b>narration</b>) tells you when and why it happened.</li><li>The whole story of a transaction is in one place.</li><li>The ledger stays tidy and brief.</li><li>Mistakes in the ledger are easier to find.</li></ul>
        <p class="hook">📱 The journal is your chat in time order. The ledger is the same messages sorted by contact.</p>` },
      { type: 'learn', html: `<h3>Six books, one question each</h3>
        <table class="ct"><tr><th>Book</th><th>Used for</th></tr>
        <tr><td><b>Sales day book</b></td><td>Goods sold <b>on credit</b></td></tr><tr><td><b>Purchases day book</b></td><td>Goods for resale bought <b>on credit</b></td></tr>
        <tr><td><b>Returns inwards day book</b></td><td>Goods customers send back to us</td></tr><tr><td><b>Returns outwards day book</b></td><td>Goods we send back to suppliers</td></tr>
        <tr><td><b>Cash book</b></td><td>All receipts and payments of cash and cheques</td></tr><tr><td><b>General journal</b></td><td>Everything else</td></tr></table>
        <div class="recipe"><b>Decide in three questions</b><ol><li>Did <b>money</b> move now? → Cash book. Stop.</li><li>If not, is it <b>trading goods</b>, sold, bought or returned? → the matching day book.</li><li>Neither? → General journal.</li></ol></div>
        <div class="tip"><b>Common mistake:</b> putting a <b>cash</b> sale in the sales day book. Money moved, so it is the cash book. And a van bought on credit is not trading goods, so it goes in the general journal.</div>` },
      { type: 'sort', q: 'Choose the book.', buckets: ['Cash book', 'Sales day book', 'Purchases day book', 'General journal'], items: [['Sold goods to Yaw on credit', 1], ['Sold goods for cash', 0], ['Bought goods for resale on credit', 2], ['Bought an office computer on credit', 3], ['Paid a supplier by cheque', 0]], explain: 'Money moved: cash book. Credit trade in goods: day books. A computer for use, on credit: general journal.' },
      gBook(), gBook(), gBook(),
      { type: 'mcq', q: 'The layout of a sales, purchases or returns day book is…', options: ['Date · Detail · Ref · LF · Amount', 'Debit and credit columns only', 'Cash · Bank · Discount', 'Assets · Liabilities · Equity'], answer: 0, explain: 'LF is the “ledger folio”: the ledger page the entry was posted to. Only one amount column is needed, since every line is the same kind of transaction.' },
    ] },
    { id: 'a6-3', type: 'quest', title: 'The General Journal', desc: 'For rare, opening, closing, adjusting and correcting entries.', steps: [
      { type: 'learn', html: `<h3>How to write an entry</h3>
        <p>Columns: <b>Date · Detail · LF · Dr · Cr</b>. Three lines in the detail column:</p>
        <ol><li>the account to be <b>debited</b>;</li><li>the account to be <b>credited</b> (set in a little);</li><li>the <b>narration</b>: a short reason.</li></ol>
        <p>Example: bought a van for GHS 45,000 on credit from Kaya Motors.</p>
        ${jrnl([['Motor van', 45000, 0], ['Kaya Motors', 0, 45000]], 'Purchase of a delivery van on credit')}` },
      { type: 'learn', html: `<h3>What it is used for</h3>
        <table class="ct"><tr><th>Use</th><th>Example</th></tr>
        <tr><td><b>Opening entries</b></td><td>Entering assets and liabilities to start a new year's books</td></tr>
        <tr><td><b>Closing entries</b></td><td>Transferring income and expense balances to the trading and profit and loss account at period end</td></tr>
        <tr><td><b>Rare transactions</b></td><td>Buying or selling non-current assets on credit; writing off bad debts</td></tr>
        <tr><td><b>Correction of errors</b></td><td>Repairing a wrong entry</td></tr>
        <tr><td><b>Adjusting entries</b></td><td>Changes at the end of the period, such as depreciation</td></tr>
        <tr><td><b>No special journal exists</b></td><td>Free samples, gifts to charity, goods destroyed by fire or stolen, exchanging one asset for another</td></tr></table>
        <div class="recipe"><b>Writing off a bad debt.</b> Kwesi owes GHS 250 and has disappeared.<ol><li>It is a loss to us: expense up → debit <b>Bad debts</b> 250.</li><li>He no longer counts as an asset → credit <b>Kwesi</b> 250.</li></ol></div>
        <div class="recipe"><b>Correcting an error.</b> Rent of GHS 400 was debited to Wages by mistake.<ol><li>Put it where it belongs: debit <b>Rent</b> 400.</li><li>Take it out of the wrong place: credit <b>Wages</b> 400.</li></ol></div>` },
      { type: 'mcq', q: 'A customer, Kwesi, will never pay the GHS 250 he owes. What is the journal entry?', options: ['Dr Bad debts 250, Cr Kwesi 250', 'Dr Kwesi 250, Cr Bad debts 250', 'Dr Cash 250, Cr Kwesi 250', 'Dr Sales 250, Cr Cash 250'], answer: 0, explain: 'The expense goes up (debit) and the asset disappears (credit). No cash arrived.' },
      { type: 'mcq', q: 'Equipment bought for GHS 900 was debited to Purchases by mistake. How is it corrected?', options: ['Dr Equipment 900, Cr Purchases 900', 'Dr Purchases 900, Cr Equipment 900', 'Dr Equipment 900, Cr Bank 900', 'Erase the page'], answer: 0, explain: 'Put it in Equipment, take it out of Purchases. Bank was already right. Books are never erased: the correction is recorded too.' },
      { type: 'sort', q: 'What kind of general journal entry is it?', buckets: ['Opening', 'Closing', 'Correction', 'Adjusting'], items: [['1 January: assets and liabilities are entered in new books', 0], ['31 December: rent balance moved to profit and loss', 1], ['An amount posted to the wrong account is moved', 2], ['Depreciation for the year is recorded', 3]], explain: 'Opening starts the books, closing empties income and expenses, correction repairs, adjusting updates.' },
      { type: 'mcq', q: 'The short explanation under a journal entry is the…', options: ['narration', 'folio', 'imprest', 'invoice'], answer: 0, explain: 'It says why the entry was made.' },
    ] },
    { id: 'a6-4', type: 'quest', title: 'The Cash Book', desc: 'One, two or three columns; money in on the left.', steps: [
      { type: 'learn', html: `<h3>Journal and ledger in one</h3>
        <p>The <b>cash book</b> records only receipts and payments. <b>Money in: debit (left). Money out: credit (right).</b> It is special: it is a book of original entry <b>and</b> the cash account of the ledger at the same time.</p>
        ${tacc('Cash', [['Balance b/d', 500], ['Sales', 1200], ['Abena', 300]], [['Rent', 400], ['Wages', 250]])}
        <p>In: 500 + 1,200 + 300 = 2,000. Out: 400 + 250 = 650. Left: <b>1,350</b>, shown as “balance c/d” to make the sides equal, then “b/d” to start the next period. (World 7 teaches balancing in full.)</p>` },
      { type: 'learn', html: `<h3>Three types</h3>
        <table class="ct"><tr><th>Type</th><th>Money columns on each side</th></tr>
        <tr><td><b>Single column</b></td><td>Cash</td></tr>
        <tr><td><b>Two column</b></td><td>Cash and discount (the slide's format table shows cash and bank; both exist)</td></tr>
        <tr><td><b>Three column</b></td><td>Discount, bank and cash: shows cash and bank balances at a glance</td></tr></table>
        <p>A <b>cash discount</b> is a reduction for paying early.</p>
        <ul><li><b>Discount allowed</b>: <i>we</i> let a customer pay less. It is our expense: <b>debit</b> side.</li><li><b>Discount received</b>: a supplier lets us pay less. It is our income: <b>credit</b> side.</li></ul>
        <div class="recipe"><b>Example.</b> Abena owes GHS 1,000. We allow 5 % for early payment.<ol><li>Discount: 5 % × 1,000 = 50.</li><li>Cash received: 950.</li><li>Debit side: discount column 50, cash column 950. Her whole debt of 1,000 is cleared.</li></ol></div>
        <h3>Contra entries</h3>
        <p>Paying GHS 600 of shop cash into the bank touches both columns of the same book: debit Bank 600, credit Cash 600. This is a <b>contra</b> entry.</p>` },
      { type: 'sort', q: 'Debit side or credit side of the cash book?', buckets: ['Debit side', 'Credit side'], items: [['Cash sales', 0], ['Wages paid', 1], ['Discount allowed to a customer', 0], ['Discount received from a supplier', 1], ['Loan received', 0]], explain: 'Money in with discounts allowed: debit. Money out with discounts received: credit.' },
      cash('We owe a supplier GHS 2,400 and get a 5 % cash discount for paying early. How much do we pay?', 2280, 'Discount received: 5 % × 2,400 = 120. Pay 2,400 − 120 = GHS 2,280.'),
      gCashBook(), gCashBook(),
      { type: 'mcq', q: 'Shop cash of GHS 600 is paid into the bank. What is the entry?', options: ['Dr Bank, Cr Cash', 'Dr Cash, Cr Bank', 'Dr Bank, Cr Sales', 'Dr Drawings, Cr Cash'], answer: 0, explain: 'A contra entry: bank up, cash down. No income was earned.' },
    ] },
    { id: 'a6-5', type: 'quest', title: 'Petty Cash and the Imprest System', desc: 'Small spending, kept honest.', steps: [
      { type: 'learn', html: `<h3>The petty cash book</h3>
        <p><b>Petty cash</b> is a small sum kept in hand for small expenses: stamps, pens, a taxi. Writing each GHS 5 in the main cash book would clutter it, so there is a separate <b>petty cash book</b>, with <b>one column for each type of expense</b> (postage, stationery, transport, fuel, sundry).</p>
        <h3>The imprest system</h3>
        <ol><li>The petty cashier gets a <b>fixed sum</b>, the <b>float</b> or imprest, say GHS 500.</li><li>They spend, and keep a voucher for each payment.</li><li>At month-end they submit a statement of what was spent.</li><li>The chief cashier <b>reimburses exactly that amount</b>, so the float is GHS 500 again.</li></ol>
        <div class="recipe"><b>Example.</b> Float 500; spent: postage 60, stationery 110, taxi 150.<ol><li>Spent: 60 + 110 + 150 = 320.</li><li>Left in the box: 500 − 320 = 180.</li><li>Reimbursed: 320. Back to 180 + 320 = 500 ✓</li></ol></div>` },
      { type: 'learn', html: `<h3>Why use it?</h3>
        <ul><li>It is a healthy <b>check</b> on the petty cashier.</li><li>The petty cash book stays <b>up to date</b>.</li><li>Cash does not <b>pile up</b> unnecessarily.</li><li>So there is less chance of <b>defalcation</b> (theft or misuse of money by someone trusted with it).</li></ul>
        <p><b>The control test:</b> at any moment, <b>cash in the box + vouchers = the float</b>.</p>
        <p><b>Scenario.</b> The float is GHS 500. On a surprise check there is GHS 140 in the box and vouchers for GHS 330. That is 470, so GHS 30 is missing and must be explained.</p>` },
      gImprest(), gImprest(),
      cash('The float is GHS 600. The box holds GHS 215 and vouchers total GHS 365. How much is missing?', 20, '215 + 365 = 580. 600 − 580 = GHS 20 to be explained.', { hint: 'Cash + vouchers should equal the float.' }),
      { type: 'mcq', q: 'Under the imprest system, next month\'s float is…', options: ['the same as at the start of this month', 'whatever was left over', 'double this month\'s spending', 'always zero'], answer: 0, explain: 'Reimbursing exactly what was spent restores the fixed sum.' },
    ] },
    { id: 'a6-boss', type: 'boss', title: 'BOSS: The Receipt Eater', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75, steps: [
      { type: 'mcq', q: 'Goods returned by a customer are supported by a…', options: ['credit note', 'debit note', 'cheque', 'quotation'], answer: 0 },
      { type: 'mcq', q: 'Which goes in the purchases day book?', options: ['Goods for resale bought on credit', 'Goods for resale bought for cash', 'A delivery van bought on credit', 'Goods returned to a supplier'], answer: 0 },
      { type: 'mcq', q: 'Which book is both a journal and a ledger account?', options: ['The cash book', 'The sales day book', 'The general journal', 'The returns inwards day book'], answer: 0 },
      { type: 'mcq', q: 'Discount allowed appears on…', options: ['the debit side of the cash book', 'the credit side of the cash book', 'the sales day book', 'the bank statement'], answer: 0 },
      { type: 'mcq', q: 'Goods destroyed by fire are first recorded in…', options: ['the general journal', 'the cash book', 'the returns outwards day book', 'the petty cash book'], answer: 0 },
      gBook(), gDoc(), gImprest(),
    ] },
  ],
  drills: [gBook(), gDoc(), gCashBook(), gImprest()],
  flashcards: [
    { id: 'fa6-1', front: 'Source document', back: 'Evidence of a transaction: invoice, receipt, credit note, debit note, cheque, bank statement.' },
    { id: 'fa6-2', front: 'Credit note vs debit note', back: 'Credit note: sales returns (we credit the customer). Debit note: purchase returns (we debit the supplier).' },
    { id: 'fa6-3', front: 'Journal (book of original entry)', back: 'Records transactions first, in date order and in detail, before the ledger. Also called a day book or prime book.' },
    { id: 'fa6-4', front: 'The six books of original entry', back: 'Sales, purchases, returns inwards and returns outwards day books; cash book; general journal.' },
    { id: 'fa6-5', front: 'Choosing the book: three questions', back: 'Money moved? Cash book. Credit trade or return of goods? Day book. Neither? General journal.' },
    { id: 'fa6-6', front: 'Uses of the general journal', back: 'Opening, closing, rare transactions, correcting errors, adjusting, and items with no special journal (fire, theft, samples, charity).' },
    { id: 'fa6-7', front: 'Cash book sides', back: 'Money in: debit (with discounts allowed). Money out: credit (with discounts received).' },
    { id: 'fa6-8', front: 'Imprest system', back: 'A fixed float; reimburse exactly what was spent. Cash + vouchers = float at all times.' },
    { id: 'fa6-9', front: 'Contra entry', back: 'One that touches both cash and bank, e.g. cash paid into the bank: Dr Bank, Cr Cash.' },
  ],
};
