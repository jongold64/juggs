// The character sheet: two printable pages laid out like source/JUGGS_Character_Sheet.pdf. On screen the pool
// boxes, trackers and conditions can be marked during play, and rolled values have a d20 button.
import * as R from './rules.js';
import { esc, signed, cap } from './dom.js';
import { describe } from './tab-powers.js';
import { trackBoxes, systemLine } from './tab-vehicles.js';

const rollBtn = (what, bonus) =>
  `<button type="button" class="roll no-print" data-roll="${esc(what)}" data-bonus="${bonus}" aria-label="Roll ${esc(what)}">d20</button>`;

function field(label, value, cls = '') {
  return `<div class="sf ${cls}"><span class="sf-label">${esc(label)}</span><span class="sf-value">${esc(value || '')}</span></div>`;
}

const POOL_DOMAIN = { stamina: 'Body', mana: 'Mind', resolve: 'Spirit' };

function poolTrack(D, c, pool, info) {
  const marked = c.play.marked[pool];
  const band = R.bandAt(info.bands, marked);
  const boxes = [];
  for (const b of info.bands) {
    for (let n = b.from; n <= b.to; n++) {
      boxes.push(`<button type="button" class="box band-${b.id}${n <= marked ? ' marked' : ''}" data-pool="${pool}" data-box="${n}"
        aria-label="${cap(pool)} box ${n} (${b.name})" title="${b.name}${b.penalty ? ` ${b.penalty}` : ''}"></button>`);
    }
  }
  const legend = info.bands.map(b => `<span class="band-${b.id}-text">${esc(b.name)} ${b.from === b.to ? b.from : `${b.from}–${b.to}`}${
    b.penalty ? ` (${b.penalty} ${POOL_DOMAIN[pool]})` : ''}</span>`).join(' · ');
  return { boxes: boxes.join(''), legend, marked, band };
}

// Setting tracks (Dread, Tainted) show only when a setting the campaign uses adds them.
function settingTracks(D, c) {
  const on = [...R.enabledGenres(D, c)].flatMap(g => D.genresById.get(g).tracks || []);
  return [['dread', 5, 'setting track · −1 Spirit per stage'], ['tainted', 5, 'setting track · as Corruption']]
    .filter(([k]) => on.includes(k));
}

function trackerBoxes(c, key, max) {
  const v = c.play.trackers[key];
  return Array.from({ length: max }, (_, i) => `<button type="button" class="box small${i < v ? ' marked' : ''}" data-track="${key}"
    data-val="${i + 1}" aria-label="${cap(key)} ${i + 1}"></button>`).join('');
}

