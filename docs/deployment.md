# Education deployment profiles

Use **Education profile** above the ticket to switch between the two profiles
in [js/deployment.js](https://github.com/ikelaiah/first-pass-ticket-triage/blob/main/js/deployment.js).
The default `deploymentProfile` represents a K–12 group of 19 schools.
Open the app with `?profile=tertiary` for the illustrative `tertiaryProfile`.
The query parameter selects a deployment. Shared ticket text stays in the URL
fragment. A link with an unknown profile falls back to schools.

## What a profile controls

| Field               | Meaning                                                                |
| ------------------- | ---------------------------------------------------------------------- |
| `unit`, `units`     | Singular and plural labels for schools or faculties.                   |
| `profileName`       | Human-readable name shown in the UI footer.                            |
| `schoolCount`       | Number of schools or faculties used for labels and scope thresholds.   |
| `organisationLabel` | Label for the whole organisation in generated text.                    |
| `systems`           | The organisation's systems, their aliases, and their deployment facts. |
| `disclaimer`        | Advisory footer text.                                                  |

## Per-system deployment facts

Each entry in `systems` is `{ name, aliases, ...facts }`. All facts are optional.

| Fact                   | Effect                                                                                        |
| ---------------------- | --------------------------------------------------------------------------------------------- |
| `critical: true`       | The system tends to block a business process. Contributes to impact; never decides priority.  |
| `soleInstance: true`   | There is exactly one. A current failure has no alternative path → raises urgency, not impact. |
| `sharedInstance: true` | Every tenant shares one instance. A confirmed one-tenant failure widens scope to all tenants. |
| `failureFloor: 'P1'`   | A confirmed failure sets a **P1** minimum, regardless of scope or deadline.                   |
| `failureFloor: 'P2'`   | A confirmed failure sets a **P2** minimum.                                                    |

All three failure rules are guarded: they stay silent for slow/degraded
symptoms, a resolved incident, a stated workaround, and (for the floor) a system
that is merely mentioned near another system's failure.

## University assumptions

The example university has eight faculties. It treats a confirmed shared
Moodle outage as affecting all faculties unless an individual fault or a
working alternative limits the impact. A confirmed PeopleSoft Campus
Solutions or Aurion outage has a P1 minimum without a working alternative.
One student reporting a rejected login alone does not establish that outage.

The profile recognises Inspera, Turnitin, eduroam, EZproxy, Ex Libris Alma,
REDCap and research storage. It uses its own service list. It does not add
the entire school catalogue. A service name alone cannot establish impact.

Code can use either profile on each call without changing global state.

```js
import { analyse } from './js/engine/analyzer.js';
import { tertiaryProfile } from './js/deployment.js';

const university = analyse('The LMS is offline.', {}, tertiaryProfile);
const schools = analyse('The LMS is offline.');
// Moodle across eight faculties and Canvas across 19 schools, respectively.
```

Scope IDs such as `all-schools` remain stable for existing integrations.
Use `scopeLabel` for the displayed name. Validate the sample settings with
local analysts. The scenarios in `tests/education.mjs` are synthetic.

## How to replace the profile

1. Edit the relevant profile in `js/deployment.js`. Keep both exports and review services shared by the two deployments.
2. Run `npm run check`. The acceptance suite and the platform-catalogue
   reconciliation must stay green.
3. Update the worked examples in `js/data/examples.js` if they name systems your
   deployment does not have (the examples are the test oracle).

## Public configuration

Keep credentials, tokens and keys out of the client. The default school
deployment also uses the generic Pre-K–12 catalogue for platform identity.
See [extending.md](extending.md).
