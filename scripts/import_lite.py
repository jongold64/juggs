"""Import Feats, spells and Power Sources from the Lite books into the data files.

    python scripts/import_lite.py "<folder with the books>" <data folder>

The books are still changing, so this can be run again; try it on a copy of data/ and compare by hand. It replaces
data/feats.json, and the "spells" and "sources" lists in data/powers.json. (Specialties became Feats on 2026-12-27, so
there is no longer a specialties.json to write.)
Requirements it cannot read are kept as words, which the builder shows as "check by hand".
"""
import json
import re
import sys
from pathlib import Path

from docx_reader import read_blocks

ABILITY = {'Strength': 'str', 'Toughness': 'tou', 'Agility': 'agi', 'Intellect': 'int', 'Willpower': 'wil',
           'Acuity': 'acu', 'Belief': 'bel', 'Morale': 'mor', 'Serenity': 'ser'}
TIERS = {'Novice': 1, 'Seasoned': 2, 'Veteran': 3, 'Heroic': 4, 'Legendary': 5}
DOMAINS = {'Universal Feats': 'universal', 'Body Feats': 'body', 'Mind Feats': 'mind', 'Spirit Feats': 'spirit',
           'Social Feats': 'social', 'Universal': 'universal', 'Body': 'body', 'Mind': 'mind', 'Spirit': 'spirit',
           'Social': 'social', 'Specialty Masteries': 'mastery', 'Cross-Specialty Feats': 'cross',
           'Stepped Magic Feats': 'magic', 'Gated Magic Feats': 'magic'}


# Ids that stay as they were when a Feat was renamed (Surge became Effort), so saved characters still load.
KEEP_IDS = {'effort-discipline': 'surge-discipline', 'power-effort-mastery': 'power-surge-mastery',
            'weapon-or-power-training': 'weapon-training'}


def book_file(books, name):
    """The book's file under its new name (Boons_and_Banes_…) or its old one (JUGGS_…)."""
    new = books / f'Boons_and_Banes_{name}.docx'
    return new if new.exists() else books / f'JUGGS_{name}.docx'


def slug(name):
    return re.sub(r'[^a-z0-9]+', '-', name.lower().replace('’', '').replace("'", '')).strip('-')


def split_table_text(text):
    """'Words. At the table: more words.' -> ('Words.', 'more words.')"""
    head, sep, tail = text.partition('At the table:')
    return head.strip(), tail.strip() if sep else ''


class Reader:
    """Turns the words of a "Requires:" line into requirement clauses."""

    def __init__(self, feats, roles, skills):
        self.feats = feats            # name -> id
        self.roles = roles
        self.skills = skills

    def one(self, part):
        part = part.strip().rstrip('.')
        if part in ('', 'None'):
            return []
        m = re.fullmatch(r'(Novice|Seasoned|Veteran|Heroic|Legendary) tier(?: or above|\+)?', part)
        if m:
            return [{'power_level_min': TIERS[m[1]]}]
        if part in ('Magic Overlay', 'Magic Genre'):
            return [{'genre': ['magic']}]
        if part == 'Weird Magic Overlay':
            return [{'genre': ['weird-magic']}]
        m = re.fullmatch(r'(.+?) Role(?: at (Novice|Seasoned|Veteran|Heroic|Legendary) tier)?', part)
        if m and all(n in self.roles for n in m[1].split(' or ')):
            clause = [{'role': [self.roles[n] for n in m[1].split(' or ')], 'step': 1}]
            return clause + ([{'power_level_min': TIERS[m[2]]}] if m[2] else [])
        m = re.fullmatch(r'((?:\w+ \d\+)(?: or \w+ \d\+)*)', part)
        if m:
            bits = re.findall(r'(\w+) (\d)\+', part)
            if all(b[0] in ABILITY for b in bits) and len({b[1] for b in bits}) == 1:
                return [{'ability': [ABILITY[b[0]] for b in bits], 'min': int(bits[0][1])}]
        m = re.fullmatch(r'(.+?) (\d)\+', part)
        if m and m[1] in self.skills:
            return [{'skill': self.skills[m[1]], 'rank_min': int(m[2])}]
        m = re.fullmatch(r'(.+?) as a Focus Skill', part)
        if m and m[1] in self.skills:
            return [{'focus': [self.skills[m[1]]], 'all': False}]
        m = re.fullmatch(r'(.+?) at (Novice|Seasoned|Veteran|Heroic|Legendary) tier(?: or above)?', part)
        if m and m[1] in self.feats:
            return [{'feat': [self.feats[m[1]]]}, {'power_level_min': TIERS[m[2]]}]
        if all(n in self.feats for n in part.split(' or ')):
            return [{'feat': [self.feats[n] for n in part.split(' or ')]}]
        return None

    def read(self, text):
        out = []
        for part in re.split(r',\s*', text):
            got = self.one(part)
            if got is None:   # anything unread: keep the whole line as words, so nothing is half-checked
                return [{'text': text}]
            out += got
        return out


