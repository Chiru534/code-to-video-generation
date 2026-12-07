import React from "react";
import { PhoneHeatScene } from "./PhoneHeatScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <PhoneHeatScene kind="hook" />,
  s02: <PhoneHeatScene kind="energy" />,
  s03: <PhoneHeatScene kind="joule" />,
  s04: <PhoneHeatScene kind="nofan" />,
  s05: <PhoneHeatScene kind="study" />,
  s06: <PhoneHeatScene kind="budget" />,
  s07: <PhoneHeatScene kind="signal" />,
  s08: <PhoneHeatScene kind="retry" />,
  s09: <PhoneHeatScene kind="background" />,
  s10: <PhoneHeatScene kind="charging" />,
  s11: <PhoneHeatScene kind="stack" />,
  s12: <PhoneHeatScene kind="levels" />,
  s13: <PhoneHeatScene kind="headroom" />,
  s14: <PhoneHeatScene kind="shed" />,
  s15: <PhoneHeatScene kind="act" />,
  s16: <PhoneHeatScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
