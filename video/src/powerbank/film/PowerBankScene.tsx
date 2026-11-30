import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement } from "../../kit/film";
import { lin, prog, rnd } from "../../kit/core";

type Kind =
  | "hook"
  | "belief"
  | "cell"
  | "boost"
  | "math"
  | "losses"
  | "standard"
  | "label"
  | "ninevolt"
  | "phone"
  | "reveal"
  | "leds"
  | "airline"
  | "limit"
  | "stakes"
  | "end";

export interface PowerBankSceneProps {
  kind: Kind;
  lines?: string[];
}

/* ------------------------------------------------------------- sources -- *
 *  - Xiaomi Power Bank 10000 (Integrated Cable) 2027, model P15, spec page:
 *    "Rated capacity* 5500mAh (5V 3A)", "Rated energy 37Wh (3.7V 10000mAh)",
 *    "*minimum output capacity ... when discharged at 5V 3A". Outputs 5/9/12 V.
 *  - Anker blog "Why Your 10,000mAh Power Bank Isn't Actually 10,000mAh":
 *    3.7 V nominal, 37 Wh, 37/5 = 7,400 mAh, boost converters ~85-90 %,
 *    a 10,000 mAh bank delivers 6,000-6,500 mAh.
 *  - Anker support "Detailed Explanation of Power Bank Silk Screen Details":
 *    cells 3.6 V nominal; "the typical voltage of a phone is 3.87V".
 *  - GB/T 35590-2017 (issued 2017-12-29, in force 2018-07-01): marking of
 *    rated capacity and cell rated energy; 4.3.4 efficiency >= 80 % if none
 *    is indicated; 4.3.1 effective output not lower than rated capacity.
 *  - Google Pixel tech specs: Pixel 11 "Typical 4985 mAh (minimum 4840 mAh)".
 *  - Injoinic IP5306 datasheet V1.10: "voltage based fuel gauge" with 1-4
 *    LEDs; 4.2 V charge target; 3.0-4.4 V battery operating range.
 *  - TI SLUAAA1 (2021): voltage-based SOC error grows with varying load,
 *    temperature extremes and cycle count.
 *  - FAA PackSafe: lithium ion limited to 100 Wh per battery; 101-160 Wh with
 *    airline approval; spare batteries and power banks carry-on only;
 *    "multiply the battery voltage by the Amp hours".
 *  - Anker Prime Power Bank (26K, 300W), A110A: 26,250 mAh (99.75 Wh).
 *  Everything else on screen is OUR ARITHMETIC on those figures.
 */

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 28 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const p = frame / d;
  const zoom = 1.0 + p * 0.05;
  const driftY = (p - 0.5) * -24;
  const driftX = Math.sin(p * Math.PI * 2) * 14;
  const gridPos = (frame * 1.4) % 96;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Ground />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.032) 1px, transparent 1px)," +
            "linear-gradient(to bottom, rgba(255,255,255,0.032) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
          backgroundPosition: `${gridPos}px ${gridPos}px`,
          maskImage: "radial-gradient(ellipse 100% 100% at 50% 50%, black 0%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 100% 100% at 50% 50%, black 0%, transparent 100%)",
          pointerEvents: "none",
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
          gap,
          padding: `44px ${FILM.pad}px 136px`,
          boxSizing: "border-box",
          transform: `scale(${zoom}) translate(${driftX}px, ${driftY}px)`,
          transformOrigin: "center center",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

const Head: React.FC<{ text: string; color?: string }> = ({ text, color = C.dim }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 26,
        letterSpacing: "0.3em",
        color,
        opacity: prog(frame, 0, 14),
        textAlign: "center",
      }}
    >
      {text}
    </div>
  );
};

const Note: React.FC<{ children: React.ReactNode; color?: string; at?: number; size?: number }> = ({
  children,
  color = C.dim,
  at = 0,
  size = 27,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: "0.05em",
        color,
        opacity: prog(frame, at, 18),
        textAlign: "center",
        lineHeight: 1.4,
        maxWidth: 1600,
      }}
    >
      {children}
    </div>
  );
};

/* The honesty label. It sits next to the number it qualifies. */
const TAG = {
  spec: C.green,
  std: C.amber,
  gov: C.amber,
  ours: C.cyan,
  illus: C.dim,
  label: C.red,
};

const Tag: React.FC<{ text: string; color: string; at?: number; size?: number }> = ({
  text,
  color,
  at = 0,
  size = 26,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: "inline-block",
        width: "fit-content",
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: "0.08em",
        color,
        border: `2px solid ${color}`,
        borderRadius: 8,
        padding: "4px 14px",
        background: "rgba(8,9,13,0.6)",
        opacity: prog(frame, at, 14),
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const Card: React.FC<{
  children: React.ReactNode;
  color?: string;
  at?: number;
  width?: number | string;
  pad?: string;
  glow?: number;
  style?: React.CSSProperties;
}> = ({ children, color = C.panelEdge, at = 0, width, pad = "22px 30px", glow = 0, style }) => {
  const frame = useCurrentFrame();
  const q = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        padding: pad,
        borderRadius: 18,
        background: C.panel,
        border: `2px solid ${color}`,
        boxSizing: "border-box",
        opacity: q,
        transform: `translateY(${(1 - q) * 16}px)`,
        boxShadow: glow > 0 ? `0 0 ${40 * glow}px ${color}55` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; mono?: boolean }> = ({
  children,
  size = 44,
  color = C.text,
  mono = false,
}) => (
  <div
    style={{
      fontFamily: mono ? F.mono : F.sans,
      fontWeight: 800,
      fontSize: size,
      color,
      lineHeight: 1.15,
      letterSpacing: mono ? "0.01em" : "-0.02em",
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </div>
);

const Lab: React.FC<{ text: string; color?: string; size?: number }> = ({ text, color = C.dim, size = 26 }) => (
  <div style={{ fontFamily: F.mono, fontSize: size, letterSpacing: "0.16em", color, whiteSpace: "nowrap" }}>
    {text}
  </div>
);

/* A strike line drawn over whatever it wraps. */
const Struck: React.FC<{ children: React.ReactNode; p: number; color?: string }> = ({
  children,
  p,
  color = C.red,
}) => (
  <div style={{ position: "relative", display: "inline-block" }}>
    {children}
    <div
      style={{
        position: "absolute",
        left: -8,
        right: -8,
        top: "52%",
        height: 6,
        borderRadius: 3,
        background: color,
        transform: `scaleX(${p})`,
        transformOrigin: "left center",
      }}
    />
  </div>
);

/* ------------------------------------------------------------- drawings -- */

/* Dots travelling along a straight segment, forever. */
const Stream: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  n: number;
  perSec: number;
  r: number;
  color: string;
  seed?: number;
  jitter?: number;
}> = ({ x1, y1, x2, y2, n, perSec, r, color, seed = 1, jitter = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = (((frame * perSec) / 30 + i / n) % 1 + 1) % 1;
        const j = (rnd(seed * 13 + i) - 0.5) * jitter;
        const fade = Math.min(1, t * 8, (1 - t) * 8);
        return (
          <circle
            key={i}
            cx={x1 + (x2 - x1) * t}
            cy={y1 + (y2 - y1) * t + j}
            r={r}
            fill={color}
            opacity={0.9 * fade}
          />
        );
      })}
    </g>
  );
};

