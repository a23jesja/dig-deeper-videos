# Short 4, Castle Itter: film STOPP v7 (30 Nov, night)

"1945: Americans and Germans Fought Together. Against the SS." Emu look, 52.6 s, the recorded voice unchanged.

## Files (`leverans/castle-itter/`)

| File | Size | md5 |
|---|---|---|
| `castle-itter-emu-v7-telefon.mp4` (phone copy, in git) | 15.2 MB | `5df86d70…` |
| `castle-itter-emu-v7.mp4` (full quality, crf 10, not in git) | 150.6 MB | `b6507670…` |
| `castle-itter-emu-v7-ruta1-telefon.jpg` | | frame 1 at phone size |
| `castle-itter-emu-v7-utsnitt/` | | one still per shot (23) |

**Code:** b353998, plus this commit.

## Checks

**Per-shot sweeps:**
- **Choice B:** 23 shots of kinds that have read before.
- **The review rule:** one fresh sweep and one fix round per shot, by the rule of 30 Nov. Blocking faults only after that.

**Two fresh whole-film sweeps on v7: both CLEAN, no blocking fault anywhere, the loop included.**

Before that, the whole-film rounds on v3 to v6 found and fixed these blocking faults:

| Build | Faults fixed |
|---|---|
| v3 | Lee and the crewman rising through the turret roof; strikes without tracers; arms behind the heads in the cheer |
| v4 | the calendar floating over the arch; the 88's hit without its round |
| v5 | Lee floating above the turret; the page falling through the floor |
| v6 | a flat cut through Lee on the sloping turret; the page standing on edge |

**Other checks:**
- **Arm table:** 0 over the limits (arms within ±15 % of their rest length, hand steps ≤ 150 px).
- **Shake in s20:** at most about 5-7 px a frame; the caption stays still.
- **Roberts v11 and Blackbeard v13 are byte-identical** with the new toon. The new opt-in values are the helmet, field cap, beret, steel helmet, glasses, `shout`, `startled` and LAST_HIP. The seven stills match their md5s exactly:

  | Film | Frame | md5 |
  |---|---|---|
  | Roberts v11 | 40 | `0e4ac9b18343…` |
  | Roberts v11 | 300 | `94a9709efc93…` |
  | Roberts v11 | 1100 | `373e5670506d…` |
  | Blackbeard v13 | 100 | `71bfeccecfd8…` |
  | Blackbeard v13 | 500 | `bd9c23370b43…` |
  | Blackbeard v13 | 760 | `1730aca534ad…` |
  | Blackbeard v13 | 980 | `d3ae86e793f9…` |

- **Sound:** `audio/itter_emu_audio.py`, -14.5 LUFS, true peak -3.7 dB.
  - A crack on frame 1 with the first word.
  - Every effect on its cause's frame.
  - Wind, street, engine and fire under their shots.
  - The "roman" piece, cut away while the major's cap lies on the stones (s17, s17b).
  - No footsteps.
- **The voice:** 17 lines, unchanged. The ElevenLabs balance is 7 465 of 40 000.

## The exception for the hook (your decision, 30 Nov)

The cuts at 0.79 s and 1.13 s, on "Americans and", "Germans" and "side by side", are faster than the hook lab's 1.5-2.5 s. You approved this for this hook only, because 1a and 1b are a matched mirror pair and each shot shows the word being said.

## Reading notes (soft, for your judgement as a viewer)

These are gathered from all the sweeps. None blocks under the rule. What a viewer might notice most comes first.

1. **s18:** a hard vertical seam in the floor plate (x ≈ 420). The left side is blurred, the right side is tiles; the plate's edge shows. The clip is small and touches the right edge at the top of the lift. The runner stands against a wall, not in a doorway.
2. **s6 Kufstein:** a wide shot with small figures. The "huge" white flag is small, and the wave, the fling of the arm and Lee's nod are hard to read on a phone.
3. **s20:** the tanks' guns point left, toward the castle, so it can read as Shermans firing at the castle. "The SS fell back" is not shown (no treeline).
4. **s4:** the beret prisoner's racket hand is off the right edge, so the racket does not read. The beret can read as a cap or hair.
5. **s10 and s15b:** the window reads as a pink wall with a light beam, not glass. The figure is small at the bottom.
6. **s16:** the major's pointing hand is off the left edge. Lee does not visibly turn.
7. **s2:** no tracers over the heads; they all come up from below. The heads overlap a quarter at the flinch, with a consistent depth order. There is no clear turn to each other.
8. **s1b:** the German leans aside but does not duck as Lee does.
9. **s5:** the keys are a few px and unreadable on a phone. No gate leaf is visible.
10. **s11 and s13:** the stone slides off the parapet's top toward us and out of the picture, rather than falling off the outside. In s13 the 88 itself is not drawn, only its flash in the trees.
11. **s12:** no clear spin round. The flung hand goes behind the left jamb for 5 frames.
12. **s14:** the crewman ends up standing in the flames on the roof.
13. **s17b:** a waist-up shot, not a close-up of the face.
14. **s3:** the sign stands on the meadow, not by the gate. The MAI page and the pennant move little.
15. **Not done as approved:** the German made visibly older (three tries read as ear muffs, sweat marks or bandages), and the elder looking round at the window in s4.
16. **Captions:** in s16, s17b and s23 the caption sits at the bottom.

Nothing is published without Jesper's own yes.
