// Boons & Banes rules as pure functions. Every function takes the loaded data (D) and/or a character (c) and returns a
// value; nothing here touches the page. See docs/DECISIONS.md for where each rule comes from.

export const ABILITIES = ['str', 'tou', 'agi', 'int', 'wil', 'acu', 'bel', 'mor', 'ser'];
export const DOMAINS = ['body', 'mind', 'spirit'];
export const POOLS = { body: 'stamina', mind: 'mana', spirit: 'resolve' };
export const SLOT_ABILITY = {  // Domain -> Attack / Defend / Deflect Ability Score
  body: { attack: 'str', defend: 'tou', deflect: 'agi' },
  mind: { attack: 'int', defend: 'wil', deflect: 'acu' },
  spirit: { attack: 'bel', defend: 'mor', deflect: 'ser' },
};
export const DOMAIN_OF = { str: 'body', tou: 'body', agi: 'body', int: 'mind', wil: 'mind', acu: 'mind',
                           bel: 'spirit', mor: 'spirit', ser: 'spirit' };

const sum = xs => xs.reduce((a, b) => a + b, 0);
const byLevel = (map, level) => Object.entries(map || {}).filter(([lv]) => Number(lv) <= level)
  .sort((a, b) => a[0] - b[0]);

// ---------------------------------------------------------------------------------------------------------------
// Tiers and levels
// ---------------------------------------------------------------------------------------------------------------

export function tierFor(D, level) {
  return D.core.tiers.find(t => level >= t.levels[0] && level <= t.levels[1]) || D.core.tiers[0];
}

// Novice 1 to Legendary 5.
export const tierNumber = (D, level) => D.core.tiers.indexOf(tierFor(D, level)) + 1;

// A Luck Roll, called by the GM when fate alone decides: d20 + Serenity, no skill.
export const luckBonus = (D, c, level = c.level) => abilityScores(D, c, level).ser;

// Extra Signatures from the Expanded Signature Feat: one from its Novice Step (an Effect only until its Seasoned Step,
// with no free condition), a second at its Legendary Step. Returns how many slots and whether Maneuvers may fill them.
export function extraSignatureSlots(D, c, level = c.level) {
  const n = stepsHeld(D, c, 'expanded-signature', level);
  if (!n) return { count: 0, maneuvers: false };
  return { count: n >= 5 ? 2 : 1, maneuvers: n >= 2 };
}

// Each Signature Effect type gives Armor equal to the tier number against damage of that type; a Healing Signature
// gives it against Void and Necrotic damage instead.
export const signatureDR = (D, c) => tierNumber(D, c.level);

// The Effect types that count as your Signature: the one you chose and any Expanded Signature Effects you have the slots for.
export function signatureEffects(D, c, level = c.level) {
  const extra = (c.signature?.extra || []).slice(0, extraSignatureSlots(D, c, level).count);
  return [c.signature?.offensive, ...extra].filter(id => id && D.effectsById.has(id));
}

// Using an Effect type that is not one of your Signatures is −1 to the roll. Void never takes the −1.
export const offSignature = (D, c, effect, level = c.level) =>
  !!effect && effect !== 'void' && !signatureEffects(D, c, level).includes(effect);

// Levels at or below `level` where something happens.
export const levelsUpTo = (list, level) => list.filter(lv => lv <= level);
export const isTierChange = (D, level) => D.core.advancement.tier_change_levels.includes(level);
export const isFeatLevel = (D, level) => D.core.advancement.feat_levels.includes(level);
export const isAbilityLevel = (D, level) => D.core.advancement.ability_increase_levels.includes(level);

// ---------------------------------------------------------------------------------------------------------------
// Ability Scores
// ---------------------------------------------------------------------------------------------------------------

export function bpSpent(base) {
  return sum(ABILITIES.map(a => base[a] || 0));
}

// The Domains with the most Build Points in them. One entry means the Primary Domain is settled; more means a tie
// the player breaks.
export function topDomains(base) {
  const totals = DOMAINS.map(d => [d, sum(Object.values(SLOT_ABILITY[d]).map(a => base[a] || 0))]);
  const best = Math.max(...totals.map(t => t[1]));
  return totals.filter(t => t[1] === best).map(t => t[0]);
}

// The Primary Domain is the governing Ability's Domain (decided 2026-12-28; Domain Mastery was dropped the same day). Before one is chosen, it is the Domain with
// the most Build Points, and a tie goes to the player's pick.
export function primaryDomain(c) {
  if (DOMAIN_OF[c.governing]) return DOMAIN_OF[c.governing];
  const top = topDomains(c.base);
  return top.length === 1 ? top[0] : (top.includes(c.primaryDomain) ? c.primaryDomain : top[0]);
}

export function aptitudeBonuses(D, c) {
  const apt = D.aptitudesById.get(c.aptitude);
  return apt ? apt.ability_bonuses : {};
}

// Ability Scores at a level: 20 BP spread + Background bonuses + even-level increases, plus Ability Score
// Enhancement items (which add to the Score itself). `withGear: false` leaves the items out — the advancement caps
// apply to what the character built, not to what they carry.
export function abilityScores(D, c, level = c.level, { withGear = true } = {}) {
  const scores = {};
  const apt = aptitudeBonuses(D, c);
  for (const a of ABILITIES) scores[a] = (c.base[a] || 0) + (apt[a] || 0);
  for (const [lv, a] of byLevel(c.abilityIncreases, level)) {
    if (a && isAbilityLevel(D, Number(lv))) scores[a] += 1;
  }
  if (withGear) {
    const enh = enhancements(c);
    for (const a of ABILITIES) scores[a] += enh[`ability:${a}`] || 0;
  }
  return scores;
}

