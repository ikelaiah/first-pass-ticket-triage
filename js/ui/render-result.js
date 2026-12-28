/**
 * Result card rendering.
 *
 * This module composes the card from the focused render modules in ./render/.
 * The explanation is the product: every card shows the evidence, the two matrix
 * inputs it produced, and the matrix step itself.
 */
import { el, replace } from './dom.js';
import { copyButton } from './clipboard.js';
import {
  priorityDefinition,
  MATRIX,
  IMPACT_ORDER,
  URGENCY_ORDER
} from '../engine/priority-matrix.js';
import { deploymentProfile } from '../deployment.js';
import { panel } from './render/panel.js';
import { askQuestions } from './questions.js';
import { askSection, jumpNav, jumpButton } from './render/ask.js';
import { miniMatrix, heroLevels, factChips, refinedLine } from './render/banner.js';
import {
  chainSection,
  reasoningSection,
  riskSection,
  confidenceSection,
  missingSection
} from './render/chain.js';
import { eightQuestionsPanel } from './render/eight-questions.js';
import { nextActionSection, handoffSection, replySection } from './render/projections.js';

/** Short sentence announced to assistive technology. */
export function statusSentence(result) {
  if (!result || result.empty) return 'No ticket text to analyse.';
  const count = askQuestions(result).length;
  const followUps = count
    ? ' ' + count + ' follow-up ' + (count === 1 ? 'question' : 'questions') + ' suggested.'
    : '';
  const actionable = result.assessmentStatus === 'assessed' && Boolean(result.suggestedPriority);
  if (!actionable)
    return 'Unassessed. More information needed before assigning a priority.' + followUps;
  const def = priorityDefinition(result.suggestedPriority);
  return (
    'Suggested priority ' +
    result.suggestedPriority +
    ', ' +
    def.name +
    '. ' +
    result.impactLabel +
    ' impact, ' +
    result.urgencyLabel +
    ' urgency. ' +
    'Assessment confidence: ' +
    result.confidenceLabel +
    '. Evidence score: ' +
    result.confidence +
    ' out of 100 (heuristic).' +
    followUps
  );
}

/**
 * Render the result card into `container`.
 * @param {HTMLElement} container
 * @param {any} result
 * @param {any} options { refined: boolean }
 */
