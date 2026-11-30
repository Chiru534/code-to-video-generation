import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement } from "../../kit/film";
import { lin, prog, rnd } from "../../kit/core";

/* How a touchscreen actually works (projected-capacitive, mutual capacitance).
 *
 * Every number on screen carries its claim label next to it:
 *   PATENT RECORD   US 3,482,241 (Johnson), US 7,663,607 (Apple multipoint),
 *                   US 9,051,621 (gloves), US 9,753,551 (fingernails)
 *   VENDOR DOCS     Infineon AN85951 CAPSENSE design guide, Samsung Newsroom,
 *                   Apple developer documentation
 *   HISTORY RECORD  CERN Courier 2010 (Stumpe & Sutton), Electronics Letters 1965
 *   OUR ARITHMETIC  products we computed from those figures
 *   ILLUSTRATIVE / SCHEMATIC  drawings whose proportions are not measurements
 *
 * Text sizes: nothing under 26px. Everything stays inside FILM.pad, and the
 * bottom 140px are left for the progress rail. */

type Kind =
  | "hook"
  | "resistive"
  | "stack"
  | "johnson"
  | "cern"
  | "scan"
  | "steal"
  | "centroid"
  | "rates"
  | "count"
  | "glove"
  | "water"
  | "ghosts"
  | "reveal"
  | "end";

export interface TouchscreenSceneProps {
  kind: Kind;
  lines?: string[];
}

const DRIVE = C.amber;
const SENSE = C.cyan;
const FINGER = C.pink;
const LOST = C.red;
const WATER = C.violet;

const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 26 }) => {
  const { frame, d } = useT();
  const p = frame / d;
  const zoom = 1.0 + p * 0.035;
  const driftY = (p - 0.5) * -18;
  const driftX = Math.sin(p * Math.PI * 2) * 10;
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
          padding: `30px ${FILM.pad}px 140px`,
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

const Kick: React.FC<{ text: string }> = ({ text }) => {
  const { frame } = useT();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 28,
        letterSpacing: "0.3em",
        color: C.dim,
        opacity: prog(frame, 0, 14),
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/** The claim label. It sits next to the number it qualifies. */
const Tag: React.FC<{ text: string; color?: string; at?: number }> = ({ text, color = C.amber, at = 0 }) => {
  const { frame } = useT();
  return (
    <div
      style={{
        display: "inline-block",
        fontFamily: F.mono,
        fontSize: 26,
        letterSpacing: "0.04em",
        color,
        border: `1px solid ${color}66`,
        background: "rgba(255,255,255,0.03)",
        borderRadius: 8,
        padding: "5px 14px",
        opacity: prog(frame, at, 16),
        whiteSpace: "nowrap",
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
  const { frame } = useT();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 26,
        letterSpacing: "0.04em",
        color,
        opacity: prog(frame, at, 18),
        textAlign: "center",
        lineHeight: 1.45,
        maxWidth: 1600,
      }}
    >
      {children}
    </div>
  );
};

const Stat: React.FC<{
  label: string;
  value: string;
  tag?: string;
  color: string;
  at?: number;
  width?: number;
  valueSize?: number;
  tagColor?: string;
}> = ({ label, value, tag, color, at = 0, width = 520, valueSize = 60, tagColor = C.amber }) => {
  const { frame } = useT();
  const q = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        padding: "16px 24px",
        borderRadius: 18,
        background: C.panel,
        border: `1px solid ${color}`,
        boxSizing: "border-box",
        opacity: q,
        transform: `translateY(${(1 - q) * 16}px)`,
      }}
    >
      <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.1em", color }}>{label}</div>
      <div
        style={{
          fontFamily: F.mono,
          fontSize: valueSize,
          fontWeight: 700,
          color: C.text,
          marginTop: 4,
          lineHeight: 1.12,
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
      {tag ? (
        <div style={{ marginTop: 8 }}>
          <Tag text={tag} color={tagColor} at={at + 6} />
        </div>
      ) : null}
    </div>
  );
};

const Panel: React.FC<{
  children: React.ReactNode;
  width: number;
  color?: string;
  pad?: string;
  style?: React.CSSProperties;
}> = ({ children, width, color = C.panelEdge, pad = "20px 26px", style }) => (
  <div
    style={{
      width,
      padding: pad,
      borderRadius: 20,
      background: C.panel,
      border: `1px solid ${color}`,
      boxSizing: "border-box",
      ...style,
    }}
  >
    {children}
  </div>
);

const SvgText: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  ls?: string;
  opacity?: number;
  sans?: boolean;
}> = ({ x, y, children, size = 26, color = C.dim, anchor = "start", weight = 400, ls = "0.04em", opacity = 1, sans = false }) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fill={color}
    fontFamily={sans ? F.sans : F.mono}
    fontSize={size}
    fontWeight={weight}
    letterSpacing={ls}
    opacity={opacity}
  >
    {children}
  </text>
);

/* ------------------------------------------------------------- the grid --- */

type Pt = { x: number; y: number };

/** Fraction of a crossing's coupled charge a nearby conductor removes.
 *  Gaussian in grid units: a fingertip spans a few crossings. ILLUSTRATIVE. */
const lossAt = (c: number, r: number, objs: Pt[], sigma = 0.75, gain = 1) => {
  let s = 0;
  for (const f of objs) {
    s += Math.exp(-((c - f.x) ** 2 + (r - f.y) ** 2) / (2 * sigma * sigma));
  }
  return clamp01(s * gain);
};

/** Top view of the sensor: drive lines across (amber), sense lines down
 *  (cyan), a node at every crossing. */
