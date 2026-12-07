import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { Ground } from "../../kit/film";
import { lin, prog, rnd } from "../../kit/core";

/* Why your phone gets hot "for no reason".
 *
 * Every number on screen carries its claim label next to it:
 *   VENDOR DOCS     Apple Support, Google Pixel Help, Android developer docs
 *   SPEC FIGURE     3GPP LTE handset power class; Apple operating range
 *   STUDY FIGURE    Chiriac et al. 2015 (Qualcomm + Stanford); Ding et al. 2013
 *   OUR ARITHMETIC  a product or ratio we computed from those figures
 *   SCHEMATIC / ILLUSTRATIVE  drawings whose proportions are not measurements
 *
 * Each scene is one 1680x780 SVG under a kicker, so every element has fixed
 * coordinates. Nothing under 26px; the bottom 140px belong to the rail. */

type Kind =
  | "hook" | "energy" | "joule" | "nofan" | "study" | "budget" | "signal" | "retry"
  | "background" | "charging" | "stack" | "levels" | "headroom" | "shed" | "act" | "end";

export interface PhoneHeatSceneProps {
  kind: Kind;
}

const W = 1680;
const H = 780;
const HOT = "#FB923C";

const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const frac = (x: number) => x - Math.floor(x);

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ kick: string; children: React.ReactNode }> = ({ kick, children }) => {
  const { frame, d } = useT();
  const p = frame / d;
  const zoom = 1 + p * 0.03;
  const gridPos = (frame * 1.2) % 96;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Ground />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px)," +
            "linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
          backgroundPosition: `${gridPos}px ${gridPos}px`,
        }}
      />
      {/* A faint light sweep, so no stretch of the frame ever reads as frozen. */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: ((frame * 17) % 2620) - 700,
          width: 700,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.045), transparent)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 26,
          padding: "30px 120px 130px",
          boxSizing: "border-box",
          transform: `scale(${zoom})`,
        }}
      >
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 28,
            letterSpacing: "0.3em",
            color: C.dim,
            opacity: prog(frame, 0, 12),
            whiteSpace: "nowrap",
          }}
        >
          {kick}
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ overflow: "visible" }}>
          {children}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------ primitives -- */

const T: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  ls?: string;
  sans?: boolean;
  opacity?: number;
}> = ({ x, y, children, size = 28, color = C.dim, anchor = "start", weight = 400, ls, sans = false, opacity = 1 }) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fill={color}
    fontFamily={sans ? F.sans : F.mono}
    fontSize={size}
    fontWeight={weight}
    letterSpacing={ls ?? (sans ? "-0.02em" : "0.03em")}
    opacity={opacity}
  >
    {children}
  </text>
);

/** Fade and rise in, starting at a fraction of the scene. */
const In: React.FC<{ at?: number; children: React.ReactNode }> = ({ at = 0, children }) => {
  const { frame, d } = useT();
  const p = prog(frame, at * d, 14);
  return (
    <g opacity={p} transform={`translate(0 ${(1 - p) * 18})`}>
      {children}
    </g>
  );
};

const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  fill?: string;
  r?: number;
  sw?: number;
  dash?: string;
}> = ({ x, y, w, h, color = C.panelEdge, fill = C.panel, r = 18, sw = 2, dash }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={color} strokeWidth={sw} strokeDasharray={dash} />
);

/** The claim label, centred on x. Width is estimated from the monospace face. */
const Tag: React.FC<{ x: number; y: number; text: string; color?: string }> = ({ x, y, text, color = C.amber }) => {
  const w = text.length * 16.9 + 32;
  return (
    <g>
      <rect x={x - w / 2} y={y - 30} width={w} height={44} rx={8} fill="#0B0D14" stroke={color} strokeOpacity={0.45} />
      <T x={x} y={y} anchor="middle" size={26} color={color}>
        {text}
      </T>
    </g>
  );
};

/** Dots travelling along a straight line, forever. */
const Flow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  n?: number;
  r?: number;
  speed?: number;
  spread?: number;
  seed?: number;
}> = ({ x1, y1, x2, y2, color, n = 6, r = 7, speed = 0.014, spread = 0, seed = 1 }) => {
  const { frame } = useT();
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = frac(frame * speed + i / n);
        const off = (rnd(seed * 31 + i) - 0.5) * spread;
        return (
          <circle
            key={i}
            cx={x1 + (x2 - x1) * t + nx * off}
            cy={y1 + (y2 - y1) * t + ny * off}
            r={r}
            fill={color}
            opacity={Math.min(1, Math.min(t, 1 - t) * 7)}
          />
        );
      })}
    </g>
  );
};

/** Wavy heat lines rising from a baseline. */
const Heat: React.FC<{ x: number; y: number; w: number; h: number; n?: number; color?: string; strength?: number }> = ({
  x,
  y,
  w,
  h,
  n = 4,
  color = HOT,
  strength = 1,
}) => {
  const { frame } = useT();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = x + (w / n) * (i + 0.5);
        const pts = Array.from({ length: 21 }, (_, k) => {
          const u = k / 20;
          return `${cx + Math.sin(u * 9 - frame / 7 + i * 1.7) * 12 * (0.4 + u)},${y - u * h}`;
        }).join(" ");
        return (
          <polyline
            key={i}
            points={pts}
            fill="none"
            stroke={color}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={(0.35 + 0.35 * Math.sin(frame / 11 + i * 2)) * strength}
          />
        );
      })}
    </g>
  );
};

