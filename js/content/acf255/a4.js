// ACF 255 · WORLD 4 — Concept Grove. Lesson 2 slides 3–27: six accounting concepts, the five elements and their
// classification, recognition and the measurement bases.
import { gConcept, gElement, cash } from './gens.js';

export default {
  id: 'a4', num: 4, name: 'Concept Grove', icon: '🌳', color: '#65a30d',
  blurb: 'The six ideas behind every set of accounts, the five elements statements are built from, when an item is recognised and at what amount.',
  source: 'ACF 255 Lesson 2 (slides 3–27)',
  levels: [
    { id: 'a4-1', type: 'quest', title: 'Going Concern, Accrual, Entity', desc: 'Three concepts, and Question Bank MCQs 4 and 5.', steps: [
      { type: 'learn', html: `<h3>Going concern</h3>
        <p>Accounts are prepared assuming the business <b>will keep operating for the foreseeable future</b>.</p>
        <p><b>Why it matters.</b> A baker's oven cost GHS 20,000. Sold in a hurry tomorrow, it might fetch GHS 6,000. But nobody is closing the bakery, so we do not use the emergency price. Going concern:</p>
        <ul><li>justifies using <b>historical cost</b> (what it originally cost);</li><li>allows the cost to be spread over the years as <b>depreciation</b>;</li><li>allows a <b>prepaid expense</b> (paid in advance) to be an asset, because the business will be there to use it.</li></ul>
        <p>If the business really is about to close, this assumption no longer holds.</p>` },
      { type: 'learn', html: `<h3>Accrual basis</h3>
        <p>Record transactions <b>when they occur</b>, not when cash is received or paid, and in the <b>period they relate to</b>. Revenue counts when <b>earned</b>; expenses count when <b>incurred</b>.</p>
        <p>Profit = revenue earned − expenses incurred in earning it. Setting them against each other is the <b>matching convention</b>.</p>
        <div class="recipe"><b>Example.</b> In December Kojo repairs phones for GHS 5,000. GHS 3,500 is paid in December, the rest in January. December's electricity, GHS 400, is paid in January.<ol><li>Accrual profit for December: 5,000 − 400 = <b>4,600</b>.</li><li>Cash basis would say: 3,500 − 0 = 3,500, which mixes up effort and payment dates.</li></ol></div>
        <h3>Business entity</h3>
        <p>The business is <b>separate from its owner</b>. Personal transactions stay out of the books. Capital is treated as an amount the business <b>owes to its owner</b>.</p>
        <p><b>Example.</b> Kojo pays his child's school fees from the shop's till. It is not a business expense. It is <b>drawings</b>: the owner taking value out for private use.</p>` },
      { type: 'mcq', q: 'Question Bank MCQ 4: which concept justifies the use of historical cost?', options: ['Going concern', 'Consistency', 'Materiality', 'Substance over form'], answer: 0, explain: 'If the business will continue, the emergency sale price is irrelevant, so the original cost makes sense. (Standards do allow other bases for some assets.)' },
      { type: 'mcq', q: 'Question Bank MCQ 5: what concept helps accountants determine profits effectively?', options: ['Accrual concept', 'Consistency', 'Materiality', 'Substance over form'], answer: 0, explain: 'It puts revenue earned and expenses incurred in the same, correct period.' },
      cash('In March a plumber does jobs worth GHS 8,000 but collects only GHS 5,000. March costs incurred are GHS 2,500, of which GHS 1,000 is unpaid. What is the March profit on the <b>accrual basis</b>?', 5500, 'Earned 8,000 − incurred 2,500 = GHS 5,500. The unpaid amounts still belong to March.', { hint: 'Ignore when the cash moves. Use what was earned and what was incurred.' }),
      { type: 'mcq', q: 'The owner pays for a family holiday from the business bank account. How is it treated?', options: ['As drawings, not an expense', 'As a travel expense', 'As revenue', 'As a liability to the hotel'], answer: 0, explain: 'Business entity: the owner\'s private spending reduces the owner\'s interest in the business.' },
    ] },
    { id: 'a4-2', type: 'quest', title: 'Materiality, Consistency, Substance', desc: 'Three more concepts, and the famous stapler.', steps: [
      { type: 'learn', html: `<h3>Materiality</h3>
        <p>Information is <b>material</b> if leaving it out or misstating it <b>could influence users' decisions</b>. It depends on the item's <b>size</b>, its <b>nature</b>, or both, in the circumstances of the business.</p>
        <ul><li><b>Size</b>: a GHS 500 error matters to a kiosk, not to a national bank.</li><li><b>Nature</b>: a small secret payment to a director may matter whatever its size.</li></ul>
        <p><b>The stapler (Question Bank MCQ 6).</b> A clerk buys a stapler for GHS 100. It will last for years, so strictly it is an asset to be depreciated. But nobody's decision would change, so it is simply expensed at once. There is no fixed limit such as “GHS 100”; it depends on the business.</p>` },
      { type: 'learn', html: `<h3>Consistency</h3>
        <p>Presentation and classification should <b>stay the same from one period to the next</b>, so that trends are real. Two exceptions:</p>
        <ol><li>an <b>IFRS requires</b> a change;</li><li>there is a <b>significant change in the nature of operations</b>.</li></ol>
        <p><b>Example.</b> If transport is “cost of sales” in 2024 and “general expenses” in 2025, gross profit seems to jump although nothing improved.</p>
        <h3>Substance over form</h3>
        <p>Report the <b>economic reality</b>, even when the legal position is different.</p>
        <p><b>Example.</b> A transport firm uses a bus under a long agreement. It carries the passengers, pays for repairs and controls the bus for its whole life, though the papers name a finance house as owner. In substance the bus is the firm's <b>asset</b>.</p>
        <p class="hook">🦆 If it walks like a duck and quacks like a duck, the accounts call it a duck, whatever the label says.</p>` },
      { type: 'mcq', q: 'Question Bank MCQ 6: a clerk buys a GHS 100 stapler that will last very long. Expense or asset? Which concept settles it?', options: ['Materiality', 'Going concern', 'Business entity', 'Substance over form'], answer: 0, explain: 'The amount is too small to influence decisions, so expensing it at once is acceptable.' },
      { type: 'mcq', q: 'When may a business change how it classifies items?', options: ['When an IFRS requires it, or its operations change significantly', 'Whenever profit looks low', 'Every year', 'Never, under any condition'], answer: 0, explain: 'These are the two exceptions to consistency.' },
      { type: 'sort', q: 'Match the situation to the concept.', buckets: ['Materiality', 'Consistency', 'Substance over form'], items: [['A GHS 30 bin is expensed at once', 0], ['Transport is shown in the same place every year', 1], ['Controlled but not legally owned: still shown as an asset', 2], ['A tiny rounding error is ignored', 0]], explain: 'Too small to matter: materiality. Same treatment each year: consistency. Reality beats legal label: substance.' },
      gConcept(), gConcept(),
    ] },
    { id: 'a4-3', type: 'quest', title: 'The Five Elements', desc: 'Assets, liabilities, equity, income and expenses.', steps: [
      { type: 'learn', html: `<h3>Assets and liabilities</h3>
        <p><b>Asset</b>: “a present economic resource <b>controlled</b> by the entity as a result of past events”. An economic resource is a right with the <b>potential to produce economic benefits</b>.</p>
        <p><b>Liability</b>: “a <b>present obligation</b> of the entity to transfer an economic resource as a result of past events”. An obligation is a duty the entity has <b>no practical ability to avoid</b>.</p>
        <p><b>Use the definitions as a checklist.</b></p>
        <ul><li>A van bought last year: controlled ✓, past event ✓, earns delivery income ✓ → <b>asset</b>.</li><li>A van you <i>plan</i> to buy: no past event ✗ → not an asset.</li><li>A customer paid GHS 500 for goods you have not delivered: you must deliver or refund ✓ → <b>liability</b> (called <b>unearned revenue</b>).</li></ul>
        <h3>Current or non-current?</h3>
        <p>The test is <b>one year</b>.</p>
        <table class="ct"><tr><th></th><th>Current (within a year)</th><th>Non-current</th></tr>
        <tr><td><b>Assets</b></td><td>Cash, receivables (owed <b>by</b> customers), inventory (goods for sale), prepaid expenses, marketable securities</td><td>Property, plant and equipment; government bonds; intangibles: patents, trademarks, goodwill</td></tr>
        <tr><td><b>Liabilities</b></td><td>Payables (owed <b>to</b> suppliers), bank overdraft, accrued expenses (used but unpaid), short-term loans, unearned revenue</td><td>Long-term loans, mortgages payable, bonds payable</td></tr></table>
        <p><b>Intangible</b> means it has no physical form: you cannot touch a trademark.</p>` },
      { type: 'sort', q: 'Classify each item.', buckets: ['Current asset', 'Non-current asset', 'Current liability', 'Non-current liability'], items: [['Inventory of cement for sale', 0], ['A trademark', 1], ['A bank overdraft', 2], ['A 10-year mortgage', 3], ['Rent paid in advance', 0], ['Electricity used but not yet paid', 2]], explain: 'Resources vs obligations first, then the one-year test. Prepaid: you paid, they owe you service (asset). Accrued: you used it, you owe them (liability).' },
      { type: 'mcq', q: 'Which is <b>not</b> yet an asset?', options: ['A lorry the firm plans to buy next year', 'Goods bought last week on credit', 'Money owed by a customer', 'A patent the firm holds'], answer: 0, explain: 'There is no past event and no control yet. Goods bought on credit are already controlled, even though unpaid.' },
      { type: 'learn', html: `<h3>Equity, income and expenses</h3>
        <p><b>Equity</b>: what is left for the owners after liabilities are deducted from assets: the <b>residual interest</b>, or <b>net assets</b>. In a company it has three parts: <b>share capital</b> (called stated capital in Ghana), <b>retained profits</b> (income surplus) and <b>other reserves</b> (e.g. revaluation surplus).</p>
        <p><b>Income</b>: increases in assets, or decreases in liabilities, that <b>increase equity</b>, other than contributions from owners.</p>
        <ul><li><b>Revenue</b>: from normal, central operations.</li><li><b>Gains</b>: from side (peripheral) transactions, such as selling an old van for more than its carrying value.</li></ul>
        <p><b>Expenses</b>: decreases in assets, or increases in liabilities, that <b>decrease equity</b>, other than distributions to owners.</p>
        <ul><li><b>Ordinary expenses</b>: cost of sales, wages, depreciation, interest.</li><li><b>Losses</b>: from fire or flood, or selling a non-current asset below its carrying value.</li></ul>
        <div class="tip"><b>Common mistakes.</b> Money the owner puts in is <b>not income</b>. Money the owner takes out is <b>not an expense</b>. A loan received is <b>not income</b>: a liability rises too, so equity does not change.</div>
        <p><b>Position:</b> assets, liabilities, equity. <b>Performance:</b> income, expenses.</p>` },
      { type: 'sort', q: 'Is it income?', buckets: ['Income', 'Not income'], items: [['Sales to customers', 0], ['The owner adds GHS 5,000 of savings', 1], ['Gain on selling old equipment', 0], ['A bank loan received', 1], ['A supplier forgives GHS 300 that we owed', 0]], explain: 'Income raises equity without coming from the owner. A loan raises a liability too. Debt forgiven is a decrease in a liability, so it is income.' },
      gElement(), gElement(),
    ] },
    { id: 'a4-4', type: 'quest', title: 'Recognition and Measurement', desc: 'When to include an item, and at what amount.', steps: [
      { type: 'learn', html: `<h3>Recognition: does it go in?</h3>
        <p><b>Recognition</b> is the process of capturing, for inclusion in the financial statements, an item that meets the definition of an asset, liability, equity, income or expense.</p>
        <p>Meeting the definition is not quite enough. Including it must also give users:</p>
        <ul><li><b>relevant</b> information, and</li><li>a <b>faithful representation</b>.</li></ul>
        <p>These are the same two fundamental qualities you met in World 3.</p>
        <p><b>Example.</b> A restaurant believes its “good reputation” is worth money. It built the reputation itself and no one can put a reliable figure on it, so it is not recognised.</p>` },
      { type: 'learn', html: `<h3>Measurement: at what amount?</h3>
        <p><b>Measurement</b> puts a money amount on an element. One bakery oven, several possible answers:</p>
        <table class="ct"><tr><th>Basis</th><th>The question</th><th>The oven</th></tr>
        <tr><td><b>Historical cost</b></td><td>What did it originally cost?</td><td>Bought for 20,000</td></tr>
        <tr><td><b>Current cost</b></td><td>What would an equivalent one cost today?</td><td>26,000</td></tr>
        <tr><td><b>Fair value</b></td><td>What would we receive for it in an orderly sale between market participants today?</td><td>15,000</td></tr>
        <tr><td><b>Net realisable value</b></td><td>What would we get from disposing of it, after selling costs?</td><td>15,000 − 1,000 = 14,000</td></tr>
        <tr><td><b>Present value</b></td><td>What are its future cash flows worth today, discounted?</td><td>A calculated figure</td></tr>
        <tr><td><b>Value in use</b></td><td>The same idea, using <b>this entity's own</b> expectations of amount, timing and uncertainty</td><td>A calculated figure</td></tr></table>
        <p>For a liability, the matching names are <b>fulfilment value</b> (for value in use) and <b>settlement value</b> (for realisable value).</p>
        <p><b>Discounting</b>: GHS 100 next year is worth less than GHS 100 today, because today's money can earn interest. At 25 % a year, GHS 100 next year is worth 100 ÷ 1.25 = GHS 80 now.</p>` },
      { type: 'mcq', q: 'A machine was bought for GHS 9,000 in 2022. A new one costs GHS 14,000 today. Which basis gives GHS 14,000?', options: ['Current cost', 'Historical cost', 'Net realisable value', 'Value in use'], answer: 0, explain: 'Current cost: what you would pay now for an equivalent asset. Historical cost is 9,000.' },
      cash('A trader can sell old stock for GHS 3,200 but must pay GHS 250 to have it collected and sold. What is its net realisable value?', 2950, '3,200 − 250 = GHS 2,950. “Net” means after the costs of selling.'),
      cash('At a rate of 25 % a year, what is GHS 5,000 receivable in one year worth today?', 4000, 'Present value = 5,000 ÷ 1.25 = GHS 4,000.', { hint: 'Divide by 1 + the rate.' }),
      { type: 'mcq', q: 'Fair value differs from value in use because fair value is based on…', options: ['what market participants would pay', 'the entity\'s own expectations', 'the original invoice', 'the tax rules'], answer: 0, explain: 'Fair value looks outward, to the market. Value in use looks inward, to this entity\'s plans.' },
      { type: 'mcq', q: 'To be recognised, an item that meets a definition must also give…', options: ['relevant information and a faithful representation', 'a profit', 'cash within a year', 'a legal title'], answer: 0, explain: 'Those are the recognition criteria. Legal title is not needed: remember substance over form.' },
    ] },
    { id: 'a4-boss', type: 'boss', title: 'BOSS: The Shape-Shifting Asset', desc: '3 hearts. 70 s per question.', hearts: 3, time: 70, steps: [
      { type: 'mcq', q: 'Revenue is recorded when earned, not when cash arrives. This is…', options: ['the accrual basis', 'going concern', 'materiality', 'the cash basis'], answer: 0 },
      { type: 'mcq', q: 'Equity is also called…', options: ['net assets', 'gross profit', 'total assets', 'current liabilities'], answer: 0 },
      { type: 'mcq', q: 'A customer\'s deposit for goods not yet delivered is…', options: ['a liability', 'revenue', 'equity', 'an expense'], answer: 0 },
      { type: 'mcq', q: 'A loss from a market fire is…', options: ['an expense', 'a liability', 'drawings', 'a non-current asset'], answer: 0 },
      { type: 'mcq', q: 'The price received to sell an asset in an orderly transaction between market participants is its…', options: ['fair value', 'historical cost', 'value in use', 'current cost'], answer: 0 },
      gConcept(), gElement(), gElement(),
    ] },
  ],
  drills: [gConcept(), gElement()],
  flashcards: [
    { id: 'fa4-1', front: 'Going concern', back: 'Assume the business will operate for the foreseeable future. Supports historical cost, depreciation and prepaid expenses as assets.' },
    { id: 'fa4-2', front: 'Accrual basis and matching', back: 'Record when earned or incurred, not when cash moves. Profit = revenue earned − expenses incurred in earning it.' },
    { id: 'fa4-3', front: 'Business entity concept', back: 'The business is separate from its owner; capital is what it owes the owner.' },
    { id: 'fa4-4', front: 'Materiality', back: 'Material if omitting or misstating it could influence users\' decisions. Depends on size, nature or both.' },
    { id: 'fa4-5', front: 'Consistency: two exceptions', back: 'An IFRS requires a change, or the nature of operations changes significantly.' },
    { id: 'fa4-6', front: 'Substance over form', back: 'Report economic reality, not legal form. Controlled equipment is an asset even without legal title.' },
    { id: 'fa4-7', front: 'Asset (definition)', back: 'A present economic resource controlled by the entity as a result of past events.' },
    { id: 'fa4-8', front: 'Liability (definition)', back: 'A present obligation of the entity to transfer an economic resource as a result of past events.' },
    { id: 'fa4-9', front: 'Prepaid vs accrued expense', back: 'Prepaid: paid, not yet used → current asset. Accrued: used, not yet paid → current liability.' },
    { id: 'fa4-10', front: 'Historical cost, current cost, fair value, NRV', back: 'Original cost · cost of an equivalent today · market selling price · selling price less selling costs.' },
  ],
};
