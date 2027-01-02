// Checks for rules.js and character.js, using the real data files. Open tests.html through the local server.
import { loadData } from './data.js';
import { newCharacter, clean } from './character.js';
import * as R from './rules.js';
import { weirdResult } from './weird.js';
// The screen modules are imported only so a syntax error in one fails this page too. app.js renders on load, so it is
// left out, but these cover the modules it imports.
import './storage.js';
import './requirements-text.js';
import './sheet.js';
import './tab-gear.js';
import './tab-powers.js';
import './tab-roles.js';
import './tab-rules.js';
import './tab-vehicles.js';

const results = [];
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function check(name, actual, expected) {
  results.push({ name, pass: same(actual, expected), actual, expected });
}

const D = await loadData('data/');
const make = (changes = {}) => clean(D, { ...newCharacter(), ...changes });

// Tiers
check('Level 1 is Novice', R.tierFor(D, 1).id, 'novice');
check('Level 9 is Veteran', R.tierFor(D, 9).id, 'veteran');
check('Level 20 is Legendary', R.tierFor(D, 20).id, 'legendary');
check('Veteran Effort maximum is 5', R.tierFor(D, 9).surge_max, 5);
check('Heroic Boon threshold is 15', R.tierFor(D, 13).boon_threshold, 15);

// Pools: extra boxes go Healthy, Hurt, Injured, repeating; Broken is the last box.
const sizes = bands => bands.map(b => b.boxes);
check('15-box pool bands', sizes(R.poolBands(D, 0)), [5, 5, 4, 1]);
check('16-box pool bands', sizes(R.poolBands(D, 1)), [6, 5, 4, 1]);
check('18-box pool bands', sizes(R.poolBands(D, 3)), [6, 6, 5, 1]);
check('20-box pool bands', sizes(R.poolBands(D, 5)), [7, 7, 5, 1]);
check('Broken is box 20 at 20 boxes', R.poolBands(D, 5)[3].from, 20);
check('Pool size at Level 1', R.pools(D, make()).stamina.size, 15);
check('Pool size at Level 4', R.pools(D, make({ level: 4 })).mana.size, 16);
check('Pool size at Level 20', R.pools(D, make({ level: 20 })).resolve.size, 20);
check('Toughened adds a box to each pool', R.pools(D, make({ feats: { 1: 'toughened' } })).mana.size, 16);
check('Legendary Endurance: +2 Stamina at the end of Injured',
  sizes(R.pools(D, make({ level: 11, feats: { 11: 'legendary-endurance' } })).stamina.bands), [6, 6, 6, 1]);
check('Defender Step 2 adds a Healthy Stamina box',
  sizes(R.pools(D, make({ level: 5, role: 'defender' })).stamina.bands), [7, 5, 4, 1]);
check('Band for 12 marked boxes of 15', R.bandAt(R.poolBands(D, 0), 12).id, 'injured');

// Ability Scores
const spread = { str: 4, tou: 3, agi: 3, int: 2, wil: 2, acu: 2, bel: 1, mor: 1, ser: 2 };
check('BP spent', R.bpSpent(spread), 20);
check('Primary Domain from Build Points', R.primaryDomain(make({ base: spread })), 'body');
check('Tie goes to the chosen Domain',
  R.primaryDomain(make({ base: { str: 3, tou: 2, agi: 2, int: 3, wil: 2, acu: 2, bel: 2, mor: 2, ser: 2 },
                         primaryDomain: 'mind' })), 'mind');
check('Aptitude bonuses add to scores', R.abilityScores(D, make({ base: spread, aptitude: 'soldier' })).str, 5);
const whole = { aptitude: 'soldier', race: 'standard', origin: 'street-survivor', thread: 'debt' };
check('No creation problems for a valid spread', R.creationProblems(D, make({ base: spread, ...whole })), []);
check('Race, Origin, Background and Thread are all required', R.creationProblems(D, make({ base: spread })),
  ['Choose a Background.', 'Choose a Race.', 'Choose an Origin.', 'Choose a Thread.']);
check('16 Races (lineages) and 7 Origins', ['lineage', 'circumstance'].map(k => D.origins.filter(o => o.kind === k).length), [16, 7]);
{
  const cel = make({ race: 'veilborn', raceChoice: 'celestial', veil: { second: 'fire', sign: 'halo light' } });
  check('Veilborn Celestial resists Radiant and its chosen Effect at Level 1', [R.veilborn(D, cel).resist, R.veilborn(D, cel).di], [['radiant', 'fire'], []]);
  check('immunity to its own Effect at Level 7, to the chosen one at 15', [7, 15].map(level => R.veilborn(D, cel, level).di), [['radiant'], ['radiant', 'fire']]);
  check('Celestial can\'t choose Void, Necrotic or Healing', ['void', 'necrotic', 'healing', 'radiant'].map(e => R.veilSecondChoices(D, cel).includes(e)), [false, false, false, false]);
  check('An opposed second choice is ignored', R.veilborn(D, make({ race: 'veilborn', raceChoice: 'fiendish', veil: { second: 'radiant' } })).second, '');
  const ele = make({ race: 'veilborn', raceChoice: 'elemental', veil: { effect: 'fire', second: 'cold', gift: 'surge' } });
  check('Elemental picks its element; its opposite is out', [R.veilborn(D, ele).own, R.veilborn(D, ele).second, R.veilSecondChoices(D, ele).includes('water')], ['fire', '', false]);
  check('A line with one gift has it; a line with three uses the pick', [R.veilborn(D, cel).gift.id, R.veilborn(D, ele).gift.id], ['flare', 'surge']);
  check('Veilborn picks are dropped for other Races', clean(D, { race: 'stoneborn', veil: { second: 'fire' } }).veil.second, '');
}
check('A Race must be a lineage and an Origin a circumstance', (x => [x.race, x.origin])(clean(D, { race: 'highborn', origin: 'sylvan' })), ['', '']);
check('Old save: a lineage Origin becomes the Race, with its choice and picks',
  (x => [x.race, x.raceChoice, x.racePicks, x.origin, x.notes.includes('choose an Origin')])(
    clean(D, { origin: 'standard', originPicks: ['trade', 'perform'] })), ['standard', '', ['trade', 'perform'], '', true]);
check('Old save: a Drakeblood keeps its Effect choice as its Race choice',
  (x => [x.race, x.raceChoice])(clean(D, { origin: 'drakeblood', originChoice: 'fire' })), ['drakeblood', 'fire']);
check('Old save: an upbringing Origin stays the Origin, with no note', (x => [x.race, x.origin, x.notes])(clean(D, { origin: 'highborn' })), ['', 'highborn', '']);
check('A saved Race is not split again', (x => [x.race, x.origin, x.notes])(clean(D, { race: 'sylvan', origin: 'wyldkin' })), ['sylvan', 'wyldkin', '']);
check('A Thread of your own needs words', R.creationProblems(D, make({ base: spread, ...whole, thread: 'custom' })), ['Write your Thread.']);
check('Threads: world and story examples, plus your own', ['world', 'story', undefined].map(t => D.threads.filter(x => x.tie === t).length), [7, 5, 1]);
check('23 Origins and 23 Backgrounds', [D.origins.length, D.aptitudes.length], [23, 23]);
check('Dark-place Origins see in total darkness, not magical darkness',
  ['stoneborn', 'greenskin', 'deepkin', 'mycelian'].every(o => D.originsById.get(o).trait.startsWith('See in total darkness, but not magical darkness.')), true);
