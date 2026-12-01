# Batch 2 Short 2 (the Ghost Army): every line, three takes, its voice file; a pause between lines (ElevenLabs gives 429 back to back). Run from engine/.
import json, os, subprocess, sys, time
D = "voice/ghost-army"; L = json.load(open(os.path.join(D, "lines.json"), encoding="utf8"))
assert 3 * sum(len(t) for _, _, t in L) in (2232, 2298), "pre-count changed"      # (2298: v12b, line 2 with its numbers as words)
for i, vf, text in L:
    if os.path.exists(os.path.join(D, i, "pick.json")): print(i, "done already", flush=True); continue
    r = subprocess.run([sys.executable, "voice/el_line.py", os.path.join(D, i), text, str(3 * len(text))], env={**os.environ, "VOICE_FILE": vf}, stdin=subprocess.DEVNULL, timeout=600)
    if r.returncode: print(i, "FAILED", flush=True); sys.exit(1)
    time.sleep(25)
print("all done", flush=True)
