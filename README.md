# First Pass: Ticket Triage

> Explainable P1–P4 ticket triage for application support staff and IT specialists in secondary and tertiary education.

[![CI](https://github.com/ikelaiah/first-pass-ticket-triage/actions/workflows/test.yml/badge.svg)](https://github.com/ikelaiah/first-pass-ticket-triage/actions/workflows/test.yml)
[![Release](https://img.shields.io/github/v/release/ikelaiah/first-pass-ticket-triage?include_prereleases)](https://github.com/ikelaiah/first-pass-ticket-triage/releases)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/LICENSE)

**v1.0.0-rc.3 · Release candidate** · [Download ZIP](https://github.com/ikelaiah/first-pass-ticket-triage/archive/refs/tags/v1.0.0-rc.3.zip) · [Live demo](https://ikelaiah.github.io/first-pass-ticket-triage/) · [User guide](docs/user-guide.md) · [Changelog](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/CHANGELOG.md)

First Pass suggests a priority, explains the evidence and identifies what
to ask next. Analysis runs in your browser with deterministic rules. There
is no sign-in, external AI provider or build step.

## First assessment

1. Open the live demo or follow the local setup below. Choose **Schools (K–12)**.
2. Try “Edumate is working. One teacher cannot print.”
3. Select **Analyse Priority**. Expect **P3** for the individual printing issue.
4. Open **More → Why this priority** to inspect impact, urgency and policy rules.
5. Check **Ask first** and use **Refine** to confirm missing facts. Select **Handoff**
   to review what a colleague would receive.

Try “Edumate is down.” next. The school profile suggests **P1** despite low
confidence because its student information system has a failure minimum.
Choose **Tertiary (university)** to try “PeopleSoft is online. One lecturer
cannot print.” Expect **P3**.

For a case involving a shared device, try “Another student saw my passport
number on a library computer.” Check for **P1** and immediate privacy
escalation. Use fictional examples during practice. See the
[calculation guide](docs/framework.md) for how the evidence affects the decision.

## Run locally

Extract the ZIP. In the folder containing `index.html`, start a local HTTP
server with Python 3. Opening the HTML file directly can block JavaScript modules.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/>. Keep the terminal open while you work. Press
Ctrl+C to stop the server. On Windows, use `py -3` in place of `python3`,
or run `serve.bat` if your organisation permits PowerShell scripts.

## Before using real tickets

- Check **Institution settings** against local services and escalation rules.
  The examples cover a group of 19 schools and a university with eight faculties.
- Use fictional or de-identified examples for testing. Anyone who receives a
  share link can read the original ticket. Links omit refinements and custom settings.
- Follow local procedures immediately for safety and privacy incidents.
  Confidence describes available evidence. It cannot predict correctness.
- Use **Evaluate historical tickets** to compare suggestions with independently
  classified cases. Regression tests alone cannot establish real-world accuracy.

The full contract — every input the priority is calculated from, and the eight
decision questions — is [PRIORITY-FRAMEWORK.md](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/PRIORITY-FRAMEWORK.md).

| Desktop                                                                 | Mobile                                               |
| ----------------------------------------------------------------------- | ---------------------------------------------------- |
| ![The input, featured examples and privacy note.](docs/assets/hero.png) | ![The same page on a phone.](docs/assets/mobile.png) |

---

## 🔒 Privacy

**Analysis runs locally. Anyone with a share link can read the ticket.**

| Question                      | Answer                                                                                                                                                                                                                                       |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Is ticket text sent anywhere? | No. Deterministic JavaScript rules analyse it in the tab. No AI provider, local or remote.                                                                                                                                                   |
| Network calls?                | None. The code has no `fetch()`, `XMLHttpRequest`, `WebSocket`, `EventSource` or `sendBeacon`. `node tests/run.mjs` fails if one appears.                                                                                                    |
| What stops it from sending?   | A Content Security Policy in `index.html`: `default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; form-action 'none'`. The browser blocks network requests, form posts, inline code and anything from another origin. |
| Third-party code?             | None. No external fonts, scripts, stylesheets or CDN.                                                                                                                                                                                        |
| Accounts, cookies, telemetry? | None. No sign-in or API key.                                                                                                                                                                                                                 |
| What is stored?               | The theme persists locally. Settings and reviews live in tab memory until reload. A share link can restore ticket text on reload.                                                                                                            |
| What can leave the tab?       | You can copy, download Markdown, export JSON files or create a **Share Link** containing the ticket in the URL fragment. Don't share links for sensitive tickets.                                                                            |
| Who sees the page load?       | The host logs a normal file request, never ticket text. Self-host on any static web server if you prefer.                                                                                                                                    |
| Can I audit it?               | Yes. Plain, unminified JavaScript with no build step: the repository is exactly what runs.                                                                                                                                                   |

**Verify in a minute:** DevTools (**F12**) → **Network** stays empty while you
analyse a ticket, and the app keeps working offline. Full checks:
[PRIVACY.md](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/PRIVACY.md).

---

## ✨ Features

- **Natural-language ticket input** — paste the request exactly as it arrived
- **Input relevance check** — unrelated text is marked unassessed; urgency and
  scope words alone cannot manufacture an IT incident
- **Deterministic rules** — repeatable with the same text, profile, assessment date and refinements
- **P1–P4 suggestion** driven by a single authoritative 3×3 matrix
- **8 Questions — Impact vs Urgency** — I1 Who/how many? · I2 Blocked process? ·
  I3 Wrong/exposed/lost/unsafe — recoverable? · I4 Contained or spreading? ·
  U5 When needed? · U6 Requirement vs preference? · U7 Workaround cost? ·
  U8 Harm now or waiting? — each shown as Answered / Inferred / Unknown, with
  _key driver_ badges on the unknowns that could flip the cell
- **Ask, don't guess** — an unknown that could change the priority becomes a
  ranked follow-up question instead of an inference
- **Manual refinement** — confirm any question and watch the priority
  recalculate immediately
- **Reasoning chain** — evidence → Impact/Urgency → matrix → P, shown in full
- **Critical-risk safety floor** — payroll, payments, privacy, security, safety,
  safeguarding, data integrity and recoverability
- **Assessment confidence** — a heuristic for how much the ticket actually said,
  clearly labelled as not a probability
- **Safe Next Action** — a separate Clarify / Verify / Investigate / Contain /
  Escalate / Plan advisory; it never changes the suggested priority
- **Triage Handoff** — a compact Known · Unknown · Ask summary with Copy,
  Copy Markdown and Download .md
- **Suggested reply (draft)** — a short requester-facing draft
- **Share link** — `#t=` URL fragment carries the ticket (2000-char cap);
  fragments are not sent to the server, nothing is stored
- **Accessible, offline capable** — semantic HTML, labelled controls, no
  colour-only meaning; works with the network off once downloaded

---

## ⚙️ How it works

```text
Ticket
   ↓
Structured evidence (the eight decision questions)
   ↓  I1 Scope · I2 Blocked process · I3 Risk/recoverability · I4 Containment
   ↓  U5 Deadline · U6 Driver · U7 Workaround · U8 Harm timing
   ↓
Impact + Urgency  (weighted, then a small safety calibration)
   ↓
3×3 Priority Matrix  (the only place a P number is decided)
   ↓
P1 / P2 / P3 / P4  +  confidence · reasoning · missing info · follow-up questions
```

The engine never picks a priority. It establishes **Impact** and **Urgency**;
the safety calibration may raise or lower those two values; only then does the
matrix decide. Safe Next Action, the handoff and the reply are pure projections
that cannot feed back into the priority.

---

## Development checks

```bash
npm ci          # once — dev-only tools (ESLint, Prettier, TypeScript)
npm test        # acceptance suite + privacy source scan
npm run check   # lint + format check + type check + tests
```

The acceptance suite asserts the matrix, each of the eight questions, every
worked example in `js/data/examples.js`, the safety invariants and the advisory
projections. The Node runner also performs a static source scan that fails the
build if any `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon` or remote asset
reference is ever introduced.

Open <http://127.0.0.1:8000/tests/tests.html> to run the same suite in a browser.
The dev tools are development-only: the application itself has no dependencies
and no build step.

---

## 📁 Project structure

```text
first-pass-triage/
├── index.html                  entry point and page structure
├── css/styles.css              the only stylesheet
├── js/
│   ├── app.js                  DOM wiring only
│   ├── deployment.js           school and university deployment profiles
│   ├── engine/
│   │   ├── analyzer.js         the pipeline: evidence → impact/urgency → matrix
│   │   ├── negation.js         normalisation, clause splitting, negation-aware matching
│   │   ├── evidence.js         the evidence ledger (temporal/polarity/authority)
│   │   ├── scope.js            I1  individual … corporation-wide
│   │   ├── symptom.js          what is happening technically
│   │   ├── risks.js            I3  payroll, privacy, security, safety, safeguarding, data integrity
│   │   ├── recoverability.js   I3  recoverable vs unrecoverable loss
│   │   ├── containment.js      I4  contained vs spreading / recurring / unknown
│   │   ├── deadline.js         U5  now … no deadline
│   │   ├── driver.js           U6  requirement or preference
│   │   ├── workaround.js       U7  yes / partial / no / unknown + daily cost
│   │   ├── harm-timing.js      U8  expired vs expiring — harm now or waiting
│   │   ├── impact.js           weighted impact scoring
│   │   ├── urgency.js          weighted urgency scoring
│   │   ├── policy.js           the hard-safety calibration
│   │   ├── confidence.js       how much was actually known
│   │   ├── next-action.js      Safe Next Action advisory
│   │   ├── priority-matrix.js  the authoritative Impact × Urgency table
│   │   ├── decision-context.js   the explicit-resolution rule
│   │   ├── blocked-process.js    I2  blocked / impaired business process
│   │   ├── input-relevance.js    the support-signal boundary
│   │   ├── facets.js             I1–I4/U5–U8 projections for the card
│   │   ├── follow-up-questions.js ranked missing information
│   │   ├── reasoning.js          the reasoning list and one-line justification
│   │   ├── policy-evidence.js    adapter to the policy layer
│   │   ├── next-action-evidence.js adapter to Safe Next Action
│   │   └── overrides.js          manual refinement validation
│   ├── data/
│   │   ├── phrases.js          the phrase-dictionary barrel
│   │   ├── phrases/            one module per facet (scope, urgency, deadline,
│   │   │                       workaround, symptoms, risks, framework, shared)
│   │   ├── systems.js          system detection (profile + generic catalogue)
│   │   ├── platform-catalogue.js  generic Pre-K-12 platform identity
│   │   └── examples.js         the example tickets
│   └── ui/
│       ├── render-result.js    composes the result card
│       ├── render/             banner, ask, chain, eight-questions, projections, panel
│       ├── render-matrix.js    the interactive matrix
│       ├── refine-controls.js  the refinement panel
│       ├── reply.js handoff.js share.js clipboard.js dom.js
├── tests/
│   ├── tests.html              browser test page
│   ├── triage.test.mjs         the acceptance assertions
│   ├── catalogue-coverage.test.mjs  source-inventory reconciliation
│   └── run.mjs                 Node runner + privacy source scan
├── docs/                       developer and user documentation
│   ├── user-guide.md           how to use the tool
│   ├── architecture.md         module map, pipeline and invariants
│   ├── glossary.md             terms (facet, evidence ledger, projection, …)
│   ├── contributing.md         dev setup, checks and pull requests
│   ├── extending.md            add wording, a risk, a facet or an example
│   ├── framework.md            calculation guide and verified examples
│   ├── pre-k12-teaching-learning-school-operations-platforms-complete.md
│   │                           the checked-in platform source inventory
│   └── docsprout.json/layout.json  DocSprout (local preview only)
├── serve.bat / serve.ps1       local dev server for Windows (not deployed)
├── eslint.config.js            ESLint (development only)
├── .prettierrc.json            Prettier (development only)
├── tsconfig.json               JavaScript type checking (development only)
├── package.json                scripts and dev-only tooling
├── PRIORITY-FRAMEWORK.md       the authoritative contract
├── PRIVACY.md
└── CHANGELOG.md
```

---

## 📚 Documentation

- [User guide](docs/user-guide.md) — paste, read, ask, refine.
- [Architecture](docs/architecture.md) — how the engine is put together.
- [Glossary](docs/glossary.md) — the vocabulary.
- [Contributing](docs/contributing.md) and [Extending the rules](docs/extending.md).
- [PRIORITY-FRAMEWORK.md](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/PRIORITY-FRAMEWORK.md) — the authoritative priority contract.

The `docs/` pages are plain Markdown. Preview them locally with
[DocSprout](https://github.com/ikelaiah/docsprout): `pip install` the pinned
release, then run `docsprout serve`. They are not deployed as a site.

---

## 🔧 Configuration

Use **Institution settings** for changes in this tab. Export settings to reuse them after reload. Both built-in education profiles live in [js/deployment.js](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/js/deployment.js).
The default describes a K–12 corporation of 19 schools. The university
profile is illustrative. Configure the unit count, platform aliases, shared
services and critical failure rules to match your organisation.

Adding a system or an alias needs no engine changes.

Generic Pre-K-12 platform identity lives separately in
`js/data/platform-catalogue.js`. It is derived from the checked-in source
inventory (`docs/pre-k12-teaching-learning-school-operations-platforms-complete.md`)
and reconciled on every test run by `tests/catalogue-coverage.test.mjs`.
Catalogue identity is recognition and routing context only: platform categories
never contribute to Impact, Urgency or the priority matrix.

---

## 🧩 Extending the rules

- **New wording** → add a phrase to the relevant list in `js/data/phrases.js`.
- **New risk** → add an entry to `RISK_DEFINITIONS`, decide its base evidence
  contribution in `js/engine/impact.js`, and any safety escalation in
  `js/engine/policy.js`.
- **New example** → add it to `js/data/examples.js`.

Base weights live in two small files (`impact.js`, `urgency.js`) and the safety
calibration in `policy.js`, so tuning is a readable diff.

---

## ⚠️ Limitations

- 🤖 **This is not AI.** It is a deterministic phrase and weighting engine. It
  recognises wording; it does not understand your ticket.
- 🧭 **Clarification is a safety feature.** A question the ticket does not answer
  stays Unknown and becomes a follow-up question rather than a guess.
- 💬 **Natural-language understanding is imperfect.** Sarcasm, heavy
  abbreviation and pasted log dumps reduce accuracy.
- 🧑‍⚖️ **It is advisory.** Human judgement, local policy and agreed service
  levels always take precedence.
- 🧠 **Reviews are temporary.** Export reviews before reloading. Corrections
  never retrain the rules.
- 🔗 **The share link is the ticket.** It contains the pasted text (up to 2000
  characters); do not use it for sensitive tickets.

Queue management is deliberately separate from priority and is not implemented.
Ticket age must not silently increase impact or urgency.

---

## 📄 Licence

[MIT](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/LICENSE).