check('Old Noble Background becomes the Highborn Origin', (x => [x.aptitude, x.origin, x.notes.includes('Highborn')])(clean(D, { aptitude: 'noble' })), ['', 'highborn', true]);
check('Old Street Survivor Background keeps a chosen Origin', (x => [x.aptitude, x.origin])(clean(D, { aptitude: 'street-survivor', origin: 'highborn' })), ['', 'highborn']);
check('Old Haunted Origin becomes a Thread', (x => [x.origin, x.thread])(clean(D, { origin: 'haunted' })), ['', 'haunted']);
check('Aptitude can push a Score to 5 but not 6',
  R.creationProblems(D, make({ base: { ...spread, str: 5, tou: 2 }, aptitude: 'soldier' })).length > 0, true);
check('Even-level increases count', R.abilityScores(D, make({ level: 4, base: spread,
  abilityIncreases: { 2: 'int', 4: 'int' } })).int, 4);
check('Increase at an odd level is ignored', R.abilityScores(D, make({ level: 3, base: spread,
  abilityIncreases: { 3: 'int' } })).int, 2);
check('Governing Ability cap at Seasoned is 7', R.abilityCap(D, make({ governing: 'str' }), 'str', 5), 7);
check('Other Ability cap stays 5', R.abilityCap(D, make({ governing: 'str' }), 'int', 20), 5);
check('Other two Scores in the governing Domain cap at 6 from Veteran',
  [R.abilityCap(D, make({ governing: 'str' }), 'tou', 8), R.abilityCap(D, make({ governing: 'str' }), 'tou', 9)], [5, 6]);
const allAt = n => Object.fromEntries(R.ABILITIES.map(a => [a, n]));
check('Domain Mastery is gone', typeof R.domainMastery, 'undefined');
check('The governing Ability sets the Primary Domain', R.primaryDomain(make({ base: spread, governing: 'bel' })), 'spirit');

// Skills
const focus = ['combat-melee', 'endure', 'athletics', 'analyze', 'observe', 'evasion'];
const fighter = make({ base: spread, focus });
check('Focus Skill starts at 2', R.skillRank(D, fighter, 'endure'), 2);
check('Other skill starts at 1', R.skillRank(D, fighter, 'stealth'), 1);
check('Aptitude bonus skill becomes Focus', R.focusInfo(D, make({ focus, aptitude: 'savage' })).focus.has('survive'), true);
check('Overlap with a Focus Skill is recorded', R.focusInfo(D, make({ focus, aptitude: 'savage' })).overlaps.length, 1);
check('Overlap +1 goes to the picked skill',
  R.skillRank(D, make({ focus, aptitude: 'savage', overlapPicks: ['stealth'] }), 'stealth'), 2);
check('From Level 2 a Focus Skill sits at its tier cap', R.skillRank(D, make({ level: 2, focus }), 'endure'), 3);
check('From Level 2 another skill sits at its tier cap', R.skillRank(D, make({ level: 4, focus }), 'stealth'), 2);
check('Legendary ranks are 7 and 6', [R.skillRank(D, make({ level: 17, focus }), 'endure'), R.skillRank(D, make({ level: 20, focus }), 'stealth')], [7, 6]);
check('An overlap +1 is a lasting bonus past the cap',
  R.skillRank(D, make({ level: 9, focus, aptitude: 'savage', overlapPicks: ['stealth'] }), 'stealth'), 5);
check('Skill total = Ability + rank', R.skillTotal(D, fighter, 'combat-melee'), 4 + 2);
check('Persuade uses the best Score in the Primary Domain', R.skillAbility(D, fighter, 'persuade', spread), 'str');
const agile = { ...spread, str: 2, agi: 5 };
check('Every social skill follows the Primary Domain, Deceive too',
  ['deceive', 'intimidate', 'perform', 'network', 'trade'].map(id => R.skillAbility(D, make({ base: agile, focus }), id, agile)), ['agi', 'agi', 'agi', 'agi', 'agi']);
check('Combat (Maneuver) and the four casting skills are gone',
  ['combat-maneuver', 'cast-attack', 'cast-defend', 'cast-utility', 'channel'].some(id => D.skillsById.has(id)), false);
check('Cast rolls with its Power Source Ability', R.skillAbility(D, make({ genres: ['magic'], focus: ['cast'], powerSources: ['divine'],
  base: { ...spread, bel: 4, mor: 3 } }), 'cast', { ...spread, bel: 4, mor: 3 }), 'bel');
check('Novice Focus cap is 3', R.skillCap(D, fighter, 'endure', 1), 3);
check('Novice other cap is 2', R.skillCap(D, fighter, 'stealth', 1), 2);
check('Setting skills hidden without their setting', R.availableSkills(D, make()).some(s => s.id === 'cast'), false);
check('Magic setting shows Cast', R.availableSkills(D, make({ genres: ['magic'] })).some(s => s.id === 'cast'), true);
check('Weird Magic needs Magic on too',
  R.availableSkills(D, make({ genres: ['weird-magic'] })).some(s => s.id === 'weird-control'), false);

// Roles
check('Seven Roles and twenty-two Archetypes', [D.roles.length, D.archetypes.length], [7, 22]);
check('Archetype Signatures are Effects or Maneuvers', D.archetypes.every(x => D.effectsById.has(x.signature_effect) || D.maneuversById.has(x.signature_effect)), true);
check('Starting Role is Step 1', R.roleSteps(D, make({ role: 'striker' })), { striker: 1 });
check('A Role has the Steps its tier has reached', R.roleSteps(D, make({ level: 13, role: 'striker' })), { striker: 4 });
check('A further Role sits in a Feat slot and starts at Step 1',
  R.roleSteps(D, make({ level: 9, role: 'striker', feats: { 7: 'role:defender' } })), { striker: 3, defender: 1 });
check('Taking a further Role again gives its next Step',
  R.roleSteps(D, make({ level: 9, role: 'striker', feats: { 7: 'role:defender', 9: 'role:defender' } })), { striker: 3, defender: 2 });
