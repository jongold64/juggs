// The Quick Rules tab: the How to Play cheat sheet plus the tables a player looks up mid-session, with the
// character's tier highlighted and Maneuver costs at their tier.
import * as R from './rules.js';
import { esc, signed } from './dom.js';
import { weirdOn, weirdCard } from './weird.js';

const HOW_TO_PLAY = 'https://claude.ai/code/artifact/5ea00859-2298-46d0-b0ad-aaf4fb2c4806';

// The cheat sheet from the How to Play doc.
const CHEAT = [
  ['The roll', 'd20 + Ability + Skill (+ gear); the margin is overage, 1 overage = 1 box; when a hero ties an enemy, the hero gets the Upper Hand: the enemy takes −2 on its next roll'],
  ['Declare first', 'attack, defend, heal, press or task — before the die lands'],
  ['Task DCs', '10 easy · 13 standard · 16 hard · 19 very hard · 23 legendary'],
  ['Attack', '1 Action; target Defends (1 Reaction, roll) or Deflects (free, 10 + Deflect Score + tier bonus)'],
  ['Hit Cap', 'one hit crosses at most 5 + tier number boxes, after armor; each Effort box raises it for that hit; healing has no cap'],
  ['Armor', 'a number by quality (Light 1 to Legendary 5); Heavy, below Masterwork, adds +1 Armor and −1 Agility; Armor comes off Stamina damage, not Defend or Deflect'],
  ['Conditions', 'last rounds equal to the overage (at least 1), longer with the Duration upgrade; clear early with 1 Action, d20 + the tag\'s Ability vs DC 13 / 16 / 19 / 23 by the Rank that imposed it'],
  ['Minions', 'in the target\'s zone, they fall at the rate of your total overage, which ignores the Hit Cap; each lasts as many hits as the party\'s tier number'],
  ['Action cap', 'no one, hero or NPC, ever has more than 5 Actions or 5 Reactions in a round; Tempo and Hasted stop at 5'],
  ['Basics', 'free: one plain use of a skill, in or out of combat (Basic Attack, Basic Cast, Basic Press, picking a lock); anyone who can cast also gets harmless tricks free (a light, a whisper, a spark)'],
  ['Techniques', 'a Basic with upgrades: Rank 1 + 1 per upgrade; costs 1 box at every Rank; on a hit cross the overage or the Rank; highest Rank 2 / 3 / 4 / 5 / 5 by tier'],
  ['Free rungs', 'one at each even level from 2 to 18; each use, place them on Reach, Targets, Duration or Force up to your ceiling (Far · Several · the scene · +1; from Level 10 Distant · hours · +2; from 16 anywhere · +3), with no Rank or cost; Basics take Reach and Force only; Impact and Everyone are never free'],
  ['Effort', '+1 to the roll and +1 Hit Cap per box, before the roll, paid win or lose, all refunded on a Boon; max 3 / 4 / 5 / 6 / 7 by tier'],
  ['Big Effort', '3+ boxes: on a hit the target can only Deflect; a natural 1 crosses the same boxes again'],
  ['Lasting effects', 'a wall, ward, illusion, disguise or buff lasts as long as its Duration; its strength is overage + Rank: the boxes it stops or deals, or a DC of 10 + strength; an effect that harms or hinders no one (a light, sensing, a disguise, a helper) lasts the scene even when built Instant'],
  ['Countering', 'a Reaction against a Technique (Counterspell for spells, Turn Aside for Maneuvers): mark boxes equal to its Rank and it is stopped, no roll; or mark fewer and roll at −2 per Rank short, and on a loss it still takes full effect; pay its Rank +2 to turn it back on its user; the Counter Power Feat lets anyone counter a spell aimed at them'],
  ['Effects', 'an Effect type names the condition a Technique gives (its one small thing; a second condition is Major, more targets is Targets); off-Signature −1; your Signature condition is free on an Effort 1+ hit'],
  ['Fallout', 'natural 1 on Big Effort (3+): the backlash, and Fallout for the Pool you spent (Weird Fallout with Weird Magic): Stamina, Exposed until the end of your next turn or Prone · Mana, the Effect fails, lose 2 Mana, Silenced until the end of your next turn · Resolve, everyone sees what you tried and the target moves one step toward Hostile'],
  ['Resistance, Immunity, Vulnerability', 'Armor: a flat number off the damage · Resistance: half damage from an Effect type · Immunity: no damage from it · Vulnerability: double the boxes, ignoring the Hit Cap. Resistance, Immunity, or Armor against a named Effect type also stop that Effect\'s Condition; Resistance and Vulnerability cancel out'],
  ['Boon', 'natural 20 (wider at higher tiers): pick from the Boon Menu, 1 / 1 / 2 / 2 / 3 choices by tier'],
  ['Boon Menu', 'never the same twice: Momentum, +2 to all rolls until the end of your next turn · Recovery, unmark 1 box · Tempo (Seasoned+), +1 Action, once per round, never above 5 · Clarity, clear a Condition on you · Guard, +2 to Deflect and Defend until your next turn · Opening, next ally to attack the same target this round gets +2 · Break Through, this hit ignores Armor, once per round · Reset, regain one spent Reaction, once per round · Keen Eye, one true answer from the GM · Hinder, the target gains a fitting Condition · Disarm, knock away or take a held thing · Extend, a free Reach, Targets or Duration upgrade on a Power · Efficient, unmark the box paid for this roll\'s Technique · Win Them Over, one band further on the Social Result Table and +2 to your next social roll against them · Bank It, gain a Boon Token if you hold none · Grace, give one of these to an ally in Near range'],
  ['Bane', 'natural 1: −2 to all rolls until the end of your next turn; from Seasoned the GM also picks from the Bane Menu; no Bane while your Boon is still active'],
  ['Abjure', 'a spell (Book of Powers): spiritual authority against a supernatural entity'],
  ['Pools', '15 boxes; Hurt 6–10 −1, Injured 11–14 −2 (that Domain), last box Broken'],
  ['Rest', 'Quick: Healthy boxes · Full: Healthy and Hurt · Broken: magic + Full Rest'],
  ['Heal', '1 Action, 1 Mana or Resolve: d20 + Belief or Serenity + Cast vs DC 15; overage or Rank unmarks boxes, no Hit Cap; mundane healing uses Survive'],
  ['Wealth', 'eight tiers of five steps (Struggling 3); a tier takes its number + 1 Wealth Milestones, never coin; spend Purses of your tier for +1 each (up to +5) on a Wealth check above it; a debt drops one step'],
  ['Jobs', 'Errand 1 Purse, Contract 3, Hazard 5, Charter 10 and a Wealth Milestone; employer gear is Standard and free; Employer Rank 1–5, one mark per job, marks equal to the next Rank earn it'],
  ['Crafting', 'ordinary things are a Basic: Operate or Craft vs the quality DC (10 / 10 / 13 / 16 / 19 / 23); an item with a Rating is a Technique of that Rank, paid in Mana; Wealth Tier must reach Rating + 2'],
  ['Helping', 'free +2, or spend an Action / Reaction for +4; two helpers at most, for any roll'],
  ['Long tasks', 'a Challenge Track: 3 / 5 / 7 successes before 3 Complications (Setback, Damage, Critical)'],
  ['Movement', 'next zone free; farther 1 Action; leaving a Contested zone without an Action = Bane'],
  ['Social', 'pick an approach; Press / Hold / Deflect; total overage sets the result'],
  ['Milestones', 'the GM names 1–3 goals per adventure; each one reached is a Milestone: pick a Boon Token, Recovery or a story asset; 3 Milestones make a level'],
  ['Levels', 'skill ranks rise with tier, +1 Score on even levels, two Feats at Level 1, then one at every odd level (17 is the Capstone); take a Feat again for its next Step (Seasoned 5, Veteran 9, Heroic 13, Legendary 17); your first Role steps up by tier on its own'],
];

