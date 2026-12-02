# Batch 3, Short 1: The Defenestration of Prague (script STOPP draft, 2 Dec) — PARTLY VERIFIED

Draft only. Nothing is committed or built, and no ElevenLabs call has been made. Format and fact rules as in
`granskning/manus-batch-2/01-pig-war.md`; rig fit as in `granskning/castle-itter/manus-stopp.md` (main).

> **Status: 13 of the 15 [SOURCE] lines are VERIFIED. Lines 8, 9 and 10 (all three survived; the Virgin Mary; the dung
> heap) are NOT VERIFIED.**
> - Of the allowed hosts, only HistoryNet says that the three men lived and tells both landing stories (two HistoryNet
>   articles, Don Hollway 2017 and David T. Zabecki 2023, but one publisher).
> - History.com, the Calendar of State Papers Venice and Rushworth's *Historical Collections* (both on British History
>   Online) confirm the window, the three men and the revolt, but say nothing about the fall's outcome.
> - The second publishers for lines 8-10 are on hosts that are blocked or down (list at the end). Project Gutenberg
>   answered **503 "Temporarily Down for Maintenance"** (Retry-After 6 h) all through this pass.
> - **Do not record until lines 8-10 have a second publisher.** The fallback, if none can be opened, is at the end of
>   the Narration section.

- **Title:** They Threw Three Men Out of a Castle Window. All Lived. (54 characters)
- **Hook (voice on frame 1):** "They threw the king's men out of a window." On screen: THE KING'S MEN. OUT A WINDOW.
  (6 words)
- **Event:** the Defenestration of Prague, 23 May 1618, and the Thirty Years' War (1618-1648). **Length:** 105 words,
  about 48 s. **Tone:** absurd escalation, then plain where the war's dead come in.
- **Rig flags:** one new motion, a figure dropping out of the bottom of the frame (see "New motions"). Nobody is lifted,
  pushed or touched. Nobody is shown in the air. No arm goes over a head; fists stay at chest height.
- **The dung heap:** never shown as fact. The landing is a ditch edge with the contents out of sight; the two landing
  stories appear only as two rival printed pamphlets, said as claims ("Catholics said", "Protestants said").
- **Respect:** the war's dead are told plainly in line 16, over empty objects; no joke near it. Both side lines and the
  "Take your pick" line come before it.

## How the facts were checked
- Every page was fetched with plain curl on 2 December and read as text; quotes below are copied from that text. The
  Smithsonian page was read with WebFetch (curl gets 403) and is used only for the one short phrase it gave.
- **Read:** History.com (one article); HistoryNet (two articles, one publisher); British History Online: the Calendar
  of State Papers Venice vol. 15, editor's preface (Allen B. Hinds, HMSO 1909), and John Rushworth, *Historical
  Collections* vol. 1, "1618" (a 17th-century collection, edition of 1721). BHO's two items are different works by
  different authors; I count them as one publisher (BHO) only where that matters, and no line rests on BHO alone.
- Blocked or down: www.gutenberg.org (503, maintenance), www.britannica.com (403 to curl and WebFetch); origins.osu.edu
  and english.radio.cz are outside the allowed hosts (the proxy refuses them).

## Narration
| # | Voice | Line | Mark | Chars |
|---|---|---|---|---|
| 1 | G | They threw the king's men out of a window. | [SOURCE] | 42 |
| 2 | G | Prague Castle, sixteen eighteen. | [SOURCE] | 32 |
| 3 | G | Protestant nobles were angry with their Catholic king. | [SOURCE] | 54 |
| 4 | G | They grabbed two of his top officials. | [SOURCE] | 38 |
| 5 | G | And out the window they went. | [SOURCE] | 29 |
| 6 | G | Then their secretary, too. | [SOURCE] | 26 |
| 7 | W (a young noble at the window) | ...Wait. Are they moving? | [OWN] | 25 |
| 8 | G | All three survived. | [SOURCE] **NOT VERIFIED** | 19 |
| 9 | G | Catholics said the Virgin Mary had saved them. | [SOURCE] **NOT VERIFIED** (a claim, said as a claim) | 46 |
| 10 | G | Protestants said they landed in a dung heap. | [SOURCE] **NOT VERIFIED** (a claim, said as a claim) | 44 |
| 11 | G | Take your pick. | [OWN] | 15 |
| 12 | G | Either way, Bohemia was now in open revolt. | [SOURCE] | 43 |
| 13 | D (an older noble) | ...So. Now what? | [OWN] | 16 |
| 14 | G | Soon, armies from all over Europe joined in. | [SOURCE] | 44 |
| 15 | G | The war lasted thirty years. | [SOURCE] | 28 |
| 16 | G | War, hunger and disease killed millions. | [SOURCE] | 40 |
| 17 | G | Its last big fight? Back at Prague Castle. | [SOURCE] | 42 |
| 18 | G | Mind the window. | [OWN] (loops to frame 1) | 16 |