def feats_from(blocks, magic):
    """All Feats in one book: [{name, kind, domain, prerequisite_text, text, at_the_table, steps}]."""
    out = []
    kind = domain = cur = None
    for b in blocks:
        if b.heading == 1:
            cur = None
            kind = {'Stepped Feats': 'stepped', 'Gated Feats': 'gated'}.get(b.text, kind if b.text == 'Magic Feats' else None)
            if b.text == 'Magic Feats':
                kind = 'magic'
            continue
        if kind is None:
            continue
        if b.heading == 2:
            cur = None
            if b.text in DOMAINS:
                domain = DOMAINS[b.text]
                this_kind = kind
                if kind == 'magic':
                    this_kind = 'stepped' if b.text.startswith('Stepped') else 'gated'
                if b.text in ('Specialty Masteries', 'Cross-Specialty Feats'):
                    this_kind = 'gated'
                section_kind = this_kind
            continue
        if b.heading == 3:
            cur = {'id': KEEP_IDS.get(slug(b.text), slug(b.text)), 'name': b.text, 'kind': section_kind, 'domain': domain, 'magic': magic,
                   'prerequisite_text': 'None', 'text': '', 'at_the_table': '', 'steps': []}
            out.append(cur)
            continue
        if not cur:
            continue
        if b.kind == 't':
            if b.rows and b.rows[0][0] == 'Tier':
                for row in b.rows[1:]:
                    cur['steps'].append({'tier': row[0], 'level': int(row[1]), 'text': row[2]})
            continue
        if b.text.startswith('Requires:'):
            cur['prerequisite_text'] = b.text[len('Requires:'):].strip()
        elif b.text.startswith('At the table:'):
            cur['at_the_table'] = b.text[len('At the table:'):].strip()
        elif m := re.fullmatch(r'Bonus skills: (.+?) and (.+?), the first time you take it\.', b.text):
            cur['bonus_skills'] = [m[1], m[2]]  # names; turned into ids in main()
        elif b.text:
            cur['text'] = f"{cur['text']}\n{b.text}".strip()
    for f in out:
        # "Bonus Focus Skills: Operate, Analyze." inside a description (Artificer, Ascetic) is the same list.
        m = re.search(r'\s*Bonus Focus Skills: (.+?), (.+?)\.', f['text'])
        if m:
            f.setdefault('bonus_skills', [m[1], m[2]])
            f['text'] = (f['text'][:m.start()] + f['text'][m.end():]).strip()
        # A Feat among the Magic Feats that any hero may take (Counter Power).
        lead = 'Universal Feat: any hero may take it. No prerequisite.'
        if f['text'].startswith(lead):
            f.update(domain='universal', magic=False, prerequisite_text='', text=f['text'][len(lead):].strip())
    # A short entry that points to its full entry in the other book (Counter Power) is not a second Feat.
    return [f for f in out if 'full entry is with' not in f['text']]


# A "Built from" cell holds two lines that the reader runs together: the rung that built this Rank ("+ Far"),
# then the full build ("Far · One · Instant"). The build starts at the last Reach word, or is a harmless trick.
BUILD = re.compile(r'(.*)(Harmless trick \(free\)|(?:Self|Touch|Close|Near|Far|Distant|Anywhere) · .*)$')
# Labels for a new spell's Ranks; a spell already in the data keeps its own (they were set by hand).
TARGETS = {'One': 'One', 'Several': 'Up to 6', 'Everyone': 'Everyone'}
DURATIONS = {'Instant': 'Instant', 'the scene': 'Scene', 'hours': 'Hours', 'a day': 'A day'}


