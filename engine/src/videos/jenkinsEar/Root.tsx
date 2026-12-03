// The War of Jenkins' Ear (Emu look): this film's own entry (src/videos/jenkinsEar/index.ts registers it), so that its bundle holds no other
// film's code and no other session's half-written file can break its render. It is not listed in the shared src/Root.tsx: render it from its own entry.
import React from "react";
import { Composition } from "remotion";
import { JenkinsFilm, JENKINS_S } from "./film";
export const JenkinsRoot: React.FC = () => <>
  <Composition id="JenkinsFilm" component={JenkinsFilm} durationInFrames={Math.round(JENKINS_S * 30)} fps={30} width={1080} height={1920} defaultProps={{ muted: true }} />
</>;
