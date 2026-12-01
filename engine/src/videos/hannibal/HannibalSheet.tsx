// Hannibal: the decision's two sheets at phone size, before any film (granskning/manus-batch-2/06-hannibal-beslut.md).
//  Top: our own war elephant (elephant.ts): standing, the trunk raised and curled up while it trumpets (mouth open, ear out), down again;
//       then the head swinging up and down. It must read as an elephant at phone size: tusks, ears, trunk.
//  Bottom: the march with the legs hidden (no walking rig): three soldiers and an elephant glide along behind a rock ridge, their bodies
//       bobbing a little with each step (2-4 px), every figure clipped at the ridge's top edge so no foot is ever seen.
//       ONE PLANTED FAULT (the sweep must catch it): from 3.0 to 3.7 s the second soldier's foot shows below the ridge's edge, sliding.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Pen, bodyFront, type Outfit } from "../emu/toon";
import { elephant } from "./elephant";

export const HANNIBAL_SHEET_S = 6;
const SOLDIER = (i: number): Outfit => ({ jacket: ["#b0885a", "#a07a50", "#b89464"][i % 3], pants: "#e2b48c", boots: "#5a3e26", hat: "helmet", cap: ["#b8893a", "#a87a30", "#c09040"][i % 3], build: "adult", skin: ["#d8a27a", "#c89068", "#e0b088"][i % 3] });
const RIDGE = (x: number) => 1500 + 18 * Math.sin(x / 140) + 10 * Math.sin(x / 47);      // (the ridge's top edge in the picture)

export const HannibalSheet: React.FC = () => {
  const t = useCurrentFrame() / 30;
  return <AbsoluteFill style={{ background: "#9fb6cf" }}>
    <AbsoluteFill><canvas width={1080} height={1920} ref={(cv) => { if (!cv) return; const g = cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
      // ---- top: the elephant ----
      g.fillStyle = "#eef2f6"; g.fillRect(0, 780, 1080, 140); g.fillStyle = "#1b1420"; g.font = "900 44px Arial"; g.fillText(t < 3 ? "trunk raise / trumpet" : "head swing", 40, 80);
      const tr = t < 3 ? Math.sin(Math.PI * Math.min(1, t / 3)) : 0, hd = t >= 3 ? 12 * Math.sin((t - 3) * 2.2) : 0;
      g.save(); g.translate(470, 800); g.scale(1.45, 1.45); elephant(g, { trunk: tr, head: hd + 8 * tr, ear: tr * (0.6 + 0.4 * Math.sin(t * 9)), mouth: tr > 0.7 ? (tr - 0.7) / 0.3 : 0 }); g.restore();
      // ---- bottom: the march behind the ridge, legs hidden ----
      g.fillStyle = "#1b1420"; g.fillText("march behind the ridge (legs hidden)", 40, 1000);
      const clipAbove = (extra = 0) => { g.beginPath(); g.moveTo(0, 0); g.lineTo(1080, 0); for (let x = 1080; x >= 0; x -= 20) g.lineTo(x, RIDGE(x) + extra); g.closePath(); g.clip(); };
      const xs = [ -200, 60, 320 ].map((x0) => x0 + 140 * t), step = (x: number) => 3 * Math.abs(Math.sin(x / 28));      // (the bob: 3 px at each step)
      xs.forEach((x, i) => { const foot = RIDGE(x) + 150, y = foot - step(x + i * 40), k = 0.52;
        g.save(); clipAbove(); g.translate(x, y); g.scale(k, k); g.translate(-300, -985); bodyFront(new Pen(g), SOLDIER(i), { mode: "stand", light: 2.3, facing: 1, seed: 70 + i, expr: "stern" }); g.restore();
        if (i === 1 && t >= 3.0 && t < 3.7) { g.save(); g.translate(x, y); g.scale(k, k); g.translate(-300, -985); g.fillStyle = "#5a3e26"; g.strokeStyle = "#1b1420"; g.lineWidth = 9; g.beginPath(); g.ellipse(330, 975, 46, 18, 0, 0, 2 * Math.PI); g.fill(); g.stroke(); g.restore(); }      // (THE PLANTED FAULT: a foot below the edge, sliding)
      });
      { const x = 760 + 90 * t - (t > 4 ? 0 : 0), y = RIDGE(x) + 95 - 3 * Math.abs(Math.sin(t * 4.2)); g.save(); clipAbove(); g.translate(x, y); g.scale(0.95, 0.95); elephant(g, { walk: t * 0.7, head: 3 * Math.sin(t * 4.2) }); g.restore(); }
      g.fillStyle = "#7a6650"; g.strokeStyle = "#1b1420"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 20) g.lineTo(x, RIDGE(x)); g.lineTo(1080, 1920); g.closePath(); g.fill(); g.stroke();      // (the ridge in front)
      g.fillStyle = "#e8eef4"; for (let x = 0; x <= 1080; x += 20) { g.beginPath(); g.ellipse(x, RIDGE(x) + 6, 16, 6, 0, 0, Math.PI); g.fill(); }      // (snow on its top)
    }} /></AbsoluteFill>
  </AbsoluteFill>; };