check('Not before its slot', R.roleSteps(D, make({ level: 5, role: 'striker', feats: { 7: 'role:defender' } })), { striker: 2 });
check('Old Role advancement: same Role just drops', clean(D, { level: 9, role: 'warrior', roleAdvances: { 5: 'warrior', 9: 'warrior' } }).feats, {});
check('Old second Role takes an open slot', clean(D, { level: 9, role: 'warrior', roleAdvances: { 5: 'defender' } }).feats, { 5: 'role:defender' });
check('Cut Role becomes its core Role', clean(D, { role: 'investigator' }).role, 'expert');
check('Artificer becomes Expert', clean(D, { role: 'artificer' }).role, 'expert');
check('Cut Role keeps its Feat', (x => [x.role, x.feats[1]])(clean(D, { role: 'hunter' })), ['infiltrator', 'marked-prey']);
check('No open slot: it goes in the notes', /battle-fury/.test(clean(D, { role: 'berserker', feats: { 1: 'toughened' } }).notes), true);
check('Old warrior-mage Feats become one Dabbler', clean(D, { level: 9, genres: ['magic'], base: { ...newCharacter().base, int: 2 }, feats: { 1: 'cantrip-access', 3: 'power-access', 5: 'toughened' } }).feats, { 1: 'dabbler', 5: 'toughened' });
check('Old Gated Power Unleashed leaves a note', /Dabbler/.test(clean(D, { level: 13, capstone: 'power-unleashed' }).notes), true);
check('The 19 former Specialties are Stepped Feats with two bonus skills', D.feats.filter(f => f.bonus_skills).map(f => [f.kind, f.bonus_skills.length].join()).filter(x => x === 'stepped,2').length, 19);
check('Basher keeps one ability at Novice', /^Knockback/.test(D.featsById.get('basher').steps[0].text), true);
check('Paladin Archetype takes Dabbler', D.archetypes.find(a => a.id === 'paladin')?.feat, 'dabbler');
check('A second clean changes nothing', (x => clean(D, x))(clean(D, { level: 9, role: 'hunter', roleAdvances: { 5: 'defender' } })).feats, clean(D, { level: 9, role: 'hunter', roleAdvances: { 5: 'defender' } }).feats);
check('Old Element Source becomes Nature', clean(D, { powerSources: ['element'] }).powerSources, ['nature']);
check('Two Feats at Level 1', R.featsTaken(D, make({ feats: { 1: 'fleet' }, bonusFeat: 'toughened' })), ['fleet', 'toughened']);
check('The second Level 1 Feat must be Stepped', make({ bonusFeat: 'ghost' }).bonusFeat, '');
check('The same Feat twice at Level 1 is flagged', R.featProblems(D, make({ feats: { 1: 'duelist' }, bonusFeat: 'duelist' })).length, 1);
check('Frenzy is gone: it repeated Battle Fury', [D.featsById.has('frenzy'), D.featsById.get('basher').steps[4].text.includes('Frenzy')], [false, false]);
check('Countermind and Arcane Rebound are now Counter Power', [D.featsById.has('countermind'), D.featsById.has('arcane-rebound'), D.featsById.get('counter-power')?.domain, (() => { const c = clean(D, { level: 13, feats: { 1: 'countermind', 13: 'arcane-rebound' } }); return [c.feats[1], c.feats[13] ?? '', /Counter Power/.test(c.notes)]; })()], [false, false, 'universal', ['counter-power', '', true]]);
check('Paragon is now Inevitable, and old saves follow', [D.featsById.has('paragon'), D.featsById.get('inevitable')?.name, clean(D, { level: 17, capstone: 'paragon' }).capstone], [false, 'Inevitable', 'inevitable']);
check('91 Feats: 68 Stepped, 23 Gated', [D.feats.length, D.feats.filter(f => f.kind === 'stepped').length], [91, 68]);
check('No Feat requirement names a merged Feat', D.feats.some(f => /\b(Cleave|Rallying Cry|Unconquerable|Pharmacology|Neural Overload)\b/.test(f.prerequisite_text)), false);
// Feat bonuses standardized (2026-12-31): renamed and merged Feats keep every Step taken.
check('A renamed bonus Feat keeps both Steps', clean(D, { level: 5, feats: { 1: 'weapon-specialist', 5: 'weapon-specialist' } }).feats, { 1: 'weapon-training', 5: 'weapon-training' });
check('A merged Feat taken twice keeps both Steps', clean(D, { level: 5, feats: { 1: 'brutal-strike', 5: 'brutal-strike' } }).feats, { 1: 'basher', 5: 'basher' });
check('A merged Feat into one already held still opens its slot', clean(D, { level: 3, feats: { 1: 'duelist', 3: 'counter-stance' } }).feats, { 1: 'duelist' });
check('Old bonus Feat and a Feat slot of the same Feat both stay', (x => [x.bonusFeat, x.feats[3]])(clean(D, { level: 3, feats: { 1: 'fleet', 3: 'hard-to-hit' }, bonusFeat: 'hard-to-hit' })), ['guarded', 'guarded']);
const wotg = clean(D, { level: 13, feats: { 1: 'toughened', 11: 'warden-of-the-group' } });
check('Warden of the Group is gone, with a note', [wotg.feats, /Warden of the Group is gone/.test(wotg.notes)], [{ 1: 'toughened' }, true]);
const st = { level: 9, feats: { 1: 'skill-training', 5: 'skill-training', 9: 'skill-training' }, featTarget: { 1: 'Stealth', 5: 'Stealth', 9: 'Knowledge' } };
check('A bonus Feat keeps Steps per target', R.featTargets(D, make(st), 'skill-training'), [{ target: 'Stealth', steps: 2 }, { target: 'Knowledge', steps: 1 }]);
check('A bonus Feat for a new target starts at Step 1', [R.takenBefore(D, make(st), 9, 'feats.9', 'skill-training'), R.stepsHeld(D, make(st), 'skill-training')], [0, 2]);
check('A target is kept only for a bonus Feat', clean(D, { feats: { 1: 'fleet' }, bonusFeat: 'guarded', featTarget: { 1: 'Body', bonus: 'Mind' } }).featTarget, { bonus: 'Mind' });
check('A second Novice Step for a new target is not a problem', R.featProblems(D, make({ level: 3, feats: { 1: 'guarded', 3: 'guarded' }, featTarget: { 1: 'Body', 3: 'Spirit' } })), []);
const pilotSt = D.vehicles.stations.find(s => s.id === 'pilot');
const horse = D.vehicles.catalog.find(v => v.id === 'riding-horse');
const riderC = make({ genres: ['fantasy'], base: { ...newCharacter().base, agi: 3, acu: 1 }, focus: ['ride'] });
check('A mount is piloted with Agility + Ride, a car with Acuity + Operate', [R.stationRoll(D, riderC, pilotSt, horse), R.stationRoll(D, riderC, pilotSt)],
  [R.abilityScores(D, riderC).agi + R.skillRank(D, riderC, 'ride'), R.abilityScores(D, riderC).acu + R.skillRank(D, riderC, 'operate')]);
check('Only three Feats are bonus Feats', D.feats.filter(f => f.choice).map(f => f.id).sort(), ['guarded', 'skill-training', 'weapon-training']);
check('A merged Feat becomes its survivor', clean(D, { level: 3, feats: { 1: 'first-move', 3: 'cleave' } }).feats, { 1: 'danger-sense', 3: 'basher' });
check('Two Feats merged into one empty a slot, with a note', (x => [x.feats, x.notes.includes('Danger Sense')])(clean(D, { level: 3, feats: { 1: 'first-move', 3: 'situational-awareness' } })), [{ 1: 'danger-sense' }, true]);
check('A Specialty Mastery in a slot is emptied, with a note', (x => [x.capstone, x.notes.includes('Battle Fury')])(clean(D, { level: 17, capstone: 'frenzy' })), ['', true]);
check('No Feat requires a Role: Combat Triage needs only Survive', R.checkRequirements(D.featsById.get('combat-triage').requires, R.requirementContext(D, make({ role: 'striker', focus: ['survive'] }), 1)).ok, true);
check('Combination Feats name the Feats they need', R.checkRequirements(D.featsById.get('battle-meditation').requires,
  R.requirementContext(D, make({ level: 5, feats: { 1: 'duelist', 3: 'anchor' } }), 5)).ok, true);

// Requirements
const ctx = R.requirementContext(D, make({ base: spread, focus, level: 7, role: 'striker', feats: { 1: 'toughened' } }), 7);
check('Ability requirement met', R.checkClause({ ability: ['str'], min: 3 }, ctx), true);
check('Ability requirement failed', R.checkClause({ ability: ['int'], min: 3 }, ctx), false);
check('Either Ability', R.checkClause({ ability: ['int', 'str'], min: 4 }, ctx), true);
check('Focus Skill requirement', R.checkClause({ focus: ['endure'], all: false }, ctx), true);
check('Both Focus Skills', R.checkClause({ focus: ['endure', 'stealth'], all: true }, ctx), false);
check('Earlier Feat counts', R.checkClause({ feat: ['toughened'] }, ctx), true);
check('Seasoned tier at Level 7', R.checkClause({ power_level_min: 2 }, ctx), true);
check('Role Step', R.checkClause({ role: ['striker'], step: 1 }, ctx), true);
check('Words cannot be checked', R.checkClause({ text: 'any two Mastery Feats' }, ctx), null);
check('Any-of with one true', R.checkClause({ any: [{ ability: ['int'], min: 5 }, { power_level_min: 2 }] }, ctx), true);
check('A Feat taken at this level does not count for itself',
  R.requirementContext(D, make({ feats: { 1: 'toughened' } }), 1).feats.has('toughened'), false);