- **[OWN] lines: 4** (7, 11, 13, 18). None carries a fact. Line 7 is a reaction from above; line 11 is George's dry
  aside on the dispute; line 13 is a shrug before the war; line 18 is the loop back to the window in frame 1.
- **No named single-source line** in this version.
- **Numbers as words:** "sixteen eighteen", "thirty years", "millions". Captions may show 1618, 1648, 30.
- **Pronunciation scan:** no risk words from the DAILY-RULES list. "Prague" (one syllable, "prahg"), "Bohemia" and
  "Virgin Mary" go on the listen-check list.
- **Chain of action:** the decree, the anger, the door, two men out, the secretary out, the young noble's look down,
  three heads rise, two rival pamphlets, the revolt, Europe's tokens slide in, cannons, the years, the empty village,
  the castle under fire again, the window, and the loop.
- **Fallback if lines 8-10 stay single-source:** cut lines 9-11 and make line 8 the one named single-source line:
  "Historian Don Hollway writes that all three lived." (51 characters). The Short then runs about 41 s, so shots
  13-15 would be replaced by the three heads rising slowly and the young noble's double take.
- **Kept out because the sources disagree or only one has it:**
  - The height: "a third-floor window" (HistoryNet) against "an high Window" (Rushworth). The voice says only "a
    window"; no number of floors or metres.
  - What they landed in: a "manure pile" (HistoryNet) against "into the Castle Ditch" (Rushworth). The picture shows a
    ditch edge with the bottom unseen; the manure is only on a pamphlet.
  - The men's names: HistoryNet names none; the Venice preface has "Martinitz and Slawata"; Rushworth has "Slabata the
    Chief Justice, and Smesantius one of the Council, and Fabritius the Secretary". Not voiced.
  - Who sent the first armies: "too much for Ferdinand. He sent military forces" (HistoryNet) against "The Emperor
    raised Forces" (Rushworth; in May 1618 the emperor was not yet Ferdinand). The voice says only "armies from all
    over Europe joined in".
  - Kepler's prediction, the couriers to Vienna and "relatively unharmed" (HistoryNet only).
  - "More than 8 million casualties" (History.com) against "as many as 8 million soldiers and civilians" (HistoryNet).
    The voice says "millions".

## Verification (quotes verbatim)
HC = History.com, "Thirty Years' War" (published 9 Nov 2009, updated 26 Aug 2025). HN1 = HistoryNet, Don Hollway,
"Bohemian Catastrophe" (7 Nov 2017). HN2 = HistoryNet, David T. Zabecki, "You Can Thank the Swedes for Combined Arms
Theory" (17 Mar 2023). CSPV = British History Online, Calendar of State Papers Venice vol. 15 (1617-1619), Preface, ed.
Allen B. Hinds (1909). RUSH = British History Online, John Rushworth, *Historical Collections* vol. 1, "1618" (1721).
SM = Smithsonian Magazine, "Kipper und Wipper" (WebFetch).

