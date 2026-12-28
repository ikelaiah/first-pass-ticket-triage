// Different rules can ask about the same fact in different words.
const clarificationFacts = {
  'NA-CLARIFY-CURRENT': 'current',
  'NA-CLARIFY-DEADLINE': 'driver',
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
  const ranked = result.followUpQuestionMeta || [];
  const next = result.nextAction;
  // Promote the immediate blocker, keeping the requester-friendly wording.
  for (const text of next?.clarificationQuestions || []) {
    const fact = clarificationFacts[next.ruleId];
    const match = ranked.find((m) => m.text === text || (fact && m.fact === fact));
    add(match?.text || text, 'diagnostic', match?.fact || fact);
  }
  for (const text of result.followUpQuestions || []) {
    const meta = ranked.find((item) => item.text === text);
    add(text, meta?.kind || 'confidence', meta?.fact);
  }
  return questions.slice(0, 6);
}
