import { el } from './dom.js';
import { button, field, select, download, tool } from './tools.js';

import { decisions } from '../evaluation.js';
const reasons = [
  'Scope',
  'Business consequence',
  'Timing',
  'Workaround',
  'Risk',
  'Local policy',
  'Missing context',
  'Other'
];
export function reviewRecord(result, level, decision, reason) {
  const suggested = result.suggestedPriority || 'Unassessed';
  if (
    !decisions.includes(decision) ||
    !decisions.includes(suggested) ||
    !['secondary', 'tertiary'].includes(level)
  )
    throw new Error('Choose a valid decision.');
  const changed = decision !== suggested;
  if (changed && !reasons.includes(reason)) throw new Error('Choose a reason for the correction.');
  return { level, suggested, decision, reason: changed ? reason : 'Agreed' };
}

export function initReviews(host) {
  const records = [];
  let saved = null;
  let save = null;
  const list = el('ol'),
    status = el('p', { role: 'status' }),
    entry = el('div');
  const exportBtn = button('Export reviews', () => download('reviews.json', records));
  const clear = button('Clear reviews', () => {
    if (!window.confirm('Delete all reviews in this tab?')) return;
    records.length = 0;
    refresh();
    status.textContent = 'Reviews cleared.';
    summary.focus();
  });
  const panel = tool('Decision reviews', [
    el(
      'p',
      { class: 'hint' },
      'Log agreement or a correction for the displayed suggestion. Use Refine to change the assessment itself. Reviews exclude ticket text and expire on reload.'
    ),
    entry,
    status,
    list,
    el('div', { class: 'actions' }, [exportBtn, clear])
  ]);
  panel.id = 'reviews-panel';
  const summary = panel.querySelector('summary');
  host.append(panel);
  function refresh() {
    if (saved && !records.includes(saved)) {
      saved = null;
      save.textContent = 'Save review';
    }
    const changes = records.filter((r) => r.decision !== r.suggested).length;
    summary.textContent =
      'Decision reviews · ' + records.length + ' saved, ' + changes + ' corrected';
    list.replaceChildren(
      ...records.map((r, i) =>
        el('li', {}, [
          r.level + ' · ' + r.suggested + ' → ' + r.decision + ' · ' + r.reason + ' ',
          button('Delete review ' + (i + 1), () => {
            records.splice(i, 1);
            refresh();
            status.textContent = 'Review deleted.';
            summary.focus();
          })
        ])
      )
    );
    exportBtn.disabled = clear.disabled = !records.length;
  }
  refresh();
  return (result, level) => {
    entry.replaceChildren();
    status.textContent = '';
    host.hidden = !result && !records.length;
    if (!result) return;
    const suggested = result.suggestedPriority || 'Unassessed';
    const choices = select(
      decisions.map((v) => [v, v]),
      suggested
    );
    const reason = select([['', 'Select reason'], ...reasons.map((v) => [v, v])]);
    reason.disabled = true;
    saved = null;
    status.id = 'review-status';
    reason.setAttribute('aria-describedby', status.id);
    save = button('Save review', () => {
      try {
        const record = reviewRecord(result, level, choices.value, reason.value);
        const index = records.indexOf(saved);
        if (index === -1) records.push(record);
        else records[index] = record;
        saved = record;
        refresh();
        save.textContent = 'Update review';
        status.textContent = 'Saved in this tab. ' + suggested + ' → ' + record.decision + '.';
      } catch (error) {
        status.textContent = error.message;
        reason.setAttribute('aria-invalid', 'true');
        reason.focus();
      }
    });
    reason.onchange = () => reason.removeAttribute('aria-invalid');
    choices.onchange = () => {
      reason.removeAttribute('aria-invalid');
      reason.disabled = choices.value === suggested;
      status.textContent = '';
    };
    entry.append(
      el('p', {}, 'Displayed suggestion · ' + suggested),
      el('div', { class: 'tool-grid' }, [
        field('Reviewed decision', choices),
        field('Correction reason', reason)
      ]),
      save
    );
  };
}
