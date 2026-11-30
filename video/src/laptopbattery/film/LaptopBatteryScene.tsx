import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground } from "../../kit/film";
import { CLAMP, lin, ph, prog, rnd } from "../../kit/core";

/* Laptop battery film. One scene kind per narration line, in order.
 *
 * Every number on screen carries its source next to it:
 *   APPLE SPEC            support.apple.com/en-us/102888 (cycle count / 80%)
 *   STUDY FIGURE          Keil et al., J. Electrochem. Soc. 163 (2016) A1872
 *   ORIGIN                Peled, J. Electrochem. Soc. 126 (1979) 2047
 *   BATTERY UNIVERSITY    BU-808, Table 3 — an ESTIMATE, secondary source
 *   VENDOR DOCS           Apple 102338, ASUS FAQ 1032726, Lenovo user guide,
 *                         Dell SLN85590
 * Anything drawn without a source is labelled ILLUSTRATIVE or SCHEMATIC. */

type Kind =
  | "hook"
  | "spec"
  | "clocks"
  | "shuttle"
  | "full"
  | "sei"
  | "inventory"
  | "heat"
  | "study"
  | "table"
  | "desk"
  | "makers"
  | "helps"
  | "end";

export interface LaptopBatterySceneProps {
  kind: Kind;
  lines?: string[];
}

const LI = C.amber; // lithium ions
const CRUST = C.pink; // the SEI
const W = 1600; // every diagram canvas is this wide

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const p = frame / d;
  const zoom = 1.0 + p * 0.04;
  const driftY = (p - 0.5) * -20;
  const driftX = Math.sin(p * Math.PI * 2) * 12;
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
          gap: 22,
          padding: `34px ${FILM.pad}px 150px`,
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
  const frame = useCurrentFrame();
  return (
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
      {text}
    </div>
  );
};

const Note: React.FC<{ children: React.ReactNode; color?: string; at?: number }> = ({
  children,
  color = C.faint,
  at = 0,
}) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 26,
        letterSpacing: "0.06em",
        color,
        opacity: ph(frame, d, at, at + 0.06),
        textAlign: "center",
        lineHeight: 1.4,
        maxWidth: 1640,
      }}
    >
      {children}
    </div>
  );
};

/** Headline that is legible from its first frames: s01 must open mid-claim,
 *  not on a blank frame waiting for a spring. */
const Headline: React.FC<{ lines: string[]; size?: number; accent?: number }> = ({
  lines,
  size = 76,
  accent = 1,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      {lines.map((line, i) => {
        const q = interpolate(frame, [i * 6, i * 6 + 12], [0.35, 1], CLAMP);
        return (
          <div
            key={line}
            style={{
              fontFamily: F.sans,
              fontWeight: 800,
              fontSize: size,
              lineHeight: 1.08,
              letterSpacing: "-0.04em",
              color: i === accent ? C.cyan : C.text,
              opacity: q,
              transform: `translateY(${(1 - q) * 18}px)`,
              whiteSpace: "nowrap",
            }}
          >
            {line}
          </div>
        );
      })}
    </div>
  );
};

/* SVG text with the film's defaults: mono, 26px floor. */
const Tx: React.FC<{
  x: number;
  y: number;
  s?: number;
  c?: string;
  a?: "start" | "middle" | "end";
  w?: number;
  sans?: boolean;
  ls?: string;
  o?: number;
  children: React.ReactNode;
}> = ({ x, y, s = 26, c = C.text, a = "start", w = 400, sans = false, ls, o = 1, children }) => (
  <text
    x={x}
    y={y}
    fill={c}
    fontSize={s}
    textAnchor={a}
    fontWeight={w}
    fontFamily={sans ? F.sans : F.mono}
    letterSpacing={ls ?? (sans ? "-0.01em" : "0.06em")}
    opacity={o}
  >
    {children}
  </text>
);

/* ---------------------------------------------------------------- drawing -- */

const Laptop: React.FC<{ x: number; y: number; w: number; children?: React.ReactNode }> = ({
  x,
  y,
  w,
  children,
}) => {
  const h = w * 0.6;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={18} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={4} />
      <rect x={x + 16} y={y + 16} width={w - 32} height={h - 32} rx={8} fill="rgba(34,211,238,0.05)" />
      <path
        d={`M ${x - 40} ${y + h + 6} L ${x + w + 40} ${y + h + 6} L ${x + w + 18} ${y + h + 34} L ${x - 18} ${y + h + 34} Z`}
        fill="#161925"
        stroke={C.panelEdge}
        strokeWidth={3}
      />
      {children}
    </g>
  );
};

/** Horizontal battery glyph. */
const Batt: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  level: number;
  color: string;
  edge?: string;
}> = ({ x, y, w, h, level, color, edge = C.dim }) => {
  const inset = Math.max(5, h * 0.12);
  const lv = Math.max(0, Math.min(1, level));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={h * 0.2} fill="#0B0D14" stroke={edge} strokeWidth={3} />
      <rect x={x + w + 3} y={y + h * 0.3} width={Math.max(8, w * 0.035)} height={h * 0.4} rx={3} fill={edge} />
      <rect
        x={x + inset}
        y={y + inset}
        width={(w - inset * 2) * lv}
        height={h - inset * 2}
        rx={h * 0.12}
        fill={color}
        opacity={0.9}
      />
    </g>
  );
};

const Bolt: React.FC<{ cx: number; cy: number; s: number; color?: string; o?: number }> = ({
  cx,
  cy,
  s,
  color = C.bg,
  o = 1,
}) => (
  <path
    d={`M ${cx + s * 0.15} ${cy - s} L ${cx - s * 0.55} ${cy + s * 0.12} L ${cx - s * 0.02} ${cy + s * 0.12} L ${cx - s * 0.15} ${cy + s} L ${cx + s * 0.55} ${cy - s * 0.12} L ${cx + s * 0.02} ${cy - s * 0.12} Z`}
    fill={color}
    opacity={o}
  />
);

/** A clock face. Angle in degrees, 0 = twelve o'clock. */
const Dial: React.FC<{
  cx: number;
  cy: number;
  r: number;
  angle: number;
  color: string;
  trail?: number;
}> = ({ cx, cy, r, angle, color, trail = 0 }) => {
  const pt = (a: number, rr: number) => {
    const t = (a * Math.PI) / 180;
    return { x: cx + rr * Math.sin(t), y: cy - rr * Math.cos(t) };
  };
  const tip = pt(angle, r * 0.82);
  const tail = Math.max(0, Math.min(330, trail));
  const from = pt(angle - tail, r * 0.9);
  const to = pt(angle, r * 0.9);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#0B0D14" stroke={color} strokeWidth={4} opacity={0.95} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = pt(i * 30, r * 0.92);
        const b = pt(i * 30, r * 0.8);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.dim} strokeWidth={i % 3 === 0 ? 5 : 2} />;
      })}
      {tail > 2 ? (
        <path
          d={`M ${from.x} ${from.y} A ${r * 0.9} ${r * 0.9} 0 ${tail > 180 ? 1 : 0} 1 ${to.x} ${to.y}`}
          fill="none"
          stroke={color}
          strokeWidth={10}
          opacity={0.22}
          strokeLinecap="round"
        />
      ) : null}
      <line x1={cx} y1={cy} x2={tip.x} y2={tip.y} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={12} fill={color} />
    </g>
  );
};

