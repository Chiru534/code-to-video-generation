import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement } from "../../kit/film";
import { lin, ph, prog, rnd } from "../../kit/core";

type Kind =
  | "title"
  | "belief"
  | "capacitive"
  | "pixels"
  | "optical"
  | "ultrasonic"
  | "wet"
  | "cold"
  | "minutiae"
  | "origin"
  | "enclave"
  | "score"
  | "odds"
  | "tradeoff"
  | "end";

export interface FingerprintSceneProps {
  kind: Kind;
  lines?: string[];
}

const TAU = Math.PI * 2;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 24 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const p = frame / d;
  const zoom = 1.0 + p * 0.035;
  const driftY = (p - 0.5) * -18;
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
          WebkitMaskImage:
            "radial-gradient(ellipse 100% 100% at 50% 50%, black 0%, transparent 100%)",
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
          padding: `36px ${FILM.pad}px 134px`,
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

const Head: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 27,
        letterSpacing: "0.3em",
        color: C.dim,
        opacity: prog(frame, 0, 14),
        textAlign: "center",
      }}
    >
      {text}
    </div>
  );
};

const Note: React.FC<{ children: React.ReactNode; color?: string; at?: number }> = ({
  children,
  color = C.dim,
  at = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 26,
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

const Label: React.FC<{ text: string; color?: string; size?: number }> = ({
  text,
  color = C.dim,
  size = 26,
}) => (
  <div style={{ fontFamily: F.mono, fontSize: size, letterSpacing: "0.16em", color }}>{text}</div>
);

/** A source tag, always next to the thing it qualifies. */
const Tag: React.FC<{ text: string; color?: string; at?: number }> = ({
  text,
  color = C.amber,
  at = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        display: "inline-block",
        fontFamily: F.mono,
        fontSize: 26,
        letterSpacing: "0.06em",
        color,
        padding: "6px 16px",
        borderRadius: 8,
        border: `1px solid ${color}`,
        background: "rgba(0,0,0,0.25)",
        opacity: prog(frame, at, 16),
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const StatBox: React.FC<{
  label: string;
  value: string;
  note?: string;
  color: string;
  at?: number;
  width?: number;
  valueSize?: number;
}> = ({ label, value, note, color, at = 0, width = 460, valueSize = 60 }) => {
  const frame = useCurrentFrame();
  const q = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        padding: "20px 26px",
        borderRadius: 18,
        background: C.panel,
        border: `1px solid ${color}`,
        boxSizing: "border-box",
        opacity: q,
        transform: `translateY(${(1 - q) * 16}px)`,
      }}
    >
      <Label text={label} color={color} size={26} />
      <div
        style={{
          fontFamily: F.mono,
          fontSize: valueSize,
          fontWeight: 700,
          color: C.text,
          marginTop: 6,
          lineHeight: 1.1,
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
      {note ? (
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.amber, marginTop: 8, letterSpacing: "0.04em" }}>
          {note}
        </div>
      ) : null}
    </div>
  );
};

/* ----------------------------------------------------- schematic print -- */

/* A SCHEMATIC fingerprint, generated from a formula. It is not anybody's
 * print. Ridges are level sets of a warped elliptical whorl:
 *   ridge k sits where fieldR(x, y) = k * SP.
 * Breaks in a ridge make ridge endings; a short branch between two ridges
 * makes a bifurcation. Those are the minutiae the film marks. */
const SP = 9; // ridge spacing, local units
const FW = 150; // fingertip half-width
const FH = 195; // fingertip half-height
const HC = -15; // whorl centre, y
const NR = 24;

const warp = (th: number) => 1 + 0.05 * Math.sin(2 * th + 0.6) + 0.03 * Math.sin(3 * th + 1.1);
const ptOn = (k: number, th: number): [number, number] => {
  const rr = (k * SP) / warp(th);
  return [rr * Math.cos(th), HC + 1.25 * rr * Math.sin(th)];
};
const fieldR = (x: number, y: number) => {
  const yy = (y - HC) / 1.25;
  const th = Math.atan2(yy, x);
  return Math.hypot(x, yy) * warp(th);
};
/** 1 on a ridge, 0 in a valley. */
const ridgeVal = (x: number, y: number) => 0.5 + 0.5 * Math.cos((TAU * fieldR(x, y)) / SP);
const insideTip = (x: number, y: number, m = 1) => (x * x) / (FW * FW) + (y * y) / (FH * FH) < m;
const angDiff = (a: number, b: number) => {
  const d = Math.abs((((a - b) % TAU) + TAU) % TAU);
  return Math.min(d, TAU - d);
};
const tangentDeg = (k: number, th: number) => {
  const a = ptOn(k, th - 0.002);
  const b = ptOn(k, th + 0.002);
  return (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
};

type Gap = { mid: number; half: number };
type Minutia = { x: number; y: number; ang: number; kind: "end" | "bif" };

const buildPrint = () => {
  const gaps: Gap[][] = Array.from({ length: NR + 2 }, () => []);
  const minutiae: Minutia[] = [];
  const branches: string[] = [];
  const clash = (k: number, th: number) => gaps[k].some((g) => angDiff(g.mid, th) < g.half + 0.35);

  for (let k = 3; k <= 19; k++) {
    if (rnd(k * 1.7 + 0.3) > 0.45) continue;
    const th = rnd(k * 5.1 + 2) * TAU;
    const [x, y] = ptOn(k, th);
    if (!insideTip(x, y, 0.72)) continue;
    const half = 13 / (k * SP);
    gaps[k].push({ mid: th, half });
    for (const e of [th - half, th + half]) {
      const [ex, ey] = ptOn(k, e);
      minutiae.push({ x: ex, y: ey, ang: tangentDeg(k, e), kind: "end" });
    }
  }
  for (let k = 4; k <= 18; k++) {
    if (rnd(k * 2.9 + 7) > 0.55) continue;
    const phi = rnd(k * 8.3 + 1) * TAU;
    const [x, y] = ptOn(k + 1, phi);
    if (!insideTip(x, y, 0.72)) continue;
    if (clash(k + 1, phi) || clash(k, phi) || clash(k + 2, phi) || clash(k - 1, phi)) continue;
    const a = 15 / ((k + 1) * SP);
    gaps[k + 1].push({ mid: phi, half: a });
    const p0 = ptOn(k, phi - a);
    const pc = ptOn(k + 0.55, phi);
    const p1 = ptOn(k + 1, phi + a);
    branches.push(
      `M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Q ${pc[0].toFixed(1)} ${pc[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`,
    );
    minutiae.push({ x: p0[0], y: p0[1], ang: tangentDeg(k, phi - a), kind: "bif" });
    const pe = ptOn(k + 1, phi - a);
    minutiae.push({ x: pe[0], y: pe[1], ang: tangentDeg(k + 1, phi - a), kind: "end" });
  }

  const ridges: string[] = [];
  for (let k = 1; k <= NR; k++) {
    const N = 40 + k * 10;
    const ths: number[] = [];
    for (let i = 0; i <= N; i++) ths.push((i / N) * TAU);
    for (const g of gaps[k]) {
      for (const e of [g.mid - g.half, g.mid + g.half]) ths.push(((e % TAU) + TAU) % TAU);
    }
    ths.sort((a, b) => a - b);
    const inGap = (th: number) => gaps[k].some((g) => angDiff(th, g.mid) < g.half - 1e-6);
    const segs: [number, number][][] = [];
    let cur: [number, number][] = [];
    for (const th of ths) {
      if (inGap(th)) {
        if (cur.length > 1) segs.push(cur);
        cur = [];
      } else {
        cur.push(ptOn(k, th));
      }
    }
    if (cur.length > 1) segs.push(cur);
    for (const s of segs) {
      ridges.push(
        "M " + s.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L "),
      );
    }
  }
  /* reading order: top to bottom, so the marks appear like a scan */
  minutiae.sort((a, b) => a.y - b.y || a.x - b.x);
  return { ridges, branches, minutiae };
};

const PRINT = buildPrint();
const MIN = PRINT.minutiae;

const MinMark: React.FC<{ m: Minutia; s: number; q: number }> = ({ m, s, q }) => {
  const w = Math.max(1.4, 2.2 / s);
  const r = Math.max(4.3, 6 / s);
  const col = m.kind === "end" ? C.amber : C.green;
  const rad = (m.ang * Math.PI) / 180;
  return (
    <g opacity={q}>
      {m.kind === "end" ? (
        <circle cx={m.x} cy={m.y} r={r} fill="none" stroke={col} strokeWidth={w} />
      ) : (
        <rect x={m.x - r} y={m.y - r} width={r * 2} height={r * 2} fill="none" stroke={col} strokeWidth={w} />
      )}
      <line
        x1={m.x}
        y1={m.y}
        x2={m.x + Math.cos(rad) * r * 2.3}
        y2={m.y + Math.sin(rad) * r * 2.3}
        stroke={col}
        strokeWidth={w}
        strokeLinecap="round"
      />
    </g>
  );
};

const Print: React.FC<{
  id: string;
  x: number;
  y: number;
  s: number;
  ridgeOp?: number;
  ridgeColor?: string;
  marks?: number;
  outline?: boolean;
  scanY?: number; // 0..1, draws a scan line across the tip
}> = ({ id, x, y, s, ridgeOp = 1, ridgeColor = "#C7CFE0", marks = 0, outline = true, scanY }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <clipPath id={id}>
        <ellipse cx={0} cy={0} rx={FW} ry={FH} />
      </clipPath>
    </defs>
    {outline ? (
      <ellipse
        cx={0}
        cy={0}
        rx={FW}
        ry={FH}
        fill="rgba(244,114,182,0.05)"
        stroke="rgba(244,114,182,0.45)"
        strokeWidth={2 / s}
      />
    ) : null}
    <g clipPath={`url(#${id})`} opacity={ridgeOp}>
      {PRINT.ridges.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={ridgeColor} strokeWidth={3.6} strokeLinecap="round" />
      ))}
      {PRINT.branches.map((d, i) => (
        <path key={`b${i}`} d={d} fill="none" stroke={ridgeColor} strokeWidth={3.6} strokeLinecap="round" />
      ))}
    </g>
    {scanY !== undefined ? (
      <g clipPath={`url(#${id})`}>
        <rect x={-FW} y={-FH + scanY * FH * 2 - 3} width={FW * 2} height={6} fill={C.cyan} opacity={0.75} />
        <rect x={-FW} y={-FH + scanY * FH * 2 - 30} width={FW * 2} height={30} fill={C.cyan} opacity={0.12} />
      </g>
    ) : null}
    {marks > 0
      ? MIN.map((m, i) => (
          <MinMark key={i} m={m} s={s} q={clamp01(marks * MIN.length * 1.0 - i)} />
        ))
      : null}
  </g>
);