/** A phone outline with a breathing hot spot. */
const Phone: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  heat?: number;
  spread?: number;
  id: string;
  children?: React.ReactNode;
}> = ({ x, y, w, h, heat = 0.8, spread = 0.6, id, children }) => {
  const { frame } = useT();
  const pulse = 1 + Math.sin(frame / 13) * 0.07;
  return (
    <g>
      <defs>
        <radialGradient id={id} cx="50%" cy="34%" r={`${spread * 100 * pulse}%`}>
          <stop offset="0%" stopColor="#EF4444" stopOpacity={heat} />
          <stop offset="55%" stopColor={HOT} stopOpacity={heat * 0.55} />
          <stop offset="100%" stopColor={HOT} stopOpacity={heat * 0.06} />
        </radialGradient>
      </defs>
      <rect x={x} y={y} width={w} height={h} rx={w * 0.13} fill="#0B0D14" stroke={C.dim} strokeWidth={5} />
      <rect x={x + 12} y={y + 12} width={w - 24} height={h - 24} rx={w * 0.1} fill={`url(#${id})`} />
      <rect x={x + w / 2 - 40} y={y + 26} width={80} height={16} rx={8} fill="#08090D" />
      {children}
    </g>
  );
};

/* ----------------------------------------------------------------- scenes -- */

const Hook: React.FC = () => {
  const { frame } = useT();
  const jobs: [string, string][] = [
    ["SEARCHING FOR SIGNAL", C.cyan],
    ["FINISHING AN UPDATE", C.violet],
    ["CHARGING", C.green],
    ["UPLOADING PHOTOS", C.pink],
  ];
  const active = Math.floor(frame / 24) % jobs.length;
  return (
    <Wrap kick="WHY IS MY PHONE HOT?">
      <Heat x={150} y={120} w={340} h={120} n={5} />
      <Phone id="hk" x={150} y={130} w={340} h={630} heat={0.9} spread={0.72}>
        <T x={320} y={620} anchor="middle" size={30} color={C.text}>SCREEN IDLE</T>
      </Phone>
      <T x={620} y={130} size={74} color={C.text} weight={800} sans>Hot for no reason?</T>
      <In at={0.18}>
        <T x={620} y={228} size={74} color={HOT} weight={800} sans>There is a reason.</T>
      </In>
      <In at={0.06}>
        <T x={620} y={322} size={28}>YOU: BARELY TOUCHING IT. THE PHONE:</T>
        {jobs.map(([name, c], i) => {
          const y = 354 + i * 92;
          const on = i === active;
          return (
            <g key={name}>
              <Box x={620} y={y} w={900} h={72} color={on ? c : C.panelEdge} sw={on ? 3 : 2} />
              <circle cx={668} cy={y + 36} r={on ? 14 : 9} fill={c} />
              <T x={706} y={y + 47} size={32} color={on ? C.text : C.dim}>{name}</T>
              <Flow x1={1180} y1={y + 36} x2={1480} y2={y + 36} color={c} n={on ? 8 : 3} r={on ? 7 : 5} speed={on ? 0.03 : 0.01} />
            </g>
          );
        })}
      </In>
      <In at={0.3}>
        <Tag x={1070} y={756} text="ILLUSTRATIVE EXAMPLES OF BACKGROUND WORK" color={C.dim} />
      </In>
    </Wrap>
  );
};

const Energy: React.FC = () => (
  <Wrap kick="WHERE THE POWER GOES">
    <Box x={0} y={300} w={290} h={160} color={C.cyan} />
    <T x={145} y={370} anchor="middle" size={34} color={C.cyan} weight={700}>POWER USED</T>
    <T x={145} y={420} anchor="middle" size={28}>BY THE PHONE</T>
    <rect x={290} y={346} width={250} height={68} fill={C.cyan} opacity={0.16} />
    <Flow x1={290} y1={380} x2={540} y2={380} color={C.cyan} n={14} spread={52} speed={0.018} />
    <Heat x={540} y={150} w={240} h={100} />
    <Phone id="en" x={540} y={160} w={240} h={450} heat={0.85} spread={0.75} />

    {/* two thin leaks */}
    <In at={0.12}>
      <line x1={780} y1={230} x2={1000} y2={110} stroke={C.amber} strokeWidth={4} opacity={0.4} />
      <Flow x1={780} y1={230} x2={1000} y2={110} color={C.amber} n={4} r={5} />
      <Box x={1000} y={40} w={680} h={130} color={C.amber} />
      <T x={1030} y={96} size={36} color={C.amber} weight={700}>LIGHT</T>
      <T x={1030} y={142} size={28}>from the screen: a little</T>
    </In>
    <In at={0.3}>
      <line x1={780} y1={300} x2={1000} y2={262} stroke={C.violet} strokeWidth={4} opacity={0.4} />
      <Flow x1={780} y1={300} x2={1000} y2={262} color={C.violet} n={4} r={5} />
      <Box x={1000} y={194} w={680} h={216} color={C.violet} />
      <T x={1030} y={248} size={36} color={C.violet} weight={700}>RADIO WAVES (LTE)</T>
      <T x={1030} y={326} size={72} color={C.text} weight={700}>{"≈ 0.2 W max"}</T>
      <T x={1030} y={382} size={26}>23 dBm nominal, handset class 3</T>
      <Tag x={1340} y={452} text="SPEC FIGURE · 3GPP TS 36.101" />
    </In>
    {/* the big stream */}
    <rect x={780} y={500} width={220} height={96} fill={HOT} opacity={0.22} />
    <Flow x1={780} y1={548} x2={1000} y2={548} color={HOT} n={22} spread={80} speed={0.016} seed={4} />
    <Box x={1000} y={490} w={680} h={170} color={HOT} fill="#1B1210" />
    <T x={1030} y={564} size={58} color={HOT} weight={700}>HEAT</T>
    <T x={1030} y={622} size={32} color={C.text}>nearly all the rest</T>
    <Tag x={1340} y={716} text="PHYSICS · ENERGY IS CONSERVED" color={C.cyan} />
    <T x={0} y={716} size={26}>Charge stored in the battery</T>
    <T x={0} y={752} size={26}>is kept for later, not used yet.</T>
  </Wrap>
);

