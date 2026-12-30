# Contributing

Thanks for helping. This project values small, readable changes and a green
check before anything is merged.

## Prerequisites

- **Node.js LTS** — for the test runner, linter, formatter and type checker.
- Optionally **Python 3.10–3.14** — only to preview the docs with DocSprout.

The application itself needs neither: it is a static site with no build step.

## Run locally

```bash
python -m http.server 8000    # or: npx serve .
# open http://localhost:8000
```

On Windows, double-click `serve.bat`. ES modules do not load from `file://`.

## Before you open a pull request

```bash
npm install     # once
npm run check   # lint + format check + type check + tests
```

`npm run check` runs:

| Script                 | What it does                                      |
| ---------------------- | ------------------------------------------------- |
| `npm run lint`         | ESLint over the whole repository                  |
| `npm run format:check` | Prettier check                                    |
| `npm run typecheck`    | `tsc --noEmit` (JavaScript type checking)         |
| `npm test`             | The acceptance suite plus the privacy source scan |

Use `npm run format` to apply Prettier automatically.

## The tests

`tests/run.mjs` runs `tests/triage.test.mjs` and then a static privacy scan. The
suite asserts the matrix, each of the eight questions, every worked example in
`js/data/examples.js`, the safety invariants and the advisory projections.

The examples are the single source of truth: `EXAMPLES` is shared by the UI
picker and the tests, so a change to an example's `expected` is a change to the
test. Keep them honest rather than changing them to match a bug.

Open `tests/tests.html` to run the same suite in a browser.

## Documentation

Developer docs live in `docs/` and are plain Markdown. To preview them with
DocSprout:

```bash
python -m pip install "https://github.com/ikelaiah/docsprout/archive/refs/tags/v1.22.0.zip"
docsprout serve        # local preview
docsprout check        # validate navigation and links
```

`docs/layout.json` decides what is published; `docs/docsprout.json` decides how
it looks. The docs are not deployed — they are read on GitHub and previewed
locally.

## Pull requests

- Keep the change focused, with a short factual description.
- Run `npm run check` and make sure it is green.
- If you change behaviour, update `PRIORITY-FRAMEWORK.md`, the relevant docs
  page, and `CHANGELOG.md`.
- Never add a network call, remote asset or ticket persistence to the
  application. The privacy scan will fail, correctly.

## Keyboard and reflow checks

For the optional browser regression suite, install Python Playwright in a
development environment with `python3 -m pip install playwright` and
`python3 -m playwright install chromium`. Run `python3 tests/accessibility.py`
from the project root. Set `CHROMIUM` to an existing Chromium executable
to use that installation instead. The test starts a temporary loopback server
and checks the skip controls, keyboard activation, Escape, focus movement,
validation and horizontal reflow at 320 and 1280 CSS pixels.

Also check the light and dark themes, increased font sizes and the reading
order with a screen reader. Automated checks cover only part of accessibility.

## Reproduce the v0.30.0 challenge

The two samples in `tests/challenge.mjs` have different purposes. The first
40 decisions were written before the v0.28.0 changes and first scored against
v0.29.0. They were authored in the same development session and share
scenarios across education profiles. They provide a held-out check within
this project. There was no independent human review or production dataset.

The second sample contains 22 exploratory failures from v0.29.0, including
healthy services beside printer faults, disclosure questions, falling metrics
and policy documents. Six statements use the same wording under both profiles.
Each row is a separate profile assessment.

From the v0.30.0 repository root, create two local replay files.

```sh
node --input-type=module -e "import {challenge} from './tests/challenge.mjs'; console.log(JSON.stringify(challenge))" > challenge.json
node --input-type=module -e "import {exploratory} from './tests/challenge.mjs'; console.log(JSON.stringify(exploratory))" > exploratory.json
```

In a fresh tab for each version, run each file separately in **Evaluate
historical tickets** with standard settings. Compare the two reports.

| Sample                              | v0.29.0 | v0.30.0 |
| ----------------------------------- | ------: | ------: |
| Prewritten school cases             |   20/20 |   20/20 |
| Prewritten university cases         |   20/20 |   20/20 |
| Missed P1s in prewritten cases      |     0/8 |     0/8 |
| Previously failing controls matched |    0/22 |   22/22 |

Keep these results separate. A single combined accuracy figure would
misrepresent the selection process. Both samples now run as regression tests.

## Release candidate browser checks

Run `python3 tests/compatibility.py chromium`, then repeat with `firefox`
and `webkit` after installing the corresponding Playwright browsers. The
script starts a temporary server on loopback and uses fictional tickets. It
checks the browser suite, profile switching, reviews, share links, settings
round trips, a change of assessment day and historical replay.

Pull requests run the three engines with matching Playwright versions in CI.
These checks cover browser engines on Linux. They do not certify every device
or test Windows PowerShell, native Safari or assistive technologies.
