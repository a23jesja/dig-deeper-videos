# Short 3 (Emu look): London Bakers Hid a Trapdoor in Their Tables (1327): script STOPP (step 1 of 2)

**Status:**
- Draft for the script decision, 30 Nov 2026.
- Nothing is built, nothing is recorded, and no paid call has been made. The only API call was the balance read.
- Nothing is published without Jesper's own yes.

**The topic:**
- Short 4 in batch 1 (`granskning/manus-batch-1/manus-v3.md`, commit 31c97a8).
- Next in the build order after Blackbeard.

**The voice:** the approved narration is used word for word. Only the source label for line 12 is corrected (see "What changed").

**The picture:** the shot list is redone for the Emu look:
- code-drawn toon figures over our own Blender plates in day light, as in Blackbeard;
- action every 1–2 s.

**The sources:** read again today; see `kallkontroll.md` in this folder.

## Title, hook and length

- **Title:** London Bakers Hid a Trapdoor in Their Tables (1327)
- **Hook, voice and screen from frame 1:** "This baker's table had a trapdoor." On screen: THIS BAKER'S TABLE HAD A TRAPDOOR. That is six words, and the voice is on frame 1.
- **Loop:** the last line, "...check under the table.", cuts straight back to frame 1, under the table.
- **Length:** about 49 s (123 words at 2.5 words a second). The exact times come from the takes.

## Narration (approved in manus-v3; unchanged)

| # | Voice | Line | Mark | Chars |
|---|---|---|---|---|
| 1 | George | This baker's table had a trapdoor. | [SOURCE] | 34 |
| 2 | George | London, 1327. People brought their own dough to the baker's oven. | [SOURCE] | 65 |
| 3 | George as Sir | One loaf, please. My own dough. | [OWN] | 31 |
| 4 | George | The baker set it on his table, over a hidden hole. | [SOURCE] | 50 |
| 5 | George | Underneath sat a servant, in secret. | [SOURCE] | 36 |
| 6 | George | He opened a little door and pulled the dough away, bit by bit. | [SOURCE] | 62 |
| 7 | Will (servant boy) | ...Bit more. | [OWN] | 12 |
| 8 | George as Sir | Has my loaf shrunk? | [OWN] | 19 |
| 9 | George | Then the trick was found out. Nine more bakers had the same table. | [SOURCE] | 66 |
| 10 | George | The men caught with dough under the table stood in the pillory, with the dough hung round their necks. | [SOURCE] | 102 |
| 11 | Daniel (baker) | It's not mine. | [OWN] | 14 |
| 12 | George | The city's record adds: do it again, and you'd stand there a whole day, then leave London for good. | [SOURCE], one source, named | 99 |
| 13 | George | So if your loaf looks small... | [OWN] | 30 |
| 14 | George as Sir | ...check under the table. | [OWN] | 25 |

**[OWN] lines:** five. They carry no fact. Sir Digsworth appears, and his lines are George's voice.

## ElevenLabs pre-count (no recording before the script decision)

| Voice | Characters | × 3 takes |
|---|---|---|
| George (narrator) | 544 | 1 632 |
| George as Sir | 75 | 225 |
| Daniel (baker) | 14 | 42 |
| Will (servant boy) | 12 | 36 |
| **Sum** | **645** | **1 935** |

- **Balance read today, before anything else:** 5 848 of 40 000 used.
- **After the recording:** about 7 800 used.

## What changed since manus-v3

- **The source of line 12.** manus-v3 called it "Riley's translation of the City's Letter-Book E". Riley's own footnote 25 says the account "is no longer to be found there" (in the Letter-Books). He translated it from the City's *Assisa Panis*, fol. 79 b, kept at Guildhall.
  - Sharpe's calendar of Letter-Book E, read today, does not have the case.
  - The voice says "The city's record adds", which is still right.
- **Nothing in the voice changes.**

## The sets (Blender, `--light day`, as in Blackbeard), and what is new

Two new places, built as day-only geometry like Blackbeard's office, away from the ship, which is hidden with `no_ship`.

### 1. The bakehouse

| What | Status |
|---|---|
| The room: about 4.4 × 3.6 m, plaster over panelling, plank floor, a window in the back wall with the day sky | **Reused** from the office (wall, panel and floor materials) |
| A brick oven in the back wall: a dome, its mouth glowing orange, with a warm light inside, so the room has two lights (window and oven) | **New** |
| A doorway in the side wall | **New**. The door leaf is drawn in toon, so it can swing on the hand that pushes it. |
| A shelf with loaves | **New** |
| The table, cloth, dough, basket and peel | Drawn in toon, not in the plate. This is the lesson from Blackbeard's desk: a plate table cannot stand in front of a drawn figure. |

### 2. The street

