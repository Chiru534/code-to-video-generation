import React from "react";
import { ScreenSunlightScene } from "./ScreenSunlightScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <ScreenSunlightScene kind="hook" />,
  s02: <ScreenSunlightScene kind="eye" />,
  s03: <ScreenSunlightScene kind="lux" />,
  s04: <ScreenSunlightScene kind="nits" />,
  s05: <ScreenSunlightScene kind="contrast" />,
  s06: <ScreenSunlightScene kind="mirror" />,
  s07: <ScreenSunlightScene kind="black" />,
  s08: <ScreenSunlightScene kind="oled" />,
  s09: <ScreenSunlightScene kind="heat" />,
  s10: <ScreenSunlightScene kind="polar" />,
  s11: <ScreenSunlightScene kind="darkmode" />,
  s12: <ScreenSunlightScene kind="angle" />,
  s13: <ScreenSunlightScene kind="coatings" />,
  s14: <ScreenSunlightScene kind="advice" />,
  s15: <ScreenSunlightScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