def spells_from(blocks, old):
    """The Book of Powers' "Spells A to Z": each spell's header line, Recipe line and By Rank table.

    `old` is the data's spells by id: a spell already there keeps each Rank's reach, targets and duration labels.
    """
    out = []
    active = False
    cur = None
    for b in blocks:
        if b.heading == 2:
            active = b.text == 'Spells A to Z'
            continue
        if not active:
            continue
        if b.heading == 3:
            cur = {'id': slug(b.text), 'name': b.text, 'sources_text': '', 'effect_text': '', 'reskin': '',
                   'recipe': None, 'steps': []}
            out.append(cur)
        elif cur and b.kind == 't':
            kept = {st['pl']: st for st in old.get(cur['id'], {}).get('steps', [])}
            for row in b.rows[1:]:
                m = BUILD.fullmatch(row[1])
                if not m:
                    sys.exit(f"{cur['name']} Rank {row[0]}: can't read the build in {row[1]!r}")
                adds, build = m[1].strip(), m[2]
                pl = int(row[0])
                if pl in kept:
                    reach, targets, duration = (kept[pl][k] for k in ('reach', 'targets', 'duration'))
                else:
                    parts = build.split(' · ') + ['', '']
                    reach = 'Self' if build.startswith('Harmless') else parts[0]
                    targets = TARGETS.get(parts[1], parts[1] or 'You')
                    duration = DURATIONS.get(parts[2], parts[2] or 'Scene')
                cur['steps'].append({'pl': pl, 'reach': reach, 'targets': targets, 'duration': duration,
                                     'text': row[2], 'build': build, 'adds': adds})
        elif cur and b.text.startswith('Recipe:'):
            m = re.fullmatch(r'Recipe: (.+?), Rank (\d)\. (.*)', b.text)
            if not m:
                sys.exit(f"{cur['name']}: can't read {b.text!r}")
            cur['recipe'] = {'rank': int(m[2]), 'build': m[1], 'text': m[3]}
        elif cur and b.text and not cur['sources_text']:
            # "Sources · Effect type · Reskin: words · Other games call it X"; no Effect type skips the middle part.
            parts = [x.strip() for x in b.text.split(' · ')]
            rest = []
            for part in parts:
                if part.startswith('Reskin:'):
                    cur['reskin'] = part[len('Reskin:'):].strip()
                elif part.startswith('Other games call it '):
                    cur['analog'] = part[len('Other games call it '):].strip()
                else:
                    rest.append(part)
            cur['sources_text'] = rest[0]
            cur['effect_text'] = rest[1] if len(rest) > 1 else ''
    # The data's key order: analog follows the name.
    order = ['id', 'name', 'analog', 'sources_text', 'effect_text', 'reskin', 'recipe', 'steps']
    return [{k: sp[k] for k in order if k in sp} for sp in out]


SOURCE_IDS = {'Arcane': 'arcane', 'Divine': 'divine', 'Innate': 'innate', 'Psionic': 'psionic',
              'Spirit / Shamanic': 'spirit', 'Weird Science': 'weird-science', 'Alchemical': 'alchemical',
              'Blood Magic': 'blood-magic', 'Chi / Ki': 'chi', 'Cybernetic': 'cybernetic',
              'Demonic / Pact-Bound': 'demonic', 'Nature / Primal': 'nature', 'Runic / Inscription': 'runic',
              'Void': 'void'}
FAITH = ('divine', 'spirit')