// Feat slots
const gated = D.feats.find(f => f.kind === 'gated');
const stepped = D.feats.find(f => f.kind === 'stepped');
check('Stepped Feats fit Level 1', R.slotProblem(D, make(), 1, stepped.id, 0), '');
check('Gated Feats wait for Level 11', [!!R.slotProblem(D, make(), 7, gated.id, 0), R.slotProblem(D, make(), 11, gated.id, 0)], [true, '']);
check('A Gated Feat is taken once', !!R.slotProblem(D, make(), 13, gated.id, 1), true);
check('Taking a Feat again gives its next Step once the tier allows', [!!R.slotProblem(D, make(), 3, 'duelist', 1), R.slotProblem(D, make(), 5, 'duelist', 1)], [true, '']);
check('Steps held count the times taken', [R.stepsHeld(D, make({ level: 9, feats: { 1: 'duelist', 5: 'duelist', 9: 'duelist' } }), 'duelist'),
  R.stepsHeld(D, make({ level: 9, feats: { 7: 'duelist' } }), 'duelist')], [3, 1]);
check('A retake too early is flagged', R.featProblems(D, make({ level: 3, feats: { 1: 'duelist', 3: 'duelist' } })).length, 1);
check('Requirements count only the first time', R.takenBefore(D, make({ feats: { 1: 'duelist', 5: 'duelist' } }), 5, 'feats.5', 'duelist'), 1);
check('A Role shows its Steps by level', R.stepsAt(D.rolesById.get('striker'), 9).length, 3);
check('Toughened grows by being taken again, not by tier', [R.pools(D, make({ level: 13, feats: { 1: 'toughened' } })).mana.size - R.pools(D, make({ level: 13 })).mana.size,
  R.pools(D, make({ level: 5, feats: { 3: 'toughened', 5: 'toughened' } })).mana.size - R.pools(D, make({ level: 5 })).mana.size,
  R.pools(D, make({ level: 9, feats: { 3: 'toughened', 5: 'toughened', 9: 'toughened' } })).mana.size - R.pools(D, make({ level: 9 })).mana.size], [1, 1, 2]);
check('A former Specialty gives its bonus skills the first time', R.bonusSkills(D, make({ bonusFeat: 'duelist' })).filter(b => b.from === 'Duelist').length, 2);
const oldSave = { level: 9, specialties: [{ id: 'striker', level: 1 }, { id: 'empath', level: 5 }],
  feats: { 1: 'toughened', 3: 'specialty-ability-2', 7: 'surge-discipline-1' }, featChoices: { 3: 'striker' } };
check('Old unlock Feats drop and a second Specialty takes the open slot as a Feat', clean(D, oldSave).feats, { 1: 'toughened', 5: 'martyr', 7: 'surge-discipline' });
check('The old free Specialty becomes the second Level 1 Feat', [clean(D, oldSave).bonusFeat, 'specialties' in clean(D, oldSave)], ['basher', false]);
check('Its bonus skills arrive with the slot', R.bonusSkills(D, clean(D, oldSave)).some(b => b.from === 'Martyr'), true);
const noRoom = clean(D, { level: 3, specialties: [{ id: 'striker', level: 1 }, { id: 'guardian', level: 3 }], feats: { 1: 'toughened', 3: 'fleet' } });
check('No open slot: the extra Specialty goes in the notes', [noRoom.bonusFeat, /guardian/.test(noRoom.notes)], ['basher', true]);
check('An old Specialty in a Feat slot is that Feat now', clean(D, { level: 3, feats: { 3: 'specialty:guardian' } }).feats, { 3: 'guardian' });
check('An old Gated Feat below Level 11 stays, with a warning', R.featProblems(D, clean(D, { level: 7, feats: { 7: 'ghost' } })).length, 1);
check('Old Expert crafting Feats become the Artificer Specialty', clean(D, { level: 7, role: 'expert', feats: { 1: 'toughened', 3: 'overclock', 7: 'modular-design' } }).feats, { 1: 'toughened', 3: 'artificer' });
check('Artificer is a Mind Feat', D.featsById.get('artificer').domain, 'mind');
check('Two old Surge Disciplines become one Feat', clean(D, { level: 7, feats: { 1: 'surge-discipline-1', 3: 'surge-discipline-2' } }).feats, { 1: 'surge-discipline' });
check('Capstone is a Gated Feat, from Level 17', [clean(D, { capstone: 'toughened' }).capstone, R.featsTaken(D, make({ level: 17, capstone: gated.id })).includes(gated.id), R.featsTaken(D, make({ level: 16, capstone: gated.id })).includes(gated.id)], ['', true, false]);
check('Level 17 gives the Capstone, not a second Feat', [D.core.advancement.feat_levels.includes(17), D.core.advancement.feat_levels.length], [false, 9]);
const old17 = clean(D, { level: 17, feats: { 1: 'toughened', 17: gated.id } });
check('An old Gated Level 17 Feat becomes the Capstone', [old17.capstone, 17 in old17.feats], [gated.id, false]);
check('An old Stepped Level 17 Feat moves to an open slot', clean(D, { level: 17, feats: { 1: 'toughened', 17: 'fleet' } }).feats, { 1: 'toughened', 3: 'fleet' });
const full17 = clean(D, { level: 17, capstone: gated.id, feats: { 1: 'toughened', 3: 'fleet', 5: 'duelist', 7: 'iron-will', 9: 'anchor', 11: 'linguist', 13: 'broker', 15: 'light-sleeper', 17: 'second-wind' } });
check('No open slot: the old Level 17 Feat is noted', [17 in full17.feats, /Level 17 now gives one Feat/.test(full17.notes)], [false, true]);

