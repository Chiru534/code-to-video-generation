import React from "react";
import { FaceIdScene } from "./FaceIdScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <FaceIdScene kind="title" lines={["It is not looking at your face.", "It is measuring it."]} />,
  s02: <FaceIdScene kind="camera" />,
  s03: <FaceIdScene kind="projector" />,
  s04: <FaceIdScene kind="distortion" />,
  s05: <FaceIdScene kind="depthmap" />,
  s06: <FaceIdScene kind="photo" />,
  s07: <FaceIdScene kind="dark" />,
  s08: <FaceIdScene kind="enclave" />,
  s09: <FaceIdScene kind="caveat" />,
  s10: <FaceIdScene kind="end" lines={["It did not recognize your face.", "It measured its shape."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
