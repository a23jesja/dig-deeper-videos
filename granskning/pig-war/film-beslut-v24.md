# The Pig War: film STOPP v24, decision (1 Dec)

**Not sent to Jesper yet.** One blocking fault remains, in shot 9. Fix it by a splice, as v24b, and change nothing else. When v24b checks out, it goes to Jesper with the soft notes below. There is no new film round.

## What was checked

**The files and commits:**
- 17336e9 is on origin/main.
- The key scan of the diff 3da76dd..17336e9 found 0 hits.
- The phone copy's md5 is `b9370d5009f82e323ddb6115fa879fd4`, as in the note. It is 1080x1920, 30 fps, 1530 frames, 51.0 s.

**Stillness (`stillhet.py`):** 1 of 50 s, at second 26.

**My own pass:**
- 2 frames per second at phone size over the whole film.
- Full size at the shot 6 window (frames 322-347), the shot 9 cuffs (frames 486-524) and the flag and boat in shot 26.

**An independent fresh agent:** the whole film at 4 fps, then full size, frame by frame, at every grip, prop and impact. It found two possible blocking faults. I checked both myself.

## Blocking: shot 9, the handcuffs hang with no hand on them (frames about 493-519)

- **What happens:** the manager holds the cuffs at his hip in his right hand (screen left). The hand leaves them to tap the bill, and the cuffs stay where they were.
- **What it looks like:** at full size, the upper ring sits on the coat's outline with a small dark nub, so it may be meant as a hook. No belt or strap is drawn.
- **Why it blocks:** the fresh agent read the cuffs as floating in the air, and so would a viewer. A prop hanging in the air is an impossible thing.
- **The fix (v24b, shot 9 only), either of these:**
  - (a) The cuffs stay in the hand all through the shot, and the bill is tapped by the other hand or not at all.
  - (b) A belt or strap is drawn across the coat at hip height, the upper ring hangs on a hook on it, and the hand puts the cuffs on the hook before it leaves them.

  (a) is simpler.

## Not blocking: shot 6, the potato's path

- **The agent's point:** the potato rises at about 45-55° from behind the log pile, so traced back it passes under the muzzle.
- **What I see at full size:**
  - The muzzle shows in the window before the flash, and the flash sits on it.
  - The muzzle points left and down toward the log pile.
  - The potato comes up from behind the logs, where the pig is hidden, and flies on leftward, the same way as the shot.
- **Why it does not block:** the potato is not the bullet. It is knocked out of the pig's mouth by the hit, so it need not lie on the bullet's line. It leaves in the shot's direction, after the shot.
- **Soft note:** at phone size the muzzle is very small, and it can read as "he shot a potato".

## For the v24b note

- **framemd5 against v24:** only shot 9's frames differ.
- **A fresh agent on shot 9:** every frame, checking that the cuffs are in a hand or on a hook at all times, and that each hand is traced to its own arm.
- **The phone copy:** `pig-war-v24b-telefon.mp4`, with its md5.

## Soft notes that go to Jesper with v24b (not to be fixed now)

1. **Shot 6:** the pig is never seen being shot (decided in the shot list). The muzzle in the window is very small at phone size, and the potato flying from behind the logs can read as "he shot a potato".
2. **Frames 0 and 28 (the hook and the loop):** the pig is only a head coming in from the left edge, smaller than the planned 60-70 % of the height. Its shadow is far below.
3. **"Army landed", "64" and "461 of them":** the narration names soldiers, but the shots show a lone steamer with tiny figures and a single soldier. The slates carry the numbers. "Warships" is said over one frigate.
4. **Shot 15:** the diggers show only as kepi tops, and the spades fill a thin strip at the top. Most of the frame is the earth wall.
5. **Shots 20-21 (34.6-38.3 s):** the admiral holds the paper still for about 3.7 s. This is the quietest stretch.
6. **Shot 7:** the farmer's musket points up, and one arm is hidden. **Shot 8:** the hauler's hands barely move.
7. **Directions:** the steamer comes in from the west, and in shot 19 the third frigate comes from the east.
8. **The sound at the loop:** it steps up about 17 dB at frame 1 (b5's measurement).
9. **Captions:** "They", "about" and "The" show for 0.2 s.

## My viewer judgement

- **The opening and the end:** the hook (the pig, the potato, the warship) carries, and the end loops back to it.
- **The middle:** something happens every 1-2 s: the map, the quarrel, the shot, "Oops", the flag, the bill and the cuffs, the slates, the digging, the time-lapse, the seal and the quill.
- **Compared with earlier films:** this is livelier than Castle Itter v8c (1 still second against 6).
- **What to send:** with shot 9 fixed, I would send it to Jesper.

I cannot judge sound. Nothing is published without Jesper's own yes.

---

# v24b (d4824c7), decision (1 Dec)

**GODKÄND from my side. It goes to Jesper with the soft notes above.**

## What was checked

- **Commit and files:**
  - d4824c7 is on origin/main.
  - The key scan of the diff 17336e9..d4824c7 found 0 hits.
  - The phone copy is `leverans/pig-war/pig-war-v24b-telefon.mp4`, md5 `1b2c1454dc9fe6905282634c8f2d9e32`, as in the note.
- **My own diff against v24:** both phone copies are re-encoded, so I measured the PSNR of each frame.
  - Only frames 491-520 (shot 9) fall under 40 dB.
  - Every other frame is at 45.6 dB or higher, which is encoder noise.
- **Stillness:** 1 of 50 s (second 26), the same as v24.
- **Shot 9, my own look:** every 4th frame from 488 to 524. The cuffs are in the manager's hand in every frame, and each hand is traced to its own arm.
- **b5's fresh agent:** all 63 frames of shot 9, CLEAN.

## The fix

- Change (a) was chosen: the cuffs stay in the hand, and the bill is not tapped.
- The two tap sounds were removed with the taps.

## Soft note added

- The cuffs' upper ring stands above the hand instead of hanging. This is the same cuff drawing as in shots 10 and 11, and it does not pop.

I cannot judge sound. Nothing is published without Jesper's own yes.
