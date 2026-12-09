import React from "react";
import { SsdFullScene } from "./SsdFullScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <SsdFullScene kind="hook" />,
  s02: <SsdFullScene kind="nand" />,
  s03: <SsdFullScene kind="erase" />,
  s04: <SsdFullScene kind="amplify" />,
  s05: <SsdFullScene kind="wear" />,
  s06: <SsdFullScene kind="slc" />,
  s07: <SsdFullScene kind="shrink" />,
  s08: <SsdFullScene kind="gc" />,
  s09: <SsdFullScene kind="trim" />,
  s10: <SsdFullScene kind="spare" />,
  s11: <SsdFullScene kind="cliff" />,
  s12: <SsdFullScene kind="random" />,
  s13: <SsdFullScene kind="full" />,
  s14: <SsdFullScene kind="advice" />,
  s15: <SsdFullScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