/* ------------------------------------------------------ cross-sections -- */

/* A finger seen edge-on, pressed on glass. v = 0 at a ridge, 1 in a valley. */
const valleyAt = (x: number, P: number, x0: number) => {
  const v = 0.5 - 0.5 * Math.cos((TAU * (x - x0)) / P);
  return clamp01((v - 0.22) / 0.78);
};
const skinPath = (x1: number, x2: number, yG: number, top: number, depth: number, P: number, x0: number) => {
  const pts: string[] = [];
  for (let x = x1; x <= x2 + 0.01; x += 3) {
    pts.push(`${x.toFixed(1)} ${(yG - 1 - depth * valleyAt(x, P, x0)).toFixed(1)}`);
  }
  return `M ${x1} ${top} L ${pts.join(" L ")} L ${x2} ${top} Z`;
};
/** Capacitance of a plate under skin at gap g: a parallel-plate 1/(t+g) shape,
 *  normalised so a ridge in contact reads 1. Illustrative, not a device model. */
const capAt = (x: number, P: number, x0: number, depth: number) => 7 / (7 + depth * valleyAt(x, P, x0));

const Finger: React.FC<{
  x1: number;
  x2: number;
  yG: number;
  top: number;
  depth: number;
  P: number;
  x0: number;
  dry?: boolean;
}> = ({ x1, x2, yG, top, depth, P, x0, dry }) => (
  <path
    d={skinPath(x1, x2, yG, top, depth, P, x0)}
    fill={dry ? "rgba(244,114,182,0.06)" : "rgba(244,114,182,0.16)"}
    stroke={C.pink}
    strokeWidth={2.5}
    strokeDasharray={dry ? "6 6" : undefined}
    opacity={dry ? 0.7 : 1}
  />
);

/* ------------------------------------------------- pixel scan (s04, s11) -- */

const GRID = 88;
const CROP = { cx: 30, cy: 22, side: 92 };
const PIX: number[] = (() => {
  const out: number[] = [];
  for (let j = 0; j < GRID; j++) {
    for (let i = 0; i < GRID; i++) {
      const x = CROP.cx - CROP.side / 2 + ((i + 0.5) * CROP.side) / GRID;
      const y = CROP.cy - CROP.side / 2 + ((j + 0.5) * CROP.side) / GRID;
      out.push(ridgeVal(x, y));
    }
  }
  return out;
})();

/* --------------------------------------------------------------- normal -- */

