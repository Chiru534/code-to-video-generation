import React from "react";
import { CadScene } from "./CadScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <CadScene kind="hook" />,
  s02: <CadScene kind="belief" />,
  s03: <CadScene kind="origin" />,
  s04: <CadScene kind="crash" />,
  s05: <CadScene kind="chord" />,
  s06: <CadScene kind="bios" />,
  s07: <CadScene kind="audience" />,
  s08: <CadScene kind="nt" />,
  s09: <CadScene kind="fake" />,
  s10: <CadScene kind="sas" />,
  s11: <CadScene kind="desktop" />,
  s12: <CadScene kind="twist" />,
  s13: <CadScene kind="gates" />,
  s14: <CadScene kind="today" />,
  s15: <CadScene kind="end" lines={["It isn't a panic button.", "It's proof you're talking to Windows."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
