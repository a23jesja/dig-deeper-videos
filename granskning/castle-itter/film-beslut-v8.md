# Short 4, Castle Itter: film STOPP v8, decision (30 Nov)

**Not sent to Jesper yet.** One blocking fault remains, in s11. Fix it by a splice, as v8b. This is not a new film round: change only what is listed below. When v8b checks out, it goes to Jesper with the soft notes at the bottom.

## What was checked

**The files and commits:**
- The md5s match the STOPP note: phone copy `b6cf0047…`, full file `d78b9397…`.
- a019d26 is on origin/main.
- The key scan of the diff 2a38ef0..a019d26 found 0 hits.

**The diff against v7 (my own framemd5 of both full files):** s1a, s1b, s2, s8, s9, s12, s17, s17b and s23 are identical, 492 of 492 frames.

**Stillness (`stillhet.py` on the phone copy):** 6 of 52 s (v7: 20), at seconds 14, 20, 40, 42, 48 and 49. This is the change I asked for.

**My own pass:**
- 2 frames per second at phone size over the whole film;
- s20 at every 6th frame at full size;
- s11 frame by frame, brightened;
- the planted-fault sheet.

**An independent fresh agent:**
- the whole film at 4 fps, then full size or every frame around anything suspicious;
- **one blocking fault**, in s11.
- Clean: the s4 ball on the racket, the s5 cap that lands and stays, the s6 hand on the pole, s18's single clip, the s18b runner hidden behind the merlon, every s20 tracer from its muzzle into the pines, the s22 page, and the s23 pistols.
- No extra limbs, popping or head jumps.

## The blocking fault: s11, the flash has no gun

**Frames:** 701-702, 716-718 and 733-734. I checked them myself, brightened at full size.

**What is wrong:** no rifle can be seen, not even brightened. The star flash bursts on the rock's top edge, below the man's torso, and the tracer starts there. At phone size this reads as the rock exploding, or as a hit on the rock. It does not read as a man firing.

This is the same fault the per-shot sweep found ("the flash came from empty air"). It is still there.

**The fix (v8b, s11 only):**
- **The rifle reads at phone size at night.** It is held in both hands at chest height (as R c3 / Itter's approved pistols are held), with a thick stroke and a light rim against the dark. Its muzzle is clearly above the rock's top, in front of the man.
- **The flash** is centred on that muzzle tip, and **the tracer** starts there.
- **Rise first, then the flash, then the tracer, then the hit on the sill,** as now.
- **The cut:** if the body still ends in a flat edge above the rock, lower the man so that the rock's curve hides the cut.

**Recommended in the same splice (s3, colour only):**
- **The pennant on the gatehouse is plain white.** Over a castle the SS still hold, a white flag reads as surrender. That takes the force out of the major's white flag in s6.
- **Make it a dark grey or black-and-red pennant.** Change only the colour value, not the shape and not the motion.
- **Check:** a pixel diff against v8 on s3 must show change only in the pennant's area.

If the pennant cannot be changed without touching anything else in s3, leave it, and I will put it in the notes to Jesper.

## For the v8b note

- **The splice:** v8b = v8 with only s11 (and s3 if done) re-rendered and spliced. Every other shot must be identical with v8: give the framemd5 count per shot, and the sound sample diff.
- **The sweeps:** one fresh sweep of s11 at every frame (and s3 if done), plus one fresh whole-film sweep at phone size. Only impossible things, limb faults and shots unreadable at phone size block.
- **A short note:** the phone copy with the version in its name (`castle-itter-emu-v8b-telefon.mp4`), its md5, and stills of s11 at its three flashes at phone size.

## Soft notes that go to Jesper with v8b (not to be fixed now)

1. **The SS look like the friendly Germans.** They wear the same grey uniform and helmet as the Wehrmacht men in s1b and s23, so nothing on screen marks them as the enemy except the narration. A distinct SS look would need new design work, which is Jesper's choice.
2. **The enemy figures are small** in s3, s11 and s13: heads about 7-10 px on a phone. In s11 the rocks read as dark blobs.
3. **s10 and s15b:** the window reads as a pink striped wall until the crack appears, and the sill sits at the elder's chest.
4. **s20:** the three overlapping tanks make a busy picture, and the front tank's barrel is hard to see at first.
5. **s5:** the truck leaves the arch sideways, which reads somewhat oddly.
6. **Short quiet beats of 2-3 s** remain in s4, s8 (unchanged), s16, s17/s17b (unchanged) and s22, before the page turns.
7. **The German who should look older** was not done (b5's note 11).

## My viewer judgement

v8 is a different film from v7:
- The SS are on screen in five shots.
- Something happens nearly every second.
- The hook, the night attack, the 88 and the burning Sherman, and the tanks firing into the pines carry it.

With s11 fixed, I would send it to Jesper as the best this round can do.

I cannot judge sound. Nothing is published without Jesper's own yes.
