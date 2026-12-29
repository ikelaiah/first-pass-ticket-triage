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
