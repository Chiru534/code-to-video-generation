/* Hand-authored in the generated-shorts shape of tools/make_shorts_week.py. */
import React from "react";
import { C } from "../../theme";
import {
  ShortCaveat,
  ShortCompare,
  ShortEnd,
  ShortStack,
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
  s01: <ShortTitle kicker="NIF · DECEMBER 2022" sub="THE FUEL OUT-YIELDED THE LASERS" title="Real science. Not a power plant." meta="NIF · DECEMBER 5, 2022" />,
  s02: <ShortCompare kicker="DECEMBER 5, 2022 · NIF" left={{value: "2.05 MJ", label: "LASER ENERGY IN", color: C.amber, note: "AT THE TARGET"}} right={{value: "3.15 MJ", label: "FUSION ENERGY OUT", color: C.cyan, note: "PAPER FIGURE · DEC 2022"}} line="Output beat input, for the first time." />,
  s03: <ShortCaveat kicker="THE WALL-PLUG REALITY" claim="Output beat the laser energy delivered to the target." reality="The facility drew roughly 300 MJ from the wall (~300 MJ reported). Scientific gain is not engineering gain." />,
  s04: <ShortStack kicker="THREE GAINS" rows={[{label: "SCIENTIFIC", value: "PROVEN", color: C.cyan, note: "FUEL OVER LASER · 3.15 / 2.05 MJ · PAPER FIGURE · DEC 2022"}, {label: "ENGINEERING", value: "NOT PROVEN", color: C.amber, note: "OUTPUT OVER WALL-PLUG · ~300 MJ FROM THE WALL · REPORTED"}, {label: "COMMERCIAL", value: "NOT PROVEN", color: C.red, note: "SELLABLE POWER · NOT PROVEN"}]} foot="NIF proved the first." />,
  s05: <ShortEnd title="The star in a capsule is real." sub="The power plant is not." cta="FULL FILM ON THE CHANNEL" />,
};
