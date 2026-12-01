# The Ghost Army: film STOPP (v12)

The cloud session's list (granskning/beslut-fran-molnsessionen.md, claude/emu-short-cloud f3228b9) and the reviewer's time rule (no other word by 07:25). v12 is v11b with only those shots redone. The voice and the sound are unchanged.

## The file
- **Phone copy:** `leverans/ghost-army/ghost-army-v12-telefon.mp4`, 14.3 MB, md5 `e54acad790c67edcad4b9f95dce4df3b`, 51.9 s.
- **Credit:** räkna på förräkningen, 28 290 kvar. No voice calls were made.

## Measured on v12
- **stillhet.py:** `v12.mp4 still s: 5 of 51 = 10 % [1, 5, 36, 41, 42]`, as in v11b.
- **Arm table:** 0 faults, largest hand step 90 px. Shot 7's GIs have arms at the rest pose's length (1.00-1.01), as in v11b, with no lift and no bend.
- **bendside.py:** no arm changes its bend side.
- **Boxes:** 0 flags.

## framemd5 against v11b
`granskning/ghost-army/framemd5-v12-mot-v11b.txt`:
- **Content changed:** only in shots 1, 5, 6, 7, 15, 23 and 24.
- **Three boundary frames:** frames 62, 478 and 1032 (under shots 2, 8 and 16) are the last frames of shots 1, 7 and 15, one frame past the rounded cut time.
- **Every other shot:** bit-identical, or encoder noise (no pixel over 40).

## The points
1. **Shots 1 and 24 (the hook):**
   - The finger touches the hull on frame 2 (index 2), 19 px clear of his coat.
   - The wobble moves from frame 3 (17 px, then 29 and 14). It is a new soft balloon wobble (1.3 Hz, dying out), used only in these two shots.
   - The finger comes back off.
   - Shot 24 ends on frame 1's pose: the hatch within 1 px, the hand within 2 px.
2. **Shot 7 (the lift):**
   - A closer camera: the GIs are about 300 px tall, against 190 in v11b.
   - The two GIs stand 4 m apart, with the tank scaled to fit between them.
   - The farmers stand at the fence at the left, in the same picture, looking at them.
   - The tank bobs only upward from the hands, its underside on them: the gap from hand to edge is 2.5-10 px with a 16 px dot, and both hands follow the bob.
   - The fists are bigger, so they read on a phone.
3. **8-16 s:**
   - **Shot 5:** seen from above and closer. The compressor sits at the bottom; the tank, the truck and the plane each stand clear of the next, inside the frame and readable at 360 px. The hoses lie on the ground: one into the tank; one round the tank's left end to the truck; one round its right end to the plane's wheel. The compressor shakes first, then its puffs grow.
   - **Shot 6:** a closer, receding row of five tanks under nets in the field, the plane's shadow along the row.
4. **Shot 15:** a closer camera. The loudspeaker half-track is whole in the frame, its rings spreading from the cone. The far flashes are glows only, with no star drawn in front of the trees.
5. **Shot 23:** UNTIL 1996 on a wide plate, letters about 17 px tall at 360 px.

## The checks
- **A fresh agent on every frame of the changed shots (first v12):** shot 23 CLEAN.
  - It found faults in the others: the wobble a frame late and snapping; the hands on the tank's side; the plane's hose short; a tank cut by the edge in shot 6; the flash stars over the trees; and the small shot 15.
- **The one fix round, then a fresh agent on shots 1, 5, 6, 7, 15 and 24:**
  - Shots 1 and 7 CLEAN, and the loop matches.
  - Blocking faults left: the plane's hose end in the air while it swells, and the tank's hose short (shot 5); a tank sliver at the right edge (shot 6).
  - Fixed: the hose runs to the plane's wheel on the ground and into the tank, and the row has five tanks.
  - A fresh agent on shots 5 and 6 found one more: the truck's hose end hanging 4-8 px in the air for nine frames while the truck swelled.
  - Fixed: the hose ends on the ground under the truck's rear wheel. Also: the tank hose to the flat heap's near edge, the plane's hose clear of the truck's roof, and the shadow under the plane's own x.
  - A fresh agent on shots 5 and 6: shot 6 CLEAN.
  - Shot 5 had three faults left:
    - the truck's hose end 3-6 px off the wheel in the last four frames;
    - the plane's tail at the right edge while flat;
    - the propeller a few px in front of the nose.
  - Fixed:
    - each hose ends on its thing's own outline, as the drawing has it at that inflation (rubberPoint);
    - the truck and the plane moved 0.4 m left;
    - the propeller on the nose by a hub.
  - Then a last fresh agent on shot 5: see the next section.
- **Phone stills:** `granskning/ghost-army/v12-stillbilder/` (frames 1, 3, 4 and 7; shot 7 at frames 410, 440 and 470).

## Shot 5 after the last fix
A fresh agent checked all 81 frames: **CLEAN.**
- **The order:** the compressor shakes in frames 0-8 and puffs from 9. The tank swells from 12, the truck from 49, the plane from 63.
- **The hose ends:** no gap in any frame. The tank's low left end, the bottom of the truck's rear wheel and the bottom of the plane's wheel are each touched by a few px of overlap.
- **The plane:** wholly in the frame, the propeller on the nose.
- **No hose** crosses the tank or touches the truck's roof.
- **Popping:** none.
- **At 360 px:** the truck and the plane read.
- **Comparison with the render before:** content changed in shot 5 only (shot 6's one boundary frame aside).

## Soft points (after the fix round only the three classes block)
1. **Shot 24:** the wobble's largest step is 32 px for one frame (frame 17→18 of the shot); my own limit is 30.
2. **Shot 15:**
   - The far flashes' glow lies over the trees and the half-track (light, not a star), and switches on within a frame.
   - The cone's outline shakes 3-4 px; its inner disc pulses.
3. **Shot 1:** the tank's front runs off the left edge, as in v11b.
4. **Shot 7:** the left GI smiles while holding; the right one strains.
5. **Shot 5:** the camera is now high and looks down: a new angle in the film.
6. **Shot 5, the agent's notes:**
   - The hose end covers most of the flat plane's wheel for frames 63-67.
   - The truck's hose sits over the tyre's lower part for frames 54-61.
   - The truck swells fast (frames 48-50).
   - The propeller is too thin to see at 360 px.
7. **Shot 6:** the farthest tank in the row is cut by the left edge (background).
8. **The rest:** the soft points of the v11b decision stand.