export function abilityCap(D, c, ability, level = c.level) {
  const tier = tierFor(D, level);
  if (ability === c.governing) return tier.governing_ability_cap;
  // From Veteran, the other two Scores in the governing Ability's Domain cap at 6.
  return DOMAIN_OF[ability] === DOMAIN_OF[c.governing] ? tier.governing_domain_cap : tier.other_ability_cap;
}

// Problems with the creation spread, as sentences.
export function creationProblems(D, c) {
  const cr = D.core.creation;
  const out = [];
  const spent = bpSpent(c.base);
  if (spent !== cr.build_points) out.push(`${spent} of ${cr.build_points} Build Points spent.`);
  if (!c.aptitude) out.push('Choose a Background.');
  if (!c.race) out.push('Choose a Race.');
  if (!c.origin) out.push('Choose an Origin.');
  if (!c.thread) out.push('Choose a Thread.');
  else if (c.thread === 'custom' && !c.threadText.trim()) out.push('Write your Thread.');
  const apt = aptitudeBonuses(D, c);
  for (const a of ABILITIES) {
    const v = c.base[a] || 0;
    const name = D.abilitiesById.get(a).name;
    if (v < cr.ability_min) out.push(`${name} must be at least ${cr.ability_min}.`);
    if (v > cr.ability_max) out.push(`${name} can be at most ${cr.ability_max} from Build Points.`);
    if (v + (apt[a] || 0) > cr.ability_max_with_bonuses) {
      out.push(`${name} can be at most ${cr.ability_max_with_bonuses} with the Background bonus.`);
    }
  }
  return out;
}

// Problems with the even-level increases (a Score above its cap at the level it was raised).
export function increaseProblems(D, c) {
  const out = [];
  for (const [lv, a] of byLevel(c.abilityIncreases, c.level)) {
    if (!a) continue;
    const level = Number(lv);
    const score = abilityScores(D, c, level, { withGear: false })[a];
    const cap = abilityCap(D, c, a, level);
    if (score > cap) out.push(`Level ${level}: ${D.abilitiesById.get(a).name} ${score} is over its cap of ${cap}.`);
  }
  return out;
}


// ---------------------------------------------------------------------------------------------------------------
// Veilborn
// ---------------------------------------------------------------------------------------------------------------

// The Veilborn Race: a line (c.raceChoice) sets its own Effect (Elemental and Wyrd pick it, in c.veil.effect),
// the Effects it can't take as its second resistance, its gift(s) and its signs.
export function veilLine(D, c) {
  if (c.race !== 'veilborn') return null;
  return D.originsById.get('veilborn')?.lines.find(l => l.id === c.raceChoice) || null;
}

// The line's own Effect: fixed, or picked at creation from the line's list.
export function veilOwnEffect(D, c) {
  const line = veilLine(D, c);
  if (!line) return '';
  return line.effect || (line.effect_choices.includes(c.veil?.effect) ? c.veil.effect : '');
}

// Effects that may be the second resistance: any Effect but Healing, the line's own, and the ones it opposes.
export function veilSecondChoices(D, c) {
  const line = veilLine(D, c);
  if (!line) return [];
  const own = veilOwnEffect(D, c);
  const opposed = new Set([...(line.opposed || []), ...((line.opposed_by_effect || {})[own] || [])]);
  return D.effects.map(e => e.id).filter(id => id !== 'healing' && id !== own && !opposed.has(id));
}

// What a Veilborn has at a level: { line, own, second, resist: [ids], di: [ids], gift, sign }. Resist from Level 1;
// immunity to the own Effect at Level 7 and to the second at Level 15 (immunity replaces resistance).
export function veilborn(D, c, level = c.level) {
  const line = veilLine(D, c);
  if (!line) return null;
  const own = veilOwnEffect(D, c);
  const second = veilSecondChoices(D, c).includes(c.veil?.second) ? c.veil.second : '';
  const [diOwn, diSecond] = D.originsById.get('veilborn').veil_di_levels;
  const di = [own && level >= diOwn && own, second && level >= diSecond && second].filter(Boolean);
  const resist = [own, second].filter(e => e && !di.includes(e));
  const gift = line.gifts.length === 1 ? line.gifts[0] : line.gifts.find(g => g.id === c.veil?.gift) || null;
  const sign = line.signs.includes(c.veil?.sign) ? c.veil.sign : '';
  return { line, own, second, resist, di, gift, sign };
}

// ---------------------------------------------------------------------------------------------------------------
// Pools
// ---------------------------------------------------------------------------------------------------------------

// Toughened (by its Steps held) and Iron Body add boxes that follow the normal growth order; Defender Step 2 adds one Healthy
// Stamina box; Legendary Endurance adds two Stamina boxes at the end of Injured (DECISIONS.md).
const TOUGHENED_BY_STEP = [0, 1, 1, 2, 2, 3];
export function poolExtras(D, c, level = c.level) {
  const feats = new Set(featsTaken(D, c, level));
  const steps = roleSteps(D, c, level);
  const extra = { stamina: { grow: 0, healthy: 0, injured: 0 }, mana: { grow: 0, healthy: 0, injured: 0 },
                  resolve: { grow: 0, healthy: 0, injured: 0 } };
  if (feats.has('toughened')) for (const p of Object.values(extra)) p.grow += TOUGHENED_BY_STEP[stepsHeld(D, c, 'toughened', level)];
  if (feats.has('iron-body')) extra.stamina.grow += 2;
  if ((steps.defender || 0) >= 2) extra.stamina.healthy += 1;
  if (feats.has('legendary-endurance')) extra.stamina.injured += 2;
  return extra;
}

