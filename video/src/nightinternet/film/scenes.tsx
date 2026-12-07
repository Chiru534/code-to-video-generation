import React from "react";
import { NightScene } from "./NightScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <NightScene kind="title" />,
  s02: <NightScene kind="road" />,
  s03: <NightScene kind="erlang" />,
  s04: <NightScene kind="pon" />,
  s05: <NightScene kind="sum" />,
  s06: <NightScene kind="toy" />,
  s07: <NightScene kind="cable" />,
  s08: <NightScene kind="cell" />,
  s09: <NightScene kind="ofcom" />,
  s10: <NightScene kind="tech" />,
  s11: <NightScene kind="fcc" />,
  s12: <NightScene kind="reveal" />,
  s13: <NightScene kind="test" />,
  s14: <NightScene kind="read" />,
  s15: <NightScene kind="queue" />,
  s16: <NightScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
