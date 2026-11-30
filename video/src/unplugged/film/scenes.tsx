import React from "react";
import { UnpluggedScene } from "./UnpluggedScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <UnpluggedScene kind="hook" lines={["Your laptop isn't weaker on battery.", "It's rationing power."]} />,
  s02: <UnpluggedScene kind="assumption" />,
  s03: <UnpluggedScene kind="modes" />,
  s04: <UnpluggedScene kind="factory" />,
  s05: <UnpluggedScene kind="epp" />,
  s06: <UnpluggedScene kind="eppExample" />,
  s07: <UnpluggedScene kind="limits" />,
  s08: <UnpluggedScene kind="chip" />,
  s09: <UnpluggedScene kind="equation" />,
  s10: <UnpluggedScene kind="points" />,
  s11: <UnpluggedScene kind="curve" />,
  s12: <UnpluggedScene kind="gpu" />,
  s13: <UnpluggedScene kind="budget" />,
  s14: <UnpluggedScene kind="brownout" />,
  s15: <UnpluggedScene kind="apple" />,
  s16: <UnpluggedScene kind="end" lines={["It isn't broken.", "It's trading speed for hours."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
