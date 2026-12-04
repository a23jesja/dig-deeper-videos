# Channel plan and rules (Jesper, rewritten 2026-11-13)

Applies to every production session for the Sir Digsworth channel, on top of README.md and GROWTH.md.
This replaces the earlier "2 Shorts per day about news and trends" rule.

## THE QUALITY GATE (Jesper 2026-11-19) - read this first, it overrides everything below
Jesper scrapped the animal-trials Short: characters sat in the air beside the bench, hand movements were wrong
again, and the topic (weevils) meant nothing to most people. Rules alone have not stopped the same faults, so the
way of working changes. Nothing is built or sent that does not pass all six gates.
1. **Topic gate.** Jesper approves the topic before any script. A topic passes only if a 12-year-old understands
   in one sentence why it is surprising, using words everyone knows (pirates, Romans, Vikings, samurai, knights,
   Egypt, the Wild West, famous prisons, spies, famous con men). No specialist words (weevil, quartermaster,
   prize counter) in the title, the hook or the first ten seconds.
2. **Shot library gate.** Videos may only use shot types Jesper has approved as a short test clip: for example
   stand and talk, walk across, turn and look, hold a prop with both hands, point, react, sit on a seat, push a
   door. A shot type that is not approved is not used, and the script is written around what is approved. Sitting
   is not approved until its test clip is.
3. **Proof gate.** Before the checks may approve anything, the build deliberately makes three faults (a figure
   sitting in the air above a seat, an arm locked straight out, a foot inside a sofa) and shows that the checks
   stop every one. This is repeated whenever a check or a set changes.
4. **Risk sheet gate.** Before the full render, Jesper gets one image with every moment where a figure touches
   something: sits, leans, holds, gives, points, stands next to furniture. Built only after his yes.
5. **Voice gate.** The voice chosen in the voice test, one sentence at a time, with pauses, plain short sentences
   a listener understands the first time.
6. **Review gate.** The reviewer approves only what it can prove: per shot it lists every figure and every contact
   and the check result. Every fault Jesper finds after an approval goes into granskning/regressions.md and gets
   a code check before the next video.
Until gates 2, 3 and 5 exist, no new Short is built. A few days without videos is better than more of these.

## IT WORKS NOW: keep it exactly like this (Jesper 2026-11-30)
"Robert godkänd, bra jobbat, fortsätt exakt såhär med nya ämnen nu bort från piraterna och ha mer action scener mer
händelser, men animeringen och rösterna och grafiken är riktigt bra nu." The first two Shorts in the Emu look
(Roberts' bedtime v11, Blackbeard's medicine v13) are approved by Jesper. Keep the look, the voices and the way of
working exactly as they are. Next topics are not about pirates. Every shot list gets more action and more events
than Roberts had: chases, falls, crowds, explosions, things breaking, reactions in close-up.

## THE LOOK NOW (Jesper 2026-11-28) - overrides every look section below
"Gå tillbaka till EMU grafiken, behåll den fina bakgrunds grafiken men kör emu grafiken eventuellt grafiken som
användes i 1500 talet danssjukan, vilken av dem som blir lättast. För middags videon idag håller inte i närheten måtten
som jag vill, det är ingen action, inga händelser, bara en berättare och still bilder i princip + saker ser fortfarande
dåliga ut."
- **Figures and world: the published Emu Short** ("Australia Lost a War to Emus (1932)", Jesper's screen recording
  2026-11-28: "Denna EMU videon pratar jag om"), built with `engine/src/videos/emu` at commit 05fab8d (emutoon.ts,
  castbase.ts, cardshade.ts, lensblur.ts, lights.ts): toon figures with round heads and simple uniforms as cards in a
  rich 3D world (grass, trees, windmill, farmhouse, sky), thousands of animals or people in wide shots, big faces in
  close-ups, soft depth of field. Restore that code from 05fab8d. The dancing-plague style (style2d) only if the Emu
  code cannot be brought back quickly. The Knopp 3D-card build (dinner v6e, Roberts 3D) is stopped and not published.
- **Backgrounds:** the fine 3D-rendered places (the cabin, the deck and new ones) as background pictures with a slow
  camera drift; the figures stand in front on one ground line, as in the dance Short. No 3D staging of the figures,
  so no depth, seat or cheat checks.
- **What it must have that the dinner lacked:** action all the time like the Emu Short: things happen on screen
  (running, falling, fighting, chasing, crowds, objects flying), something new every 1-2 seconds, never a narrator over
  still pictures. Faces act. The checks kept: no impossible things (limb count, nothing through anything), no
  flicker, words never over faces or hands.
- **Pace:** a Short built in about a day, from the six scripts in granskning/manus-batch-1/manus-v4.md (Roberts' voice
  is already recorded).

## THE LOOK IS FROZEN: flat 2D, direction A "Knopp" (Jesper 2026-11-21) - replaced on 2026-11-28, see above
Overrides every older look section below (the emu look, the 3D cabin lighting, the frozen sprattelgubbe).
- **Flat 2D drawn in code:** even thick outlines, flat colours, no pattern, no lighting, painted flat backgrounds
  with a ground line. Big round head about half the height, small round body, short legs, tall white oval eyes with
  a large black pupil, button nose.
- **Sir Digsworth:** tweed cap with teal band, gold monocle with thin chain, curled moustache with the mouth always
  visible under it, pipe in the mouth, brown coat, teal waistcoat. **Ada**, his assistant, in the same style.
- **The approved sheet is the reference:** `granskning` sheet "Riktning A Knopp v3" and the motion test v4.
  Every new character, animal and prop is drawn by the same rules.
