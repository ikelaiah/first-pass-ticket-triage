/**
 * System detection.
 *
 * System names are *topical*: "Canvas is not broken" is still a Canvas ticket,
 * so matching here deliberately ignores negation.
 */
import { deploymentProfile, tertiaryProfile } from '../deployment.js';
import { scan } from '../engine/negation.js';
import { platformCatalogue, platformCatalogueById } from './platform-catalogue.js';

function catalogueMetadata(id, system) {
  return (
    platformCatalogueById.get(id) ||
    platformCatalogue.find((entry) => entry.name === system.name) ||
    null
  );
}

function safeCatalogueAliases(catalogue) {
  if (!catalogue) return [];
  const guarded = catalogue.guardedAliases || [];
  if (!guarded.length) return catalogue.aliases || [];

  // A guarded one-word brand must not also retain its unsafe bare alias. Full
  // product/module names remain safe and continue to match normally.
  const canonical = catalogue.name.toLowerCase();
  return (catalogue.aliases || []).filter(
    (alias) => alias.toLowerCase() !== canonical || alias.includes(' ')
  );
}

/** Build dictionary entries from the deployment profile plus generic catalogue data. */
export function buildSystemEntries(config = deploymentProfile) {
  const configured = Object.entries(config.systems).map(([id, system]) => {
    const catalogue = catalogueMetadata(id, system);
    return {
      m: [
        ...(system.aliases || []),
        ...safeCatalogueAliases(catalogue),
        ...(catalogue?.guardedAliases || []).map((source) => new RegExp(source, 'i'))
      ],
      v: id,
      name: system.name,
      critical: Boolean(system.critical),
      soleInstance: Boolean(system.soleInstance),
      sharedInstance: Boolean(system.sharedInstance),
      localRule: system.localRule,
      failureFloor: system.failureFloor || null,
      entityType: catalogue?.entityType || 'system',
      categories: catalogue?.categories || [],
      sourceNames: catalogue?.sourceNames || [],
      url: catalogue?.url,
      typicalLevel: catalogue?.typicalLevel,
      mainUse: catalogue?.mainUse,
      negate: false,
      label: system.name + ' referenced'
    };
  });

  // Custom configs are deliberately isolated: callers supplying a deployment
  // profile still get exactly that profile, while the default app combines it
  // with generic catalogue identity.
  if (config !== deploymentProfile && config.level !== 'secondary') return configured;

  const configuredIds = new Set(configured.map((entry) => entry.v));
  const generic = platformCatalogue
    .filter((catalogue) => !configuredIds.has(catalogue.id))
    .map((catalogue) => ({
      m: [
        ...safeCatalogueAliases(catalogue),
        ...(catalogue.guardedAliases || []).map((source) => new RegExp(source, 'i'))
      ],
      v: catalogue.id,
      name: catalogue.name,
      critical: false,
      soleInstance: false,
      sharedInstance: false,
      localRule: undefined,
      failureFloor: null,
      entityType: catalogue.entityType,
      categories: catalogue.categories,
      sourceNames: catalogue.sourceNames,
      url: catalogue.url,
      typicalLevel: catalogue.typicalLevel,
      mainUse: catalogue.mainUse,
      negate: false,
      label: catalogue.name + ' referenced'
    }));

  return configured.concat(generic);
}

const ENTRIES = buildSystemEntries();
const UNIVERSITY_ENTRIES = buildSystemEntries(tertiaryProfile);

/**
 * @returns {{ systems: any[], primary: any, criticalSystem: boolean,
 *   soleInstanceSystem: boolean, sharedInstanceSystem: boolean,
 *   failureFloor: (string|null), mentions: any[], evidence: any[] }}
 */