// Costs and standing
check('One price: every Technique costs 1 box at every Rank and tier', D.core.tiers.every(t => [1, 2, 3, 4, 5].every(r => R.techniqueCost(D, r, t.levels[0]) === 1)), true);
check('Novice Rank 2 spell costs 1 Mana', R.spellStepSummary(D, make(), D.spellsById.get('fireball').steps[1]).mana, 1);
check('A day is on the Duration ladder at +3', D.powers.upgrades.duration.map(o => o.pl), [0, 1, 2, 3]);
check('Effort comes back on every Boon', /Every Effort box spent on the roll comes back/.test(D.core.boon_rule), true);
check('Signature fires at Effort 1', [/Effort 1\+/.test(D.core.effects_rule), /Effort 2/.test(D.core.effects_rule)], [true, false]);
check('Seven new Maneuvers, each 1 box or a Reaction', ['barricade', 'hold-the-line', 'lie-in-wait', 'snare', 'rally', 'sunder', 'turn-aside'].every(id => D.maneuversById.has(id)), true);
check('Highest Rank by tier', [1, 5, 9, 13, 17].map(level => R.rankCap(D, level)), [2, 3, 4, 5, 5]);
check('Hit Cap is 5 + tier number', D.core.tiers.map(t => t.hit_cap), [6, 7, 8, 9, 10]);
check('Effort raises the Hit Cap', R.hitCap(D, 9, 3), 11);
check('Deflect tier bonus', D.core.tiers.map(t => t.deflect_bonus), [0, 2, 4, 6, 8]);
check('Deflect adds the tier bonus', R.deflectFor(D, make({ base: spread, level: 9 }), 'mind'), 10 + 2 + 4);
check('No Cash on Hand multipliers left', D.core.wealth_tiers.some(t => 'cash_on_hand' in t), false);
check('Legendary gear from Wealth Tier 7', D.core.wealth_tiers[6].gear_ceiling.includes('Legendary'), true);
check('Boon Menu has no Tempo at Novice', R.boonMenu(D, 1).some(b => b.id === 'tempo'), false);
check('Boon Menu has 16 options, Grace last', [R.boonMenu(D, 20).length, R.boonMenu(D, 20).at(-1).id], [16, 'grace']);
check('Boon choices by tier', D.core.tiers.map(t => t.boon_choices), [1, 1, 2, 2, 3]);
check('Bane Menu choices by tier', D.core.tiers.map(t => t.bane_choices), [0, 1, 2, 2, 3]);
check('Maneuvers are Techniques of Rank 1 to 3', D.maneuvers.filter(m => m.rank).every(m => m.rank >= 1 && m.rank <= 3), true);
check('Deflect = 10 + Domain Deflect Score', R.deflect(spread, 'mind'), 12);
check('Initiative bonus: Agility', R.initiativeBonus(D, make({ base: spread })), 3);
check('Starting Wealth defaults to Struggling', R.startingWealth(D, make()), 3);
check('Merchant starts Comfortable', R.startingWealth(D, make({ aptitude: 'merchant' })), 5);
check('Wealth step reads with the tier', R.wealthLabel(D, make({ wealth: 3, wealthStep: 3 })), 'Struggling 3');
check('Wealth step and Employer Rank are clamped; an unknown ladder becomes guild', (x => [x.wealthStep, x.employerRank, x.employerLadder])(clean(D, { wealthStep: 9, employerRank: 7, employerLadder: 'pirates' })), [5, 5, 'guild']);
check('Wealth progress shows partway through a two-Milestone step', R.wealthLabel(D, make({ wealth: 6, wealthStep: 4, wealthToward: 1 })), 'Wealthy 4, 1 toward 5');
check('Wealth progress at Step 5 points at the next tier', R.wealthLabel(D, make({ wealth: 6, wealthStep: 5, wealthToward: 1 })), 'Wealthy 5, 1 toward Very Wealthy 1');
check('Wealth progress is ignored on a one-Milestone step, and there is none at Filthy Rich 5', [R.wealthLabel(D, make({ wealth: 3, wealthStep: 1, wealthToward: 3 })), R.wealthNext(D, make({ wealth: 8, wealthStep: 5 }))], ['Struggling 1', null]);
check('Marks toward Rank 3 cap at 2; none with no Rank or at Rank 5', [R.employerMarks(make({ employerRank: 2, employerMarks: 4 })), R.employerMarks(make({ employerMarks: 2 })), R.employerMarks(make({ employerRank: 5 }))], [{ need: 3, have: 2 }, null, null]);
check('Employer Rank 2 on the company ladder is Associate', R.employerTitle(D, make({ employerLadder: 'company', employerRank: 2 })), 'Associate');
check('Each tier takes its number + 1 Wealth Milestones; a Purse is five times the tier below', D.core.wealth_tiers.every((w, i) => w.milestones === w.tier + 1 && w.purse === 10 * 5 ** i), true);
check('Reputation circles are kept and trimmed', (x => [x.repCircle, x.repOpposed.length])(clean(D, { repCircle: 'the docks', repOpposed: 'x'.repeat(120) })), ['the docks', 80]);
check('Highborn starts at Reputation 2', R.reputation(D, make({ origin: 'highborn' })), 2);
check('Physical is always a Power Source', R.powerSources(D, make()), ['physical']);
check('Cast Focus defaults to Arcane', R.powerSources(D, make({ genres: ['magic'], focus: ['cast'] })), ['physical', 'arcane']);
check('Choosing another Source replaces Arcane', R.powerSources(D, make({ genres: ['magic'], focus: ['cast'], powerSources: ['divine'] })), ['physical', 'divine']);

// Powers
const made = (changes = {}) => ({ reach: 'near', targets: 'one', duration: 'instant', impact: 'none', force: 0, ...changes });
check('Plain Power is Rank 1', R.madePowerLevel(D, made()), 1);
check('Book example: fly for the fight is Rank 3', R.madePowerLevel(D, made({ duration: 'scene', impact: 'major' })), 3);
check('Book example: fire across the hall is Rank 3', R.madePowerLevel(D, made({ reach: 'far', targets: 'several' })), 3);
check('Force adds +1 each', R.madePowerLevel(D, made({ force: 2 })), 3);
check('Above 5 is flagged and held at 5', (s => [s.powerLevel, s.over])(R.madePowerSummary(D, make(), made({ reach: 'anywhere', targets: 'everyone', duration: 'hours' }))), [5, true]);
check('A made Rank 3 Power costs 1 Mana', R.madePowerSummary(D, make({ level: 12 }), made({ force: 2 })).mana, 1);
check('Controller at Level 12 pays Rank - 2', R.madePowerSummary(D, make({ level: 12, role: 'controller' }), made({ force: 2 })).mana, 1);
check('Leader at Level 12 pays 1 even at the top Rank', R.madePowerSummary(D, make({ level: 12, role: 'leader' }), made({ impact: 'scene-changing', targets: 'everyone' })).mana, 1);
check('Free rungs: one per even level, nine by Level 18', [1, 2, 5, 10, 18, 20].map(l => R.freeRungs(D, l)), [0, 1, 2, 5, 9, 9]);
check('Free-rung ceiling rises at Levels 10 and 16', [1, 9, 10, 16].map(l => R.freeCeiling(D, l).reach), ['far', 'far', 'distant', 'anywhere']);
check('Level 6: fire across the hall with Force +1 is Rank 1', (s => [s.powerLevel, s.free, s.mana])(R.madePowerSummary(D, make({ level: 6 }), made({ reach: 'far', targets: 'several', force: 1 }))), [1, 3, 1]);
check('Level 2: one free rung only', R.madePowerSummary(D, make({ level: 2 }), made({ reach: 'far', targets: 'several' })).powerLevel, 2);
check('Impact is never free', R.madePowerSummary(D, make({ level: 18 }), made({ impact: 'major' })).powerLevel, 2);
check('Everyone takes only one free rung', R.madePowerSummary(D, make({ level: 18 }), made({ targets: 'everyone' })).powerLevel, 2);
check('Level 4 caps free Reach at Far', R.madePowerSummary(D, make({ level: 4 }), made({ reach: 'distant' })).powerLevel, 2);
check('Shaped Technique is an extra free rung', /one extra free rung/.test(D.rolesById.get('controller').steps[0].text), true);
check('A Rank 1 Touch Power costs 1 Mana', R.madePowerSummary(D, make(), made({ reach: 'touch' })).mana, 1);
const lowMagic = { ...spread, int: 1, bel: 1 };
check('Anyone in a Magic setting can cast', R.canCast(D, make({ base: lowMagic, genres: ['magic'] })), true);
check('No casting without the Magic setting', R.canCast(D, make({ base: { ...lowMagic, int: 4 } })), false);
check('A made Rank 1 Touch Power is never free, even for a caster', R.madePowerSummary(D, make({ base: lowMagic, genres: ['magic'], focus: ['cast'] }), made({ reach: 'touch' })).mana, 1);
const fireball = D.spellsById.get('fireball');
check('D&D-named spells are renamed, with the old name as analog', [D.spellsById.has('burning-hands'), D.spellsById.get('flame-fan')?.analog, D.powers.spells.filter(s => s.analog).length], [false, 'Burning Hands', 59]);
check('Old saves follow renamed spells', clean(D, { powers: [{ spell: 'lay-on-hands' }, { spell: 'fireball' }] }).powers.map(p => p.spell), ['healing-touch', 'fireball']);
check('Every spell is a recipe with a By Rank ladder', D.powers.spells.every(s => s.recipe && s.recipe.rank >= 1 && s.recipe.rank <= 5 && s.steps.every(st => st.adds && st.build)), true);
check('Fireball recipe: Far, Several, Rank 3', [fireball.recipe.rank, fireball.recipe.build, fireball.steps[3].adds], [3, 'Far · Several · Instant', '+ Force 1']);
check('The tough-target gate is gone from spell targets', D.powers.spells.some(s => s.steps.some(st => /up to an? (Rival|Antagonist|Boss)|Minion/.test(st.targets))), false);
check('110 spells with Abjure, 5 Steps each', [D.powers.spells.length, D.powers.spells.every(s => s.steps.length === 5)], [110, true]);
check('Spell Steps open by Rank cap', [1, 5, 9, 13].map(level => R.spellStepsAt(D, fireball, level).length), [2, 3, 4, 5]);
check('Standard Race: +1 rank to each of two picked skills', [R.skillRank(D, make({ race: 'standard', racePicks: ['trade', 'perform'] }), 'trade') - R.skillRank(D, make(), 'trade'),
  R.skillRank(D, make({ race: 'standard', racePicks: ['trade', 'perform'] }), 'perform') - R.skillRank(D, make(), 'perform')], [1, 1]);
