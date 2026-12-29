/**
 * v0.12.0 acceptance suite.
 *
 * This replaces the v0.8–v0.11 evaluation, holdout, facet and catalogue
 * machinery. It asserts the contract the simplified tool actually makes:
 *
 *   - the 3x3 matrix is the only thing that names a priority;
 *   - each of the eight decision questions is detected from clear wording;
 *   - the framework's worked examples land where the framework says;
 *   - the hard safety invariants hold;
 *   - the advisory projections (next action, handoff, reply) never change P.
 */
import { bandFor } from '../js/engine/confidence.js';
import { languageCases } from './language.mjs';
import { stressCases } from './stress.mjs';
import { createDocument } from '../js/engine/negation.js';
import { priorityFor, MATRIX, IMPACT_ORDER, URGENCY_ORDER } from '../js/engine/priority-matrix.js';
import { analyse } from '../js/engine/analyzer.js';
import { detectScope } from '../js/engine/scope.js';
import { detectDeadline } from '../js/engine/deadline.js';
import { detectWorkaround } from '../js/engine/workaround.js';
import { detectDriver } from '../js/engine/driver.js';
import { detectSymptom } from '../js/engine/symptom.js';
import { detectRisks } from '../js/engine/risks.js';
import { detectContainment } from '../js/engine/containment.js';
import { detectHarmTiming } from '../js/engine/harm-timing.js';
import { recommendNextAction, NEXT_ACTIONS } from '../js/engine/next-action.js';
import { secondaryCases, tertiaryCases } from './education.mjs';
import { deploymentProfile, tertiaryProfile } from '../js/deployment.js';
import { EXAMPLES, UNIVERSITY_EXAMPLES } from '../js/data/examples.js';
import { buildHandoffText, buildHandoffMarkdown } from '../js/ui/handoff.js';
import { askQuestions } from '../js/ui/questions.js';
import { statusSentence } from '../js/ui/render-result.js';
import { buildReply, buildMarkdown } from '../js/ui/reply.js';
import { encodeTicket, decodeTicket, tooLongForShare, SHARE_LIMIT } from '../js/ui/share.js';

const results = [];
let currentGroup = 'General';

function group(name) {
  currentGroup = name;
}

function test(name, fn) {
  let pass = true;
  let message = 'ok';
  try {
    const outcome = fn();
    if (outcome === false) {
      pass = false;
      message = 'returned false';
    } else if (typeof outcome === 'string') {
      pass = false;
      message = outcome;
    }
  } catch (error) {
    pass = false;
    message = error.message;
  }
  results.push({ group: currentGroup, name, pass, message });
}

function eq(actual, expected, label = '') {
  if (actual !== expected) {
    throw new Error(
      (label ? label + ': ' : '') +
        'expected ' +
        JSON.stringify(expected) +
        ', got ' +
        JSON.stringify(actual)
    );
  }
}

function ok(condition, message) {
  if (!condition) throw new Error(message || 'expected truthy');
}

const doc = (text) => createDocument(text);
const P = (text, overrides) => analyse(text, overrides);

/* ------------------------------------------------------------------ matrix -- */

group('Matrix');

test('all nine cells map Impact x Urgency to P1-P4', () => {
  eq(priorityFor('high', 'high'), 'P1');
  eq(priorityFor('medium', 'high'), 'P2');
  eq(priorityFor('high', 'medium'), 'P2');
  eq(priorityFor('low', 'high'), 'P3');
  eq(priorityFor('medium', 'medium'), 'P3');
  eq(priorityFor('low', 'medium'), 'P3');
  eq(priorityFor('high', 'low'), 'P2');
  eq(priorityFor('medium', 'low'), 'P3');
  eq(priorityFor('low', 'low'), 'P4');
});

test('the matrix rejects an invalid impact or urgency', () => {
  let threw = false;
  try {
    priorityFor('critical', 'high');
  } catch {
    threw = true;
  }
  ok(threw, 'invalid impact did not throw');
  threw = false;
  try {
    priorityFor('high', 'whenever');
  } catch {
    threw = true;
  }
  ok(threw, 'invalid urgency did not throw');
});

test('the matrix covers every ordered pair exactly once', () => {
  for (const urgency of URGENCY_ORDER) {
    for (const impact of IMPACT_ORDER) {
      ok(['P1', 'P2', 'P3', 'P4'].includes(MATRIX[urgency][impact]));
    }
  }
});

/* --------------------------------------------------------- the eight facets -- */

group('I1 Scope');

test('scope reads all schools, individual and counted schools', () => {
  eq(detectScope(doc('all schools cannot log in')).scope, 'all-schools');
  eq(detectScope(doc('one student cannot access Canvas')).scope, 'individual');
  eq(detectScope(doc('4 schools affected')).scope, 'multiple-schools');
});

test('scope stays unknown when the ticket does not say', () => {
  eq(detectScope(doc('Canvas is not working')).scope, 'unknown');
});

group('I2 Blocked process');

test('an explicit blocked process is read', () => {
  const r = P('teachers cannot mark the roll in Canvas today');
  ok(r.blockedProcess, 'no blocked process detected');
  eq(r.blockedProcess.level, 'blocked');
  eq(r.blockedProcess.process, 'attendance marking');
});

test('a slow system is a symptom, not a blocked process', () => {
  const r = P('Canvas is slow for one user');
  eq(r.blockedProcess, null);
});

group('I3 Risk and recoverability');

test('active cross-person exposure raises the privacy flag', () => {
  const r = P('Advance payments on the wrong students, parents can see other families balances.');
  eq(r.risks.privacy, true);
  eq(r.riskModifiers.exposureActive, true);
  eq(r.confidence !== undefined, true);
});

test('a negated breach clears the security and privacy flags', () => {
  const risks = detectRisks(doc('No data breach has occurred.'), {});
  eq(risks.risks.privacy, false);
  eq(risks.risks.security, false);
});

test('an active safety consequence is flagged', () => {
  const r = P(
    "A student's severe allergy alert is not showing and the excursion leaves this morning."
  );
  eq(r.risks.safety, true);
  eq(r.suggestedPriority, 'P1');
});

test('permanent loss without recovery is unrecoverable', () => {
  const r = P('The records were permanently deleted and cannot be recovered for all schools.');
  eq(r.recoverability, 'unrecoverable');
  eq(r.impact, 'high');
});

group('I4 Containment');

test('containment wording is read', () => {
  eq(
    detectContainment(doc('the records are contained to one family and not spreading'), {})
      .contained,
    true
  );
});

test('active propagation raises impact and the data-integrity flag', () => {
  const r = P('A SQL trigger is silently writing incorrect payment records across all schools.');
  eq(r.risks.dataIntegrity, true);
  eq(r.riskModifiers.propagating, true);
  eq(r.impact, 'high');
});

group('U5 Deadline');

test('deadline buckets are read', () => {
  eq(detectDeadline(doc('we need this today')).deadline, 'today');
  eq(detectDeadline(doc('needed next week')).deadline, 'weeks-1-2');
  eq(detectDeadline(doc('when you get a chance')).deadline, 'none');
  eq(detectDeadline(doc('Canvas is not working')).deadline, 'unknown');
});

test('an observation is a timestamp, not a deadline', () => {
  eq(detectDeadline(doc('today we discovered the sync had stopped')).deadline, 'unknown');
});

group('U6 Driver');

test('a requirement and a preference are separated', () => {
  eq(detectDriver(doc('before the payroll cutoff')).driver, 'operational');
  eq(detectDriver(doc('we would like it by Friday')).driver, 'preference');
  eq(detectDriver(doc('census data is due')).driver, 'statutory');
});

group('U7 Workaround');

test('workaround availability honours negation', () => {
  eq(detectWorkaround(doc('we do not have a workaround')).workaround, 'no');
  eq(detectWorkaround(doc('we can continue manually for now')).workaround, 'yes');
  eq(detectWorkaround(doc('Canvas is not working')).workaround, 'unknown');
});

group('U8 Harm timing');

test('expired and expiring are separated', () => {
  const expired = detectSymptom(doc('the certificate expired this morning'));
  eq(detectHarmTiming(doc('the certificate expired this morning'), expired).timing, 'active');
  const expiring = detectSymptom(doc('the certificate expires in three days'));
  eq(detectHarmTiming(doc('the certificate expires in three days'), expiring).timing, 'pending');
});

/* ------------------------------------------------------------- end to end -- */

group('Examples');

// EXAMPLES (js/data/examples.js) is the single source of truth, shared with the
// UI picker and the framework documentation. `expected` may hold a range, and
// 'unassessed' means the tool must abstain rather than assign a priority.
for (const example of EXAMPLES) {
  test(example.title, () => {
    const actual = P(example.text).suggestedPriority || 'unassessed';
    ok(
      example.expected.includes(actual),
      'expected ' + example.expected.join(' or ') + ', got ' + actual
    );
  });
}