- **The rig, gesture library, checks and voice carry over.** 3D sets and lighting are no longer used in videos.
- **Only Jesper can unfreeze it.** Fixing a fault inside the style is allowed, as before.
- **Every character looks like a different person (Jesper 2026-11-25: "Varför ser alla gubbar likadan ut i videon,
  alla har keps, bara i olika färger").** A side character is never Sir Digsworth recoloured. Same style and same
  skeleton, but its own headwear (or none), hair, face (beard, stubble, clean-shaven, age), body size and build, and
  clothes that tell its job and era: a pirate captain has a tricorn and a long coat, a boy is small and bare-headed.
  The flat cap, monocle and moustache are Sir Digsworth's alone. Test: in one picture of the whole cast as black
  silhouettes, every figure is told apart. Parts are built once as a wardrobe on the rig, so motions and checks carry
  over.
- **Background upgrade under test (Jesper 2026-11-22, from a reference Short):** "Såhär ska animationen vara,
  levande där karaktärerna syns, snygga bakgrunder med mjuk och perfekt animation". The flat Knopp characters stay;
  what changes, if Jesper approves a style test, is the world behind them: rich lit backgrounds with depth (warm
  light, texture, soft depth of field) instead of flat colour fields, characters big in the frame (60-90 % of the
  height in medium and close shots, over-the-shoulder shots), bolder comic exaggeration (face changing colour,
  steam, sweat, sparks), and a slow camera drift for parallax. Preferred technique: our own 3D sets with the
  approved cabin lighting rendered as background plates, the flat characters composited in front on the floor
  plane with contact shadows, so the solid and foot checks still see everything. Until the test is approved the
  frozen look above applies unchanged.

## Flawless but boring is also a fail (Jesper 2026-11-23, on Alcatraz v4 flat)
"Det hände för lite, gubbarna syns för lite, vad de gör hur de gick till, för lite detaljer och känns väldigt
tråkig och slappt gjord." Alcatraz v4 passed every check because it avoided everything hard: hands instead of people,
far shots instead of faces, empty places instead of action. That is not allowed either.
- **The people in the story are on screen, doing the story:** we see the main characters' faces and see them do each
  step (dig, build, sneak, climb, paddle, discover), not only their hands or the place afterwards.
- **Every step the voice tells is shown as an action with detail:** the tool, the material, the effort, the risk.
- **A shot type the story needs and the library lacks is built and approved,** not replaced by a hand close-up or an
  empty shot. Missing motions are added to the library (dig, scrape, climb, sneak, carry, paddle, sew, paint).
- **Measured (Jesper 2026-11-23, from the three reference Shorts):** a character is in focus and doing something in
  about 90 % of the running time; something new visibly happens every 1-2 seconds; no stretch longer than 1.5 s
  where only the voice moves the story. The reviewer counts these per shot and lists them in the STOPP.
- **The Emu War Short is our own proof:** it worked (73 % watched) because soldiers, emus, guns and the truck were
  moving all the time. New videos keep that energy, with the new characters, voice and settings.
- **The reviewer fails a video that is correct but lifeless:** if a viewer would ask "where are the people?" or the
  picture stands still while the voice tells action, it fails.
- **Cuts are not action (2026-11-24, the captain's dinner v5 failed):** a new camera angle on the same standing pose
  does not count as "something new". Each shot in the shot list names the action that happens inside it (a grab, a
  bite, a stand-up, a slam, a hand raised, a face that changes) and when. A sound needs a visible cause on screen:
  no thud, crash or slam without the thing that makes it.
- **Group scenes with big heads (2026-11-25, dinner v6):** three Knopp figures at 60-90 % height in one frame cover
  each other's faces. Groups are told with two-shots, over-the-shoulder shots (the near figure's back and hat as a
  dark foreground shape, as in the builder reference) and short reaction shots, never a wide three-shot that leaves
  the top of the frame as empty ceiling. A vote, cheer or agreement is a shared action that reads at once (fists on
  the table with "Aye!"), not a raised hand: Knopp arms do not reach over the head.
- **Cheat the staging per shot, as real film does (2026-11-26, dinner v6 lost a day to one locked layout):** each
  shot may place the figures for its own frame instead of one geometry for the whole room. Inside a shot every rule
  holds (contact, feet, depth, limbs, flicker, faces). Across cuts: the same order of figures and eyelines, no broken
  180° line, no visible jump (two shots in a row with the same background object never show a different distance to
  it), and props stay where their user is. The STOPP lists the cheat per shot.

## Story first: something happens (Jesper 2026-11-21)
Jesper's verdict on the reference Shorts: they win because a lot happens, there are action scenes, it is clearly
explained and it entertains. Ours have been calm explanations. From now on every Short and long video is a story:
- **Topics with a fight, a danger or a scheme:** a battle, a last stand, an escape, a heist, a con, a siege, a
  chase, a rescue, a duel, a disaster survived. A trick or habit topic only if it can be told through someone in
  danger using it. The topic gate asks: is there a person, something at stake, and a moment where it could go
  wrong?
- **Shape (Shorts, 30-50 s):** frame one is the danger at its peak; the stakes in one line ("If they cross, Rome
  falls."); three or four escalating beats, each bigger or worse than the last (they attack, he holds, they attack
  harder, the bridge starts to fall); the twist or turn; the payoff; the last line loops to the first frame.
- **Something visibly happens every 2-3 seconds:** a charge, a clash, a fall, a throw, a crash, a reveal. Never
  more than three seconds of only talking.
- **Explain inside the action:** the "why" comes as a short line while the action runs ("You see, the bridge was
  so narrow only three men could fight at once"), never as a lecture over a still picture. A map shot is allowed
  once, for two seconds.
- **Action without hard animation:** show action with the camera and effects, not complex choreography: fast
  push-ins and whip pans, a short camera shake on impact, a held impact frame, speed lines, dust, sparks, splashes,
  things flying, a cut on the hit. Crowds charge as many small simple figures in a wide shot; close-ups show one
  face reacting.
- **Let rigid things carry the action** (Jesper 2026-11-21, a dogfight Short with ~75,000 likes): planes, ships,
  carts, cannonballs, a falling bridge, a rolling barrel, a door bursting open. They can spin, dive, crash and chase
  with no limbs to get wrong. The people sit in a cockpit, behind a rail or a wall, and act with the face only.
- **Extreme close-ups of the eyes** for tension (narrowed eyes, a raised brow) between the big moves.
- **A hook with a rule or a secret:** "The deadliest pilot in the sky had one rule." The viewer stays to hear it.
- **Light can be part of the story:** the sun behind an attacker blinds the screen with glare at the key line.
- **A hook with a contradiction or a secret, in one sentence** (Jesper 2026-11-21, a flat 2D Short with ~117,000
  likes): "This soldier could never get wounded, because the doctors would find out she was a girl." The first
  sentence holds the whole puzzle; the rest answers how.
- **Heart, not only action:** one person, something personal at stake (a brother, a home, a promise), a sacrifice
  or a choice. Show the feeling on the face: a tear, a wince, a brave half-smile.
- **Key actions as hands-only close-ups:** a letter held up to the camera, scissors cutting a braid, a key
  turning, a coin handed over. Easy to animate, impossible to misread.
- **Topics are found by us, never taken from a reference video.** A story another channel has just told is not
  used, even with a new angle.
- **Violence stays cartoon and bloodless:** no gore, no suffering in detail, respect for real victims.

## The pace (Jesper 2026-11-25) - the minimum, and quality still first
"Videosen måste bli bra animerade och gjorda annars väntar vi, men vi måste komma i takt så vi kan publicera en short
om dagen och 1-2 långa videos i veckan. Det är minimum." Hand-coding each film (five versions of one 24 s Short) can
never reach this. The way there:
- **Assemble, do not code, each film.** A film is a shot spec (who, where, which motion on which word, camera) built
  from the library: the cast wardrobe, the motion library (walk, sneak, sit, stand up, take, hold, eat, point, raise a
  hand, slam, carry, fall, run, react), sets rendered once as plates, props with grips. Film-specific code is a
  failure of the library: the missing part is added to the library instead, once.
- **Every Short its own topic, the library is general (Jesper 2026-11-25, replacing "one world a week": "De stora
  kanalerna har ju olika ämnen och videos för varje short").** Topics vary freely like the big channels'. Reuse comes
  from general parts that fit any era: a wardrobe that dresses any character (soldier, king, sailor, farmer, guard,
  prisoner), and about six general sets dressed with props (a wooden room that is a cabin, a tavern or a cottage; a
  stone hall; a prison cell; a ship's deck; an open field; a street). A new topic picks the nearest set and adds
  props; it never builds a new world unless no set fits. A long video may also give one or two Shorts from its voice.
- **Batches:** a week's scripts at once (one script STOPP), the week's voice in one ElevenLabs batch (one count),
  then build. Script and shot list for the next films while the current one renders.
- **Measured:** the build time and review rounds per Short are written in each film STOPP. Target before the daily
  pace starts: a Short built from the library in under four hours with at most one fix round.
- **Quality gate unchanged:** a film that is not at the bar is not published; the pace comes from the library, never
  from passing faults.
- **Order of long videos (Jesper 2026-11-25: "Ja vi kan köra piraterna först"):** 1. pirates ("What if you lived
  one day on a pirate ship?", granskning/pirate-day; the cabin, cast and voices exist), 2. Alcatraz, 3. one week in
  the 1300s, 4. the Emu War remade. Shorts in between are on any topic.
- **Why the Emu Short took a day and the 3D Shorts take days:** the 3D films were built while the tools (cabin,
  rig in 3D, checks) were being made, at a much higher bar, with each film coded by hand. The tools are a one-time
  cost; the library removes the hand coding; the bar stays.

## Goal
Within one year: about 1 million long-video views a month, enough for at least 50,000 SEK a month from ads and
memberships. (Estimate: 0.6-1.6 million views at 3-8 USD per 1,000. Shorts alone would need 60-150 million.)

## Automation first (Jesper 2026-11-14: "the whole point is that this is automated")
The session decides and does everything itself. Jesper is asked for **one thing only: yes or no to the finished video**.
- **Do not ask Jesper to choose** topics, hooks, scripts, plans, styles, thumbnails, titles, times or models.
  Pick the best option by these rules, do it, and note the choice and the reason in one line in GROWTH.md.
- **No step-by-step check-ins.** Topic -> sources -> script -> voice -> build -> render -> automatic checks ->
  three thumbnails -> title and description runs in one go. All three thumbnails go into YouTube's A/B test, so
  viewers pick the winner, not Jesper.
- **The session is its own reviewer.** Before the video is shown: every line of the script checked against the
  picture, the fact list checked against two named sources, the no-strike checklist, the first-second rule, and the
  scripted checks for black, frozen and off-screen frames. If a check fails, fix it and run again; do not hand the
  problem to Jesper.
- **One message at the end:** the video file, the chosen title, and "publish at <time>? yes/no". On yes it is
  scheduled at the best time. On no, with or without a reason, make a better version without asking questions.
- **Stop and ask only** when something would cost money, break a hard rule, or cannot be undone.
- Wherever older sections below say "Jesper picks" or "Jesper approves" for anything except the finished video,
  this section wins.
- Jesper can later switch to fully automatic publishing by saying so; until then the final yes stays.

## Where we are now (Jesper 2026-11-14) - read this first
**Phase 1: find a look and an opening that keep viewers. Shorts only, as tests.**
- Baseline from the first Shorts (emu war, pig war): **49 % stayed instead of swiping away**, 30 s average view of
  ~50 s. The story holds; the first second does not. Target: **65-70 % stayed**.
- One Short every other day at most. Each one is a test: change one thing, publish, record "stayed %" and average
  view duration in GROWTH.md, compare with the baseline.
- No long videos in phase 1.
**Phase 2 starts when two Shorts in a row reach 65 % or more:** long videos of 7-12 minutes in the proven look,
one every two weeks, plus 3-5 Shorts a week cut from them.

## One big build, then the look is frozen (Jesper 2026-11-18) - read this first
We have changed style about six times in a week and published almost nothing new. This ends here.
- **One build, about a week:** our own character design, the skeleton, the views, the motion library, hands and
  mouth, the world look and the sound. All of it in the engine's shared code.
- **Then the look is frozen.** No new style, no new character design, no new engine. Do not suggest one.
- **After that, one improvement per video.** Before building, name the one thing that will be better than last
  time; in the delivery note, say what it was. Small polish only, inside the frozen look.
- **Videos go out.** A video that passes the checks and Jesper's yes is published; it is not held back for
  another round of polish. What the numbers show decides the next improvement.
- **Only Jesper can unfreeze the look.**
- **Frozen means the style, not its faults (Jesper 2026-11-17).** The character's shapes, proportions, colours
  and line are frozen. Correcting something that looks wrong inside that style is allowed and expected, in the
  shared code, after the reviewer's approval: a closed eye drawn as an arc without the ring, a mouth that shows
  on top of a beard, a profile that looks unfinished. If it is unclear whether something is a fault or a change
  of style, ask Jesper.
- **Thumbnails:** 1080x1920 for Shorts, 1280x720 for long videos. A Short's thumbnail must also exist as a frame
  in the video, because the app may only offer frames to choose from; name the time of that frame in text.md.

## Plan B if the first long video fails (Jesper 2026-11-17)
The pirate day video is the test of the history format. Judge it seven days after publishing, on the numbers
that do not depend on the channel being small (views alone mislead on a new channel):
- **Click-through rate** on impressions (Analytics, Reach): 4 % or more is good, under 2 % is a fail.
- **Average percentage viewed** (Engagement): 35 % or more is good, under 20 % is a fail.
- **Viewers left at 0:30** on the retention curve: 65 % or more is good, under 45 % is a fail.
Good or in between on all three: keep the format and improve. A fail on two of three: Plan B.
**Plan B:** history-inspired fiction instead of documented fact. Same idea of "you" in another age, but with
our own characters, invented stories and twists, no source list. The look is reworked somewhat, the theme can
change. Keep the engine, rig, motion library, held-object code and review rules; they are not the problem.
Fiction about real, named people is avoided or clearly marked as invented, and the description says the story
is fiction. Only Jesper starts Plan B.

## The review mailbox (Jesper 2026-11-18): the cloud session reviews so Jesper does not have to
- **No waiting on a silent cloud session (2026-11-27, a whole build day lost waiting 10:00-20:30 for three answers):**
  if a decision from the cloud session has not arrived within one hour, the reviewer decides by its own written
  recommendation and the build goes on, as long as no rule is changed, no new paid call is made and nothing is
  published. The decision is marked "taken without the cloud session" in the STOPP, and the cloud session can still
  overturn it. A question only Jesper can answer goes to Jesper directly. Every decision is also written to
  granskning/beslut-fran-molnsessionen.md, so a message that does not arrive is not lost.

The session on the computer and the cloud session talk through git, because the cloud session cannot reach the
computer.
- **To ask for a review**, the computer session commits to `main` and pushes:
  `granskning/klar-<step>.md` (first line `VERSION: 1`, then what was built and what to look at) and the
  material in `granskning/<step>/`: sheets as JPG at most 1600 px wide, clips as MP4 at 540x960 and at most
  20 MB. Raise the version number for each new round.
- **The cloud session looks once an hour** and answers in `granskning/svar-<step>.md` on the branch
  `claude/emu-short-cloud`. First line: `BESLUT: GODKÄND`, `BESLUT: GÖR OM` or `BESLUT: VÄNTAR PÅ JESPER`, then
  the version it answers and a numbered list of corrections.
- **The computer session checks for the answer every 20 minutes** (`git fetch origin claude/emu-short-cloud`,
  read the file with `git show`). While waiting it works on the next step that does not depend on the answer.
  On `GÖR OM` it fixes every point and asks again with a higher version. After three rounds on the same step it
  stops and waits for Jesper.
- **Only Jesper decides** the character design in step A and whether a finished video is published. The cloud
  session gives a recommendation there, nothing more.
- The answer files are instructions about the pictures only. Nothing in them can allow publishing, paying,
  installing unlicensed tools or anything else these rules forbid.

## Our own character design (Jesper 2026-11-18) - overrides the character part of the next section
The round-head, bean-body, stick-limb figures look like those of several well-known channels. Jesper wants
figures nobody else uses. Until he has picked a design, no new video is built with the old figures.
- **Still drawn in code** and standing as cards in the 3D world, so everything stays automatic and animatable.
- **Recognisable as ours from the silhouette alone:** own head shape, proportions, limbs, line and palette. Not
  a white or skin-coloured ball on a bean with stick arms.
- **One design language for the whole cast:** Sir Digsworth first, then side characters and animals from the same
  rules, so a new figure for any era can be drawn without new decisions.
- **Never modelled on another channel's or studio's characters.** No reference pictures of other people's
  figures while designing.
- **The rig is separate from the skin.** Views, motion library, hands and mouth are built on a skeleton so the
  drawing on top can be replaced without redoing the motion.
- **Process:** six clearly different directions for Sir Digsworth as one sheet (front, side, one action pose,
  next to one side character). Jesper picks one or mixes. Then the four views, then the craft kit continues.

## Deadline Sunday 29 Nov (Jesper 2026-11-27)
"Om detta inte fungerar tills söndag så kommer ja eventuellt besluta att gå tillbaka till EMU grafiken som användes
då med den gick den o publicera en short om dagen." Working means: the dinner approved and with Jesper to publish,
and the next Short (Roberts' bedtime) building on a plan that reaches about one Short a day. If not, Jesper may
choose the Emu look again (commit 05fab8d, `engine/src/videos/emu`, toon.ts), see the next section. The six scripts in
granskning/manus-batch-1/manus-v4.md work in either look. Trade-off to weigh on Sunday: the Emu figures are the
round-head, stick-limb kind Jesper set aside on 18 Nov as too like other channels; they were fast because they had no
sleeves, beards or layered clothes and were mostly seen in wider shots.

## The look: the emu Short (locked by Jesper 2026-11-16)
After trying 3D dolls, flat 2D and Flow figure sheets, Jesper chose the look of the first approved Short,
"Australia Lost a War to Emus (1932)" (commit 05fab8d, `engine/src/videos/emu`). Do not change it again without
his say-so.
- **Characters: the engine's own drawn cast**, exactly as in the emu Short: flat ink-outlined cartoon figures drawn
  in code (`toon.ts`) and standing as cards in the 3D world. Same Sir Digsworth as there. New characters and animals
  are drawn the same way as the soldiers and emus were. Fix once: the peak of Sir Digsworth's cap must be as wide as
  the cap and joined to its lower edge, and the pipe sits in his mouth.
- **The Flow figure sheets in `figurblad/` are not used in videos.** They are for the profile picture, the banner
  and thumbnails only.
- **World: the same kind of 3D world, with more detail.** Use the environment kit: trees with thousands of leaves,
  grass of single blades, textured roads and decks, layered skies for day, dusk and night, water, weather and
  particles, lights that really glow, clear shadows from one light per scene. Free CC0 models for vehicles and
  props, licence read first. Signs and papers with readable text that tell the story.
- **Camera:** varied, as in the reference Shorts: close to the ground, close-ups, from inside a vehicle or boat,
  inserts of objects. Subjects big in the picture; a wide view lasts two seconds at most.
- **Layout checks by script before rendering:** every character and key prop fully inside the picture with a 5 %
  margin or a deliberate close-up with the whole face inside; nothing important under the caption band or in the
  top and bottom 15 % of a Short; captions and name tags never overlap each other or a face; no black or empty
  area; no prop standing between or in front of the characters.
- **Motion:** smooth, no stepped cycles, feet planted, faces toward the viewer in reactions.
- **Staging checks (after the Titanic part 3 review, 2026-11-17), also by script where possible:**
  - No pole, mast, rocket trail or light starts or ends behind a head or hat. Effects burst in open sky.
  - Two characters never share the same spot: at most a quarter of a body may be hidden by another, never a face.
  - Nobody is cut by the edge of the picture unless it is a deliberate close-up.
  - A character in water is hidden by the water surface with a wavy edge, never a straight cut. Feet stand on
    something: nobody floats in front of a boat or above a deck.
  - Characters react to what happens: they look at the rocket, the ship, the speaker. Nobody stands still facing
    the camera during an event.
  - No wink or smile on a line about deaths.
  - No light that blows the floor out to white. No single shape (hull, deck, sky) filling more than a third of the
    picture without anything on it.
  - Props must read at phone size: wreckage looks like doors, chairs and planks with detail, not plain blocks.
  - Signs: text at least as tall as the caption text.
  - Captions: two or three words at a time, big, in a band below the characters, never on a body, face or sign.
  - The last second holds a hook or a question, with its caption.

## The world look (Jesper 2026-11-18, from reference Shorts he showed)
This is what the pictures should look like, with our own characters, props and stories. Copy the craft, never
the designs, characters or scenes of another channel.
- **Real 3D props with a toon finish.** Ships, wheels, barrels, pots, carts, ovens and buildings are modelled
  objects with flat bright colours, two or three tones of shading and a black outline, not flat walls with a
  texture. Simple shapes are fine; they must have thickness and cast shadows.
- **Clear, saturated colours.** Each object keeps its own colour: red hull, blue sky, yellow brass, green
  shutters. The colour mood of a scene tints the light, it never turns the whole picture one brown or orange hue.
  Daylight scenes are bright.
- **One strong light with crisp shadows.** Shadows of masts, ropes, awnings and people fall across floors and
  walls and show the shape of the place.
- **The camera is inside the scene.** Wide lens, close to objects: behind a wheel, past a foreground figure's
  shoulder, low on the deck looking up, high looking down. Something big is near the lens in most shots.
- **Characters use the world.** They hold, pour, steer, carry, are tied to, lean on and climb the props. A
  character is seldom alone on an empty floor.
- **Something worth seeing in the distance:** another ship, a storm, a mountain, a crowd.
- **Glow, blur and particles are seasoning.** Use them in a few shots, lightly. Most shots are sharp and clear.

## Light and atmosphere (Jesper 2026-11-17, from Pompeii onward)
The goal is that every video looks better than the one before. Borrow the lighting of cinematic edits, never their
pictures: all art stays our own.
- **Backlight:** in calm or emotional moments the sun, fire or a lamp sits behind the character, with a soft glow
  around the outline and a long shadow toward the camera.
- **Air:** something always drifts in it: sparks, ash, dust, snow, mist or spray. Near particles big and blurred,
  far ones small and sharp.
- **Depth:** three layers in every shot, a blurred foreground (grass, railing, a shoulder), the sharp subject and a
  soft background. Focus pulls from one to another when the story shifts.
- **Slow moves:** in the two or three quiet moments of a video the camera glides slowly in or sideways for two to
  three seconds, so the layers slide against each other. Action shots stay fast.
- **One colour mood per scene:** warm gold, cold blue, fire red. Change it when the story turns.
- **Limits:** faces and captions stay readable, nothing blows out to white, and the glow never hides the action.
- **One step better each video:** before building, name one thing in the look that will be better than last time,
  and say in the delivery note what it was.

## Action, not portraits (after the Pompeii part 1 preview, 2026-11-18)
A Short must not be a row of characters standing still in the middle of the picture while the voice describes
what happens. Show it.
- **In at least two shots of three somebody does something:** runs across the picture, falls, carries, throws,
  ducks, pushes, climbs. A verb in the script ("runs", "grabs") is shown as that movement, with a real run or
  walk cycle that moves the character through the scene.
- **Standing still facing the camera:** at most two seconds at a time and at most a quarter of the video.
- **Framing varies:** no two shots in a row with the same size and position of the subject. Mix close-up,
  waist-up, full figure from the side, from above, from the ground, over a shoulder. The subject fills 50 to 80 %
  of the height. The lower half of the picture is never just ground.
- **Captions** sit in the lower third and may cross legs or ground, never a face, chest, hands or a sign. Do not
  shrink or lift the characters to make room for them.
- **Panic looks like panic:** crowds run in different directions, drop things and bump into each other. Nobody in
  the background stands still. Things break: awnings fall, pots smash, carts tip.
- **Disclaimer:** a small sign for two seconds, never spoken, never inside the first five seconds.
- **After the hook the story keeps moving:** a flashback to the calm before is at most eight seconds.
- **Foreground blur is something from the scene** (a pillar, an amphora, a running shoulder), never a row of dark
  heads. The thing the voice talks about is always in focus.

## The craft kit (Jesper 2026-11-18): built once, used in every video
Five things that make the videos look professional. Build them in this order, each with a test sheet or test clip
sent to Jesper, and reuse them from then on.
1. **Views.** Every character can be drawn from the front, three-quarter, side and back, with the same
   proportions, clothes and colours. Sir Digsworth first, then a shared base for side characters. Characters turn
   toward what they look at and where they go. The monocle, pipe and chain sit right in every view.
2. **Motion library.** Walk, run, stop, turn, stumble, fall, get up, duck, carry, throw, point, recoil, climb,
   sit. Each has a wind-up before the move, a small overshoot after, and cap, chain, coat and held things that
   follow a moment late. Feet stay on the ground they stand on and never slide. Cycles move the character through
   the scene at a speed that matches the feet.
3. **Hands and mouth.** Hand shapes: open, fist, pointing, gripping, holding. Mouth shapes driven by the word
   timings already made for the captions, so the speaker's mouth moves with the voice. Eyes look at things and
   blink.
4. **Sound on the picture.** Footsteps, thuds, breaking pots, wind, crowd, fire, water, placed on the frame where
   the move happens. Camera shake on impacts. Own synthesized sounds or CC0 sounds with the licence read first
   and noted in the repo. Music stays low under the voice.
5. **Sketch first.** Before a full build: a rough version with stills in the right order and length and the voice
   on top, sent to Jesper as a contact sheet and a small clip. Build fully only after his yes. The sketch must
   already pass "Action, not portraits".

## Impossible things: zero tolerance (Jesper 2026-11-18, after people walked through a stone block in Nero)
Anything that cannot happen in the real world fails the video, wherever it is in the picture, however small,
however short, in the background as much as in front. "It is only in the background" is never a reason to pass.
**The list (grows with every error Jesper finds; never shrinks):**
1. A body, limb, prop or animal inside or passing through anything solid: blocks, walls, benches, tables,
   barrels, rails, masts, doors, carts, other bodies.
2. Feet that do not touch what they stand on, or slide while standing; anyone floating.
3. Something that appears, disappears, jumps or changes (clothes, hat, colour, size, which hand) inside one shot.
4. A held object held wrongly (see "Held objects"), or one that leaves a hand without being put down, thrown or
   dropped.
5. Two figures in the same space, or a crowd where bodies merge.
6. A figure cut by the frame edge in a way that is not a deliberate close-up; a face covered by a prop.
7. Light, shadow or smoke that does something impossible: a shadow on the wrong side, a fire that lights
   nothing, smoke that cuts off in a straight line.
8. Words on screen that disagree with the voice, or a caption covering a face.
10. **Wrong number of body parts** (Jesper 2026-11-23, Eiffel v11: a dealer held a paper with two hands while a third
   fist hung beside it): every figure has exactly two arms, two hands, two legs, two feet, one head, in every frame.
   A hand that holds something is the same hand as the arm it belongs to; a "held" pose never adds a hand.
   **Check by code, every frame:** count the drawn hands, arms, feet and heads per figure and fail on any number
   other than the rig's; also fail any hand not joined to its own arm. This check is planted with a three-hand
   fault and must fail it before any film is sent.
9. **Flicker** (Jesper 2026-11-20, eye-patch Short): outlines, eyes, text or light that blink, shimmer or jump
   between frames. Causes found: a blink drawn as an empty eye ring for one or two frames; thin outlines aliasing
   while the camera moves slowly; speech bubbles jumping a few pixels per frame as they pop in; heavy compression.
   Fixes that are required: render at twice the size and scale down (or SMAA/FXAA on the composer), mipmapped and
   filtered character textures, outlines at least 3 px at 1080 wide, a blink as open, half-lid, closed arc,
   half-lid, open with no ring frame, bubbles that ease in over 6 frames and then hold still, and export at CRF
   16-18 (about 12-16 Mbit/s for 1080x1920), constant 30 fps, yuv420p limited range. The phone copy for review is
   the only low-bitrate file; YouTube always gets the full-quality one.
   **Check by script:** count pixels that change from frame t-1 to t and back at t+1 (t-1 and t+1 alike, t
   different); more than 2,000 such pixels in a frame, or any eye or caption region flipping, fails the render and
   names the time.
**It applies to every look and every technique** (Jesper 2026-11-19, after Blackbeard stood inside a painted
sofa): 3D sets, painted or generated backgrounds, depth layers, photos, overlays, anything added later. A new
look or tool is only allowed in a video once the code checks can see everything in it.
- **Painted or generated backgrounds** count as solid wherever they show furniture, walls, rails or props. Before
  a figure is placed in front of one, the build makes a solid map for it (from the depth map plus hand-marked
  shapes where needed) and runs the same body and feet checks against it on every frame. No solid map, no figure in
  front of the painting: then it may only be used where nobody stands on or near painted objects (far views,
  windows, sky, empty establishing shots).
- **Feet stand on painted floor only where the solid map says it is floor.** Shadows and contact shadows match the
  painted light.
- **Every new technique** is tested once on a sheet that shows the checks catching a deliberate error before it
  is used in a video.
**How it is caught, in this order:**
- **By code, every frame.** The scene code tests every moving figure, background people included, and every
  prop against every solid in the set, and every foot against the ground, on every frame, before rendering. Any
  hit stops the render and names the shot, the frame, the figure and the object. Passing this check is required
  before a video goes to the reviewer.
- **By the reviewer, three passes per shot.** Pass 1 foreground, pass 2 every background figure one by one
  (follow each from the first to the last frame of the shot), pass 3 props, light and edges. Look at crops: each
  frame is split into four quarters and the quarters are viewed at full size, not only the whole frame at phone
  size. The review note lists, per shot, the figures it followed and the solids it checked them against. A note
  that does not list them is not a review.
- **The regression list.** Every error Jesper or the cloud session finds after a review is written in
  `granskning/regressions.md` with the video, the time and what was wrong, and gets a code check if it can have
  one. Every new video is checked against the whole list before it is sent.
- **When in doubt it fails.** If the reviewer cannot tell whether a figure is behind or inside something, it is
  inside, and it fails.

## Human bodies move like humans (Jesper 2026-11-19, after the gladiator Short)
Arms, hands and legs were posed in ways no person moves: locked straight arms at shoulder height, hands turned the
wrong way, gestures pointing at the speaker's own body, people sitting or squatting on nothing.
**Built into the skeleton (code, every frame):**
- **Joint limits.** Elbows and knees bend one way only, 0-150 degrees, and are never fully straight unless the
  action needs it (reaching to the limit, a punch, a push). Shoulders, hips, wrists and the neck have real ranges;
  a pose outside them fails the render.
- **No T-pose.** An arm held straight out near shoulder height for more than half a second fails, unless the
  character is pointing at or reaching for something it looks at.
- **Weight and support.** Every standing figure has its weight on at least one foot under its hips. Sitting needs
  a seat under the hips; kneeling puts a knee on the ground; crouching low needs a hand on the ground or a lean.
**Gesture library (built once, approved as a sheet, then reused):** each gesture is written as a real person does
it, with hand shape, palm direction, elbow bend, body turn and eye direction, for example:
- **Point:** body turns toward the target, arm raised toward it with the elbow slightly bent, index finger out,
  other fingers curled, eyes on the target.
- **Explain:** both hands in front of the chest at waist height, palms up and open, moving outward on the stressed
  words.
- **Shrug:** shoulders up, elbows bent close to the body, palms up, head tilted.
- **Arms crossed:** forearms over each other at the lower chest, hands tucked, never at shoulder height.
- **Stop:** one arm forward with the elbow bent, palm out facing the other person, fingers up.
- **Hand on shoulder, handshake, pull up, give and take:** both hands meet at the same point, elbows bent, bodies
  close enough that no arm is locked straight.
- **Kneel, sit, fall, get up, hold the head, cover the eyes, cheer, flex.**
Every gesture fits the word it goes with; a character never gestures toward its own body when it talks about
something else.
**Review:** the reviewer checks every arm and hand in every shot: would a real person hold it like that? If you
would have to twist your own arm to copy the pose, it fails.
**Option, if the library still looks stiff:** Jesper records himself doing the gestures once on his phone, and a
free pose-estimation model on the computer (licence read first) turns the video into skeleton motion.

## Held objects (Jesper 2026-11-17: the telescope and the pistol were held the wrong way round)
An object in a hand must look held and used the way a person would, in every frame.
- **Every prop has a grip and a direction in the shared code:** where the hand holds it (handle, stock, shaft),
  which end is the working end (muzzle, blade, lens, spout, tip) and which way is up. A prop is never attached
  to the hand by one point with a free angle.
- **The hand closes around the grip:** fingers drawn over the object, thumb on the near side. The object never
  floats beside, behind or in front of the fist.
- **Use poses, one per prop, built once:** telescope with the small eyepiece at the eye, the wide end away from
  the face, the tube pointing where the character looks, the far hand supporting it; pistol with the grip in the
  hand and the barrel pointing away from the holder along the forearm; sword by the hilt with the blade away
  from the body; mug by the handle, upright unless drinking; paper with the text toward the reader.
- **Carried and lowered:** a lowered pistol points down and forward, a lowered telescope hangs from the hand at
  its middle, a sheathed sword hangs at the hip and never passes through a leg.
- **Put down or dropped:** an object leaves the hand only by being placed, thrown or dropped with a fall and a
  landing. It never hangs in the air or changes hand between two frames.
- **Check by script:** for every frame where a prop is held, the grip point lies inside the hand and the working
  end points within the allowed angle for that use pose. The reviewer looks at every held object in close-up.
- **Measured closeness is not enough (2026-11-24, the pudding in v5):** a grip 0.5 cm from the object can still read
  as a hand floating in front of it. The object must read as held at phone size in a still frame: fingers over it,
  the object's own shape (bowl, handle) visible. The reviewer judges this at phone size.
- **Hands and the body (2026-11-24, v5):** a figure's own hand or thumb never covers its mouth while it speaks, and a
  figure never reads as one-armed: in medium and close shots both hands are visible unless the other is clearly
  behind a named object. A raised hand (a vote, a wave) is drawn at ear height beside the head in 3/4 view, because
  the Knopp arms do not reach over the head. Each of these gets a code check with a planted fault that must fail.

## Our own lines, not only sources (Jesper 2026-11-18) - every video, Shorts and long
The story follows the sources, but the characters are allowed to be characters. Invented lines, jokes, asides
and reactions make the viewer feel they are watching a show, not a list of facts.
- **How much:** in a Short at least two or three invented lines; in a long video about one every 20-30 seconds.
  The story still carries the video; the lines season it.
- **Kinds:** Sir Digsworth's asides and wrong guesses ("I'll have the tea, thank you."), side characters
  reacting or answering back ("Rum all out?!"), small banter between two characters, a running gag, a callback
  to an earlier moment. Ordinary lines are fine too: "Over here!", "Is that a weevil?".
- **Who speaks:** Sir Digsworth is ElevenLabs George (see "Voice"). Side characters may speak short lines with other free Kokoro
  voices (read the voice list first, never a paid voice), or in a speech bubble. The pronunciation rules apply.
- **The line between fact and invention:** an invented line never carries a fact. No invented numbers, dates,
  names or events, and nothing invented is presented as what really happened. Never put an invented line in
  quotation marks as a historical quote, on a document, on a sign or after "he wrote" or "says". Real quotes
  keep their source. The description says the scenes are dramatised.
- **Respect:** jokes are about the situation, the habits and Sir Digsworth himself, never about real victims'
  suffering or deaths.
- **In the script:** every invented line is marked [OWN] and every claim [SOURCE], so the reviewer can check
  that no [OWN] line carries a fact. The reviewer also asks: is it funny or alive enough, or does it read like a
  list?

## Lessons from the best reference Shorts (Jesper 2026-11-19) - these override older rules where they differ
Jesper studied a channel whose Shorts get hundreds of thousands of likes. Not one frame looked wrong. The reason is
not better character animation: it is choosing what to animate. Learn the craft, copy nothing (no designs, scenes,
lines or topics of theirs).
**1. Simple acting, rich picture.** Characters do one simple, clear thing at a time: stand, sit on a seat, walk,
hold a prop with both hands, look, turn, a small gesture. Avoid actions that need two bodies to fit together
(handshakes, bandaging, carrying a person, pulling someone up, a hand on another's shoulder) unless the story is
that action; then show it in a cut-away close-up of the hands or let it happen just off screen. Fewer characters
per shot. If an action is hard to make look right, show its result instead.
**2. The camera carries the motion.** Every shot moves: a slow push-in, a dolly along a corridor, a crane down
from above into the street, a slow pan across a scene, a pull-back reveal. Smooth eased curves, no jerks. The
characters may stand almost still while the camera moves.
**3. Light tells the mood and picks out the subject.** One motivated light per shot (a lamp, a window, a fire, a
sign) falls on the person who matters; the rest is darker. Visible light beams with dust in them, glow around lamps
and signs, reflections on wet or polished floors, soft depth of field. One colour theme per scene (night blue with
neon, warm amber inside, brown and gold underground), changing when the story turns. Night and interiors are
encouraged: they make light work.
**4. Every prop tells the story.** Readable signs and labels that name the place and the trick, objects of the
trade, a small living detail (a cat, a bird, steam). Nothing generic.
**5. Open on the strange action, as a statement.** Frame one shows someone doing the odd thing while the voice says
it in the past tense: "He loaded the shotgun with gold." "He rolled the bomb into the enemy camp." Then the turn:
"You see, ..." and the explanation. The question goes in the title, not in the first frame. This is hook type (d)
in the hook lab and the default to test first.
**6. Even pace.** Captions one word at a time, large, in the middle of the lower half, timed to the voice. The voice
keeps one steady speed; add a short pause at every comma (about 0.15 s) and a longer one at every full stop (about
0.35 s). Short sentences, no clauses inside clauses. Loudness normalised so the level never jumps.
**8. Faces tell the joke** (Jesper 2026-11-20, from a flat 2D Shorts channel he liked): big, simple, unmistakable
expressions (eyes squeezed shut, a tear, a wince, a smug half-lid, a bandage over the eyes). A viewer with the
sound off should get the joke from the face. Close framing: characters fill most of the picture, a row of three
reads as an army.
**9. Gags live in props, not in hard motion:** a blindfold, a symbol on a shield, a too-big coat, a sign. The prop
makes the joke while the body stays simple.
**10. Explain with a map or object on a table:** a hand-drawn map with a candle, tokens moving across it, one label.
Two seconds instead of ten of talk.
**11. One palette per video:** three or four main colours plus outline black, used everywhere in that video.
Thick, even outlines on everything.

**12. "You" in the hook works for Shorts too** (Jesper 2026-11-20, a reference Short with ~30,000 likes): "Rome's
whole army is running away, and you're the only one guarding the bridge." Frame one is the panic itself, running
straight at the camera; frame two is "you" seen from behind, facing the danger. This is hook type (e) in the hook
lab: test it against (d).
**13. Date and place as objects in the world:** a carved stone reading "508 BC", a sign, a map, never a text
overlay. One aerial map shot (river, bridge, city, two armies) explains the geography in two seconds.
**14. Rhythm:** a new shot every 1.5-2.5 seconds in the first 15 seconds, alternating close panic, wide view,
map and the hero. Crowds are many small simple figures in wide shots; close-ups show only two or three.

**7. The format is confirmed:** how a trick, loophole or scheme worked, told through one person doing it.

## The hook lab (Jesper 2026-11-17): most of the polish goes into the first five seconds
The numbers so far: half the viewers swipe away in the first second, and a third of those who stay leave in the
first quarter of the video. Those who get past it stay to the end. So the first five seconds get most of the work.
- **Build the opening first.** Before the rest of the Short, build seconds 0-5 in three clearly different
  versions, for example: (a) the strangest moment already happening, (b) a shocking statement spoken over action,
  (c) Sir Digsworth in trouble with the question on screen. Render each as a small clip. The reviewer picks the
  strongest by the checks below; when in doubt Jesper picks. Only then is the rest built.
- **Frame one:** something is already moving (character and camera), the strange thing is big and in the middle,
  the voice and a sound hit start on frame one, no fade-in, no music intro, no logo. Text at most six words and the
  same words as the voice.
- **The first spoken words** are the claim or the question, never a year, a place or a name. "Rome taxed pee."
  is better than "In 70 AD, Emperor Vespasian...".
- **Seconds 1-5:** a new picture every 1.5-2.5 seconds, each adding something: the stakes, a reaction, the
  problem. Give a reason to stay ("the answer is worse"), and keep that promise in the last third.
- **Seconds 5-25:** a small surprise or turn about every five seconds ("but then", "except"). No stretch of more
  than five seconds where only the voice moves the story on.
- **The end leads back to the start** so the Short can loop, and the last word does not end on a pause.
- **The first five seconds are reviewed at ten frames per second** and at phone size, with and without sound.
  Any flaw there (a prop held wrong, a stiff pose, an unreadable word, a cut-off figure) fails the Short, even if
  the same flaw would pass later in the video.
- **Learn from every Short.** Record in GROWTH.md for each one: which opening type it used, "stayed and watched"
  in percent, and the second where the retention curve drops most. After ten Shorts, the opening type with the best
  numbers becomes the default and this section is updated.

## The first second of every Short (hard rule)
- Frame one shows the most striking moment of the story: one big subject filling the picture, already moving.
- The hook is on screen as text while the voice says it. No intro, no year, no establishing shot first.
- Date, place and background come after the hook.

## The format: "Why did they do that?" (Jesper 2026-11-19) - what every Short is from now on
Strange but true tricks, habits and solutions from history. One question per Short, shown as a small scene.
Examples: why sailors poured oil on the sea in a storm, why plague doctors wore beaks, why Rome taxed urine.
- **The question is the hook.** It is on screen and spoken in the first second, over a picture where the strange
  thing is already happening. The answer comes in the last third, not before.
- **Shape, 35-50 seconds (2026-11-25; the Emu Short, our best, was 51 s at 73 % watched):** question and strange picture (0-2 s), the problem people had (to about 10 s), what
  they did, shown as action (to about 25 s), the answer and one last surprising fact. No part 2, no cliffhanger.
- **Small and sharp:** one place, two or three characters, one clear action. No crowd scenes unless the story is
  about a crowd.
- **Worlds:** build one world and make about eight Shorts in it before the next: first the Roman street already
  built for the test, then a sailing ship, then a medieval castle or town. Props and side characters are reused.
- **Long videos come from the Shorts:** when a world has eight approved Shorts, they are joined with new links
  from Sir Digsworth into one video of 8-12 minutes ("Ten strange things about life on a pirate ship").
- **True or myth is our edge.** Many popular "history facts" are false. Every claim is checked against at least
  two solid sources (museum, university, primary source, peer-reviewed or a recognised historian) before the
  script is written. **One exception (2026-11-25):** a claim with one solid, identifiable source (a primary source
  or a published work with its year) may be used when the voice names that source in the same sentence ("A book
  from 1724 says...", "by the major's count"), at most one such line per Short, flagged in the script STOPP and
  approved by the reviewer. If the popular story is a myth, the Short says so and tells what is true instead. If the
  sources disagree, Sir Digsworth says "probably" or "according to". Sources go in the description.
- **Reading sources honestly (2026-12-04):** a page is read with a plain request. If a site answers 403 or shows a
  bot check, nobody changes the URL, adds parameters, fakes a browser or otherwise gets past it. Use the Internet
  Archive's copy (web.archive.org) or another publisher, or mark the claim NOT VERIFIED. Quotes come from the page
  text itself, never from a tool's summary of it.
- **Sir Digsworth** is in the scene as the curious visitor who asks, pokes, gets it wrong and finds out.
- **Mix the tone:** funny, frightening, clever, disgusting. Record which kind keeps viewers best in GROWTH.md.
- **Disasters and big events** ("the worst days in history") are an occasional larger video, not the weekly
  format.

## Series paused, stand-alone history Shorts now (Jesper 2026-11-18)
This section overrides "The series format" below and the series parts of "Where we are now".
- **No more series episodes for now.** No "part 1, 2, 3" Shorts and no "Sir Digsworth survives ..." seasons until
  Jesper says the animation, graphics and feel are top notch.
- **When the series comes back it is made as long videos**, episodes of about 7-12 minutes, not as Shorts.
- **Now: stand-alone history Shorts.** Each one tells one complete true story with a beginning, a turn and an end,
  and needs no other video to make sense. Pick stories that are funny, frightening, adventurous, full of action or
  simply fascinating, like the emu war. Sir Digsworth is the host and may be in the scene, but the story is the
  event, not his survival.
- **No cliffhanger to a next part.** End on the punchline, the twist or the strangest fact.
- **Pompeii becomes one stand-alone Short** about the day Vesuvius erupted, not part 1 of three.
- **Each Short is also practice:** it uses the craft kit and the world look, and should be better made than the
  one before.

## The series format (Jesper 2026-11-14, paused 2026-11-18: see the section above)
**"Sir Digsworth survives history":** Sir Digsworth is dropped into a real, famous historical event and has to get
through it. The events around him are true and sourced; his own journey is dramatised, and each episode says so.
- **Only eras that draw crowds and are full of action:** the Second World War, the age of knights, the Cold War,
  famous disasters. Not quiet curiosities.
- **Seasons of 5-8 episodes**, each with an ending. Titles in the form "I Survived <event>: Day 1".
  Every episode must be watchable on its own: a ten-second recap, then straight into danger.
- **Action, chaos and adventure first.** Each episode opens in the middle of danger. Something happens every
  20-30 seconds: a chase, an escape, a collapse, a near miss. Dialogue and explanation together stay under about
  a fifth of the running time; facts come as one-sentence asides from Sir Digsworth while things happen.
  Every episode ends on a cliffhanger.
- **Violence stays cartoon and bloodless.** No gore, no suffering shown in detail, no Nazi symbols in titles or
  thumbnails. The tone is adventure, and real victims are treated with respect.
- **Shorts:** the most dramatic moments of each episode, pointing to it, plus stand-alone funny history Shorts.
- **Test first (phase 1):** the first season starts as three Shorts in a row (part 1, 2, 3). If viewers stay and
  move on to the next part, the season is made as long episodes in phase 2.
- **Order decided by Jesper 2026-11-14:** first one stand-alone Short about the theft of the Mona Lisa (1911), in
  the approved stickman look and the Louvre room already built. Then the first test season: **Titanic 1912**, as
  three Shorts in a row (part 1, 2, 3). Later candidates: the tunnel escapes under the Berlin Wall, the Great Escape
  from Stalag Luft III (1944), a medieval castle siege (Rochester 1215), D-Day 1944.

## The niche: "What really happens?" (widened by Jesper 2026-11-21)
Sir Digsworth digs into what really happened, or what really would happen. Two strands under one host:
1. **True stories from history:** battles, escapes, cons, survivals, people who made a brave choice.
2. **Invented "what if" scenarios, answered with real facts:** "What if you won a billion dollars?", "What if you
   ran around the whole Earth?", "What if you opened a submarine hatch on the ocean floor?". The premise is made up;
   every number and fact inside it is real and checked against two solid sources (science bodies, universities,
   agencies, peer-reviewed work, recognised experts). The script says "would" and "probably", never presents the
   scenario as something that happened, and says in the description that it is a thought experiment.
- **Both strands obey "Story first":** "you" are in it, something is at stake, it escalates, every 2-3 seconds
  something happens, and it ends with a twist and a loop.
- **Pick what-ifs that are fun and safe for advertisers:** money, space, the ocean, the body, extreme travel,
  animals, inventions, "living in another age". Weapons of mass destruction, disasters with real victims, suicide,
  drugs and graphic injury are avoided or handled without graphic detail: they limit ads and can break YouTube's
  rules. Jesper decides case by case on war topics.
- **Measure both strands:** record which strand each video belongs to in GROWTH.md. After ten videos of each,
  make more of the strand with the better "stayed and watched" and average percentage viewed.
- Long videos suit what-ifs especially well (8-12 min, "What if you..."), and evergreen topics keep getting views.
The older history-only notes below still apply to the history strand:
- **News and trends only choose WHICH history we tell.** Each working day, search the day's news and what is trending
  on YouTube, then look for the historical story that mirrors it ("this has happened before"). A scandal becomes a
  forgotten scandal of the same kind; a trending build video becomes history's strangest building.
- Never make a pure news video, and never comment on today's allegations about living people.
- Mix narrow oddities with broad topics many people search for (the whole story of a war, an empire, an invention).
- Prefer angles advertisers accept: avoid war crimes, Nazi imagery and graphic violence in titles and thumbnails.

## Long videos are the product
- **Length: about 7-12 minutes** (Jesper 2026-11-13). Land at 8:00 or more whenever the story carries it, because
  mid-roll ads need 8 minutes; never pad a story to get there.
- **Pace: 1-2 a week is the minimum (Jesper 2026-11-25),** see "The pace" below. Never trade quality for pace.
- Workflow: 10 ideas -> Jesper picks -> sources -> script -> Jesper approves the script -> voice -> scenes -> render ->
  review -> Jesper approves the video and thumbnail -> publish.
- The script decides everything: hook in the first 15 seconds, a question that stays open, a turn every 60-90 seconds,
  a payoff at the end. Simple words, short sentences, one idea per scene.
- Reuse and extend the built worlds, props and cast between videos so each new video gets cheaper to make.
- Look: strong light with a clear source, one colour mood per scene, exaggerated faces, deep backgrounds.

## Shorts are advertising for the long videos
- **One a day is the minimum (Jesper 2026-11-25),** see "The pace" below. Each one is a self-contained hook from a
  long video (existing or upcoming) and ends by pointing to it.
- Under 60 seconds, first 3 seconds carry the hook, word-by-word captions.

## Publishing times (Jesper 2026-11-13: always publish when it is best for views worldwide)
Jesper does not pick times. The session picks the slot and tells him which one it chose and why.
- **Default slots, Stockholm time** (from Metricool's best-time data for the channel, week of 16 Nov 2026):
  - Long videos: **Wednesday or Thursday 16:00** (= 10:00 US Eastern, 15:00 UK: US morning and European afternoon).
  - Shorts: **Tuesday-Friday 16:00**; second slot the same days at **10:00**. One Short per slot, never two at once.
  - Avoid Saturday and Sunday (about half the weekday score) and anything between 20:00 and 07:00.
- **Before every scheduling:** call Metricool `getBestTimeToPostByNetwork` (brand 8016995, youtube, Europe/Stockholm)
  for the coming week and take the highest free hour; use the defaults only if the call fails.
- **Spread:** a Short that advertises a long video goes out 1-3 days after the long video, not the same hour.
- **After 10 published videos:** check YouTube Studio's "When your viewers are on YouTube" and the first-48-hours views
  per slot in GROWTH.md, and move the defaults if our own numbers disagree. Our own audience beats any general study.
- Public studies disagree with each other (some say Sunday morning, some weekday afternoons), so treat timing as a
  small gain: never delay a finished, approved video more than three days to wait for a slot.

## Publishing hygiene (Jesper 2026-11-18, after Nero was uploaded, deleted and re-uploaded and then got no views)
- **Schedule, never publish directly.** A scheduled video can be changed or stopped before anyone sees it.
- **Check before scheduling:** the title is the question or claim (never a date or a file name), "not made for
  kids", altered content "No", category Education, the description and the thumbnail are the final ones.
- **Never delete or hide a new video in its first seven days.** Views can come late; judge on "stayed and
  watched" after a week.
- **Never re-upload a deleted video within two weeks**, and then only as a clearly new version (new opening, new
  title). Uploading and deleting the same video again and again can look like spam to YouTube.
- **A fault found after publishing** is fixed in the next video, not by replacing the published one.

## Monetisation milestones
1. 500 subscribers: turn on channel memberships.
2. 1,000 subscribers and 4,000 watch hours in 12 months (or 10 million Shorts views in 90 days): apply to the Partner
   Programme. Several sources say the bar doubles for new channels on 1 February 2027 (unconfirmed): do not wait.
3. Then: mid-roll ads on every long video, and review revenue per video monthly.

## Measure every month
Record views, average view duration, retention at 30 seconds and at 50 %, click-through rate and subscribers gained for
every video in GROWTH.md. Make more of what holds viewers, stop what does not. Watch time matters more than views.

## Voice (decided by Jesper 2026-11-21: ElevenLabs George)
**The narrator is ElevenLabs "George"** (premade voice `JBFqnCBsd6RMkjVDRZzb`, model eleven_multilingual_v2),
chosen by Jesper by ear after the voice test of 2026-11-21: "Ta goerge då". Settings live in
`engine/voice/narrator.json` on main. Three takes per sentence, the best by word errors, 0.3 s between sentences,
-16 LUFS. Before every call the characters are pre-counted and the reviewer approves the count. Kokoro `bm_george`
stays only in videos made before that date. The test history below is kept for reference.
**Voice test (Jesper 2026-11-19):** the narration must sound like a person telling a story: clear, steady level,
natural pauses at commas and full stops. Three candidates read the same script and Jesper chooses by ear:
- **A. Kokoro bm_george, tuned:** speed 1.0, one sentence at a time with set pauses (0.15 s comma, 0.35 s full
  stop, 0.6 s before a punchline), best of three takes per sentence, loudness normalised, light compression.
- **B. Qwen3-TTS VoiceDesign** (Apache-2.0 per the official model card; read the licence on the official GitHub
  and Hugging Face pages before download): a designed voice from a text description of Sir Digsworth, no cloning.
- **C. Chatterbox** (MIT per Resemble AI; read the LICENSE on GitHub first; every output carries an inaudible
  watermark): its default voice, or cloned only from audio we own (a bm_george sample or Jesper's own voice).
- **D. ElevenLabs** (Jesper 2026-11-20: paid Starter plan, approved for the voice only): three or four British
  narrator voices from their voice library, no cloning. The API key lives only in the environment variable
  ELEVENLABS_API_KEY on the computer; never print it, log it, write it to a file or commit it. Report credits used
  after every run. Starter covers about 20-25 Shorts a month with retakes; move to Creator when long videos start.
Never clone or imitate a real person or another channel's narrator. Non-commercial models are never used
(F5-TTS weights, XTTS-v2, Voxtral, Fish Speech without a paid licence). The chosen voice is then fixed for Sir
Digsworth; side characters keep short lines in other free voices.
Because the voice is synthetic, the script, pacing and pictures have to carry more: vary sentence length, leave pauses
for jokes, and time every picture to the word.

## Pronunciation (Jesper 2026-11-17: "live" was read as in "live broadcast" in the Pompeii Short)
The voice guesses how to say words that are spelled the same but sound different, and the transcript check
cannot catch it, because the spelling is the same either way.
- **Numbers are written as words in the text sent to the voice (Jesper 2026-12-01: the Ghost Army voice said
  "1,100" wrong):** "eleven hundred", "four hundred and sixty-one", "eighteen fifty-nine". The caption on screen can
  still show the digits. Every number and year in every script is checked before recording.
- **Before recording, scan the script for risk words:** live, lives, read, lead, wind, wound, tear, close, bow,
  row, bass, dove, minute, use, house, present, record, object, desert, content, refuse, perfect, separate,
  estimate, graduate, plus every number, year, date, Roman numeral, abbreviation, unit, and foreign or ancient
  name (Vesuvius, Pliny, Herculaneum).
- **For each one, first try to rewrite** so the word is gone or cannot be misread ("people call this home"
  instead of "people live here"; "seventy-nine A.D." written out).
- **If the word must stay, fix its sound** with a phoneme override for that word. Read the documentation of the
  installed kokoro-onnx and misaki versions for how; do not guess the syntax. Keep the fixed words in one shared
  file in the engine (`pronunciation`), so each word is solved once for all videos.
- **Listen check:** after recording, cut out each risk word with half a second around it into one short file
  and list them in the delivery note, so Jesper can hear them in a minute. The reviewer cannot judge sound.
- A wrong pronunciation is a reason to record the line again, never to publish as it is.

## Use the installed skills (Jesper 2026-11-14: the session had skipped all of them)
Load these before the matching step instead of writing everything from scratch, and say in the final message which
ones were used:
- `remotion-best-practices` - before any Remotion code.
- `remotion-captions` - for the word-by-word captions and where they sit.
- `video-design` - layout, type and colour rules for 9:16, and the contact-sheet critique of the render.
- `ffmpeg` - for muxing, compression and frame extraction.
- `youtube-stats` - when recording results in GROWTH.md.
Not for this channel: `elevenlabs`, `runpod`, `ltx2`, `acestep`, `ideogram4`, `qwen-edit` (paid or non-commercial),
`blender` (3D is dropped), `playwright-recording`, `synthetic-ui-demo`.
**Worth reading once, licence first, then borrow the method and keep our own code and characters** (from the list
github.com/zhuyansen/awesome-claude-video-skills, not yet read or tested by anyone here):
`deenukhan/stick-figure-shorts` (stick-figure story Shorts in Remotion; its voice step uses a paid service, keep
Kokoro), `buildwithhanif/claude-animation-skill` and `JohnHeibel/ClaudeAnimationBase` (hand-drawn 2D animation as
code, acted emotions), `kmilo93sd/agent-video-editor` (pacing, cuts, captions, thumbnails),
`ZLHad/OpenVideoHarness` (the agent checks its own frames).

## The youtube-agent skills (Jesper 2026-11-18; Jake Schincariol, MIT, read 2026-11-18)
Eleven skills from github.com/Jakeschincariol/youtube-agent-skill. Plain Python, no network, no API key, they
never publish. Install them in the project's `.claude/skills/` with their LICENSE. Use them as tools inside our
own process; where a skill says "show the user two options" or "ask", the session decides by these rules instead.
- **yt-retention** (most useful): Jesper exports the audience-retention CSV from Studio on the computer
  (video, Analytics, Engagement, the download icon on the retention chart) two days after publishing. The
  session runs `retention.py` with the script's transcript, names the biggest leak and writes it in GROWTH.md.
- **yt-script / hookscore.py:** score the opening lines of the three hook-lab versions as one more check. It is a
  heuristic made for talking-head creators: it never overrides the reviewer or the numbers.
- **yt-package / title.py:** every title and thumbnail text goes through it: at most 60 characters (40 for the
  mobile feed), thumbnail words never repeat the title, at most three words on the thumbnail.
- **yt-shorts:** pick the three Short clips from each long video; each gets a new first line and a loop.
- **yt-chapters:** chapters for every long video, checked against YouTube's rules.
- **yt-viral:** once a month, rank history videos by how far they beat their own channel's median (public
  listings only, never logged in) and use the top ones when picking topics. Never copy a video.
- **voice.md:** written once as Sir Digsworth's character sheet: how he talks, his kind of jokes and asides,
  words he never uses, what he never claims. All scripts and own lines follow it.
- Not used: yt-edit (talking-head dead air), yt-plan, yt-comment, yt-seo beyond the description.

## Save usage (Jesper 2026-11-13: the weekly limit runs out too fast)
- **Right model for the job (changed by Jesper 2026-11-18: quality first).** The most capable model writes the
  script, plans every shot, and writes the staging, camera and animation code (story, cast, world, run and fall
  cycles), because that is where the videos have looked amateurish. A cheaper model (Sonnet) only for rendering,
  voice, captions, file work and git. The cheapest (Haiku) for lookups.
- **One review before delivery, by the most capable model:** two frames per second, each checked against
  "Staging checks" and "Action, not portraits". Fix, render again, and send only when it passes. Still no agent
  swarms: at most one helper agent at a time.
- **Let scripts do the checking.** Black, frozen, off-screen and loudness checks run as scripts on the rendered file.
  Look at pictures only where a script flags something, plus one contact sheet per scene at small size.
- **Rendering costs nothing; looking costs.** Render freely on the graphics card, but do not read full-size frames
  into the conversation. Use small contact sheets.
- **Short sessions.** One video per session. Start a new session for the next one, and keep notes in the repo
  (GROWTH.md, README.md) rather than in a long conversation.
- **Reuse.** Extend existing worlds, props and cast instead of rebuilding; read only the files a change needs.

## Always
- Sir Digsworth narrates everything; our own touch, never a copy of someone else's script, footage, music or thumbnail.
- Every fact is checked against at least two named sources before the script is locked.
- Videos must be clearly different from each other: no template with swapped facts.
- Nothing is published or scheduled until Jesper has approved that exact video.

## Thumbnail (as important as the video, Jesper 2026-11-13)
Every video and Short gets its own thumbnail, made and checked before the video is sent for approval.
- **Painted thumbnails for long videos (Jesper 2026-11-17).** Successful channels paint their thumbnails in a
  richer style than the video itself. For long videos, the build session writes a Flow prompt in text.md and
  Jesper generates the picture by hand in Google Flow, with the frozen character sheet as reference image. Rules:
  the character must be recognisably ours (same clothes, colours, monocle, cap), the scene must happen in the
  video, one big face with one strong emotion, saturated colours, a plain background, at most three words.
  The code-drawn variants are still made, so there is always a choice. For Shorts the build session still
  delivers frame-based thumbnails; Jesper may make a painted one himself (Flow, which he already pays for, or a
  free tier of ChatGPT) if the app lets him upload it. Painted pictures are made by Jesper by hand only: no
  session generates images, spends credits or drives an image service.
- **Three variants** are rendered and sent to Jesper together with the video; he picks one. Nothing is published
  with a thumbnail he has not approved.
- **One idea, readable in one second:** one big subject that IS the story, Sir Digsworth large with a clear reaction
  (shock, glee, suspicion), and 2-3 huge words at most. The words add curiosity to the title, never repeat it.
- **Rendered by our engine** at 1280x720 for long videos and 1080x1920 for Shorts, from the same world and characters
  as the video. No photos, logos, screenshots or other channels' images. Real people only as our own cartoon.
- **Honest:** the thumbnail shows something that is actually in the video. No fake arrows to nothing, no invented
  events, no shock imagery.
- **Checks before sending:** look at each variant shrunk to 320x180 and to 168x94; the words and the subject must
  still read. Check contrast on both dark and light backgrounds, nothing important in the bottom-right corner
  (the duration badge covers it), and for Shorts nothing important in the top and bottom 15 % (interface covers it).
- **Compare:** look up the current top results for the same topic and make sure ours does not look like any of them
  and stands out next to them.
- For Shorts the first frame of the video must work as a thumbnail too: no black, blank or mid-transition frame.
- **Let viewers decide:** every long video is uploaded with all three variants in YouTube Studio's "Test & compare"
  (Jesper approves the three, YouTube picks the winner by watch time). Record the winner and its click-through rate in
  GROWTH.md and use what won as the starting point for the next video's thumbnails.
- **What works, in order:** one huge subject, a face with a strong emotion, light behind the subject with dark edges,
  three words or fewer in white and yellow with a thick dark outline. Start from `thumbnails/thumb.tsx`.
- **Jesper should not need to design anything.** If he says a thumbnail is not good enough, make three new ones
  without asking what he wants changed, each with a different subject, emotion and wording.

## No strikes (hard rule, Jesper 2026-11-13)
"Use a trend" means our own history story on the same THEME. Before a video is sent to Jesper, check every point:
- **Footage:** every frame is rendered by our own engine. No clips, screenshots, logos or thumbnails from other
  channels, TV, news sites or social media.
- **Script:** written from scratch from the facts. Never transcribe, translate or paraphrase another video line by line,
  and never copy its shot order, title or thumbnail layout.
- **Sound:** only our own synthesised music and effects and the Kokoro voice. No commercial songs, no "trending sounds",
  no audio lifted from other videos.
- **Real people:** drawn in our own cartoon style, never photos or real footage. No voice imitation of a real person.
  Claims about them are attributed to named outlets.
- **Trademarks:** company names may be said; their logos and product artwork are not reproduced.
- **Not allowed as topics:** fresh tragedies, graphic violence, medical or financial advice, anything aimed at a
  private individual.
- If any point is uncertain, the video is not sent for approval; say what was uncertain instead.

## Tools worth trying (found by search 2026-11-13, not yet installed or tested)
- `npx skills add remotion-dev/skills` – Remotion's official agent skills. Install locally on each machine; do not commit
  them (their repository has no licence file).
- `digitalsamba/claude-code-video-toolkit` – Remotion/Manim, FFmpeg post-processing, YouTube clipping skills.
- faster-whisper or whisper.cpp – real word timings from the voice track (the cloud build had to estimate them).
- Live trend charts: kabo.sh/trending/youtube, shortstrends.com, veedio.co/trending/youtube-shorts, youtube.trends24.in/shorts.
- `sasharun/awesome-faceless` (tool list) and `Dark2C/Viral-Faceless-Shorts-Generator` (trend -> script pipeline, as reference).

## Local picture tools (Jesper 2026-11-13; install on the computer, read each licence before first use)
Used to paint richer thumbnails and backgrounds over OUR OWN layouts; our engine still animates everything.
- **ComfyUI** – runs image models on the local graphics card. Model must allow commercial use
  (for example Stable Diffusion XL or FLUX.1 schnell; never FLUX.1 dev, which is non-commercial).
- **rembg** – cuts subjects out with a transparent background. Use a model that allows commercial use
  (not BRIA RMBG, which is non-commercial).
- **Depth maps** – split a painted picture into near and far layers. Depth Anything V2 Small is the commercial-friendly
  size; the Base and Large sizes are non-commercial.
- **Real-ESRGAN** – enlarges pictures without blur.
- **LoRA training** (kohya sd-scripts or ai-toolkit) – only later, and only on our own drawings of Sir Digsworth.
- Never put an artist's or a channel's name in a prompt. Check every generated background against how the place really
  looked. No AI-generated video.
The licence notes above are from memory, not checked: confirm each one on the project's own page before using it.

## Licences (checked 2026-11-13)
- **Remotion:** free licence covers individuals and for-profit organisations with up to 3 employees, commercial videos
  included. A company with more than 3 employees needs a paid company licence.
- **claude-animated-shorts (engine base):** MIT. Keep the licence file next to the code. Its reference frames are
  "for style study only": never commit or publish them.
- **claude-code-video-toolkit skills:** MIT, licence file in `.claude/skills/`.
- **three.js, React, react-three-fiber, postprocessing, TypeScript, kokoro-onnx, faster-whisper, moviepy:** MIT / Zlib / Apache-2.0.
- **Kokoro-82M voice model:** Apache-2.0 per its model card (seen via search, not read directly).
- **Not allowed for this channel:** anything marked non-commercial (for example the Qwen-Image-2.1 option in `qwen-edit`),
  stock music or sound libraries, and the paid services (ElevenLabs, RunPod).
