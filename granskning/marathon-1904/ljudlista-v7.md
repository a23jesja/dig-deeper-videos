# The 1904 marathon v7: every sound (the mix is unchanged since v6)

Made in `engine/audio/marathon_audio.py`; times from `engine/out/m4/sounds.json` (the mix's own record). No footsteps, scuffs or creaks: every runner and walker is silent. The whole mix: -14.5 LUFS, true peak -2.0 dB.

## Voices

| Start (s) | End (s) | Who | Line |
|---|---|---|---|
| 0.05 | 1.95 | narrator | The first finisher came by car. |
| 2.00 | 4.28 | narrator | The nineteen-oh-four Olympic marathon. |
| 4.43 | 7.65 | narrator | After nine miles, Fred Lorz got a lift in a car. |
| 7.75 | 8.83 | partner | Going my way? |
| 8.93 | 13.65 | narrator | Ten miles later, the car broke down. He ran the rest, and crossed the line first. |
| 13.80 | 15.86 | narrator | Then the truth came out. Disqualified. |
| 16.06 | 20.84 | narrator | Thomas Hicks was fading. His trainers gave him strychnine, a poison, in egg whites. |
| 20.89 | 22.85 | narrator | Back then, it was used as a medicine. |
| 22.95 | 24.69 | narrator | Then another dose, with brandy. |
| 24.89 | 29.27 | narrator | Cuba's Felix Carvajal stopped to eat apples. Stomach cramps. |
| 29.32 | 30.74 | young | Mister, you're in a race! |
| 30.94 | 33.94 | narrator | Hicks crossed the line barely able to stand. He won. |
| 34.14 | 39.22 | narrator | Lorz? Banned for life. Briefly. Next year, he won the Boston Marathon. |
| 39.37 | 40.59 | narrator | Hopefully on foot. |

## Made in code (the 1904 car, the pistol)

| Start (s) | Length (s) | Shot | Sound |
|---|---|---|---|
| 0.00 | 2.00 | s1 | car engine, driving (from frame 0; the loop's seam) |
| 2.03 | 1.20 | s2 | starter's pistol fired up into the air (white smoke from its muzzle) |
| 6.50 | 1.20 | s4 | car engine: drives in and slows to idle by Lorz |
| 7.70 | 1.20 | s5 | car engine idling (the car shaking; the driver talks) |
| 8.90 | 1.15 | s6 | car engine, driving (Lorz waving) |
| 10.05 | 1.10 | s7 | car engine slowing to a stop |
| 10.22 | 0.50 | s7 | backfire 1 (black smoke from the exhaust) |
| 10.50 | 0.50 | s7 | backfire 2 |
| 10.80 | 0.50 | s7 | backfire 3 |
| 39.30 | 1.59 | s23 | car engine passing behind Lorz |
| 39.45 | 0.64 | s23 | bulb horn, two honks (the car in the frame) |

## Kit sounds, each on its cause's frame

| Frame | Time (s) | Shot | Sound |
|---|---|---|---|
| 394 | 13.13 | s8 | the finish tape snapping (whoosh) |
| 542 | 18.07 | s12 | egg cracked in his fingers over the cup (crack) |
| 546 | 18.20 | s12 | egg white running into the cup (drip) |
| 568 | 18.93 | s12b | bottle shaken over the cup, powder falling (tap) |
| 572 | 19.07 | s12b | bottle shaken over the cup, powder falling (tap) |
| 657 | 21.90 | s14 | the drop lands on the spoon (ting) |
| 694 | 23.13 | s15 | brandy poured into the cup (pour) |
| 765 | 25.50 | s16 | twig snapping as the apple is picked (crack) |
| 806 | 26.87 | s17 | chewing (his mouth working) (munch) |
| 978 | 32.60 | s19 | the finish tape snapping (whoosh) |
| 1024 | 34.13 | s21 | newspaper lifted to read (paper) |
| 1058 | 35.27 | s21b | the page shaking in his hands (paper) |
| 1146 | 38.20 | s22 | the finish tape snapping (whoosh) |

## Beds

| From (s) | To (s) | Bed |
|---|---|---|
| 0.00 | 12.33 | country birds |
| 0.00 | 12.33 | light wind |
| 12.33 | 16.00 | crowd (the grandstand full of spectators in each shot it plays under) |
| 16.00 | 30.90 | country birds |
| 16.00 | 30.90 | light wind |
| 28.10 | 29.23 | stomach rumble (Carvajal's cramps, s17) |
| 30.90 | 37.30 | crowd (the grandstand full of spectators in each shot it plays under) |
| 37.30 | 40.87 | country birds |

## Removed since v2

- The medal and apple landings (both out of the frame), the crowd at the start and in Boston (nobody there), and the paper drop in s21c (it happened across the cut).

## Music

The "shanty" piece under the voice for the whole film, 18 dB under the voices.
