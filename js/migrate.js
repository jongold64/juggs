// Old ids in saved characters and what they are called now. clean() in character.js runs these first, so characters
// saved before the Lite rules still load. Anything with no new home is simply dropped by clean().

// Luck is no longer a skill (it is a Luck Roll, d20 + Serenity): '' empties its slot.
// The four casting skills became one, Cast, and Combat (Maneuver) folded into Combat (Melee) (2026-12-21).
export const SKILLS = { pilot: 'operate', language: 'knowledge', tactics: 'analyze', inspire: 'lead', resist: 'concentrate',
                        heal: 'cast', luck: '', 'cast-attack': 'cast', 'cast-defend': 'cast', 'cast-utility': 'cast',
                        channel: 'cast', 'combat-maneuver': 'combat-melee' };
const OLD_CAST = new Set(['cast-attack', 'cast-defend', 'cast-utility']);
export const SPECIALTIES = { skirmisher: 'sharpshooter', shaper: 'weaver', empath: 'martyr', infiltrator: 'chameleon', striker: 'basher' };
export const APTITUDES = { duelist: 'weapon-master', polymath: 'jack-of-all-trades' };

export const CONDITIONS = { dazed: 'stunned', routed: 'frightened', fascinated: 'charmed', exhausted: 'weakened',
                            enfeebled: 'weakened', sickened: 'weakened', concealed: 'hidden', invisible: 'hidden',
                            quickened: 'hasted', focused: 'inspired', rallied: 'inspired' };
export const EFFECTS = { gravity: 'force', concussive: 'sonic', nature: 'earth', air: 'force' };
// Armor types before Heavy became a tag (2026-12-21): the same Armor and a −1 Agility penalty at most.
export const ARMOR = { medium: { type: 'light', heavy: true }, heavy: { type: 'standard', heavy: true },
                       powered: { type: 'masterwork', heavy: false } };

// The Feats that bought Specialty Abilities are gone (they arrive by tier now); the four Surge Disciplines are one Feat.
const DROPPED_FEATS = new Set(['specialty-ability-2', 'specialty-ability-3', 'specialty-mastery-enhancement']);
const SURGE_DISCIPLINES = new Set(['surge-discipline-1', 'surge-discipline-2', 'surge-discipline-3', 'surge-discipline-4']);
// The four Expert crafting Feats became the Artificer Specialty: the first one held becomes that Specialty.
const ARTIFICER_FEATS = new Set(['modular-design', 'overclock', 'rapid-fabrication', 'salvage-expert']);
// The warrior-mage Feats became one Stepped Feat, Dabbler (2026-12-21): the first one held becomes Dabbler. The two
// Gated ones are gone (Arcane Supremacy stays).
const DABBLER_FEATS = new Set(['cantrip-access', 'power-access', 'channel-access', 'divine-intervention',
                               'power-unleashed', 'channel-mastery']);
const GATED_DABBLER = new Set(['power-unleashed', 'channel-mastery']);
// Gated Feats that are gone, and why: Abjure became a spell (2026-12-21); Warden of the Group became the Warden Feat's
// Legendary Step (2026-12-31).
const GONE_GATED = { 'radiant-authority': ['Radiant Authority', 'Abjure is a spell now'],
                     'warden-of-the-group': ['Warden of the Group', 'its free Lead is now the Warden Feat’s Legendary Step'] };

export const SOURCES = { weird: 'weird-science', element: 'nature' };
// Old Roles and what they are now: the nine Lite Roles became seven jobs (2026-11-17), and the Roles that had already
// become Archetypes follow them. The very old Infiltrator Role is now the new Infiltrator, so it is not renamed.
export const ROLES = { warrior: 'striker', ascetic: 'striker', scout: 'infiltrator', speaker: 'face', caster: 'controller',
                       channeler: 'leader', medic: 'leader',
                       skirmisher: 'infiltrator', hunter: 'infiltrator', berserker: 'striker', survivor: 'defender',
                       wayfinder: 'infiltrator', empath: 'face', artificer: 'expert', investigator: 'expert', polymath: 'expert',
                       weird: 'controller', psion: 'controller', shaper: 'controller', netrunner: 'expert' };