| What | Status |
|---|---|
| Ground: packed earth with a gutter down the middle | **New** material |
| Two rows of timber-framed houses with jettied upper storeys: plaster boxes, dark beam strips, the upper floor overhanging | **New** (Charleston's houses were plain boxes) |
| The bakery's open shop front | **New**. Its hanging sign (a loaf) is drawn in toon. |
| Old St Paul's down the street, its tall spire over the roofs | **New**, from the church-tower piece. It is used for "until Vespers" in shot 20. |
| The city gate: a stone gatehouse with an arch | **New**. Its two wooden doors are drawn in toon, so they can be pushed shut by the gatekeeper's hands. |
| The pillories, the cart and the nine tables | Drawn in toon |

### Light and time

- High sun and sky outdoors, as in Blackbeard's day look.
- **Shot 20:** three or four plates of the same camera, with the sun lower in each. They are cross-faded, with the pillory's toon shadow turning with the sun. This uses the existing per-shot plate list (`lamps` style), now with sun angles.

## How figures enter, with no walk cycle

No shot needs a gait, so no gait sheet is needed.

| Shot | How |
|---|---|
| 2 | The bakehouse door, drawn in toon, swings open in Sir's hand over 6 frames. He is already standing in the doorway, holding the cloth-covered bowl up at chest height like a trophy. He does not step: his weight sinks onto his heels, his chest swells, and the bowl lifts. |
| 12 | The same door, flung open in the serjeant's hand. He stands in the doorway with the mace. |
| 4, 17, 22 | Cut-ins: Sir is already in place when the shot starts. |
| 21 | The man with the bundle stands outside the gate. The gatekeeper's two hands push the doors shut toward us, so the man never moves. |

If a later decision wants him to walk in, I would make a short gait sheet first (one STOPP, about 2 s, side and three-quarter views). It is not in this plan.

## Hands and the trapdoor

The table is the same drawing in every shot.

**From above (shots 4, 5, 6, 9):**
- the board is drawn as a thick slab;
- a faint square seam sits a third of the way in from the right, and it is the same seam in every shot.

**From below (shots 1, 7, 8, 10, 13):**
- the same square shows as a little sliding door, a "wicket", running in two rails;
- a knob on its edge.

**The door moves only with the boy's fingers on the knob.** There is no door motion without a hand on it.

**The dough is one lump, with its size kept in a ledger.**
- The lump on top shrinks only on the frames where the boy's pinch pulls a piece through the hole.
- Each piece then sits in his basket, so the basket fills by the same pieces.
- The shrinking seen from above (shot 9) and the pinches seen from below (shot 8) follow the same ledger, so the two shots agree over the cut.

**The pinch.**
- The boy sits cross-legged right under the hole, so his raised hand reaches it within his arm's length (`armKeep`).
- His fingers close on the dough, pull down over 4 frames, and drop the piece into the basket.

**The baker's slap (shot 5).**
- Two hands, palms down, come down over 5 frames.
- The dough flattens only when the palms touch it.
- The hands lift again over 5 frames, and a puff of flour rises from the slap.

**Sir's bowl and loaf.**
- The bowl is carried in both hands.
- The tiny loaf is the same size in shots 11, 17, 22 and 23: a fixed prop size.

## The pillory

The pillory is drawn in toon: a post and two boards, with three holes (head and both hands).

- **There is one pillory per baker.** Two bakers stand side by side, matching "the men" in line 10.
- **The figure is drawn first, then the board over its neck.** The hands sit in the two side holes at shoulder height, close beside the head. That is within the arm's length (`armKeep`; the elbows bend), and the toon never reaches above its head.
- **One string per baker:** it runs from the back of the neck, under the board, to a lump of dough on the chest.
  - The dough swings only when something touches it: the pigeon landing (shot 16), and Sir's loaf held beside it (shot 17).
  - The swing fades over 20 frames.
- **The second baker wears his own dough** (line 10: "with the dough hung round their necks").
- **Our baker is never named.** Riley's record says Brid himself was not found with dough (see `kallkontroll.md`), so the picture never says the pillory baker is John Brid.

## The checks carried over from Blackbeard (where it took longest)

1. **No arm stretches.**
   - `armKeep` is set wherever a hand reaches far: the pinch, the slap, the bowl, the pillory hands, the serjeant's tablecloth whip and the gatekeeper's push.
   - Before every film STOPP, a measuring render (`armlog`) gives a table per frame: each arm's length against the same figure's hanging arm. Every arm stays within ±15 %, and so far they stay at 1.000.
2. **No hand step over 150 px a frame.**
   - Every move eases with `soft` (top speed 1.25 times the mean) or runs on an arc about the shoulder.
   - Fast moves (the door fling, the tablecloth whip, the slap) get at least 5 frames.
   - The same table lists every hand's step.
3. **Things look the same over every cut.** A sheet with both sides of each cut, side by side, is made before the STOPP. It covers:
   - the dough's size, from the ledger;
   - the basket's fill;
   - the tiny loaf's size;
   - the mace in the serjeant's right hand;
   - the bowl's cloth;
   - the trapdoor's seam;
   - the strings on the necks;
   - the door open or closed.
4. **No effect without a cause.**

   | Effect | Its cause |
   |---|---|
   | The dough shrinks | The pinches |
   | The door swings | A hand |
   | The flour puffs | The slap |
   | The monocle drops | Sir's eyebrows shooting up (shot 11) |
   | The dough swings | The pigeon or the loaf |
   | The gate shuts | The gatekeeper's hands |
   | The light changes | The sun's position, in shot 20 only |

5. **Kept from the earlier rules:**
   - no head cut by the frame while still;
   - no caption over a face or a hand;
   - every prop held by a visible hand;
   - two fresh whole-film sweeps on the first film STOPP;
   - no footsteps or creaks in the sound.

## Shot list (Emu look)

Times follow the approved script's estimate and will be set from the takes.

| # | Time (s) | Line | What visibly happens (action every 1–2 s) | Figures | Set | Props |
|---|---|---|---|---|---|---|
| 1 | 0.0–2.4 | 1 | **Frame 1, under the table in the bakehouse's half-dark:** the little door already half open, the boy's fingers on its knob. He slides it fully open (4 frames), reaches up, pinches the dough sagging through the hole, and pulls a piece down. Hook text from frame 1. | boy | bakehouse | table from below, dough, basket |
| 2 | 2.4–4.6 | 2 | The bakehouse door swings open in Sir's hand. He stands in the doorway with the cloth-covered bowl held up like a trophy; the bowl lifts, his chest swells. "London, 1327" on screen with the voice. | Sir | bakehouse (door) | bowl, door |
| 3 | 4.6–6.8 | 2 | Wide: three townsfolk stand in a line with bowls, shifting their weight (no walking). The baker draws loaves from the glowing oven on a long peel, in two hands, and tips them onto the shelf. | baker, 3 townsfolk | bakehouse | peel, loaves, bowls |
| 4 | 6.8–9.8 | 3 | Over the table: Sir lifts the cloth off the bowl and tips his dough onto the board. "One loaf, please. My own dough." The baker's grin widens too far; his brows go up and down twice. | Sir, baker | bakehouse | dough, bowl, cloth |
| 5 | 9.8–12.0 | 4 | Close, from above: the baker's two hands slap the dough down exactly over the faint square seam. Flour puffs. | hands | bakehouse | dough, seam |
| 6 | 12.0–14.0 | 4 | The baker shapes the dough, whistling (pursed lips), his eyes sliding to Sir and back. | baker | bakehouse | dough |
| 7 | 14.0–16.5 | 5 | The baker's hand lifts the hanging tablecloth: under it, the boy sits cross-legged beside a half-full basket of dough. Finger to his lips at us, then a wink. | boy, baker's hand | bakehouse | cloth, basket |
| 8 | 16.5–18.9 | 6 | Close, from below: the boy slides the little door open, pinches dough and drops it in the basket, twice. The basket fills by those two pieces. | boy | bakehouse | trapdoor, basket |
| 9 | 18.9–21.3 | 6 | From above: the baker pats the dough. Between pats the lump is smaller by exactly the two pieces. He keeps whistling. | baker | bakehouse | dough |
| 10 | 21.3–22.5 | 7 | Under the table: the boy's fingers on the knob again. "...Bit more." He slides it open a crack. | boy | bakehouse | trapdoor |
| 11 | 22.5–24.4 | 8 | Street, outside the bakery: Sir holds up a tiny loaf at chest height. His eyebrows shoot up, and the monocle drops onto its chain and swings. "Has my loaf shrunk?" | Sir | street (bakery front) | tiny loaf |
| 12 | 24.4–26.5 | 9 | The door flies open in the serjeant's hand; he stands in the doorway, mace in his right hand. The baker freezes mid-whistle, cheeks still puffed. | serjeant, baker | bakehouse | mace, door |
| 13 | 26.5–28.0 | 9 | The serjeant's left hand whips the tablecloth up over 5 frames: the boy caught with the basket, eyes huge. | serjeant (arm), boy | bakehouse | cloth, basket |
| 14 | 28.0–29.4 | 9 | Street, wide: a cart piled with tables, and a man lifting the ninth onto it in both hands. The tables are counted on screen, 1–9, as each one is seen. | 1 man, cart | street | cart, 9 tables |
| 15 | 29.4–32.2 | 10 | Two pillories side by side, St Paul's spire behind. Our baker and the second baker, heads and hands through the boards, a lump of dough on a string at each chest. A small crowd's heads at the bottom edge. | baker, second baker | street | 2 pillories, dough, strings |
| 16 | 32.2–34.2 | 10 | Close: a pigeon flutters down onto the baker's dough and pecks. The dough swings with its landing; he goes cross-eyed watching it. | baker, pigeon | street | dough |
| 17 | 34.2–36.3 | 10 | Sir, already beside the pillory, holds his tiny loaf up next to the dough on the baker's chest, compares the two, and nods gravely. | Sir, baker | street | tiny loaf, dough |
| 18 | 36.3–37.8 | 11 | Close on the baker, sweating, a drop rolling down: "It's not mine." | baker | street | dough |
| 19 | 37.8–40.2 | 12 | Hands: a clerk's finger runs down an entry in a big bound book; "1327" in the margin. The finger stops and taps twice. | clerk's hand | street (desk) | record book |
| 20 | 40.2–42.6 | 12 | The pillory against St Paul's: the sun sinks from noon to evening over 3–4 plates. The pillory's shadow turns with it, and the baker sags lower with each plate. | baker | street | pillory |
| 21 | 42.6–45.0 | 12 | The city gate from inside: a man with a bundle stands outside, looking back. The gatekeeper's two hands push the doors shut on him over 8 frames. | man, gatekeeper's hands | street (gate) | gate doors, bundle |
| 22 | 45.0–47.3 | 13 | Sir at his own table with the tiny loaf; he turns it over, frowns, looks at us. | Sir | bakehouse (another angle) | tiny loaf |
| 23 | 47.3–49.2 | 14 | Sir bends at the waist and tips his head to peer under his table: "...check under the table." Cut to frame 1. | Sir | bakehouse | table |

## Figures (Emu toon, same skeleton, own wardrobe)

| Figure | Look | Status |
|---|---|---|
| Sir Digsworth | Monocle on its chain, pipe, bow tie, cane | Existing look (`SIR_DIGSWORTH`). His voice is George's. |
| The baker (Daniel) | Stout; white linen coif tied under the chin; thick black brows; clean-shaven; floury apron | **New:** hat `coif`, opt-in `apron` |
| The servant boy (Will) | Kid build; ginger bowl cut (hat `hair`); patched green tunic | **New:** a patch on the tunic |
| The second baker (no line) | Thin; bald crown with a grey fringe; long grey beard | **New:** hat `fringe`. The beard exists. |
| The serjeant-at-mace (no line) | Tall; grey pointed beard; red hood with a long tail | **New:** hat `hood`, prop mace |
| Townsfolk with bowls, the cart man, the man with the bundle, the gatekeeper's hands | Existing looks with caps, bonnets and slouch hats | Existing |

- Every new part is opt-in, so the approved Roberts and Blackbeard frames stay byte-identical. This is checked with stills before the film STOPP.
- **New props, drawn in toon:**
  - the trapdoor table, seen from above and from below;
  - the dough lump with its ledger;
  - the basket;
  - the bowl and cloth;
  - the tiny loaf;
  - the peel and loaves;
  - the mace;
  - the pillory;
  - the string;
  - the record book;
  - the cart with its tables;
  - the gate doors;
  - the bakery sign;
  - the pigeon.

## Sound (each cue on its visible cause; no footsteps, no creaks)

| Where | Cue |
|---|---|
| Bakehouse | Oven crackle (bed); the door bang (shots 2 and 12); the dough slap; a soft pat; the baker's whistle (lips pursed while it plays); the trapdoor's wooden slide |
| Street | Street murmur (bed); the table's thump on the cart; the pigeon's flutter; a Vespers bell over shot 20, from St Paul's in the picture; the gate's thud |
| Music | Light medieval-style music under the voice |

## Questions for the decision

1. **Shot 16, the pigeon.** It is the only new animal. Keep it, or cut it and give its 2 s to a longer shot 15?
2. **Shot 20, until Vespers.** The sun goes down behind St Paul's while line 12 speaks of a whole day for a second offence. The picture shows what really happened (until Vespers) and the voice says the rule for next time. Is that acceptable, or should the shot show the hypothetical instead (for example, the clerk's finger on "one whole day")?
3. **Shot 14, the tables.** Riley says they were "thrown down and utterly destroyed" (one source). Show them broken on the cart, or whole?

## Plan after the decision

1. Record (1 935 characters, three takes per line, picks by listening and Whisper).
2. Build:
   - the sets;
   - the toon parts, then a stills STOPP of the new looks if wanted;
   - the film.
3. Film STOPP with:
   - the per-frame arm and step table;
   - the cut sheet;
   - two fresh whole-film sweeps;
   - full-size crops.