/** A two-bead electrolyte molecule. `split` 0..1 pulls the beads apart. */
const Molecule: React.FC<{ x: number; y: number; split?: number; o?: number; color?: string }> = ({
  x,
  y,
  split = 0,
  o = 1,
  color = C.violet,
}) => {
  const gap = 11 + split * 34;
  return (
    <g opacity={o}>
      {split < 0.05 ? (
        <line x1={x - gap} y1={y} x2={x + gap} y2={y} stroke={color} strokeWidth={4} opacity={0.7} />
      ) : null}
      <circle cx={x - gap} cy={y - split * 14} r={10} fill={color} opacity={0.85} />
      <circle cx={x + gap} cy={y + split * 14} r={8} fill={color} opacity={0.65} />
    </g>
  );
};

/** Bumpy crust band whose top edge sits `thick` above `base`. */
const Crust: React.FC<{ x0: number; x1: number; base: number; thick: number; seed?: number }> = ({
  x0,
  x1,
  base,
  thick,
  seed = 1,
}) => {
  if (thick <= 0.5) return null;
  const n = 28;
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const bump = (rnd(seed * 31 + i * 1.7) - 0.5) * Math.min(14, thick * 0.45);
    pts.push(`${x.toFixed(1)} ${(base - thick + bump).toFixed(1)}`);
  }
  return (
    <path
      d={`M ${x0} ${base} L ${pts.join(" L ")} L ${x1} ${base} Z`}
      fill="rgba(244,114,182,0.32)"
      stroke={CRUST}
      strokeWidth={2.5}
    />
  );
};

const tri = (u: number) => {
  const v = u - Math.floor(u);
  return v < 0.5 ? v * 2 : 2 - v * 2;
};

const smooth = (t: number) => t * t * (3 - 2 * t);

/* ------------------------------------------------------------------ scene -- */

