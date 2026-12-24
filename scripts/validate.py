"""Check the Boons & Banes data files after an edit.

    python scripts/validate.py data

Checks that every file parses, ids are unique and well formed, and every reference (skills, abilities, roles,
feats, genres, ...) points at something that exists. Prints errors and a count of open flags; exits with status 1
if there are errors.
"""
import json
import re
import sys
from pathlib import Path

ID_RE = re.compile(r'^[a-z0-9]+(-[a-z0-9]+)*$')
POOLS = {'stamina', 'mana', 'resolve'}


class Checker:
    def __init__(self, folder):
        self.folder = Path(folder)
        self.errors = []
        self.flags = 0

    def err(self, where, msg):
        self.errors.append(f'{where}: {msg}')

    def load(self, name):
        path = self.folder / name
        if not path.exists():
            self.err(name, 'file missing')
            return None
        try:
            return json.loads(path.read_text(encoding='utf-8'))
        except json.JSONDecodeError as e:
            self.err(name, f'not valid JSON ({e})')
            return None

    def records(self, where, recs, required=('id', 'name')):
        """Check a list of records; return {id: record}."""
        out = {}
        if not isinstance(recs, list):
            self.err(where, 'expected a list')
            return out
        for i, r in enumerate(recs):
            if not isinstance(r, dict):
                self.err(where, f'item {i} is not an object')
                continue
            rid = r.get('id')
            for key in required:
                if key not in r:
                    self.err(f'{where} {rid or i}', f'missing "{key}"')
            if rid is None:
                continue
            if not ID_RE.match(str(rid)):
                self.err(where, f'bad id {rid!r} (use lower-case words joined by hyphens)')
            if rid in out:
                self.err(where, f'duplicate id {rid!r}')
            out[rid] = r
            flags = r.get('flags', [])
            if not isinstance(flags, list):
                self.err(f'{where} {rid}', '"flags" must be a list')
            else:
                self.flags += len(flags)
        return out

    def ref(self, where, value, known, kind):
        values = value if isinstance(value, list) else [value]
        for v in values:
            if v not in known:
                self.err(where, f'unknown {kind} {v!r}')

    def requires(self, where, clauses, ctx):
        if not isinstance(clauses, list):
            self.err(where, '"requires" must be a list')
            return
        for c in clauses:
            self.clause(where, c, ctx)

    def clause(self, where, c, ctx):
        if not isinstance(c, dict) or not c:
            self.err(where, f'bad requirement {c!r}')
            return
        known = {
            'ability': ('abilities', 'Ability Score'), 'skill': ('skills', 'skill'), 'focus': ('skills', 'skill'),
            'role': ('roles', 'Role'), 'feat': ('feats', 'Feat'), 'genre': ('genres', 'Genre'),
            'specialty': ('specialties', 'Specialty'),
        }
        for key, val in c.items():
            if key in known:
                table, kind = known[key]
                self.ref(where, val, ctx[table], kind)
            elif key == 'any':
                for sub in val:
                    self.clause(where, sub, ctx)
            elif key == 'specialty_category':
                self.ref(where, val, {'combat', 'magical', 'spiritual', 'social'}, 'Specialty category')
            elif key in ('min', 'rank_min', 'step', 'power_level_min', 'reputation_min'):
                if not isinstance(val, int):
                    self.err(where, f'"{key}" must be a whole number')
            elif key in ('all', 'text', 'note'):
                pass
            else:
                self.err(where, f'unknown requirement key {key!r}')