| Line | Claim | Status | Quotes |
|---|---|---|---|
| 1 | They threw the king's men out of a window | VERIFIED (HC, HN1, RUSH, CSPV) | HC: "the Bohemian nobility in present-day Austria and the Czech Republic rejected Ferdinand II and showed their displeasure by throwing his representatives out of a window at Prague Castle in 1618." HN1: "a mob of disaffected Protestant lords seized two regents of their king and Holy Roman emperor-elect, the devoutly Catholic Ferdinand II, and pitched them out a third-floor window of Prague Castle". RUSH: "threw Slabata the Chief Justice, and Smesantius one of the Council, and Fabritius the Secretary, from an high Window into the Castle Ditch". |
| 2 | Prague Castle, 1618 | VERIFIED (HC, HN1, CSPV, RUSH) | HC: "out of a window at Prague Castle in 1618". CSPV: "On May 23, 1618, took place the 'defenestration' of Martinitz and Slawata at Prague." RUSH: "On the twenty third of May, the chief of the Evangelicks went armed into the Castle of Prague". |
| 3 | Protestant nobles, angry with their Catholic king | VERIFIED (HN1, HN2, HC, CSPV, RUSH) | HN1: "disaffected Protestant lords"; "the devoutly Catholic Ferdinand II". HN2: "a group of angry Bohemian Protestants stormed into the royal palace in Prague". HC: "the Bohemian nobility ... rejected Ferdinand II and showed their displeasure"; "One of Ferdinand II’s first actions was to force citizens of the empire to adhere to Roman Catholicism". CSPV: "The Protestants rose in revolt against what they considered the oppressive behaviour of the Catholics, encouraged by the election of Ferdinand as king." RUSH: "inraged by opposition". |
| 4 | They grabbed two of his top officials | VERIFIED (HN1, HN2, CSPV, RUSH) | HN1: "seized two regents of their king". HN2: "tossed two of the leading Catholic regents and their secretary out of a third-floor window". CSPV: "the 'defenestration' of Martinitz and Slawata" (two men). RUSH: "Slabata the Chief Justice, and Smesantius one of the Council". |
| 5 | Out the window they went | VERIFIED (HC, HN1, HN2, CSPV, RUSH) | As lines 1 and 4. |
| 6 | Then their secretary, too | VERIFIED (HN1, HN2, RUSH) | HN1: "and pitched them out a third-floor window of Prague Castle, their secretary after them." HN2: "their secretary out of a third-floor window". RUSH: "and Fabritius the Secretary, from an high Window into the Castle Ditch". |
| 7 | [OWN] "...Wait. Are they moving?" | (reaction; consistent with) HN1 | HN1: "Yet when the would-be killers looked to the ground, they found that all three men were not only alive but also relatively unharmed." |
| 8 | All three survived | **NOT VERIFIED** (HistoryNet only) | HN1: "they found that all three men were not only alive but also relatively unharmed." HN2: "Though the men survived their fall". RUSH and CSPV say nothing of the outcome. Second publisher needed: Britannica, "Defenestration of Prague"; S. R. Gardiner, *The Thirty Years' War, 1618-1648*, or Schiller's *History of the Thirty Years' War* (Gutenberg); Ohio State's *Origins*; Radio Prague International. |
| 9 | Catholics said the Virgin Mary saved them | **NOT VERIFIED** (HistoryNet only) | HN1: "From this “Second Defenestration of Prague” Catholics across Europe would proclaim the Virgin Mary had rescued her servants". Second publisher needed: as line 8. |
| 10 | Protestants said they landed in a dung heap | **NOT VERIFIED** (HistoryNet only); disputed | HN1: "Protestants, on the other hand, would insist the trio had simply landed in a manure pile." RUSH has "into the Castle Ditch" and no manure. Search snippets (not read, not counted) say other accounts call the manure a later Protestant story unknown to contemporaries; that is why the line says "Protestants said" and the picture never shows a heap. |
| 11 | [OWN] "Take your pick." | (aside; carries no fact) | |
| 12 | Bohemia was in open revolt | VERIFIED (HC, HN1, CSPV) | HC: "The so-called Defenestration of Prague ... was the beginning of open revolt in the Bohemian states". HN1: "Bohemia, the richest kingdom in the Holy Roman empire, was in open revolt." CSPV: "The revolt quickly spread and Ferdinand was threatened in the very heart of the Austrian dominions." |
| 13 | [OWN] "...So. Now what?" | (shrug; carries no fact) | |
| 14 | Soon, armies from all over Europe joined in | VERIFIED (HC, HN2, RUSH) | HC: "began in 1618 and marked the beginning of a truly continental conflict"; "who had the backing of Sweden and Denmark-Norway"; "Ferdinand II sought the support of his Catholic nephew, King Phillip IV of Spain." HN2: "Richelieu made a further alliance with Protestant King Christian IV of Denmark"; "The Swedish king invaded Pomerania with an initial force of 13,000 troops". RUSH: "Forthwith a pernicious War, and all Confusion breaks out."; "Likewise the Prince of Orange, and the States of the United Provinces, Promised to aid them with their Forces." Also SM: "after the Defenestration of Prague sparked war in 1618." |
| 15 | The war lasted thirty years | VERIFIED (HC, HN2) | HC: "The war lasted from 1618 to 1648". HN2: "the Thirty Years’ War finally ended in 1648 with the Peace of Westphalia". |
| 16 | War, hunger and disease killed millions | VERIFIED (HC, HN2) | HC: "with more than 8 million casualties resulting from military battles as well as from the famine and disease caused by the conflict." HN2: "with combat, disease and famine claiming as many as 8 million soldiers and civilians." |
| 17 | The last big fight was back at Prague Castle | VERIFIED (HC, HN1) | HC: "in the Battle of Prague—the last significant fighting in the Thirty Years’ War—the Swedes captured Prague Castle from the forces of the Holy Roman Empire". HN1: "That October the Swedes seized the castle"; "The last battle of the Thirty Years’ War ended a half-mile from the palace window where it started". |
| 18 | [OWN] "Mind the window." | (loop; carries no fact) | |