export function poolGrowth(D, level) {
  return levelsUpTo(D.core.advancement.pool_increase_levels, level).length;
}

// Bands for a pool: [{ id, name, from, to, penalty }], boxes numbered from 1. Extra boxes join Healthy, then
// Hurt, then Injured, repeating; Broken is always the last box.
export function poolBands(D, grow, fixed = { healthy: 0, injured: 0 }) {
  const bands = D.core.pools.bands.map(b => ({ ...b }));
  const byId = Object.fromEntries(bands.map(b => [b.id, b]));
  const order = D.core.pools.growth_order;
  for (let i = 0; i < grow; i++) byId[order[i % order.length]].boxes += 1;
  byId.healthy.boxes += fixed.healthy || 0;
  byId.injured.boxes += fixed.injured || 0;
  let n = 1;
  return bands.map(b => {
    const band = { id: b.id, name: b.name, from: n, to: n + b.boxes - 1, penalty: b.penalty, boxes: b.boxes };
    n += b.boxes;
    return band;
  });
}

export function pools(D, c, level = c.level) {
  const extras = poolExtras(D, c, level);
  const growth = poolGrowth(D, level);
  const out = {};
  for (const [pool, x] of Object.entries(extras)) {
    const bands = poolBands(D, growth + x.grow, x);
    out[pool] = { size: bands[bands.length - 1].to, bands };
  }
  return out;
}

export function bandAt(bands, marked) {
  if (marked <= 0) return null;
  return bands.find(b => marked >= b.from && marked <= b.to) || bands[bands.length - 1];
}

// ---------------------------------------------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------------------------------------------

export function enabledGenres(D, c) {
  const on = new Set(c.genres || []);
  // A setting that needs another (Weird Magic needs Magic) only counts when that one is on too.
  return new Set([...on].filter(g => (D.genresById.get(g)?.requires || []).every(r => on.has(r))));
}

export function availableSkills(D, c) {
  const on = enabledGenres(D, c);
  return D.skills.filter(s => !s.gm_only && (!s.genres.length || s.genres.some(g => on.has(g))));
}

// Bonus Focus Skills from the Background and the Feats held at a level, with where each came from. A Feat with
// bonus skills gives them from the level it is first taken.
export function bonusSkills(D, c, level = c.level) {
  const out = [];
  const apt = D.aptitudesById.get(c.aptitude);
  if (apt) {
    const list = Array.isArray(apt.bonus_skills) ? apt.bonus_skills : (c.aptitudeSkills || []).slice(0, 2);
    for (const s of list) if (s) out.push({ skill: s, from: apt.name });
  }
  for (const id of featsTaken(D, c, level)) {
    const f = D.featsById.get(id);
    for (const s of f?.bonus_skills || []) out.push({ skill: s, from: f.name });
  }
  return out;
}

// Focus Skills: the 6 chosen plus bonus skills. A bonus skill that is already a Focus Skill becomes an "overlap":
// a lasting +1 to another skill of the player's choice instead (c.overlapPicks, one per overlap, in bonusSkills order).
export function focusInfo(D, c, level = c.level) {
  const focus = new Set((c.focus || []).filter(Boolean));
  const overlaps = [];
  for (const b of bonusSkills(D, c, level)) {
    if (focus.has(b.skill)) overlaps.push(b);
    else focus.add(b.skill);
  }
  return { focus, overlaps };
}

// Skill ranks are set by tier: Level 1 uses the creation ranks (Focus 2, other 1); from Level 2 a skill sits at its
// tier's cap (Focus tier + 2, other tier + 1). Overlap and Standard Race picks are lasting +1s on top (they can
// pass the cap).
export function skillRank(D, c, skill, level = c.level) {
  const { focus, overlaps } = focusInfo(D, c, level);
  const cr = D.core.creation;
  let rank = level < D.core.advancement.skill_ranks.from_level
    ? (focus.has(skill) ? cr.focus_skill_start : cr.other_skill_start)
    : skillCap(D, c, skill, level);
  rank += overlaps.filter((o, i) => (c.overlapPicks || [])[i] === skill).length;
  const picks = D.originsById.get(c.race)?.skill_picks || 0;
  rank += (c.racePicks || []).slice(0, picks).filter(s => s === skill).length;
  return rank;
}

export function skillCap(D, c, skill, level = c.level) {
  const tier = tierFor(D, level);
  return focusInfo(D, c, level).focus.has(skill) ? tier.focus_skill_cap : tier.other_skill_cap;
}

// The Ability Score a skill rolls with: the best of its governing Scores. "primary" (every social skill) is the best
// Score in the Primary Domain, the rule when no approach is declared; in a conflict the approach sets it. "source"
// (Cast) is the best Ability of the character's Power Sources, or Intellect or Belief before one is chosen.
export function skillAbility(D, c, skill, scores) {
  const s = D.skillsById.get(skill);
  const options = s.governing.flatMap(g => {
    if (g === 'primary') return Object.values(SLOT_ABILITY[primaryDomain(c)]);
    if (g === 'source') {
      const own = powerSources(D, c).flatMap(id => D.powers.sources.find(x => x.id === id)?.abilities || []);
      return own.length ? [...new Set(own)] : ['int', 'bel'];
    }
    return [g];
  });
  if (!options.length) return null;
  return options.reduce((best, a) => (scores[a] > scores[best] ? a : best), options[0]);
}

