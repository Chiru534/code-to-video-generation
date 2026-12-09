import React from "react";
import { BatteryPercentScene } from "./BatteryPercentScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <BatteryPercentScene kind="hook" />,
  s02: <BatteryPercentScene kind="cell" />,
  s03: <BatteryPercentScene kind="curve" />,
  s04: <BatteryPercentScene kind="flat" />,
  s05: <BatteryPercentScene kind="gauge" />,
  s06: <BatteryPercentScene kind="drift" />,
  s07: <BatteryPercentScene kind="sag" />,
  s08: <BatteryPercentScene kind="cutoff" />,
  s09: <BatteryPercentScene kind="smoothing" />,
  s10: <BatteryPercentScene kind="full" />,
  s11: <BatteryPercentScene kind="cold" />,
  s12: <BatteryPercentScene kind="health" />,
  s13: <BatteryPercentScene kind="model" />,
  s14: <BatteryPercentScene kind="advice" />,
  s15: <BatteryPercentScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
