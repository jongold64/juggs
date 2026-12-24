"""Import Feats, Specialties and spells from the Lite books into the data files.

    python scripts/import_lite.py "<folder with the books>" <data folder>

The books are still changing, so this can be run again; try it on a copy of data/ and compare by hand. It replaces
data/feats.json, and the "spells" and "sources" lists in data/powers.json. In data/specialties.json it replaces what the books give
(Steps, summary, synergy text, Fallout) and keeps what they do not (bonus skills, category, synergy requirement).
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
KEEP_IDS = {'effort-discipline': 'surge-discipline', 'power-effort-mastery': 'power-surge-mastery'}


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

    def __init__(self, feats, specialties, roles, skills):
        self.feats = feats            # name -> id
        self.specialties = specialties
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
        if m and m[1] in self.specialties:
            return [{'specialty': [self.specialties[m[1]]]}, {'power_level_min': TIERS[m[2]]}]
        if m and m[1] in self.feats:
            return [{'feat': [self.feats[m[1]]]}, {'power_level_min': TIERS[m[2]]}]
        m = re.fullmatch(r'(.+?) Specialty', part)
        if m and m[1] in self.specialties:
            return [{'specialty': [self.specialties[m[1]]]}]
        m = re.fullmatch(r'An? (Combat|Magical|Spiritual|Social) Specialty and an? (Combat|Magical|Spiritual|Social) Specialty', part)
        if m:
            return [{'specialty_category': m[1].lower()}, {'specialty_category': m[2].lower()}]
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
        elif b.text:
            cur['text'] = f"{cur['text']}\n{b.text}".strip()
    return out


CHOOSE = '(choose one when you take it):'


def summary_from(text):
    """'Summary. Bonus Focus Skills: A, B. Synergy: Cond — effect. More.' -> (summary, (condition, effect) or None).

    The Bonus Focus Skills sentence is dropped (specialties.json keeps them as bonus_skills); sentences after the
    Synergy go back on the summary. "Synergy (choose one when you take it): A — x; B — y" lists several options.
    """
    text = text.replace('>=', '≥')
    head, sep, syn = text.partition('Synergy')
    head = re.sub(r'\s*Bonus Focus Skills: [^.]*\.', '', head).strip()
    if not sep:
        return head, None
    syn = syn.strip()
    if syn.startswith(CHOOSE):
        options = [o.split(' — ', 1) for o in syn[len(CHOOSE):].strip().rstrip('.').split('; ')]
        names = [o[0] for o in options]
        cond = f"choose one when you take it: {', '.join(names[:-1])} or {names[-1]}"
        return head, (cond, ' '.join(f'{c}: {e}.' for c, e in options))
    cond, _, effect = syn.lstrip(':').partition('—')
    effect, _, more = effect.strip().partition('. ')
    if more:
        head = f'{head} {more}'
    return head, (cond.strip(), effect.strip())


def specialties_from(blocks):
    """Specialty tables: { name: {steps, summary, synergy_text, fallout} }."""
    out = {}
    cur = None
    for b in blocks:
        if b.kind == 't' and b.rows and ' · ' in b.rows[0][0] and b.rows[1][0].startswith('Novice'):
            name = b.rows[0][0].split(' · ')[0]
            steps = []
            for row in b.rows[1:]:
                m = re.fullmatch(r'(\w+) \(Level (\d+)\)', row[0])
                text, table = split_table_text(row[1])
                steps.append({'tier': m[1], 'level': int(m[2]), 'text': text, 'at_the_table': table})
            role = next((p[:-len(' Role')] for p in b.rows[0][0].split(' · ') if p.endswith(' Role')), None)
            cur = out[name] = {'steps': steps, 'summary': '', 'synergy': None, 'fallout': '', 'role': role}
        elif cur and b.kind == 'p':
            if b.text.startswith('Fallout'):
                cur['fallout'] = b.text.split(':', 1)[1].strip()
                cur = None
            elif b.text:
                cur['summary'], cur['synergy'] = summary_from(b.text)
    return out


def spells_from(blocks):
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
            cur = {'id': slug(b.text), 'name': b.text, 'sources_text': '', 'effect_text': '', 'reskin': '', 'steps': []}
            out.append(cur)
        elif cur and b.kind == 't':
            for row in b.rows[1:]:
                reach, targets, duration = [x.strip() for x in row[1].split(' · ', 2)]
                cur['steps'].append({'pl': int(row[0]), 'reach': reach, 'targets': targets,
                                     'duration': duration, 'text': row[2]})
        elif cur and b.text and not cur['sources_text']:
            # "Sources · Effect type · Reskin: words"; spells with no Effect type skip the middle part.
            parts = [x.strip() for x in b.text.split(' · ')]
            for p in parts:
                if p.startswith('Reskin:'):
                    cur['reskin'] = p[len('Reskin:'):].strip()
            before = [p for p in parts if not p.startswith('Reskin:')]
            cur['sources_text'] = before[0]
            cur['effect_text'] = before[1] if len(before) > 1 else ''
    return out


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
    specialties = load('specialties')
    roles = {r['name']: r['id'] for r in load('roles')}
    reader = Reader({f['name']: f['id'] for f in feats}, {s['name']: s['id'] for s in specialties},
                    {r['name']: r['id'] for r in load('roles')}, {s['name']: s['id'] for s in load('skills')})
    for f in feats:
        f['requires'] = reader.read(f['prerequisite_text'])
    seen = set()
    for f in feats:
        if f['id'] in seen:
            sys.exit(f"Two Feats named {f['name']}")
        seen.add(f['id'])
    (data / 'feats.json').write_text(json.dumps(feats, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    found = {**specialties_from(feats_book), **specialties_from(powers_book)}
    for s in specialties:
        got = found.get(s['name'])
        if not got:
            sys.exit(f"Specialty {s['name']} is not in the books")
        s['steps'] = got['steps']
        s['summary'] = got['summary']
        s['fallout'] = got['fallout']
        if got['role']:
            s['role'] = roles[got['role']]
        # Synergies were folded into the Heroic Step (2026-12-21); a Synergy back in the books comes back here.
        s['synergy'] = ({**(s.get('synergy') or {}), 'condition_text': got['synergy'][0], 'effect': got['synergy'][1]}
                        if got['synergy'] else None)
        s.pop('abilities', None)
    (data / 'specialties.json').write_text(json.dumps(specialties, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    powers = load('powers')
    powers['spells'] = spells_from(powers_book)
    # Physical (everyone) is not in the books' list.
    kept = {s['id']: s for s in powers['sources']}
    new = sources_from(powers_book)
    for s in new:
        s['default_from_focus'] = kept.get(s['id'], {}).get('default_from_focus', [])
    powers['sources'] = [kept['physical'], *new]
    (data / 'powers.json').write_text(json.dumps(powers, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    unread = [f['name'] for f in feats if any('text' in c for c in f['requires'])]
    kinds = {k: sum(1 for f in feats if f['kind'] == k) for k in ('stepped', 'gated')}
    print(f"{len(feats)} Feats {kinds}, {len(specialties)} Specialties, {len(powers['spells'])} spells.")
    print(f"{len(unread)} requirements kept as words: {', '.join(unread)}")


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
