# The Pig War: film STOPP (v24)

## The file
- **Phone copy:** `leverans/pig-war/pig-war-v24-telefon.mp4`, 13.9 MB, md5 `b9370d5009f82e323ddb6115fa879fd4`.
- **Code:** the commit of this note. The master render is `engine/out/pig/v24.mp4` (not in git).
- **Sound:** `engine/public/craft/pig-war.wav`, -14.5 LUFS, peak -5.0 dB.

## Measured on v24
- **stillhet.py:** `v24.mp4 still s: 1 of 50 = 2 % [26]`.
- **Arm table:** 0 faults in 2396 rows. Arm lengths are within ±15 % of the hanging arm. The largest drawn-figure hand step is 105 px a frame.
- **Boxes:** 0 flags.
- **Elbow bend side** (`granskning/pig-war/verktyg/bendside.py` on the arm log, every logged frame; it applies the toon's own bias rule to each arm):
  - No arm changes its bend's side while bent.
  - The only changes left are five at near-full reach (d/L 0.96): shot 3, frames 151, 198 and 205; shot 16, frames 872 and 880.
- **Credit:** räkna på förräkningen, 30 522 kvar. No voice calls since.

## Cause line, shots 6 and 15
- **Shot 6:** bit-identical to v12 (framemd5), which was checked clean frame by frame, as was v9.
  - The flash comes before the smoke, and the smoke before the potato.
  - The potato rises from behind the near log and flies out along the shot's line.
- **Shot 15:** checked on v20 and unchanged since.
  - The digging is built on its motion and was simulated against the camera before it was written (`granskning/pig-war/verktyg/s15sim2.py`).
  - Every blade is moving while the earth leaves it. The slowest is 6.9 px a frame.
  - Each lump starts where it lay on the blade and flies evenly under gravity. It then either lands on the face and slides to a stop, or leaves the frame in mid-air.
  - Nothing covers a lump.

## Sweeps
- **Rounds 1-15, v6 to v20:** fifteen whole-film rounds, each with two fresh agents plus the cause-line agent.
- **Round 15, on v20,** found these blocking faults:
  - elbows snapping;
  - a chalk-hand jump of 235 px a frame;
  - an arm popping behind the body at a same-camera cut;
  - the admiral's legs 25 % longer in the close-up.
- **The fixes, in the changed shots only:**
  - v21: shots 10, 13, 18 and 21.
  - v22: shots 10 and 18.
  - v23: shots 9, 10, 11 and 18.
  - v24: shots 4, 8, 20 and 26, found by the bend-side measure; no sweep had reported them.
- **The arms:** they now never cross the toon's elbow turning lines while bent.
  - The farmer (shots 4 and 10) and the soldier (shot 18) point or fling with the arm across the body.
  - The manager holds the cuffs at his chest on his own side.
  - The flag haulers (shots 8 and 26) start and end with their hands on the halyard's side.
  - The boat marine waves from the shot's first frame.
  - The admiral holds the paper still.
- **Control of v23's shots 9-11 and 18 (fresh agent):**
  - Every moving arm keeps its bend on one side, measured frame by frame.
  - Hand steps are at most 119.5 px.
  - The same-camera cut is invisible.
  - Cause comes before effect.
  - The two faults it found were in shot 8, which it saw as context; they are fixed in v24.
- **v24's changed shots** were checked by the bend-side measure and by my stills.

## framemd5 per shot (video only)
- **Files:**
  - `granskning/pig-war/framemd5-v24-mot-v20.txt`, against v20, the last version swept whole;
  - `framemd5-v24-mot-v23.txt`;
  - the steps between them: v21 against v20, v22 against v21, and v23 against v22 and v20.
- **v24 against v20:**
  - Content changed only in shots 4, 8, 9, 10, 11, 13, 18, 20, 21 and 26. Frame 652 is also listed under shot 12, but it is shot 11's last frame on screen.
  - Every other shot is bit-identical, or differs only by encoder noise (at most 85 levels). x264's rate control carries over from a changed shot.

## Changes from shot list v1
- **Slates:** both read U.S. ARMY, 64 MEN, then 461 MEN; Co. D was only the 64. The board has a ledge for the chalk and the rag.
- **Maps and ships:** Britain comes from the west (left) on the 1859 map, as on the 1872 map. The frigates in shot 14 come from the west.
- **Pointing:**
  - In shot 3 the farmer points back 0.25 s later, once the manager's arm is down.
  - In shot 10 the farmer points at the gate with his right arm across his body.
  - In shot 18 the soldier points out over the bay with his left arm across his body, at shoulder height.
- **Shot 11:** the manager holds the cuffs up at his chest.
- **Shot 4:** the farmer flings his left arm across his body at the pig.
- **Shot 26:** the boat marine waves from the first frame.
- **Shot 18:** the soldier recoils, leaning back with his feet planted, instead of stepping back. The toon's march pose starts with a jolt.
- **The cannon:** it rolls 0.45 m with the gunner's hand on the breech through most of the roll, then coasts.
- **The admiral:** his proportions are the same in the wide shot and the close-up. He holds the paper at its edges, and his shoes and shadow show in the close-up.
- **Shot 27:** the potato is already rolling as the shot opens.

## Soft points (not blocking)
1. **Shot 6:** the pig is never seen being shot; the shot list decided this. The potato flying from behind the woodpile can read as "he shot a potato".
2. **Shot 15:** the diggers show only as kepi tops. The earth resting on the sloped face can read as stuck on a vertical wall. One landing loses 45 % of its speed in one frame (lump B, frames 842-843).
3. **The sound at the loop:** it steps up about 17 dB, because the voice and the chew hit on frame 1. The last 0.3 s sits 4-5 dB under the film's pause floor.
4. **Ship directions:** the steamer comes from the west, because the wharf is fixed in the Blender plate. In shot 19 the third frigate comes from the east.
5. **Captions:**
   - The band sits at 78-82 % of the frame's height, the standard of the approved films.
   - "They", "about" and "The" show for exactly 0.2 s.
   - There is a 0.1 s gap at frames 1292-1294.

**Also found by the last rounds and not changed:**
- **Shots 3 and 16:** the arms change their bend's side at near-full reach (d/L 0.96). The toon stops an arm at 97 % of its length, so a bow of about 12 % of the arm is left. Round 15's sweeps read shot 3's as near-straight, not as snaps.
- **The first slate:** its ledge is empty, because the chalk is in his hand.
- **The writing:** the letters appear as a vertical wipe at the chalk.
- **The time-lapse:** the sun fades out high in the sky.
- **Shot 4:** the pig stands beside the potato plants, not in them.
- **The close-up paper:** it is about 4 % small against the admiral's head.
