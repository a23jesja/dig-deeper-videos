// The tulip mania (Emu look): this film's own entry (src/videos/tulipMania/index.ts registers it), so that its bundle holds no other film's
// code and no other session's half-written file can break its render.
import React from "react";
import { Composition } from "remotion";
import { TulipFilm, TULIP_S } from "./film";
export const TulipRoot: React.FC = () => <>
  <Composition id="TulipFilm" component={TulipFilm} durationInFrames={Math.round(TULIP_S * 30)} fps={30} width={1080} height={1920} defaultProps={{ muted: true }} />
</>;
