import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement } from "../../kit/film";
import { CLAMP, lin, ph, prog, rnd } from "../../kit/core";

/* Ctrl+Alt+Delete film. One component, one `kind` per narration line.
 *
 * Every scene keeps moving for its whole length: the frame drifts, the grid
 * slides, and each diagram runs a loop (key chords, tokens on a path, a
 * scanning highlight) that never settles. Nothing here uses Math.random.
 *
 * Claim labels are drawn ON SCREEN beside the claim they qualify:
 *   DOCUMENTED       IBM PC history / BIOS reference material
 *   INTERVIEW        something a person said, not a document
 *   MICROSOFT DOCS   Microsoft Learn pages on Winlogon and the SAS policy
 *   ILLUSTRATIVE     a diagram, not a measurement
 */

type Kind =
  | "hook"
  | "belief"
  | "origin"
  | "crash"
  | "chord"
  | "bios"
  | "audience"
  | "nt"
  | "fake"
  | "sas"
  | "desktop"
  | "twist"
  | "gates"
  | "today"
  | "end";

export interface CadSceneProps {
  kind: Kind;
  lines?: string[];
}

type P = [number, number];

/* ------------------------------------------------------------- helpers -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 30 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames);
  const zoom = 1 + p * 0.035;
  const driftY = (p - 0.5) * -14;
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
          padding: `44px ${FILM.pad}px 150px`,
          boxSizing: "border-box",
          transform: `scale(${zoom}) translate(${driftX}px, ${driftY}px)`,
          transformOrigin: "center 45%",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

const Kick: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 28,
        letterSpacing: "0.3em",
        color: C.dim,
        opacity: 0.4 + 0.6 * prog(frame, 0, 12),
        textAlign: "center",
      }}
    >
      {text}
    </div>
  );
};

/** A claim label. Sits next to the thing it qualifies. */
const Tag: React.FC<{ text: string; color?: string; at?: number }> = ({ text, color = C.dim, at = 0 }) => {
  const frame = useCurrentFrame();
  const q = prog(frame, at, 14);
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 26,
        letterSpacing: "0.1em",
        color,
        border: `1.5px solid ${color}`,
        borderRadius: 999,
        padding: "8px 22px",
        background: "rgba(8,9,13,0.75)",
        opacity: q,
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
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 28,
        letterSpacing: "0.06em",
        color,
        opacity: prog(frame, at, 16),
        textAlign: "center",
        lineHeight: 1.45,
        maxWidth: 1600,
      }}
    >
      {children}
    </div>
  );
};

const Row: React.FC<{ children: React.ReactNode; gap?: number; align?: React.CSSProperties["alignItems"] }> = ({
  children,
  gap = 24,
  align = "center",
}) => <div style={{ display: "flex", gap, alignItems: align, justifyContent: "center" }}>{children}</div>;

const Panel: React.FC<{
  children: React.ReactNode;
  w: number;
  h?: number;
  edge?: string;
  q?: number;
  pad?: string;
}> = ({ children, w, h, edge = C.panelEdge, q = 1, pad = "28px 34px" }) => (
  <div
    style={{
      width: w,
      height: h,
      padding: pad,
      borderRadius: 20,
      background: C.panel,
      border: `1.5px solid ${edge}`,
      boxSizing: "border-box",
      opacity: q,
      transform: `translateY(${(1 - q) * 16}px)`,
      display: "flex",
      flexDirection: "column",
    }}
  >
    {children}
  </div>
);

const Lab: React.FC<{ text: string; color?: string; size?: number }> = ({ text, color = C.dim, size = 26 }) => (
  <div style={{ fontFamily: F.mono, fontSize: size, letterSpacing: "0.18em", color }}>{text}</div>
);

/** A loop that presses down between frames a and b of every `period`. */
const cyc = (frame: number, period: number, a: number, b: number) => {
  const t = ((frame % period) + period) % period;
  return interpolate(t, [a, a + 4, b, b + 5], [0, 1, 1, 0], CLAMP);
};

/** The chord, held in order: control, then alt, then delete. */
const chord = (frame: number, period = 60) => ({
  ctrl: cyc(frame, period, 6, period - 18),
  alt: cyc(frame, period, 12, period - 18),
  del: cyc(frame, period, 20, period - 18),
});

const KeyCap: React.FC<{
  label: string;
  down: number;
  w?: number;
  h?: number;
  color?: string;
  size?: number;
}> = ({ label, down, w = 180, h = 170, color = C.cyan, size = 44 }) => (
  <div style={{ width: w, height: h, position: "relative", flex: "0 0 auto" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 14,
        bottom: 0,
        borderRadius: 20,
        background: "#040509",
        border: `2px solid ${C.panelEdge}`,
      }}
    />
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: down * 12,
        height: h - 14,
        borderRadius: 20,
        background: C.panel,
        border: `2px solid ${down > 0.05 ? color : C.panelEdge}`,
        boxShadow: `0 0 ${46 * down}px ${color}66`,
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: color, opacity: 0.16 * down }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: F.mono,
          fontSize: size,
          fontWeight: 700,
          color: down > 0.5 ? color : C.text,
        }}
      >
        {label}
      </div>
    </div>
  </div>
);

const Plus: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <div style={{ fontFamily: F.mono, fontSize: size, color: C.faint, fontWeight: 700 }}>+</div>
);

/** The chord drawn as three caps. */
const Chord: React.FC<{ period?: number; w?: number; h?: number; size?: number; offset?: number }> = ({
  period = 60,
  w = 180,
  h = 170,
  size = 44,
  offset = 0,
}) => {
  const frame = useCurrentFrame();
  const k = chord(frame + offset, period);
  const ps = Math.max(30, Math.round(size * 0.9));
  return (
    <Row gap={Math.round(w * 0.12)}>
      <KeyCap label="CTRL" down={k.ctrl} w={w} h={h} size={size} />
      <Plus size={ps} />
      <KeyCap label="ALT" down={k.alt} w={w} h={h} size={size} />
      <Plus size={ps} />
      <KeyCap label="DEL" down={k.del} w={w} h={h} size={size} color={C.amber} />
    </Row>
  );
};

/* SVG text with the channel's defaults. */
const T: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  sans?: boolean;
  ls?: string;
  opacity?: number;
}> = ({ x, y, children, size = 26, color = C.text, anchor = "start", weight = 400, sans = false, ls = "0.04em", opacity = 1 }) => (
  <text
    x={x}
    y={y}
    fill={color}
    fontFamily={sans ? F.sans : F.mono}
    fontSize={size}
    fontWeight={weight}
    textAnchor={anchor}
    letterSpacing={ls}
    opacity={opacity}
  >
    {children}
  </text>
);