/* A phone outline with a battery level inside. */
const Phone: React.FC<{ w: number; h: number; fill: number; color?: string; dim?: boolean }> = ({
  w,
  h,
  fill,
  color = C.cyan,
  dim = false,
}) => {
  const f = Math.max(0, Math.min(1, fill));
  const ix = w * 0.12;
  const iy = h * 0.09;
  const iw = w - ix * 2;
  const ih = h - iy * 2;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ overflow: "visible" }}>
      <rect x={2} y={2} width={w - 4} height={h - 4} rx={w * 0.16} fill="#0B0D14" stroke={dim ? C.faint : C.text} strokeWidth={3} />
      <rect x={ix} y={iy} width={iw} height={ih} rx={w * 0.08} fill="rgba(255,255,255,0.04)" />
      <rect
        x={ix}
        y={iy + ih * (1 - f)}
        width={iw}
        height={ih * f}
        rx={w * 0.08}
        fill={color}
        opacity={dim ? 0.35 : 0.85}
      />
      <rect x={w / 2 - w * 0.14} y={h * 0.035} width={w * 0.28} height={5} rx={2.5} fill={C.faint} />
    </svg>
  );
};

/* The illustrative Li-ion discharge curve: 4.2 V full, ~3.0 V empty, with
 * a long gently sloping middle. Shape is a drawing; the end points are the
 * IP5306 charge target (4.2 V) and its minimum operating voltage (3.0 V). */
const vOf = (s: number) => {
  if (s < 0.08) return 4.2 - (s / 0.08) * 0.22;
  if (s < 0.86) return 3.98 - ((s - 0.08) / 0.78) * 0.38;
  return 3.6 - Math.pow((s - 0.86) / 0.14, 1.6) * 0.6;
};

/* --------------------------------------------------------------- numbers -- */
/* All of these are OUR ARITHMETIC on the sourced inputs listed at the top. */
const BANK_WH = 37; // 10,000 mAh x 3.7 V (Xiaomi prints 37 Wh)
const AT5 = 7400; // 37 Wh / 5 V
const RATED = 5500; // Xiaomi rated capacity at 5 V (spec)
const OUT_WH = 27.5; // 5,500 mAh x 5 V
const PHONE_MAH = 4985; // Pixel 11 typical (Google spec)
const PHONE_V = 3.87; // Anker: typical phone cell voltage
const PHONE_WH = (PHONE_MAH * PHONE_V) / 1000; // 19.29
const CHARGES = OUT_WH / PHONE_WH; // 1.43

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/* ------------------------------------------------------------------ scene -- */

