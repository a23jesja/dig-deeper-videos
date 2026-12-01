# Mad Jack Churchill: film STOPP (v9b, the last round)

**The decision:** granskning/mad-jack/film-beslut-v9.md, with the cloud session's additions (shot 14 required; shot 7 within about an hour). The cloud session's order on numbers: the lines with digits recorded again with the numbers as words (DAILY-RULES pronunciation, 0302b99).

## The file
- **Phone copy:** `leverans/mad-jack/mad-jack-v9b-telefon.mp4`, 14.7 MB, md5 `4b5642d0ee136320f5daa20a54908479`.
- **Measured on v9b:**
  - **stillhet.py:** `v9b.mp4 still s: 0 of 49 = 0 % []`.
  - **Arm table:** 0 faults, largest hand step 45 px.
  - **bendside:** no changes.
  - **Boxes:** 0.

## The picture
1. **Blocking: the blowpipe on his chin (shots 12, 18, 19).** When he is not playing, the blowpipe points down and out from the bag, clear of his face.
   - **Shot 12:** while his lips are still pursed, it swings out of his mouth over six frames; he then holds the pipes tucked, his hand on the bag.
   - **Shot 12's draw, redone:** the controls found the hilt passing his jaw (the scabbard's line points at it) and the pointing blade running off the edge.
     - In this shot only, the scabbard hangs flatter. The hilt comes out along it below his chin.
     - The blade then swings down to hang ready at his side, inside the frame. He does not point it up.
   - **Shots 10 and 20:** unchanged; he plays.
2. **Shot 14 (required):** Jack holds the sword low at his side, its point down and away from the prisoners (the same hold as in shots 15 and 18). There is no pointing and no threat.
3. **Shot 7 (done, about 40 minutes):**
   - A closer shot: Jack, his longbow up at his side (not drawn), readable on a phone.
   - The arrow leaves the bow, its tail on the bowstring in its first frame (a gap of 0 px measured), and flies in an arc across the field into the hedge. It never crosses his face. It is drawn about 130 px long as it leaves, shrinking with distance.
   - It stays stuck, its head hidden in the hedge.
   - Leaves scatter, each its own way, and a bird flies up. No one is shown hit.
   - The bow jumps a little as the arrow leaves it. The whoosh and the thunk sit on the same frames as before.
4. **The smoke** stays, as the decision says.

## The voice: numbers as words
| Line | Old text (digits) | New text (words) | What medium.en heard in the take used |
|---|---|---|---|
| n4 | In 1940, he carried a longbow. One story says he shot a German with it. | In nineteen forty, he carried a longbow. One story says he shot a German with it. | "In nineteen forty, he carried a longbow. One story says he shot a German with it." (take 1) |
| n5 | In 1941, he came ashore in Norway playing the bagpipes. | In nineteen forty-one, he came ashore in Norway playing the bagpipes. | "In nineteen forty-one, he came ashore in Norway playing the bagpipes." (take 0) |
| n8 | In Italy, he took 42 German prisoners. He had his sword and one other man. | In Italy, he took forty-two German prisoners. He had his sword and one other man. | "In Italy, he took forty-two German prisoners. He had his sword and one other man." (take 1) |
| n10 | In 1944, on the island of Brač, his attack went wrong. He ended up almost alone on the hilltop. | In nineteen forty-four, on the island of Brač, his attack went wrong. He ended up almost alone on the hilltop. | "In nineteen forty-four, on the island of Brač, his attack went wrong. He ended up almost alone on the hilltop." (take 0) |

- **Which takes:** each was chosen for a clear stop between its two sentences. All fit their old slots, so the timeline's starts are unchanged:
  - n4: 8.75-13.85 s
  - n5: 14.49-18.45 s
  - n8: 23.33-28.33 s
  - n10: 30.81-37.49 s (n11 starts at 37.61)
- **The old takes:** kept in `engine/voice/mad-jack/n4-v9`, n5-v9, n8-v9 and n10-v9.
- **On screen:** the captions still show 1940, 1941, 42, 1944 and Brač.
- **Brač:** with a prompt naming the island, medium.en writes "Brač". Earlier, small.en heard "Braj". I cannot judge the sound itself.
- **Credits:** pre-count (81 + 69 + 81 + 110) × 3 = 1,023. Balance before: used 10,114 of 40,000 (29,886 left). After: used 10,522 (**29,478 left**; 408 billed).
- **The mix** again: -14.5 LUFS, peak -4.1 dB.

## framemd5 against v9
`granskning/mad-jack/framemd5-v9b-mot-v9.txt`:
- **The picture changed in the decision's shots:** 7, 12, 14, 18 and 19.
- **Elsewhere only the captions moved,** in their band, because the new lines' words fall on new times: shots 6, 8, 9, 10, 15 and 17.
- **Frame 658,** counted under shot 13, is shot 12's last frame.
- **Every other frame:** bit-identical or encoder noise.

## The checks
- **First fresh agent on every frame of shots 7, 12, 14, 18 and 19:** shots 14 and 18 CLEAN; shot 19 clean on the blocking classes.
  - s7: the arrow popping in mid-air.
  - s12: the hilt at his jaw; the blowpipe on his chin for a frame; the blade off the left edge.
- **Fixed, then fresh agents on shots 7 and 12 twice.** Shot 7 became CLEAN: the tail on the string, no pop, stuck, no face crossing.
  - Shot 12 still had the hilt in his jaw, a fast blowpipe swing, a hand drawn in front of the bag, and the blade mid-swing at the edge. Hence its own draw (above).
- **The last fresh agent on shots 7 and 12:** see the next section.

- **More rounds on shots 7 and 12, each with a fresh agent:**
  - s12: the hilt in his jaw and the blade off the edge, fixed by its own flatter draw; a hand vanishing behind the bag (now always drawn); the blowpipe now leaves his mouth over six frames with his lips pursed.
  - s7:
    - the arrow popping in at the string, now growing out of it over three frames;
    - the bow moving before the release;
    - the bird popping in, now growing out of the burst;
    - the shaft vanishing once stuck: a broken clipping path, now hiding only the head;
    - the leaves starting full size, now starting small at the arrow's point.
- **The last fresh agent on s12:** CLEAN.
  - Both hands visible in every frame, no jump over about 50 px.
  - The hilt stops 25-50 px below his chin and left of his face.
  - The blade inside the frame.
  - The blowpipe touches his chin outline by 5-13 px for one frame while it leaves his mouth with his lips still pursed (borderline, as the agent wrote: not blocking).

## The last check (shot 7)
A fresh agent checked all 51 frames: **CLEAN.**
- **The arrow:** it grows out of the string over three frames (30, 91, then 132 px), then its head moves 15-35 px a frame.
- **The leaves:** they start as a 15 px blob at the arrow's point.
- **The bird:** it comes out of the burst at 38 px and grows.
- **The string:** it vibrates only after the release.
- **The stuck arrow:** its shaft and fletching stay to the end.
- **Face, edges, limbs:** nothing over his face, nothing cut, no limb faults.
- **Soft notes:** the stuck arrow is faint on a phone; his face switches from frown to grin in one frame.

## Soft points
- **s12:** the blowpipe's one frame at his chin while it leaves his mouth. At the end the sword is held across his chest at shoulder height, its blade down, rather than at his hip.
- **s12's scabbard:** it hangs flatter in this shot only, a small change across the cut from shot 10.
- **s7:**
  - the arrow leaves an undrawn bow (the decision: held up, not drawn);
  - the stuck arrow is small at phone size;
  - the hedge is a plain green band.