export function renderSheet(D, c) {
  const tier = R.tierFor(D, c.level);
  const scores = R.abilityScores(D, c);
  const primary = R.primaryDomain(c);
  const steps = R.roleSteps(D, c);
  const roleNames = Object.keys(steps).map(id => D.rolesById.get(id).name).join(', ');
  const firstFeats = [c.feats[1], c.bonusFeat].map(id => D.featsById.get(id)?.name).filter(Boolean);
  const apt = D.aptitudesById.get(c.aptitude);
  const race = D.originsById.get(c.race);
  const origin = D.originsById.get(c.origin);
  const thread = D.threadsById.get(c.thread);
  const genres = c.genres.map(g => D.genresById.get(g).name).join(', ');

  // Identity: three rows
  const identity = `<section class="s-box s-wide s-compact"><h3>Identity</h3><div class="sf-grid six">
    ${field('Character name', c.name, 'span2')}
    ${field('Player', c.player)}${field('Level', `${c.level} · ${tier.name}`)}${field('Setting', genres, 'span2')}
    ${field('Concept', c.concept, 'span2')}${field('Role', roleNames)}${field('Level 1 Feats', firstFeats.join(', '))}
    ${field('Race', race ? `${race.name}${c.raceChoice ? ` (${R.veilLine(D, c)?.name || c.raceChoice})` : ''}` : '')}${field('Origin', origin ? `${origin.name}${c.originChoice ? ` (${c.originChoice})` : ''}` : '')}
    ${field('Background', apt?.name)}
    ${field('Thread', [thread?.id === 'custom' ? '' : thread?.name, c.threadText].filter(Boolean).join(': '), 'span5')}</div></section>`;

  // Ability Scores: the three Domains side by side
  const abilityCols = R.DOMAINS.map(dom => {
    const d = D.domainsById.get(dom);
    return `<div class="s-ab-col dom-${dom}"><div class="s-ab-head">${esc(d.name)}${dom === primary ? ' ★' : ''}</div>
      ${d.abilities.map(a => {
        const ab = D.abilitiesById.get(a);
        return `<div class="s-ab-row"><span>${esc(ab.name)}${a === c.governing ? ' ◆' : ''} <span class="s-hint">${cap(ab.slot)}</span></span><b>${scores[a]}</b></div>`;
      }).join('')}</div>`;
  }).join('');
  const abilities = `<section class="s-box s-compact"><h3>Ability Scores <span class="s-hint">★ Primary · ◆ governing</span></h3>
    <div class="s-ab-grid">${abilityCols}</div></section>`;

  // Defenses: one stats line, then Deflect / Defend per Domain
  const init = R.initiativeBonus(D, c);
  const armor = R.armorInfo(D, c);
  const luck = R.luckBonus(D, c);
  const defRows = R.DOMAINS.map(dom => {
    const slot = R.SLOT_ABILITY[dom];
    const defend = R.defendBonus(D, c, dom);
    return `<tr class="dom-${dom}"><th>${cap(dom)}</th><td><b>${R.deflectFor(D, c, dom)}</b> <span class="s-hint">${esc(D.abilitiesById.get(slot.deflect).name)}${
      tier.deflect_bonus ? ` + ${tier.deflect_bonus} tier` : ''}</span></td>
      <td><b>${signed(defend)}</b> ${rollBtn(`Defend (${cap(dom)})`, defend)} <span class="s-hint">${esc(D.abilitiesById.get(slot.defend).name)}</span></td></tr>`;
  }).join('');
  const defenses = `<section class="s-box s-compact"><h3>Defenses</h3>
    <div class="s-statline"><span>Initiative <b>${signed(init)}</b> ${rollBtn('Initiative', init)}</span>
      <span>Actions / Reactions <b>${tier.actions} / ${tier.reactions}</b></span><span>Effort max <b>${tier.surge_max}</b></span><span>Hit Cap <b>${tier.hit_cap}</b></span><span>Free rungs <b>${R.freeRungs(D, c.level)}</b></span></div>
    <table class="s-def"><thead><tr><th></th><th>Deflect</th><th>Defend</th></tr></thead><tbody>${defRows}</tbody></table>
    <p class="s-armor"><b>Armor ${armor.dr}</b> <span class="s-hint">off Stamina damage</span>${armor.parts.length ? ` <span class="s-hint">${armor.parts.map(([n, v]) => `${esc(n)} ${v}`).join(' + ')}</span>` : ''}${
      armor.agilityPenalty ? ` · <b>Agility rolls ${armor.agilityPenalty}</b>` : ''}
      · <b>Luck ${signed(luck)}</b> ${rollBtn('Luck', luck)} <span class="s-hint">GM calls it</span></p></section>`;

  // Weapons and implements: one line each
  const effName = id => D.effectsById.get(id)?.name || id || '';
  const weaponRows = [
    ...c.weapons.map(w => {
      const atk = R.weaponAttack(D, c, w);
      const q = D.gear.quality.find(x => x.id === w.quality);
      return `<tr><td><b>${esc(w.name)}</b> <span class="s-hint">${cap(w.kind)}${w.notes ? ` · ${esc(w.notes)}` : ''}</span></td><td>${esc(q.name)} ${signed(q.weapon_bonus)}</td>
        <td>${esc(effName(w.effect))}</td><td class="s-atk"><b>${signed(atk.total)}</b> ${rollBtn(`${w.name} attack`, atk.total)}</td></tr>`;
    }),
    ...c.implements.map(m => {
      const cast = R.basicCast(D, c, m);
      const q = D.gear.quality.find(x => x.id === m.quality);
      return `<tr><td><b>${esc(m.name)}</b> <span class="s-hint">Implement</span></td><td>${esc(q.name)} ${signed(q.weapon_bonus)}</td>
        <td></td><td class="s-atk"><b>${signed(cast.total)}</b> ${rollBtn(`Basic Cast (${m.name})`, cast.total)}</td></tr>`;
    }),
  ].join('');
  const weaponBox = weaponRows ? `<section class="s-box s-wide s-compact"><h3>Weapons &amp; Implements</h3><table class="s-powers s-weapons">
    <thead><tr><th>Name</th><th>Quality</th><th>Effect</th><th>Attack / Cast</th></tr></thead><tbody>${weaponRows}</tbody></table></section>` : '';

  // Boon: one line, the menu inline
  const SHORT = { momentum: '+2 to all rolls until the end of your next turn', recovery: 'unmark 1 box', tempo: '+1 Action, once per round', clarity: 'clear a Condition on you',
                  guard: '+2 Deflect and Defend', opening: 'next ally on the target +2', 'break-through': 'hit ignores Armor, once per round',
                  reset: 'regain a Reaction, once per round', 'keen-eye': 'one true answer', hinder: 'one fitting Condition on the target',
                  disarm: 'knock away a held thing', extend: 'one free Reach, Targets or Duration upgrade', efficient: 'the Technique\'s box back',
                  'win-them-over': 'one band further, +2 next social roll', 'bank-it': 'gain a Boon Token', grace: 'give one to an ally in Near range' };
  const boonBox = `<section class="s-box s-wide s-compact"><h3>Boon <span class="s-hint">natural ${tier.boon_threshold === 20 ? '20' : `${tier.boon_threshold}–20`}</span></h3>
    <p class="s-boon-line">Pick <b>${tier.boon_choices === 1 ? 'one' : tier.boon_choices}</b> (never the same twice):
      ${R.boonMenu(D, c.level).map(b => `<span class="s-boon-opt"><b>${esc(b.name)}</b> ${esc(SHORT[b.id] || b.effect)}</span>`).join(' · ')}</p></section>`;

  // Pools, side by side
  const pools = R.pools(D, c);
  const poolCols = R.DOMAINS.map(dom => {
    const pool = R.POOLS[dom];
    const t = poolTrack(D, c, pool, pools[pool]);
    return `<div class="s-pool dom-${dom}"><div class="s-pool-head"><b>${cap(pool)}</b>
      <span class="s-pool-max">${t.marked} / ${pools[pool].size}${t.band ? ` · ${esc(t.band.name)}` : ''}</span></div>
      <div class="s-boxes s-pool-boxes" style="grid-template-columns: repeat(${pools[pool].size}, minmax(0, 1fr))">${t.boxes}</div>
      <div class="s-hint s-legend">${t.legend}</div></div>`;
  }).join('');
  const poolRow = `<section class="s-box s-wide s-compact"><h3>Pools <span class="s-hint">tap a box to mark up to it</span></h3><div class="s-pools">${poolCols}</div></section>`;

  // Skills
  const { focus } = R.focusInfo(D, c);
  const skills = R.availableSkills(D, c).map(s => {
    const ab = R.skillAbility(D, c, s.id, scores);
    const total = ab ? R.skillTotal(D, c, s.id) : null;
    return `<div class="s-skill${focus.has(s.id) ? ' focus' : ''}"><span class="s-f">${focus.has(s.id) ? '★' : ''}</span>
      <span class="s-name">${esc(s.name)}<span class="s-hint"> ${ab ? esc(D.abilitiesById.get(ab).name) : ''}</span></span>
      <span class="s-rank">${R.skillRank(D, c, s.id)}</span><span class="s-total">${total === null ? '' : signed(total)}</span>
      ${total === null ? '' : rollBtn(s.name, total)}</div>`;
  }).join('');
  const skillBox = `<section class="s-box s-wide"><h3>Skills <span class="s-hint">★ Focus · rank · total (Ability + rank)</span></h3>
    <div class="s-skills">${skills}</div></section>`;

  // Signature, sources, standing
  const eff = id => D.effectsById.get(id)?.name || '';
  const wealth = c.wealth ?? R.startingWealth(D, c);
  const w = D.core.wealth_tiers[wealth - 1];
  const man = D.maneuversById.get(c.signature.offensive);
  const sigName = id => D.effectsById.get(id)?.name || D.maneuversById.get(id)?.name || '';
  const extras = c.signature.extra.slice(0, R.extraSignatureSlots(D, c).count).filter(Boolean).map(sigName);
  const extraField = extras.length ? field('Expanded Signature', extras.join(' · ')) : '';
  const sigEffects = R.signatureEffects(D, c);
  const mainLabel = c.signature.offensive === 'healing' ? 'Effect (1 more box on an Effort 1+ heal)' : 'Effect (its condition free on an Effort 1+ hit)';
  const small = `<section class="s-box"><h3>Signature</h3>${man
    ? `${field('Maneuver (free on an Effort 1+ hit)', man.name)}<p class="s-hint">${man.as_signature ? `${esc(man.as_signature)} ` : ''}No one can use it on you while you can act.</p>`
    : field(mainLabel, eff(c.signature.offensive))}${extraField}${sigEffects.length
    ? `<p class="s-hint">Armor ${R.signatureDR(D, c)} against damage of each Signature type${
      sigEffects.includes('healing') ? ' (Healing: against Void and Necrotic)' : ''}. Any other Effect: −1 to the roll.</p>` : ''}</section>
    <section class="s-box"><h3>Power Source</h3><p>${R.powerSources(D, c).map(s => esc(D.sourcesById.get(s).name)).join(' · ')}</p>
      <p class="s-hint">Physical always applies.</p></section>
    <section class="s-box"><h3>Wealth &amp; Standing</h3>${field('Wealth', `${R.wealthLabel(D, c)} (Tier ${wealth})`)}${field('Gear ceiling', w.gear_ceiling)}${field('One Purse', `${w.purse.toLocaleString('en-US')} coin`)}
      ${field('Reputation', String(R.reputation(D, c)))}
      ${c.repCircle ? field(`Among ${c.repCircle}`, String(R.reputation(D, c) + 1)) : ''}
      ${c.repOpposed ? field(`Among ${c.repOpposed}`, String(Math.max(0, R.reputation(D, c) - 1))) : ''}
      ${c.employerRank ? field(c.employer ? `Rank with ${c.employer}` : 'Employer Rank', `${c.employerRank} · ${R.employerTitle(D, c)}${(m => m ? `, ${m.have} of ${m.need} marks` : '')(R.employerMarks(c))}`) : ''}</section>`;

  const page1 = `<div class="sheet-page"><div class="s-title"><b>Boons &amp; Banes</b> A Universal TTRPG · Character Sheet<span>d20 + Ability + Skill</span></div>
    ${identity}<div class="s-row">${abilities}${defenses}</div>${boonBox}${poolRow}${weaponBox}${skillBox}<div class="s-row s-three">${small}</div></div>`;

  // Page 2: features
  const roleList = Object.entries(steps).map(([id, n]) => {
    const role = D.rolesById.get(id);
    return role.steps.slice(0, n).map(s => `<li><b>${esc(role.name)} · ${esc(s.tier)}</b> ${esc(s.text)}</li>`).join('');
  }).join('');
  // Each Feat once, with every Step taken; a Gated Feat with its text.
  const featList = R.featsTaken(D, c).map(id => {
    const f = D.featsById.get(id);
    if (!f) return '';
    if (f.kind === 'gated') {
      const cap = id === c.capstone && c.capstoneNote ? ` ${esc(c.capstoneNote)}` : '';
      return `<li><b>${esc(f.name)}${id === c.capstone ? ' (Capstone)' : ''}</b> ${esc(R.featNow(f))}${cap}</li>`;
    }
    if (f.choice) {   // a bonus Feat: each target with its own Steps
      return R.featTargets(D, c, id).map(({ target, steps }) => f.steps.slice(0, steps)
        .map(s => `<li><b>${esc(f.name)}${target ? ` (${esc(target)})` : ''} · ${esc(s.tier)}</b> ${esc(R.stepText(f, s))}</li>`).join('')).join('');
    }
    return f.steps.slice(0, R.stepsHeld(D, c, id)).map(s => `<li><b>${esc(f.name)} · ${esc(s.tier)}</b> ${esc(R.stepText(f, s))}</li>`).join('');
  }).join('');
  const veil = R.veilborn(D, c);
  const raceText = veil
    ? `${veil.line.name} line. Resistance to ${veil.resist.map(effName).join(', ') || '—'}${veil.di.length ? `; Immunity to ${veil.di.map(effName).join(', ')}` : ''} (half damage or none, and no Condition from it).${veil.gift ? ` Once per scene, ${veil.gift.name}: ${veil.gift.text}` : ''}${veil.sign ? ` Sign: ${veil.sign}.` : ''}`
    : race?.trait;
  const originList = [race && `<li><b>Race · ${esc(race.name)}</b> ${esc(raceText)}</li>`,
    origin && `<li><b>Origin · ${esc(origin.name)}</b> ${esc(origin.trait)}</li>`,
    apt && `<li><b>Background · ${esc(apt.name)}</b> Talent: ${esc(apt.talent)}</li>`].filter(Boolean).join('');
  const features = `<section class="s-box s-wide"><h3>Race, Origin, Background, Features &amp; Feats</h3>
    ${originList ? `<h4>Race, Origin &amp; Background</h4><ul class="s-list">${originList}</ul>` : ''}
    <h4>Role Features</h4><ul class="s-list">${roleList || '<li class="s-hint">—</li>'}</ul>
    <h4>Feats</h4><ul class="s-list">${featList || '<li class="s-hint">—</li>'}</ul></section>`;

  const powerRows = c.powers.map(p => {
    const spell = D.spellsById.get(p.spell);
    if (spell) {
      const top = R.spellStepsAt(D, spell, c.level).pop();
      return `<tr><td><b>${esc(spell.name)}</b></td><td>Rank ${top.pl}</td><td>${R.spellStepSummary(D, c, top).mana}</td>
        <td>${esc(top.reach)} · ${esc(top.targets)} · ${esc(top.duration)}. ${esc(top.text)}</td></tr>`;
    }
    const s = R.madePowerSummary(D, c, p);
    return `<tr><td><b>${esc(p.name || 'Unnamed Power')}</b></td><td>Rank ${s.powerLevel}</td><td>${s.mana}</td><td>${esc(describe(D, p))}</td></tr>`;
  }).join('');
  const powers = c.powers.length ? `<section class="s-box s-wide"><h3>Powers</h3><table class="s-powers">
    <thead><tr><th>Power</th><th>Top Step</th><th>Mana</th><th>What it does</th></tr></thead><tbody>${powerRows}</tbody></table></section>` : '';

  const ms = D.core.advancement.milestones;
  const msBoxes = Array.from({ length: ms.per_level }, (_, i) => `<button type="button" class="box small${
    i < c.play.milestones ? ' marked' : ''}" data-milestone="${i + 1}" aria-label="Milestone ${i + 1}"></button>`).join('');
  const milestones = `<div class="s-tracker"><span>Milestones</span><span class="s-boxes">${msBoxes}</span><span class="s-hint">${
    c.play.milestones >= ms.per_level ? `Level up: Level ${c.level + 1}, then clear these` : `${ms.per_level} make a level`}</span></div>
    <div class="s-tracker"><span>Boon Token</span><span class="s-boxes"><input type="checkbox" data-bind="play.boonToken"${
      c.play.boonToken ? ' checked' : ''} aria-label="Boon Token"></span><span class="s-hint">cancel a Bane, or a Boon pick on a success</span></div>
    <p class="s-hint">Each Milestone, pick one: ${ms.menu.map(m => m.name).join(' · ')}.</p>`;
  const trackers = `<section class="s-box"><h3>Status Trackers</h3>
    ${[['corruption', 5, 'persistent · never resets'], ['fear', 5, 'acute · −1 per stage toward its source'], ['morale', 5, 'party shared'],
       ['sanity', 4, 'horror campaigns'], ...settingTracks(D, c)].map(([k, n, note]) =>
      `<div class="s-tracker"><span>${cap(k)}</span><span class="s-boxes">${trackerBoxes(c, k, n)}</span><span class="s-hint">${note}</span></div>`).join('')}
    <p class="s-hint">Corruption: Clean · Stained 1–2 · Marked 3–4 · Claimed 5. Stage Ladder: −1 per stage with outsiders who notice (−5 at 5); resist DC 12 + stage.</p>
    <h4>Advancement</h4>${milestones}</section>`;
  const conds = R.playConditions(D, false);
  const conditions = `<section class="s-box"><h3>Conditions</h3><div class="s-conds">${conds.map(x =>
    `<label><input type="checkbox" data-toggle="play.conditions" value="${x.id}"${c.play.conditions.includes(x.id) ? ' checked' : ''}> ${esc(x.name)}</label>`).join('')}</div>
    <h4>Positive</h4><div class="s-conds">${R.playConditions(D, true).map(x =>
    `<label><input type="checkbox" data-toggle="play.conditions" value="${x.id}"${c.play.conditions.includes(x.id) ? ' checked' : ''}> ${esc(x.name)}</label>`).join('')}</div></section>`;
  const itemList = c.items.map(it => {
    const t = D.items.templates.find(x => x.id === it.template);
    const target = it.appliesTo && it.appliesTo !== 'dr'
      ? (it.appliesTo.includes(':') ? (D.skillsById.get(it.appliesTo.split(':')[1]) || D.abilitiesById.get(it.appliesTo.split(':')[1]))?.name
        : cap(it.appliesTo)) : '';
    const value = t.rating_values?.[it.rating] || '';
    return `<li><b>${esc(it.name || t.name)}</b> <span class="s-hint">${esc(t.name)}${value ? ` ${esc(value)}` : ''}${target ? ` to ${esc(target)}` : ''}${
      it.descriptors.length ? ` · ${esc(it.descriptors.map(d => D.items.descriptors.find(x => x.id === d).name).join(', '))}` : ''}</span></li>`;
  }).join('');
  const notes = `<section class="s-box"><h3>Gear &amp; Equipment</h3>
      ${itemList ?`<ul class="s-list">${itemList}</ul>` : ''}<p class="s-pre">${esc(c.gear)}</p>
      ${c.languages ? `<h4>Languages</h4><p>${esc(c.languages)}</p>` : ''}</section>
    <section class="s-box"><h3>Notes, Bonds &amp; Story Hooks</h3><p class="s-pre">${esc(c.notes)}</p></section>`;

  const page2 = `<div class="sheet-page"><div class="s-title"><b>Boons &amp; Banes</b> Features · Trackers · Gear · Notes<span>Page 2</span></div>
    ${features}${powers}<div class="s-row">${trackers}${conditions}</div><div class="s-row">${notes}</div></div>`;
  return page1 + page2 + vehiclePage(D, c);
}