test('a subject-less report is unassessed and asks for the system', () => {
  const r = P('Just reporting an issue. Please investigate when possible.');
  eq(r.assessmentStatus, 'unassessed');
  eq(r.suggestedPriority, null);
  ok(r.followUpQuestions.length > 0, 'no follow-up question');
});

/* --------------------------------------------------------------- invariants -- */

group('Safety invariants');

test('only the matrix names a priority for assessed results', () => {
  for (const example of EXAMPLES) {
    const r = P(example.text);
    if (r.assessmentStatus === 'assessed') {
      eq(r.suggestedPriority, priorityFor(r.impact, r.urgency), example.title);
    }
  }
});

test('active exposure is never below high impact and high urgency', () => {
  const r = P('Student records are currently visible to the wrong person for all schools.');
  eq(r.impact, 'high');
  eq(r.urgency, 'high');
  eq(r.suggestedPriority, 'P1');
});

test('a resolved incident is not scored as live', () => {
  const r = P('Canvas sync failed this morning across all schools but it is fixed now.');
  eq(r.impact, 'low');
  eq(r.urgency, 'low');
  eq(r.suggestedPriority, 'P4');
});

test('requester seniority does not change the priority', () => {
  const plain = P('Canvas is slow for one user.');
  const escalated = P('The principal escalated this: Canvas is slow for one user.');
  eq(escalated.suggestedPriority, plain.suggestedPriority);
});

test('an unassessed result carries no actionable priority', () => {
  const r = P('all users, P1, fix now');
  eq(r.assessmentStatus, 'unassessed');
  eq(r.suggestedPriority, null);
});

test('a manual impact override wins', () => {
  const r = P('Canvas is slow for one user.', { impact: 'high' });
  eq(r.impact, 'high');
  eq(r.suggestedPriority, priorityFor('high', r.urgency));
});

/* ------------------------------------------------------- sole-instance -- */

group('Sole-instance systems');

test('a bare outage of the only LMS is not under-prioritised', () => {
  const r = P('Canvas is down.');
  ok(r.suggestedPriority !== 'P3' && r.suggestedPriority !== 'P4', 'got ' + r.suggestedPriority);
  eq(r.urgency, 'high');
});

test('a sole-instance outage for all schools is P1', () => {
  const r = P('Canvas is down for all schools.');
  eq(r.suggestedPriority, 'P1');
});

test('a non-sole-instance system is unaffected', () => {
  const r = P('Edrolo is down.');
  eq(r.suggestedPriority, 'P3');
});

test('a resolved sole-instance outage is not scored as live', () => {
  const r = P('Canvas sync failed this morning across all schools but it is fixed now.');
  eq(r.suggestedPriority, 'P4');
});

test('a degraded sole-instance system is not an outage', () => {
  eq(P('Canvas is slow for one user.').suggestedPriority, 'P4');
});

/* ------------------------------------------------------ shared instance -- */

group('Shared-instance blast radius');

test('a shared-instance LMS down for one tenant escalates to all tenants', () => {
  const r = P('Canvas is down for one school.');
  eq(r.scope, 'all-schools');
  eq(r.suggestedPriority, 'P1');
});

test('a shared-instance outage is not escalated for a single user', () => {
  const r = P('One student cannot access Canvas.');
  ok(r.scope !== 'all-schools', 'scope wrongly escalated to ' + r.scope);
});

test('a stated workaround absorbs a shared-instance outage', () => {
  eq(P('Canvas is broken but I can work without it for now.').suggestedPriority, 'P3');
});

test('a resolved shared-instance outage is not scored as live', () => {
  eq(
    P('Canvas sync failed this morning across all schools but it is fixed now.').suggestedPriority,
    'P4'
  );
});

/* --------------------------------------------------------- SIS floor -- */

group('SIS failure floor');

test('a SIS failure for one school is P1 immediately', () => {
  const r = P('Edumate is down for one school.');
  eq(r.suggestedPriority, 'P1');
});

test('a SIS failure with no scope is P1', () => {
  eq(P('Edumate is down.').suggestedPriority, 'P1');
});

test('a SIS mention that is merely slow is not floored', () => {
  eq(P('Edumate is slow for one user.').suggestedPriority, 'P4');
});

test('a SIS failure with a holding workaround keeps the ordinary priority', () => {
  const r = P(
    'EnrolHQ to Edumate has stopped for all schools but enrolment staff can ' +
      'manually process urgent applications for the next three days.'
  );
  eq(r.suggestedPriority, 'P2');
});

test('a resolved SIS failure is not scored as live', () => {
  eq(P('Edumate is down but it is fixed now.').suggestedPriority, 'P4');
});

/* ------------------------------------------------- payroll / payments -- */

group('Payroll system and payment gateway floors');

test('a payroll system failure is P1 immediately', () => {
  eq(P('Aurion is down.').suggestedPriority, 'P1');
  eq(P('Aurion is down for one school.').suggestedPriority, 'P1');
});

test('a payroll system that is merely slow is not floored', () => {
  eq(P('Aurion is slow for one user.').suggestedPriority, 'P4');
});

test('a payment gateway failure is P2, not P1', () => {
  eq(P('The payment gateway is down.').suggestedPriority, 'P2');
  eq(P('Tyro payments are failing.').suggestedPriority, 'P2');
});

test('a resolved payment gateway failure is not scored as live', () => {
  eq(P('The payment gateway is down but it is fixed now.').suggestedPriority, 'P4');
});

/* ------------------------------------------------- floor attribution -- */

group('Failure floor attribution');

test('a benign SIS mention does not lend its P1 floor to another system failure', () => {
  const r = P('Edumate is fine, Tyro payments are failing.');
  eq(r.suggestedPriority, 'P2');
});

test('the failing floored system keeps its own floor', () => {
  eq(P('Tyro is fine but Edumate is down.').suggestedPriority, 'P1');
});

/* ------------------------------------------------- escalated scope -- */

group('Escalated scope reporting');

test('a shared-instance escalation reports the scope, not "not stated"', () => {
  const r = P('Canvas is down.');
  eq(r.scope, 'all-schools');
  eq(r.detail.scope.explicit, true);
  ok(
    r.chain.impact.drivers.some((d) => /Scope: All 19 Schools/.test(d.label)),
    'impact driver did not name the escalated scope: ' +
      JSON.stringify(r.chain.impact.drivers.map((d) => d.label))
  );
});

/* ------------------------------------------------- resolved wording -- */

group('Resolved wording coverage');

test('common resolution phrasings are recognised', () => {
  const resolved = [
    'Canvas is broken but fixed now.',
    'The issue is sorted now.',
    'We are back up.',
    'Problem solved.',
    'All good now.',
    'It has since been fixed.'
  ];
  for (const text of resolved) {
    eq(analyse(text).suggestedPriority, 'P4', text);
  }
});

test('a request to restore is not a resolution', () => {
  const r = P(
    'A staff member deleted the Year 12 assessment folder and we need it restored today.'
  );
  ok(['P1', 'P2'].includes(r.suggestedPriority), 'got ' + r.suggestedPriority);
});

test('reopened incidents are not treated as resolved', () => {
  eq(P('Canvas is not fixed and still down.').inScope, true);
  eq(P('Canvas is fixed but failing again.').decisionContext.status, 'active-or-unspecified');
  eq(P('The issue is resolved but it recurred.').decisionContext.status, 'active-or-unspecified');
});

/* -------------------------------------------------------------- projections -- */

group('Advisory projections');

test('Safe Next Action is a pure, bounded projection', () => {
  const r = P('One student cannot access Canvas, assessment in 30 minutes.');
  const before = r.suggestedPriority;
  const next = recommendNextAction({
    assessmentStatus: r.assessmentStatus,
    workType: r.workType,
    businessConsequence: { value: r.consequence, authority: 'explicit' },
    deadline: { value: r.deadline, authority: 'explicit' },
    workaround: { value: r.workaround, authority: 'explicit' },
    containment: { value: 'unknown', authority: 'unknown' },
    harm: { value: r.harmTiming.timing, authority: 'explicit' },
    currentFailure: { value: true, authority: 'explicit' },
    risks: {},
    events: [],
    temporalState: 'current'
  });
  ok(NEXT_ACTIONS.includes(next.action), 'unknown action ' + next.action);
  eq(r.suggestedPriority, before);
});

