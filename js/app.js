// Page code: loads the data, keeps the open character in `state`, and redraws every tab from it. Controls carry a
// data-bind path (e.g. "base.str", "feats.3"); one change handler writes the value and calls update().
import { loadData } from './data.js';
import { newCharacter, clean } from './character.js';
import * as R from './rules.js';
import { $, esc, signed, options, groupedOptions, cap } from './dom.js';
import { openRoster, saveRoster, loadCharacter, saveCharacter, removeCharacter, newId, exportData, importData } from './storage.js';
import { renderSheet } from './sheet.js';
import { renderPowers, setDraft, setPowerFilter, powerAction, resetDraft } from './tab-powers.js';
import { renderGear, gearAction } from './tab-gear.js';
import { renderVehicles, vehicleAction } from './tab-vehicles.js';
import { renderRules } from './tab-rules.js';
import { weirdRoll } from './weird.js';
import { reqStatus as reqStatusText, mark } from './requirements-text.js';
import { renderRoles, rolesAction, setRolesFilter } from './tab-roles.js';

const TABS = ['character', 'skills', 'roles', 'advancement', 'powers', 'gear', 'vehicles', 'sheet', 'rules'];
export const rollBtn = (what, bonus) =>
  `<button type="button" class="roll no-print" data-roll="${esc(what)}" data-bonus="${bonus}" aria-label="Roll ${esc(what)}">d20</button>`;
const LEVEL_MAPS = new Set(['feats', 'abilityIncreases', 'featTarget']);

let D = null;
let state = null;
let roster = null;
let tab = 'character';

// ---------------------------------------------------------------------------------------------------------------
// Saving and loading
// ---------------------------------------------------------------------------------------------------------------

function label(c) {
  const role = D.rolesById.get(c.role)?.name;
  return c.name || (role ? `${role} ${c.level}` : `New character`);
}

function save() {
  saveCharacter(roster, roster.current, state, label(state));
}

function open(id) {
  roster.current = id;
  saveRoster(roster);
  state = clean(D, loadCharacter(id));
  resetDraft();
  render();
}

// ---------------------------------------------------------------------------------------------------------------
// Writing control values into the character
// ---------------------------------------------------------------------------------------------------------------

function setPath(obj, path, value) {
  const keys = path.split('.');
  let o = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (o[k] === undefined || o[k] === null) {
      const levelKeyed = i === 0 && LEVEL_MAPS.has(k);
      o[k] = !levelKeyed && /^\d+$/.test(keys[i + 1]) ? [] : {};
    }
    o = o[k];
  }
  o[keys[keys.length - 1]] = value;
}

function readValue(el) {
  if (el.type === 'checkbox') return el.checked;
  if (el.dataset.type === 'int') return el.value === '' ? null : parseInt(el.value, 10);
  return el.value;
}

function update() {
  state = clean(D, state);
  save();
  render();
}

function onChange(e) {
  const el = e.target;
  if (el.dataset.rfFilter) {  // Roles & Feats filters (page state, not saved)
    setRolesFilter(el.dataset.rfFilter, readValue(el));
    render();
  } else if (el.dataset.powerFilter) {  // spell list filters (page state, not saved)
    setPowerFilter(el.dataset.powerFilter, readValue(el));
    render();
  } else if (el.dataset.draft) {  // the Power being built (not saved until "Save to character")
    setDraft(D, el.dataset.draft, readValue(el));
    render();
  } else if (el.dataset.bind) {
    const before = state.level;
    setPath(state, el.dataset.bind, readValue(el));
    if (el.dataset.bind === 'level' && state.level > before) state.play.milestones = 0;  // a new level starts the count again
    if (el.dataset.bind === 'wealth' || el.dataset.bind === 'wealthStep') state.wealthToward = 0;  // a new step starts the count again
    if (el.dataset.bind === 'employerRank' || el.dataset.bind === 'employerLadder') state.employerMarks = 0;  // so does a new Rank
    update();
  } else if (el.dataset.toggle) {  // a checkbox list stored as an array of ids
    const list = new Set(getPath(state, el.dataset.toggle) || []);
    if (el.checked) list.add(el.value); else list.delete(el.value);
    setPath(state, el.dataset.toggle, [...list]);
    update();
  }
}

// Text boxes save as you type but only redraw when you leave them, so the cursor stays put.
function onInput(e) {
  const el = e.target;
  if (el.dataset.rfFilter === 'query') {  // search as you type
    setRolesFilter('query', el.value);
    render();
  } else if (el.dataset.powerFilter === 'query') {
    setPowerFilter('query', el.value);
    render();
  } else if (el.dataset.bind && (el.tagName === 'TEXTAREA' || el.type === 'text')) {
    setPath(state, el.dataset.bind, el.value);
    save();
  }
}

