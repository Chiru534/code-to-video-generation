import React from "react";
import { AiMathScene } from "./AiMathScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <AiMathScene kind="hook" />,
  s02: <AiMathScene kind="olympiad" />,
  s03: <AiMathScene kind="tokens" />,
  s04: <AiMathScene kind="align" />,
  s05: <AiMathScene kind="study" />,
  s06: <AiMathScene kind="trace" />,
  s07: <AiMathScene kind="paths" />,
  s08: <AiMathScene kind="explain" />,
  s09: <AiMathScene kind="bag" />,
  s10: <AiMathScene kind="multiply" />,
  s11: <AiMathScene kind="steps" />,
  s12: <AiMathScene kind="tool" />,
  s13: <AiMathScene kind="pal" />,
  s14: <AiMathScene kind="verify" />,
  s15: <AiMathScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
