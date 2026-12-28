// Different rules can ask about the same fact in different words.
const clarificationFacts = {
  'NA-CLARIFY-UNASSESSED': 'system',
  'NA-CLARIFY-HARM-TIMING': 'harm',
  'NA-CLARIFY-CONSEQUENCE': 'consequence',
  'NA-CLARIFY-WORKAROUND': 'workaround',
  'NA-CLARIFY-CONTAINMENT': 'contained'
};

export function askQuestions(result) {
  const questions = [];
  const seen = new Set();
  function add(text, kind, fact) {
    const key = fact || text;
    if (!text || seen.has(key)) return;
    seen.add(key);
    questions.push({ text, kind, fact });
  }
  for (const text of result.followUpQuestions || []) {
    const meta = result.followUpQuestionMeta?.find((item) => item.text === text);
    add(text, meta?.kind || 'confidence', meta?.fact);
  }
  const next = result.nextAction;
  for (const text of next?.clarificationQuestions || []) {
    add(text, 'diagnostic', clarificationFacts[next.ruleId]);
  }
  return questions;
}
