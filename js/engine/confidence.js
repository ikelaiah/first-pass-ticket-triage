/**
 * Assessment confidence and evidence completeness.
 *
 * The score is a heuristic for how much of the *decision-relevant* information
 * the ticket actually contained. It is not a probability or a correctness
 * guarantee. A tool that is confidently wrong is worse than a tool that says
 * "I need three more facts".
 */
import { scanPositive } from './negation.js';
import { CONTEXT_ELSEWHERE_PHRASES } from '../data/phrases.js';

export const BANDS = [
  { id: 'high', label: 'High', min: 75 },
  { id: 'medium', label: 'Medium', min: 50 },
  { id: 'low', label: 'Low', min: 0 }
];

export function bandFor(score) {
  return BANDS.find((b) => score >= b.min) || BANDS[BANDS.length - 1];
}

/**
 * @param {any} doc
 * @param {Record<string, any>} ctx  detector results plus impact/urgency assessments
 * @returns {{ confidence, band, label, positives, negatives, conflicts, factors, rawScore }}
 */
export function assessConfidence(doc, ctx) {
  const {
    scopeResult,
    deadlineResult,
    workaroundResult,
    symptom,
    systemResult,
    impactResult,
    urgencyResult,
    overridesApplied,
    isQuestion,
    inScope,
    consequence
  } = ctx;

  if (inScope === false) {
    const band = bandFor(20);
    return {
      confidence: 20,
      rawScore: 20,
      factors: [],
      band: band.id,
      label: band.label,
      positives: [],
      negatives: ['No IT system, support request or technical symptom was recognised'],
      conflicts: []
    };
  }

  const factors = [{ points: 55, reason: 'Starting score' }];
  const positives = [];
  const negatives = [];
  const conflicts = [];

  const credit = (value, message) => {
    factors.push({ points: value, reason: message });
    (value >= 0 ? positives : negatives).push(message);
  };

  // Scope, deadline and workaround decide an *incident*. A question with no
  // failure behind it does not depend on them, so their absence is not
  // uncertainty - and "this is a question, so it is P4" is a confident call.
  if (isQuestion) {
    credit(20, 'An information request was identified without a reported failure');
  } else {
    if (scopeResult.sharedInstanceEscalated && !ctx.manualScope)
      credit(12, 'Scope follows from the shared service profile (' + scopeResult.label + ')');
    else if (scopeResult.explicit) credit(12, 'Scope is stated (' + scopeResult.label + ')');
    else if (scopeResult.allUsers)
      credit(4, 'Wording implies all users of the system are affected');
    else credit(-8, 'Scope was not stated');

    if (deadlineResult.deadline === 'unknown') credit(-8, 'No deadline was identified');
    else if (deadlineResult.deadline === 'none') credit(14, 'No deadline applies');
    else if (deadlineResult.committed) credit(14, 'A business deadline is stated');
    else credit(7, 'A time reference was found, but not stated as a deadline');

    if (workaroundResult.workaround === 'unknown') credit(-5, 'Workaround availability is unknown');
    else credit(10, 'Workaround availability is stated (' + workaroundResult.label + ')');
  }

  if (symptom.severity > 0)
    credit(8, 'A technical symptom is identifiable (' + symptom.label + ')');
  else if (!isQuestion) credit(-5, 'No clear technical symptom was described');

  if (systemResult.primary)
    credit(6, 'The affected system is named (' + systemResult.primary.name + ')');
  else credit(-4, 'No system or application was named');

  if (consequence?.level && consequence.level !== 'unknown') {
    credit(6, 'The business consequence is described');
  }

  if (urgencyResult.claimedOnly && (!consequence || consequence.level === 'unknown')) {
    credit(-14, 'Urgency was asserted without a stated consequence');
  }

  if (scanPositive(doc, CONTEXT_ELSEWHERE_PHRASES).length) {
    credit(-10, 'The request refers to a conversation that is not in the ticket');
  }

  if (doc.wordCount > 0 && doc.wordCount < 8) {
    credit(-10, 'The request is very short');
  }

  if (overridesApplied) {
    credit(10, 'A human has confirmed some of the inputs');
  }

  // --- conflicting signals ---------------------------------------------
  if (urgencyResult.claimed && workaroundResult.workaround === 'yes') {
    conflicts.push('Urgency was asserted, but a workaround was also described.');
  }
  if (
    impactResult.impact === 'high' &&
    deadlineResult.deadline === 'unknown' &&
    (!consequence || consequence.level === 'unknown')
  ) {
    conflicts.push('The impact appears significant, but no deadline or consequence was given.');
  }
  if (urgencyResult.lowUrgencySignal && ['now', 'today'].includes(deadlineResult.deadline)) {
    conflicts.push(
      'A low-urgency signal conflicts with the immediate timing. Confirm the deadline.'
    );
  }
  if (!scopeResult.explicit && symptom.severity === 0 && !isQuestion) {
    conflicts.push('Neither the scope nor a technical symptom could be identified.');
  }
  if (
    deadlineResult.deadline === 'now' &&
    !symptom.hasFailure &&
    !isQuestion &&
    (!consequence || consequence.level === 'unknown')
  ) {
    conflicts.push('Immediate timing is stated without a clear failure or consequence.');
  }
  for (const conflict of conflicts) credit(-8, conflict);
  const score = factors.reduce((total, factor) => total + factor.points, 0);

  const confidence = Math.max(20, Math.min(95, Math.round(score)));
  const band = bandFor(confidence);

  return {
    confidence,
    factors,
    rawScore: score,
    band: band.id,
    label: band.label,
    positives,
    negatives,
    conflicts
  };
}
