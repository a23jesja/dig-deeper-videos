# Operation Mincemeat v2: the splice's diff against v1, shot by shot

- **Frames changed in the source:** the spliced frames against v1's render, frame by frame (md5 of each decoded frame). 0 means every frame of the shot is v1's own frame.
- **Phone copies:** v2's picture against v1's, as PSNR in dB (higher is closer; both are encoded with x264 crf 19, so unchanged shots differ only by the encoder's rounding).

| Shot | Frames | Changed in the source | Phone copies: lowest PSNR | mean PSNR |
|---|---|---|---|---|
| s1 | 0-51 | 0 of 52 | inf | 99.0 |
| s2 | 52-124 | 0 of 73 | inf | 99.0 |
| s3 | 125-155 | 0 of 31 | inf | 99.0 |
| s4 | 156-212 | 0 of 57 | 50.6 | 78.9 |
| s5 | 213-287 | 75 of 75 | 22.2 | 35.8 |
| s6 | 288-335 | 0 of 48 | inf | 99.0 |
| s6b | 336-385 | 0 of 50 | inf | 99.0 |
| s7 | 386-488 | 0 of 103 | 47.5 | 52.6 |
| s8 | 489-572 | 0 of 84 | inf | 99.0 |
| s9 | 573-668 | 0 of 96 | inf | 99.0 |
| s10 | 669-746 | 0 of 78 | inf | 99.0 |
| s11 | 747-776 | 0 of 30 | inf | 99.0 |
| s11b | 777-801 | 0 of 25 | inf | 99.0 |
| s12 | 802-853 | 0 of 52 | inf | 99.0 |
| s13 | 854-893 | 0 of 40 | inf | 99.0 |
| s14 | 894-968 | 0 of 75 | inf | 99.0 |
| s15 | 969-1040 | 0 of 72 | inf | 99.0 |
| s16 | 1041-1085 | 0 of 45 | inf | 99.0 |
| s17 | 1086-1145 | 0 of 60 | inf | 99.0 |
| s18 | 1146-1187 | 0 of 42 | inf | 99.0 |
| s19 | 1188-1226 | 0 of 39 | 53.7 | 70.2 |
| s20 | 1227-1268 | 42 of 42 | 11.1 | 25.0 |
| s21 | 1269-1341 | 0 of 73 | 51.6 | 58.2 |
| s22 | 1342-1385 | 0 of 44 | inf | 99.0 |

Changed in the source: 117 frames in all, in shots s5, s20.
