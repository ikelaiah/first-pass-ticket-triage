import { initReport } from './ui/report.js';
import { initReviews } from './ui/reviews.js';
/**
 * Application wiring.
 *
 * The rules engine lives in js/engine/. This file only moves data between the
 * DOM and `analyse()`. There is no network code here or anywhere else: the
 * ticket text never leaves this page.
 */
import { settings } from './ui/settings.js';
import { defaults, institution, bases, today } from './institution.js';
import { buildHandoffText } from './ui/handoff.js';
import { copyText } from './ui/clipboard.js';
import { analyse as assess } from './engine/analyzer.js';
import { EXAMPLES, UNIVERSITY_EXAMPLES, exampleGroups, exampleById } from './data/examples.js';
import { renderResult, statusSentence } from './ui/render-result.js';
import { renderMatrix, renderDefinitions } from './ui/render-matrix.js';
import { initRefineControls } from './ui/refine-controls.js';
import { deploymentProfile, tertiaryProfile } from './deployment.js';
import { readTicketFromLocation, writeTicketToLocation, tooLongForShare } from './ui/share.js';
import { CLAIMED_URGENCY_PHRASES, BLOCKED_PHRASES } from './data/phrases.js';
import { has, createDocument } from './engine/negation.js';

/** @type {Record<string, any>} */
const dom = {
  input: document.getElementById('ticket-input'),
  analyseBtn: document.getElementById('analyse-btn'),
  shareBtn: document.getElementById('share-btn'),
  clearBtn: document.getElementById('clear-btn'),
  relevanceHint: document.getElementById('relevance-hint'),
  exampleSelect: document.getElementById('example-select'),
  exampleNote: document.getElementById('example-note'),
  exampleNoteWrap: document.querySelector('.example-note-wrap'),
  featured: document.getElementById('featured-examples'),
  themeSelect: document.getElementById('theme-select'),
  result: document.getElementById('result-region'),
  resultHeading: document.getElementById('result-heading'),
  status: document.getElementById('result-status'),
  refinePanel: document.getElementById('refine-panel'),
  refineReset: document.getElementById('refine-reset'),
  refineVerdict: document.getElementById('refine-verdict'),
  refineCount: document.getElementById('refine-count'),
  matrix: document.getElementById('matrix-table'),
  matrixExplain: document.getElementById('matrix-explain'),
  definitions: document.getElementById('priority-definitions'),
  privacyToggle: document.getElementById('privacy-toggle'),
  privacyDetail: document.getElementById('privacy-detail'),
  schoolCount: document.querySelectorAll('[data-school-count]'),
  deploymentProfile: document.querySelectorAll('[data-deployment-profile]')
};

const profileSelect = /** @type {HTMLSelectElement} */ (document.getElementById('profile-select'));
const schoolPlaceholder = dom.input.placeholder;
let profile =
  new URLSearchParams(window.location.search).get('profile') === 'tertiary'
    ? tertiaryProfile
    : deploymentProfile;
let examples = EXAMPLES;
let custom = null;
let editor;
function activeProfile() {
  return custom ? institution(custom) : profile;
}
function analyse(text, overrides = {}) {
  return assess(text, overrides, activeProfile());
}

const feedback = document.getElementById('input-status');
const shareHint = document.getElementById('share-hint');
const shareWarning = shareHint.textContent;
const shareUrl = /** @type {HTMLInputElement} */ (document.getElementById('share-url'));
const refinement = document.getElementById('refinement');
const disclosure = /** @type {HTMLDetailsElement} */ (document.getElementById('refine-details'));
const state = { text: '', result: null, assessedOn: '' };

function announce(result) {
  dom.status.textContent = result ? statusSentence(result) : '';
}

/** Keep the refine summary in step with the current result. */
function syncRefineSummary() {
  const result = state.result;
  document.getElementById('live-priority').textContent = result?.suggestedPriority
    ? result.suggestedPriority + ' — ' + result.priorityName
    : 'Unassessed';
  refinement.hidden = !result || result.empty;
  if (refinement.hidden) {
    disclosure.open = false;
    dom.refineCount.textContent = '';
    dom.refineVerdict.textContent = '';
    return;
  }
  if (dom.refineVerdict) {
    const priority = result.suggestedPriority || 'Unassessed';
    dom.refineVerdict.textContent = priority;
    dom.refineVerdict.className =
      'refine-verdict ' +
      (result && result.suggestedPriority
        ? 'priority-' + result.suggestedPriority
        : 'priority-unassessed');
    dom.refineVerdict.hidden = !priority;
  }
  if (dom.refineCount) {
    const unknown = document.querySelectorAll('#eight .facet-row.facet--unknown').length;
    dom.refineCount.textContent = unknown
      ? unknown + (unknown === 1 ? ' unknown to confirm' : ' unknowns to confirm')
      : 'the key facts are present';
  }
}