const Joule: React.FC = () => {
  const { frame } = useT();
  const wire = (y: number, amps: number, color: string, label: string, heat: string) => (
    <g>
      <T x={720} y={y - 100} size={32} color={color} weight={700}>{label}</T>
      <Heat x={800} y={y - 30} w={380} h={60} n={amps === 1 ? 2 : 7} strength={amps === 1 ? 0.7 : 1.2} />
      <rect x={720} y={y - 24} width={520} height={48} rx={24} fill="#0B0D14" stroke={color} strokeWidth={3} />
      <Flow x1={730} y1={y} x2={1230} y2={y} color={color} n={8 * amps} r={8} speed={0.006 * amps} />
      <T x={1680} y={y + 30} anchor="end" size={96} color={C.text} weight={700}>{heat}</T>
      <T x={1680} y={y - 62} anchor="end" size={28}>HEAT</T>
    </g>
  );
  return (
    <Wrap kick="ORIGIN · 1841">
      <Box x={0} y={60} w={620} h={600} color={C.amber} />
      <T x={310} y={170} anchor="middle" size={110} color={C.amber} weight={800} sans>1841</T>
      <T x={310} y={244} anchor="middle" size={34} color={C.text}>JAMES PRESCOTT JOULE</T>
      <T x={310} y={296} anchor="middle" size={28}>Philosophical Magazine</T>
      <line x1={60} y1={340} x2={560} y2={340} stroke={C.panelEdge} strokeWidth={3} />
      <T x={310} y={440} anchor="middle" size={64} color={C.text} weight={700}>{"heat ∝ I²R"}</T>
      <T x={310} y={512} anchor="middle" size={28}>current squared</T>
      <T x={310} y={552} anchor="middle" size={28}>times resistance</T>
      <circle cx={60 + frac(frame / 90) * 500} cy={340} r={9} fill={C.amber} />
      <Tag x={310} y={626} text="HISTORICAL RECORD" />
      <In at={0.1}>{wire(250, 1, C.cyan, "CURRENT  ×1", "×1")}</In>
      <In at={0.32}>{wire(530, 2, HOT, "CURRENT  ×2", "×4")}</In>
      <In at={0.36}>
        <Tag x={1200} y={660} text="OUR ARITHMETIC · 2 × 2 = 4, SAME WIRE" />
        <T x={1200} y={736} anchor="middle" size={28}>The wires in a phone obey it too.</T>
      </In>
    </Wrap>
  );
};

const NoFan: React.FC = () => {
  const { frame } = useT();
  const spin = (frame * 14) % 360;
  const layer = (y: number, h: number, label: string, color: string, fill: string) => (
    <g>
      <rect x={760} y={y} width={620} height={h} rx={14} fill={fill} stroke={color} strokeWidth={3} />
      <T x={784} y={y + h / 2 + 10} size={28} color={color}>{label}</T>
    </g>
  );
  return (
    <Wrap kick="NO FAN, SO THE BODY DOES THE JOB">
      <T x={270} y={60} anchor="middle" size={36} color={C.cyan} weight={700}>LAPTOP</T>
      <Box x={20} y={150} w={500} h={400} color={C.cyan} />
      <circle cx={270} cy={350} r={150} fill="#0B0D14" stroke={C.cyan} strokeWidth={4} />
      <g transform={`rotate(${spin} 270 350)`}>
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} d="M270 350 Q 330 300 300 218 Q 250 250 270 350 Z" fill={C.cyan} opacity={0.75} transform={`rotate(${(i * 360) / 7} 270 350)`} />
        ))}
      </g>
      <circle cx={270} cy={350} r={32} fill={C.bg} stroke={C.cyan} strokeWidth={4} />
      <Flow x1={430} y1={350} x2={620} y2={350} color={C.cyan} n={9} spread={90} speed={0.026} />
      <T x={270} y={610} anchor="middle" size={30} color={C.text}>fan pushes hot air out</T>

      <In at={0.12}>
        <T x={1070} y={60} anchor="middle" size={36} color={HOT} weight={700}>MOST PHONES: NO FAN</T>
        {layer(150, 90, "SCREEN GLASS", C.dim, "#161A24")}
        {layer(262, 140, "BATTERY", C.green, "#10201C")}
        {layer(424, 90, "FRAME + BOARD", C.amber, "#1E1A10")}
        {layer(536, 90, "BACK COVER", C.dim, "#161A24")}
        <rect x={1100} y={434} width={180} height={70} rx={10} fill="#3A1416" stroke={C.red} strokeWidth={3} />
        <T x={1190} y={480} anchor="middle" size={30} color={C.text} weight={700}>CHIP</T>
        <Flow x1={1190} y1={434} x2={1190} y2={105} color={HOT} n={7} spread={70} />
        <Flow x1={1190} y1={504} x2={1190} y2={690} color={HOT} n={5} spread={70} />
        <Flow x1={1280} y1={469} x2={1470} y2={469} color={HOT} n={4} />
      </In>
      <In at={0.25}>
        <T x={1500} y={130} size={30} color={C.text}>{"→ AIR"}</T>
        <T x={1500} y={480} size={30} color={C.text}>{"→ EDGES"}</T>
        <T x={1500} y={668} size={30} color={C.text}>{"→ HAND"}</T>
        <Tag x={1070} y={750} text="SCHEMATIC · THE WHOLE BODY IS THE HEATSINK" color={C.cyan} />
      </In>
    </Wrap>
  );
};

