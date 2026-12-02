# Eiffel 1925 (Lustig) in the Emu look: film STOPP, v6

This follows the approved script (643b4ff, with `manus-beslut.md`) and the approved tower and car sheet (1355dfa, with `ark-beslut.md`, which is in this commit).

## The file
- **Phone copy:** `leverans/eiffel-emu/eiffel-1925-v6-telefon.mp4`
  - 14.7 MB, md5 `058dfaf94222fccbe5e137339e88f840`.
  - 995 frames (33.2 s) at a constant 1/30 s, frame for frame identical to the master.
  - framemd5: `framemd5-v6.txt`.
- **Sound list:** `ljudlista-v6.md`.
  - Every voice: the 23 Nov takes, 0 new characters.
  - Sounds made in code: the 1920s car idling and pulling away, the steamer's horn, the gull.
  - Every kit sound on its cause's frame, the beds (street, sea, the dealers' murmur), and the "roman" music.
  - No footsteps, scuffs or creaks. −14.5 LUFS.
- **Voice check:** medium.en hears 16 of 17 takes as written. "One dealer won." is heard as "One dealer, one": won and one sound the same, which `manus-beslut.md` listed as a risk word. The captions are corrected to the script's words.

## Your three picture changes and four build notes
1. **Shot 13:** the con man drives, in rig step 3's pose. He wears white driving gloves on the wheel, so his hands read on a phone. The car takes about 92 % of the width.
   - His hand-to-mouth distance is logged every frame: at least 1.18 head radii.
2. **Shot 12:** a sigh with his head tilted, no pocket. The envelope is pushed along the table by the dealer's hand. The con man leans in, his hand comes onto it on the table, and he tucks it into his breast pocket.
3. **Shot 18:** the tower at dusk, never lit. The light comes from the windows of the houses.
4. **Paris** is full of mansard roofs and chimneys, right up to the tower's feet, in the window and at dusk. The suite is on the sixth floor, so the tower still stands whole in the window's left pane.
5. **The car** takes at least half the width.
6. **The coffee cup** is never lifted.
7. **The tear (shot 14), checked at full size:**
   - the hands hold the deed and begin to pull (frames 672-680);
   - it splits along one ragged line (681);
   - each half moves with its own hand;
   - the captions sit at the top, clear of it.

## How hands meet the table (the one new technique)
- **The problem:** the figures are drawn over our Blender plates. A body behind a table cannot be clipped by the plate's table without losing the hands that work on it.
- **The table layer** (`film.tsx`, "the table layer"): the shot draws the table over the figures (top, rim, pedestal and foot), then the things lying on it.
- **Then the replay:** each table figure's arms, hands and held things are drawn again on top, from the rig's own arm paths (`LAST_ARMS`, `armPath`). So the table hides the body, never the hands working on it.
- **The table** is 0.8 m high with a 0.3 m top. On these figures that is chest-to-waist height, so every hand at the table stays well below the chin.

## Checks on v6
- **Arm table:** 0 faults.
- **bendside:** no elbow side changes. The last ones, in v4, were fixed by a shorter push in s12 and a short slap in s16.
- **Boxes:** 0 flags.
- **stillhet:** 0.
- **Hand to mouth:** at least 1.18 head radii in every frame, for every figure and every held thing.

## The fresh sweeps (four, two rounds)
- **v3, sweeps A and B:**
  - The table: the figures seemed to stand inside it.
  - The stamp never touched the deed; the deed and the newspaper popped.
  - The seal, the envelope and the slap had no contact.
  - Captions covered the tear; the s2 arm was too long; the driver's hands were unreadable; the loop seam jumped.
  - All were fixed: the table layer above, the stamp aimed at the deed (SOLD at the hit), and the deed taken up from where it lies.
- **v5, sweeps C and D:**
  - The stamp shrank when set down.
  - The envelope jumped into the con man's hand, which could not reach the table.
  - The slapped letter was drawn over the hand, and the held letter came too near the mouth.
  - The plan swelled as it swung, and the two men in s12 stood at the table's own depth.
  - All were fixed in v6: the same stamp size, the lean, the letter under the hand and held low, a fixed plan, and both men behind the table.
- **In both rounds the sweeps passed these:**
  - frame 0 (the con man, his stamp, the tower whole in the window);
  - the tower as the Eiffel Tower;
  - SOLD and MAI 1925;
  - the car, the cup, and no hand near a mouth;
  - every sound on its cause.

## Soft notes (not changed)
- **s7:** the dealers' hats in hand read only as small dark shapes, and their head turns are small.
- **s10:** the stout dealer's turn away is slight.
- **s14:** the SOLD letters fall outside the torn halves; only the red box shows on them.
- **s17:** the steamer's lower third is the dark hull. The coat does not flap.
- **s18:** 1.7 s of tower only, as the shot list plans it (objects only).
- **Table continuity:** the close inserts (s2, s11) show the walnut board, the wide shots the small round table.

Nothing is published or sent to Jesper.