const showReviews = initReviews(document.getElementById('reviews'));
function render(refined) {
  state.assessedOn = state.result ? today() : '';
  showReviews(state.result, profileSelect.value);
  dom.shareBtn.textContent = refined ? 'Share original ticket' : 'Share Link';
  document.getElementById('share-scope').hidden = !refined;
  document.getElementById('edit-warning').hidden = !refined;
  renderResult(dom.result, state.result, { refined });
  renderMatrix(dom.matrix, dom.matrixExplain, state.result);
  syncRefineSummary();
  announce(state.result);
}

function showVerdict() {
  dom.resultHeading.focus({ preventScroll: true });
  dom.resultHeading.scrollIntoView({ block: 'start' });
}

/** Reuse the reviewed assessment until the source changes. */
function analyseFresh() {
  if (!dom.input.value.trim()) {
    feedback.textContent = 'Paste a ticket or choose an example to analyse.';
    dom.input.setAttribute('aria-invalid', 'true');
    dom.input.focus();
    return;
  }
  feedback.textContent = '';
  dom.input.removeAttribute('aria-invalid');
  if (state.result && state.text === dom.input.value) {
    // An academic minimum may have started or ended since the last assessment.
    if (custom && state.assessedOn !== today()) reanalyse();
    showVerdict();
    return;
  }
  previousReview = null;
  state.text = dom.input.value;
  state.result = analyse(state.text);
  refine.sync(state.result);
  render(false);
  showVerdict();
}

/** Recalculate using the analyst's manual refinements. */
function reanalyse() {
  if (!state.text.trim()) return;
  state.result = analyse(state.text, refine.read());
  render(refine.isRefined());
}

const refine = initRefineControls(dom.refinePanel, reanalyse);

let shareRevision = 0;
// One in-memory checkpoint for undo. Never carry it across a new analysis,
// explicit clear, or example replacement.
let previousReview = null;

// Invalidate every projection together, including links created before analysis.
function ticketChanged(replaceTicket = false) {
  editor?.invalidate();
  if (replaceTicket) previousReview = null;
  else if (state.result && refine.isRefined()) {
    previousReview = { text: state.text, overrides: refine.read() };
  }
  shareRevision++;
  if (shareHint.textContent !== shareWarning) shareHint.textContent = shareWarning;
  shareUrl.hidden = true;
  shareUrl.value = '';
  if (window.location.hash.startsWith('#t=')) writeTicketToLocation('');
  if (dom.input.hasAttribute('aria-invalid')) feedback.textContent = '';
  dom.input.removeAttribute('aria-invalid');
  dom.exampleSelect.selectedIndex = 0;
  dom.exampleNote.textContent = '';
  dom.exampleNoteWrap.hidden = true;
  dom.relevanceHint.hidden = true;
  clearTimeout(nudgeTimer);
  if (state.result) {
    state.text = '';
    state.result = null;
    refine.reset();
    render(false);
    feedback.textContent = 'Ticket changed. Analyse again to update the assessment.';
  }
  if (previousReview && dom.input.value === previousReview.text) {
    state.text = previousReview.text;
    refine.restore(analyse(state.text), previousReview.overrides);
    previousReview = null;
    reanalyse();
    feedback.textContent = 'Original text restored. Your refinements are back.';
  }
  if (!dom.input.value.trim()) feedback.textContent = '';
}

function clearAll() {
  if (
    dom.input.value.trim() &&
    !window.confirm('Clear this ticket and its assessment? This cannot be undone.')
  )
    return;
  dom.input.value = '';
  ticketChanged(true);
  dom.input.focus();
}