def main(folder):
    ck = Checker(folder)
    core = ck.load('core.json')
    abil = ck.load('abilities.json')
    ctx = {}
    ctx['abilities'] = ck.records('abilities.json abilities', (abil or {}).get('abilities', []))
    ctx['domains'] = ck.records('abilities.json domains', (abil or {}).get('domains', []))
    ctx['genres'] = ck.records('genres.json', ck.load('genres.json') or [])
    skills = ck.records('skills.json', ck.load('skills.json') or [])
    ctx['skills'] = skills
    ctx['roles'] = ck.records('roles.json', ck.load('roles.json') or [])
    ctx['feats'] = ck.records('feats.json', ck.load('feats.json') or [])
    ctx['specialties'] = ck.records('specialties.json', ck.load('specialties.json') or [])
    aptitudes = ck.records('aptitudes.json', ck.load('aptitudes.json') or [])
    origins = ck.records('origins.json', ck.load('origins.json') or [])
    threads = ck.records('threads.json', ck.load('threads.json') or [])
    presets = ck.records('presets.json', ck.load('presets.json') or [], required=('id',))
    effects = ck.records('effects.json', ck.load('effects.json') or [])
    conditions = ck.records('conditions.json', ck.load('conditions.json') or [])
    maneuvers = ck.records('maneuvers.json', ck.load('maneuvers.json') or [])
    aff = ck.load('afflictions.json') or {}
    ck.records('afflictions.json', aff.get('afflictions', []))
    powers = ck.load('powers.json') or {}
    sources = ck.records('powers.json sources', powers.get('sources', []))
    abilities, domains = ctx['abilities'], ctx['domains']
    ability_or_primary = set(abilities) | {'primary', 'source'}   # social skills; Cast

    for d in domains.values():
        ck.ref(f'domain {d["id"]}', d.get('pool'), POOLS, 'pool')
        ck.ref(f'domain {d["id"]}', d.get('abilities', []), abilities, 'Ability Score')
    for a in abilities.values():
        ck.ref(f'ability {a["id"]}', a.get('domain'), domains, 'Domain')

    for s in skills.values():
        w = f'skills.json {s["id"]}'
        ck.ref(w, s.get('governing', []), ability_or_primary, 'Ability Score')
        ck.ref(w, s.get('genres', []), ctx['genres'], 'Genre')
        if s.get('category') not in ('body', 'mind', 'spirit', 'social', None):
            ck.err(w, f'unknown category {s.get("category")!r}')
    for g in ctx['genres'].values():
        w = f'genres.json {g["id"]}'
        ck.ref(w, g.get('skills', []), skills, 'skill')
        ck.ref(w, g.get('requires', []), ctx['genres'], 'Genre')
        for sid in g.get('skills', []):
            if sid in skills and g['id'] not in skills[sid].get('genres', []):
                ck.err(w, f'lists skill {sid!r}, but the skill does not list this Genre')

    for r in ctx['roles'].values():
        w = f'roles.json {r["id"]}'
        ck.requires(w, r.get('requires', []), ctx)
        steps = r.get('steps', [])
        if [s.get('step') for s in steps] != [1, 2, 3, 4, 5]:
            ck.err(w, 'steps must be numbered 1-5 in order')
    for f in ctx['feats'].values():
        w = f'feats.json {f["id"]}'
        if f.get('kind') not in ('stepped', 'gated'):
            ck.err(w, f'unknown kind {f.get("kind")!r} (use stepped or gated)')
        if f.get('kind') == 'stepped' and [s.get('level') for s in f.get('steps', [])] != [1, 5, 9, 13, 17]:
            ck.err(w, 'a Stepped Feat needs Steps at Levels 1, 5, 9, 13, 17')
        ck.requires(w, f.get('requires', []), ctx)
    for s in ctx['specialties'].values():
        w = f'specialties.json {s["id"]}'
        ck.ref(w, s.get('governing', []), abilities, 'Ability Score')
        ck.ref(w, s.get('pool'), POOLS, 'pool')
        ck.ref(w, s.get('bonus_skills', []), skills, 'skill')
        ck.ref(w, s.get('role'), ctx['roles'], 'Role')
        if len(s.get('bonus_skills', [])) != 2:
            ck.err(w, 'needs exactly 2 bonus skills')
        if [x.get('level') for x in s.get('steps', [])] != [1, 5, 9, 13, 17]:
            ck.err(w, 'a Specialty needs Steps at Levels 1, 5, 9, 13, 17')
        syn = s.get('synergy') or {}
        if 'requires' in syn:
            ck.clause(w + ' synergy', syn['requires'], ctx)
    for a in aptitudes.values():
        w = f'aptitudes.json {a["id"]}'
        ck.ref(w, list(a.get('ability_bonuses', {})), abilities, 'Ability Score')
        bs = a.get('bonus_skills')
        if isinstance(bs, list):
            ck.ref(w, bs, skills, 'skill')
        wealth = a.get('starting_wealth')
        if not isinstance(wealth, int) or not 1 <= wealth <= 8:
            ck.err(w, 'starting_wealth must be 1-8')
    for o in origins.values():
        if o.get('kind') not in ('lineage', 'circumstance'):
            ck.err(f'origins.json {o["id"]}', 'kind must be lineage or circumstance')
    for t in threads.values():
        if t.get('tie') not in ('world', 'story', None):
            ck.err(f'threads.json {t["id"]}', 'tie must be world or story')
    if 'custom' not in threads:
        ck.err('threads.json', 'needs the custom Thread')
    for p in presets.values():
        w = f'presets.json {p["id"]}'
        ck.ref(w, p.get('role'), ctx['roles'], 'Role')
        ck.ref(w, p.get('specialty'), ctx['specialties'], 'Specialty')
        sp = ctx['specialties'].get(p.get('specialty')) or {}
        if sp.get('role') != p.get('role'):
            ck.err(w, 'its Specialty belongs to another Role')
        ck.ref(w, p.get('aptitude'), aptitudes, 'Aptitude')
        ck.ref(w, p.get('signature_effect'), effects, 'Effect')
        ck.ref(w, p.get('power_sources') or [], sources, 'Power Source')
        ck.ref(w, p.get('focus_skills', []), skills, 'skill')
    for e in effects.values():
        w = f'effects.json {e["id"]}'
        ck.ref(w, e.get('pools') or [], POOLS, 'pool')
    for c in conditions.values():
        w = f'conditions.json {c["id"]}'
        if c.get('domain') is not None:
            ck.ref(w, c['domain'], domains, 'Domain')
        if c.get('ability') is not None:
            ck.ref(w, c['ability'], abilities, 'Ability Score')
    for m in maneuvers.values():
        cost = m.get('cost', {})
        if 'pool' in cost:
            ck.ref(f'maneuvers.json {m["id"]}', cost['pool'], POOLS, 'pool')
    for key, opts in powers.get('upgrades', {}).items():
        for o in ck.records(f'powers.json upgrades {key}', opts).values():
            if not isinstance(o.get('pl'), int):
                ck.err(f'powers.json upgrades {key} {o["id"]}', '"pl" must be a whole number')
    for s in ck.records('powers.json spells', powers.get('spells', [])).values():
        w = f'powers.json spell {s["id"]}'
        if [x.get('pl') for x in s.get('steps', [])] != [1, 2, 3, 4, 5]:
            ck.err(w, 'steps must be Ranks 1-5 in order (Step N is the Rank N form)')

    for s in sources.values():
        w = f'powers.json source {s["id"]}'
        ck.ref(w, s.get('abilities') or [], abilities, 'Ability Score')
        if s.get('basic_cast_pool') is not None:
            ck.ref(w, s['basic_cast_pool'], POOLS, 'pool')
        ck.ref(w, s.get('default_from_focus', []), skills, 'skill')

    gear = ck.load('gear.json') or {}
    quality = ck.records('gear.json quality', gear.get('quality', []))
    for t in ck.records('gear.json armor_types', gear.get('armor_types', [])).values():
        if not isinstance(t.get('dr'), int) or not isinstance(t.get('heavy_allowed'), bool):
            ck.err(f'gear.json armor_types {t["id"]}', 'dr must be a whole number and heavy_allowed true or false')
    for key in ('weapons', 'period_equipment', 'armor_examples', 'shields'):
        recs = ck.records(f'gear.json {key}', gear.get(key, []))
        for r in recs.values():
            if r.get('quality') is not None:
                ck.ref(f'gear.json {key} {r["id"]}', r['quality'], quality, 'quality')

    items = ck.load('items.json') or {}
    templates = ck.records('items.json templates', items.get('templates', []))
    ck.records('items.json descriptors', items.get('descriptors', []))
    for key in ('universal_items', 'genre_items'):
        for r in ck.records(f'items.json {key}', items.get(key, [])).values():
            w = f'items.json {key} {r["id"]}'
            ck.ref(w, r.get('template'), templates, 'template')
            ck.ref(w, r.get('genre', []) or [], ctx['genres'], 'Genre')
            ck.ref(w, list(r.get('names', {})), ctx['genres'], 'Genre')

    veh = ck.load('vehicles.json') or {}
    ck.records('vehicles.json conditions', veh.get('conditions', []))
    for st in ck.records('vehicles.json stations', veh.get('stations', [])).values():
        roll = st.get('roll')
        if roll:
            ck.ref(f'vehicles.json station {st["id"]}', roll['ability'], abilities, 'Ability Score')
            ck.ref(f'vehicles.json station {st["id"]}', roll['skill'], skills, 'skill')
    ck.records('vehicles.json actions', veh.get('actions', []))
    sizes = ck.records('vehicles.json sizes', veh.get('sizes', []))
    vsystems = ck.records('vehicles.json systems', veh.get('systems', []))
    vtypes = ck.records('vehicles.json types', veh.get('types', []))
    for t in vtypes.values():
        ck.ref(f'vehicles.json type {t["id"]}', [x for x in t.get('must', []) + t.get('usually', []) + t.get('never', [])
                                                 if x != 'crew'], vsystems, 'vehicle System')
    for v in ck.records('vehicles.json catalog', veh.get('catalog', [])).values():
        w = f'vehicles.json {v["id"]}'
        ck.ref(w, v.get('genres', []), ctx['genres'], 'Genre')
        ck.ref(w, v.get('size'), sizes, 'vehicle size')
        ck.ref(w, v.get('type'), vtypes, 'vehicle type')
        held = [s.get('system') for s in v.get('systems', [])]
        ck.ref(w, held, vsystems, 'vehicle System')
        size, typ = sizes.get(v.get('size')), vtypes.get(v.get('type'))
        for s in v.get('systems', []):
            r = s.get('rating')
            if not isinstance(r, int) or not 0 <= r <= 5:
                ck.err(w, f'{s.get("system")} Rating must be 0-5')
            elif size and s.get('system') in ('hull', 'weapon', 'shields') and r > size['cap']:
                ck.err(w, f'{s.get("system")} Rating {r} is over the {size["name"]} cap of {size["cap"]}')
            elif s.get('system') == 'drive' and r > 4:
                ck.err(w, 'Drive (Speed) is at most 4')
        for one in ('hull', 'drive', 'controls', 'power'):
            if held.count(one) > 1:
                ck.err(w, f'more than one {one}')
        if typ:
            for need in typ.get('must', []):
                if need not in held:
                    ck.err(w, f'a {typ["name"]} must have {need}')
            for bad in typ.get('never', []):
                if bad in held:
                    ck.err(w, f'a {typ["name"]} never has {bad}')
    ck.flags += len(veh.get('flags', []))

    for a in ck.records('archetypes.json', ck.load('archetypes.json') or []).values():
        w = f'archetypes.json {a["id"]}'
        ck.ref(w, a.get('role'), ctx['roles'], 'Role')
        ck.ref(w, a.get('specialty'), ctx['specialties'], 'Specialty')
        sp = ctx['specialties'].get(a.get('specialty')) or {}
        if sp.get('role') != a.get('role'):
            ck.err(w, 'its Specialty belongs to another Role')
        ck.ref(w, a.get('aptitude'), aptitudes, 'Background')
        ck.ref(w, a.get('focus_skills', []), skills, 'skill')
        ck.ref(w, a.get('power_sources', []), sources, 'Power Source')
        ck.ref(w, a.get('signature_effect'), {**effects, **maneuvers}, 'Effect or Maneuver')
        if a.get('feat'):
            ck.ref(w, a['feat'], ctx['feats'], 'Feat')
        if a.get('genre'):
            ck.ref(w, a['genre'], ctx['genres'], 'Genre')
    for c in ck.records('concepts.json', ck.load('concepts.json') or [], required=('id',)).values():
        ck.ref(f'concepts.json {c["id"]}', c.get('role'), ctx['roles'], 'Role')

    if core:
        tiers = core.get('tiers', [])
        levels = [lv for t in tiers for lv in range(t['levels'][0], t['levels'][1] + 1)]
        if levels != list(range(1, 21)):
            ck.err('core.json tiers', 'tiers must cover levels 1-20 in order with no gaps')
        bands = core.get('pools', {}).get('bands', [])
        if sum(b.get('boxes', 0) for b in bands) != core.get('pools', {}).get('start'):
            ck.err('core.json pools', 'band sizes must add up to the starting pool size')
        for lv in core.get('advancement', {}).get('feat_levels', []):
            if not 1 <= lv <= 20:
                ck.err('core.json advancement', f'feat level {lv} out of range')

    for e in ck.errors:
        print('ERROR', e)
    print(f'{len(ck.errors)} errors, {ck.flags} open flags.')
    return 1 if ck.errors else 0


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1]))
