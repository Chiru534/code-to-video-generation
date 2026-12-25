import React from "react";
import {
  Hook,
  Weights,
  Bits,
  Zero,
  BitLinear,
  AddOnly,
  FromScratch,
} from "./early";
import {
  Match,
  Scale,
  Equiv,
  Proof,
  Efficiency,
  Quality,
  VersusInt4,
} from "./proof";
import {
  Cpp,
  Laptop,
  Arithmetic,
  CaveatRounded,
  CaveatHardware,
  CaveatClass,
  End,
} from "./late";

/* BitNet b1.58: every weight is one of three values, -1, 0 or +1.
 *
 * On-screen claim labels live next to the numbers in each scene:
 *   PAPER FIGURE     a number printed in arXiv 2402.17764, 2504.12285 or 2502.11880
 *   PAPER ESTIMATE   an arithmetic energy model (7 nm), not a wall-plug measurement
 *   OUR ARITHMETIC   our own conversion (log2(3), 29 ms -> tokens per second)
 *   CAVEAT           a limit the papers name, or a comparison-class warning
 *
 * Text floor: 26px, diagrams included. Bottom 140px belong to the rail. */

export type Kind =
  | "hook"
  | "weights"
  | "bits"
  | "zero"
  | "bitlinear"
  | "addonly"
  | "fromscratch"
  | "match"
  | "scale"
  | "equiv"
  | "proof"
  | "efficiency"
  | "quality"
  | "versusInt4"
  | "cpp"
  | "laptop"
  | "arithmetic"
  | "caveatRounded"
  | "caveatHardware"
  | "caveatClass"
  | "end";

const SCENE: Record<Kind, React.FC> = {
  hook: Hook,
  weights: Weights,
  bits: Bits,
  zero: Zero,
  bitlinear: BitLinear,
  addonly: AddOnly,
  fromscratch: FromScratch,
  match: Match,
  scale: Scale,
  equiv: Equiv,
  proof: Proof,
  efficiency: Efficiency,
  quality: Quality,
  versusInt4: VersusInt4,
  cpp: Cpp,
  laptop: Laptop,
  arithmetic: Arithmetic,
  caveatRounded: CaveatRounded,
  caveatHardware: CaveatHardware,
  caveatClass: CaveatClass,
  end: End,
};

export const BitNetScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const S = SCENE[kind];
  return <S />;
};