async function shareLink() {
  const text = dom.input.value;
  const revision = ++shareRevision;
  shareUrl.hidden = true;
  if (!text.trim()) {
    shareHint.textContent = 'Paste a ticket first, then create a share link.';
    return;
  }
  if (tooLongForShare(text)) {
    shareHint.textContent = 'Link not created. Shorten the ticket to 2,000 characters or fewer.';
    return;
  }
  writeTicketToLocation(text, profileSelect.value);
  if (readTicketFromLocation(window.location) !== text) {
    shareHint.textContent = 'Could not create a link in this browser.';
    return;
  }
  const url = window.location.href;
  const copied = await copyText(url, null, 'Ticket link');
  if (revision !== shareRevision) return;
  shareHint.textContent = copied
    ? 'Link copied. Anyone with the link can read the ticket.'
    : 'Copy the link below manually. Anyone with the link can read the ticket.';
  if (custom) shareHint.textContent += ' Custom settings are excluded.';
  if (!copied) {
    shareUrl.value = url;
    shareUrl.hidden = false;
    shareUrl.focus();
    shareUrl.select();
  }
}

/** Inline nudge: urgency/blocked wording without a support signal. */
let nudgeTimer = null;
function updateRelevanceHint() {
  clearTimeout(nudgeTimer);
  nudgeTimer = setTimeout(() => {
    const text = dom.input.value;
    if (!dom.relevanceHint) return;
    if (!text.trim() || text.trim().length < 12) {
      dom.relevanceHint.hidden = true;
      return;
    }
    const doc = createDocument(text);
    const loud = has(doc, CLAIMED_URGENCY_PHRASES) || has(doc, BLOCKED_PHRASES);
    const result = analyse(text);
    if (loud && !result.inScope) {
      dom.relevanceHint.textContent =
        'This reads as urgent or blocked, but no IT system, symptom or technical ' +
        'domain was recognised yet. Add the affected system or what happens ' +
        '(e.g. "cannot log in") so it can be assessed — scope and urgency ' +
        'words alone do not establish an incident.';
      dom.relevanceHint.hidden = false;
    } else {
      dom.relevanceHint.hidden = true;
    }
  }, 400);
}

function loadExampleById(id) {
  const example = exampleById(id, examples);
  if (!example) return;
  dom.exampleSelect.selectedIndex = 0;
  if (
    dom.input.value.trim() &&
    !window.confirm('Replace this ticket and its assessment with an example?')
  )
    return;
  dom.input.value = example.text;
  ticketChanged(true);
  dom.exampleNote.textContent = example.note;
  if (dom.exampleNoteWrap) dom.exampleNoteWrap.hidden = false;
  dom.input.focus();
}

/** One example per priority band, so a first impression covers the range. */
function featuredExamples() {
  const out = [];
  for (const wanted of ['P1', 'P2', 'P3', 'P4']) {
    const found = examples.find((example) => example.expected.includes(wanted));
    if (found) out.push(found);
  }
  return out;
}

function populateFeatured() {
  if (!dom.featured) return;
  for (const example of featuredExamples()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-quiet featured-example';
    button.textContent = example.title;
    button.addEventListener('click', () => loadExampleById(example.id));
    dom.featured.appendChild(button);
  }
}

function populateExamples() {
  for (const group of exampleGroups(examples)) {
    const optgroup = document.createElement('optgroup');
    optgroup.label = group.name;
    for (const example of group.items) {
      const option = document.createElement('option');
      option.value = example.id;
      option.textContent = example.title;
      optgroup.appendChild(option);
    }
    dom.exampleSelect.appendChild(optgroup);
  }
}

function togglePrivacy() {
  const expanded = dom.privacyToggle.getAttribute('aria-expanded') === 'true';
  dom.privacyToggle.setAttribute('aria-expanded', String(!expanded));
  dom.privacyDetail.hidden = expanded;
}

function applyTheme(value) {
  if (value === 'auto') document.documentElement.removeAttribute('data-theme');
  else document.documentElement.setAttribute('data-theme', value);
  try {
    localStorage.setItem('theme', value);
  } catch {}
}

function initTheme() {
  if (!dom.themeSelect) return;
  let saved = 'auto';
  try {
    saved = localStorage.getItem('theme') || 'auto';
  } catch {}
  if (!['auto', 'light', 'dark'].includes(saved)) saved = 'auto';
  dom.themeSelect.value = saved;
  applyTheme(saved);
  dom.themeSelect.addEventListener('change', () => applyTheme(dom.themeSelect.value));
}

