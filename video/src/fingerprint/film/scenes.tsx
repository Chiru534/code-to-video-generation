import React from "react";
import { FingerprintScene } from "./FingerprintScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <FingerprintScene kind="title" lines={["It doesn't keep your fingerprint.", "It keeps a map."]} />,
  s02: <FingerprintScene kind="belief" />,
  s03: <FingerprintScene kind="capacitive" />,
  s04: <FingerprintScene kind="pixels" />,
  s05: <FingerprintScene kind="optical" />,
  s06: <FingerprintScene kind="ultrasonic" />,
  s07: <FingerprintScene kind="wet" />,
  s08: <FingerprintScene kind="cold" />,
  s09: <FingerprintScene kind="minutiae" />,
  s10: <FingerprintScene kind="origin" />,
  s11: <FingerprintScene kind="enclave" />,
  s12: <FingerprintScene kind="score" />,
  s13: <FingerprintScene kind="odds" />,
  s14: <FingerprintScene kind="tradeoff" />,
  s15: <FingerprintScene kind="end" lines={["It never had your fingerprint.", "It had a map and a score."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
