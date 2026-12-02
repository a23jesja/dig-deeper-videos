# The 1904 Olympic marathon (manus-v4 section 6, the dogs cut; shot list approved 2 Dec): every line, three takes, its voice file; a pause between lines (ElevenLabs gives 429 back to back). Run from engine/.
import json, os, subprocess, sys, time
D = "voice/marathon-1904"; L = json.load(open(os.path.join(D, "lines.json"), encoding="utf8"))
assert 3 * sum(len(t) for _, _, t in L) == 1875, "pre-count changed"      # (manus-v4 1,839; line 2 "1904" as words adds 36)
for i, vf, text in L:
    if os.path.exists(os.path.join(D, i, "pick.json")): print(i, "done already", flush=True); continue
    r = subprocess.run([sys.executable, "voice/el_line.py", os.path.join(D, i), text, str(3 * len(text))], env={**os.environ, "VOICE_FILE": vf}, stdin=subprocess.DEVNULL, timeout=600)
    if r.returncode: print(i, "FAILED", flush=True); sys.exit(1)
    time.sleep(25)
print("all done", flush=True)