function renderProfile() {
  const university = profile === tertiaryProfile || profile.level === 'tertiary';
  document.querySelector('#settings summary').textContent = custom
    ? 'Institution settings · ' + profile.profileName
    : 'Institution settings';
  profileSelect.value = university ? 'tertiary' : 'secondary';
  document.getElementById('profile-units').textContent = profile.units;
  dom.input.placeholder = university
    ? 'For example: Moodle is down in the Faculty of Science. No workaround.'
    : schoolPlaceholder;
  const labels =
    profile.unit === 'campus'
      ? ['One campus', 'Multiple campuses', 'All campuses', 'Institution-wide']
      : university
        ? ['One faculty', 'Multiple faculties', 'All faculties', 'University-wide']
        : ['One school', 'Multiple schools', 'All schools', 'Corporation-wide'];
  ['one-school', 'multiple-schools', 'all-schools', 'corporation-wide'].forEach((key, i) => {
    document.querySelector('#refine-scope option[value="' + key + '"]').textContent = labels[i];
  });
  examples = university ? UNIVERSITY_EXAMPLES : EXAMPLES;
  dom.exampleSelect.options.length = 1;
  dom.exampleSelect.querySelectorAll('optgroup').forEach((group) => group.remove());
  dom.featured.replaceChildren();
  populateExamples();
  populateFeatured();
  for (const node of dom.schoolCount) {
    node.textContent = String(profile.schoolCount);
  }
  for (const node of dom.deploymentProfile) {
    node.textContent = profile.profileName;
  }
}

const resetReport = initReport(document.getElementById('evaluation'), () => custom);
function switchProfile(config, level) {
  if (
    (refine.isRefined() || previousReview) &&
    !window.confirm(
      'Switch education profiles? Your ticket text will stay, but the current refinements will be cleared.'
    )
  ) {
    profileSelect.value = profile.level || (profile === tertiaryProfile ? 'tertiary' : 'secondary');
    return false;
  }
  const assessed = Boolean(state.result);
  custom = config;
  resetReport();
  profile = custom ? institution(custom) : bases[level];
  ticketChanged(true);
  renderProfile();
  writeTicketToLocation('', profileSelect.value);
  if (assessed) {
    state.text = dom.input.value;
    state.result = analyse(state.text);
    refine.sync(state.result);
    render(false);
    feedback.textContent = 'Reassessed using the ' + profile.profileName + ' profile.';
  } else updateRelevanceHint();
  return true;
}

function init() {
  initTheme();
  for (const shortcut of document.querySelectorAll('[data-skip]')) {
    shortcut.addEventListener('click', () => {
      const host = document.getElementById(shortcut.getAttribute('data-skip'));
      const panel = host.querySelector('details');
      if (panel) {
        panel.open = true;
        panel.querySelector('summary').focus();
      } else host.focus();
    });
  }
  editor = settings(
    profile === tertiaryProfile ? 'tertiary' : 'secondary',
    activeProfile,
    () => dom.input.value,
    switchProfile
  );
  renderProfile();
  profileSelect.addEventListener('change', () => {
    if (switchProfile(null, profileSelect.value)) editor.load(defaults(profileSelect.value));
  });
  renderDefinitions(dom.definitions);
  refine.reset();
  render(false);

  // A shared link (#t=…) restores the ticket and analyses it immediately.
  // Legacy ?t= links are accepted by share.js and cleaned from the address bar.
  const shared = readTicketFromLocation(window.location);
  if (shared) {
    dom.input.value = shared;
    state.text = shared;
    state.result = analyse(shared);
    refine.sync(state.result);
    render(false);
  }

  dom.analyseBtn.addEventListener('click', analyseFresh);
  dom.shareBtn.addEventListener('click', shareLink);
  const handoff = /** @type {HTMLButtonElement} */ (document.getElementById('share-handoff'));
  handoff.addEventListener('click', async () => {
    const result = state.result;
    if (!result) return;
    if (
      !(await copyText(buildHandoffText(result), handoff, 'Handoff')) &&
      result === state.result
    ) {
      const box = document.querySelector('#handoff .handoff-box');
      const range = document.createRange();
      range.selectNodeContents(box);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      box.scrollIntoView({ block: 'center' });
    }
  });
  dom.clearBtn.addEventListener('click', clearAll);
  dom.input.addEventListener('input', () => {
    ticketChanged();
    updateRelevanceHint();
  });
  document.getElementById('review-result').addEventListener('click', showVerdict);
  dom.exampleSelect.addEventListener('change', () => loadExampleById(dom.exampleSelect.value));
  dom.refineReset.addEventListener('click', () => {
    if (
      refine.isRefined() &&
      !window.confirm('Discard your refinements and restore the automatic assessment?')
    )
      return;
    refine.sync(analyse(state.text));
    reanalyse();
  });
  dom.privacyToggle.addEventListener('click', togglePrivacy);

  dom.input.addEventListener('keydown', (event) => {
    if (!event.isComposing && (event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      analyseFresh();
    }
  });
}

init();
