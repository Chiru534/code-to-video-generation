import React from "react";
import { EarbudLagScene } from "./EarbudLagScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <EarbudLagScene kind="hook" />,
  s02: <EarbudLagScene kind="packets" />,
  s03: <EarbudLagScene kind="codec" />,
  s04: <EarbudLagScene kind="tradeoff" />,
  s05: <EarbudLagScene kind="jitter" />,
  s06: <EarbudLagScene kind="buffer" />,
  s07: <EarbudLagScene kind="retransmit" />,
  s08: <EarbudLagScene kind="budget" />,
  s09: <EarbudLagScene kind="sync" />,
  s10: <EarbudLagScene kind="gaming" />,
  s11: <EarbudLagScene kind="range" />,
  s12: <EarbudLagScene kind="interference" />,
  s13: <EarbudLagScene kind="design" />,
  s14: <EarbudLagScene kind="advice" />,
  s15: <EarbudLagScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