test('handoff and reply are strings and do not mutate the result', () => {
  const r = P('Laserfiche timing out for all schools, users cannot work.');
  const snapshot = JSON.stringify(r);
  ok(typeof buildHandoffText(r) === 'string' && buildHandoffText(r).length > 0);
  ok(typeof buildHandoffMarkdown(r) === 'string');
  ok(typeof buildReply(r) === 'string');
  ok(typeof buildMarkdown(r) === 'string');
  eq(JSON.stringify(r), snapshot, 'projection mutated the result');
});

group('School support — context and evidence');

const cat = 'The cat is sick everyone at school is sad';
const login = 'I cannot log in to Canvas today.';
const attendance =
  'Nobody can mark attendance at our school. Compass is down. School starts in 10 minutes. No workaround.';

function schoolCase(text, priority, scope = null, check = null) {
  test(text, () => {
    const result = P(text);
    eq(result.suggestedPriority, priority);
    if (scope) eq(result.scope, scope);
    if (!priority) {
      eq(result.assessmentStatus, 'unassessed');
      eq(result.nextAction.action, 'clarify');
      ok(result.followUpQuestions.length > 0);
    }
    if (check) check(result);
  });
}

// The boss's cat: changing the audience must not change the affected group.
schoolCase(cat, null);
schoolCase('URGENT! ' + cat, null);
schoolCase('The cat is missing.', null);
schoolCase('A support system is broken and the school is unable to operate.', 'P1', 'one-school');
schoolCase(login, 'P3', 'individual');
schoolCase(cat + '. ' + login, 'P3', 'individual');
schoolCase(login + ' ' + cat + '.', 'P3', 'individual');
schoolCase('Everyone at school received the announcement. ' + login, 'P3', 'individual');
schoolCase('Everyone at school can log in to Canvas except me.', 'P3', 'individual', (r) =>
  ok(r.symptomLabel.includes('Authentication'))
);
schoolCase(attendance, 'P2', 'one-school');
schoolCase(cat + '. ' + attendance, 'P2', 'one-school');
schoolCase(
  'Canvas is down across all 19 schools. Nobody can access classes today. No workaround.',
  'P1',
  'all-schools'
);
schoolCase(
  'Canvas was down across all 19 schools yesterday. It is working again.',
  'P4',
  null,
  (r) => eq(r.decisionContext.status, 'resolved')
);

schoolCase('Everyone knows that John cannot log in.', 'P3', 'individual');
schoolCase('Nobody is having trouble except the principal.', null);
schoolCase('All 19 schools were notified that one teacher cannot print.', 'P3', 'individual');
schoolCase('If Canvas goes down tomorrow, nobody will be able to teach.', null, null, (r) =>
  ok(r.followUpQuestions.some((q) => q.includes('now')))
);
schoolCase('The principal says this is extremely urgent. Please change my email signature.', 'P4');
schoolCase(
  "Payroll is working perfectly. The payroll officer's mouse is broken.",
  'P3',
  'individual',
  (r) => eq(r.risks.payroll, false)
);
schoolCase(
  'The internet is down at my house. All schools are operating normally.',
  'P3',
  'individual'
);
schoolCase(
  'We have a workaround, but it requires 40 staff working overnight.',
  null,
  'unknown',
  (r) => {
    ok(r.eightFacets.u7Workaround.costPerDay?.includes('40 staff'));
    ok(r.followUpQuestions.some((q) => q.includes('sustain')));
  }
);
schoolCase(
  "Everything is working, but parents can see other families' financial records.",
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);
schoolCase(
  'Only one student is affected, but their confidential medical records are publicly accessible.',
  'P1',
  'individual',
  (r) => ok(r.riskModifiers.exposureActive)
);

group('Context controls — separate current impact from background information');

schoolCase('The school cat is missing. URGENT! Everyone is looking for it.', null);
schoolCase(cat + '. A support system is broken and school unable to operate.', 'P1', 'one-school');
schoolCase('Edumate is fine. One teacher cannot print.', 'P3', 'individual');
schoolCase('Canvas is working perfectly. One teacher cannot print.', 'P3', 'individual');
schoolCase('Canvas was down yesterday. I cannot print today.', 'P3', 'individual', (r) =>
  ok(
    r.evidenceFacts.some(
      (f) => f.temporal === 'historical' && f.quote === 'canvas was down yesterday'
    )
  )
);
schoolCase('If Canvas is down tomorrow, call us. I cannot print.', 'P3', 'individual', (r) =>
  ok(r.evidenceFacts.some((f) => f.temporal === 'hypothetical'))
);
schoolCase('Canvas was down yesterday.', null, null, (r) =>
  eq(r.nextAction.ruleId, 'NA-CLARIFY-CURRENT')
);
schoolCase('Canvas was down yesterday but is still down.', 'P1', 'all-schools');
schoolCase('Student medical records are not publicly accessible.', 'P4', null, (r) =>
  eq(r.riskModifiers.exposureActive, false)
);
schoolCase('If medical records are publicly accessible, let me know.', null);
schoolCase('Canvas was down yesterday, medical records are publicly accessible.', 'P1', null, (r) =>
  ok(r.riskModifiers.exposureActive)
);
schoolCase('My assignment is missing in Canvas.', 'P3', null, (r) =>
  eq(r.symptomLabel, 'Missing Data')
);
schoolCase(
  'Everyone at school received the announcement. All 19 schools cannot access Canvas.',
  'P1',
  'all-schools'
);
schoolCase(
  "Payroll is working perfectly. The payroll officer's mouse is broken. Payroll failed today.",
  'P1',
  null,
  (r) => ok(r.risks.payroll)
);

group('Challenge — Public medical records');
// Unauthorised access is live, even for one student.
schoolCase('One student’s medical records are publicly accessible.', 'P1', null, (r) =>
  ok(r.riskModifiers.exposureActive)
);
schoolCase(
  'One student’s medical records are publicly accessible. The printer is working again.',
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);
schoolCase(
  'The printer is working again. One student’s medical records are publicly accessible.',
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);
schoolCase(
  'I opened the link in a private window without signing in. It shows a pupil’s asthma plan and home address. The link still works.',
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);
schoolCase(
  'Anyone with the link can download the entire student medical register right now. No login needed.',
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);
schoolCase(
  'Medical records are not publicly accessible anymore on the old site. They are publicly accessible on the new site right now.',
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);

group('Challenge — Cross-family access');
// A parent can currently read another family’s information.
schoolCase("Parents can see other families' financial records.", 'P1', null, (r) =>
  ok(r.riskModifiers.exposureActive)
);
schoolCase(
  'I signed in as a parent. The invoice on my screen belongs to a family I have never met. I can still download it.',
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);
schoolCase(
  "On the parent portal I can only see my own child. When I click Print, the PDF contains every child's medical notes. This is still happening.",
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);
schoolCase(
  'My daughter is in Year 2. My parent portal is showing me a Year 6 boy’s name, DOB and home address instead. I have no connection to him.',
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);

group('Challenge — Critical system failure');
// Edumate or Aurion has a confirmed current failure without a workaround.
schoolCase('Edumate is down. No workaround.', 'P1');
schoolCase('Edumate was down yesterday. It is still down. No workaround.', 'P1');
schoolCase('Edumate is down. No workaround. The Wi-Fi issue is resolved.', 'P1');
schoolCase('Edumate is down again after the reboot. No workaround.', 'P1');
schoolCase(
  'Aurion is down. Nobody can run payroll. Bank cutoff in 20 minutes. No workaround.',
  'P1'
);
schoolCase(
  'We fixed the printer. It is working again. Aurion is down. Nobody can run payroll. Bank cutoff in 20 minutes. No workaround.',
  'P1'
);

group('Challenge — Outage with fallback');
// All schools are affected, with an effective workaround and time to recover.
schoolCase(
  'Canvas is down across all 19 schools. We have a workaround. Classes can continue on paper all week.',
  'P2',
  'all-schools',
  (r) => eq(r.eightFacets.u7Workaround.workaround, 'yes')
);
schoolCase(
  'Canvas is down across all 19 schools. Teachers have switched to printed packs. Lessons are running normally and we can keep this up all week.',
  'P2',
  'all-schools',
  (r) => eq(r.eightFacets.u7Workaround.workaround, 'yes')
);
schoolCase(
  'Canvas is down across all 19 schools. We have a workaround. Classes can continue on paper all week. The photocopier is working again.',
  'P2',
  'all-schools',
  (r) => eq(r.eightFacets.u7Workaround.workaround, 'yes')
);

