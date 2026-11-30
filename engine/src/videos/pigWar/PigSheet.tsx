// The Pig War, the pig's sheet (the reviewer's decision, 30 Nov, point 6): the boar at the hook's fill, on grass, chewing a potato
// (frames 0-71, shot 1 and the loop), then shot 5's pose (frames 72-119, a cut between them): he looks up, cheeks stuffed, a potato leaf on
// his snout. Props: plant 0 (clean) or 1 (the potato drifts out of the mouth and floats, frames 30-50) or 9 (the measurer's own test: the
// pig drawn without its transform while the log keeps it); layer "full" (default) or "bg" (no pig: the reference for the pixel check).
// Each frame logs PIGLOG for the measurer (pigcheck.py), which also reads the rendered frames.
import React from "react";
import { AbsoluteFill, useCurrentFrame, getInputProps } from "remotion";
import { Pen } from "../emu/toon";
import { pig, LAST_PIG, GROUND } from "./pig";

type P2 = [number, number];
export const PIGSHEET_S = 4.0;
const W = 1080, H = 1920, K = 1.1, OX = -60, GY = 1300;
const toPic = (q: P2): P2 => [Math.round((OX + q[0] * K) * 10) / 10, Math.round((GY + (q[1] - GROUND) * K) * 10) / 10];
const sm = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

export const PigSheet: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30, ip = getInputProps() as { plant?: number; layer?: string }, plant = Number(ip.plant ?? 0), layer = ip.layer ?? "full";
  return <AbsoluteFill style={{ background: "#bcd6e6" }}><canvas width={W} height={H} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    const sky = g.createLinearGradient(0, 0, 0, GY); sky.addColorStop(0, "#9cc4e0"); sky.addColorStop(1, "#dcebf0"); g.fillStyle = sky; g.fillRect(0, 0, W, GY);
    g.fillStyle = "#6f9a4a"; g.fillRect(0, GY - 6, W, H - GY + 6); g.fillStyle = "#5d8a3c"; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = GY + 30 + ((i * 53) % 560); g.fillRect(x, y, 26, 6); }
    if (layer === "bg") return;
    const shot5 = f >= 72, u = (f - 72) / 30;
    const o = shot5 ? { chew: (t * 1.4) % 1, jawAmp: 0.15, lift: sm(u / 0.4), cheeks: 1, leaf: true, potato: false, blink: f >= 104 && f <= 107 ? 1 : 0 }
      : { chew: (t * 1.6) % 1, potato: true, blink: f >= 30 && f <= 33 ? 1 : 0, fault: plant === 1 && f >= 30 && f <= 50 ? 1 : 0 };
    g.save(); if (plant !== 9) { g.translate(OX, GY - GROUND * K); g.scale(K, K); }
    pig(new Pen(g), o); g.restore();
    const L = LAST_PIG;
    console.log("PIGLOG " + JSON.stringify({ f, ground: GY, hooves: L.hooves.map(toPic), potato: L.potato ? toPic(L.potato) : null, potR: L.potR * K, upperTip: toPic(L.upperTip), lowerTip: toPic(L.lowerTip), top: toPic([0, L.top])[1], eye: toPic(L.eye), shot5 }));
  }} /></AbsoluteFill>;
};
