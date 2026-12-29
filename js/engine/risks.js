/**
 * Critical risk detection.
 *
 * Risks are *modifiers*: they can raise impact or urgency before the matrix is
 * applied, but they never map straight to a priority. "This system contains
 * PII" is not an incident; "parent details are visible to another parent" is.
 */
import { scan, scanPositive, firstMatch, isNegated } from './negation.js';
import {
  PAYROLL_FAILURE_PHRASES,
  PAYROLL_SUCCESS_PHRASES,
  RISK_DEFINITIONS,
  RISK_MODIFIERS
} from '../data/phrases.js';

export const RISK_KEYS = RISK_DEFINITIONS.map((r) => r.key);

export const RISK_LABELS = RISK_DEFINITIONS.reduce((acc, r) => {
  acc[r.key] = r.label;
  return acc;
}, {});

/** @returns {Record<string, boolean>} */
export function emptyRisks() {
  return RISK_KEYS.reduce((acc, key) => {
    acc[key] = false;
    return acc;
  }, {});
}

/** Run a modifier pattern list, honouring negation and the access guard. */
function matchModifier(doc, patterns) {
  const hit = firstMatch(
    doc,
    patterns,
    (d, start, end) => isNegated(d, start, end) || accessIsNegated(d, start)
  );
  return hit ? { quote: hit.quote, index: hit.start } : null;
}

// Keep all potential disclosures, including those described across sentences,
// so a separate service recovery cannot suppress their assessment.
export function exposureHits(doc) {
  return scan(doc, [{ m: RISK_MODIFIERS.exposureActive }]).filter(
    (hit) => !hit.negated && !accessIsNegated(doc, hit.start)
  );
}

export function safeguardingHits(doc) {
  const hits = scanPositive(doc, [{ m: RISK_MODIFIERS.immediateSafeguarding }]);
  // A collection restriction alone is context. Look for a live handover,
  // excluding a cancelled or hypothetical release.
  const restrictions = scanPositive(doc, [
    {
      m: [
        /\b(?:has (?:a )?no[- ]contact order|barred by (?:a )?court order)\b/,
        /\b(?:court order|parenting order) (?:says|states) (?:dad|mum|mom|father|mother|the parent) (?:must not|can not|is not allowed to) (?:collect|pick up)\b/,
        /\b(?:court order|parenting order) (?:bars|prohibits|prevents) [^.;!?]{1,60}\b(?:collecting|collect|picking up|contact)\b/
      ]
    }
  ]);
  if (restrictions.length) {
    const releases = scanPositive(doc, [
      {
        m: [
          /\b(?:handing (?:the )?(?:child|toddler|pupil) to (?:that|the) (?:adult|parent|guardian)|about to (?:send (?:the )?(?:child|pupil) out to (?:him|her|them)|release|hand over|let (?:him|her|the child) go with (?:him|her|them))|collecting (?:him|her|the child) now)\b/
        ]
      }
    ]);
    for (const release of releases) {
      const before = doc.text.slice(doc.clauses[release.clauseIndex].start, release.start);
      const recipient = doc.text.slice(release.end, release.end + 70);
      if (
        /^[^.;!?]{0,24}\bto (?:his |her |the |an? )?(?:other|different|authorised|approved) (?:parent|guardian|mother|father|adult)\b/.test(
          recipient
        )
      )
        continue;
      if (/\b(?:if|would|might|never|not)\b[^.;!?]{0,50}$/.test(before)) continue;
      if (
        restrictions.some(
          (r) =>
            r.end <= release.start &&
            release.start - r.end <= 240 &&
            !/\b(?:lifted|cancelled|revoked|different child|different parent|expired yesterday)\b/.test(
              doc.text.slice(r.end, release.start)
            ) &&
            /\b(?:still (?:has|lists|shows)[^.;!?]{0,35}approved|waiting outside|at (?:the )?(?:gate|office|reception|classroom door)(?: now)?|still authorised)\b/.test(
              doc.text.slice(r.end, release.start)
            )
        )
      )
        hits.push(release);
    }
  }
  return hits;
}

// The generic negation linker deliberately does not treat "one" as a linker:
// "no one can work" must not cancel every later phrase in a clause. Modifiers
// that describe access/exposure need this narrower guard for constructions such
// as "no one can access another family's record".
function accessIsNegated(doc, start) {
  const clause = doc.clauses.find((candidate) => start >= candidate.start && start < candidate.end);
  const before = clause ? doc.text.slice(clause.start, start) : doc.text.slice(0, start);
  return /\b(?:no one|nobody|not anyone|no user|no users)\b[^.;!?]{0,70}\b(?:can|could|is|are|able to|exposed|visible|accessible|has been shown|have been shown|has been given|have been given)\b[^.;!?]{0,30}$/i.test(
    before
  );
}

/**
 * @param {ReturnType<typeof import("./negation.js").createDocument>} doc
 * @param {Record<string, any>} context  { symptom, scope }
 * @returns {any}
 */
