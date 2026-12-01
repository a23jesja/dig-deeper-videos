# The Night Witches: film STOPP (v6)

**The script:** 25bf5f1 on claude/emu-short-cloud, with the decision `granskning/manus-batch-2/05-night-witches-beslut.md` (points 1-7). **The shot list:** `granskning/night-witches/bildlista-v1.md`; how the built shots differ from it is listed below.

## The file
- **Phone copy:** `leverans/night-witches/night-witches-v6-telefon.mp4`, 9.5 MB, md5 `e526d4d25896e4c519e1098cc80fbb28`, 39.15 s.
- **Measured on v6:**
  - **stillhet.py:** `v6.mp4 still s: 0 of 39 = 0 % []`.
  - **Arm table:** 0 faults, largest hand step 18 px.
  - **bendside:** no elbow side changes. The tool reads the arms log by its engine line; this engine logs from line 82, so it ran from a copy with that line number.
  - **Boxes:** 0 flags.
- **Stills:** `granskning/night-witches/v6-stillbilder/`: frame 0 and the middle frame of every shot.

## The voice: numbers as words
- 14 lines, recorded with George, Daniel (the sentry) and Will (the young soldier).
- Line 12 says "nineteen forty-five". Line 13 says "thirty".
- **Pre-count:** 1,854 = the decision's 1,809, plus 45 for line 12's year written as words.
- **Balance:** before, used 10,522 of 40,000 (29,478 left). After, used 11,263 (**28,737 left**; 741 billed).
- **Every take was heard as written** (faster-whisper, word timing). The recogniser writes "1945" and "30" as digits, and the captions keep those digits.
- **Captions:** "World War II." is written back as "Two", and "all" + "-female" is joined as one caption.
- **The timeline:** 39.15 s.

## The decision's points
1. **No sitting rig.** A woman in a cockpit shows as head and shoulders over the rim. Her body is clipped at the rim's near edge, as a figure rising out of a hole (Mad Jack s23). Shots 1, 6, 8, 11, 15, 17, 21.
2. **Shot 6:** they are already in their cockpits. Seen from behind (Roberts v11's back view), so their backs show no parachute packs. Both nod.
3. **Shot 11:** her shoulder dips as her hand below the rim eases the throttle. After that the propeller slows to a stop in frame. The plane slides in the frame; the camera does not pan, so no plate edge shows. The engine sound winds down with it.
4. **Shot 18:** the bomb is in her hands below her chest at the start. She pushes it up onto the rack under the lower wing; the rack hangs on two hangers. Her hands stay on it, steadying it. Seen from her side.
5. **Shot 15:** the bombs hang under the wing until released. They fall onto the fuel drums: a flash, fire and smoke. No figure is hit.
6. **The biplane is our own model** (`blender/deck/po2.py`, built from primitives; no outside model, so no licence row). Wood, canvas, wire, patches, a red star.
   - **The sheets:** `po2-ark-v1.jpg` and `po2-ark-v2.jpg`, both made before any figure was placed.
   - **Parked,** it stands nose-up on its wheels and tail skid (12.8°), so the rack sits at 1.33 m, at a crew woman's chest.
   - **In flight** it is transparent sprites (`po2_sprites.py`). The close view also has a front layer of the near struts.
   - **The propeller** is drawn by the film: spinning, slowing, stopped.
7. **title.py** (`title-py.txt`):
   - "1942: Their Bombers Were Wood and Canvas" scores 100/100.
   - The script's title scores 76: it is cut on a phone feed and has no number.
   - Jesper sets the final title.

## The film (21 shots)
- **Frame 1:** close in the cockpit at night. The moon, both women, the struts and wing, clouds streaming past. The pilot turns to us and grins.
- **The loop:** the last frame leads into frame 1. A fresh agent measured the seam's mean difference at 0.51 (frame 0→1 is 0.68).
- **Each woman has her own look:**
  - **The pilot:** a leather helmet, goggles (up on the ground, down in the air) and a braid.
  - **The navigator:** short fair hair and freckles.
  - **The ground crew:** a red headscarf and blue-grey overalls.
- **The Germans:** plain grey with field caps and no insignia. The sentry has grey stubble; the young soldier has big ears.
- **The rig has no part for these,** so the film draws them over the figure from its head. `toon.ts` is unchanged.
- **The sets** (`nightwitches_set.py`): the airfield at dusk and at night, the trench with its fire and fuel dump, and the hut. Plus our own moon disc.
- **Sound** (`audio/night_witches_audio.py`):
  - Our own radial engine follows each propeller. It is silent in the glide over the trench and coughs back to life on the climb.
  - The bombs whistle. Cues sit on their causes; no footsteps, no creaks.
  - The music ("roman") drops at line 13, the deaths.
  - The mix is -14.5 LUFS, peak -3.0 dB.

## Changed from the shot list v1
- **s1 and s21:** close in the cockpit, both women in it, instead of a three-quarter view from below. The plane was too small to read the pilot.
- **s3:** the two women stand before the nose. A side view of the plane does not fit the upright frame.
- **s4:** looks down the parked row's length; the near pair is big and the nearest engine runs.
- **s5:** the pat is at the wingtip, side-on.
- **s7:** a dashed outline where the radio would sit, and a strong push-in.
- **s9:** the camera is above her head, so the planes pass above it.
- **s20:** she starts with her helmet in her hands (the rig does not walk) and sets it down with one hand. The shot opens close on her and pulls back to the board of thirty stars, all in frame at "thirty".

## The checks
- **v4: three fresh agents** (shots 1-10 frame by frame, shots 11-21 frame by frame, the whole film as a viewer) found about twenty faults:
  - two camera moves past the plate's edge (black);
  - the bomb over the loader's face;
  - the pilot's hand off the map;
  - the women facing the tail when seen from behind;
  - the braid jumping;
  - the climbing plane flying tail first;
  - the bombs popping in;
  - the exhaust ahead of the nose;
  - the lantern arm's elbow flipping;
  - flak smoke before its bursts;
  - the planes drawn over the window's bars;
  - the helmet hiding her hand.
- **The one fix round gave v5.** Two fresh agents checked it:
  - The frame by frame check found two edge cuts:
    - the board of stars at "thirty";
    - the pilot's face at the end of s11.

    Both are fixed in v6. It found no impossible things and no limb faults.
  - The viewer found frame 1 and the end dull and the bomb reading as a frying pan. Frame 1 and the end were remade with both women and a turn to us, and the bomb has a slim body, a nose and fins.
- **I checked v6 myself** at those points: frames 0, 30, 595, 1000, 1016, 1040, 1068, 1174. It has had no fresh sweep since these last changes.

## Soft points
- s2 and s13: the rig has no up-and-down head movement, so "looks up" is the brows and the eyes.
- s4: the nearest plane's running propeller is faint.
- s9 and s10: no crew heads in the small planes.
- s14: the plane's shadow passing over them is faint on a phone.
- s16: his mouth holds one shape through the shout.
- s19: the calendar's flying page goes off the left edge, and the planes in the window are small.
- s5: the dust hides the patting hand for a moment.
- I cannot judge the sound.
