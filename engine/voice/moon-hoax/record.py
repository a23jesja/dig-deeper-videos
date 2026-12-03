# Batch 3 Short 5 (the Great Moon Hoax): every line, three takes, its voice file (George narrates, Will the newsboy, Daniel the old reader);
# a pause between lines (ElevenLabs gives 429 back to back). Line 13 as the reviewer's decision changed it (two short sentences). Run from engine/.
import json, os, subprocess, sys, time
D = "voice/moon-hoax"; L = json.load(open(os.path.join(D, "lines.json"), encoding="utf8"))
assert 3 * sum(len(t) for _, _, t in L) == 2067, "pre-count changed"      # (the script's pre-count, approved 2 Dec: 689 characters x 3 takes)
for i, vf, text in L:
    if os.path.exists(os.path.join(D, i, "pick.json")): print(i, "done already", flush=True); continue
    r = subprocess.run([sys.executable, "voice/el_line.py", os.path.join(D, i), text, str(3 * len(text))], env={**os.environ, "VOICE_FILE": vf}, stdin=subprocess.DEVNULL, timeout=600)
    if r.returncode: print(i, "FAILED", flush=True); sys.exit(1)
    time.sleep(25)
print("all done", flush=True)
