import {
  PUBLIC_ACCESS,
  UNINTENDED_ACCESS,
  MAIL_ABUSE,
  REPEATED_DAMAGE,
  PEER_ACCESS,
  UNSAFE_PICKUP,
  ACCOUNT_INTRUSION,
  CONNECTION_LOSS
} from '../data/phrases/shared.js';
/**
 * Decision context — separate reports of current failures from scenarios.
 *
 * A ticket that explicitly says the incident is now resolved must not be scored
 * as live. It is deliberately small; the analyst can always correct it in the
 * refine panel.
 */

import { deploymentProfile } from '../deployment.js';
import { detectSystems } from '../data/systems.js';
import { symptomHits } from './symptom.js';
import { exposureHits, safeguardingHits } from './risks.js';

const RESOLVED_RE =
  // "is/was/has been (since/already/now) fixed|resolved|restored|recovered|sorted|solved"
  /\b(?:is|was|has been|have been|now|since)\s+(?:since\s+|already\s+|just\s+|been\s+|now\s+)?(?:fixed|resolved|restored|recovered|sorted|solved)\b|\b(?:fixed|resolved|restored|recovered|sorted|solved)\s+(?:now|again|itself)\b|\b(?:problem|issue|matter)\s+(?:(?:is|was|has been)\s+)?(?:solved|sorted|fixed|resolved|restored)\b|\b(?:it|that|this)\s+(?:is|was|has been)\s+(?:solved|sorted|fixed|resolved|restored)\b|\b(?:everyone|all users) (?:is|are) back in[, ]+(?:please )?close (?:this|the) ticket\b|\bworking again\b|\bback (?:online|up|to normal)\b|\bup and running\b|\ball good now\b|\bback to normal\b|\bno action (?:is )?required\b|\baccess (?:has|had|was) (?:been )?(?:removed|revoked)\b|\bissue (?:is|was) contained\b/;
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
  /^(?:what (?:(?:would |could |will )?happens? )?if|if|suppose|imagine|in case)\s+(?!possible\b|you can\b)[^,;.!?]{0,90}\b(?:anyone (?:with (?:a|the) link )?can (?:download|read|view|access|open|see)|(?:go(?:es)?|went) (?:down|offline)|is down|fail(?:s)?|stop(?:s)? working|becomes? unavailable|(?:are|is|become) publicly (?:visible|accessible|available))\b/;
const PAST_FAILURE = /\b(?:was|were) (?:down|unavailable|offline|broken)\b/;
const PAST_TIME = /\b(?:yesterday|last (?:night|week|month|term))\b/;

// Preserve both the quoted text for the ledger and the original offsets for
// every downstream detector. Only mask examples with an explicit scenario cue.
function mask(doc, spans, excluded) {
  if (!spans.length) return doc;
  let offset = 0;
  const parts = [];
  for (const { start, end, temporal } of spans.sort((a, b) => a.start - b.start)) {
    if (start < offset) continue;
    const text = doc.text.slice(start, end);
    const clauseIndex = doc.clauses.findIndex((c) => c.start <= start && c.end > start);
    excluded.push({ start, end, text, temporal, clauseIndex });
    parts.push(doc.text.slice(offset, start), ' '.repeat(end - start));
    offset = end;
  }
  const text = parts.join('') + doc.text.slice(offset);
  const clauses = doc.clauses.map((c) => ({ ...c, text: text.slice(c.start, c.end) }));
  return { ...doc, text, clauses, wordCount: text.match(/\b\w+\b/g)?.length || 0 };
}

