# Alcatraz 1962 (Emu look) v2: every sound

Made in `engine/audio/alcatraz_emu_audio.py`; times from `engine/out/a6/sounds.json` (the mix's own record). No footsteps, scuffs or creaks: the script stops if one is listed. The guard's walk (s3) and the three on the roof (s13) are silent. The whole mix: -14.4 LUFS, true peak -5.3 dB.

## Voices (the 22 Nov takes, 0 new characters)

| Start (s) | End (s) | Who | Line |
|---|---|---|---|
| 0.00 | 1.69 | narrator (George) | The guard's torch hit the pillow. |
| 2.01 | 3.19 | narrator (George) | The head on it was fake. |
| 3.57 | 5.51 | narrator (George) | Three men were gone from Alcatraz. |
| 5.99 | 8.12 | narrator (George) | If the guards found the holes, it was over. |
| 8.50 | 11.68 | narrator (George) | They dug out the air vents in their cells with homemade tools. |
| 12.06 | 14.36 | narrator (George) | They turned prison raincoats into a raft. |
| 15.13 | 17.85 | narrator (George) | On the night of June eleventh, they climbed up to the roof. |
| 18.13 | 20.88 | narrator (George) | Then they climbed down and pushed off into the dark bay. |
| 22.65 | 24.52 | narrator (George) | At sunrise, the guards found out. |
| 25.00 | 26.84 | narrator (George) | The three men were never seen again. |
| 27.21 | 28.64 | narrator (George) | Nobody knows if they made it. |
| 29.22 | 31.52 | narrator (George) | Somewhere, three fake heads are still asleep. |

## Made in code

| Start (s) | Length (s) | Shot | Sound |
|---|---|---|---|
| 10.00 | 1.00 | s8 | the homemade drill's whine, pressing harder at each new hole |
| 24.15 | 1.75 | s18 | the alarm: two clean tones taking turns, from the lamp's first flash, fading under s19 |
| 25.90 | 1.31 | s20 | the patrol boat's engine across the water |

## From the sound kit, each on its cause's frame

| Time (s) | Frame | Shot | Kind | Cause |
|---|---|---|---|---|
| 0.00 | 0 | s1 | tap | the torch (frame 1), its beam landing on the pillow |
| 6.10 | 183 | s5 | paper | the cardboard grille slid into the hole |
| 6.43 | 193 | s5 | tap | the cardboard pressed home |
| 8.53 | 256 | s7 | scratch | the spoon scraping round the grille |
| 9.20 | 276 | s7 | scratch | the spoon scraping on |
| 11.27 | 338 | s9 | thunk | the panel falling flat on the corridor's floor |
| 12.90 | 387 | s10 | flap | the raincoat snapped open |
| 13.63 | 409 | s11 | tap | the seam pressed down (1) |
| 14.17 | 425 | s11 | tap | the seam pressed down (2) |
| 14.67 | 440 | s11 | tap | the seam pressed down (3) |
| 15.17 | 455 | s12 | scratch | the ventilator's cover lifted |
| 15.77 | 473 | s12 | thunk | the cover set down on the roof |
| 18.13 | 544 | s14 | scratch | a hand sliding down the pipe (1 of 8) |
| 18.30 | 549 | s14 | scratch | a hand sliding down the pipe (2 of 8) |
| 18.47 | 554 | s14 | scratch | a hand sliding down the pipe (3 of 8) |
| 18.63 | 559 | s14 | scratch | a hand sliding down the pipe (4 of 8) |
| 18.80 | 564 | s14 | scratch | a hand sliding down the pipe (5 of 8) |
| 18.97 | 569 | s14 | scratch | a hand sliding down the pipe (6 of 8) |
| 19.13 | 574 | s14 | scratch | a hand sliding down the pipe (7 of 8) |
| 19.33 | 580 | s14 | scratch | a hand sliding down the pipe (8 of 8) |
| 19.90 | 597 | s15 | splash | the raft pushed off (small) |
| 23.13 | 694 | s17 | whoosh | the blanket dragged off the bed |
| 27.30 | 819 | s21 | paper | the note laid on the board |
| 27.60 | 828 | s21 | tap | its pin pressed in |

## Beds

| From (s) | To (s) | Shots | Bed |
|---|---|---|---|
| 4.70 | 5.97 | s4-s4 | the sea |
| 15.10 | 18.10 | s11-s13 | wind on the roof |
| 19.50 | 20.73 | s15-s15 | water lapping at the shore |
| 20.73 | 22.63 | s15-s16 | the sea |
| 25.00 | 25.90 | s19-s19 | water lapping at the shore |
| 25.90 | 27.20 | s20-s20 | the sea |

## Music

The "roman" piece under the voice, 19 dB under it, as in the approved Emu films. The last 0.08 s fall silent, so the loop meets frame 1's first sound.
