import React from "react";
import { BitNetScene } from "./BitNetScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <BitNetScene kind="hook" />,
  s02: <BitNetScene kind="weights" />,
  s03: <BitNetScene kind="bits" />,
  s04: <BitNetScene kind="zero" />,
  s05: <BitNetScene kind="bitlinear" />,
  s06: <BitNetScene kind="addonly" />,
  s07: <BitNetScene kind="fromscratch" />,
  s08: <BitNetScene kind="match" />,
  s09: <BitNetScene kind="scale" />,
  s10: <BitNetScene kind="equiv" />,
  s11: <BitNetScene kind="proof" />,
  s12: <BitNetScene kind="efficiency" />,
  s13: <BitNetScene kind="quality" />,
  s14: <BitNetScene kind="versusInt4" />,
  s15: <BitNetScene kind="cpp" />,
  s16: <BitNetScene kind="laptop" />,
  s17: <BitNetScene kind="arithmetic" />,
  s18: <BitNetScene kind="caveatRounded" />,
  s19: <BitNetScene kind="caveatHardware" />,
  s20: <BitNetScene kind="caveatClass" />,
  s21: <BitNetScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