function examples(text) {
  const spans = [];
  // Ignore missing-message annotations without masking a real fault in the body.
  for (const m of text.matchAll(
    /\[(?:attachment missing|forwarded message removed|no attachment)\]/g
  ))
    spans.push({ start: m.index, end: m.index + m[0].length, temporal: 'historical' });
  // Both the environment and planned status must belong to the same report.
  for (const m of text.matchAll(
    /\b(?:training sandbox|demo server|test environment|staging server)\b(?:(?!\b(?:but|production|live service)\b)[^.!?;]){0,75}\b(?:down|offline|unavailable) (?:by design|as planned)\b/g
  ))
    spans.push({
      start: m.index,
      end: m.index + m[0].length,
      temporal: 'hypothetical',
      instructional: true
    });
  // Mask only the incident term in an instructional question, preserving later live reports.
  for (const m of text.matchAll(
    /\bhow (?:do|should|can) (?:i|we) report (?:a |an )?(compromised account|data breach|security incident)\?(?=[^.!?]{0,100}\btraining (?:page|guide|manual|material)\b[^.!?]{0,70}\bno (?:current|live|actual) incident\b)/g
  )) {
    const end = m.index + m[0].length - 1;
    spans.push({ instructional: true, start: end - m[1].length, end, temporal: 'hypothetical' });
  }
  for (const m of text.matchAll(/"[^"]{1,600}"/g)) {
    const before = text.slice(Math.max(0, m.index - 90), m.index);
    const after = text.slice(m.index + m[0].length);
    const oldTitle =
      /\b(?:ignore (?:the )?(?:stale|old) (?:auto-title|title|subject)|forwarded subject from \w+)\s*:?\s*$/.test(
        before
      ) &&
      (/\bignore\b/.test(before) || /^[. ]*(?:that|it) was (?:closed|resolved)\b/.test(after));
    const fictional =
      /\b(?:fictional|dummy|synthetic) data[., ]*$/.test(before) ||
      /^\s*(?:is|was) (?:a |an )?(?:made-up|fictional|dummy) (?:example|scenario)\b/.test(after);
    if (oldTitle || fictional) {
      spans.push({
        start: m.index,
        end: m.index + m[0].length,
        temporal: oldTitle ? 'historical' : 'hypothetical',
        instructional: fictional && /\b(?:proofread|policy|guide|training|quiz)\b/.test(text)
      });
      continue;
    }
    if (
      (/\bslide (?:reads|says|shows)\s*:?\s*$/.test(before) &&
        /^[.!]?\s*(?:that is|that's|this is|it is) (?:a |an )?(?:demo|example|simulation)\b/.test(
          text.slice(m.index + m[0].length)
        )) ||
      /\b(?:example|sample) (?:error|message|text|scenario)\s*:\s*$/.test(before) ||
      /\b(?:example|sample|simulation|scenario|training (?:guide|manual)|handbook) (?:reads|says|states|shows|is)\s*:?\s*$/.test(
        before
      )
    ) {
      const label = before.match(/\b(?:example|sample) (?:error|message|text|scenario)\s*:\s*$/);
      spans.push({
        start: m.index - (label?.[0].length || 0),
        end: m.index + m[0].length,
        temporal: 'hypothetical'
      });
    }
  }
  // An unquoted exercise must have an explicit end marker. Do not consume
  // the real request that follows the exercise.
  for (const m of text.matchAll(
    /\b(?:tabletop exercise|simulation|fictional scenario)\b[^.!?:]{0,120}:([^:]{1,400}?)\b(?:no live incident|end of (?:exercise|scenario))\b/g
  )) {
    spans.push({
      start: m.index + m[0].indexOf(':') + 1,
      end: m.index + m[0].length,
      temporal: 'hypothetical'
    });
  }
  return spans;
}

function background(doc) {
  const spans = [];
  for (const [index, clause] of doc.clauses.entries()) {
    // Mask just the conditional claim. An actual incident can follow the comma.
    for (const pattern of [
      PUBLIC_ACCESS,
      ...UNINTENDED_ACCESS,
      MAIL_ABUSE,
      REPEATED_DAMAGE,
      PEER_ACCESS,
      UNSAFE_PICKUP,
      ACCOUNT_INTRUSION,
      CONNECTION_LOSS
    ]) {
      const hit = pattern.exec(clause.text);
      if (!hit) continue;
      // A bare verification question is uncertain. Keep assertions followed
      // by a separate request for help, even when that request ends in '?'.
      const end = hit.index + hit[0].length;
      const question =
        doc.text[clause.end] === '?' &&
        /^\s*(?:(?:in|on|via) (?:the )?(?:student |parent )?(?:portal|moodle|canvas))?\s*$/.test(
          clause.text.slice(end)
        ) &&
        /^\s*(?:all )?$/.test(clause.text.slice(0, hit.index));
      const cue =
        /\b(?:if|whether|is it true that|suppose|imagine|hypothetically|no evidence that|not true that|(?:can|could|would) you (?:confirm|check)|(?:training|fictional|sample) (?:example|scenario|message))\b[^,;.!?]*$/.exec(
          clause.text.slice(0, hit.index)
        );
      if (cue || question)
        spans.push({
          start: clause.start + (cue?.index ?? hit.index),
          end: clause.start + hit.index + hit[0].length,
          temporal: 'hypothetical'
        });
    }
    const hypothetical = CONDITIONAL_FAILURE.test(clause.text.trim());
    // Stop a hypothetical at a new present-tense fault, while keeping
    // consequences like "nobody will be able to teach" in the scenario.
    const text = hypothetical
      ? clause.text.split(
          /(?:,\s+|\s+and\s+)(?=(?:which (?:paper )?form|who updates|what is the procedure|where is the guide)\b|[^,]{0,60}\b(?:is down|can not|are publicly|is failing|is broken)\b)/,
          1
        )[0]
      : clause.text.split(/,\s+|\s+and\s+/, 1)[0];
    const historical = PAST_FAILURE.test(text) && PAST_TIME.test(text);
    if (!hypothetical && !historical) continue;
    const next = doc.clauses[index + 1]?.text.trim() || '';
    if (historical && /^(?:it |this )?(?:is )?(?:still |remains? |continues? )/.test(next))
      continue;
    if (/\b(?:now|currently|still|since|ongoing)\b/.test(text) || REOPENED_RE.test(text)) continue;
    spans.push({
      start: clause.start,
      end: clause.start + text.length,
      temporal: hypothetical ? 'hypothetical' : 'historical'
    });
  }
  return spans;
}