const Study: React.FC = () => {
  const { frame } = useT();
  return (
    <Wrap kick="HOW MUCH CAN THE BODY SHED?">
      <T x={190} y={52} anchor="middle" size={30} color={C.red}>HOT SPOT</T>
      <Phone id="st1" x={65} y={80} w={250} h={450} heat={1} spread={0.36} />
      <T x={190} y={650} anchor="middle" size={92} color={C.text} weight={700}>2.2 W</T>
      <T x={190} y={696} anchor="middle" size={28}>poorer spreading</T>

      <In at={0.18}>
        <T x={680} y={52} anchor="middle" size={30} color={C.green}>SPREAD OUT</T>
        <Phone id="st2" x={555} y={80} w={250} h={450} heat={0.62} spread={1.05} />
        <T x={680} y={650} anchor="middle" size={92} color={C.green} weight={700}>3.5 W</T>
        <T x={680} y={696} anchor="middle" size={28}>better spreading</T>
        <Flow x1={355} y1={330} x2={515} y2={330} color={C.green} n={5} r={9} />
      </In>

      <In at={0.06}>
        <Box x={940} y={80} w={740} h={230} color={C.red} />
        <T x={980} y={138} size={30} color={C.red}>SURFACE TEMPERATURE LIMIT</T>
        <T x={980} y={252} size={104} color={C.text} weight={700}>{"45 °C"}</T>
        <circle cx={1560} cy={222} r={30 + Math.sin(frame / 9) * 6} fill={C.red} opacity={0.5} />
      </In>
      <In at={0.34}>
        <Box x={940} y={340} w={740} h={240} color={C.amber} />
        <T x={980} y={398} size={30} color={C.amber}>EVEN IDEAL SPREADING</T>
        <T x={980} y={500} size={92} color={C.text} weight={700}>3.8 W max</T>
        <T x={980} y={552} size={26}>for the device they analysed</T>
      </In>
      <In at={0.1}>
        <Tag x={1310} y={650} text="STUDY FIGURE · QUALCOMM + STANFORD" />
        <T x={1310} y={706} anchor="middle" size={26}>Chiriac et al., Electronics Cooling, 2015</T>
        <T x={440} y={756} anchor="middle" size={26}>Heat maps are schematic.</T>
      </In>
    </Wrap>
  );
};

const Budget: React.FC = () => {
  const { frame } = useT();
  const parts: [string, string, number][] = [
    ["PROCESSOR", C.red, 1.2],
    ["SCREEN", C.amber, 1],
    ["RADIOS", C.violet, 0.9],
    ["CHARGING LOSS", C.green, 1.15],
  ];
  const ws = parts.map((p, i) => p[2] * (1 + 0.16 * Math.sin(frame / 17 + i * 2.1)));
  const sum = ws.reduce((a, b) => a + b, 0);
  let x = 0;
  return (
    <Wrap kick="ONE SMALL BUDGET FOR EVERYTHING">
      <T x={0} y={40} size={44} color={C.text} weight={800} sans>A few watts, shared</T>
      <T x={W} y={40} anchor="end" size={28}>ILLUSTRATIVE SPLIT</T>
      {parts.map(([name, c], i) => {
        const w = (ws[i] / sum) * W;
        const x0 = x;
        x += w;
        return (
          <g key={name}>
            <rect x={x0 + 3} y={70} width={w - 6} height={120} rx={12} fill={c} opacity={0.82} />
            <T x={x0 + w / 2} y={141} anchor="middle" size={30} color="#08090D" weight={700}>{name}</T>
          </g>
        );
      })}

      <In at={0.18}>
        <Box x={0} y={250} w={800} h={410} color={C.amber} />
        <T x={400} y={312} anchor="middle" size={30} color={C.amber}>EACH 1 °C OF SURFACE TEMPERATURE</T>
        <T x={400} y={470} anchor="middle" size={130} color={C.text} weight={700}>0.16 W</T>
        <T x={400} y={540} anchor="middle" size={28}>of power, for the device studied</T>
        <Tag x={400} y={622} text="STUDY FIGURE · CHIRIAC et al. 2015" />
      </In>
      <In at={0.38}>
        <Box x={880} y={250} w={800} h={410} color={HOT} />
        <T x={1280} y={312} anchor="middle" size={30} color={HOT}>10 °C LESS MARGIN</T>
        <T x={1280} y={470} anchor="middle" size={130} color={C.text} weight={700}>{"−1.6 W"}</T>
        <T x={1280} y={540} anchor="middle" size={28}>10 × 0.16, assuming it stays linear</T>
        <Tag x={1280} y={622} text="OUR ARITHMETIC" />
      </In>
      <Flow x1={60} y1={724} x2={1620} y2={724} color={HOT} n={26} r={6} speed={0.004} spread={28} />
      <T x={840} y={772} anchor="middle" size={28}>hotter day, sun, warm car: less room to shed heat</T>
    </Wrap>
  );
};

const Bars: React.FC<{ x: number; y: number; lit: number; color: string }> = ({ x, y, lit, color }) => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={x + i * 34} y={y - 24 - i * 22} width={24} height={24 + i * 22} rx={5} fill={i < lit ? color : C.panelEdge} />
    ))}
  </g>
);

const Signal: React.FC = () => {
  const { frame } = useT();
  const blink = Math.floor(frame / 15) % 2;
  const card = (x: number, name: string, range: string, big: string, weakW: number, mult: string, color: string) => (
    <g>
      <Box x={x} y={0} w={810} h={650} color={color} />
      <T x={x + 40} y={72} size={40} color={color} weight={700}>{name}</T>
      <Bars x={x + 630} y={100} lit={1} color={color} />
      <circle cx={x + 642} cy={88} r={20 + blink * 8} fill={color} opacity={0.22} />
      <T x={x + 40} y={126} size={28}>{range}</T>
      <T x={x + 405} y={298} anchor="middle" size={138} color={C.text} weight={700}>{big}</T>
      <T x={x + 405} y={354} anchor="middle" size={32} color={color}>more energy, same file</T>
      <T x={x + 40} y={428} size={26}>STRONG SIGNAL</T>
      <rect x={x + 40} y={444} width={72} height={50} rx={8} fill={C.green} />
      <T x={x + 130} y={481} size={30} color={C.text}>1.0×</T>
      <T x={x + 40} y={548} size={26}>WEAK SIGNAL</T>
      <rect x={x + 40} y={564} width={weakW} height={50} rx={8} fill={color} />
      <Flow x1={x + 48} y1={589} x2={x + 36 + weakW} y2={589} color="#08090D" n={Math.round(weakW / 40)} r={5} speed={0.008} />
      <T x={x + 56 + weakW} y={601} size={30} color={C.text}>{mult}</T>
    </g>
  );
  return (
    <Wrap kick="FIRST: A WEAK SIGNAL · 100 KB DOWNLOAD">
      <In at={0.08}>{card(0, "3G", "−85 dBm  →  −105 dBm", "+52%", 109, "1.52×", C.amber)}</In>
      <In at={0.28}>{card(870, "Wi-Fi", "−50 dBm  →  −90 dBm", "+810%", 655, "9.1×", C.red)}</In>
      <In at={0.2}>
        <Tag x={560} y={714} text="STUDY FIGURE · DING et al., SIGMETRICS 2013" />
        <Tag x={1360} y={714} text="MULTIPLES: OUR ARITHMETIC" />
        <T x={840} y={772} anchor="middle" size={26}>Lab test on a Nexus One phone. Newer radios will give different numbers.</T>
      </In>
    </Wrap>
  );
};