export function detectRisks(doc, context = {}) {
  const symptom = context.symptom || { hasFailure: false, isDataIssue: false };
  const risks = emptyRisks();
  const evidence = [];
  const dismissed = [];
  let safetyContextOnly = true;

  // Scan each family separately. A longest-match pass across every family
  // would allow a long data-integrity phrase to hide an overlapping payroll
  // or financial signal such as \"wrong payment amount\".
  for (const definition of RISK_DEFINITIONS) {
    const entries = [{ m: definition.m, v: definition.key, label: definition.label }];
    for (const hit of scan(doc, entries)) {
      if (
        hit.quote === 'receipt' &&
        /\b(?:exam|submission|submit|assignment)\b/.test(doc.text) &&
        !/\b(?:payment|invoice|fee|paid)\b/.test(doc.text)
      )
        continue;
      // A staff role or an explicitly healthy service is not a payroll incident.
      if (
        definition.key === 'payroll' &&
        /^\s+(?:(?:officer|manager|administrator|clerk)(?:'s)?\b|is (?:working (?:normally|perfectly|fine)|operating normally)\b)/.test(
          doc.text.slice(hit.end)
        )
      ) {
        dismissed.push({
          quote: hit.quote,
          meaning: 'Payroll mentioned as a role or healthy service'
        });
        continue;
      }
      if (hit.negated || accessIsNegated(doc, hit.start)) {
        dismissed.push({ quote: hit.quote, meaning: hit.entry.label + ' explicitly ruled out' });
        continue;
      }
      // Administrative paperwork can concern a trip without indicating
      // that safety-critical information is missing. A separate hazard wins.
      if (
        definition.key === 'safety' &&
        !(
          /^(?:excursion|school camp)$/.test(hit.quote) &&
          /^\s+(?:permission|consent) (?:slips?|forms?)\b/.test(doc.text.slice(hit.end)) &&
          /\b(?:print|photocopy) (?:the |our )?$/.test(doc.text.slice(0, hit.start))
        )
      )
        safetyContextOnly = false;
      if (!risks[hit.entry.v]) {
        risks[hit.entry.v] = true;
        evidence.push({
          quote: hit.quote,
          meaning: hit.entry.label + ' risk referenced',
          source: 'risk',
          key: hit.entry.v
        });
      }
    }
  }

  // Keep payroll terminology available to the domain classifier, but do not
  // turn an explicitly successful pay outcome into an active risk flag.
  const successfulPayroll = scanPositive(doc, [
    {
      m: PAYROLL_SUCCESS_PHRASES,
      v: 'payroll-success',
      label: 'Payroll success'
    }
  ]);
  const payrollFailureEvidence = scanPositive(doc, [
    {
      m: PAYROLL_FAILURE_PHRASES,
      v: 'payroll-failure',
      label: 'Payroll failure'
    }
  ]);
  const hasPayrollFailureEvidence =
    payrollFailureEvidence.length > 0 || Boolean(matchModifier(doc, RISK_MODIFIERS.unpaidRisk));
  if (successfulPayroll.length && !hasPayrollFailureEvidence) {
    risks.payroll = false;
    for (let i = evidence.length - 1; i >= 0; i -= 1) {
      if (evidence[i].key === 'payroll') evidence.splice(i, 1);
    }
    dismissed.push({
      quote: successfulPayroll[0].quote,
      meaning: 'Payroll harm explicitly ruled out'
    });
  }

  // A shared integration is only a *risk* when something has actually failed.
  // Clear the evidence too, or the card cites a flag it is not raising.
  if (risks.criticalIntegration && !symptom.hasFailure) {
    risks.criticalIntegration = false;
    for (let i = evidence.length - 1; i >= 0; i -= 1) {
      if (evidence[i].key === 'criticalIntegration') evidence.splice(i, 1);
    }
  }

  const modifiers = { safetyContextOnly: Boolean(risks.safety && safetyContextOnly) };
  for (const [key, patterns] of Object.entries(RISK_MODIFIERS)) {
    const found =
      key === 'immediateSafeguarding' ? safeguardingHits(doc)[0] : matchModifier(doc, patterns);
    modifiers[key] = Boolean(found);
    if (found) {
      evidence.push({
        quote: found.quote,
        meaning: MODIFIER_MEANINGS[key] || key,
        source: 'risk-modifier',
        key
      });
    }
  }

  // Someone seeing another family's information, or a record attached to the
  // wrong person, *is* a personal-information concern even when the ticket
  // never uses the word "privacy".
  if ((modifiers.crossPersonVisibility || modifiers.crossPersonLink) && !risks.privacy) {
    risks.privacy = true;
    evidence.push({
      quote: 'wrong person',
      meaning: modifiers.crossPersonVisibility
        ? 'Personal information may be visible to the wrong person'
        : 'A record appears to be attached to the wrong person',
      source: 'risk',
      key: 'privacy'
    });
  }

  // Keep the ungated flags so the analyzer can re-gate them after the user
  // manually ticks or clears a risk in the refinement panel.
  const rawModifiers = { ...modifiers };

  // Constrain modifiers to the risks they qualify.
  modifiers.unpaidRisk = modifiers.unpaidRisk && (risks.payroll || risks.financial);
  modifiers.exposureActive = modifiers.exposureActive && (risks.privacy || risks.security);
  modifiers.propagating = modifiers.propagating && risks.dataIntegrity;
  modifiers.decisionRisk = modifiers.decisionRisk && (symptom.isDataIssue || risks.dataIntegrity);
  modifiers.immediateSafeguarding = modifiers.immediateSafeguarding && risks.safeguarding;

  return {
    risks,
    modifiers,
    rawModifiers,
    dismissed,
    evidence: evidence.filter((e) => e.source !== 'risk-modifier' || modifiers[e.key])
  };
}

const MODIFIER_MEANINGS = {
  externalMisuse: 'messages are being sent to other people',
  repeatedDamage: 'successive runs are damaging additional records',
  evacuation: 'an evacuation or fire alarm is active',
  unpaidRisk: 'people may not be paid',
  exposureActive: 'information is actively exposed',
  activeIntrusion: 'someone else is using the account',
  crossPersonVisibility: "someone can see another person's information",
  crossPersonLink: 'a record is attached to the wrong person',
  propagating: 'incorrect data appears to be spreading',
  decisionRisk: 'data may be used to make a decision',
  immediateSafeguarding: 'immediate safeguarding concern',
  systemicJobs: 'system-wide processing has stopped'
};

export { MODIFIER_MEANINGS };
