// The Roles & Feats tab: what the character has, then every Role and Feat with its requirements checked
// for this character and buttons to take it at an open level.
import * as R from './rules.js';
import { esc, paragraphs, options, cap } from './dom.js';
import { reqStatus, mark } from './requirements-text.js';

// Which part of the tab is open and the Feat filters. Page state only; not saved with the character.
const view = { section: 'mine', query: '', domain: '', kind: '', eligible: false, category: '' };

export function setRolesFilter(key, value) {
  view[key] = value;
}

const SECTIONS = [['mine', 'Your character'], ['roles', 'Roles & Archetypes'], ['feats', 'Feats']];

// ---------------------------------------------------------------------------------------------------------------
// Where things can go
// ---------------------------------------------------------------------------------------------------------------

// Empty Feat slots, as [level, slot path]: the second Level 1 Feat, then one per Feat level reached.
function openSlots(D, c) {
  const out = c.bonusFeat ? [] : [[1, 'bonusFeat']];
  for (const lv of R.levelsUpTo(D.core.advancement.feat_levels, c.level)) if (!c.feats[lv]) out.push([lv, `feats.${lv}`]);
  return out.sort((a, b) => a[0] - b[0]);
}

// Open slots where a Feat (or "role:<id>") could go: the rules allow it there, and its requirements are not failed
// (they count only the first time it is taken).
function slotsFor(D, c, id, requires, gated) {
  return openSlots(D, c).filter(([lv, slot]) => {
    if (slot === 'bonusFeat' && (gated || R.slotRole(id))) return false;
    const before = R.takenBefore(D, c, lv, slot, id);
    return !R.slotProblem(D, c, lv, id, before)
      && (before || R.checkRequirements(requires, R.requirementContext(D, c, lv)).ok !== false);
  });
}
const slotLabel = ([lv, slot]) => (slot === 'bonusFeat' ? 'Take as a Level 1 Feat' : `Take at Level ${lv}`);