export function detectSystems(doc, config = deploymentProfile) {
  const entries =
    config === deploymentProfile
      ? ENTRIES
      : config === tertiaryProfile
        ? UNIVERSITY_ENTRIES
        : buildSystemEntries(config);
  const hits = scan(doc, entries, { negate: false });

  const byId = new Map();
  for (const hit of hits) {
    // A later explicit reversal refers back to the same service.
    const reversed =
      /^\s+(?:was|is) (?:up|available|online|fine|working|operational)(?: earlier)?(?:[,.;]| but)\s*(?:but )?(?:it )?is (?:now |still )?(?:down|offline|unavailable)\b/.test(
        doc.text.slice(hit.end, hit.end + 90)
      );
    // A healthy comparison cannot lend a shared instance or a failure floor
    // to the separate device/service that the ticket reports as broken.
    if (
      !reversed &&
      ((/\b(?:i|we) can (?:still )?(?:access|open|log in to)\s*$/.test(
        doc.text.slice(0, hit.start)
      ) &&
        /^\s*,\s*(?:one|a|my|the)\b/.test(doc.text.slice(hit.end))) ||
        (/\bno (?:problems?|issues?|faults?) (?:with|on)\s*$/.test(
          doc.text.slice(Math.max(0, hit.start - 40), hit.start)
        ) &&
          /^\s*(?:$|[.,;!?\n]|but\b|and\b)/.test(doc.text.slice(hit.end))) ||
        /^\s+(?:itself )?(?:(?:was checked and )?(?:is|was|remains) (?:working|up|online|available|operational|fine)|works(?: normally| fine| perfectly)?)\b(?=\s*(?:$|[.,;!?\n]|but\b|and\b|while\b|however\b))/.test(
          doc.text.slice(hit.end)
        ) ||
        /^\s+(?:itself )?(?:team (?:has been|was) asked for (?:advice|help)|(?:has )?passed (?:all )?(?:health checks|diagnostics)|(?:is|was|remains) (?:not (?:down|offline|unavailable)(?! (?:only|just)\b)|fine|healthy|unaffected|working (?:perfectly|normally|fine)|(?:running|operating) normally))\b/.test(
          doc.text.slice(hit.end, hit.end + 48)
        ))
    )
      continue;
    // A communication channel used to post a notice is not itself affected.
    if (
      /\b(?:put|posted|shared|published) (?:a|the|an) (?:notice|message|announcement|update|photo|picture|poster) (?:on|via|in)\s*$/.test(
        doc.text.slice(Math.max(0, hit.start - 64), hit.start)
      )
    )
      continue;
    const id = hit.entry.v;
    const mention = {
      id,
      name: hit.entry.name,
      localRule: hit.entry.localRule,
      failureFloor: hit.entry.failureFloor,
      start: hit.start,
      end: hit.end,
      quote: hit.quote
    };
    const existing = byId.get(id);
    if (existing) {
      existing.count += 1;
      existing.mentions.push(mention);
      // Prefer the longest alias as the quote ("power bi" over "pbi").
      if (hit.quote.length > existing.quote.length) existing.quote = hit.quote;
    } else {
      byId.set(id, {
        id,
        name: hit.entry.name,
        critical: hit.entry.critical,
        soleInstance: hit.entry.soleInstance,
        sharedInstance: hit.entry.sharedInstance,
        failureFloor: hit.entry.failureFloor,
        entityType: hit.entry.entityType,
        categories: hit.entry.categories || [],
        sourceNames: hit.entry.sourceNames || [],
        url: hit.entry.url,
        typicalLevel: hit.entry.typicalLevel,
        mainUse: hit.entry.mainUse,
        quote: hit.quote,
        count: 1,
        firstIndex: hit.start,
        mentions: [mention]
      });
    }
  }

  const systems = [...byId.values()].sort(
    (a, b) => b.count - a.count || a.firstIndex - b.firstIndex
  );

  return summarise(systems);
}