export const PowerBankScene: React.FC<PowerBankSceneProps> = (p) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);

  switch (p.kind) {
    /* s01 — the expectation, already broken, with the reversal as the title. */
    case "hook": {
      const strike = lin(frame, d, 0.26, 0.34);
      /* phase-locked so the scene midpoint sits in the "filled" hold */
      const cyc = ((((frame - d / 2) / 165 + 0.75) % 1) + 1) % 1;
      const f1 = Math.min(1, cyc / 0.3);
      const f2 = Math.max(0, Math.min(CHARGES - 1, ((cyc - 0.3) / 0.15) * (CHARGES - 1)));
      const hf = Math.min(1, cyc / 0.38);
      const h2 = Math.max(0, Math.min(1, (cyc - 0.4) / 0.38));
      return (
        <Wrap gap={34}>
          <Head text="WHY A POWER BANK NEVER MATCHES ITS LABEL" />
          <Statement lines={p.lines ?? []} accent={1} size={76} />
          <div style={{ display: "flex", gap: 40, alignItems: "stretch" }}>
            <Card color={C.red} width={740} at={16}>
              <Lab text="WHAT THE LABEL SUGGESTS" color={C.red} />
              <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 16 }}>
                <Phone w={62} h={112} fill={hf} color={C.red} dim />
                <Phone w={62} h={112} fill={h2} color={C.red} dim />
                <Struck p={strike}>
                  <Big mono size={40}>10,000 ÷ 4,985 = 2.0</Big>
                </Struck>
              </div>
              <div style={{ marginTop: 16 }}>
                <Tag text="LABEL MATH · mAh ÷ mAh" color={TAG.label} at={24} />
              </div>
            </Card>
            <Card color={C.cyan} width={740} at={30} glow={0.4}>
              <Lab text="WHAT THE ENERGY ALLOWS" color={C.cyan} />
              <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 16 }}>
                <Phone w={62} h={112} fill={f1} />
                <Phone w={62} h={112} fill={f2} />
                <Big mono size={60} color={C.cyan}>≈ 1.4</Big>
                <Big size={34} color={C.dim}>full charges</Big>
              </div>
              <div style={{ marginTop: 16 }}>
                <Tag text="OUR ARITHMETIC · PIXEL 11" color={TAG.ours} at={38} />
              </div>
            </Card>
          </div>
        </Wrap>
      );
    }

    /* s02 — the belief: mAh poured like litres. Then the break. */
    case "belief": {
      const W = 1460;
      const H = 330;
      const stamp = prog(frame, 0.3 * d, 16);
      const fillBank = 1 - ((frame % 120) / 120) * 0.5;
      return (
        <Wrap gap={26}>
          <Head text="THE BELIEF" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* the bank */}
            <rect x={40} y={60} width={420} height={210} rx={30} fill="#0B0D14" stroke={C.text} strokeWidth={3} />
            <rect x={60} y={80 + 170 * (1 - fillBank)} width={380} height={170 * fillBank} rx={18} fill={C.violet} opacity={0.5} />
            <text x={250} y={180} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontWeight={700} fontSize={52}>
              10,000 mAh
            </text>
            <text x={250} y={312} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.14em">
              ON THE BOX
            </text>
            {/* the pour */}
            <Stream x1={480} y1={165} x2={1000} y2={165} n={16} perSec={0.55} r={9} color={C.violet} />
            <path d="M 990 140 L 1030 165 L 990 190 Z" fill={C.violet} opacity={0.8} />
            {/* the phone */}
            <rect x={1060} y={20} width={150} height={270} rx={26} fill="#0B0D14" stroke={C.text} strokeWidth={3} />
            <rect x={1078} y={50 + 210 * (1 - (1 - fillBank) * 2)} width={114} height={210 * (1 - fillBank) * 2} rx={12} fill={C.violet} opacity={0.6} />
            <text x={1330} y={150} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontWeight={700} fontSize={40}>
              10,000
            </text>
            <text x={1330} y={196} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontWeight={700} fontSize={40}>
              mAh?
            </text>
          </svg>
          <div
            style={{
              opacity: stamp,
              transform: `scale(${1.25 - 0.25 * stamp}) rotate(-1.5deg)`,
              fontFamily: F.mono,
              fontWeight: 700,
              fontSize: 40,
              letterSpacing: "0.1em",
              color: C.red,
              border: `4px solid ${C.red}`,
              borderRadius: 12,
              padding: "10px 28px",
            }}
          >
            mAh MEASURES CHARGE, NOT ENERGY
          </div>
          <Card color={C.cyan} at={0.4 * d} pad="18px 34px">
            <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
              <Big mono size={40} color={C.cyan}>ENERGY (Wh) = VOLTS × AMP-HOURS</Big>
              <Tag text="FAA PACKSAFE FORMULA" color={TAG.gov} at={0.4 * d + 10} />
            </div>
          </Card>
        </Wrap>
      );
    }

    /* s03 — the cell: where the label's number is counted. */
    case "cell": {
      const W = 980;
      const H = 540;
      const x0 = 120;
      const x1 = 940;
      const yV = (v: number) => 40 + ((4.4 - v) / 1.6) * 420;
      const pts = Array.from({ length: 101 }, (_, i) => {
        const s = i / 100;
        return `${x0 + s * (x1 - x0)},${yV(vOf(s))}`;
      }).join(" ");
      const draw = lin(frame, d, 0.0, 0.3);
      const s = (frame / 200) % 1;
      const dx = x0 + s * (x1 - x0);
      const dy = yV(vOf(s));
      /* The reading rides above-right of the dot on the gentle slope. On the
       * steep end it moves below-left, the one region the curve never enters,
       * so it can neither be clamped under the halo nor hit the nominal label. */
      const steep = s > 0.86;
      const lx = steep ? dx - 26 : dx + 20;
      const ly = steep ? dy + 40 : dy - 26;
      return (
        <Wrap gap={24}>
          <Head text="INSIDE THE BANK: LITHIUM-ION CELLS" />
          <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              {/* axes */}
              <line x1={x0} y1={yV(4.4)} x2={x0} y2={yV(2.8)} stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
              <line x1={x0} y1={yV(2.8)} x2={x1} y2={yV(2.8)} stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
              {[3.0, 3.7, 4.2].map((v) => (
                <text key={v} x={x0 - 14} y={yV(v) + 9} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                  {v.toFixed(1)}
                </text>
              ))}
              <text x={(x0 + x1) / 2} y={H - 22} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.12em">
                FULL → CHARGE DELIVERED → EMPTY
              </text>
              <text x={x0 - 14} y={26} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                V
              </text>
              {/* nominal line */}
              <line x1={x0} y1={yV(3.7)} x2={x1} y2={yV(3.7)} stroke={C.amber} strokeWidth={3} strokeDasharray="12 10" opacity={0.85} />
              <text x={x0 + 20} y={yV(3.7) + 50} textAnchor="start" fill={C.amber} fontFamily={F.mono} fontSize={26} fontWeight={700}>
                NOMINAL ≈ 3.7 V · LABEL COUNTS HERE
              </text>
              {/* the curve */}
              <polyline
                points={pts}
                fill="none"
                stroke={C.cyan}
                strokeWidth={5}
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - Math.max(0.02, draw)}
              />
              <circle cx={dx} cy={dy} r={22} fill={C.cyan} opacity={0.15} />
              <circle cx={dx} cy={dy} r={10} fill={C.cyan} />
              <text x={lx} y={ly} textAnchor={steep ? "end" : "start"} fill={C.text} fontFamily={F.mono} fontSize={28} fontWeight={700}>
                {vOf(s).toFixed(2)} V
              </text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 600 }}>
              <Card color={C.green} at={10} pad="16px 24px">
                <Big mono size={44}>4.2 V full</Big>
                <div style={{ marginTop: 8 }}><Tag text="IP5306 DATASHEET" color={TAG.spec} at={14} /></div>
              </Card>
              <Card color={C.amber} at={22} pad="16px 24px">
                <Big mono size={44}>3.6–3.7 V nominal</Big>
                <div style={{ marginTop: 8 }}><Tag text="XIAOMI · ANKER SPECS" color={TAG.spec} at={26} /></div>
              </Card>
              <Card color={C.red} at={34} pad="16px 24px">
                <Big mono size={44}>≈ 3.0 V empty</Big>
                <div style={{ marginTop: 8 }}><Tag text="IP5306 DATASHEET" color={TAG.spec} at={38} /></div>
              </Card>
            </div>
          </div>
          <Tag text="CURVE SHAPE: ILLUSTRATIVE" color={TAG.illus} at={40} />
        </Wrap>
      );
    }

    /* s04 — USB is 5 V and up; a boost converter steps it up. */
    case "boost": {
      const W = 1600;
      const H = 470;
      const outs = [5, 9, 12];
      const vi = Math.floor(frame / 75) % 3;
      const vout = outs[vi];
      const nOut = Math.max(4, Math.round((18 * 3.7) / vout));
      const sw = (frame * 4) % 80;
      const sq = Array.from({ length: 9 }, (_, k) => {
        const x = 640 + k * 40 - (sw % 40);
        const hi = (k + Math.floor(sw / 40)) % 2 === 0;
        return `L ${x} ${hi ? 330 : 370} L ${x + 40} ${hi ? 330 : 370}`;
      }).join(" ");
      return (
        <Wrap gap={22}>
          <Head text="USB DOES NOT RUN AT 3.7 VOLTS" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <defs>
              <clipPath id="pb-sq">
                <rect x={640} y={310} width={320} height={80} />
              </clipPath>
            </defs>
            {/* cell */}
            <rect x={40} y={110} width={300} height={200} rx={24} fill="#0B0D14" stroke={C.violet} strokeWidth={3} />
            <text x={190} y={190} textAnchor="middle" fill={C.violet} fontFamily={F.mono} fontSize={30} letterSpacing="0.12em">
              CELL
            </text>
            <text x={190} y={258} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontWeight={700} fontSize={58}>
              3.7 V
            </text>
            {/* low-volt, high-current stream */}
            <Stream x1={350} y1={210} x2={600} y2={210} n={18} perSec={0.6} r={8} color={C.violet} jitter={44} seed={3} />
            {/* boost converter */}
            <rect x={610} y={60} width={380} height={340} rx={24} fill="#0B0D14" stroke={C.amber} strokeWidth={3} />
            <text x={800} y={108} textAnchor="middle" fill={C.amber} fontFamily={F.mono} fontSize={28} letterSpacing="0.1em">
              BOOST CONVERTER
            </text>
            <path
              d={`M 650 210 ${Array.from({ length: 6 }, () => "a 24 24 0 0 1 48 0").join(" ")} L 950 210`}
              fill="none"
              stroke={C.amber}
              strokeWidth={5}
            />
            <text x={800} y={280} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
              SWITCHING
            </text>
            <path d={`M 600 370 ${sq}`} fill="none" stroke={C.amber} strokeWidth={3} clipPath="url(#pb-sq)" opacity={0.9} />
            {/* high-volt, lower-current stream */}
            <Stream x1={1000} y1={210} x2={1250} y2={210} n={nOut} perSec={0.6} r={8} color={C.cyan} jitter={10} seed={5} />
            {/* USB port */}
            <rect x={1260} y={110} width={300} height={200} rx={24} fill="#0B0D14" stroke={C.cyan} strokeWidth={3} />
            <text x={1410} y={190} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={30} letterSpacing="0.12em">
              USB OUT
            </text>
            <text x={1410} y={258} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontWeight={700} fontSize={58}>
              {vout} V
            </text>
            {/* voltage bars */}
            <text x={190} y={360} textAnchor="middle" fill={C.violet} fontFamily={F.mono} fontSize={26}>
              MORE CURRENT
            </text>
            <text x={190} y={396} textAnchor="middle" fill={C.violet} fontFamily={F.mono} fontSize={26}>
              LOWER VOLTS
            </text>
            <text x={1410} y={360} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26}>
              LESS CURRENT
            </text>
            <text x={1410} y={396} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26}>
              HIGHER VOLTS
            </text>
          </svg>
          <div style={{ display: "flex", gap: 24 }}>
            <Tag text="OUTPUTS 5 / 9 / 12 V · XIAOMI P15 SPEC" color={TAG.spec} at={16} />
            <Tag text="SCHEMATIC" color={TAG.illus} at={24} />
          </div>
          <Note at={30} color={C.text}>
            ENERGY CANNOT GROW. VOLTS UP MEANS MILLIAMP-HOURS DOWN.
          </Note>
        </Wrap>
      );
    }

    /* s05 — area = energy. The same 37 Wh, two shapes. */
    case "math": {
      const W = 820;
      const H = 600;
      const ox = 110;
      const oy = 520;
      const sx = 66; // px per volt
      const sy = 44; // px per amp-hour
      const t = 0.5 - 0.5 * Math.cos((frame / 150) * Math.PI * 2);
      const v = 3.7 + (5 - 3.7) * t;
      const ah = BANK_WH / v;
      /* The readout snaps volts to 0.1 and derives amp-hours from the snapped
       * value, shown to 2 decimals, so every pair multiplies to 37.0 Wh. */
      const vShow = Math.round(v * 10) / 10;
      const ahShow = BANK_WH / vShow;
      return (
        <Wrap gap={24}>
          <Head text="COUNT IN WATT-HOURS: VOLTS × AMP-HOURS" />
          <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              <line x1={ox} y1={oy} x2={ox + 10 * sx} y2={oy} stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
              <line x1={ox} y1={oy} x2={ox} y2={oy - 11 * sy} stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
              {/* ghost outlines of the two endpoints */}
              <rect x={ox} y={oy - 10 * sy} width={3.7 * sx} height={10 * sy} fill="none" stroke={C.violet} strokeWidth={3} strokeDasharray="10 8" />
              <rect x={ox} y={oy - 7.4 * sy} width={5 * sx} height={7.4 * sy} fill="none" stroke={C.cyan} strokeWidth={3} strokeDasharray="10 8" />
              {/* the live shape */}
              <rect x={ox} y={oy - ah * sy} width={v * sx} height={ah * sy} fill={C.amber} opacity={0.3} />
              <rect x={ox} y={oy - ah * sy} width={v * sx} height={ah * sy} fill="none" stroke={C.amber} strokeWidth={4} />
              <text x={ox + (v * sx) / 2} y={oy - (ah * sy) / 2 + 16} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontWeight={700} fontSize={46}>
                37 Wh
              </text>
              {/* ticks */}
              {[3.7, 5].map((tv) => (
                <text key={tv} x={ox + tv * sx} y={oy + 36} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                  {tv} V
                </text>
              ))}
              {[7.4, 10].map((ta) => (
                <text key={ta} x={ox - 12} y={oy - ta * sy + 9} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                  {ta}
                </text>
              ))}
              <text x={ox + 6.6 * sx} y={oy + 36} fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
                VOLTS →
              </text>
              <text x={ox + 14} y={oy - 11 * sy + 6} fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
                AMP-HOURS
              </text>
              <text x={ox + v * sx + 18} y={oy - ah * sy + 30} fill={C.amber} fontFamily={F.mono} fontSize={28} fontWeight={700}>
                {vShow.toFixed(1)} V × {ahShow.toFixed(2)} Ah
              </text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 800 }}>
              <Card color={C.violet} at={8}>
                <Big mono size={42}>10,000 mAh × 3.7 V = 37 Wh</Big>
                <div style={{ marginTop: 10 }}>
                  <Tag text="SPEC FIGURE · XIAOMI PRINTS 37 Wh" color={TAG.spec} at={14} />
                </div>
              </Card>
              <Card color={C.cyan} at={24}>
                <Big mono size={42}>37 Wh ÷ 5 V = {fmt(AT5)} mAh</Big>
                <div style={{ marginTop: 10 }}>
                  <Tag text="OUR ARITHMETIC" color={TAG.ours} at={30} />
                </div>
              </Card>
              <Note at={40} color={C.text}>SAME AREA, DIFFERENT SHAPE. NOTHING LOST YET.</Note>
            </div>
          </div>
        </Wrap>
      );
    }

    /* s06 — the real losses: boost, circuit, cable. */
    case "losses": {
      const W = 1560;
      const H = 230;
      const frameT = frame;
      const heat = Array.from({ length: 12 }, (_, i) => {
        const t = ((frameT / 60 + i / 12) % 1 + 1) % 1;
        const x = i < 8 ? 660 + rnd(i * 3.3) * 260 : 1150 + rnd(i * 5.1) * 200;
        return { x, y: 120 - t * 110, o: (1 - t) * 0.9 };
      });
      const bar = (
        label: string,
        lo: number,
        hi: number,
        value: string,
        color: string,
        tag: string,
        tagColor: string,
        at: number,
      ) => {
        const q = prog(frame, at, 20);
        const scale = 860 / AT5;
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: q }}>
            <div style={{ width: 330 }}>
              <Lab text={label} color={color} />
            </div>
            <div style={{ position: "relative", width: 860, height: 50, background: "rgba(255,255,255,0.05)", borderRadius: 8 }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: lo * scale * q, background: color, opacity: 0.85, borderRadius: 8 }} />
              {hi > lo ? (
                <div
                  style={{
                    position: "absolute",
                    left: lo * scale,
                    top: 0,
                    bottom: 0,
                    width: (hi - lo) * scale * q,
                    background: color,
                    opacity: 0.35,
                  }}
                />
              ) : null}
              <div
                style={{
                  position: "absolute",
                  left: 18,
                  top: 6,
                  fontFamily: F.mono,
                  fontWeight: 700,
                  fontSize: 32,
                  color: C.bg,
                }}
              >
                {value}
              </div>
            </div>
            <Tag text={tag} color={tagColor} at={at + 8} />
          </div>
        );
      };
      return (
        <Wrap gap={22}>
          <Head text="THEN THE REAL LOSSES" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <rect x={40} y={140} width={W - 80} height={50} rx={25} fill="rgba(255,255,255,0.04)" stroke={C.panelEdge} strokeWidth={2} />
            <Stream x1={60} y1={165} x2={W - 60} y2={165} n={30} perSec={0.35} r={8} color={C.cyan} seed={7} />
            <rect x={640} y={124} width={300} height={82} rx={14} fill="none" stroke={C.amber} strokeWidth={3} />
            <text x={790} y={230} textAnchor="middle" fill={C.amber} fontFamily={F.mono} fontSize={26}>BOOST CIRCUIT</text>
            <text x={1250} y={230} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>CABLE</text>
            {heat.map((h, i) => (
              <circle key={i} cx={h.x} cy={h.y} r={7} fill={C.red} opacity={h.o} />
            ))}
            <text x={60} y={60} fill={C.red} fontFamily={F.mono} fontSize={28} fontWeight={700}>
              HEAT ↑ 10–15% IN THE BOOST STEP
            </text>
          </svg>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {bar("NO LOSSES", AT5, AT5, "7,400 mAh", C.violet, "OUR ARITHMETIC", TAG.ours, 10)}
            {bar("85–90% BOOST", 6290, 6660, "6,290–6,660", C.amber, "OUR ARITHMETIC", TAG.ours, 24)}
            {bar("ANKER ESTIMATE", 6000, 6500, "6,000–6,500", C.green, "VENDOR DOCS · ANKER", TAG.spec, 38)}
          </div>
          <Note at={50}>ALL AT 5 V · 85–90% BOOST EFFICIENCY IS ANKER'S FIGURE</Note>
        </Wrap>
      );
    }

    /* s07 — the origin: a national standard that splits the label in two. */
    case "standard": {
      const rows = [
        { t: "MARKING · TYPE AND RATED ENERGY OF THE CELL", s: "Wh, AT THE CELL" },
        { t: "MARKING · RATED CAPACITY", s: "mAh, AS DELIVERED AT THE OUTPUT" },
        { t: "4.3.1 · OUTPUT NOT LOWER THAN RATED CAPACITY", s: "AT NORMAL TEMPERATURE" },
        { t: "4.3.4 · CONVERSION EFFICIENCY ≥ 80%", s: "IF THE MAKER STATES NONE" },
      ];
      const hi = Math.floor(frame / 70) % rows.length;
      return (
        <Wrap gap={26}>
          <Head text="THIS IS WRITTEN DOWN" />
          <div style={{ display: "flex", gap: 36, alignItems: "stretch" }}>
            <Card color={C.amber} width={560} at={0} glow={0.3}>
              <Lab text="CHINA · NATIONAL STANDARD" color={C.amber} />
              <div style={{ marginTop: 14 }}>
                <Big mono size={54}>GB/T 35590</Big>
                <Big mono size={54} color={C.amber}>-2017</Big>
              </div>
              <div style={{ marginTop: 16, fontFamily: F.sans, fontWeight: 700, fontSize: 32, lineHeight: 1.25, color: C.text }}>
                Power banks for portable digital equipment
              </div>
              <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
                <Lab text="ISSUED 2017-12-29" color={C.dim} />
                <Lab text="IN FORCE 2018-07-01" color={C.dim} />
              </div>
            </Card>
            <Card width={1020} at={12} pad="22px 26px">
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {rows.map((r, i) => {
                  const on = i === hi;
                  const q = prog(frame, 16 + i * 10, 16);
                  return (
                    <div
                      key={r.t}
                      style={{
                        padding: "12px 20px",
                        borderRadius: 12,
                        border: `2px solid ${on ? C.amber : C.panelEdge}`,
                        background: on ? "rgba(251,191,36,0.10)" : "#0B0D14",
                        opacity: q,
                      }}
                    >
                      <div style={{ fontFamily: F.mono, fontSize: 28, fontWeight: 700, color: on ? C.text : C.dim }}>{r.t}</div>
                      <div style={{ fontFamily: F.mono, fontSize: 26, color: on ? C.amber : C.faint, marginTop: 4 }}>{r.s}</div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>
          <Tag text="STANDARD TEXT · GB/T 35590-2017 (ENGLISH TRANSLATION)" color={TAG.std} at={30} />
        </Wrap>
      );
    }

    /* s08 — the evidence: one vendor spec sheet, both numbers. */
    case "label": {
      const rows: [string, string][] = [
        ["Product model", "P15"],
        ["Battery type", "Lithium-ion battery"],
        ["Rated capacity*", "5500mAh (5V 3A)"],
        ["Rated energy", "37Wh (3.7V 10000mAh)"],
      ];
      const hi = 2 + (Math.floor(frame / 60) % 2);
      return (
        <Wrap gap={24}>
          <Head text="ONE SPEC SHEET, BOTH NUMBERS" />
          <div style={{ display: "flex", gap: 36, alignItems: "stretch" }}>
            <Card width={980} at={0} pad="22px 28px">
              {rows.map(([k, v], i) => {
                const on = i === hi;
                return (
                  <div
                    key={k}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "14px 18px",
                      borderRadius: 10,
                      marginBottom: 8,
                      border: `2px solid ${on ? (i === 2 ? C.cyan : C.violet) : "transparent"}`,
                      background: on ? "rgba(255,255,255,0.05)" : "transparent",
                      opacity: prog(frame, 8 + i * 8, 14),
                    }}
                  >
                    <div style={{ fontFamily: F.sans, fontSize: 34, color: C.dim }}>{k}</div>
                    <div style={{ fontFamily: F.mono, fontSize: 36, fontWeight: 700, color: i === 2 ? C.cyan : i === 3 ? C.violet : C.text }}>
                      {v}
                    </div>
                  </div>
                );
              })}
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 10, lineHeight: 1.35, opacity: prog(frame, 44, 16) }}>
                *MINIMUM OUTPUT CAPACITY WHEN DISCHARGED AT 5V 3A
              </div>
            </Card>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 620, justifyContent: "center" }}>
              <Card color={C.cyan} at={30}>
                <Big mono size={40}>5,500 mAh × 5 V</Big>
                <Big mono size={40} color={C.cyan}>= 27.5 Wh out</Big>
              </Card>
              <Card color={C.violet} at={42}>
                <Big mono size={40}>27.5 ÷ 37 Wh</Big>
                <Big mono size={40} color={C.violet}>≥ 74% delivered</Big>
              </Card>
              <Tag text="OUR ARITHMETIC" color={TAG.ours} at={50} />
            </div>
          </div>
          <Tag text="VENDOR SPEC · XIAOMI POWER BANK 10000 (INTEGRATED CABLE) 2027" color={TAG.spec} at={20} />
        </Wrap>
      );
    }

    /* s09 — same energy at 9 V reads as even fewer mAh. */
    case "ninevolt": {
      const cols = [
        { v: 5, mah: OUT_WH / 5 },
        { v: 9, mah: OUT_WH / 9 },
        { v: 12, mah: OUT_WH / 12 },
      ];
      const hi = Math.floor(frame / 60) % 3;
      const maxH = 360;
      return (
        <Wrap gap={24}>
          <Head text="FAST CHARGING MOVES THE NUMBER AGAIN" />
          <div style={{ display: "flex", gap: 60, alignItems: "flex-end" }}>
            {cols.map((c, i) => {
              const on = i === hi;
              const q = prog(frame, 8 + i * 12, 22);
              const h = (c.mah / (OUT_WH / 5)) * maxH * q;
              const col = i === 0 ? C.cyan : i === 1 ? C.amber : C.pink;
              return (
                <div key={c.v} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: 380 }}>
                  <Big mono size={46} color={col}>{fmt(c.mah * 1000)} mAh</Big>
                  <div style={{ height: maxH, display: "flex", alignItems: "flex-end" }}>
                    <div
                      style={{
                        width: 200,
                        height: h,
                        borderRadius: 10,
                        background: col,
                        opacity: on ? 1 : 0.78,
                        boxShadow: on ? `0 0 40px ${col}88` : undefined,
                      }}
                    />
                  </div>
                  <Big mono size={52}>{c.v} V</Big>
                  <Lab text={`SAME ${OUT_WH} Wh`} color={C.dim} />
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 24 }}>
            <Tag text="27.5 Wh = 5,500 mAh × 5 V · OUR ARITHMETIC" color={TAG.ours} at={30} />
            <Tag text="5 / 9 / 12 V OUTPUTS · XIAOMI SPEC" color={TAG.spec} at={40} />
          </div>
          <Note at={50}>CONVERSION LOSSES AT EACH VOLTAGE IGNORED: THIS IS ONLY THE UNIT.</Note>
        </Wrap>
      );
    }

    /* s10 — the phone is counted at its own cell voltage. */
    case "phone": {
      const fill = 0.55 + 0.35 * Math.sin(frame / 40);
      return (
        <Wrap gap={26}>
          <Head text="YOUR PHONE IS COUNTED THE SAME WAY" />
          <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <Phone w={250} h={470} fill={fill} color={C.cyan} />
              <Lab text="PIXEL 11" color={C.text} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 1000 }}>
              <Card color={C.green} at={6}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Big mono size={48}>{fmt(PHONE_MAH)} mAh</Big>
                  <Tag text="GOOGLE SPEC · TYPICAL" color={TAG.spec} at={10} />
                </div>
              </Card>
              <Card color={C.amber} at={20}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Big mono size={48}>× {PHONE_V} V</Big>
                  <Tag text="ANKER DOCS · TYPICAL PHONE CELL" color={TAG.spec} at={24} />
                </div>
              </Card>
              <Card color={C.cyan} at={34} glow={0.5}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Big mono size={60} color={C.cyan}>≈ {PHONE_WH.toFixed(1)} Wh</Big>
                  <Tag text="OUR ARITHMETIC" color={TAG.ours} at={38} />
                </div>
              </Card>
            </div>
          </div>
          <Note at={46}>THE PHONE'S mAh IS AT ITS CELL VOLTAGE TOO. NOT AT 5 V.</Note>
        </Wrap>
      );
    }

    /* s11 — the reveal: energy ÷ energy. */
    case "reveal": {
      const cyc = ((((frame - d / 2) / 180 + 0.75) % 1) + 1) % 1;
      const f1 = Math.min(1, cyc / 0.3);
      const f2 = Math.max(0, Math.min(CHARGES - 1, ((cyc - 0.3) / 0.15) * (CHARGES - 1)));
      const strike = lin(frame, d, 0.25, 0.33);
      return (
        <Wrap gap={30}>
          <Head text="DIVIDE ENERGY BY ENERGY" />
          <Card color={C.cyan} at={0} pad="22px 44px" glow={0.5}>
            <Big mono size={66}>
              {OUT_WH} Wh ÷ {PHONE_WH.toFixed(1)} Wh <span style={{ color: C.cyan }}>≈ {CHARGES.toFixed(1)}</span>
            </Big>
          </Card>
          <div style={{ display: "flex", gap: 70, alignItems: "center" }}>
            <div style={{ display: "flex", gap: 30, alignItems: "flex-end" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <Phone w={140} h={260} fill={f1} />
                <Lab text="FULL" color={C.cyan} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <Phone w={140} h={260} fill={f2} />
                <Lab text={`${Math.round((CHARGES - 1) * 100)}%`} color={C.cyan} />
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <Struck p={strike}>
                <Big mono size={50} color={C.dim}>2.0 charges (label math)</Big>
              </Struck>
              <Big mono size={50} color={C.cyan}>≈ 1.4 charges, at most</Big>
              <Tag text="OUR ARITHMETIC · CEILING" color={TAG.ours} at={30} />
            </div>
          </div>
          <Note at={40}>THE PHONE'S OWN CHARGING CIRCUIT LOSES MORE AS HEAT. REAL RESULTS ARE LOWER.</Note>
        </Wrap>
      );
    }

    /* s12 — the battery lights are a voltage estimate. */
    case "leds": {
      const W = 1040;
      const H = 420;
      const N = 240; // frames shown in the window
      const vAt = (t: number) => {
        const base = 3.8 + 0.03 * Math.sin(t / 200);
        const load = Math.floor(t / 75) % 2 === 0;
        return base - (load ? 0.13 : 0) + (rnd(Math.floor(t / 3)) - 0.5) * 0.012;
      };
      const loadAt = (t: number) => Math.floor(t / 75) % 2 === 0;
      const vmin = 3.5;
      const vmax = 4.0;
      const yv = (v: number) => 30 + ((vmax - v) / (vmax - vmin)) * (H - 90);
      const xs = (k: number) => 80 + (k / N) * (W - 120);
      const pts: string[] = [];
      for (let k = 0; k <= N; k += 2) {
        const t = frame - N + k;
        pts.push(`${xs(k)},${yv(vAt(t))}`);
      }
      const vNow = vAt(frame);
      const lit = vNow >= 3.95 ? 4 : vNow >= 3.8 ? 3 : vNow >= 3.72 ? 2 : 1;
      const loadNow = loadAt(frame);
      const bands: React.ReactNode[] = [];
      for (let k = 0; k < N; k++) {
        const t = frame - N + k;
        if (loadAt(t) && (k === 0 || !loadAt(t - 1))) {
          let e = k;
          while (e < N && loadAt(frame - N + e)) e++;
          bands.push(
            <rect key={k} x={xs(k)} y={20} width={xs(e) - xs(k)} height={H - 70} fill={C.red} opacity={0.08} />,
          );
        }
      }
      return (
        <Wrap gap={24}>
          <Head text="EVEN THE BATTERY LIGHTS ARE A GUESS" />
          <div style={{ display: "flex", gap: 44, alignItems: "center" }}>
            <Card width={420} pad="28px 30px" at={0}>
              <Lab text="BANK READING" color={C.dim} />
              <div style={{ display: "flex", gap: 22, marginTop: 24, marginBottom: 24 }}>
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 30,
                      background: i < lit ? C.cyan : "#1A1D27",
                      boxShadow: i < lit ? `0 0 28px ${C.cyan}` : undefined,
                    }}
                  />
                ))}
              </div>
              <Big mono size={44}>{vNow.toFixed(2)} V</Big>
              <div style={{ marginTop: 12 }}>
                <Lab text={loadNow ? "PHONE CHARGING" : "AT REST"} color={loadNow ? C.red : C.green} />
              </div>
            </Card>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              {bands}
              {[3.72, 3.8, 3.95].map((v) => (
                <g key={v}>
                  <line x1={80} y1={yv(v)} x2={W - 40} y2={yv(v)} stroke={C.faint} strokeWidth={2} strokeDasharray="8 8" />
                  <text x={70} y={yv(v) + 9} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                    {v.toFixed(2)}
                  </text>
                </g>
              ))}
              <polyline points={pts.join(" ")} fill="none" stroke={C.cyan} strokeWidth={4} strokeLinejoin="round" />
              <circle cx={xs(N)} cy={yv(vNow)} r={10} fill={C.cyan} />
              <text x={80} y={H - 16} fill={C.dim} fontFamily={F.mono} fontSize={26}>
                CELL VOLTAGE · RED = UNDER LOAD · LINES = LED STEPS
              </text>
            </svg>
          </div>
          <div style={{ display: "flex", gap: 22 }}>
            <Tag text="“VOLTAGE BASED FUEL GAUGE” · IP5306 DATASHEET" color={TAG.spec} at={18} />
            <Tag text="LOAD + TEMPERATURE ERROR · TI SLUAAA1" color={TAG.spec} at={28} />
          </div>
          <Tag text="TRACE AND THRESHOLDS: ILLUSTRATIVE" color={TAG.illus} at={36} />
        </Wrap>
      );
    }

    /* s13 — airlines count in watt-hours. */
    case "airline": {
      const W = 1600;
      const H = 330;
      const x = (wh: number) => 60 + (wh / 200) * (W - 120);
      const scan = (frame / 240) % 1;
      const pulse = 1 + 0.2 * Math.sin(frame / 6);
      const marks = [
        { wh: 37, t: "10K BANK · 37 Wh", y: 70, a: "start" as const },
        { wh: 99.75, t: "ANKER PRIME 26K · 99.75 Wh", y: 30, a: "middle" as const },
      ];
      return (
        <Wrap gap={26}>
          <Head text="AIRLINES SKIP mAh ENTIRELY" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <rect x={x(0)} y={120} width={x(100) - x(0)} height={70} fill={C.green} opacity={0.3} />
            <rect x={x(100)} y={120} width={x(160) - x(100)} height={70} fill={C.amber} opacity={0.3} />
            <rect x={x(160)} y={120} width={x(200) - x(160)} height={70} fill={C.red} opacity={0.3} />
            {[0, 50, 100, 160, 200].map((v) => (
              <g key={v}>
                <line x1={x(v)} y1={190} x2={x(v)} y2={208} stroke={C.dim} strokeWidth={2} />
                <text x={x(v)} y={240} textAnchor={v === 200 ? "end" : "middle"} fill={C.dim} fontFamily={F.mono} fontSize={26}>
                  {v === 200 ? "200 Wh" : v}
                </text>
              </g>
            ))}
            <text x={x(50)} y={295} textAnchor="middle" fill={C.green} fontFamily={F.mono} fontSize={26}>CARRY-ON</text>
            <text x={x(130)} y={295} textAnchor="middle" fill={C.amber} fontFamily={F.mono} fontSize={26}>AIRLINE APPROVAL</text>
            <text x={x(180)} y={295} textAnchor="middle" fill={C.red} fontFamily={F.mono} fontSize={26}>FORBIDDEN</text>
            <line x1={x(100)} y1={100} x2={x(100)} y2={200} stroke={C.text} strokeWidth={4} />
            <line x1={x(scan * 200)} y1={118} x2={x(scan * 200)} y2={192} stroke={C.text} strokeWidth={2} opacity={0.4} />
            {marks.map((m) => (
              <g key={m.t}>
                <circle cx={x(m.wh)} cy={155} r={12 * pulse} fill={C.cyan} />
                <line x1={x(m.wh)} y1={m.y + 8} x2={x(m.wh)} y2={143} stroke={C.cyan} strokeWidth={2} />
                <text
                  x={m.a === "start" ? x(m.wh) - 20 : x(m.wh)}
                  y={m.y}
                  textAnchor={m.a}
                  fill={C.cyan}
                  fontFamily={F.mono}
                  fontSize={28}
                  fontWeight={700}
                >
                  {m.t}
                </text>
              </g>
            ))}
          </svg>
          <div style={{ display: "flex", gap: 28 }}>
            <Card color={C.green} at={16} pad="16px 26px">
              <Big mono size={36}>≤ 100 Wh per battery</Big>
            </Card>
            <Card color={C.amber} at={26} pad="16px 26px">
              <Big mono size={36}>101–160 Wh: approval</Big>
            </Card>
            <Card color={C.red} at={36} pad="16px 26px">
              <Big mono size={36}>Power banks: cabin only</Big>
            </Card>
          </div>
          <Tag text="FAA PACKSAFE · LITHIUM BATTERIES" color={TAG.gov} at={30} />
        </Wrap>
      );
    }

    /* s14 — the same 100 Wh, written as mAh, depends on whose volts. */
    case "limit": {
      const rows = [
        { v: 3.6, c: C.violet },
        { v: 3.7, c: C.violet },
        { v: 3.8, c: C.cyan },
        { v: 5, c: C.amber },
      ];
      const scale = 1000 / 28000;
      const hi = Math.floor(frame / 60) % rows.length;
      return (
        <Wrap gap={22}>
          <Head text="THE SAME 100 Wh LIMIT, WRITTEN IN mAh" />
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {rows.map((r, i) => {
              const mah = 100000 / r.v;
              const q = prog(frame, 8 + i * 10, 22);
              const on = i === hi;
              return (
                <div key={r.v} style={{ display: "flex", alignItems: "center", gap: 26 }}>
                  <div style={{ width: 170 }}>
                    <Big mono size={40} color={r.c}>{r.v} V</Big>
                  </div>
                  <div style={{ width: 1000, height: 64, background: "rgba(255,255,255,0.05)", borderRadius: 10, position: "relative" }}>
                    <div
                      style={{
                        width: mah * scale * q,
                        height: 64,
                        borderRadius: 10,
                        background: r.c,
                        opacity: on ? 0.95 : 0.6,
                      }}
                    />
                  </div>
                  <Big mono size={40}>{fmt(mah)} mAh</Big>
                </div>
              );
            })}
          </div>
          <Card color={C.cyan} at={44} pad="16px 28px">
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <Big mono size={34}>26,250 mAh · 99.75 Wh</Big>
              <Tag text="ANKER SPEC · PRIME 26K" color={TAG.spec} at={48} />
              <Big mono size={34} color={C.cyan}>→ 3.8 V cells</Big>
            </div>
          </Card>
          <Tag text="mAh = 100 Wh ÷ VOLTS · 99.75 ÷ 26.25 = 3.8 V · OUR ARITHMETIC" color={TAG.ours} at={30} />
        </Wrap>
      );
    }

    /* s15 — the stakes: how to read a power bank. */
    case "stakes": {
      const row = (n: string, title: string, detail: string, color: string, at: number) => {
        const q = prog(frame, at, 16);
        const glow = 0.5 + 0.5 * Math.sin(frame / 18 + at);
        return (
          <div
            style={{
              width: 1500,
              display: "flex",
              alignItems: "center",
              gap: 28,
              padding: "18px 28px",
              borderRadius: 16,
              background: C.panel,
              border: `2px solid ${C.panelEdge}`,
              boxSizing: "border-box",
              opacity: q,
              transform: `translateY(${(1 - q) * 14}px)`,
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                background: color,
                opacity: 0.6 + 0.4 * glow,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontWeight: 800,
                fontSize: 34,
                color: C.bg,
                flex: "0 0 auto",
              }}
            >
              {n}
            </div>
            <div>
              <Big size={38}>{title}</Big>
              <div style={{ fontFamily: F.mono, fontSize: 27, color: C.dim, marginTop: 4 }}>{detail}</div>
            </div>
          </div>
        );
      };
      return (
        <Wrap gap={20}>
          <Head text="HOW TO READ A POWER BANK" />
          {row("1", "Skip the big mAh number", "IT IS COUNTED AT THE CELL, AROUND 3.6–3.7 V", C.red, 0)}
          {row("2", "Read Wh, or rated capacity at 5 V", "RATED CAPACITY × 5 V ÷ 1000 = Wh DELIVERED", C.amber, 12)}
          {row("3", "Divide by your phone's Wh", "PHONE mAh × ~3.87 V ÷ 1000 = PHONE Wh", C.cyan, 24)}
          {row("4", "Expect a little less", "THE PHONE'S OWN CHARGING LOSSES COME OFF THE TOP", C.green, 36)}
          <Note at={48} color={C.faint}>CELLS ALSO AGE WITH USE. THAT IS A SEPARATE STORY FROM THIS GAP.</Note>
        </Wrap>
      );
    }

    case "end": {
      const W = 1300;
      return (
        <Wrap gap={30}>
          <Head text="WHAT WAS REALLY HAPPENING" />
          <Statement lines={p.lines ?? []} accent={1} size={78} sub="37 Wh in. At least 27.5 Wh out. About 1.4 phones." />
          <svg viewBox={`0 0 ${W} 40`} width={W} height={40}>
            <rect x={0} y={14} width={W} height={12} rx={6} fill="rgba(255,255,255,0.05)" />
            <Stream x1={10} y1={20} x2={W - 10} y2={20} n={24} perSec={0.3} r={6} color={C.cyan} seed={11} />
          </svg>
          <Note at={30} size={26} color={C.faint}>
            SOURCES: XIAOMI · ANKER · GB/T 35590-2017 · GOOGLE · INJOINIC · TI · FAA
          </Note>
        </Wrap>
      );
    }

    default:
      return (
        <Wrap>
          <Statement lines={p.lines ?? []} />
        </Wrap>
      );
  }
};