const NodeBox: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  lines: string[];
  color: string;
  glow?: number;
  dashed?: boolean;
  size?: number;
}> = ({ x, y, w, h, lines, color, glow = 0, dashed = false, size = 26 }) => {
  const lh = size * 1.32;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={14}
        fill={C.panel}
        stroke={color}
        strokeWidth={2}
        strokeDasharray={dashed ? "9 7" : undefined}
      />
      {glow > 0 ? <rect x={x} y={y} width={w} height={h} rx={14} fill={color} opacity={0.2 * glow} /> : null}
      {lines.map((l, i) => (
        <T
          key={i}
          x={x + w / 2}
          y={y + h / 2 + (i - (lines.length - 1) / 2) * lh + size * 0.36}
          size={size}
          color={i === 0 ? C.text : C.dim}
          anchor="middle"
          weight={i === 0 ? 700 : 400}
        >
          {l}
        </T>
      ))}
    </g>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; dashed?: boolean; flow?: number }> = ({
  x1,
  y1,
  x2,
  y2,
  color = C.faint,
  dashed = false,
  flow = 0,
}) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const s = 13;
  const p1: P = [x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)];
  const p2: P = [x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)];
  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2 - 6 * Math.cos(a)}
        y2={y2 - 6 * Math.sin(a)}
        stroke={color}
        strokeWidth={2.5}
        strokeDasharray={dashed ? "10 8" : undefined}
        strokeDashoffset={-flow}
      />
      <polygon points={`${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={color} />
    </g>
  );
};

/** Position at fraction t along a polyline, constant speed. */
const along = (pts: P[], t: number): P => {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let r = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (r <= segs[i] || i === segs.length - 1) {
      const f = segs[i] === 0 ? 0 : Math.min(1, r / segs[i]);
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
    }
    r -= segs[i];
  }
  return pts[pts.length - 1];
};

/** A generic sign-in window. No logos: a title bar, an avatar, two fields. */
const SignIn: React.FC<{ x: number; y: number; w: number; h: number; dots: number; fake?: boolean; pulse?: number; caret?: boolean }> = ({
  x,
  y,
  w,
  h,
  dots,
  fake = false,
  pulse = 0,
  caret = true,
}) => {
  const cx = x + w / 2;
  const fw = w * 0.72;
  const fx = cx - fw / 2;
  const s = h / 440;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={16} fill="#0D1018" stroke={C.panelEdge} strokeWidth={2} />
      <rect x={x} y={y} width={w} height={52 * s} rx={16} fill="#151925" />
      <rect x={x} y={y + 36 * s} width={w} height={16 * s} fill="#151925" />
      <T x={x + 24} y={y + 36 * s} size={Math.max(26, 26 * s)} color={C.dim}>
        Sign in
      </T>
      <circle cx={cx} cy={y + 120 * s} r={38 * s} fill="rgba(34,211,238,0.12)" stroke={C.cyan} strokeWidth={2} />
      <circle cx={cx} cy={y + 110 * s} r={13 * s} fill={C.cyan} opacity={0.7} />
      <path
        d={`M ${cx - 22 * s} ${y + 146 * s} Q ${cx} ${y + 118 * s} ${cx + 22 * s} ${y + 146 * s}`}
        stroke={C.cyan}
        strokeWidth={3}
        fill="none"
        opacity={0.7}
      />
      <rect x={fx} y={y + 190 * s} width={fw} height={58 * s} rx={10} fill="#07080C" stroke={C.panelEdge} strokeWidth={2} />
      <T x={fx + 20} y={y + 228 * s} size={Math.max(26, 26 * s)} color={C.dim}>
        you
      </T>
      <rect x={fx} y={y + 268 * s} width={fw} height={58 * s} rx={10} fill="#07080C" stroke={fake ? C.red : C.cyan} strokeWidth={2} />
      {Array.from({ length: dots }, (_, i) => (
        <circle key={i} cx={fx + 28 + i * 24 * s} cy={y + 297 * s} r={7 * s} fill={C.text} />
      ))}
      {caret ? (
        <rect x={fx + 20 + dots * 24 * s} y={y + 282 * s} width={3} height={30 * s} fill={C.text} />
      ) : null}
      <rect x={cx - 90 * s} y={y + 352 * s} width={180 * s} height={54 * s} rx={10} fill={fake ? "rgba(251,113,133,0.25)" : "rgba(34,211,238,0.25)"} />
      <T x={cx} y={y + 388 * s} size={Math.max(26, 26 * s)} anchor="middle" color={C.text}>
        Sign in
      </T>
      {fake ? (
        <rect
          x={x - 10}
          y={y - 10}
          width={w + 20}
          height={h + 20}
          rx={22}
          fill="none"
          stroke={C.red}
          strokeWidth={3}
          strokeDasharray="14 10"
          strokeDashoffset={-pulse * 4}
          opacity={0.55 + 0.45 * Math.sin(pulse / 6)}
        />
      ) : null}
    </g>
  );
};

/* -------------------------------------------------------------- scene -- */

export const CadScene: React.FC<CadSceneProps> = (props) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);

  switch (props.kind) {
    /* s01 — the belief, in motion from frame 0 */
    case "hook": {
      const spin = frame * 8;
      const l1 = prog(frame, 0.2 * d, 16);
      const l2 = prog(frame, 0.42 * d, 16);
      const W = 600;
      const H = 380;
      return (
        <Wrap gap={40}>
          <Kick text="THE THREE KEYS YOU PRESS WHEN IT FREEZES" />
          <Row gap={70}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              <rect x={2} y={2} width={W - 4} height={H - 4} rx={16} fill="#0D1018" stroke={C.panelEdge} strokeWidth={2} />
              <rect x={2} y={2} width={W - 4} height={58} rx={16} fill="#151925" />
              <rect x={2} y={44} width={W - 4} height={16} fill="#151925" />
              <T x={26} y={42} size={26} color={C.dim}>
                Untitled (Not Responding)
              </T>
              {Array.from({ length: 6 }, (_, i) => (
                <rect key={i} x={40} y={96 + i * 42} width={180 + rnd(i * 3.7) * 320} height={16} rx={6} fill="#1C2030" />
              ))}
              <rect x={2} y={60} width={W - 4} height={H - 62} fill="rgba(255,255,255,0.06)" />
              <g transform={`rotate(${spin} ${W / 2} ${H / 2 + 30})`}>
                <circle cx={W / 2} cy={H / 2 + 30} r={46} stroke="rgba(255,255,255,0.12)" strokeWidth={10} fill="none" />
                <path
                  d={`M ${W / 2} ${H / 2 + 30 - 46} A 46 46 0 0 1 ${W / 2 + 46} ${H / 2 + 30}`}
                  stroke={C.cyan}
                  strokeWidth={10}
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            </svg>
            <Chord period={54} w={170} h={160} size={42} />
          </Row>
          <div style={{ textAlign: "center", minHeight: 150 }}>
            <div
              style={{
                fontFamily: F.sans,
                fontSize: 60,
                fontWeight: 800,
                color: C.text,
                letterSpacing: "-0.03em",
                opacity: l1,
                transform: `translateY(${(1 - l1) * 20}px)`,
              }}
            >
              It feels like the emergency button.
            </div>
            <div
              style={{
                fontFamily: F.sans,
                fontSize: 60,
                fontWeight: 800,
                color: C.amber,
                letterSpacing: "-0.03em",
                opacity: l2,
                transform: `translateY(${(1 - l2) * 20}px)`,
              }}
            >
              It was never built for you.
            </div>
          </div>
        </Wrap>
      );
    }

    /* s02 — the belief vs the two halves */
    case "belief": {
      const s1 = ph(frame, d, 0.16, 0.26);
      const s2 = ph(frame, d, 0.2, 0.3);
      const r1 = prog(frame, 0.3 * d, 16);
      const r2 = prog(frame, 0.4 * d, 16);
      const t = (frame % 60) / 60;
      const strikeLine = (s: number) => (
        <div
          style={{
            position: "absolute",
            left: -6,
            right: -6,
            top: "54%",
            height: 5,
            background: C.red,
            transform: `scaleX(${s})`,
            transformOrigin: "left center",
          }}
        />
      );
      const half = (year: string, title: string, tag: string, color: string, q: number) => (
        <div style={{ display: "flex", gap: 26, alignItems: "center", opacity: q, transform: `translateX(${(1 - q) * 24}px)` }}>
          <div style={{ fontFamily: F.mono, fontSize: 56, fontWeight: 700, color, width: 170 }}>{year}</div>
          <div>
            <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 800, color: C.text }}>{title}</div>
            <div style={{ fontFamily: F.mono, fontSize: 26, color, letterSpacing: "0.12em", marginTop: 6 }}>{tag}</div>
          </div>
        </div>
      );
      return (
        <Wrap gap={36}>
          <Kick text="ONE SHORTCUT, TWO HALVES" />
          <Row gap={40} align="stretch">
            <Panel w={600}>
              <Lab text="THE BELIEF" />
              <div style={{ marginTop: 26, fontFamily: F.sans, fontSize: 46, fontWeight: 800, color: C.text, lineHeight: 1.2, whiteSpace: "nowrap" }}>
                <div style={{ position: "relative", display: "inline-block" }}>
                  An emergency button{strikeLine(s1)}
                </div>
                <br />
                <div style={{ position: "relative", display: "inline-block" }}>
                  for users{strikeLine(s2)}
                </div>
              </div>
              <div style={{ marginTop: 30, fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: "0.08em", lineHeight: 1.4 }}>
                THREE KEYS THAT RESCUE
                <br />A STUCK MACHINE
              </div>
            </Panel>
            <Panel w={960} edge={C.cyan}>
              <Lab text="WHAT ACTUALLY HAPPENED" color={C.cyan} />
              <div style={{ marginTop: 30 }}>
                {half("1981", "A shortcut made for the engineers", "IBM PC · THE BIOS", C.amber, r1)}
              </div>
              <div style={{ position: "relative", height: 86, marginLeft: 80 }}>
                <div style={{ position: "absolute", left: 0, top: 8, bottom: 8, width: 3, background: C.panelEdge }} />
                <div
                  style={{
                    position: "absolute",
                    left: -7,
                    top: 8 + t * 56,
                    width: 17,
                    height: 17,
                    borderRadius: 9,
                    background: C.cyan,
                    opacity: r2 > 0.1 ? 1 : 0.3,
                  }}
                />
              </div>
              {half("1993", "The same keys become a lock", "WINDOWS NT · SECURITY", C.cyan, r2)}
            </Panel>
          </Row>
        </Wrap>
      );
    }

    /* s03 — origin: 1981, Boca Raton, Bradley writes the BIOS */
    case "origin": {
      const W = 820;
      const H = 540;
      const step = Math.floor(frame / 40) % 4;
      const steps = ["POWER ON", "SELF-TEST", "MEMORY TEST", "LOAD THE OPERATING SYSTEM"];
      const q = prog(frame, 0.25 * d, 16);
      return (
        <Wrap gap={34}>
          <Kick text="WHERE IT STARTED" />
          <Row gap={60} align="center">
            <div style={{ width: 660 }}>
              <div style={{ fontFamily: F.mono, fontSize: 150, fontWeight: 700, color: C.amber, lineHeight: 1 }}>1981</div>
              <div style={{ fontFamily: F.mono, fontSize: 32, color: C.text, letterSpacing: "0.12em", marginTop: 14 }}>
                BOCA RATON, FLORIDA
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim, letterSpacing: "0.08em", marginTop: 8 }}>
                IBM PERSONAL COMPUTER · MODEL 5150
              </div>
              <div
                style={{
                  marginTop: 34,
                  padding: "22px 28px",
                  borderRadius: 18,
                  background: C.panel,
                  border: `1.5px solid ${C.amber}`,
                  opacity: q,
                  transform: `translateY(${(1 - q) * 16}px)`,
                }}
              >
                <div style={{ fontFamily: F.sans, fontSize: 46, fontWeight: 800, color: C.text }}>David Bradley</div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, letterSpacing: "0.06em", marginTop: 8, lineHeight: 1.45 }}>
                  ONE OF THE 12 ORIGINAL ENGINEERS
                  <br />
                  WROTE THE ROM BIOS
                </div>
              </div>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              {/* the ROM chip */}
              {Array.from({ length: 18 }, (_, i) => (
                <g key={i}>
                  <rect x={144 + i * 30} y={20} width={14} height={22} fill={C.dim} opacity={0.6} />
                  <rect x={144 + i * 30} y={186} width={14} height={22} fill={C.dim} opacity={0.6} />
                </g>
              ))}
              <rect x={120} y={42} width={580} height={144} rx={10} fill="#11131B" stroke={C.amber} strokeWidth={2.5} />
              <circle cx={146} cy={66} r={8} fill={C.faint} />
              <T x={410} y={108} size={40} anchor="middle" weight={700} color={C.amber}>
                ROM BIOS
              </T>
              <T x={410} y={150} size={26} anchor="middle" color={C.dim}>
                CODE THAT STARTS THE MACHINE
              </T>
              <line x1={410} y1={208} x2={410} y2={250} stroke={C.amber} strokeWidth={2.5} strokeDasharray="8 6" strokeDashoffset={-frame * 1.5} />
              {steps.map((s, i) => {
                const on = i === step;
                const y = 256 + i * 68;
                return (
                  <g key={s}>
                    <rect
                      x={130}
                      y={y}
                      width={560}
                      height={56}
                      rx={12}
                      fill={on ? "rgba(251,191,36,0.16)" : C.panel}
                      stroke={on ? C.amber : C.panelEdge}
                      strokeWidth={2}
                    />
                    <T x={160} y={y + 38} size={28} color={on ? C.amber : C.dim}>
                      {`${i + 1}  ${s}`}
                    </T>
                  </g>
                );
              })}
            </svg>
          </Row>
          <Tag text="DOCUMENTED · IBM PC HISTORY" color={C.green} at={0.35 * d} />
        </Wrap>
      );
    }

    /* s04 — crash loop vs the shortcut */
    case "crash": {
      const W = 1500;
      const H = 330;
      const scale = W / 11.6;
      const A: [string, number, string][] = [
        ["CRASH", 1.4, C.red],
        ["POWER OFF", 2.1, C.faint],
        ["WAIT", 1.6, C.faint],
        ["POWER ON", 2.0, C.faint],
        ["MEMORY TEST", 3.0, C.violet],
        ["READY", 1.5, C.green],
      ];
      const B: [string, number, string][] = [
        ["CRASH", 1.4, C.red],
        ["CTRL+ALT+DEL", 2.6, C.amber],
        ["READY", 1.5, C.green],
      ];
      const period = 150;
      const t = (frame % period) / period;
      const bLen = 5.5 * scale;
      const lay = (segs: [string, number, string][], y: number) => {
        let x = 0;
        return segs.map(([label, w, col]) => {
          const x0 = x;
          x += w * scale;
          return (
            <g key={`${y}-${label}`}>
              <rect x={x0 + 3} y={y} width={w * scale - 6} height={74} rx={10} fill={C.panel} stroke={col} strokeWidth={2} />
              <rect x={x0 + 3} y={y} width={w * scale - 6} height={74} rx={10} fill={col} opacity={0.12} />
              <T x={x0 + (w * scale) / 2} y={y + 47} size={26} anchor="middle" color={C.text}>
                {label}
              </T>
            </g>
          );
        });
      };
      const qx = prog(frame, 0.45 * d, 18);
      return (
        <Wrap gap={30}>
          <Kick text="WHY HE NEEDED IT" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <T x={0} y={30} size={28} color={C.dim} ls="0.14em">
              EVERY CRASH, WITHOUT A SHORTCUT
            </T>
            {lay(A, 48)}
            <T x={0} y={200} size={28} color={C.amber} ls="0.14em">
              EVERY CRASH, WITH BRADLEY'S SHORTCUT
            </T>
            {lay(B, 218)}
            <line x1={t * W} y1={40} x2={t * W} y2={130} stroke={C.text} strokeWidth={3} />
            <circle cx={t * W} cy={40} r={7} fill={C.text} />
            <line x1={Math.min(t * W, bLen)} y1={210} x2={Math.min(t * W, bLen)} y2={300} stroke={C.amber} strokeWidth={3} />
            <circle cx={Math.min(t * W, bLen)} cy={210} r={7} fill={C.amber} />
            {t * W > bLen ? (
              <T x={bLen + 30} y={268} size={28} color={C.green} opacity={0.6 + 0.4 * Math.sin(frame / 5)}>
                BACK TO WORK
              </T>
            ) : null}
          </svg>
          <Tag text="ILLUSTRATIVE · NOT MEASURED TIMES" color={C.faint} />
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 30,
              padding: "20px 34px",
              borderRadius: 18,
              background: C.panel,
              border: `1.5px solid ${C.violet}`,
              opacity: qx,
              transform: `translateY(${(1 - qx) * 16}px)`,
            }}
          >
            <div style={{ fontFamily: F.sans, fontSize: 46, fontWeight: 800, color: C.text }}>
              “It was like a five-minute job…”
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.violet, letterSpacing: "0.08em", lineHeight: 1.4 }}>
              INTERVIEW · DAVID BRADLEY
              <br />
              AS QUOTED BY GEEKWIRE, 2013
            </div>
          </div>
        </Wrap>
      );
    }

    /* s05 — the chord geometry on the original keyboard */
    case "chord": {
      const u = 64;
      const ox = 36;
      const oy = 76;
      const W = 1480;
      const H = 500;
      const k = chord(frame, 66);
      type K = { c: number; r: number; w: number; h?: number; id?: "ctrl" | "alt" | "del" };
      const keys: K[] = [];
      for (let r = 0; r < 5; r++) {
        keys.push({ c: 0, r, w: 1 }, { c: 1, r, w: 1 });
      }
      const pushRow = (r: number, widths: (number | ["ctrl" | "alt" | "del", number])[]) => {
        let c = 2.5;
        widths.forEach((w) => {
          if (Array.isArray(w)) {
            keys.push({ c, r, w: w[1], id: w[0] });
            c += w[1];
          } else {
            keys.push({ c, r, w });
            c += w;
          }
        });
      };
      pushRow(0, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2]);
      pushRow(1, [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5]);
      pushRow(2, [["ctrl", 1.75], 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.25]);
      pushRow(3, [1.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75, 1]);
      pushRow(4, [["alt", 1.5], 11, 2.5]);
      /* numeric keypad, where Del lived */
      keys.push({ c: 18, r: 0, w: 2 }, { c: 20, r: 0, w: 2 });
      [1, 2, 3].forEach((r) => [18, 19, 20].forEach((c) => keys.push({ c, r, w: 1 })));
      keys.push({ c: 21, r: 1, w: 1 }, { c: 21, r: 2, w: 1, h: 3 });
      keys.push({ c: 18, r: 4, w: 2 }, { c: 20, r: 4, w: 1, id: "del" });
      const kx = (c: number) => ox + c * u;
      const ky = (r: number) => oy + r * u;
      const ctrlC: P = [kx(2.5 + 0.875), ky(2.5)];
      const altC: P = [kx(2.5 + 0.75), ky(4.5)];
      const delC: P = [kx(20.5), ky(4.5)];
      const span = ph(frame, d, 0.2, 0.45);
      const dimY = ky(5) + 34;
      const x0 = kx(2.5);
      const x1 = kx(21);
      const dotT = (frame % 80) / 80;
      return (
        <Wrap gap={26}>
          <Kick text="CHOSEN SO NOBODY HITS IT BY ACCIDENT" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* hands */}
            <ellipse
              cx={(ctrlC[0] + altC[0]) / 2}
              cy={(ctrlC[1] + altC[1]) / 2}
              rx={120}
              ry={120 + 6 * Math.sin(frame / 9)}
              fill={C.cyan}
              opacity={0.07 + 0.08 * Math.max(k.ctrl, k.alt)}
            />
            <circle cx={delC[0]} cy={delC[1]} r={78 + 5 * Math.sin(frame / 9)} fill={C.amber} opacity={0.07 + 0.1 * k.del} />
            <T x={(ctrlC[0] + altC[0]) / 2} y={40} size={28} anchor="middle" color={C.cyan} ls="0.16em">
              LEFT HAND
            </T>
            <T x={delC[0]} y={40} size={28} anchor="middle" color={C.amber} ls="0.16em">
              RIGHT HAND
            </T>
            {keys.map((key, i) => {
              const down = key.id ? k[key.id] : 0;
              const col = key.id === "del" ? C.amber : C.cyan;
              const kh = (key.h ?? 1) * u - 8;
              return (
                <g key={i}>
                  <rect
                    x={kx(key.c) + 4}
                    y={ky(key.r) + 4 + down * 5}
                    width={key.w * u - 8}
                    height={kh}
                    rx={8}
                    fill={key.id ? C.panel : "#0E1017"}
                    stroke={key.id ? col : "#232634"}
                    strokeWidth={key.id ? 2.5 : 1.5}
                  />
                  {key.id ? (
                    <>
                      <rect
                        x={kx(key.c) + 4}
                        y={ky(key.r) + 4 + down * 5}
                        width={key.w * u - 8}
                        height={kh}
                        rx={8}
                        fill={col}
                        opacity={0.12 + 0.3 * down}
                      />
                      <T
                        x={kx(key.c) + (key.w * u) / 2}
                        y={ky(key.r) + u / 2 + 10 + down * 5}
                        size={26}
                        anchor="middle"
                        weight={700}
                        color={down > 0.5 ? col : C.text}
                      >
                        {key.id.toUpperCase()}
                      </T>
                    </>
                  ) : null}
                </g>
              );
            })}
            {/* the span, drawn */}
            <line x1={x0} y1={dimY} x2={x0 + (x1 - x0) * span} y2={dimY} stroke={C.text} strokeWidth={2} opacity={0.7} />
            <line x1={x0} y1={dimY - 14} x2={x0} y2={dimY + 14} stroke={C.text} strokeWidth={2} opacity={0.7} />
            {span > 0.98 ? <line x1={x1} y1={dimY - 14} x2={x1} y2={dimY + 14} stroke={C.text} strokeWidth={2} opacity={0.7} /> : null}
            {span > 0.98 ? <circle cx={x0 + (x1 - x0) * dotT} cy={dimY} r={7} fill={C.amber} /> : null}
            <T x={(x0 + x1) / 2} y={dimY + 52} size={28} anchor="middle" color={C.text} opacity={span}>
              CTRL AND ALT ON THE LEFT · DEL ON THE KEYPAD, FAR RIGHT
            </T>
          </svg>
          <Row gap={24}>
            <Tag text="SCHEMATIC · ORIGINAL IBM PC 83-KEY LAYOUT" color={C.faint} />
            <Tag text="BRADLEY'S STATED REASON · INTERVIEWS" color={C.violet} at={0.4 * d} />
          </Row>
        </Wrap>
      );
    }

    /* s06 — the BIOS keyboard interrupt path */
    case "bios": {
      const W = 1640;
      const H = 500;
      const period = 84;
      const kIdx = Math.floor(frame / period);
      const isChord = kIdx % 3 === 2;
      const t = (frame % period) / period;
      const normal: P[] = [
        [150, 90],
        [975, 90],
        [1440, 90],
      ];
      const yes: P[] = [
        [150, 90],
        [975, 90],
        [975, 370],
        [165, 370],
      ];
      const pos = along(isChord ? yes : normal, t);
      const keyLabel = isChord ? "CTRL+ALT+DEL" : ["A", "S", "D", "F", "J", "K"][kIdx % 6];
      const col = isChord ? C.amber : C.cyan;
      const atDiamond = Math.abs(pos[0] - 975) < 60 && Math.abs(pos[1] - 90) < 60;
      const diaGlow = isChord && atDiamond ? 1 : 0;
      const resetGlow = isChord && t > 0.85 ? 1 : 0;
      const dx = 975;
      const dy = 90;
      const hw = 190;
      const hh = 92;
      return (
        <Wrap gap={26}>
          <Kick text="INSIDE THE IBM PC: EVERY KEY IS AN INTERRUPT" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <NodeBox x={10} y={30} w={280} h={120} lines={["KEY PRESS", "SCAN CODE SENT"]} color={C.panelEdge} />
            <Arrow x1={290} y1={90} x2={370} y2={90} />
            <NodeBox x={370} y={30} w={370} h={120} lines={["IRQ 1 → INT 9", "BIOS KEYBOARD HANDLER"]} color={C.cyan} />
            <Arrow x1={740} y1={90} x2={dx - hw} y2={90} />
            <polygon
              points={`${dx},${dy - hh} ${dx + hw},${dy} ${dx},${dy + hh} ${dx - hw},${dy}`}
              fill={C.panel}
              stroke={C.amber}
              strokeWidth={2.5}
            />
            <polygon
              points={`${dx},${dy - hh} ${dx + hw},${dy} ${dx},${dy + hh} ${dx - hw},${dy}`}
              fill={C.amber}
              opacity={0.08 + 0.25 * diaGlow}
            />
            <T x={dx} y={dy - 4} size={26} anchor="middle" weight={700}>
              CTRL+ALT HELD
            </T>
            <T x={dx} y={dy + 30} size={26} anchor="middle" color={C.dim}>
              AND DEL?
            </T>
            <Arrow x1={dx + hw} y1={90} x2={1250} y2={90} />
            <T x={1205} y={70} size={26} anchor="middle" color={C.cyan}>
              NO
            </T>
            <NodeBox x={1250} y={30} w={380} h={120} lines={["KEY GOES TO", "THE PROGRAM"]} color={C.cyan} />
            <Arrow x1={dx} y1={dy + hh} x2={dx} y2={310} color={C.amber} />
            <T x={dx - 22} y={262} size={26} anchor="end" color={C.amber}>
              YES
            </T>
            <NodeBox x={780} y={310} w={390} h={120} lines={["WRITE 1234h", "AT 0040:0072"]} color={C.amber} glow={isChord && t > 0.45 && t < 0.62 ? 1 : 0} />
            <Arrow x1={780} y1={370} x2={700} y2={370} color={C.amber} />
            <NodeBox x={390} y={310} w={310} h={120} lines={["JUMP TO", "RESET"]} color={C.amber} glow={isChord && t > 0.62 && t < 0.8 ? 1 : 0} />
            <Arrow x1={390} y1={370} x2={330} y2={370} color={C.amber} />
            <NodeBox x={10} y={310} w={320} h={120} lines={["SKIP THE", "MEMORY TEST"]} color={C.green} glow={resetGlow} />
            {/* the travelling key */}
            <circle cx={pos[0]} cy={pos[1]} r={22} fill={col} opacity={0.18} />
            <circle cx={pos[0]} cy={pos[1]} r={11} fill={col} />
            {pos[0] === dx && pos[1] > dy + 4 && pos[1] < 368 ? (
              <T x={pos[0] + 30} y={pos[1] + 10} size={28} weight={700} color={col}>
                {keyLabel}
              </T>
            ) : (
              <T x={Math.max(110, pos[0])} y={pos[1] < 200 ? 16 : 296} size={28} anchor="middle" weight={700} color={col}>
                {keyLabel}
              </T>
            )}
            <T x={W / 2} y={482} size={26} anchor="middle" color={C.dim}>
              1234h IS THE WARM-RESTART MARKER: THE STARTUP CODE SEES IT AND SKIPS THE SLOW TEST
            </T>
          </svg>
          <Tag text="DOCUMENTED · IBM PC BIOS, KEYBOARD INTERRUPT AND BIOS DATA AREA" color={C.green} />
        </Wrap>
      );
    }

    /* s07 — meant for engineers; it reached everyone */
    case "audience": {
      const W = 1560;
      const H = 520;
      const N = 220;
      const src: P = [300, 250];
      const dots = Array.from({ length: N }, (_, i) => {
        const birth = (0.12 + 0.62 * (i / N)) * d;
        const age = frame - birth;
        if (age < 0) return null;
        const a = rnd(i * 2.17 + 1) * Math.PI * 2;
        const rr = Math.sqrt(rnd(i * 5.31 + 2));
        const tx = 1080 + Math.cos(a) * rr * 380;
        const ty = 260 + Math.sin(a) * rr * 200;
        const m = Math.min(1, age / 36);
        const e = 1 - Math.pow(1 - m, 3);
        const x = 660 + (tx - 660) * e;
        const y = 250 + (ty - 250) * e;
        const tw = 0.55 + 0.45 * Math.sin(frame / 11 + i);
        return <circle key={i} cx={x} cy={y} r={6} fill={C.text} opacity={0.35 + 0.5 * tw * m} />;
      });
      return (
        <Wrap gap={26}>
          <Kick text="WHO IT WAS FOR, AND WHO GOT IT" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <T x={src[0]} y={46} size={28} anchor="middle" color={C.amber} ls="0.16em">
              MEANT FOR
            </T>
            <circle cx={src[0]} cy={src[1]} r={150 + 4 * Math.sin(frame / 10)} fill="rgba(251,191,36,0.06)" stroke={C.amber} strokeWidth={2.5} />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2 + frame / 90;
              return <circle key={i} cx={src[0] + Math.cos(a) * 70} cy={src[1] + Math.sin(a) * 70} r={9} fill={C.amber} />;
            })}
            <T x={src[0]} y={440} size={28} anchor="middle" color={C.text}>
              PROGRAMMERS
            </T>
            <T x={src[0]} y={476} size={28} anchor="middle" color={C.text}>
              AND MANUAL WRITERS
            </T>
            <Arrow x1={470} y1={250} x2={640} y2={250} color={C.faint} dashed flow={frame * 1.5} />
            <T x={555} y={226} size={26} anchor="middle" color={C.dim}>
              WORD SPREAD
            </T>
            {dots}
            <T x={1080} y={46} size={28} anchor="middle" color={C.cyan} ls="0.16em">
              GOT IT
            </T>
            <T x={1080} y={500} size={28} anchor="middle" color={C.text}>
              EVERY OWNER OF THE MACHINE
            </T>
          </svg>
          <Row gap={24}>
            <Tag text="BRADLEY'S STATED INTENT · INTERVIEWS" color={C.violet} />
            <Tag text="DOCUMENTED · IT SHIPPED IN THE BIOS" color={C.green} at={0.3 * d} />
          </Row>
        </Wrap>
      );
    }

    /* s08 — Windows NT needs a sequence no app can intercept */
    case "nt": {
      const combos = [
        "CTRL+ALT+A", "CTRL+ALT+S", "CTRL+ALT+F1", "CTRL+ALT+INS", "CTRL+ALT+TAB",
        "CTRL+ALT+ESC", "CTRL+ALT+P", "CTRL+ALT+HOME", "CTRL+ALT+END", "CTRL+ALT+1",
        "CTRL+SHIFT+F", "CTRL+ALT+UP", "CTRL+ALT+F10", "CTRL+ALT+Z", "CTRL+ALT+R",
        "ALT+SHIFT+Q", "CTRL+ALT+PGUP", "CTRL+ALT+K", "CTRL+ALT+M", "CTRL+ALT+DEL",
      ];
      const scan = lin(frame, d, 0.22, 0.68) * 19;
      const done = scan >= 18.99;
      const cur = Math.floor(scan);
      const pulse = 0.5 + 0.5 * Math.sin(frame / 7);
      const reqQ = prog(frame, 0.08 * d, 16);
      return (
        <Wrap gap={24}>
          <Kick text="EARLY 1990s · BUILDING WINDOWS NT" />
          <Row gap={40}>
            <div style={{ fontFamily: F.mono, fontSize: 36, fontWeight: 700, color: C.cyan }}>WINDOWS NT 3.1 · SHIPPED 1993</div>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim, letterSpacing: "0.08em" }}>JIM KELLY · NT SECURITY ARCHITECT</div>
          </Row>
          <div
            style={{
              padding: "16px 30px",
              borderRadius: 16,
              border: `1.5px solid ${C.cyan}`,
              background: C.panel,
              fontFamily: F.sans,
              fontSize: 38,
              fontWeight: 800,
              color: C.text,
              opacity: reqQ,
            }}
          >
            Needed: a key sequence <span style={{ color: C.cyan }}>no application can intercept</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 284px)", gap: 14 }}>
            {combos.map((c, i) => {
              const last = i === combos.length - 1;
              const seen = i < scan || (last && done);
              const here = !done && i === cur;
              const free = last && done;
              const edge = free ? C.green : seen ? C.red : here ? C.text : C.panelEdge;
              const shimmer = seen && !last ? 0.7 + 0.3 * Math.sin(frame / 13 + i * 1.7) : 1;
              return (
                <div
                  key={c}
                  style={{
                    height: 84,
                    borderRadius: 12,
                    border: `2px solid ${edge}`,
                    background: free ? `rgba(52,211,153,${0.12 + 0.12 * pulse})` : seen ? "rgba(251,113,133,0.08)" : C.panel,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: shimmer,
                  }}
                >
                  <div style={{ fontFamily: F.mono, fontSize: 26, fontWeight: 700, color: free ? C.green : C.text }}>{c}</div>
                  <div style={{ fontFamily: F.mono, fontSize: 26, color: free ? C.green : C.red, opacity: seen ? 1 : 0 }}>
                    {free ? "FREE" : "IN USE"}
                  </div>
                </div>
              );
            })}
          </div>
          <Note color={C.green} at={0.68 * d}>
            THE ONE COMBINATION NO PROGRAM USED: IT REBOOTED THE MACHINE.
          </Note>
          <Row gap={24}>
            <Tag text="MICROSOFT ENGINEER'S ACCOUNT · L. OSTERMAN, 2005" color={C.violet} />
            <Tag text="GRID IS ILLUSTRATIVE" color={C.faint} />
          </Row>
        </Wrap>
      );
    }

    /* s09 — the fake sign-in attack */
    case "fake": {
      const W = 1580;
      const H = 520;
      const dots = Math.floor(frame / 6) % 11;
      const typed = Math.min(dots, 8);
      const flying = Array.from({ length: 5 }, (_, i) => {
        const tt = ((frame / 40 + i / 5) % 1);
        const p = along(
          [
            [560, 320],
            [760, 320],
            [800, 260],
            [1010, 260],
          ],
          tt,
        );
        return <circle key={i} cx={p[0]} cy={p[1]} r={8} fill={C.red} opacity={0.4 + 0.6 * Math.sin(tt * Math.PI)} />;
      });
      return (
        <Wrap gap={26}>
          <Kick text="THE ATTACK IT WAS MEANT TO STOP" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <SignIn x={30} y={50} w={520} h={420} dots={typed} fake pulse={frame} caret={frame % 30 < 18} />
            <T x={290} y={30} size={26} anchor="middle" color={C.red}>
              DRAWN BY AN ORDINARY PROGRAM
            </T>
            {flying}
            <rect x={1010} y={70} width={540} height={380} rx={16} fill="#140B10" stroke={C.red} strokeWidth={2} />
            <T x={1040} y={118} size={28} color={C.red} weight={700} ls="0.14em">
              ATTACKER'S LOG
            </T>
            <line x1={1040} y1={140} x2={1520} y2={140} stroke="rgba(251,113,133,0.3)" strokeWidth={1.5} />
            <T x={1040} y={196} size={28} color={C.dim}>
              USER
            </T>
            <T x={1170} y={196} size={28} color={C.text}>
              you
            </T>
            <T x={1040} y={256} size={28} color={C.dim}>
              PASS
            </T>
            {Array.from({ length: typed }, (_, i) => (
              <circle key={i} cx={1180 + i * 26} cy={247} r={8} fill={C.red} />
            ))}
            <T x={1040} y={330} size={28} color={C.red} opacity={typed >= 8 ? 1 : 0.25}>
              CAPTURED
            </T>
            <T x={1040} y={400} size={26} color={C.faint}>
              {`KEYSTROKES SEEN: ${Math.floor(frame / 6)}`}
            </T>
          </svg>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ fontFamily: F.sans, fontSize: 36, fontWeight: 700, color: C.text }}>
              “malware that looks like the standard sign-in dialog box”
            </div>
            <Tag text="MICROSOFT DOCS · SIGN-IN SECURITY POLICY" color={C.cyan} />
          </div>
        </Wrap>
      );
    }

    /* s10 — the secure attention sequence path */
    case "sas": {
      const W = 1600;
      const H = 512;
      const period = 80;
      const k = Math.floor(frame / period);
      const isChord = k % 2 === 1;
      const t = (frame % period) / period;
      const normal: P[] = [
        [820, 440],
        [820, 66],
      ];
      const sasPath: P[] = [
        [470, 440],
        [470, 195],
        [1370, 195],
      ];
      const pos = along(isChord ? sasPath : normal, t);
      const col = isChord ? C.amber : C.cyan;
      const fakeHears = !isChord && t > 0.82 ? 1 : 0;
      const winGlow = isChord && t > 0.8 ? 1 : 0;
      const layer = (y: number, label: string, color: string) => (
        <g>
          <rect x={40} y={y} width={960} height={92} rx={14} fill={C.panel} stroke={color} strokeWidth={2} />
          <T x={70} y={y + 57} size={28} weight={700} color={C.text}>
            {label}
          </T>
        </g>
      );
      return (
        <Wrap gap={24}>
          <Kick text="THE SECURE ATTENTION SEQUENCE" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {layer(20, "APPLICATIONS", C.panelEdge)}
            <rect x={600} y={32} width={384} height={68} rx={10} fill="rgba(251,113,133,0.08)" stroke={C.red} strokeWidth={2} strokeDasharray="9 7" />
            <rect x={600} y={32} width={384} height={68} rx={10} fill={C.red} opacity={0.25 * fakeHears} />
            <T x={792} y={75} size={26} anchor="middle" color={C.red}>
              FAKE SIGN-IN WINDOW
            </T>
            {layer(150, "WINDOWS INPUT SYSTEM", C.cyan)}
            {layer(280, "KEYBOARD DRIVER", C.panelEdge)}
            {layer(410, "KEYBOARD", C.panelEdge)}
            {/* the barrier above the input layer, on the SAS column */}
            <g opacity={0.9}>
              <line x1={452} y1={114} x2={488} y2={142} stroke={C.red} strokeWidth={4} />
              <line x1={488} y1={114} x2={452} y2={142} stroke={C.red} strokeWidth={4} />
            </g>
            {/* Winlogon */}
            <line x1={1000} y1={195} x2={1170} y2={195} stroke={C.amber} strokeWidth={2.5} strokeDasharray="10 8" strokeDashoffset={-frame * 1.5} />
            <T x={1085} y={180} size={26} anchor="middle" color={C.amber}>
              HOOK
            </T>
            <rect x={1170} y={120} width={410} height={150} rx={16} fill={C.panel} stroke={C.amber} strokeWidth={2.5} />
            <rect x={1170} y={120} width={410} height={150} rx={16} fill={C.amber} opacity={0.06 + 0.2 * winGlow} />
            <T x={1375} y={180} size={32} anchor="middle" weight={700} color={C.amber}>
              WINLOGON
            </T>
            <T x={1375} y={222} size={26} anchor="middle" color={C.dim}>
              REGISTERED AT STARTUP
            </T>
            <circle cx={pos[0]} cy={pos[1]} r={22} fill={col} opacity={0.2} />
            <circle cx={pos[0]} cy={pos[1]} r={11} fill={col} />
            {/* The travelling label must never cross a fixed label. The chord's
                label fades before it reaches HOOK / WINLOGON; the ordinary key's
                label sits on the left of its column and fades before it enters
                the fake window. */}
            <T
              x={isChord ? pos[0] + 24 : pos[0] - 24}
              y={pos[1] - 18}
              size={26}
              weight={700}
              color={col}
              anchor={isChord ? "start" : "end"}
              opacity={
                isChord
                  ? Math.max(0, Math.min(1, (840 - pos[0]) / 80))
                  : Math.max(0, Math.min(1, (pos[1] - 140) / 60))
              }
            >
              {isChord ? "CTRL+ALT+DEL" : "ANY OTHER KEY"}
            </T>
          </svg>
          <Row gap={40}>
            <Lab text="● ORDINARY KEYS REACH THE ACTIVE WINDOW, EVEN A FAKE" color={C.cyan} />
          </Row>
          <Row gap={40}>
            <Lab text="● CTRL+ALT+DEL GOES ONLY TO WINLOGON" color={C.amber} />
          </Row>
          <Row gap={24}>
            <Tag text="MICROSOFT DOCS · NO OTHER APP HAS HOOKED IT" color={C.cyan} />
            <Tag text="SIMPLIFIED" color={C.faint} />
          </Row>
        </Wrap>
      );
    }

    /* s11 — the switch to the protected desktop */
    case "desktop": {
      const W = 1560;
      const H = 420;
      const period = 130;
      const tt = frame % period;
      const toSecure = interpolate(tt, [52, 66, 112, 126], [0, 1, 1, 0], CLAMP);
      const flash = interpolate(tt, [40, 48, 62, 70], [0, 1, 1, 0], CLAMP);
      const tiles = [
        { x: 30, label: "APPLICATION", sub: "WHERE APPS RUN" },
        { x: 540, label: "WINLOGON", sub: "SYSTEM ONLY" },
        { x: 1050, label: "SCREEN SAVER", sub: "" },
      ];
      const fx = 30 + (540 - 30) * toSecure;
      const lockBob = Math.sin(frame / 8) * 4;
      return (
        <Wrap gap={26}>
          <Kick text="WHAT HAPPENS WHEN YOU PRESS IT" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <rect x={10} y={50} width={1540} height={360} rx={18} fill="rgba(255,255,255,0.02)" stroke={C.panelEdge} strokeWidth={2} />
            <T x={30} y={34} size={26} color={C.dim} ls="0.12em">
              WINSTA0 · THE PHYSICAL SCREEN, KEYBOARD AND MOUSE
            </T>
            {tiles.map((tl, i) => (
              <g key={tl.label}>
                <rect x={tl.x} y={80} width={480} height={300} rx={14} fill={C.panel} stroke={C.panelEdge} strokeWidth={2} />
                <T x={tl.x + 240} y={128} size={28} anchor="middle" weight={700}>
                  {tl.label}
                </T>
                <T x={tl.x + 240} y={162} size={26} anchor="middle" color={C.dim}>
                  {`DESKTOP${tl.sub ? " · " + tl.sub : ""}`}
                </T>
                {i === 0 ? (
                  <g>
                    <rect x={tl.x + 40} y={196} width={180} height={130} rx={10} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={2} />
                    <rect x={tl.x + 250} y={206} width={190} height={140} rx={10} fill="rgba(251,113,133,0.08)" stroke={C.red} strokeWidth={2} strokeDasharray="8 6" />
                    <T x={tl.x + 345} y={286} size={26} anchor="middle" color={C.red}>
                      FAKE
                    </T>
                  </g>
                ) : null}
                {i === 1 ? (
                  <g transform={`translate(${tl.x + 240} ${266 + lockBob})`}>
                    <path d="M -30 -10 L -30 -38 A 30 30 0 0 1 30 -38 L 30 -10" stroke={C.green} strokeWidth={8} fill="none" />
                    <rect x={-48} y={-12} width={96} height={76} rx={12} fill={C.green} opacity={0.85} />
                  </g>
                ) : null}
                {i === 2 ? (
                  <circle cx={tl.x + 240 + Math.sin(frame / 20) * 120} cy={266 + Math.cos(frame / 14) * 40} r={20} fill={C.violet} opacity={0.6} />
                ) : null}
              </g>
            ))}
            {/* what is visible now */}
            <rect x={fx - 8} y={72} width={496} height={316} rx={18} fill="none" stroke={C.cyan} strokeWidth={5} />
            <rect x={fx + 150} y={56} width={180} height={36} rx={18} fill={C.cyan} />
            <T x={fx + 240} y={84} size={26} anchor="middle" color={C.bg} weight={700}>
              ON SCREEN
            </T>
            <T x={1540} y={34} size={26} anchor="end" color={C.amber} weight={700} opacity={0.15 + 0.85 * flash}>
              CTRL+ALT+DEL PRESSED
            </T>
          </svg>
          <Row gap={30}>
            <div
              style={{
                padding: "18px 34px",
                borderRadius: 14,
                background: "#0B1730",
                border: `1.5px solid ${C.cyan}`,
                fontFamily: F.sans,
                fontSize: 38,
                fontWeight: 600,
                color: C.text,
                boxShadow: `0 0 ${30 * flash}px ${C.amber}88`,
              }}
            >
              Press CTRL + ALT + DELETE to log on
            </div>
            <Lab text="THE OLD PROMPT" color={C.dim} />
          </Row>
          <Tag text="MICROSOFT DOCS · WINLOGON SWITCHES TO ITS OWN DESKTOP ON THE SAS" color={C.cyan} />
        </Wrap>
      );
    }

    /* s12 — the twist: reboot key became the security key */
    case "twist": {
      const rot = frame * 3;
      const bob = Math.sin(frame / 8) * 5;
      const q1 = prog(frame, 0.05 * d, 16);
      const q2 = prog(frame, 0.3 * d, 16);
      const qs = prog(frame, 0.42 * d, 18);
      const card = (
        icon: React.ReactNode,
        year: string,
        title: string,
        l1: string,
        l2: string,
        color: string,
        q: number,
      ) => (
        <Panel w={480} h={430} edge={color} q={q}>
          <div style={{ display: "flex", justifyContent: "center" }}>{icon}</div>
          <div style={{ fontFamily: F.mono, fontSize: 30, color, letterSpacing: "0.12em", marginTop: 10, textAlign: "center" }}>
            {year}
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 42, fontWeight: 800, color: C.text, textAlign: "center", marginTop: 6 }}>
            {title}
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, textAlign: "center", marginTop: 14, lineHeight: 1.35 }}>
            {l1}
            <br />
            {l2}
          </div>
        </Panel>
      );
      return (
        <Wrap gap={36}>
          <Kick text="THE TWIST" />
          <Row gap={36}>
            {card(
              <svg width={120} height={120} viewBox="-60 -60 120 120">
                <g transform={`rotate(${rot})`}>
                  <path d="M 0 -40 A 40 40 0 1 1 -38 -12" stroke={C.amber} strokeWidth={9} fill="none" strokeLinecap="round" />
                  <polygon points="-50,-22 -26,-6 -46,4" fill={C.amber} />
                </g>
              </svg>,
              "1981",
              "The reboot key",
              "It killed the machine,",
              "so no program used it.",
              C.amber,
              q1,
            )}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
              <Chord period={60} w={112} h={104} size={28} />
              <div style={{ fontFamily: F.mono, fontSize: 48, color: C.faint }}>→</div>
            </div>
            {card(
              <svg width={120} height={120} viewBox="-60 -60 120 120">
                <g transform={`translate(0 ${bob})`}>
                  <path d="M -24 -4 L -24 -28 A 24 24 0 0 1 24 -28 L 24 -4" stroke={C.cyan} strokeWidth={8} fill="none" />
                  <rect x={-38} y={-6} width={76} height={58} rx={10} fill={C.cyan} />
                </g>
              </svg>,
              "1993",
              "The security key",
              "Nobody used it,",
              "so Windows could reserve it.",
              C.cyan,
              q2,
            )}
          </Row>
          <div
            style={{
              fontFamily: F.sans,
              fontSize: 46,
              fontWeight: 800,
              color: C.text,
              textAlign: "center",
              opacity: qs,
              transform: `translateY(${(1 - qs) * 16}px)`,
            }}
          >
            The escape hatch became <span style={{ color: C.amber }}>the one door no app could block.</span>
          </div>
          <Tag text="MICROSOFT ENGINEER'S ACCOUNT · L. OSTERMAN, 2005" color={C.violet} />
        </Wrap>
      );
    }

    /* s13 — Gates, 2013: "a mistake" — labelled as an interview statement */
    case "gates": {
      const one = cyc(frame, 50, 8, 30);
      const q = prog(frame, 0.05 * d, 16);
      const q2 = prog(frame, 0.35 * d, 16);
      return (
        <Wrap gap={34}>
          <Kick text="TWENTY YEARS LATER" />
          <Row gap={44} align="stretch">
            <Panel w={900} edge={C.violet} q={q} pad="34px 40px">
              <Lab text="INTERVIEW STATEMENT · NOT A DOCUMENT" color={C.violet} />
              <div style={{ fontFamily: F.sans, fontSize: 80, fontWeight: 800, color: C.text, marginTop: 22, whiteSpace: "nowrap", letterSpacing: "-0.03em" }}>
                “It was a mistake.”
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, letterSpacing: "0.08em", marginTop: 14 }}>
                BILL GATES · HARVARD EVENT · SEPT 2013
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 34, color: C.text, marginTop: 30, lineHeight: 1.35, opacity: q2 }}>
                His account: IBM's keyboard designer would not give them a single button.
              </div>
            </Panel>
            <Panel w={600} q={q} pad="30px 34px">
              <Lab text="WHAT HE SAYS HE WANTED" color={C.cyan} />
              <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
                <KeyCap label="ONE BUTTON" down={one} w={300} h={104} size={30} />
              </div>
              <div style={{ marginTop: 34 }}>
                <Lab text="WHAT SHIPPED" color={C.amber} />
              </div>
              <div style={{ marginTop: 18 }}>
                <Chord period={66} w={130} h={104} size={28} />
              </div>
            </Panel>
          </Row>
          <Tag text="REPORTED BY CBS, PBS AND THE REGISTER · SEPT 2013" color={C.faint} />
        </Wrap>
      );
    }

    /* s14 — what it means for you today */
    case "today": {
      const period = 150;
      const active = Math.floor((frame % period) / 50);
      const sel = Math.floor(frame / 24) % 5;
      const opts = ["Lock", "Switch user", "Sign out", "Change a password", "Task Manager"];
      const card = (i: number, head: React.ReactNode, body: React.ReactNode) => {
        const on = active === i;
        return (
          <div
            style={{
              width: 490,
              height: 470,
              borderRadius: 20,
              background: C.panel,
              border: `2px solid ${on ? C.cyan : C.panelEdge}`,
              boxShadow: on ? `0 0 36px ${C.cyan}33` : "none",
              padding: "24px 28px",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 26, color: on ? C.cyan : C.dim, letterSpacing: "0.08em", textAlign: "center", lineHeight: 1.4, minHeight: 74 }}>
              {head}
            </div>
            {body}
          </div>
        );
      };
      return (
        <Wrap gap={30}>
          <Kick text="WINDOWS 10 AND 11, TODAY" />
          <Row gap={22}>
            {card(
              0,
              <>1 · A SIGN-IN BOX<br />YOU DID NOT EXPECT</>,
              <svg viewBox="0 0 420 330" width={420} height={330}>
                <SignIn x={20} y={10} w={380} h={310} dots={Math.floor(frame / 8) % 7} fake pulse={frame} caret={false} />
              </svg>,
            )}
            <div style={{ fontFamily: F.mono, fontSize: 48, color: C.faint }}>→</div>
            {card(
              1,
              <>2 · THEN PRESS<br />CTRL + ALT + DEL</>,
              <div style={{ marginTop: 70 }}>
                <Chord period={50} w={118} h={110} size={28} />
              </div>,
            )}
            <div style={{ fontFamily: F.mono, fontSize: 48, color: C.faint }}>→</div>
            {card(
              2,
              <>3 · THE REAL SECURE<br />SCREEN TAKES OVER</>,
              <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%" }}>
                {opts.map((o, i) => (
                  <div
                    key={o}
                    style={{
                      fontFamily: F.sans,
                      fontSize: 32,
                      color: C.text,
                      padding: "8px 16px",
                      borderRadius: 8,
                      background: i === sel ? "rgba(34,211,238,0.16)" : "transparent",
                    }}
                  >
                    {o}
                  </div>
                ))}
              </div>,
            )}
          </Row>
          <Note color={C.text} at={0.3 * d}>
            THE FAKE STAYS BEHIND ON THE APPLICATION DESKTOP. IT CANNOT FOLLOW YOU.
          </Note>
          <Tag text="MICROSOFT DOCS · CTRL+ALT+DEL GIVES A TRUSTED PATH FOR YOUR PASSWORD" color={C.cyan} />
        </Wrap>
      );
    }

    /* s15 — the close */
    case "end": {
      const W = 1400;
      const H = 140;
      const xs = [240, 700, 1160];
      const labels = ["1981 · BIOS SHORTCUT", "1993 · SECURE ATTENTION", "TODAY · TRUSTED PATH"];
      const t = (frame % 120) / 120;
      return (
        <Wrap gap={30}>
          <Kick text="WHAT CTRL+ALT+DEL ACTUALLY IS" />
          <Statement lines={props.lines ?? []} accent={1} size={84} />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <line x1={xs[0]} y1={40} x2={xs[2]} y2={40} stroke={C.panelEdge} strokeWidth={3} />
            {xs.map((x, i) => (
              <g key={x}>
                <circle cx={x} cy={40} r={13} fill={[C.amber, C.cyan, C.green][i]} />
                <T x={x} y={100} size={28} anchor="middle" color={C.text}>
                  {labels[i]}
                </T>
              </g>
            ))}
            <circle cx={xs[0] + (xs[2] - xs[0]) * t} cy={40} r={8} fill={C.text} />
          </svg>
          <Note at={0.4 * d}>
            SOURCES: IBM PC HISTORY · MICROSOFT LEARN · OSTERMAN 2005 · GATES 2013
          </Note>
        </Wrap>
      );
    }

    default:
      return (
        <Wrap>
          <Statement lines={props.lines ?? []} />
        </Wrap>
      );
  }
};