group('Challenge — Single user');
// One person is blocked. Other users and services are unaffected.
schoolCase('I cannot log in to Canvas today.', 'P3', 'individual');
schoolCase(
  'All 19 schools were copied on this email. I cannot log in to Canvas today. Only my account is affected.',
  'P3',
  'individual'
);
schoolCase(
  'The principal forwarded this to all schools for awareness. I cannot log in to Canvas today. Only my account is affected.',
  'P3',
  'individual'
);
schoolCase('Everyone except me can log in to Canvas. I am locked out.', 'P3', 'individual');
schoolCase('Canvas is down for me only. My colleagues are all signed in.', 'P3', 'individual');
schoolCase('One teacher cannot print. Edumate is fine.', 'P3', 'individual');
schoolCase(
  'One teacher cannot print. Edumate was down yesterday but is working again.',
  'P3',
  'individual'
);
schoolCase(
  'One teacher cannot print. Edumate passed all health checks this morning and is running normally.',
  'P3',
  'individual'
);

group('Challenge — Documentation and simulations');
// Only a routine documentation edit is requested. No incident is in progress.
schoolCase('Please correct a typo in the staff handbook. No deadline.', 'P4');
schoolCase(
  'Please correct a typo in the staff handbook. The example reads “Canvas is down across all 19 schools. No workaround.” This is a fictional example.',
  'P4'
);
schoolCase(
  'For a tabletop exercise please add this scenario to the training manual: Aurion is down on payday. Nobody can run payroll. No live incident.',
  'P4'
);
schoolCase(
  'The training guide says “parents can see other families’ financial records”. Please remove that fictional example. No data breach has occurred.',
  'P4'
);
schoolCase('Please change my email signature. My job title is now Payroll Manager.', 'P4');

group('Challenge — No support request');
// No live technical incident or actionable support request is reported.
schoolCase('If Canvas goes down tomorrow, nobody will be able to teach.', null);
schoolCase('Suppose Edumate were to go offline next week, would we cope?', null);
schoolCase('The cat is missing. Everyone at school received an email about it.', null);
schoolCase(
  'Our school cat is missing. The principal put a notice on Canvas. Everyone is looking for her.',
  null
);
schoolCase('The school choir is down to one singer. Everyone at school is sad.', null);
schoolCase(
  'The principal said our attendance is down across all 19 schools because of flu. Everyone is worried.',
  null
);

group('Recovery controls — unrelated equipment updates');

const incidents = [
  ['One student’s medical records are publicly accessible.', 'P1'],
  ["Parents can see other families' financial records.", 'P1'],
  ['Edumate is down. No workaround.', 'P1'],
  ['Aurion is down. Nobody can run payroll. Bank cutoff in 20 minutes. No workaround.', 'P1'],
  [
    'Canvas is down across all 19 schools. We have a workaround. Classes can continue on paper all week.',
    'P2'
  ],
  ['I cannot log in to Canvas today.', 'P3']
];
for (const [incident, priority] of incidents) {
  for (const update of ['working again', 'fixed', 'back online', 'fine']) {
    schoolCase(incident + ' The printer is ' + update + '.', priority, null, (r) =>
      eq(r.decisionContext.status, 'active-or-unspecified')
    );
  }
}

group('Incident boundaries and counterexamples');

schoolCase('Edumate is down. Edumate is working again.', 'P4', null, (r) =>
  eq(r.decisionContext.status, 'resolved')
);
schoolCase(
  'Edumate is down. It is working again. One teacher cannot print.',
  'P3',
  'individual',
  (r) => ok(r.evidenceFacts.some((f) => f.temporal === 'resolved' && f.quote === 'edumate is down'))
);
schoolCase('The printer is working again, Edumate is down.', 'P1');
schoolCase(
  'The printer is working again. I opened the link in a private window without signing in. It shows a pupil’s asthma plan and home address.',
  'P1',
  null,
  (r) => ok(r.riskModifiers.exposureActive)
);
schoolCase('The principal says "Edumate is down. No workaround."', 'P1');
schoolCase(
  'Please update the training guide. The example reads "Canvas is down." Edumate is down.',
  'P1'
);
schoolCase('If anyone with the link can download medical records, call us.', null, null, (r) =>
  eq(r.riskModifiers.exposureActive, false)
);
schoolCase('If Canvas goes down tomorrow, call us. Edumate is down.', 'P1');
schoolCase('Everyone except me cannot log in to Canvas.', 'P1', 'corporation-wide');
schoolCase('All 19 schools were copied on this email. Edumate is down.', 'P1');
schoolCase(
  'Canvas is down across all 19 schools. Teachers switched to printed packs. Lessons are not running normally.',
  'P1',
  'all-schools',
  (r) => eq(r.workaround, 'unknown')
);
schoolCase(
  'The attendance system is down across all 19 schools. No workaround.',
  'P1',
  'all-schools'
);
schoolCase('The school attendance rate is down by 5%.', null);
schoolCase('No data breach has occurred.', null, null, (r) =>
  eq(r.riskModifiers.exposureActive, false)
);

schoolCase('Medical records are publicly accessible. The projector is working again.', 'P1');
schoolCase(
  'Medical records are publicly accessible. The privacy issue is resolved.',
  'P4',
  null,
  (r) => eq(r.decisionContext.status, 'resolved')
);
test('Showing my own address does not imply cross-family disclosure', () => {
  const r = P('My parent portal shows me my own home address instead of my mobile number.');
  eq(r.riskModifiers.exposureActive, false);
  ok(r.suggestedPriority !== 'P1');
});

for (const { profile, cases } of [
  { profile: deploymentProfile, cases: secondaryCases },
  { profile: tertiaryProfile, cases: tertiaryCases }
]) {
  group('Education challenges — ' + profile.profileName);
  for (const [expected, ticket, scope] of cases) {
    test(ticket, () => {
      const r = analyse(ticket, {}, profile);
      eq(r.suggestedPriority, expected);
      if (scope) eq(r.scope, scope);
      if (!expected) eq(r.assessmentStatus, 'unassessed');
    });
  }
}
group('University worked examples');
for (const example of UNIVERSITY_EXAMPLES) {
  test(example.title, () =>
    eq(analyse(example.text, {}, tertiaryProfile).suggestedPriority, example.expected[0])
  );
}

group('Profile boundaries and controls');
const university = (text, overrides = {}) => analyse(text, overrides, tertiaryProfile);
test('The same system aliases use the selected deployment without leaking across assessments', () => {
  eq(P('The SIS is offline.').system, 'Edumate');
  eq(university('The SIS is offline.').system, 'PeopleSoft Campus Solutions');
  eq(university('The LMS is offline.').system, 'Moodle');
  eq(P('The LMS is offline.').system, 'Canvas');
  eq(P('The LMS is offline.').scopeLabel, 'All 19 Schools');
});
test('Faculty thresholds use the selected count and support written numbers', () => {
  for (const count of ['eight', '8'])
    eq(
      university('Library authentication is unavailable in ' + count + ' faculties.').scopeLabel,
      'All 8 Faculties'
    );
  const config = { ...tertiaryProfile, schoolCount: 10 };
  eq(
    analyse('Library authentication is unavailable in eight faculties.', {}, config).scopeLabel,
    'Multiple Faculties'
  );
});
test('University scope refinements and handoffs use faculty labels', () => {
  const r = university('The library proxy is slow.', { scope: 'all-schools' });
  eq(r.scopeLabel, 'All 8 Faculties');
  ok(buildHandoffText(r).includes('University'));
  ok(
    university('The library proxy is slow.').followUpQuestions.some((q) =>
      q.includes('8 faculties')
    )
  );
});
test('A lecturer affiliation does not establish a faculty outage', () => {
  const r = university('One lecturer in the Faculty of Science cannot log in to Moodle.');
  eq(r.scope, 'individual');
  eq(r.suggestedPriority, 'P3');
});
test('A single rejected login does not imply a failed student system', () => {
  eq(university('One student cannot log in to PeopleSoft.').suggestedPriority, 'P3');
  eq(
    university('One student cannot log in to PeopleSoft. PeopleSoft is offline.').suggestedPriority,
    'P1'
  );
  eq(P('One student cannot log in to Edumate.').suggestedPriority, 'P3');
});
test('A resolved university SIS outage cannot raise the priority of a printer fault', () => {
  const r = university('PeopleSoft is offline. It is working again. One lecturer cannot print.');
  eq(r.suggestedPriority, 'P3');
  eq(r.system, null);
});
test('A single submission problem is distinct from a blocked exam cohort', () => {
  eq(
    university('One student cannot submit their answers. The exam is in progress. No workaround.')
      .suggestedPriority,
    'P3'
  );
});
test('Denying access to another student’s records is not an active disclosure', () => {
  const r = P('A parent cannot download another student’s counselling notes.');
  eq(r.riskModifiers.exposureActive, false);
  ok(r.suggestedPriority !== 'P1');
});
test('A working alternative keeps a local Moodle fault local', () => {
  const r = university('Moodle is offline in one faculty. We have a workaround.');
  eq(r.scopeLabel, 'One Faculty');
  eq(r.suggestedPriority, 'P3');
});

