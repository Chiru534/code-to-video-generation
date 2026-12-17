import React from "react";
import { QuantumTeleportationScene } from "./QuantumTeleportationScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <QuantumTeleportationScene kind="hook" />,
  s02: <QuantumTeleportationScene kind="transporter" />,
  s03: <QuantumTeleportationScene kind="qubit" />,
  s04: <QuantumTeleportationScene kind="pair" />,
  s05: <QuantumTeleportationScene kind="bell" />,
  s06: <QuantumTeleportationScene kind="bits" />,
  s07: <QuantumTeleportationScene kind="correct" />,
  s08: <QuantumTeleportationScene kind="nolight" />,
  s09: <QuantumTeleportationScene kind="clone" />,
  s10: <QuantumTeleportationScene kind="spent" />,
  s11: <QuantumTeleportationScene kind="fibre" />,
  s12: <QuantumTeleportationScene kind="loss" />,
  s13: <QuantumTeleportationScene kind="internet" />,
  s14: <QuantumTeleportationScene kind="limit" />,
  s15: <QuantumTeleportationScene kind="end" />,
};

export const SCENE_IDS = Object.keys(SCENES);
