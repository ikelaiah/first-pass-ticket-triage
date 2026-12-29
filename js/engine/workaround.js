/**
 * Workaround detection.
 *
 * Negation flips the polarity: "we have a workaround" and "we do not have a
 * workaround" share the same keyword and must not share the same answer.
 */
import { clauseIndexOf, scan } from './negation.js';
import { createEvidenceLedger, temporalForText } from './evidence.js';
import { WORKAROUND_PHRASES, WORKAROUND_COST_PATTERNS } from '../data/phrases.js';

const LABELS = {
  yes: 'Yes',
  partial: 'Partial',
  no: 'No',
  unknown: 'Unknown'
};

export function workaroundLabel(id) {
  return LABELS[id] || LABELS.unknown;
}

/** A negated "workaround exists" claim becomes "no workaround", and vice versa. */
function flip(value) {
  if (value === 'yes') return 'no';
  if (value === 'no') return 'yes';
  return value;
}

function isUncertainClaim(doc, hit) {
  const clause = doc.clauses[hit.clauseIndex];
  if (!clause) return false;
  const before = doc.text.slice(clause.start, hit.start);
  const after = doc.text.slice(hit.end, clause.end);
  return (
    /\b(?:whether|if|unsure|unknown|not established|does not say|do not know)\b/i.test(before) ||
    /\b(?:whether|if|unsure|unknown|not established|does not say|do not know)\b/i.test(after)
  );
}

/**
 * @returns {any}
 */
export function extractWorkaroundEvidence(doc, ledger = createEvidenceLedger(doc)) {
  const costs = [];

  for (const hit of scan(doc, WORKAROUND_PHRASES)) {
    if (isUncertainClaim(doc, hit)) continue;
    // Reading existing material is not an alternative to publishing new work.
    if (
      /^can still/.test(hit.quote) &&
      /^can still (?:open|read|view|access) (?:the )?(?:existing|old|previous)\b/.test(
        doc.text.slice(hit.start)
      ) &&
      /\bcan not (?:upload|publish|update|save)\b/.test(doc.text)
    )
      continue;
    if (
      /^can still/.test(hit.quote) &&
      /^can still (?:download|read|access|view|see|open)\b/.test(doc.text.slice(hit.start)) &&
      /\b(?:another (?:student|family|child)'s|someone else's|publicly accessible)\b/.test(doc.text)
    )
      continue;
    // The exposed link remaining accessible is evidence of persistence.
    if (
      /^still (?:works|working)$/.test(hit.quote) &&
      /\b(?:link|url) (?:is )?$/.test(doc.text.slice(0, hit.start)) &&
      /\b(?:logged out|without signing in|publicly accessible)\b/.test(doc.text)
    )
      continue;
    // Negation can govern both verbs in "cannot repeat it or record by hand".
    const before = doc.text.slice(doc.clauses[hit.clauseIndex].start, hit.start);
    const coordinated =
      hit.entry.v === 'yes' &&
      /\b(?:can not|not able to|unable to)\b[^,;.!?]{0,70}\bor (?:record|process|enter|submit|capture|collect|do|use)(?: [a-z]+){0,3} $/.test(
        before
      );
    const value = hit.negated || coordinated ? flip(hit.entry.v) : hit.entry.v;
    // Destruction of the only copy has a lasting effect. Re-evaluate the
    // surrounding clause so explicit history and hypotheticals still win.
    const destroyed =
      /\bonly $/.test(before) &&
      /\b(?:paper|printed) copy was (?:burnt|burned|destroyed)\b/.test(hit.quote);
    if (!LABELS[value]) continue;
    // The normalized value is an affirmative claim about availability (or its
    // absence), even where the surface phrase used a negation.
    const clause = doc.clauses[hit.clauseIndex];
    ledger.addFromHit({
      type: 'workaround',
      ...(destroyed
        ? {
            temporal: temporalForText(clause.text.replace(hit.quote, ''))
          }
        : {}),
      value,
      hit,
      ...(coordinated
        ? { start: doc.clauses[hit.clauseIndex].start, quote: before + hit.quote }
        : {}),
      polarity: 'positive',
      role: value === 'no' ? 'primary' : 'alternative-path'
    });
  }

  // Cost / sustainability: e.g. "3 registrars feeding all day", "2 hours per day"
  for (const re of WORKAROUND_COST_PATTERNS) {
    const m = doc.text.match(re);
    if (m) {
      const quote = m[0].trim();
      const start = m.index;
      // Overnight staffing is a cost only when tied to an alternative path.
      if (/\b(?:working|to work) (?:overnight|all night|all day|overtime)\b/.test(quote)) {
        const linked = ledger
          .byType('workaround')
          .some(
            (f) =>
              f.value !== 'no' && f.end <= start && !/[.;!?\n]/.test(doc.text.slice(f.end, start))
          );
        if (!linked || /\bnot\s*$/.test(doc.text.slice(0, start))) continue;
      }
      const fact = ledger.add({
        type: 'workaround',
        value: 'yes',
        quote,
        start,
        end: start + quote.length,
        clauseIndex: clauseIndexOf(doc, start),
        role: 'alternative-path'
      });
      costs.push({
        fact,
        costPerDay: quote,
        sustainability: /per day|a day|each day|all day/i.test(quote)
          ? 'daily cost'
          : 'sustainability noted'
      });
      break;
    }
  }

  return { ledger, costs };
}

/** Project U7 from normalized, clause-level workaround evidence. */
export function projectWorkaround(extraction) {
  const facts = extraction.ledger
    .byType('workaround')
    .filter(
      (fact) =>
        (fact.temporal === 'current' || fact.temporal === 'future') &&
        fact.polarity === 'positive' &&
        fact.context === 'primary' &&
        fact.role !== 'comparator'
    );
  const votes = { yes: 0, partial: 0, no: 0 };
  // A verified replacement supersedes only an earlier failed copy, never
  // an unrelated missing fallback. Retain the original facts for the ledger.
  const replacement = [...facts]
    .reverse()
    .find(
      (f) =>
        f.value === 'yes' &&
        /\b(?:new|replacement) (?:printed|paper) cop(?:y|ies) (?:works?|is usable|is available)\b/.test(
          f.quote
        )
    );
  for (const fact of facts) {
    if (
      replacement &&
      fact.start < replacement.start &&
      fact.value === 'no' &&
      /\b(?:printed|paper) cop(?:y|ies)\b/.test(fact.quote)
    )
      continue;
    votes[fact.value] += 1;
  }

  let workaround = 'unknown';
  if (votes.no > 0) workaround = 'no';
  else if (votes.partial > 0) workaround = 'partial';
  else if (votes.yes > 0) workaround = 'yes';

  const cost = extraction.costs.find((item) => facts.includes(item.fact));
  return {
    workaround,
    label: workaroundLabel(workaround),
    votes,
    costPerDay: cost?.costPerDay || null,
    sustainability: cost?.sustainability || null,
    evidence: facts
      .filter((fact) => fact.value === workaround)
      .map((fact) => ({
        quote: fact.quote,
        meaning: LABELS[fact.value],
        source: 'workaround',
        value: fact.value
      }))
  };
}

export function detectWorkaround(doc, ledger) {
  return projectWorkaround(extractWorkaroundEvidence(doc, ledger));
}