const Retry: React.FC = () => {
  const { frame } = useT();
  const burst = frac(frame / 100);
  return (
    <Wrap kick="WHY A FAINT SIGNAL COSTS SO MUCH">
      {/* tower */}
      <path d="M90 360 L150 80 L210 360 M115 245 L185 245 M130 175 L170 175" stroke={C.cyan} strokeWidth={7} fill="none" />
      {[0, 1, 2].map((i) => {
        const t = frac(frame / 45 + i / 3);
        return <circle key={i} cx={150} cy={80} r={20 + t * 90} fill="none" stroke={C.cyan} strokeWidth={3} opacity={(1 - t) * 0.7} />;
      })}
      <Heat x={1500} y={80} w={160} h={70} n={3} />
      <Phone id="rt" x={1500} y={90} w={160} h={290} heat={0.85} spread={0.7} />
      {/* packets, some lost half way */}
      {Array.from({ length: 12 }, (_, i) => {
        const t = frac(frame / 80 + i / 12);
        const lost = i % 3 === 1;
        const x = 1480 - t * 1240;
        const y = 220 + (i % 4) * 36 - 54;
        if (lost && t > 0.55) {
          return <T key={i} x={1480 - 0.55 * 1240} y={y + 12} anchor="middle" size={36} color={C.red} weight={700} opacity={clamp01((0.8 - t) * 5)}>×</T>;
        }
        return <rect key={i} x={x} y={y} width={40} height={24} rx={5} fill={lost ? C.red : C.cyan} />;
      })}
      <T x={840} y={96} anchor="middle" size={30} color={C.red}>LOST PACKETS ARE SENT AGAIN</T>
      <T x={840} y={352} anchor="middle" size={30}>and the link drops to a slower rate</T>

      <T x={0} y={454} size={30} color={C.green}>STRONG: radio awake briefly</T>
      <Box x={0} y={470} w={W} h={52} r={10} />
      <rect x={4} y={474} width={260} height={44} rx={8} fill={C.green} />
      <In at={0.15}>
        <T x={0} y={576} size={30} color={C.red}>WEAK: radio awake much longer, so more heat</T>
        <Box x={0} y={592} w={W} h={52} r={10} />
        <rect x={4} y={596} width={1450} height={44} rx={8} fill={C.red} opacity={0.8} />
      </In>
      <line x1={burst * W} y1={460} x2={burst * W} y2={654} stroke={C.text} strokeWidth={5} opacity={0.8} />
      <In at={0.35}>
        <T x={840} y={710} anchor="middle" size={32} color={C.text}>Wi-Fi and cellular use less energy where signal is strong.</T>
        <Tag x={840} y={766} text="VENDOR DOCS · APPLE SUPPORT (paraphrased)" />
      </In>
    </Wrap>
  );
};

const Background: React.FC = () => {
  const { frame } = useT();
  const tasks: [string, string, number][] = [
    ["FINISHING SOFTWARE UPDATE", C.violet, 150],
    ["COMPLETING DEVICE SETUP", C.cyan, 210],
    ["RESTORING A BACKUP", C.green, 180],
    ["BIG DOWNLOAD / UPLOAD", C.pink, 120],
  ];
  return (
    <Wrap kick="SECOND: WORK YOU CANNOT SEE">
      <Heat x={40} y={90} w={300} h={90} n={5} />
      <Box x={40} y={100} w={300} h={560} color={C.dim} fill="#050608" r={40} sw={5} />
      <T x={190} y={360} anchor="middle" size={34} color={C.faint}>SCREEN OFF</T>
      <T x={190} y={408} anchor="middle" size={26} color={C.faint}>looks idle</T>
      <circle cx={190} cy={600} r={12 + Math.sin(frame / 10) * 4} fill={HOT} />

      {tasks.map(([name, c, per], i) => {
        const y = 20 + i * 118;
        const t = frac(frame / per + i * 0.23);
        return (
          <In key={name} at={0.04 + i * 0.08}>
            <Box x={420} y={y} w={640} h={100} color={c} />
            <T x={448} y={y + 44} size={30} color={C.text}>{name}</T>
            <rect x={448} y={y + 66} width={584} height={14} rx={7} fill={C.panelEdge} />
            <rect x={448} y={y + 66} width={20 + 564 * t} height={14} rx={7} fill={c} />
            <Flow x1={420} y1={y + 50} x2={345} y2={380} color={c} n={3} r={6} />
          </In>
        );
      })}

      <In at={0.08}>
        <Box x={1130} y={20} w={550} h={296} color={C.cyan} />
        <T x={1160} y={72} size={32} color={C.cyan} weight={700}>APPLE</T>
        <T x={1160} y={124} size={28} color={C.text}>Update tasks continue in</T>
        <T x={1160} y={164} size={28} color={C.text}>the background and can</T>
        <T x={1160} y={204} size={28} color={C.text}>affect battery life and</T>
        <T x={1160} y={244} size={28} color={C.text}>thermal performance.</T>
        <T x={1160} y={292} size={28} color={C.amber}>Advice: wait a few days.</T>
      </In>
      <In at={0.34}>
        <Box x={1130} y={338} w={550} h={230} color={C.green} />
        <T x={1160} y={390} size={32} color={C.green} weight={700}>GOOGLE PIXEL</T>
        <T x={1160} y={442} size={28} color={C.text}>Can warm the phone:</T>
        <T x={1160} y={484} size={28} color={C.text}>setup, backup restore,</T>
        <T x={1160} y={526} size={28} color={C.text}>large downloads, uploads.</T>
      </In>
      <In at={0.2}>
        <Tag x={1405} y={636} text="VENDOR DOCS" />
        <T x={740} y={540} anchor="middle" size={26}>Progress bars are illustrative.</T>
      </In>
    </Wrap>
  );
};