def sources_from(blocks):
    """The 14 Power Sources: [{id, name, abilities, pools_text, tier, basic_cast_pool, text}], Void last.

    Reads the Core and Supplemental tables, the Faith and Basic Cast notes, then each Source's
    paragraphs ("Arcane (Magic). Words…") up to the next Source or heading.
    """
    out, faith, cast_rule = {}, '', None
    cur = None
    active = False
    for b in blocks:
        if b.heading == 1:
            active = b.text == 'Power Sources'
            continue
        if not active:
            continue
        if b.heading == 2 and b.text != 'Supplemental Sources' or b.heading == 1:
            if out:
                break
            continue
        if b.heading:
            cur = None
            continue
        if b.kind == 't' and b.rows and b.rows[0][:2] == ['Source', 'Ability']:
            head = b.rows[0]
            for row in b.rows[1:]:
                cell = dict(zip(head, row))
                sid = SOURCE_IDS[cell['Source']]
                core = 'Basic Cast crosses' in cell
                out[sid] = {'id': sid, 'name': cell['Source'],
                            'abilities': [ABILITY[w] for w in re.findall(r'\w+', cell['Ability']) if w in ABILITY],
                            'pools_text': cell['Pools'],
                            'tier': ('own Source' if sid == 'void' else 'core') if core else 'expansion',
                            'basic_cast_pool': cell['Basic Cast crosses'].lower() if core else None,
                            'text': [], '_needs': cell.get('Needs')}
            continue
        if b.kind != 'p' or not b.text:
            continue
        t = b.text
        if t.startswith('Faith Sources:'):
            faith = 'Faith Source. ' + t.split('Both follow three rules.', 1)[1].strip()
        elif m := re.fullmatch(r'A Basic Cast from any of these crosses (\w+), except (.+?), which crosses (\w+)\.', t):
            cast_rule = (m[1].lower(), SOURCE_IDS[m[2]], m[3].lower())
        else:
            named = [n for n in SOURCE_IDS if re.match(re.escape(n) + r'(?: \([^)]*\))?\. ', t)]
            if named:
                cur = out[SOURCE_IDS[named[0]]]
                t = t.split('. ', 1)[1]
                if t.startswith(cur['pools_text'] + ';') or re.match(r'[\w ]+ or [\w ]+; ', t):
                    t = t.split('. ', 1)[1]      # Void repeats its Ability; Pools; setting line: the table has it
                cur['text'].append(t)
            elif cur:
                cur['text'].append(t)
    for s in out.values():
        lead = []
        if s['id'] in FAITH:
            lead.append(faith)
        if s['_needs']:
            lead.append(f"Needs: {s['_needs']}.")
        if s['basic_cast_pool'] is None and cast_rule:
            s['basic_cast_pool'] = cast_rule[2] if s['id'] == cast_rule[1] else cast_rule[0]
        s['text'] = lead + s['text']
        del s['_needs']
    return sorted(out.values(), key=lambda s: s['id'] == 'void')


def main(books, data):
    books, data = Path(books), Path(data)
    load = lambda n: json.loads((data / f'{n}.json').read_text(encoding='utf-8'))
    feats_book = read_blocks(book_file(books, 'Book_of_Feats'))
    powers_book = read_blocks(book_file(books, 'Book_of_Powers'))

    feats = feats_from(feats_book, False) + feats_from(powers_book, True)
    reader = Reader({f['name']: f['id'] for f in feats}, {r['name']: r['id'] for r in load('roles')},
                    {s['name']: s['id'] for s in load('skills')})
    # Where the requirement words are unchanged, keep the data's reading and Domain: they were set by hand
    # (compound requirements, the cross-specialty Feats), and the books do not carry them.
    old = {f['id']: f for f in load('feats')}
    for f in feats:
        was = old.get(f['id'])
        if was and was['prerequisite_text'] == f['prerequisite_text']:
            f['requires'] = was['requires']
            f['domain'] = was['domain']
        else:
            f['requires'] = reader.read(f['prerequisite_text'])
        if was and 'choice' in was:   # what a bonus Feat is taken for (weapon, domain or skill), set by hand
            f['choice'] = was['choice']
        if 'bonus_skills' in f:
            f['bonus_skills'] = [reader.skills[n] for n in f['bonus_skills']]
    seen = set()
    for f in feats:
        if f['id'] in seen:
            sys.exit(f"Two Feats named {f['name']}")
        seen.add(f['id'])
    # Keep the data's order (the app lists Feats in it); a new Feat goes at the end.
    place = {fid: i for i, fid in enumerate(old)}
    feats.sort(key=lambda f: place.get(f['id'], len(place)))
    # …and each Feat's fields in the data's order, so a comparison shows only real changes.
    feats = [{**{k: f[k] for k in old[f['id']] if k in f}, **f} if f['id'] in old else f for f in feats]
    (data / 'feats.json').write_text(json.dumps(feats, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    powers = load('powers')
    powers['spells'] = spells_from(powers_book, {sp['id']: sp for sp in powers['spells']})
    # Physical (everyone) is not in the books' list.
    kept = {s['id']: s for s in powers['sources']}
    new = sources_from(powers_book)
    for s in new:
        s['default_from_focus'] = kept.get(s['id'], {}).get('default_from_focus', [])
    powers['sources'] = [kept['physical'], *new]
    (data / 'powers.json').write_text(json.dumps(powers, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    unread = [f['name'] for f in feats if any('text' in c for c in f['requires'])]
    kinds = {k: sum(1 for f in feats if f['kind'] == k) for k in ('stepped', 'gated')}
    print(f"{len(feats)} Feats {kinds}, {len(powers['spells'])} spells.")
    print(f"{len(unread)} requirements kept as words: {', '.join(unread)}")


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
