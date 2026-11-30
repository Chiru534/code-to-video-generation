import React from "react";
import { BluetoothScene } from "./BluetoothScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <BluetoothScene kind="title" lines={["Bluetooth isn't losing you.", "It's running out of channels."]} />,
  s02: <BluetoothScene kind="assumption" />,
  s03: <BluetoothScene kind="band" />,
  s04: <BluetoothScene kind="hop" />,
  s05: <BluetoothScene kind="collision" />,
  s06: <BluetoothScene kind="afh" />,
  s07: <BluetoothScene kind="squeeze" />,
  s08: <BluetoothScene kind="body" />,
  s09: <BluetoothScene kind="fix" />,
  s10: <BluetoothScene kind="end" lines={["It was not losing you.", "It ran out of room."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
