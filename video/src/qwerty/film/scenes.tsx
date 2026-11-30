import React from "react";
import { QwertyScene } from "./QwertyScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <QwertyScene kind="hook" />,
  s02: <QwertyScene kind="jam" />,
  s03: <QwertyScene kind="patent" />,
  s04: <QwertyScene kind="telegraph" />,
  s05: <QwertyScene kind="pace" />,
  s06: <QwertyScene kind="morse" />,
  s07: <QwertyScene kind="evolve" />,
  s08: <QwertyScene kind="sg1874" />,
  s09: <QwertyScene kind="finish" />,
  s10: <QwertyScene kind="basket" />,
  s11: <QwertyScene kind="heat" />,
  s12: <QwertyScene kind="lockin" />,
  s13: <QwertyScene kind="teletype" />,
  s14: <QwertyScene kind="dvorak" />,
  s15: <QwertyScene kind="stakes" />,
  s16: <QwertyScene kind="end" lines={["It wasn't built to slow you down.", "It's an accident that stuck."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
