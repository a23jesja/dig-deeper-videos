# Batch 3 Short 1 (the Defenestration of Prague 1618): every line, three takes, its voice file (George narrates, Will the young noble, Daniel the older noble);
# a pause between lines (ElevenLabs gives 429 back to back). Lines 4 and 9 as the reviewer's decision changed them. Run from engine/.
import json, os, subprocess, sys, time
D = "voice/prague-1618"; L = json.load(open(os.path.join(D, "lines.json"), encoding="utf8"))
assert 3 * sum(len(t) for _, _, t in L) == 1788, "pre-count changed"      # (the decision's pre-count of 2 Dec: 596 characters x 3 takes)
for i, vf, text in L:
    if os.path.exists(os.path.join(D, i, "pick.json")): print(i, "done already", flush=True); continue
    r = subprocess.run([sys.executable, "voice/el_line.py", os.path.join(D, i), text, str(3 * len(text))], env={**os.environ, "VOICE_FILE": vf}, stdin=subprocess.DEVNULL, timeout=600)
    if r.returncode: print(i, "FAILED", flush=True); sys.exit(1)
    time.sleep(25)
print("all done", flush=True)
