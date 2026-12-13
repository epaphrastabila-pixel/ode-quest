// ACF 255 · WORLD 8 — Trial Summit. Lessons 4 & 5 slides 14–16, a whole month of books from first document to
// trial balance (original example, balances computed in kit.js), and Question Bank Set 01, Section A.
import { gTrial, gSides, gError, gBook, gDrCr, gBalance, gConcept, gQuality, gBusinessEq, cash } from './gens.js';
import { AMA, post, trial, tbTable, tacc, ghs } from './kit.js';

const L = post(AMA), TB = trial(L);
const list = (from, to) => `<ol start="${from + 1}">${AMA.slice(from, to).map((e) => `<li><b>${e.d} March</b>: ${e.t}.</li>`).join('')}</ol>`;
const T = (k, closed = true) => tacc(k, L[k].dr, L[k].cr, { closed });

export default {
  id: 'a8', num: 8, name: 'Trial Summit', icon: '🏔️', color: '#dc2626',
  blurb: 'Prove the ledger with a trial balance, learn which errors it catches and which slip past, then run a whole month of books and tackle the question bank.',
  source: 'ACF 255 Lessons 4 & 5 (slides 14–16), Question Bank Set 01',
  levels: [
    { id: 'a8-1', type: 'quest', title: 'The Trial Balance', desc: 'Two columns that should agree.', steps: [
      { type: 'learn', html: `<h3>What it is</h3>
        <p>A <b>trial balance</b> is a list of all the debit and credit balances on the ledger accounts <b>at a particular date</b>, in two columns.</p>
        <p><b>Why should the columns agree?</b> Every transaction put equal debits and credits in the ledger. So all the debit balances together must equal all the credit balances.</p>
        ${tbTable([['Bank', 4200, 0], ['Equipment', 2000, 0], ['Rent', 600, 0], ['Sales', 0, 1800], ['Capital', 0, 5000]])}
        <p>(These are the balances of the example you balanced in World 7.)</p>
        <h3>What it is for</h3>
        <ul><li>It tests the <b>arithmetic accuracy</b> of the double entry.</li><li>It helps <b>detect errors</b>: a debit without a credit, sides added wrongly, balances worked out or copied wrongly.</li><li>It <b>links</b> the ledger to the financial statements, which are prepared from it.</li></ul>
        <p>Before the end-of-period adjustments it is called an <b>unadjusted</b> trial balance.</p>` },
      { type: 'learn', html: `<h3>Which column?</h3>
        <table class="ct"><tr><th>Debit</th><th>Credit</th></tr><tr><td>Assets (bank, receivables, equipment)<br>Expenses (rent, wages, purchases)<br>Drawings<br>Returns inwards</td><td>Liabilities (payables, loans, overdraft)<br>Capital<br>Revenue (sales)<br>Returns outwards</td></tr></table>
        <p><b>Why are returns “the wrong way round”?</b> Returns inwards cancel <b>sales</b> (a credit), so they are a debit. Returns outwards cancel <b>purchases</b> (a debit), so they are a credit.</p>
        <div class="recipe"><b>Steps</b><ol><li>Balance off every account.</li><li>List each name with its b/d balance in the column of its side.</li><li>Add each column.</li><li>Compare. If they differ, look for the error before going on.</li></ol></div>` },
      gSides(), gSides(), gTrial(), gTrial(),
      { type: 'mcq', q: 'A trial balance is prepared…', options: ['at a particular date', 'for the whole life of the business', 'after every single sale', 'only when a business closes'], answer: 0, explain: 'It is a list of balances at one moment, usually the end of a period.' },
    ] },
    { id: 'a8-2', type: 'quest', title: 'When It Agrees but Is Still Wrong', desc: 'Errors it reveals, and six kinds it cannot.', steps: [
      { type: 'learn', html: `<h3>Errors the trial balance reveals</h3>
        <p>It catches anything that makes debits and credits <b>unequal</b>:</p>
        <ul><li>only one side of the entry was posted;</li><li>different amounts on the two sides;</li><li>an account was added up or balanced wrongly;</li><li>a balance was put in the wrong column.</li></ul>
        <div class="recipe"><b>Hunting the difference.</b> Debits 18,400, credits 17,800. Difference 600.<ol><li>Look for a missing entry of <b>600</b>.</li><li>Look for an entry of <b>300</b> on the wrong side (the error doubles).</li><li>If the difference divides by <b>9</b>, suspect swapped digits: 540 written as 450 gives 90.</li></ol></div>` },
      { type: 'learn', html: `<h3>Errors it cannot reveal</h3>
        <p>(Going a little beyond the slides, because examiners love it.) If debits still equal credits, the totals agree and the mistake hides:</p>
        <table class="ct"><tr><th>Error</th><th>Example</th></tr>
        <tr><td><b>Omission</b></td><td>A sale was never recorded at all</td></tr>
        <tr><td><b>Commission</b></td><td>Posted to the wrong <b>person</b>: Kofi Mensah instead of Kofi Boateng</td></tr>
        <tr><td><b>Principle</b></td><td>Posted to the wrong <b>kind</b> of account: a van in Purchases</td></tr>
        <tr><td><b>Original entry</b></td><td>540 entered as 450 on both sides</td></tr>
        <tr><td><b>Complete reversal</b></td><td>Right accounts and amount, but the sides are swapped</td></tr>
        <tr><td><b>Compensating</b></td><td>Two separate mistakes that cancel out</td></tr></table>
        <p>So a trial balance that agrees is <b>evidence</b> of accuracy, not <b>proof</b>.</p>` },
      gError(), gError(),
      { type: 'sort', q: 'Does the trial balance reveal it?', buckets: ['Revealed', 'Hidden'], items: [['Only the debit was posted', 0], ['A purchase was never recorded', 1], ['Debited 85 but credited 58', 0], ['A computer was debited to Purchases', 1], ['Dr and Cr were swapped for the whole entry', 1]], explain: 'Revealed if debits and credits become unequal. Hidden if both sides are missing, or equal but in the wrong place.' },
      { type: 'mcq', q: 'A computer bought for office use is debited to Purchases. This is an error of…', options: ['principle', 'omission', 'commission', 'original entry'], answer: 0, why: [null, 'It was recorded.', 'Commission is the wrong person\'s account of the same kind.', 'The amount is right.'], explain: 'An asset was treated as an expense: the wrong kind of account.' },
      cash('Debits total 24,900 and credits 24,500. One amount was posted to the debit side when it belonged on the credit side. How big was it?', 200, 'An item on the wrong side makes a difference of twice its size: 400 ÷ 2 = GHS 200.', { hint: 'It is missing from one side and extra on the other.' }),
    ] },
    { id: 'a8-3', type: 'mission', title: 'Mission: Ama\'s First Month', desc: 'From transactions to a trial balance that agrees.',
      problem: `Ama opens a provisions shop in March.${list(0, AMA.length)}`,
      steps: [
        { type: 'learn', html: `<h3>The plan</h3>
          <p>You will do the whole cycle: <b>choose the book → decide Dr and Cr → post → balance → trial balance</b>.</p>
          <p>The first two, done for you:</p>
          <ol><li>Capital paid into the bank. Money moved → <b>cash book</b>. Dr Bank, Cr Capital 10,000.</li><li>Goods on credit. Trading goods, no money → <b>purchases day book</b>. Dr Purchases, Cr Kofi Wholesale 4,000.</li></ol>` },
        { type: 'sort', q: 'Choose the book for these five.', buckets: ['Cash book', 'Sales day book', 'Returns inwards day book', 'Returns outwards day book'], items: [['5 March: fridge bought by cheque', 0], ['8 March: credit sale to Adwoa', 1], ['15 March: Adwoa returns goods', 2], ['18 March: goods returned to Kofi Wholesale', 3], ['30 March: Ama withdraws money', 0]], explain: 'Money moved on 5 and 30 March. The others are credit trade and returns.' },
        { type: 'mcq', q: '15 March: Adwoa returns goods worth GHS 200. What is the double entry?', options: ['Dr Returns inwards, Cr Adwoa', 'Dr Adwoa, Cr Returns inwards', 'Dr Returns outwards, Cr Adwoa', 'Dr Sales, Cr Bank'], answer: 0, explain: 'She owes us less (credit), and the return cancels part of our sales (debit).', trail: '15 Mar: Dr Returns inwards 200, Cr Adwoa 200' },
        cash(`Post everything that touches the bank:${T('Bank', false)}What is the bank balance on 31 March?`, 8700, `Debits 14,200 − credits 5,500 = GHS 8,700, a debit balance.${T('Bank')}`, { trail: 'Bank: 8,700 Dr' }),
        cash('What does Adwoa still owe at the end of March?', 600, `Sale 1,800 − returns 200 − paid 1,000 = GHS 600 (debit).${T('Adwoa')}`, { hint: 'One sale, one return, one payment.', trail: 'Adwoa: 600 Dr' }),
        cash('What does Ama still owe Kofi Wholesale?', 1500, `Purchases 4,000 − returns 500 − paid 2,000 = GHS 1,500 (credit).${T('Kofi Wholesale')}`, { trail: 'Kofi Wholesale: 1,500 Cr' }),
        cash('What is the balance on the Sales account?', 5000, `Credit sale 1,800 + banked sales 3,200 = GHS 5,000 (credit). Returns have their own account.${T('Sales')}`, { hint: 'Do not subtract the returns: they are in Returns inwards.', trail: 'Sales: 5,000 Cr' }),
        cash('The other balances are: Purchases 4,000, Returns inwards 200, Equipment 2,500, Rent 600, Drawings 400 (debits); Capital 10,000, Returns outwards 500 (credits). What is the total of each column of the trial balance?', TB.dr, `${tbTable(TB.rows)}Both columns add up to ${ghs(TB.dr)}. It agrees!`, { hint: 'Add Bank, Adwoa and the five debit balances. Then check with the credits.', trail: 'Trial balance agrees at 17,000 ✓' }),
        { type: 'learn', html: `<h3>You have just done a bookkeeper's month</h3><p>From this trial balance, Ama's financial statements can be prepared.</p>`, career: [
          { role: 'Accounts officer', text: 'Codes documents, posts ledgers and prepares the monthly trial balance for a business, school or hospital.' },
          { role: 'Auditor', text: 'Traces figures backwards: from the statements to the trial balance, ledger, journal and source document.' },
          { role: 'Founder or engineer-entrepreneur', text: 'Reads these reports to know whether the business can pay its bills, get a loan or attract an investor.' }] },
      ] },
    { id: 'a8-4', type: 'quest', title: 'Question Bank Workshop', desc: 'Set 01, Section A: how to write the theory answers.', steps: [
      { type: 'learn', html: `<h3>How to answer a theory question</h3>
        <div class="recipe"><b>Point → explain → example</b><ol><li><b>Point</b>: name it in the correct term.</li><li><b>Explain</b>: one sentence saying what it means.</li><li><b>Example</b>: a short one from business.</li></ol></div>
        <p>“Identify” wants names. “Explain” wants a name <b>and</b> a meaning. “State four” wants exactly four.</p>
        <p><b>Model, Q2</b> (“What is the main principle used in recording transactions?”):</p>
        <p><i>The double-entry principle. Each transaction affects at least two accounts, and total debits must equal total credits, which keeps Assets = Liabilities + Equity in balance. For example, paying GHS 600 rent by cheque debits Rent and credits Bank.</i></p>` },
      { type: 'learn', html: `<h3>Outlines for the other six</h3>
        <ol><li><b>Q1, five uses:</b> records · profit or loss · financial position · planning and control · tax and reporting.</li>
        <li value="3"><b>Q3, four statements:</b> financial position · profit or loss and other comprehensive income · changes in equity · cash flows. (Add: plus notes.)</li>
        <li value="4"><b>Q4, businesses:</b> a table with five variables (ownership, control, capital, liability, continuity), then two advantages and disadvantages each.</li>
        <li value="5"><b>Q5, users:</b> user → need → reason. Cover investors, lenders, suppliers, customers, employees, government, management, public.</li>
        <li value="6"><b>Q6, what statements show:</b> position at a date; performance over a period; movements in owners' interest; cash in and out; policies and details.</li>
        <li value="7"><b>Q7, qualities:</b> RF (fundamental), CVTU (enhancing), one line each.</li></ol>
        <p><b>Try this:</b> cover the screen and write Q7 from memory before you continue.</p>
        <div class="tip">The bank's suggested answers say themselves that they are revision guidance, not an official marking scheme.</div>` },
      { type: 'mcq', q: 'Which is the best answer to “Explain relevance”?', options: ['Information that can make a difference to users\' decisions, because it has predictive or confirmatory value, e.g. a sales trend that helps an investor forecast profit', 'It is when information is relevant', 'Relevance, faithful representation, comparability', 'Information that is published quickly'], answer: 0, why: [null, 'This repeats the word without explaining it.', 'This lists; the question asks you to explain one.', 'That is timeliness.'], explain: 'It has a point, an explanation and an example.' },
      { type: 'sort', q: 'Q7 from memory: fundamental, enhancing or neither?', buckets: ['Fundamental', 'Enhancing', 'Neither'], items: [['Verifiability', 1], ['Relevance', 0], ['Profitability', 2], ['Understandability', 1], ['Faithful representation', 0], ['Going concern', 2]], explain: 'Profitability is something users look for. Going concern is an accounting concept. Neither is a qualitative characteristic.' },
      { type: 'sort', q: 'Q6: which statement provides it?', buckets: ['Financial position', 'Profit or loss', 'Changes in equity', 'Cash flows'], items: [['Resources and obligations at a date', 0], ['Income and expenses over a period', 1], ['Receipts and payments by activity', 3], ['Profits, contributions and distributions to owners', 2]], explain: 'Photo of position; performance; owners\' movements; cash movements.' },
      { type: 'sort', q: 'Q5: what is the main need?', buckets: ['Ability to be paid on time', 'Return on investment', 'Taxable income', 'Job security'], items: [['Supplier', 0], ['Shareholder', 1], ['Tax authority', 2], ['Trade union', 3]], explain: 'Ask what each one could gain or lose.' },
      gConcept(), gQuality(),
    ] },
    { id: 'a8-boss', type: 'boss', title: 'FINAL BOSS: The Cooked Books', desc: 'The whole course. 3 hearts, 90 s per question.', hearts: 3, time: 90, steps: [
      { type: 'mcq', q: 'A trial balance that agrees…', options: ['may still contain errors', 'proves there are no errors', 'shows the profit', 'replaces the ledger'], answer: 0 },
      { type: 'mcq', q: 'Returns inwards appear in the trial balance as…', options: ['a debit', 'a credit', 'both', 'neither'], answer: 0 },
      { type: 'mcq', q: 'A sale omitted completely from the books is…', options: ['not revealed by the trial balance', 'revealed by the trial balance', 'an error of principle', 'a compensating error'], answer: 0 },
      gTrial(), gError(), gBook(), gDrCr(), gBalance(), gConcept(), gQuality(), gBusinessEq(),
    ] },
  ],
  drills: [gTrial(), gSides(), gError(), gBalance()],
  flashcards: [
    { id: 'fa8-1', front: 'Trial balance', back: 'A list of all debit and credit balances in the ledger at a particular date. The two totals should agree.' },
    { id: 'fa8-2', front: 'Three uses of a trial balance', back: 'Tests arithmetic accuracy · helps detect errors · links the ledger to the financial statements.' },
    { id: 'fa8-3', front: 'Debit column', back: 'Assets, expenses, purchases, drawings, returns inwards.' },
    { id: 'fa8-4', front: 'Credit column', back: 'Liabilities, capital, sales, returns outwards.' },
    { id: 'fa8-5', front: 'Errors revealed', back: 'One-sided entry, unequal amounts, wrong addition, balance in the wrong column.' },
    { id: 'fa8-6', front: 'Six errors not revealed', back: 'Omission · commission · principle · original entry · complete reversal · compensating.' },
    { id: 'fa8-7', front: 'Commission vs principle', back: 'Commission: wrong person, same kind of account. Principle: wrong kind of account (asset as expense).' },
    { id: 'fa8-8', front: 'Theory answer recipe', back: 'Point → explain → example. Match the command word: state, identify, explain.' },
  ],
};
