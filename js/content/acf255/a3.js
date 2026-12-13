// ACF 255 · WORLD 3 — Standards Citadel. Lesson 1 slides 18–30: regulation in Ghana, the IFRS Foundation and its
// bodies, the role of IFRS, the Conceptual Framework and the qualitative characteristics.
import { gQuality } from './gens.js';

export default {
  id: 'a3', num: 3, name: 'Standards Citadel', icon: '⚖️', color: '#2563eb',
  blurb: 'Why accounts follow rules, who writes them, what the Conceptual Framework is for, and the six qualities that make information useful.',
  source: 'ACF 255 Lesson 1 (slides 18–30)',
  levels: [
    { id: 'a3-1', type: 'quest', title: 'Why Accounts Have Rules', desc: 'Sources of regulation in Ghana.', steps: [
      { type: 'learn', html: `<h3>Why regulate reporting?</h3>
        <p><b>Scenario.</b> Two shops had exactly the same year. One owner counts every sale; the other counts only sales already paid for. One reports GHS 50,000 profit, the other GHS 30,000. Which is the better investment? You cannot tell, because they used different rules.</p>
        <p>So financial reporting is <b>regulated</b>. Countries have their own laws, and the accounting profession has developed <b>accounting standards</b>: rules accountants must follow when preparing financial statements. The international ones are issued by the <b>International Accounting Standards Board (IASB)</b>.</p>
        <p class="hook">⚽ Football works everywhere because every referee uses the same rule book. Standards do that for accounts.</p>` },
      { type: 'learn', html: `<h3>Three sources of regulation in Ghana</h3>
        <ol><li><b>The Conceptual Framework</b> for Financial Reporting: the basic principles.</li>
        <li><b>Standards</b>: <b>IFRS</b> (International Financial Reporting Standards, for businesses), <b>IPSAS</b> (International Public Sector Accounting Standards, for government bodies), <b>ISA</b> (International Standards on Auditing, for auditors).</li>
        <li><b>Acts of Parliament</b>: Companies Act, 2019 (Act 992); Incorporated Private Partnerships Act (Act 152); Banking Act, 2004 (Act 673).</li></ol>
        <p>IFRS replaced the Ghana National Accounting Standards for listed companies from <b>1 January 2007</b>. <b>IFRS for SMEs</b> (small and medium-sized entities) has been required since <b>2010</b>.</p>
        <div class="tip">Good to know: the slide dates Act 152 to 1963, but it is the 1962 Act. The Banking Act (Act 673) has since been replaced by the Banks and Specialised Deposit-Taking Institutions Act, 2016 (Act 930). The slide's examples are still the ones to recognise for this course.</div>` },
      { type: 'sort', q: 'Which rule book does each one need?', buckets: ['IFRS', 'IPSAS', 'ISA'], items: [['A listed brewery preparing its accounts', 0], ['A government ministry preparing its accounts', 1], ['An audit firm checking a company\'s accounts', 2], ['A listed bank preparing its accounts', 0]], explain: 'IFRS: businesses. IPSAS: the public sector. ISA: auditors.' },
      { type: 'mcq', q: 'Which Act governs companies in Ghana today?', options: ['Companies Act, 2019 (Act 992)', 'Banking Act, 2004 (Act 673)', 'Act 152', 'IPSAS'], answer: 0, why: [null, 'That one is for banks.', 'That one is for partnerships.', 'IPSAS is a set of standards, not an Act.'], explain: 'Act 992 replaced the older Companies Code. Act 152 is for partnerships.' },
      { type: 'mcq', q: 'What is the main problem when every firm chooses its own rules?', options: ['Their results cannot be compared fairly', 'They pay no tax', 'They cannot use computers', 'Their cash disappears'], answer: 0, explain: 'A common set of standards is what makes results comparable.' },
    ] },
    { id: 'a3-2', type: 'quest', title: 'The IFRS Foundation and Its Bodies', desc: 'Who oversees, who writes, who interprets, who advises.', steps: [
      { type: 'learn', html: `<h3>One parent, three bodies</h3>
        <p>The <b>IFRS Foundation</b> (formerly the IASC Foundation) has <b>overall responsibility</b> for international accounting. Its members do <b>not</b> write standards themselves. They <b>oversee</b> three bodies:</p>
        <table class="ct"><tr><th>Body</th><th>Job</th><th>Think of…</th></tr>
        <tr><td><b>IASB</b><br>International Accounting Standards Board</td><td>Independent board that <b>develops and approves</b> IFRS</td><td>The law-makers</td></tr>
        <tr><td><b>IFRS Interpretations Committee</b></td><td>Issues <b>interpretations and guidance</b> on the standards</td><td>The judges who say what the law means</td></tr>
        <tr><td><b>IFRS Advisory Council</b></td><td>A forum of experts from many countries and industries who <b>advise</b> the IASB</td><td>The advisers</td></tr></table>
        <p><b>Example.</b> Firms disagree on how a standard applies to a new kind of contract. The Interpretations Committee gives guidance. If the rule itself is out of date, the IASB changes it, after hearing the Advisory Council.</p>` },
      { type: 'learn', html: `<h3>The role of IFRS</h3>
        <ul><li>They give <b>rules and guidelines</b> for preparing and presenting financial statements.</li><li>They do <b>not</b> cover every transaction. Where no standard applies, preparers use the general principles in the <b>Conceptual Framework</b>.</li><li>They encourage entities in all countries to use <b>similar</b> principles and methods, so that statements can be <b>compared</b>.</li></ul>` },
      { type: 'sort', q: 'Which body does this?', buckets: ['IASB', 'Interpretations Committee', 'Advisory Council'], items: [['Approves a new IFRS', 0], ['Explains how an existing standard should be applied', 1], ['Gathers advice from experts in different countries', 2], ['Develops a draft standard', 0]], explain: 'IASB writes, the Interpretations Committee explains, the Advisory Council advises.' },
      { type: 'mcq', q: 'Do the members of the IFRS Foundation write accounting standards?', options: ['No, they oversee the bodies that do', 'Yes, all of them', 'Yes, but only for Ghana', 'No, governments write IFRS'], answer: 0, explain: 'The Foundation has oversight; the IASB develops and approves the standards.' },
      { type: 'mcq', q: 'An accountant meets a transaction that no IFRS covers. What should guide them?', options: ['The general principles in the Conceptual Framework', 'Whatever gives the highest profit', 'The owner\'s preference', 'Leave the transaction out'], answer: 0, explain: 'That is one of the main reasons the Framework exists.' },
    ] },
    { id: 'a3-3', type: 'quest', title: 'The Conceptual Framework', desc: 'What it is for, and its eight chapters.', steps: [
      { type: 'learn', html: `<h3>What the Framework is for</h3>
        <p>The <b>Conceptual Framework</b> is a coherent set of principles underneath the standards. It is <b>not itself a standard</b>. It helps four groups:</p>
        <ul><li><b>Standard-setters</b>: keeps standards consistent with each other.</li><li><b>Preparers</b>: helps with issues no standard covers.</li><li><b>Auditors</b>: helps in forming an opinion on compliance.</li><li><b>Users</b>: helps them interpret the statements.</li></ul>
        <p class="hook">🏛️ A constitution does not say how to park a car. But every traffic law must fit with it. The Framework is the constitution; the IFRS are the laws.</p>` },
      { type: 'learn', html: `<h3>The eight chapters, as a story</h3>
        <ol><li><b>Objective</b> of financial reporting: why report?</li><li><b>Qualitative characteristics</b>: what makes information good?</li><li><b>Financial statements and the reporting entity</b>: who reports, and in what?</li><li><b>Elements</b> of financial statements: what are the building blocks?</li><li><b>Recognition and derecognition</b>: when does an item go in, or come out?</li><li><b>Measurement</b>: at what amount?</li><li><b>Presentation and disclosure</b>: how is it shown?</li><li><b>Concepts of capital and capital maintenance</b>: when has the owners' wealth really grown?</li></ol>
        <p><b>Derecognition</b> means removing an item from the statements, e.g. after the van is sold.</p>
        <div class="tip">The notes list the same eight chapters in a different numbering. The order above is the IASB's own. World 4 covers elements, recognition and measurement.</div>` },
      { type: 'order', q: 'Put these five chapters in the IASB\'s order.', items: ['Objective of financial reporting', 'Qualitative characteristics', 'Elements of financial statements', 'Recognition and derecognition', 'Measurement'], explain: 'Why → what makes it good → building blocks → when to include → at what amount.' },
      { type: 'sort', q: 'Who is being helped by the Framework?', buckets: ['Preparer', 'Auditor', 'User'], items: [['An accountant records an unusual item with no standard', 0], ['An investor tries to understand what “equity” means', 2], ['A reviewer forms an opinion on whether the accounts comply', 1]], explain: 'Preparers produce the accounts, auditors check them, users read them.' },
      { type: 'mcq', q: 'The Conceptual Framework is best described as…', options: ['a set of principles that supports the standards', 'the most detailed IFRS', 'a Ghanaian Act of Parliament', 'a company\'s annual report'], answer: 0, explain: 'It underlies the standards but is not one of them.' },
    ] },
    { id: 'a3-4', type: 'quest', title: 'What Makes Information Useful?', desc: 'Question Bank Q7 and MCQs 1–3: two fundamental and four enhancing qualities.', steps: [
      { type: 'learn', html: `<h3>The two fundamental qualities</h3>
        <p>Without <b>both</b> of these, information is not useful at all.</p>
        <p><b>1. Relevance</b>: it can <b>make a difference to a decision</b>. It may have:</p>
        <ul><li><b>predictive value</b>: helps you expect the future (“sales have grown 10 % a year”);</li><li><b>confirmatory value</b>: tells you whether an earlier expectation was right (“yes, we did reach GHS 1 million”).</li></ul>
        <p><b>2. Faithful representation</b>: it shows what really happened. It aims to be <b>complete</b> (nothing left out), <b>neutral</b> (not slanted) and <b>free from material error</b>.</p>
        <p><b>Scenario.</b> A seller tells you honestly that the shop's walls are blue: faithful, but not relevant. Then they give you next year's sales and the number is invented: relevant, but not faithful. Neither helps you decide whether to buy.</p>` },
      { type: 'learn', html: `<h3>The four enhancing qualities</h3>
        <p>These make information that is already relevant and faithful even <b>more</b> useful.</p>
        <table class="ct"><tr><th>Quality</th><th>Meaning</th><th>Example</th></tr>
        <tr><td><b>Comparability</b></td><td>Users can see similarities and differences</td><td>This year beside last year; us beside a rival</td></tr>
        <tr><td><b>Verifiability</b></td><td>Independent, knowledgeable people could broadly agree</td><td>Two people count the same stock</td></tr>
        <tr><td><b>Timeliness</b></td><td>Available before it loses its power to influence</td><td>Results in February, not next December</td></tr>
        <tr><td><b>Understandability</b></td><td>Informed users can grasp the meaning</td><td>Clear headings and classification</td></tr></table>
        <div class="tip">Memory hook: <b>“CVTU”: Can Verify, Timely, Understood</b>. And <b>“RF”</b> for the two fundamentals: <b>R</b>elevance, <b>F</b>aithful.</div>` },
      { type: 'sort', q: 'Fundamental or enhancing?', buckets: ['Fundamental', 'Enhancing'], items: [['Relevance', 0], ['Timeliness', 1], ['Faithful representation', 0], ['Comparability', 1], ['Verifiability', 1], ['Understandability', 1]], explain: 'RF are fundamental; CVTU are enhancing.' },
      { type: 'mcq', q: 'Question Bank MCQ 1: information that is capable of being comprehended is…', options: ['Understandable', 'Relevant', 'Comparable', 'Timely'], answer: 0, explain: 'To comprehend is to understand.' },
      { type: 'mcq', keep: true, q: 'Question Bank MCQ 2: information that helps users identify similarities and differences is…', options: ['Relevant', 'Understandable', 'Faithfully representative', 'None of the above'], answer: 3, why: ['Relevance is about making a difference to a decision.', 'That is about comprehension.', 'That is about showing reality.', null], explain: 'The right word is <b>comparable</b>. It is not in the list, so “None of the above”. Always name the answer in your head before reading the options.' },
      { type: 'mcq', q: 'Question Bank MCQ 3: information that has predictive value is…', options: ['Relevant', 'Comparable', 'Understandable', 'None of the above'], answer: 0, explain: 'Predictive and confirmatory value are the two sides of relevance.' },
      gQuality(), gQuality(),
    ] },
    { id: 'a3-boss', type: 'boss', title: 'BOSS: The Rule Bender', desc: '3 hearts. 60 s per question.', hearts: 3, time: 60, steps: [
      { type: 'mcq', q: 'Who develops and approves IFRS?', options: ['The IASB', 'The IFRS Advisory Council', 'The Parliament of Ghana', 'The IFRS Foundation\'s members'], answer: 0 },
      { type: 'mcq', q: 'IPSAS are for…', options: ['the public sector', 'auditors', 'listed companies', 'sole traders'], answer: 0 },
      { type: 'mcq', q: 'Which is a <b>fundamental</b> quality?', options: ['Faithful representation', 'Comparability', 'Timeliness', 'Verifiability'], answer: 0 },
      { type: 'mcq', q: 'When no IFRS covers a transaction, use…', options: ['the Conceptual Framework', 'the previous owner\'s notes', 'the tax rate', 'the cash book'], answer: 0 },
      { type: 'mcq', q: 'A faithful representation is complete, neutral and…', options: ['free from material error', 'always positive', 'published weekly', 'approved by the owner'], answer: 0 },
      gQuality(), gQuality(), gQuality(),
    ] },
  ],
  drills: [gQuality()],
  flashcards: [
    { id: 'fa3-1', front: 'Three sources of regulation in Ghana', back: 'The Conceptual Framework · standards (IFRS, IPSAS, ISA) · Acts of Parliament (e.g. Act 992, Act 152).' },
    { id: 'fa3-2', front: 'IFRS, IPSAS, ISA', back: 'Businesses · public sector · auditing.' },
    { id: 'fa3-3', front: 'IFRS Foundation', back: 'Overall responsibility and oversight. Does not write standards itself.' },
    { id: 'fa3-4', front: 'IASB / Interpretations Committee / Advisory Council', back: 'Develops and approves IFRS / issues interpretations and guidance / advises the IASB.' },
    { id: 'fa3-5', front: 'Four purposes of the Conceptual Framework', back: 'Consistent standards · helps preparers · helps auditors · helps users interpret.' },
    { id: 'fa3-6', front: 'Fundamental qualities', back: 'Relevance (predictive, confirmatory) and faithful representation (complete, neutral, free from material error).' },
    { id: 'fa3-7', front: 'Enhancing qualities (CVTU)', back: 'Comparability · verifiability · timeliness · understandability.' },
    { id: 'fa3-8', front: 'IFRS in Ghana: two dates', back: 'Listed companies from 1 January 2007. IFRS for SMEs since 2010.' },
  ],
};
