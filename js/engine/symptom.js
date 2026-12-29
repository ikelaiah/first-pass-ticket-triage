/**
 * Symptom detection - *what* is happening technically.
 *
 * Severity is a property of the symptom, not of the priority: "slow" and
 * "unavailable" are different symptoms even when the ticket wording is
 * identical, and neither one decides a priority on its own.
 */
import { scan } from './negation.js';
import { SYMPTOMS } from '../data/phrases.js';

export const SEVERITY = {
  OUTAGE: 3,
  SEVERE: 2.5,
  FAILURE: 2,
  DATA: 1.5,
  DEGRADED: 1,
  COSMETIC: 0.5,
  NONE: 0
};

const BY_ID = new Map(SYMPTOMS.map((s) => [s.id, s]));

export function symptomLabel(id) {
  const s = BY_ID.get(id);
  return s ? s.label : 'Not identified';
}

/**
 * @returns {{
 *   symptom, label, severity, all, evidence,
 *   failureHits, hasFailure, isOutage, isDataIssue, isDegraded
 * }}
 */
export function detectSymptom(doc, mentions = []) {
  const positive = symptomHits(doc, mentions);
  const seen = new Map();
  for (const hit of positive) {
    const id = hit.entry.id;
    if (!seen.has(id)) {
      seen.set(id, {
        id,
        label: hit.entry.label,
        severity: hit.entry.severity,
        quote: hit.quote,
        index: hit.start
      });
    }
  }

  const all = [...seen.values()].sort((a, b) => b.severity - a.severity || a.index - b.index);
  const primary = all[0] || null;

  return {
    symptom: primary ? primary.id : 'unknown',
    label: primary ? primary.label : 'Not identified',
    severity: primary ? primary.severity : SEVERITY.NONE,
    all,
    // Keep positions even when identical symptom labels are deduplicated for display.
    failureHits: positive.filter((hit) => hit.entry.severity >= SEVERITY.FAILURE),
    hasFailure: all.some((s) => s.severity >= SEVERITY.FAILURE),
    isOutage: all.some((s) => s.severity >= SEVERITY.OUTAGE),
    isDataIssue: all.some((s) => s.severity === SEVERITY.DATA),
    isDegraded: Boolean(primary) && primary.severity <= SEVERITY.DEGRADED && primary.severity > 0,
    evidence: all.slice(0, 3).map((s) => ({
      quote: s.quote,
      meaning: s.label + ' detected',
      source: 'symptom'
    }))
  };
}

// Keep repeated symptoms at their original positions when matching recoveries.
export function symptomHits(doc, mentions = []) {
  const hits = scan(doc, SYMPTOMS);
  return hits.filter((h) => {
    if (h.negated) return false;
    // Denied access to a peer's private information can be the intended control.
    if (
      h.entry.id === 'access-denied' &&
      /^\s+(?:each other'?s|one another'?s|other students'?|another student's)\s+(?:grades?|marks?|results?|medical records?)\b/.test(
        doc.text.slice(h.end)
      )
    )
      return false;
    // A performance stopping or a panel rejecting a proposal is not a
    // failed process in the software used to organise it.
    const before = doc.text.slice(Math.max(0, h.start - 64), h.start);
    const after = doc.text.slice(h.end, h.end + 60);
    if (
      h.entry.id === 'stopped' &&
      /\b(?:band|choir|orchestra|team)\s*$/.test(before) &&
      /^\s+(?:playing|singing|performing)\b/.test(after)
    )
      return false;
    if (
      h.entry.id === 'rejected' &&
      /\b(?:grant application|proposal|appeal|submission)(?: was| has been)?\s*$/.test(before) &&
      /^(?:\s+by)? (?:the )?(?:panel|committee|reviewers?)\b/.test(after)
    )
      return false;
    // A decline in a metric or a document title is not a connectivity fault.
    if (
      (h.quote === 'are down' || h.quote === 'is down') &&
      (/^\s+(?:by\s+\d+(?:\.\d+)?(?:%| percent\b)|to\s+(?:their |our |the )?(?:last |final )?(?:few|remaining)\b)/.test(
        after
      ) ||
        (/\b(?:results|grades|marks|scores|numbers|rates|figures|prices|sales)\s*$/.test(before) &&
          /^\s+(?:by|from|to|compared|this|since)\b/.test(after)))
    )
      return false;
    if (
      /\bno (?:internet|network|wi-fi|wifi) access$/.test(h.quote) &&
      /^\s+(?:policy|guidelines?|manual|form|document)\b/.test(after)
    )
      return false;
    // Falling headcounts and rates are not service outages.
    if (
      h.quote === 'is down' &&
      (/^\s+to (?:one|a single|\d+) (?:singer|player|member|pupil|student|person)s?\b/.test(
        doc.text.slice(h.end)
      ) ||
        (/\b(?:attendance|enrolment|participation|turnout)(?: rate| figure| numbers?)?\s*$/.test(
          doc.text.slice(0, h.start)
        ) &&
          /^[^.;!?]{0,65}\b(?:because of|due to|by \d+|compared with|from \d+)\b/.test(
            doc.text.slice(h.end)
          )))
    )
      return false;
    // A missing object alone does not establish missing digital data.
    if (h.entry.id === 'missing-data' && h.quote === 'missing') {
      const clause = doc.clauses[h.clauseIndex];
      return (
        mentions.some((m) => m.start >= clause.start && m.start < clause.end) ||
        /\b(?:assignments?|documents?|columns?|rows?|folders?|messages?|files?|records?|reports?|emails?|data|accounts?|fields?|entries|permissions?|invoices?|forms?|results?|marks?|grades?|attachments?|payments?|alerts?|transactions?|sync|system|portal|database|application)\b/.test(
          clause.text
        )
      );
    }
    return true;
  });
}
