# The Night Witches: film STOPP (v6b, the last round)

**The decision:** `granskning/night-witches/film-beslut-v6.md`. v6b is a splice of shots 3, 4 and 12 only.

## The file
- **Phone copy:** `leverans/night-witches/night-witches-v6b-telefon.mp4`, md5 `01f8a1c4f06bab73442d89ad34c14bc4`.
- **Measured on v6b:**
  - **stillhet.py:** `0 of 39 = 0 %`.
  - **Arm table:** 0 faults, largest hand step 18 px.
  - **bendside:** no side changes.
  - **Boxes:** 0 flags.
- **The sound** is unchanged from v6.

## The three faults
1. **Shot 4: the braid jumped sides when the pilot turned.** The braid's side follows her facing, and she turned the other way. Fix: a pilot only turns toward the side her braid hangs on (facing -1). It stays on screen-right for the whole shot.
2. **Shot 12: the pilot's head floated as a disc over the rim, and the rear cockpit was empty.** Fix: both women are drawn in silhouette, with shoulders and a neck rising from below the rim and the head on the neck. Each is clipped at its rim's near edge, as in shots 1, 11 and 21. Nothing else in the shot changed.
3. **Shot 3: the pilot's arm crossed behind the navigator's elbow, and her hand was hidden behind the map.**
   - The cause: the navigator stood nearer the camera, so she and her map were drawn after the pilot.
   - The fix: the pilot stands a little nearer the camera, so her whole arm is drawn in front of the map. The map reaches a little further toward her. From the first frame, her fingertip rests on the paper just above the map's lower near corner.

## framemd5 against v6
`granskning/night-witches/framemd5-v6b-mot-v6.txt`: the picture changed only in shots 3, 4 and 12. Every other frame is bit-identical or encoder noise.

## The checks
- **A fresh agent on every frame of shots 3, 4 and 12:** shots 4 and 12 CLEAN. In shot 3 it found:
  - the arm behind the map, with the hand in front of it;
  - the arms touching.
- **After the pilot was moved nearer the camera, a fresh agent on every frame of shot 3:**
  - the arm in front, clear of the navigator (over 60 px from her upper arm);
  - the fingertip on the map's bottom edge (2-5 px below it), so it was raised 25 px.
- **A fresh agent on every frame of shot 3 after that: CLEAN.**
  - The whole dot is on the paper in every frame, at least 10 px from the bottom edge and 18.5 px from the left edge.
  - Each hand traces to its own arm, two per woman.
  - Nothing crosses or touches.
  - On a phone you can tell whose arm is whose.

## Soft points (not blocking)
- **Shot 3:**
  - the pilot's dot and the navigator's left dot are about 3 px apart on a phone;
  - the pilot's hanging far arm can read as the end of her braid on a phone.
- **Shot 4:** the near pilot's head turn is one step (the toon's facing change).
