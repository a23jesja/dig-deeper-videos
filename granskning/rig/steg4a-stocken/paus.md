# Rig work, step 4: paused 1 Dec (the cloud session's new priority: a Short a day)

**Where the pillory stands:** the fix round has been built but not yet swept (engine/src/craft/locomotion/RigPillory.tsx, the measurer pilcheck.py).

**What the fix round built:**
- **The board:** two planks split at the neck, 0.8 of a head tall, the head half a head over the upper plank, a dark crescent of the neck hole at the jaw.
- **The hand holes:** on the split line, one head width from the neck, with the cuff ring.
- **The fists:** skin-coloured, three knuckles, finger lines that clench and open, the wrists inside 4 px.

**The measurer on the fix round** (its hand-visible check now uses a finer threshold of 20, because skin against the cuff differs by 30-45 in a channel):
- the clean clip is CLEAN;
- faults 1-4 are each caught in their frames;
- plant 9, the unapplied transform, fails on the pixels.

**Ready for the blind sweep:**
- The clips and the key are in the scratchpad (blindpil2, KEY A=2, B=4, C=1, D=3, E=0), not committed.
- The reading question "What is this man doing, and what is he held in?" goes first, about a still at phone size.

**Not started:** part 4, the forward bend.

**To resume:**
1. Render the clips again from this commit.
2. Ask the reading question first, then run the blind sweep.
3. Send the sheet STOPP.
4. Then build part 4.
