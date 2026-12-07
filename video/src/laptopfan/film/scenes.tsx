import React from "react";
import { LaptopFanScene } from "./LaptopFanScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <LaptopFanScene kind="title" />,
  s02: <LaptopFanScene kind="belief" />,
  s03: <LaptopFanScene kind="origin" />,
  s04: <LaptopFanScene kind="methods" />,
  s05: <LaptopFanScene kind="modes" />,
  s06: <LaptopFanScene kind="maker" />,
  s07: <LaptopFanScene kind="loop" />,
  s08: <LaptopFanScene kind="curve" />,
  s09: <LaptopFanScene kind="hottest" />,
  s10: <LaptopFanScene kind="burst" />,
  s11: <LaptopFanScene kind="hyst" />,
  s12: <LaptopFanScene kind="chores" />,
  s13: <LaptopFanScene kind="air" />,
  s14: <LaptopFanScene kind="noise" />,
  s15: <LaptopFanScene kind="checks" />,
  s16: <LaptopFanScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
