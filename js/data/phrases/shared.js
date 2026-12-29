/**
 * Phrase matchers shared by more than one facet dictionary.
 *
 * One wording can feed several questions — a skipped-record import is both an
 * I3 data-integrity risk and U8 active harm, and its bounded form feeds I4
 * containment — so the matcher lives here and is imported where it is used.
 */

export const EMPTY_VIEW = /\bempty\s+(?:view|views|page|pages|report|reports|list|lists)\b/;

export const IMPORT_SKIPPED_RECORDS =
  /\b(?:import|sync|synchroni[sz]ation|job|batch|export|migration|extract)\b[^.;!?]{0,24}\bskipped\b[^.;!?]{0,32}\b(?:records?|rows?|pupils?|students?|entries|items|timesheets?|invoices?|documents?|forms?)\b/;

export const IMPORT_SKIPPED_BOUNDED =
  /\b(?:import|sync|synchroni[sz]ation|job|batch|export|migration|extract)\b[^.;!?]{0,24}\bskipped\b[^.;!?]{0,40}\b(?:in|from)\s+one\s+(?:year group|class|cohort|campus|school)\b/;

export const STILL_BEING_WRITTEN =
  /\bstill being (?:copied|written|created|generated|updated|synced|synchronised|sent|pushed)\b/;

export const BAD_MAPPING = /\bbad\b[^.;!?]{0,24}\b(?:mapping|mappings|timetable|data|records?)\b/;

export const STALE_DISPLAY =
  /\b(?:board|display|screen|page|dashboard|register|report)\b[^.;!?]{0,32}\b(?:showing|shows|displays?|displaying|listing|lists?)\b[^.;!?]{0,24}\b(?:yesterday's|old|stale|outdated|previous|last week's)\b/;

export const IMPORT_OMITTED_RECORDS =
  /\b(?:import|sync|synchroni[sz]ation|job|batch|export|extract|migration)\b[^.;!?]{0,24}\b(?:drops?|dropped|omits?|omitted|leaves out|left out)\b[^.;!?]{0,32}\b(?:records?|rows?|entries|routes?|classes|items?|pupils?|students?|timesheets?|invoices?|documents?|forms?)\b/;

export const SUBMISSION_LOOP =
  /\b(?:hit|click|press) submit\b[^.;!?]{0,70}\b(?:same page|back to the start|nothing happens)\b[. ,]+(?:zero|no|0) (?:scripts|submissions|answers|papers) (?:were )?received\b/;
export const IRREPLACEABLE_LOSS =
  /\b(?:we (?:are losing|lose)|losing) (?:irreplaceable|unrecoverable) (?:data|readings|measurements)\b/;

// These patterns describe an event, rather than a risk category alone.
export const ACCOUNT_INTRUSION =
  /\b(?:someone else|an attacker|an intruder|an unauthorised (?:user|person)) is (?:still )?(?:using|logged (?:in to|into)|sending (?:emails?|messages?) from) (?:my|our|a|the) (?:staff |school |university |email |admin )?account\b/;
export const UNSAFE_PICKUP =
  /\b(?:an? )?(?:unauthorised|barred|restricted) (?:person|adult|parent|guardian) is (?:currently )?(?:collecting|picking up|about to collect) (?:a |the )?(?:child|student|pupil) (?:right )?now\b/;
export const COHORT_BLOCKED =
  /\b(?:not (?:a single|one)|no) (?:candidate|student|pupil|learner) can (?:submit|upload|log in|access|start|finish)\b/;
export const PUBLIC_ACCESS =
  /\banyone (?:with (?:the|a) link )?can (?:read|see|open|view|download) (?:the )?(?:allergy notes|medical register|student health records|participant diagnoses)\b/;
export const PEER_ACCESS =
  /\b(?:students?|pupils?|learners?|parents?|guardians?|i) can (?:still )?(?:see|read|view|open|download|access) (?:each other'?s|one another'?s|other (?:students|pupils|children)'?s?|another (?:student|child|pupil)'s) (?:private |confidential )?(?:grades?|marks?|results?|academic transcripts?|reports?|counselling notes|medical records?|health records?|disability records?|financial records?)\b/;
export const CONNECTION_LOSS =
  /\b(?:(?:has |have )?lost (?:its |their |our )?|(?:has |have )?no )(?:internet|network|wi-fi|wifi) (?:access|connectivity|connection)\b/;

// Require an access event and a private payload, not a device name alone.
export const UNINTENDED_ACCESS = [
  /\b(?:i|we) (?:get|got|see|saw|can see) (?:the )?(?:last|previous|another) (?:user|kid|student|pupil|person)'s (?:counselling notes|health records?|grades|personal details|transcript)\b/,
  /\b(?:next|another) (?:user|student|pupil|person) (?:hit back and |logged in and )?(?:got|saw|can see|opened) my (?:visa|passport|medical|health|bank|tax|disability) (?:scan|number|records?|details|documents?)\b/,
  /\b(?:i|we) (?:get|see|can see) (?:the whole of|all of|everyone in) [^.;!?]{1,48}\b(?:home addresses|medical details|birth dates|phone numbers)\b/,
  /\b(?:tab|page|sheet) \w+ (?:has|shows|lists) (?:the )?(?:marks|grades|results) and (?:student numbers|names|addresses) of (?:all|every) [^.;!?]{1,45}\b(?:my course|my class|my year)\b/
];

// A repeated process and additional damaged records establish ongoing spread.
export const REPEATED_DAMAGE =
  /\b(?:each (?:minute|hour|retry|run)|every (?:minute|hour|time (?:the )?[^.;!?]{0,35}(?:runs|retries|syncs)))[, ]+another (?:\w+ ){0,4}(?:class|students?|pupils?|records?|accounts?) (?:gets?|are|is) (?:marked absent|withdrawn|deleted|overwritten|disabled|corrupted)\b/;
export const LIVE_EVACUATION =
  /\b(?:evacuation (?:underway|in progress)|(?:all )?(?:campuses|schools|buildings) evacuated|real fire alarm)\b/;
export const MAIL_ABUSE =
  /\b(?:someone(?: else)?|an intruder|an attacker) is (?:still )?sending (?:links|messages|emails|invoices) (?:to [^.;!?]{1,32} )?from (?:my|our) (?:\w+ ){0,2}(?:mailbox|email account)\b/;