// Page 3, only when the character has vehicles: each one's numbers, Systems with their tracks, and capabilities.
function vehiclePage(D, c) {
  if (!c.vehicles.length) return '';
  const V = D.vehicles;
  const blocks = c.vehicles.map(ref => {
    const v = V.catalog.find(x => x.id === ref.id);
    const st = R.vehicleStats(D, v);
    const tracks = R.vehicleTracks(D, v);
    const sysName = s => s.name || V.systems.find(x => x.id === s.system).name;
    const rows = (st.size.sections
      ? tracks.map(t => `<tr><td><b>${esc(t.label)}</b></td><td></td><td>holds ${esc(t.note)}</td><td class="v-track">${trackBoxes(t.bands)}</td></tr>`)
        .concat(v.systems.map(s => `<tr><td>${esc(sysName(s))}</td><td>${s.rating}</td><td>${esc(systemLine(D, v, s))}</td><td></td></tr>`))
      : tracks.map(t => `<tr><td><b>${esc(sysName(t.system))}</b></td><td>${t.system.rating}</td><td>${esc(systemLine(D, v, t.system))}</td>
          <td class="v-track">${trackBoxes(t.bands)}</td></tr>`)).join('');
    return `<section class="s-box s-wide"><h3>${esc(ref.name || v.name)} <span class="s-hint">${esc(ref.name ? `${v.name} · ` : '')}${
      esc(st.size.name)} · Speed ${st.speed} · Handling ${signed(st.handling)} · Armor ${st.armor} · Deflect ${R.vehicleDeflect(D, c, v)}
      · Effort up to ${st.effortMax} from ${st.effortFrom}</span></h3>
      <table class="s-powers v-systems"><thead><tr><th>System</th><th>Rating</th><th>What it does</th><th>Track</th></tr></thead><tbody>${rows}</tbody></table>
      ${v.capabilities.length ? `<p class="s-hint">${v.capabilities.map(k => `<b>${esc(k.name)}.</b> ${esc(k.text)}`).join(' ')}</p>` : ''}</section>`;
  }).join('');
  const hit = V.hit_table.map(h => `${h.low === h.high ? h.low : `${h.low}–${h.high}`} ${esc(h.text.split(',')[0].split(' (')[0])}`).join(' · ');
  return `<div class="sheet-page"><div class="s-title"><b>Boons &amp; Banes</b> Vehicles<span>Page 3</span></div>${blocks}
    <section class="s-box s-wide s-compact"><h3>System hit <span class="s-hint">d20 when a hit crosses 3+ boxes</span></h3><p class="s-hint">${hit}</p>
    <p class="s-hint">Hurt −1 · Injured −2 to rolls that use that System · Broken: offline. Power is the vehicle’s Mana: Effort and strain mark it; it unmarks 2 in a quiet round.</p></section></div>`;
}
