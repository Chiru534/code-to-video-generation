import React from "react";
import { FusionIgnitionScene } from "./FusionIgnitionScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <FusionIgnitionScene kind="hook" />,
  s02: <FusionIgnitionScene kind="fvf" />,
  s03: <FusionIgnitionScene kind="fuel" />,
  s04: <FusionIgnitionScene kind="machine" />,
  s05: <FusionIgnitionScene kind="numbers" />,
  s06: <FusionIgnitionScene kind="gainscope" />,
  s07: <FusionIgnitionScene kind="threegains" />,
  s08: <FusionIgnitionScene kind="caveats" />,
  s09: <FusionIgnitionScene kind="why" />,
  s10: <FusionIgnitionScene kind="repeats" />,
  s11: <FusionIgnitionScene kind="race" />,
  s12: <FusionIgnitionScene kind="gap" />,
  s13: <FusionIgnitionScene kind="verdict" />,
  s14: <FusionIgnitionScene kind="watch" />,
  s15: <FusionIgnitionScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