function summarise(systems) {
  const mentions = systems.flatMap((s) => s.mentions);

  return {
    systems,
    primary: systems[0] || null,
    criticalSystem: systems.some((s) => s.critical),
    sharedInstanceSystem: systems.some((s) => s.sharedInstance),
    soleInstanceSystem: systems.some((s) => s.soleInstance),
    // The strongest floor of any *mentioned* system. Callers that need the floor
    // of the system that is actually failing must use failingFloor() instead.
    failureFloor: systems.reduce((floor, s) => {
      if (!s.failureFloor) return floor;
      if (floor === 'P1') return floor;
      return s.failureFloor;
    }, null),
    mentions,
    evidence: systems.map((s) => ({
      quote: s.quote,
      meaning: s.name + ' identified',
      source: 'system'
    }))
  };
}

/** Associate each fault before applying criticality, shared tenancy or a minimum.
 * A nearby product with no floor competes on equal terms with a critical service. */
export function affectedSystems(doc, detected, symptom) {
  if (!symptom.hasFailure || !detected.mentions.length) return detected;
  const affected = new Set();
  for (const hit of symptom.failureHits) {
    const clause = doc.clauses[hit.clauseIndex];
    const previous = doc.clauses[hit.clauseIndex - 1];
    const heading = previous && detected.mentions.some((m) => previous.text.trim() === m.quote);
    const continuation =
      heading ||
      /^\s*(?:it|this service|the system|is still|is now|is down|remains)\b/.test(clause.text);
    let nearest = Infinity;
    let matches = [];
    for (const mention of detected.mentions) {
      const within = mention.start >= clause.start && mention.start < clause.end;
      if (
        !within &&
        !(
          continuation &&
          previous &&
          mention.start >= previous.start &&
          mention.start < previous.end
        )
      )
        continue;
      const gap =
        mention.end <= hit.start
          ? doc.text.slice(mention.end, hit.start)
          : doc.text.slice(hit.end, mention.start);
      if (/\b(?:printer|copier|laptop|projector|scanner)\b/.test(gap)) continue;
      if (
        /\b(?:checked|tested|logged into|reviewed)\s*$/.test(doc.text.slice(0, mention.start)) &&
        /^\s*(?:,|and)\s+\w/.test(gap)
      )
        continue;
      // A healthy comparison or the origin of a printable file is not
      // the target of the failure. Keep separate outage hits eligible.
      if (
        mention.end <= hit.start &&
        /^\s*(?:checks out (?:ok|fine)|looks (?:good|fine|ok))\s*[,;]/.test(gap)
      )
        continue;
      if (
        mention.start >= hit.end &&
        /\bprint\b/.test(hit.quote) &&
        /\b(?:(?:downloaded|exported|saved|generated) (?:from|by|in)|got out of|(?:pdf|document|file|list|report) from)\s*$/.test(
          gap
        )
      )
        continue;
      const distance = Math.max(0, hit.start - mention.end, mention.start - hit.end);
      if (distance < nearest) {
        matches = [];
        nearest = distance;
      }
      if (distance === nearest) matches.push(mention);
    }
    for (const mention of matches) {
      affected.add(mention);
      // A coordinated subject shares the plural predicate.
      if (/^are /.test(hit.quote)) {
        for (const other of detected.mentions) {
          if (
            other.end < mention.start &&
            /^\s+and\s+$/.test(doc.text.slice(other.end, mention.start))
          )
            affected.add(other);
        }
      }
    }
  }
  return summarise(
    detected.systems.filter((system) => system.mentions.some((m) => affected.has(m)))
  );
}

export function failingFloor(systemResult, symptom) {
  return failingService(systemResult, symptom)?.failureFloor || null;
}
export function failingService(systemResult, symptom) {
  if (!symptom?.hasFailure) return null;
  const mentions = systemResult?.mentions || [];
  return (
    mentions.find((m) => m.failureFloor === 'P1') || mentions.find((m) => m.failureFloor) || null
  );
}

/** Human-readable list: "Canvas and Edumate". */
export function describeSystems(systems) {
  if (!systems.length) return 'Not identified';
  if (systems.length === 1) return systems[0].name;
  const names = systems.map((s) => s.name);
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
}
