# Short 2: Blackbeard Blockaded a City. His Ransom? Medicine. — film STOPP (step 2 of 2), v10

Built from the approved script (ecf074d) and the decision in `manus-beslut.md`. 35.2 s, 1080 x 1920, 30 fps, 1056 frames.

## Files (leverans/blackbeard-charleston/)

| File | md5 |
|---|---|
| `blackbeard-charleston-emu-v10.mp4` (35.2 MB; on this PC, not in git, as with Roberts) | 8e89696a5c102cd6f2bcdb11a992457d |
| `blackbeard-charleston-emu-v10-telefon.mp4` (13.7 MB, 1080 x 1920, about 3 Mbit/s) | 6fad70d7a5278ab9cf7b6b53f0400cbe |

- The phone copy's sound is copied from the film, not re-encoded: both audio streams have the md5 fa4bfccbb398571256b2edb87358ccbe.
- The phone copy has 1056 frames.
- `blackbeard-charleston-emu-v10-utsnitt/` holds one full-size frame per shot, taken 60 % into the shot.

**Code:** `engine/src/videos/blackbeardEmu/` (film.tsx, cast.ts, looks.ts, engine.tsx, shots.json).

**Plates:** `engine/public/bemu/` (the deck set's new `--light day`).

**Sound:** `engine/audio/blackbeard_emu_audio.py` → `engine/public/craft/blackbeard-emu.wav`.

## The seven changes in the decision, and where they are

1. **Hostages in plural.**
   - s12: the passenger and two sailors stand with their hands up, and Blackbeard leans in from his feet without sliding.
   - s22: the two sailors are lowered in the net and released.
2. **The messenger.**
   - s15: Blackbeard hands the rolled note from the rail to the passenger's raised hand.
   - The passenger is then lowered in the cargo net into the longboat, where a pirate waits.
   - s22: the sailors go the same way.
3. **No smoke over a face.**
   - The slow matches sit in the hat band, and their tips are above the brim. Their smoke rises straight up from the tips.
   - s19: the left match is unlit until the taper's flame reaches it. It then flares and burns, and its smoke goes up over the hat.
   - s27: the puff comes off the two tips.
4. **No red cross.**
   - The bottle (s3, s27) and the chest (s21, s26) carry a green leaf on a cream label.
5. **The passenger beside Blackbeard (s18).**
   - The passenger stands to his right, and his face is clear.
   - The half-drawn cutlass leans away from him.
6. **The sit on the coil (s13).**
   - The shot opens with him mid-drop. He lands on the coil at 0.12 s with stars.
   - His legs are in front of the coil, and the coil stays under him.
   - The wig slips toward his right eye, and his arm pushes it back. The arm is drawn whole, from the shoulder.
7. **The quay (s5).**
   - Four ships stand in a line far off.
   - A townsman points at them with his whole arm. The three townsfolk step back two steps, with no walk cycle.

## The answers to the questions

- **The longboat** is our own model (a halved sphere, its gunwale and three thwarts, `set.py longboat()`). It is a static prop. Anything in the boat is hidden below its near gunwale.
- **Day light:** a high sun and a clear sky (`--light day`).
  - It is built only in the day look, together with the hull side, the longboat and the office.
  - Roberts' night and dawn sets are unchanged.
  - The town is built per shot.
- **The young pirate (LAD):** a new look with his own face seed, a red knitted cap and Will's voice. He drinks nothing.

## Source check and voice

- **SCE:** read again with plain curl. The sentences behind lines 9, 10 and 12 are in `kallkontroll-sce.md` (ed8a4fb).
- **Voice:** 14 lines, three takes each.
  - George narrates, Daniel is the governor and Will is the young pirate.
  - The picks are in `engine/voice/blackbeard-charleston/<id>/pick.json`.
- **Balance read:** 5 728 of 40 000 used. It was 5 020 before recording. The counter lags behind the calls, so the full pre-count of 1 728 may not show yet.
- **To listen for, line 2:** Whisper hears "his pirate ship sat" in all three takes, where the script says "ships sat". The two s sounds run together. Please listen at about 5.9 s; if it says "ship", I re-record only line 2 (99 x 3 = 297 characters).

## Checks carried over from Roberts v8–v11

**Ten versions (v1–v10).** Each round had my own frame-by-frame pass plus two fresh independent whole-film sweeps, one per half, at full size, every 2nd frame with suspects checked frame by frame:

| Round | Fails found |
|---|---|
| v1 | about 30 |
| v2 | 17 |
| v3 | 8 |
| v4 | 5 |
| v5 | 2 |
| v6 | 5 |
| v7 | 2 |
| v8 | 3 |
| v9 | 1 |
| v10 | 0 |

**How v8–v10 were checked.** Each of these versions changed only s12 and s18 (shown by a per-shot pixel diff against the version before). They got a fresh independent check of those two shots, frame by frame. The v10 check found no fails.

**What the rounds fixed:**
- **s18:** the cutlass is drawn from a scabbard hung at his hip. The blade shows only between the hilt and the scabbard's mouth, straight along its axis.
- **s12:** the hostages' hands are up high, clear of every face.
- **Props and liquids tracked frame by frame.**
  - The note is held throughout: written, rolled, handed over and unrolled.
  - The quill and stamp are always in the hand or laid down.
  - The sacks and kegs are passed by gradual reaches, each in two hands.
  - The chest hangs on its rope and is hoisted between the haulers, who keep the rope in their hands.
  - The cork pops at the neck and leaves the top of the picture.
  - The whiff comes from the open bottle.
- **No snaps.**
  - Every arm move and head tilt is eased, and the lad's spin takes 0.3 s.
  - The second-frame check over all 28 shot starts flags only frame 933. That flag is the caption word "valuables" ending at the cut.
- **Nothing re-enters the frame.** The cork and the sun leave once, and the hooks land and stay.
- **A held thing stays on its arm's side of the head.** The bottles are held beside the head in the same hand throughout, and no hand comes to a mouth. The coin bite in v4 of the script was changed to holding the coin up to the light.
- **No effect without a cause.**
  - The splash comes after the gun fires.
  - The gun fires when the gunner's taper is on the touch-hole.
  - The dust comes from the chest landing, and the burst from the fist on the desk.
  - The flare comes from the taper.
  - The puffs come off the match tips, and the tears from the eyes.
- **No head cut by the frame edge while still.** The cameras were reset to 2-3 m from the figures, aimed at chest height.
- **Second-frame check over all 28 shot starts:** clean on v10.

**Technical additions in this build:**
- `handsOf` and `headOf` now draw each figure with its own face seed, so hats, hands and match tips land where they are drawn.
- A clipped figure's shadow is clipped too.
- New opt-in toon parts:
  - the tie-wig, full wig and knitted cap;
  - the beard braids, the slow matches with smoke and an unlit option, and the pistols;
  - a slipping hat;
  - LAST_HEAD, LAST_TIPS and LAST_ARMS.
- Roberts' approved frames render byte-identical with and without the toon changes (ed8a4fb).

## Changes from the approved shot list (for the record)

- **s16b (new):** a close-up of the note, ONE CHEST OF MEDICINES, during "one chest of medicine".
- **s24:** "bites a coin" became "holds a coin up to the light". No hand at a mouth.
- **s3 and s27:** the bottle is held up beside his head. It is uncorked, and the whiff rises; it is never at the nose.
- **s15:** the rower sits with his hands on his knees. There are no oars, which ran through the net in v3.
- **s20:** the door is off to the right, so the governor points at the right edge of the picture.

## Sound

- Each sound is placed on its visible cause: 48 cues in `granskning/blackbeard-charleston/sounds-v10.json`.
- There are no footsteps and no creaks.
- The sea runs under the ship's shots but not in the office.
- Gulls play under s1, and the townsfolk's alarm under s5.
- The "shanty" music plays under the voice.
- Levels: −14.5 LUFS, true peak −3.8 dB.

## Known small points left (minor in the sweeps)

- In close-ups, the brows show faintly through the hat brim and the wig's curl.
- The passenger's gulp in s18 is a one-frame change of expression, as elsewhere in the Emu style.
- The pocket watch in s24 reads as a large coin.
- On a phone, s1 shows two of the three other ships clearly.