const table = (head, rows, cls = '') => `<div class="table-wrap"><table class="qr-table ${cls}">
  <thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
  <tbody>${rows.join('')}</tbody></table></div>`;

export function renderRules(D, c) {
  const tier = R.tierFor(D, c.level);
  const card = (title, body) => `<section class="card wide"><h2>${title}</h2>${body}</section>`;

  const cheat = card('Cheat sheet', `<p class="hint">One line per rule. The full rules are in <a href="${HOW_TO_PLAY}" target="_blank" rel="noopener">How to Play ↗</a>.</p>` + table(['Rule', 'In one line'],
    CHEAT.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`)));

  const menu = card('Boon Menu', `<p>On a Boon you pick <b>${tier.boon_choices === 1 ? 'one' : tier.boon_choices}</b> of these (never the same one twice):</p>
    <ul class="qr-menu">${R.boonMenu(D, c.level).map(b => `<li><b>${esc(b.name)}</b> ${esc(b.effect)}</li>`).join('')}</ul>`);

  const tiers = card(`Tier Card <span class="hint">you are ${esc(tier.name)}, Level ${c.level}</span>`, table(
    ['Tier', 'Levels', 'Actions / Reactions', 'Boon on', 'Boon choices', 'Bane Menu', 'Deflect bonus', 'Hit Cap', 'Effort max',
     'Skill ranks (Focus / other)', 'Governing cap', 'Highest Rank'],
    D.core.tiers.map(t => `<tr${t.id === tier.id ? ' class="current"' : ''}><th scope="row">${esc(t.name)}</th>
      <td>${t.levels[0]}–${t.levels[1]}</td><td>${t.actions} / ${t.reactions}</td>
      <td>${t.boon_threshold === 20 ? '20' : `${t.boon_threshold}–20`}</td>
      <td>${t.boon_choices}</td><td>${t.bane_choices || '—'}</td><td>${signed(t.deflect_bonus)}</td><td>${t.hit_cap}</td>
      <td>${t.surge_max}</td><td>${t.focus_skill_cap} / ${t.other_skill_cap}</td><td>${t.governing_ability_cap}</td>
      <td>${t.technique_rank_cap}</td></tr>`), 'tiers'));

  const boons = card('Boons and Banes', `
    <p><b>Boon</b> (natural ${tier.boon_threshold === 20 ? '20' : `${tier.boon_threshold}–20`} for you):
      ${tier.boon_choices === 1 ? 'one choice' : `${tier.boon_choices} choices`} from the Boon Menu (above).</p>
    <p><b>Bane</b> (natural 1): −2 to all your rolls until the end of your next turn. ${tier.bane_choices
      ? `The GM also picks <b>${tier.bane_choices === 1 ? 'one' : tier.bane_choices}</b> from this menu (never the same twice):`
      : 'From Seasoned the GM also picks from this menu (never the same twice):'}</p>
    <ul class="qr-menu">${D.core.bane_menu.map(b => `<li><b>${esc(b.name)}</b> ${esc(b.effect)}</li>`).join('')}</ul>`);

  const surge = card('Effort and Fallout', table(['Boxes', 'Roll', 'Hit Cap', 'On a hit', 'Natural 1'],
    D.core.surge.filter(s => s.boxes > 0).map(s => `<tr${s.boxes > tier.surge_max ? ' class="beyond"' : ''}><th scope="row">${s.boxes}</th>
      <td>${esc(s.roll_bonus)}</td><td>+${s.hit_cap_rise}</td><td>${s.big_surge ? 'Target can only Deflect' : '—'}</td><td>${esc(s.backlash)}</td></tr>`))
    + `<p class="hint">Greyed rows are beyond your Effort maximum of ${tier.surge_max}. Pay from the pool you are using.</p>`);

  const maneuvers = card('Maneuvers <span class="hint">ready-made Techniques; each costs 1 Stamina box</span>', table(['Maneuver', 'Rank', 'Effect'],
    D.maneuvers.map(m => `<tr><th scope="row">${esc(m.name)}</th><td>${esc(m.cost_text)}</td><td>${esc(m.effect)}</td></tr>`)));

  const conds = list => list.map(x => `<details class="qr-cond"><summary><b>${esc(x.name)}</b> <span class="hint">${esc(x.effect || '')}</span></summary>
    ${x.removed ? `<p class="hint">Ends: ${esc(x.removed)}</p>` : x.positive || x.supernatural ? '' : '<p class="hint">Ends: the general rule above.</p>'}${x.source ? `<p class="hint">From: ${esc(x.source)}</p>` : ''}</details>`).join('');
  const conditions = card('Conditions', `<p class="hint">${esc(D.core.conditions_rule)}</p>
    <p class="hint">They do not stack, except Weakened (−2 per level, to −6) and Drained (to level 3). Burning, Bleeding and Poisoned are separate. Tap one for any rule of its own.</p>
    ${conds(R.playConditions(D, false))}
    <h3>Positive</h3>${conds(R.playConditions(D, true))}
    <details class="qr-cond"><summary><b>Supernatural</b> <span class="hint">GM reference, from the appendix</span></summary>${conds(D.conditions.filter(x => x.supernatural))}</details>`);

  const effects = card('Effects', `<p class="hint">${esc(D.core.effects_rule)}</p>
    ${table(['Type', 'Condition', 'Pools', 'Usually from'], D.effects.map(e => `<tr><th scope="row">${esc(e.name)}</th><td>${esc(e.condition)}</td>
      <td>${esc(e.pools.map(p => p[0].toUpperCase() + p.slice(1)).join(', '))}</td><td>${esc(e.use)}</td></tr>`))}
    <h3>Healing</h3><p class="hint">A separate action: declare Heal, roll against DC 15, pay the Power's cost from Mana or Resolve, and unmark the overage or the Rank, whichever is higher, with no cap. Not on yourself in active combat.</p>`);

  return cheat + menu + tiers + boons + surge + (weirdOn(c) ? weirdCard(D) : '') + effects + maneuvers + conditions;
}
