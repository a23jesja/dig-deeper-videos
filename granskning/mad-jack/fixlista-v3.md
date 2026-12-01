# Mad Jack v3: the fix round (three fresh sweeps: A, B, and the prop shots frame by frame)

**State:** started on 1 Dec, then paused for Ghost Army v12 (the reviewer's time rule).
- **Done:** props.ts. bagpipes() takes `dots` and `sag`; paper() is held by its top corners and has `dots`.
- **Not done:** film.tsx. Note that s25 still calls paper(..., 0), the old signature.
- **One fix round, then only these classes block:** impossible things, limb faults, and shots unreadable on a phone.

## Blocking
1. **s10, s20 (and PipesSheet):** the blowpipe ends about 25 px left of and 10 px below his mouth.
   - Mouth = [hd.x + ~24, hd.y + hd.b*0.45 - 9] (design units); the cheeks get the same offset.
2. **s12:** the bag never rests on the crate; it hangs about 60-100 px above it, and jumps at frame 612→613.
   - **Rigid carry:** the bag centre = left hand + (-43, 4), the blowpipe end rigid with it.
   - **The crate:** a chest-high stack (2 × 0.55 m), so the hand reaches it.
   - **Set-down:** the bag drawn resting on the crate, without dots; the hand lets go to rest.
   - **The draw:** the right hand drops, goes to the hilt and draws.
3. **Third hand:** the bag's end dots read as hands when no hand holds it (s12, s22). Use dots=false there.
4. **s1, s12, s26:** the blade crosses his face during the swing.
   - drawPath angle: lerp(a0, 288) instead of lerp(a0, -72), so it sweeps down and around.
5. **s3:** no tap.
   - The tip must lift about 70 px and land at about 0.8, 1.1 and 1.4 s, the box jolting about 8 px on each touch.
   - The caption goes over the box label: capForce about 300.
6. **s5:** the tap misses the frog (it is on the officer's far hip).
   - Swap them in the world: Jack at x 6995, the officer at about 6996.6 (the camera looks south-east, so smaller x is on the picture right).
   - A closer camera.
7. **s25:** the paper jumps 258 px in one frame, the hand dots ride on the falling paper, the text lines are drawn outside the paper, and the hands go through it.
   - The new paper() is held by its top corners.
   - Lower it slowly, the hands going from about 600 to 860, between 1.3 and 2.2 s.
   - At 2.45 the paper falls from where it is, with dots=false; the hands go to rest.
8. **s24:** Jack pops in and out of the doorway. Slide him in and out sideways inside the door clip.
9. **s23:**
   - No arms: his hands go on the ground beside the hole. reachL = world x +0.6 (the camera looks south-west, so +x is on the picture left), just behind the rim.
   - The clip follows the hole's front lip (an ellipse), not a straight line.
10. **s22:** the pipes stand like a card.
    - Lay them in the ground plane: scale(1, 0.5) then rotate, with a contact shadow and the bag shifted left.
    - The sag goes 0→1 over the shot.
    - A last ring from the drone tip: use getTransform().transformPoint.
11. **s9:** the splash goes at the ramp's lip: c + (0, 0.44 s).
12. **s17:** the second flash is not visible, but its blast is heard. Move it to about (11003, 14, 0.7) and add a third.
13. **s1:** the flash comes two frames after the sound. The flash goes at 0.0 and the draw starts at t0 = 0 (the hook: movement from frame 0). In s26 the reverse uses t0 = 0.

## Unreadable on a phone
- **s6:** our own big sign, "FRANCE" and "1940", in from the right edge.
- **s7:** the arrow about 2× bigger, the leaves bigger, the bird r about 0.3 s.
- **s8 and s6:** leaves over the face; take them out (the drift carries the stillness).
- **s14:** too small, and Jack is at the edge.
  - Three prisoners at x 6961.3, 6962.2 and 6963.1; Jack at 6964.2.
  - The camera from (6962.75, 41.6, 3.5) at (6962.75, 49, 1.3), lens 24. Check the fence ray.
- **s19:** too small. The camera from (11000, -6.5, 1.9) at (11000, 2, 1.25), lens 26. Remove the slung-pipes strokes.
- **s5:** a closer camera, as above.
- **s13:** a flash cut by the right edge: x 3445 → 3428. The glare streak: try another yaw.
- **s18 and s15:** the hanging sword reads as a third leg. Hold it at a diagonal (angle about 145, the hand about [400, 640]).
- **s4:** the blade over his cheek. Hand [330, 470], angle 55→67; facing 1, look 0.8.

## Soft (in the STOPP note unless cheap)
- **s11:** rings: origin [1040, 700], rmax 160.
- **s21:** it flickers white, then picture, then black. Draw the black (from 0.45) before the white.
- **s10:** draw the crates too (they appear from nowhere in s12).
- **Audio:** the beds overlap 0.2 s at the joins (digital silence at frames 918-919).
- **s8:** "doubt" reads as a wink; use stern.
- **Other soft points:**
  - the runner's hand stays at his chest (because of the elbow rule);
  - four or three Germans, not five;
  - the smoke reads as bubbles;
  - captions show one word at a time (the house style);
  - the landing craft is empty.
