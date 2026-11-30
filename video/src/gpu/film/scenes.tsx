import React from "react";
import { GpuScene } from "./GpuScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <GpuScene kind="hook" lines={["A GPU isn't a faster processor.", "It's one that never waits."]} />,
  s02: <GpuScene kind="clock" />,
  s03: <GpuScene kind="pixels" />,
  s04: <GpuScene kind="cpu" />,
  s05: <GpuScene kind="dies" />,
  s06: <GpuScene kind="origin" />,
  s07: <GpuScene kind="warp" />,
  s08: <GpuScene kind="sm" />,
  s09: <GpuScene kind="latency" />,
  s10: <GpuScene kind="switch" />,
  s11: <GpuScene kind="registers" />,
  s12: <GpuScene kind="diverge" />,
  s13: <GpuScene kind="split" />,
  s14: <GpuScene kind="alexnet" />,
  s15: <GpuScene kind="end" lines={["A GPU isn't a faster processor.", "It's one that never waits."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