const erf = (x: number) => {
  const t = 1 / (1 + 0.3275911 * Math.abs(x));
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-x * x);
  return x >= 0 ? y : -y;
};
const cdf = (x: number, mu: number, sd: number) => 0.5 * (1 + erf((x - mu) / (sd * Math.SQRT2)));
const pdf = (x: number, mu: number, sd: number) =>
  Math.exp(-((x - mu) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(TAU));

/* ------------------------------------------------------------------ scene -- */

export const FingerprintScene: React.FC<FingerprintSceneProps> = (p) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);

  switch (p.kind) {
    /* ---------------------------------------------------------------- s01 */
    case "title": {
      const scan = (frame / 75) % 1;
      const fade = 1 - 0.7 * ph(frame, d, 0.25, 0.5);
      const marks = lin(frame, d, 0.08, 0.4);
      return (
        <Wrap gap={30}>
          <Head text="FINGERPRINT SENSORS · WHAT YOUR PHONE ACTUALLY KEEPS" />
          <Statement lines={p.lines ?? []} accent={1} size={86} />
          <svg viewBox="0 0 1400 440" width={1400} height={440}>
            <Print id="t-a" x={260} y={215} s={1.0} ridgeOp={fade} scanY={scan} />
            <text x={260} y={436} textAnchor="middle" fill={C.amber} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
              THE PICTURE · DISCARDED
            </text>
            <g opacity={prog(frame, 10, 16)}>
              <line x1={480} y1={215} x2={900} y2={215} stroke={C.dim} strokeWidth={3} strokeDasharray="10 10" strokeDashoffset={-frame * 2} />
              <path d="M 900 203 L 922 215 L 900 227 Z" fill={C.dim} />
              <text x={700} y={190} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={28} letterSpacing="0.12em">
                SCAN → MEASURE
              </text>
              <text x={700} y={258} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
                KEEP ONLY THE POINTS
              </text>
            </g>
            <Print id="t-b" x={1140} y={215} s={1.0} ridgeOp={0.12} marks={marks} />
            <text x={1140} y={436} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
              THE MAP · KEPT
            </text>
          </svg>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s02 */
    case "belief": {
      const strike = prog(frame, 0.42 * d, 20);
      const cmp = (frame / 60) % 1;
      return (
        <Wrap gap={30}>
          <Head text="THE MODEL MOST PEOPLE CARRY" />
          <div style={{ display: "flex", gap: 40 }}>
            <div
              style={{
                width: 800,
                padding: "28px 34px",
                borderRadius: 20,
                background: C.panel,
                border: `1px solid ${C.panelEdge}`,
                boxSizing: "border-box",
                opacity: prog(frame, 0, 16),
              }}
            >
              <Label text="THE ASSUMED MODEL" color={C.dim} />
              <div style={{ position: "relative", display: "inline-block", marginTop: 14 }}>
                <div style={{ fontFamily: F.sans, fontSize: 44, fontWeight: 800, color: C.text }}>
                  New photo vs. saved photo
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: -6,
                    right: -6,
                    top: "52%",
                    height: 5,
                    background: C.red,
                    transform: `scaleX(${strike})`,
                    transformOrigin: "left center",
                  }}
                />
              </div>
              <svg viewBox="0 0 730 400" width={730} height={400}>
                {[0, 1].map((k) => (
                  <g key={k}>
                    <rect x={40 + k * 380} y={20} width={270} height={330} rx={14} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={2} />
                    <Print id={`b-${k}`} x={175 + k * 380} y={185} s={0.78} ridgeOp={0.8} outline={false} />
                    <text x={175 + k * 380} y={390} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
                      {k === 0 ? "SAVED" : "TODAY"}
                    </text>
                  </g>
                ))}
                <text x={365} y={200} textAnchor="middle" fill={C.dim} fontFamily={F.sans} fontWeight={800} fontSize={56}>
                  =?
                </text>
                {/* one sweep per print, each kept inside its own frame so it never crosses the "=?" */}
                {[0, 1].map((k) => (
                  <rect key={`sw${k}`} x={48 + k * 380 + cmp * 250} y={24} width={4} height={322} fill={C.red} opacity={0.55 * (1 - strike * 0.7)} />
                ))}
              </svg>
            </div>
            <div
              style={{
                width: 760,
                padding: "28px 34px",
                borderRadius: 20,
                background: C.panel,
                border: `1px solid ${C.cyan}`,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                gap: 22,
                opacity: 0.28 + 0.72 * prog(frame, 0.3 * d, 16),
              }}
            >
              <Label text="WHAT APPLE SAYS" color={C.cyan} />
              <div style={{ fontFamily: F.sans, fontSize: 54, fontWeight: 800, color: C.text, lineHeight: 1.12 }}>
                Touch ID stores no images of your fingerprint.
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 34, color: C.dim, lineHeight: 1.3 }}>
                Only a mathematical representation is kept.
              </div>
              <div>
                <Tag text="VENDOR DOCS · APPLE SUPPORT" at={0.36 * d} />
              </div>
            </div>
          </div>
          <Note at={0.42 * d}>THE PHOTO IS A STEP ALONG THE WAY. IT IS NOT WHAT GETS SAVED.</Note>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s03 */
    case "capacitive": {
      const X1 = 60;
      const X2 = 1440;
      const P = 140;
      const x0 = 110;
      const yG = 200;
      const depth = 50;
      const NP = 50;
      const pitch = (X2 - X1) / NP;
      const first = lin(frame, d, 0.06, 0.42);
      const cyc = ((frame - 0.42 * d) / 70) % 1;
      const cursor = first < 1 ? Math.floor(first * NP) : Math.floor(cyc * NP);
      const shown = first < 1 ? cursor : NP;
      const ridgeX = x0 + 4 * P;
      const valleyX = x0 + 6.5 * P;
      return (
        <Wrap gap={22}>
          <Head text="TYPE 1 · CAPACITIVE: A GRID OF TINY PLATES" />
          <svg viewBox="0 0 1500 600" width={1500} height={600}>
            <Finger x1={X1} x2={X2} yG={yG} top={70} depth={depth} P={P} x0={x0} />
            <text x={X1 + 10} y={108} fill={C.pink} fontFamily={F.mono} fontSize={26} letterSpacing="0.12em">
              FINGER, EDGE-ON
            </text>
            {/* callouts */}
            <g opacity={prog(frame, 0.08 * d, 16)}>
              <line x1={ridgeX} y1={44} x2={ridgeX} y2={yG - 6} stroke={C.cyan} strokeWidth={2} />
              <text x={ridgeX + 12} y={40} fill={C.cyan} fontFamily={F.mono} fontSize={26} letterSpacing="0.08em">
                RIDGE TOUCHES
              </text>
              <line x1={valleyX} y1={44} x2={valleyX} y2={yG - depth + 2} stroke={C.amber} strokeWidth={2} />
              <text x={valleyX + 12} y={40} fill={C.amber} fontFamily={F.mono} fontSize={26} letterSpacing="0.08em">
                VALLEY: AIR GAP
              </text>
            </g>
            {/* glass */}
            <rect x={X1} y={yG} width={X2 - X1} height={38} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.18)" />
            {/* plates + field lines */}
            {Array.from({ length: NP }, (_, i) => {
              const cx = X1 + (i + 0.5) * pitch;
              const c = capAt(cx, P, x0, depth);
              const sy = yG - 1 - depth * valleyAt(cx, P, x0);
              const lit = i === cursor;
              return (
                <g key={i}>
                  <line
                    x1={cx}
                    y1={sy + 2}
                    x2={cx}
                    y2={250}
                    stroke={C.cyan}
                    strokeWidth={2}
                    strokeDasharray="5 7"
                    strokeDashoffset={-frame * 1.5}
                    opacity={0.15 + 0.6 * c}
                  />
                  <rect x={cx - pitch * 0.36} y={250} width={pitch * 0.72} height={14} rx={2} fill={lit ? C.text : "#9AA3B5"} />
                  {i < shown || first >= 1 ? (
                    <rect
                      x={cx - pitch * 0.32}
                      y={470 - 170 * c}
                      width={pitch * 0.64}
                      height={170 * c}
                      rx={3}
                      fill={c > 0.5 ? C.cyan : C.amber}
                      opacity={lit ? 1 : 0.8}
                    />
                  ) : null}
                </g>
              );
            })}
            <rect x={X1 + cursor * pitch} y={244} width={pitch} height={232} fill={C.text} opacity={0.08} />
            {/* GLASS label drawn after the animated field lines, on its own backing, so no dash crosses it */}
            <rect x={X2 - 128} y={yG + 4} width={122} height={30} rx={4} fill="#14161E" />
            <text x={X2 - 12} y={yG + 29} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
              GLASS
            </text>
            <line x1={X1} y1={471} x2={X2} y2={471} stroke="rgba(255,255,255,0.2)" />
            <text x={750} y={514} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={27} letterSpacing="0.12em">
              CAPACITANCE MEASURED AT EACH PLATE
            </text>
            <text x={X1} y={566} fill={C.cyan} fontFamily={F.mono} fontSize={26} letterSpacing="0.08em">
              ■ HIGH: SKIN CLOSE TO THE PLATE
            </text>
            <text x={X2} y={566} textAnchor="end" fill={C.amber} fontFamily={F.mono} fontSize={26} letterSpacing="0.08em">
              ■ LOW: AIR IN BETWEEN
            </text>
          </svg>
          <div style={{ display: "flex", gap: 20 }}>
            <Tag text="PATENT RECORD · IDEX, US 7,606,398" at={0.2 * d} />
            <Tag text="PAPER · TARTAGNI & GUERRIERI, IEEE JSSC 1998" at={0.26 * d} />
          </div>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s04 */
    case "pixels": {
      const CELL = 6;
      const GX = 430;
      const GY = 14;
      const rows = Math.floor(lin(frame, d, 0.04, 0.42) * GRID);
      const done = rows >= GRID;
      const scanRow = done ? Math.floor(((frame - 0.42 * d) / 2) % GRID) : rows;
      const ps = 1.15;
      const px = 180;
      const py = 290;
      const cx0 = px + (CROP.cx - CROP.side / 2) * ps;
      const cy0 = py + (CROP.cy - CROP.side / 2) * ps;
      const cw = CROP.side * ps;
      const cells: React.ReactNode[] = [];
      const maxRow = done ? GRID : rows;
      for (let j = 0; j < maxRow; j++) {
        for (let i = 0; i < GRID; i++) {
          const v = PIX[j * GRID + i];
          cells.push(
            <rect
              key={j * GRID + i}
              x={GX + i * CELL}
              y={GY + j * CELL}
              width={CELL - 0.6}
              height={CELL - 0.6}
              fill={C.cyan}
              opacity={0.06 + 0.9 * v * v}
            />,
          );
        }
      }
      return (
        <Wrap gap={22}>
          <Head text="EACH PLATE BECOMES ONE PIXEL" />
          <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
            <svg viewBox="0 0 980 560" width={980} height={560}>
              <Print id="px" x={px} y={py} s={ps} ridgeOp={0.75} />
              <rect x={cx0} y={cy0} width={cw} height={cw} fill="none" stroke={C.amber} strokeWidth={3} />
              <line x1={cx0 + cw} y1={cy0} x2={GX} y2={GY} stroke={C.amber} strokeWidth={1.5} strokeDasharray="6 6" opacity={0.7} />
              <line x1={cx0 + cw} y1={cy0 + cw} x2={GX} y2={GY + GRID * CELL} stroke={C.amber} strokeWidth={1.5} strokeDasharray="6 6" opacity={0.7} />
              <rect x={GX - 4} y={GY - 4} width={GRID * CELL + 8} height={GRID * CELL + 8} fill="#06070B" stroke={C.panelEdge} strokeWidth={2} />
              {cells}
              <rect x={GX} y={GY + scanRow * CELL} width={GRID * CELL} height={CELL} fill={C.text} opacity={0.55} />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <StatBox label="RASTER SCAN" value="88 × 88 px" note="VENDOR DOCS · APPLE, 2014" color={C.cyan} at={0.1 * d} width={470} />
              <StatBox label="RESOLUTION" value="500 ppi" note="VENDOR DOCS · APPLE, 2014" color={C.cyan} at={0.18 * d} width={470} />
              <StatBox label="SQUARE SEEN" value="≈ 4.5 mm" note="OUR ARITHMETIC" color={C.amber} at={0.26 * d} width={470} />
            </div>
          </div>
          <Note at={0.3 * d}>
            APPLE iOS SECURITY GUIDE, FEB 2014 · 88 PX ÷ 500 PPI ≈ 0.18 IN ≈ 4.5 MM · CHARGE, NOT LIGHT
          </Note>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s05 */
    case "optical": {
      const L = 320;
      const R = 1460;
      const P = 138;
      const x0 = 360;
      const yG = 170;
      const depth = 46;
      const pitch = 50;
      const NPX = Math.floor((R - L) / pitch);
      return (
        <Wrap gap={22}>
          <Head text="TYPE 2 · OPTICAL: THE SCREEN IS THE FLASH" />
          <svg viewBox="0 0 1500 560" width={1500} height={560}>
            {/* layer names */}
            {[
              ["FINGER", 118, C.pink],
              ["COVER GLASS", 210, C.dim],
              ["DISPLAY PIXELS", 262, C.violet],
              ["IMAGE SENSOR", 384, C.cyan],
              ["LIGHT RECEIVED", 488, C.text],
            ].map(([t, y, c]) => (
              <text key={t as string} x={20} y={y as number} fill={c as string} fontFamily={F.mono} fontSize={26} letterSpacing="0.08em">
                {t}
              </text>
            ))}
            <Finger x1={L} x2={R} yG={yG} top={52} depth={depth} P={P} x0={x0} />
            <rect x={L} y={yG} width={R - L} height={66} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.16)" />
            {Array.from({ length: NPX }, (_, j) => {
              const xp = L + 16 + j * pitch;
              const xr = xp + 12;
              const xg = xp + 30;
              const b = 0.25 + 0.75 * valleyAt(xr, P, x0);
              const t = (frame / 46 + rnd(j * 3.7) ) % 1;
              /* photon path: pixel -> glass top -> gap -> sensor */
              const pts: [number, number][] = [
                [xp, 244],
                [xr, yG + 2],
                [xg, 266],
                [xg, 372],
              ];
              const segLen = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
              const total = segLen.reduce((a, c) => a + c, 0);
              let dist = t * total;
              let ph0 = pts[0];
              let ph1 = pts[1];
              let f = 0;
              for (let i = 0; i < segLen.length; i++) {
                if (dist <= segLen[i]) {
                  ph0 = pts[i];
                  ph1 = pts[i + 1];
                  f = dist / segLen[i];
                  break;
                }
                dist -= segLen[i];
              }
              const after = t * total > segLen[0];
              const phx = ph0[0] + (ph1[0] - ph0[0]) * f;
              const phy = ph0[1] + (ph1[1] - ph0[1]) * f;
              return (
                <g key={j}>
                  <polyline
                    points={pts.map((q) => q.join(",")).join(" ")}
                    fill="none"
                    stroke={C.violet}
                    strokeWidth={1.5}
                    opacity={0.18 + 0.25 * b}
                  />
                  <rect x={xp - 12} y={240} width={24} height={22} rx={3} fill={C.violet} opacity={0.75} />
                  <circle cx={phx} cy={phy} r={5} fill={after ? C.text : C.violet} opacity={after ? b : 0.95} />
                  <rect x={xg - 11} y={372} width={22} height={18} rx={2} fill={C.cyan} opacity={0.35 + 0.6 * b} />
                  <rect x={xg - 11} y={520 - 90 * b} width={22} height={90 * b} rx={3} fill={C.text} opacity={0.85} />
                </g>
              );
            })}
            <line x1={L} y1={521} x2={R} y2={521} stroke="rgba(255,255,255,0.2)" />
          </svg>
          <Label text="RIDGES AND VALLEYS REFLECT DIFFERENTLY · LIGHT RETURNS THROUGH GAPS BETWEEN PIXELS" color={C.dim} size={26} />
          <Tag text="PATENT RECORD · GOODIX, US 10,410,036 · SCHEMATIC" at={0.2 * d} />
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s06 */
    case "ultrasonic": {
      const L = 40;
      const R = 880;
      const P = 120;
      const x0 = 80;
      const yG = 150;
      const depth = 44;
      const yT = 250;
      const T = 54;
      const ph1 = (frame % T) / T;
      const up = ph1 < 0.5;
      const wy = up ? yT - (yT - yG) * (ph1 / 0.5) : yG + (yT - yG) * ((ph1 - 0.5) / 0.5);
      const N3 = 22;
      const drift = frame * 0.35;
      return (
        <Wrap gap={22}>
          <Head text="TYPE 3 · ULTRASONIC: LISTENING TO THE ECHO" />
          <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
            <svg viewBox="0 0 920 470" width={920} height={470}>
              <Finger x1={L} x2={R} yG={yG} top={40} depth={depth} P={P} x0={x0} />
              <rect x={L} y={yG} width={R - L} height={yT - yG} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.16)" />
              <rect x={L} y={yT} width={R - L} height={40} fill="rgba(34,211,238,0.12)" stroke={C.cyan} />
              <text x={(L + R) / 2} y={yT + 30} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
                ULTRASONIC TRANSDUCER
              </text>
              {/* wavefront: up as one line, down as echoes of differing strength */}
              {up ? (
                <line x1={L} y1={wy} x2={R} y2={wy} stroke={C.cyan} strokeWidth={4} opacity={0.9} />
              ) : (
                Array.from({ length: 42 }, (_, i) => {
                  const xa = L + (i * (R - L)) / 42;
                  const v = valleyAt(xa + 10, P, x0);
                  return (
                    <line key={i} x1={xa} y1={wy} x2={xa + (R - L) / 42} y2={wy} stroke={C.amber} strokeWidth={4} opacity={0.2 + 0.8 * v} />
                  );
                })
              )}
              {/* echo strength read back */}
              {Array.from({ length: 42 }, (_, i) => {
                const xa = L + ((i + 0.5) * (R - L)) / 42;
                const v = valleyAt(xa, P, x0);
                return <rect key={i} x={xa - 7} y={440 - 120 * (0.2 + 0.8 * v)} width={14} height={120 * (0.2 + 0.8 * v)} rx={3} fill={C.amber} opacity={0.8} />;
              })}
              <line x1={L} y1={441} x2={R} y2={441} stroke="rgba(255,255,255,0.2)" />
              <text x={R} y={32} textAnchor="end" fill={up ? C.cyan : C.amber} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
                {up ? "PULSE GOING UP" : "ECHOES COMING BACK"}
              </text>
            </svg>
            <svg viewBox="0 0 620 470" width={620} height={470}>
              <text x={310} y={34} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26} letterSpacing="0.12em">
                3D MAP OF THE RIDGES
              </text>
              {Array.from({ length: N3 }, (_, j) => {
                const jj = N3 - 1 - j;
                const pts: string[] = [];
                for (let k = 0; k <= 60; k++) {
                  const lx = -60 + (k / 60) * 120 + Math.sin(drift / 40) * 6;
                  const ly = -60 + (jj / (N3 - 1)) * 120;
                  const h = 26 * ridgeVal(lx + 10, ly + 10);
                  const X = 70 + k * 6.4 + jj * 6;
                  const Y = 120 + jj * 13 - h;
                  pts.push(`${X.toFixed(1)},${Y.toFixed(1)}`);
                }
                return (
                  <polyline key={j} points={pts.join(" ")} fill="none" stroke={C.cyan} strokeWidth={2} opacity={0.35 + 0.6 * (jj / N3)} />
                );
              })}
              <text x={310} y={452} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
                SCHEMATIC
              </text>
            </svg>
          </div>
          <div style={{ display: "flex", gap: 26 }}>
            <StatBox label="3D SONIC MAX SENSOR" value="20 × 30 mm" note="VENDOR DOCS · QUALCOMM" color={C.cyan} at={0.15 * d} width={560} valueSize={52} />
            <StatBox label="WET FINGERS" value="Still reads" note="QUALCOMM'S CLAIM · VENDOR DOCS" color={C.amber} at={0.3 * d} width={560} valueSize={52} />
          </div>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s07 */
    case "wet": {
      const panel = (mode: "normal" | "wet" | "dry", i: number) => {
        const W = 470;
        const P = 92;
        const x0 = 40;
        const yG = 120;
        const depth = 40;
        const NP = 16;
        const pitch = (W - 20) / NP;
        const cur = Math.floor(((frame / 48 + i * 0.33) % 1) * NP);
        const title = mode === "normal" ? "NORMAL" : mode === "wet" ? "WET" : "VERY DRY";
        const verdict = mode === "normal" ? "CONTRAST: CLEAR" : "CONTRAST: LOST";
        const col = mode === "normal" ? C.cyan : mode === "wet" ? "#60A5FA" : C.amber;
        const q = prog(frame, (0.04 + i * 0.1) * d, 18);
        const shimmer = Math.sin(frame / 9 + i) * 2;
        return (
          <div
            key={mode}
            style={{
              width: 510,
              padding: "20px 20px",
              borderRadius: 18,
              background: C.panel,
              border: `1px solid ${mode === "normal" ? C.panelEdge : col}`,
              boxSizing: "border-box",
              opacity: 0.3 + 0.7 * q,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <Label text={title} color={col} size={30} />
            <svg viewBox={`0 0 ${W} 290`} width={W} height={290}>
              <Finger x1={10} x2={W - 10} yG={yG} top={30} depth={depth} P={P} x0={x0} dry={mode === "dry"} />
              {mode === "wet" ? (
                <path
                  d={(() => {
                    const pts: string[] = [];
                    for (let x = 10; x <= W - 10; x += 3) {
                      const sy = yG - 1 - depth * valleyAt(x, P, x0);
                      pts.push(`${x} ${Math.max(sy, yG - depth * 0.95 + shimmer).toFixed(1)}`);
                    }
                    return `M 10 ${yG} L ${pts.join(" L ")} L ${W - 10} ${yG} Z`;
                  })()}
                  fill="rgba(96,165,250,0.55)"
                />
              ) : null}
              <rect x={10} y={yG} width={W - 20} height={22} fill="rgba(255,255,255,0.06)" />
              {Array.from({ length: NP }, (_, k) => {
                const cx = 10 + (k + 0.5) * pitch;
                const base = capAt(cx, P, x0, depth);
                const c =
                  mode === "normal" ? base : mode === "wet" ? 0.86 + 0.14 * base : 0.14 + 0.16 * base;
                return (
                  <g key={k}>
                    <rect x={cx - pitch * 0.36} y={150} width={pitch * 0.72} height={10} rx={2} fill={k === cur ? C.text : "#9AA3B5"} />
                    <rect x={cx - pitch * 0.3} y={280 - 110 * c} width={pitch * 0.6} height={110 * c} rx={3} fill={col} opacity={k === cur ? 1 : 0.75} />
                  </g>
                );
              })}
              <line x1={10} y1={281} x2={W - 10} y2={281} stroke="rgba(255,255,255,0.2)" />
            </svg>
            <Label text={verdict} color={mode === "normal" ? C.green : C.red} size={28} />
          </div>
        );
      };
      return (
        <Wrap gap={26}>
          <Head text="WHY A WET OR DRY FINGER FAILS · CAPACITIVE" />
          <div style={{ display: "flex", gap: 30 }}>
            {panel("normal", 0)}
            {panel("wet", 1)}
            {panel("dry", 2)}
          </div>
          <Note at={0.25 * d}>WET: SALTY WATER IN THE VALLEYS CONDUCTS BETTER THAN SKIN. EVERY PLATE READS HIGH.</Note>
          <Note at={0.46 * d} color={C.amber}>DRY: THE OUTER SKIN BARELY CONDUCTS. RIDGES READ LIKE VALLEYS.</Note>
          <Tag text="PATENT RECORD · IDEX, US 7,606,398: SENSOR FOR WET AND DRY FINGERS" at={0.3 * d} />
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s08 */
    case "cold": {
      const X1 = 140;
      const X2 = 1260;
      const tx = (c: number) => X1 + ((c + 30) / 50) * (X2 - X1);
      const temp = -30 + 50 * (0.5 - 0.5 * Math.cos((frame / (d * 0.5)) * TAU));
      const chips = ["MOISTURE", "LOTION", "SWEAT", "OIL", "CUTS", "DRY SKIN"];
      return (
        <Wrap gap={26}>
          <Head text="WHAT ABOUT A COLD FINGER?" />
          <svg viewBox="0 0 1400 330" width={1400} height={330}>
            <text x={X1} y={60} fill={C.text} fontFamily={F.mono} fontSize={28} letterSpacing="0.1em">
              MATCH PERFORMANCE
            </text>
            {/* the label sits ABOVE the bar: the temperature dot rides inside it */}
            <text x={X2} y={60} textAnchor="end" fill={C.green} fontFamily={F.mono} fontSize={26} letterSpacing="0.08em">
              NO SIGNIFICANT LINK TO TEMPERATURE
            </text>
            <rect x={X1} y={86} width={X2 - X1} height={44} rx={8} fill="rgba(52,211,153,0.12)" stroke={C.green} strokeWidth={2} />
            <circle cx={tx(temp)} cy={108} r={14} fill={C.text} opacity={0.9} />
            <line x1={tx(temp)} y1={130} x2={tx(temp)} y2={230} stroke={C.text} strokeWidth={2} strokeDasharray="4 6" opacity={0.6} />
            <line x1={X1} y1={232} x2={X2} y2={232} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
            {[-30, -20, -10, 0, 10, 20].map((c) => (
              <g key={c}>
                <line x1={tx(c)} y1={232} x2={tx(c)} y2={246} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
                <text x={tx(c)} y={282} textAnchor="middle" fill={c <= 0 ? "#60A5FA" : C.amber} fontFamily={F.mono} fontSize={28}>
                  {c > 0 ? `+${c}` : `${c}`}°C
                </text>
              </g>
            ))}
            <text x={(X1 + X2) / 2} y={324} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
              OUTDOOR READERS, TESTED FROM −30 TO +20 °C
            </text>
          </svg>
          <Tag text="STUDY FINDING · STEWART, ESTEVAO & ADLER, IEEE BTAS 2009 · SCHEMATIC" color={C.green} at={0.12 * d} />
          <div style={{ marginTop: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
            <Label text="WHAT APPLE LISTS AS AFFECTING TOUCH ID" color={C.text} size={28} />
            <div style={{ display: "flex", gap: 16 }}>
              {chips.map((c, i) => {
                const q = prog(frame, (0.28 + i * 0.025) * d, 14);
                const hot = c === "DRY SKIN";
                return (
                  <div
                    key={c}
                    style={{
                      fontFamily: F.mono,
                      fontSize: 30,
                      padding: "12px 22px",
                      borderRadius: 12,
                      border: `2px solid ${hot ? C.amber : C.panelEdge}`,
                      background: hot ? "rgba(251,191,36,0.12)" : C.panel,
                      color: hot ? C.amber : C.text,
                      opacity: q,
                      transform: `translateY(${(1 - q) * 12}px)`,
                    }}
                  >
                    {c}
                  </div>
                );
              })}
            </div>
            <Tag text="VENDOR DOCS · APPLE SUPPORT: IF TOUCH ID ISN'T WORKING" at={0.34 * d} />
          </div>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s09 */
    case "minutiae": {
      const marks = lin(frame, d, 0.08, 0.42);
      const ridgeOp = 1 - 0.82 * ph(frame, d, 0.58, 0.78);
      const s = 1.62;
      const rows = MIN.map((m) => ({
        kind: m.kind === "end" ? "ENDING" : "BIFURC.",
        x: Math.round(m.x + FW),
        y: Math.round(m.y + FH),
        a: Math.round((((m.ang % 360) + 360) % 360)),
        col: m.kind === "end" ? C.amber : C.green,
      }));
      const ROWH = 42;
      const VIS = 9;
      /* Scroll in whole rows: hold, then a quick eased step to the next row,
       * so no row rests half-cut at the window edge. */
      const steps = lin(frame, d, 0.5, 0.97) * Math.max(0, rows.length - VIS);
      const whole = Math.floor(steps);
      const part = clamp01((steps - whole - 0.75) / 0.25);
      const scroll = (whole + part * part * (3 - 2 * part)) * ROWH;
      return (
        <Wrap gap={20}>
          <Head text="THE STEP MOST PEOPLE MISS: MINUTIAE" />
          <div style={{ display: "flex", gap: 50, alignItems: "center" }}>
            <svg viewBox="0 0 520 660" width={520} height={660}>
              <Print id="mn" x={260} y={330} s={s} ridgeOp={ridgeOp} marks={marks} />
            </svg>
            <div style={{ width: 860, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", gap: 40 }}>
                <Label text="○ RIDGE ENDING" color={C.amber} size={28} />
                <Label text="□ BIFURCATION" color={C.green} size={28} />
              </div>
              <div
                style={{
                  borderRadius: 16,
                  border: `1px solid ${C.panelEdge}`,
                  background: C.panel,
                  padding: "16px 26px",
                  opacity: prog(frame, 0.2 * d, 16),
                }}
              >
                <div style={{ display: "flex", fontFamily: F.mono, fontSize: 26, color: C.dim, letterSpacing: "0.12em", height: ROWH }}>
                  <span style={{ width: 260 }}>TYPE</span>
                  <span style={{ width: 160 }}>X</span>
                  <span style={{ width: 160 }}>Y</span>
                  <span style={{ width: 200 }}>ANGLE</span>
                </div>
                <div
                  style={{
                    height: ROWH * VIS,
                    overflow: "hidden",
                    position: "relative",
                    maskImage: "linear-gradient(to bottom, transparent 0, black 10px, black calc(100% - 10px), transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, transparent 0, black 10px, black calc(100% - 10px), transparent 100%)",
                  }}
                >
                  <div style={{ transform: `translateY(${-scroll}px)` }}>
                    {rows.map((r, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          fontFamily: F.mono,
                          fontSize: 30,
                          color: C.text,
                          height: ROWH,
                          alignItems: "center",
                          opacity: clamp01(marks * rows.length - i),
                        }}
                      >
                        <span style={{ width: 260, color: r.col }}>{r.kind}</span>
                        <span style={{ width: 160 }}>{r.x}</span>
                        <span style={{ width: 160 }}>{r.y}</span>
                        <span style={{ width: 200 }}>{r.a}°</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 40, fontWeight: 800, color: C.cyan, opacity: prog(frame, 0.6 * d, 18) }}>
                {rows.length} points. That list is the template.
              </div>
              <div>
                <Tag text="NIST NBIS · MINDTCT FINDS ENDINGS AND BIFURCATIONS" at={0.3 * d} />
              </div>
            </div>
          </div>
          <Note at={0.4 * d}>SCHEMATIC PRINT, GENERATED FROM A FORMULA. NOT A REAL PERSON&apos;S FINGERPRINT.</Note>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s10 */
    case "origin": {
      const W = 1600;
      const nodes = [
        {
          year: "1892",
          title: "Galton's Finger Prints",
          detail: "RIDGE DETAILS",
          tag: "BOOK · MACMILLAN, LONDON",
        },
        {
          year: "1986",
          title: "First minutiae standard",
          detail: "ANSI/NBS-ICST 1-1986",
          tag: "NIST · STANDARD HISTORY",
        },
        {
          year: "2025",
          title: "Still being revised",
          detail: "ANSI/NIST-ITL 1-2025",
          tag: "NIST · STANDARD HISTORY",
        },
      ];
      const travel = (frame / (d * 0.45)) % 1;
      return (
        <Wrap gap={26}>
          <Head text="WHERE MINUTIAE COME FROM" />
          <div style={{ display: "flex", gap: 40 }}>
            {nodes.map((n, i) => {
              const q = prog(frame, (0.04 + i * 0.14) * d, 18);
              return (
                <div
                  key={n.year}
                  style={{
                    width: 506,
                    padding: "24px 28px",
                    borderRadius: 18,
                    background: C.panel,
                    border: `1px solid ${i === 0 ? C.amber : C.panelEdge}`,
                    boxSizing: "border-box",
                    opacity: q,
                    transform: `translateY(${(1 - q) * 18}px)`,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <div style={{ fontFamily: F.mono, fontSize: 76, fontWeight: 700, color: i === 0 ? C.amber : C.cyan, lineHeight: 1 }}>
                    {n.year}
                  </div>
                  <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 800, color: C.text }}>{n.title}</div>
                  <svg viewBox="0 0 450 200" width={450} height={200}>
                    {i === 0 ? (
                      <>
                        <Print id="o-p" x={225} y={100} s={0.48} ridgeOp={0.85} marks={1} />
                      </>
                    ) : (
                      <>
                        {[0, 1, 2, 3].map((r) => {
                          const m = MIN[(r + i * 4) % MIN.length];
                          const hi = Math.floor(frame / 20 + r) % 4 === 0;
                          return (
                            <text
                              key={r}
                              x={10}
                              y={40 + r * 46}
                              fill={hi ? C.text : C.dim}
                              fontFamily={F.mono}
                              fontSize={28}
                            >
                              {`${m.kind === "end" ? "END" : "BIF"}  ${Math.round(m.x + FW)}  ${Math.round(m.y + FH)}  ${Math.round(((m.ang % 360) + 360) % 360)}°`}
                            </text>
                          );
                        })}
                      </>
                    )}
                  </svg>
                  <Label text={n.detail} color={C.dim} size={26} />
                  <div>
                    <Tag text={n.tag} at={(0.08 + i * 0.14) * d} color={i === 0 ? C.amber : C.cyan} />
                  </div>
                </div>
              );
            })}
          </div>
          <svg viewBox={`0 0 ${W} 60`} width={W} height={60}>
            <line x1={253} y1={30} x2={W - 253} y2={30} stroke="rgba(255,255,255,0.25)" strokeWidth={3} />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={253 + i * 547} cy={30} r={12} fill={i === 0 ? C.amber : C.cyan} />
            ))}
            <circle cx={253 + travel * 1094} cy={30} r={7} fill={C.text} />
          </svg>
          <Note at={0.4 * d}>MINUTIAE ARE ALSO KNOWN AS &quot;GALTON DETAILS&quot;.</Note>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s11 */
    case "enclave": {
      const gone = ph(frame, d, 0.3, 0.45);
      const sweep = (frame / 50) % 1;
      const flow: React.ReactNode[] = [];
      const fs = 0.92;
      const fx = 930;
      const fy = 340;
      for (let gy = -FH + 14; gy < FH; gy += 22) {
        for (let gx = -FW + 10; gx < FW; gx += 22) {
          if (!insideTip(gx, gy, 0.9)) continue;
          const e = 0.5;
          const dx = fieldR(gx + e, gy) - fieldR(gx - e, gy);
          const dy = fieldR(gx, gy + e) - fieldR(gx, gy - e);
          const a = Math.atan2(dy, dx) + Math.PI / 2;
          const L = 8;
          const X = fx + gx * fs;
          const Y = fy + gy * fs;
          const lit = Math.abs((gy + FH) / (2 * FH) - sweep) < 0.08;
          flow.push(
            <line
              key={`${gx}_${gy}`}
              x1={X - Math.cos(a) * L}
              y1={Y - Math.sin(a) * L}
              x2={X + Math.cos(a) * L}
              y2={Y + Math.sin(a) * L}
              stroke={lit ? C.text : C.cyan}
              strokeWidth={3}
              strokeLinecap="round"
              opacity={lit ? 1 : 0.75}
            />,
          );
        }
      }
      const TH = 30;
      const thumb: React.ReactNode[] = [];
      for (let j = 0; j < TH; j++) {
        for (let i = 0; i < TH; i++) {
          const v = PIX[Math.floor((j * GRID) / TH) * GRID + Math.floor((i * GRID) / TH)];
          thumb.push(<rect key={`${i}_${j}`} x={380 + i * 8} y={210 + j * 8} width={7.4} height={7.4} fill={C.cyan} opacity={0.08 + 0.85 * v * v} />);
        }
      }
      return (
        <Wrap gap={20}>
          <Head text="APPLE GOES FURTHER" />
          <svg viewBox="0 0 1640 640" width={1640} height={640}>
            {/* sensor */}
            <rect x={10} y={250} width={240} height={140} rx={16} fill={C.panel} stroke={C.panelEdge} strokeWidth={2} />
            <text x={130} y={312} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={28}>
              SENSOR
            </text>
            <text x={130} y={352} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
              raw scan
            </text>
            <line x1={250} y1={320} x2={336} y2={320} stroke={C.cyan} strokeWidth={3} strokeDasharray="8 8" strokeDashoffset={-frame * 2} />
            {/* enclave */}
            <rect x={340} y={40} width={880} height={590} rx={22} fill="rgba(34,211,238,0.04)" stroke={C.cyan} strokeWidth={3} />
            <text x={370} y={88} fill={C.cyan} fontFamily={F.mono} fontSize={30} letterSpacing="0.14em">
              SECURE ENCLAVE
            </text>
            <text x={500} y={180} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26}>
              SCAN, ENCRYPTED
            </text>
            <g opacity={1 - 0.85 * gone}>{thumb}</g>
            <rect x={376} y={206} width={248} height={248} fill="none" stroke={C.panelEdge} strokeWidth={2} />
            <g opacity={gone}>
              <line x1={380} y1={210} x2={620} y2={450} stroke={C.red} strokeWidth={4} />
              <line x1={620} y1={210} x2={380} y2={450} stroke={C.red} strokeWidth={4} />
              <text x={500} y={500} textAnchor="middle" fill={C.red} fontFamily={F.mono} fontSize={30} letterSpacing="0.12em">
                DISCARDED
              </text>
            </g>
            <line x1={640} y1={330} x2={740} y2={330} stroke={C.dim} strokeWidth={3} />
            <path d="M 740 318 L 760 330 L 740 342 Z" fill={C.dim} />
            <text x={fx} y={150} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26}>
              RIDGE FLOW ANGLE MAP
            </text>
            <ellipse cx={fx} cy={fy} rx={FW * fs} ry={FH * fs} fill="none" stroke="rgba(244,114,182,0.4)" strokeWidth={2} />
            <g opacity={prog(frame, 0.12 * d, 20)}>{flow}</g>
            <text x={fx} y={600} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26} letterSpacing="0.06em">
              LOSSY · KEPT ENCRYPTED
            </text>
            {/* outside world, blocked */}
            {[
              ["APPLE", 200],
              ["BACKUPS", 360],
            ].map(([t, y]) => (
              <g key={t as string} opacity={prog(frame, 0.4 * d, 18)}>
                <line x1={1220} y1={(y as number) + 40} x2={1360} y2={(y as number) + 40} stroke={C.dim} strokeWidth={2} strokeDasharray="6 8" />
                <rect x={1360} y={y as number} width={260} height={80} rx={14} fill={C.panel} stroke={C.panelEdge} strokeWidth={2} />
                <text x={1490} y={(y as number) + 50} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={28}>
                  {t}
                </text>
                <line x1={1275} y1={(y as number) + 22} x2={1311} y2={(y as number) + 58} stroke={C.red} strokeWidth={5} />
                <line x1={1311} y1={(y as number) + 22} x2={1275} y2={(y as number) + 58} stroke={C.red} strokeWidth={5} />
              </g>
            ))}
            <g opacity={prog(frame, 0.44 * d, 18)}>
              <text x={1490} y={530} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={28}>
                NEVER LEAVES
              </text>
              <text x={1490} y={568} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={28}>
                THE DEVICE
              </text>
            </g>
          </svg>
          <Tag text="VENDOR DOCS · APPLE PLATFORM SECURITY: TOUCH ID AND FACE ID" at={0.15 * d} />
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s12 */
    case "score": {
      const s = 1.38;
      const ox = 300;
      const oy = 330;
      const WIN = { cx: 8, cy: 25, half: 80 };
      const inWin = MIN.filter((m) => Math.abs(m.x - WIN.cx) < WIN.half && Math.abs(m.y - WIN.cy) < WIN.half);
      const al = ph(frame, d, 0.12, 0.5);
      const jit = (1 - al) * 1 + 0.25;
      const rot = ((1 - al) * 22 * Math.PI) / 180;
      const tx = (1 - al) * 200 + Math.sin(frame / 13) * 3 * jit;
      const ty = (1 - al) * -40 + Math.cos(frame / 17) * 3 * jit;
      const place = (x: number, y: number): [number, number] => {
        const dx = x - WIN.cx;
        const dy = y - WIN.cy;
        const rx = WIN.cx + dx * Math.cos(rot) - dy * Math.sin(rot);
        const ry = WIN.cy + dx * Math.sin(rot) + dy * Math.cos(rot);
        return [ox + rx * s + tx, oy + ry * s + ty];
      };
      const corners = [
        [WIN.cx - WIN.half, WIN.cy - WIN.half],
        [WIN.cx + WIN.half, WIN.cy - WIN.half],
        [WIN.cx + WIN.half, WIN.cy + WIN.half],
        [WIN.cx - WIN.half, WIN.cy + WIN.half],
      ].map((c) => place(c[0], c[1]));
      const matched = al > 0.9;
      const SCORE = 0.82;
      const TH = 0.6;
      const fill = SCORE * ph(frame, d, 0.35, 0.6);
      return (
        <Wrap gap={22}>
          <Head text="UNLOCKING IS A SCORE" />
          <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
            <svg viewBox="0 0 720 660" width={720} height={660}>
              <ellipse cx={ox} cy={oy} rx={FW * s} ry={FH * s} fill="rgba(244,114,182,0.04)" stroke="rgba(244,114,182,0.4)" strokeWidth={2} />
              <g transform={`translate(${ox} ${oy}) scale(${s})`}>
                {MIN.map((m, i) => (
                  <circle key={i} cx={m.x} cy={m.y} r={7 / s} fill="none" stroke={C.cyan} strokeWidth={2.6 / s} />
                ))}
              </g>
              <text x={ox} y={oy + FH * s + 32} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
                STORED MAP
              </text>
              <polygon points={corners.map((c) => c.join(",")).join(" ")} fill="rgba(251,191,36,0.07)" stroke={C.amber} strokeWidth={3} strokeDasharray="10 8" />
              {inWin.map((m, i) => {
                const [x, y] = place(m.x, m.y);
                return (
                  <g key={i}>
                    {matched ? (
                      <circle cx={x} cy={y} r={16} fill="none" stroke={C.green} strokeWidth={3} opacity={0.6 + 0.4 * Math.sin(frame / 6 + i)} />
                    ) : null}
                    <circle cx={x} cy={y} r={7} fill={C.amber} />
                  </g>
                );
              })}
              <text x={Math.min(700, corners[1][0])} y={Math.max(34, corners[0][1] - 16)} textAnchor="end" fill={C.amber} fontFamily={F.mono} fontSize={26} letterSpacing="0.08em">
                TODAY&apos;S PRESS
              </text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 24, width: 640 }}>
              <StatBox label="POINTS IN THIS PRESS" value={`${inWin.length} of ${MIN.length}`} note="SCHEMATIC" color={C.amber} at={0.1 * d} width={640} />
              <div style={{ opacity: prog(frame, 0.3 * d, 16) }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <Label text="MATCH SCORE" color={C.text} />
                  <Label text="ILLUSTRATIVE" color={C.amber} />
                </div>
                <div style={{ position: "relative", height: 46, borderRadius: 10, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
                  <div style={{ width: `${(fill + 0.01 * Math.sin(frame / 8)) * 100}%`, height: 46, background: fill >= TH ? C.green : C.cyan, opacity: 0.85 }} />
                  <div style={{ position: "absolute", left: `${TH * 100}%`, top: 0, bottom: 0, width: 4, background: C.text }} />
                </div>
                <div style={{ position: "relative", height: 40, marginTop: 8 }}>
                  <div style={{ position: "absolute", left: `${TH * 100}%`, transform: "translateX(-50%)", fontFamily: F.mono, fontSize: 26, color: C.text }}>
                    THRESHOLD
                  </div>
                </div>
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 50, fontWeight: 800, color: fill >= TH ? C.green : C.faint }}>
                {fill >= TH ? "Above the line: unlock" : "Scoring…"}
              </div>
              <div>
                <Tag text="VENDOR DOCS · APPLE SUPPORT" at={0.2 * d} />
              </div>
            </div>
          </div>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s13 */
    case "odds": {
      const COLS = 250;
      const ROWS = 200;
      const cell = 2.6;
      const W = COLS * cell;
      const H = ROWS * cell;
      const five = ph(frame, d, 0.4, 0.48);
      const picks = Array.from({ length: 5 }, (_, i) => [
        Math.floor(rnd(i * 4.1 + 9) * COLS),
        Math.floor(rnd(i * 7.7 + 3) * ROWS),
      ]);
      const sweep = (frame / 90) % 1;
      const pulse = 1 + 0.3 * Math.sin(frame / 5);
      return (
        <Wrap gap={22}>
          <Head text="APPLE PUBLISHES THE ODDS" />
          <div style={{ display: "flex", gap: 50, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
                <defs>
                  <pattern id="dots50k" width={cell} height={cell} patternUnits="userSpaceOnUse">
                    <rect x={0.4} y={0.4} width={1.7} height={1.7} fill="#5B6274" />
                  </pattern>
                </defs>
                <rect x={0} y={0} width={W} height={H} fill="url(#dots50k)" />
                <rect x={sweep * W - 20} y={0} width={20} height={H} fill={C.cyan} opacity={0.18} />
                {picks.map(([c, r], i) => {
                  const show = i === 0 ? 1 : five;
                  return (
                    <g key={i} opacity={show}>
                      <circle cx={c * cell + 1.3} cy={r * cell + 1.3} r={16 * pulse} fill="none" stroke={C.amber} strokeWidth={3} />
                      <circle cx={c * cell + 1.3} cy={r * cell + 1.3} r={4} fill={C.amber} />
                    </g>
                  );
                })}
              </svg>
              <Label text="50,000 RANDOM FINGERS · ONE DOT EACH" color={C.dim} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <StatBox label="ONE FINGER ENROLLED" value="< 1 in 50,000" note="VENDOR DOCS · APPLE" color={C.cyan} at={0.08 * d} width={720} valueSize={64} />
              <StatBox label="FIVE FINGERS ENROLLED" value="up to 1 in 10,000" note="VENDOR DOCS · APPLE" color={C.amber} at={0.4 * d} width={720} valueSize={64} />
              <div style={{ opacity: prog(frame, 0.4 * d, 16) }}>
                <Label text="5 IN 50,000 = 1 IN 10,000 · OUR ARITHMETIC" color={C.dim} />
              </div>
            </div>
          </div>
          <Note at={0.2 * d}>
            CHANCE A RANDOM PERSON&apos;S FINGER MATCHES. SOURCE: APPLE PLATFORM SECURITY GUIDE.
          </Note>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s14 */
    case "tradeoff": {
      const W = 1300;
      const H = 420;
      const X0 = 60;
      const X1 = W - 40;
      const Y0 = 340;
      const sx = (v: number) => X0 + v * (X1 - X0);
      const MI = 0.32;
      const MG = 0.7;
      const SD = 0.1;
      const peak = pdf(MI, MI, SD);
      const sy = (v: number) => Y0 - (v / peak) * 250;
      const t = 0.51 + 0.11 * Math.sin((frame / (d * 0.5)) * TAU);
      const far = 1 - cdf(t, MI, SD);
      const frr = cdf(t, MG, SD);
      const curve = (mu: number, a: number, b: number) => {
        const pts: string[] = [];
        for (let i = 0; i <= 100; i++) {
          const v = a + ((b - a) * i) / 100;
          pts.push(`${sx(v).toFixed(1)},${sy(pdf(v, mu, SD)).toFixed(1)}`);
        }
        return pts;
      };
      const area = (mu: number, a: number, b: number) =>
        `M ${sx(a)},${Y0} L ${curve(mu, a, b).join(" L ")} L ${sx(b)},${Y0} Z`;
      const fmt = (v: number) => (v < 0.001 ? "<0.1%" : `${(v * 100).toFixed(1)}%`);
      return (
        <Wrap gap={20}>
          <Head text="WHERE TO DRAW THE LINE" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <path d={area(MI, t, 1)} fill={C.red} opacity={0.45} />
            <path d={area(MG, 0, t)} fill={C.amber} opacity={0.45} />
            <polyline points={curve(MI, 0, 1).join(" ")} fill="none" stroke={C.violet} strokeWidth={3.5} />
            <polyline points={curve(MG, 0, 1).join(" ")} fill="none" stroke={C.cyan} strokeWidth={3.5} />
            <text x={sx(MI)} y={sy(peak) - 14} textAnchor="middle" fill={C.violet} fontFamily={F.mono} fontSize={26}>
              STRANGERS
            </text>
            <text x={sx(MG)} y={sy(peak) - 14} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26}>
              YOU
            </text>
            <line x1={sx(t)} y1={40} x2={sx(t)} y2={Y0} stroke={C.text} strokeWidth={4} />
            <text x={sx(t)} y={30} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26}>
              THRESHOLD
            </text>
            <line x1={X0} y1={Y0} x2={X1} y2={Y0} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
            <text x={X0} y={Y0 + 40} fill={C.dim} fontFamily={F.mono} fontSize={26}>
              ← LOOSER
            </text>
            <text x={(X0 + X1) / 2} y={Y0 + 40} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
              MATCH SCORE
            </text>
            <text x={X1} y={Y0 + 40} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
              STRICTER →
            </text>
          </svg>
          <div style={{ display: "flex", gap: 30 }}>
            <StatBox label="STRANGERS LET IN" value={fmt(far)} note="ILLUSTRATIVE" color={C.red} at={0.1 * d} width={560} />
            <StatBox label="YOU REJECTED" value={fmt(frr)} note="ILLUSTRATIVE" color={C.amber} at={0.18 * d} width={560} />
          </div>
          <Note at={0.3 * d}>
            ONE THRESHOLD, ONE PAIR OF ERROR RATES. NIST PLOTS EVERY PAIR AS A DET CURVE.
          </Note>
        </Wrap>
      );
    }

    /* ---------------------------------------------------------------- s15 */
    case "end": {
      const marks = 0.5 + 0.5 * Math.sin(frame / 40);
      return (
        <Wrap gap={30}>
          <Head text="WHAT ACTUALLY HAPPENED" />
          <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
            <svg viewBox="0 0 340 440" width={340} height={440}>
              <Print id="end" x={170} y={220} s={1.05} ridgeOp={0.12 + 0.2 * (1 - marks)} marks={1} />
            </svg>
            <Statement lines={p.lines ?? []} accent={1} size={78} align="left" />
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            <Tag text="5 MISSES → PASSCODE · VENDOR DOCS · APPLE" at={0.35 * d} />
          </div>
          <Note at={0.45 * d}>
            SOURCES: APPLE PLATFORM SECURITY · QUALCOMM · NIST · IDEX AND GOODIX PATENTS · BTAS 2009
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