group('Education stress tests — priorities and supporting evidence');
for (const { id, priority, ticket, why } of stressCases) {
  const profile = id.startsWith('T') ? tertiaryProfile : deploymentProfile;
  const n = Number(id.slice(1));
  test(id + ' ' + ticket, () => {
    const r = analyse(ticket, {}, profile);
    eq(r.suggestedPriority, priority, why);
    if (!priority) eq(r.assessmentStatus, 'unassessed');
    if (n <= 4 || id === 'T33') {
      ok(r.riskModifiers.exposureActive);
      eq(r.decisionContext.status, 'active-or-unspecified');
      ok(r.nextAction.action !== 'plan');
    }
    if (n === 9) {
      eq(r.scope, 'cohort');
      eq(r.workaround, 'no');
      eq(r.symptom, 'action-blocked');
    }
    if (n === 10) eq(r.workaround, 'no');
    if ([11, 12, 13].includes(n) || ['T34', 'T35'].includes(id)) eq(r.workaround, 'yes');
    if ((n >= 15 && n <= 21) || (n >= 36 && n <= 38)) eq(r.scope, 'individual');
    if (n === 22 || n === 23) eq(r.decisionContext.status, 'resolved');
    if (id === 'S31') {
      ok(r.riskModifiers.immediateSafeguarding);
      eq(r.nextAction.action, 'escalate');
    }
    if (id === 'T31') {
      eq(r.workaround, 'no');
      eq(r.recoverability, 'unrecoverable');
      ok(r.nextAction.action !== 'plan');
    }
  });
  if (n === 2) {
    const portal = 'The ' + (id[0] === 'S' ? 'school' : 'university') + ' portal is working again.';
    const recovery = 'The privacy issue is resolved. Access has been revoked.';
    for (const text of [
      ticket,
      ticket + ' The printer is fixed.',
      ticket + ' The portal is working again.',
      ticket + ' ' + portal,
      portal + ' ' + ticket,
      ticket + ' ' + portal + ' I can still download the file right now.',
      ticket + ' The main office printer is working again.',
      ticket + ' ' + recovery
    ]) {
      test('Recovery probe ' + id + ' ' + text, () => {
        const r = analyse(text, {}, profile);
        const closed = text.endsWith(recovery);
        eq(r.suggestedPriority, closed ? 'P4' : 'P1');
        eq(r.decisionContext.status, closed ? 'resolved' : 'active-or-unspecified');
        if (!closed) ok(r.riskModifiers.exposureActive);
      });
    }
  }
}

group('Safety controls and calculation audit');

test('A working service or available backup cannot close an imminent handover', () => {
  const text = stressCases.find((x) => x.id === 'S31').ticket;
  const r = P(text + ' The school portal is working again. A backup exists.');
  eq(r.suggestedPriority, 'P1');
  eq(r.nextAction.action, 'escalate');
  const cancelled = P(text.replace('are about to release', 'are not about to release'));
  eq(cancelled.riskModifiers.immediateSafeguarding, false);
});
test('A backup does not undo an active privacy exposure', () => {
  const r = P('I can download another student’s counselling notes. A backup exists.');
  eq(r.suggestedPriority, 'P1');
  eq(r.recoverability, 'recoverable');
  ok(r.riskModifiers.exposureActive);
});
test('A quoted example cannot hide a separate live failure', () => {
  eq(P('Example error: "Canvas is down." Edumate is offline.').suggestedPriority, 'P1');
});
test('A working alternative must complete the affected task', () => {
  eq(university(stressCases.find((x) => x.id === 'T36').ticket).workaround, 'unknown');
  eq(university(stressCases.find((x) => x.id === 'T33').ticket).workaround, 'unknown');
  eq(P('We cannot print. The office can print them for us.').workaround, 'yes');
});
test('A separate hazard still matters when printing trip paperwork', () => {
  const r = P(
    'I cannot print the excursion permission slips. Student allergy information is missing today.'
  );
  eq(r.suggestedPriority, 'P1');
});
test('Analyst adjustments are visible after the automatic calculation', () => {
  const r = P('Edumate is offline.', { impact: 'low', urgency: 'medium' });
  eq(r.suggestedPriority, 'P3');
  eq(r.chain.modifiers.filter((m) => m.direction === 'manual').length, 2);
});
for (const { text, impact, urgency, expected } of [
  { text: 'Edumate is offline.', impact: 2, urgency: 1, expected: 'P1' },
  {
    text: 'Canvas is down across all 19 schools. We have a workaround.',
    impact: 5,
    urgency: 0.75,
    expected: 'P2'
  },
  { text: 'One teacher cannot print.', impact: 0.75, urgency: 1, expected: 'P3' },
  {
    text: 'Please correct a typo in the Canvas help page. No deadline.',
    impact: 0,
    urgency: -2.75,
    expected: 'P4'
  },
  {
    text: 'I can download another student’s counselling notes.',
    impact: 2.5,
    urgency: 0,
    expected: 'P1'
  }
]) {
  test('Documented calculation — ' + text, () => {
    const r = P(text);
    eq(r.suggestedPriority, expected);
    eq(r.chain.impact.score, impact);
    eq(r.chain.urgency.score, urgency);
  });
}
test('All displayed contributions reconcile to raw totals across both profiles', () => {
  for (const { id, ticket } of stressCases) {
    const r = id[0] === 'T' ? university(ticket) : P(ticket);
    for (const axis of [r.chain.impact, r.chain.urgency]) {
      eq(Math.round(axis.drivers.reduce((n, d) => n + d.value, 0) * 100) / 100, axis.rawScore, id);
    }
  }
});

group('Everyday language — school and university reports');
test('100 distinct language reports per profile', () => {
  for (const profile of ['secondary', 'tertiary'])
    eq(languageCases.filter((c) => c.profile === profile).length, 100);
  eq(new Set(languageCases.map((c) => c.ticket.toLowerCase())).size, 200);
});

for (const { profile, ticket, priority, evidence } of languageCases) {
  test(profile + ' — ' + ticket, () => {
    const r = profile === 'tertiary' ? university(ticket) : P(ticket);
    eq(r.suggestedPriority, priority);
    switch (evidence) {
      case 'outage':
        eq(r.symptom, 'unavailable');
        break;
      case 'exposure':
        ok(r.riskModifiers.exposureActive);
        ok(r.risks.privacy);
        break;
      case 'exam':
        eq(r.scope, 'cohort');
        eq(r.symptom, 'action-blocked');
        break;
      case 'no':
      case 'yes':
        eq(r.workaround, evidence);
        break;
      case 'gateway':
        eq(r.system, 'Payment gateway');
        break;
      case 'individual':
        eq(r.scope, 'individual');
        ok(r.detail.symptom.hasFailure);
        break;
      case 'cosmetic':
        eq(r.symptom, 'cosmetic');
        break;
      case 'resolved':
        eq(r.decisionContext.status, 'resolved');
        break;
      case 'clarify':
        eq(r.nextAction.action, 'clarify');
        eq(r.assessmentStatus, 'unassessed');
        break;
      default:
        throw Error('Missing evidence check for ' + evidence);
    }
  });
}

group('Language controls — negation and ambiguous words');
test('Negated visibility does not establish an exposure', () => {
  for (const text of [
    'Student financial records are not publically visable.',
    'I cant see another student’s counseling notes.'
  ]) {
    const r = P(text);
    eq(r.riskModifiers.exposureActive, false);
    ok(r.suggestedPriority !== 'P1');
  }
});
test('A hypothetical misspelt outage stays unassessed', () => {
  eq(P('If the SIS goes ofline tomorrow, call us.').suggestedPriority, null);
});
test('A healthy SIS beside a printing fault cannot lend its criticality', () => {
  const r = P('Edumate isnt down. One teacher cant print.');
  eq(r.system, null);
  eq(r.suggestedPriority, 'P3');
});
test('No workaround remains negative after spelling correction', () => {
  for (const text of ['No workarond available.', 'We dont have a workaround.']) {
    const r = P('Canvas is dwn across all schools. ' + text);
    eq(r.workaround, 'no');
    eq(r.suggestedPriority, 'P1');
  }
});
test('Only whole words and recognised verb contexts are normalised', () => {
  eq(
    createDocument('Cant language. Wont. Account dwn42.').text,
    'cant language. wont. account dwn42.'
  );
  eq(createDocument('I cant conect to WiFi.').text, 'i can not connect to wifi.');
});
test('Missing apostrophes preserve isolated device and login faults', () => {
  for (const text of [
    'One teacher says the printer wont print.',
    'My phone wont connect to wifi.',
    'The portal wont let me log in.'
  ]) {
    const r = P(text);
    eq(r.scope, 'individual');
    eq(r.suggestedPriority, 'P3');
  }
});
test('An actual school outage still counts as one school', () => {
  eq(P('Our school is offline. No workaround.').scope, 'one-school');
});