const ROLE_FEATS = { hunter: 'marked-prey', berserker: 'battle-fury', netrunner: 'net-diver', weird: 'weird-touched' };
// Example Powers from the old Player Book list, now spells.
const EXAMPLE_SPELLS = { mend: 'mend-wounds', 'untitled-psionic-power': 'telepathy' };
// Spells with D&D names, renamed 2026-12-29 (the old name is kept as the spell's analog).
const RENAMED_SPELLS = {
  'acid-arrow': 'caustic-bolt',
  'animate-dead': 'corpse-puppet',
  'burning-hands': 'flame-fan',
  'call-lightning': 'storm-call',
  'calm-emotions': 'soothe',
  'chain-lightning': 'arc-lightning',
  'charm-person': 'charm',
  'comprehend-languages': 'understanding',
  'cone-of-cold': 'frost-breath',
  'create-food-and-water': 'provision',
  'death-ward': 'grave-ward',
  'detect-evil': 'sense-malice',
  'detect-magic': 'sense-magic',
  'dimension-door': 'fold-space',
  'disguise-self': 'borrowed-face',
  'dispel-magic': 'unravel',
  'enhance-ability': 'empower',
  'false-life': 'borrowed-vigor',
  'feather-fall': 'drift',
  'fire-bolt': 'ember-shot',
  'flame-strike': 'pillar-of-fire',
  'fog-cloud': 'mist',
  'freedom-of-movement': 'unbound',
  'gaseous-form': 'mistform',
  'greater-restoration': 'restore',
  'guidance': 'guiding-word',
  'gust-of-wind': 'gale',
  'hideous-laughter': 'fit-of-laughter',
  'lay-on-hands': 'healing-touch',
  'lesser-restoration': 'cleanse',
  'locate-creature': 'seek',
  'mage-armor': 'warding-skin',
  'mending': 'repair',
  'meteor-storm': 'starfall',
  'minor-illusion': 'glamour',
  'mirror-image': 'doubles',
  'misty-step': 'flicker',
  'plane-shift': 'world-walk',
  'polymorph': 'reshape',
  'protection-from-evil': 'warding-circle',
  'raise-the-dead': 'call-back',
  'ray-of-frost': 'frost-lance',
  'remove-curse': 'lift-curse',
  'resist-elements': 'weather-ward',
  'sanctuary': 'refuge',
  'scorching-ray': 'searing-rays',
  'see-invisibility': 'unveil',
  'shield-of-faith': 'aegis',
  'shocking-grasp': 'live-wire',
  'speak-with-animals': 'beast-tongue',
  'speak-with-dead': 'grave-voice',
  'spider-climb': 'wall-crawl',
  'spirit-weapon': 'phantom-blade',
  'stone-skin': 'granite-skin',
  'thunderwave': 'thunderclap',
  'true-strike': 'sure-strike',
  'unseen-servant': 'phantom-helper',
  'vampiric-touch': 'draining-touch',
  'water-breathing': 'gills' };
const OLD_REACH = { close: 'touch', near: 'near', far: 'far', sight: 'distant', anywhere: 'anywhere' };
const OLD_TARGETS = { single: 'one', line: 'several', cone: 'several', burst: 'several', 'multi-3': 'several', 'multi-6': 'several' };
const OLD_DURATION = { instant: 'instant', rounds: 'scene', concentration: 'scene', minutes: 'scene', 'ten-minutes': 'hours', hours: 'hours' };

const rename = (map, id) => map[id] ?? id;
const isObj = x => x && typeof x === 'object' && !Array.isArray(x);

// A merged skill can land on one already in the list: keep the first and empty the slot, so the point or pick is free
// to spend again.
function renameSkills(list) {
  if (!list.some(s => s in SKILLS)) return list;
  const seen = new Set();
  return list.map(s => {
    const id = rename(SKILLS, s);
    if (id && seen.has(id)) return '';
    seen.add(id);
    return id;
  });
}

