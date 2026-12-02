# The 1904 Olympic marathon: film STOPP, v7

The approved shot list (`bildlista-stopp.md` with `bildlista-beslut.md`) and car sheet v2, built in the Emu look over our own Blender plates. The voice is the 2 Dec recording: 14 lines, George, Daniel and Will. "Lorz" stays "Laws", as decided.

## The file
- **Phone copy:** `leverans/marathon-1904/marathon-1904-v7-telefon.mp4`
  - 19.4 MB, md5 `c6d1246a335261931ca1266b0b4637f3`.
  - 1227 frames (40.9 s) at a constant 1/30 s; no repeated frames.
  - The phone copy matches the master frame for frame.
  - framemd5: `framemd5-v7.txt`.
- **How v7 was made:** a splice of v6. Four blocks were re-rendered: 0-173, 267-341, 342-413 and 531-581. Every frame outside them is identical to v6 (`splice-v7-mot-v6.json`).
- **Sound list:** `ljudlista-v7.md` lists every voice, every sound made in code (the 1904 car's engine and backfires, the bulb horn, the pistol), every kit sound on its cause's frame, the beds and the music.
  - No footsteps, scuffs or creaks.
  - −14.5 LUFS, true peak −2.0 dB.

## Your conditions for the running arm swing (decision, end of `bildlista-beslut.md`)
- **The running takes:** s1 (two runners), s2 (six), s3, s7b, s8, s18b and s22.
- **Logs:**
  - `lopning-tagningar-v7.txt` lists each take with its first and last distance.
  - `lopning-hand-mun-v7.json` gives every frame, marked "löp" (or "gång" for the walks).
1. **Only in the run cycle.** Every standing figure and everything held (the apple, cup, medal, bottle, spoon, pistol) is at least 1.30 head radii from the mouth in every frame. Lorz's seated wave is 1.04 (a hand at shoulder height, below the chin).
2. **Mouth, teeth, nose.** The arm's nearest point to the mouth or nose is 0.36 radii. At full size that point is the fist reaching the jaw outline below the chin (`lopning-nave-ruta155-157.png`, Lorz in s3, full size). Four fresh sweeps saw no fist or forearm over the mouth, teeth or nose.
3. **No hold, no start or end at the jaw.**
   - Every take starts and ends with the fists low, at least 1.08 head radii. That includes frame 0, which is also the loop frame.
   - The longest stretch under 1.0 is 11 frames, mid-pump and moving.
   - Each take has its own stride (0.89-1.08) and step offset, so its ends fall where the fists are low. In s2 each runner also has their own speed and phase, so no two run in step.
4. **The list and the log** are the two files above.

## Checks on v7
- **Arm table:** 0 faults. The only flag is the planned hidden cut inside s15 (frame 716), where Hicks appears.
- **bendside:** no elbow side changes.
- **stillhet:** 0 still stretches.
- **Boxes:** one flag. A background spectator at the edge of the full grandstand in s19 (frames 937-982) is cut by the frame. No subject is cut.

## The fresh sweeps (six, three rounds)
- **v2, sweeps A and B:**
  - The floating egg and the popping bottle in s12, the cup emptying without a cut in s13, and the bottle at the trainer's chin in s14.
  - The apple teleporting in s16, the captions over the medal in s10 and s20, the starter's pistol unseen in s2, and the silent driver in s5.
  - Sounds with no visible cause, and others.
  - All were fixed in one round. Two new shots were added for that: s13b (the empty cup) and s21b (the newspaper insert).
- **v5b, sweeps C and D:**
  - The treadmill look in the tracking shots, the pistol pointed at the runners, and the s12 hand jumps.
  - The branch in s16 reading as a third arm, the medal popping in at the cut from s9 to s10, and the overlapping heads.
  - Carvajal seeming to speak the boy's line.
  - All were fixed. The tracking shots (s1, s3, s6, s7b) now have one Blender plate per frame, with the camera moving at the subject's speed.
- **v6, sweeps E and F:** four faults, all fixed in v7.
  - **Tracking shots:** the moving plates were drawn under a static copy. Each frame now shows its own plate, and the scenery slides past.
  - **s2:** a banner pole showed through a runner's torso, because the side-view jackets let what is behind them show faintly. The poles now stand wide of every runner's path.
  - **s12 → s12b:** the egg became the bottle on an identical framing. s12b is now a closer framing from another side.
  - **s12:** the egg white was hidden behind the hand. It now runs into the cup in front of it.
- In every round, all sweeps passed frame 0: the car is 63% of the width, with Lorz, his wave and both runners. They also confirmed the running-arm conditions and the sounds.

## Soft notes (not changed)
- **Changes from the shot list:**
  - The car holds its place with the runners rather than visibly overtaking.
  - The driver has no beard or goggles.
  - s19 has one official ready with his hands out, not two trainers walking beside Hicks.
  - The "WINS BOSTON" page is not shown; the Boston banner shot tells it instead.
- **Depth-correct crossings:**
  - The near finish post crosses each runner as he breaks the tape.
  - The car in s23 passes behind Lorz.
  - The s2 runners pass behind the starter.
- **Small things:**
  - In s14 the spoon turns bowl-down for the drop.
  - In s7 the car's nose is cut by the edge as it stops.
  - s8 and s22 end on about 0.4 s of empty finish.
  - In the s21 wide shot the hand dots sit near the headline; the insert is fully readable.

Nothing is published or sent to Jesper.