const Charging: React.FC = () => {
  const { frame } = useT();
  return (
    <Wrap kick="THIRD: CHARGING">
      <Box x={0} y={250} w={260} h={180} color={C.cyan} />
      <T x={130} y={335} anchor="middle" size={34} color={C.cyan} weight={700}>CHARGER</T>
      <T x={130} y={385} anchor="middle" size={26}>cable or pad</T>
      <rect x={260} y={310} width={360} height={60} fill={C.cyan} opacity={0.14} />
      <Flow x1={260} y1={340} x2={660} y2={340} color={C.cyan} n={18} spread={40} speed={0.012} />

      {/* case around the phone */}
      <rect x={620} y={70} width={390} height={580} rx={54} fill="none" stroke={C.violet} strokeWidth={7} strokeDasharray="22 14" strokeDashoffset={-frame} />
      <Box x={650} y={100} w={330} h={520} color={C.dim} fill="#0B0D14" r={40} sw={5} />
      <T x={815} y={166} anchor="middle" size={28}>BATTERY</T>
      <rect x={735} y={200} width={160} height={330} rx={16} fill="#10201C" stroke={C.green} strokeWidth={4} />
      <rect x={743} y={522 - 314 * (0.25 + 0.65 * frac(frame / 260))} width={144} height={314 * (0.25 + 0.65 * frac(frame / 260))} rx={10} fill={C.green} opacity={0.75} />
      <T x={815} y={582} anchor="middle" size={28} color={C.green}>STORED</T>
      <Heat x={650} y={92} w={330} h={80} n={5} />
      <Flow x1={705} y1={340} x2={560} y2={170} color={HOT} n={6} spread={50} />
      <Flow x1={920} y1={380} x2={1080} y2={540} color={HOT} n={6} spread={50} />
      <T x={520} y={130} anchor="middle" size={34} color={HOT} weight={700}>LOSSES</T>
      <T x={520} y={172} anchor="middle" size={28} color={HOT}>= HEAT</T>
      <T x={815} y={700} anchor="middle" size={30} color={C.violet}>CASE</T>
      <T x={130} y={620} size={26}>Schematic:</T>
      <T x={130} y={656} size={26}>flows not to scale</T>

      <In at={0.18}>
        <Box x={1120} y={100} w={560} h={220} color={C.cyan} />
        <T x={1150} y={156} size={30} color={C.cyan} weight={700}>APPLE LISTS IT</T>
        <T x={1150} y={212} size={28} color={C.text}>An iPhone might feel</T>
        <T x={1150} y={252} size={28} color={C.text}>warmer when you charge</T>
        <T x={1150} y={292} size={28} color={C.text}>it wirelessly.</T>
      </In>
      <In at={0.36}>
        <Box x={1120} y={356} w={560} h={220} color={C.violet} />
        <T x={1150} y={412} size={30} color={C.violet} weight={700}>AND THE CASE</T>
        <T x={1150} y={468} size={28} color={C.text}>Charging inside some</T>
        <T x={1150} y={508} size={28} color={C.text}>case styles may generate</T>
        <T x={1150} y={548} size={28} color={C.text}>excess heat.</T>
        <Tag x={1400} y={650} text="VENDOR DOCS · APPLE" />
      </In>
    </Wrap>
  );
};

const Stack: React.FC = () => {
  const { frame, d } = useT();
  const blanket = lin(frame, d, 0.38, 0.5);
  const limit = 270 + blanket * 160;
  const base = 700;
  const blocks: [string, string, number, number][] = [
    ["UPDATE IN BACKGROUND", C.violet, 150, 0.03],
    ["WEAK SIGNAL", C.red, 140, 0.13],
    ["CHARGING", C.green, 160, 0.23],
  ];
  let y = base;
  return (
    <Wrap kick="THEY ADD UP">
      <line x1={60} y1={base} x2={900} y2={base} stroke={C.dim} strokeWidth={4} />
      {blocks.map(([name, c, h, at]) => {
        y -= h;
        const top = y;
        return (
          <In key={name} at={at}>
            <rect x={60} y={top + 4} width={500} height={h - 8} rx={14} fill={c} opacity={0.8} />
            <T x={310} y={top + h / 2 + 11} anchor="middle" size={32} color="#08090D" weight={700}>{name}</T>
            <Flow x1={90} y1={top + h - 22} x2={530} y2={top + h - 22} color="#08090D" n={7} r={5} speed={0.006} />
          </In>
        );
      })}
      <line x1={60} y1={limit} x2={960} y2={limit} stroke={C.amber} strokeWidth={6} strokeDasharray="26 16" strokeDashoffset={-frame * 1.5} />
      <T x={600} y={limit - 58} size={28} color={C.amber}>WHAT THE SURFACE</T>
      <T x={600} y={limit - 22} size={28} color={C.amber}>CAN SHED</T>
      <Heat x={915} y={limit - 12} w={90} h={90} n={3} />

      <In at={0.12}>
        <T x={1040} y={160} size={64} color={C.text} weight={800} sans>One budget.</T>
        <T x={1040} y={240} size={64} color={C.text} weight={800} sans>One surface.</T>
      </In>
      <In at={0.38}>
        <Box x={1040} y={330} w={640} h={220} color={C.amber} />
        <T x={1070} y={392} size={32} color={C.amber} weight={700}>UNDER A BLANKET</T>
        <T x={1070} y={448} size={28} color={C.text}>The surface sheds less,</T>
        <T x={1070} y={490} size={28} color={C.text}>so the same load runs hotter.</T>
      </In>
      <In at={0.45}>
        <Tag x={1360} y={640} text="ILLUSTRATIVE · NOT TO SCALE" color={C.dim} />
        <T x={1360} y={700} anchor="middle" size={26}>Google: avoid enclosed or poorly</T>
        <T x={1360} y={738} anchor="middle" size={26}>ventilated areas (VENDOR DOCS)</T>
      </In>
    </Wrap>
  );
};