function onClick(e) {
  const b = e.target.closest('button, [data-box], [data-track]');
  if (!b) return;
  const d = b.dataset;
  if (d.tab) { tab = d.tab; render(); return; }
  if (d.power) {
    const list = powerAction(D, state, d.power, d.arg);
    if (list) { state.powers = list; update(); } else render();
  } else if (d.rf) {
    if (rolesAction(D, state, d.rf, d.arg)) update(); else render();
  } else if (d.gear) {
    if (gearAction(D, state, d.gear, d.arg, id => $(id)?.value)) update();
  } else if (d.vehicle) {
    if (vehicleAction(D, state, d.vehicle, d.arg, id => $(id)?.value)) update();
  } else if (d.copy) {
    const text = $(d.copy)?.textContent || '';
    navigator.clipboard?.writeText(text).then(() => { b.textContent = 'Copied'; }, () => {});
  } else if (d.step) {  // +/- on a number
    const cur = Number(getPath(state, d.step)) || 0;
    setPath(state, d.step, cur + Number(d.by));
    update();
  } else if (d.preset) {
    applyPreset(d.preset);
  } else if (d.concept !== undefined) {
    state.concept = d.concept;
    update();
  } else if (d.box) {  // mark boxes on a pool
    const cur = state.play.marked[d.pool];
    const n = Number(d.box);
    state.play.marked[d.pool] = cur === n ? n - 1 : n;
    update();
  } else if (d.track) {
    const cur = state.play.trackers[d.track];
    const n = Number(d.val);
    state.play.trackers[d.track] = cur === n ? n - 1 : n;
    update();
  } else if (d.milestone) {  // the Milestone boxes toward the next level
    const n = Number(d.milestone);
    state.play.milestones = state.play.milestones === n ? n - 1 : n;
    update();
  } else if (d.roll) {
    roll(d.roll, Number(d.bonus));
  } else if (d.weird) {
    const r = weirdRoll(D, d.weird);
    showToast(`<b>${d.weird === 'fallout' ? 'Weird Fallout' : 'Weird Table'}</b>: d20 (${r.die}) <b>${esc(r.row.name)}</b> — ${esc(r.row.effect)}${
      r.drain ? ` Drain roll d20 (${r.drain.die}): <b>${esc(r.drain.pool)}</b>.` : ''}`, 10000);
  }
}

function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

function applyPreset(id) {
  const p = D.presetsById.get(id);
  if (!p) return;
  state.role = p.role;
  state.aptitude = p.aptitude;
  if (state.feats[1] !== p.core_feat) state.bonusFeat = p.core_feat;
  state.focus = [...p.focus_skills];
  state.signature = { ...state.signature, offensive: p.signature_effect };
  state.powerSources = p.power_sources || [];
  update();
}

// ---------------------------------------------------------------------------------------------------------------
// Dice
// ---------------------------------------------------------------------------------------------------------------

let toastTimer = null;
function roll(what, bonus) {
  const die = 1 + Math.floor(Math.random() * 20);
  const tier = R.tierFor(D, state.level);
  const boon = ` — Boon! Choose ${tier.boon_choices === 1 ? 'one' : tier.boon_choices} from the Boon Menu`;
  const bane = ` — Bane (natural 1): −2 to your rolls until the end of your next turn${
    tier.bane_choices ? `, and the GM picks ${tier.bane_choices === 1 ? 'one' : tier.bane_choices} from the Bane Menu` : ''}`;
  const note = die === 1 ? bane
    : die >= tier.boon_threshold ? boon : '';
  showToast(`<b>${esc(what)}</b>: d20 (${die}) ${signed(bonus)} = <b>${die + bonus}</b>${esc(note)}`);
}

function showToast(html, ms = 6000) {
  const toast = $('roll-toast');
  toast.innerHTML = html;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, ms);
}

// ---------------------------------------------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------------------------------------------