## Shot list, with the rig-fit column
Times are estimates from about 14 characters a second and 0.3 s between lines; they are set after recording.
Film codes: R = Roberts v11, B = Blackbeard v13, I = Castle Itter, PW = Pig War, GA = Ghost Army, MJ = Mad Jack,
NW = Night Witches, H = Hannibal, M = Marathon 1904; shot numbers as in each film's `bildlista` on main. Max two figures
framed; crowds are standing figures in wide shots only. No figure ever touches another.

| # | Time (s) | What happens (action every 1-2 s) | Rig fit (approved film, shot, action) | Set |
|---|---|---|---|---|
| 1 | 0.0-1.5 | **Frame 1.** The council chamber, low: the tall official (grey beard, ruff) stands in front of the open window, brows shooting up. Three nobles in plumed hats step toward him; the front one flings his arm at the window, and a fat ledger and a spray of papers fly past the official and out. Hook text; the voice starts. | Stepping (reversed): H s10 (the tribesmen step back). Flinging an arm: B s1. Things flying: B s10, MJ s7. Brows: B s17. | stone chamber |
| 2 | 1.5-3.0 | Outside, from below: the sheer castle wall, the high window. A dark figure drops straight down from it and out of the bottom of the frame (rigid, no flailing); papers flutter down after him. No landing yet. | Dropping out of the picture: H s7 (the mule over the edge). A thing falling: B s21. **New for a human: sheet first.** | castle wall |
| 3 | 3.0-5.6 | Wide: the castle on its ridge above the river and red roofs; push-in. A carved stone in the foreground reads PRAGUE 1618; pigeons burst off the roof. | A castle on a hill: I s3. A carved date: H s2. Birds: GA s11. | Prague plate |
| 4 | 5.6-7.7 | A noble holds up a royal decree with a big red seal at chest height; he reads, reddens, and steam puffs from his ears. | Held up: B s16. Reddens and steam: PW s11. | stone chamber (anteroom) |
| 5 | 7.7-9.8 | The castle courtyard, wide: a crowd of nobles shake their fists at chest height; a banner runs up a pole. | Standing crowd: B s5. Fists at the chest: M s8. A flag runs up: B s9. | courtyard |
| 6 | 9.8-11.3 | The chamber door bursts inward in splinters. The two officials at a standing desk jerk their heads up, brows high; a quill drops. | A thing breaking: R c9. Brows: B s17. A thing falling: B s21. | stone chamber |
| 7 | 11.3-12.8 | The doorway, full of nobles. The front one points at the two officials, then swings his arm to the window. | Points: B s20. Fling: B s1. Standing crowd: B s5. | stone chamber |
| 8 | 12.8-14.2 | Outside, from below: one figure drops from the window and out of the frame; a second 0.6 s later. The shutters bang. | As shot 2. Shutters swinging: I s5 (the keys sway). | castle wall |
| 9 | 14.2-15.5 | Inside: the empty window; a plumed hat spins on the sill and tips out. | An object only: R c13. | stone chamber |
| 10 | 15.5-17.4 | The secretary (thin, quill behind his ear) at the window, clutching papers to his chest; his papers burst out of his arms through the window. Cut: outside, he drops out of the frame; papers swirl. | Held at the chest: B s16b. Things flying: B s10. Dropping: as shot 2. | stone chamber + castle wall |
| 11 | 17.5-19.5 | Outside, looking up: the young noble's head and shoulders above the windowsill. He peers down, brows up: "...Wait. Are they moving?" | Head and shoulders above a rim: NW s6, MJ s23. Brows: B s17. | castle wall |
| 12 | 19.8-21.3 | The castle ditch at the wall's foot, dust settling: one, two, three heads and shoulders rise above the ditch's edge, hats askew, blinking. What is in the ditch is never seen. | Rising above an edge: R b5, MJ s23. A blink: PW s28. | castle ditch |
| 13 | 21.5-23.2 | A hand holds up a printed pamphlet at chest height: a woodcut of three small men drifting down under a soft glow, a robed figure with a halo spreading her cloak beneath them. | A sheet held up: B s3, NW s3. | print shop |
| 14 | 23.2-24.9 | The print shop: a press plate thumps down; a stack of the same pamphlet jumps higher. | A press like a seal: B s14. Stamp: GA s2. | print shop |
| 15 | 25.1-26.7 | A second hand holds up a rival pamphlet: a woodcut of three hats on top of a steaming heap, flies circling. | B s3. | print shop |
| 16 | 26.7-28.3 | The two stacks of pamphlets on the counter grow, one after the other, thump, thump. | B s14. | print shop |
| 17 | 28.5-29.7 | Both pamphlets pinned side by side on a wall; a gust tears one loose and it flaps away. | Things moving with no figure: B s10. | courtyard wall |
| 18 | 29.9-33.0 | The city square, wide: a crowd stands; banners run up two poles; a bell swings in a tower; smoke rises over the roofs. | B s5. B s9. Swinging object: I s5. Smoke: B s19. | Prague square |
| 19 | 33.3-34.5 | Close: the older noble at the window, a breastplate over his doublet; he looks left, right, then at us: "...So. Now what?" | Head turn: B s25. A big face: B s17. | stone chamber |
| 20 | 34.7-37.8 | The map table, 1618 in a corner: tokens slide in from every edge onto Bohemia, one after another; two bump and one tips over. | Tokens: B s4, GA s14, PW s2. | map table |
| 21 | 38.1-39.2 | A field: a row of cannons runs out and fires, flashes and smoke; banners topple in the dust. | B s2. R c12. H s22. | open field (battle) |
| 22 | 39.2-40.4 | Time-lapse over the same field: the sun crosses again and again; snow, then green; a carved milestone's year flips from 1618 to 1648. | Days passing: B s6, PW s22. A carved date: H s2. | open field |
| 23 | 40.6-43.3 | A village in snow, empty: a broken cart, empty boots and a helmet by a door, smoke from a burnt roof. No bodies. The music drops. | Objects only: H s20, R c13. | village (snow) |
| 24 | 43.6-46.6 | Night: the castle on its ridge; flashes along its walls; a stone breaks loose and tumbles with dust. | R c12. A hit on the wall: I s11. | Prague plate (night) |
| 25 | 46.9-48.5 | The chamber, quiet: the open window; a shutter swings and bangs; a hat on the sill tips and drops out. Cut to frame 1. | I s5. R c13. | stone chamber |

