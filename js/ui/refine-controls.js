/**
 * Manual refinement panel.
 *
 * Only controls the analyst has actually touched are sent back as overrides,
 * so re-analysing a ticket never silently converts a *detected* value into a
 * *confirmed* one.
 */
const SELECT_KEYS = ['scope', 'workaround', 'consequence', 'deadline'];
const LEVEL_KEYS = ['impact', 'urgency'];
const FACET_KEYS = ['contained', 'driver', 'harm'];

/**
 * @param {HTMLElement} root      the panel element
 * @param {Function}    onChange  called whenever the analyst changes anything
 */
export function initRefineControls(root, onChange) {
  const fields = {};
  for (const key of [...SELECT_KEYS, ...LEVEL_KEYS, ...FACET_KEYS]) {
    fields[key] = root.querySelector('#refine-' + key);
  }
  const riskInputs = /** @type {any[]} */ (Array.from(root.querySelectorAll('input[data-risk]')));
  const dirty = new Set();
  // Keep the original evidence beside the controls even after an override.
  const hints = {};
  for (const key of [...SELECT_KEYS, ...FACET_KEYS]) {
    const hint = document.createElement('small');
    hint.className = 'source-hint';
    hint.id = 'source-' + key;
    fields[key].after(hint);
    const prompt = document.createElement('span');
    prompt.className = 'refine-prompt';
    prompt.id = 'prompt-' + key;
    fields[key].before(prompt);
    const existing = fields[key].getAttribute('aria-describedby');
    fields[key].setAttribute(
      'aria-describedby',
      [prompt.id, existing, hint.id].filter(Boolean).join(' ')
    );
    hints[key] = hint;
  }

  function showEvidence(result) {
    const facets = result.eightFacets;
    const scope = facets.i1Scope;
    const match = result.evidenceFacts.find((f) => f.type === 'scope' && f.quote === scope.quote);
    const quotes = {
      scope: match?.clause?.trim() || scope.quote,
      deadline: facets.u5Deadline.quote,
      workaround: result.evidenceDetail.find((e) => e.source === 'workaround')?.quote,
      consequence: facets.i2Blocked.quote,
      contained:
        result.containment?.containedEvidence?.quote ||
        result.containment?.propagatingEvidence?.quote,
      driver: facets.u6Driver.driver?.quote,
      harm: facets.u8HarmTiming.harmTiming?.quote
    };
    for (const [key, quote] of Object.entries(quotes)) {
      hints[key].textContent = quote ? 'Ticket: “' + quote + '”' : '';
    }
    if (scope.quote && quotes.scope !== scope.quote) {
      hints.scope.textContent += ' Matched “' + scope.quote + '”. Check the affected group.';
    }
  }

  for (const [key, node] of Object.entries(fields)) {
    if (!node) continue;
    node.addEventListener('change', () => {
      dirty.add(key);
      onChange();
    });
  }
  for (const input of riskInputs) {
    input.addEventListener('change', () => {
      dirty.add('risk:' + input.dataset.risk);
      onChange();
    });
  }

  const api = {
    /** Overrides for analyse(). Untouched controls are omitted. */
    read() {
      const overrides = {};
      for (const key of SELECT_KEYS) {
        if (dirty.has(key) && fields[key]) overrides[key] = fields[key].value;
      }
      for (const key of LEVEL_KEYS) {
        if (fields[key] && fields[key].value !== 'auto') overrides[key] = fields[key].value;
      }
      for (const key of FACET_KEYS) {
        if (dirty.has(key) && fields[key] && fields[key].value !== 'auto')
          overrides[key] = fields[key].value;
      }
      const risks = {};
      for (const input of riskInputs) {
        if (dirty.has('risk:' + input.dataset.risk)) risks[input.dataset.risk] = input.checked;
      }
      if (Object.keys(risks).length) overrides.risks = risks;
      return overrides;
    },

    restore(result, overrides) {
      api.sync(result);
      for (const [key, value] of Object.entries(overrides)) {
        if (key === 'risks') {
          for (const input of riskInputs) {
            if (Object.hasOwn(value, input.dataset.risk)) {
              input.checked = value[input.dataset.risk];
              dirty.add('risk:' + input.dataset.risk);
            }
          }
        } else {
          fields[key].value = value;
          dirty.add(key);
        }
      }
    },

    /** Show what the engine detected, and forget previous manual edits. */
    sync(result) {
      dirty.clear();
      root.querySelectorAll('.refine-prompt').forEach((node) => (node.textContent = ''));
      if (!result || result.empty) {
        api.reset();
        return;
      }
      showEvidence(result);
      for (const key of SELECT_KEYS) {
        if (fields[key]) fields[key].value = result[key];
      }
      for (const key of LEVEL_KEYS) {
        if (fields[key]) fields[key].value = 'auto';
      }
      for (const key of FACET_KEYS) {
        if (fields[key]) fields[key].value = 'auto';
      }
      for (const input of riskInputs) {
        input.checked = Boolean(result.risks[input.dataset.risk]);
      }
    },

    /** Back to defaults. */
    reset() {
      for (const hint of Object.values(hints)) hint.textContent = '';
      dirty.clear();
      root.querySelectorAll('.refine-prompt').forEach((node) => (node.textContent = ''));
      if (fields.scope) fields.scope.value = 'unknown';
      if (fields.workaround) fields.workaround.value = 'unknown';
      if (fields.consequence) fields.consequence.value = 'unknown';
      if (fields.deadline) fields.deadline.value = 'unknown';
      for (const key of [...LEVEL_KEYS, ...FACET_KEYS]) {
        if (fields[key]) fields[key].value = 'auto';
      }
      for (const input of riskInputs) input.checked = false;
    },

    /** True when the analyst has changed at least one control. */
    isRefined() {
      if (dirty.size > 0) return true;
      return LEVEL_KEYS.some((key) => fields[key] && fields[key].value !== 'auto');
    }
  };

  return api;
}