// d20 + Ability + Skill rank + gear (Enhancements, armor penalty).
export function skillTotal(D, c, skill, level = c.level) {
  const scores = abilityScores(D, c, level);
  const ability = skillAbility(D, c, skill, scores);
  if (!ability) return null;
  return scores[ability] + skillRank(D, c, skill, level) + gearRollBonus(D, c, ability, skill);
}

// ---------------------------------------------------------------------------------------------------------------
// Roles and Feats
// ---------------------------------------------------------------------------------------------------------------

// Role Steps held at a level: { roleId: steps }. Your first Role is free and gains a Step at each tier change, on its
// own. A further Role sits in a Feat slot ("role:<id>") and works like a Stepped Feat: one Step per slot it fills.
export function roleSteps(D, c, level = c.level) {
  const out = {};
  if (c.role) out[c.role] = tierNumber(D, level);
  for (const [, f] of byLevel(c.feats, level)) {
    const r = slotRole(f);
    if (r && r !== c.role) out[r] = Math.min((out[r] || 0) + 1, 5);
  }
  return out;
}

export const FEAT_GROUPS = [['universal', 'Universal'], ['body', 'Body'], ['mind', 'Mind'], ['spirit', 'Spirit'], ['social', 'Social'],
                           ['magic', 'Magic'], ['cross', 'Combination']];

// A Feat slot holds a Feat id, or a further Role as "role:<id>".
const ROLE_SLOT = 'role:';
export const slotRole = value => (typeof value === 'string' && value.startsWith(ROLE_SLOT) ? value.slice(ROLE_SLOT.length) : null);

// The levels a Step arrives at: Novice 1, Seasoned 5, Veteran 9, Heroic 13, Legendary 17.
const STEP_LEVELS = [1, 5, 9, 13, 17];

// Every pick up to a level, in the order taken: [{ level, id, slot }]. Level 1 has two Feats (c.feats[1] and
// c.bonusFeat); Level 17's Feat is the Capstone. `slot` is the data-bind path that holds the pick.
export function featPicks(D, c, level = c.level) {
  const out = [];
  if (c.bonusFeat) out.push({ level: 1, id: c.bonusFeat, slot: 'bonusFeat' });
  for (const [lv, f] of byLevel(c.feats, level)) if (f) out.push({ level: Number(lv), id: f, slot: `feats.${lv}` });
  const cap = D.core.advancement.capstone.level;
  if (c.capstone && level >= cap) out.push({ level: cap, id: c.capstone, slot: 'capstone' });
  return out.sort((a, b) => a.level - b.level || (a.slot === 'bonusFeat') - (b.slot === 'bonusFeat'));
}

// What a bonus Feat pick is taken for (a Feat with `choice`: Weapon or Power Training, Guarded, Skill Training):
// c.featTarget is keyed by the slot's level, or 'bonus' for the second Level 1 Feat. Each target keeps its own Steps,
// so the same Feat taken for a new target starts at its Novice Step (2026-12-31). An empty target is one target.
const targetKey = slot => (slot === 'bonusFeat' ? 'bonus' : String(slot).replace('feats.', ''));
export const featTarget = (c, slot) => String(c.featTarget?.[targetKey(slot)] || '').trim();
const pickKey = (D, c, p) => (D.featsById.get(p.id)?.choice ? `${p.id}|${featTarget(c, p.slot).toLowerCase()}` : p.id);

// Each target of a bonus Feat and its Steps by a level, in the order first taken: [{ target, steps }].
export function featTargets(D, c, id, level = c.level) {
  const out = new Map();
  for (const p of featPicks(D, c, level)) {
    if (p.id !== id) continue;
    const t = featTarget(c, p.slot);
    const k = t.toLowerCase();
    if (!out.has(k)) out.set(k, { target: t, steps: 0 });
    out.get(k).steps = Math.min(out.get(k).steps + 1, D.featsById.get(id)?.steps?.length || 0);
  }
  return [...out.values()];
}

// How many times each Feat has been taken by a level: Map id -> count. Roles in slots are left out (see roleSteps).
// A bonus Feat counts its best target, so "Guarded at Veteran" means some Domain has reached Veteran.
export function featCounts(D, c, level = c.level) {
  const n = new Map();
  const per = new Map();
  for (const p of featPicks(D, c, level)) {
    if (slotRole(p.id)) continue;
    const k = pickKey(D, c, p);
    per.set(k, (per.get(k) || 0) + 1);
    n.set(p.id, Math.max(n.get(p.id) || 0, per.get(k)));
  }
  return n;
}

// The Feats held at a level (each once).
export const featsTaken = (D, c, level = c.level) => [...featCounts(D, c, level).keys()];

// The Steps of a Feat held: one per time it was taken (a Gated Feat has none).
export const stepsHeld = (D, c, id, level = c.level) =>
  Math.min(featCounts(D, c, level).get(id) || 0, D.featsById.get(id)?.steps?.length || 0);

// The Steps of a Role that have arrived by a level.
export const stepsAt = (record, level) => (record.steps || []).filter(s => s.level <= level);

