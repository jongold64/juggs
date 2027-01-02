# JUGGS Builder — Rules Decisions

The rules documents in `source/` disagree with each other in places. This file records how each conflict was
settled by the author (Jon). The builder and its data follow this file. When a new conflict turns up, ask the
author and add the answer here; do not guess.

Last updated: 2026-12-20.

## Lite rules (2026-10-31)

The builder follows the WIP Lite books. Rulings below that they replaced have been rewritten here. The rules have only
been simulated, not played, so most of these numbers live in `data/core.json` and are easy to change.

Asked of the author while updating the builder:

- **Deflect tier bonus**: +2 per tier (+0, +2, +4, +6, +8), including social Deflect.
- **Boon**: as the Lite book. Momentum is a Boon Menu pick, until the end of your next turn; one choice at Novice.
- **Power Sources**: Physical, the Book of Powers' 13, and **Void**. Element is absorbed (old saves: Nature / Primal). Old
  saves: Weird becomes Weird Science.
- **Level Discount**: Casters **and Channelers**. The Lite Channeler Role does not say so; the builder adds it to
  Step 1 and `core.json` `level_discount.roles` holds the list.
- **Armor Agility penalty**: applies to Agility rolls and no longer lowers Body Deflect.
- **Specialty bonus Focus Skills**: kept, on every Specialty held, although the Book of Feats entries omit them.
- **Fallout**: as printed. Casters at Surge 5+; Specialty Fallout and Weird Fallout at Surge 3+. One caster ladder
  (decided 2026-11-01): Major (5, +3 boxes), Severe (6, +4 and one Condition), Catastrophic (7, +5 and two Conditions),
  reducing a step at a time to none. Voidtouched crosses 2 extra Mana boxes on a Natural 1 on any Cast.
- **Basic Cast**: free for a practitioner, anyone whose Attack Ability plus Cast or Channel skill totals 3 or more
  (author's change; a Focus Skill always qualifies). A lower total costs 1 Mana minimum. Cantrips use the same test.
  Both books now say this. Caster Step 1's "Cantrips free (Cast 2+)" is left as written, since Cast 2+ always qualifies.

Builder choices for old saves and reference (the author did not object):

- A second Specialty in an old save takes the first open Feat slot; with none open it stays, with a warning.
- A Gated Feat below Level 11 in an old save stays, with a warning.
- The seven supernatural conditions stay as GM reference on Quick Rules, off the sheet.
- Armor Wealth ceilings carry over by DR: Light Tier 2, Medium 3, Heavy 5, Powered or Masterwork 6, Legendary 7.
- `js/migrate.js` holds every old id and where it went. Feats, Specialties, spells and Sources come from the books
  through `scripts/import_lite.py`, which can be run again when the text changes.

Book text the builder does not follow, for the author to fix:

- Chapter 1's "What Overage Does" still says an Effect becomes mechanical at Surge 2. The Effect Ladder wins.
- Knowledge still says "two additional languages per BP". Everyone gets 2 extra languages.
- Creation Step 3 still says Willpower for Mind Deflect and Initiative = primary Attack Ability.

The afflictions data is not shown in the app; it now includes the Doom Affliction (added 2026-11-01). Vehicles keep their
design, with Pilot and Tactics station rolls moved to Operate and Analyze. Gunners roll Combat (Ranged) (decided
2026-11-01).

## Sources

- The WIP books (with the second trim applied) win every conflict: `JUGGS_Player_Book_Lite.docx`, `JUGGS_Book_of_Feats.docx`,
  `JUGGS_Book_of_Powers.docx`, with their decisions files. After them: `source/JUGGS_Player_Book.docx`,
  `JUGGS_SRD_Updated.html`, then the dedicated books (`JUGGS_Items.docx`, `JUGGS_Vehicles.docx`,
  `JUGGS_Book_of_Genres.docx`), then older documents.
- `source/Downloaded/` and the world books (ALT.Earth, Pantara) are out of scope for version 1, except the
  Combat Maneuvers list (see below).
- The data files are drafted once from the Player Book by `scripts/draft_data.py`, then edited directly.
  `scripts/validate.py` checks them.

## Terminology

- Use **Genre** wherever the books say *Overlay*. Magic, Psionics, Weird Magic and Horror are Genres a campaign
  switches on, like Fantasy or Cyberpunk. A Role that requires the "Magic Overlay" requires the Magic Genre.
- Pool bands are **Healthy, Hurt, Injured, Broken**.

## Character creation

- The 20 Build Points go only to the nine Ability Scores (minimum 1, maximum 4 at creation; Aptitude bonuses can
  push a Score to 5).
- The player then picks **6 Focus Skills** (rank 2). Every other skill starts at rank 1.
- **Aptitude and Specialty bonus skills are extra Focus Skills**, on top of the 6, and use the Focus cap. If one
  overlaps a Focus Skill already chosen, +1 to any other skill instead.
- **Origins give no Focus Skills.** The Standard Origin's trait is **Adaptable** (decided 2026-11-02): +1 rank in any two
  skills at creation, under the normal caps; once per session, treat any one Skill as a Focus Skill for a single roll.
- **Origins**: the Player Book's 25, which change no Ability Scores. (The SRD's 26 with +1/−1 is wrong, and so is
  Creation Step 1's "apply its Ability bonus".)
- **Street Survivor** stays as both an Aptitude and an Origin for now.
- Every character gets **2 additional languages** at creation. The "two languages per BP" wording is removed.
- **Starting Wealth** is Tier 3 Struggling, unless the Aptitude sets a tier (Player Book Ch 9 Aptitude defaults).
  Trained by Nature and Temple Trained have no Ch 9 default, so they start at Struggling.
  The "move one tier for 1 BP" option is dropped (it may return as a Feat).
- The **governing Ability** can be any of the nine Ability Scores, and its Domain is your **Primary Domain** (2026-12-28).
- **Presets**: the Suggested Builds only (one per Role).

## Advancement

- **Skills** (Player Book Ch 7): from Level 2, 6 skill points per level, each to a different skill. Level 1 gets
  none (its skills come from creation), so 114 points across twenty levels.
  Caps by tier — Focus Skills 3 / 4 / 5 / 6 / 7, other skills 2 / 3 / 4 / 5 / 6.
- **Specialties** are Stepped: their Abilities arrive at Levels 1, 5, 9, 13, 17. The first is free; any further one
  uses a Feat slot and gives its 2 bonus Focus Skills from that level.
- ~~Domain Mastery~~ is **gone** (2026-12-28). From Veteran, the other two Scores in the governing Ability's Domain
  (your Primary Domain) cap at 6.
- **Feats** are **Stepped** (a Level 1 version that grows at 5, 9, 13, 17; requirements apply only when taken) or
  **Gated** (no Steps, a requirement, available from Level 11). Ranks A–D are gone.
- **Feat slots**: Levels 1, 3, 7, 11, 15, 17, 19.
- **Level 17 Capstone**: one free Gated Feat, ignoring its requirements other than tier, and a scene-level capability
  defined with the GM. It is on top of the Level 17 Feat slot.
- **Roles**: five Steps by tier, as Stepped Feats (see Second trim).

## Combat and defenses

- **Initiative**: d20 + the primary Domain's Deflect Ability. The builder also offers Pick Your Place and Roll and
  Swap.
- **Deflect** = 10 + the Domain's Deflect Ability (Agility, Acuity, Serenity) + the tier bonus. (Creation Step 3's
  "Willpower for Mind" is wrong.) Armor does not raise it.
- **Hit Cap**: one hit crosses at most 5 + tier number boxes (6 to 10), after armor. Each Surge box raises it for that
  hit. Healing has no cap. Minions ignore it.
- The sheet shows all defenses (three Deflects, Defend, Initiative) with a roll button on the ones that are rolled.
- **Surge maximum** is set by tier: 3 / 4 / 5 / 6 / 7 (not by the governing Ability).
- **Effects**: 14 types plus Healing, on one Effect Ladder paid in boxes (1, 2, 3, 4–5). Surge only adds to the roll.
  The Offensive Signature's 1-box rung is free on a Surge 2+ hit, by choice. Non-Signature type: −1 to the roll.
  Supplemental Effects are gone (old saves: Gravity to Force, Concussive to Sonic, Nature to Earth; others cleared).
- **Conditions**: 15 negative (Burning, Bleeding and Poisoned count as one) and 4 positive.

## Boons and Banes

- **Boon**: choose from the Boon Menu (Momentum, Recovery, Tempo from Seasoned, Clarity, Guard, Grace): one choice at
  Novice and Seasoned, two at Veteran and Heroic, three at Legendary, never the same twice.
- **Bane**: −2 to all rolls until the end of your next turn at every tier. From Seasoned the GM also picks from the
  Bane Menu (Complication, Left Open, Spent, Shaken, Exposed): one, two, two, three. A Natural 1 is no Bane while your Boon is active.

## Pools

- Pools start at 15 boxes: Healthy 1–5, Hurt 6–10, Injured 11–14, Broken 15.
- Extra boxes are added to **Healthy, then Hurt, then Injured**, repeating in that order. **Broken is always the
  last box.**

  | Pool size | Healthy | Hurt | Injured | Broken |
  |---|---|---|---|---|
  | 15 | 1–5 | 6–10 | 11–14 | 15 |
  | 16 | 1–6 | 7–11 | 12–15 | 16 |
  | 17 | 1–6 | 7–12 | 13–16 | 17 |
  | 18 | 1–6 | 7–12 | 13–17 | 18 |
  | 19 | 1–7 | 8–13 | 14–18 | 19 |
  | 20 | 1–7 | 8–14 | 15–19 | 20 |

- Band penalties (Hurt −1, Injured −2) apply **only to rolls in that pool's Domain**.
- **Pool Transfer**: once per encounter, a free action, from **any pool to any other**, at **2 boxes spent to restore
  1**, up to 5 restored.
- **Surge**: +1 to the roll and +1 Hit Cap per box, up to 3 / 4 / 5 / 6 / 7 by tier. **Big Surge** (3+): on a hit the
  target can only Deflect; a natural 1 crosses the same boxes again.
- **Effects**: pay from the pool the book's "Effect types by pool" table allows (Stamina for weapons, Mana for Powers,
  Resolve for Spirit and social actions).
- **Defender Step 2** ("Broken threshold +1") adds 1 box to **Healthy**.
- **Legendary Endurance** ("Broken at box 17, +2 max") adds 2 boxes at the **end of Injured**, moving Broken two
  boxes.

## Costs

- **Basic Attack, Basic Cast and Basic Press are free** — no pool is spent, the same as swinging a sword.
- Anything added (a Maneuver, a Signature or other Effect, Surge, a built Power) costs pool boxes, **minimum 1**.
- **Spell (Power) cost**: Mana = Power Level. Casters and Channelers subtract Character Level ÷ 6, rounded down,
  minimum 1. Surge and Effect boxes are never discounted.
- **Maneuvers** use the tier Mastery Floor: Seasoned makes 1-cost Maneuvers free, Veteran 2-cost, Heroic 3-cost,
  Legendary all.
- **Surge** is not reduced by the Mastery Floor. Surge Discipline is the only Surge discount.
- These stay **free** as written exceptions: Mastery Floor free Maneuvers, Caster Steps 4–5,
  Invoker's Total Output, Conduit's Overflow Conduit.

## Skills

- **24 universal skills.** Pilot → Operate, Language → Knowledge, Tactics → Analyze, Inspire → Lead, Resist →
  Concentrate. Legerdemain stays. Skill Mastery (lower DCs by rank) is gone.
- **Abjure is not a skill.** It is an ability available at a certain level. Until the text is rewritten, references
  to Abjure as a skill use **Channel** instead and are flagged for rewrite: the Abjurer's Authority prerequisite, the
  Channeler Suggested Build's Focus Skills, and the Book of Genres Magic skill list.
- **First Aid** is part of **Survive**, not a separate skill.
- **Heal is an action, not a skill.** Mundane healing uses Survive; magical healing uses Channel (old saves: Heal
  becomes Channel). Channel is available only when the Magic Genre is switched on.
- **Renames**: Specialties Skirmisher → Sharpshooter, Shaper → Weaver, Empath → Martyr, Infiltrator → Chameleon;
  Aptitudes Duelist → Weapon Master, Polymath → Jack-of-All-Trades (its Signature is once per encounter). Roles keep
  their names.
- **Shoot** (Modern and related Genres) is a **Body** skill.

## Power Sources

- **Physical** is the Power Source every character has.
- The others are the Book of Powers' 13 (Arcane, Divine, Innate, Psionic, Spirit / Shamanic, Weird Science, then the
  expansions Alchemical, Blood Magic, Chi / Ki, Cybernetic, Demonic / Pact-Bound, Nature / Primal, Runic / Inscription)
  plus **Void**, its own Source (rules under Second trim).
- Defaults from Focus Skills: **Cast → Arcane**, **Channel → Spirit**.

## Powers

- Casting is freeform: the character's list is a shortcut, not spells known. The point-budget Spell Builder, Focus Item,
  Entity Blessing, point-priced Summons and the supplemental Effects are gone.
- **Making a Power**: start at PL 1, +1 per upgrade (Reach, Targets, Duration, Impact, Force), maximum 5. Casters may use
  up to Character Level + 1. On a hit: overage or Power Level, whichever is higher, up to the Hit Cap.
- **109 spells** with five Steps each; a Step's Power Level is its cost, and any unlocked Step can be cast.
- Old saves: example Powers become the matching spell; built Powers map to the upgrades, and what they cannot hold goes
  in their notes.

## Weird Magic

- The Weird Table is rolled on a **d20** with ranged results (Book of Genres version). Weird Role references to
  results by number (1 Backlash, 4 Drain, 8 Revelation) mean the named results.
- Weird results add to **Tainted**, a setting track of its own on Corruption's scale (changed 2027-01-02, see
  Settings replace Overlays and Genres; before, they added to Corruption).
- **Weird Fallout replaces normal Fallout**: on a Weird Magic cast, a natural 1 while Surging 3+ uses the Weird
  Fallout table instead of the Surge table's Fallout.
- The Weird Table shows for every character when the Weird Magic Genre is on (not only Weird Role or Weird source).

## Gear and items

- **Items stack with weapon quality.**
- Item **Ratings** can be any number from 1 to 5, and values match the Rating: an Enhancement gives +Rating
  (+1 to +5), a Ward gives DR equal to its Rating (DR 1 to 5), a Reservoir holds Rating charges at PL Rating.
