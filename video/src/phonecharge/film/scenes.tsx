import React from "react";
import { PhoneChargeScene } from "./PhoneChargeScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <PhoneChargeScene kind="title" />,
  s02: <PhoneChargeScene kind="pump" />,
  s03: <PhoneChargeScene kind="ports" />,
  s04: <PhoneChargeScene kind="origin" />,
  s05: <PhoneChargeScene kind="handshake" />,
  s06: <PhoneChargeScene kind="ceiling" />,
  s07: <PhoneChargeScene kind="cable" />,
  s08: <PhoneChargeScene kind="pps" />,
  s09: <PhoneChargeScene kind="pixel" />,
  s10: <PhoneChargeScene kind="halves" />,
  s11: <PhoneChargeScene kind="cccv" />,
  s12: <PhoneChargeScene kind="heat" />,
  s13: <PhoneChargeScene kind="controller" />,
  s14: <PhoneChargeScene kind="fix" />,
  s15: <PhoneChargeScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
