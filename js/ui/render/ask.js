/**
 * "Ask the requester" — the single, prominent place to see and copy the
 * unknowns that could change the priority — and the sticky jump-to index.
 *
 * The ranked follow-up questions and the Safe Next Action clarifications are
 * merged here so the same question is never shown twice.
 */
import { el } from '../dom.js';
import { copyButton } from '../clipboard.js';

import { askQuestions } from '../questions.js';

function goTo(id, prompt = null) {
  if (id === 'confidence')
    /** @type {HTMLDetailsElement} */ (document.getElementById('details')).open = true;
  if (id.startsWith('refine-')) {
    const details = /** @type {HTMLDetailsElement} */ (document.getElementById('refine-details'));
    details.open = true;
  }
  let target =
    id === 'refine-details'
      ? document.querySelector('#refine-details summary')
      : document.getElementById(id);
  if (target instanceof HTMLDetailsElement) {
    target.open = true;
    target = target.querySelector('summary');
  }
  if (!(target instanceof HTMLElement)) return;
  if (prompt && target instanceof HTMLSelectElement) {
    document.getElementById('prompt-' + prompt.fact).textContent =
      prompt.text +
      (prompt.fact === 'consequence'
        ? ' Identify the blocked business process behind the symptom.'
        : '');
  }
  if (!target.matches('select,button,summary')) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  if (target instanceof HTMLTextAreaElement)
    target.setSelectionRange(target.value.length, target.value.length);
  target.scrollIntoView({
    block: id.startsWith('refine-') || id === 'ticket-input' ? 'center' : 'start'
  });
}

export function jumpButton(id, label, prompt = null) {
  return el(
    'button',
    { type: 'button', class: 'link-button', onClick: () => goTo(id, prompt) },
    label
  );
}

function kindLabel(kind) {
  return kind === 'diagnostic'
    ? 'changes what to do next'
    : kind === 'priority'
      ? 'could change priority'
      : 'adds context';
}

export function askSection(result) {
  const questions = askQuestions(result);
  if (!questions.length) return null;
  const asText = questions.map((q, i) => i + 1 + '. ' + q.text).join('\n');
  return el('section', { class: 'panel panel-ask', id: 'ask' }, [
    el('h3', {}, 'Ask the requester'),
    el(
      'p',
      { class: 'hint muted' },
      'Refine known facts or add missing details to the ticket. Editing the text clears refinements.'
    ),
    el(
      'ol',
      { class: 'ask-list' },
      questions.map((q, i) =>
        el('li', {}, [
          el(
            'span',
            { class: 'q-tag q-tag--' + q.kind },
            (i === 0 ? 'Ask first · ' : '') + kindLabel(q.kind)
          ),
          q.text,
          q.fact === 'consequence'
            ? el(
                'small',
                { class: 'analyst-tip' },
                'Analyst tip: identify the blocked business process behind the symptom.'
              )
            : null,
          q.fact && document.getElementById('refine-' + q.fact)
            ? jumpButton(
                'refine-' + q.fact,
                'Refine ' +
                  document
                    .querySelector('label[for="refine-' + q.fact + '"]')
                    .textContent.toLowerCase(),
                q
              )
            : jumpButton('ticket-input', 'Add detail to ticket')
        ])
      )
    ),
    el('div', { class: 'actions' }, [
      copyButton(asText, 'Copy all questions', {
        announce: 'Questions',
        ariaLabel: 'Copy all follow-up questions'
      })
    ])
  ]);
}

/** A sticky, keyboard-friendly index of the result panels. */
export function jumpNav(result) {
  const sections = [
    ['ticket-input', 'Edit ticket'],
    ['verdict', 'Verdict'],
    ...(result.nextAction ? [['next-action', 'Next action']] : []),
    ...(result.suggestedPriority ? [['why', 'Why this priority']] : []),
    ['eight', '8 Questions'],
    ['reply', 'Reply'],
    ['reviews-panel', 'Review decision'],
    ['evaluation-panel', 'Evaluate tickets'],
    ['details', 'Details']
  ];
  const trigger = el('summary', { 'aria-label': 'More result sections' }, 'More');
  const more = el('details', { class: 'more-sections' }, [
    trigger,
    el(
      'div',
      { class: 'more-choices' },
      sections.map(([id, label]) =>
        el(
          'button',
          {
            type: 'button',
            onClick: () => {
              more.open = false;
              goTo(id);
            }
          },
          label
        )
      )
    )
  ]);
  more.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && more.open) {
      event.preventDefault();
      more.open = false;
      trigger.focus();
    }
  });
  more.addEventListener('focusout', (event) => {
    // WebKit can blur the summary without focusing a clicked button.
    // Closing on a null target would discard the pending click.
    if (event.relatedTarget && !more.contains(event.relatedTarget)) more.open = false;
  });
  return el('nav', { class: 'jump-nav', 'aria-label': 'Jump to result section' }, [
    askQuestions(result).length ? jumpButton('ask', 'Ask') : jumpButton('verdict', 'Verdict'),
    jumpButton('refine-details', 'Refine'),
    jumpButton('handoff', 'Handoff'),
    more
  ]);
}