const Grid: React.FC<{
  cols: number;
  rows: number;
  pitch: number;
  x?: number;
  y?: number;
  fingers?: Pt[];
  scanRow?: number;
  heat?: boolean;
  nodeR?: number;
  sigma?: number;
  lineOp?: number;
  gain?: number;
  extraLoss?: (c: number, r: number) => number;
}> = ({ cols, rows, pitch, x = 0, y = 0, fingers = [], scanRow = -1, heat = true, nodeR, sigma = 0.75, lineOp = 0.32, gain = 1, extraLoss }) => {
  const m = pitch / 2;
  const W = cols * pitch;
  const H = rows * pitch;
  const R = nodeR ?? Math.max(4, pitch * 0.13);
  return (
    <g transform={`translate(${x}, ${y})`}>
      {Array.from({ length: rows }, (_, r) => (
        <line
          key={`r${r}`}
          x1={0}
          y1={m + r * pitch}
          x2={W}
          y2={m + r * pitch}
          stroke={DRIVE}
          strokeWidth={r === scanRow ? 5 : 3}
          opacity={r === scanRow ? 0.95 : lineOp}
        />
      ))}
      {Array.from({ length: cols }, (_, c) => (
        <line key={`c${c}`} x1={m + c * pitch} y1={0} x2={m + c * pitch} y2={H} stroke={SENSE} strokeWidth={3} opacity={lineOp} />
      ))}
      {Array.from({ length: rows * cols }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const L = heat ? clamp01(lossAt(c, r, fingers, sigma, gain) + (extraLoss ? extraLoss(c, r) : 0)) : 0;
        const on = r === scanRow;
        return (
          <g key={i}>
            <circle cx={m + c * pitch} cy={m + r * pitch} r={R * (on ? 1.35 : 1)} fill={SENSE} opacity={(on ? 0.95 : 0.55) * (1 - 0.8 * L)} />
            {L > 0.04 ? <circle cx={m + c * pitch} cy={m + r * pitch} r={R * (1 + 0.9 * L)} fill={LOST} opacity={0.9 * L} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** A fingertip seen from above, through the glass. */
const FingerTop: React.FC<{ cx: number; cy: number; r: number; color?: string; dashed?: boolean; label?: string }> = ({
  cx,
  cy,
  r,
  color = FINGER,
  dashed = false,
  label,
}) => (
  <g>
    <ellipse cx={cx} cy={cy} rx={r} ry={r * 1.18} fill={`${color}22`} stroke={color} strokeWidth={3} strokeDasharray={dashed ? "8 8" : undefined} />
    {[0.42, 0.66, 0.88].map((k) => (
      <ellipse key={k} cx={cx} cy={cy + r * 0.08} rx={r * k * 0.8} ry={r * k * 0.95} fill="none" stroke={color} strokeWidth={1.5} opacity={0.35} />
    ))}
    {label ? (
      <SvgText x={cx} y={cy - r * 1.18 - 14} anchor="middle" color={color}>
        {label}
      </SvgText>
    ) : null}
  </g>
);

/* --------------------------------------------------------- side section --- */

/** Cross-section at one crossing: the drive and sense electrodes under the
 *  glass, the field arcing between them, and whatever is above the glass.
 *  `k` is how much of the field the object draws away (0..1). ILLUSTRATIVE. */
const FieldSide: React.FC<{
  w: number;
  gy: number;
  k: number;
  objX: number;
  objBottom: number;
  obj: "finger" | "glove" | "nail" | "none";
  frame: number;
  arcs?: number;
  scale?: number;
}> = ({ w, gy, k, objX, objBottom, obj, frame, arcs = 5, scale = 1 }) => {
  const gt = 70 * scale;
  const ey = gy + gt + 12 * scale;
  const eL = w / 2 - 150 * scale;
  const eR = w / 2 + 150 * scale;
  const ew = 120 * scale;
  const fw = 150 * scale;
  const flesh = obj === "glove" ? objBottom - 44 * scale : obj === "nail" ? objBottom - 60 * scale : objBottom;
  return (
    <g>
      {/* glass */}
      <rect x={20} y={gy} width={w - 40} height={gt} rx={6} fill="rgba(255,255,255,0.045)" stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
      {/* electrodes */}
      <rect x={eL - ew / 2} y={ey} width={ew} height={16 * scale} rx={4} fill={DRIVE} />
      <rect x={eR - ew / 2} y={ey} width={ew} height={16 * scale} rx={4} fill={SENSE} />
      {/* field arcs */}
      {Array.from({ length: arcs }, (_, i) => {
        const off = (i * 13 + 4) * scale;
        const hgt = (46 + i * 44) * scale;
        const divert = clamp01((i - 1) / (arcs - 2)) * k;
        const a = `M ${eL + off} ${ey} C ${eL + off} ${ey - hgt}, ${eR - off} ${ey - hgt}, ${eR - off} ${ey}`;
        const b = `M ${eL + off} ${ey} C ${eL + off} ${ey - hgt * 0.8}, ${objX - 30 * scale + i * 12 * scale} ${flesh + 60 * scale}, ${objX - 40 * scale + i * 20 * scale} ${flesh}`;
        return (
          <g key={i}>
            <path d={a} fill="none" stroke={SENSE} strokeWidth={3} strokeDasharray="10 10" strokeDashoffset={-frame * 2} opacity={0.85 * (1 - divert)} />
            {divert > 0.02 ? (
              <path d={b} fill="none" stroke={LOST} strokeWidth={3} strokeDasharray="10 10" strokeDashoffset={-frame * 2} opacity={0.95 * divert} />
            ) : null}
          </g>
        );
      })}
      {/* the object */}
      {obj !== "none" ? (
        <g>
          <rect x={objX - fw / 2} y={flesh - 300 * scale} width={fw} height={300 * scale} rx={70 * scale} fill={`${FINGER}14`} stroke={FINGER} strokeWidth={3} />
          {obj === "glove" ? (
            <rect
              x={objX - fw / 2 - 22 * scale}
              y={flesh - 220 * scale}
              width={fw + 44 * scale}
              height={220 * scale + 44 * scale}
              rx={84 * scale}
              fill="rgba(139,144,160,0.35)"
              stroke={C.dim}
              strokeWidth={3}
            />
          ) : null}
          {obj === "nail" ? (
            <path
              d={`M ${objX - 34 * scale} ${flesh - 10 * scale} L ${objX + 34 * scale} ${flesh - 10 * scale} L ${objX + 18 * scale} ${objBottom} L ${objX - 18 * scale} ${objBottom} Z`}
              fill="rgba(237,239,245,0.55)"
              stroke={C.text}
              strokeWidth={2}
            />
          ) : null}
        </g>
      ) : null}
    </g>
  );
};

/** Press cycle: 0 = far, 1 = on the glass. Holds at the bottom. */
const pressCycle = (frame: number, period: number, offset = 0) => {
  const t = (((frame + offset) % period) + period) % period / period;
  if (t < 0.3) return smooth(t / 0.3);
  if (t < 0.7) return 1;
  return 1 - smooth((t - 0.7) / 0.3);
};

/* ------------------------------------------------------------------ scene -- */

export const TouchscreenScene: React.FC<TouchscreenSceneProps> = (p) => {
  const { frame, d } = useT();

  switch (p.kind) {
    /* s01 — the belief and the break. */
    case "hook": {
      const cols = 16;
      const rows = 7;
      const pitch = 52;
      const fx = 7.5 + 5.2 * Math.sin(frame / 40);
      const fy = 3 + 1.9 * Math.sin(frame / 27 + 1);
      const scanRow = Math.floor(frame / 5) % rows;
      const near = lossAt(Math.round(fx), Math.round(fy), [{ x: fx, y: fy }]);
      return (
        <Wrap gap={24}>
          <Kick text="HOW A TOUCHSCREEN ACTUALLY WORKS" />
          <Statement lines={p.lines ?? []} accent={1} size={76} />
          <div style={{ display: "flex", gap: 36, alignItems: "center", marginTop: 4 }}>
            <Panel width={cols * pitch + 56} color={C.panelEdge} pad="22px 28px">
              <svg viewBox={`0 0 ${cols * pitch} ${rows * pitch}`} width={cols * pitch} height={rows * pitch}>
                <Grid cols={cols} rows={rows} pitch={pitch} fingers={[{ x: fx, y: fy }]} scanRow={scanRow} />
                <FingerTop cx={pitch / 2 + fx * pitch} cy={pitch / 2 + fy * pitch} r={44} />
              </svg>
            </Panel>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <Stat label="PRESSURE MEASURED" value="NONE" color={C.dim} tag="THE GRID HAS NO FORCE INPUT" tagColor={C.dim} width={600} at={6} />
              <Stat
                label="CHARGE LOST, NEAREST CROSSING"
                value={`−${Math.round(near * 30)}%`}
                color={LOST}
                tag="ILLUSTRATIVE"
                tagColor={C.dim}
                width={600}
                at={14}
              />
            </div>
          </div>
        </Wrap>
      );
    }

    /* s02 — the screen that really does need a press. */
    case "resistive": {
      const W = 1000;
      const H = 430;
      const period = 84;
      const cyc = Math.floor(frame / period);
      const press = pressCycle(frame, period);
      const tools = ["FINGERNAIL", "GLOVED FINGER", "PLASTIC STYLUS"];
      const tool = tools[cyc % 3];
      const px = 450 + 400 * rnd(cyc * 3.7 + 1.1);
      const topY = 190;
      const botY = 262;
      const gap = botY - topY - 6;
      const dip = press * gap;
      const contact = press > 0.97;
      const xFrac = (px - 60) / (W - 120);
      const film = `M 60 ${topY} L ${px - 150} ${topY} C ${px - 70} ${topY}, ${px - 40} ${topY + dip}, ${px} ${topY + dip} C ${px + 40} ${topY + dip}, ${px + 70} ${topY}, ${px + 150} ${topY} L ${W - 60} ${topY}`;
      const toolBottom = topY - 6 + dip;
      return (
        <Wrap gap={26}>
          <Kick text="WHERE THE FEELING OF PRESSING COMES FROM" />
          <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
            <Panel width={W + 52} pad="18px 26px">
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
                {/* bottom glass + its conductive coat */}
                <rect x={60} y={botY + 8} width={W - 120} height={70} rx={6} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
                <line x1={60} y1={botY + 4} x2={W - 60} y2={botY + 4} stroke={SENSE} strokeWidth={6} />
                {/* spacer dots */}
                {Array.from({ length: 13 }, (_, i) => {
                  const sx = 100 + i * 66;
                  return Math.abs(sx - px) < 60 ? null : <circle key={i} cx={sx} cy={botY - 6} r={7} fill={C.dim} opacity={0.7} />;
                })}
                {/* flexible top film with its coat */}
                <path d={film} fill="none" stroke={DRIVE} strokeWidth={6} />
                {/* the tool */}
                <g>
                  {cyc % 3 === 2 ? (
                    <path d={`M ${px - 16} ${toolBottom - 190} L ${px + 16} ${toolBottom - 190} L ${px + 5} ${toolBottom} L ${px - 5} ${toolBottom} Z`} fill={C.dim} stroke={C.text} strokeWidth={2} />
                  ) : (
                    <g>
                      <rect x={px - 60} y={toolBottom - (cyc % 3 === 0 ? 240 : 200)} width={120} height={200} rx={56} fill={cyc % 3 === 1 ? "rgba(139,144,160,0.45)" : `${FINGER}26`} stroke={cyc % 3 === 1 ? C.dim : FINGER} strokeWidth={3} />
                      {cyc % 3 === 0 ? (
                        <path d={`M ${px - 26} ${toolBottom - 44} L ${px + 26} ${toolBottom - 44} L ${px + 12} ${toolBottom} L ${px - 12} ${toolBottom} Z`} fill="rgba(237,239,245,0.6)" stroke={C.text} strokeWidth={2} />
                      ) : null}
                    </g>
                  )}
                </g>
                <SvgText x={px - 90} y={60} anchor="end" color={C.text}>{tool}</SvgText>
                {/* the contact */}
                {contact ? (
                  <g>
                    <circle cx={px} cy={botY} r={22 + 6 * Math.sin(frame / 2)} fill={C.green} opacity={0.35} />
                    <circle cx={px} cy={botY} r={8} fill={C.green} />
                  </g>
                ) : null}
                <SvgText x={70} y={botY + 120} color={C.dim}>
                  {contact ? `CIRCUIT CLOSED · X = ${Math.round(xFrac * 100)}% ACROSS` : "LAYERS APART · NO CIRCUIT"}
                </SvgText>
                <SvgText x={70} y={topY - 30} color={DRIVE}>FLEXIBLE TOP LAYER</SvgText>
                <SvgText x={W - 70} y={botY + 58} anchor="end" color={SENSE}>CONDUCTIVE COAT ON GLASS</SvgText>
              </svg>
            </Panel>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 520 }}>
              <div style={{ fontFamily: F.sans, fontSize: 44, fontWeight: 800, color: C.text, lineHeight: 1.1 }}>Resistive screen</div>
              <div style={{ fontFamily: F.mono, fontSize: 28, color: DRIVE }}>NEEDS FORCE TO WORK</div>
              {["FINGERNAIL", "GLOVED HAND", "PLASTIC STYLUS"].map((t, i) => (
                <div
                  key={t}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "10px 18px",
                    borderRadius: 10,
                    border: `1px solid ${i === cyc % 3 ? C.green : C.panelEdge}`,
                    background: C.panel,
                    fontFamily: F.mono,
                    fontSize: 28,
                    color: C.text,
                    opacity: prog(frame, 8 + i * 8, 14),
                  }}
                >
                  <span>{t}</span>
                  <span style={{ color: C.green }}>WORKS</span>
                </div>
              ))}
              <Tag text="SCHEMATIC · NOT TO SCALE" color={C.dim} at={20} />
            </div>
          </div>
          <Note at={d * 0.3}>
            “THE LAYERS COME INTO CONTACT” · PATENT RECORD · US 7,663,607, BACKGROUND
          </Note>
        </Wrap>
      );
    }

    /* s03 — the stack in your phone: nothing moves. */
    case "stack": {
      const W = 1090;
      const H = 640;
      const ex = smooth(lin(frame, d, 0.04, 0.3));
      const Wd = 520;
      const Sk = 180;
      const Dp = 150;
      /* Labels live in a fixed column to the right of every plane (planes end
       * at x0 + Wd + Sk = 770) and only appear once the spread has finished,
       * so no outline ever crosses a name. */
      const lblOp = lin(frame, d, 0.3, 0.36);
      const LX = 798;
      const x0 = 70;
      const P = (u: number, v: number, y: number) => `${x0 + u * Wd + v * Sk},${y + v * Dp}`;
      const layers = [
        { name: "COVER GLASS", color: "rgba(237,239,245,0.5)", fill: "rgba(237,239,245,0.06)", kind: "plain" },
        { name: "SENSE LINES · ITO", color: SENSE, fill: "rgba(34,211,238,0.04)", kind: "cols" },
        { name: "INSULATOR", color: C.dim, fill: "rgba(139,144,160,0.08)", kind: "plain" },
        { name: "DRIVE LINES · ITO", color: DRIVE, fill: "rgba(251,191,36,0.04)", kind: "rows" },
        { name: "DISPLAY", color: C.violet, fill: "rgba(167,139,250,0.10)", kind: "plain" },
      ];
      const scanV = (frame % 60) / 60;
      return (
        <Wrap gap={22}>
          <Kick text="INSIDE YOUR PHONE'S SCREEN" />
          <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              {layers.map((L, i) => {
                const y = 40 + i * (24 + 78 * ex);
                const n = 9;
                return (
                  <g key={L.name}>
                    <polygon points={`${P(0, 0, y)} ${P(1, 0, y)} ${P(1, 1, y)} ${P(0, 1, y)}`} fill={L.fill} stroke={L.color} strokeWidth={2} />
                    {L.kind === "cols"
                      ? Array.from({ length: n }, (_, k) => {
                          const u = (k + 0.5) / n;
                          return <line key={k} x1={x0 + u * Wd} y1={y} x2={x0 + u * Wd + Sk} y2={y + Dp} stroke={SENSE} strokeWidth={4} opacity={0.75} />;
                        })
                      : null}
                    {L.kind === "rows"
                      ? Array.from({ length: 5 }, (_, k) => {
                          const v = (k + 0.5) / 5;
                          const hot = Math.abs(v - scanV) < 0.1;
                          return (
                            <line
                              key={k}
                              x1={x0 + v * Sk}
                              y1={y + v * Dp}
                              x2={x0 + Wd + v * Sk}
                              y2={y + v * Dp}
                              stroke={DRIVE}
                              strokeWidth={hot ? 6 : 4}
                              opacity={hot ? 1 : 0.6}
                            />
                          );
                        })
                      : null}
                    {lblOp > 0 ? (
                      <g opacity={lblOp}>
                        <line x1={x0 + Wd + Sk / 2 + 6} y1={y + Dp / 2} x2={LX - 12} y2={y + Dp / 2} stroke={L.color} strokeWidth={2} strokeDasharray="4 6" />
                        <circle cx={x0 + Wd + Sk / 2} cy={y + Dp / 2} r={5} fill={L.color} />
                        <SvgText x={LX} y={y + Dp / 2 + 9} color={L.color === "rgba(237,239,245,0.5)" ? C.text : L.color}>
                          {L.name}
                        </SvgText>
                      </g>
                    ) : null}
                  </g>
                );
              })}
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 500 }}>
              <Panel width={500} color={SENSE}>
                <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.1em", color: SENSE }}>INDIUM TIN OXIDE</div>
                <div style={{ fontFamily: F.sans, fontSize: 34, fontWeight: 700, color: C.text, marginTop: 8, lineHeight: 1.2 }}>
                  Conducts, yet thin enough to see through
                </div>
              </Panel>
              <Panel width={500} color={C.green}>
                <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.1em", color: C.green }}>MOVING PARTS</div>
                <div style={{ fontFamily: F.mono, fontSize: 60, fontWeight: 700, color: C.text, marginTop: 4 }}>NONE</div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4 }}>NO CONTACT TO CLOSE</div>
              </Panel>
              <Tag text="PATENT RECORD · US 7,663,607" at={d * 0.2} />
              <Tag text="EXPLODED SCHEMATIC" color={C.dim} at={d * 0.2} />
            </div>
          </div>
        </Wrap>
      );
    }

    /* s04 — origin: E. A. Johnson, RRE Malvern, 1965. */
    case "johnson": {
      const W = 820;
      const H = 560;
      const cx = 410;
      const cy = 280;
      const ang = (frame * 2.4) % 360;
      const rad = (ang * Math.PI) / 180;
      const tracks = [
        { x: 250, y: 170, n: "TRACK 07" },
        { x: 560, y: 150, n: "TRACK 12" },
        { x: 300, y: 380, n: "TRACK 03" },
        { x: 590, y: 360, n: "TRACK 21" },
      ];
      const pick = Math.floor(frame / 50) % tracks.length;
      const tap = pressCycle(frame, 50);
      return (
        <Wrap gap={26}>
          <Kick text="WHERE THE IDEA CAME FROM" />
          <div style={{ display: "flex", gap: 50, alignItems: "center" }}>
            <div style={{ width: 640 }}>
              <div style={{ fontFamily: F.mono, fontSize: 104, fontWeight: 700, color: DRIVE, lineHeight: 1 }}>1965</div>
              <div style={{ fontFamily: F.sans, fontSize: 64, fontWeight: 800, color: C.text, letterSpacing: "-0.03em", marginTop: 14 }}>
                E. A. Johnson
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim, marginTop: 8, lineHeight: 1.4 }}>
                ROYAL RADAR ESTABLISHMENT
                <br />
                MALVERN, ENGLAND
              </div>
              <div style={{ marginTop: 30, opacity: prog(frame, d * 0.25, 18) }}>
                <div style={{ fontFamily: F.sans, fontSize: 40, fontWeight: 700, color: C.text, lineHeight: 1.2 }}>
                  “natural capacitance to earth”
                </div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 8 }}>
                  THE OPERATOR'S FINGER WAS THE POINTER
                </div>
              </div>
            </div>
            <Panel width={W + 40} pad="18px 20px">
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
                <rect x={20} y={10} width={W - 40} height={H - 20} rx={60} fill="#06110C" stroke="#1F3A2C" strokeWidth={4} />
                <circle cx={cx} cy={cy} r={240} fill="none" stroke={C.green} strokeOpacity={0.18} strokeWidth={2} />
                <circle cx={cx} cy={cy} r={150} fill="none" stroke={C.green} strokeOpacity={0.14} strokeWidth={2} />
                <line x1={cx} y1={cy} x2={cx + 240 * Math.cos(rad)} y2={cy + 240 * Math.sin(rad)} stroke={C.green} strokeWidth={3} opacity={0.7} />
                {tracks.map((t, i) => {
                  const hot = i === pick && tap > 0.95;
                  return (
                    <g key={t.n}>
                      <circle cx={t.x} cy={t.y} r={8} fill={C.green} opacity={0.9} />
                      <rect x={t.x + 10} y={t.y - 20} width={152} height={40} rx={6} fill="#06110C" stroke="#1F3A2C" strokeWidth={1} />
                      <SvgText x={t.x + 18} y={t.y + 9} color={hot ? C.text : C.green}>{t.n}</SvgText>
                      {/* the touch wires beside each label */}
                      <line x1={t.x - 6} y1={t.y + 52} x2={t.x + 150} y2={t.y + 52} stroke={hot ? DRIVE : C.dim} strokeWidth={hot ? 5 : 3} />
                      <line x1={t.x - 6} y1={t.y + 62} x2={t.x + 150} y2={t.y + 62} stroke={hot ? DRIVE : C.dim} strokeWidth={hot ? 5 : 3} />
                      {hot ? <circle cx={t.x + 72} cy={t.y + 57} r={30} fill={DRIVE} opacity={0.25} /> : null}
                    </g>
                  );
                })}
                <FingerTop cx={tracks[pick].x + 72} cy={tracks[pick].y + 57 + (1 - tap) * 60} r={26} />
                <rect x={50} y={30} width={300} height={44} rx={8} fill="#06110C" stroke="#1F3A2C" strokeWidth={2} />
                <SvgText x={64} y={61} color={C.text}>
                  {`SELECTED: ${tracks[pick].n}`}
                </SvgText>
              </svg>
            </Panel>
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            <Tag text="ELECTRONICS LETTERS · VOL. 1, NO. 8 · 1965" at={d * 0.15} />
            <Tag text="PATENT RECORD · US 3,482,241" at={d * 0.22} />
          </div>
          <Note at={d * 0.3}>AIR TRAFFIC CONTROL DISPLAY · RADAR PICTURE ILLUSTRATIVE</Note>
        </Wrap>
      );
    }

    /* s05 — origin: CERN, 1972 proposal, 1973 report. */
    case "cern": {
      const steps = [
        { t: "11 MAR 1972", s: "PROPOSAL · STUMPE" },
        { t: "MAY 1973", s: "CERN REPORT · BECK & STUMPE" },
        { t: "1976", s: "SPS CONTROL ROOM" },
      ];
      const TW = 1500;
      const dot = (frame % 150) / 150;
      const n = 4;
      const bs = 120;
      const pick = Math.floor(frame / 40) % (n * n);
      const pc = pick % n;
      const pr = Math.floor(pick / n);
      const tap = pressCycle(frame, 40);
      return (
        <Wrap gap={30}>
          <Kick text="THEN CERN BUILT ONE YOU COULD SEE THROUGH" />
          <svg viewBox={`0 0 ${TW} 140`} width={TW} height={140}>
            <line x1={60} y1={40} x2={TW - 60} y2={40} stroke={C.panelEdge} strokeWidth={4} />
            <circle cx={60 + dot * (TW - 120)} cy={40} r={9} fill={SENSE} />
            {steps.map((s, i) => {
              const x = 160 + i * 590;
              return (
                <g key={s.t} opacity={prog(frame, 6 + i * 10, 14)}>
                  <circle cx={x} cy={40} r={14} fill={C.bg} stroke={DRIVE} strokeWidth={4} />
                  <SvgText x={x} y={92} anchor="middle" color={C.text} size={32} weight={700}>{s.t}</SvgText>
                  <SvgText x={x} y={130} anchor="middle" color={C.dim}>{s.s}</SvgText>
                </g>
              );
            })}
          </svg>
          <div style={{ display: "flex", gap: 50, alignItems: "center" }}>
            <Panel width={n * bs + 30 * 2 + 20} pad="20px 30px">
              <svg viewBox={`0 0 ${n * bs} ${n * bs}`} width={n * bs} height={n * bs}>
                {Array.from({ length: n * n }, (_, i) => {
                  const c = i % n;
                  const r = Math.floor(i / n);
                  const hot = i === pick && tap > 0.9;
                  return (
                    <g key={i}>
                      <rect x={c * bs + 8} y={r * bs + 8} width={bs - 16} height={bs - 16} rx={10} fill={hot ? "rgba(251,191,36,0.16)" : "rgba(255,255,255,0.03)"} stroke={hot ? DRIVE : C.panelEdge} strokeWidth={2} />
                      {Array.from({ length: 7 }, (_, k) => (
                        <line key={k} x1={c * bs + 24} y1={r * bs + 24 + k * 12} x2={c * bs + bs - 24} y2={r * bs + 24 + k * 12} stroke={hot ? DRIVE : C.dim} strokeWidth={2} opacity={0.6} />
                      ))}
                    </g>
                  );
                })}
                <FingerTop cx={pc * bs + bs / 2} cy={pr * bs + bs / 2 - (1 - tap) * 40} r={34} />
              </svg>
            </Panel>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <Stat label="≈ 200 pF BUTTON, FINGER CLOSE" value="≈ +10%" color={DRIVE} tag="HISTORY · CERN COURIER 2010" width={640} at={d * 0.12} />
              <Stat label="TOUCH BUTTONS PER SCREEN" value="16" color={SENSE} tag="HISTORY · CERN COURIER 2010" width={640} at={d * 0.22} />
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, lineHeight: 1.45, width: 640, opacity: prog(frame, d * 0.3, 16) }}>
                FINE COPPER LINES ON GLASS · ONE CAPACITOR PER BUTTON, NOT YET A GRID
              </div>
            </div>
          </div>
        </Wrap>
      );
    }

    /* s06 — the scan: one drive line at a time, all sense lines at once. */
    case "scan": {
      const cols = 14;
      const rows = 8;
      const pitch = 56;
      const per = 14;
      const tick = Math.floor(frame / per);
      const row = tick % rows;
      const local = (frame % per) / per;
      const GW = cols * pitch;
      const GH = rows * pitch;
      const ampY = GH + 30;
      const SW = GW + 110;
      const SH = GH + 160;
      const step = local < 0.25 ? 0 : local < 0.55 ? 1 : local < 0.85 ? 2 : 3;
      const list = ["PULSE ONE DRIVE LINE", "CHARGE COUPLES AT EACH CROSSING", "READ EVERY SENSE LINE AT ONCE", "NEXT LINE · REPEAT FOREVER"];
      return (
        <Wrap gap={24}>
          <Kick text="TODAY'S SCREENS SCAN A GRID" />
          <div style={{ display: "flex", gap: 44, alignItems: "center" }}>
            <svg viewBox={`0 0 ${SW} ${SH}`} width={SW} height={SH}>
              <g transform="translate(100, 0)">
                <Grid cols={cols} rows={rows} pitch={pitch} scanRow={row} heat={false} />
                {/* charge descending every sense line together */}
                {local > 0.25
                  ? Array.from({ length: cols }, (_, c) => {
                      const t = clamp01((local - 0.25) / 0.6);
                      const y0 = pitch / 2 + row * pitch;
                      const yy = y0 + (ampY - y0) * t;
                      return <circle key={c} cx={pitch / 2 + c * pitch} cy={yy} r={7} fill={SENSE} />;
                    })
                  : null}
                {/* sense amplifiers */}
                {Array.from({ length: cols }, (_, c) => (
                  <g key={c}>
                    <rect x={pitch / 2 + c * pitch - 18} y={ampY} width={36} height={30} rx={5} fill={C.panel} stroke={SENSE} strokeWidth={2} />
                    <rect x={pitch / 2 + c * pitch - 12} y={ampY + 38} width={24} height={26} rx={3} fill={SENSE} opacity={local > 0.55 && local < 0.85 ? 1 : 0.35} />
                  </g>
                ))}
              </g>
              {Array.from({ length: rows }, (_, r) => (
                <SvgText key={r} x={84} y={pitch / 2 + r * pitch + 9} anchor="end" color={r === row ? DRIVE : C.faint}>
                  {`TX${r + 1}`}
                </SvgText>
              ))}
              <SvgText x={100 + GW / 2} y={SH - 8} anchor="middle" color={SENSE}>SENSE LINES · READ IN PARALLEL</SvgText>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 600 }}>
              <div style={{ fontFamily: F.mono, fontSize: 30, color: DRIVE }}>{`DRIVE LINE ${row + 1} OF ${rows}`}</div>
              {list.map((s, i) => (
                <div
                  key={s}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 10,
                    fontFamily: F.mono,
                    fontSize: 26,
                    color: i === step ? C.bg : C.text,
                    background: i === step ? (i === 0 ? DRIVE : SENSE) : C.panel,
                    border: `1px solid ${C.panelEdge}`,
                  }}
                >
                  {`${i + 1}  ${s}`}
                </div>
              ))}
              <div style={{ marginTop: 6 }}>
                <Tag text="PATENT RECORD · APPLE US 7,663,607" at={d * 0.15} />
              </div>
              <div>
                <Tag text="SCAN SLOWED TO BE VISIBLE" color={C.dim} at={d * 0.22} />
              </div>
            </div>
          </div>
        </Wrap>
      );
    }

    /* s07 — the finger steals part of the field. */
    case "steal": {
      const W = 1000;
      const H = 640;
      const gy = 330;
      const press = pressCycle(frame, 120, 30);
      const objBottom = gy - 6 - 190 * (1 - press);
      const k = Math.exp(-(gy - objBottom) / 60);
      const arrive = 1 - 0.32 * k;
      return (
        <Wrap gap={24}>
          <Kick text="NOW BRING A FINGER CLOSE" />
          <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
            <Panel width={W + 40} pad="10px 20px">
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
                <FieldSide w={W} gy={gy} k={k} objX={W / 2} objBottom={objBottom} obj="finger" frame={frame} arcs={6} scale={1} />
                {/* body to ground */}
                <path d={`M ${W / 2 + 75} ${objBottom - 200} C ${W - 120} ${objBottom - 200}, ${W - 110} 300, ${W - 110} 560`} fill="none" stroke={FINGER} strokeWidth={2} strokeDasharray="6 8" opacity={0.6} />
                <g transform={`translate(${W - 110}, 560)`}>
                  <line x1={-30} y1={0} x2={30} y2={0} stroke={FINGER} strokeWidth={3} />
                  <line x1={-20} y1={10} x2={20} y2={10} stroke={FINGER} strokeWidth={3} />
                  <line x1={-10} y1={20} x2={10} y2={20} stroke={FINGER} strokeWidth={3} />
                </g>
                <SvgText x={W - 150} y={548} anchor="end" color={FINGER}>BODY · TO GROUND</SvgText>
                <SvgText x={40} y={gy + 40} color={C.text}>GLASS</SvgText>
                <SvgText x={W / 2 - 150} y={gy + 140} anchor="middle" color={DRIVE}>DRIVE</SvgText>
                <SvgText x={W / 2 + 150} y={gy + 140} anchor="middle" color={SENSE}>SENSE</SvgText>
                <SvgText x={40} y={610} color={C.dim}>ONE CROSSING · SIDE VIEW</SvgText>
              </svg>
            </Panel>
            <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 560 }}>
              <Panel width={560} color={SENSE}>
                <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.08em", color: SENSE }}>CHARGE REACHING SENSE LINE</div>
                <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 12 }}>
                  <div style={{ flex: 1, height: 40, borderRadius: 8, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                    <div style={{ width: `${arrive * 100}%`, height: 40, background: k > 0.5 ? LOST : SENSE, opacity: 0.85 }} />
                  </div>
                  <div style={{ fontFamily: F.mono, fontSize: 40, fontWeight: 700, color: C.text, width: 120, textAlign: "right" }}>{`${Math.round(arrive * 100)}%`}</div>
                </div>
                <div style={{ marginTop: 10 }}>
                  <Tag text="ILLUSTRATIVE" color={C.dim} />
                </div>
              </Panel>
              <Panel width={560} color={LOST} style={{ opacity: prog(frame, d * 0.2, 18) }}>
                <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 700, color: C.text, lineHeight: 1.2 }}>
                  “effectively shunts some of the field away”
                </div>
                <div style={{ marginTop: 12 }}>
                  <Tag text="PATENT RECORD · US 7,663,607" at={d * 0.2} />
                </div>
              </Panel>
            </div>
          </div>
        </Wrap>
      );
    }

    /* s08 — finding a touch between crossings. */
    case "centroid": {
      const cols = 7;
      const rows = 5;
      const pitch = 112;
      const fx = 3 + 2.3 * Math.sin(frame / 53);
      const fy = 2 + 1.3 * Math.sin(frame / 37 + 0.7);
      let sw = 0;
      let sx = 0;
      let sy = 0;
      const vals: number[] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v = lossAt(c, r, [{ x: fx, y: fy }], 0.7);
          vals.push(v);
          if (v > 0.12) {
            sw += v;
            sx += v * c;
            sy += v * r;
          }
        }
      }
      const ex = sw > 0 ? sx / sw : fx;
      const ey = sw > 0 ? sy / sw : fy;
      const nx = Math.round(fx);
      const ny = Math.round(fy);
      const GW = cols * pitch;
      const GH = rows * pitch;
      return (
        <Wrap gap={24}>
          <Kick text="FINDING A TOUCH BETWEEN CROSSINGS" />
          <div style={{ display: "flex", gap: 44, alignItems: "center" }}>
            <Panel width={GW + 48} pad="20px 24px">
              <svg viewBox={`0 0 ${GW} ${GH}`} width={GW} height={GH}>
                <Grid cols={cols} rows={rows} pitch={pitch} fingers={[{ x: fx, y: fy }]} sigma={0.7} nodeR={12} />
                <FingerTop cx={pitch / 2 + fx * pitch} cy={pitch / 2 + fy * pitch} r={62} />
                {/* nearest crossing: snaps */}
                <rect x={pitch / 2 + nx * pitch - 26} y={pitch / 2 + ny * pitch - 26} width={52} height={52} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="6 6" />
                {/* the weighted centre: glides */}
                <g transform={`translate(${pitch / 2 + ex * pitch}, ${pitch / 2 + ey * pitch})`}>
                  <line x1={-30} y1={0} x2={30} y2={0} stroke={C.green} strokeWidth={4} />
                  <line x1={0} y1={-30} x2={0} y2={30} stroke={C.green} strokeWidth={4} />
                  <circle r={12} fill="none" stroke={C.green} strokeWidth={3} />
                </g>
                {vals.map((v, i) =>
                  v > 0.12 ? (
                    <g key={i}>
                      <rect x={pitch / 2 + (i % cols) * pitch + 14} y={pitch / 2 + Math.floor(i / cols) * pitch - 46} width={44} height={36} rx={6} fill={C.bg} opacity={1} />
                      <SvgText x={pitch / 2 + (i % cols) * pitch + 36} y={pitch / 2 + Math.floor(i / cols) * pitch - 19} anchor="middle" color={C.text} size={26} ls="0">
                        {`${Math.round(v * 100)}`}
                      </SvgText>
                    </g>
                  ) : null,
                )}
              </svg>
            </Panel>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 600 }}>
              <Stat label="CROSSING SPACING" value="≈ 4–5 mm" color={SENSE} tag="PATENT RECORD · US 7,663,607" width={600} valueSize={56} at={4} />
              <Stat label="5 SENSOR SEGMENTS RESOLVE" value="≥ 100 positions" color={C.green} tag="VENDOR DOCS · INFINEON AN85951" width={600} valueSize={56} at={d * 0.12} />
              <Panel width={600} color={C.panelEdge} style={{ opacity: prog(frame, d * 0.22, 16) }}>
                <div style={{ fontFamily: F.mono, fontSize: 34, color: C.text }}>x = Σ (w · x) ÷ Σ w</div>
                <div style={{ fontFamily: F.mono, fontSize: 28, color: C.green, marginTop: 8 }}>{`CENTRE  x ${ex.toFixed(2)}  y ${ey.toFixed(2)}`}</div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 6 }}>IN CROSSINGS · ILLUSTRATIVE</div>
              </Panel>
            </div>
          </div>
          <Note at={d * 0.3}>
            <span style={{ color: C.green }}>CROSSHAIR</span> = WEIGHTED CENTRE · <span style={{ color: C.text }}>DASHED BOX</span> = NEAREST CROSSING ONLY
          </Note>
        </Wrap>
      );
    }

    /* s09 — how often it looks. */
    case "rates": {
      const LW = 1020;
      const LH = 150;
      const winMs = 250;
      const tNow = (frame / 30) * 1000;
      const yAt = (ms: number) => LH / 2 + 46 * Math.sin(ms / 38) * Math.cos(ms / 97) + 14 * Math.sin(ms / 11);
      const lane = (hz: number, color: string) => {
        const dt = 1000 / hz;
        const t0 = tNow - winMs;
        const first = Math.ceil(t0 / dt) * dt;
        const pts: string[] = [];
        const dots: React.ReactNode[] = [];
        for (let t = first, i = 0; t <= tNow; t += dt, i++) {
          const x = ((t - t0) / winMs) * LW;
          const y = yAt(t);
          pts.push(`${x},${y}`);
          dots.push(<circle key={i} cx={x} cy={y} r={6} fill={color} />);
        }
        let truth = "";
        for (let x = 0; x <= LW; x += 6) {
          const t = t0 + (x / LW) * winMs;
          truth += `${truth ? " L" : "M"} ${x} ${yAt(t)}`;
        }
        return (
          <svg viewBox={`0 0 ${LW} ${LH}`} width={LW} height={LH}>
            <rect x={0} y={0} width={LW} height={LH} rx={12} fill="#0B0D14" stroke={C.panelEdge} />
            <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={3} opacity={0.55} />
            <path d={truth} fill="none" stroke={FINGER} strokeWidth={4} opacity={0.95} />
            {dots}
          </svg>
        );
      };
      const rows = [
        { hz: 60, sub: "WHAT APPS USUALLY GET (UIKIT)", tag: "VENDOR DOCS · APPLE", color: C.dim, ms: "16.7 ms" },
        { hz: 120, sub: "MANY DISPLAYS SCAN A FINGER", tag: "VENDOR DOCS · SAMSUNG", color: SENSE, ms: "8.3 ms" },
        { hz: 240, sub: "GALAXY S20 · APPLE PENCIL", tag: "VENDOR DOCS · SAMSUNG, APPLE", color: C.green, ms: "4.2 ms" },
      ];
      return (
        <Wrap gap={22}>
          <Kick text="AND IT LOOKS AGAIN, AND AGAIN" />
          {rows.map((r, i) => (
            <div key={r.hz} style={{ display: "flex", alignItems: "center", gap: 30, opacity: prog(frame, 4 + i * 10, 16) }}>
              <div style={{ width: 520 }}>
                <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 64, fontWeight: 700, color: r.color, lineHeight: 1 }}>{`${r.hz} Hz`}</div>
                  <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim }}>{`EVERY ${r.ms}`}</div>
                </div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.text, marginTop: 6 }}>{r.sub}</div>
                <div style={{ marginTop: 6 }}>
                  <Tag text={r.tag} at={10 + i * 10} />
                </div>
              </div>
              {lane(r.hz, r.color)}
            </div>
          ))}
          <Note at={d * 0.3}>
            <span style={{ color: FINGER }}>PINK</span> = THE FINGER'S REAL PATH · DOTS = SAMPLES · LAST 250 ms · INTERVALS: OUR ARITHMETIC
          </Note>
        </Wrap>
      );
    }

    /* s10 — our arithmetic on a phone-sized grid. */
    case "count": {
      const cols = 14;
      const rows = 30;
      const pp = 20;
      const PW = cols * pp + 40;
      const PH = rows * pp + 60;
      const scan = (frame * 2) % rows;
      const reads = Math.round((frame / 30) * 100800);
      const eq = (a: string, b: string, at: number, big = false) => (
        <div style={{ display: "flex", alignItems: "baseline", gap: 20, opacity: prog(frame, at, 16) }}>
          <div style={{ fontFamily: F.mono, fontSize: big ? 60 : 44, fontWeight: 700, color: C.text, whiteSpace: "nowrap" }}>{a}</div>
          <div style={{ fontFamily: F.mono, fontSize: big ? 60 : 44, fontWeight: 700, color: big ? C.green : SENSE, whiteSpace: "nowrap" }}>{b}</div>
        </div>
      );
      return (
        <Wrap gap={24}>
          <Kick text="PUT NUMBERS ON IT" />
          <div style={{ display: "flex", gap: 70, alignItems: "center" }}>
            <svg viewBox={`0 0 ${PW} ${PH}`} width={PW} height={PH}>
              <rect x={2} y={2} width={PW - 4} height={PH - 4} rx={36} fill="#0B0D14" stroke={C.dim} strokeWidth={3} />
              {Array.from({ length: rows * cols }, (_, i) => {
                const c = i % cols;
                const r = Math.floor(i / cols);
                const on = Math.floor(scan) === r;
                return <circle key={i} cx={20 + pp / 2 + c * pp} cy={30 + pp / 2 + r * pp} r={on ? 4.5 : 3} fill={on ? DRIVE : SENSE} opacity={on ? 1 : 0.45} />;
              })}
              <rect x={14} y={30 + Math.floor(scan) * pp} width={PW - 28} height={pp} fill={DRIVE} opacity={0.12} />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 16, width: 980 }}>
              {eq("70 mm ÷ 5 mm =", "14 across", d * 0.02)}
              {eq("150 mm ÷ 5 mm =", "30 down", d * 0.08)}
              {eq("14 × 30 =", "420 crossings", d * 0.14)}
              {eq("420 × 240 / s =", "100,800 / s", d * 0.22, true)}
              <div style={{ display: "flex", gap: 18, marginTop: 6 }}>
                <Tag text="OUR ARITHMETIC" at={d * 0.22} />
                <Tag text="SIZE & PITCH: ROUND VALUES WE ASSUMED" color={C.dim} at={d * 0.26} />
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 30, color: C.dim, marginTop: 10, opacity: prog(frame, d * 0.3, 16) }}>
                {"READINGS SINCE THIS SCENE BEGAN: "}
                <span style={{ color: C.text }}>{reads.toLocaleString("en-US")}</span>
              </div>
            </div>
          </div>
        </Wrap>
      );
    }

    /* s11 — glove and fingernail: no conductor reaches the field. */
    case "glove": {
      const CW = 500;
      const CH = 500;
      const gy = 300;
      const press = pressCycle(frame, 110, 10);
      const objBottom = gy - 4 - 150 * (1 - press);
      const cards: { obj: "finger" | "glove" | "nail"; title: string; tag: string }[] = [
        { obj: "finger", title: "BARE FINGER", tag: "SKIN CONDUCTS" },
        { obj: "glove", title: "WINTER GLOVE", tag: "US 9,051,621" },
        { obj: "nail", title: "FINGERNAIL", tag: "US 9,753,551" },
      ];
      return (
        <Wrap gap={22}>
          <Kick text="WHY A GLOVE OR A FINGERNAIL FAILS" />
          <div style={{ display: "flex", gap: 30 }}>
            {cards.map((c, i) => {
              const fleshGap = c.obj === "glove" ? 44 : c.obj === "nail" ? 60 : 0;
              const k = Math.exp(-(gy - objBottom + fleshGap) / 40);
              const sig = k;
              const touch = sig > 0.5;
              return (
                <Panel key={c.title} width={CW + 20} pad="14px 10px" color={touch ? C.green : C.panelEdge} style={{ opacity: prog(frame, 4 + i * 8, 14) }}>
                  <div style={{ fontFamily: F.mono, fontSize: 30, color: C.text, textAlign: "center", letterSpacing: "0.08em" }}>{c.title}</div>
                  <svg viewBox={`0 0 ${CW} ${CH}`} width={CW} height={CH}>
                    <FieldSide w={CW} gy={gy} k={k} objX={CW / 2} objBottom={objBottom} obj={c.obj} frame={frame} arcs={5} scale={0.85} />
                  </svg>
                  <div style={{ padding: "0 16px" }}>
                    <div style={{ position: "relative", height: 30, borderRadius: 6, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                      <div style={{ width: `${sig * 100}%`, height: 30, background: touch ? C.green : LOST, opacity: 0.85 }} />
                      <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 4, background: C.text }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, alignItems: "center" }}>
                      <div style={{ fontFamily: F.mono, fontSize: 28, fontWeight: 700, color: touch ? C.green : LOST }}>{touch ? "TOUCH" : "NO TOUCH"}</div>
                      <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim }}>{c.tag}</div>
                    </div>
                  </div>
                </Panel>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 18 }}>
            <Tag text="PATENT RECORD · GLOVE: > 0.5 mm NON-CONDUCTIVE LAYER BLOCKS IT" at={d * 0.2} />
            <Tag text="SIGNAL BARS ILLUSTRATIVE" color={C.dim} at={d * 0.25} />
          </div>
        </Wrap>
      );
    }

    /* s12 — water: it conducts, so it looks like a finger. */
    case "water": {
      const cols = 13;
      const rows = 7;
      const pitch = 64;
      const drops: Pt[] = [
        { x: 2.2, y: 1.4 + 0.25 * Math.sin(frame / 30) },
        { x: 5.6, y: ((frame / 90) % 1) * 7 - 0.5 },
        { x: 9.1 + 0.2 * Math.sin(frame / 22), y: 4.6 },
      ];
      const glove: Pt = { x: 10.5 + 0.8 * Math.sin(frame / 40), y: 1.6 };
      const GW = cols * pitch;
      const GH = rows * pitch;
      const blink = 0.55 + 0.45 * Math.sin(frame / 4);
      return (
        <Wrap gap={24}>
          <Kick text="WATER IS THE OPPOSITE PROBLEM" />
          <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
            <Panel width={GW + 48} pad="20px 24px">
              <svg viewBox={`0 0 ${GW} ${GH}`} width={GW} height={GH}>
                <Grid cols={cols} rows={rows} pitch={pitch} fingers={drops} sigma={0.75} gain={1.3} />
                {drops.map((p2, i) => (
                  <g key={i}>
                    <ellipse cx={pitch / 2 + p2.x * pitch} cy={pitch / 2 + p2.y * pitch} rx={40} ry={34} fill="rgba(167,139,250,0.25)" stroke={WATER} strokeWidth={3} />
                    <circle cx={pitch / 2 + p2.x * pitch} cy={pitch / 2 + p2.y * pitch} r={56} fill="none" stroke={LOST} strokeWidth={3} strokeDasharray="8 6" opacity={blink} />
                  </g>
                ))}
                <FingerTop cx={pitch / 2 + glove.x * pitch} cy={pitch / 2 + glove.y * pitch} r={44} color={C.dim} dashed label="GLOVE" />
              </svg>
            </Panel>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 560 }}>
              <Panel width={560} color={WATER}>
                <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.08em", color: WATER }}>WATER · CONDUCTS</div>
                <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 800, color: C.text, marginTop: 6 }}>Looks like a touch</div>
              </Panel>
              <Panel width={560} color={C.dim}>
                <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.08em", color: C.dim }}>GLOVE · INSULATES</div>
                <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 800, color: C.text, marginTop: 6 }}>Looks like nothing</div>
              </Panel>
              <Tag text="VENDOR DOCS · INFINEON AN85951" at={d * 0.15} />
              <Tag text="DROPLETS ILLUSTRATIVE" color={C.dim} at={d * 0.2} />
            </div>
          </div>
          <Note at={d * 0.3}>
            <span style={{ color: LOST }}>DASHED RINGS</span> = FALSE TOUCHES · SOME CONTROLLERS ADD SELF-CAPACITANCE SCANS TO REJECT THEM
          </Note>
        </Wrap>
      );
    }

    /* s13 — multi-touch: self capacitance makes ghosts, mutual does not. */
    case "ghosts": {
      const n = 8;
      const pitch = 54;
      const GS = n * pitch;
      /* Both fingers sit exactly on crossings, so self capacitance lights two
       * rows and two columns and the ghosts land on the other two crossings.
       * The pinch steps between (2,5)/(5,2) and (1,6)/(6,1) with a short slide. */
      const per = 96;
      const step = Math.floor(frame / per) % 2;
      const slide = smooth(clamp01(((frame % per) - (per - 14)) / 14));
      const offs = [1.5, 2.5];
      const off = offs[step] + (offs[1 - step] - offs[step]) * slide;
      const a: Pt = { x: 3.5 - off, y: 3.5 + off };
      const b: Pt = { x: 3.5 + off, y: 3.5 - off };
      const fingers = [a, b];
      const rowP = Array.from({ length: n }, (_, r) => clamp01(Math.exp(-((r - a.y) ** 2) / 0.9) + Math.exp(-((r - b.y) ** 2) / 0.9)));
      const colP = Array.from({ length: n }, (_, c) => clamp01(Math.exp(-((c - a.x) ** 2) / 0.9) + Math.exp(-((c - b.x) ** 2) / 0.9)));
      const P = (q: Pt) => ({ x: pitch / 2 + q.x * pitch, y: pitch / 2 + q.y * pitch });
      const ghostA = P({ x: a.x, y: b.y });
      const ghostB = P({ x: b.x, y: a.y });
      const flick = 0.55 + 0.45 * Math.sin(frame / 5);
      const SV = GS + 90;
      const marker = (q: { x: number; y: number }, real: boolean, key: string) => (
        <g key={key}>
          <circle cx={q.x} cy={q.y} r={30} fill="none" stroke={real ? C.green : LOST} strokeWidth={4} strokeDasharray={real ? undefined : "8 6"} opacity={real ? 1 : flick} />
          {!real ? (
            <SvgText x={q.x} y={q.y + 9} anchor="middle" color={LOST} size={26} weight={700}>?</SvgText>
          ) : null}
        </g>
      );
      return (
        <Wrap gap={22}>
          <Kick text="TWO FINGERS AT ONCE" />
          <div style={{ display: "flex", gap: 40 }}>
            <Panel width={SV + 60} color={LOST} pad="16px 30px">
              <div style={{ fontFamily: F.mono, fontSize: 28, color: C.text, letterSpacing: "0.06em" }}>SELF CAPACITANCE</div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4 }}>READS WHOLE ROWS + COLUMNS</div>
              <svg viewBox={`0 0 ${SV} ${SV}`} width={SV} height={SV} style={{ marginTop: 10 }}>
                <g transform="translate(90, 0)">
                  {Array.from({ length: n }, (_, r) => (
                    <line key={`r${r}`} x1={0} y1={pitch / 2 + r * pitch} x2={GS} y2={pitch / 2 + r * pitch} stroke={DRIVE} strokeWidth={rowP[r] > 0.5 ? 6 : 3} opacity={0.25 + 0.75 * rowP[r]} />
                  ))}
                  {Array.from({ length: n }, (_, c) => (
                    <line key={`c${c}`} x1={pitch / 2 + c * pitch} y1={0} x2={pitch / 2 + c * pitch} y2={GS} stroke={SENSE} strokeWidth={colP[c] > 0.5 ? 6 : 3} opacity={0.25 + 0.75 * colP[c]} />
                  ))}
                  {fingers.map((f, i) => (
                    <FingerTop key={i} cx={P(f).x} cy={P(f).y} r={30} />
                  ))}
                  {marker(P(a), true, "ra")}
                  {marker(P(b), true, "rb")}
                  {marker(ghostA, false, "ga")}
                  {marker(ghostB, false, "gb")}
                </g>
                {Array.from({ length: n }, (_, r) => (
                  <rect key={r} x={78 - 70 * rowP[r]} y={pitch / 2 + r * pitch - 10} width={70 * rowP[r]} height={20} rx={4} fill={DRIVE} opacity={0.8} />
                ))}
                {Array.from({ length: n }, (_, c) => (
                  <rect key={c} x={90 + pitch / 2 + c * pitch - 10} y={GS + 12} width={20} height={70 * colP[c]} rx={4} fill={SENSE} opacity={0.8} />
                ))}
              </svg>
              <div style={{ fontFamily: F.mono, fontSize: 30, color: LOST, marginTop: 6 }}>4 CANDIDATES · 2 ARE GHOSTS</div>
            </Panel>
            <Panel width={SV + 60} color={C.green} pad="16px 30px">
              <div style={{ fontFamily: F.mono, fontSize: 28, color: C.text, letterSpacing: "0.06em" }}>MUTUAL CAPACITANCE</div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4 }}>READS EVERY CROSSING</div>
              <svg viewBox={`0 0 ${SV} ${SV}`} width={SV} height={SV} style={{ marginTop: 10 }}>
                <g transform="translate(45, 45)">
                  <Grid cols={n} rows={n} pitch={pitch} fingers={fingers} sigma={0.6} nodeR={7} />
                  {fingers.map((f, i) => (
                    <FingerTop key={i} cx={P(f).x} cy={P(f).y} r={30} />
                  ))}
                  {marker(P(a), true, "ma")}
                  {marker(P(b), true, "mb")}
                </g>
              </svg>
              <div style={{ fontFamily: F.mono, fontSize: 30, color: C.green, marginTop: 6 }}>2 CANDIDATES · BOTH REAL</div>
            </Panel>
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            <Tag text="VENDOR DOCS · INFINEON AN85951 · GHOST EFFECT" at={d * 0.15} />
            <Tag text="8 + 8 = 16 READS VS 8 × 8 = 64 · OUR ARITHMETIC" color={C.dim} at={d * 0.25} />
          </div>
        </Wrap>
      );
    }

    /* s14 — the reveal, assembled. */
    case "reveal": {
      const cols = 15;
      const rows = 6;
      const pitch = 56;
      const fx = 7 + 5.5 * Math.sin(frame / 46);
      const fy = 2.5 + 1.6 * Math.sin(frame / 31 + 0.5);
      const trail = Array.from({ length: 14 }, (_, i) => {
        const f = frame - i * 4;
        return { x: 7 + 5.5 * Math.sin(f / 46), y: 2.5 + 1.6 * Math.sin(f / 31 + 0.5), i };
      });
      const steps = ["PULSE", "COUPLE", "STEAL", "WEIGH", "REPORT"];
      const hot = Math.floor(frame / 16) % steps.length;
      const scanRow = Math.floor(frame / 4) % rows;
      return (
        <Wrap gap={24}>
          <Kick text="SO WHAT DID THE SCREEN FEEL?" />
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            {steps.map((s, i) => (
              <React.Fragment key={s}>
                <div
                  style={{
                    padding: "12px 26px",
                    borderRadius: 12,
                    fontFamily: F.mono,
                    fontSize: 30,
                    fontWeight: 700,
                    color: i === hot ? C.bg : C.text,
                    background: i === hot ? (i === 2 ? LOST : SENSE) : C.panel,
                    border: `1px solid ${C.panelEdge}`,
                  }}
                >
                  {s}
                </div>
                {i < steps.length - 1 ? <div style={{ fontFamily: F.mono, fontSize: 30, color: C.faint }}>→</div> : null}
              </React.Fragment>
            ))}
          </div>
          <div style={{ display: "flex", gap: 36, alignItems: "center" }}>
            <Panel width={cols * pitch + 48} pad="18px 24px">
              <svg viewBox={`0 0 ${cols * pitch} ${rows * pitch}`} width={cols * pitch} height={rows * pitch}>
                <Grid cols={cols} rows={rows} pitch={pitch} fingers={[{ x: fx, y: fy }]} scanRow={scanRow} />
                {trail.map((t) => (
                  <circle key={t.i} cx={pitch / 2 + t.x * pitch} cy={pitch / 2 + t.y * pitch} r={6} fill={C.green} opacity={1 - t.i / 14} />
                ))}
                <FingerTop cx={pitch / 2 + fx * pitch} cy={pitch / 2 + fy * pitch} r={46} />
              </svg>
            </Panel>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <Stat label="FORCE MEASURED BY THE GRID" value="NONE" color={C.dim} width={580} at={d * 0.1} />
              <Stat label="WHAT IT MEASURES" value="LOST CHARGE" color={LOST} width={580} valueSize={50} at={d * 0.18} />
            </div>
          </div>
          <Note at={d * 0.28}>
            <span style={{ color: C.green }}>GREEN TRAIL</span> = REPORTED POSITIONS · WHERE CHARGE WENT MISSING, NOT WHERE GLASS WAS PUSHED
          </Note>
        </Wrap>
      );
    }

    /* s15 — end card. */
    case "end": {
      const cols = 24;
      const rows = 5;
      const pitch = 60;
      const taps: Pt[] = [0, 1, 2].map((k) => {
        const per = 70;
        const cyc = Math.floor((frame + k * 23) / per);
        return { x: 1 + rnd(cyc * 5.1 + k) * (cols - 2), y: 0.5 + rnd(cyc * 2.7 + k * 9) * (rows - 1) };
      });
      const amp = [0, 1, 2].map((k) => {
        const t = ((frame + k * 23) % 70) / 70;
        return Math.sin(Math.PI * t);
      });
      return (
        <Wrap gap={30}>
          <Kick text="WHAT ACTUALLY HAPPENED" />
          <Statement lines={p.lines ?? []} accent={1} size={84} />
          <svg viewBox={`0 0 ${cols * pitch} ${rows * pitch}`} width={cols * pitch} height={rows * pitch}>
            <Grid
              cols={cols}
              rows={rows}
              pitch={pitch}
              scanRow={Math.floor(frame / 5) % rows}
              extraLoss={(c, r) => taps.reduce((s, t, k) => s + amp[k] * Math.exp(-((c - t.x) ** 2 + (r - t.y) ** 2) / 0.8), 0)}
            />
          </svg>
          <Note at={d * 0.25}>
            SOURCES: US 3,482,241 · CERN COURIER 2010 · US 7,663,607 · INFINEON AN85951 · SAMSUNG NEWSROOM · APPLE DEVELOPER DOCS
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
