# The Ghost Army: film STOPP (v11b), the last round

**Decision:** granskning/ghost-army/film-beslut-v11.md (the reviewer's). v11b is spliced from v11; only the decision's shots change.

## The file
- **Phone copy:** `leverans/ghost-army/ghost-army-v11b-telefon.mp4`, 13.9 MB, md5 `505796778a6c49b1a5c4a03b380f4ddf`, 51.9 s.
- **Sound:** the same wav as v11 (`engine/public/craft/ghost-army.wav`), unchanged.
- **Credit:** räkna på förräkningen, 28 290 kvar. No voice calls were made this round.

## Measured on v11b
- **stillhet.py:** `v11b.mp4 still s: 5 of 51 = 10 % [1, 5, 36, 41, 42]`.
  - v11 had 3. The new ones are second 1 (the poke is a small hand movement before the wobble starts) and seconds 41-42 (the river crossing, now quiet with no flashes, as the decision allows).
- **Arm table:** 0 faults, largest hand step 90 px.
- **bendside.py:** no arm changes its bend side.
- **Boxes:** 0 flags.

## framemd5 against v11
`granskning/ghost-army/framemd5-v11b-mot-v11.txt`:
- **Content changed:** shots 1, 12, 17, 18, 20 and 24.
- **Two single boundary frames:**
  - frame 62, counted under shot 2, is shot 1's last frame;
  - frame 800, counted under shot 13, is shot 12's last frame.
  - Both fall one frame past the rounded cut time.
- **Every other shot** is bit-identical or encoder noise; the largest difference is 33 levels with no pixel over 40.

## The decision's points
1. **Shot 17:**
   - The white star is already painted: it shows through the stencil's star-shaped cut from the first frame, and the door shows through the cut.
   - He lowers the stencil, and the star stays where the cut was (the control measured 3-4 px of drift, which is the push-in).
   - No dabbing hand.
2. **Shot 18:**
   - A hose runs from the compressor to the heap from the first frame, drawn as in shot 5.
   - The compressor is moved fully into frame.
   - The swelling tank's hatch is seated on the turret (the roof bends through the hatch's points, in this shot only).
3. **Shot 12:**
   - A table microphone stands on the radio's top, on a straight stand. Its head is at mouth height, outside his face on the radio's side.
   - It doesn't follow his sway; the control measured the smallest gap at 15-17 px, at the top of his sway.
   - No hand on the dial and no bar: his arm hangs at rest.
   - The needles flutter with his voice.
4. **Shots 1 and 24:**
   - The finger starts 36 px from the hull, over his chest, crosses his body in frames 0-3 and touches the hull just outside his outline on frame 4. Then it comes straight back off.
   - The GI stands 0.3 m nearer the tank, so the hull is within his reach (0.94 of his arm length).
   - The wobble starts after the touch and eases in over 0.3 s, at a smaller amplitude: the star moves at most 10 px a frame. The ease-in applies to these two shots only.
   - Shot 24 does the same and ends with the hand at frame 1's place, so the loop meets.
5. **Optional, done:** no flashes over the quiet crossing in shot 20.

Also in shot 20: the boats faced backwards (bow at the back of their travel, wake in front). They now go bow first, the wake trailing behind.

## The control
- **On the changed shots of the first v11b,** a fresh agent checked every frame:
  - shots 12, 17, 18 and 20 were CLEAN;
  - shots 1 and 24 had a snapping wobble start, and the hull slid under the resting finger.
- **Fixed by the finger coming straight off, and the eased, smaller wobble.**
  - Shots 12, 13, 17, 18 and 20 are bit-identical to the controlled render: the md5 of each shot's framemd5 list is the same.
- **Shots 1 and 24 after the fix:** see the next section.

## Shots 1 and 24 after the fix
A fresh agent checked every frame: **shot 1 CLEAN, shot 24 CLEAN.**
- **The hand:** it starts on his chest, reaches in steps of at most 13.8 px, touches the hull about 14 px outside his outline (frame 5 in shot 1, frame 18 in shot 24) and rests 3 frames. The hull moves under it at most 0.8 px a frame (the camera). Then the hand goes straight back.
- **The wobble:** it starts after the touch and eases in. The largest frame-to-frame swing is 20 px on the hatch and 10 px on the star (the jolt limit was 30).
- **The loop:** shot 24's last frame against shot 1's first: hand 0.4 px apart, star 0.6 px, hatch 1.0 px, a mean difference of 1.25 grey levels.
- **Rules:** no hand steps over 150 px, no elbow side changes, no covered face, nothing that matters cut by the frame edge.

## Soft points (from the decision, plus this round)
1. **Stillness:** 5 of 51 s, at seconds 1, 5, 36, 41 and 42.
2. **Shot 7:** the tank only bobs, as the decision asks.
3. **Shot 16:** the pat is small.
4. **Small things in wide shots:** the plane (5), the trucks on the bridge (22), the drawer label (23).
5. **Shots 1 and 24:** the hull's first wobble frames move 2-6 px toward the finger rather than away. The far end of the big swing turns firmly (about 20 px a frame of change, under the jolt limit). The agent judged neither visible as a fault.
6. **Shot 18:** three far flashes in the sky behind (the night battle line). Not over any object.
7. **Shot 17:** the truck's rear box runs off the right edge; the door is fully in frame.
8. **Captions:** at the standard height.
9. **Music:** the same tune as the Pig War.
