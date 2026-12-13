// ACF 255 · WORLD 5 — Balance Bridge. Lesson 2 slides 28–35 and Lesson 3 slides 5–9: the accounting equation,
// effects of transactions, debit and credit, the business equation, and Mr Apino's stall step by step.
import { gEquation, gEffect, gDrCr, gBusinessEq, cash } from './gens.js';
import { apinoTable, jrnl } from './kit.js';

export default {
  id: 'a5', num: 5, name: 'Balance Bridge', icon: '🌉', color: '#d97706',
  blurb: 'Assets = Liabilities + Equity. See every transaction keep the two sides equal, learn debit and credit for good, and use the business equation.',
  source: 'ACF 255 Lesson 2 (slides 28–35), Lesson 3 (slides 5–9)',
  levels: [
    { id: 'a5-1', type: 'quest', title: 'The Accounting Equation', desc: 'What a business has always equals who has a claim on it.', steps: [
      { type: 'learn', html: `<h3>Resources = claims</h3>
        <p>Everything a business has came from somewhere. Either the <b>owner</b> provided it or <b>someone else</b> did. So the resources always equal the claims on them:</p>
        <p>$$\\text{Assets} = \\text{Liabilities} + \\text{Equity}$$</p>
        <p><b>Build it up.</b></p>
        <ol><li>Esi starts a salon with GHS 5,000 of her own. Assets 5,000 = Equity 5,000.</li><li>She borrows GHS 2,000. Assets 7,000 = Liabilities 2,000 + Equity 5,000.</li></ol>
        <p class="hook">🏠 You buy a GHS 100,000 plot with 30,000 of your own money and a 70,000 loan. The plot is the asset; the bank claims 70,000 of it and you claim 30,000.</p>` },
      { type: 'learn', html: `<h3>Rearranging it</h3>
        <ul><li>Equity = Assets − Liabilities (this is <b>net assets</b>).</li><li>Liabilities = Assets − Equity.</li></ul>
        <div class="recipe"><b>Example.</b> A shop has cash 3,000, inventory 8,000, a van 24,000, and owes suppliers 5,000 and a bank 10,000.<ol><li>Assets: 3,000 + 8,000 + 24,000 = 35,000.</li><li>Liabilities: 5,000 + 10,000 = 15,000.</li><li>Equity: 35,000 − 15,000 = <b>20,000</b>.</li></ol></div>` },
      cash('Cash 2,000, inventory 6,500, equipment 11,500. Owed to suppliers 4,000. What is equity?', 16000, 'Assets 2,000 + 6,500 + 11,500 = 20,000. Less liabilities 4,000 = GHS 16,000.'),
      gEquation(), gEquation(),
      { type: 'mcq', q: 'A business has assets of GHS 40,000 and liabilities of GHS 46,000. What does it mean?', options: ['Equity is −6,000: it owes more than it has', 'The equation is broken', 'Equity is 86,000', 'It made a profit of 6,000'], answer: 0, explain: '40,000 = 46,000 + (−6,000). The equation still holds; the business is in serious trouble.' },
    ] },
    { id: 'a5-2', type: 'quest', title: 'How Transactions Move the Equation', desc: 'Four questions to ask, every time.', steps: [
      { type: 'learn', html: `<h3>The four-step method</h3>
        <ol><li><b>Identify</b> the items involved.</li><li>Is each an <b>asset, a liability or equity</b>?</li><li>Did each <b>increase or decrease</b>?</li><li><b>Explain</b> the effect on the equation. Check that it still balances.</li></ol>
        <div class="recipe"><b>Example: buy a GHS 900 hair dryer by cheque.</b><ol><li>Items: hair dryer (equipment) and bank.</li><li>Both are assets.</li><li>Equipment +900, bank −900.</li><li>Total assets unchanged. Still balances.</li></ol></div>
        <div class="recipe"><b>Example: buy shampoo for resale, GHS 400 on credit.</b><ol><li>Items: inventory and the supplier.</li><li>Asset; liability.</li><li>Both +400.</li><li>Each side rises by 400. Still balances.</li></ol></div>
        <p>“<b>On credit</b>” means you get the goods now and pay later.</p>` },
      { type: 'learn', html: `<h3>Where profit, expenses and drawings fit</h3>
        <p>They all act on <b>equity</b>:</p>
        <table class="ct"><tr><th>Raises equity</th><th>Lowers equity</th></tr><tr><td>Capital introduced<br>Income (and so profit)</td><td>Drawings (or dividends)<br>Expenses (and so losses)</td></tr></table>
        <div class="recipe"><b>Example: sell goods that cost 300 for 500 cash.</b><ol><li>Cash +500, inventory −300: assets rise by 200.</li><li>Profit +200: equity rises by 200.</li></ol></div>
        <div class="tip"><b>Common mistake:</b> treating the full 500 as profit. Only the part above the cost is.</div>` },
      gEffect(), gEffect(), gEffect(),
      cash('Goods that cost GHS 1,400 are sold for GHS 2,100 cash. By how much does equity rise?', 700, 'Profit = 2,100 − 1,400 = GHS 700. Assets also rise by 2,100 − 1,400 = 700.'),
      { type: 'mcq', q: 'A supplier is paid GHS 600 by cheque. What happens to equity?', options: ['Nothing', 'It falls by 600', 'It rises by 600', 'It falls by 300'], answer: 0, explain: 'Bank −600 and payables −600. Paying a debt is not an expense.' },
    ] },
    { id: 'a5-3', type: 'mission', title: 'Mission: Mr Apino\'s Football Shirts', desc: 'The Lesson 3 exercise, transaction by transaction.',
      problem: 'Mr Apino sets up a stall selling football shirts in Kejetia. Follow each transaction and keep <b>Assets = Liabilities + Equity</b> in balance. (Count bank and cash together.)',
      steps: [
        { type: 'learn', html: `<h3>The first three transactions, done for you</h3>
          ${apinoTable(0, 3)}
          <ol><li>Bank +3,000; equity +3,000.</li><li>Motor van +4,000; loan +4,000.</li><li>Stall +500; bank −500. One asset becomes another, so the totals do not move.</li></ol>
          <p>Bank is now 3,000 − 500 = 2,500. Your turn.</p>` },
        cash('4. Apino buys shirts for GHS 1,800 <b>on credit</b>. What are total <b>assets</b> now?', 8800, 'Inventory +1,800, payables +1,800. Assets: 7,000 + 1,800 = 8,800 = 5,800 + 3,000.', { trail: 'After 4: A 8,800 = L 5,800 + E 3,000' }),
        cash('5. He pays suppliers GHS 1,000 by cheque. What are total <b>liabilities</b> now?', 4800, 'Payables 1,800 − 1,000 = 800, plus the loan 4,000 = 4,800. Assets fall to 7,800.', { trail: 'After 5: A 7,800 = L 4,800 + E 3,000' }),
        cash('6. He sells half the shirts (cost GHS 900) for GHS 1,200 cash. What is <b>equity</b> now?', 3300, 'Profit 1,200 − 900 = 300. Equity 3,000 + 300 = 3,300. Assets +1,200 − 900.', { hint: 'Find the profit on the sale first.', trail: 'After 6: A 8,100 = L 4,800 + E 3,300' }),
        cash('7. He sells shirts that cost GHS 500 for GHS 900 cash. What are total <b>assets</b> now?', 8500, 'Cash +900, inventory −500: assets 8,100 + 400 = 8,500. Equity 3,700.', { trail: 'After 7: A 8,500 = L 4,800 + E 3,700' }),
        cash('8. He takes GHS 2,000 cash <b>and</b> shirts worth GHS 200 for personal use. What is <b>equity</b> now?', 1500, 'Drawings are 2,200 in total (goods count too). Equity 3,700 − 2,200 = 1,500. Assets 6,300.', { hint: 'Goods taken by the owner are also drawings.', trail: 'After 8: A 6,300 = L 4,800 + E 1,500' }),
        { type: 'learn', html: `<h3>Check your work, and a slip on the slide</h3>${apinoTable(3, 8)}
          <p>Shirts left: 1,800 − 900 − 500 − 200 = <b>200</b>.</p>
          <p>Transaction 9 says he sells shirts that <b>cost GHS 300</b> for GHS 250. But only GHS 200 of shirts remain! The slide's numbers do not quite fit together. What it wants you to learn is the <b>effect of selling below cost</b>: cash +250, inventory −300, so there is a <b>loss</b> of 50 and equity falls by 50.</p>
          <div class="tip">In an exam, if figures clash like this, follow the question, and write down the assumption you made.</div>` },
        cash('9. Taking the slide\'s figures as given (shirts costing 300 sold for 250), what is <b>equity</b> at the end?', 1450, 'A loss of 50: 1,500 − 50 = 1,450. Assets 6,300 + 250 − 300 = 6,250 = 4,800 + 1,450. ✓', { trail: 'After 9: A 6,250 = L 4,800 + E 1,450' }),
      ] },
    { id: 'a5-4', type: 'quest', title: 'Debit and Credit', desc: 'The double-entry principle and one rule to remember it.', steps: [
      { type: 'learn', html: `<h3>Every transaction has two sides</h3>
        <p>Question Bank Q2: the main principle of recording is the <b>double-entry principle</b>. Each transaction affects at least <b>two</b> accounts. One gets a <b>debit</b> and another a <b>credit</b>, and total debits = total credits.</p>
        <p><b>Debit (Dr)</b> simply means the <b>left</b> side of an account. <b>Credit (Cr)</b> means the <b>right</b> side. They do not mean “bad” and “good”.</p>
        <table class="ct"><tr><th>Account</th><th>To increase</th><th>To decrease</th></tr>
        <tr><td>Asset</td><td>Debit</td><td>Credit</td></tr><tr><td>Expense</td><td>Debit</td><td>Credit</td></tr><tr><td>Liability</td><td>Credit</td><td>Debit</td></tr><tr><td>Equity</td><td>Credit</td><td>Debit</td></tr><tr><td>Revenue</td><td>Credit</td><td>Debit</td></tr></table>
        <div class="tip"><b>DEAD CLR</b>: <b>D</b>ebit increases <b>E</b>xpenses, <b>A</b>ssets, <b>D</b>rawings. <b>C</b>redit increases <b>L</b>iabilities, <b>R</b>evenue (and capital).</div>
        <p><b>Why is the bank's SMS the other way round?</b> “Your account has been credited” is written from the <b>bank's</b> side: it now owes you more, and that is its liability. In <b>your</b> books, the same money is a debit to Bank.</p>` },
      { type: 'sort', q: 'Debit or credit to <b>increase</b> each account?', buckets: ['Debit', 'Credit'], items: [['Equipment', 0], ['Bank loan', 1], ['Wages', 0], ['Sales', 1], ['Capital', 1], ['Drawings', 0]], explain: 'DEAD: expenses, assets, drawings. CLR: liabilities, revenue, capital.' },
      { type: 'learn', html: `<h3>From sentence to double entry</h3>
        <div class="recipe"><b>“Paid rent of GHS 600 by cheque.”</b><ol><li>Accounts: Rent and Bank.</li><li>Rent is an expense, going up → <b>debit</b>.</li><li>Bank is an asset, going down → <b>credit</b>.</li></ol></div>
        ${jrnl([['Rent', 600, 0], ['Bank', 0, 600]], 'Rent for the month paid by cheque')}
        <h3>Purchases and Sales accounts</h3>
        <p>In the equation we moved <i>inventory</i> up and down. In day-to-day ledgers, goods have their own accounts:</p>
        <ul><li>Goods <b>bought for resale</b>: debit <b>Purchases</b> (an expense-type account).</li><li>Goods <b>sold</b>: credit <b>Sales</b> (revenue), at the <b>selling price</b>.</li></ul>
        <p>Only goods meant for resale go to Purchases. A delivery van goes to <b>Motor van</b>, an asset.</p>
        <p>On credit, the <b>person's name</b> is the account. Sold on credit to Abena: debit <b>Abena</b> (she owes us), credit Sales. Bought on credit from Mensah Ltd: debit Purchases, credit <b>Mensah Ltd</b> (we owe them).</p>` },
      { type: 'mcq', q: 'Abena, who owes us GHS 700, pays in cash. What is the entry?', options: ['Dr Cash, Cr Abena', 'Dr Cash, Cr Sales', 'Dr Abena, Cr Cash', 'Dr Sales, Cr Abena'], answer: 0, why: [null, 'The sale was already recorded when it was made. Crediting Sales again counts it twice.', 'That is the reverse: cash is coming in.', 'Sales are not being cancelled.'], explain: 'Cash up: debit. Abena owes us less: credit her account.' },
      gDrCr(10), gDrCr(10), gDrCr(10),
    ] },
    { id: 'a5-5', type: 'quest', title: 'The Business Equation', desc: 'Find any one missing figure from the other four.', steps: [
      { type: 'learn', html: `<h3>Why did net assets change?</h3>
        <p>Net assets = equity. Over a year only four things move equity: <b>profit</b> (or loss), <b>capital introduced</b> and <b>drawings</b> (dividends in a company). So:</p>
        <p>$$\\text{Opening} + \\text{Profit} + \\text{Capital introduced} - \\text{Drawings} = \\text{Closing}$$</p>
        <p>There are five elements. Know any four and you can find the fifth. A loss is subtracted.</p>
        <div class="recipe"><b>Baba Yara (slide 8).</b> Opening 67,000; profit 25,000; reinvested 4,000; drawings 22,000.<ol><li>67,000 + 25,000 + 4,000 − 22,000 = <b>GHS 74,000</b> closing.</li></ol></div>` },
      { type: 'learn', html: `<h3>Working backwards</h3>
        <div class="recipe"><b>Mavis (slide 9).</b> Closing 95,000; loss 2,000; drawings 15,000; invested 29,000. Find the opening figure.<ol><li>Write the equation: Opening − 2,000 + 29,000 − 15,000 = 95,000.</li><li>Move each term across and flip its sign: Opening = 95,000 + 2,000 − 29,000 + 15,000.</li><li>Opening = <b>GHS 83,000</b>.</li><li>Check: 83,000 − 2,000 + 29,000 − 15,000 = 95,000 ✓</li></ol></div>
        <div class="tip"><b>Where this is used:</b> a trader kept no proper records. Count net assets at the start and at the end, ask about drawings and new capital, and you can still find the profit.</div>` },
      cash('A trader\'s net assets were 30,000 at the start and 41,000 at the end. She put in 5,000 and drew 9,000. What was the profit?', 15000, '30,000 + P + 5,000 − 9,000 = 41,000, so P = 41,000 − 26,000 = GHS 15,000.', { hint: 'Put the four known figures into the equation first.' }),
      gBusinessEq(), gBusinessEq(), gBusinessEq(),
    ] },
    { id: 'a5-boss', type: 'boss', title: 'BOSS: The Unbalancer', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90, steps: [
      { type: 'mcq', q: 'Which is the accounting equation?', options: ['Assets = Liabilities + Equity', 'Assets + Liabilities = Equity', 'Equity = Assets + Liabilities', 'Assets = Income − Expenses'], answer: 0 },
      { type: 'mcq', q: 'A debit increases…', options: ['assets and expenses', 'liabilities and revenue', 'equity and assets', 'revenue and expenses'], answer: 0 },
      { type: 'mcq', q: 'Goods taken by the owner for personal use are…', options: ['drawings', 'sales', 'wages', 'a liability'], answer: 0 },
      { type: 'mcq', q: 'Buying equipment by cheque changes total assets by…', options: ['nothing', 'the cost, upwards', 'the cost, downwards', 'half the cost'], answer: 0 },
      gDrCr(10), gEffect(), gBusinessEq(), gEquation(),
    ] },
  ],
  drills: [gDrCr(10), gEffect(), gBusinessEq(), gEquation()],
  flashcards: [
    { id: 'fa5-1', front: 'The accounting equation', back: 'Assets = Liabilities + Equity. Resources = claims on them.' },
    { id: 'fa5-2', front: 'Four steps for any transaction', back: 'Identify the items → asset, liability or equity? → up or down? → effect on the equation.' },
    { id: 'fa5-3', front: 'Double-entry principle', back: 'Every transaction affects at least two accounts; total debits = total credits.' },
    { id: 'fa5-4', front: 'DEAD CLR', back: 'Debit increases Expenses, Assets, Drawings. Credit increases Liabilities, Revenue (and capital).' },
    { id: 'fa5-5', front: 'Which side is debit?', back: 'The left side. Credit is the right side.' },
    { id: 'fa5-6', front: 'The business equation', back: 'Opening net assets + profit + capital introduced − drawings = closing net assets.' },
    { id: 'fa5-7', front: 'Goods sold on credit to Abena', back: 'Dr Abena, Cr Sales. When she pays: Dr Cash, Cr Abena.' },
    { id: 'fa5-8', front: 'Purchases account or asset account?', back: 'Goods for resale: Purchases. Things kept for use (van, equipment): their own asset account.' },
    { id: 'fa5-9', front: 'Sale below cost: effect on equity', back: 'Equity falls by the loss. Cost 300, sold for 250: equity −50.' },
  ],
};