// A Step's words. A Novice Step that says "As written above" means the Feat's own text.
export const stepText = (f, step) => (/^As written above/.test(step.text) ? f.at_the_table || f.text : step.text);

// What a Feat does with `steps` Steps held: its latest Step's words, or for a Gated Feat its own.
export function featNow(f, steps = 1) {
  const all = f.steps || [];
  const step = all[Math.min(steps, all.length) - 1];
  if (!step || /^As written above/.test(step.text)) return f.at_the_table || f.text;
  return step.text;
}

// Can `id` go in a slot at `level`, when it was taken `before` times already? Returns '' or the reason it can't.
// A Stepped Feat (or a further Role) taken again gives its next Step, once the tier has reached that Step. A Gated
// Feat waits for Level 11 (the Capstone at 17 is any Gated Feat) and is taken once.
export function slotProblem(D, c, level, id, before) {
  const role = D.rolesById.get(slotRole(id));
  if (role) {
    if (role.id === c.role) return `${role.name} is already your first Role.`;
    if (before >= 5) return `${role.name} already has all five Steps.`;
    return STEP_LEVELS[before] > level ? `Taking ${role.name} again gives its next Step, from Level ${STEP_LEVELS[before]}.` : '';
  }
  const feat = D.featsById.get(id);
  if (!feat) return '';
  if (feat.kind === 'gated') {
    if (before) return `${feat.name} is a Gated Feat, taken once.`;
    return level < D.core.advancement.gated_from_level
      ? `${feat.name} is a Gated Feat, available from Level ${D.core.advancement.gated_from_level}.` : '';
  }
  const next = feat.steps[before];
  if (!next) return `${feat.name} already has all ${feat.steps.length} Steps.`;
  return next.level > level ? `Taking ${feat.name} again gives its ${next.tier} Step, from Level ${next.level}.` : '';
}

// How many times `id` was taken before the slot `slot` at `level` (at Level 1, feats.1 comes before bonusFeat).
export function takenBefore(D, c, level, slot, id) {
  const key = pickKey(D, c, { id, slot });
  return featPicks(D, c, 20).filter(p => p.id === id && p.slot !== slot && pickKey(D, c, p) === key
    && (p.level < level || (p.level === level && slot === 'bonusFeat' && p.slot === 'feats.1'))).length;
}

// Things in a save that the rules no longer allow. The builder keeps them and says so.
export function featProblems(D, c) {
  const out = [];
  const seen = new Map();
  for (const p of featPicks(D, c, c.level)) {
    const k = pickKey(D, c, p);
    const why = slotProblem(D, c, p.level, p.id, seen.get(k) || 0);
    if (why) out.push(`${p.slot === 'capstone' ? 'Capstone' : `Level ${p.level}`}: ${why}`);
    seen.set(k, (seen.get(k) || 0) + 1);
  }
  return out;
}

// Everything a requirement check needs to know about the character at a level.
export function requirementContext(D, c, level) {
  const scores = abilityScores(D, c, level);
  const skills = {};
  for (const s of D.skills) skills[s.id] = skillRank(D, c, s.id, level);
  return {
    scores, skills, focus: focusInfo(D, c, level).focus, roles: roleSteps(D, c, level),
    feats: new Set(featsTaken(D, c, level - 1)), genres: enabledGenres(D, c), powerLevel: tierFor(D, level).power_level,
    reputation: reputation(D, c),
  };
}

// Check one requirement clause. Returns true, false, or null (a clause written in words the builder cannot check).
export function checkClause(clause, ctx) {
  const results = [];
  for (const [key, val] of Object.entries(clause)) {
    switch (key) {
      case 'ability': results.push(val.some(a => ctx.scores[a] >= clause.min)); break;
      case 'skill': results.push((ctx.skills[val] || 0) >= clause.rank_min); break;
      case 'focus': results.push(clause.all ? val.every(s => ctx.focus.has(s)) : val.some(s => ctx.focus.has(s))); break;
      case 'role': results.push(val.some(r => (ctx.roles[r] || 0) >= clause.step)); break;
      case 'feat': results.push(val.some(f => ctx.feats.has(f))); break;
      case 'genre': results.push(val.some(g => ctx.genres.has(g))); break;
      case 'power_level_min': results.push(ctx.powerLevel >= val); break;
      case 'reputation_min': results.push(ctx.reputation >= val); break;
      case 'any': {
        const r = val.map(sub => checkClause(sub, ctx));
        results.push(r.includes(true) ? true : r.includes(null) ? null : false);
        break;
      }
      case 'text': results.push(null); break;
      default: break;  // min, rank_min, step, all, note: read with their clause
    }
  }
  return results.includes(false) ? false : results.includes(null) ? null : true;
}

// { ok: true | false | null, failed: [clauses], unknown: [clauses] }
export function checkRequirements(clauses, ctx) {
  const failed = [];
  const unknown = [];
  for (const cl of clauses || []) {
    const r = checkClause(cl, ctx);
    if (r === false) failed.push(cl);
    if (r === null) unknown.push(cl);
  }
  return { ok: failed.length ? false : unknown.length ? null : true, failed, unknown };
}

// ---------------------------------------------------------------------------------------------------------------
// Defenses, costs, standing
// ---------------------------------------------------------------------------------------------------------------

// The tier bonus is on top: see deflectFor.
export function deflect(scores, domain) {
  return 10 + scores[SLOT_ABILITY[domain].deflect];
}