check('Other Races keep no skill picks', clean(D, { race: 'stoneborn', racePicks: ['trade'] }).racePicks, []);
const es = { 1: 'expanded-signature', 5: 'expanded-signature', 9: 'expanded-signature', 13: 'expanded-signature', 19: 'expanded-signature' };
check('Expanded Signature: 1 extra (Effect only) at its Novice Step, Maneuvers from Seasoned, 2 at Legendary',
  [1, 5, 19].map(level => R.extraSignatureSlots(D, make({ level, feats: es })))
    .map(s => [s.count, s.maneuvers]), [[1, false], [1, true], [2, true]]);
check('Taken once, it stays at its Novice Step', R.extraSignatureSlots(D, make({ level: 19, feats: { 1: 'expanded-signature' } })).maneuvers, false);
check('No extra Signatures without the Feat', R.extraSignatureSlots(D, make()).count, 0);
check('A Maneuver can be the Signature', [clean(D, { signature: { offensive: 'knockdown' } }).signature.offensive, clean(D, { signature: { offensive: 'nonsense' } }).signature.offensive], ['knockdown', '']);
check('Signature Armor is the tier number', [1, 5, 9, 13, 17].map(level => R.signatureDR(D, make({ level }))), [1, 2, 3, 4, 5]);
{
  const sig = { offensive: 'knockdown', extra: ['fire', 'cold'] };
  const novice = make({ level: 1, feats: { 1: 'expanded-signature' }, signature: sig });
  check('Signature Effects: a Maneuver is not one, an Expanded Signature Effect is', R.signatureEffects(D, novice), ['fire']);
  check('Second Expanded Signature counts at Legendary', R.signatureEffects(D, make({ level: 19, feats: es, signature: sig })), ['fire', 'cold']);
  check('Off-Signature −1: not for an Expanded Signature Effect or Void, yes for others',
    ['fire', 'void', 'cold', ''].map(e => R.offSignature(D, novice, e)), [false, false, true, false]);
}
const caster1 = make({ genres: ['magic'], focus: ['cast'] });
check('A harmless trick is free for a caster', R.spellStepSummary(D, caster1, D.spellsById.get('message').steps[0]).mana, 0);
check('Borrowed Face is a free trick', R.spellStepSummary(D, caster1, D.spellsById.get('borrowed-face').steps[0]).mana, 0);
check('Counterspell is a Power: 1 Mana', R.spellStepSummary(D, caster1, D.spellsById.get('counterspell').steps[0]).mana, 1);
check('Guiding Word has an effect: 1 Mana', R.spellStepSummary(D, caster1, D.spellsById.get('guiding-word').steps[0]).mana, 1);
check('A trick costs Mana without the Magic setting', R.spellStepSummary(D, make(), D.spellsById.get('message').steps[0]).mana, 1);
check('Action cap rule is stated', /more than 5 Actions/.test(D.core.action_cap_rule), true);
check('No tier gives more than 5 Actions or Reactions', D.core.tiers.every(t => t.actions <= 5 && t.reactions <= 5), true);
check('Spell Step Mana is 1 at Rank 3', R.spellStepSummary(D, make({ level: 9, role: 'controller' }), fireball.steps[2]).mana, 1);
check('Old example Power becomes its spell', clean(D, { powers: [{ name: 'Arcane Bolt', example: 'arcane-bolt', exampleLevel: 2 }] }).powers[0].spell, 'arcane-bolt');
check('Old Mend example becomes Mend Wounds', clean(D, { powers: [{ example: 'mend', exampleLevel: 1 }] }).powers[0].spell, 'mend-wounds');
const oldPower = clean(D, { powers: [{ name: 'Storm', source: 'weird', range: 'far', targets: 'multi-6', duration: 'rounds', effect: 'gravity',
  conditions: ['stunned', 'dazed'], summon: 'grunt', focusItem: true }] }).powers[0];
check('Old built Power maps to the upgrades', [oldPower.reach, oldPower.targets, oldPower.duration, oldPower.effect, oldPower.source],
  ['far', 'several', 'scene', 'force', 'weird-science']);
check('What the upgrades cannot hold goes in notes', /Summon: grunt/.test(oldPower.notes) && /Focus Item/.test(oldPower.notes), true);
check('A migrated Power survives a second clean', clean(D, { powers: [oldPower] }).powers[0], oldPower);
check('Power Sources: Physical + the 13 + Void', D.powers.sources.length, 15);
check('Old declared Weird becomes Weird Science', clean(D, { powerSources: ['weird', 'void'] }).powerSources, ['weird-science', 'void']);

// Gear and items
const warrior = make({ base: spread, focus, weapons: [{ name: 'Sword', quality: 'standard', kind: 'melee' }] });
check('Sword attack = Str 4 + Combat (Melee) 2 + Standard 2',
  R.weaponAttack(D, warrior, warrior.weapons[0]).total, 8);
const bow = { name: 'Bow', quality: 'quality', kind: 'ranged' };
check('Ranged uses Agility and Combat (Ranged)', R.weaponAttack(D, make({ base: spread, focus }), bow).total, 3 + 1 + 3);
check('Attack Enhancement stacks with quality', R.weaponAttack(D, make({ base: spread, focus,
  items: [{ name: 'Emberbrand', template: 'enhancement', rating: 3, appliesTo: 'attack' }] }), warrior.weapons[0]).total, 11);
check('Only the highest Enhancement counts', R.enhancements(make({ items: [
  { template: 'enhancement', rating: 2, appliesTo: 'attack' }, { template: 'enhancement', rating: 4, appliesTo: 'attack' }] })).attack, 4);
check('Skill Enhancement adds to that skill', R.skillTotal(D, make({ base: spread, focus,
  items: [{ template: 'enhancement', rating: 2, appliesTo: 'skill:stealth' }] }), 'stealth') - R.skillTotal(D, make({ base: spread, focus }), 'stealth'), 2);
check('Armor', R.armorInfo(D, make({ armor: 'medium-armor', shield: 'buckler' })).dr, 3);
check('Old medium armor: Agility rolls -1', R.armorInfo(D, make({ armor: 'medium-armor' })).agilityPenalty, -1);
check('Armor penalty lowers Agility skills', R.skillTotal(D, make({ base: spread, armor: 'heavy-armor' }), 'stealth')
  - R.skillTotal(D, make({ base: spread }), 'stealth'), -1);