export const LaptopBatteryScene: React.FC<LaptopBatterySceneProps> = (p) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);

  switch (p.kind) {
    /* s01 — the belief, and the break, in the first frame. */
    case "hook": {
      const days = Math.round(lin(frame, d, 0, 1) * 365);
      const health = 1 - 0.1 * lin(frame, d, 0.05, 1);
      const pulse = 0.55 + 0.45 * Math.sin(frame / 6);
      const H = 420;
      return (
        <Wrap>
          <Kick text="LAPTOP BATTERIES · WHAT ACTUALLY AGES THEM" />
          <Headline lines={p.lines ?? []} size={78} accent={1} />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <Laptop x={110} y={30} w={520}>
              <Batt x={230} y={110} w={250} h={110} level={1} color={C.green} />
              <Bolt cx={355} cy={165} s={36} o={0.5 + 0.5 * pulse} />
              <Tx x={370} y={290} s={40} w={700} a="middle" c={C.text}>
                100%
              </Tx>
            </Laptop>
            {/* cable to the wall, with current flowing along it */}
            <path d="M 650 372 C 700 372, 700 300, 740 300" fill="none" stroke={C.panelEdge} strokeWidth={6} />
            <rect x={738} y={278} width={34} height={44} rx={6} fill="#161925" stroke={C.dim} strokeWidth={3} />
            {Array.from({ length: 4 }, (_, i) => {
              const u = (frame / 40 + i / 4) % 1;
              const t = 1 - u;
              const x = (1 - t) ** 3 * 650 + 3 * (1 - t) ** 2 * t * 700 + 3 * (1 - t) * t * t * 700 + t ** 3 * 740;
              const y = (1 - t) ** 3 * 372 + 3 * (1 - t) ** 2 * t * 372 + 3 * (1 - t) * t * t * 300 + t ** 3 * 300;
              return <circle key={i} cx={x} cy={y} r={5} fill={C.amber} opacity={0.8} />;
            })}
            <Tx x={370} y={415} s={26} a="middle" c={C.dim}>
              PLUGGED IN · ALWAYS FULL
            </Tx>

            {/* counters */}
            <Tx x={860} y={70} c={C.dim}>
              CHARGE CYCLES USED
            </Tx>
            <Tx x={1560} y={78} s={64} w={700} a="end" c={C.text}>
              0
            </Tx>
            <line x1={860} y1={110} x2={1560} y2={110} stroke={C.panelEdge} strokeWidth={2} />
            <Tx x={860} y={190} c={C.dim}>
              DAYS ON THE CHARGER
            </Tx>
            <Tx x={1560} y={198} s={64} w={700} a="end" c={C.amber}>
              {days}
            </Tx>
            <line x1={860} y1={230} x2={1560} y2={230} stroke={C.panelEdge} strokeWidth={2} />
            <Tx x={860} y={300} c={C.dim}>
              BATTERY HEALTH
            </Tx>
            <Tx x={1560} y={300} a="end" c={C.faint}>
              ILLUSTRATIVE
            </Tx>
            <rect x={860} y={325} width={700} height={34} rx={8} fill="rgba(255,255,255,0.06)" />
            <rect x={860} y={325} width={700 * health} height={34} rx={8} fill={C.red} opacity={0.75} />
            <Tx x={860} y={405} c={C.red}>
              STILL FADING
            </Tx>
          </svg>
        </Wrap>
      );
    }

    /* s02 — the spec that makes the belief reasonable. */
    case "spec": {
      const H = 690;
      const cx0 = 720;
      const cx1 = 1560;
      const yOf = (cap: number) => 70 + ((100 - cap) / 30) * 330;
      const t = lin(frame, d, 0.06, 0.92);
      const cyc = Math.round(t * 1000);
      const dotX = cx0 + t * (cx1 - cx0);
      const dotY = yOf(100 - 20 * t);
      const day1 = lin(frame, d, 0.3, 0.5);
      const day2 = lin(frame, d, 0.52, 0.72);
      const done = ph(frame, d, 0.72, 0.78);
      return (
        <Wrap>
          <Kick text="THE BELIEF HAS A REAL BASIS" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* the spec */}
            <Tx x={20} y={190} s={160} w={700} c={C.green} ls="-0.03em">
              80%
            </Tx>
            <Tx x={24} y={250} s={30} c={C.text}>
              OF ORIGINAL CAPACITY
            </Tx>
            <Tx x={24} y={292} s={30} c={C.text}>
              AT 1,000 CHARGE CYCLES
            </Tx>
            <rect x={20} y={322} width={500} height={50} rx={10} fill="rgba(251,191,36,0.1)" stroke={C.amber} strokeWidth={2} />
            <Tx x={40} y={356} c={C.amber}>
              APPLE SPEC · MAC LAPTOPS
            </Tx>
            <Tx x={24} y={412} c={C.faint}>
              CYCLE LIMIT VARIES BY MODEL
            </Tx>

            {/* the chart: only the endpoints are the spec */}
            {[100, 90, 80].map((v) => (
              <g key={v}>
                <line x1={cx0} y1={yOf(v)} x2={cx1} y2={yOf(v)} stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} />
                <Tx x={cx0 - 14} y={yOf(v) + 9} a="end" c={C.faint}>
                  {`${v}%`}
                </Tx>
              </g>
            ))}
            {[0, 250, 500, 750, 1000].map((c) => (
              <Tx key={c} x={cx0 + (c / 1000) * (cx1 - cx0)} y={yOf(70) + 38} a="middle" c={C.faint}>
                {c.toLocaleString("en-US")}
              </Tx>
            ))}
            <line x1={cx0} y1={yOf(70)} x2={cx1} y2={yOf(70)} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
            <line
              x1={cx0}
              y1={yOf(100)}
              x2={cx1}
              y2={yOf(80)}
              stroke={C.green}
              strokeWidth={3}
              strokeDasharray="10 10"
              opacity={0.5}
            />
            <line x1={cx0} y1={yOf(100)} x2={dotX} y2={dotY} stroke={C.green} strokeWidth={5} />
            <circle cx={cx0} cy={yOf(100)} r={10} fill={C.green} />
            <circle cx={cx1} cy={yOf(80)} r={12} fill="none" stroke={C.green} strokeWidth={4} />
            <circle cx={dotX} cy={dotY} r={14 + 3 * Math.sin(frame / 5)} fill={C.green} opacity={0.25} />
            <circle cx={dotX} cy={dotY} r={9} fill={C.green} />
            <Tx x={Math.min(dotX, 1460)} y={dotY + 60} a="middle" c={C.text} w={700}>
              {`CYCLE ${cyc.toLocaleString("en-US")}`}
            </Tx>
            <Tx x={(cx0 + cx1) / 2} y={yOf(70) + 78} a="middle" c={C.dim}>
              CHARGE CYCLES
            </Tx>
            <Tx x={(cx0 + cx1) / 2} y={yOf(70) + 116} a="middle" c={C.faint}>
              ENDPOINTS ARE THE SPEC · THE LINE IS DRAWN
            </Tx>

            {/* what one cycle is */}
            <Tx x={20} y={640} s={34} w={700} sans c={C.text}>
              One cycle
            </Tx>
            <Tx x={210} y={638} s={34} c={C.dim}>
              =
            </Tx>
            <Batt x={260} y={605} w={330} h={56} level={0.5 * day1} color={C.amber} />
            <Tx x={425} y={588} a="middle" c={C.dim}>
              DAY 1 · USE 50%
            </Tx>
            <Tx x={636} y={642} s={40} a="middle" c={C.dim}>
              +
            </Tx>
            <Batt x={680} y={605} w={330} h={56} level={0.5 * day2} color={C.amber} />
            <Tx x={845} y={588} a="middle" c={C.dim}>
              DAY 2 · USE 50%
            </Tx>
            <Tx x={1070} y={642} s={40} a="middle" c={C.dim}>
              =
            </Tx>
            <Tx x={1110} y={644} s={38} w={700} sans c={C.green} o={0.3 + 0.7 * done}>
              1 full cycle
            </Tx>
          </svg>
        </Wrap>
      );
    }

    /* s03 — two clocks. */
    case "clocks": {
      const H = 640;
      const slow = 6 * lin(frame, d, 0, 1);
      const fast = (frame * 2.4) % 360;
      const dayN = 1 + Math.floor(frame / 3);
      return (
        <Wrap>
          <Kick text="A LITHIUM-ION CELL HAS TWO CLOCKS" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <Tx x={420} y={40} a="middle" c={C.violet} w={700}>
              CYCLE AGING
            </Tx>
            <Dial cx={420} cy={270} r={190} angle={slow} color={C.violet} trail={slow} />
            <rect x={350} y={340} width={140} height={56} rx={14} fill={C.panel} stroke={C.violet} strokeWidth={2} />
            <Tx x={420} y={380} s={36} a="middle" w={700} c={C.text}>
              ≈ 0
            </Tx>
            <Tx x={420} y={520} s={40} a="middle" w={800} sans c={C.text}>
              Counts use
            </Tx>
            <Tx x={420} y={566} a="middle" c={C.dim}>
              ONE TICK PER FULL CYCLE
            </Tx>
            <Tx x={420} y={612} a="middle" c={C.amber}>
              DESK LAPTOP: ALMOST NONE
            </Tx>

            <Tx x={1180} y={40} a="middle" c={C.red} w={700}>
              CALENDAR AGING
            </Tx>
            <Dial cx={1180} cy={270} r={190} angle={fast} color={C.red} trail={70} />
            <rect x={1075} y={340} width={210} height={56} rx={14} fill={C.panel} stroke={C.red} strokeWidth={2} />
            <Tx x={1180} y={380} s={32} a="middle" w={700} c={C.text}>
              {`DAY ${dayN}`}
            </Tx>
            <Tx x={1180} y={520} s={40} a="middle" w={800} sans c={C.text}>
              Counts time
            </Tx>
            <Tx x={1180} y={566} a="middle" c={C.dim}>
              PLUGGED IN, OFF, OR IN A DRAWER
            </Tx>
            <Tx x={1180} y={612} a="middle" c={C.red}>
              KEEPS RUNNING EVEN ON A SHELF
            </Tx>
            <line x1={800} y1={80} x2={800} y2={600} stroke={C.panelEdge} strokeWidth={2} strokeDasharray="6 10" />
          </svg>
        </Wrap>
      );
    }

    /* s04 — the shuttle. */
    case "shuttle": {
      const H = 600;
      const N = 16;
      const period = Math.max(60, d * 0.5);
      const s = (frame / period + 0.3) % 1;
      const charging = s < 0.5;
      const c = charging ? s / 0.5 : 1 - (s - 0.5) / 0.5;
      const inAnode = Array.from({ length: N }, (_, i) => Math.max(0, Math.min(1, c * 1.5 - (i / N) * 0.5)));
      const count = inAnode.filter((v) => smooth(v) > 0.9).length;
      return (
        <Wrap>
          <Kick text="INSIDE A LITHIUM-ION CELL" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* legend + direction */}
            <circle cx={140} cy={32} r={12} fill={LI} />
            <Tx x={166} y={41} c={C.text}>
              LITHIUM ION
            </Tx>
            <Tx x={800} y={42} s={32} w={700} a="middle" c={LI}>
              {charging ? "CHARGING  →" : "←  DISCHARGING"}
            </Tx>

            {/* electrolyte */}
            <rect x={520} y={80} width={560} height={380} fill="rgba(167,139,250,0.05)" />
            <Tx x={660} y={450} a="middle" c={C.faint}>
              ELECTROLYTE
            </Tx>
            <line x1={800} y1={80} x2={800} y2={460} stroke={C.dim} strokeWidth={3} strokeDasharray="10 8" />

            {/* cathode: metal-oxide lattice */}
            <rect x={120} y={80} width={400} height={380} rx={16} fill="rgba(167,139,250,0.08)" stroke={C.violet} strokeWidth={3} />
            {Array.from({ length: 5 * 8 }, (_, k) => (
              <circle key={k} cx={150 + (k % 8) * 48} cy={105 + Math.floor(k / 8) * 85} r={7} fill={C.violet} opacity={0.35} />
            ))}
            {/* anode: graphite layers */}
            <rect x={1080} y={80} width={400} height={380} rx={16} fill="rgba(34,211,238,0.05)" stroke={C.cyan} strokeWidth={3} />
            {Array.from({ length: 8 }, (_, k) => (
              <line key={k} x1={1100} y1={100 + k * 45} x2={1460} y2={100 + k * 45} stroke={C.cyan} strokeWidth={4} opacity={0.55} />
            ))}

            {/* the ions */}
            {inAnode.map((v, i) => {
              const col = i % 4;
              const row = Math.floor(i / 4);
              const hx = 175 + col * 95;
              const hy = 140 + row * 90;
              const ax = 1135 + col * 95;
              const ay = 122.5 + row * 90;
              const e = smooth(v);
              const x = hx + (ax - hx) * e;
              const y = hy + (ay - hy) * e + Math.sin(e * Math.PI) * 36 * (row === 2 ? 1 : -1);
              return <circle key={i} cx={x} cy={y} r={13} fill={LI} opacity={0.95} />;
            })}

            <Tx x={320} y={505} s={34} w={800} a="middle" sans c={C.violet}>
              Cathode
            </Tx>
            <Tx x={320} y={543} a="middle" c={C.dim}>
              METAL OXIDE
            </Tx>
            <Tx x={800} y={505} a="middle" c={C.faint}>
              SEPARATOR
            </Tx>
            <Tx x={1280} y={505} s={34} w={800} a="middle" sans c={C.cyan}>
              Anode
            </Tx>
            <Tx x={1280} y={543} a="middle" c={C.dim}>
              LAYERS OF GRAPHITE
            </Tx>
            <Tx x={800} y={592} a="middle" c={C.text}>
              {`IONS IN THE GRAPHITE: ${String(count).padStart(2, " ")} / ${N}`}
            </Tx>
          </svg>
          <Note at={0.12} color={C.amber}>
            CAPACITY = HOW MANY LITHIUM IONS ARE STILL FREE TO MAKE THE TRIP
          </Note>
        </Wrap>
      );
    }

    /* s05 — full charge: crowded graphite, low voltage, electrolyte breaks. */
    case "full": {
      const H = 620;
      const f = ph(frame, d, 0.02, 0.4);
      const gaps = 8;
      const cols = 11;
      const slots = gaps * cols;
      const markerY = 110 + f * 360 + Math.sin(frame / 9) * 3 * f;
      return (
        <Wrap>
          <Kick text="AT FULL CHARGE" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <Tx x={380} y={50} a="middle" c={C.violet}>
              LIQUID ELECTROLYTE
            </Tx>
            <Tx x={925} y={50} a="middle" c={C.cyan}>
              GRAPHITE, CROWDED WITH LITHIUM
            </Tx>

            {/* graphite */}
            <rect x={650} y={80} width={550} height={450} fill="rgba(34,211,238,0.04)" />
            {Array.from({ length: gaps + 1 }, (_, k) => (
              <line key={k} x1={660} y1={90 + k * 55} x2={1190} y2={90 + k * 55} stroke={C.cyan} strokeWidth={4} opacity={0.55} />
            ))}
            {Array.from({ length: slots }, (_, j) => {
              const g = Math.floor(j / cols);
              const k = j % cols;
              const order = rnd(j * 2.3 + 4);
              const on = order < f * 1.02;
              if (!on) return null;
              const jig = Math.sin(frame / 7 + j) * 1.6;
              return <circle key={j} cx={690 + k * 47 + jig} cy={117.5 + g * 55} r={10} fill={LI} opacity={0.9} />;
            })}
            <line x1={650} y1={80} x2={650} y2={530} stroke={C.cyan} strokeWidth={5} />

            {/* electrolyte molecules drifting in and breaking at the surface */}
            {Array.from({ length: 8 }, (_, i) => {
              const L = 120 + rnd(i * 5.1) * 60;
              const u = ((frame + rnd(i * 3.7) * L) % L) / L;
              const y = 120 + i * 54 + Math.sin(frame / 15 + i) * 6;
              if (u < 0.8) {
                return <Molecule key={i} x={150 + (u / 0.8) * 465} y={y} />;
              }
              const k = (u - 0.8) / 0.2;
              return (
                <g key={i}>
                  <circle cx={628} cy={y} r={10 + k * 26} fill={C.red} opacity={(1 - k) * 0.5} />
                  <Molecule x={615 - k * 30} y={y} split={k} o={1 - k * 0.8} color={C.red} />
                </g>
              );
            })}
            <Tx x={640} y={590} a="middle" c={C.amber}>
              IT BREAKS DOWN WHERE IT TOUCHES THE GRAPHITE
            </Tx>

            {/* anode voltage gauge */}
            <Tx x={1420} y={50} a="middle" c={C.dim}>
              ANODE VOLTAGE
            </Tx>
            <rect x={1390} y={90} width={60} height={400} rx={12} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={3} />
            <rect x={1396} y={markerY} width={48} height={Math.max(0, 484 - markerY)} rx={8} fill={C.cyan} opacity={0.35} />
            <path d={`M 1366 ${markerY} L 1386 ${markerY - 12} L 1386 ${markerY + 12} Z`} fill={C.text} />
            <line x1={1380} y1={490} x2={1460} y2={490} stroke={C.red} strokeWidth={4} />
            <Tx x={1420} y={532} a="middle" c={C.red}>
              LITHIUM METAL
            </Tx>
            <Tx x={1420} y={570} a="middle" c={C.faint}>
              NEARLY HERE
            </Tx>
          </svg>
          <Note at={0.3} color={C.dim}>
            THE ELECTROLYTE IS NOT STABLE AT THE GRAPHITE'S LOW VOLTAGE
          </Note>
        </Wrap>
      );
    }

    /* s06 — the crust, and the origin of the idea. */
    case "sei": {
      const H = 620;
      const base = 440;
      const thick = 8 + 40 * ph(frame, d, 0.04, 0.45) + 12 * lin(frame, d, 0.45, 1);
      const top = base - thick;
      return (
        <Wrap>
          <Kick text="THE CRUST · AND WHO NAMED IT" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <Tx x={70} y={44} c={C.green}>
              BLOCKS MOST FURTHER REACTION
            </Tx>
            <Tx x={990} y={44} a="end" c={C.red}>
              BUT NOT ALL
            </Tx>

            {/* falling molecules: most bounce, every fourth gets through */}
            {Array.from({ length: 9 }, (_, i) => {
              const L = 110 + rnd(i * 2.9) * 50;
              const u = ((frame + rnd(i * 6.1) * L) % L) / L;
              const x = 120 + i * 100;
              const passes = i % 4 === 1;
              if (u < 0.6) {
                const y = 90 + (u / 0.6) * (top - 18 - 90);
                return <Molecule key={i} x={x} y={y} />;
              }
              const k = (u - 0.6) / 0.4;
              if (passes) {
                return (
                  <g key={i}>
                    <circle cx={x} cy={base - 4} r={8 + k * 30} fill={C.red} opacity={(1 - k) * 0.45} />
                    <Molecule x={x} y={top - 18 + k * (thick + 10)} split={k} o={1 - k * 0.7} color={C.red} />
                  </g>
                );
              }
              return <Molecule key={i} x={x + k * 20} y={top - 18 - k * 120} o={1 - k} />;
            })}

            <Crust x0={70} x1={990} base={base} thick={thick} seed={3} />
            <rect x={70} y={base} width={920} height={110} fill="rgba(34,211,238,0.05)" />
            {[460, 520].map((y) => (
              <line key={y} x1={70} y1={y} x2={990} y2={y} stroke={C.cyan} strokeWidth={4} opacity={0.5} />
            ))}
            <line x1={70} y1={base} x2={990} y2={base} stroke={C.cyan} strokeWidth={5} />
            <Tx x={90} y={500} c={C.cyan}>
              GRAPHITE
            </Tx>
            <Tx x={530} y={604} a="middle" c={CRUST} w={700}>
              SOLID ELECTROLYTE INTERPHASE · SEI
            </Tx>

            {/* origin card */}
            <rect x={1070} y={70} width={510} height={500} rx={20} fill={C.panel} stroke={C.amber} strokeWidth={2} />
            <Tx x={1110} y={130} c={C.amber} ls="0.22em">
              ORIGIN
            </Tx>
            <Tx x={1104} y={270} s={130} w={700} c={C.text} ls="-0.02em">
              1979
            </Tx>
            <Tx x={1110} y={340} s={40} w={800} sans c={C.text}>
              Emanuel Peled
            </Tx>
            <Tx x={1110} y={400} c={C.dim}>
              NAMED THE SEI MODEL
            </Tx>
            <Tx x={1110} y={470} c={C.dim}>
              J. ELECTROCHEM. SOC.
            </Tx>
            <Tx x={1110} y={508} c={C.dim}>
              VOL. 126, P. 2047
            </Tx>
          </svg>
        </Wrap>
      );
    }

    /* s07 — loss of lithium inventory. */
    case "inventory": {
      const H = 600;
      const N = 24;
      const trappedIdx = [3, 9, 14, 20, 6, 17, 11];
      const thick = 14 + 26 * lin(frame, d, 0.05, 1);
      const crustR = 1330;
      let trapped = 0;
      const ions = Array.from({ length: N }, (_, i) => {
        const order = trappedIdx.indexOf(i);
        const tAt = order >= 0 ? (0.12 + order * 0.1) * d : Infinity;
        const row = i % 6;
        const y0 = 90 + row * 42;
        const ph0 = rnd(i * 4.3 + 2);
        const u = tri(frame / Math.max(60, d * 0.32) + ph0);
        const xFree = 290 + u * (crustR - thick - 30 - 290);
        if (frame >= tAt) {
          trapped++;
          const k = Math.min(1, (frame - tAt) / 18);
          const tx = crustR - thick / 2;
          const ty = 92 + order * 34;
          return { x: xFree + (tx - xFree) * k, y: y0 + (ty - y0) * k, locked: k >= 1, k };
        }
        return { x: xFree, y: y0, locked: false, k: 0 };
      });
      const free = N - trapped;
      return (
        <Wrap>
          <Kick text="LOSS OF LITHIUM INVENTORY" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <rect x={80} y={60} width={190} height={260} rx={14} fill="rgba(167,139,250,0.08)" stroke={C.violet} strokeWidth={3} />
            <Tx x={175} y={200} a="middle" c={C.violet}>
              CATHODE
            </Tx>
            <rect x={crustR} y={60} width={190} height={260} rx={14} fill="rgba(34,211,238,0.06)" stroke={C.cyan} strokeWidth={3} />
            <Tx x={crustR + 95} y={200} a="middle" c={C.cyan}>
              ANODE
            </Tx>
            <rect x={crustR - thick} y={60} width={thick} height={260} fill="rgba(244,114,182,0.32)" stroke={CRUST} strokeWidth={2.5} />
            <Tx x={crustR - thick / 2} y={350} a="middle" c={CRUST}>
              CRUST
            </Tx>
            {ions.map((o, i) => (
              <circle
                key={i}
                cx={o.x}
                cy={o.y}
                r={o.locked ? 9 : 12}
                fill={o.k > 0 ? CRUST : LI}
                opacity={o.locked ? 0.75 : 0.95}
              />
            ))}

            <Tx x={80} y={420} c={C.dim}>
              LITHIUM STILL FREE TO MOVE
            </Tx>
            <Tx x={80} y={498} s={72} w={700} c={C.green}>
              {`${free} / ${N}`}
            </Tx>
            <rect x={80} y={520} width={700} height={30} rx={8} fill="rgba(255,255,255,0.06)" />
            <rect x={80} y={520} width={(700 * free) / N} height={30} rx={8} fill={C.green} opacity={0.8} />
            <Tx x={80} y={590} c={C.faint}>
              ILLUSTRATIVE COUNT
            </Tx>

            <Tx x={900} y={420} c={CRUST}>
              LOCKED IN THE CRUST
            </Tx>
            <Tx x={900} y={498} s={72} w={700} c={CRUST}>
              {`${trapped}`}
            </Tx>
            <Tx x={900} y={548} c={C.dim}>
              WILL NEVER CARRY CHARGE AGAIN
            </Tx>
          </svg>
          <Note at={0.4} color={C.amber}>
            IN STORAGE, SEI GROWTH IS THE MAIN DRIVER OF CAPACITY FADE · KEIL ET AL. 2016
          </Note>
        </Wrap>
      );
    }

    /* s08 — heat speeds the reaction. */
    case "heat": {
      const H = 620;
      const temp = 22 + 20 * lin(frame, d, 0.05, 0.7) + Math.sin(frame / 11) * 0.6;
      const fluidTop = 420 - ((temp - 15) / 35) * 330;
      const cool = 6 + 22 * lin(frame, d, 0.05, 1);
      const hot = 6 + 54 * lin(frame, d, 0.05, 1);
      const chips = ["Charging", "Working hard", "In a warm bag"];
      return (
        <Wrap>
          <Kick text="HEAT SPEEDS IT UP" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* thermometer */}
            <rect x={100} y={70} width={44} height={370} rx={22} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={3} />
            <rect x={110} y={fluidTop} width={24} height={Math.max(0, 450 - fluidTop)} rx={12} fill={C.red} />
            <circle cx={122} cy={470} r={42} fill={C.red} stroke={C.panelEdge} strokeWidth={3} />
            <Tx x={122} y={560} s={40} w={700} a="middle" c={C.text}>
              {`${Math.round(temp)}°C`}
            </Tx>
            <Tx x={122} y={600} a="middle" c={C.faint}>
              ILLUSTRATIVE
            </Tx>

            {chips.map((t, i) => {
              const on = ph(frame, d, 0.08 + i * 0.12, 0.16 + i * 0.12);
              const y = 90 + i * 150;
              const glow = 0.25 + 0.15 * Math.sin(frame / 8 + i * 2);
              return (
                <g key={t} opacity={0.25 + 0.75 * on}>
                  <rect x={250} y={y} width={460} height={100} rx={16} fill={C.panel} stroke={on > 0.5 ? C.red : C.panelEdge} strokeWidth={2} />
                  <rect x={268} y={y + 20} width={10} height={60} rx={5} fill={C.red} opacity={0.5 + glow} />
                  <Tx x={300} y={y + 62} s={36} w={700} sans c={C.text}>
                    {t}
                  </Tx>
                </g>
              );
            })}

            {/* same time, two temperatures */}
            {[
              { label: "COOLER", c: C.cyan, y: 70, t: cool },
              { label: "HOTTER", c: C.red, y: 330, t: hot },
            ].map((r, i) => {
              const base = r.y + 140;
              return (
                <g key={r.label}>
                  <Tx x={820} y={r.y + 30} c={r.c} w={700}>
                    {r.label}
                  </Tx>
                  <Crust x0={820} x1={1540} base={base} thick={r.t} seed={7 + i} />
                  <rect x={820} y={base} width={720} height={70} fill="rgba(34,211,238,0.06)" />
                  <line x1={820} y1={base + 35} x2={1540} y2={base + 35} stroke={C.cyan} strokeWidth={3} opacity={0.45} />
                  <Tx x={1530} y={base + 60} a="end" c={C.cyan} o={0.8}>
                    GRAPHITE
                  </Tx>
                  <Tx x={1540} y={r.y + 30} a="end" c={CRUST}>
                    {`CRUST ${i === 0 ? "GROWS SLOWLY" : "GROWS FASTER"}`}
                  </Tx>
                  <line x1={820} y1={base} x2={1540} y2={base} stroke={C.cyan} strokeWidth={4} />
                  {Array.from({ length: i === 0 ? 2 : 6 }, (_, k) => {
                    const L = 40 + k * 7;
                    const u = ((frame + k * 13) % L) / L;
                    const x = 860 + rnd(k * 9.1 + i + Math.floor((frame + k * 13) / L)) * 640;
                    return <circle key={k} cx={x} cy={base - r.t - 6} r={6 + u * 18} fill={C.amber} opacity={(1 - u) * 0.6} />;
                  })}
                </g>
              );
            })}
            <Tx x={1180} y={600} a="middle" c={C.faint}>
              SAME TIME · ILLUSTRATIVE RATES
            </Tx>
          </svg>
        </Wrap>
      );
    }

    /* s09 — the Munich storage study (Keil et al. 2016). */
    case "study": {
      const H = 660;
      const x0 = 300;
      const x1 = 1560;
      const colW = (x1 - x0) / 16;
      const months = 9.5 * lin(frame, d, 0.08, 0.85);
      const grow = months / 9.5;
      const temps = ["25°C", "40°C", "50°C"];
      const tf = [0.4, 0.7, 1.0];
      const socOf = (k: number) => (k * 100) / 15;
      const sch = (soc: number) => (soc >= 60 ? 1 : 0.3 + 0.1 * (soc / 60));
      const draw = lin(frame, d, 0.12, 0.48);
      const chips = [
        "3 CELL TYPES: NCA · NMC · LFP",
        "16 CHARGE LEVELS",
        "3 TEMPERATURES",
        "9–10 MONTHS",
      ];
      let cx = 0;
      const chipW = chips.map((t) => t.length * 17.2 + 40);
      const gapC = (W - chipW.reduce((a, b) => a + b, 0)) / (chips.length - 1);
      const px = (k: number) => x0 + colW * (k + 0.5);
      const fy0 = 530;
      const fy1 = 620;
      const pts: string[] = [];
      for (let s = 0; s <= 100; s += 1) {
        if (s / 100 > draw) break;
        const x = x0 + (s / 100) * (x1 - x0);
        const y = fy1 - sch(s) * (fy1 - fy0);
        pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      return (
        <Wrap>
          <Kick text="THE STORAGE STUDY · TU MUNICH · 2016" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {chips.map((t, i) => {
              const x = cx;
              cx += chipW[i] + gapC;
              return (
                <g key={t} opacity={ph(frame, d, 0.02 + i * 0.05, 0.08 + i * 0.05)}>
                  <rect x={x} y={8} width={chipW[i]} height={52} rx={10} fill={C.panel} stroke={C.panelEdge} strokeWidth={2} />
                  <Tx x={x + chipW[i] / 2} y={43} a="middle" c={C.text}>
                    {t}
                  </Tx>
                </g>
              );
            })}

            {temps.map((t, r) => (
              <g key={t}>
                <Tx x={x0 - 30} y={140 + r * 88} s={30} w={700} a="end" c={r === 2 ? C.red : r === 1 ? C.amber : C.cyan}>
                  {t}
                </Tx>
                {Array.from({ length: 16 }, (_, k) => {
                  const heat = sch(socOf(k)) * tf[r] * grow;
                  const shimmer = 0.04 * Math.sin(frame / 10 + k * 0.6 + r);
                  return (
                    <g key={k}>
                      <rect x={px(k) - 24} y={96 + r * 88} width={48} height={66} rx={10} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={2} />
                      <rect x={px(k) - 18} y={102 + r * 88} width={36} height={54} rx={6} fill={C.cyan} opacity={0.22} />
                      <rect x={px(k) - 18} y={102 + r * 88} width={36} height={54} rx={6} fill={C.red} opacity={Math.max(0, Math.min(0.9, heat * 0.85 + shimmer))} />
                    </g>
                  );
                })}
              </g>
            ))}
            <Tx x={px(0)} y={396} a="middle" c={C.faint}>
              0%
            </Tx>
            <Tx x={x0 + 0.6 * (x1 - x0)} y={396} a="middle" c={C.amber}>
              60%
            </Tx>
            <Tx x={px(15)} y={396} a="middle" c={C.faint}>
              100%
            </Tx>
            <Tx x={(x0 + x1) / 2 - 140} y={436} a="middle" c={C.dim}>
              STORAGE CHARGE LEVEL →
            </Tx>
            <Tx x={x0 - 30} y={400} a="end" c={C.dim}>
              MONTH
            </Tx>
            <Tx x={x0 - 30} y={444} s={40} w={700} a="end" c={C.text}>
              {months.toFixed(1)}
            </Tx>

            {/* schematic of the reported step */}
            <line x1={x0} y1={fy1} x2={x1} y2={fy1} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
            <line x1={x0 + 0.6 * (x1 - x0)} y1={518} x2={x0 + 0.6 * (x1 - x0)} y2={fy1} stroke={C.amber} strokeWidth={2} strokeDasharray="6 8" opacity={0.7} />
            {pts.length > 1 ? <path d={`M ${pts.join(" L ")}`} fill="none" stroke={C.red} strokeWidth={5} /> : null}
            <Tx x={x0 - 30} y={fy0 + 10} a="end" c={C.dim}>
              MORE LOSS
            </Tx>
            <Tx x={x0 - 30} y={fy0 + 46} a="end" c={C.dim}>
              ↑
            </Tx>
            <Tx x={x0 + 20} y={500} c={C.amber}>
              STEP NEAR 60% FOR NCA + NMC · ABOVE 70% FOR LFP
            </Tx>
            <Tx x={x1} y={654} a="end" c={C.faint}>
              SCHEMATIC OF THE REPORTED SHAPE · NOT THE PAPER'S DATA
            </Tx>
          </svg>
          <Note at={0.05} color={C.amber}>
            STUDY FIGURE · KEIL ET AL., J. ELECTROCHEM. SOC. 163, A1872 (2016)
          </Note>
        </Wrap>
      );
    }

    /* s10 — Battery University's storage estimate (secondary source). */
    case "table": {
      const H = 590;
      const baseY = 500;
      const top = 90;
      const hOf = (v: number) => (v / 100) * (baseY - top);
      const groups = [
        { t: "0°C", a: 98, b: 94, cx: 450 },
        { t: "25°C", a: 96, b: 80, cx: 900 },
        { t: "40°C", a: 85, b: 65, cx: 1350 },
      ];
      const hiPos = frame < 0.68 * d ? 900 : 1350;
      const hiFade = interpolate(frame, [0.62 * d, 0.66 * d, 0.7 * d, 0.74 * d], [1, 0, 0, 1], { ...CLAMP });
      const shine = (frame % 90) / 90;
      return (
        <Wrap>
          <Kick text="CAPACITY LEFT AFTER ONE YEAR IN STORAGE" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <rect x={120} y={16} width={30} height={30} rx={6} fill={C.green} />
            <Tx x={164} y={41} c={C.text}>
              KEPT AT 40% CHARGE
            </Tx>
            <rect x={580} y={16} width={30} height={30} rx={6} fill={C.red} />
            <Tx x={624} y={41} c={C.text}>
              KEPT FULL
            </Tx>

            <rect
              x={hiPos - 190}
              y={54}
              width={380}
              height={baseY - 54 + 74}
              rx={18}
              fill="rgba(251,191,36,0.05)"
              stroke={C.amber}
              strokeWidth={2}
              opacity={ph(frame, d, 0.25, 0.32) * hiFade * (0.6 + 0.4 * Math.sin(frame / 9))}
            />
            {[100, 80, 60].map((v) => (
              <g key={v}>
                <line x1={230} y1={baseY - hOf(v)} x2={1560} y2={baseY - hOf(v)} stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} strokeDasharray={v === 80 ? "8 8" : undefined} />
                <Tx x={215} y={baseY - hOf(v) + 9} a="end" c={C.faint}>
                  {`${v}%`}
                </Tx>
              </g>
            ))}
            <line x1={230} y1={baseY} x2={1560} y2={baseY} stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
            {groups.map((g, i) => {
              const ga = ph(frame, d, 0.04 + i * 0.1, 0.16 + i * 0.1);
              return (
                <g key={g.t}>
                  {[
                    { v: g.a, c: C.green, x: g.cx - 150 },
                    { v: g.b, c: C.red, x: g.cx + 10 },
                  ].map((b) => {
                    const v = b.v * ga;
                    return (
                      <g key={b.x}>
                        <rect x={b.x} y={baseY - hOf(v)} width={140} height={hOf(v)} rx={8} fill={b.c} opacity={0.82} />
                        <rect x={b.x} y={baseY - hOf(v) * shine} width={140} height={6} fill="#ffffff" opacity={0.12 * Math.sin(shine * Math.PI)} />
                        <Tx x={b.x + 70} y={baseY - hOf(v) - 14} s={40} w={700} a="middle" c={C.text} o={Math.min(1, ga * 3)}>
                          {ga > 0 ? `${Math.round(v)}%` : ""}
                        </Tx>
                      </g>
                    );
                  })}
                  <Tx x={g.cx} y={baseY + 50} s={36} w={700} a="middle" c={C.text}>
                    {g.t}
                  </Tx>
                </g>
              );
            })}
          </svg>
          <Note at={0.1} color={C.amber}>
            ESTIMATE · BATTERY UNIVERSITY BU-808 · SECONDARY SOURCE · NOT ALL LI-ION CELLS BEHAVE THE SAME
          </Note>
          <Note at={0.5}>AT 60°C: 75% AT 40% CHARGE AFTER A YEAR · 60% AFTER JUST 3 MONTHS WHEN KEPT FULL</Note>
        </Wrap>
      );
    }

    /* s11 — the desk laptop lands in the worst corner. */
    case "desk": {
      const H = 620;
      const mx0 = 840;
      const mx1 = 1540;
      const my0 = 90;
      const my1 = 490;
      const move = ph(frame, d, 0.1, 0.55);
      const dx = mx0 + (0.5 + 0.44 * move) * (mx1 - mx0);
      const dy = my1 - (0.45 + 0.46 * move) * (my1 - my0);
      const ring = (frame % 36) / 36;
      const NX = 10;
      const NY = 6;
      return (
        <Wrap>
          <Kick text="THE LAPTOP THAT NEVER LEAVES THE DESK" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* heat rising */}
            {Array.from({ length: 5 }, (_, i) => {
              const u = ((frame / 50 + i / 5) % 1);
              const x = 170 + i * 95;
              const y = 120 - u * 90;
              return (
                <path
                  key={i}
                  d={`M ${x} ${y + 40} q 12 -10 0 -20 q -12 -10 0 -20`}
                  fill="none"
                  stroke={C.red}
                  strokeWidth={4}
                  opacity={(1 - u) * 0.7}
                  strokeLinecap="round"
                />
              );
            })}
            <Laptop x={90} y={130} w={520}>
              <Batt x={210} y={200} w={250} h={100} level={1} color={C.green} />
              <Bolt cx={335} cy={250} s={32} o={0.6 + 0.4 * Math.sin(frame / 6)} />
              <Tx x={350} y={360} s={34} w={700} a="middle" c={C.text}>
                100% · PLUGGED IN
              </Tx>
            </Laptop>
            <Tx x={350} y={510} a="middle" c={C.red}>
              WARMED BY CHARGER + PROCESSOR
            </Tx>
            <Tx x={350} y={552} a="middle" c={C.dim}>
              ALMOST NO CYCLES
            </Tx>

            {/* qualitative stress map */}
            {Array.from({ length: NX * NY }, (_, k) => {
              const ix = k % NX;
              const iy = Math.floor(k / NX);
              const s = ((ix + 0.5) / NX) * ((NY - iy - 0.5) / NY);
              const w = (mx1 - mx0) / NX;
              const h = (my1 - my0) / NY;
              return (
                <rect
                  key={k}
                  x={mx0 + ix * w + 2}
                  y={my0 + iy * h + 2}
                  width={w - 4}
                  height={h - 4}
                  rx={6}
                  fill={s > 0.45 ? C.red : s > 0.2 ? C.amber : C.green}
                  opacity={0.12 + s * 0.6}
                />
              );
            })}
            <Tx x={mx1} y={60} a="end" c={C.red} w={700}>
              FULL + WARM: THE WORST CORNER
            </Tx>
            <Tx x={mx0 + 16} y={my1 - 18} c={C.text}>
              EMPTY + COOL
            </Tx>
            <Tx x={mx0} y={my1 + 40} c={C.dim}>
              EMPTY
            </Tx>
            <Tx x={mx1} y={my1 + 40} a="end" c={C.dim}>
              FULL
            </Tx>
            <Tx x={(mx0 + mx1) / 2} y={my1 + 40} a="middle" c={C.dim}>
              CHARGE →
            </Tx>
            <g transform={`translate(${mx0 - 26} ${(my0 + my1) / 2}) rotate(-90)`}>
              <Tx x={0} y={0} a="middle" c={C.dim}>
                WARMER →
              </Tx>
            </g>
            <circle cx={dx} cy={dy} r={16 + ring * 40} fill="none" stroke={C.text} strokeWidth={3} opacity={(1 - ring) * 0.8} />
            <circle cx={dx} cy={dy} r={15} fill={C.text} />
            <Tx x={dx - 30} y={dy + 10} a="end" c={C.text} w={700} o={move}>
              DESK LAPTOP
            </Tx>
            <Tx x={(mx0 + mx1) / 2} y={600} a="middle" c={C.faint}>
              SHADING IS QUALITATIVE
            </Tx>
          </svg>
        </Wrap>
      );
    }

    /* s12 — what the makers ship. */
    case "makers": {
      const H = 640;
      const rows = [
        { v: "Apple", f: "OPTIMIZED BATTERY CHARGING", r: "HOLDS AT 80% UNTIL NEEDED", s: "CHARGE LIMIT: 80–100%", caps: [80], hover: [78, 80] },
        { v: "ASUS", f: "BATTERY HEALTH CHARGING", r: "STOPS AT 80% OR 60%", s: "BALANCED · MAX LIFESPAN", caps: [80, 60], hover: [58, 60] },
        { v: "Lenovo", f: "CONSERVATION MODE", r: "KEEPS 75–80%", s: "SOME MODELS", caps: [75, 80], hover: [75, 80] },
        { v: "Dell", f: "PRIMARILY AC USE", r: "NEVER CHARGES TO 100%", s: "LEVEL NOT PUBLISHED", caps: [], hover: [] as number[] },
      ];
      const bx = 500;
      const bw = 480;
      return (
        <Wrap>
          <Kick text="WHAT LAPTOP MAKERS SHIP" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {rows.map((r, i) => {
              const y = 10 + i * 158;
              const q = ph(frame, d, 0.04 + i * 0.12, 0.14 + i * 0.12);
              const osc = 0.5 + 0.5 * Math.sin(frame / 10 + i * 1.3);
              let level: number;
              if (r.hover.length === 2) {
                level = (r.hover[0] + (r.hover[1] - r.hover[0]) * osc) / 100;
              } else {
                level = 0.8;
              }
              if (r.v === "ASUS") {
                const sw = ph(frame, d, 0.62, 0.72);
                level = (80 - 2 * osc) / 100 + (level - (80 - 2 * osc) / 100) * sw;
              }
              const shown = level * q;
              const innerX = bx + 8;
              const innerW = bw - 16;
              return (
                <g key={r.v} opacity={0.2 + 0.8 * q}>
                  <rect x={0} y={y} width={W} height={140} rx={18} fill={C.panel} stroke={C.panelEdge} strokeWidth={2} />
                  <Tx x={32} y={y + 60} s={42} w={800} sans c={C.text}>
                    {r.v}
                  </Tx>
                  <Tx x={32} y={y + 104} c={C.dim}>
                    {r.f}
                  </Tx>
                  <rect x={bx} y={y + 40} width={bw} height={60} rx={12} fill="#0B0D14" stroke={C.dim} strokeWidth={3} />
                  <rect x={bx + bw + 3} y={y + 58} width={14} height={24} rx={3} fill={C.dim} />
                  {r.v === "Lenovo" ? (
                    <rect x={innerX + innerW * 0.75} y={y + 44} width={innerW * 0.05} height={52} fill={C.green} opacity={0.25} />
                  ) : null}
                  <rect
                    x={innerX}
                    y={y + 48}
                    width={innerW * shown}
                    height={44}
                    rx={8}
                    fill={C.green}
                    opacity={0.85}
                  />
                  {r.v === "Dell" ? (
                    <g>
                      <rect x={innerX + innerW * 0.8 * q} y={y + 48} width={innerW * (0.12 + 0.04 * osc)} height={44} fill="url(#dellfade)" />
                      <line x1={innerX + innerW} y1={y + 32} x2={innerX + innerW} y2={y + 108} stroke={C.red} strokeWidth={4} />
                      <Tx x={innerX + innerW - 8} y={y + 30} a="end" c={C.red}>
                        100% ✕
                      </Tx>
                    </g>
                  ) : null}
                  {r.v === "Lenovo" ? (
                    <Tx x={innerX + innerW * 0.775} y={y + 28} a="middle" c={C.text}>
                      75–80%
                    </Tx>
                  ) : null}
                  {r.caps.map((c) => (
                    <g key={c}>
                      <line x1={innerX + innerW * (c / 100)} y1={y + 32} x2={innerX + innerW * (c / 100)} y2={y + 108} stroke={C.text} strokeWidth={3} />
                      {r.v !== "Lenovo" ? (
                        <Tx x={innerX + innerW * (c / 100)} y={y + 28} a="middle" c={C.text}>
                          {`${c}%`}
                        </Tx>
                      ) : null}
                    </g>
                  ))}
                  <Tx x={1030} y={y + 62} s={30} w={700} c={C.green}>
                    {r.r}
                  </Tx>
                  <Tx x={1030} y={y + 104} c={C.faint}>
                    {r.s}
                  </Tx>
                </g>
              );
            })}
            <defs>
              <linearGradient id="dellfade" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor={C.green} stopOpacity={0.85} />
                <stop offset="1" stopColor={C.green} stopOpacity={0} />
              </linearGradient>
            </defs>
          </svg>
          <Note at={0.1}>VENDOR SUPPORT DOCUMENTATION · APPLE · ASUS · LENOVO · DELL</Note>
        </Wrap>
      );
    }

    /* s13 — what helps. */
    case "helps": {
      const items = [
        { t: "Turn on the charge limit", s: "IF THE LAPTOP LIVES ON A CHARGER", c: C.green },
        { t: "Keep it cool", s: "NO HOT CARS · NOTHING OVER THE VENTS", c: C.cyan },
        { t: "No need to drain it to zero", s: "THE MIDDLE OF THE RANGE IS THE GENTLE PART", c: C.amber },
      ];
      const lvl = 0.5 + 0.22 * Math.sin((frame / 70) * Math.PI);
      const BH = 520;
      return (
        <Wrap>
          <Kick text="WHAT ACTUALLY HELPS" />
          <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
              {items.map((it, i) => {
                const q = ph(frame, d, 0.04 + i * 0.17, 0.12 + i * 0.17);
                return (
                  <div
                    key={it.t}
                    style={{
                      width: 1040,
                      display: "flex",
                      alignItems: "center",
                      gap: 28,
                      padding: "26px 32px",
                      borderRadius: 18,
                      background: C.panel,
                      border: `1px solid ${q > 0.5 ? it.c : C.panelEdge}`,
                      boxSizing: "border-box",
                      opacity: 0.15 + 0.85 * q,
                      transform: `translateX(${(1 - q) * -30}px)`,
                    }}
                  >
                    <div style={{ width: 12, height: 70, borderRadius: 6, background: it.c, flex: "0 0 auto" }} />
                    <div>
                      <div style={{ fontFamily: F.sans, fontSize: 44, fontWeight: 800, color: C.text, letterSpacing: "-0.02em" }}>
                        {it.t}
                      </div>
                      <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 6, letterSpacing: "0.06em" }}>
                        {it.s}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <svg viewBox={`0 0 300 ${BH + 60}`} width={300} height={BH + 60}>
              <rect x={70} y={30} width={160} height={BH} rx={26} fill="#0B0D14" stroke={C.dim} strokeWidth={4} />
              <rect x={115} y={12} width={70} height={20} rx={5} fill={C.dim} />
              <rect x={82} y={30 + BH * 0.2} width={136} height={BH * 0.6} rx={10} fill={C.green} opacity={0.08} />
              <rect x={82} y={30 + BH - 12 - (BH - 24) * lvl} width={136} height={(BH - 24) * lvl} rx={14} fill={C.amber} opacity={0.85} />
              <line x1={56} y1={30 + BH * 0.2} x2={244} y2={30 + BH * 0.2} stroke={C.green} strokeWidth={3} strokeDasharray="8 6" />
              <line x1={56} y1={30 + BH * 0.8} x2={244} y2={30 + BH * 0.8} stroke={C.green} strokeWidth={3} strokeDasharray="8 6" />
              <Tx x={150} y={BH + 60} a="middle" c={C.green} w={700}>
                THE MIDDLE
              </Tx>
            </svg>
          </div>
          <Note at={0.7} color={C.faint}>
            CYCLES STILL COUNT. THESE SLOW THE OTHER CLOCK.
          </Note>
        </Wrap>
      );
    }

    /* s14 — close. */
    case "end": {
      const slow = 4 + 8 * lin(frame, d, 0, 1);
      const fast = (frame * 2.4) % 360;
      return (
        <Wrap>
          <Kick text="THE OTHER CLOCK IS ALWAYS RUNNING" />
          <Headline lines={p.lines ?? []} size={84} accent={1} />
          <svg viewBox="0 0 1000 250" width={1000} height={250}>
            <Dial cx={300} cy={115} r={95} angle={slow} color={C.violet} trail={slow} />
            <Tx x={300} y={245} a="middle" c={C.violet}>
              USE
            </Tx>
            <Dial cx={700} cy={115} r={95} angle={fast} color={C.red} trail={70} />
            <Tx x={700} y={245} a="middle" c={C.red}>
              TIME
            </Tx>
          </svg>
          <Note at={0.3}>
            SOURCES: APPLE · PELED 1979 · KEIL ET AL. 2016 · BATTERY UNIVERSITY · ASUS · LENOVO · DELL
          </Note>
        </Wrap>
      );
    }

    default:
      return (
        <Wrap>
          <Headline lines={p.lines ?? []} />
        </Wrap>
      );
  }
};
