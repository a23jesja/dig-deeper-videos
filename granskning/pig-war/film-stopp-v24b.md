# The Pig War: v24b (shot 9 only, the decision in film-beslut-v24.md)

## The fix
- **Shot 9, option (a):** the manager keeps the handcuffs in his hand through the whole shot, and the bill is not tapped.
- **Sound:** the two tap sounds (16.5 s and 17.0 s) are removed with the taps.
- **Shot 9's events now:** the bill raised (15.8 s) and the farmer's startle (17.3 s). No gap is longer than 2 s.
- Nothing else changed.

## The file
- **Phone copy:** `leverans/pig-war/pig-war-v24b-telefon.mp4`, 13.8 MB, md5 `1b2c1454dc9fe6905282634c8f2d9e32`.
- **Code:** commit 5e68736. The master render is `engine/out/pig/v24b.mp4` (not in git).

## framemd5 against v24 (`framemd5-v24b-mot-v24.txt`)
- **Content changed:** shot 9 only. Its largest difference is 253 levels, with 17,530 pixels over 40 levels in the worst frame.
- **Every other shot:** bit-identical, or encoder noise only (at most 82 levels, on at most 174 pixels in a frame). x264 encodes the whole film as one stream.

## Measured on v24b
These are unchanged from v24:
- **stillhet.py:** `v24b.mp4 still s: 1 of 50 = 2 % [26]`.
- **Arm table:** 0 faults; the largest hand step is 105 px.
- **Boxes:** 0 flags.
- **Bend side:** no change while bent. Five changes remain at near-full reach (d/L 0.96): shot 3, frames 151, 198 and 205; shot 16, frames 872 and 880.

## Fresh agent, every frame of shot 9 (63 frames, full size): CLEAN
- **The handcuffs** are in his hand in every frame: the hand dot sits on the lower ring where the chain meets it. They hold the same place against the hand, with no lag or slip.
- **Every hand** can be followed to its own arm and shoulder.
- **The bill arm's elbow** bends outward in every frame and never flips.
- **The largest hand step** is 16 px. No hand appears without its arm, and no hands swap.
- **The farmer's startle:** his feet stay planted and his hat rides on his head.
- **Soft note:** the upper cuff ring stands above the hand instead of hanging below it. It is the same cuffs drawing as in shots 10 and 11, and it does not pop.

## Soft notes for Jesper
These are the decision's notes, plus the two above:
- **Shot 6:** the potato is knocked out of the pig in the shot's direction. It does not have to lie on the bullet's line.
- **Shot 9:** the upper cuff ring stands above the hand.
- **Everything else:** the soft points in `film-stopp-v24.md` still apply.