// A Power from the old point-budget builder or example list. What the new table cannot hold goes in its notes.
function migratePower(p) {
  if (p.example) return { spell: rename(EXAMPLE_SPELLS, p.example), notes: p.notes || '' };
  if (p.spell) return { ...p, spell: rename(RENAMED_SPELLS, p.spell) };
  if (p.range === undefined) return p;
  const conditions = (Array.isArray(p.conditions) ? p.conditions : []).map(x => rename(CONDITIONS, x));
  const old = [conditions.length ? `Conditions: ${conditions.join(', ')}` : '', p.summon ? `Summon: ${p.summon}` : '',
               p.focusItem ? 'Focus Item' : '', p.entityBlessing ? 'Entity Blessing' : ''].filter(Boolean).join('; ');
  return { name: p.name, source: rename(SOURCES, p.source), reach: OLD_REACH[p.range], targets: OLD_TARGETS[p.targets],
           duration: OLD_DURATION[p.duration], impact: conditions.length > 1 ? 'major' : 'none', force: 0,
           effect: rename(EFFECTS, p.effect), notes: [p.notes, old && `From the old builder: ${old}.`].filter(Boolean).join(' ') };
}

function migrateFeats(feats) {
  const out = {};
  let discipline = false, artificer = false, dabbler = false;
  for (const lv of Object.keys(feats).sort((a, b) => a - b)) {
    const f = feats[lv];
    if (DROPPED_FEATS.has(f)) continue;
    if (SURGE_DISCIPLINES.has(f)) {
      if (!discipline) out[lv] = 'surge-discipline';
      discipline = true;
    } else if (typeof f === 'string' && f.startsWith('role:')) {
      out[lv] = `role:${rename(ROLES, f.slice(5))}`;
    } else if (typeof f === 'string' && f.startsWith('specialty:')) {
      out[lv] = `specialty:${rename(SPECIALTIES, f.slice(10))}`;
    } else if (DABBLER_FEATS.has(f)) {
      if (!dabbler) out[lv] = 'dabbler';
      dabbler = true;
    } else if (ARTIFICER_FEATS.has(f)) {
      if (!artificer) out[lv] = 'specialty:artificer';
      artificer = true;
    } else out[lv] = f;
  }
  return out;
}

