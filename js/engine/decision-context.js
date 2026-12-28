/**
 * Decision context — separate reports of current failures from scenarios.
 *
 * A ticket that explicitly says the incident is now resolved must not be scored
 * as live. It is deliberately small; the analyst can always correct it in the
 * refine panel.
 */

const RESOLVED_RE =
  // "is/was/has been (since/already/now) fixed|resolved|restored|recovered|sorted|solved"
  /\b(?:is|was|has been|have been|now|since)\s+(?:since\s+|already\s+|just\s+|been\s+|now\s+)?(?:fixed|resolved|restored|recovered|sorted|solved)\b|\b(?:fixed|resolved|restored|recovered|sorted|solved)\s+(?:now|again|itself)\b|\b(?:problem|issue|matter)\s+(?:(?:is|was|has been)\s+)?(?:solved|sorted|fixed|resolved|restored)\b|\b(?:it|that|this)\s+(?:is|was|has been)\s+(?:solved|sorted|fixed|resolved|restored)\b|\bworking again\b|\bback (?:online|up|to normal)\b|\bup and running\b|\ball good now\b|\bback to normal\b|\bno action (?:is )?required\b|\baccess (?:has|had|was) (?:been )?(?:removed|revoked)\b|\bissue (?:is|was) contained\b/;
const REOPENED_RE =
  /\b(?:not (?:fixed|resolved|restored|recovered|sorted|solved)|never (?:fixed|resolved|restored)|still (?:down|failing|failed|broken|blocked|unavailable|not working)|(?:down|failed|failing|broken|blocked|unavailable|stopped|recurred|resurfaced) again|\brecurred\b|\bresurfaced\b|continues? to (?:fail|be)|remains? (?:down|broken|unavailable|unresolved))\b/;

/** @returns {{ status: 'resolved'|'active-or-unspecified', evidence: object[] }} */
export function detectDecisionContext(doc) {
  const resolved = RESOLVED_RE.test(doc.text);
  const reopened = REOPENED_RE.test(doc.text);
  if (resolved && !reopened) {
    return {
      status: 'resolved',
      evidence: [
        {
          quote: doc.text.match(RESOLVED_RE)[0],
          meaning: 'The latest explicit status says the incident is resolved or contained',
          source: 'decision-context'
        }
      ]
    };
  }
  return { status: 'active-or-unspecified', evidence: [] };
}

export default detectDecisionContext;

// Keep offsets stable for the evidence ledger. A conditional outage must not
// lend its system, symptom, scope or deadline to a separate current fault.
const CONDITIONAL_FAILURE =
  /^(?:what (?:happens )?if|if|suppose|imagine|in case)\s+(?!possible\b|you can\b)[^,;.!?]{0,90}\b(?:go(?:es)? down|is down|fail(?:s)?|stop(?:s)? working|becomes? unavailable|(?:are|is|become) publicly (?:visible|accessible|available))\b/;
const PAST_FAILURE = /\b(?:was|were) (?:down|unavailable|offline|broken)\b/;
const PAST_TIME = /\b(?:yesterday|last (?:night|week|month|term))\b/;

export function isolateCurrentEvidence(doc) {
  const excluded = [];
  const clauses = doc.clauses.map((clause, clauseIndex) => {
    const hypothetical = CONDITIONAL_FAILURE.test(clause.text.trim());
    // Keep an independent report after a past incident, even without a full stop.
    const text = hypothetical ? clause.text : clause.text.split(/,\s+|\s+and\s+/, 1)[0];
    const historical = PAST_FAILURE.test(text) && PAST_TIME.test(text);
    if (!hypothetical && !historical) return clause;
    const next = doc.clauses[clauseIndex + 1]?.text.trim() || '';
    if (historical && /^(?:it |this )?(?:is )?(?:still |remains? |continues? )/.test(next))
      return clause;
    if (/\b(?:now|currently|still|since|ongoing)\b/.test(text) || REOPENED_RE.test(text))
      return clause;
    excluded.push({
      start: clause.start,
      end: clause.start + text.length,
      text,
      clauseIndex,
      temporal: hypothetical ? 'hypothetical' : 'historical'
    });
    return { ...clause, text: ' '.repeat(text.length) + clause.text.slice(text.length) };
  });
  if (!excluded.length) return { doc, excluded };
  let offset = 0;
  const parts = [];
  for (const item of excluded) {
    parts.push(doc.text.slice(offset, item.start), ' '.repeat(item.text.length));
    offset = item.end;
  }
  const text = parts.join('') + doc.text.slice(offset);
  return {
    doc: { ...doc, clauses, text, wordCount: text.match(/\b\w+\b/g)?.length || 0 },
    excluded
  };
}
