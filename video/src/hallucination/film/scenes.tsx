import React from "react";
import { HallucinationScene } from "./HallucinationScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <HallucinationScene kind="hook" />,
  s02: <HallucinationScene kind="birthday" />,
  s03: <HallucinationScene kind="paper" />,
  s04: <HallucinationScene kind="spelling" />,
  s05: <HallucinationScene kind="norule" />,
  s06: <HallucinationScene kind="turing" />,
  s07: <HallucinationScene kind="floor" />,
  s08: <HallucinationScene kind="idk" />,
  s09: <HallucinationScene kind="exam" />,
  s10: <HallucinationScene kind="guess" />,
  s11: <HallucinationScene kind="accuracy" />,
  s12: <HallucinationScene kind="errors" />,
  s13: <HallucinationScene kind="penalty" />,
  s14: <HallucinationScene kind="safeguard" />,
  s15: <HallucinationScene kind="limits" />,
  s16: <HallucinationScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