// The Boon Menu at a level: Tempo opens at Seasoned.
export const boonMenu = (D, level) => D.core.boon_menu.filter(b => b.id !== 'tempo' || level >= 5);

// One hit crosses at most this many boxes, after armor. Each Effort box raises it for that hit.
export const hitCap = (D, level, surge = 0) => tierFor(D, level).hit_cap + surge;


export function initiativeBonus(D, c, level = c.level) {
  const scores = abilityScores(D, c, level);
  const ability = SLOT_ABILITY[primaryDomain(c)].deflect;
  return scores[ability] + gearRollBonus(D, c, ability);
}

// Enhancements to Defend or Deflect: "defend" / "deflect" cover all three Domains, "defend:mind" one Domain.
const domainEnh = (c, kind, domain) => {
  const enh = enhancements(c);
  return Math.max(enh[kind] || 0, enh[`${kind}:${domain}`] || 0);
};

// Defend roll for a Domain: Defend Ability + Defend Enhancement + gear on the Ability.
export function defendBonus(D, c, domain) {
  const scores = abilityScores(D, c);
  const ability = SLOT_ABILITY[domain].defend;
  return scores[ability] + domainEnh(c, 'defend', domain) + gearRollBonus(D, c, ability);
}

// Deflect threshold for a Domain: 10 + Deflect Ability + tier bonus + a Deflect Enhancement. Armor does not change
// it: Armor comes off the damage instead.
export function deflectFor(D, c, domain, level = c.level) {
  return deflect(abilityScores(D, c, level), domain) + tierFor(D, level).deflect_bonus + domainEnh(c, 'deflect', domain);
}

// Techniques (Maneuvers, Powers, social gambits): Rank 1 plus one per upgrade. The tier sets the highest Rank. One price:
// a Technique costs 1 box at every Rank and tier, from the pool of the Domain used (author, 2026-12-29).
export const rankCap = (D, level) => tierFor(D, level).technique_rank_cap;

export const techniqueCost = () => 1;

// Free rungs: one at each even level from 2 to 18. Each use, they go on Reach, Targets, Duration or Force, up to the
// level's ceiling, and add no Rank and no cost. Impact and Everyone are never free.
export const freeRungs = (D, level) => D.core.free_rungs.levels.filter(l => l <= level).length;
export const freeCeiling = (D, level) => D.core.free_rungs.ceilings.filter(x => x.from_level <= level).pop();

// How many of a made Power's upgrades the free rungs cover (placed to cover as many as they can).
export function freeRungsUsed(D, level, p) {
  const u = D.powers.upgrades, cap = freeCeiling(D, level);
  const covered = track => Math.min(upgradePL(u[track], p[track]), upgradePL(u[track], cap[track]));
  const room = covered('reach') + covered('targets') + covered('duration') + Math.min(p.force || 0, cap.force);
  return Math.min(freeRungs(D, level), room);
}

// Conditions marked on the sheet. The appendix's supernatural conditions stay in the data as GM reference.
export const playConditions = (D, positive) => D.conditions.filter(x => !x.supernatural && x.positive === positive);

// ---------------------------------------------------------------------------------------------------------------
// Powers. A made Power: { name, source, reach, targets, duration, impact, force, effect, notes } with upgrade ids from
// D.powers.upgrades. A listed spell: { spell, notes }.
// ---------------------------------------------------------------------------------------------------------------

const upgradePL = (list, id) => list.find(o => o.id === id)?.pl || 0;

// Rank 1, +1 per upgrade. Above 5 the player cuts an upgrade; rawLevel keeps the sum for the warning.
export function madePowerLevel(D, p) {
  const u = D.powers.upgrades;
  return 1 + upgradePL(u.reach, p.reach) + upgradePL(u.targets, p.targets) + upgradePL(u.duration, p.duration)
    + upgradePL(u.impact, p.impact) + (p.force || 0);
}

// A spell's Step N is its Rank N form: the Steps up to the tier's highest Rank are open.
export const spellStepsAt = (D, spell, level) => spell.steps.filter(s => s.pl <= rankCap(D, level));

// Anyone who can cast (the setting has magic, so the Cast skill exists) gets the Basic Cast and harmless tricks
// free. A trick is description: the spells that are only tricks say "Free for casters: a harmless trick". Anything
// with a mechanical effect is a Power and costs Mana, Rank 1 included.
export function canCast(D, c) {
  const on = new Set(availableSkills(D, c).map(s => s.id));
  return on.has('cast');
}

function manaFor(D, c, powerLevel, trick) {
  if (trick && canCast(D, c)) return { mana: 0, trick: true };
  return { mana: techniqueCost(), trick: false };
}

export function madePowerSummary(D, c, p) {
  const free = freeRungsUsed(D, c.level, p);
  const rawLevel = madePowerLevel(D, p) - free;
  const powerLevel = Math.min(5, rawLevel);
  return { rawLevel, powerLevel, free, over: rawLevel > 5, ...manaFor(D, c, powerLevel, false) };
}

// A Step of a spell: { pl, reach, targets, ... } (pl is its Rank).
export function spellStepSummary(D, c, step) {
  const trick = step.pl === 1 && /Free for casters: a harmless trick/.test(step.text);
  return { powerLevel: step.pl, ...manaFor(D, c, step.pl, trick) };
}

// ---------------------------------------------------------------------------------------------------------------
// Gear and items
// ---------------------------------------------------------------------------------------------------------------

