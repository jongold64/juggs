# Boons & Banes Character Builder

A character builder for Boons & Banes: A Universal TTRPG (formerly JUGGS). Plain HTML, CSS and JavaScript: no
installation beyond Python, which serves the files.

## Use it

Online: **https://jongold64.github.io/juggs/** (rules checks: https://jongold64.github.io/juggs/tests.html).
It updates a minute or two after each push to `main`.

To run it on your own computer instead, from this folder:

```
python -m http.server 8000
```

Then open http://localhost:8000/ in a browser. Rules checks: http://localhost:8000/tests.html

## What it does

- **Character**: campaign Genres, level, name and concept (with ideas for each Role), Aptitude, Origin, the
  20 Build Points, Primary Domain and governing Ability, starting Role (with its Suggested Build), a free Specialty,
  Signature Effects, Power Sources, Wealth and Reputation.
- **Skills**: the 6 Focus Skills plus Aptitude and Specialty bonus skills, and every skill's rank, cap and total.
- **Roles & Feats**: Role Steps, Specialties and Feats (Stepped and Gated), each shown by tier.
- **Advancement**: level by level — skill points, Ability increases, Role advancement and Feats, with
  requirements checked (✓ met, ✗ not met, ? written in words, check by hand).
- **Powers**: Making a Power (Power Level 1 plus upgrades), the 109 stepped spells with this character's Mana, and the
  Power Sources.
- **Sheet**: the two-page character sheet. Pool boxes, trackers and conditions can be marked during play, and
  rolled values have a d20 button. Print prints the sheet.

Characters are saved in the browser. Export and Import move one between devices as a .json file.

## Rules data

`data/*.json` holds the rules, drafted from the rulebooks in `source/` and edited directly since. The author's
rulings on conflicts between the rulebooks are in `docs/DECISIONS.md`. Check the data after editing:

```
python scripts/validate.py data
```