export function renderResult(container, result, options = {}) {
  if (!result || result.empty) {
    replace(
      container,
      el('div', { class: 'card empty-state' }, [
        el('div', { class: 'empty-copy' }, [
          el('h2', {}, 'How this works'),
          el(
            'p',
            {},
            'Paste a ticket, email or work request above and select "Analyse Priority". ' +
              'Analysis runs in this tab.'
          ),
          el('ol', { class: 'empty-steps' }, [
            el(
              'li',
              {},
              'Evidence is read from the wording — scope, deadline, workaround, symptom.'
            ),
            el('li', {}, 'That evidence produces an Impact and an Urgency.'),
            el('li', {}, 'The matrix turns those two into P1–P4. Nothing else decides it.'),
            el('li', {}, 'Any unknown that could change the priority becomes a question to ask.')
          ]),
          el('p', {}, [
            el(
              'a',
              {
                href: 'https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/PRIORITY-FRAMEWORK.md',
                target: '_blank',
                rel: 'noopener'
              },
              'Read the framework'
            ),
            ' · ',
            el(
              'a',
              {
                href: 'https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/docs/user-guide.md',
                target: '_blank',
                rel: 'noopener'
              },
              'User guide'
            )
          ]),
          el('p', { class: 'muted' }, deploymentProfile.disclaimer)
        ]),
        el('div', { class: 'empty-matrix' }, [
          el(
            'div',
            { class: 'mini-grid mini-grid-legend', 'aria-hidden': 'true' },
            URGENCY_ORDER.flatMap((urgency) =>
              IMPACT_ORDER.map((impact) =>
                el(
                  'span',
                  { class: 'mini-cell is-legend priority-' + MATRIX[urgency][impact] },
                  MATRIX[urgency][impact]
                )
              )
            )
          ),
          el('span', { class: 'mini-caption', 'aria-hidden': 'true' }, 'urgency ↓ / impact →')
        ])
      ])
    );
    return;
  }

  const assessed = result.assessmentStatus === 'assessed' && Boolean(result.suggestedPriority);
  const displayPriority = assessed ? result.suggestedPriority : null;
  const def = displayPriority
    ? priorityDefinition(displayPriority)
    : { name: 'Unassessed', headline: 'More information needed before assigning a priority' };

  const audit = eightQuestionsPanel(result);
  const unknown = audit.querySelectorAll('.facet--unknown').length;
  const expanded = new Set(
    Array.from(container.querySelectorAll('details[open]'), (node) => node.id)
  );
  function disclosure(id, title, ...content) {
    return el('details', { class: 'panel supporting', id, open: expanded.has(id) }, [
      el('summary', {}, title),
      ...content
    ]);
  }

  const banner = el(
    'div',
    {
      id: 'verdict',
      class: 'banner ' + (displayPriority ? 'priority-' + displayPriority : 'priority-unassessed')
    },
    [
      el('div', { class: 'banner-main' }, [
        el('p', { class: 'banner-eyebrow' }, [
          displayPriority ? 'Suggested priority' : 'Assessment status',
          el('span', { class: 'refined-tag' }, options.refined ? 'manually refined' : 'automatic')
        ]),
        displayPriority
          ? el('p', { class: 'banner-priority' }, [
              el('span', { class: 'banner-code' }, displayPriority),
              el('span', { class: 'banner-sep', 'aria-hidden': 'true' }, ' — '),
              el('span', { class: 'banner-name' }, def.name)
            ])
          : el('p', { class: 'banner-priority' }, [el('span', { class: 'banner-name' }, def.name)]),
        el('p', { class: 'banner-headline' }, def.headline),
        result.nextAction
          ? el('p', { class: 'verdict-action' }, [
              el('strong', {}, 'Next step: ' + result.nextAction.action + '. '),
              result.nextAction.action === 'clarify' && result.nextAction.blockers?.length
                ? result.nextAction.blockers[0] + ' Confirm this before intervening.'
                : result.nextAction.reason
            ])
          : null,
        assessed ? heroLevels(result) : null,
        assessed
          ? el('p', { class: 'confidence-note' }, [
              el('strong', {}, 'Evidence quality · '),
              result.conflicts[0] ||
                result.confidenceFactors.find((f) => f.points < 0)?.reason ||
                'The main evidence checks are complete',
              ' · ' + unknown + ' of 8 checks unknown. ',
              jumpButton('confidence', 'How confidence was calculated')
            ])
          : null,
        refinedLine(result)
      ]),
      assessed ? el('div', { class: 'banner-side' }, miniMatrix(result)) : null
    ]
  );

  replace(
    container,
    el('div', { class: 'result' }, [
      banner,
      jumpNav(result),
      askSection(result),
      nextActionSection(result),
      panel('Triage Handoff', handoffSection(result), 'panel-handoff', 'handoff'),
      panel('Suggested reply (draft)', replySection(result), 'panel-reply', 'reply'),
      assessed
        ? disclosure(
            'why',
            'Why ' + displayPriority + '?',
            result.justification
              ? el('div', { class: 'justification-line' }, [
                  el('span', { class: 'justification-text' }, result.justification),
                  copyButton(result.justification, 'Copy', {
                    class: 'justification-copy',
                    ariaLabel: 'Copy justification',
                    announce: 'Justification'
                  })
                ])
              : null,
            chainSection(result)
          )
        : null,
      disclosure('eight', '8 Questions — Impact vs Urgency', audit),
      disclosure(
        'details',
        'Assessment details',
        el('div', { class: 'result-grid' }, [
          el('div', { class: 'result-col' }, [
            panel('Classification', factChips(result), 'panel-facts'),
            assessed
              ? panel(
                  'Assessment confidence',
                  confidenceSection(result),
                  'panel-confidence',
                  'confidence'
                )
              : null,
            panel('Risk flags', riskSection(result))
          ]),
          el('div', { class: 'result-col' }, [
            assessed ? panel('Reasoning', reasoningSection(result)) : null,
            panel('Missing information', missingSection(result), 'panel-missing')
          ])
        ])
      ),
      el('p', { class: 'advisory' }, deploymentProfile.disclaimer)
    ])
  );
}