**Struck before writing, because no approved film has done it:** lifting, pushing or grabbing a person (no figure
touches another), a figure in mid-air or tumbling, the landing impact, climbing all the way out of the ditch, riders on
horses to Vienna, soldiers marching, and fists raised over the head.

## Sets
| Set | Kind | From which approved film |
|---|---|---|
| Stone chamber with a tall window and a door (1, 4, 6-7, 9-10, 19, 25) | Interior | The governor's office (B s16, s20), in stone as the Castle Itter hall (I s4). **New dressing:** a tall open casement window, a standing desk. |
| Castle wall from below with the high window (2, 8, 10, 11) and the ditch at its foot (12) | Outdoor plate | **New kind:** a sheer wall seen from below. The nearest is the castle on its hill (I s3) and the cliff's lip (H s7). Show as a sheet at phone size first. |
| Prague plate, day and night (3, 24) | Wide outdoor plate | The castle on its hill (I s3, I s11). **New dressing:** a river and red roofs below. |
| Courtyard and city square (5, 17, 18) | Outdoor plates | Charleston's quay and town (B s5), the Kufstein square (I s6). |
| Print shop (13-16) | Interior | The governor's office shell (B s16). **New props:** a press plate, pamphlet stacks. |
| Map table (20) | Top-down table | B s4. |
| Battle field and village in snow (21-23) | Outdoor plates | The plain (H s22), the snowy trail (H s20). |

