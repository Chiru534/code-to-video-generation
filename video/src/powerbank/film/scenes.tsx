import React from "react";
import { PowerBankScene } from "./PowerBankScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <PowerBankScene kind="hook" lines={["Your power bank isn't losing capacity.", "It's counting at 3.7 volts."]} />,
  s02: <PowerBankScene kind="belief" />,
  s03: <PowerBankScene kind="cell" />,
  s04: <PowerBankScene kind="boost" />,
  s05: <PowerBankScene kind="math" />,
  s06: <PowerBankScene kind="losses" />,
  s07: <PowerBankScene kind="standard" />,
  s08: <PowerBankScene kind="label" />,
  s09: <PowerBankScene kind="ninevolt" />,
  s10: <PowerBankScene kind="phone" />,
  s11: <PowerBankScene kind="reveal" />,
  s12: <PowerBankScene kind="leds" />,
  s13: <PowerBankScene kind="airline" />,
  s14: <PowerBankScene kind="limit" />,
  s15: <PowerBankScene kind="stakes" />,
  s16: <PowerBankScene kind="end" lines={["Your power bank isn't losing capacity.", "It was counted at 3.7 volts."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
