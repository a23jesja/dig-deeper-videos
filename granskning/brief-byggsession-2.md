# Brief: the second build session (2 Dec)

Jesper starts this session himself on this PC. He pastes this file as its first message, or points it here. The reviewer wrote it. It adds no new rules: it points at the rules that hold today.

## Your job
- **What you build:** the batch 3 Shorts in the Emu look, one at a time, in the order their scripts arrive from the cloud session "Sir Digsworth YouTube-kanal automatisering". The order is Prague 1618, Operation Mincemeat, the tulip mania, Jenkins' ear, the moon hoax of 1835 and the Toledo War.
- **What you leave alone:**
  - b5 ("dig-deeper-videos-b5") keeps Alcatraz 1962 and everything already under way.
  - Never edit b5's video folders or its notes.
  - The bakers stay paused until the forward bend exists in the rig.
- **Goal:** as many finished Shorts as possible before Thursday 3 Dec at 16:00, with the bar unchanged.

## Update, 2 Dec at night
- **All six scripts are approved.** The decisions are `granskning/manus-batch-3/0N-*-beslut.md`, and the scripts are on `origin/claude/emu-short-cloud`. Build from the decision, not the draft. For Toledo, the decision replaces the narration entirely.
- **The split:** b5 builds Alcatraz, the moon hoax and Prague. You start with **Mincemeat**, then the tulips, Jenkins and Toledo.
- **Jesper, 2 Dec:** "action, händelser, komedi, spänning!"
  - Every shot list needs a comic beat: a close reaction, a timed pause before the punchline, or a figure who fails.
  - It also needs a tense beat: a countdown, something coming closer, or a pause before a decision.
  - Name both shots in the film STOPP.

## Read first (in this order)
1. `DAILY-RULES.md`: the quality gate, impossible things, human bodies, held objects, own lines, the hook lab, the first second, voice and pronunciation.
   - Its "THE LOOK IS FROZEN: Knopp" section is out of date.
   - The look now is the **Emu look**: toon figures over our own Blender plates, with action every 1-2 s.
2. **Approved Emu films as the reference level**, read as each film's STOPP note plus its decision:
   - `granskning/eiffel-emu/` (film-stopp-v6.md, film-beslut-v6.md: the table layer, held things);
   - `granskning/marathon-1904/` (bildlista-beslut.md: the run cycle and its four conditions);
   - `granskning/castle-itter/`, `granskning/ghost-army/`, `granskning/night-witches/`, `granskning/pig-war/`, `granskning/mad-jack/`.
3. `granskning/regressions.md`: every fault that has already been caught once.

## The steps for each Short (two STOPPs, at most two rounds each)
1. **Script STOPP.** Write it under `granskning/<short>/manus-stopp.md`. It must have:
   - the voice text with [OWN] and [SOURCE] marked;
   - two reliable sources quoted for every [SOURCE] line;
   - a shot list with "who acts" and a rig-fit column for every shot;
   - every action cited from an approved film or sheet, and anything the rig cannot do rewritten.
2. **A sheet** only when the film needs a new prop or technique.
3. **Film STOPP.** It must have:
   - the phone copy in `leverans/<short>/<short>-vN-telefon.mp4` with its md5, under 29 MB, 1080x1920, 30 fps;
   - a sound list with no footsteps;
   - a hand-to-mouth log for every frame, including the ends of held things;
   - two fresh sweeps.
4. **Each STOPP goes to the reviewer.** The reviewer is the session "Projektgranskare och rådgivare", reached with SendMessage. Send the commit sha and the full paths.
5. **One fix round per shot.** After it, only impossible things, limb faults and shots that cannot be read at phone size block the film.

## Hard limits
- **One heavy job at a time on this PC.**
  - b5 renders too. Before you start a Remotion render, a Blender render or a big check, look for a render already running: `tasklist | findstr /i "blender ffmpeg"` and any remotion node process.
  - If one is running, write scripts, shot lists or code while you wait.
- **ElevenLabs:**
  - The key lives only in the environment variable ELEVENLABS_API_KEY. Never put it in a file, a command line, a log or a message.
  - Count the characters before every call.
  - Narrator George `JBFqnCBsd6RMkjVDRZzb`, partner Daniel `onwK4e9ZLuTAKqWW03F9`, young characters Will `bIHbv24MWmeRgasZH58o`.
  - Write numbers as words in the voice text.
  - No inserted clauses: use short sentences.
- **Nothing from others:** no clips, sounds or figures from other people, no paid services and no image services. Reference videos are for local comparison only.
- **No bot-block bypass:** after a 403, use another source. An Internet Archive copy is fine.
- **Git:**
  - Commit only your own files. Run `git pull --rebase` before you push.
  - Never delete anything in `granskning/` or `leverans/`; only overwrite by name.
  - Before a commit, scan the diff for keys.
- **Publishing:** nothing is published without Jesper's own yes. Nothing goes to Jesper before the reviewer has approved it.