check('Ascetic ignores armor penalty', R.armorInfo(D, make({ feats: { 1: 'ascetic' }, armor: 'heavy-armor' })).agilityPenalty, 0);
check('Defender Step 1 adds Armor 1', R.armorInfo(D, make({ role: 'defender' })).dr, 1);
check('Ward item adds Armor', R.armorInfo(D, make({ items: [{ template: 'ward', rating: 2, appliesTo: 'dr' }] })).dr, 2);
check('Deflect Enhancement raises Deflect', R.deflectFor(D, make({ base: spread,
  items: [{ template: 'enhancement', rating: 1, appliesTo: 'deflect' }] }), 'body'), 14);
const belt = make({ base: spread, level: 2, abilityIncreases: { 2: 'str' },
  items: [{ template: 'enhancement', rating: 2, appliesTo: 'ability:str' }] });
check('Ability Score Enhancement adds to the Score', R.abilityScores(D, belt).str, 4 + 1 + 2);
check('Item bonus does not count against the advancement cap', R.increaseProblems(D, belt), []);
check('Legendary quality from Very Wealthy (Tier 7)', R.overWealth(D, make({ wealth: 7 }), 'legendary'), false);
const armored = make({ base: spread, armor: 'medium-armor', shield: 'buckler' });  // old save: Armor 2 + 1, Agility -1
const qualities = ['light', 'standard', 'quality', 'masterwork', 'legendary'];
const wear = (type, heavy = false) => R.armorInfo(D, make({ armor: { type, heavy } }));
check('Armor 1 to 5 by quality', qualities.map(t => wear(t).dr), [1, 2, 3, 4, 5]);
check('No Agility penalty unless Heavy', qualities.map(t => wear(t).agilityPenalty), [0, 0, 0, 0, 0]);
check('Heavy: +1 Armor and -1 Agility below Masterwork', qualities.map(t => [wear(t, true).dr, wear(t, true).agilityPenalty]),
  [[2, -1], [3, -1], [4, -1], [4, 0], [5, 0]]);
check('Masterwork cannot be saved as Heavy', clean(D, { armor: { type: 'masterwork', heavy: true } }).armor.heavy, false);
// DR, DI and DV were renamed Armor, Immune and Vulnerable (2026-12-30); no rules text uses the old words.
check('No DR, DI or DV in the rules text', JSON.stringify(D).match(/[^a-z"](DR|DI|DV)[^a-z"]/g), null);
check('Ascetic gets no Armor from armor', R.armorInfo(D, make({ feats: { 1: 'ascetic' }, armor: { type: 'quality', heavy: true } })).dr, 0);
check('Old saved armor id: plate becomes Standard Heavy', (a => [a.type, a.heavy])(clean(D, { armor: 'heavy-armor' }).armor), ['standard', true]);
check('Old Medium type becomes Light Heavy (Armor 2, -1)', (a => [a.type, a.heavy])(clean(D, { armor: { type: 'medium' } }).armor), ['light', true]);
check('Old Heavy type becomes Standard Heavy (Armor 3, -1)', (a => [a.type, a.heavy])(clean(D, { armor: { type: 'heavy' } }).armor), ['standard', true]);
check('Old weight and quality become a type', clean(D, { armor: { weight: 'heavy', quality: 'standard' } }).armor.type, 'standard');
check('Old Masterwork armor becomes Masterwork', clean(D, { armor: { weight: 'light', quality: 'masterwork' } }).armor.type, 'masterwork');
check('Old Powered type becomes Masterwork', clean(D, { armor: { type: 'powered' } }).armor.type, 'masterwork');
check('Old Air Signature becomes Force', clean(D, { signature: { offensive: 'air', extra: ['air'] } }).signature.offensive, 'force');
check('Air is merged into Force', D.effectsById.has('air'), false);
check('Each Role suggests the Feats that were its Specialties', D.roles.map(r => r.suggested_feats.length), [4, 2, 3, 2, 2, 3, 3]);
check('Archetypes and Suggested Builds name a Feat', [...D.archetypes, ...D.presets].every(x => D.featsById.get(x.core_feat)?.kind === 'stepped'), true);
check('Any Role may take any Feat', R.featProblems(D, make({ role: 'striker', feats: { 1: 'guardian' }, bonusFeat: 'conduit' })), []);
check('Background Talent', typeof D.aptitudesById.get('soldier').talent, 'string');
check('Old Legendary armor stays Legendary', clean(D, { armor: { weight: 'heavy', quality: 'legendary' } }).armor.type, 'legendary');
check('No armor', clean(D, { armor: { type: '' } }).armor, null);
check('Armor no longer adds to the Defend roll', R.defendBonus(D, armored, 'body') - R.defendBonus(D, make({ base: spread }), 'body'), 0);
check('Armor no longer changes Body Deflect', R.deflectFor(D, armored, 'body'), R.deflectFor(D, make({ base: spread }), 'body'));
check('Enhanced armor can add to Spirit Deflect', R.deflectFor(D, make({ base: spread,
  items: [{ template: 'enhancement', rating: 2, appliesTo: 'deflect:spirit' }] }), 'spirit'), 14);
check('A Mind-only Enhancement leaves Body alone', R.deflectFor(D, make({ base: spread,
  items: [{ template: 'enhancement', rating: 2, appliesTo: 'deflect:mind' }] }), 'body'), 13);
check('Masterwork is above Struggling Wealth', R.overWealth(D, make(), 'masterwork'), true);
check('Standard is within Struggling Wealth', R.overWealth(D, make(), 'standard'), false);
check('Unknown weapon quality becomes Standard', clean(D, { weapons: [{ name: 'x', quality: 'nope' }] }).weapons[0].quality, 'standard');
check('Faculty items have no Rating', clean(D, { items: [{ template: 'faculty', rating: 3 }] }).items[0].rating, null);

// Role text
check('Roles use the current band names', JSON.stringify(D.roles).match(/Battered|Wounded range|Fresh range|Impaired/), null);
check('Seven Roles', D.roles.map(r => r.id), ['striker', 'defender', 'leader', 'controller', 'infiltrator', 'face', 'expert']);
check('Old Roles become their job', ['warrior', 'scout', 'speaker', 'caster', 'channeler', 'medic'].map(role => clean(D, { role }).role), ['striker', 'infiltrator', 'face', 'controller', 'leader', 'leader']);
check('Old Ascetic becomes Striker with the Ascetic Specialty', (x => [x.role, x.bonusFeat])(clean(D, { role: 'ascetic' })), ['striker', 'ascetic']);
check('Old Striker Specialty is Basher, and a further old Role in a slot is renamed', (x => [x.bonusFeat, x.feats[3]])(clean(D, { level: 3, role: 'warrior', specialties: [{ id: 'striker', level: 1 }], feats: { 3: 'role:scout' } })), ['basher', 'role:infiltrator']);

// Conditions and Effects
check('16 negative conditions with Surprised (three ongoing, Removed as one) + 4 positive', [R.playConditions(D, false).length, R.playConditions(D, true).length], [20, 4]);
check('13 Effect types + Healing (Air merged into Force)', D.effects.length, 14);
check('Old conditions merge', clean(D, { play: { conditions: ['dazed', 'stunned', 'exhausted', 'invisible', 'quickened'] } }).play.conditions, ['stunned', 'weakened', 'hidden', 'hasted']);
check('Conditions with no new home are dropped', clean(D, { play: { conditions: ['confused', 'petrified', 'doomed', 'blessed'] } }).play.conditions, []);
check('Old supplemental Effects map or clear', [clean(D, { signature: { offensive: 'gravity' } }).signature.offensive, clean(D, { signature: { offensive: 'shadow' } }).signature.offensive], ['force', '']);
check('Expanded Signature picks survive loading, renamed', clean(D, { signature: { offensive: 'fire', extra: ['gravity', 'cold'] } }).signature.extra, ['force', 'cold']);
check('Old weapon Effect maps', clean(D, { weapons: [{ name: 'x', effect: 'nature' }] }).weapons[0].effect, 'earth');

