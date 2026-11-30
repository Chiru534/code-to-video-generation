import React from "react";
import { OvernightScene } from "./OvernightScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <OvernightScene kind="hook" lines={["A locked phone is not asleep.", "It wakes up thousands of times a night."]} />,
  s02: <OvernightScene kind="assumption" />,
  s03: <OvernightScene kind="paging" />,
  s04: <OvernightScene kind="count" />,
  s05: <OvernightScene kind="push" />,
  s06: <OvernightScene kind="wakelock" />,
  s07: <OvernightScene kind="tail" />,
  s08: <OvernightScene kind="joules" />,
  s09: <OvernightScene kind="sum" />,
  s10: <OvernightScene kind="signal" />,
  s11: <OvernightScene kind="search" />,
  s12: <OvernightScene kind="doze" />,
  s13: <OvernightScene kind="batch" />,
  s14: <OvernightScene kind="myth" />,
  s15: <OvernightScene kind="fix" />,
  s16: <OvernightScene kind="end" lines={["It isn't asleep.", "It's staying reachable."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
