import { el } from './dom.js';
import { button, field, input, download, tool } from './tools.js';
import { evaluate, decisions } from '../evaluation.js';

function reportView(report) {
  const { summary: s, rows, byLevel } = report;
  const summary = (name, data) =>
    el('div', { class: 'comparison' }, [
      el('strong', {}, name),
      el('p', {}, data.correct + ' / ' + data.total + ' exact matches · ' + data.agreement + '%'),
      data.p1 ? 'Missed P1 cases · ' + data.missedP1 + ' of ' + data.p1 : 'No expected P1 cases'
    ]);
  const headers = ['Expected', ...decisions];
  const matrix = el('table', {}, [
    el('caption', {}, 'Expected decisions by row, suggestions by column'),
    el(
      'thead',
      {},
      el(
        'tr',
        {},
        headers.map((d) => el('th', { scope: 'col' }, d))
      )
    ),
    el(
      'tbody',
      {},
      s.matrix.map((values, i) =>
        el('tr', {}, [
          el('th', { scope: 'row' }, decisions[i]),
          ...values.map((v) => el('td', {}, String(v)))
        ])
      )
    )
  ]);
  const mismatches = rows.filter((r) => r.expected !== r.suggested);
  return el('div', {}, [
    el('h3', {}, report.mode),
    el('div', { class: 'tool-grid' }, [
      summary('Overall', s),
      ...Object.entries(byLevel)
        .filter(([, data]) => data.total)
        .map(([name, data]) => summary(name === 'secondary' ? 'Secondary' : 'Tertiary', data))
    ]),
    el(
      'p',
      {},
      s.under +
        ' lower priority · ' +
        s.over +
        ' higher priority · ' +
        s.unresolved +
        ' disagreements involving Unassessed'
    ),
    el(
      'div',
      {
        class: 'report-scroll',
        tabindex: '0',
        role: 'region',
        'aria-label': 'Decision comparison table'
      },
      matrix
    ),
    mismatches.length
      ? el('details', {}, [
          el('summary', {}, 'Inspect ' + mismatches.length + ' mismatches'),
          el(
            'ul',
            {},
            mismatches.map((r) =>
              el(
                'li',
                {},
                'Row ' +
                  r.row +
                  ' · ' +
                  r.level +
                  ' · expected ' +
                  r.expected +
                  ', suggested ' +
                  r.suggested
              )
            )
          )
        ])
      : null,
    button('Download report', () => download('triage-report.json', report))
  ]);
}

export function initReport(host, settings) {
  let revision = 0;
  const file = input('', 'file');
  file.accept = '.json';
  const status = el('p', { role: 'status' });
  const output = el('div');
  function reset() {
    revision++;
    file.value = '';
    output.replaceChildren();
    status.textContent = '';
  }
  file.onchange = () => {
    revision++;
    output.replaceChildren();
    status.textContent = '';
  };
  async function run() {
    const rev = ++revision;
    output.replaceChildren();
    try {
      const source = file.files[0];
      if (!source || source.size > 2000000) throw new Error('Choose a JSON file up to 2 MB.');
      const batch = JSON.parse(await source.text());
      if (rev !== revision) return;
      const report = await evaluate(batch, settings(), (done, total) => {
        if (rev !== revision) return false;
        status.textContent = 'Checking ' + done + ' of ' + total;
        return true;
      });
      if (rev !== revision || !report) return;
      output.replaceChildren(reportView(report));
      status.textContent =
        report.summary.total + ' rows checked. Agreement applies only to this sample.';
    } catch (e) {
      if (rev === revision)
        status.textContent =
          e instanceof SyntaxError ? 'Invalid JSON. Check the sample file.' : e.message;
    }
  }
  const sample = [
    { level: 'secondary', ticket: 'Edumate is down.', expected: 'P1', date: '2026-03-01' },
    { level: 'tertiary', ticket: 'One lecturer cannot log in to Moodle.', expected: 'P3' }
  ];
  host.append(
    tool('Evaluate historical tickets', [
      el(
        'p',
        { class: 'hint' },
        'Choose 1–500 anonymised tickets with expected decisions, or an exported review list. Replay uses applied settings for the matching level and defaults for the other. Saved reviews compare recorded decisions directly.'
      ),
      button('Download sample JSON', () => download('sample-tickets.json', sample)),
      field('Local evaluation file', file),
      el('div', { class: 'actions' }, [
        button('Run evaluation', run),
        button('Clear evaluation', () => {
          reset();
          file.focus();
          status.textContent = 'Evaluation cleared.';
        })
      ]),
      status,
      output
    ])
  );
  host.querySelector('details').id = 'evaluation-panel';
  return reset;
}
