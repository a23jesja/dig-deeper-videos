# The tulip mania v2: the splice's diff against v1, shot by shot

The shots are v2's own (their frame ranges as cut in v2).

- **Frames changed in the source:** the spliced frames against v1's render, frame by frame (md5 of each decoded frame). 0 means every frame of the shot is v1's own frame.
- **Phone copies:** v2's picture against v1's, as PSNR in dB (higher is closer; unchanged shots differ only by the encoder's rounding).

| Shot | Frames | Changed in the source | Phone copies: lowest PSNR | mean PSNR |
|---|---|---|---|---|
| s1 | 0-68 | 0 of 69 | 48.5 | 50.0 |
| s2 | 69-128 | 0 of 60 | 48.6 | 50.6 |
| s3 | 129-218 | 0 of 90 | 47.7 | 49.8 |
| s4 | 219-287 | 0 of 69 | 48.8 | 50.7 |
| s5 | 288-374 | 0 of 87 | 48.0 | 51.6 |
| s6 | 375-428 | 0 of 54 | 50.0 | 51.4 |
| s7 | 429-476 | 0 of 48 | 48.8 | 51.7 |
| s7b | 477-509 | 0 of 33 | 50.6 | 51.8 |
| s8 | 510-557 | 0 of 48 | 48.9 | 51.0 |
| s8b | 558-578 | 21 of 21 | 18.1 | 23.1 |
| s9 | 579-629 | 0 of 51 | 50.1 | 51.5 |
| s10 | 630-707 | 0 of 78 | 49.4 | 50.8 |
| s11 | 708-761 | 0 of 54 | 50.4 | 52.0 |
| s12 | 762-809 | 0 of 48 | 49.5 | 52.1 |
| s12b | 810-848 | 0 of 39 | 49.0 | 51.1 |
| s13 | 849-897 | 49 of 49 | 25.6 | 32.9 |
| s13c | 898-918 | 21 of 21 | 8.8 | 10.7 |
| s13b | 919-948 | 30 of 30 | 11.1 | 17.2 |
| s14 | 949-984 | 36 of 36 | 8.8 | 22.3 |
| s14b | 985-1013 | 29 of 29 | 17.3 | 24.9 |
| s14c | 1014-1046 | 0 of 33 | 48.6 | 53.0 |
| s14d | 1047-1085 | 0 of 39 | 49.7 | 51.5 |
| s15 | 1086-1139 | 0 of 54 | 48.6 | 50.6 |
| s16 | 1140-1184 | 0 of 45 | 51.6 | 53.3 |
| s17 | 1185-1244 | 0 of 60 | 48.2 | 50.3 |

Changed in the source: 186 frames in all, between frames 558 and 1013; the re-rendered ranges are 558-578, 849-1013.
