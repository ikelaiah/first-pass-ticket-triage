/**
 * Input relevance boundary.
 *
 * Scope, time words and requester-declared priority are deliberately *not*
 * support signals, so "all users, P1, fix now" cannot manufacture an IT
 * incident. At least one recognised signal — a configured system, a technical
 * symptom, or a critical risk — must be present.
 */
import { SEVERITY } from './symptom.js';

/** @returns {{ inScope: boolean, signals: string[] }} */
export function assessInputRelevance({
  text = '',
  systemResult,
  symptom,
  risks,
  serviceManagementSignal
}) {
  const signals = [];
  if (
    /\b(?:migration of [^.;!?]{1,60} to (?:a |the )?(?:shared )?(?:learning platform|lms|portal)|(?:portal|app|website) (?:button|label|footer|heading))\b/.test(
      text
    )
  )
    signals.push('application-change');
  if (systemResult.primary) signals.push('system');
  if (symptom.severity > SEVERITY.NONE) signals.push('symptom');
  if (Object.values(risks).some(Boolean)) signals.push('risk');
  if (serviceManagementSignal) signals.push('service-management');
  return { inScope: signals.length > 0, signals };
}

export default assessInputRelevance;