// Near-twin Feats merged into one (2026-12-21), and Specialty Masteries folded into their Specialty's Legendary Step.
export const MERGED_FEATS = {
  'situational-awareness': 'danger-sense', 'first-move': 'danger-sense', unconquerable: 'iron-will',
  'mental-fortress': 'shrug-it-off', 'sure-hands': 'skill-training', 'rapid-recovery': 'second-wind',
  'domain-adaptability': 'pool-transfer', 'spirit-over-flesh': 'pool-transfer', 'serene-guard': 'guarded',
  'predators-eye': 'marked-prey', ricochet: 'sharpshooter', cleave: 'basher', 'reckless-assault': 'battle-fury',
  'skirmishers-step': 'fleet', 'finesse-fighter': 'weapon-training', 'analytical-eye': 'sharp-eye',
  'field-analyst': 'sharp-eye', 'tactical-mind': 'read-the-room', 'social-grace': 'read-the-room',
  'deep-knowledge': 'lore-master', 'network-runner': 'broker', 'information-broker': 'broker',
  'surgical-precision': 'combat-triage', pharmacology: 'combat-triage', 'ghost-protocol': 'net-diver',
  'adaptive-countermeasures': 'net-diver', 'neural-overload': 'system-exploit', 'rallying-cry': 'warden',
  'courage-under-fire': 'anchor', 'compelling-voice': 'silver-tongue', 'fear-no-one': 'iron-negotiator',
  unreadable: 'iron-negotiator', 'combat-conditioning': 'martial-training', 'abjurers-authority': 'unshakeable-faith',
  'berserkers-threshold': 'legendary-endurance', 'resolve-incarnate': 'unbreakable', 'evasive-mastery': 'uncanny-reflexes',
  'ghost-step': 'ghost', 'untouchable-reputation': 'legendary-presence', 'ironclad-argument': 'social-supremacy',
  'arcane-warrior': 'iron-body', 'power-surge-mastery': 'surge-discipline',
  paragon: 'inevitable',  // renamed 2026-12-28: "Paragon" now names Level 20
  countermind: 'counter-power', 'arcane-rebound': 'counter-power',  // merged 2026-12-29
  // Feat bonuses standardized (2026-12-31): three Feats renamed to become the bonus Feats, and eight merged.
  'weapon-specialist': 'weapon-training', 'hard-to-hit': 'guarded', 'versatile-training': 'skill-training',
  'brutal-strike': 'basher', 'counter-stance': 'duelist', 'steady-aim': 'sharpshooter', 'steady-presence': 'anchor',
  'born-leader': 'warden', 'true-sight': 'seeker', 'shadow-broker': 'broker', 'master-deceiver': 'chameleon',
};
export const MASTERIES = {
  'last-bastion': 'Guardian', frenzy: 'Battle Fury', phantom: 'Sharpshooter', 'bone-crusher': 'Brawler', 'war-cry': 'Warden',
  'the-listener': 'Seeker', 'the-debt-web': 'Broker', 'burn-the-asset': 'Chameleon', 'living-conduit': 'Conduit',
  'overwhelming-power': 'Invoker', 'reality-sculptor': 'Weaver', 'anti-magic-field': 'Theorist', masterwork: 'Artificer',
};
function mergeFeats(c, featById) {
  const notes = [];
  const name = id => featById(id)?.name || id;
  const held = new Map();      // Feat now -> the old id that first brought it, so taking one Feat twice keeps both Steps
  if (isObj(c.feats)) {
    for (const lv of Object.keys(c.feats).sort((a, b) => a - b)) {
      const old = c.feats[lv];
      if (old in MASTERIES) {
        delete c.feats[lv];
        notes.push(`Level ${lv}: that Specialty Mastery is now part of the ${MASTERIES[old]} Feat's Legendary Step. The slot is open.`);
        continue;
      }
      // Taking a Feat again is allowed now (2026-12-27); only a Feat merged into one already held empties its slot.
      const f = MERGED_FEATS[old] || old;
      if (f !== old && held.has(f) && held.get(f) !== old) {
        delete c.feats[lv];
        notes.push(`Level ${lv}: that Feat merged into ${name(f)}, which you already have. The slot is open.`);
        continue;
      }
      if (!held.has(f)) held.set(f, old);
      c.feats[lv] = f;
    }
  }
  if (c.bonusFeat in MERGED_FEATS && held.has(MERGED_FEATS[c.bonusFeat]) && held.get(MERGED_FEATS[c.bonusFeat]) !== c.bonusFeat) {
    c.bonusFeat = MERGED_FEATS[c.bonusFeat];
    notes.push(`Your Stepped Feat in place of a Specialty merged into ${name(c.bonusFeat)}, which you already have. Choose another.`);
    c.bonusFeat = '';
  } else if (c.bonusFeat in MERGED_FEATS) c.bonusFeat = MERGED_FEATS[c.bonusFeat];
  if (c.capstone in MASTERIES) {
    notes.push(`Your Capstone, a Specialty Mastery, is now part of the ${MASTERIES[c.capstone]} Feat's Legendary Step. Choose another.`);
    c.capstone = '';
  } else if (c.capstone in MERGED_FEATS) {
    c.capstone = MERGED_FEATS[c.capstone];
    if (held.has(c.capstone)) { notes.push(`Your Capstone merged into ${name(c.capstone)}, which you already have. Choose another.`); c.capstone = ''; }
  }
  if (notes.length) c.notes = [c.notes, ...notes.map(n => `Old save: ${n}`)].filter(Boolean).join('\n');
}

