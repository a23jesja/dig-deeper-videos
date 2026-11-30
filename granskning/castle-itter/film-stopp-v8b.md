# Short 4, Castle Itter: v8b (a splice of s11 and s3's colour, after your decision on v8)

## Files (`leverans/castle-itter/`)

| File | Size | md5 |
|---|---|---|
| `castle-itter-emu-v8b-telefon.mp4` (phone copy, in git) | 15.9 MB | `78d570a7ac2abda3ff20199baedfbd90` |
| `castle-itter-emu-v8b.mp4` (full quality, crf 10, not in git) | 156.9 MB | `172ce4e9431d18bb30b186f218c67234` |

**Stills of s11 at phone size:** `granskning/castle-itter/v8b-s11-skott-telefon.jpg`. These are the four shots, at the frame before and the frame of each flash: 683/684, 700/701, 715/716, 733/734.

**Code:** 55e0f0d, plus this commit.

## What changed

- **s11, the blocking fault.** Each rifleman now holds a rifle in both arms at shoulder height, out to his side.
  - The rifle has a thick dark barrel, a pale moonlit rim, a brown stock and a dark ring at the muzzle.
  - The muzzle is above the rock's top. A smaller flash sits on the muzzle tip, and the tracer starts there.
  - The order is unchanged: he rises, then the flash, the tracer and the strike on the sill.
  - He stands closer behind his rock and lower, so the rock's curve hides him below the chest.
  - Each man aims away from the other rocks: the two on the left aim left, the one on the right aims right. His rounds strike the sill on that side.
  - In the first v8b build, the fresh frame-by-frame sweep found a rifle tip showing over a neighbouring rock while its stock was hidden behind the man's own rock. Aiming away from the other rocks fixed that, and any rock nearer the camera than the man also hides him.
- **s3, colour only.** The pennant on the gatehouse is dark grey (`#3a3a3e`, was `#d8d2c4`), with the same shape and the same motion.
  - **Without compression:** frames 111, 140, 170 and 206 differ from v8 only inside the pennant's box (about 300 x 120 px).
  - **In the delivered file:** below the pennant, s3 differs from v8 only by encoding noise (PSNR at least 47.7 dB).

## Identical with v8

**framemd5 per shot, v8b against v8** (`granskning/castle-itter/v8b-skarv-diff-mot-v8.json`). Every shot except s3 and s11 is identical frame for frame:

| Shot | Frames | Shot | Frames | Shot | Frames |
|---|---|---|---|---|---|
| s1a | 24/24 | s9 | 69/69 | s16 | 72/72 |
| s1b | 10/10 | s10 | 42/42 | s17 | 39/39 |
| s2 | 77/77 | s12 | 81/81 | s17b | 30/30 |
| s4 | 84/84 | s13 | 42/42 | s18 | 65/65 |
| s5 | 63/63 | s14 | 63/63 | s18b | 82/82 |
| s6 | 71/71 | s15a | 36/36 | s20 | 114/114 |
| s6b | 67/67 | s15b | 27/27 | s22 | 87/87 |
| s8 | 69/69 | | | s23 | 93/93 |

**Sound:** the same file as v8. The audio md5 of both full files is `0f1b6122fe683a058af6fc8d8dbe31a3`, so the sample diff is 0 everywhere.

**Stillness:** `stillhet.py` on the phone copy gives 6 of 52 s (14, 20, 40, 42, 48, 49), the same as v8.

**Arm table:** 0 over the limits.

## The sweeps

| Sweep | Build | Result |
|---|---|---|
| Fresh, s11 and s3 frame by frame at full size, brightened | first build | s3 CLEAN. s11 NOT CLEAN: the rifle tip over a neighbouring rock (fixed above). |
| Fresh, s11 frame by frame | second build | **CLEAN**: rise, flash on the muzzle tip, tracer, strike for all four shots; nothing inside a rock. |
| Fresh, the whole film at phone size | first build | CLEAN |
| Fresh, the whole film at phone size | second build | **CLEAN** |

## Soft notes for Jesper (from your decision, and from the sweeps)

1. **The SS look like the friendly Germans:** the same grey uniform and helmet. Only the narration marks them as the enemy. A distinct SS look is new design work and Jesper's choice.
2. **The enemy is small** in s3, s11 and s13: heads about 7-10 px on a phone. In s11 the rocks are dark blobs; the rifles read, but small.
3. **s10 and s15b:** the window reads as a pink striped wall, and s10 is mostly empty pane with the elder small in a corner. A glare band on the glass also runs on over the stone sill in front of it (as in v7). One sweep called this the closest thing to a fault.
4. **s20:** the three tanks overlap into a busy picture, and the front tank's barrel is hard to see at first.
5. **Small enemy and prop moments:** the clip (s18), the cap (s5) and the runner's head (s18b) are small on a phone.
6. **The gold dot on the peaked caps** (s5, s6, s16).

Nothing is published without Jesper's own yes.