const abilityName = a => D.abilitiesById.get(a).name;
const skillName = s => D.skillsById.get(s)?.name || s;
const card = (title, body, cls = '') => `<section class="card ${cls}"><h2>${esc(title)}</h2>${body}</section>`;
const problems = list => (list.length ? `<ul class="problems">${list.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : '');

const reqStatus = check => reqStatusText(D, check);

// ---------------------------------------------------------------------------------------------------------------
// Character tab
// ---------------------------------------------------------------------------------------------------------------

function renderCharacter() {
  const c = state;
  const scores = R.abilityScores(D, c);
  const apt = R.aptitudeBonuses(D, c);
  const tier = R.tierFor(D, c.level);

  const genreBoxes = D.genres.map(g => `<label class="check"><input type="checkbox" data-toggle="genres" value="${g.id}"${
    c.genres.includes(g.id) ? ' checked' : ''}> ${esc(g.name)}</label>`).join('');
  const needs = D.genres.filter(g => c.genres.includes(g.id) && (g.requires || []).some(r => !c.genres.includes(r)))
    .map(g => `${g.name} needs ${g.requires.map(r => D.genresById.get(r).name).join(' and ')} switched on too.`);
  const campaign = card('Campaign', `
    <p class="hint">Settings are agreed at Session Zero and can be combined. Each one adds its skills; Magic, Psionics and
      Weird Magic unlock their Roles.</p>
    <div class="genre-grid">${genreBoxes}</div>${problems(needs)}
    <label class="row">Level <select data-bind="level" data-type="int">${options(
      Array.from({ length: 20 }, (_, i) => ({ value: i + 1, label: `${i + 1} (${R.tierFor(D, i + 1).name})` })), c.level)}</select></label>
    <p class="hint">${esc(tier.name)}: ${tier.actions} Action / ${tier.reactions} Reaction, Boon on ${
      tier.boon_threshold === 20 ? 'a natural 20' : `${tier.boon_threshold}–20`}, Effort up to ${tier.surge_max}.</p>
    <p class="hint">${esc(D.core.advancement.milestones.rule)} ${c.level < 20 ? `This character has ${c.play.milestones} of ${
      D.core.advancement.milestones.per_level} toward Level ${c.level + 1} (mark them on the Sheet).` : ''}</p>`, 'wide');

  const role = D.rolesById.get(c.role);
  const concepts = role ? (D.conceptsById.get(role.id)?.concepts || []) : [];
  const identity = card('Who are you?', `
    <label class="field">Character name <input type="text" data-bind="name" value="${esc(c.name)}" maxlength="60"></label>
    <label class="field">Player <input type="text" data-bind="player" value="${esc(c.player)}" maxlength="60"></label>
    <label class="field">Concept (one sentence)
      <textarea data-bind="concept" rows="2" maxlength="300">${esc(c.concept)}</textarea></label>
    ${concepts.length ? `<details><summary>Ideas for a ${esc(role.name)}</summary><ul class="ideas">${concepts.map(x =>
      `<li><button type="button" class="link" data-concept="${esc(x.text)}">Use</button> <i>${esc(x.setting)}</i>: ${
        esc(x.text)}</li>`).join('')}</ul></details>` : ''}`);

  // Background and Origin
  const aptGroups = [...new Set(D.aptitudes.map(a => a.category))].map(cat =>
    [cat, D.aptitudes.filter(a => a.category === cat).map(a => ({ value: a.id, label: a.name }))]);
  const aptRec = D.aptitudesById.get(c.aptitude);
  let aptInfo = '';
  if (aptRec) {
    const pick = Array.isArray(aptRec.bonus_skills) ? '' : [0, 1].map(i => `<select data-bind="aptitudeSkills.${i}">${
      options(R.availableSkills(D, c).map(s => ({ value: s.id, label: s.name })), c.aptitudeSkills[i] || '', 'Pick a skill…')}</select>`).join('');
    aptInfo = `<div class="info">
      <p><b>+1</b> ${Object.keys(aptRec.ability_bonuses).map(abilityName).join(', ')} ·
        <b>Bonus Focus Skills:</b> ${Array.isArray(aptRec.bonus_skills) ? aptRec.bonus_skills.map(skillName).join(', ') : 'any two'}
        · <b>Starting Wealth:</b> Tier ${aptRec.starting_wealth}</p>${pick}
      <p><b>Talent.</b> ${esc(aptRec.talent)}</p>
      <p class="hint">${esc(aptRec.description)}</p></div>`;
  }
  // Veilborn: the line's Effect (Elemental, Wyrd), the second resistance, the gift (Astral, Elemental) and the sign.
  const effName = id => D.effectsById.get(id)?.name || id;
  const veilPicks = () => {
    const v = R.veilborn(D, c);
    if (!v) return '';
    const { line } = v;
    const sel = (label, key, items, blank) => `<label class="row">${label} <select data-bind="veil.${key}">${options(items, c.veil[key], blank)}</select></label>`;
    const di = D.originsById.get('veilborn').veil_di_levels;
    return `${line.effect_choices ? sel('Line Effect', 'effect', line.effect_choices.map(e => ({ value: e, label: effName(e) })), 'Choose…') : ''}
      ${sel('Second resistance', 'second', R.veilSecondChoices(D, c).map(e => ({ value: e, label: effName(e) })), 'Choose…')}
      ${line.gifts.length > 1 ? sel('Gift', 'gift', line.gifts.map(g => ({ value: g.id, label: g.name })), 'Choose…') : ''}
      ${line.signs.length > 1 ? sel('Sign', 'sign', line.signs.map(x => ({ value: x, label: cap(x) })), 'Choose…') : ''}
      <p><b>Own Effect:</b> ${v.own ? esc(effName(v.own)) : '—'} · <b>Resistance:</b> ${v.resist.map(effName).map(esc).join(', ') || '—'}
        · <b>Immunity:</b> ${v.di.map(effName).map(esc).join(', ') || `from Level ${di[0]}`}</p>
      ${v.gift ? `<p><b>Gift: ${esc(v.gift.name)}</b> (once per scene). ${esc(v.gift.text)}</p>` : ''}
      ${line.changes ? `<p class="hint">${esc(line.changes)}</p>` : ''}`;
  };
  // Race and Origin share a look: the trait, any choice it asks for, and Standard's two skill picks.
  const traitInfo = (rec, key) => {
    if (!rec) return '';
    const choice = rec.choice, picks = c[`${key}Picks`] || [];
    return `<div class="info">
      <p>${rec.trait ? esc(rec.trait) : '<span class="warn">Trait to be decided.</span>'}</p>
      ${choice?.options ? `<label class="row">${esc(choice.name)} <select data-bind="${key}Choice">${options(
        choice.options.map(o => ({ value: o, label: cap(o) })), c[`${key}Choice`], 'Choose…')}</select></label>`
        : choice ? `<label class="field">${esc(choice.name)} <input type="text" data-bind="${key}Choice" value="${esc(c[`${key}Choice`])}"></label>` : ''}
      ${rec.lines ? veilPicks() : ''}
      ${Array.from({ length: rec.skill_picks || 0 }, (_, i) => `<label class="row">+1 rank to <select data-bind="${key}Picks.${i}">${
        options(R.availableSkills(D, c).map(s => ({ value: s.id, label: s.name }))
          .filter(s => s.value === picks[i] || !picks.includes(s.value)), picks[i] || '', 'Pick a skill…')}</select></label>`).join('')}
      <p class="hint">${esc(rec.notes || '')} (${esc(rec.analogs.join(', '))})</p></div>`;
  };
  const raceInfo = traitInfo(D.originsById.get(c.race), 'race');
  const originInfo = traitInfo(D.originsById.get(c.origin), 'origin');
  const thread = D.threadsById.get(c.thread);
  const threadInfo = thread ? `<div class="info">
      <p>${esc(thread.text)}${thread.called_in ? ` <b>Called in:</b> ${esc(thread.called_in)}` : ''}</p>
      <label class="field">${thread.id === 'custom' ? 'Your Thread' : 'In your own words (optional)'} <input type="text"
        data-bind="threadText" value="${esc(c.threadText)}" maxlength="160"
        placeholder="${thread.id === 'custom' ? 'What it ties to, and how the GM calls it in' : 'Whose debt, which oath, who is hunting you'}"></label>
      <p class="hint">When the GM calls in your Thread to complicate a scene, you gain a Boon Token (at most once per session).</p></div>` : '';
  const byTie = tie => D.threads.filter(t => t.tie === tie).map(t => ({ value: t.id, label: t.name }));
  const ofKind = kind => D.origins.filter(o => o.kind === kind).map(o => ({ value: o.id, label: o.name }));
  const background = card('Race, Origin, Background and Thread', `
    <p class="hint">Take one of each: a Race is what you are, an Origin how you were raised or what marked you, a
      Background what you trained in, a Thread what ties you to the world or the story.</p>
    <label class="field">Race <select data-bind="race">${options(ofKind('lineage'), c.race, 'Choose…')}</select></label>${raceInfo}
    <label class="field">Origin <select data-bind="origin">${options(ofKind('circumstance'), c.origin, 'Choose…')}</select></label>${originInfo}
    <label class="field">Background <select data-bind="aptitude">${groupedOptions(aptGroups, c.aptitude, 'Choose…')}</select></label>
    ${aptInfo}
    <label class="field">Thread <select data-bind="thread">${groupedOptions([
      ['Tied to the world', byTie('world')], ['Tied to the story', byTie('story')],
      ['Your own', D.threads.filter(t => !t.tie).map(t => ({ value: t.id, label: t.name }))],
    ], c.thread, 'Choose…')}</select></label>${threadInfo}`);

  // Ability Scores
  const spent = R.bpSpent(c.base);
  const rows = R.DOMAINS.map(dom => {
    const domain = D.domainsById.get(dom);
    return `<tr class="domain-row"><th colspan="7">${esc(domain.name)} <span class="hint">· ${esc(cap(domain.pool))}</span></th></tr>` +
      domain.abilities.map(a => {
        const ab = D.abilitiesById.get(a);
        const item = R.enhancements(c)[`ability:${a}`] || 0;
        const levelUps = scores[a] - c.base[a] - (apt[a] || 0) - item;
        return `<tr><td class="left">${esc(ab.name)} <span class="hint">${cap(ab.slot)}</span></td>
          <td class="stepper"><button type="button" data-step="base.${a}" data-by="-1" aria-label="Lower ${esc(ab.name)}">−</button>
            <b>${c.base[a]}</b>
            <button type="button" data-step="base.${a}" data-by="1" aria-label="Raise ${esc(ab.name)}">+</button></td>
          <td>${apt[a] ? '+1' : ''}</td><td>${levelUps ? signed(levelUps) : ''}</td><td>${item ? signed(item) : ''}</td>
          <td><b>${scores[a]}</b></td><td class="hint">${R.abilityCap(D, c, a)}</td></tr>`;
      }).join('');
  }).join('');
  const top = R.topDomains(c.base);
  const primary = R.primaryDomain(c);
  const abilities = card('Ability Scores', `
    <p class="points${spent !== D.core.creation.build_points ? ' over' : ''}">Build Points: ${spent} / ${D.core.creation.build_points}</p>
    <table class="abilities"><thead><tr><th class="left">Score</th><th>BP</th><th>Apt</th><th>Levels</th><th>Items</th><th>Total</th><th>Cap</th></tr></thead>
    <tbody>${rows}</tbody></table>
    ${problems([...R.creationProblems(D, c), ...R.increaseProblems(D, c)])}
    <label class="row">Primary Domain ${c.governing
      ? `<b>${cap(primary)}</b> <span class="hint">(your governing Ability's Domain)</span>`
      : top.length > 1
      ? `<select data-bind="primaryDomain">${options(top.map(d => ({ value: d, label: cap(d) })), R.primaryDomain(c))}</select>
         <span class="hint">(tied — your choice)</span>`
      : `<b>${cap(top[0])}</b>`}</label>
    <label class="row">Governing Ability <select data-bind="governing">${options(
      R.ABILITIES.map(a => ({ value: a, label: abilityName(a) })), c.governing, 'Choose…')}</select></label>
    <p class="hint">Your governing Ability sets your Primary Domain. Its cap rises each tier (5 → 13); every other Score stops at 5, or 6 from Veteran in your Primary Domain.</p>`);

  // Role, the two Level 1 Feats, Signature Effects, Power Sources, Wealth
  const roleCtx = R.requirementContext(D, c, 1);
  const roleGroups = [...new Set(D.roles.map(r => r.category))].map(cat => [cap(cat), D.roles.filter(r => r.category === cat)
    .map(r => ({ value: r.id, label: `${mark(R.checkRequirements(r.requires, roleCtx))} ${r.name}` }))]);
  const roleInfo = role ? `<div class="info"><p><b>Step 1.</b> ${esc(role.steps[0].text)}</p>
    <p>${reqStatus(R.checkRequirements(role.requires, roleCtx))}</p>
    ${role.prerequisite_text && role.prerequisite_text !== 'No prerequisite' ? `<p class="hint">Prerequisite: ${esc(role.prerequisite_text)}</p>` : ''}
    <p class="hint">${esc(role.summary)}</p>
    ${D.presetsById.has(role.id) ? `<button type="button" data-preset="${role.id}">Use the Suggested Build</button>
      <span class="hint">Sets Background, a Feat, Focus Skills, Signature Effect and Power Source.</span>` : ''}
    ${role?.suggested_feats?.length ? `<p class="hint">Suggested Feats: ${role.suggested_feats.map(id => esc(D.featsById.get(id).name)).join(', ')}. Any character may take any Feat.</p>` : ''}</div>` : '';

  const effectOpts = D.effects.map(e => ({ value: e.id, label: e.name }));
  // Cast as a Focus Skill gives Arcane until another Source is chosen.
  const autoSources = c.powerSources.length ? [] : R.powerSources(D, { ...c, powerSources: [] });
  const sourceBoxes = D.powers.sources.filter(s => !s.universal).map(s => {
    const auto = autoSources.includes(s.id);
    return `<label class="check"><input type="checkbox" data-toggle="powerSources" value="${s.id}"${
      auto || c.powerSources.includes(s.id) ? ' checked' : ''}${auto ? ' disabled' : ''}> ${esc(s.name)}${auto ? ' <span class="hint">(from Cast; choose another Source to replace it)</span>' : ''}</label>`;
  }).join('');

  const wealth = c.wealth ?? R.startingWealth(D, c);
  const doing = card('What can you do?', `
    <label class="field">Starting Role <select data-bind="role">${groupedOptions(roleGroups, c.role, 'Choose a Role…')}</select></label>
    ${roleInfo}
    ${featSlot(1, 'feats.1', 'First Level 1 Feat')}
    ${featSlot(1, 'bonusFeat', 'Second Level 1 Feat')}
    <p class="hint">Two different Feats at Level 1, then one at every odd level. Take a Feat again in a later slot for its next Step.</p>
    ${problems(R.featProblems(D, c))}
    <label class="field">Signature <select data-bind="signature.offensive">${groupedOptions([['Effects', effectOpts],
      ['Maneuvers', D.maneuvers.map(m => ({ value: m.id, label: m.name }))]], c.signature.offensive, 'None')}</select></label>
    <p class="hint">An Effect or a Maneuver, free on an Effort 1+ hit (Healing: on an Effort 1+ heal, 1 more box). Any other Effect is −1 to the roll. The Expanded Signature Feat adds more.${
      D.maneuversById.get(c.signature.offensive)?.as_signature ? ` ${esc(D.maneuversById.get(c.signature.offensive).as_signature)}` : ''}</p>
    ${(() => {
      const slots = R.extraSignatureSlots(D, c);
      const groups = [['Effects', effectOpts], ...(slots.maneuvers ? [['Maneuvers', D.maneuvers.map(m => ({ value: m.id, label: m.name }))]] : [])];
      return Array.from({ length: slots.count }, (_, i) => `<label class="field">Expanded Signature ${slots.count > 1 ? i + 1 : ''}
        <select data-bind="signature.extra.${i}">${groupedOptions(groups, c.signature.extra[i] || '', 'None')}</select></label>`).join('')
        + (slots.count && !slots.maneuvers ? '<p class="hint">At Novice the extra type only avoids the −1; it works fully, and may be a Maneuver, from Seasoned.</p>' : '');
    })()}
    <p><b>Power Sources</b> <span class="hint">Physical always applies.</span></p><div class="genre-grid">${sourceBoxes}</div>`, 'wide');

  const standing = card('Final details', `
    <div class="two-col">
      <label class="field">Wealth Tier <select data-bind="wealth" data-type="int">${options(D.core.wealth_tiers.map(w =>
        ({ value: w.tier, label: `${w.tier} · ${w.name}` })), wealth)}</select></label>
      <label class="field">Step <span class="hint">(1–5, raised by Wealth Milestones)</span> <select data-bind="wealthStep" data-type="int">${options(
        [1, 2, 3, 4, 5].map(n => ({ value: n, label: `${D.core.wealth_tiers[wealth - 1].name} ${n}` })), c.wealthStep)}</select></label>
      ${(n => n && n.need > 1 ? `<label class="field">Toward ${esc(n.label)} <span class="hint">(Wealth Milestones; this step takes ${n.need})</span> <select data-bind="wealthToward" data-type="int">${options(
        Array.from({ length: n.need }, (_, k) => ({ value: k, label: `${k} of ${n.need}` })), n.have)}</select></label>` : '')(R.wealthNext(D, c))}
      <label class="field">Reputation <select data-bind="reputation" data-type="int">${options(
        [0, 1, 2, 3, 4, 5].map(n => ({ value: n, label: String(n) })), R.reputation(D, c))}</select></label>
    </div>
    <div class="two-col">
      <label class="field">Known among <span class="hint">(+1 Reputation there)</span>
        <input type="text" data-bind="repCircle" value="${esc(c.repCircle)}" placeholder="the docks, a guild, a noble house" maxlength="80"></label>
      <label class="field">Opposed circle <span class="hint">(−1 there, minimum 0)</span>
        <input type="text" data-bind="repOpposed" value="${esc(c.repOpposed)}" placeholder="the city watch, a rival house" maxlength="80"></label>
    </div>
    <p class="hint">${esc(D.core.wealth_tiers[wealth - 1].gear_ceiling)} · One Purse: ${D.core.wealth_tiers[wealth - 1].purse.toLocaleString('en-US')} coin · Default Tier ${R.startingWealth(D, c)}; one tier either way with GM approval</p>
    <div class="two-col">
      <label class="field">Employer <input type="text" data-bind="employer" value="${esc(c.employer)}" placeholder="the Guild of Delvers, the Bell Company" maxlength="80"></label>
      <label class="field">Ladder <select data-bind="employerLadder">${options(D.core.employer_ladders.map(l => ({ value: l.id, label: l.name })), c.employerLadder)}</select></label>
      <label class="field">Employer Rank <select data-bind="employerRank" data-type="int">${options([0, 1, 2, 3, 4, 5].map(n => ({ value: n,
        label: n ? `${n} · ${(D.core.employer_ladders.find(l => l.id === c.employerLadder) || D.core.employer_ladders[0]).ranks[n - 1]}` : 'None' })), c.employerRank)}</select></label>
      ${(m => m ? `<label class="field">Marks <span class="hint">(1 per job finished; ${m.need} promote)</span> <select data-bind="employerMarks" data-type="int">${options(
        Array.from({ length: m.need }, (_, k) => ({ value: k, label: `${k} of ${m.need}` })), m.have)}</select></label>` : '')(R.employerMarks(c))}
    </div>
    <p class="hint">${esc(D.core.employer_rule)}</p>
    <label class="field">Languages <span class="hint">(${D.core.creation.extra_languages} extra at creation)</span>
      <input type="text" data-bind="languages" value="${esc(c.languages)}"></label>
    <label class="field">Gear <textarea data-bind="gear" rows="3">${esc(c.gear)}</textarea></label>
    <label class="field">Notes, bonds and story hooks <textarea data-bind="notes" rows="3">${esc(c.notes)}</textarea></label>`);

  return campaign + identity + background + abilities + doing + standing;
}

// ---------------------------------------------------------------------------------------------------------------
// Skills tab
// ---------------------------------------------------------------------------------------------------------------

function renderSkills() {
  const c = state;
  const skills = R.availableSkills(D, c);
  const skillOpts = skills.map(s => ({ value: s.id, label: s.name }));
  const { focus, overlaps } = R.focusInfo(D, c);
  const chosen = Array.from({ length: D.core.creation.focus_skills }, (_, i) =>
    `<select data-bind="focus.${i}">${options(skillOpts.map(o => ({ ...o,
      disabled: c.focus.includes(o.value) && c.focus[i] !== o.value })), c.focus[i] || '', 'Pick a Focus Skill…')}</select>`).join('');
  const bonus = R.bonusSkills(D, c);
  const overlapRows = overlaps.map((o, i) => `<label class="row">${esc(skillName(o.skill))} (from ${esc(o.from)}) is already a
    Focus Skill — a lasting +1 to <select data-bind="overlapPicks.${i}">${options(skillOpts.filter(s => !focus.has(s.value)),
    c.overlapPicks[i] || '', 'Pick a skill…')}</select></label>`).join('');
  const picks = card('Focus Skills', `
    <p class="hint">Choose ${D.core.creation.focus_skills}. ${esc(D.core.advancement.skill_ranks.rule)}</p>
    <div class="focus-grid">${chosen}</div>
    ${bonus.length ? `<p><b>Bonus Focus Skills:</b> ${bonus.map(b => `${esc(skillName(b.skill))} <span class="hint">(${esc(b.from)})</span>`).join(', ')}</p>` : ''}
    ${overlapRows}`, 'wide');

  const scores = R.abilityScores(D, c);
  const byCat = ['body', 'mind', 'spirit', 'social'].map(cat => [cat, skills.filter(s => s.category === cat)]);
  const table = byCat.filter(([, list]) => list.length).map(([cat, list]) => `
    <tr class="domain-row"><th colspan="4">${cap(cat)}</th></tr>` + list.map(s => {
      const rank = R.skillRank(D, c, s.id);
      const ab = R.skillAbility(D, c, s.id, scores);
      return `<tr${focus.has(s.id) ? ' class="focus"' : ''}><td class="left">${focus.has(s.id) ? '★ ' : ''}${esc(s.name)}${
        s.genres.length ? ` <span class="hint">${esc(s.genres.map(g => D.genresById.get(g).name).join(', '))}</span>` : ''}</td>
        <td>${ab ? esc(abilityName(ab)) : ''}</td><td>${rank}</td>
        <td><b>${ab ? signed(R.skillTotal(D, c, s.id)) : ''}</b></td></tr>`;
    }).join('')).join('');
  const list = card('Skills', `
    <p class="hint">Total = Ability Score + rank. Ranks rise with tier on their own.</p>
    <div class="table-wrap"><table class="skills"><thead><tr><th class="left">Skill</th><th>Ability</th><th>Rank</th>
      <th>Total</th></tr></thead><tbody>${table}</tbody></table></div>`, 'wide');
  return picks + list;
}

// ---------------------------------------------------------------------------------------------------------------
// Advancement tab
// ---------------------------------------------------------------------------------------------------------------

// The choices for one Feat slot: every Feat (and further Role) that can go there, given what was taken before it.
// A Feat taken before shows the Step it would give; requirements apply only the first time.
function featOptions(level, slot) {
  const c = state;
  const ctx = R.requirementContext(D, c, level);
  const current = getPath(c, slot);
  // The two Level 1 Feats must differ.
  const other = level === 1 ? getPath(c, slot === 'bonusFeat' ? 'feats.1' : 'bonusFeat') : null;
  const opt = (id, name, requires) => {
    if (id === other && current !== id) return null;
    const before = R.takenBefore(D, c, level, slot, id);
    if (R.slotProblem(D, c, level, id, before) && current !== id) return null;
    const check = before ? { ok: true } : R.checkRequirements(requires, ctx);
    return { value: id, label: `${before ? '↑' : mark(check)} ${name}${before ? ` (Step ${before + 1})` : ''}`,
             disabled: check.ok === false && current !== id };
  };
  const groups = R.FEAT_GROUPS.map(([dom, name]) => [name,
    D.feats.filter(f => f.domain === dom && (f.kind === 'stepped' || slot.startsWith('feats.')))
      .sort((a, b) => a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name))
      .map(f => opt(f.id, `${f.name}${f.kind === 'gated' ? ' (Gated)' : ''}`, f.requires)).filter(Boolean)]);
  if (slot.startsWith('feats.')) {
    groups.push(['A further Role', D.roles.filter(r => r.id !== c.role)
      .map(r => opt(`role:${r.id}`, r.name, r.requires)).filter(Boolean)]);
  }
  return groups.filter(([, xs]) => xs.length);
}

// One Feat slot: the choice, and what the pick gives at this point.
function featSlot(level, slot, label) {
  const c = state;
  const id = getPath(c, slot) || '';
  const before = id ? R.takenBefore(D, c, level, slot, id) : 0;
  const f = D.featsById.get(id);
  const role = D.rolesById.get(R.slotRole(id));
  let info = '';
  if (f) {
    const check = before ? null : R.checkRequirements(f.requires, R.requirementContext(D, c, level));
    const step = f.steps?.[before];
    info = `<div class="info">${check ? `<p>${reqStatus(check)}</p>` : ''}
      <p>${step ? `<b>${esc(step.tier)} Step.</b> ${esc(R.stepText(f, step))}` : esc(R.featNow(f))}</p>
      ${!before && f.bonus_skills ? `<p class="hint">Bonus Focus Skills: ${f.bonus_skills.map(skillName).join(', ')}.</p>` : ''}</div>`;
  } else if (role) {
    const step = role.steps[before];
    info = step ? `<div class="info"><p><b>${esc(role.name)} · Step ${before + 1}.</b> ${esc(step.text)}</p></div>` : '';
  }
  const kinds = slot === 'bonusFeat' || level < D.core.advancement.gated_from_level ? 'Stepped' : 'Stepped or Gated';
  return `<label class="field">${esc(label)} <span class="hint">(${kinds})</span>
    <select data-bind="${slot}">${groupedOptions(featOptions(level, slot), id, 'Choose a Feat…')}</select></label>${f?.choice ? targetField(f, slot) : ''}${info}`;
}

// What a bonus Feat is taken for. Taking it again for the same target gives its next Step; a new target starts again.
const TARGET_LABEL = { weapon: 'Weapon type or Power Source', domain: 'Domain', skill: 'Skill or Skill group' };
const SKILL_GROUPS = ['Social (any Press or Hold)', 'Combat (Melee and Ranged)', 'Psi', 'Force', 'Chi', 'Lore', 'Pilot'];
function targetField(f, slot) {
  const bind = `featTarget.${slot === 'bonusFeat' ? 'bonus' : slot.replace('feats.', '')}`;
  const now = R.featTarget(state, slot);
  if (f.choice === 'domain') {
    return `<label class="field">${TARGET_LABEL.domain} <select data-bind="${bind}">${options(
      ['Body', 'Mind', 'Spirit'].map(d => ({ value: d, label: d })), now, 'Choose…')}</select></label>`;
  }
  const ideas = f.choice === 'skill'
    ? [...SKILL_GROUPS, ...D.skills.map(s => s.name)]
    : [...D.gear.weapons.map(w => w.name), ...D.powers.sources.map(s => `${s.name} (Power Source)`)];
  const list = `targets-${f.choice}`;
  return `<label class="field">${TARGET_LABEL[f.choice]} <span class="hint">taken again for the same one, it gains its next Step</span>
    <input type="text" data-bind="${bind}" value="${esc(now)}" maxlength="60" list="${list}"></label>
    <datalist id="${list}">${ideas.map(x => `<option value="${esc(x)}">`).join('')}</datalist>`;
}

function levelCard(level) {
  const c = state;
  const tier = R.tierFor(D, level);
  const parts = [];
  if (R.isTierChange(D, level)) {
    const r = D.rolesById.get(c.role);
    const s = r && R.stepsAt(r, level).pop();
    if (s) parts.push(`<p class="info"><b>${esc(r.name)} · ${esc(s.tier)}.</b> ${esc(s.text)}</p>`);
  }
  if (R.isAbilityLevel(D, level)) {
    parts.push(`<label class="field">+1 Ability Score <select data-bind="abilityIncreases.${level}">${options(
      R.ABILITIES.map(a => ({ value: a, label: `${abilityName(a)} (cap ${R.abilityCap(D, c, a, level)})` })), c.abilityIncreases[level] || '', 'Choose…')}</select></label>`);
  }
  if (R.isFeatLevel(D, level)) {
    parts.push(featSlot(level, `feats.${level}`, level === 1 ? 'First Level 1 Feat' : 'Feat'));
    if (level === 1) parts.push(featSlot(1, 'bonusFeat', 'Second Level 1 Feat'));
  }
  if (level === D.core.advancement.capstone.level) {
    const f = D.featsById.get(c.capstone);
    parts.push(`<label class="field">Capstone <span class="hint">your Level 17 Feat: any Gated Feat, ignoring its requirements other than tier</span>
      <select data-bind="capstone">${options(D.feats.filter(x => x.kind === 'gated').map(x => ({ value: x.id, label: x.name })), c.capstone, 'Choose a Gated Feat…')}</select></label>
      ${f ? `<div class="info"><p>${esc(R.featNow(f, c.level))}</p></div>` : ''}
      <label class="field">Scene-level capability <span class="hint">defined with the GM</span>
        <input type="text" data-bind="capstoneNote" value="${esc(c.capstoneNote)}" maxlength="500"></label>`);
  }
  const gains = [];
  if (D.core.advancement.pool_increase_levels.includes(level)) gains.push('+1 to all three pools');
  if (R.isTierChange(D, level)) gains.push(`${tier.name}: ${tier.actions} Actions / ${tier.reactions} Reactions, Boon on ${tier.boon_threshold}–20, skills to Focus ${tier.focus_skill_cap} / other ${tier.other_skill_cap}`);
  return `<section class="card wide level-card"><h2>Level ${level} <span class="hint">${esc(tier.name)}</span></h2>
    ${gains.length ? `<p class="gain">${esc(gains.join(' · '))}</p>` : ''}${parts.join('')}</section>`;
}

function renderAdvancement() {
  const levels = Array.from({ length: state.level }, (_, i) => i + 1)
    .filter(lv => lv > 1 || R.isFeatLevel(D, 1));
  return card('Advancement', `<p class="hint">Everything a level grants, level by level. Set the character's level on the
    Character tab. ✓ requirements met · ✗ not met · ? written in words, check by hand.</p>
    ${problems([...R.featProblems(D, state), ...R.increaseProblems(D, state)])}`, 'wide')
    + levels.map(levelCard).join('');
}

// ---------------------------------------------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------------------------------------------

function render() {
  const c = state;
  const tier = R.tierFor(D, c.level);
  const role = D.rolesById.get(c.role);
  $('subtitle').textContent = `${label(c)} · Level ${c.level} ${tier.name}${role ? ` · ${role.name}` : ''}`;
  $('char-select').innerHTML = roster.characters.map(x => `<option value="${esc(x.id)}"${x.id === roster.current ? ' selected' : ''}>${
    esc(x.label || 'New character')}</option>`).join('');
  for (const b of document.querySelectorAll('.tabs [data-tab]')) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
  for (const t of TABS) $(`tab-${t}`).hidden = t !== tab;
  const panel = $(`tab-${tab}`);
  const scroll = window.scrollY;
  // Keep the cursor in a search box that redraws as you type.
  const active = document.activeElement?.id ? { id: document.activeElement.id, pos: document.activeElement.selectionStart } : null;
  requestAnimationFrame(() => {
    const el = active && $(active.id);
    if (el && document.activeElement !== el) {
      el.focus();
      try { if (active.pos != null) el.setSelectionRange(active.pos, active.pos); } catch { /* not a text box */ }
    }
  });
  panel.innerHTML = { character: renderCharacter, skills: renderSkills, roles: () => renderRoles(D, c), advancement: renderAdvancement,
                      powers: () => renderPowers(D, c), gear: () => renderGear(D, c, rollBtn),
                      vehicles: () => renderVehicles(D, c, rollBtn),
                      sheet: () => renderSheet(D, c), rules: () => renderRules(D, c) }[tab]();
  window.scrollTo(0, scroll);
}

// ---------------------------------------------------------------------------------------------------------------
// Character bar
// ---------------------------------------------------------------------------------------------------------------

function initBar() {
  $('char-select').addEventListener('change', e => open(e.target.value));
  $('char-new').addEventListener('click', () => {
    const id = newId();
    roster.characters.push({ id, label: '' });
    saveCharacter(roster, id, newCharacter(), '');
    tab = 'character';
    open(id);
  });
  $('char-copy').addEventListener('click', () => {
    const id = newId();
    const copy = { ...structuredClone(state), name: state.name ? `${state.name} (copy)` : '' };
    roster.characters.push({ id, label: '' });
    saveCharacter(roster, id, copy, label(copy));
    open(id);
  });
  $('char-delete').addEventListener('click', () => {
    if (!confirm(`Delete ${label(state)}? This cannot be undone.`)) return;
    removeCharacter(roster, roster.current);
    roster = openRoster();
    open(roster.current);
  });
  $('char-export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(exportData(state), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(label(state)).replace(/[^\w -]+/g, '').trim() || 'character'}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('char-import').addEventListener('click', () => $('char-file').click());
  $('char-file').addEventListener('change', async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let character = null;
    try { character = importData(JSON.parse(await file.text())); } catch { /* not JSON */ }
    if (!character) { alert('That file is not a saved Boons & Banes character.'); return; }
    const id = newId();
    const c = clean(D, character);
    roster.characters.push({ id, label: '' });
    saveCharacter(roster, id, c, label(c));
    open(id);
  });
  $('char-print').addEventListener('click', () => {
    tab = 'sheet';
    render();
    window.print();
  });
}

async function main() {
  try {
    D = await loadData();
  } catch (err) {
    $('loading').textContent = `Could not load the rules data: ${err.message}. Open the page through the local server (see README).`;
    return;
  }
  roster = openRoster();
  state = clean(D, loadCharacter(roster.current));
  initBar();
  document.addEventListener('change', onChange);
  document.addEventListener('input', onInput);
  document.addEventListener('click', onClick);
  $('loading').hidden = true;
  $('app').hidden = false;
  const hash = location.hash.slice(1);  // index.html#sheet opens that tab
  if (TABS.includes(hash)) tab = hash;
  render();
}

main();
