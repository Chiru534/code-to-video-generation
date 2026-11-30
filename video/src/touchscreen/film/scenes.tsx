import React from "react";
import { TouchscreenScene } from "./TouchscreenScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <TouchscreenScene kind="hook" lines={["Your touchscreen can't feel you.", "It notices the charge you steal."]} />,
  s02: <TouchscreenScene kind="resistive" />,
  s03: <TouchscreenScene kind="stack" />,
  s04: <TouchscreenScene kind="johnson" />,
  s05: <TouchscreenScene kind="cern" />,
  s06: <TouchscreenScene kind="scan" />,
  s07: <TouchscreenScene kind="steal" />,
  s08: <TouchscreenScene kind="centroid" />,
  s09: <TouchscreenScene kind="rates" />,
  s10: <TouchscreenScene kind="count" />,
  s11: <TouchscreenScene kind="glove" />,
  s12: <TouchscreenScene kind="water" />,
  s13: <TouchscreenScene kind="ghosts" />,
  s14: <TouchscreenScene kind="reveal" />,
  s15: <TouchscreenScene kind="end" lines={["It doesn't feel your finger.", "It notices the charge you steal."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