const LEVELS: [string, string][] = [
  ["NONE", C.green],
  ["LIGHT", "#A3E635"],
  ["MODERATE", C.amber],
  ["SEVERE", HOT],
  ["CRITICAL", C.red],
  ["EMERGENCY", "#EF4444"],
  ["SHUTDOWN", "#DC2626"],
];

const Levels: React.FC = () => {
  const { frame, d } = useT();
  const idx = Math.min(6, Math.floor(lin(frame, d, 0.1, 0.88) * 7));
  const wave = Array.from({ length: 281 }, (_, i) => {
    const x = i * 6;
    const slow = 1 + idx * 0.55;
    const ph0 = (x + frame * 5) / (14 * slow);
    return `${x},${Math.sin(ph0) >= 0 ? 600 : 680}`;
  }).join(" ");
  return (
    <Wrap kick="THERMAL THROTTLING · ANDROID'S SEVEN LEVELS">
      {LEVELS.map(([name, c], i) => {
        const x = i * 241;
        const h = 90 + i * 38;
        const on = i === idx;
        return (
          <In key={name} at={i * 0.025}>
            <rect x={x} y={390 - h} width={226} height={h} rx={12} fill={c} opacity={i <= idx ? (on ? 1 : 0.6) : 0.2} />
            {on ? <rect x={x - 4} y={386 - h} width={234} height={h + 8} rx={14} fill="none" stroke={C.text} strokeWidth={5} /> : null}
            <T x={x + 113} y={440} anchor="middle" size={30} color={on ? C.text : C.dim} weight={700}>{name}</T>
          </In>
        );
      })}
      <In at={0.1}>
        <T x={0} y={62} size={56} color={C.text} weight={800} sans>It slows itself down</T>
        <T x={0} y={122} size={56} color={HOT} weight={800} sans>on purpose.</T>
        <Tag x={420} y={496} text="VENDOR DOCS · ANDROID PowerManager" />
      </In>
      <In at={0.3}>
        <Tag x={1260} y={496} text="STUDY: CHIPS ARE THROTTLED (QUALCOMM 2015)" />
      </In>
      <T x={0} y={572} size={28}>PROCESSOR CLOCK (SCHEMATIC): slower as the level climbs</T>
      <polyline points={wave} fill="none" stroke={LEVELS[idx][1]} strokeWidth={6} />
      <T x={W} y={752} anchor="end" size={26}>The sweep through the levels is a demonstration, not a measurement.</T>
    </Wrap>
  );
};

const Headroom: React.FC = () => {
  const { frame, d } = useT();
  const v = 0.3 + 0.55 * lin(frame, d, 0.0, 0.5) + Math.sin(frame / 12) * 0.035;
  const cx = 420;
  const cy = 450;
  const R = 340;
  const pt = (val: number, r: number): [number, number] => {
    const a = Math.PI * (1 - val / 1.2);
    return [cx + Math.cos(a) * r, cy - Math.sin(a) * r];
  };
  const arc = (a: number, b: number, c: string) => {
    const [x1, y1] = pt(a, R);
    const [x2, y2] = pt(b, R);
    return <path d={`M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`} stroke={c} strokeWidth={46} fill="none" />;
  };
  const [nx, ny] = pt(v, R - 50);
  const [sx, sy] = pt(1, R + 50);
  return (
    <Wrap kick="ANDROID: HOW CLOSE AM I?">
      {arc(0, 0.7, C.green)}
      {arc(0.7, 1.0, C.amber)}
      {arc(1.0, 1.2, C.red)}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.text} strokeWidth={10} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={22} fill={C.text} />
      <T x={cx - R} y={cy + 62} anchor="middle" size={30}>0</T>
      <T x={sx + 10} y={sy - 8} size={44} color={C.red} weight={700}>1.0</T>
      <T x={cx} y={560} anchor="middle" size={40} color={C.text} weight={700}>thermal headroom</T>
      <T x={cx} y={612} anchor="middle" size={30} color={C.red}>1.0 = SEVERE throttling</T>
      <Tag x={cx} y={692} text="VENDOR DOCS · ANDROID PowerManager" />
      <T x={cx} y={750} anchor="middle" size={26}>Needle position is illustrative.</T>

      <In at={0.1}>
        <Box x={880} y={20} w={800} h={110} color={C.violet} fill="#0B0D14" />
        <T x={920} y={88} size={34} color={C.violet}>getThermalHeadroom(seconds)</T>
        <rect x={1540} y={54} width={18} height={44} fill={C.violet} opacity={Math.floor(frame / 12) % 2} />
      </In>
      <In at={0.28}>
        <Box x={880} y={160} w={800} h={170} color={C.amber} />
        <T x={920} y={220} size={30} color={C.amber}>IT TRACKS SLOW SENSORS</T>
        <T x={920} y={270} size={30} color={C.text}>"such as the skin temperature</T>
        <T x={920} y={308} size={30} color={C.text}>sensor"</T>
      </In>
      <In at={0.4}>
        <Heat x={1200} y={430} w={200} h={60} n={4} />
        <Phone id="hr" x={1220} y={440} w={160} h={310} heat={0.8} spread={0.8} />
        <line x1={1040} y1={600} x2={1206} y2={600} stroke={C.amber} strokeWidth={5} />
        <circle cx={1206} cy={600} r={10 + Math.sin(frame / 8) * 4} fill={C.amber} />
        <T x={880} y={560} size={30} color={C.text}>"SKIN" =</T>
        <T x={880} y={650} size={28}>the outside</T>
        <T x={1420} y={560} size={28} color={C.text}>the part</T>
        <T x={1420} y={600} size={28} color={C.text}>you hold</T>
      </In>
    </Wrap>
  );
};

