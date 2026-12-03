// The Toledo War (Emu look): this film's own entry (src/videos/toledoWar/index.ts registers it), so that its bundle holds no other film's
// code and no other session's half-written file can break its render. It is not listed in the shared src/Root.tsx: render it from its own entry.
import React from "react";
import { Composition } from "remotion";
import { ToledoFilm, TOLEDO_S } from "./film";
export const ToledoRoot: React.FC = () => <>
  <Composition id="ToledoFilm" component={ToledoFilm} durationInFrames={Math.round(TOLEDO_S * 30)} fps={30} width={1080} height={1920} defaultProps={{ muted: true }} />
</>;
