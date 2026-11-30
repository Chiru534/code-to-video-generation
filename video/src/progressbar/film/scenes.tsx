import React from "react";
import { ProgressBarScene } from "./ProgressBarScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <ProgressBarScene kind="hook" lines={["The progress bar isn't a measurement.", "It's a guess."]} />,
  s02: <ProgressBarScene kind="belief" />,
  s03: <ProgressBarScene kind="myers" />,
  s04: <ProgressBarScene kind="experiment" />,
  s05: <ProgressBarScene kind="catch" />,
  s06: <ProgressBarScene kind="proxies" />,
  s07: <ProgressBarScene kind="setup" />,
  s08: <ProgressBarScene kind="files" />,
  s09: <ProgressBarScene kind="bytes" />,
  s10: <ProgressBarScene kind="chen" />,
  s11: <ProgressBarScene kind="stall" />,
  s12: <ProgressBarScene kind="shape" />,
  s13: <ProgressBarScene kind="ribs" />,
  s14: <ProgressBarScene kind="spinner" />,
  s15: <ProgressBarScene kind="read" />,
  s16: <ProgressBarScene kind="end" lines={["It was never a measurement.", "It's a guess, drawn as a line."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