const SAFEGUARDING = /\b(?:safeguarding|child protection|pickup restriction)\b/;
const PRIVACY = /\b(?:privacy|exposure|breach|access (?:has been |was )?(?:revoked|removed))\b/;
const TOPICS = [
  /\b(?:printers?|printing|print|photocopier|copier)\b/,
  /\b(?:wi-?fi|internet|network)\b/,
  PRIVACY,
  SAFEGUARDING,
  /\b(?:payroll|payslips?)\b/
];

// Preserve a named device even when it is outside the deployment catalogue.
// Generic references ("it", "the issue") can refer back to a prior incident.
function subject(text) {
  const named = text
    .trim()
    .match(
      /^(?:(?:the|our|my) )?((?:[a-z-]+ ){0,2}?[a-z-]+)(?: issue)? (?:is|was|has been) (?:now )?(?:down|broken|offline|unavailable|fixed|resolved|restored|working again|back online)\b/
    );
  if (!named || /^(?:it|this|that|issue|problem|service|system|matter)$/.test(named[1]))
    return undefined;
  return named[1];
}

// Attach a recovery to its named subject or the preceding incident. Keep a
// standalone resolution intact so that it can still receive a resolved verdict.
function independentRecoveries(doc, original, profile) {
  if (!RESOLVED_RE.test(doc.text)) return [];
  const mentions = detectSystems(original, profile).mentions;
  const disclosures = exposureHits(doc);
  const safeguarding = safeguardingHits(doc);
  const signals = [
    ...symptomHits(doc, mentions).filter((h) => h.entry.severity > 0),
    ...disclosures,
    ...safeguarding
  ];
  /** @type {Array<{clause:{start:number,end:number,text:string},topic:string|RegExp|undefined,active:boolean,resolved:boolean}>} */
  const reports = [];
  for (const clause of doc.clauses) {
    // Commas and "and" can join unrelated status updates on one line.
    const segments = RESOLVED_RE.test(clause.text)
      ? clause.text.split(/,\s+|\s+and\s+(?!running\b)/)
      : [clause.text];
    let offset = clause.start;
    for (const text of segments) {
      const start = doc.text.indexOf(text, offset);
      const end = start + text.length;
      offset = end;
      const within = (hit) => hit.start >= start && hit.start < end;
      const topic = safeguarding.some(within)
        ? SAFEGUARDING
        : disclosures.some(within)
          ? PRIVACY
          : mentions.find(within)?.id ||
            TOPICS.find((re) => re.test(original.text.slice(start, end))) ||
            subject(text);
      reports.push({
        clause: { start, end, text },
        topic,
        active: signals.some(within),
        resolved: RESOLVED_RE.test(text) && !REOPENED_RE.test(text)
      });
    }
  }
  const closed = new Set();
  for (const [i, report] of reports.entries()) {
    if (!report.resolved) continue;
    closed.add(report);
    // A service returning online does not establish that access was revoked.
    // Only an explicit privacy resolution can close a disclosure.
    const topic = report.topic || reports[i - 1]?.topic;
    for (let j = i - 1; j >= 0; j--) {
      const previous = reports[j];
      if (
        (previous.topic === PRIVACY || previous.topic === SAFEGUARDING) &&
        report.topic !== previous.topic
      )
        continue;
      if (topic && previous.topic === topic) closed.add(previous);
      else if (!topic && previous.active) {
        closed.add(previous);
        break;
      }
    }
  }
  if (!reports.some((r) => r.active && !closed.has(r))) return [];
  return [...closed]
    .filter((r) => r.clause.text.trim())
    .map((r) => ({ ...r.clause, temporal: 'resolved' }));
}

export function isolateCurrentEvidence(original, profile = deploymentProfile) {
  const excluded = [];
  const scenarios = examples(original.text);
  let instructional = scenarios.some((s) => s.instructional);
  let doc = mask(original, scenarios, excluded);
  const contextual = background(doc);
  doc = mask(doc, contextual, excluded);
  // Retain the service-management request when the outage itself is conditional.
  if (
    contextual.some((s) => s.temporal === 'hypothetical') &&
    /\b(?:which (?:paper )?form|who updates|what is the procedure|where is the guide)\b/.test(
      doc.text
    )
  )
    instructional = true;
  doc = mask(doc, independentRecoveries(doc, original, profile), excluded);
  return { doc, excluded, instructional };
}
