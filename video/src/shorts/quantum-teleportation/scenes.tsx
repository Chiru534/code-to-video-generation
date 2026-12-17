/* Hand-authored in the generated-shorts shape of tools/make_shorts_week.py. */
import React from "react";
import { C } from "../../theme";
import {
  ShortCaveat,
  ShortCompare,
  ShortEnd,
  ShortFigure,
  ShortTitle,
} from "../../kit/portrait";

export const ORDER = [
  "s01",
  "s02",
  "s03",
  "s04",
  "s05",
];

export const SCENE_NODES: Record<string, React.ReactNode> = {
  s01: <ShortTitle kicker="QUANTUM TELEPORTATION" sub="IT DOES NOT MOVE MATTER" title="It destroys the original." meta="THE STATE IS BUILT SOMEWHERE ELSE" />,
  s02: <ShortFigure value="1" unit="PAIR" label="ENTANGLED — ALICE AND BOB" note="1 PAIR PER TELEPORT · SPENT AFTER ONE USE" color={C.cyan} kicker="THE FUEL" line="Spent after one use." />,
  s03: <ShortCaveat kicker="ALICE MEASURES" claim="The unknown state survives at Alice's end." reality="Measurement destroys it there instantly. Alice keeps two ordinary classical bits, not the state." />,
  s04: <ShortCompare kicker="THE CLASSICAL CHANNEL" left={{value: "2", label: "CLASSICAL BITS", color: C.amber, note: "FROM ALICE · ORDINARY BITS"}} right={{value: "≤ c", label: "MAXIMUM SPEED", color: C.cyan, note: "AT OR BELOW LIGHT SPEED"}} line="Bob applies the matching correction." />,
  s05: <ShortEnd title="No cloning. No faster-than-light shortcut." sub="Over real fibre, between real cities, it already works." cta="FULL FILM ON THE CHANNEL" />,
};