// Loading old or broken saves
check('Merged skills: 22 universal skills (Luck is a Luck Roll; Maneuvers use the Combat skills)', D.skills.filter(s => !s.genres.length).length, 22);
check('Luck Roll is d20 + Serenity', R.luckBonus(D, make()), R.abilityScores(D, make()).ser);
check('Old skill points are dropped', clean(D, { skillPoints: { 2: ['luck', 'trade'] } }).skillPoints, undefined);
check('Old Focus Skills are renamed', clean(D, { focus: ['pilot', 'tactics', 'resist'] }).focus, ['operate', 'analyze', 'concentrate']);
check('Two old skills merging empties a Focus slot', clean(D, { focus: ['operate', 'pilot'] }).focus, ['operate', '']);
check('The Heal skill becomes Cast', clean(D, { focus: ['heal'] }).focus, ['cast']);
check('The four casting skills become one Cast, emptying the extra slots',
  clean(D, { genres: ['magic'], focus: ['cast-attack', 'concentrate', 'cast-utility', 'channel'] }).focus, ['cast', 'concentrate', '', '']);
check('Combat (Maneuver) folds into Combat (Melee)', clean(D, { focus: ['combat-maneuver', 'endure'] }).focus, ['combat-melee', 'endure']);
check('An old Channel caster keeps the Spirit Source', clean(D, { genres: ['magic'], focus: ['channel'] }).powerSources, ['spirit']);
const oldRadiant = clean(D, { level: 13, feats: { 1: 'toughened', 11: 'radiant-authority' } });
check('Radiant Authority is gone, with a note', [11 in oldRadiant.feats, /Radiant Authority is gone/.test(oldRadiant.notes)], [false, true]);
check('Abjure is a spell', D.powers.spells.some(s => s.id === 'abjure'), true);
check('Old Enhancement target is renamed', clean(D, { items: [{ template: 'enhancement', rating: 1, appliesTo: 'skill:pilot' }] }).items[0].appliesTo, 'skill:operate');
check('Old Specialty ids are renamed', clean(D, { specialties: [{ id: 'empath', level: 1 }] }).bonusFeat, 'martyr');
check('Old Aptitude ids are renamed', [clean(D, { aptitude: 'duelist' }).aptitude, clean(D, { aptitude: 'polymath' }).aptitude], ['weapon-master', 'jack-of-all-trades']);
check('Pilot Aptitude now gives Operate and Observe', D.aptitudesById.get('pilot').bonus_skills, ['operate', 'observe']);
check('Unknown ids are dropped', clean(D, { role: 'no-such-role', feats: { 3: 'nope', 1: 'toughened' } }).feats, { 1: 'toughened' });
check('Level is kept within 1-20', clean(D, { level: 40 }).level, 20);
check('Missing fields get defaults', clean(D, {}).play.trackers.corruption, 0);
check('Dread keeps up to 15 boxes, Tainted up to 5', [clean(D, { play: { trackers: { dread: 12, tainted: 9 } } }).play.trackers.dread,
  clean(D, { play: { trackers: { dread: 12, tainted: 9 } } }).play.trackers.tainted], [12, 5]);
check('Setting tracks: Horror adds Dread and Tainted, Weird Magic only Tainted',
  [D.genresById.get('horror').tracks, D.genresById.get('weird-magic').tracks], [['dread', 'tainted'], ['tainted']]);
check('Weird results add Tainted, not Corruption', D.powers.weird.table.some(r => /Corruption/.test(r.effect)), false);

// Vehicles
const covers = rows => [...Array(20)].every((_, i) => rows.filter(r => i + 1 >= r.min && i + 1 <= r.max).length === 1);
const veh = id => D.vehicles.catalog.find(v => v.id === id);
check('Vehicle track of 7: 2/2/2/1', sizes(R.vehicleBands(D, 7)), [2, 2, 2, 1]);
check('Vehicle track of 15 matches a starting pool', sizes(R.vehicleBands(D, 15)), [5, 5, 4, 1]);
check('Vehicle track of 20: 7/6/6/1', sizes(R.vehicleBands(D, 20)), [7, 6, 6, 1]);
check('Vehicle track of 4: one box per band', sizes(R.vehicleBands(D, 4)), [1, 1, 1, 1]);
check('Motorcycle Hull has 7 boxes', R.vehicleTracks(D, veh('motorcycle'))[0].bands.at(-1).to, 7);
check('Motorcycle: Speed 4, Handling +3, Armor 0', (({ speed, handling, armor }) => [speed, handling, armor])(R.vehicleStats(D, veh('motorcycle'))), [4, 3, 0]);
check('Line Mech: Handling 0, Power 3 has 9 boxes, Autocannon 2 has 5',
  [R.vehicleStats(D, veh('line-mech')).handling, ...R.vehicleTracks(D, veh('line-mech')).filter(t => ['power', 'weapon'].includes(t.system.system))
    .slice(0, 2).map(t => t.bands.at(-1).to)], [0, 9, 5]);
check('No Power: Effort comes from Hull, up to the size step', (({ effortMax, effortFrom }) => [effortMax, effortFrom])(R.vehicleStats(D, veh('sailing-ship'))), [4, 'Hull']);
check('A Capital vehicle has four 15-box Sections', R.vehicleTracks(D, veh('corvette')).map(t => t.bands.at(-1).to), [15, 15, 15, 15]);
check('Vehicle Deflect = 10 + Acuity + tier bonus + Handling',
  R.vehicleDeflect(D, make({ base: spread }), veh('motorcycle')), 10 + R.abilityScores(D, make({ base: spread })).acu + R.tierFor(D, 1).deflect_bonus + 3);
check('d20 System hit table covers 1-20 once each', covers(D.vehicles.hit_table.map(h => ({ min: h.low, max: h.high }))), true);
check('Saved vehicles keep known ids only', clean(D, { vehicles: [{ id: 'motorcycle', name: 'Bess' }, { id: 'nope' }] }).vehicles, [{ id: 'motorcycle', name: 'Bess' }]);

// Weird Table
const W = D.powers.weird;
check('Weird Table covers 1-20 once each', covers(W.table), true);
check('Weird Fallout covers 1-20 once each', covers(W.fallout), true);
check('Weird Drain covers 1-20 once each', covers(W.table.find(r => r.drain).drain), true);
check('Weird 1 is Backlash, 10 Drain, 20 Revelation', [1, 10, 20].map(n => weirdResult(W.table, n).name), ['Backlash', 'Drain', 'Revelation']);

// Milestones
check('A new character has no Milestones and no Boon Token', [clean(D, {}).play.milestones, clean(D, {}).play.boonToken], [0, false]);
check('Milestones are kept, up to 3', [clean(D, { play: { milestones: 2 } }).play.milestones, clean(D, { play: { milestones: 9 } }).play.milestones], [2, 3]);
check('A Boon Token is kept', clean(D, { play: { boonToken: true } }).play.boonToken, true);
check('The Milestone menu has three picks', D.core.advancement.milestones.menu.map(m => m.id), ['boon_token', 'recovery', 'story_asset']);

// Report
const failed = results.filter(r => !r.pass);
const summary = document.getElementById('summary');
summary.className = failed.length ? 'fail' : 'pass';
summary.textContent = failed.length ? `${failed.length} of ${results.length} checks failed.` : `All ${results.length} checks passed.`;
document.getElementById('list').innerHTML = results.map(r => `<li class="${r.pass ? 'pass' : 'fail'}">${r.pass ? '✓' : '✗'} ${
  r.name}${r.pass ? '' : ` — got ${JSON.stringify(r.actual)}, expected ${JSON.stringify(r.expected)}`}</li>`).join('');
