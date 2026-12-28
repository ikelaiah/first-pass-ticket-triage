import { askQuestions } from './questions.js';
/**
 * Customer-facing reply draft.
 *
 * One polite, short, succinct template that works for any audience (teaching
 * staff, IT, finance, principal, registrar, vendor). It is explicitly a draft:
 * the analyst refines it before sending. No audience switcher — the wording
 * stays neutral and blame-free.
 */

const FOOTER =
  'Draft — refine before sending. Priority is advisory; local policy and agreed ' +
  'service levels prevail.';

export function buildReply(result) {
  if (!result || result.empty) return '';

  if (!result.inScope || result.assessmentStatus !== 'assessed' || !result.suggestedPriority) {
    return [
      'Thanks for getting in touch.',
      '',
      result.nextAction?.ruleId === 'NA-CLARIFY-CURRENT'
        ? result.followUpQuestions[0]
        : 'We could not yet identify the affected system or what is happening. ' +
          'Could you add which application, device or service is affected, and ' +
          'what you see when you try?',
      '',
      FOOTER
    ].join('\n');
  }

  const f = result.eightFacets;
  const understood = [];
  understood.push(
    f.i1Scope.explicit
      ? 'who is affected (' + f.i1Scope.answer.toLowerCase() + ')'
      : 'who is affected (not yet confirmed)'
  );
  if (f.u5Deadline.value !== 'unknown' && f.u5Deadline.value !== 'none') {
    understood.push('when it is needed (' + f.u5Deadline.answer.toLowerCase() + ')');
  }
  if (f.i2Blocked.blockedProcess) {
    understood.push('what is blocked (' + f.i2Blocked.blockedProcess.label + ')');
  }

  const prompts = askQuestions(result)
    .filter((q) => q.kind !== 'confidence')
    .slice(0, 2)
    .map((q) => q.text);

  const lines = [
    'Thanks for raising this — here is where it stands.',
    '',
    'What we understood so far: ' + understood.join('; ') + '.',
    'Suggested priority: ' +
      result.priority +
      ' (' +
      result.impactLabel +
      ' impact, ' +
      result.urgencyLabel +
      ' urgency).',
    prompts.length
      ? 'To confirm or change this, we still need: ' + prompts.join(' ')
      : 'We will review the details and follow up if needed.',
    '',
    FOOTER
  ];
  return lines.join('\n');
}

/** The eight-question Markdown slip (used by the handoff and the tests). */
export function buildMarkdown(result) {
  if (!result || result.empty) return '';
  const assessed = result.assessmentStatus === 'assessed' && Boolean(result.suggestedPriority);
  const recommendation = assessed ? result.suggestedPriority : 'Unassessed';
  const f = result.eightFacets || {};
  const facet = (id, label) => {
    const item = f[id];
    if (!item) return '| ' + label + ' | — |';
    return '| ' + label + ' | ' + String(item.answer).replace(/\|/g, '\\|') + ' |';
  };
  const out = [];
  out.push(
    '# Triage — ' +
      recommendation +
      ' (' +
      (assessed ? result.priorityName : 'More information needed') +
      ')'
  );
  out.push('');
  if (assessed) {
    out.push('- Impact: ' + result.impactLabel);
    out.push('- Urgency: ' + result.urgencyLabel);
    out.push('- Assessment confidence: ' + result.confidenceLabel + ' (heuristic)');
    out.push('- Evidence score: ' + result.confidence + '/100 (heuristic)');
    for (const { points, reason } of result.confidenceFactors)
      out.push('  - ' + (points > 0 ? '+' : '') + points + ' ' + reason);
    out.push('  - Total ' + result.confidenceRaw + ' points, limited to 20–95.');

    if (result.justification) out.push('- Justification: ' + result.justification);
  }
  out.push('');
  out.push('| Question | Answer |');
  out.push('| -------- | ------ |');
  out.push(facet('i1Scope', 'I1 Who & how many?'));
  out.push(facet('i2Blocked', 'I2 Blocked process'));
  out.push(facet('i3Irreversibility', 'I3 Wrong/exposed/lost/unsafe — recoverable?'));
  out.push(facet('i4Containment', 'I4 Contained or spreading?'));
  out.push(facet('u5Deadline', 'U5 When needed?'));
  out.push(facet('u6Driver', 'U6 Requirement or preference?'));
  out.push(facet('u7Workaround', 'U7 Workaround & daily cost'));
  out.push(facet('u8HarmTiming', 'U8 Harm now or waiting?'));
  const questions = askQuestions(result);
  if (questions.length) {
    out.push('');
    out.push('## Follow-up questions');
    for (const m of questions) {
      out.push('- [' + m.kind + '] ' + m.text);
    }
  }
  out.push('');
  out.push('_Advisory only; local policy and agreed service levels prevail._');
  return out.join('\n');
}
