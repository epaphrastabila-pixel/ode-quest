// ACF 255 · WORLD 2 — Report Row. Lesson 1 slides 11–17 and the sample statements of Lesson 2 (slides 36–39):
// who uses accounts and why, the five parts of a complete set, and reading each statement with numbers.
import { gUser, gStatement, gProfit, cash } from './gens.js';
import { stmt } from './kit.js';

export default {
  id: 'a2', num: 2, name: 'Report Row', icon: '📊', color: '#0d9488',
  blurb: 'Who reads financial reports and what each reader is looking for, then the five parts of a complete set of financial statements, read line by line.',
  source: 'ACF 255 Lesson 1 (slides 11–17), Lesson 2 (slides 11, 22, 36–39)',
  levels: [
    { id: 'a2-1', type: 'quest', title: 'Who Reads the Accounts?', desc: 'Question Bank Q5: users and their information needs.', steps: [
      { type: 'learn', html: `<h3>The objective of financial reporting</h3>
        <p>The objective of <b>general-purpose financial reporting</b> is to give financial information about the entity that is useful to <b>existing and potential investors, lenders and other creditors</b> in deciding whether to provide resources to it.</p>
        <p>So it is mainly for <b>external</b> users. Managers read it too, but they can get better, more detailed information any day from <b>management accounting</b> (internal reports and budgets).</p>
        <ul><li><b>General-purpose</b> reports: for users who cannot demand special information. They follow accounting standards.</li><li><b>Special-purpose</b> reports: for users with the power to ask for exactly what they want, such as a tax authority.</li></ul>
        <p>Information has no value unless it is <b>used</b>.</p>` },
      { type: 'learn', html: `<h3>Four things users look at</h3>
        <table class="ct"><tr><th>Word</th><th>The question it answers</th><th>Example</th></tr>
        <tr><td><b>Profitability</b></td><td>Does it earn more than it spends?</td><td>GHS 20,000 profit on GHS 100,000 of sales</td></tr>
        <tr><td><b>Liquidity</b></td><td>Can it pay its <b>short-term</b> bills?</td><td>GHS 5,000 cash, GHS 9,000 due next week: poor</td></tr>
        <tr><td><b>Solvency</b></td><td>Can it meet its <b>long-term</b> debts and survive?</td><td>Owes far more than everything it owns: insolvent</td></tr>
        <tr><td><b>Efficiency</b></td><td>Does it use its assets well?</td><td>Two similar shops; one sells twice as much</td></tr></table>
        <p class="hook">💡 Profitable but not liquid is common: a contractor has earned GHS 200,000, but the client has not paid yet and workers want wages on Friday.</p>` },
      { type: 'mcq', q: 'A business is profitable but cannot pay this week\'s wages. Its problem is…', options: ['liquidity', 'profitability', 'efficiency', 'corporate image'], answer: 0, explain: 'Liquidity is the ability to pay short-term bills. Profit is not the same as cash.' },
      { type: 'learn', html: `<h3>The users and their needs</h3>
        <table class="ct"><tr><th>User</th><th>Wants to know</th><th>Why</th></tr>
        <tr><td><b>Management</b> (internal)</td><td>Profitability, liquidity, solvency, share performance</td><td>To plan, operate and control; to account for their stewardship</td></tr>
        <tr><td><b>Investors</b></td><td>Profitability, liquidity, asset efficiency, share performance</td><td>Return, dividends, shareholder wealth</td></tr>
        <tr><td><b>Suppliers</b></td><td>Liquidity</td><td>Will we be paid? How much credit to allow?</td></tr>
        <tr><td><b>Customers</b></td><td>Profitability, efficiency, good image</td><td>Will it survive and keep supplying?</td></tr>
        <tr><td><b>Loan providers</b></td><td>Profitability, liquidity, solvency</td><td>Can it pay interest and principal?</td></tr>
        <tr><td><b>Government</b></td><td>Profitability, efficiency, long-term survival</td><td>Taxes, policy and regulation</td></tr>
        <tr><td><b>Employees and unions</b></td><td>Profitability, liquidity, efficiency, solvency</td><td>Better conditions, job security</td></tr>
        <tr><td><b>Analysts and advisers</b></td><td>Nearly everything</td><td>To advise clients to invest or sell</td></tr>
        <tr><td><b>The public</b></td><td>Long-term survival</td><td>Contribution to the community</td></tr></table>
        <p><b>Stewardship</b> means looking after resources that belong to someone else, as managers do for owners.</p>
        <div class="tip"><b>Don't memorise the table.</b> Ask “what could this person lose?” A supplier could lose one unpaid invoice (short-term: liquidity). A bank with a 10-year loan could lose for ten years (solvency).</div>` },
      { type: 'sort', q: 'Internal or external user?', buckets: ['Internal', 'External'], items: [['The sales manager', 0], ['A bank considering a loan', 1], ['The Ghana Revenue Authority', 1], ['A supplier of cement', 1], ['The managing director', 0]], explain: 'Internal users work inside the business. (The notes also count employees as internal, since they work there.)' },
      gUser(), gUser(),
    ] },
    { id: 'a2-2', type: 'quest', title: 'The Five Financial Statements', desc: 'Question Bank Q3 and Q6: name them and say what each shows.', steps: [
      { type: 'learn', html: `<h3>A complete set has five parts</h3>
        <table class="ct"><tr><th>Statement</th><th>What it shows</th><th>When</th></tr>
        <tr><td><b>1. Financial position</b> (old name: balance sheet)</td><td>Assets, liabilities and owners' equity</td><td>At a <b>point</b> in time</td></tr>
        <tr><td><b>2. Profit or loss and other comprehensive income</b></td><td>Revenue and expenses: performance</td><td>Over a <b>period</b></td></tr>
        <tr><td><b>3. Cash flows</b></td><td>Where cash came from and where it went</td><td>Over a period</td></tr>
        <tr><td><b>4. Changes in equity</b></td><td>How the owners' interest moved: profit or loss, share capital, dividends, gains and losses taken directly to equity</td><td>Over a period</td></tr>
        <tr><td><b>5. Notes</b></td><td>Accounting policies, extra detail, items not in the statements</td><td></td></tr></table>
        <p class="hook">📷 The statement of financial position is a <b>photo</b> (“as at 31 December”). The others are <b>videos</b> (“for the year ended 31 December”).</p>
        <p>If an exam asks for the <b>four main</b> statements, give 1 to 4 and mention that the notes complete the set.</p>` },
      { type: 'learn', html: `<h3>One event, several statements</h3>
        <p>On 10 June Kwame sells goods for GHS 1,000 on credit. On 5 July the customer pays.</p>
        <ul><li><b>Profit or loss, June</b>: revenue GHS 1,000 (it was earned in June).</li><li><b>Financial position, 30 June</b>: an asset, GHS 1,000 owed by the customer.</li><li><b>Cash flows, June</b>: nothing yet. <b>July</b>: GHS 1,000 received.</li></ul>
        <p>That is why one statement is never enough.</p>` },
      { type: 'mcq', q: 'Which heading belongs to a statement of financial position?', options: ['As at 31 December 2025', 'For the year ended 31 December 2025', 'From January to December 2025', 'During 2025'], answer: 0, explain: 'It is a photo at one moment: “as at”. The others cover a period: “for the year ended”.' },
      { type: 'sort', q: 'Point in time or period of time?', buckets: ['Point in time', 'Period'], items: [['Statement of financial position', 0], ['Statement of profit or loss', 1], ['Statement of cash flows', 1], ['Statement of changes in equity', 1]], explain: 'Only the statement of financial position is a snapshot.' },
      gStatement(), gStatement(),
    ] },
    { id: 'a2-3', type: 'quest', title: 'Reading Profit or Loss', desc: 'Gross profit, net profit and the slide\'s worked example.', steps: [
      { type: 'learn', html: `<h3>The words, top to bottom</h3>
        <ul><li><b>Revenue</b>: income from normal business, e.g. sales.</li><li><b>Cost of sales</b>: what the goods that were sold cost us.</li><li><b>Gross profit</b> = revenue − cost of sales.</li><li><b>Other income</b>: income from outside the normal business, e.g. a gain on selling an old machine.</li><li><b>Expenses</b>: rent, wages, interest and other running costs.</li><li><b>Depreciation</b>: this year's share of the cost of a long-lasting asset. A GHS 10,000 machine used for 10 years might cost GHS 1,000 a year.</li><li><b>Bad debts</b>: amounts customers will never pay.</li><li><b>Net profit</b> = gross profit + other income − expenses.</li></ul>
        <div class="recipe"><b>Tiny example.</b> Abena buys 10 bags for GHS 500 and sells them all for GHS 800. Her stall rent is GHS 100.<ol><li>Gross profit: 800 − 500 = 300.</li><li>Net profit: 300 − 100 = 200.</li></ol></div>` },
      { type: 'learn', html: `<h3>The slide's statement of profit or loss</h3>
        ${stmt('For the year ended 31 December 20XX', [['Revenue', 800000], ['Less cost of sales', -500000], ['Gross profit', 300000, 'tot'], ['Add other income: gain on disposal of non-current asset', 10000], ['Salaries', -120000], ['Depreciation', -10000], ['Rent', -30000], ['Telephone', -15000], ['Advertising', -30000], ['Selling', -40000], ['General', -20000], ['Interest', -3000], ['Bad debts', -2000], ['Net profit', 40000, 'tot']])}
        <p>Brackets mean “take away”. The expenses add up to 270,000, so 300,000 + 10,000 − 270,000 = <b>40,000</b>. (The slide uses dollars; the method is the same in cedis.)</p>` },
      cash('Revenue is GHS 60,000 and cost of sales GHS 42,000. What is the gross profit?', 18000, '60,000 − 42,000 = GHS 18,000. You may type 18000 or 18,000.'),
      cash('That business also earned other income of GHS 1,000 and had expenses of GHS 12,500. What is its net profit?', 6500, 'Gross profit 18,000 + 1,000 − 12,500 = GHS 6,500.', { hint: 'Start from the gross profit you just found: 18,000.' }),
      { type: 'mcq', q: 'Why is the gain on selling an old machine not part of revenue?', options: ['Selling machines is not the business\'s normal activity', 'It is not real income', 'It is a liability', 'It is paid to the government'], answer: 0, explain: 'Revenue comes from normal operations. Other income is shown separately so readers can see what will probably repeat.' },
      gProfit(),
    ] },
    { id: 'a2-4', type: 'quest', title: 'Reading Position, Cash and Equity', desc: 'The other three sample statements, and how profit links them.', steps: [
      { type: 'learn', html: `<h3>The slide's statement of financial position</h3>
        ${stmt('As at 31 December 20XX', [['Current assets', 0, 'head'], ['Cash on hand', 4000], ['Cash in bank', 6800], ['Non-current assets', 0, 'head'], ['Store equipment', 28000], ['Less accumulated depreciation', -10000], ['Total assets', 28800, 'tot'], ['Accounts payable (current)', 8000], ['Bank loan (non-current)', 10000], ['Total liabilities', 18000, 'tot'], ['Net assets: 28,800 − 18,000', 10800, 'tot'], ['Capital', 10400], ['Profit', 400], ['Total equity', 10800, 'tot']])}
        <p><b>Accumulated depreciation</b> is all the depreciation charged so far. The equipment cost 28,000, and 10,000 of its usefulness has been used, so it is shown at 18,000 (its <b>carrying value</b>).</p>
        <p><b>Net assets always equal equity</b>: 10,800 = 10,800.</p>
        <h3>The link</h3>
        <p>Profit belongs to the owner. So the profit at the bottom of the profit or loss statement is <b>added to the owner's capital</b> here.</p>` },
      { type: 'learn', html: `<h3>Cash flows and changes in equity</h3>
        <p>Cash flows come in three groups:</p>
        <ul><li><b>Operating</b>: day-to-day trading (customers, suppliers, wages).</li><li><b>Investing</b>: buying and selling long-term assets.</li><li><b>Financing</b>: money from and to owners and lenders.</li></ul>
        ${stmt('Slide example: Café Revive, cash flows', [['Net cash from operating activities', 13417], ['Net cash from investing (sold shop equipment)', 440], ['Net cash used in financing (owner withdrew)', -250], ['Net increase in cash', 13607, 'tot'], ['Opening cash', 11575], ['Closing cash', 25182, 'tot']])}
        ${stmt('Slide example: changes in owner\'s equity', [['Capital at start', 15000], ['Add net income', 378], ['Less withdrawals', -50], ['Capital at end', 15328, 'tot']])}` },
      { type: 'sort', q: 'Operating, investing or financing?', buckets: ['Operating', 'Investing', 'Financing'], items: [['Cash received from customers', 0], ['Buying a delivery van', 1], ['Borrowing from a bank', 2], ['Paying staff', 0], ['Owner withdraws cash', 2], ['Selling old equipment', 1]], explain: 'Trading is operating. Long-term assets are investing. Owners and lenders are financing.' },
      cash('Operating +9,000, investing −4,500, financing +1,000, opening cash 2,200. What is closing cash?', 7700, 'Net increase: 9,000 − 4,500 + 1,000 = 5,500. Closing: 2,200 + 5,500 = GHS 7,700.'),
      cash('Capital at start 20,000; profit 6,000; withdrawals 2,500. What is capital at the end?', 23500, '20,000 + 6,000 − 2,500 = GHS 23,500.'),
      cash('Equipment cost 40,000 and accumulated depreciation is 15,000. At what amount is it shown?', 25000, 'Carrying value = 40,000 − 15,000 = GHS 25,000.'),
    ] },
    { id: 'a2-boss', type: 'boss', title: 'BOSS: The Window Dresser', desc: 'He makes poor results look pretty. 3 hearts, 75 s per question.', hearts: 3, time: 75, steps: [
      { type: 'mcq', q: 'General-purpose reports are primarily for…', options: ['investors, lenders and other creditors', 'the managing director', 'the accountant', 'competitors'], answer: 0 },
      { type: 'mcq', q: 'Which is the snapshot at a single date?', options: ['Statement of financial position', 'Statement of cash flows', 'Statement of profit or loss', 'Statement of changes in equity'], answer: 0 },
      { type: 'mcq', q: 'Ability to pay short-term bills is…', options: ['liquidity', 'solvency', 'profitability', 'stewardship'], answer: 0 },
      { type: 'mcq', q: 'Gross profit is…', options: ['revenue − cost of sales', 'revenue − all expenses', 'cash in − cash out', 'assets − liabilities'], answer: 0 },
      { type: 'mcq', q: 'Net assets are always equal to…', options: ['equity', 'cash', 'revenue', 'total liabilities'], answer: 0 },
      gUser(), gStatement(), gProfit(),
    ] },
  ],
  drills: [gUser(), gStatement(), gProfit()],
  flashcards: [
    { id: 'fa2-1', front: 'Objective of general-purpose financial reporting', back: 'Information useful to existing and potential investors, lenders and other creditors in deciding about providing resources to the entity.' },
    { id: 'fa2-2', front: 'Liquidity vs solvency', back: 'Liquidity: paying short-term bills. Solvency: meeting long-term debts.' },
    { id: 'fa2-3', front: 'What do suppliers look for?', back: 'Liquidity: will they be paid, and how much credit is safe.' },
    { id: 'fa2-4', front: 'What do loan providers look for?', back: 'Profitability, liquidity and solvency: can interest and principal be paid?' },
    { id: 'fa2-5', front: 'The five parts of a complete set', back: 'Financial position · profit or loss and OCI · cash flows · changes in equity · notes.' },
    { id: 'fa2-6', front: '“As at” vs “for the year ended”', back: '“As at”: financial position (a photo). “For the year ended”: the others (a video).' },
    { id: 'fa2-7', front: 'Gross profit and net profit', back: 'Gross = revenue − cost of sales. Net = gross + other income − expenses.' },
    { id: 'fa2-8', front: 'Three groups of cash flow', back: 'Operating (trading) · investing (long-term assets) · financing (owners and lenders).' },
    { id: 'fa2-9', front: 'How profit links two statements', back: 'Net profit belongs to the owner, so it is added to owner\'s equity in the statement of financial position.' },
  ],
};
