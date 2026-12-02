# The sound of Alcatraz 1962 in the Emu look (built from audio/eiffel_emu_audio.py, which stays as it is): the twelve George takes of 22 Nov
# (voice/alcatraz) on the approved line starts (voice/alcatraz/timeline-emu.json, each take trimmed by spans.json as the first film did); our
# own sounds on the frames where their causes happen in src/videos/alcatrazEmu/film.tsx. Made here: the homemade drill's whine (s8, a pulse at
# each hole), the alarm (two clean tones taking turns, s18, fading under s19) and the patrol boat's engine (s20). From craft_sfx: the torch's
# click (tap), the cardboard grille pressed home (paper, tap), the spoon's scrape (scratch), the panel falling flat (thunk), the raincoat
# snapped open (flap), the seam pressed (tap), the ventilator's cover lifted and set down (scratch, thunk), hands sliding down the pipe
# (scratch), the raft pushed off (splash, small), the blanket dragged off (whoosh), the note pinned (paper, tap); beds: wind on the roof, the
# sea at the shore and on the bay. No footsteps, no scuffs, no creaks: the guard's walk and the three on the roof are silent. The "roman" piece
# under the voice. Voices at -16 LUFS, the whole at -14 LUFS, true peak under -1 dB.
#   python audio/alcatraz_emu_audio.py      (from engine/)
import json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "lib"))
import craft_sfx as fx  # noqa: E402
import film_music  # noqa: E402
from dsp import SR, ns, dbg, integrated, true_peak, write_wav, st  # noqa: E402

FPS = 30
TLJ = json.load(open("voice/alcatraz/timeline-emu.json", encoding="utf8")); TL = TLJ["voices"]; DUR = TLJ["end"]
SPANS = json.load(open("voice/alcatraz/spans.json", encoding="utf8")); LINES = json.load(open("voice/alcatraz/lines.json", encoding="utf8"))

def decode(f):
    return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", f, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
def take(i):      # (the first film's trimming: from just before the take's first sound to a little after its last)
    p = json.load(open(f"voice/alcatraz/s{i:02d}/pick.json", encoding="utf8")); a = decode(f"voice/alcatraz/s{i:02d}/take{p['take']}.mp3")
    sp = SPANS[i - 1]; a0 = max(0, int((sp["on"] - 0.004) * SR)); a1 = min(len(a), int((sp["off"] + 0.12) * SR)); a = a[a0:a1].copy()
    fi = min(len(a), int(0.01 * SR)); a[:fi] *= np.linspace(0, 1, fi); fo = min(len(a), int(0.06 * SR)); a[-fo:] *= np.linspace(1, 0, fo); return a

def lowpass(x, k):
    return np.convolve(x, np.ones(k) / k, mode="same")
def drill(dur=1.0, touches=(0.11, 0.33, 0.55, 0.77)):
    """a small electric motor: a steady whine (a tone with its harmonics and a little flutter), pressing harder (lower, louder) at each touch"""
    n = ns(dur); tt = np.arange(n) / SR; load = np.zeros(n)
    for a in touches: load += np.exp(-((tt - a) / 0.035) ** 2)
    f = 310.0 * (1 - 0.12 * load) * (1 + 0.006 * np.sin(2 * np.pi * 37 * tt)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(np.sin(k * ph) / k ** 1.2 for k in range(1, 9)) * (0.5 + 0.5 * load)
    r = np.random.default_rng(8); y = y + 0.25 * lowpass(r.standard_normal(n), 6) * load
    env = np.minimum(1, tt / 0.05) * np.minimum(1, (dur - tt) / 0.08); return np.tanh(0.8 * y) * env * 0.4
def siren(dur):
    """the alarm: two clean tones taking turns (640 and 860 Hz, 0.32 s each), soft edges, a little vibrato; fading over its last second"""
    n = ns(dur); t = np.arange(n) / SR; sw = (np.floor(t / 0.32) % 2); f = np.where(sw > 0, 860.0, 640.0) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = 0.6 * np.sin(ph) + 0.2 * np.sin(2 * ph)
    edge = np.minimum(1, np.minimum(t / 0.04, (dur - t) / 1.0)); return x * np.clip(edge, 0, 1) * 0.5
def boat(dur, seed=5):
    """the patrol boat's engine across the water: low firing pulses at a steady rate, soft"""
    n = ns(dur); r = np.random.default_rng(seed); y = np.zeros(n); t = 0.0
    while t < dur:
        i0 = ns(t); m = ns(0.06); tt = np.arange(m) / SR; f = 70 + 6 * r.standard_normal()
        p = (np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.02) + 0.3 * lowpass(r.standard_normal(m), 12) * np.exp(-tt / 0.012)) * (0.8 + 0.4 * r.random())
        y[i0:i0 + m] += p[: max(0, n - i0)]; t += 1.0 / 11.0 * (0.92 + 0.16 * r.random())
    y = np.tanh(1.3 * y) * 0.5; fo = ns(0.15); y[:fo] *= np.linspace(0, 1, fo); y[-fo:] *= np.linspace(1, 0, fo); return y
# (start s, the made sound, gain dB) on the frames of their causes in film.tsx
MADE = [(10.0, lambda: drill(1.0), -2),                  # s8 the drill: its bit touches at each new hole
        (24.15, lambda: siren(1.75), -4),                # s18 the alarm from the lamp's first flash, fading under s19
        (25.9, lambda: boat(1.31), -9)]                  # s20 the patrol boat crossing