// The first open Feat slot from a level, then any open slot. Null when none is open.
function openSlot(c, featLevels, from) {
  const level = Number.isInteger(c.level) ? c.level : 1;
  const open = featLevels.filter(lv => lv <= level && !c.feats[lv]);
  return open.find(lv => lv >= from) ?? open[open.length - 1] ?? null;
}

// Roles no longer advance at tier changes. A cut Role becomes its core Role; a further Role and a cut Role's Feat each
// need a Feat slot. What does not fit goes in the notes, so the player can see it was there.
function migrateRoles(c, featLevels) {
  if (!c.role && !isObj(c.roleAdvances) && !(c.role in ROLES)) return;
  const old = [[1, c.role], ...Object.entries(isObj(c.roleAdvances) ? c.roleAdvances : {}).map(([lv, r]) => [Number(lv), r])]
    .filter(([lv, r]) => r && lv <= (c.level || 1)).sort((a, b) => a[0] - b[0]);
  delete c.roleAdvances;
  if (!old.length) return;
  c.feats = isObj(c.feats) ? c.feats : {};
  c.role = rename(ROLES, c.role || old[0][1]);
  const wanted = [];
  const seen = new Set([c.role]);
  for (const [lv, r] of old) {
    const now = rename(ROLES, r);
    if (!seen.has(now)) { seen.add(now); wanted.push([lv, `role:${now}`]); }
    if (ROLE_FEATS[r] && !Object.values(c.feats).includes(ROLE_FEATS[r])) wanted.push([lv, ROLE_FEATS[r]]);
  }
  const lost = [];
  for (const [lv, value] of wanted) {
    const slot = openSlot(c, featLevels, lv);
    if (slot) c.feats[slot] = value; else lost.push(value.replace('role:', ''));
  }
  if (lost.length) {
    c.notes = [c.notes, `Old save: no Feat slot was open for ${lost.join(', ')}.`].filter(Boolean).join('\n');
  }
}

// The Ascetic Role became a Specialty: it takes the free Specialty if that is empty, or an open Feat slot.
function keepAscetic(c, featLevels) {
  c.specialties = Array.isArray(c.specialties) ? c.specialties : [];
  c.feats = isObj(c.feats) ? c.feats : {};
  if (c.specialties.some(s => s?.id === 'ascetic') || Object.values(c.feats).includes('specialty:ascetic')) return;
  if (!c.specialties.length) { c.specialties = [{ id: 'ascetic', level: 1 }]; return; }
  const slot = openSlot(c, featLevels, 1);
  if (slot) c.feats[slot] = 'specialty:ascetic';
  else c.notes = [c.notes, 'Old save: the Ascetic Role is now a Specialty, and no Feat slot was open for it.'].filter(Boolean).join('\n');
}

// A further Specialty now needs a Feat slot. An old free second Specialty takes the first open slot from the level it
// was taken, then any open slot; with none open it stays where it is and the builder warns.
function moveSpecialties(c, featLevels) {
  if (!Array.isArray(c.specialties) || c.specialties.length < 2 || !isObj(c.feats)) return;
  const kept = c.specialties.slice(0, 1);
  for (const s of c.specialties.slice(1)) {
    const slot = openSlot(c, featLevels, s?.level || 1);
    if (slot && s?.id) c.feats[slot] = `specialty:${s.id}`; else kept.push(s);
  }
  c.specialties = kept;
}

// Specialties became Stepped Feats with the same ids (2026-12-27). A Specialty in a Feat slot is that Feat now; the
// free Specialty becomes the second Level 1 Feat (bonusFeat), unless that was already taken.
function specialtiesToFeats(c) {
  if (isObj(c.feats)) {
    for (const lv of Object.keys(c.feats)) {
      const f = c.feats[lv];
      if (typeof f === 'string' && f.startsWith('specialty:')) c.feats[lv] = f.slice(10);
    }
  }
  const specs = Array.isArray(c.specialties) ? c.specialties.filter(s => isObj(s) && typeof s.id === 'string') : [];
  const lost = [];
  for (const s of specs) {
    if (!c.bonusFeat) c.bonusFeat = s.id;
    else lost.push(s.id);
  }
  if (lost.length) {
    c.notes = [c.notes, `Old save: Specialties are Feats now, and ${lost.join(', ')} had no Feat slot to go to.`]
      .filter(Boolean).join('\n');
  }
  delete c.specialties;
}