## Characters
Each is a different-looking person on the same skeleton. Cap, monocle and moustache stay Sir Digsworth's alone; Sir does
not appear. 17th-century beards are drawn with no moustache.
- **The tall official (no line):** tall, long grey beard, black doublet, white ruff, tall black hat.
- **The round official (no line):** short and round, bald, red doublet, white ruff, a gold chain.
- **The secretary (no line):** young and thin, ink-stained cuffs, a quill behind his ear, an armful of papers.
- **Young noble (Will):** small, a plumed hat too big for him, green doublet.
- **Older noble (Daniel):** broad, grey side-whiskers, a breastplate over his doublet, a plumed hat.
- **The decree reader (no line):** lean, pointed beard, purple doublet.
- Nobles and townspeople appear only as small standing figures in wide shots.
- Silhouette test: tall hat and beard / round and bald / quill / big plumed hat / breastplate.

## New motions and parts
1. **A human figure dropping straight out of the bottom of the frame** (shots 2, 8, 10): rigid, the pose held, no
   rotation, out of frame in under 0.4 s. The precedent is an animal (H s7, the mule) and things (B s21). Show it on a
   sheet at phone size before the film; if it reads as comic suffering, replace it with papers and a hat falling past
   the window.
2. **Three heads rising above a ditch edge in turn** (R b5 three times).
3. **A print-press plate** (as the seal, B s14) and two woodcut pamphlets (2D props).
4. Everything else reuses approved actions.

## Voice pre-count (no recording before verification)
| Voice | Lines | Characters x 3 |
|---|---|---|
| George, narrator | 1-6, 8-12, 14-18 | 558 x 3 = 1 674 |
| Daniel, older noble | 13 | 16 x 3 = 48 |
| Will, young noble | 7 | 25 x 3 = 75 |
| **Sum** | | **1 797** |

Fallback version (lines 9-11 cut, line 8 named): George 485 x 3 = 1 455; sum 1 578.

## Sources and hosts
**Read 2 Dec with plain curl (WebFetch for SM):**
- **[HC]** "Thirty Years' War", History.com: https://www.history.com/articles/thirty-years-war
- **[HN1]** Don Hollway, "Bohemian Catastrophe", HistoryNet: https://historynet.com/bohemian-catastrophe/
- **[HN2]** David T. Zabecki, "You Can Thank the Swedes for Combined Arms Theory", HistoryNet:
  https://historynet.com/you-can-thank-the-swedes-for-combined-arms-theory/
- **[CSPV]** Calendar of State Papers Venice vol. 15, Preface, ed. Allen B. Hinds (1909), British History Online:
  https://www.british-history.ac.uk/cal-state-papers/venice/vol15/v-l
- **[RUSH]** John Rushworth, *Historical Collections* vol. 1, "1618" (1721), British History Online:
  https://www.british-history.ac.uk/rushworth-papers/vol1/pp1-10
- **[SM]** "Kipper und Wipper", Smithsonian Magazine (WebFetch):
  https://www.smithsonianmag.com/history/kipper-und-wipper-rogue-traders-rogue-princes-rogue-bishops-and-the-german-financial-meltdown-of-1621-23-167320079/

**Hosts needed for lines 8-10 (blocked or down now):**
- **www.gutenberg.org** (allowed, but 503 "Temporarily Down for Maintenance" on 2 Dec): S. R. Gardiner, *The Thirty
  Years' War, 1618-1648*, and Schiller's *History of the Thirty Years' War*. Retry when it is back up.
- **www.britannica.com** (403 to curl and WebFetch): https://www.britannica.com/event/Defenestration-of-Prague-1618
- **origins.osu.edu** (not allowed): Ohio State University, *Origins*, "Out the Window: Religion, Politics, and a
  Defenestration in Prague" (May 2018):
  https://origins.osu.edu/milestones/may-2018-out-window-religion-politics-and-defenestration-prague
- **english.radio.cz** (not allowed): Radio Prague International, "Blood in Bohemia: the Second Defenestration of
  Prague and the window that changed Europe": https://english.radio.cz/node/8889193