CUES = [("tap", 0.0, 0.6, 0.2),                                                          # s1 the torch (frame 1), its beam landing on the pillow
        ("paper", 6.1, 0.5, 0.1), ("tap", 6.42, 0.45, 0.1),                              # s5 the cardboard grille slid in and pressed home
        ("scratch", 8.55, 0.6, 0.15, 0.6), ("scratch", 9.2, 0.6, 0.15, 0.6),             # s7 the spoon scraping round the grille
        ("thunk", 11.28, 0.7, 0.0),                                                      # s9 the panel falls flat on the corridor's floor
        ("flap", 12.9, 0.6, 0.2),                                                        # s10 the raincoat snapped open
        ("tap", 13.64, 0.4, 0.15), ("tap", 14.17, 0.4, 0.15), ("tap", 14.67, 0.4, 0.15),   # s11 the seam pressed down, three times (the hands land at 0.24, 0.77, 1.27 s into the shot)
        ("scratch", 15.18, 0.4, 0.0, 0.3), ("thunk", 15.78, 0.5, 0.2),                   # s12 the ventilator's cover lifted; set down on the roof
        ("scratch", 18.13, 0.3, 0.2, 0.15), ("scratch", 18.3, 0.3, -0.2, 0.15), ("scratch", 18.47, 0.3, 0.2, 0.15), ("scratch", 18.64, 0.3, -0.2, 0.15), ("scratch", 18.81, 0.3, 0.2, 0.15), ("scratch", 18.98, 0.3, -0.2, 0.15), ("scratch", 19.15, 0.3, 0.2, 0.15), ("scratch", 19.32, 0.3, -0.2, 0.15),      # s14 each hand sliding down the pipe in turn (right, left, ...: eight slides)
        ("splash", 19.9, 0.3, -0.2),                                                     # s15 the raft pushed off (small)
        ("whoosh", 23.15, 0.5, -0.1, 0.4),                                               # s17 the blanket dragged off the bed
        ("paper", 27.3, 0.4, 0.1), ("tap", 27.6, 0.5, 0.1)]                              # s21 the note laid on the board; its pin pressed in
BEDS = [("sea", 4.70, 5.99, 0.5), ("wind", 15.13, 18.13, 0.4), ("lap", 19.50, 20.76, 0.7), ("sea", 20.76, 22.65, 0.55), ("lap", 25.0, 25.9, 0.5), ("sea", 25.9, 27.21, 0.5)]

def main():
    N = ns(DUR + 0.3); voice = np.zeros(N); placed = []
    for i, v in enumerate(TL, 1):
        a = take(i); i0 = int(v["start"] * SR); voice[i0:i0 + len(a)] += a[: max(0, N - i0)]
        placed.append({"who": "narrator", "take": v["id"], "text": LINES[i - 1].strip(), "start": round(v["start"], 3), "end": round(v["start"] + len(a) / SR, 3)})
    for a, b in zip(placed, placed[1:]):
        if b["start"] < a["end"] - 0.02: raise SystemExit(f"voices overlap: {a} / {b}")
    voice = voice * dbg(-16 - integrated(st(voice)))
    spec = {"fps": FPS, "frames": int(DUR * FPS), "seed": 1962, "cues": [dict({"k": c[0], "f": int(round(c[1] * FPS)), "g": c[2], "p": c[3]}, **({"dur": c[4]} if len(c) > 4 else {})) for c in CUES],
            "beds": [{"k": k, "f0": int(a * FPS), "f1": int(b * FPS), "g": g} for k, a, b, g in BEDS]}
    for c in spec["cues"] + spec["beds"]:
        if c["k"] in ("step", "scuff", "creak"): raise SystemExit("no footsteps, scuffs or creaks")
    bus = fx.effects(spec)[:, :N]
    if bus.shape[1] < N: bus = np.pad(bus, ((0, 0), (0, N - bus.shape[1])))
    made = np.zeros(N); made_list = []
    for t0, mk, gdb in MADE:
        y = mk() * dbg(gdb); i0 = ns(t0); made[i0:i0 + len(y)] += y[: max(0, N - i0)]; made_list.append({"start": t0, "len": round(len(y) / SR, 2), "gain_db": gdb})
    lines = [{"a": p["start"], "b": p["end"]} for p in placed]
    m = film_music.music("roman", DUR, lines)[:, :N]
    if m.shape[1] < N: m = np.pad(m, ((0, 0), (0, N - m.shape[1])))
    mg = dbg(-16 - integrated(m) - 19)
    eng = st(made) * dbg(-16 - integrated(st(made)) - 6)
    x = bus * dbg(-11) + m * mg + eng + st(voice)
    for _ in range(3):
        cur = integrated(x); x = x * (dbg(min(-14 - cur, 12)) if np.isfinite(cur) else 1.0); x = np.tanh(x / 0.82) * 0.82
    tp = true_peak(x); x = x * (dbg(-1 - tp) if tp > -1 else 1.0)
    mix = x[:, : ns(DUR)]
    mix[:, -ns(0.08):] *= np.linspace(1, 0, ns(0.08))      # (the last frames fall silent: the loop meets frame 1's first sound)
    os.makedirs("public/craft", exist_ok=True); out = "public/craft/alcatraz-emu.wav"; write_wav(out, mix); os.makedirs("out/a6", exist_ok=True)
    json.dump({"voices": placed, "cues": spec["cues"], "beds": spec["beds"], "made": made_list, "lufs": round(float(integrated(mix)), 1), "true_peak": round(float(true_peak(mix)), 1)}, open("out/a6/sounds.json", "w"), indent=1)
    print(out, "LUFS", round(float(integrated(mix)), 1), "peak", round(float(true_peak(mix)), 1))

if __name__ == "__main__":
    main()