// Level 17 gives one Feat, the Capstone (2026-12-21). An old Level 17 Feat becomes the Capstone when it is Gated and no
// Capstone was chosen; otherwise it moves to an open Feat slot, or is named in the notes.
function moveLevel17(c, featLevels, featById) {
  if (!featLevels.length || featLevels.includes(17) || !isObj(c.feats) || !(17 in c.feats)) return;
  const f = c.feats[17];
  delete c.feats[17];
  if (!f) return;
  if (!c.capstone && featById(f)?.kind === 'gated') { c.capstone = f; return; }
  const slot = openSlot(c, featLevels, 1);
  if (slot) { c.feats[slot] = f; return; }
  const name = featById(f)?.name || String(f).replace(/^(role|specialty):/, '');
  c.notes = [c.notes, `Old save: Level 17 now gives one Feat, the Capstone, so ${name} no longer has a slot.`]
    .filter(Boolean).join('\n');
}

// Noble and Street Survivor were Backgrounds that repeated an Origin: they are now the Highborn and Street Survivor
// Origins. Corporate Asset, Haunted and Voidtouched were Origins and are now Threads.
const BACKGROUND_TO_ORIGIN = { noble: ['highborn', 'Noble', 'Highborn'],
                               'street-survivor': ['street-survivor', 'Street Survivor', 'Street Survivor'] };
const ORIGIN_TO_THREAD = { 'corporate-asset': 'Corporate Asset', haunted: 'Haunted', voidtouched: 'Voidtouched' };
function moveOriginsAndBackgrounds(c) {
  const note = text => { c.notes = [c.notes, `Old save: ${text}`].filter(Boolean).join('\n'); };
  if (c.origin in ORIGIN_TO_THREAD) {
    const name = ORIGIN_TO_THREAD[c.origin];
    if (!c.thread) c.thread = c.origin;
    c.origin = '';
    note(`${name} is a Thread now, not an Origin. Choose an Origin.`);
  }
  if (c.aptitude in BACKGROUND_TO_ORIGIN) {
    const [origin, name, originName] = BACKGROUND_TO_ORIGIN[c.aptitude];
    if (!c.origin) c.origin = origin;
    c.aptitude = '';
    c.aptitudeSkills = [];
    note(`the ${name} Background is now part of the ${originName} Origin. Choose a new Background.`);
  }
}
// Races and Origins became two picks (2026-12-24): a hero takes a Race (one of the lineages) and an Origin (upbringing or
// circumstance). An old save's lineage Origin becomes its Race, with its choice and Standard's skill picks.
const LINEAGES = new Set(['standard', 'stoneborn', 'forgeborn', 'skyborn', 'drakeblood', 'sylvan', 'feolin', 'smallfolk',
                          'greenskin', 'giantborn', 'ironhide', 'verdant', 'deepkin', 'crystalline', 'mycelian']);
