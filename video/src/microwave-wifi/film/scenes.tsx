import React from "react";
import { MicrowaveWifiScene } from "./MicrowaveWifiScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <MicrowaveWifiScene kind="hook" />,
  s02: <MicrowaveWifiScene kind="magnetron" />,
  s03: <MicrowaveWifiScene kind="ism" />,
  s04: <MicrowaveWifiScene kind="band" />,
  s05: <MicrowaveWifiScene kind="cage" />,
  s06: <MicrowaveWifiScene kind="leak" />,
  s07: <MicrowaveWifiScene kind="loud" />,
  s08: <MicrowaveWifiScene kind="deaf" />,
  s09: <MicrowaveWifiScene kind="smear" />,
  s10: <MicrowaveWifiScene kind="fiveg" />,
  s11: <MicrowaveWifiScene kind="tips" />,
  s12: <MicrowaveWifiScene kind="water" />,
  s13: <MicrowaveWifiScene kind="backwards" />,
  s14: <MicrowaveWifiScene kind="close" />,
  s15: <MicrowaveWifiScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
