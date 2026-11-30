import React from "react";
import { LaptopBatteryScene } from "./LaptopBatteryScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <LaptopBatteryScene kind="hook" lines={["Using it isn't the only thing", "that ages your battery."]} />,
  s02: <LaptopBatteryScene kind="spec" />,
  s03: <LaptopBatteryScene kind="clocks" />,
  s04: <LaptopBatteryScene kind="shuttle" />,
  s05: <LaptopBatteryScene kind="full" />,
  s06: <LaptopBatteryScene kind="sei" />,
  s07: <LaptopBatteryScene kind="inventory" />,
  s08: <LaptopBatteryScene kind="heat" />,
  s09: <LaptopBatteryScene kind="study" />,
  s10: <LaptopBatteryScene kind="table" />,
  s11: <LaptopBatteryScene kind="desk" />,
  s12: <LaptopBatteryScene kind="makers" />,
  s13: <LaptopBatteryScene kind="helps" />,
  s14: <LaptopBatteryScene kind="end" lines={["It isn't only worn out by use.", "It's aged by how you leave it."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