const Shed: React.FC = () => {
  const { frame } = useT();
  const items: [string, string][] = [
    ["Charging slows or stops", C.green],
    ["Screen dims or goes black", C.amber],
    ["Cellular signal might weaken", C.violet],
    ["Camera flash may be disabled", C.cyan],
    ["Some apps run slower", C.pink],
  ];
  const active = Math.floor(frame / 30) % items.length;
  return (
    <Wrap kick="APPLE'S LIST FOR A TOO-HOT IPHONE">
      <Heat x={80} y={100} w={300} h={90} n={5} />
      <Phone id="sh" x={80} y={110} w={300} h={580} heat={0.95} spread={0.85}>
        <rect x={110} y={140} width={240} height={520} rx={24} fill="#000" opacity={0.25 + 0.25 * Math.sin(frame / 16)} />
        <T x={230} y={420} anchor="middle" size={46} color={C.text} weight={700}>TOO HOT</T>
      </Phone>
      {items.map(([name, c], i) => {
        const y = 40 + i * 112;
        const on = i === active;
        return (
          <In key={name} at={0.04 + i * 0.075}>
            <Box x={500} y={y} w={1180} h={92} color={on ? c : C.panelEdge} sw={on ? 4 : 2} />
            <circle cx={556} cy={y + 46} r={on ? 18 : 12} fill={c} />
            <T x={604} y={y + 59} size={38} color={C.text}>{name}</T>
            <Flow x1={1450} y1={y + 22} x2={1450} y2={y + 76} color={c} n={3} r={7} speed={on ? 0.03 : 0.012} />
            <T x={1640} y={y + 59} anchor="end" size={30} color={c}>SHED</T>
          </In>
        );
      })}
      <In at={0.3}>
        <Tag x={760} y={650} text="VENDOR DOCS · APPLE SUPPORT" />
        <Tag x={1370} y={650} text="SPEC: USE AT 0–35 °C AIR" color={C.cyan} />
        <T x={1090} y={730} anchor="middle" size={34} color={C.text}>Less work, less power, less heat.</T>
      </In>
    </Wrap>
  );
};

const Act: React.FC = () => {
  const { frame, d } = useT();
  const cool = lin(frame, d, 0.1, 0.9);
  const items: [string, string][] = [
    ["Unplug it, take off the case", C.green],
    ["Move it out of the sun", C.amber],
    ["Battery screen: find the app or update", C.violet],
    ["Poor signal? Use Wi-Fi if it is stronger", C.cyan],
    ["Hot for days, unexplained? Get it checked", C.red],
  ];
  const now = Math.floor(lin(frame, d, 0.02, 0.92) * 5);
  return (
    <Wrap kick="WHAT TO DO TODAY">
      {items.map(([name, c], i) => {
        const y = 30 + i * 128;
        const on = i === Math.min(4, now);
        return (
          <In key={name} at={0.03 + i * 0.08}>
            <Box x={0} y={y} w={1180} h={106} color={on ? c : C.panelEdge} sw={on ? 4 : 2} />
            <circle cx={66} cy={y + 53} r={30} fill={c} opacity={on ? 1 : 0.55} />
            <T x={66} y={y + 66} anchor="middle" size={36} color="#08090D" weight={700}>{i + 1}</T>
            <T x={126} y={y + 66} size={36} color={C.text}>{name}</T>
            {on ? <Flow x1={20} y1={y + 94} x2={1160} y2={y + 94} color={c} n={14} r={4} speed={0.01} /> : null}
          </In>
        );
      })}
      <Heat x={1300} y={110} w={300} h={90} n={5} strength={1 - cool * 0.75} />
      <Phone id="ac" x={1300} y={120} w={300} h={560} heat={0.95 - cool * 0.7} spread={0.8 - cool * 0.3} />
      <T x={1450} y={730} anchor="middle" size={30} color={cool > 0.5 ? C.green : HOT}>
        {cool > 0.5 ? "COOLING" : "STILL HOT"}
      </T>
      <T x={0} y={736} size={26}>Steps drawn from Apple and Google support pages.</T>
    </Wrap>
  );
};

const End: React.FC = () => {
  const { frame } = useT();
  return (
    <Wrap kick="SO">
      <Heat x={90} y={140} w={320} h={120} n={6} />
      <Phone id="ed" x={90} y={150} w={320} h={590} heat={0.8} spread={0.95} />
      {[0, 1, 2].map((i) => {
        const t = frac(frame / 70 + i / 3);
        return (
          <rect
            key={i}
            x={90 - t * 70}
            y={150 - t * 70}
            width={320 + t * 140}
            height={590 + t * 140}
            rx={60 + t * 60}
            fill="none"
            stroke={HOT}
            strokeWidth={4}
            opacity={(1 - t) * 0.5}
          />
        );
      })}
      <T x={560} y={230} size={72} color={C.text} weight={800} sans>Your phone isn't hot</T>
      <T x={560} y={320} size={72} color={C.text} weight={800} sans>for no reason.</T>
      <In at={0.25}>
        <T x={560} y={470} size={72} color={HOT} weight={800} sans>Its whole body is</T>
        <T x={560} y={560} size={72} color={HOT} weight={800} sans>the cooling system.</T>
      </In>
      <In at={0.35}>
        <Flow x1={560} y1={660} x2={1620} y2={660} color={HOT} n={20} spread={40} speed={0.008} />
        <T x={560} y={726} size={30}>power in → heat → out through the surface</T>
      </In>
    </Wrap>
  );
};

const KINDS: Record<Kind, React.FC> = {
  hook: Hook,
  energy: Energy,
  joule: Joule,
  nofan: NoFan,
  study: Study,
  budget: Budget,
  signal: Signal,
  retry: Retry,
  background: Background,
  charging: Charging,
  stack: Stack,
  levels: Levels,
  headroom: Headroom,
  shed: Shed,
  act: Act,
  end: End,
};

export const PhoneHeatScene: React.FC<PhoneHeatSceneProps> = ({ kind }) => {
  const Scene = KINDS[kind];
  return <Scene />;
};
