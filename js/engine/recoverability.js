/**
 * Recoverability evidence for data-loss policy decisions.
 *
 * This is intentionally a small evidence adapter, not a general language
 * model: only explicit recovery/no-recovery statements are trusted.
 */
import { IRREPLACEABLE_LOSS } from '../data/phrases/shared.js';
const UNRECOVERABLE = [
  IRREPLACEABLE_LOSS,
  /\bpermanently\s+(?:deleted|lost|wiped)\b/i,
  /\b(?:can not|cannot|will not|won't)\s+be\s+recovered\b/i,
  /\bno\s+(?:usable\s+)?(?:backup|restore point)\b(?! (?:(?:is )?available|(?:internet |network )?connection|network|internet|link|device|printer|route|generator|power|site|service|login)\b)/i,
  /\b(?:backup|snapshot|restore point)\b[^.;!?]{0,48}\b(?:unusable|not usable|corrupt|failed)\b/i,
  /\b(?:irretrievable|unrecoverable|lost forever)\b/i,
  /\b(?:can not|cannot|will not)\s+be\s+restored\b/i,
  /\bno\s+surviving\s+copy\b/i
];

const RECOVERABLE = [
  /\bcan\s+be\s+rebuilt\b/i,
  /\b(?:rebuilt|recreated|reconstructed)\b[^.;!?]{0,45}\b(?:backup|snapshot|export)\b/i,
  /\bcan\s+be\s+restored\b/i,
  /\brecoverable\b/i,
  /\b(?:restore|restored)\b[^.;!?]{0,45}\bbackup\b/i,
  /(?<!\bno )(?<!\bno usable )\bbackup\s+(?:exists|is available|is usable)\b/i,
  /\bfrom\s+(?:last|a|the)\s+[^.;!?]{0,25}\bbackup\b/i,
  /\b(?:recycle bin|snapshot)\b/i
];

function firstMatch(text, patterns) {
  for (const pattern of patterns) {
    const match = String(text).match(pattern);
    if (match) return match[0].trim();
  }
  return null;
}

/** @returns {{ value: 'recoverable'|'unrecoverable'|'unknown', quote: string|null, evidence: object[] }} */
export function detectRecoverability(doc) {
  const unrecoverable = firstMatch(doc?.text, UNRECOVERABLE);
  if (unrecoverable) {
    return {
      value: 'unrecoverable',
      quote: unrecoverable,
      evidence: [
        {
          quote: unrecoverable,
          meaning: 'data is explicitly not recoverable',
          source: 'recoverability'
        }
      ]
    };
  }
  const recoverable = firstMatch(doc?.text, RECOVERABLE);
  if (recoverable) {
    return {
      value: 'recoverable',
      quote: recoverable,
      evidence: [
        {
          quote: recoverable,
          meaning: 'a recovery path is explicitly available',
          source: 'recoverability'
        }
      ]
    };
  }
  return { value: 'unknown', quote: null, evidence: [] };
}

export default detectRecoverability;
