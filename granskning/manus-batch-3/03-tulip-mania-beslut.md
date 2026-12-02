# Batch 3, Short 3: Tulip mania 1637, script STOPP (b686692 on claude/emu-short-cloud), decision (2 Dec)

**GODKÄND with one text change and one picture change.** The picture change is larger: the second half needs faces. It can be recorded once line 14 is changed. The new pre-count is 2 100 characters.

## The Smithsonian quotes, checked from this PC
- smithsonianmag.com answers plain curl with 403. I did not bypass it.
- I read the Internet Archive's copies with plain curl, as with the FBI page for Alcatraz:
  - SMB: copy of 5 Jan 2025;
  - SMA: copy of 17 Dec 2024.
- Every Smithsonian quote the script uses for lines 1, 3, 4, 8, 9, 11, 12, 13, 14 and 15 is in those copies, word for word. That includes:
  - "I couldn’t find anybody that went bankrupt";
  - "weren’t that many people involved";
  - "defaulted on their agreement";
  - "dug into the archives";
  - "infected by a virus spread by aphids";
  - "finest homes";
  - "fashionable Amsterdam";
  - Mackay's "1841 work".
- **English Heritage** (curl 200): "a virus made particular tulip bulbs more vibrant" and "more than ten times the amount they had been selling for a month before" are there.
- **The verdict:** every [SOURCE] line has two publishers.

## One text change
**Line 14:** "She found few traders. And little damage." (41 characters)
- The draft said "Few people were involved. The damage was small." as a plain fact. It is Goldgar's finding (SMB, HCT), and History.com's other article (HCB) says "the economy sank into a minor depression". A disputed fact is said as a claim, so it goes in her mouth.
- Sources:
  - HCT: "I only identified about 350 people who were involved in the trade" and "far more contained and manageable".
  - SMB: "There weren’t that many people involved and the economic repercussions were pretty minor".

**Pre-count after the change:**
- George: 642 x 3 = 1 926
- Daniel: 75
- Will: 99
- **Sum: 2 100.** Count again before the call.

## One picture change: faces in the second half
- **The problem:** from shot 12 to shot 16 (about 32-47 s), no face acts for about 15 s. Before that, shots 7-9 are also object-only. "Boring is a fail": people with faces must act at every step, and no stretch without an acting face should run over about 2.2 s.
- **The fix (the builder may choose the details):**
  - **Shot 9:** the slate crashes in the tavern, and two traders' faces react. They step back (H s10) with their mouths open.
  - **Shot 12:** a Victorian reader at the desk opens the 1841 book and his brows shoot up at the woodcut. He is generic and never named as Mackay.
  - **Shots 13-14, the archive:** hands only, at most 2 s per insert. They are Goldgar's work, and she is a living person who is never drawn.
    - Between the ticks, cut to the 1637 people carrying on: the young trader shrugs and pockets a bulb, and the old merchant waters his one tulip. That shows "not a single person who went bankrupt".
  - **Shot 15:** a medium two-shot at the fish stall. The young trader and the old merchant buy fish, a coin changes hands on the counter, and the ships unload behind them.
  - **Shot 16:** the book slams shut in at most 1.5 s.
- **Frame 1** (the scale, the bulb and the house dropping) may stay objects-only, since the gag is strong. If a face can be put behind the scale, the young trader's grin is better.

## Checked and met
- **The [OWN] lines:** there are three (6, 10, 16). None carries a fact.
- **The twist is fair:**
  - Mackay's 1841 claim is said as a book's claim.
  - Goldgar's answer is said as hers.
  - "The crash was real. The great ruin was mostly a story." has HCT ("more fiction than fact") and SMB.
- **No sums in the voice.** The prices disagree, so the voice has none, and the house comparison has three sources.
- **Numbers are words.** The hook is six words, the voice starts on frame 1, and the loop "Still. A house. For a flower." returns to the scale.
- **Rig fit:**
  - Every shot cites an approved film. Nobody walks, runs or sits.
  - The new parts are objects only: the opening bud (sheet first), the scale and the aphids.
  - The things that were struck stay struck: hats in the air, digging, tearing, the canal, and drawing Goldgar.
- **Characters:**
  - each is distinct;
  - the beards have no moustache;
  - Sir is not in it.

## Notes for the build (not a new STOPP)
- **Shot 6:** the bulb is held up at shoulder height to one side, at least 1.0 head radius from the mouth, and never in front of the face.
- **Shot 10:** the door shuts in front of the seller. It never passes through his arm or the contract, and his hand is drawn back before the door reaches it.
- **Shot 11:** the pot stays at chest height, and he never sniffs it.
- **Shot 3:** the opening bud gets a sheet at phone size before the film.
- **The title** goes through title.py. The description says the scenes are dramatised and names Anne Goldgar's book and Charles Mackay (1841).
- **The file** is on the cloud's branch only. The builder brings `granskning/manus-batch-3/03-tulip-mania.md` from b686692 onto main, with this decision beside it.

I cannot judge sound. Nothing is published without Jesper's own yes.