export const qualityBonus = (D, id) => D.gear.quality.find(q => q.id === id)?.weapon_bonus ?? 0;

// Enhancement items: the highest one for each roll counts (they do not stack with each other). Keys:
// 'attack', 'defend', 'deflect', 'skill:<id>', 'ability:<id>'.
export function enhancements(c) {
  const out = {};
  for (const it of c.items || []) {
    if (it.template !== 'enhancement' || !it.appliesTo || !(it.rating > 0)) continue;
    out[it.appliesTo] = Math.max(out[it.appliesTo] || 0, it.rating);
  }
  return out;
}

// Worn armor: Armor from its quality; Heavy (below Masterwork) adds 1 Armor and −1 to Agility rolls.
// { name, dr, agilityPenalty, heavy } or null.
export function armorStats(D, armor) {
  const t = D.gear.armor_types.find(x => x.id === armor?.type);
  if (!t) return null;
  const heavy = armor.heavy === true && t.heavy_allowed;
  return { name: armor.name || `${t.name}${heavy ? ' heavy' : ''} armor`, dr: t.dr + (heavy ? 1 : 0), agilityPenalty: heavy ? -1 : 0, heavy };
}

// Armor, shield, Defender Steps and Ward items (all Armor count). Armor comes off Stamina damage.
// The Ascetic gains no benefit and no penalty from armor.
export function armorInfo(D, c, level = c.level) {
  const ascetic = featsTaken(D, c, level).includes('ascetic');
  const armor = ascetic ? null : armorStats(D, c.armor);
  const shield = D.gear.shields.find(s => s.id === c.shield);
  const steps = roleSteps(D, c, level).defender || 0;
  const parts = [];
  if (armor?.dr) parts.push([armor.name, armor.dr]);
  if (shield?.dr) parts.push([shield.name, shield.dr]);
  if (steps >= 1) parts.push(['Defender', steps >= 4 ? 2 : 1]);
  for (const it of c.items || []) {
    if (it.template === 'ward' && it.appliesTo === 'dr' && it.rating > 0) parts.push([it.name || 'Ward', it.rating]);
  }
  return { armor, shield, parts, dr: sum(parts.map(p => p[1])), agilityPenalty: armor?.agilityPenalty || 0, ascetic };
}

// What gear adds to a roll made with an Ability Score (and, optionally, a skill): skill Enhancements and the armor's
// Agility penalty on Agility rolls. (Ability Score Enhancements are already in the Score; see abilityScores.)
export function gearRollBonus(D, c, ability, skill = null) {
  const enh = enhancements(c);
  let bonus = skill ? enh[`skill:${skill}`] || 0 : 0;
  if (ability === 'agi') bonus += armorInfo(D, c).agilityPenalty;
  return bonus;
}

// A weapon attack: d20 + Strength (melee) or Agility (ranged) + Combat skill rank + quality
// + Enhancements (items stack with weapon quality).
export function weaponAttack(D, c, w) {
  const scores = abilityScores(D, c);
  const ability = w.kind === 'ranged' ? 'agi' : 'str';
  const skill = w.kind === 'ranged' ? 'combat-ranged' : 'combat-melee';
  const enh = enhancements(c);
  return {
    ability, skill,
    total: scores[ability] + skillRank(D, c, skill) + qualityBonus(D, w.quality)
      + (enh.attack || 0) + gearRollBonus(D, c, ability, skill),
  };
}

// A Basic Cast with an implement: d20 + the best Attack Ability for Cast (Intellect or Belief) + Cast rank
// + implement quality.
export function basicCast(D, c, implement) {
  const scores = abilityScores(D, c);
  const ability = scores.bel > scores.int ? 'bel' : 'int';
  const skill = 'cast';
  return { ability, skill, total: scores[ability] + skillRank(D, c, skill)
    + qualityBonus(D, implement?.quality) + gearRollBonus(D, c, ability, skill) };
}

// Gear above the character's Wealth ceiling needs a story reason or a Wealth check.
export function overWealth(D, c, qualityId) {
  const q = D.gear.quality.find(x => x.id === qualityId);
  const wealth = c.wealth ?? startingWealth(D, c);
  return q ? q.min_wealth_tier > wealth : false;
}

export function armorOverWealth(D, c, typeId) {
  const t = D.gear.armor_types.find(x => x.id === typeId);
  return t ? t.min_wealth_tier > (c.wealth ?? startingWealth(D, c)) : false;
}


// "Struggling 3": the Wealth Tier's name and the step within it.
// With progress partway through a two-Milestone step: "Wealthy 4, 1 toward 5".
export function wealthLabel(D, c) {
  const t = D.core.wealth_tiers[(c.wealth ?? startingWealth(D, c)) - 1];
  const n = wealthNext(D, c);
  return `${t.name} ${c.wealthStep || 1}${n && n.have ? `, ${n.have} toward ${n.label}` : ''}`;
}

// The next Wealth step: { need, have, label }. need is the Wealth Milestones the step takes (0 when the table skips
// it), have is c.wealthToward clamped to need - 1, label is "5" or "Very Wealthy 1". null at Filthy Rich 5.
export function wealthNext(D, c) {
  const tier = c.wealth ?? startingWealth(D, c), step = c.wealthStep || 1;
  const t = D.core.wealth_tiers[tier - 1];
  const at = [0, ...t.step_milestones, t.milestones];   // Milestones earned in the tier at Step 1..5, then the next tier
  if (step === 5 && tier === D.core.wealth_tiers.length) return null;
  const need = at[step] - at[step - 1];
  return { need, have: Math.min(Math.max(0, need - 1), c.wealthToward || 0),
    label: step < 5 ? String(step + 1) : `${D.core.wealth_tiers[tier].name} 1` };
}

