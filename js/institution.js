import { deploymentProfile, tertiaryProfile } from './deployment.js';
import { normalise } from './engine/negation.js';

export const bases = { secondary: deploymentProfile, tertiary: tertiaryProfile };
export function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
export function defaults(level) {
  const base = bases[level];
  return {
    version: 1,
    level,
    name: base.profileName,
    unit: base.unit,
    count: base.schoolCount,
    services: []
  };
}
function check(ok, message) {
  if (!ok) throw new Error(message);
}
function shape(value, keys) {
  check(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).sort().join(' ') === keys.split(' ').sort().join(' '),
    'Unexpected or missing settings fields.'
  );
}
function label(v) {
  check(
    typeof v === 'string' && v.trim().length >= 2 && v.length <= 80 && !/[<>\p{Cc}]/u.test(v),
    'Use names and aliases of 2–80 printable characters.'
  );
  return v.trim();
}
function date(v) {
  return (
    typeof v === 'string' &&
    /^\d{4}-\d\d-\d\d$/.test(v) &&
    Number.isFinite(Date.parse(v)) &&
    new Date(v).toISOString().slice(0, 10) === v
  );
}
// Only data crosses the import boundary. Regular expressions belong to the shipped profiles.
export function institution(settings, asOf = today()) {
  shape(settings, 'version level name unit count services');
  const { version, level, name, unit, count, services } = settings;
  check(
    version === 1 && ['secondary', 'tertiary'].includes(level),
    'Choose a supported education profile.'
  );
  const base = bases[level];
  check(
    [base.unit, 'campus'].includes(unit) && Number.isInteger(count) && count > 0 && count <= 999,
    'Choose a valid unit and a count from 1 to 999.'
  );
  check(Array.isArray(services) && services.length <= 50, 'Use up to 50 service rules.');
  const systems = { ...base.systems };
  const aliases = new Map();
  const seen = new Set();
  for (const [id, system] of Object.entries(systems)) {
    for (const a of [system.name, ...system.aliases])
      if (typeof a === 'string') aliases.set(normalise(a), id);
  }
  for (const [i, r] of services.entries()) {
    shape(r, 'name aliases critical shared minimum period start end seasonal');
    const title = label(r.name);
    const id = aliases.get(normalise(title)) || 'local' + i;
    check(!seen.has(id), 'Configure each service once.');
    seen.add(id);
    const old = systems[id];
    check(
      typeof r.critical === 'boolean' &&
        typeof r.shared === 'boolean' &&
        Array.isArray(r.aliases) &&
        r.aliases.length <= 12,
      'Check the flags and use at most 12 aliases per service.'
    );
    const extra = [title, ...r.aliases.map(label)].map(normalise);
    for (const a of extra) {
      check(!aliases.has(a) || aliases.get(a) === id, 'Alias belongs to another service: ' + a);
      aliases.set(a, id);
    }
    check(
      ['', 'P1', 'P2'].includes(r.minimum) && ['P1', 'P2'].includes(r.seasonal),
      'Invalid failure minimum.'
    );
    check(
      ['', 'Examinations', 'Enrolment', 'Reporting'].includes(r.period),
      'Choose a supported academic period.'
    );
    check(
      r.period ? date(r.start) && date(r.end) && r.start <= r.end : r.start === '' && r.end === '',
      'Check the start and end dates for the academic period.'
    );
    const active = r.period && r.start <= asOf && asOf <= r.end;
    const seasonal = active && r.minimum !== 'P1' && r.minimum !== r.seasonal;
    const failureFloor = seasonal ? r.seasonal : r.minimum;
    systems[id] = {
      ...old,
      name: title,
      aliases: [...(old?.aliases || []), ...extra],
      critical: r.critical,
      sharedInstance: r.shared,
      failureFloor,
      localRule:
        title +
        ' · ' +
        (seasonal ? r.period + ' (' + r.start + ' to ' + r.end + ')' : 'institution policy') +
        ' · confirmed failure minimum ' +
        failureFloor
    };
  }
  return {
    ...base,
    level,
    custom: true,
    profileName: label(name),
    unit,
    units: unit === 'campus' ? 'campuses' : base.units,
    schoolCount: count,
    systems
  };
}