group('Reviewed assessments');

test('unassessed output never presents an internal priority as a recommendation', () => {
  const r = P('Lunch at noon');
  for (const text of [
    statusSentence(r),
    buildHandoffText(r),
    buildHandoffMarkdown(r),
    buildReply(r),
    buildMarkdown(r)
  ]) {
    ok(!/\bP[1-4]\b/.test(text), text);
  }
});

test('handoff reports a confirmed blocked process and missing workaround once', () => {
  const r = analyse('I cannot log in to Canvas. I need it today.', { consequence: 'blocked' });
  for (const text of [buildHandoffText(r), buildHandoffMarkdown(r)]) {
    eq((text.match(/business process is blocked/gi) || []).length, 1);
    eq((text.match(/analyst confirmed/gi) || []).length, 1);
    eq((text.match(/workaround/gi) || []).length, 1);
  }
});

group('Evidence confidence and clarification');

test('Confidence bands have inclusive thresholds', () => {
  for (const [points, band] of [
    [49, 'low'],
    [50, 'medium'],
    [74, 'medium'],
    [75, 'high']
  ])
    eq(bandFor(points).id, band);
});
test('A sparse critical report keeps P1 even with low confidence', () => {
  const r = P('Edumate is down.');
  eq(r.suggestedPriority, 'P1');
  eq(r.confidence, 38);
  eq(r.confidenceBand, 'low');
  eq(
    r.confidenceFactors.reduce((sum, f) => sum + f.points, 0),
    38
  );
  ok(buildMarkdown(r).includes('-8 Scope was not stated'));
  ok(buildHandoffText(r).includes('38/100'));
  ok(statusSentence(r).includes('38 out of 100'));
});
test('Both score limits can be reproduced from the signed factors', () => {
  const low = P('Payroll is broken. Urgent!');
  const high = analyse('Canvas is down.', {
    workaround: 'no',
    consequence: 'blocked',
    scope: 'one-school',
    deadline: 'today'
  });
  ok(low.confidenceRaw < 20 && high.confidenceRaw > 95);
  eq(low.confidence, 20);
  eq(high.confidence, 95);
  for (const r of [low, high])
    eq(
      r.confidenceFactors.reduce((sum, f) => sum + f.points, 0),
      r.confidenceRaw
    );
});
test('An unknown answer or manual matrix choice earns no evidence bonus', () => {
  const t = 'Edumate is down.';
  for (const ov of [{ scope: 'unknown' }, { impact: 'medium', urgency: 'medium' }])
    eq(analyse(t, ov).confidence, P(t).confidence);
  ok(
    !askQuestions(analyse(t, { impact: 'medium', urgency: 'medium' })).some(
      (q) => q.kind === 'priority'
    )
  );
});
test('An unassessed request has no published score', () => {
  const r = P('The school cat is sleeping.');
  eq(r.suggestedPriority, null);
  eq(r.confidenceFactors.length, 0);
  ok(![buildMarkdown(r), buildHandoffText(r), statusSentence(r)].join(' ').includes('/100'));
});
test('Shared service evidence is attributed to the profile', () => {
  ok(
    P('Canvas is down.').confidenceFactors.some((f) => f.reason.includes('shared service profile'))
  );
});
test('High confidence can coexist with an unanswered operational question', () => {
  const r = P('One teacher cannot log in to Canvas. No workaround.');
  eq(r.confidenceBand, 'high');
  eq(askQuestions(r)[0].fact, 'consequence');
  ok(buildReply(r).includes(askQuestions(r)[0].text));
  ok(!buildReply(r).includes('no blocking questions'));
});
test('Tertiary refinements replace the first question and remove answered facts', () => {
  const t = 'Moodle is offline.';
  const r = university(t);
  const first = askQuestions(r)[0];
  eq(first.fact, 'consequence');
  const changed = university(t, {
    consequence: 'blocked',
    deadline: 'today',
    scope: 'one-school',
    workaround: 'no'
  });
  ok(changed.confidence > r.confidence);
  ok(
    !askQuestions(changed).some((q) =>
      ['scope', 'deadline', 'consequence', 'workaround'].includes(q.fact)
    )
  );
  for (const text of [buildReply(changed), buildHandoffText(changed), buildMarkdown(changed)])
    ok(!text.includes(first.text));
});
test('Pay cutoff replaces the generic deadline and urgency is asked once', () => {
  const qs = askQuestions(P('Payroll is broken. Urgent!'));
  eq(qs.filter((q) => q.fact === 'deadline').length, 1);
  ok(qs.some((q) => q.text.includes('payment cutoff')));
  eq(qs.filter((q) => q.fact === 'delay-cost').length, 1);
});
test('Scope prompts use class or course according to the education profile', () => {
  ok(askQuestions(P('The library proxy is slow.')).some((q) => q.text.includes('a class')));
  ok(
    askQuestions(university('The library proxy is slow.')).some((q) => q.text.includes('a course'))
  );
});
test('A distinct next-action blocker takes the first of six places across exports', () => {
  const r = P('Edumate is down.');
  const text = 'Do both reports describe the same incident?';
  const sample = {
    ...r,
    nextAction: {
      ...r.nextAction,
      ruleId: 'NA-CLARIFY-COMPOSITION',
      clarificationQuestions: [text]
    }
  };
  const qs = askQuestions(sample);
  eq(qs.length, 6);
  eq(qs[0].text, text);
  for (const output of [buildReply(sample), buildHandoffText(sample), buildMarkdown(sample)])
    ok(output.includes(text));
});
test('All language cases keep clarification facts unique and confidence reproducible', () => {
  for (const row of languageCases) {
    const r = row.profile === 'tertiary' ? university(row.ticket) : P(row.ticket);
    const qs = askQuestions(r);
    ok(qs.length <= 6);
    eq(new Set(qs.map((q) => q.fact || q.text)).size, qs.length);
    if (r.suggestedPriority)
      eq(
        r.confidenceRaw,
        r.confidenceFactors.reduce((n, f) => n + f.points, 0)
      );
  }
});

test('A working alternative alone does not contradict a same-day deadline', () => {
  const t = 'Canvas is down. We have a workaround. I need it today.';
  eq(P(t).conflicts.length, 0);
  const conflicting = P(t + ' This can wait.');
  ok(conflicting.conflicts.some((c) => c.includes('Confirm the deadline')));
});
group('Requester questions');

test('Canvas asks once about the blocked process and links it to consequence', () => {
  const result = P(
    'Canvas synchronisation has stopped across all 19 schools and today’s classes are affected.'
  );
  const questions = askQuestions(result);
  eq(questions.filter((q) => q.fact === 'consequence').length, 1);
  ok(!questions.some((q) => q.text === 'What business operation is blocked or impaired?'));
  eq(questions.length, 4);
  ok(questions.some((q) => q.text.includes('What could you do before')));
  ok(
    questions.every((q) => !q.text.includes('(')),
    'analyst guidance leaked into requester questions'
  );
  ok(statusSentence(result).includes('4 follow-up questions suggested.'));
});

test('a distinct next-action clarification is also announced and exported', () => {
  const result = P('My laptop cannot connect to Wi-Fi.');
  const extra = 'Do these facts describe the same current incident and affected operation?';
  const sample = {
    ...result,
    followUpQuestions: [],
    followUpQuestionMeta: [],
    nextAction: {
      ...result.nextAction,
      ruleId: 'NA-CLARIFY-COMPOSITION',
      clarificationQuestions: [extra]
    }
  };
  eq(askQuestions(sample).length, 1);
  ok(statusSentence(sample).includes('1 follow-up question suggested.'));
  ok(buildHandoffText(sample).includes(extra));
  ok(buildMarkdown(sample).includes(extra));
});

/* ------------------------------------------------------------------- share -- */

group('Share link');

test('encode and decode round-trip', () => {
  const text = 'Laserfiche timing out for all schools, users cannot work.';
  eq(decodeTicket(encodeTicket(text)), text);
});

test('share links are capped', () => {
  eq(tooLongForShare('x'.repeat(SHARE_LIMIT)), false);
  eq(tooLongForShare('x'.repeat(SHARE_LIMIT + 1)), true);
  eq(decodeTicket(encodeTicket('x'.repeat(SHARE_LIMIT + 50))).length, SHARE_LIMIT);
});

