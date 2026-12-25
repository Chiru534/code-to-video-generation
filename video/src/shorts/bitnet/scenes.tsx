/* Hand-authored in the generated-shorts shape of tools/make_shorts_week.py. */
import React from "react";
import { C } from "../../theme";
import {
  ShortCaveat,
  ShortEnd,
  ShortFigure,
  ShortStack,
  ShortTitle,
} from "../../kit/portrait";

export const ORDER = ["s01", "s02", "s03", "s04", "s05"];

export const SCENE_NODES: Record<string, React.ReactNode> = {
  s01: <ShortTitle kicker="BITNET b1.58" sub="HOW AI GETS SMALL" title="Every weight is -1, 0 or +1." meta="NO DECIMALS · NO 16-BIT FLOATS" color={C.cyan} />,
  s02: <ShortFigure value="1.58" unit="BITS" label="PER WEIGHT · LOG2(3) = 1.58496" note="OUR ARITHMETIC · LOG2(3)" color={C.cyan} kicker="THE NAME" line="Three values. That is 1.58 bits." />,
  s03: <ShortStack kicker="TERNARY ARITHMETIC" rows={[{ label: "WEIGHT +1", value: "ADD x", color: C.cyan, frac: 0.82, note: "PASS THE ACTIVATION" }, { label: "WEIGHT -1", value: "SUBTRACT x", color: C.pink, frac: 0.62, note: "INVERT IT" }, { label: "WEIGHT 0", value: "SKIP", color: C.dim, frac: 0.22, note: "DROP IT" }]} foot="No multipliers." />,
  s04: <ShortCaveat kicker="NOT POST-TRAINING QUANTIZATION" claim="Round a finished model down to 1.58 bits." reality="BitNet b1.58 is trained ternary from scratch. The 2B4T release used 4 trillion tokens." />,
  s05: <ShortEnd title="Same class. 3.55x less memory." sub="At 3B parameters it matched full precision: 2.22 GB vs 7.89 GB, and 2.7x faster per token. Paper figures." cta="FULL FILM ON THE CHANNEL" />,
};
