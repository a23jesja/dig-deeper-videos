# Batch 3 Short 6 (the Toledo War): every line, three takes, its voice file (George narrates, Daniel the arrested surveyor,
# Will the boy governor); a pause between lines (ElevenLabs gives 429 back to back). The whole narration as the reviewer's decision rewrote it
# (granskning/manus-batch-3/06-toledo-war-beslut.md). Run from engine/.
import json, os, subprocess, sys, time
D = "voice/toledo-war"; L = json.load(open(os.path.join(D, "lines.json"), encoding="utf8"))
G = sum(len(t) for _, vf, t in L if vf == "narrator.json"); P = sum(len(t) for _, vf, t in L if vf == "partner.json"); Y = sum(len(t) for _, vf, t in L if vf == "young.json")
print(f"pre-count: George {G} x 3 = {3 * G}, Daniel {P} x 3 = {3 * P}, Will {Y} x 3 = {3 * Y}, sum {3 * (G + P + Y)}", flush=True)
assert (G, P, Y) == (608, 26, 17) and 3 * (G + P + Y) == 1953, "pre-count changed"      # (the decision's pre-count, 2 Dec: 1 953 characters)
if "--count" in sys.argv: sys.exit(0)
for i, vf, text in L:
    if os.path.exists(os.path.join(D, i, "pick.json")): print(i, "done already", flush=True); continue
    r = subprocess.run([sys.executable, "voice/el_line.py", os.path.join(D, i), text, str(3 * len(text))], env={**os.environ, "VOICE_FILE": vf}, stdin=subprocess.DEVNULL, timeout=600)
    if r.returncode: print(i, "FAILED", flush=True); sys.exit(1)
    time.sleep(25)
print("all done", flush=True)