// Promotion marks toward the next Employer Rank: { need, have }, need = the next Rank's number. null with no Rank or at 5.
export function employerMarks(c) {
  const r = c.employerRank || 0;
  return r >= 1 && r < 5 ? { need: r + 1, have: Math.min(r, c.employerMarks || 0) } : null;
}

// The Employer Rank's title on the chosen ladder ("Journeyman"), or '' with no Rank.
export function employerTitle(D, c) {
  const l = D.core.employer_ladders.find(x => x.id === c.employerLadder) || D.core.employer_ladders[0];
  return c.employerRank ? l.ranks[c.employerRank - 1] : '';
}

export function startingWealth(D, c) {
  const apt = D.aptitudesById.get(c.aptitude);
  return apt?.starting_wealth ?? D.core.creation.starting_wealth;
}

export function reputation(D, c) {
  if (Number.isInteger(c.reputation)) return c.reputation;
  const apt = D.aptitudesById.get(c.aptitude);
  const origin = D.originsById.get(c.origin);
  return Math.max(D.core.creation.starting_reputation, apt?.starting_reputation || 0, origin?.starting_reputation || 0);
}

// Power Sources: Physical always, plus defaults from Focus Skills (Cast -> Arcane, Channel -> Spirit), plus any the
// player declared.
export function powerSources(D, c) {
  const { focus } = focusInfo(D, c);
  const out = new Set(['physical']);
  // Cast as a Focus Skill gives Arcane, unless the character has chosen another Source.
  if (!(c.powerSources || []).length) {
    for (const s of D.powers.sources) {
      if ((s.default_from_focus || []).some(f => focus.has(f))) out.add(s.id);
    }
  }
  for (const s of c.powerSources || []) out.add(s);
  return [...out];
}

// ---------------------------------------------------------------------------------------------------------------
// Vehicles: a vehicle is built from Systems, each with a Rating and a track of boxes in the pool bands.
// ---------------------------------------------------------------------------------------------------------------

// Bands for a vehicle track of `total` boxes: Broken is the last box; the rest split evenly over Healthy, Hurt and
// Injured, extras to Healthy first, then Hurt. Same shape as poolBands.
export function vehicleBands(D, total) {
  const rest = Math.max(0, total - 1);
  const per = [Math.ceil(rest / 3), Math.ceil((rest - Math.ceil(rest / 3)) / 2)];
  const counts = [per[0], per[1], rest - per[0] - per[1], 1];
  let n = 1;
  return D.core.pools.bands.map((b, i) => {
    const band = { id: b.id, name: b.name, from: n, to: n + counts[i] - 1, penalty: b.penalty, boxes: counts[i] };
    n += counts[i];
    return band;
  });
}

// Boxes on one System's track: Hull by size (a Capital Section has section_boxes), Power Rating x 2 + 3, the rest
// Rating + 3 with at least 4.
export function systemBoxes(size, system) {
  if (system.system === 'hull') return size.hull_boxes ?? size.section_boxes;
  if (system.system === 'power') return system.rating * 2 + 3;
  return Math.max(4, system.rating + 3);
}

// The numbers a vehicle's Systems give it.
export function vehicleStats(D, v) {
  const size = D.vehicles.sizes.find(s => s.id === v.size);
  const rating = id => v.systems.find(s => s.system === id)?.rating;
  const power = rating('power');
  return {
    size,
    armor: rating('hull') ?? 0,
    speed: rating('drive') ?? 0,
    handling: (rating('controls') ?? 0) - size.handling_penalty,
    power: power ?? null,
    effortMax: power ?? size.step,
    effortFrom: power == null ? 'Hull' : 'Power',
  };
}

// Vehicle Deflect with this character at the controls: 10 + Acuity + the tier bonus + Handling.
export function vehicleDeflect(D, c, v, level = c.level) {
  return 10 + abilityScores(D, c, level).acu + tierFor(D, level).deflect_bonus + vehicleStats(D, v).handling;
}

// The tracks to draw: one per System, or for a Capital vehicle four Hull Sections and no other tracks.
export function vehicleTracks(D, v) {
  const { size } = vehicleStats(D, v);
  const sysById = Object.fromEntries(D.vehicles.systems.map(s => [s.id, s]));
  if (size.sections) {
    return size.sections.map(sec => ({ label: `${sec.name} Section`, note: sec.holds,
                                       bands: vehicleBands(D, size.section_boxes) }));
  }
  return v.systems.map(s => ({ label: s.name ? `${s.name} (${sysById[s.system].name})` : sysById[s.system].name,
                               system: s, bands: vehicleBands(D, systemBoxes(size, s)) }));
}

// A crew station's roll for this character: the station's Ability + skill rank + gear.
// The vehicle adds Handling (Pilot) or the Weapon's Rating (Gunner) on top.
// A mount's Pilot (its rider) rolls Agility + Ride instead (2026-12-31).
export function stationRoll(D, c, station, v = null, level = c.level) {
  const scores = abilityScores(D, c, level);
  const { ability, skill } = v?.type === 'mount' && station.mount_roll ? station.mount_roll : station.roll;
  return scores[ability] + skillRank(D, c, skill, level)
    + gearRollBonus(D, c, ability, skill);
}
