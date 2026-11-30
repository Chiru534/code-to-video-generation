import React from "react";
import { ChatgptScene } from "./ChatgptScene";

export const SCENES: Record<string, React.ReactNode> = {
  s01: <ChatgptScene kind="hook" />,
  s02: <ChatgptScene kind="belief" />,
  s03: <ChatgptScene kind="tokens" />,
  s04: <ChatgptScene kind="scores" />,
  s05: <ChatgptScene kind="temperature" />,
  s06: <ChatgptScene kind="loop" />,
  s07: <ChatgptScene kind="origin" />,
  s08: <ChatgptScene kind="scale" />,
  s09: <ChatgptScene kind="gap" />,
  s10: <ChatgptScene kind="rlhf" />,
  s11: <ChatgptScene kind="evidence" />,
  s12: <ChatgptScene kind="hallucinate" />,
  s13: <ChatgptScene kind="grading" />,
  s14: <ChatgptScene kind="stakes" />,
  s15: <ChatgptScene kind="end" lines={["It never had the answer.", "It drew one token at a time."]} />,
};

export const SCENE_IDS = Object.keys(SCENES);
