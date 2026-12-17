/* Hand-authored in the generated-shorts shape of tools/make_shorts_week.py. */

import React from "react";
import { ORDER, SCENE_NODES } from "./scenes";
import timings from "./timings.json";
import { ShortFilm, shortDuration } from "../../kit/shortfilm";

/* tools/audit.py reads TAIL_FRAMES out of the episode source to compute the
 * expected render duration, so it has to live in a .tsx in this directory. */
const TAIL_FRAMES = 12;

export const DURATION = shortDuration(ORDER, timings, TAIL_FRAMES);

export const QuantumTeleportationShort: React.FC = () => (
  <ShortFilm
    order={ORDER}
    timings={timings}
    scenes={SCENE_NODES}
    audioDir="audio/quantum-teleportation-short"
    mark="THE LAYER BELOW"
    tail={TAIL_FRAMES}
  />
);