function splitRace(c) {
  if (c.race !== undefined || !LINEAGES.has(c.origin)) return;
  c.race = c.origin; c.raceChoice = c.originChoice || ''; c.racePicks = Array.isArray(c.originPicks) ? c.originPicks : [];
  c.origin = ''; c.originChoice = ''; delete c.originPicks;
  c.notes = [c.notes, 'Old save: Race and Origin are two picks now. Your old Origin is your Race; choose an Origin.']
    .filter(Boolean).join('\n');
}
export function migrate(raw, featLevels = [], featById = () => undefined) {
  if (!isObj(raw)) return raw;
  const c = { ...raw };
  // Channel as a Focus Skill gave the Spirit Source by default; Cast now gives Arcane unless another Source is chosen,
  // so a Channel caster keeps Spirit as a chosen Source.
  if (Array.isArray(c.focus) && c.focus.some(s => s === 'channel' || s === 'heal') && !c.focus.some(s => OLD_CAST.has(s))
      && !(Array.isArray(c.powerSources) && c.powerSources.length)) c.powerSources = ['spirit'];
  if (Array.isArray(c.focus)) c.focus = renameSkills(c.focus);
  if (Array.isArray(c.aptitudeSkills)) c.aptitudeSkills = renameSkills(c.aptitudeSkills);
  if (Array.isArray(c.overlapPicks)) c.overlapPicks = c.overlapPicks.map(s => rename(SKILLS, s));
  delete c.skillPoints;          // skill ranks are set by tier now (decided 2026-12-20)
  if (Array.isArray(c.items)) {
    c.items = c.items.map(it => (isObj(it) && typeof it.appliesTo === 'string' && it.appliesTo.startsWith('skill:')
      ? { ...it, appliesTo: `skill:${rename(SKILLS, it.appliesTo.slice(6))}` } : it));
  }
  if (isObj(c.play) && Array.isArray(c.play.conditions)) {
    c.play = { ...c.play, conditions: [...new Set(c.play.conditions.map(x => rename(CONDITIONS, x)))] };
  }
  if (isObj(c.signature)) {
    const sig = c.signature;
    c.signature = { ...sig, offensive: rename(EFFECTS, sig.offensive), utility: rename(EFFECTS, sig.utility) };
    if (Array.isArray(sig.extra)) c.signature.extra = sig.extra.map(s => rename(EFFECTS, s));
  }
  if (Array.isArray(c.weapons)) c.weapons = c.weapons.map(w => (isObj(w) ? { ...w, effect: rename(EFFECTS, w.effect) } : w));
  if (Array.isArray(c.powers)) {
    c.powers = c.powers.map(p => (isObj(p) ? migratePower(p) : p));
  }
  if (Array.isArray(c.powerSources)) c.powerSources = c.powerSources.map(s => rename(SOURCES, s));
  c.aptitude = rename(APTITUDES, c.aptitude);
  moveOriginsAndBackgrounds(c);
  splitRace(c);
  if (Array.isArray(c.specialties)) {
    c.specialties = c.specialties.map(s => (isObj(s) ? { ...s, id: rename(SPECIALTIES, s.id) } : s));
  }
  const wasAscetic = c.role === 'ascetic' || (isObj(c.feats) && Object.values(c.feats).includes('role:ascetic'));
  if (isObj(c.feats)) c.feats = migrateFeats(c.feats);
  if (DABBLER_FEATS.has(c.bonusFeat)) c.bonusFeat = isObj(c.feats) && Object.values(c.feats).includes('dabbler') ? '' : 'dabbler';
  if (GATED_DABBLER.has(c.capstone)) {
    c.notes = [c.notes, 'Old save: your Gated Feat (Power Unleashed or Channel Mastery) is now part of the Dabbler Feat.']
      .filter(Boolean).join('\n');
    c.capstone = '';
  }
  const gone = [...Object.values(isObj(c.feats) ? c.feats : {}), c.capstone].filter(f => f in GONE_GATED);
  if (gone.length) {
    c.notes = [c.notes, ...gone.map(f => `Old save: ${GONE_GATED[f][0]} is gone; ${GONE_GATED[f][1]}. Its slot is open.`)]
      .filter(Boolean).join('\n');
    if (isObj(c.feats)) for (const lv of Object.keys(c.feats)) if (c.feats[lv] in GONE_GATED) delete c.feats[lv];
    if (c.capstone in GONE_GATED) c.capstone = '';
  }
  mergeFeats(c, featById);
  migrateRoles(c, featLevels);
  if (wasAscetic) keepAscetic(c, featLevels);
  moveSpecialties(c, featLevels);
  moveLevel17(c, featLevels, featById);
  specialtiesToFeats(c);
  if (typeof c.originChoice === 'string') c.originChoice = c.originChoice.replace('(+1 Tactics)', '(+1 Analyze)');
  return c;
}