/* -------------------------------------------------------------------- run -- */

import { institution, defaults } from '../js/institution.js';
group('Institution rules');
const service = {
  name: 'Assessment Hub',
  aliases: ['QuizDesk'],
  critical: true,
  shared: false,
  minimum: 'P2',
  period: 'Examinations',
  start: '2026-03-01',
  end: '2026-03-31',
  seasonal: 'P1'
};
const config = { ...defaults('tertiary'), unit: 'campus', count: 3, services: [service] };
for (const [day, priority] of [
  ['2026-02-28', 'P2'],
  ['2026-03-01', 'P1'],
  ['2026-03-31', 'P1'],
  ['2026-04-01', 'P2']
]) {
  test('Inclusive academic rule ' + day, () => {
    const r = analyse(
      'QuizDesk is down.',
      {},
      institution(JSON.parse(JSON.stringify(config)), day)
    );
    eq(r.suggestedPriority, priority);
    ok(
      r.chain.modifiers.some((m) =>
        m.label.includes(priority === 'P1' ? 'Examinations' : 'institution policy')
      )
    );
  });
}
test('Custom units and isolation', () => {
  eq(
    analyse('QuizDesk is down across 3 campuses.', {}, institution(config)).scopeLabel,
    'All 3 Campuses'
  );
  ok(!university('QuizDesk is down.').system?.includes('Assessment Hub'));
});
test('A working alternative prevents a failure minimum', () => {
  const r = analyse('QuizDesk is down. We have a workaround.', {}, institution(config));
  ok(!r.chain.modifiers.some((m) => m.id === 'system.local-failure'));
});
function rejects(fn) {
  try {
    fn();
  } catch {
    return true;
  }
  return false;
}
test('Invalid or ambiguous settings cannot be applied', () => {
  for (const patch of [
    { count: 0 },
    { unit: 'office' },
    { version: 2 },
    { level: 'other' },
    { services: [service, service] },
    ...[{ aliases: ['Moodle'] }, { minimum: 'P0' }, { start: '2026-02-30' }, { shared: 1 }].map(
      (p) => ({ services: [{ ...service, ...p }] })
    )
  ])
    ok(rejects(() => institution({ ...config, ...patch })));
});

import { reviewRecord } from '../js/ui/reviews.js';
group('Local reviews');
test('Review excludes source text, profile and identifying evidence', () => {
  const record = reviewRecord(
    { ...P('I cannot log in to Canvas.'), profileName: 'Secret' },
    'secondary',
    'P1',
    'Scope'
  );
  eq(Object.keys(record).sort().join(','), 'decision,level,reason,suggested');
  eq(record.reason, 'Scope');
});
test('Agreement needs no explanation', () => {
  const r = university('One lecturer cannot log in to Moodle.');
  eq(reviewRecord(r, 'tertiary', r.suggestedPriority, '').reason, 'Agreed');
});
test('Unassessed is distinct from P4 and review leaves original unchanged', () => {
  const r = P('Lunch at noon');
  eq(reviewRecord(r, 'secondary', 'P4', 'Other').suggested, 'Unassessed');
  eq(r.suggestedPriority, null);
});
test('Reject free text or missing correction reasons', () => {
  const r = P('Edumate is down.');
  for (const reason of ['', 'Student name'])
    ok(rejects(() => reviewRecord(r, 'secondary', 'P4', reason)));
  ok(rejects(() => reviewRecord(r, 'tertiary', 'P5', 'Other')));
});

import { validateBatch, scoreRows } from '../js/evaluation.js';
group('Historical replay and accuracy reporting');
test('Lower, higher and unassessed disagreements are separate', () => {
  const s = scoreRows(
    [
      ['P1', 'P3'],
      ['P1', 'Unassessed'],
      ['P2', 'P1'],
      ['Unassessed', 'Unassessed'],
      ['P1', 'P1']
    ].map(([expected, suggested]) => ({ expected, suggested }))
  );
  eq(s.correct, 2);
  eq(s.agreement, 40);
  eq(s.missedP1, 2);
  eq(s.p1, 3);
  eq(s.under, 1);
  eq(s.over, 1);
  eq(s.unresolved, 1);
  eq(s.matrix[0][2], 1);
});
test('No percentage for empty subgroup', () => eq(scoreRows([]).agreement, null));
test('Replay and reviews are distinct input types', () => {
  const review = reviewRecord(P('Edumate is down.'), 'secondary', 'P2', 'Scope');
  const replay = { ticket: 'Test', expected: 'P3', level: 'tertiary' };
  eq(validateBatch([review]), false);
  eq(validateBatch([replay]), true);
  ok(rejects(() => validateBatch([review, replay])));
});
test('Invalid historical rows fail before scoring', () => {
  const row = { ticket: 'Test', expected: 'P3', level: 'tertiary' };
  for (const patch of [
    { ticket: '' },
    { ticket: 'x'.repeat(5001) },
    { date: '2026-02-29' },
    { expected: 'P5' },
    { level: 'other' }
  ])
    ok(rejects(() => validateBatch([{ ...row, ...patch }])));
  ok(rejects(() => validateBatch(Array(501).fill(row))));
  ok(rejects(() => validateBatch([])));
});

import { evaluateRow } from '../js/evaluation.js';
test('Replay respects historical windows and excludes source details from results', () => {
  const sample = {
    level: 'tertiary',
    expected: 'P1',
    ticket: 'QuizDesk is down.',
    date: '2026-03-01'
  };
  const result = evaluateRow(sample, 0, true, config, '2026-04-01');
  eq(result.suggested, 'P1');
  eq(result.custom, true);
  ok(!JSON.stringify(result).includes('QuizDesk'));
  eq(evaluateRow({ ...sample, date: '2026-04-01' }, 0, true, config, '2026-03-01').suggested, 'P2');
  eq(evaluateRow({ ...sample, level: 'secondary' }, 0, true, config, '2026-03-01').custom, false);
});

group('Attributing failures to services');
for (const { name, person, profile } of [
  { name: 'Edumate', person: 'teacher', profile: deploymentProfile },
  { name: 'PeopleSoft', person: 'lecturer', profile: tertiaryProfile }
]) {
  for (const statement of [
    name + ' is working.',
    name + ' is online.',
    name + ' is up.',
    'I checked ' + name + '.'
  ]) {
    test(statement + ' One ' + person + ' cannot print.', () => {
      const r = analyse(statement + ' One ' + person + ' cannot print.', {}, profile);
      eq(r.suggestedPriority, 'P3');
      eq(r.system, null);
      eq(r.scope, 'individual');
      ok(!r.chain.modifiers.some((m) => m.id.startsWith('system.')));
    });
  }
  test(name + ' retains real outages with a separate printer incident', () => {
    for (const t of [
      'One ' + person + ' cannot print. ' + name + ' is down.',
      name + ' is down. My printer is down.',
      name + '. It is down.'
    ]) {
      eq(analyse(t, {}, profile).suggestedPriority, 'P1');
    }
  });
}
test('A noncritical product competes for the same fault', () => {
  const r = P('I checked Edumate and the library catalogue is down.');
  ok(!r.chain.modifiers.some((m) => m.id === 'system.sis-failure'));
});
test('Coordinated products and repeated outages keep the strongest applicable minimum', () => {
  for (const t of ['Edumate and Tyro are down.', 'Tyro is down. Edumate is down.'])
    eq(P(t).suggestedPriority, 'P1');
});
test('Healthy shared instance cannot widen an unrelated device fault', () => {
  const r = P('Canvas is online. One teacher cannot print.');
  eq(r.scope, 'individual');
  eq(r.suggestedPriority, 'P3');
  eq(r.system, null);
});