- Armor and shield tables come from the SRD (the Player Book's armor section stops after "Light").
- How the builder uses gear (interim — see Open):
  - Weapon attack = Strength (melee) or Agility (ranged) + Combat (Melee / Ranged) rank + quality
    bonus + Enhancements. Basic Cast with an implement = Intellect or Belief + Cast (Attack) or Channel +
    implement quality.
  - An Enhancement names a roll: Attack, Defend, Deflect, or one skill — or an Ability Score, where it **adds to the
    Score itself** (so it counts for every roll with that Score; the advancement caps apply to
    the Score without items). The highest Enhancement per target counts.
  - **Ward items stack** with armor and shield DR.
  - **Legendary** quality is available from Wealth Tier 7 (Very Wealthy), per the Gear Quality list.
  - **Armor is one of five types**: Light DR 1, Medium DR 2 (Agility −1), Heavy DR 3 (Agility −2), Powered or Masterwork
    DR 4, Legendary DR 5. The penalty applies to Agility rolls. Shields add DR with no penalty. The Ascetic gets no
    benefit and no penalty from armor. The SRD's named armors are kept as examples only.
  - DR = armor + shield + Defender (+1, +2 from Step 4) + Ward items, all counting. **DR comes off Stamina damage**,
    before the Hit Cap. It does not add to Defend or Deflect.
  - Gear above the Wealth ceiling (the Player Book's Gear Quality list) is allowed with a warning.

## Vehicles (structure)

- A **Motorcycle** has 7 Structure boxes: Healthy 2, Hurt 2, Injured 2, Broken 1.
- The rest of the vehicle design was settled on 2026-11-18 (see **Vehicles** below): sizes Light to Capital, Systems as pools.
- Ward alternatives to DR keep their Items-book Ratings: halve one Effect type (1+), immunity to one Condition (3+),
  immunity to one Effect type (5).

## Combat Maneuvers

- Include the older list (from `source/Downloaded/JUGGS_SRD_2.html`) for now, minus duplicates.
- **Shove** stays (physical). The Maneuver called **Press** is dropped — Press is the social attack.
- **Counter** stays for now, although it overlaps the Duelist's Riposte.

## Vehicles

- Vehicles have their own tab (added 2026-11-18) and print on page 3 of the sheet.
- The Gunner station rolls **Agility + Combat (Ranged)**.
- **Vehicle Deflect (decided 2026-11-18):** 10 + the pilot's Acuity + the pilot's tier bonus + Handling. Evade adds +2.
- **Hit Cap on vehicle hits (decided 2026-11-18):** the gunner's Hit Cap (5 + tier) limits the overage first, then the Scale
  Rule doubles or halves it, then Armor comes off.
- **Builder (decided 2026-11-18):** add a Vehicles tab (catalog filtered by Genre; the chosen vehicle prints on the sheet).
- **Size categories (2026-11-18):** to be redesigned. Keep the Healthy / Hurt / Injured / Broken bands, but redefine the
  sizes and what each can do. Frame x 5 Structure is retired with them.
- **Systems as pools (decided 2026-11-18):** a vehicle is built from Systems (Hull, Drive, Controls, Power, Weapons, Sensors,
  Shields, Comms, Life Support, Cargo). Each has a Rating (what it does: Hull = Armor, Drive = Speed, Controls = Handling
  minus a size penalty, Weapon = attack bonus) and its own track in Healthy / Hurt / Injured / Broken bands. Hurt -1, Injured
  -2 to rolls that use that System; Broken = offline. Hull boxes by size (Light 7, Medium 10, Heavy 15, Massive 20; Capital
  uses Sections); Power has Rating x 2 + 3 boxes; every other System has Rating + 3. Power is the vehicle's Mana: Effort and
  weapon strain are paid from it, and it replaces Heat (unmarks 2 boxes in a round with no firing or full Speed). Vehicles
  with no Power pay Effort from Hull. The earlier per-vehicle capabilities list stays as each vehicle's capabilities.
- **System hit table (decided 2026-11-18):** d20, keeping the single-d20 mechanic. When a hit crosses 3+ boxes, roll d20 and that
  System takes the boxes: 1-3 Drive, 4-8 a Weapon (attacker picks), 9-13 Hull, 14-15 Controls and the crew area is Breached,
  16-18 Power, 19 another System (attacker picks), 20 any System (attacker picks). A missing System sends the boxes to Hull.
- **Catalog approved (2026-11-18)** as drafted, with three rulings: every weapon that draws on Power (every energy weapon,
  and every mech weapon) has a strain cost (Starfighter Twin Lasers 1, Corvette Turbolasers 2); anything with an engine has
  Power equal to its size step (named Engine), so only muscle, wind and oar vehicles pay Effort from Hull; the Siege Mech's
  Siege Cannon is strain 3. Handling changes stand: River Barge -1, Siege Tower -2, Escape Pod 0, Bunker Crawler -2.

## Second trim

- **Chase Boons (decided 2026-11-02).** In a chase: Momentum also turns a tie into a win; Recovery unmarks 1 Stamina box or ignores
  the next hazard; Keen Eye reveals the next obstacle or hazard with +2 against it; Grace can carry an ally in your zone along;
  Reset lets you declare your Chase Tactic after the opponent next round.
- **Chase Tactics (decided 2026-11-02).** A chase's Callings are now Chase Tactics: Attack, Influence and Speed. The Influence Tactic
  (once Press) rolls the approach's Attack Ability + a social skill (Persuade, Deceive, Intimidate or Lead), as in social conflict.
- **Luck Roll (decided 2026-11-02).** Luck is no longer a skill (23 universal skills). When fate alone decides, the GM may call a
  Luck Roll: d20 + Serenity, no skill; players can't call one. The character sheet shows the Luck bonus on the Defenses card, by DR.
- **Origin Notes merged (decided 2026-11-02).** Each Origin's one-line description now sits under its name in the main Origin table;
  the separate Origin Notes table is gone.
- **Healer Archetypes (decided 2026-11-02).** Cleric (Channeler, Martyr, Celebrant, Divine, Unshakeable Faith, Healing, Magic Genre),
  Spirit Healer (Channeler, Anchor, Shaman Background, Spirit, Steady Presence, Healing, Magic Genre), Field Medic (Medic, Martyr, Healer, Rapid Recovery)
  and Combat Medic (Medic, Guardian, Soldier, Second Wind, Knockdown).
- **New Archetypes (decided 2026-11-02).** Fighter (Warrior, Guardian, Soldier, Weapon Specialist, Knockdown), Paladin (Defender,
  Warden, Celebrant, Divine, Channel Access, Radiant, Magic Genre), Rogue (Scout, Duelist, Criminal, Shadow Step, Feint) and Ranger
  (Scout, Sharpshooter, Trained by Nature, Steady Aim, Aimed Shot). An Archetype's Signature may be an Effect or a Maneuver.
- **Signature Maneuver (decided 2026-11-02).** Each character picks one Signature, an Effect or a Combat Maneuver. A Signature
  Maneuver is added free on a Surge 2+ hit (no Stamina, no extra roll; its own requirement applies), and no one can use it on you
  while you can act. Bosses stand up from Prone for free at the start of their turn. Expanded Signature may add a Maneuver (it works
  from Seasoned on). The Combat Maneuvers list is now printed in the Book of Feats.
- **One Signature Effect (decided 2026-11-02).** The optional Defensive / Utility Signature is cut. Expanded Signature, whose Novice Step
  already removes the -1 for one extra type, moves from the Book of Powers to the Book of Feats as a Universal Stepped Feat.
- **Signature DR (decided 2026-11-02).** Each Signature Effect type a character has gives DR equal to the tier number (1 to 5) against
  damage of that type, including its Condition's damage over time (Burning for Fire). It adds to armor DR.
  A Healing Signature gives this DR against Void and Necrotic damage instead (decided 2026-11-02). Void ignores armor DR but
  not Signature DR; Necrotic's Drained still applies.
- **Cantrips (decided 2026-11-02).** One definition, in the Book of Powers: PL 1 on one target or yourself, free for a practitioner
  (others pay normal Mana), no Surge. Attacks, heals and Conditions are Touch or Close and cross at least 1 box on a hit; utility tricks
  reach Near, and one that only senses may cover an area. Caster Role Step 1 drops "Cantrips free (Cast 2+)" (every Caster is already
  a practitioner).
- **Reputation stays out of combat (decided 2026-11-02).** It no longer adds to Initiative and has no combat effect; it remains a social rule.
- **Upper Hand (decided 2026-11-02).** Ties favor heroes on every opposed roll between a hero and an enemy: no boxes are crossed,
  but the hero gets the Upper Hand and the enemy takes -2 on its next roll. Rolls against a fixed DC are not opposed rolls.
- **Initiative variants (decided 2026-11-02, replaces parts of the next two entries).** The alternatives are called Variants, not Methods.
  Initiative Feats apply to the normal roll and to Sides, not to Pick Your Place (no claiming 30). Seize the Moment is used only when the
  scene calls for it, not every round.
- **Enemy Initiative (decided 2026-11-02, replaces "Deflect - 10" for Sides).** Minions, Rivals and Antagonists don't roll: they act
  at a fixed Initiative of Deflect - tier bonus, shown in a new Initiative column on the NPC table. A Boss rolls d20 + (Deflect - 10 -
  tier bonus). In Sides, the enemies use their best Initiative, or a Boss's roll.
- **Initiative ties and Seize the Moment (decided 2026-11-02).** Initiative ties between a hero and an enemy go to the hero. In Sides the GM
  adds the highest enemy's Deflect - 10 (replacing the tier bonus). Seize the Moment works with any method and puts the hero ahead of
  every enemy, even one that rolled higher. Under Pick Your Place, a hero with a Feat that adds to Initiative may claim 30 first.
  Standing rule still to word: ties between a hero and an enemy favor the hero on every opposed roll (what a won tie gives is open).
- **Initiative methods (decided 2026-11-02).** Roll and Swap is cut. Pick Your Place gains Seize the Moment: each round the table may agree
  one hero goes first, the rest follow in picked order from the top; the hero stays first while keeping the drama or a buff going.
  Heroes only. New method, Sides: the highest hero Initiative against the GM's d20 + the party's tier bonus; the winning side takes
  all its turns first, in any order; ties go to the heroes.
- **Stepped Feat Steps add up (decided 2026-11-02).** Each Step adds to the ones before it, unless it says "instead."
- **Pool Transfer becomes a Feat (decided 2026-11-02).** No longer a rule for everyone. A Universal Stepped Feat: once per encounter, on
  your turn, move any number of marked boxes one for one between pools, never marking a last box. Seasoned: also right after taking
  damage. Veteran: also clears one Condition of the unmarked pool's Domain. Heroic: twice per encounter. Legendary: may mark a last box.
- **Genre skills (decided 2026-11-01).** Raised with skill points under the same tier caps as other skills, not XP.
- **Combined Attack cut (decided 2026-11-01).** Extra Actions can no longer be spent on one attack, so its Effect, Maneuver,
  Pierce and Corner options are gone too. In simulation, two plain attacks out-damaged it even with no Hit Cap.
- **Material moved (decided 2026-11-01).** Afflictions are in the GM Guide; Investigation stays in the Player Book for players; Period Equipment and Tech Levels are in
  the Book of Genres. The Player Book keeps short pointers.
- **Wealth (decided 2026-11-01).** No BP cost: with GM approval a character may start one tier above or below their default. Cash on
  Hand = Wealth Tier × the multiplier. Chit conversion: one purchase covers as many lower-tier purchases as its multiplier
  divided by theirs.
- **Caster Step 2 is Shaped Casting (decided 2026-11-01).** Once per scene, add one upgrade to a Power without raising its Mana
  cost; its Level still rises, to at most 5. The general limit (Character Level + 1, maximum 5) stays.
- **Boon Tokens are gone (decided 2026-11-01).** A Natural 1 while one of your Boons is still active (until the end of your next
  turn after the Boon) is no Bane, only a roll of 1. Big Surge backlash and Fallout still apply.
- **New Warrior Steps (decided 2026-11-01).** Step 2 Battle-Hardened: a Natural 1 on an attack draws no Bane Menu pick, only the
  −2. Step 4 Relentless: once per round, 2 free Surge boxes on one attack, counting as Surge 2 for the Signature Effect. Step 5
  Unstoppable: once per round, after a hit, one Basic Attack at no Action cost.
- **Player Book cleanup (2026-11-01).** Repeated sections removed; the Opening Bane is now Left Open and the Press option of
  Combined Attack is now Corner, so no two rules share a name. Social Deflect uses the tier bonus everywhere, not Reputation.
- **Heal unmarks the overage (decided 2026-11-01).** Overage or Power Level, whichever is higher, with no cap. The
  fixed-amount Healing chart is gone. Cost is the Power's cost, less any Level Discount, minimum 1. Doom's "one rung
  lower" became "unmarks 2 fewer boxes".
- **Confused (decided 2026-11-01).** A Power result, defined under the Confuse Power: at the start of its turn the target
  rolls Willpower against DC 12 or the DC the Power lists; on a failure it loses its Actions this turn, and can still Deflect.
- **Encounter Points (decided 2026-11-01).** The GM Guide now sizes fights by points: each hero is 10, opponents have
  points by tier, and enemy ÷ party sets the difficulty (0.75 to 1 is the challenging fight). A Boss is 65 at Novice, 55
  at Seasoned and 50 above, counting its Phase 2, Specials and Signature Move. A party with no healer counts the fight
  as one band harder. It is a GM tool, so the builder does not use it.
- **Four new Boons (decided 2026-11-01).** Opening, the next ally to attack the same target this round gets +2; Break
  Through, this hit ignores armor DR, once per round; Reset, regain one spent Reaction, once per round; Keen Eye, one true answer
  from the GM. Chase versions are in the Player Book.
- **Tempo is once per round (decided 2026-11-01).** A Boon's extra Action can no longer chain into more.
- **NPC numbers are built for six heroes (decided 2026-11-01).** Antagonist and Boss Boxes and Actions are 1.5 times the
  old four-hero numbers; Rivals and Minions are unchanged, with about one Rival per hero. For four heroes, use
  two-thirds, rounding Actions up. The NPC table is in the books, not the builder.
- **Pools stay 15/15/15 (decided 2026-11-01).** Unequal pools by Domain (20/15/10) were simulated and turned down.
- **No Guard stays (decided 2026-10-31).** The Cheat Code from the One Page sheets is now in the Lite Player Book: at
  Seasoned tier and above, twice per encounter on your turn, mark 1 box from the pool you are using and trade one
  Reaction for one extra Action this round. Deflect still protects you. (An unlimited, free version was simulated
  first and was far too strong.) It was not in the builder and adds nothing to it.
- **Roles trim (decided and applied 2026-10-31).** Nine Roles: Warrior, Defender,
  Scout, Speaker, Expert (a widened Artificer: building, deduction, adaptability), Medic (moved out of the supernatural
  group), Ascetic, Caster, Channeler. The other Roles become optional Archetypes: a core Role with a Specialty, Aptitude
  or Genre. The Expert Role replaces Artificer, Investigator and Polymath. Four Roles keep their Steps as Stepped Feats: Battle Fury, Marked
  Prey, Net Diver, Weird Touched. The Mastery Feat Berserker is now Frenzy; Berserker's Threshold keeps its "At the table" version;
  hurt Attack bonuses do not stack.
- **Roles become Stepped (applied 2026-10-31).** Each Role works like a Specialty: the first is free at
  creation, its five Abilities arrive at Levels 1, 5, 9, 13, 17, and a further Role uses a Feat slot, starting at the
  character's current tier. Tier changes no longer offer a Role choice, and the multiclass rule goes. Feat requirements
  change from "Role Step 3" to "Role at Veteran tier".
- **Specialties and Feats stay separate (applied 2026-10-31).** No Talents. One rule is added: "Your free
  Specialty may instead be a second Stepped Feat."
- **Aptitudes become Backgrounds (applied 2026-10-31).** A rename only; how they work does not change.
  The builder keeps its saved field name, so old saves still load.
- **Chase Boons use the Boon Menu (applied 2026-10-31).** Momentum, +2 to all rolls until the end of your
  next turn; Recovery, unmark 1 box; Tempo (Seasoned+), move two bands this round; Clarity, clear a Condition or shake off a
  Complication; Guard, +2 against the next hazard or Attack Tactic; Grace, give one to an ally in the chase. Legendary only:
  End the Chase, the quarry vanishes (distance resets to Far) or the pursuer cuts them off (distance jumps to Close). The
  cumulative tier list goes.
- **Supernatural conditions move to the GM Guide Lite (applied 2026-10-31).** The Player Book
  lists 15 + 4. The builder already keeps the seven off the sheet, as GM reference on Quick Rules.
- **Abjure stays an action, not a skill (applied 2026-10-31).** Available from Seasoned tier to a Channeler (spiritual
  ones included), or to anyone with Belief 3+ and 1 point in Channel. The roll is unchanged: Belief vs the entity's Morale.
  - **Channeler**: 2 Resolve at Seasoned, 1 at Veteran, 0 once per scene at Heroic. It can be repeated in a scene, at a
    cumulative -1 to the roll for each earlier use that scene. On 5+ overage the entity gains Removed (Spirit).
  - **Others**: 2 Resolve, once per scene. Success makes the entity Frightened; 5+ overage does nothing more.
  - **Abjurer's Authority** gives others Removed (Spirit) on 5+ overage and works from Seasoned. Its 1 fewer Resolve stays,
    and they remain limited to once per scene.
  - Channeler Step 1 loses its Abjure cost, Legendary is unchanged, and Rule 3 and the Holy Relic need rewording.
- **Spent does not stack with backlash (applied 2026-10-31).** "Spent doesn't repeat boxes already crossed by
  backlash." It still charges Surges of 1 or 2 boxes, and Effect boxes on the same roll.
- **Seven Feat slots stay** (decided 2026-10-31), at Levels 1, 3, 7, 11, 15, 17, 19, so players can take something outside a
  narrow build. Specialties and Roles growing free does leave characters stronger; watch that in play.
- **Deafened stays its own condition** (decided 2026-10-31). No change needed.
- **Element and Void (applied 2026-10-31).** Element is absorbed into the expansion Sources; the closest is
  Nature / Primal, which is the proposed home for old saves. Void stays as its own Source: negative energy, from Space or
  "the Old Ones". Its rules:
  - Ability Intellect or Willpower; pools Mana / Stamina; Basic Cast crosses Stamina. Origin chosen at creation: Space
    (impersonal) or the Old Ones (may notice you). No visible components. Learned from forbidden texts or contact.
  - The Void Effect never takes the -1 for being non-Signature.
  - **Corruption**: a Void-source caster gains Corruption +1 automatically on a Bane (natural 1) when using Void power,
    with no check. Other Sources keep the book's Void Effect check (Arcane DC 14, Divine DC 12, Innate and Spirit exempt).
  - **Opposition**: Divine Powers (positive energy) and Nature / Primal Earth Effects count as 1 Power Level higher
    against Void-sourced targets. Positive Energy is not a separate Effect. Void casters can be Abjured.
    It applies only to Powers aimed at the target, costs no extra Mana, and can reach PL 6. Void-sourced means the Void
    Source for player characters and the GM's call for NPCs. Banish's Step text needs a line saying so.
  - **Demonic is separate**: Demonic is a deal with something that wants you; Void is contact with something that does
    not care. A patron who bargains, like The Bound, is Demonic. Pantara's Void is ignored for now (work in progress).

- Abjure rewrites (see Skills).
- Side-by-side pool layout on the sheet — the author will judge it once the sheet exists.
- **Weird Role Step 2** is kept as written for now ("Revelation fills 0 Resolve. Corruption check DC 12 (not 14)").
  Its DC 14 Corruption check comes from the older d8 Weird Table (Back to Basics); the current d20 table (Book of
  Genres) adds Corruption automatically, so the DC half has nothing to change. Removing or rewriting it is undecided.
  The Weird Role text also still uses the d8 numbers (Revelation 8, Drain 4, Backlash 1), read as the named results.

## Casting trim (2026-11-17)

- **Corruption comes from Banes (decided 2026-11-17).** Every Corruption check is gone: the Void Effect check (Arcane
  DC 14, Divine DC 12), Pact-Bound's DC 10 + Power Level, forced Blood Magic's DC 16, the dark-side Force check (DC 12)
  and the GM-called overreach check. Instead, a Bane on a roll that uses forbidden power gives Corruption +1 automatically,
  at every tier, listed under the Bane Menu. Forbidden power: Void, Pact-Bound Powers, forced Blood Magic, a faith Source
  turned against its values, dark-side use, and other overreach the GM calls. Fallout and Mythos Lore still add
  Corruption as written. This replaces the Void Effect check kept under Second trim.
- **Faith Sources (decided 2026-11-17).** The Book of Powers' "Spiritual Magic" rules cover both Divine and Spirit /
  Shamanic: they can only be Deflected, have backlash 1 lighter, Fallout turns inward, a successful cast clears 1 of the
  caster's Resolve boxes, and they can't be taught or copied.
- **Source backlash differences kept (decided 2026-11-17)**, in one column of the Power Source table: Arcane 1 heavier,
  Fallout outward; Divine and Spirit 1 lighter, Fallout inward; Psionic Fallout in the mind.
- **Power Level Scope table rewritten (decided 2026-11-17)** to match Making a Power, which is the rule.
- **Exemptions kept (decided 2026-11-17).** A Void Effect used by an Innate or Spirit / Shamanic caster is not forbidden
  power. Every other Source's Void power is.
- **Basic Cast pools (decided 2026-11-17).** Weird Science, Alchemical, Blood Magic, Chi / Ki, Cybernetic, Nature / Primal
  and Runic cross Stamina; Demonic / Pact-Bound crosses Resolve.
- **Weird Magic Feat, Seasoned Step** ("Corruption check DC reduced to 12") does nothing now; flagged for a new Step later.

## Technique ladder (2026-11-17)

- **Adopted (decided 2026-11-17), may still need work.** Basics (Basic Attack, Basic Cast, Basic Press, and any plain
  skill use) are free. A Basic is one plain use of a skill, in or out of combat; a Technique is a Basic with upgrades.
  Every Maneuver, Power and social gambit is a Technique: Rank 1 (one target, Near or closer, or Close for a melee
  weapon, instant, one small thing) plus +1 Rank per upgrade (Reach, Targets, Duration, Impact, Force, the old Making a
  Power table). Pay Rank boxes from the pool of the Domain used; on a hit cross the overage or the Rank, whichever is
  higher, up to the Hit Cap. A weapon sets martial Reach; Several means up to 6 targets for everyone.
- **Rank cap and cost by tier:** Novice 2, Seasoned 3, Veteran 4, Heroic 5, Legendary 5. Cost = Rank minus 0/1/2/3/4 by
  tier, minimum 1. Replaces the Mastery Floor, the Caster Level Discount, "Powers up to Character Level + 1", and spell
  Pace. Simulated: fighters and casters deal the same damage (within about 10%) in every fight type tested.
- **Spell Steps:** a spell's Step N is its Rank N form, open once the Rank cap allows. Pace and unlock levels go.
- **Combat Maneuvers** are ready-made Techniques; their old box cost is their Rank.
- **Caster Step 1:** +1 to Cast and Channel attack rolls while Mana is Healthy (boxes 1-5). Channeler Step 1 keeps
  "Spiritual Powers clear 2 Resolve"; its Level Discount half goes.
- **Surge is renamed Effort (decided 2026-11-17).** Same rule, new name everywhere.

## Roles by job (direction, 2026-11-17)

- **Seven Roles planned (not yet applied):** Striker, Defender, Leader, Controller (4e's four combat jobs), Infiltrator
  (stealth, scouting, locks), Face (social), and **Expert kept as the seventh Role** (knowledge, deduction, building).
  Concepts become a Role plus a Specialty (thief = Infiltrator + Duelist, spy = Face + Chameleon). The Striker
  Specialty would need a new name.

## Crafting and the Artificer (draft agreed, 2026-11-17; not yet in the books)

- **Crafting rule:** making or repairing an ordinary thing is a Basic: d20 + Ability + Operate (or Craft) against the
  object's quality DC (8/10/13/16/19/23), with time by quality, tools, materials, and gear no better than your Wealth
  Tier buys. Building an item with a Rating is a Technique of Rank = Rating (Descriptors are upgrades, +1 each), capped
  by tier; DC by its Rank's quality row; paid in **Mana** (the Mind pool) less the tier discount. **Materials:** Wealth
  Tier must reach Rating + 2, and Rank 4-5 items also need a rare component placed in the story.
- **Artificer Specialty** (Intellect or Acuity, Mana; Operate, Analyze): Tinker, Jury-Rig and Salvage Eye at Novice;
  Modifications at Seasoned; Overclock at Veteran; Master Builder at Heroic; Masterpiece at Legendary. The four Expert
  Feats (Modular Design, Overclock, Rapid Fabrication, Salvage Expert) fold into it and are removed (ids to migrate.js).
- **Domain Adaptability (decided 2026-11-17):** a Universal Stepped Feat, not a rule for everyone. Novice: once per scene,
  pay one Technique from a different pool; Seasoned: twice; Veteran: one chosen pool always; Heroic: Effort too;
  Legendary: any pool, and split one cost between two. Simulated as a rule for everyone, it made Boss fights 10-30 points
  easier and tipped damage toward fighters.
- **Seven Roles applied (decided 2026-11-17)** with the drafted Steps: Striker (was Warrior), Defender, Leader (Medic,
  Channeler and Speaker's Lead), Controller (was Caster, for any Technique), Infiltrator (was Scout), Face (was Speaker),
  Expert. **Ascetic becomes a Combat Specialty** with its old Steps. **The Striker Specialty is renamed Basher.**
- **Abjure: undecided** until the author has seen the seven Roles. For now anyone with Belief 3+ and Channel 1 may
  Abjure once per scene from Seasoned; the Channeler's extras (repeat at -1, cheaper by tier, Removed on 5+ overage) have
  no home and are flagged.
- **Abjure placed (decided 2026-11-17):** anyone with Belief 3+ and Channel 1 may Abjure from Seasoned, once per scene, for
  2 Resolve. The Channeler extras move into the **Abjurer's Authority** Feat: Removed on 5+ overage (session-long), 1 fewer
  Resolve, repeat Abjures in a scene at −1 per earlier use, and at Heroic one free Abjure per scene.
- **SRD retired (2026-11-17):** `JUGGS_SRD_Updated.html` moved to `WIP/_Backups` as `JUGGS_SRD_Updated_Retired.html`.
  The Lite books are the rules; earlier rulings that cite the SRD stand as written.
- **Specialty Fallout at 3+ (decided 2026-11-17):** a Specialty's Fallout triggers on a Natural 1 at 3 or more Effort
  boxes, as the builder already said. The Book of Feats and Book of Powers now agree. Caster Fallout stays at 5+.
- **Encounter Points with the Technique ladder (checked 2026-11-17):** simulated, fights run about a third of a band
  easier than before the ladder (Hard 91% won, Deadly 59%, Likely wipe 23%). The author is fine with this; the GM
  Guide bands stay as they are until play shows otherwise.
- **Weird Touched, Seasoned Step (decided 2026-11-17):** "Revelation fills 0 Resolve and adds no Corruption" (replaces
  the dead Corruption-check half). The Feat now names Weird Table results (Revelation, Drain, Backlash) instead of the
  old d8 numbers. This settles the Weird Role Step 2 note above.
- **Ascetic Specialty (decided 2026-11-17):** Synergy is a choice made when taking it: Concentrate 2+ (+1 on the
  Seasoned free strike), Serenity 3+ (Deflect uses the highest of Toughness, Agility or Serenity) or Athletics 2+ (the
  free strike may follow a 1-band move). Fallout: Prone until the start of your next turn, unless you mark 1 Stamina box.
- **Combat Triage gives the free Tend (decided 2026-11-17):** the old Medic Novice ability moves into the Feat: once per
  round, Tend one ally as a Free Action with no roll, stabilizing them and clearing Bleeding, Burning or Poisoned.
  The Leader Role stays as drafted.
- **Circumstantial Reputation (decided 2026-11-17):** every character names one circle where they are known, from their
  Origin or Background (the street, a company, a noble house, a temple, a crew): Reputation counts 1 higher there and 1
  lower (minimum 0) in the circle opposed to it. Highborn keeps its flat Reputation 2, as does the Noble Background.
  Replaces the Player Book's one-off notes for Street Survivor and Corporate Asset.
- **Interpose (decided 2026-12-20):** any Defender may Interpose: spend 1 Reaction to take a hit meant for an adjacent
  ally, receiving all its damage and conditions. A Guardian Interposes once per round without spending a Reaction;
  further Interposes that round cost 1 Reaction each. Replaces the Defender's "Interpose costs 0 Reactions once per
  round", which named an ability only the Guardian had.
- **Eight new Spirit Feats (decided 2026-12-20):** Spirit had 9 Stepped Feats to Body's and Mind's 19. Added Sworn Vow
  (Belief 2+), Zealot's Glare (Belief 2+, Intimidate Focus), Showstopper (Perform Focus, Morale 2+), Animal Companion
  (Handle Focus, Serenity 2+; the companion uses the NPC table's Minion, then Rival, then Antagonist line at your
  tier), Born Lucky (Serenity 2+; at Legendary, once per session, you may call a Luck Roll yourself, an exception to
  "players can't call one"), Spirit Over Flesh (Belief 3+; pay a Body or Mind roll's Effort from Resolve), Serene Guard
  (Serenity 2+) and Quiet Word (Morale 2+; a Quick Rest also clears 2 Hurt Resolve boxes). Drafted by Claude,
  approved as drafted; page count not a concern.
- **Signature rulings (decided 2026-12-20):**
  - **Aimed Shot and Counter as a Signature:** they come before or instead of a hit, so a Signature one works once per
    round with no Action, Reaction or Stamina (Aimed Shot: your next ranged attack this round +2, ignoring partial cover).
  - **Healing Signature:** fires on a heal, not a hit: heal with Effort 2+ and the target unmarks 1 more box, free.
  - **Expanded Signature gives Signature DR from Novice**, even while its extra Effect has no free rung.
  - **Relentless** (Striker, Heroic) counts as Effort 2 for your Signature, Effect or Maneuver.

## Streamlining: the top five (decided 2026-12-20)

Picked from a streamlining review of the Lite books. Applied to the data, the builder and every Lite document (the four
books, the Quick Start Guide and Heroes, the One Page Lite sheets, the Book of Genres). Word backups end in
`_Before_Streamline`.

- **One Tier Card.** The Player Book prints every number that grows by tier (Levels, Actions / Reactions, Deflect
  bonus, Hit Cap, Maximum Effort, highest Rank, Technique cost, skill ranks, governing cap, Boon threshold and choices,
  Bane choices, Minion hits) in one table in Chapter 1; the separate tier tables point to it or are gone.
- **Technique cost is "1 box, or 2 at your tier's highest Rank"** (at Legendary, always 1). It is the same number the
  old "Rank less your tier discount, minimum 1" gave at every tier, said once. "Full cost" Feats still pay the Rank.
- **Skill ranks are set by tier; there are no skill points.** Level 1 stays Focus 2 / other 1. From Level 2, Focus
  Skills are tier + 2 (3 / 4 / 5 / 6 / 7) and every other skill tier + 1 (2 / 3 / 4 / 5 / 6). A Background overlap and
  the Standard Origin's two picks are **lasting +1s that can pass the cap**. Swapping a Focus Skill at a tier change
  takes the new ranks at once. Old saves drop their skill points.
- **The Effect Ladder is folded into Techniques.** An Effect type names the condition a Technique gives: at Rank 1 the
  condition is the one small thing, a second condition is the Major upgrade, more targets are the Targets upgrade, and a
  scene-changing spread is the Scene-changing upgrade. The Signature Effect's free benefit is its condition on an
  Effort 2+ hit (a Healing Signature: 1 more box on an Effort 2+ heal). The 1–5 box ladder and "rungs" are gone,
  including Healing's (Healing rolls against DC 15 and unmarks the overage or the Rank).
- **One Fallout rule.** A Natural 1 on a Big Effort (3+ boxes) crosses the same boxes again, and you suffer your
  Specialty's Fallout (Weird Fallout with Weird Magic). No Major / Severe / Catastrophic grades, no Source backlash
  modifiers (the Sources' "Backlash and Fallout" column is gone), and Fallout no longer adds Corruption. Feats that
  named a grade now name the plain rule (Theorist's Reduce Fallout: on a success, no Fallout).
- **One DC ladder: 10 / 13 / 16 / 19 / 23.** Every DC moved to the nearest step (8–11 → 10, 12–14 → 13, 15–17 → 16,
  18–20 → 19, 21+ → 23). **Healing stays DC 15**, the one exception. Ranges and ordered scales keep their order: Horror
  Ratings 10 / 13 / 19 / 23 (GM Guide: Disturbing 13, Horrifying 16, Terrible 19, Shattering 23), Fear Rating 10–16,
  Fix-It ranges 10–13 / 13–16 / 16–23, Research 13 / 16 / 19, an Improvised object 10. Where a later Feat step would
  have landed on the same DC as the step before, the earlier one went down (Deep Knowledge Veteran 10, Unconquerable
  Heroic 10).

## Advancement by Milestones (decided 2026-12-20)

No experience points. The GM tracks Milestones so the table can see how far the next level is.

- **Milestone:** at the start of an adventure the GM names one to three story goals ("find the cult's lair"). When the
  party reaches one, every character gains a Milestone. **3 Milestones make a level**, the same at every tier. The GM
  can say "2 of 3 to Level 4" at any time.
- **Each Milestone, each character picks one:**
  - **A Boon Token.** Keep it until used; hold at most one. Spend it after any roll to cancel a Bane, or on a success
    to take one Boon Menu choice as if you had rolled a Boon.
  - **Recovery.** Clear one lasting Condition, one Affliction stage, or one Corruption point. Scars stay permanent.
  - **A story asset.** A contact, a favor, a secret, or gear within your Wealth tier, as the story offers.
  Reputation is not on the menu; it still changes only at arc-level events.
- **Level:** gains as in the Player Book's What Every Level Grants (every level grants something: an Ability point, pools,
  a Feat or a tier step).
- **Tier:** 4 levels, i.e. 12 Milestones, make an arc. The tier change is played as the arc's climax: a story beat, with
  no reward beyond the Tier Card and the Role step.
- **Written in (2026-12-20):** Player Book Lite Chapter 4 (Milestones replaces Experience Points) and Chapter 7's
  opening; GM Guide Lite, Milestones and Levels (after Scar Arcs: naming goals, pace of one to two sessions a goal,
  abandoned goals); the One Page Advancement sheet. The builder keeps Milestones (0–3) and a Boon Token on the
  character, shows them on the Sheet's Status Trackers, and clears the count when the Level goes up. Backups end in
  `_Before_Milestones`.

## Streamlining, second batch: say each rule once, conditions, smaller merges (decided 2026-12-21)

- **Say each rule once.** The Player Book keeps one full copy of each rule and points to it from elsewhere: Boons and
  Banes (the menus sit with the Chapter 1 rule), Advancement (Chapter 7 holds Milestones, tiers and the progression
  table), Initiative (Chapter 1), the gear quality ladder (Chapter 9, Gear Quality), and Making a Power (Book of
  Powers). The Wealth table's ceilings now match Gear Quality: Legendary from Wealth Tier 7 (already the builder's
  rule).
- **Conditions: duration by overage, clearing by Rank.**
  - A condition from a Technique or Power lasts **rounds equal to the overage** of the roll that imposed it (at least
    1). The Duration upgrade makes it the scene (+1 Rank) or hours (+2). A source that names its own duration (such as
    "Weakened until a Full Rest") keeps it.
  - **Clearing early:** the target, or anyone in Close range, spends 1 Action and rolls d20 + the Ability in the
    condition's [Domain — Ability] tag against the DC for the Rank that imposed it: Rank 1 DC 13, Rank 2 DC 16,
    Rank 3 DC 19, Rank 4–5 DC 23.
  - A condition with no Technique behind it (a Feat, a Bane's Shaken, a free Signature condition, a hazard) counts as
    **Rank 1** unless it says otherwise: the overage if there was a hit, else 1 round; DC 13. The GM may rank a hazard
    higher.
  - **Exceptions:** Stunned lasts until the end of the target's next turn, once per scene. Prone ends when you spend
    1 Action or Reaction to stand. Removed stays narrative. Hidden ends when the concealment clears, an attacker comes
    to Close range, or you attack. Weakened and Drained keep their levels (stacking) but follow the general duration.
    The four positive conditions are unchanged.
  - **Air merges into Force** (Force already pushes). Old Air Signatures become Force.
- **Smaller merges.**
  - **Wealth:** no Cash on Hand multipliers and no chit conversion. Buy at your ceiling freely; above it, roll; a miss
    drops you a tier.
  - **Armor:** quality sets DR (Light 1, Standard 2, Quality 3, Masterwork 4, Legendary 5, Wealth gates as gear). Armor
    below Masterwork may be **Heavy: +1 DR and −1 Agility**. Medium and the −2 penalty are gone.
  - **Assist:** one rule everywhere: free +2 or committed +4 (1 Action or Reaction), at most two helpers. Fix-It uses it.
  - **Challenge Track** for extended tasks: 3 (Repair), 5 (Overhaul) or 7 (Epic) successes before 3 Complications
    (Setback, Damage, Critical; the third ends the task). A one-roll job is a Task. Research is a 3-success track at
    its tier's DC, each success giving 2 Lore clues. Fix-It's phases and exits become an optional GM note. **Chases keep
    the five distance bands**, and their failures draw the same Complications.
  - **Social Result Table: 4 bands**: Wavering 1–4, Concede 5–8, Disgrace 9–12, Enmity 13+.
  - **Initiative:** the d20 + Deflect Ability roll is the rule; Pick Your Place, Sides and Seize the Moment move to the
    GM Guide as options.
  - **No Guard is cut.**
  - The Background's "Signature Ability" is renamed **Talent**.
- **Armor Training** (follows from the armor merge): Novice, Heavy armor costs you no Agility and armor never makes you
  Encumbered; Seasoned, your Heavy armor gives +2 DR instead of +1. Veteran, Heroic and Legendary are unchanged.
- **Written in (2026-12-21):** Player Book Lite (58 pages, was 60): the Boon and Bane Menus sit with the Chapter 1 rule;
  Milestones, Tiers and Levels and the progression table moved into Chapter 7, and the Roles overview into Chapter 5's
  The Seven Roles; Initiative variants and No Guard gone; one Gear Quality table in Chapter 9 (bonus, Armor DR, Wealth,
  examples) with Heavy; Wealth without Cash on Hand or chits; the conditions rule and trimmed entries; Air gone; the
  Challenge Track replaces the Fix-It Framework (sizes Repair 3, Overhaul 5, **Epic 7**); four social bands; Talent.
  GM Guide Lite (25 pages): Optional Rules (Initiative Options, Challenge Track Phases), Fix-It references, four social
  bands. Book of Powers: Air out of the Source lists, Gust of Wind is Force, the Rank and Cost table gives way to the
  Tier Card. Book of Feats: Armor Training as above; Net Diver's Novice step is "on a digital Challenge Track, your first
  success is automatic"; Light Sleeper's Veteran step is "each Full Rest clears one level of Weakened, even one meant to
  last longer". Quick Start Guide (14 pages, PDF re-exported), and the One Page Conditions, GM Screen, Gear and Wealth,
  Social Conflict, Combat and Casting, Start Here (the Cheat Codes box is gone) and Build a Character sheets, each still
  one page. Backups end in `_Before_Streamline2`.
- **Armor examples follow the old numbers:** a chain shirt or brigandine is Light, Heavy (DR 2, −1 Agility) and plate is
  Standard, Heavy (DR 3, −1), so the Quick Start heroes' numbers are unchanged and old saves keep their DR.

## Streamlining, third batch: free casting and the Action cap (decided 2026-12-21)

- **Cantrips fold into the Basic Cast (B2).** Anyone who can cast (the Magic Overlay is on and they have a Power
  Source) makes a Basic Cast free, like a Basic Attack. The practitioner test (Attack Ability + Cast or Channel 3+) is
  gone. Harmless tricks (a light, a whisper, a spark) are description and free. Anything with a mechanical effect
  (damage, healing, a condition, a bonus) is a Power and costs Mana, Rank 1 included. The spells that are only tricks
  say "Free for casters: a harmless trick"; Guidance (+1 to a roll) is no longer free. The Quick Start heroes' Rank 1
  Lay on Hands, Protection from Evil, Mend Wounds, Sanctuary and Arcane Shield now cost 1 Mana. Cantrip Access keeps its
  name and grants one Rank 1 Power with no Mana cost; the warrior-mage Feat merge (B8) will revisit it.
- **Actions cap at 5 (the author's version of C3).** No one, hero or NPC, ever has more than 5 Actions or 5 Reactions
  in a round; Tempo, Hasted and anything else that adds Actions stop at 5. The hero curve (1 to 5 by tier) is unchanged.
  NPC Actions above 5 come down to 5: Antagonists at Heroic and Legendary, Bosses at Veteran, Heroic and Legendary.
  Their boxes stay as they are.
- **Written in (2026-12-21):** Player Book Lite (Tier Card paragraph, Basic Cast and harmless tricks, NPC table), GM
  Guide Lite (NPC table and note, Magic Saturation), Book of Powers (Free Casting replaces Cantrips, spell notes, Cantrip
  Access), Quick Start Guide (casting text and hero spells; PDF re-exported), and the One Page Powers, Combat and Casting,
  GM Screen and Conditions sheets. Backups end in `_Before_Streamline3`.

## Streamlining, fourth batch: Dabbler and lighter Specialties (decided 2026-12-21)

- **B10 is dropped.** The Boon Menu will be expanded, not cut; the author will say what to add.
- **Dabbler (B8).** Cantrip Access, Power Access, Power Unleashed, Channel Access, Divine Intervention and Channel
  Mastery become one Stepped Feat, Dabbler (Intellect 2+ or Belief 2+, Magic Overlay). Choose a Power Source: you cast
  its Powers, healing and protection included, with your highest Rank one below a caster's at your tier, at the usual
  cost. Having a Source makes the Basic Cast and harmless tricks free. Steps: Novice Rank 1, no Effort · Seasoned Rank 2,
  Effort allowed · Veteran Rank 3, one chosen Rank 1 Power costs no Mana · Heroic Rank 4, once per scene the most
  expensive cast costs 1 less Mana (minimum 1) · Legendary a second Power Source at the same limits. Arcane Supremacy
  stays as the Gated finisher and now requires Dabbler or a magical Specialty. Old saves: the first of the six old Feats
  held becomes Dabbler; a Gated slot that held Power Unleashed or Channel Mastery is emptied, with a note. The Paladin
  Archetype's Feat is Dabbler.
- **One ability at Novice, no Synergy (B11).** Each Specialty keeps one ability at Novice (plus its Fallout). The second
  joins the Seasoned Step, and the third joins the Heroic Step together with the old Enhancement. The old Synergy bonus
  becomes part of the Heroic Step for everyone, with no stat check. The order keeps anything a later Step builds on
  arriving first. The Ascetic keeps its Novice ability; its three-way Synergy becomes a choice at Heroic. Guardian's and
  Anchor's Synergies cleared "Fear", which no longer exists: at Heroic they clear Frightened.
- **Written in (2026-12-21):** Book of Feats (63 pages, was 64) and Book of Powers (49, was 51): the 19 Specialties
  and Dabbler; Player Book Lite: the Paladin Archetype takes Dabbler. Backups end in `_Before_Streamline4`.

## Loose ends (decided 2026-12-21)

- **Fear (correction to batch 4).** The Fear tracker exists (a 0–4 Status Tracker in the Book of Genres and on the
  sheet), so batch 4 was wrong to call Fear gone. Feats that cleared Fear now clear "1 Fear level (or Frightened, if
  your table does not use the Fear tracker)": Warden (Rally, Hold Together), Rallying Cry, Quiet Word (Veteran), and
  the Heroic Steps of Anchor and Guardian.
- **Rival:** 1 Action and 1 Reaction, as the GM Guide's personality table already said. An Antagonist has no
  Reactions; a Boss has as many as its Actions.
- **Level 17:** the Capstone is the Level 17 Feat, not an extra one. It is any Gated Feat, ignoring requirements other
  than tier, plus a scene-level capability defined with the GM. Feat slots are at Levels 1, 3, 7, 11, 15 and 19, plus
  the Capstone: seven Feats in all. Old saves: a Level 17 Feat becomes the Capstone when it is Gated and no Capstone
  was chosen; otherwise it moves to an open Feat slot, or is named in the notes.
- **NPC boxes.** When the 5-Action cap took Actions away, those NPCs get boxes instead, and a Boss never has fewer
  boxes than an Antagonist at its tier. Boss boxes: Novice 75, Seasoned 150 (was 135), Veteran 215 (180), Heroic 290
  (180), Legendary 335 (180). Antagonist boxes at Heroic and Legendary: 290 and 335 (were 240). Boss Encounter Points:
  65 / 61 / 50 / 58 / 52 (Seasoned was 55, Heroic and Legendary 50). The worked example's full Boss is 61. These
  numbers are rough math, not simulated in play.
- **Task Block:** about 10 minutes of uninterrupted work.
- **Surprised** is a condition [Mind — Acuity]: caught by an ambush you did not see coming, you take no Actions or
  Reactions in the first round; Deflect still protects you. The GM decides who is Surprised: anyone keeping watch, or
  who spots the ambush, is not. It ends at the end of that round. It has its own rule (no shaking it off), like Prone,
  Stunned, Hidden and Removed. "Flat-footed" became Surprised (the Street Survivor Origin and the street Background's
  Talent).
- **Flanking does not exist.** Danger Sense is rewritten: never Surprised and +1 Initiative (Seasoned +2 · Veteran
  allies in Close range can't be Surprised · Heroic one forced reroll per encounter · Legendary allies in Near range,
  and up to three rerolls per scene). Situational Awareness no longer duplicates it: you can't be Hidden from at Close
  range (Seasoned +2 Observe · Veteran Near range · Heroic an Observe roll as a Free Action once per scene · Legendary
  allies in Near range share it).
- **Encumbered does not exist.** Armor Training drops its Encumbered sentences; the Nomad Talent reads "You carry far
  more than most people can without slowing down."
- **Concentration does not exist.** The Weaver's Environmental Shaping simply lasts the scene.
- **Small fixes:** creation Step 3 reads "Background bonuses can push to 5" (Origins give no Ability bonus); the Book
  of Powers' Basic Cast line now says it is free for anyone who can cast (the batch 3 ruling).
- **Written in (2026-12-21):** Player Book Lite, GM Guide Lite, Book of Feats, Book of Powers and Quick Start Guide
  (PDF re-exported); page counts unchanged (58, 25, 63, 49, 14). The One Page Lite sheets were refreshed to the Lite
  rules: Combat and Casting, GM Screen and Vehicles rebuilt; Powers, Advancement, Build a Character, Origins, Gear,
  Conditions and the Sheet Index edited; the Turn Flowchart image redrawn. Backups end in `_Before_LooseEnds`.

## Streamlining, skills batch: one Cast skill, social skills by approach, Abjure a spell (decided 2026-12-21)

- **One casting skill (B3).** Cast (Attack), Cast (Defend), Cast (Utility) and Channel become one skill, Cast, for
  every Power Source; faith casters may call it Channel. It rolls with your Power Source Ability. Heal is d20 + Belief
  or Serenity + Cast. Taking Cast as a Focus Skill gives the Arcane Source unless you choose another Source (Channel
  used to give Spirit). The Psi and Force genre skills are unchanged. Old saves: the old casting skills become Cast
  (a second one in the Focus list leaves an empty slot to pick again), and a Channel-only caster keeps Spirit as a
  chosen Source.
- **No Combat (Maneuver) (B3).** A Maneuver rolls d20 + Strength or Agility (whichever fits how you do it) + the
  Combat skill of the weapon: Melee, or Ranged for a ranged Maneuver such as a disarming shot. There are 22 universal
  skills. Old saves: Combat (Maneuver) becomes Combat (Melee).
- **Social skills use the approach (B4).** Every social skill, genre ones included, uses the declared approach's
  Ability: Attack to Press, Defend to Hold, Deflect to Deflect. No exceptions (Deceive is no longer always Acuity).
  With no approach declared, use the highest Score in your Primary Domain (the Player Book's existing default), which
  is what the builder and the Quick Start heroes show.
- **Abjure is a spell (B7).** Divine and Spirit Sources; a holy symbol is its implement. Rank 1 Frightened for a
  round, Rank 2 for the scene, Rank 3 Removed (Spirit) up to a Rival, Rank 4 up to an Antagonist, Rank 5 up to a Boss.
  Abjurer's Authority is a simple Stepped Feat: Abjure reaches one NPC tier further (Seasoned never more than 1 Mana ·
  Veteran Removed lasts the session · Heroic once per scene free · Legendary the entity loses a Special). Unshakeable
  Faith's Abjure bonus becomes the same one-tier reach (its Seasoned Step is +3 to Spirit rolls vs supernatural
  sources). Radiant Authority is gone; an old save's slot is emptied with a note. "Abjure DC 13 / DC 16" in the GM
  Guide, the Conditions sheet and the Book of Genres became "Abjure" / "Abjure at Rank 2 or higher".
- **Three Feats that pointed at missing rules** (the author approved these drafts):
  - Sharpshooter's Mobile Platform: once per round, with a ranged attack, close or open two zones without spending
    the Action; the +1 after Disengaging stays.
  - Sharpshooter: Covering Fire's Extreme-range clause goes; Untouchable adds "Sniper now gives +3."
  - Iron Body: +3 Stamina boxes; a Cast and a Combat attack in the same round, the second gets +1 and may pay its
    Technique cost from Stamina or Mana.
- **Small fixes:** the Book of Feats' Gated example names the Striker Role (not Warrior), and both Feat books say the
  Level 17 Feat is the Capstone.
- **Filled in without a ruling (easy to change):** the Role Focus suggestions lost a skill, so Striker takes
  Intimidate, Defender Concentrate and Controller Sixth Sense; in the builder, the Fighter Archetype takes Combat
  (Ranged), the Combat Medic Evasion, the Shaper Knowledge, and the Invoker Specialty's second bonus skill is
  Concentrate.
- **Written in (2026-12-21):** Player Book Lite (58 pages), Quick Start Guide (14; PDF re-exported), Book of Feats
  (63), Book of Powers (47, was 49), GM Guide Lite (25), Book of Genres (47), and the Build a Character, Combat and
  Casting, Conditions, Powers, Affliction Tracker and Social Conflict sheets (one page each). Backups end in
  `_Before_Skills`. Not updated: the eight Quick Start Heroes handouts (Dec 20), which were already behind the
  streamlining batches.

## Streamlining: Power Sources (B5) and Origin, Background, Thread (C6) — 2026-12-21

- **B5 stays as written.** The author kept each Source's paragraph and its own pay pools; no one-line rewrite, no
  reskin table, no single "pay Mana" rule.
- **Origin, Background and Thread, one of each, all required** — like Pathfinder's two traits from different
  categories. Sorted the Pathfinder way: an **Origin** is what you are and how you were raised (Race, Regional,
  Family), a **Background** is what you trained in (Combat, Social, Magic, Faith), a **Thread** is what ties you to
  the world or the story (Campaign traits and drawbacks). Sizes do not shrink: a Background still gives +1 to three
  Abilities, two Bonus Skills and a Talent; an Origin one trait.
- **Moves.** The Noble Background folds into the Highborn Origin (Reputation 2, the once-per-session invoke). The
  Street Survivor Background folds into the Street Survivor Origin. Corporate Asset, Haunted and Voidtouched leave
  Origins and become Threads. Savage stays a Background. Result: 22 Origins (15 lineages, 7 upbringing and
  circumstance), 23 Backgrounds. Noble's Wealth Tier 6 goes with it: Highborn gives standing, not money (the Gear
  sheet's ruling), so no Background now starts at Tier 6.
- **Threads.** Each ties to the world (a region, family, house, faction, institution) or to the story. Examples:
  world — Corporate Asset, Debt, Wanted, Oath, Rival, Lost Kin, Ward; story — Haunted, Voidtouched, Prophecy,
  Secret; or write your own with the GM at Session Zero (name what it ties to and how the GM calls it in). When the
  GM calls in your Thread to complicate a scene you gain a Boon Token (hold at most one); at most once per session.
  The old Haunted omen, Voidtouched detection and Corporate Asset favor are dropped: the Boon Token is the reward.
- **Origins evened out** (approved draft): every Origin gives one always-on benefit and one use per scene or
  session. Changed: Stoneborn, Sylvan, Feolin, Greenskin, Giantborn, Verdant (root once per scene), Deepkin,
  Crystalline, Mycelian, Highborn, Edgeblood, Wyldkin, Augmented, Psionically Emergent, Street Survivor, Bloodline.
  Unchanged: Standard, Forgeborn, Skyborn, Drakeblood, Smallfolk, Ironhide.
- **Darkness.** Origins from dark places see in total darkness, but not magical darkness: Stoneborn, Greenskin,
  Deepkin, Mycelian (chosen by me from "Stoneborn, Deepkin etc."; easy to change). Feolin keeps "total darkness to
  Near"; Sylvan and Ironhide keep "any light short of total darkness".
- **Builder.** New `data/threads.json`; the character gains `thread` and `threadText`; Origin, Background and Thread
  each show a creation problem until chosen. Old saves: the Noble or Street Survivor Background is cleared (and
  becomes the Origin if none was chosen); a Corporate Asset, Haunted or Voidtouched Origin becomes the Thread; a note
  says so.
- **Written in:** Player Book Lite (58 pages; new Chapter 4c: Threads), GM Guide Lite (25), the Origins and Build a
  Character sheets (one page each). Backups end in `_Before_Threads`. Not updated: the Quick Start Guide heroes have
  no Thread yet, and the Quick Start Heroes handouts.

## Streamlining: Specialties sit under Roles (C4) — 2026-12-21

- **Each Specialty belongs to one Role.** Your free Specialty comes from your Role's list (still optional, and may
  still be a second Stepped Feat instead). A further Specialty in a Feat slot may come from any Role. Roles and
  Specialties keep their own Steps; a Specialty keeps its kind (Combat, Spiritual, Social, Technical, Magical) for
  the Cross-Specialty Feats.
- **The lists** (approved): Striker — Basher, Brawler, Duelist, Ascetic · Defender — Guardian, Anchor ·
  Controller — Invoker, Weaver · Leader — Martyr, Warden, Conduit · Infiltrator — Sharpshooter, Chameleon ·
  Face — Orator, Broker, Confidant · Expert — Artificer, Theorist, Seeker.
- **Archetypes re-paired to fit** (approved in principle; the pairings are mine): Fighter Defender + Guardian,
  Paladin Leader + Warden, Wayfinder Expert + Seeker, Rogue Striker + Duelist, Spy Infiltrator + Chameleon, Polymath
  Expert + Theorist, Netrunner Expert + Artificer, Combat Medic Leader + Warden, Psion Controller + Invoker, Spirit
  Healer Leader + Conduit. The Infiltrator's Suggested Build takes Chameleon instead of Duelist.
- **Quick Start heroes** (filled in without a ruling; easy to change): they keep their Roles and change Specialty —
  Brannoc Duelist (was Guardian), Ysolt Anchor (was Warden), Quillon Invoker (was Theorist), Pip Chameleon (was
  Duelist), Wren Seeker (was Sharpshooter; the Longbow loses Sniper's +1 at Far). Their skill lines do not change:
  the new Specialty's bonus skills overlap the same number of skills, and the lasting +1s land where the old Focus
  ranks were. Each hero's Specialty line shows the new Novice ability; play tips follow.
- **Builder.** Specialties carry `role`; the free Specialty list shows only your Role's; a mismatch (an old save)
  is flagged, not changed; further Specialties are labeled with their Role. `import_lite.py` reads the Role from the
  Specialty header ("Basher · Striker Role · Strength · Stamina").
- **Written in:** Player Book Lite (59 pages, was 58: a Specialties line under each Role), Book of Feats (63), Book of
  Powers (47), Quick Start Guide (14; PDF re-exported), the Build a Character and Advancement sheets (one page each).
  Backups end in `_Before_RoleSpecialties`.

## Streamlining: near-twin Feats merged (C5) — 2026-12-21

- **136 Feats → 81** (56 Stepped, 25 Gated). The author approved the merge groups, the folding of the Specialty
  Masteries, "one Feat's worth" per merged Feat, and then the drafted text as written (`.scratch/C5_Feat_Merge_Drafts.md`,
  not committed; the books hold the final words).
- **26 Stepped merges**, each keeping the survivor's name: Danger Sense (← Situational Awareness, First Move), Iron
  Will (← Unconquerable), Shrug It Off (← Mental Fortress), Versatile Training (← Sure Hands), Second Wind (← Rapid
  Recovery), Pool Transfer (← Domain Adaptability, Spirit Over Flesh), Hard to Hit (← Serene Guard; pick the Domain),
  Marked Prey (← Predator's Eye), Steady Aim (← Ricochet), Brutal Strike (← Cleave), Battle Fury (← Reckless Assault),
  Fleet (← Skirmisher's Step), Weapon Specialist (← Finesse Fighter), Sharp Eye (← Analytical Eye, Field Analyst),
  Read the Room (← Tactical Mind, Social Grace), Lore Master (← Deep Knowledge), Shadow Broker (← Network Runner,
  Information Broker), Combat Triage (← Surgical Precision, Pharmacology), Net Diver (← Ghost Protocol, Adaptive
  Countermeasures), System Exploit (← Neural Overload), Born Leader (← Rallying Cry), Steady Presence (← Courage Under
  Fire), Silver Tongue (← Compelling Voice), Iron Negotiator (← Fear No One, Unreadable), Martial Training (← Combat
  Conditioning), Unshakeable Faith (← Abjurer's Authority).
- **7 Gated merges**: Legendary Endurance (← Berserker's Threshold), Unbreakable (← Resolve Incarnate), Uncanny
  Reflexes (← Evasive Mastery), Ghost (← Ghost Step), Legendary Presence (← Untouchable Reputation), Social Supremacy
  (← Ironclad Argument), Iron Body (← Arcane Warrior). Power Effort Mastery is gone: Effort Discipline already makes
  every Effort cheaper.
- **Specialty Masteries fold into Legendary Steps.** The 13 (Masterwork counted as the Artificer's) are no longer
  Feats; each is added to its Specialty's Legendary Step ("Also …"). Guardian's addition is unnamed, because its
  Veteran Step is already called Last Bastion.
- **Requirements** that named a merged Feat point at the survivor: Titan Strike, Trauma Specialist, Warden of the
  Group, Zero-Day, Master of Self. The Field Medic Archetype takes Second Wind (was Rapid Recovery).
- **Builder.** Feats and Specialties re-imported from the books. Old saves: a merged Feat becomes its survivor; a slot
  that would hold the same Feat twice is emptied, and a Mastery in a slot or as the Capstone is emptied, each with a
  note.
- **Written in:** Book of Feats Lite (43 pages, was 63), Book of Powers (45, was 47), Player Book Lite (59; Stepped
  Feats at a Glance rebuilt, Field Medic's Feat). Backups end in `_Before_FeatMerge`.

## Boon Menu expanded: 10 options to 16 (decided 2026-12-22)

- **Six new options**, placed before Grace (so Grace can hand any of them to an ally):
  - **Hinder:** the target gains one Condition that fits the attack, until the end of its next turn.
  - **Disarm:** knock away or take one thing the target holds.
  - **Extend:** a Power cast with this roll gains one Reach, Targets or Duration upgrade, free (Near to Far, one target
    to several, instant to the scene). The author's own option ("a spell effect extends one rung"). First written as
    Amplify; renamed (2026-12-22) because the Invoker's Novice ability is already called Amplify.
  - **Efficient:** unmark half the boxes you paid for this roll's Effort and Technique, rounded down (at least 1). Half,
    not 1 box, so it is not weaker than Recovery.
  - **Win Them Over:** a successful social Press lands one band further on the Social Result Table, and you get +2 to
    your next social roll against that target this scene.
  - **Bank It:** gain a Boon Token, if you hold none.
- **Filled in without a ruling (easy to change):** an Extend upgrade is free and doesn't count toward the Power's Rank;
  in a chase, Hinder makes the opponent Slowed until the end of its next turn, Disarm makes it drop or lose one thing it
  carries, Extend, Efficient and Bank It work as written, and Win Them Over has no chase reading. On the GM Screen the
  new options are spread over the tier rows of the Boon table, which only lays the menu out.
- **Written in:** Player Book Lite (60 pages, was 59), Quick Start Guide (14; PDF re-exported), GM Screen (1). Backups
  end in `_Before_BoonMenu`. Builder: `core.json` boon_menu, the sheet's Boon line and the Rules tab.

## Quick Start heroes: Threads and a refresh (decided 2026-12-22)

- **Threads:** Brannoc, Rival (the captain of his old company, who kept its colors and its contracts) · Hroth, Lost kin
  (her longship crew, scattered when it sank) · Ysolt, Oath (to the Ashen Rose, to find the Crown) · Odo, Haunted (an
  ancestor followed him out of Karrak Deep to collect the family debt) · Quillon, Debt (the Collegium bursar) · Pip,
  Secret (a year of Velvet Hand dues covered by forged receipts) · Wren, Prophecy (a Greycloak seer says Wren will be
  there when the Thornwood falls) · Lysander, Wanted (by the Saltmarch courts, over the ballad). Each hero page has a
  Thread row, and the guide says a Thread brought in by the GM earns a Boon Token; the Boon table's Bank It explains
  how to spend one.
- **Empty Focus slots from the Cast merge:** Ysolt takes Lead, Quillon takes Ritual (+8).
- **Wren:** Combat (Ranged) is a Focus Skill in place of Combat (Melee) (bow +8, knife +5, Evasion +5, Melee +4).
- **Refreshed to the current rules** (checked in the builder: all eight are legal): one Specialty ability at Novice
  (Hroth's Knockback, Odo's Effort Reading, Lysander's Presence Lock); Origin traits (Giantborn's Prone immunity,
  Stoneborn's darkvision, Sylvan's Charm resistance); Pip's numbers after the move to Chameleon (Short sword +5,
  Evasion +6, Melee +3); Lysander's Cast +5 and Basic Cast +6; Quillon's Adaptable pick is Cast.
- **Written in:** Quick Start Guide (14 pages; PDF re-exported), the eight Quick Start Heroes handouts rebuilt from
  the guide's pages (1 page each; PDFs re-exported), the Extend rename in the Player Book and GM Screen. Backups end in
  `_Before_HeroThreads` (the old handouts are in `_Backups/Quick_Start_Heroes_Before_HeroThreads`).

## Dread track: Haunted becomes Uneasy (decided 2026-12-22)

- The Dread track's second stage (6–10 boxes, −1 Spirit) is now **Uneasy**: Steady · Uneasy · Shaken · Broken. The
  Thread keeps the name Haunted. Written in: Book of Genres (Dread Track table) and Book of Feats (one Specialty's
  Fallout, "If already at Uneasy"); the builder's Specialty data. Backups end in `_Before_Uneasy`.

## Bane Menu: Shaken becomes Fumble (decided 2026-12-22)

- The Bane option "you gain one condition that fits what you were doing" is now **Fumble**, so the Dread track keeps
  Steady · Uneasy · Shaken · Broken. Written in: Player Book Lite (Bane Menu, the condition-duration note, the chase
  Banes) and the GM Screen; the builder's `core.json` bane menu. Backups end in `_Before_Fumble`.

## Full review of the current material (2026-12-22)

- **Scanned:** the six Lite books, the 14 One Page Lite sheets, the 8 Quick Start Heroes handouts, the Auren world book
  and the Vehicles book, for about 120 retired or renamed terms and for Feat and Specialty names that no longer exist.
  The builder's Feats, Specialties and spells re-import from the books unchanged; its Origins, Backgrounds, Threads,
  Boon and Bane Menus, Roles, Archetypes, skills and Genres all appear in the books. Older drafts in WIP (Player Book
  v2, Core Rulebook, the non-Lite One Page folder, All 20 Roles and the rest) are superseded and were not edited.
- **Fixed:** Book of Genres (Chi (Strike) is "an attack with Cast", not Cast (Attack); Epithet "works like Legend,
  narrowed to the one quality the Epithet names", not Specialty Synergy); Affliction Tracker (overreach gives
  Corruption +1, no Corruption check); Sheet Index (Origins: all 22, fifteen lineages and seven circumstances); Start
  Here (notes the full Boon Menu has ten more options); Auren (Haunted leaves the Origins table and is named as a
  Thread; the Grey Cough's Toughness roll is DC 13, on the one DC ladder; PDF re-exported, 18 pages). Page counts
  unchanged. Backups end in `_Before_ReviewFixes`.

## Free rungs (decided 2026-12-22)

- **Free rungs.** One at each even level from 2 to 18, nine in all. Each time you use a Technique (Maneuver, Power,
  listed spell or social gambit), place them on Reach, Targets, Duration or Force, in order along each track, up to
  the ceiling for your level. Nothing is locked in. A free rung adds no Rank and costs nothing, so it comes on top of
  the highest-Rank cap. Impact and "Everyone" are never free. Ceilings: Far · Several · the scene · Force +1 (Levels
  1–9); Distant · hours · +2 (10–15); anywhere you know · +3 (16–20). Fighters, casters and talkers all get them.
- **Basics** take free rungs on Reach and Force only, so a Basic stays one target and instant. A Basic with Force
  crosses at least that many boxes on a hit.
- **Controller, Shaped Technique (Novice Step):** once per scene, one extra free rung that may go on Impact (Major),
  Targets (Everyone you choose), or one rung past your ceiling. It adds no Rank, so the tough-target rule (Rank 3/4/5
  against a Rival, Antagonist, Boss) still has to be paid for. Replaces "add one upgrade without raising its cost".
- **Extend Boon:** one more free rung on Reach, Targets or Duration, on top of your own. "Within your ceilings" was
  filled in without a ruling (easy to change); at Levels 18–20 a hero with every rung placed gains nothing from it.
- **Listed spells:** free rungs go on top of the Step you cast. Filled in without a ruling (easy to change).
- **NPC boxes, from the balance check** (exact d20 odds of a hero's Basic Attack at the Attack benchmark, Effort 0
  and 2, before and after free Force): Veteran Antagonist 180 → 195, Boss 215 → 235; Heroic Rival 60 → 65,
  Antagonist 290 → 330, Boss 290 → 335; Legendary Rival 60 → 65, Antagonist 335 → 405, Boss 335 → 430. Novice and
  Seasoned are unchanged (free Force adds 0–2% there). Encounter Points are unchanged. Not checked by numbers: cheaper
  area Techniques against Minions and Rivals (perhaps half a band easier), whole-scene conditions, and Legendary
  stacking. Playtest these.
- **Written in:** Player Book Lite (Tier Card row, Basics and Techniques with a ceiling table, Basic Cast, Extend,
  Controller Step 1, What Every Level Grants, the Progression Table, Technique Rank and Cost, the NPC table), GM Guide
  Lite (NPC table), Book of Powers (Making a Power, a Level 6 example, Free Casting, the Rank note), Book of Feats
  (Maneuvers), Quick Start Guide and Quillon's handout (the Controller line), One Page Lite: Advancement, Combat and
  Casting, Powers, GM Screen (NPC numbers). Page counts unchanged. Backups end in `_Before_FreeRungs`.
- **Builder:** `core.json` `free_rungs` (levels and ceilings) and the technique rule; the Extend Boon and the
  Controller's Step 1; the Power maker lowers a made Power's Rank by the free rungs it can use; the Powers tab, the
  rules cheat sheet and the sheet's Defenses line show the free rungs.

## Quick Start heroes: labeled pages (decided 2026-12-22)

- **Each hero page labels its parts.** The single "Who" line and the "What you can do" row are replaced by six labeled
  rows, in this order: **Origin**, **Background**, **Role**, **Specialty**, **Feat**, **Thread**. Each row gives the
  name in bold, then what it does. The rest of the page (Abilities, Pools, Track, Defenses, Attacks, Skills,
  Techniques or Spells, Gear) is unchanged.
- **Background Talents added.** They were missing from all eight pages: Brannoc (Soldier: a once-per-scene order that
  moves an ally 1 band), Hroth (Savage), Ysolt (Temple Trained: the Ashen Rose), Odo (Celebrant), Quillon (Academic),
  Pip (Outlaw), Wren (Trained by Nature), Lysander (Criminal), each shortened from the Background's Talent.
- **Fixes:** Ysolt's Shield Bash moves from Spells to its own Techniques row; her Dragon's breath is marked
  (Drakeblood). Odo's Feat reads in full instead of "as the Paladin", so his handout stands alone. Odo's Stoneborn
  line is shortened (the hidden-space clause dropped) and his Sanctuary and Light share a line, so the page still fits.
- **Guide:** a "Reading a hero page" key (Origin, Background, Role, Specialty, Feat, Thread, Techniques, Spells) after
  the Thread paragraph; Choose a Hero now starts a fresh page, so the roster and the key share one. Quick Start Guide
  15 pages (was 14); handouts 1 page each; PDFs re-exported. Backups end in `_Before_HeroLabels` (the handouts in
  `_Backups/Quick_Start_Heroes_Before_HeroLabels`).

## Quick Start heroes: builder sheets, and out of the guide (decided 2026-12-22)

- **The Quick Start Guide no longer prints the heroes.** "Choose a Hero" and the eight hero pages are gone (the guide
  is 6 pages). The guide now says the heroes come as separate sheets; "hero page" reads "hero sheet" throughout, and
  the combat example reads Brannoc's Longsword as +11 with Weapon Specialist, +12 while Healthy. The Thread rule (a
  Thread brought in by the GM earns a Boon Token, at most once per session) moves up to "Your Hero in Nine Numbers".
- **Each hero has two files:** the `.pdf` is the builder's Sheet tab (2 pages), and the `.docx` keeps the labeled
  stat block (the author's choice: "the docx files can be stat-block style"). The sheet carries the hero's concept
  (the trope), Thread, gear, and in Notes the hero's description, Techniques and "Playing" advice.
- **Sheet tab (builder):** the Features page now opens with **Origin & Background** (the Origin's trait and the
  Background's Talent); the box is titled "Origin, Background, Features & Feats". A weapon's notes print beside its
  name. Print spacing is tighter (text 10.5px, smaller box gaps), so a Level 1 sheet prints on two pages; a fuller
  high-level sheet can still run over.
- **Known differences between the sheet and the stat block:** the builder does not add Feat bonuses to its numbers,
  so Brannoc's Longsword shows +10 (his weapon note says +11 with Weapon Specialist) and Pip's Stealth shows +7
  (Shadow Step's +1 is in his Feats); Listed spells show their top Step (Odo's Light shows Rank 2, 2 Mana, where his
  stat block lists the free Step 1).
- Backups end in `_Before_HeroSheets` (the hero PDFs in `_Backups/Quick_Start_Heroes_Before_HeroSheets`).

## Glossary appendix (made 2026-12-22)

The author asked for an appendix listing every JUGGS term with a short meaning and where to read the full rule.
`WIP\JUGGS_Glossary.docx` (and `.pdf`, 14 pages) lists 231 rules terms from A to Z, each with its book, section
heading and page. Filled in without a ruling (easy to change):

- **Page numbers are the books' PDF pages**, since the books print no page numbers; the section heading is given too,
  for printed copies. Pages will drift as the books change: rebuild the glossary after big edits.
- **Long lists are not listed one by one.** Feats, Specialties, Origins, Backgrounds, Threads, skills, spells,
  genres, monsters and vehicles point to their sections. Every Condition, Effect type, Boon and Bane option, Role,
  tier, Ability Score and pool is listed.
- Words with two meanings get two entries, marked: Morale (Ability) and Morale (tracker), Fear (situational) and
  Fear (tracker), Exposed and Exposed (Bane), Force (Effect) and Force (upgrade).

## Auren absorbs Pantara (decided 2026-12-23)

The author wants Auren to be more like Pantara: the two worlds merge and keep the Auren name. Not yet written into
the books; this records the plan.

- **The shape.** The night the Iron Crown vanished is the Sundering: Aurel, the Crownlands and the Empty Throne
  became the Void at the center of a ring continent. Compasses point at the Void; people say rimward and outward.
  The Verge, the band of slipping time around the rim, comes over from Pantara.
- **The calendar stays 312 AC.** Pantara's events are fitted into Auren's 312 years.
- **The Void swells and shrinks unpredictably**, with no pattern anyone can find (like the three-body problem).
  Last year it pulled back for the first time in memory, uncovering ruins of the old Crownlands: new vaults for
  Delvers, and a rush to claim them. The Verge grows staple crops remarkably well, not only wheat.
- **Tone: mostly straight**, Pantara's way, with Auren's humor kept for the Revenue, the Guild and the tables.
- **Castor IX is the Hour-King.** The Imperial Writ was his Ledger of Hours; he was cast into the Void, not dead.
- **Two rival cults:** the Second Telling (bring the Emperor back) and the Cult of the Unpaid (pay the dragons).
- **The Temple of Seers is an order of the Ninefold Church**, at Ilvar. It keeps the register of the moon-marked.
- **The thirteenth moon:** twelve silver moons, one per god; the red thirteenth is the rumored thirteenth god.
  A player can be moon-marked as a **Thread** (foresight flavor, no time powers).
- **The Imperial Revenue** still tries to collect, in dwindling numbers from a shrinking base. Word that they collect
  for nobody has them branded thieves and marked for death. In truth they are trying to pay the dragon arrears
  and save Auren from another Wyrmfall, which can come at any time. Who else they might answer to stays open.
- **Aeroships are common:** every nation has a fleet of some size; most hulls are privately owned, mostly for
  trade, and most wealthy families keep one or more pleasure craft.
- **The Scar** is a place the Void once reached and drew back from; Weird Magic stays there.
- **Heroes start at Novice** as Fourth Class Delvers.
- **Lyric's kidnapping is recent history**, so Lyric can make a cameo later.
- **Origins added to Auren's list:** Forgeborn, Wyldkin, Skyborn.
- **Maps:** one navigational chart of the ring and one map per region, as HTML map sheets like Pantara's.
- **The Pantara books move to `WIP\_Archive`** once Auren absorbs them (not deleted).

### Aeroships and the moon-marked (decided 2026-12-23)

- **Every aeroship needs moon-marked aboard to fly:** Light 1, Medium 1, Heavy 2, Massive 3, Capital 4 (one per
  Section); a military ship carries one more. Each one short gives Handling −2; with none aboard the ship cannot
  lift, and one already aloft starts to fall.
- **Lesser marks.** Many children are lightly marked, enough to fly a ship; a true moon-marked like Lyric stays rare.
  The author asked for a chart of five kinds of mark.
- Filled in without a ruling (easy to change): aeroships rise on a keel of Verge-grown timber that lifts only under
  a moon-marked hand; three ships per size, named with standard ship words (skiff, sloop, schooner, corvette,
  frigate, man-of-war and so on).
- **Approved 2026-12-23:** the five marks (Helmsense, Lodestar, Weathereye, Forewarned; Hour-stop the true mark,
  NPCs only) as an Auren setting rule: any moon-marked character has one of the first four, and the Moon-marked
  Thread stays an ordinary Thread. The fifteen-ship catalog (Sky Skiff, Courier Gig, Picket Kite; Pleasure Yacht,
  Mail Packet, Revenue Cutter; Schooner, Brigantine, Corvette; Merchant Galleon, Sky Palace, Frigate; Grand Argosy,
  Sky Carrier, Man-of-War) goes into the merged Auren book.

### The merge, written in (2026-12-23)

- `WIP\Auren\Auren_A_JUGGS_World_Book.docx` and `.pdf` (version 0.2, 23 pages) are the merged book; the old one is in
  `WIP\_Backups\Auren_A_JUGGS_World_Book_Before_Pantara_Merge.docx`/`.pdf`. New sections: The Language of Auren,
  The Shape of the World (the Void, the Verge and its crops), the realms table, The Verge and the Rim Country,
  Vosk (Skarnvald folded in), The Gods and the Moons, The Moon-marked, Aeroships with the catalog, the Second
  Telling and the Cult of the Unpaid, Origins (Forgeborn, Wyldkin and Skyborn added) and Threads.
- Maps: `WIP\Auren\Maps\Auren_Chart.html` (the whole ring, drawn from Pantara's chart) and seven regional sheets,
  `Auren_Map_1_Crown_Marches` to `Auren_Map_7_Duskspire`. Each regional sheet lists its landmarks, who holds it and
  the trouble, straight from the book.
- The builder has a new story Thread, **Moon-marked** (`moon-marked`).
- The Pantara folder moved to `WIP\_Archive\Pantara`. The ALT.Earth world book still names Pantara as its companion
  volume; that line is left for the author.
- Filled in without a ruling (easy to change): the place names on the map (Vosk's Skarrheim where Vorgast was, Ilvar
  where Corveil was, Port Veyl and Calla where Anzhu and Lo Kaen were, Sethran Landing renamed Cinderford, Duskspire
  near the west rim with the Scar beside it); Hethmoor in the northwestern forest; Karrak Deep in the mountain holds
  above the Saltmarch; the Mirefen in the southeastern deltas; the Ember Peaks in the Vale's eastern mountains; the
  Seers founded 24 AC and joined to the Church at the Concord, about 150 AC; the first keel at Duskspire about 160 AC;
  the Scar about 240 AC; Lyric taken in 310 AC and brought home from the Iron Veil, with the Second Telling's leader
  escaped; the Verge crops wheat, barley, oats, potatoes and rice.
- **Map landmarks placed (2026-12-23).** Every landmark the book lists is now on its regional sheet. Ones inside a
  town are noted under the town's name: Ilvar (the Twelve Cathedrals, the Observatory, the Lamp House), Hentara (the
  Seer house), Salter's Cross (the Council Hall), Dunmere (the Counting House), Port Veyl (the Guildhall of Weights,
  the River Record), Calla (the Marque Market), Merrow (Merrow Light), Duskspire (the Collegium), Kettering (the
  Kettering Yards). Filled in without a ruling (easy to change): Ilvar's lake, with the Drowned Town, just north of the
  city; the Hiring Fields southwest of Salter's Cross; the given-back ground marked on the rim between the Rim Gate and
  the Iron Veil; the Glade of First Graves north of the Undying Court; the Hall of the Ledger and the Lowest Mine east
  of the Furnace Gate; the Burning Grounds west of Stiltwater and the Sunken Baths on the delta coast north of it; the
  Whale Road drawn as a sea lane off Vosk's north coast, and the winter roads as a frozen river from Skarrheim south.

### One-shot: Return to Sender (2026-12-23)

- `WIP\Auren\Adventures\Auren_Return_to_Sender.docx` and `.pdf` (11 pages): a one-shot for six Quick Start heroes at
  Level 1, the heroes' second job after the courier run that ended in a dungeon. The author's outline: escape the
  cells (25% chance to find the gear: a d4 roll of 4), flee into a labyrinth marked "DANGER DO NOT ENTER", meet a lost
  crew (fight or ally), an arena fight to the death, a revolt and a stranger's contract for a favor to be named, then
  the dark streets back to the aeroship, one day lost.
- **Wren is the moon-marked pilot** (author's pick). Wren's Thread is now Moon-marked (it was Prophecy) with the
  Lodestar mark; aeroship skills are not Focus Skills: Navigate +7 (Lodestar +2) and Pilot (Airship) +5. Wren's .docx
  and .pdf are updated; the old ones end in `_Before_MoonMark` in `_Backups`. The builder print lists the two skills in
  Notes, because turning on the Steampunk genre adds a dozen skills and pushes the sheet to three pages.
- Filled in without a ruling (easy to change): the hostile city is Skarrheim in Vosk; the employers are the Guild of
  Delvers in Aerindale; the chest was a Marches peace gift swapped for a Revenue Writ of Arrears; the labyrinth is the
  sealed Imperial Tithe Vaults under the harbor; the lost crew are the Red Lanterns of Port Veyl; the arena is the Bone
  Pit at the Midwinter Games (a sea-troll, an ice bear and two wolves, 48 points: Hard for six); the revolt is the
  thralls and western thanes against Jarl Hrafnhild Ironsong; the Stranger's identity is left open with three options;
  the ship is the Guild's Mail Packet *Patience*. Fights are built to 60 Encounter Points.
- **Chance rolls are d20 (decided 2026-12-23, going forward).** Any roll for an open question or a random choice is a
  d20, each face 5%, and higher is better for the heroes; where fate alone decides, it can be a Luck Roll (d20 +
  Luck). In Return to Sender the gear roll is now a Luck Roll, 15 or higher (it was a d4 roll of 4), and the arena
  monsters turn on each other on a d20 of 18 or higher (it was a d6 roll of 1).
- **Return to Sender, revised (2026-12-23, author's changes).** Past the Bilge the heroes choose one of four tunnels,
  each marked with the warning; whichever they choose leads through the drowned Tithe Vaults, where the Red Lanterns
  are just as lost (no map), and out onto the arena floor. They reach the middle in the dark, a gate closes behind
  them, magical lights flood the dome and the crowd roars. The Bone Pit is now an underground dome hollowed by the
  tides. Toward the end of the fight the sea comes in: a drowning hazard. Filled in without a ruling (easy to
  change): what each tunnel seems to offer; the flood starts when either monster has 23 boxes marked or at round 5,
  and rises over three rounds (Slowed, then Athletics DC 13 or 2 Stamina boxes); a Broken hero under water drowns
  three rounds later unless hauled out; the troll ignores the water; the thralls close the sluices when the revolt
  starts. The adventure is now 12 pages.
- **No "Thane-Moot" (2026-12-23).** The author wants *thane* used only as a title before a name (Thane Sigrun
  Halldottir, like Jarl Hrafnhild Ironsong). Vosk's assembly is now **the Assembly of Thanes** (filled in without a
  ruling, easy to change) in the Auren book, the Vosk map sheet and Return to Sender. Karrak Deep's "Ancestor Moot"
  is unchanged.

## One Core Rulebook, reorganized (decided 2026-12-24)

- **New name, last.** The game will be called **Boons & Banes: A Universal TTRPG**. The rename is the last step; until
  then the books still say JUGGS.
- **One book for players.** `WIP\JUGGS_Core_Rulebook.docx` (and .pdf, 207 pages) gathers the Player Book, Book of Feats,
  Book of Powers, Book of Genres and Vehicles into one book. The GM Guide stays a separate book. The old books are left
  as they were until the author approves the new one. The text of each section is copied unchanged; only
  cross-references ("see the Book of Feats", "Chapter 8") were rewritten to name the new sections.
- **Order:** Introduction (blank; the author will write it) · What You Need to Play (plus Boon Tokens, miniatures
  recommended, and the setting chosen beforehand) · Character Creation (the four steps; Roles and Archetypes; Races;
  Origins; Backgrounds; Threads; Domains and Ability Scores; Skills; Specialties; Feats; Advancement) · Settings and
  Genres · Gear and Equipment (wealth and quality; tech levels and period equipment; items; items by setting; vehicles) ·
  Core Mechanics (with Situational Rules) · Allies, Enemies and Monsters · Powers and Maneuvers · Quick Reference.
- **Race and Origin are two picks.** A hero takes one **Race** (the 15 lineages: Standard to Mycelian) **and** one
  **Origin** (Highborn, Edgeblood, Wyldkin, Augmented, Psionically Emergent, Street Survivor, Bloodline), plus a
  Background and a Thread. Replaces "take one Origin, not one of each". In the builder since 2026-12-24 (old saves: a
  lineage Origin becomes the Race, with its choice and Standard's skill picks).
- **Everything renamed Boons & Banes (2026-12-24).** The builder's title, sheet headers and messages now say
  "Boons & Banes" ("A Universal TTRPG" on the sheet). Saved-character keys and the export format keep the old
  `juggs-builder-…` names on purpose, so old saves and files still load. In WIP, every book, One Page Lite sheet,
  world book, hero card and map now says Boons & Banes, and files named `JUGGS_…` are now `Boons_and_Banes_…`
  (`scripts/import_lite.py` finds either name). Originals are in `WIP/_Backups/Before_Boons_and_Banes`. Not renamed:
  `_Archive`, `JUGGS_Lite_Trim_Decisions.md` (a history log), the `JUGS` folder, `source/`, and this GitHub repo and
  its address (renaming the repo would change the site's web address).
- **Core Rulebook renamed Boons & Banes (2026-12-24).** The rulebook is now `Boons_and_Banes_Core_Rulebook` in WIP
  (221 pages), titled "Boons & Banes: A Universal TTRPG"; every "JUGGS" in its text reads "Boons & Banes". The old
  `JUGGS_Core_Rulebook` files are in `_Backups` (`_Before_Rename`). Not renamed yet: the builder site, this repo, the
  GM Guide, the Quick Start books and hero cards, and the separate Lite books.
- **Glossary in the Core Rulebook (2026-12-24).** The Glossary is now the rulebook's last section (220 pages in all):
  the same 231 terms plus Race, Item, Descriptor and Universal item, with Origin reworded. Each entry gives the
  section and its page in the Core Rulebook; Encounter Points, Afflictions and the supernatural conditions still point
  to the GM Guide. The PDF now carries heading bookmarks. The separate `JUGGS_Glossary` file still describes the old
  books and was left as it was.
- **Quick Start heroes' Origins (author's picks, 2026-12-24).** Brannoc Street Survivor, Hroth Wyldkin, Ysolt Highborn
  (now Reputation 2), Odo Psionically Emergent, Quillon Edgeblood, Pip Street Survivor, Wren Wyldkin; Lysander keeps
  Highborn and takes Race Standard, with +1 Persuade and +1 Deceive (both now +7). Each card gained a Race row; the
  cards' top and bottom margins went from 0.85 to 0.6 inch so all eight stay one page. The builder sheets were
  reprinted (2 pages each). Backups end in `_Before_RaceOrigin`.
- **Placement (author's choice):** Skills follow Domains and Ability Scores; Feats follow Specialties; Advancement closes
  Character Creation. The genre list and the genre rules (Dread, Corruption, Morale, Fear, Weird Magic) form a Settings
  and Genres chapter before Gear.
- **Filled in without a ruling (easy to change):**
  - The Races table's "Typical genres and settings" column (for example Stoneborn: Fantasy, Mythic; Auren (Karrak Deep)).
  - Magical Specialties sit with the other Specialties, and Magic Feats with the other Feats, not under Powers.
  - Gear by setting comes from the builder's item data (the Items book): the item templates, descriptors and building
    questions, then each setting's twelve universal items under local names plus its own items. Where a setting's own
    item shares a universal item's name, its own numbers are shown once.
  - Allies, Enemies and Monsters uses the GM Guide's NPC tier tables, Monstrous Abilities, Minion Groups and Bestiary;
    Encounter Points and the GM advice stay in the GM Guide. A short Allies part says allies use the same tiers and
    points to Animal Companion and Summon Creature.
  - Left out of the new book (still in the old Player Book): the Design Philosophy's first paragraph, the Four Promises
    and "Powers in Brief". The Design Philosophy's Primary Domain paragraph moved to Domains and Ability Scores.

## Specialties become Feats; every Feat is taken again to step up — 2026-12-27

Author's rulings, made to keep the game classless: any character may take any Feat at the tier it becomes available.

- **No more Specialties.** Each of the 19 Specialties (Basher to Artificer) is now an ordinary Feat. It keeps its
  five Steps and its **bonus skills** (granted the first time you take it). It no longer belongs to a Role, and there
  is no free Specialty at creation.
- **Every Feat steps up by being taken again.** Taking a Feat gives its Novice Step; taking it again in a later Feat
  slot gives its next Step, but only once your tier has reached that Step (Seasoned at Level 5, Veteran 9, Heroic 13,
  Legendary 17). Nothing steps up on its own at a tier change except your **first, free Role**. A Feat taken late
  starts at its first Step. Gated Feats have no Steps and are taken once. This replaces "Stepped Feats grow on their
  own at Levels 5, 9, 13 and 17" and "a Feat always works at your current tier".
- **Feats at every odd level, two at Level 1.** Eleven in a campaign: two at Level 1, then one at Levels 3, 5, 7, 9,
  11, 13, 15, 17 and 19. Gated Feats still open at Level 11, and the Level 17 Feat is still the Capstone (any Gated
  Feat, ignoring its requirements other than tier). Replaces seven Feats at Levels 1, 3, 7, 11, 15, 17, 19 plus a free
  Specialty.
- **A further Role is a Feat like any other.** It costs a Feat slot, starts at its first Step and is taken again to
  step up. Only the first Role steps up on its own.
- **No Feat requires a Role.** Requirements may ask for a Feat, a tier, an Ability Score or a skill, never a Role.
  Combat Triage now needs Survive as a Focus Skill; Trauma Specialist needs Combat Triage, Intellect 4+ and Veteran
  tier; Ghost and Titan Strike lose their "or … Role" alternative. Roles show who covers what in the group.
- **One general Fallout.** A Natural 1 on a Big Effort (3 or more boxes) gives Fallout by the Pool you spent:
  **Stamina:** you overcommit and are Exposed until the end of your next turn, or Prone if that fits better.
  **Mana:** backlash; the Effect fails, you lose 2 Mana, and you are Silenced until the end of your next turn.
  **Resolve:** it shows; the target and everyone watching sees what you tried, and the target moves one step toward
  Hostile. (Drafted by Claude from the old Specialty Fallouts at the author's request; the author adopted it.) The 19
  Specialty Fallouts are retired.
- Supersedes "Specialties sit under Roles (C4)", the free Specialty, and "Roles become Stepped" where it says a
  further Role starts with every Step its tier has reached. Rolled out books first, then the builder.

## Resist and Immune; either one stops the Effect's Condition — 2026-12-27

Author's ruling.

- **Resist** an Effect type: its damage is halved. **DI (Damage Immunity)** to an Effect type: no damage from it.
  **Immune** to a Condition: it can't be applied to you. Only Effects deal damage, so only Effects are resisted.
- **DR stays Damage Reduction**: a flat number off the damage (armor, shields, Feats).
- **Any resistance or immunity to an Effect type also stops the Condition that Effect gives**, for every character
  and from any source (a Race, a Feat, a magic item, a spell). A Drakeblood who resists Fire takes half damage from a
  Fire attack and is not Burning.
- **DR against a named Effect type counts** (such as Resist the Void's DR 2 against Void, Necrotic and Psychic): it
  stops that Effect's Condition. Plain DR from armor and shields, against all damage, does not.
- **DV (Damage Vulnerability)** to an Effect type: the boxes it crosses are doubled (work out the hit as usual, the
  overage or the Rank, then double it), and the doubled damage **ignores the Hit Cap**. The Effect's Condition applies
  as normal.
- **Resist (or DR against the type) and DV against the same Effect cancel out**: normal damage, and the Condition
  applies.
- **DI and DV against the same Effect: DI wins** (2026-12-28): no damage and no Condition. A Verdant with a Fire
  Ward or a Feat giving DI to Fire takes nothing from Fire.
- **The old vulnerabilities become DV:** Verdant is DV against Fire, Mycelian against Radiant and Crystalline against Sonic (each was "+2 to
  you"); Forgeborn's substrate sets one resistance and one DV.

## Veilborn, a new Race — 2026-12-27

Author's design, built up line by line with Claude (gift and sign wording drafted by Claude; the Astral and
Elemental sign lists were drafted by Claude at the author's request). Analogs: Aasimar, Tiefling, Genasi.

- **One Race, seven lines**, chosen at creation: Celestial, Fiendish, Undead, Astral, Elemental, Starless, Wyrd.
- **Every line:** at Level 1, Resist its own Effect and one other Effect of your choice (not Healing, and not one
  your line opposes). At **Level 7**, DI to your line's own Effect. At **Level 15**, DI to your chosen Effect as well.
  No Condition immunities. Once per scene, the line's **gift**. One visible **sign**, picked from the line's list,
  which can be covered but never removed.

| Line | Own Effect | Can't choose | Gift (once per scene) | Signs (pick one) |
|---|---|---|---|---|
| Celestial | Radiant | Void, Necrotic | Flare: you and allies in your zone see through magical darkness until your next turn; one ally there unmarks 1 Resolve box | faint glow, metallic hair, jewel eyes, halo light |
| Fiendish | Fire | Radiant | Hellfire strike: on a hit, the target is also Burning | horns, tail, late shadow, ember eyes, brimstone scent |
| Undead | Necrotic | — | When you would become Broken, stay standing with 1 box unmarked | cold skin, slow heartbeat, grave pallor, no breath fog |
| Astral | Psychic | Void, Force | Pick one at creation: hear a thought (one surface thought from a creature in your zone; it doesn't know) · dream-step (move to any zone you can see without crossing the zones between) · mind shield (an ally in your zone ignores the next Condition from a Mind attack this round) | drifting eyes, silver-grey irises, a shimmer about the head, a half-heard whisper |
| Elemental | Pick: Fire, Cold, Electric, Earth, Water, Acid or Sonic | its opposite: Fire: Cold, Water · Cold: Fire · Water: Fire · Electric: Earth · Earth: Electric · Acid: Water · Sonic: Earth | Pick one at creation: burst (after you hit, one creature next to the target takes 1 box of your element and its Condition) · surge (your next attack with your element this turn gets +2 and ignores DR against it) · form (until your next turn, anyone who hits you in melee takes 1 box of your element) | smoky skin, frost-rimmed hair, static-lifted hair, stone-flecked skin, damp skin, green-tinged veins, a hum in the voice |
| Starless | Void | Radiant | Step into the dark: you are Hidden until the end of your next turn, even in plain sight | dimming light, night-sky eyes |
| Wyrd | Picked at creation (any but Healing); the GM names a new one at each Full Rest | — | Use one Technique with your Effect of the day, with no off-Signature −1 | a different sign every day |

- Wyrd's second, chosen Effect stays fixed; only its own Effect changes.

## One choice for your Primary Domain; Domain Mastery is gone — 2026-12-28

- **Your governing Ability sets your Primary Domain** (the C2 streamlining item). Choose the governing Ability, and
  its Domain is your Primary Domain: Initiative, the default social approach and Persuade follow it. Build Points no
  longer decide it. The builder falls back to the most-BP Domain only until a governing Ability is picked.
- **Domain Mastery is dropped entirely**, with no Feat to replace it: no bonus for three high Scores in a Domain. A
  Domain Mastery Feat was drafted and set aside the same day as more complicated, not less.
- The **Veteran cap raise stays as it is**: from Veteran, the other two Scores in your Primary Domain cap at 6.
- Quick Start heroes: **Quillon** loses his Mind +1 (Initiative +4, Mind Defend +4, Basic Cast +10, each Mind skill
  −1). **Lysander**, governing Morale, becomes Spirit-primary: Initiative +2 (Serenity), and Persuade, Deceive,
  Perform, Network and Streetwise +1 each (Morale 5). The other six are unchanged; Ysolt becomes Spirit-primary with
  the same numbers.
- Books updated the same day: Player Book Lite (60 pages), Core Rulebook, Glossary, the One Page Advancement and Social Conflict sheets, Quillon's and Lysander's stat blocks, and all eight hero sheet PDFs (the Sheet tab no longer shows a Mastery corner).

## Progression chart; Level 20 is the Paragon level — 2026-12-28

- The Player Book Lite and Core Rulebook's "Full Progression Table — Levels 1 through 20" is replaced by a fuller
  chart (the author's pick from a chat mock-up): Lvl, Tier, Act / React, Feat, Ability +1 (total), Pools, Free rung,
  Skill rank (Focus / other), Gov. cap, Role Step, Deflect bonus, Hit cap, Effort max, Boon on, in tier color bands
  with each new gain in bold. A new "Reading the Progression Table" explains each column.
- **Capstone\***: the note says the Capstone is the Level 17 Feat, not an extra one (eleven Feats). The author kept
  this rule as is.
- **Level 20 is the Paragon level†.** It adds a **tenth free rung** and further gains, **all to be defined later**
  (the author: "create a Paragon level but define all its elements at a later date"). Open: the Legendary ceiling
  holds exactly nine rungs, so the tenth needs room (Force 4, Impact or Targets were offered). Until it is defined,
  Level 20 plays with nine free rungs; the builder and the "2 to 18" text elsewhere are unchanged.
- **"Paragon" means Level 20 only** (author, same day): Tiers and Levels now calls Levels 17–20 Legendary play and Level 20 the Paragon level; the tier table's "Paragon play" is gone.
- **The Gated Feat Paragon is renamed Inevitable** (author's pick, same day), so "Paragon" names only Level 20. Old saves follow through `js/migrate.js`.
- **Paragon set aside** (author, 2026-12-29): every level stays as it is. Level 20 as it stands, the tenth-rung problem and the ideas for it and for Levels 21+ are collected in `WIP/Paragon.docx` for later. Nothing changes in the books or the builder.

## Spell builder streamlining, first rulings — 2026-12-29

Applied 2026-12-29 to the builder, the Player Book, Book of Powers (spells as recipes, with a Reading a Recipe page), Book of Feats, GM Guide, Glossary, Quick Start Guide, the One Page sheets and the Core Rulebook. Relentless keeps its 2 free Effort boxes (decided 2026-12-29).

- **Ties are unchanged and equal for everyone.** A tie (overage 0) crosses no boxes and gives the hero the Upper Hand
  (the enemy takes −2 on its next roll), for a Basic Attack, a Basic Cast and a Press alike. A condition already lasts
  rounds equal to the overage (at least 1), so the proposed "overage in rounds" baseline duration is the written rule.
- **Signature condition at Effort 1.** On a hit with Effort 1+ (was 2+), your Signature Effect's condition is free.
- **Effort is refunded on a Boon.** When a roll gives a Boon, every Effort box spent on it comes back, automatically;
  you still choose from the Boon Menu as usual. Efficient ("half the paid boxes back") now covers a Technique's cost
  only. A Boon never happens on a natural 1, so Big Effort's backlash is untouched.
- **The rest of the Signature moves to Effort 1 too** (author, same day): the Signature Maneuver is free on an Effort
  1+ hit, the Healing Signature unmarks 1 more box on an Effort 1+ heal, and Relentless counts as Effort 1.
  Relentless keeps 2 free Effort boxes (2026-12-29, author): it is the Striker's Heroic step, and 1 (+1) would be
  among the weakest; the "counts as Effort 1" clause is dropped, since any free box meets the threshold.
- **The Rank floor stays** (author: "you should at least get something for your effort"). A hit crosses the overage or
  the Rank, whichever is higher, up to the Hit Cap, so a paid Technique always crosses at least its Rank. Force stays
  as it is.
- **Free rungs stay as they are** (author): one at each even level from 2 to 18, the same for fighters, casters and
  talkers, placed fresh each use, up to the ceiling for your level.
- **Rank 1 stays at 1 box** (author). Basics stay free; a Rank 1 Technique costs 1 box. A free Rank 1 was weighed and
  turned down: unlimited free healing between fights, a free condition every turn, and it would empty the new Effort 1
  rule. The cheap way to add a condition is Effort 1 with your Signature, refunded on a Boon.
- **One price: a Technique always costs 1 box** (author), at every Rank and tier, from the pool of the Domain used.
  "Or 2 at your tier's highest Rank" goes everywhere it appears (Techniques, Powers, listed spells, crafting, the
  Dabbler Feat's note). Effort is paid as before. The Player Book's "Some Feats say you pay full cost: that is the
  Rank itself" has no Feat left to point to and goes too.
- **The overage is the number; the track you pay for picks the unit** (author). 1 overage is 1 box of damage, 1 round
  (or minute, hour, day) of a condition, and so on. Where the overage is lower than the Rank, the Rank is used (the
  Rank floor, as now). Still to settle: the Duration units and how Targets counts.
- **No tough-target gate** (author). The rule that control or removal needs Rank 3 against a Rival, 4 against an
  Antagonist, 5 against a Boss goes. A condition sticks on any foe; the overage (or the Rank, if higher) sets how long.
- **Lasting effects: time from the step, strength from overage + Rank** (author). A wall, ward, illusion, disguise,
  barricade or buff lasts as long as the Duration step bought; its strength is the overage plus the Rank, added (unlike
  a hit's damage, which takes the higher of the two). Strength is how many boxes it stops or deals, or the DC to see
  through it (10 + strength). A condition left by a hit still lasts overage rounds. Buffs and Maneuvers work the same
  way as spells.
- **Duration ladder: instant (free) · the scene (+1) · hours (+2) · a day (+3, new)** (author). Free rungs are unchanged,
  so their ceiling still stops at hours and "a day" is always paid.
- **Martial lasting effects become Maneuvers** (author): barricade, a defensive stance, camouflage, a snare, a rally
  and sundering armor, added to the ten. Approved as drafted (author, same day); strength = overage + Rank; each costs
  1 Stamina box:
  - **Barricade** (Rank 2, the scene; Craft or Engineering): block one zone's edge with what is at hand. It stops
    strength boxes of harm aimed through it, then breaks. Allies behind it are Hidden from ranged attacks.
  - **Hold the Line** (Rank 2, the scene; Combat (Melee) or Endure): while you do not move, the first strength boxes
    of harm to you or an ally in Close range are stopped. Ends if you move or are knocked Prone.
  - **Lie in Wait** (Rank 3, hours and Several; Stealth or Survive): you and up to 6 allies are Hidden in place;
    finding you is DC 10 + strength. Ends when any of you attacks.
  - **Snare** (Rank 3, hours; Survive or Operate): a trap in one zone. Spotting it is DC 10 + strength; whoever springs
    it is Restrained, and breaking free is DC 10 + strength.
  - **Rally** (Rank 3, the scene and Several; Lead): up to 6 allies in Near range each unmark 1 box and are Inspired;
    together they share strength extra boxes of harm stopped this scene.
  - **Sunder** (Rank 2, until repaired; Combat (Melee)): on a hit, the target's armor or shield loses 1 DR until
    repaired; at strength 6+ it breaks.
  Their durations follow whatever Duration ladder is settled.
- **Force raises the spell's number** (2026-12-29, author). One rule for every number a spell or Maneuver sets: each
  Force rung adds +1 to boxes dealt, healed or stopped, a bonus, or a DC. Healing works like damage: unmark the
  overage or the Rank, whichever is higher. Conditions removed come from Impact. Heal, Lay on Hands, the
  Restorations, Remove Curse and True Strike are rebuilt on the tracks this way.
- **Arcane Shield is a ward** (2026-12-29, author): it stops strength boxes (overage + Rank); Several and the scene
  come from the tracks. The immunity Steps are gone.
- **Permanent effects** (2026-12-29, author): Rank 5, Scene-changing Impact, always with GM approval (Raise the Dead,
  Wither, Void Tear). Raise the Dead's "died within" window uses the Duration ladder: within a round (Rank 3), the
  scene (Rank 4), hours (Rank 5). A day would be Rank 6, so it is out of reach.
- **Countering a Technique** (2026-12-29, author). Counterspell (a spell) and Turn Aside (a new Maneuver) work alike,
  as Reactions, against Techniques only: spells and Maneuvers that have a Rank. Plain attacks and Basic Casts are
  still met with Defend and Deflect.
  - **Sure stop:** the user says the Technique's Rank. Mark that many boxes (Mana for Counterspell, Stamina for Turn
    Aside) and it is stopped, with no roll: the spell fails, or the Maneuver misses. Any Rank can be stopped this way
    if you can pay; the tier cap limits only the Ranks you use yourself. This is the one exception to "a Technique
    costs 1 box".
  - **Cheaper try:** mark fewer boxes and roll (an opposed casting roll for Counterspell, Defend for Turn Aside) at
    −2 for each Rank short. On a loss the boxes are spent and the Technique still takes full effect.
  - **Turn it back:** pay the Technique's Rank +2 and it lands on its user instead (their Disarm drops their own
    weapon; their spell hits them).
  - Counterspell's own Rank buys only rungs: reach, several spells in a round, and at Rank 5 the scene (counter once
    per round without spending a Reaction). Turn Aside is to be written in the apply pass; the existing Counter
    Maneuver stays.
- **Damage riders** (2026-12-29, author). A damage spell carries its Effect's own condition from Rank 1, free: it is
  the Technique's "one small thing" (Fire Burning, Cold Slowed, Electric Stunned, Sonic Deafened, and so on), lasting
  overage rounds where the condition is timed. Rungs that once paid for it are Force. Scenery riders (gear smolders,
  walls crack, ground freezes) are free flavor. Other combat riders (loses its Reactions, powered gear fails, pushed
  1 band, Blinded) are Major Impact. Ten ladders rebuilt; the condition line added to all 16 damage spells.
- **Rebuilt gate ladders approved** (2026-12-29, author), with five fixes: Freeze Solid's Rank 1 is Slowed only; Wall
  of Fire burns from Rank 1 and its Rank 5 is strength +1; Neural Overload loses its Mana feedback; Hold, Sleep and
  Command's usual build is Rank 3. Stun at Rank 1 (Neural Overload, Paralyze, Chain Lightning) goes on the Boss
  balance check in the apply pass. All spell flags are now closed.
- **Boss balance check, done** (2026-12-29, author). With no gate, a Boss can spend a Reaction to end one condition on
  itself, at any time. Bosses have as many Reactions as Actions; Antagonists have none, so they get no shake-off. The
  GM Guide's Stunned limits stay (an opposed Toughness roll, once per scene). One price changes no NPC numbers.
- **Spells with D&D names are renamed** (2026-12-29, author): 59 spells take Boons & Banes names (Burning Hands is
  Flame Fan, Lay on Hands is Healing Touch, and so on); each keeps the old name as its analog ("Other games call it
  …"). Plain words (Heal, Sleep, Haste), Boons & Banes originals and four genre staples (Fireball, Lightning Bolt,
  Wall of Fire, Counterspell) keep their names. Old ids follow through `js/migrate.js`.
- **Verbs by Power Source** (2026-12-29, author). Flavor names only: the skill is still Cast for every Source, and
  rules text may say "cast" for any of them. Arcane casts; Divine and Spirit channel; Psionic projects; Demonic /
  Pact-Bound calls on its patron; Nature / Primal communes; Alchemical brews; Runic / Inscription inscribes; Weird
  Science rigs; Chi / Ki flows; Blood Magic spills; Cybernetic runs; Innate and Void have no verb (you use the
  Power). Putting a Power into an item, by any Source, is infusing. Not used: Manifest (a D&D psionics term), Invoke
  and Weave (the Invoker and Weaver Specialties), Focus (Focus Skills and Focus Items).
- **Counter Power** (2026-12-29, author). Countermind and Arcane Rebound merge into one Universal Stepped Feat, Counter
  Power, with no prerequisite. It works like Counterspell against a spell of any Power Source aimed at you: you
  resist with the Ability the spell is aimed at and pay from that Ability's pool (Body: Stamina, Mind: Mana, Spirit:
  Resolve); a spell with an attack roll is aimed at Body (roll Agility). Sure stop: boxes equal to its Rank. Cheaper
  try: fewer boxes, roll at −2 per Rank short, and on a loss it takes full effect. Steps: Novice once per encounter;
  Seasoned twice; Veteran protect an ally in Close range; Heroic turn it back for its Rank +2 (was Arcane Rebound);
  Legendary any number of times and against area spells. It does not cover Maneuvers (Turn Aside does). Old saves:
  Countermind becomes Counter Power; Arcane Rebound merges into it (its slot opens if Counter Power is held).
- **Several means up to 6 for people** (2026-12-29, author). A spell rung that buys Several and names the people or
  targets it reaches now says up to six (Haste, Aegis, Empower, Caustic Bolt, Purify and the rest; Flicker and Fold
  Space take up to five others). Counts that are the effect itself keep their numbers: Force Dart's darts, Doubles'
  images, the Minions of Corpse Puppet and Summon Creature, Phantom Blade's weapons, Phantom Helper's servants and
  Unseen Hand's hands.
- **Task DCs** (2026-12-29, author): 10 easy, 13 standard, 16 hard, 19 very hard, 23 legendary, the same steps as the
  quality DCs. No book had a ladder; the old How to Play page's "8 easy" is replaced. Written into the Player Book's
  What Overage Does table, the builder's Quick Rules and the How to Play doc.

## Spell labels and utility durations (decided 2026-12-29)

- **Utility lasts the scene.** An effect that harms or hinders no one (a light, sensing, a disguise, an unseen helper,
  understanding a language, comfort in bad weather, a meal) lasts the scene even when built Instant. Instant still
  limits damage, conditions and anything that stops or hinders a foe. This settles 29 spell Ranks (Light, Seek, Sense
  Magic, Sense Malice, Understanding, Unseen Hand, Borrowed Face, Phantom Helper, Weather Ward, Provision, Minor Magic)
  whose labels and texts said "the scene" on an Instant build; no price changes. Written into the Player Book (after
  lasting effects), the Book of Powers' Duration line, Quick Rules and How to Play.
- **"1 round" labels become "Instant"** on the 74 spell Ranks built Instant: the condition still lasts overage rounds.
- **Descriptive labels stay.** A Rank's reach and targets labels may describe the effect more closely than its build
  (Touch or Self for Near, Sight for Distant, Area for Several, "One object", "Up to 3"); the build beside them shows
  the price.

## Armor, Resist, Immune, Vulnerable (decided 2026-12-30)

- **No more DR, DI or DV.** The game uses the common industry words: **Armor** is the flat number taken off each
  hit, from any source ("Light armor (Armor 1)", "Braced: Armor +2", "Armor 1 against Physical damage"); and the
  5e and Daggerheart nouns for an Effect type: **Resistance** halves its damage, **Immunity** takes none,
  **Vulnerability** doubles the boxes (ignoring the Hit Cap), written "Resistance to Fire", "Vulnerability to Sonic".
  Plain verbs ("resists it"), skill names (Power Resist), ability names (Resist the Void) and condition immunity
  ("Immune to Frightened") stay as they are.
  This replaces Damage Reduction (DR), Damage Immunity (DI) and Damage Vulnerability (DV). The rules are unchanged.
- Written into every Lite book, the One Page Lite sheets, the Quick Start Guide and heroes, the ALT.Earth world book,
  the Auren adventure Return to Sender, the builder (data, Quick Rules, gear tab, sheet) and How to Play. Backups:
  `_Backups/Before_Armor_Names` and `Before_Resistance_Names`. Code keeps its internal ids (`dr`, `di`, `signatureDR`) so old saves load.

## Wealth Steps, coin and Purses, jobs and Employer Rank (decided 2026-12-30)

- **Wealth Steps.** Each of the eight Wealth Tiers has five steps, written with the tier (*Struggling 3*). The step
  stays with the character, like level. A tier rises only through **Wealth Milestones** the GM awards (story events:
  a season's steady work, a business, a land grant, an inheritance, a Charter, a title; bigger at higher tiers), at most
  one per adventure. A tier takes its number + 1 Milestones to climb, spread unevenly over the steps (Player Book table;
  `step_milestones` in `data/core.json`).
- **Coin.** Jobs, loot and rewards pay coin (named per Genre). Coin never raises the tier and is never a Milestone.
  A **Purse** is the coin that matters at a tier, ×5 per tier: 10 / 50 / 250 / 1,250 / 6,250 / 31,250 / 156,250 /
  781,250. Before a Wealth check above your tier, spend full Purses of your own tier for +1 each, up to +5; the coin is
  spent either way.
- **Debt** now drops one **step**, not a whole tier (two steps on a failed two-tiers-up check). At Step 1 it drops to
  Step 5 of the tier below.
- **Jobs** pay in Purses of each hero's own tier: Errand 1, Contract 3, Hazard 5, Charter (an arc) 10 and a Wealth
  Milestone. An employer issues the gear a job needs at Standard quality, free; private purchases use the normal rules.
- **Employer Rank** 1–5, separate from Wealth and Reputation; among the employer's own people the GM may let it stand in
  for or add to Reputation. Five ladders, chosen per world or adventure: Guild or union (Apprentice, Journeyman,
  Craftsman, Master, Guildmaster); Company (Hire, Associate, Senior, Manager, Director); Military or mercenary (Recruit,
  Trooper, Sergeant, Captain, Commander); Temple or order (Initiate, Brother/Sister, Elder, Prior, Abbot); Crime family
  (Runner, Made, Lieutenant, Underboss, Boss). Promotion: one mark per finished job; marks equal to the next Rank's
  number earn it, then reset. A failed job earns none; betrayal costs a Rank. Rank 1 is offered Errands, 2 Contracts,
  3 Hazards and leads a crew, 4 picks its jobs and trains Rank 1s, 5 hands out Charters.
- **Auren:** Guild Class is the Guild of Delvers' Employer Rank (Fourth Class = 1 … Named Delver = 5), no longer a
  Reputation reskin. The Bell Company uses the company ladder.
- Written into the Player Book Lite (Wealth), the Core Rulebook, the Auren world book, the Glossary, the builder
  (`wealthStep`, `employer`, `employerLadder`, `employerRank`; Quick Rules rows Wealth and Jobs). Backup:
  `_Backups/Before_Wealth_Steps`.
- **ALT.Earth Clearance** (2026-12-30, author): Clearance is a security protocol, not Employer Rank; it stays a Reputation
  reskin for now. The author may revisit it with a new ALT.Earth adventure.

## Running Wealth and jobs, GM Guide (decided 2026-12-31)

The author approved a GM Guide section, **Wealth and Jobs**, after Milestones and Levels: how big a Wealth Milestone's
event must be at each tier, paying in Purses, setting up an employer, jobs as adventures (with a sample job board),
Rank in play, and debt as a story. Rulings in it:

- **Pace:** about one Wealth Milestone every two adventures.
- **Investing:** a hero who puts 10 Purses of their tier into something lasting (a shop, a ship's share, a farm) has made
  a Wealth Milestone, if the investment holds up in play; it counts as that adventure's one Wealth Milestone.
- **A fixed sum** is divided by each hero's own Purse, rounded down; coin short of a full Purse stays on the sheet.
- **The Wrong Job** (starter adventure) pays a Hazard, 5 Purses each; the Employer's offer in Scene 3 is 10 Purses each.
- Written into the GM Guide Lite only (the Core Rulebook takes just the NPC and Bestiary parts of the GM Guide).
  Backup: `_Backups/Before_GM_Wealth`.
- **Builder** (2026-12-31): tracks Wealth Milestones toward the next step (`wealthToward`, shown only when the step takes
  2 or more: "Wealthy 4, 1 toward 5") and promotion marks toward the next Rank (`employerMarks`, Rank 1–4: "2 of 3
  marks"). Changing the tier or step resets the first; changing the Rank or ladder resets the second.

## Auren job boards (decided 2026-12-31)

The Auren world book's Tables for the GM gained **The Guild Board (d20)** and **Bell Company Postings (d20)**, each
banded Errand 1–6, Contract 7–12, Hazard 13–18, Charter 19–20, with pay per the Player Book and a twist per job.
- **Who may take what:** the Guild offers Errands to Fourth Class, Contracts to Third and Hazards to Second, but since the
  Void pulled back it is short-handed, and a Fourth Class crew may take any Contract or Hazard nobody better wants (same
  pay and mark; still uninsured).
- **Bell Company gear:** a Bell coat and a company cutlass (Standard) for the run; the coat must be returned.
- Backup: `_Backups/Before_Auren_Jobs`. The book is now 29 pages.

## Every roll is a d20 (decided 2026-12-31)

The author ruled that any roll for a choice uses a d20; no book uses another die.
- **Amounts** use d20 bands (1–5 one, 6–10 two, 11–15 three, 16–20 four): Research failure costs 1 to 4 hours, Reputation
  Debt 1 to 4 boxes (Player Book, Core, the Social Conflict sheet), and an ALT.Earth regeneration clause wakes the dead 1
  to 4 days later.
- **Weyden's Weird table** (The Last Sacrament of New Amsterdam) keeps its 8 results over a d20 (1–3, 4–5, 6–8, 9–10,
  11–13, 14–15, 16–18, 19–20); its pool roll is a d20 (1–7 Mana, 8–14 Stamina, 15–20 Resolve).
- **Quick Start:** the first job rolls on the Auren Guild Board, rolling again on 13 or higher.
- **Random tables** are filled out to 20 entries rather than spread over a d20, for variety. The Auren tables What the
  Imperium Buried and Letters from the Revenue are now d20 tables of 20 entries (approved 2026-12-31): the old entries
  are kept, and each table's old closing entry moved to 20. The Auren book is now 30 pages.
- Old drafts in `_Archive` are left as they are. Backup: `_Backups/Before_d20_Only`.

## Feat bonuses standardized (decided 2026-12-31)

The author ruled that Feat bonuses are standardized so fewer Feats are needed. Pathfinder and 5e are used only to spot
obvious gaps, never copied or named.
- **Only three Feats give a standing bonus:** Weapon or Power Training (attacks with a chosen weapon type, or casting
  with a chosen Power Source), Guarded (Defend and Deflect in a chosen Domain) and Skill Training (one Skill or a Skill
  group, social skills included). Every other Feat drops its standing bonus and keeps its tricks; a Feat left with
  nothing of its own merges into another.
- **The bonus is +2 at Step 1, +4 at Step 3 and +6 at Step 5.** Steps 2 and 4 add a trick (a reroll, a second choice, a
  free first use, an ignored penalty, or a share with an ally), each taken from an existing Feat.
- **Rolls outside the groups fold in:** Initiative counts as Deflect, so Guarded in the primary Domain adds to it. A roll
  to resist or end a Condition counts as Defend in that Condition's Domain, so Guarded covers it. Luck Rolls take no
  Feat bonus. Danger Sense, Shrug It Off, Iron Will and Born Lucky keep only their tricks.
- **One-shot bonuses** (one roll after a trigger, or one narrow case: Counter-Stance, Born Leader, Sworn Vow) are allowed
  on the same curve, +2 / +4 / +6 at Steps 1, 3, 5, but never as a standing bonus to a whole group.
- **Armor, pool boxes and damage** use their own curve: +1 / +2 / +3 at Steps 1, 3, 5.
- **Applied (approved 2026-12-31),** with the proposal's recommended answers: a roll takes only one Feat bonus (the
  highest); each bonus Feat may be taken for a different weapon type or Power Source, Domain, or Skill, and each target
  keeps its own Steps (the builder's `featTarget`); a Skill group is the Social rolls (any Press or Hold) or one skill
  family (Combat, or a family in brackets such as Psi or Lore), never a whole Domain; penalties to others and healing
  amounts are unchanged.
- **99 Feats became 91:** Weapon Specialist, Hard to Hit and Versatile Training became Weapon or Power Training
  (`weapon-training`), Guarded and Skill Training. Brutal Strike merged into Basher, Counter-Stance into Duelist, Steady
  Aim into Sharpshooter, Steady Presence into Anchor, Born Leader into Warden, True Sight into Seeker, Shadow Broker into
  Broker, Master Deceiver into Chameleon. Warden of the Group (Gated) is cut: it is the merged Warden's Legendary Step.
  New: **Rider** (Body; Ride, Drive or Operate as a Focus Skill), the one gap Pathfinder and 5e both point to, mounted
  and vehicle combat. Old ids are in `js/migrate.js`; a renamed or merged Feat taken twice keeps both Steps.
- **Departures from the draft:** Braced stays Armor +2 (it is a Condition, also given by Granite Skin and the Boon
  Menu), so Unbroken Guard's Step 3 is "+4 to your next Defend" instead of more Armor. Basher drops Reckless, Berserk
  Threshold and Frenzy (Battle Fury has them). Twin Weapons and Keep Your Cool no longer say "fills the gap of" a
  D&D feat. Stray leftover lines "Design Summary" (Book of Feats) and "SPIRIT FEATS — …" (Book of Powers) were removed.
- **Other books:** the Player Book's Feat list and Archetypes (Fighter: Weapon or Power Training; Ranger: Marked Prey,
  since Steady Aim is now its Sharpshooter; Spirit Healer: Anchor), Braced's source (the Unbroken Guard Feat, also on the
  Conditions sheet), the Quick Start Guide example (Longsword +12, +13 while Healthy: a 9 makes 22, overage 12), and the
  Quick Start Heroes: Brannoc (Weapon or Power Training, blades, +2; new Riposte), Hroth (Cleave; Battle Fury +2), Ysolt
  and Odo (Unshakeable Faith's Step 1), Pip (Shadow Step's +1 off: Stealth +7), Wren (Sharpshooter in place of Steady
  Aim: Longbow +8). Backup: `_Backups/Before_Feat_Standardization`.
- Draft and examples: `docs/drafts/Feat_Standardization_Examples.md` and `Feat_Standardization_PROPOSAL.md`.
- **Twin Weapons** (2026-12-31, author): its second attack costs 2 Stamina, then 1, then is free once per encounter;
  Step 4 adds an off-hand guard, +4 to your next Defend this round after the second attack; Step 5 makes the second
  attack free once per round, and the Defend bonus +6.
- **Rider and mounts** (2026-12-31, author): a riding beast is a Light vehicle of the Mount type (as the Vehicles
  catalog's Riding Horse already is), and its rider is its Pilot, rolling **Agility + Ride** instead of Acuity +
  Operate (Deflect still uses Acuity). Rider's Step 5 is now: once per scene, when you Ram, your mount or vehicle takes
  none of the overage, and the target is knocked Prone (a vehicle loses its next Move). Steps 1–4 stand as drafted.
- **Feat penalties** (2026-12-31, author): a penalty a Feat puts on someone else is always −2, like the free attack
  at −2. Guarded's Step 2 (an attacker who misses you) goes from −1 to −2; Chameleon's Step 2 (investigating your
  deception) and Broker's The Leverage go from −3 to −2. Duelist's refused Duel, Iron Negotiator and Confidant were
  already −2. Penalties you take yourself (a free attack at −2) and Condition penalties are not Feat penalties.

## Redundancy pass (editorial, 2027-01-02)

The author asked for every repeated passage in the Core Rulebook to be cut, then the other books checked. No rule
changes: each cut keeps one full statement of the rule (and a short pointer where a reader would look for it).

- **Fixed in the book itself** (WIP and build copies), so the Core inherits it:
  - *Player Book:* the second "twelve minutes"; the Signature and Power Source lines of Step 2 that repeat the
    Signature Effect section; the old Role definition ("the relationship you have to magic"); "Prerequisite: No
    prerequisite" on each Role (the Step tables already say it; Face keeps its tip); the Role → Suggested Feats table in
    Feats in Brief (each Role lists its own); three of the five Background intro paragraphs; every Background's Ability bonuses, which
    named each Score twice ("Strength +1, … Strength (…)" is now "Strength +1 (…)"); the fifteen identical "Genres:
    Fantasy and any setting where the role fits." lines, said once above the entries; the bare Domain list at the top
    of Domains and Ability Scores, now replaced by the three Domain blocks that sat under Skills; the Skills line and
    paragraph restating social approach Abilities; the fourteen "Reading the Progression Table" column notes (one line
    now points to where each rule lives); the Capstone restated under Tiers and Levels; Technique Rank and Cost; the old
    "Melee and Ranged" paragraph; the Movement Summary lines the Range Bands already give; the Maximum Effort line (Tier
    Card); two restatements under Conditions; "once per week" for magical rest, said twice; the Social Conflict and
    chase Bane restatements; two Wealth notes.
  - *Book of Genres:* the second intro, "Decide at Session Zero" (said just above), the Shared Genre Skills note (the
    list's own intro says it), the Status Trackers sentence repeated from Status Trackers, the Dread "clears slowly"
    note, and Tainted's sources and clearing said three times in Weird Magic.
  - *Vehicles:* box counts and System bands that the Systems table gives; the "when a System breaks" list (the
    Broken column), keeping Breached and Venting; the Effort line given in the crew table; "strain replaces Heat" and
    "every weapon lists strain", each said twice.
  - *Book of Powers:* Reading a Recipe's recap of the five tracks, Casting, free rungs, Effort and lasting effects
    (Making a Power, a page earlier, has them); "1 Mana at every Rank" said three more times; "Here, Rank always means
    Rank" (a leftover).
  - *Feats (data, Book of Feats, Book of Powers):* the 26 Feats with an "At the table" paragraph that restated their
    text now have one text, with every fact the restatement added folded in (Armor Training's +1 Armor, Dabbler's Ranks
    by tier, Arcane Supremacy's Rank 5 limit, and so on). Counter Power's text is its former At the table. In 31 Step
    cells of the merged Role-style Feats, the "At the table:" recap is cut and only what it added is kept.
- **Core only** (`rb_build.py`; the standalone books keep these, since each must stand alone): the Feat counts and
  bonus-skill rule in Feats at a Glance (How Feats Work, next, says them), the Role rules in How Feats Work, the Magic
  Feats' restated Feat rules; the Boon Token Milestone (What You Need to Play); "every character takes one Race, Origin
  …" in the build's intros; the Corruption rule in the Bane Menu and Power Sources (kept in Status Trackers); the Hit
  Cap in the NPC notes; Minion Groups' copy of the Minion rules; the Effect table again after Weird Magic; and in
  Powers and Maneuvers, Powers in One Page (all but its first paragraph), Making a Power's Rank 1 base, upgrade table,
  free rungs, lasting effects and Free Casting (Core Mechanics teaches them), and Reading a Recipe's Minion and Stun
  notes. "Two Limits" is now "Story-Changing Magic".
- **Checked, nothing to cut:** GM Guide Lite, Quick Start Guide, Effects and Conditions, the Glossary, the One Page
  sheets. Table-style repeats are kept on purpose: spell recipe lines and By Rank ladders, "As written above" Steps,
  the Quick Reference tables.
- **Warden's Battlecry** (2027-01-02, author): no roll, and it reaches allies in Near range who can hear you (the old
  text said "a Morale-based Lead roll" for every ally who can hear; its At the table said no roll, Near range). It still
  costs an Action and 1 Resolve, once per encounter. Also flagged, not changed: Genre
  Rules says "Three Overlays" and then "All four Overlays" (fixed in Settings replace Overlays and Genres); the Dread Pool "renames the Resolve wound tiers" but is
  later "separate" from Resolve; and several Fantasy item names in Items by Setting are D&D item names.
- The standalone Glossary's page numbers were refreshed from new exports of the six books (129 of 253 had moved,
  some since the Feat standardization); its text is unchanged. The Core is now 228 pages (was 235).
- Backup: `_Backups/Before_Redundancy_Pass`.

## Fantasy item names no longer D&D's (decided 2027-01-02)

The author asked for the 13 signature D&D item names in Items by Setting (Fantasy) to be renamed. What each item does
is unchanged: Flame Tongue → **Emberbrand**, Cloak of Elvenkind → **Shadowweave Cloak**, Bag of Holding →
**Bottomless Satchel**, Bag of Tricks → **Menagerie Pouch**, Figurine of Wondrous Power → **Waking Figurine**, Deck of
Many Things → **Deck of Fortunes**, Horn of Valhalla → **Warhost Horn**, Instrument of the Bards → **Heartstring Lute**,
Ioun Stone → **Halo Stone**, Robe of the Archmagi → **Mantle of Warding**, Rod of Lordly Might → **Sixfold Rod**, Manual
of Bodily Health → **Tome of Becoming**, Portable Hole → **Folding Pit**. The Fantasy-only items' ids changed with their
names; saved characters keep their own copy of an item's name, so no migration is needed. Kept as generic: Potion of
Healing, Winged Boots, Adamantine Armor. Not yet renamed (D&D names that read as plain description): Everburning
Torch, Sending Stone, Gem of Seeing, Stone of Good Luck, Chime of Opening, Wand of Web; and the item templates'
example lists still name D&D items (Belt of Giant Strength, Bracers of Defense, Luck Blade and others).

## Settings replace Overlays and Genres (decided 2027-01-02)

- **One word: setting.** "Overlay" and "Genre" both become *setting* everywhere players read them (the books, the
  Core, the builder). Magic and Powers, Horror and Weird Magic were already listed as settings; they are simply
  settings that can be combined with another (Fantasy with Magic and Powers, say). "Magic Overlay only" becomes
  "settings with magic". Data ids and file names (`genres.json`, the Book of Genres file) stay as they are.
- **Setting tracks.** The core Abilities and pools never change. Some settings add a track, for depth when the
  normal rules need more deadliness.
- **Tainted** (0–5) belongs to Horror (gothic horror included), Cthulhu, Weird Magic, Weird West / Pulp and Dark
  Renaissance. Before, Genre Rules said "three Overlays" and then "all four Overlays", and Cthulhu was left out.
- **Dread is its own track** (15 boxes at first; 0–5 since the Stage Ladder below), separate from Resolve, and no longer called the Dread *Pool*. Filling Dread
  does not mark Resolve and unmarking Resolve does not clear Dread (the old text said the Dread Pool "renames the
  Resolve wound tiers"). Kept as written: a Broken crisis on the Dread track, and Paralysed on the Fear tracker, each
  still fill 2 Resolve boxes. Dread comes with Horror, Cthulhu and Dark Renaissance (the settings that use Horror
  Checks or Sanity Check).
- **Tainted**, as written in Setting Rules (editorial, from the book's own rules): Corruption's scale, with the same
  effects at 3+ and 5 and the same clearing. Weird Magic adds to it when you cast; in the other Tainted settings the
  GM adds 1 for contact with the unnatural, such as Mythos lore or an unholy bargain.
- **Corruption's first stage (1–2) is now Stained** (author, 2027-01-02), so the name no longer clashes with the
  Tainted track: Clean · Stained · Marked · Claimed. Written in: Book of Settings (Corruption table and clearing
  note), GM Screen, ALT.Earth (Fracture), the builder's sheet.
- **Vampirism's stage 0 is now Kissed** (author asked for a rename, 2027-01-02; "Bitten" was taken by Lycanthropy's
  stage 0). It was also named "Tainted". Written in: GM Guide, One Page Affliction Tracker, `data/afflictions.json`.
- The builder's sheet shows Dread and Tainted only when a setting that adds them is on (`tracks` in
  `data/genres.json`); the Weird Table's results now say "Add 1 Tainted".
- **One Skills list, one Feats list.** Every skill (universal and setting skills) goes in one list, and every Feat in
  one list, each naming the settings it works in. Each setting's section then names its skills instead of repeating
  their definitions.
  - **Skills.** The Book of Settings' Setting Skill List is now one table of all 112 setting skills (Domain, Ability,
    Settings, what it does); the old index table, the Shared Setting Skills table and the 19 per-setting tables are
    gone. A skill's settings come from `data/skills.json`. Where a setting's row only restated the skill it was
    dropped; where it added a rule or a real change of scope it was kept as a note ("In Cthulhu it…"): Occult,
    Exorcism, Sanity Check, Medic, Shoot, Hack, Surveillance, Law, Interface, Beam Weapons, Barter, Alchemy and
    Psi (Attack). Streetwise's two texts were merged, "Used in …" sentences dropped (the Settings column says it),
    and "Lightsaber" became "energy-blade". The Player Book's Complete Skill List gained a Settings column. In the
    Core, Setting Skills closes the Skills chapter.
  - **Feats.** The Player Book's "Stepped Feats at a Glance" is now "Every Feat at a Glance": all 91 Feats (Stepped,
    Gated and Magic) with Domain, Kind and Settings. Judgment calls, for the author to check: every Magic Feat and
    Counter Power and The Complete Operative: settings with magic (Magic and Powers, Psionics, Weird Magic); Net Diver,
    System Exploit and Zero-Day: Cyberpunk, Transhumanist, Interstellar, Space Opera; Weird Touched: Weird Magic;
    Spiritual Armor and Seeker: settings with the supernatural. Every other Feat: all settings.
- **D&D names** other games also use (Everburning Torch, Sending Stone, the template examples) stay as they are.

## The Stage Ladder: one 0–5 scale for every staged track (decided 2027-01-02)

The author asked for one way to measure stages and make them complicate the character ("stage 1 gives a minus 1 to
interactions with non-whatever"). Corruption, Tainted, Dread, Fear and all six Afflictions now run on the **Stage
Ladder** (Book of Settings, Status Trackers):

| Stage | Who notices | Penalty | Resist |
|---|---|---|---|
| 0 | No one, unless they look closely | None | — |
| 1–2 | Anyone who looks (Observe DC 13) | −1, −2 | DC 13, 14 |
| 3–4 | Anyone, with no roll | −3, −4 | DC 15, 16 |
| 5 | Everyone | −5 | DC 17 |

- **The penalty rises by 1 per stage, to −5** (author: "each bump on the scale, it should be increasingly harder to
  maintain civility"). It applies to social rolls with *outsiders* who notice for Corruption, Tainted and Afflictions
  (Corruption and Tainted: anyone untouched by the supernatural, so Corruption's old "−1 with those who sense the
  supernatural" is flipped); to all Spirit rolls for Dread; to rolls toward or against its source for Fear. It
  replaces the tracks' old, smaller penalties (Lycanthropy 3's −2 with anyone who knows, Ghoul Fever 2's −2 on first
  impressions) rather than stacking.
- **Resists are DC 12 + stage** (author's pick): DC 13 at stage 1, matching the game's usual DC 13, up to 17. Every
  Affliction Compulsion now uses it (Lycanthropy 3, Vampirism 3, Ghoul Fever 3: DC 13 → 15; Fae Bargain 3: DC 16 →
  15). The cure rolls (DC 13 + stage, DC 16 + stage) are unchanged.
- **Stage 5 is a last stand, not the end** (author: the character goes to the GM as an NPC "once that character fails
  his save for −5. until that point the character still has a chance to be redeemed or cured"). Whenever the
  Affliction pushes them, the player resists at DC 17; the first failure hands the character to the GM. Lycanthropy's
  and Fae Bargain's cures now work at stage 5 until that resist fails. Doom 5 is unchanged (death at the next Broken).
  Corruption and Tainted 5 (Claimed) keep their once-per-session GM consequence, now with −5.
- **Lycanthropy follows the moon** (author): who notices and the social penalty apply only on the three nights around
  the full moon.
- **Outsiders** (judgment call, written into each Affliction in the GM Guide, the Affliction Tracker and
  `data/afflictions.json`): Lycanthropy, anyone outside the pack; Vampirism, Mummy Rot and Ghoul Fever, the living;
  Fae Bargain, mortals; Doom, anyone who notices the doom on you.
- **Dread is now 0–5** (author's pick), not 15 boxes: Steady 0, Uneasy 1, Disturbed 2, Shaken 3, Harrowed 4 (new
  names, judgment call), Broken 5 (the crisis, still filling 2 Resolve boxes); −1 Spirit per stage. A failed Horror
  Check is Dread +1, a natural 1 is +2, a natural 20 is −1 (the margin ÷ 3 rule is gone). Each way of clearing Dread
  clears 1 (divine healing 2 with extra Mana; an act of faith 1 or 2); the Anchor's Lighthouse clears 1 (was 3 boxes).
  Shaken's separate −1 on trust rolls is gone.
- **Fear is now 0–5** (author's pick): Calm, Unnerved −1, Frightened −2 (the Frightened condition's −2 is the same
  −2), Terrified −3 (flee or freeze), **Panicked −4** (new: drop what you hold and run), Paralysed −5 (incapacitated,
  fill 2 Resolve boxes).
- Builder: the sheet's Dread and Fear trackers have 5 boxes, and the hint line states the ladder; `validate.py` checks
  each Affliction has stages 0–5 and `outsiders`.
