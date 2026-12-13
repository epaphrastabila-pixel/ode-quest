// ACF 255 · WORLD 1 — Market Square. Lesson 1 slides 3–10: what financial accounting is, the accounting process
// and the seven-step cycle, kinds of business, and sole trader vs partnership vs company.
import { gOrg, gActivity } from './gens.js';

export default {
  id: 'a1', num: 1, name: 'Market Square', icon: '🏪', color: '#16a34a',
  blurb: 'What accounting is for, the steps every transaction goes through, and the kinds of business that need it: sole traders, partnerships and companies.',
  source: 'ACF 255 Lesson 1 (slides 3–10)',
  levels: [
    { id: 'a1-1', type: 'quest', title: 'What Is Accounting For?', desc: 'From a notebook under the counter to information people can act on.', steps: [
      { type: 'learn', html: `<h3>Why anyone keeps accounts</h3>
        <p>Imagine Efua, who sells waakye near Ayeduase gate. All day money comes in and goes out: rice, charcoal, customers, a friend who will “pay tomorrow”. At night she asks: <b>Did I make a profit? What do I own? Whom do I owe?</b></p>
        <p>Her memory cannot answer that. Written records can. That is accounting.</p>
        <p>A <b>transaction</b> is any event that can be measured in money and changes the business: a sale, a purchase, a loan, paying rent.</p>
        <p class="hook">🩺 Accounts are like a medical record. One visit tells you little. A careful record over time tells the doctor (or the bank, or the owner) how healthy the patient is.</p>` },
      { type: 'learn', html: `<h3>Financial accounting, defined</h3>
        <p><b>Financial accounting</b> is the system by which economic information about an entity's activities is <b>identified, measured, recorded and summarised</b>, so that it can be <b>communicated</b> to users for <b>decision making</b>.</p>
        <table class="ct"><tr><th>Word</th><th>Plain meaning</th></tr>
        <tr><td><b>Entity</b></td><td>The business or organisation we are keeping records for</td></tr>
        <tr><td><b>Financial position</b></td><td>What it owns and what it owes, at one moment</td></tr>
        <tr><td><b>Financial performance</b></td><td>How well it did over a period (profit or loss)</td></tr>
        <tr><td><b>Financial statements</b></td><td>The set of reports that show these things</td></tr></table>
        <p><b>Bookkeeping</b> is only the recording part. Accounting also prepares, explains and interprets.</p>
        <h3>Five uses of accounting</h3>
        <ol><li>Keep <b>systematic records</b> of transactions.</li><li>Find the <b>profit or loss</b> for a period.</li><li>Show the <b>financial position</b> (assets, liabilities, equity).</li><li>Support <b>planning, budgeting, control</b> and decisions.</li><li>Provide information for <b>tax</b> and other reporting duties.</li></ol>` },
      { type: 'mcq', q: 'What is the final purpose of financial accounting?', options: ['To give users information for making decisions', 'To fill in as many books as possible', 'To hide losses from the owner', 'To keep cash safe in a bank'], answer: 0, why: [null, 'Books are a means, not the goal.', 'Accounts must show the truth.', 'That is what the bank does.'], explain: 'Information is identified, measured, recorded and summarised so that it can be communicated for decision making.' },
      { type: 'sort', q: 'Financial position or financial performance?', buckets: ['Position', 'Performance'], items: [['Efua owns pots worth GHS 900 today', 0], ['Efua made GHS 2,000 profit this month', 1], ['Efua owes her rice supplier GHS 400', 0], ['Sales were higher in May than in April', 1]], explain: 'Position = what is owned and owed at a moment. Performance = how well the business did over a period.' },
      { type: 'mcq', q: 'Which of these is a <b>transaction</b>?', options: ['Efua buys charcoal for GHS 80', 'Efua is a friendly seller', 'Efua hopes to open a second spot', 'It rained on Tuesday'], answer: 0, explain: 'It is an event, it can be measured in money, and it changes the business. Hopes and personality do not qualify.' },
    ] },
    { id: 'a1-2', type: 'quest', title: 'The Accounting Process and Cycle', desc: 'Four activities and seven steps, in order.', steps: [
      { type: 'learn', html: `<h3>Four key elements of the process</h3>
        <ol><li><b>Identifying</b> the business transactions.</li><li><b>Recording</b>, classifying and summarising the data.</li><li><b>Preparing and presenting</b> reports to users.</li><li><b>Analysing and interpreting</b> the reports for users.</li></ol>
        <p class="hook">🍲 Like cooking: choose the ingredients, cook them, serve the dish, then explain what is in it.</p>` },
      { type: 'learn', html: `<h3>The accounting cycle: seven steps</h3>
        <p>First, four new words. You will master each one in later worlds.</p>
        <ul><li><b>Source document</b>: the paper or electronic proof of a transaction (a receipt, an invoice).</li><li><b>Journal</b>: the diary where a transaction is written first. To write it there is to <b>journalise</b> it.</li><li><b>Ledger</b>: the book with one page (an <b>account</b>) per item. Copying from journal to ledger is <b>posting</b>.</li><li><b>Trial balance</b>: a list of all the account balances, used as a check.</li></ul>
        <table class="ct"><tr><th>When</th><th>Step</th></tr>
        <tr><td>Continuously</td><td>1. Collect and analyse information from source documents<br>2. Journalise the transactions</td></tr>
        <tr><td>Periodically (at once, if computerised)</td><td>3. Post to the ledger accounts</td></tr>
        <tr><td>End of period</td><td>4. Balance off accounts and extract a trial balance<br>5. Prepare financial statements<br>6. Record and post adjusting entries<br>7. Analyse and interpret the accounts</td></tr></table>
        <p><b>Example.</b> Efua buys a GHS 300 pot. She keeps the receipt (1), writes it in the journal (2), posts it to her Equipment account (3). At month-end she balances Equipment with the rest (4), and the pot appears in her statements (5).</p>
        <div class="tip">Many textbooks put the adjusting entries (6) <b>before</b> the final statements, since statements need adjusted figures. For this course, give the order on the slide.</div>` },
      { type: 'order', q: 'Tap the accounting cycle in order (as on the slide).', items: ['Collect information from source documents', 'Journalise the transactions', 'Post to the ledger', 'Balance off and extract a trial balance', 'Prepare financial statements', 'Record adjusting entries', 'Analyse and interpret the accounts'], explain: 'Document → journal → ledger → trial balance → statements → adjustments → analysis.' },
      { type: 'mcq', q: 'Which steps happen <b>continuously</b>, every time a transaction occurs?', options: ['Collecting source documents and journalising', 'Extracting the trial balance', 'Preparing financial statements', 'Analysing the accounts'], answer: 0, explain: 'Documents and journals are daily work. The trial balance, statements and analysis wait for the end of the period.' },
      { type: 'mcq', q: 'Copying an entry from the journal into the ledger is called…', options: ['posting', 'journalising', 'balancing off', 'interpreting'], answer: 0, why: [null, 'Journalising is the first writing, in the journal.', 'Balancing off finds the difference between two sides.', 'Interpreting explains finished reports.'], explain: 'Journalise first, then post.' },
    ] },
    { id: 'a1-3', type: 'quest', title: 'Kinds of Business', desc: 'Sorting organisations by profit motive, activity and ownership.', steps: [
      { type: 'learn', html: `<h3>What is a business?</h3>
        <p>A <b>business</b> is an organisation that brings together basic resources (<b>inputs</b>) and processes them to provide goods or services (<b>outputs</b>) to customers.</p>
        <p>Efua's inputs: rice, beans, charcoal, her labour. Her output: waakye.</p>
        <h3>Three ways to group organisations</h3>
        <table class="ct"><tr><th>By</th><th>Types</th><th>Example</th></tr>
        <tr><td rowspan="3"><b>Profit motive</b></td><td>Profit-oriented: exists to make a profit</td><td>A supermarket</td></tr><tr><td>Governmental: public goods and services</td><td>A public hospital</td></tr><tr><td>Non-governmental (NGO): social goals, not profit</td><td>A charity drilling boreholes</td></tr>
        <tr><td rowspan="3"><b>Activity</b></td><td>Manufacturing: turns inputs into goods</td><td>A chocolate factory</td></tr><tr><td>Merchandising: buys goods and sells them on</td><td>A Kejetia cloth trader</td></tr><tr><td>Service: sells work, not goods</td><td>A barber</td></tr>
        <tr><td rowspan="3"><b>Ownership</b></td><td>Sole proprietorship</td><td>Efua's waakye</td></tr><tr><td>Partnership</td><td>Two lawyers sharing a firm</td></tr><tr><td>Company</td><td>A listed bank</td></tr></table>` },
      { type: 'learn', html: `<h3>Telling manufacturing and merchandising apart</h3>
        <p>Ask: <b>does the good change?</b></p>
        <ul><li>Flour goes in, bread comes out → it changed → <b>manufacturing</b>.</li><li>A tin of milk goes in, the same tin goes out → <b>merchandising</b> (wholesale or retail).</li><li>No good is sold at all → <b>service</b>.</li></ul>
        <p>This matters in accounting: a trader needs a record of goods bought, a factory needs the cost of making them, and a barber has almost no goods to count.</p>` },
      { type: 'sort', q: 'Group these by activity.', buckets: ['Manufacturing', 'Merchandising', 'Service'], items: [['A sachet-water plant filters and packages water', 0], ['A bookshop resells textbooks', 1], ['A driving school', 2], ['A tailor\'s factory sews school uniforms for sale', 0], ['A pharmacy sells packaged medicine', 1]], explain: 'Does the good change? Yes: manufacturing. No: merchandising. No good at all: service.' },
      gActivity(),
      { type: 'mcq', q: 'An organisation runs free eye clinics using donations. By profit motive it is…', options: ['a non-governmental organisation', 'profit-oriented', 'a merchandising business', 'a sole proprietorship'], answer: 0, explain: 'Its goal is social, not profit, and it is not part of the government. Merchandising and sole proprietorship belong to other groupings.' },
    ] },
    { id: 'a1-4', type: 'quest', title: 'Sole Trader, Partnership, Company', desc: 'Question Bank Q4: compare them on five variables.', steps: [
      { type: 'learn', html: `<h3>Three words you need first</h3>
        <ul><li><b>Unlimited liability</b>: the owners are personally responsible for the business's debts. If the business cannot pay, their own property may be used.</li><li><b>Limited liability</b>: the owners can lose only what they invested or agreed to pay for their shares.</li><li><b>Perpetual succession</b>: the business goes on even if its owners change or die.</li></ul>
        <p><b>Scenario.</b> A shop fails owing GHS 50,000 and has only GHS 20,000. Sole trader Yaw must find the other GHS 30,000 himself, perhaps by selling his car. A shareholder of a limited company loses the value of their shares, and nothing more.</p>` },
      { type: 'learn', html: `<h3>The comparison (learn it by variable)</h3>
        <table class="ct"><tr><th>Variable</th><th>Sole trader</th><th>Partnership</th><th>Company</th></tr>
        <tr><td><b>Ownership</b></td><td>One person</td><td>Two or more (up to 20)</td><td>Shareholders</td></tr>
        <tr><td><b>Liability</b></td><td>Owner personally liable</td><td>Partners personally liable</td><td>May be limited</td></tr>
        <tr><td><b>Management</b></td><td>The owner</td><td>The partners</td><td>Directors and professional managers (large companies)</td></tr>
        <tr><td><b>Raising capital</b></td><td>The owner</td><td>The partners</td><td>Shareholders; public companies can go to the public</td></tr>
        <tr><td><b>Accounts and audit</b></td><td>Needed for tax</td><td>Needed for the partners</td><td>Reporting regulated; audit is a legal requirement</td></tr></table>
        <p>In Ghana, partnerships come under the Incorporated Private Partnerships Act (Act 152) and companies under the Companies Act, 2019 (Act 992). A company needs at least two directors.</p>
        <div class="tip"><b>Exam plan:</b> when a question says “features, advantages and disadvantages”, walk through the variables in this order for each business, then add the advantages and disadvantages.</div>` },
      { type: 'learn', html: `<h3>Advantages and disadvantages</h3>
        <table class="ct"><tr><th></th><th>Advantages</th><th>Disadvantages</th></tr>
        <tr><td><b>Sole trader</b></td><td>Owner enjoys all profits · cheap to run · quick decisions · easy to form and end</td><td>Limited funds · no perpetual succession · unlimited liability · hard to transfer ownership</td></tr>
        <tr><td><b>Partnership</b></td><td>Can continue if a partner leaves · pools skills and resources · less accounting regulation</td><td>Unlimited liability · limited sources of funds · profits shared · partners may disagree</td></tr>
        <tr><td><b>Company</b></td><td>Limited liability · ownership separate from management · easy to transfer ownership · wide access to funds</td><td>Strict regulation · slower decisions</td></tr></table>
        <p><b>Why they go together:</b> a company can attract thousands of strangers as investors <i>because</i> their liability is limited. In return, the law demands strict reporting and audits to protect them.</p>` },
      { type: 'sort', q: 'Which business does each point describe?', buckets: ['Sole trader', 'Partnership', 'Company'], items: [['Keeps all the profit', 0], ['Partners may disagree', 1], ['Audit is a legal requirement', 2], ['Pools skills of a few owners', 1], ['Ownership transfers easily by selling shares', 2], ['No perpetual succession', 0]], explain: 'One owner keeps everything but the business depends on them. Partners pool and share. A company is separate from its shareholders and strictly regulated.' },
      { type: 'mcq', q: 'A limited company fails owing GHS 1 million. Adjoa holds fully paid shares that cost her GHS 2,000. What is the most she can lose?', options: ['GHS 2,000', 'GHS 1,000,000', 'An equal share of the debt', 'Everything she owns'], answer: 0, explain: 'Limited liability: she loses her investment, not her personal property.' },
      gOrg(),
      { type: 'mcq', q: 'Why is a company said to have perpetual succession?', options: ['It is a separate legal person, so it continues when shareholders change', 'Its directors can never resign', 'It can never go bankrupt', 'Its profits never fall'], answer: 0, explain: 'The law treats the company as a person in its own right. Owners come and go; it carries on.' },
    ] },
    { id: 'a1-boss', type: 'boss', title: 'BOSS: The Unrecorded Debt', desc: '3 hearts. 60 s per question.', hearts: 3, time: 60, steps: [
      { type: 'mcq', q: 'Financial accounting identifies, measures, records and summarises information in order to…', options: ['communicate it to users for decisions', 'reduce tax to zero', 'replace managers', 'advertise the business'], answer: 0 },
      { type: 'mcq', q: 'Which comes first in the accounting cycle?', options: ['Collecting source documents', 'Posting to the ledger', 'The trial balance', 'Journalising'], answer: 0 },
      { type: 'mcq', q: 'Which owners have unlimited liability?', options: ['Sole traders and partners', 'Shareholders of a limited company', 'Company directors only', 'Nobody in Ghana'], answer: 0 },
      { type: 'mcq', q: 'A disadvantage of a company is…', options: ['strict regulation', 'unlimited liability', 'few sources of funds', 'difficulty transferring ownership'], answer: 0 },
      { type: 'mcq', q: 'A wholesaler that resells rice unchanged is…', options: ['merchandising', 'manufacturing', 'a service', 'governmental'], answer: 0 },
      gOrg(), gActivity(),
    ] },
  ],
  drills: [gOrg(), gActivity()],
  flashcards: [
    { id: 'fa1-1', front: 'Financial accounting', back: 'The system that identifies, measures, records and summarises economic information about an entity, so it can be communicated to users for decision making.' },
    { id: 'fa1-2', front: 'Four key elements of the accounting process', back: 'Identifying · recording (classifying, summarising) · preparing and presenting · analysing and interpreting.' },
    { id: 'fa1-3', front: 'The seven-step cycle', back: 'Source documents → journalise → post → balance off and trial balance → statements → adjusting entries → analyse.' },
    { id: 'fa1-4', front: 'Five uses of accounting', back: 'Systematic records · profit or loss · financial position · planning and control · tax and reporting.' },
    { id: 'fa1-5', front: 'Limited vs unlimited liability', back: 'Limited: owners lose only their investment. Unlimited: personal property can be used for business debts.' },
    { id: 'fa1-6', front: 'Sole trader: for and against', back: 'All profits, cheap, quick, easy to start. But limited funds, unlimited liability, no perpetual succession, hard to transfer.' },
    { id: 'fa1-7', front: 'Company: for and against', back: 'Limited liability, easy transfer, wide funds, separate management. But strict regulation and slower decisions.' },
    { id: 'fa1-8', front: 'Five variables for comparing businesses', back: 'Ownership · liability · management · raising capital · accounts and audit.' },
  ],
};
