import { el } from './dom.js';
import { button, select, field, input, download, tool } from './tools.js';
import { institution, defaults, bases } from '../institution.js';
import { analyse } from '../engine/analyzer.js';

export function settings(level, current, text, apply) {
  const root = document.getElementById('settings');
  const name = input(),
    count = input('', 'number'),
    unit = el('select');
  count.min = '1';
  count.max = '999';
  count.required = true;
  name.required = true;
  name.minLength = 2;
  name.maxLength = 80;
  let sequence = 0;
  const rules = el('div'),
    notice = el('p', { role: 'status' }),
    preview = el('div', { class: 'tool-grid' });
  const file = el('input', { type: 'file', accept: '.json' });
  const rows = new Set();
  const levels = [
    ['P2', 'P2'],
    ['P1', 'P1']
  ];
  function add(r) {
    const title = input(r?.name),
      aliases = input(r?.aliases.join(', '));
    title.required = true;
    title.minLength = 2;
    title.maxLength = 80;
    const critical = el('input', { type: 'checkbox', checked: r?.critical }),
      shared = el('input', { type: 'checkbox', checked: r?.shared });
    const minimum = select([['', 'Standard scoring'], ...levels], r?.minimum);
    const period = select(
      [['', 'None'], ...['Examinations', 'Enrolment', 'Reporting'].map((v) => [v, v])],
      r?.period
    );
    const start = input(r?.start, 'date'),
      end = input(r?.end, 'date'),
      seasonal = select(levels, r?.seasonal || 'P1');
    const dates = el('div', { class: 'tool-grid' }, [
      field('Start', start),
      field('End', end),
      field('Period minimum', seasonal)
    ]);
    function visibility() {
      dates.hidden = !period.value;
      start.disabled = end.disabled = dates.hidden;
      start.required = end.required = Boolean(period.value);
      end.min = start.value;
    }
    period.onchange = visibility;
    start.onchange = visibility;
    visibility();
    const read = () => ({
      name: title.value,
      aliases: aliases.value
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      critical: critical.checked,
      shared: shared.checked,
      minimum: minimum.value,
      period: period.value,
      start: period.value ? start.value : '',
      end: period.value ? end.value : '',
      seasonal: seasonal.value
    });
    const row = el('fieldset', {}, [
      el('legend', {}, 'Service rule ' + ++sequence),
      el('div', { class: 'tool-grid' }, [
        field('Application name', title),
        field('Aliases, comma separated', aliases),
        field('Critical service', critical),
        field('Shared instance', shared),
        field('Failure minimum', minimum),
        field('Academic period', period)
      ]),
      dates,
      button('Remove rule', () => {
        rows.delete(read);
        row.remove();
        invalidate();
        addButton.focus();
      })
    ]);
    rows.add(read);
    rules.append(row);
    if (!r) title.focus();
  }
  function invalidate() {
    preview.replaceChildren();
    notice.textContent = '';
  }
  function load(config) {
    institution(config);
    level = config.level;
    name.value = config.name;
    count.value = config.count;
    unit.replaceChildren(
      ...[bases[level].unit, 'campus'].map((v) => el('option', { value: v }, v))
    );
    unit.value = config.unit;
    rows.clear();
    sequence = 0;
    rules.replaceChildren();
    config.services.forEach(add);
    invalidate();
  }
  const read = () => ({
    version: 1,
    level,
    name: name.value,
    unit: unit.value,
    count: Number(count.value),
    services: Array.from(rows, (fn) => fn())
  });
  function run(action) {
    try {
      const invalid = panel.querySelector(':invalid');
      if (invalid) {
        invalid.reportValidity();
        invalid.focus();
        return;
      }
      const draft = read();
      action(draft, institution(draft));
    } catch (error) {
      notice.textContent = error.message;
    }
  }
  function compare(draft, candidate) {
    if (!text().trim()) throw new Error('Enter a ticket in the main field to preview it.');
    preview.replaceChildren(
      ...[current(), candidate].map((profile, i) => {
        const result = analyse(text(), {}, profile);
        return el('div', { class: 'comparison' }, [
          el('strong', {}, (i ? 'Proposed' : 'Current') + ' · ' + profile.profileName),
          el('p', {}, result.suggestedPriority || 'Unassessed'),
          ...result.chain.modifiers.map((m) => el('p', {}, m.label))
        ]);
      })
    );
    notice.textContent =
      'Current ' +
      preview.children[0].querySelector('p').textContent +
      ', proposed ' +
      preview.children[1].querySelector('p').textContent +
      '. Preview excludes manual refinements.';
  }
  file.onchange = async () => {
    try {
      const f = file.files[0];
      if (!f) return;
      if (f.size > 100000) throw new Error('Choose a JSON file under 100 KB.');
      const config = JSON.parse(await f.text());
      load(config);
      notice.textContent = 'Loaded ' + level + ' settings for review. Apply to activate.';
    } catch (error) {
      notice.textContent = 'Import failed. ' + error.message;
    } finally {
      file.value = '';
    }
  };
  const addButton = button('Add service rule', () => {
    invalidate();
    add(null);
  });
  const panel = tool('Institution settings', [
    el(
      'p',
      { class: 'hint' },
      'Choose the education profile above. Settings apply to this tab until reload. Export to reuse them. Shared links use the standard profile.'
    ),
    el('div', { class: 'tool-grid' }, [
      field('Institution name', name),
      field('Unit', unit),
      field('Number of units', count)
    ]),
    el(
      'p',
      { class: 'hint' },
      'Enter a new application or use an existing name to replace its critical, shared and minimum settings. Period dates are inclusive.'
    ),
    rules,
    addButton,
    field('Import settings JSON', file),
    el('div', { class: 'actions' }, [
      button('Preview priority', () => run(compare)),
      button('Apply settings', () =>
        run((draft) => {
          if (apply(draft, level)) notice.textContent = 'Applied ' + draft.name + '.';
        })
      ),
      button('Export settings', () => run((d) => download('institution.json', d))),
      button('Restore defaults', () => {
        if (apply(null, level)) {
          load(defaults(level));
          notice.textContent = 'Standard settings restored.';
        }
      })
    ]),
    notice,
    preview
  ]);
  panel.oninput = invalidate;
  root.replaceChildren(panel);
  load(defaults(level));
  return { load, invalidate };
}