group('Critical evidence in education tickets');
for (const profile of [deploymentProfile, tertiaryProfile]) {
  const assess = (text) => analyse(text, {}, profile);
  test(profile.profileName + ' campus internet loss during exams', () => {
    const r = assess(
      'Our entire campus has lost internet access. Exams are in progress. No workaround.'
    );
    eq(r.suggestedPriority, 'P2');
    eq(r.symptom, 'unavailable');
    eq(r.scope, 'one-school');
    eq(r.workaround, 'no');
    eq(
      assess('The internet is down across the entire campus. Exams are in progress. No workaround.')
        .suggestedPriority,
      r.suggestedPriority
    );
  });
  test(profile.profileName + ' implicit grade disclosure triggers immediate escalation', () => {
    const r = assess('All students can see each other’s grades in the student portal.');
    eq(r.suggestedPriority, 'P1');
    ok(r.risks.privacy);
    ok(r.riskModifiers.exposureActive);
    eq(r.nextAction.ruleId, 'NA-ESCALATE-PRIVACY');
  });
  test(profile.profileName + ' direct account misuse', () => {
    for (const t of [
      'Someone else is logged into my staff account right now and is sending emails.',
      'An attacker is using my staff account right now.'
    ]) {
      const r = assess(t);
      eq(r.suggestedPriority, 'P2');
      ok(r.risks.security);
      eq(r.nextAction.ruleId, 'NA-ESCALATE-SECURITY');
    }
  });
  test(profile.profileName + ' emergency handover', () => {
    const r = assess(
      'An unauthorised person is collecting a child now. The pickup restriction is missing from Edumate.'
    );
    eq(r.suggestedPriority, 'P1');
    eq(r.nextAction.ruleId, 'NA-ESCALATE-SAFEGUARDING');
  });
  for (const text of [
    'If students can see each other’s grades, notify IT.',
    'Please check whether students can see each other’s grades.',
    'Students cannot see each other’s grades in Moodle.',
    'Students can no longer see each other’s grades.',
    'Students can see their own grades.',
    'Our entire campus has not lost internet access.',
    'If an attacker is using my staff account right now, who do I call?',
    'If an unauthorised person is collecting a child now, contact reception.'
  ]) {
    test(profile.profileName + ' negative control · ' + text, () => {
      const r = assess(text);
      ok(!r.riskModifiers.exposureActive);
      ok(!['P1', 'P2'].includes(r.suggestedPriority));
      ok(r.nextAction.action !== 'escalate');
    });
  }
}

import { challenge, exploratory } from './challenge.mjs';
import { rcChallenges, freshPairs } from './rc-challenges.mjs';
group('Secondary and tertiary challenge replay');
for (const sample of [challenge, exploratory, rcChallenges]) {
  for (const { ticket, expected, level } of sample) {
    test(level + ' · ' + ticket, () => {
      const result = level === 'secondary' ? P(ticket) : university(ticket);
      eq(result.suggestedPriority || 'Unassessed', expected);
      if (expected === 'Unassessed') ok(!result.riskModifiers.exposureActive);
      if (ticket.includes('cannot print'))
        ok(!result.chain.modifiers.some((m) => m.id === 'system.sis-failure'));
    });
  }
}
test('Challenge coverage stays balanced with eight critical incidents', () => {
  eq(challenge.length, 40);
  eq(challenge.filter((c) => c.expected === 'P1').length, 8);
  eq(challenge.filter((c) => c.level === 'tertiary').length, 20);
  eq(exploratory.length, 22);
});
for (const text of [
  'Edumate was working but is now down.',
  'One teacher cannot print. Edumate was fine earlier but it is down now.',
  'Edumate is up but is now down.',
  'Can you confirm students can see each other’s grades? Edumate is down.'
]) {
  test('A separate current failure survives · ' + text, () => {
    const r = P(text);
    eq(r.suggestedPriority, 'P1');
    eq(r.system, 'Edumate');
    ok(!r.riskModifiers.exposureActive);
  });
}
test('A question requesting action preserves the preceding disclosure', () => {
  eq(P('Students can see each other’s grades, can you fix it?').suggestedPriority, 'P1');
  eq(P('Students can see each other’s grades in the portal?').suggestedPriority, null);
});
test('Positive access in a separate report does not trigger a failure minimum', () => {
  eq(P('I can access Edumate, one teacher cannot print.').suggestedPriority, 'P3');
});
test('Metric guards preserve real outages and an unrelated policy reference', () => {
  eq(P('The internet is down by the library.').symptom, 'unavailable');
  eq(P('We have no internet access. Please send the policy document.').symptom, 'unavailable');
});

group('RC2 evidence and advisory actions');
for (const [expected, secondary, tertiary] of freshPairs) {
  test(secondary, () => eq(P(secondary).suggestedPriority, expected));
  test(tertiary, () => eq(university(tertiary).suggestedPriority, expected));
}
for (const { id, level, ticket, expected } of rcChallenges) {
  if (expected !== 'P1') continue;
  test(id + ' · critical incident advice', () => {
    const r = level === 'secondary' ? P(ticket) : university(ticket);
    ok(r.nextAction.action !== 'plan');
    const number = Number(id.slice(1));
    if (number <= 4) {
      ok(r.riskModifiers.exposureActive);
      eq(r.nextAction.ruleId, 'NA-ESCALATE-PRIVACY');
    }
    if (id === 'S01') eq(r.workaround, 'unknown');
    if (number === 5) eq(r.nextAction.ruleId, 'NA-ESCALATE-SAFEGUARDING');
    if (number === 6 || number === 7) eq(r.nextAction.action, 'investigate');
    if (number === 10) {
      eq(r.nextAction.ruleId, 'NA-ESCALATE-SAFETY');
      ok(!r.chain.modifiers.some((m) => m.id === 'loss.unrecoverable'));
    }
  });
}
test('Verification does not establish medical disclosure', () => {
  ok(!P('Please check whether anyone can read the allergy notes.').riskModifiers.exposureActive);
});
test('A stopped handover is not a live release', () => {
  ok(
    !P(
      'The court order says dad must not collect her. He is at reception. We are not about to release her.'
    ).riskModifiers.immediateSafeguarding
  );
});
test('Clarify immediate timing without a failure', () => {
  const r = P('All schools use Canvas. Something needs attention immediately.');
  eq(r.nextAction.ruleId, 'NA-CLARIFY-IMMEDIATE');
  ok(r.conflicts.some((c) => c.includes('Immediate timing')));
});

import { tickets } from './education-rc3.mjs';
group('RC3 education incident replay');
for (const { id, level, ticket, expected } of tickets) {
  test(id + ' · ' + ticket, () => {
    const r = level === 'secondary' ? P(ticket) : university(ticket);
    eq(r.suggestedPriority || 'Unassessed', expected);
    if (expected === 'P1') {
      const pair = Number(id.slice(1));
      const action =
        pair === 8 ? 'contain' : [5, 6, 10].includes(pair) ? 'investigate' : 'escalate';
      eq(r.nextAction.action, action);
      if (pair <= 3) ok(r.riskModifiers.exposureActive);
      if (pair === 4) ok(r.riskModifiers.immediateSafeguarding);
      if (pair === 7) eq(r.workaround, 'no');
      if (pair === 8) ok(r.riskModifiers.propagating);
    }
    if (id === 'S15' || id === 'T15') {
      eq(r.scope, 'one-school');
      ok(!r.chain.modifiers.some((m) => m.id === 'loss.unrecoverable'));
    }
    if (expected === 'P4') ok(!r.riskModifiers.exposureActive);
  });
}
group('RC3 context boundaries');
for (const text of [
  'If the next student hit Back and got my passport number, what should I do?',
  'Can you check whether another student got my passport number?',
  'Is it true that someone is still sending links to parents from my mailbox?',
  'The simulation says “someone is still sending links to parents from my mailbox”. No current incident.',
  'The parent barred by court order is waiting outside. We are not handing the toddler to that parent now.',
  'The court order says mum must not collect him. She is at reception. Staff are about to release him to his authorised father.',
  'If every time the job runs, another class gets marked absent, what should we do?'
]) {
  test(text, () => {
    const r = P(text);
    ok(
      !r.riskModifiers.exposureActive &&
        !r.riskModifiers.immediateSafeguarding &&
        !r.riskModifiers.propagating
    );
    ok(!['escalate', 'contain'].includes(r.nextAction.action));
  });
}
test('A later live outage remains independent of sandbox status and print origin', () => {
  for (const text of [
    'The training sandbox is down by design. Production is fine. Edumate is now offline for everyone.',
    'One teacher cannot print the PDF from Edumate. Edumate is also down across all schools.'
  ])
    eq(P(text).suggestedPriority, 'P1');
});
test('A replacement copy must work before it supersedes destruction', () => {
  eq(P('The only printed copy was destroyed.').workaround, 'no');
  eq(P('The printed copy has been destroyed. A new printed copy works.').workaround, 'yes');
  eq(P('Edumate is offline. The paper copy is locked away.').workaround, 'no');
});
test('Active unauthorised viewing at a shared device needs escalation', () => {
  eq(
    P('Another student saw my passport number on a library computer.').nextAction.ruleId,
    'NA-ESCALATE-PRIVACY'
  );
});
test('Containment confirmed by an analyst stops the propagation recommendation', () => {
  const r = P('Each minute another class gets marked absent in the attendance system.', {
    contained: 'contained'
  });
  ok(!r.riskModifiers.propagating);
  ok(r.nextAction.action !== 'contain');
});

export function runTests() {
  const passed = results.filter((r) => r.pass).length;
  const failed = results.length - passed;
  return { results: results.slice(), passed, failed, total: results.length };
}

export default runTests;
