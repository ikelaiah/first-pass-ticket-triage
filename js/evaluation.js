import { analyse } from './engine/analyzer.js';
import { institution, bases, today } from './institution.js';

export const decisions = ['P1', 'P2', 'P3', 'P4', 'Unassessed'];
export function validateBatch(batch) {
  if (!Array.isArray(batch) || !batch.length || batch.length > 500)
    throw new Error('Choose a JSON array of 1–500 tickets or saved reviews.');
  const history = Object.hasOwn(batch[0] || {}, 'ticket');
  batch.forEach((r, i) => {
    const valid = r && ['secondary', 'tertiary'].includes(r.level);
    const d = r?.date;
    const historical =
      typeof r?.ticket === 'string' &&
      r.ticket.trim() &&
      r.ticket.length <= 5000 &&
      decisions.includes(r.expected) &&
      (d === undefined ||
        (typeof d === 'string' &&
          /^\d{4}-\d\d-\d\d$/.test(d) &&
          Number.isFinite(Date.parse(d)) &&
          new Date(d).toISOString().slice(0, 10) === d));
    const review =
      r &&
      !Object.hasOwn(r, 'ticket') &&
      decisions.includes(r.decision) &&
      decisions.includes(r.suggested);
    if (!valid || !(history ? historical : review))
      throw new Error(
        'Check row ' +
          (i + 1) +
          '. Use one format per file and valid education levels and decisions.'
      );
  });
  return history;
}
export function scoreRows(rows) {
  const matrix = decisions.map(() => decisions.map(() => 0));
  let correct = 0,
    under = 0,
    over = 0,
    unresolved = 0;
  for (const { expected, suggested } of rows) {
    const i = decisions.indexOf(expected),
      j = decisions.indexOf(suggested);
    matrix[i][j]++;
    if (i === j) correct++;
    else if (i === 4 || j === 4) unresolved++;
    else if (j > i) under++;
    else over++;
  }
  const p1 = matrix[0].reduce((a, b) => a + b, 0);
  return {
    total: rows.length,
    correct,
    agreement: rows.length ? Number(((100 * correct) / rows.length).toFixed(1)) : null,
    under,
    over,
    unresolved,
    p1,
    missedP1: p1 - matrix[0][0],
    matrix
  };
}
export async function evaluate(batch, custom = null, progress = (_done, _total) => true) {
  const history = validateBatch(batch);
  const rows = [];
  const day = today();
  for (const [i, r] of batch.entries()) {
    if (i % 10 === 0) {
      if (!progress(i, batch.length)) return null;
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    rows.push(evaluateRow(r, i, history, custom, day));
  }
  return {
    mode: history ? 'Historical replay' : 'Saved reviews',
    decisions,
    summary: scoreRows(rows),
    byLevel: Object.fromEntries(
      ['secondary', 'tertiary'].map((level) => [
        level,
        scoreRows(rows.filter((r) => r.level === level))
      ])
    ),
    rows
  };
}

export function evaluateRow(r, i, history, custom, day) {
  const local = history && custom?.level === r.level;
  const date = r.date || day;
  const profile = local ? institution(custom, date) : bases[r.level];
  const suggested = history
    ? analyse(r.ticket, {}, profile).suggestedPriority || 'Unassessed'
    : r.suggested;
  return {
    row: i + 1,
    level: r.level,
    expected: history ? r.expected : r.decision,
    suggested,
    ...(history ? { date, custom: local } : {})
  };
}
