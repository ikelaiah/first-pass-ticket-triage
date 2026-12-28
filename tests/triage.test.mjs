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
import { EXAMPLES } from '../js/data/examples.js';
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

export function runTests() {
  const passed = results.filter((r) => r.pass).length;
  const failed = results.length - passed;
  return { results: results.slice(), passed, failed, total: results.length };
}

export default runTests;
