# Eiffel 1925 (Emu look): v7, the splice the decision asked for

The decision is `film-beslut-v6.md`. Two local faults are fixed, and nothing else is changed.

## The file
- **Phone copy:** `leverans/eiffel-emu/eiffel-1925-v7-telefon.mp4`
  - 14.7 MB, md5 `49c6fe31a8aa846365715da54bc31cde`.
  - 995 frames (33.2 s) at a constant 1/30 s.
  - framemd5: `framemd5-v7.txt`.
- **The mix is unchanged:** `ljudlista-v6.md` still holds.

## The two fixes
1. **s12 (frames 535-591), the envelope:**
   - **Why it went wrong:** in v6 the con man faced left, and in that pose the rig mirrors the reach. His reaching hand went across his chest, while his other arm happened to land on the table.
   - **The first v7 render failed the fresh agent.** The envelope stayed on the table and then jumped into the pocket.
   - **Now:** he faces us and looks at the dealer. His near (left) hand comes down onto the envelope on the table, and the same hand lifts it over five frames and carries it up to his breast pocket on that side.
   - **The envelope keeps one size throughout.** Its first frame in his hand is exactly how it lay on the table, and the table now shows it flattened by the camera's real angle.
   - **The second v7 render also failed a fresh agent.** The envelope vanished whole at frame 587, and his coat had no pocket.
   - **The third render failed a fresh agent too.** The envelope jumped from the hand to the pocket at 583, the slit was drawn over the envelope, and the slit lay over his hanging arm.
   - **The fourth render failed a fresh agent on one point.** Half the envelope vanished at the pocket in one frame, and the slit appeared with it.
   - **Now:**
     - The envelope stays in his hand all the way up to his breast.
     - A pocket slit (a lighter welt under an ink line) is on his coat for the whole shot. It is drawn under all his arms (they are replayed over it), as wide as the envelope and inside the coat.
     - The envelope arrives with its bottom edge on the slit. It then slides down through the slit over six frames, its visible part shrinking evenly to a thin top edge, with his hand resting on it.
     - The envelope is 0.14 m wide.
   - It always touches a hand, the table or the pocket.
2. **s8 (frames 352-396), the plan:**
   - From the cut it is held low, out to his left, then swung up and out toward the tower. It is never upright by his face.
   - It keeps one length throughout.

## The log now includes the ends of what is held
Both ends of the plan, the stamp's knob and foot, the deed's corners and the envelope's corners are logged every frame against the holder's own mouth, in head radii. The pen in s2 is a hands-only insert with no face.

| Held thing | Shots | Nearest to the mouth |
|---|---|---|
| plan | s8 | 1.66 |
| stamp knob | s1, s15, s19 | 1.02, the stamp raised at frame 0 (and the loop frame) |
| deed (held) | s1, s15 | 1.77 |
| envelope | s12 | 1.38 |

Every hand is at least 1.50 head radii from the mouth (the con man in s12), and the driver is at 1.18. In the blocks there are no elbow side changes, and the arm table shows 0 faults.

## framemd5 against v6
- **Differing frames:** only 307-396 and 535-591 (`splice-v7-mot-v6.json`). Every other frame is identical to v6.
- **Why 307-396:** v6 has no keyframe at 352. The nearest are 307 and 397, so the s8 block had to start at s7's first frame.
- **The per-frame PSNR against v6:**
  - s7 (307-351): at least 47.7 dB, mean 49.3, which is encoding noise only; its picture is unchanged.
  - s8 from frame 369: at least 48.9 dB. The plan's new swing ends where the old one did, so the picture matches v6 from 369.
  - **The real changes:** s8 frames 352-368, where the plan's new path runs. That is a few frames past your 352-362, because the swing lasts until 368. And s12, 535-591.

## The fresh agents
- **s8 and the cuts (306/307, 351/352, 396/397):** a fresh agent checked every frame of 306-397 at full and phone size. **Pass.**
  - The plan starts low at the cut and swings out over 359-368.
  - It is never above the chin, never over the face, and stays 1.45-1.55 head radii from the mouth.
  - It keeps one length, and no elbow flips.
- **s12 and its cuts (534/535, 591/592):** each new render was checked frame by frame by a fresh agent.
  - The first four failed. Their faults were: the envelope stayed on the table and then jumped to the pocket; it jumped from the hand to the pocket; the slit was drawn over the envelope and the arm; half the envelope vanished at the slit.
  - The fifth render (this file) is a **pass**, with no blocking fault:
    - pushed under the dealer's hand;
    - both hands on it for the hand-over;
    - lifted by the same hand over five frames, at one width (about 105 px);
    - carried in that hand to the slit;
    - its visible height shrinking 58 → 57 → 47 → 35 → 22 → 10 → 3 px as it slides in.
  - The slit is inside the coat and never over the envelope or an arm. Nothing reaches a mouth.
- **The cuts:** 534 and 592 are bit-identical to v6.

## Soft notes
These are in your decision and go to Jesper with the film. None is fixed now.

The last s12 check added these, none of them blocking:
- At 590-591 his hand stays still while the envelope sinks 13-19 px below it, held by the pocket.
- At 585-588 a coat button peeks at the envelope's right edge.
- At 576 the dealer's hand is hidden behind the rising envelope for one frame.

Nothing is published or sent to Jesper.