// Buttons return true when they changed the character.
export function rolesAction(D, c, action, arg) {
  if (action === 'section') { view.section = arg; return false; }
  const [a, ...rest] = String(arg).split(':');
  const b = rest.join(':');
  if (action === 'start-role') { c.role = a; return true; }
  if (action === 'archetype') {
    const x = D.archetypesById.get(arg);
    c.role = x.role; c.aptitude = x.aptitude;
    c.focus = [...x.focus_skills]; c.signature = { ...c.signature, offensive: x.signature_effect };
    c.powerSources = [...x.power_sources];
    if (x.genre && !c.genres.includes(x.genre)) c.genres.push(x.genre);
    // The Archetype's Feats go in the first open slots, unless already held.
    for (const id of [x.core_feat, x.feat].filter(Boolean)) {
      if (R.featsTaken(D, c).includes(id)) continue;
      const slot = openSlots(D, c).find(([, sl]) => sl !== 'bonusFeat' || D.featsById.get(id).kind === 'stepped');
      if (!slot) continue;
      if (slot[1] === 'bonusFeat') c.bonusFeat = id; else c.feats[slot[0]] = id;
    }
    return true;
  }
  if (action === 'take-feat') {
    if (a === 'bonusFeat') c.bonusFeat = b; else c.feats[Number(a)] = b;
    return true;
  }
  if (action === 'drop-feat') {
    if (a === 'bonusFeat') c.bonusFeat = ''; else delete c.feats[Number(a)];
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------------------------------------------

const btn = (label, action, arg, cls = 'tiny') =>
  `<button type="button" class="${cls}" data-rf="${action}" data-arg="${esc(arg)}">${esc(label)}</button>`;

// The Steps of a Role or Stepped Feat. `held` Steps are shown plainly, the rest greyed.
function tierSteps(record, held) {
  return `<ul class="steps">${record.steps.map((s, i) => `<li class="${i < held ? '' : 'locked'}"><b>${esc(s.tier)}</b>
    <span class="hint">Level ${s.level}</span> ${esc(R.stepText(record, s))}${s.at_the_table ? `<div class="hint">At the table: ${esc(s.at_the_table)}</div>` : ''}</li>`).join('')}</ul>`;
}

function renderMine(D, c) {
  const held = R.roleSteps(D, c);
  const roles = Object.keys(held).map(id => {
    const role = D.rolesById.get(id);
    return `<h3>${esc(role.name)} <span class="hint">${id === c.role ? 'first Role' : 'further Role'} · Step ${held[id]}</span></h3>${tierSteps(role, held[id])}`;
  }).join('') || '<p class="hint">No Role yet — choose one on the Character tab, or under Roles here.</p>';

  // One line per slot, in order; a Feat taken again says which Step it gave.
  const seen = new Map();
  const rows = R.featPicks(D, c).map(p => {
    const before = seen.get(p.id) || 0;
    seen.set(p.id, before + 1);
    const f = D.featsById.get(p.id);
    const role = D.rolesById.get(R.slotRole(p.id));
    const where = p.slot === 'capstone' ? 'Capstone' : `Level ${p.level}`;
    const arg = p.slot === 'bonusFeat' ? 'bonusFeat' : p.level;
    const step = f?.steps?.[before];
    const name = f ? `${esc(f.name)} <span class="hint">${step ? `${esc(step.tier)} Step` : cap(f.kind)}</span>`
      : role ? `${esc(role.name)} <span class="hint">Role, Step ${before + 1}</span>` : '';
    return [p.level, `<li><b>${where}</b> ${name} ${p.slot === 'capstone' ? '' : btn('Remove', 'drop-feat', arg)}
      ${f ? `<div class="info"><p>${esc(step ? R.stepText(f, step) : R.featNow(f))}</p>${p.slot === 'capstone' && c.capstoneNote ? `<p>${esc(c.capstoneNote)}</p>` : ''}</div>` : ''}</li>`];
  });
  const empty = openSlots(D, c).map(([lv, slot]) => [lv, `<li><b>Level ${lv}</b> <span class="hint">empty${slot === 'bonusFeat' ? ' (second Level 1 Feat)' : ''} — pick one under Feats or on the Advancement tab</span></li>`]);
  const capEmpty = c.level >= D.core.advancement.capstone.level && !c.capstone
    ? [[D.core.advancement.capstone.level, '<li><b>Capstone</b> <span class="hint">empty — pick one on the Advancement tab</span></li>']] : [];
  return `<section class="card wide"><h2>Roles</h2>${roles}</section>
    <section class="card wide"><h2>Feats</h2><ul class="feat-list">${[...rows, ...empty, ...capEmpty].sort((a, b) => a[0] - b[0]).map(x => x[1]).join('')}</ul>${R.featProblems(D, c).map(p => `<p class="warn">${esc(p)}</p>`).join('')}</section>`;
}

function renderRoleList(D, c) {
  const held = R.roleSteps(D, c);
  const cats = [...new Set(D.roles.map(r => r.category))];
  const filter = `<div class="row"><select data-rf-filter="category">${options(cats.map(x => ({ value: x, label: cap(x) })), view.category, 'All Roles')}</select></div>`;
  const cards = D.roles.filter(r => !view.category || r.category === view.category).map(role => {
    const have = held[role.id] || 0;
    const startCheck = R.checkRequirements(role.requires, R.requirementContext(D, c, 1));
    const preset = D.presetsById.get(role.id);
    const buttons = [];
    if (!c.role) buttons.push(btn('Start with this Role', 'start-role', role.id));
    else if (role.id !== c.role) {
      for (const sl of slotsFor(D, c, `role:${role.id}`, role.requires, false)) {
        buttons.push(btn(`${have ? `Take again at Level ${sl[0]} (Step ${have + 1})` : `Take with the Level ${sl[0]} Feat slot`}`, 'take-feat', `${sl[0]}:role:${role.id}`));
      }
    }
    return `<details class="rf-card"${have ? ' open' : ''}><summary><b>${esc(role.name)}</b>
        <span class="hint">${esc(cap(role.category))} · ${esc(role.identity)}</span>
        ${have ? '<span class="good">Yours</span>' : `<span class="rf-mark">${mark(startCheck)}</span>`}</summary>
      <p>${esc(role.summary)}</p>
      <p>${role.requires.length ? reqStatus(D, startCheck) : '<span class="hint">No prerequisite.</span>'}
        ${role.prerequisite_text && role.prerequisite_text !== 'No prerequisite' ? `<span class="hint">(${esc(role.prerequisite_text)})</span>` : ''}</p>
      ${tierSteps(role, have)}
      ${role.suggested_feats?.length ? `<p><b>Suggested Feats:</b> ${role.suggested_feats.map(id => esc(D.featsById.get(id).name)).join(', ')} <span class="hint">(any character may take any Feat)</span></p>` : ''}
      ${preset ? `<p class="hint"><b>Suggested Build:</b> ${esc(D.featsById.get(preset.core_feat)?.name || '')} Feat ·
        ${esc(D.aptitudesById.get(preset.aptitude)?.name || '')} Background · ${esc(D.effectsById.get(preset.signature_effect)?.name || '')} ·
        Focus: ${preset.focus_skills.map(s => esc(D.skillsById.get(s).name)).join(', ')}</p>` : ''}
      ${role.design_note ? `<p class="hint"><i>${esc(role.design_note)}</i></p>` : ''}
      ${buttons.length ? `<div class="rf-buttons">${buttons.join('')}</div>` : ''}</details>`;
  }).join('');
  const archetypes = D.archetypes.map(x => `<tr><th scope="row">${esc(x.name)}</th><td>${esc(D.rolesById.get(x.role).name)}</td>
    <td>${esc(D.featsById.get(x.core_feat).name)}</td><td>${esc(D.aptitudesById.get(x.aptitude).name)}</td>
    <td>${[x.feat && `${D.featsById.get(x.feat).name} Feat`, x.power_sources[0] && `${D.sourcesById.get(x.power_sources[0]).name} Source`,
      x.genre && `${D.genresById.get(x.genre).name} setting`].filter(Boolean).map(esc).join(', ')}</td>
    <td>${btn('Use', 'archetype', x.id)}</td></tr>`).join('');
  return `<section class="card wide"><h2>All ${D.roles.length} Roles</h2>
    <p class="hint">✓ you meet the requirements now · ✗ not yet · ? check by hand. ${esc(D.core.advancement.role_advancement)}</p>
    ${filter}${cards}</section>
    <section class="card wide"><h2>Archetypes</h2>
    <p class="hint">A Role with a Feat or two and a Background. "Use" sets the Role, Background, Focus Skills and Signature Effect, and puts its Feats in your first open Feat slots.</p>
    <div class="table-wrap"><table class="qr-table"><thead><tr><th>Archetype</th><th>Role</th><th>Feat</th><th>Background</th><th>Also</th><th></th></tr></thead>
    <tbody>${archetypes}</tbody></table></div></section>`;
}

function renderFeatList(D, c) {
  const ctx = R.requirementContext(D, c, c.level);
  const counts = R.featCounts(D, c);
  const q = view.query.trim().toLowerCase();
  const domains = R.FEAT_GROUPS.map(g => g[0]);
  const list = D.feats.filter(f => (!view.domain || f.domain === view.domain) && (!view.kind || f.kind === view.kind)
    && (!q || f.name.toLowerCase().includes(q) || (f.text || '').toLowerCase().includes(q))
    && (!view.eligible || R.checkRequirements(f.requires, ctx).ok !== false))
    .sort((a, b) => domains.indexOf(a.domain) - domains.indexOf(b.domain) || a.kind.localeCompare(b.kind) || a.name.localeCompare(b.name));
  const filters = `<div class="rf-filters">
    <input type="search" id="feat-search" data-rf-filter="query" value="${esc(view.query)}" placeholder="Search Feats by name or text…" aria-label="Search Feats">
    <select data-rf-filter="domain" aria-label="Domain">${options(R.FEAT_GROUPS.map(([value, label]) => ({ value, label })), view.domain, 'All groups')}</select>
    <select data-rf-filter="kind" aria-label="Stepped or Gated">${options([{ value: 'stepped', label: 'Stepped' }, { value: 'gated', label: 'Gated' }], view.kind, 'Stepped and Gated')}</select>
    <label class="check"><input type="checkbox" data-rf-filter="eligible"${view.eligible ? ' checked' : ''}> Only Feats I qualify for</label>
  </div>`;
  const cards = list.map(f => {
    const check = R.checkRequirements(f.requires, ctx);
    const have = counts.get(f.id) || 0;
    const slots = slotsFor(D, c, f.id, f.requires, f.kind === 'gated');
    const held = f.kind === 'stepped' ? `Yours · ${f.steps[Math.min(have, f.steps.length) - 1]?.tier} Step` : 'Yours';
    return `<details class="rf-card"${have ? ' open' : ''}><summary><b>${esc(f.name)}</b>
        <span class="hint">${cap(f.kind)} · ${esc(R.FEAT_GROUPS.find(g => g[0] === f.domain)[1])}</span>
        ${have ? `<span class="good">${esc(held)}</span>` : `<span class="rf-mark">${mark(check)}</span>`}</summary>
      <p>${f.requires.length ? reqStatus(D, check) : '<span class="hint">No prerequisite.</span>'}
        ${f.prerequisite_text && f.prerequisite_text !== 'None' ? `<span class="hint">(${esc(f.prerequisite_text)})</span>` : ''}</p>
      <div class="info">${paragraphs(f.text || '')}</div>
      ${f.at_the_table ? `<p class="hint"><b>At the table:</b> ${esc(f.at_the_table)}</p>` : ''}
      ${f.bonus_skills ? `<p class="hint"><b>Bonus Focus Skills</b> the first time you take it: ${f.bonus_skills.map(s => esc(D.skillsById.get(s)?.name || s)).join(', ')}.</p>` : ''}
      ${f.steps.length ? tierSteps(f, have) : ''}
      ${slots.length ? `<div class="rf-buttons">${slots.map(sl => btn(have ? `${slotLabel(sl)} again (Step ${have + 1})` : slotLabel(sl), 'take-feat', `${sl[1] === 'bonusFeat' ? 'bonusFeat' : sl[0]}:${f.id}`)).join('')}</div>` : ''}
    </details>`;
  }).join('');
  return `<section class="card wide"><h2>Feats <span class="hint">${list.length} of ${D.feats.length}</span></h2>
    <p class="hint">Feats come at Levels ${D.core.advancement.feat_levels.join(', ')}, and at Level ${D.core.advancement.capstone.level} the Capstone (any Gated Feat). Two Feats at Level 1.
      Taking a Stepped Feat gives its Novice Step; take it again in a later slot for its next Step, once your tier has reached it.
      Gated Feats are taken once, from Level ${D.core.advancement.gated_from_level}. ✓ / ✗ / ? are checked at your current level.</p>
    ${filters}${cards || '<p class="hint">No Feats match.</p>'}</section>`;
}

export function renderRoles(D, c) {
  const nav = `<nav class="subtabs card wide">${SECTIONS.map(([id, label]) =>
    `<button type="button" data-rf="section" data-arg="${id}"${view.section === id ? ' class="on"' : ''}>${label}</button>`).join('')}</nav>`;
  const body = ({ mine: renderMine, roles: renderRoleList, feats: renderFeatList }[view.section] || renderMine)(D, c);
  return nav + body;
}
