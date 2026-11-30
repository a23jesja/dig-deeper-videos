# Short 4, Castle Itter: v8c (s11 only, after your decision on v8b)

## Files (`leverans/castle-itter/`)

| File | Size | md5 |
|---|---|---|
| `castle-itter-emu-v8c-telefon.mp4` (phone copy, in git) | 15.9 MB | `eb576e73c3333b1d75f59fe2172fc0bd` |
| `castle-itter-emu-v8c.mp4` (full quality, not in git) | 156.9 MB | `71f4d09fc6c90f552bd55f8187973e10` |

**Stills of s11 at phone size:** `granskning/castle-itter/v8c-s11-skott-telefon.jpg`. There are four rows, one per shot, each showing the frame before the flash, the flash, the tracer and the strike: 683-687, 700-704, 715-719 and 733-737.

**Code:** 6f00d4e, plus this commit.

## What changed: s11, the round follows the barrel's line

**The barrel's slope is solved for each shot (`aim11` in film.tsx).** The barrel slopes down toward the sill at the shallowest angle that meets two conditions:
- its line meets the sill's outer edge inside the picture;
- the muzzle sits at least 14 px clear above the top of the man's own rock.

The strike is placed where that line meets the sill, and the tracer runs along it from the muzzle. The slope and the strike are fixed per shot, so they do not wobble.

**What changed to make room:**
- Each man now rises to chest height over his rock. The barrel needs room above the stone to slope down.
- The two men on the left aim down to the right, and the right man aims down to the left. That is where each line reaches the sill inside the picture.

**Unchanged:**
- the order: he rises, then the flash on the muzzle tip, the tracer and the strike;
- he is hidden behind his rock when he ducks;
- the shots come in the same order.

## A fresh sweep of s11, frame by frame: CLEAN

The agent fitted each tracer line from its pixels and drew it back over the rifle. Angles are in degrees below horizontal in the picture; 138 means down to the left.

| Shot | Man | Flash | Strike | Barrel | Tracer |
|---|---|---|---|---|---|
| 1 | middle | 684 | 687 | about 34-35 | 34.6 / 35.0 |
| 2 | left | 701 | 704 | about 17-18 | 17.0 / 16.7 |
| 3 | right | 716 | 719 | about 138-139 | 138.1 / 138.0 |
| 4 | middle | 734 | 737 | about 35-37 | 35.4 / 35.0 |

- **Barrel against tracer:** 3° apart or less in every shot.
- **The strike:** each lies on the line where it meets the sill, at most about 14 px from the spark's centre.
- **The rocks:** nothing of a man or a rifle is drawn inside a rock's outline, and no muzzle is inside a rock.
- **Limbs:** two arms per man.

## Identical with v8b (`granskning/castle-itter/v8c-skarv-diff-mot-v8b.json`)

**Picture:** framemd5 per shot against v8b shows every shot except s11 identical frame for frame. That is 24 shots, s3 with the dark grey pennant included.

**Sound:** the same file. The audio md5 `0f1b6122fe683a058af6fc8d8dbe31a3` matches v8 and v8b, so the sample diff is 0.

**Stillness:** `stillhet.py` on the phone copy gives 6 of 52 s (14, 20, 40, 42, 48, 49).

**Arm table (s11):** 0 over the limits.

## Soft notes added from this sweep (to go with the earlier ones in film-stopp-v8b.md)

1. When a man is up, more of him shows above his rock than chest height, down to the shins. He reads as standing behind the rock, not floating.
2. No ink-dot hands show on the rifles. The forearms run to the rifle, so the grip is only implied.
3. Shots 1, 2 and 4 strike at the right edge, and part of the spark is cut off by the frame.
4. The dust after a strike is a flat, pale oval.

Nothing is published without Jesper's own yes.
