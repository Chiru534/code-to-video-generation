import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement } from "../../kit/film";
import { lin, prog, rnd, wobble } from "../../kit/core";

/* How a GPU actually works.
 *
 * Every number on screen carries its claim label next to it:
 *   SPEC FIGURE     a vendor document (NVIDIA Ada whitepaper, CUDA C++
 *                   Programming Guide 12.4, Intel product page)
 *   PAPER / STUDY   a peer-reviewed paper (IEEE Micro 2008, NIPS 2012)
 *   OUR ARITHMETIC  a product or ratio we computed from those figures
 *   DIAGRAM         an animation whose proportions are not measurements
 *
 * Text sizes: nothing under 26px. Everything stays inside FILM.pad, and the
 * bottom 140px are left for the progress rail. */

type Kind =
  | "hook"
  | "clock"
  | "pixels"
  | "cpu"
  | "dies"
  | "origin"
  | "warp"
  | "sm"
  | "latency"
  | "switch"
  | "registers"
  | "diverge"
  | "split"
  | "alexnet"
  | "end";

export interface GpuSceneProps {
  kind: Kind;
  lines?: string[];
}

const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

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
const Tag: React.FC<{ text: string; color?: string; at?: number }> = ({
  text,
  color = C.amber,
  at = 0,
}) => {
  const { frame } = useT();
  return (
    <div
      style={{
        display: "inline-block",
        fontFamily: F.mono,
        fontSize: 26,
        letterSpacing: "0.06em",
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
        letterSpacing: "0.05em",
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
  note?: string;
  color: string;
  at?: number;
  width?: number;
  valueSize?: number;
}> = ({ label, value, note, color, at = 0, width = 470, valueSize = 60 }) => {
  const { frame } = useT();
  const q = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        padding: "18px 26px",
        borderRadius: 18,
        background: C.panel,
        border: `1px solid ${color}`,
        boxSizing: "border-box",
        opacity: q,
        transform: `translateY(${(1 - q) * 16}px)`,
      }}
    >
      <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color }}>{label}</div>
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
      {note ? (
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4, letterSpacing: "0.04em" }}>
          {note}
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
}> = ({ children, width, color = C.panelEdge, pad = "22px 28px", style }) => (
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

/* --------------------------------------------------------------- die art -- */

/* After the schematic in the CUDA C++ Programming Guide, Figure 1 ("The GPU
 * devotes more transistors to data processing"). It is a schematic in the
 * guide too: the areas are not measured from a real die. */

const AMBER_FILL = "rgba(251,191,36,0.13)";
const VIOLET_FILL = "rgba(167,139,250,0.14)";
const CYAN_FILL = "rgba(34,211,238,0.16)";

const CpuDie: React.FC<{ thread?: boolean; glow?: number }> = ({ thread = false, glow = 0 }) => {
  const { frame } = useT();
  /* One thread looping through the die. It travels ONLY in the empty
   * gutters between blocks (control/cache gap y=228, control/ALU gap x=453,
   * ALU row gap y=126, ALU column gap x=572, die margins), so it never
   * crosses a label. Moved at constant speed by arc length. */
  const pts: [number, number][] = [
    [453, 228],
    [453, 126],
    [572, 126],
    [572, 23],
    [25, 23],
    [25, 228],
    [453, 228],
  ];
  const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let dist = ((frame % 96) / 96) * total;
  let seg = 0;
  while (seg < lens.length - 1 && dist > lens[seg]) {
    dist -= lens[seg];
    seg++;
  }
  const u = Math.min(1, dist / lens[seg]);
  const tx = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * u;
  const ty = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * u;
  return (
    <svg viewBox="0 0 720 500" width={720} height={500}>
      <rect x={10} y={10} width={700} height={420} rx={16} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={2} />
      <rect x={40} y={36} width={400} height={180} rx={10} fill={AMBER_FILL} stroke={C.amber} strokeWidth={2 + glow * 2} />
      <SvgText x={64} y={84} size={32} color={C.amber} weight={700}>CONTROL</SvgText>
      <SvgText x={64} y={128} color={C.text}>BRANCH PREDICTION</SvgText>
      <SvgText x={64} y={166} color={C.text}>OUT-OF-ORDER LOGIC</SvgText>
      {[0, 1, 2, 3].map((i) => {
        const x = 466 + (i % 2) * 112;
        const y = 36 + Math.floor(i / 2) * 95;
        return (
          <g key={i}>
            <rect x={x} y={y} width={100} height={85} rx={8} fill={CYAN_FILL} stroke={C.cyan} strokeWidth={2} />
            <SvgText x={x + 50} y={y + 52} anchor="middle" color={C.cyan}>ALU</SvgText>
          </g>
        );
      })}
      <rect x={40} y={240} width={640} height={165} rx={10} fill={VIOLET_FILL} stroke={C.violet} strokeWidth={2} />
      <SvgText x={360} y={300} anchor="middle" size={32} color={C.violet} weight={700}>CACHE</SvgText>
      <SvgText x={360} y={344} anchor="middle" color={C.text}>L1 · L2 · L3</SvgText>
      <rect x={10} y={448} width={700} height={44} rx={8} fill="rgba(255,255,255,0.05)" stroke={C.panelEdge} />
      <SvgText x={360} y={479} anchor="middle" color={C.dim}>DRAM</SvgText>
      {thread ? (
        <g>
          <circle cx={tx} cy={ty} r={15} fill={C.text} opacity={0.14} />
          <circle cx={tx} cy={ty} r={8} fill={C.text} />
        </g>
      ) : null}
    </svg>
  );
};

const GpuDie: React.FC = () => {
  const { frame } = useT();
  const rows = 9;
  return (
    <svg viewBox="0 0 720 500" width={720} height={500}>
      <rect x={10} y={10} width={700} height={420} rx={16} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={2} />
      {Array.from({ length: rows }, (_, r) => {
        const y = 30 + r * 38;
        return (
          <g key={r}>
            <rect x={30} y={y} width={26} height={32} rx={4} fill={AMBER_FILL} stroke={C.amber} strokeWidth={1.5} />
            <rect x={60} y={y} width={26} height={32} rx={4} fill={VIOLET_FILL} stroke={C.violet} strokeWidth={1.5} />
            {Array.from({ length: 16 }, (_, c) => {
              const a = 0.5 + 0.5 * Math.sin(frame * 0.22 - c * 0.45 - r * 0.8);
              return (
                <rect
                  key={c}
                  x={96 + c * 36}
                  y={y}
                  width={32}
                  height={32}
                  rx={4}
                  fill={C.cyan}
                  opacity={0.25 + 0.6 * a}
                />
              );
            })}
          </g>
        );
      })}
      <rect x={30} y={378} width={658} height={40} rx={6} fill={VIOLET_FILL} stroke={C.violet} strokeWidth={1.5} />
      <SvgText x={359} y={407} anchor="middle" color={C.violet}>L2 CACHE</SvgText>
      <rect x={10} y={448} width={700} height={44} rx={8} fill="rgba(255,255,255,0.05)" stroke={C.panelEdge} />
      <SvgText x={360} y={479} anchor="middle" color={C.dim}>DRAM</SvgText>
    </svg>
  );
};

/* ------------------------------------------------------- warp scheduling -- */

/* A tiny, deterministic warp-scheduler model, so the chart is a simulation
 * and not a hand-drawn picture. Each warp issues BURST instructions, then
 * waits LAT slots for memory. The scheduler keeps issuing from the same warp
 * until it stalls, then takes the oldest ready warp (greedy-then-oldest).
 *
 * LAT is a DIAGRAM value: the CUDA guide says "typically hundreds of clock
 * cycles"; 20 slots is that wait shortened so it fits on screen. With one
 * warp the issue slot is busy 3 of every 23 slots. With eight warps there is
 * always someone ready. */
const BURST = 3;
const LAT = 20;
type CellState = 0 | 1 | 2 | 3; // 0 ready, 1 issuing, 2 waiting on memory, 3 not resident

const simulate = (slots: number, nW: number, joinAt: number) => {
  const st: CellState[][] = Array.from({ length: nW }, () => new Array<CellState>(slots).fill(3));
  const issue: number[] = new Array<number>(slots).fill(-1);
  const readyAt = Array.from({ length: nW }, (_, w) => (w === 0 ? 0 : joinAt + w * 2));
  const rem = new Array<number>(nW).fill(BURST);
  let last = -1;
  for (let s = 0; s < slots; s++) {
    const present = (w: number) => w === 0 || s >= joinAt;
    let pick = -1;
    if (last >= 0 && present(last) && readyAt[last] <= s) pick = last;
    if (pick < 0) {
      for (let w = 0; w < nW; w++) {
        if (present(w) && readyAt[w] <= s) {
          pick = w;
          break;
        }
      }
    }
    for (let w = 0; w < nW; w++) {
      if (!present(w)) continue;
      st[w][s] = readyAt[w] <= s ? 0 : 2;
    }
    if (pick >= 0) {
      issue[s] = pick;
      st[pick][s] = 1;
      rem[pick]--;
      if (rem[pick] === 0) {
        rem[pick] = BURST;
        readyAt[pick] = s + 1 + LAT;
      } else {
        readyAt[pick] = s + 1;
      }
      last = pick;
    }
  }
  return { st, issue };
};

const IssueChart: React.FC<{
  warps?: number;
  joinFrac?: number;
  rowH?: number;
  rowGap?: number;
  slotW?: number;
  visible?: number;
  labelW?: number;
  labels?: boolean;
  speed?: number;
}> = ({
  warps = 8,
  joinFrac = 0,
  rowH = 42,
  rowGap = 9,
  slotW = 26,
  visible = 46,
  labelW = 200,
  labels = true,
  speed = 0.4,
}) => {
  const { frame, d } = useT();
  const now = frame * speed + visible; // history is already full at frame 0
  const slots = Math.ceil(d * speed + visible + 4);
  const joinAt = Math.floor(joinFrac * d * speed + visible);
  const sim = simulate(slots, warps, joinFrac > 0 ? joinAt : 0);
  const left = now - visible;
  const s0 = Math.max(0, Math.floor(left));
  const s1 = Math.min(slots - 1, Math.floor(now));
  const chartW = visible * slotW;
  const issueY = warps * (rowH + rowGap) + 18;
  const H = issueY + rowH + 12;
  const W = labelW + chartW + 16;
  const xOf = (s: number) => labelW + (s - left) * slotW;
  const clipId = `clip-${warps}-${rowH}-${slotW}`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
      <defs>
        <clipPath id={clipId}>
          <rect x={labelW} y={0} width={chartW} height={H} />
        </clipPath>
      </defs>
      {Array.from({ length: warps }, (_, w) => {
        const y = w * (rowH + rowGap);
        const joinedOp = w === 0 || joinFrac === 0 ? 1 : clamp01((now - joinAt) / 6);
        return (
          <g key={w}>
            {labels ? (
              <SvgText x={0} y={y + rowH * 0.72} color={w === 0 ? C.text : C.dim} opacity={0.35 + 0.65 * joinedOp}>
                {`WARP ${w}`}
              </SvgText>
            ) : null}
            <rect x={labelW} y={y} width={chartW} height={rowH} rx={4} fill="rgba(255,255,255,0.025)" />
          </g>
        );
      })}
      <g clipPath={`url(#${clipId})`}>
        {Array.from({ length: s1 - s0 + 1 }, (_, k) => {
          const s = s0 + k;
          const x = xOf(s);
          return (
            <g key={s}>
              {Array.from({ length: warps }, (_, w) => {
                const c = sim.st[w][s];
                if (c === 3) return null;
                const y = w * (rowH + rowGap);
                if (c === 1)
                  return <rect key={w} x={x + 1} y={y} width={slotW - 2} height={rowH} rx={3} fill={C.cyan} />;
                if (c === 2)
                  return (
                    <rect key={w} x={x} y={y + rowH * 0.3} width={slotW} height={rowH * 0.4} fill={C.amber} opacity={0.5} />
                  );
                return (
                  <rect key={w} x={x + 3} y={y + rowH * 0.38} width={slotW - 6} height={rowH * 0.24} rx={2} fill={C.dim} opacity={0.35} />
                );
              })}
              {sim.issue[s] >= 0 ? (
                <rect x={x + 1} y={issueY} width={slotW - 2} height={rowH} rx={3} fill={C.cyan} opacity={0.9} />
              ) : (
                <rect
                  x={x + 3}
                  y={issueY + 3}
                  width={slotW - 6}
                  height={rowH - 6}
                  rx={3}
                  fill="none"
                  stroke={C.red}
                  strokeWidth={2}
                  opacity={0.8}
                />
              )}
            </g>
          );
        })}
      </g>
      {labels ? (
        <SvgText x={0} y={issueY + rowH * 0.72} color={C.cyan} weight={700}>
          ISSUE SLOT
        </SvgText>
      ) : null}
      <line x1={labelW + chartW} y1={0} x2={labelW + chartW} y2={H} stroke={C.text} strokeWidth={2} opacity={0.6} />
    </svg>
  );
};

/** Fraction of the visible window in which the scheduler issued something. */
const useUtil = (warps: number, joinFrac: number, visible: number, speed: number) => {
  const { frame, d } = useT();
  const now = frame * speed + visible;
  const slots = Math.ceil(d * speed + visible + 4);
  const joinAt = Math.floor(joinFrac * d * speed + visible);
  const sim = simulate(slots, warps, joinFrac > 0 ? joinAt : 0);
  const s1 = Math.min(slots - 1, Math.floor(now));
  const s0 = Math.max(0, s1 - 22);
  let used = 0;
  for (let s = s0; s <= s1; s++) if (sim.issue[s] >= 0) used++;
  return used / (s1 - s0 + 1);
};

/* ------------------------------------------------------------------ scene -- */

export const GpuScene: React.FC<GpuSceneProps> = (p) => {
  const { frame, d } = useT();

  switch (p.kind) {
    /* s01 — the belief and the break, with motion from frame 0. */
    case "hook": {
      const cols = 24;
      const rows = 8;
      const cs = 25;
      const gap = 4;
      const GW = cols * (cs + gap) - gap;
      const GH = rows * (cs + gap) - gap;
      const total = cols * rows;
      const cpuDone = frame * 2.2;
      const cpuK = Math.floor(cpuDone) % total;
      const cpuFrames = Math.floor(cpuDone / total);
      const gpuPeriod = 26;
      const gpuT = (frame % gpuPeriod) / gpuPeriod;
      const gpuFrames = Math.floor(frame / gpuPeriod);
      const hue = (c: number, r: number, n: number) => `hsl(${(190 + c * 4 + r * 10 + n * 37) % 360}, 72%, ${44 + r * 2}%)`;
      const grid = (shade: (c: number, r: number) => number, n: number, cursor = -1) => (
        <svg viewBox={`0 0 ${GW} ${GH}`} width={GW} height={GH}>
          {Array.from({ length: total }, (_, i) => {
            const c = i % cols;
            const r = Math.floor(i / cols);
            const s = shade(c, r);
            return (
              <g key={i}>
                <rect x={c * (cs + gap)} y={r * (cs + gap)} width={cs} height={cs} rx={3} fill="#151924" />
                <rect x={c * (cs + gap)} y={r * (cs + gap)} width={cs} height={cs} rx={3} fill={hue(c, r, n)} opacity={s} />
                {i === cursor ? (
                  <rect x={c * (cs + gap) - 2} y={r * (cs + gap) - 2} width={cs + 4} height={cs + 4} rx={4} fill="none" stroke={C.text} strokeWidth={3} />
                ) : null}
              </g>
            );
          })}
        </svg>
      );
      const side = (
        title: string,
        sub: string,
        color: string,
        body: React.ReactNode,
        count: number,
      ) => (
        <Panel width={790} color={color} pad="20px 26px">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div style={{ fontFamily: F.mono, fontSize: 28, letterSpacing: "0.12em", color }}>{title}</div>
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim }}>{sub}</div>
          </div>
          <div style={{ marginTop: 14 }}>{body}</div>
          <div style={{ marginTop: 12, fontFamily: F.mono, fontSize: 26, color: C.text }}>
            FRAMES SHADED: <span style={{ color }}>{count}</span>
          </div>
        </Panel>
      );
      return (
        <Wrap gap={24}>
          <Kick text="HOW A GPU ACTUALLY WORKS" />
          <Statement lines={p.lines ?? []} accent={1} size={76} />
          <div style={{ display: "flex", gap: 36, marginTop: 6 }}>
            {side(
              "CPU · ONE FAST CORE",
              "ONE PIXEL AT A TIME",
              C.amber,
              grid((c, r) => (r * cols + c < cpuK ? 1 : 0), cpuFrames, cpuK),
              cpuFrames,
            )}
            {side(
              "GPU · MANY SLOW LANES",
              "ALL AT ONCE",
              C.cyan,
              grid((_c, r) => clamp01(gpuT * 1.7 - r * 0.07), gpuFrames),
              gpuFrames,
            )}
          </div>
          <Tag text="DIAGRAM · NOT TO SCALE" color={C.dim} at={10} />
        </Wrap>
      );
    }

    /* s02 — clocks: the CPU is the faster one, per lane. */
    case "clock": {
      const row = (
        name: string,
        sub: string,
        value: string,
        period: number,
        color: string,
        tag: string,
        at: number,
      ) => {
        const W = 680;
        const H = 120;
        const off = (frame * 2.6) % period;
        let dd = "";
        for (let x = -off - period; x < W + period; x += period) {
          dd += `${dd ? " L" : "M"} ${x} 96 L ${x} 24 L ${x + period / 2} 24 L ${x + period / 2} 96 L ${x + period} 96`;
        }
        const q = prog(frame, at, 16);
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 34, opacity: q }}>
            <div style={{ width: 420 }}>
              <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 800, color: C.text }}>{name}</div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4 }}>{sub}</div>
            </div>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              <rect x={0} y={0} width={W} height={H} rx={12} fill="#0B0D14" stroke={C.panelEdge} />
              <path d={dd} fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
            </svg>
            <div style={{ width: 440 }}>
              <div style={{ fontFamily: F.mono, fontSize: 76, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
              <div style={{ marginTop: 10 }}>
                <Tag text={tag} color={C.amber} at={at + 6} />
              </div>
            </div>
          </div>
        );
      };
      const ratio = lin(frame, d, 0.32, 0.5);
      return (
        <Wrap gap={34}>
          <Kick text="START WITH THE CLOCK" />
          {row("Intel Core i9-14900K", "DESKTOP CPU · MAX TURBO", "6.00 GHz", 50, C.amber, "SPEC FIGURE · INTEL", 4)}
          {row("NVIDIA RTX 4090", "GPU · BOOST CLOCK", "2.52 GHz", 50 * (6.0 / 2.52), C.cyan, "SPEC FIGURE · NVIDIA", 18)}
          <div style={{ display: "flex", alignItems: "center", gap: 28, opacity: prog(frame, d * 0.3, 18) }}>
            <div style={{ fontFamily: F.mono, fontSize: 54, fontWeight: 700, color: C.text }}>
              6.00 ÷ 2.52 ≈ {(1 + 1.38 * ratio).toFixed(1)}×
            </div>
            <Tag text="OUR ARITHMETIC" color={C.amber} at={d * 0.3} />
          </div>
          <Note at={d * 0.42}>
            EACH CPU CORE TICKS ABOUT 2.4 TIMES AS OFTEN. SO THE GPU HAS TO WIN SOME OTHER WAY.
          </Note>
        </Wrap>
      );
    }

    /* s03 — two million identical, independent jobs. */
    case "pixels": {
      const cols = 48;
      const rows = 27;
      const cs = 17;
      const cyc = 110;
      const t = frame % cyc;
      const n = Math.floor(frame / cyc);
      const colour = (c: number, r: number) => {
        const sun = Math.hypot(c - 35, r - 8) < 4.2;
        if (sun) return C.amber;
        const hill = r > 17 + 3 * Math.sin(c / 6 + n);
        if (hill) return `hsl(${(150 + n * 20) % 360}, 45%, ${22 + (r - 17) * 1.4}%)`;
        return `hsl(${(205 + r * 3 + n * 20) % 360}, 70%, ${58 - r * 1.3}%)`;
      };
      const step = Math.floor(frame / 14) % 3;
      const prog3 = ["FETCH A COLOUR", "APPLY LIGHT", "WRITE IT OUT"];
      return (
        <Wrap gap={26}>
          <Kick text="THE SHAPE OF THE WORK" />
          <div style={{ display: "flex", gap: 44, alignItems: "center" }}>
            <div>
              <svg viewBox={`0 0 ${cols * cs} ${rows * cs}`} width={cols * cs} height={rows * cs}>
                {Array.from({ length: cols * rows }, (_, i) => {
                  const c = i % cols;
                  const r = Math.floor(i / cols);
                  const at = rnd(i * 1.37 + n * 91.1) * 90;
                  const done = t >= at;
                  const flash = done && t - at < 4;
                  return (
                    <rect
                      key={i}
                      x={c * cs}
                      y={r * cs}
                      width={cs - 1}
                      height={cs - 1}
                      fill={flash ? C.text : done ? colour(c, r) : "#121620"}
                    />
                  );
                })}
              </svg>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim }}>ONE FRAME · EACH SQUARE STANDS FOR MANY PIXELS</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 22, width: 560 }}>
              <Panel width={560} color={C.cyan}>
                <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.cyan }}>ONE PIXEL'S PROGRAM</div>
                {prog3.map((s, i) => (
                  <div
                    key={s}
                    style={{
                      marginTop: 12,
                      padding: "8px 14px",
                      borderRadius: 8,
                      fontFamily: F.mono,
                      fontSize: 32,
                      color: i === step ? C.bg : C.text,
                      background: i === step ? C.cyan : "transparent",
                    }}
                  >
                    {`${i + 1}  ${s}`}
                  </div>
                ))}
              </Panel>
              <div style={{ opacity: prog(frame, d * 0.25, 18) }}>
                <div style={{ fontFamily: F.mono, fontSize: 64, fontWeight: 700, color: C.text }}>× 2,073,600</div>
                <div style={{ marginTop: 8 }}>
                  <Tag text="1920 × 1080 · OUR ARITHMETIC" at={d * 0.25} />
                </div>
              </div>
              <div>
                <Tag text="NONE WAITS ON ANOTHER" color={C.green} at={d * 0.42} />
              </div>
            </div>
          </div>
          <Note at={d * 0.48}>SHADED HERE IN A RANDOM ORDER ON PURPOSE: FOR THIS WORK, ORDER DOES NOT MATTER.</Note>
        </Wrap>
      );
    }

    /* s04 — where a CPU spends its silicon. */
    case "cpu": {
      const active = frame < d * 0.3 ? 0 : frame < d * 0.48 ? 1 : frame < d * 0.66 ? 2 : -1;
      const card = (i: number, title: string, detail: string, mini: React.ReactNode) => {
        const q = prog(frame, d * (0.12 + i * 0.16), 16);
        const on = active === i || active === -1;
        return (
          <div
            key={title}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              padding: "16px 22px",
              borderRadius: 16,
              background: C.panel,
              border: `2px solid ${active === i ? C.amber : C.panelEdge}`,
              opacity: q * (on ? 1 : 0.5),
              transform: `translateY(${(1 - q) * 14}px)`,
              width: 780,
              boxSizing: "border-box",
            }}
          >
            <svg viewBox="0 0 230 110" width={230} height={110}>
              {mini}
            </svg>
            <div>
              <div style={{ fontFamily: F.sans, fontSize: 34, fontWeight: 800, color: C.text }}>{title}</div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4 }}>{detail}</div>
            </div>
          </div>
        );
      };
      /* mini 1: data shuttling a short hop between core and cache */
      const shuttle = 0.5 + 0.5 * Math.sin(frame * 0.25);
      const miniCache = (
        <g>
          <rect x={6} y={30} width={80} height={50} rx={6} fill={CYAN_FILL} stroke={C.cyan} />
          <SvgText x={46} y={64} anchor="middle" color={C.cyan} ls="0">CORE</SvgText>
          <rect x={124} y={30} width={102} height={50} rx={6} fill={VIOLET_FILL} stroke={C.violet} />
          <SvgText x={175} y={64} anchor="middle" color={C.violet} ls="0">CACHE</SvgText>
          <circle cx={94 + shuttle * 24} cy={55} r={7} fill={C.text} />
        </g>
      );
      /* mini 2: a fork, and the predicted path is taken */
      const cycle = Math.floor(frame / 36);
      const up = rnd(cycle * 3.3) > 0.4;
      const tt = (frame % 36) / 36;
      const bx = tt < 0.4 ? 10 + (tt / 0.4) * 90 : 100 + ((tt - 0.4) / 0.6) * 110;
      const by = tt < 0.4 ? 55 : 55 + (up ? -1 : 1) * ((tt - 0.4) / 0.6) * 38;
      const miniBranch = (
        <g>
          <path d="M 10 55 L 100 55 L 210 17 M 100 55 L 210 93" fill="none" stroke={C.dim} strokeWidth={3} />
          <path d={up ? "M 100 55 L 210 17" : "M 100 55 L 210 93"} fill="none" stroke={C.amber} strokeWidth={4} opacity={0.8} />
          <circle cx={bx} cy={by} r={8} fill={C.text} />
        </g>
      );
      /* mini 3: instructions reordered */
      const swap = (Math.floor(frame / 40) % 2) === 1;
      /* Sequenced swap: lift (0-0.3), slide (0.3-0.7), drop (0.7-1).
       * Chips only move sideways while fully separated vertically
       * (2 x 28 = 56 px > 46 px chip + gap), so outlines never cross. */
      const sw = clamp01((frame % 40) / 26);
      const lifted = sw < 0.3 ? prog(sw, 0, 0.3) : sw < 0.7 ? 1 : 1 - prog(sw, 0.7, 0.3);
      const k = sw < 0.3 ? 0 : sw < 0.7 ? prog(sw, 0.3, 0.4) : 1;
      const orderA = [0, 1, 2, 3];
      const orderB = [1, 0, 3, 2];
      const miniOoo = (
        <g>
          {[0, 1, 2, 3].map((i) => {
            const from = (swap ? orderA : orderB).indexOf(i);
            const to = (swap ? orderB : orderA).indexOf(i);
            const pos = from + (to - from) * k;
            /* swapping chips pass over/under each other, never through */
            const lift = from === to ? 0 : lifted * 28 * (to > from ? -1 : 1);
            return (
              <g key={i}>
                <rect x={8 + pos * 55} y={32 + lift} width={46} height={46} rx={6} fill={AMBER_FILL} stroke={C.amber} />
                <SvgText x={31 + pos * 55} y={64 + lift} anchor="middle" color={C.text} ls="0">{`${i + 1}`}</SvgText>
              </g>
            );
          })}
        </g>
      );
      return (
        <Wrap gap={28}>
          <Kick text="WHERE A CPU SPENDS ITS SILICON" />
          <div style={{ display: "flex", gap: 44, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <CpuDie thread glow={active === 1 || active === 2 ? 1 : 0} />
              <Tag text="SCHEMATIC · ONE THREAD SHOWN" color={C.dim} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {card(0, "Big caches", "KEEP DATA CLOSE TO THE CORE", miniCache)}
              {card(1, "Branch predictors", "GUESS WHERE THE CODE GOES NEXT", miniBranch)}
              {card(2, "Out-of-order logic", "RUNS READY WORK FIRST", miniOoo)}
            </div>
          </div>
          <Note color={C.amber} at={d * 0.68}>
            ALL OF IT SERVES ONE GOAL: FINISH ONE THREAD SOONER. THAT IS A LATENCY MACHINE.
          </Note>
        </Wrap>
      );
    }

    /* s05 — the same silicon, spent the other way. */
    case "dies": {
      const legend = (color: string, fill: string, text: string) => (
        <div key={text} style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 28, height: 28, borderRadius: 5, background: fill, border: `2px solid ${color}` }} />
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.text }}>{text}</div>
        </div>
      );
      const caption = (text: string, color: string, at: number) => (
        <div style={{ fontFamily: F.sans, fontSize: 36, fontWeight: 800, color, opacity: prog(frame, at, 16), marginTop: 8 }}>
          {text}
        </div>
      );
      return (
        <Wrap gap={22}>
          <Kick text="THE SAME SILICON, SPENT THE OTHER WAY" />
          <div style={{ display: "flex", gap: 56 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: 0.55 + 0.45 * (1 - prog(frame, d * 0.2, 20)) }}>
              <CpuDie />
              {caption("CPU · built for latency", C.amber, 0)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: prog(frame, 6, 18) }}>
              <GpuDie />
              {caption("GPU · built for throughput", C.cyan, d * 0.4)}
            </div>
          </div>
          <div style={{ display: "flex", gap: 46 }}>
            {legend(C.amber, AMBER_FILL, "CONTROL")}
            {legend(C.violet, VIOLET_FILL, "CACHE")}
            {legend(C.cyan, C.cyan, "ARITHMETIC UNITS")}
          </div>
          <Tag text="SCHEMATIC · AFTER NVIDIA CUDA C++ PROGRAMMING GUIDE, FIGURE 1" color={C.amber} at={d * 0.3} />
        </Wrap>
      );
    }

    /* s06 — origin: GeForce 8800, November 2006, SIMT. */
    case "origin": {
      const pulse = frame / 3.5;
      return (
        <Wrap gap={30}>
          <Kick text="WHERE THIS DESIGN CAME FROM" />
          <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
            <div style={{ width: 640 }}>
              <div style={{ fontFamily: F.mono, fontSize: 36, color: C.amber, letterSpacing: "0.1em" }}>NOVEMBER 2006</div>
              <div style={{ fontFamily: F.sans, fontSize: 78, fontWeight: 800, color: C.text, letterSpacing: "-0.03em", marginTop: 6 }}>
                GeForce 8800
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 6 }}>NVIDIA TESLA ARCHITECTURE</div>
              <div style={{ marginTop: 40, opacity: prog(frame, d * 0.42, 18) }}>
                <div style={{ fontFamily: F.mono, fontSize: 104, fontWeight: 700, color: C.cyan, lineHeight: 1 }}>SIMT</div>
                <div style={{ fontFamily: F.sans, fontSize: 34, fontWeight: 700, color: C.text, marginTop: 10, whiteSpace: "nowrap" }}>
                  Single instruction, multiple threads
                </div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <svg viewBox="0 0 900 400" width={900} height={400}>
                {Array.from({ length: 16 }, (_, k) => {
                  const x = (k % 8) * 112 + 4;
                  const y = Math.floor(k / 8) * 200 + 6;
                  const ph = (((pulse - k) % 16) + 16) % 16;
                  const on = ph < 3 ? 1 - ph / 3 : 0;
                  const appear = prog(frame, 4 + k * 1.5, 12);
                  return (
                    <g key={k} opacity={appear}>
                      <rect x={x} y={y} width={100} height={186} rx={10} fill={C.panel} stroke={on > 0 ? C.cyan : C.panelEdge} strokeWidth={2} />
                      <SvgText x={x + 50} y={y + 36} anchor="middle" color={C.dim} ls="0.06em">SM</SvgText>
                      {Array.from({ length: 8 }, (_, j) => (
                        <circle
                          key={j}
                          cx={x + 30 + (j % 2) * 40}
                          cy={y + 66 + Math.floor(j / 2) * 32}
                          r={12}
                          fill={C.cyan}
                          opacity={0.3 + 0.7 * on}
                        />
                      ))}
                    </g>
                  );
                })}
              </svg>
              <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: prog(frame, d * 0.2, 16) }}>
                <div style={{ fontFamily: F.mono, fontSize: 34, color: C.text }}>16 SMs × 8 CORES = 128</div>
                <Tag text="SPEC FIGURE · IEEE MICRO 2008" at={d * 0.2} />
              </div>
            </div>
          </div>
          <Note at={d * 0.42}>
            LINDHOLM, NICKOLLS, OBERMAN &amp; MONTRYM · “NVIDIA TESLA: A UNIFIED GRAPHICS AND COMPUTING ARCHITECTURE” · IEEE MICRO, 2008
          </Note>
        </Wrap>
      );
    }

    /* s07 — one instruction, thirty-two threads. */
    case "warp": {
      const per = 45;
      const k = Math.floor(frame / per) % 3;
      const n = Math.floor(frame / (per * 3));
      const local = frame % per;
      const sig = clamp01(local / 12);
      const flash = local >= 12 && local < 22 ? 1 - (local - 12) / 10 : 0;
      const program = ["LD    r0, colour[i]", "FMUL  r1, r0, 0.8", "ST    out[i], r1"];
      const value = (i: number) => {
        const x = 0.1 + rnd(i * 3.1 + n * 7.7) * 0.89;
        if (k === 0) return x.toFixed(2);
        if (k === 1) return (x * 0.8).toFixed(2);
        return (x * 0.8).toFixed(2);
      };
      const laneW = 86;
      const laneGap = 10;
      const laneH = 108;
      const x0 = 30;
      const rowY = [190, 350];
      const W = 16 * (laneW + laneGap) - laneGap + x0 * 2;
      return (
        <Wrap gap={22}>
          <Kick text="THE MECHANISM: A WARP" />
          <svg viewBox={`0 0 ${W} 480`} width={W} height={480}>
            {/* decode box */}
            <rect x={W / 2 - 330} y={6} width={660} height={118} rx={14} fill={AMBER_FILL} stroke={C.amber} strokeWidth={2} />
            <SvgText x={W / 2} y={44} anchor="middle" color={C.amber} ls="0.14em">FETCH + DECODE · ONCE</SvgText>
            <SvgText x={W / 2} y={98} anchor="middle" size={40} color={C.text} weight={700} ls="0">
              {program[k]}
            </SvgText>
            {/* bus */}
            <line x1={W / 2} y1={124} x2={W / 2} y2={160} stroke={C.amber} strokeWidth={3} />
            <line x1={x0 - 14} y1={160} x2={W - x0 + 14} y2={160} stroke={C.amber} strokeWidth={3} opacity={0.7} />
            <line x1={x0 - 14} y1={160} x2={x0 - 14} y2={330} stroke={C.amber} strokeWidth={3} opacity={0.7} />
            <line x1={x0 - 14} y1={330} x2={W - x0 + 14} y2={330} stroke={C.amber} strokeWidth={3} opacity={0.7} />
            {/* the instruction travelling out along the bus */}
            <circle cx={W / 2 - (W / 2 - x0) * sig} cy={160} r={8} fill={C.amber} opacity={1 - flash} />
            <circle cx={W / 2 + (W / 2 - x0) * sig} cy={160} r={8} fill={C.amber} opacity={1 - flash} />
            {Array.from({ length: 32 }, (_, i) => {
              const r = Math.floor(i / 16);
              const c = i % 16;
              const x = x0 + c * (laneW + laneGap);
              const y = rowY[r];
              return (
                <g key={i}>
                  <line x1={x + laneW / 2} y1={r === 0 ? 160 : 330} x2={x + laneW / 2} y2={y} stroke={C.amber} strokeWidth={2} opacity={0.45} />
                  <rect
                    x={x}
                    y={y}
                    width={laneW}
                    height={laneH}
                    rx={8}
                    fill={C.panel}
                    stroke={C.cyan}
                    strokeWidth={2 + flash * 2}
                  />
                  <rect x={x} y={y} width={laneW} height={laneH} rx={8} fill={C.cyan} opacity={0.08 + flash * 0.3} />
                  <SvgText x={x + laneW / 2} y={y + 36} anchor="middle" color={C.dim} ls="0">{`T${i}`}</SvgText>
                  <SvgText x={x + laneW / 2} y={y + 84} anchor="middle" size={28} color={k === 2 ? C.green : C.text} weight={700} ls="0">
                    {value(i)}
                  </SvgText>
                </g>
              );
            })}
          </svg>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap", justifyContent: "center" }}>
            <Tag text="WARP = 32 THREADS · SPEC FIGURE · CUDA C++ PROGRAMMING GUIDE" at={d * 0.2} />
            <Tag text="AMD: “WAVEFRONT”, 32 OR 64 WIDE · AMD RDNA WHITEPAPER" color={C.violet} at={d * 0.62} />
          </div>
          <Note at={d * 0.4}>SAME INSTRUCTION, 32 DIFFERENT PIECES OF DATA. THE CONTROL LOGIC IS PAID FOR ONCE.</Note>
        </Wrap>
      );
    }

    /* s08 — reading the spec sheet: 16,384 "cores" = 128 SMs. */
    case "sm": {
      const regroup = prog(frame, 4, 24);
      const eqIn = prog(frame, d * 0.15, 20);
      const scan = Math.floor(frame / 2) % 128;
      const focus = 37;
      const tileW = 41;
      const tileH = 50;
      const g = 6;
      const GW = 16 * (tileW + g) - g;
      const GH = 8 * (tileH + g) - g;
      return (
        <Wrap gap={22}>
          <Kick text="HOW TO READ A GPU SPEC SHEET" />
          <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
            <div style={{ fontFamily: F.mono, fontSize: 60, fontWeight: 700, color: C.text }}>
              16,384 <span style={{ color: C.dim, fontSize: 40 }}>“CUDA CORES”</span>
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 44, color: C.cyan, opacity: eqIn }}>
              = 128 SMs × 128 LANES
            </div>
          </div>
          <Tag text="SPEC FIGURE · NVIDIA ADA WHITEPAPER (RTX 4090)" at={d * 0.1} />
          <div style={{ display: "flex", gap: 44, alignItems: "center", marginTop: 6 }}>
            <svg viewBox={`0 0 ${GW} ${GH}`} width={GW} height={GH}>
              {Array.from({ length: 128 }, (_, k) => {
                const x = (k % 16) * (tileW + g);
                const y = Math.floor(k / 16) * (tileH + g);
                const hot = k === focus;
                const near = Math.abs(k - scan) < 3 ? 1 - Math.abs(k - scan) / 3 : 0;
                /* before the regroup: one undivided field of "cores" */
                const sep = regroup;
                return (
                  <g key={k}>
                    <rect
                      x={x - g / 2 * (1 - sep)}
                      y={y - g / 2 * (1 - sep)}
                      width={tileW + g * (1 - sep)}
                      height={tileH + g * (1 - sep)}
                      rx={4 * sep}
                      fill={C.cyan}
                      opacity={hot && sep > 0.5 ? 0.85 : 0.14 + 0.25 * near}
                    />
                    {[0, 1, 2, 3].map((b) => (
                      <rect key={b} x={x + 4} y={y + 5 + b * 11} width={tileW - 8} height={7} rx={2} fill={C.bg} opacity={0.35 * sep} />
                    ))}
                  </g>
                );
              })}
            </svg>
            <div style={{ opacity: prog(frame, 10, 20) }}>
              <div style={{ fontFamily: F.mono, fontSize: 28, color: C.cyan, letterSpacing: "0.12em", marginBottom: 12 }}>
                ONE STREAMING MULTIPROCESSOR (SM)
              </div>
              <svg viewBox="0 0 780 360" width={780} height={360}>
                {[0, 1, 2, 3].map((b) => {
                  const y = b * 90;
                  const beat = (frame + b * 5) % 20;
                  const lit = beat < 8 ? 1 - beat / 8 : 0;
                  return (
                    <g key={b}>
                      <rect x={0} y={y} width={212} height={78} rx={8} fill={AMBER_FILL} stroke={C.amber} strokeWidth={1.5 + lit * 2} />
                      <SvgText x={106} y={y + 33} anchor="middle" color={C.amber} ls="0">WARP</SvgText>
                      <SvgText x={106} y={y + 63} anchor="middle" color={C.amber} ls="0">SCHEDULER</SvgText>
                      {Array.from({ length: 32 }, (_, i) => (
                        <rect
                          key={i}
                          x={228 + (i % 16) * 25}
                          y={y + 2 + Math.floor(i / 16) * 40}
                          width={21}
                          height={34}
                          rx={3}
                          fill={C.cyan}
                          opacity={0.25 + 0.7 * lit}
                        />
                      ))}
                      <rect x={638} y={y} width={140} height={78} rx={8} fill={VIOLET_FILL} stroke={C.violet} strokeWidth={1.5} />
                      <SvgText x={708} y={y + 33} anchor="middle" color={C.violet} ls="0">64 KB</SvgText>
                      <SvgText x={708} y={y + 63} anchor="middle" color={C.violet} ls="0">REGS</SvgText>
                    </g>
                  );
                })}
              </svg>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 6 }}>
                4 SCHEDULERS × 32 LANES = 128 PER SM · ADA WHITEPAPER
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: prog(frame, d * 0.7, 18) }}>
            <div style={{ fontFamily: F.mono, fontSize: 40, fontWeight: 700, color: C.text }}>48 WARPS RESIDENT PER SM</div>
            <Tag text="SPEC FIGURE · CUDA GUIDE, COMPUTE CAPABILITY 8.9" at={d * 0.7} />
          </div>
        </Wrap>
      );
    }

    /* s09 — memory is far away: "typically hundreds of clock cycles". */
    case "latency": {
      const W = 1560;
      const L = 120;
      const tt = (frame % L) / L;
      const out = tt < 0.5;
      const px = out ? 300 + (tt / 0.5) * 960 : 1260 - ((tt - 0.5) / 0.5) * 960;
      const waitBlink = 0.55 + 0.45 * Math.sin(frame * 0.3);
      const axisW = 1100;
      const cx = (cyc: number) => 380 + (cyc / 600) * axisW;
      const grow = lin(frame, d, 0.2, 0.5);
      const shimmer = (frame * 4) % 200;
      return (
        <Wrap gap={22}>
          <Kick text="WHY KEEP SO MANY? MEMORY IS FAR AWAY" />
          <svg viewBox={`0 0 ${W} 250`} width={W} height={250}>
            <rect x={20} y={30} width={280} height={190} rx={14} fill={C.panel} stroke={C.cyan} strokeWidth={2} />
            <SvgText x={160} y={80} anchor="middle" size={34} color={C.cyan} weight={700}>SM</SvgText>
            <SvgText x={160} y={130} anchor="middle" color={C.text}>WARP 7</SvgText>
            <SvgText x={160} y={172} anchor="middle" color={C.amber} opacity={waitBlink}>WAITING…</SvgText>
            <rect x={1260} y={30} width={280} height={190} rx={14} fill={C.panel} stroke={C.violet} strokeWidth={2} />
            <SvgText x={1400} y={100} anchor="middle" size={30} color={C.violet} weight={700}>GRAPHICS</SvgText>
            <SvgText x={1400} y={140} anchor="middle" size={30} color={C.violet} weight={700}>MEMORY</SvgText>
            <SvgText x={1400} y={186} anchor="middle" color={C.dim}>OFF-CHIP</SvgText>
            <line x1={300} y1={125} x2={1260} y2={125} stroke={C.panelEdge} strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={-frame * 2} />
            <circle cx={px} cy={125} r={16} fill={out ? C.amber : C.cyan} />
            <SvgText x={Math.max(400, Math.min(1160, px))} y={176} anchor="middle" color={out ? C.amber : C.cyan} ls="0.08em">{out ? "REQUEST" : "DATA"}</SvgText>
          </svg>
          <svg viewBox={`0 0 ${W} 250`} width={W} height={250}>
            <SvgText x={0} y={52} color={C.text}>ADD / MULTIPLY</SvgText>
            <rect x={380} y={26} width={Math.max(4, cx(4) - 380)} height={40} fill={C.cyan} />
            <SvgText x={cx(4) + 18} y={55} color={C.cyan}>≈ 4 CYCLES · CUDA GUIDE (CC 7.x)</SvgText>
            <SvgText x={0} y={132} color={C.text}>READ MEMORY</SvgText>
            <defs>
              <linearGradient id="lat-fade" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor={C.amber} stopOpacity={0.95} />
                <stop offset="0.55" stopColor={C.amber} stopOpacity={0.75} />
                <stop offset="1" stopColor={C.amber} stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <rect x={380} y={106} width={(cx(600) - 380) * grow} height={40} fill="url(#lat-fade)" />
            <rect x={380 + shimmer * 5.5} y={106} width={60} height={40} fill={C.text} opacity={0.12 * grow} />
            {[0, 100, 200, 300, 400, 500, 600].map((c) => (
              <g key={c}>
                <line x1={cx(c)} y1={160} x2={cx(c)} y2={172} stroke={C.dim} strokeWidth={2} />
                <SvgText x={cx(c)} y={204} anchor="middle" color={C.dim} ls="0">{`${c}`}</SvgText>
              </g>
            ))}
            <SvgText x={cx(600)} y={242} anchor="end" color={C.dim}>CLOCK CYCLES</SvgText>
          </svg>
          <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: prog(frame, d * 0.3, 18) }}>
            <div style={{ fontFamily: F.sans, fontSize: 40, fontWeight: 800, color: C.amber }}>
              “typically hundreds of clock cycles”
            </div>
            <Tag text="SPEC FIGURE · CUDA C++ PROGRAMMING GUIDE §5.2.3" at={d * 0.3} />
          </div>
          <div style={{ display: "flex", gap: 30, opacity: prog(frame, d * 0.7, 18) }}>
            <Tag text="CPU: FIGHTS THE WAIT WITH CACHES AND PREDICTION" color={C.violet} at={d * 0.7} />
            <Tag text="GPU: DOES NOT FIGHT IT" color={C.cyan} at={d * 0.82} />
          </div>
        </Wrap>
      );
    }

    /* s10 — the reveal: it switches. */
    case "switch": {
      const joinFrac = 0.18;
      const util = useUtil(8, joinFrac, 46, 0.4);
      const legend = (color: string, text: string, kind: "solid" | "thin" | "outline" | "dim") => (
        <div key={text} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg viewBox="0 0 30 30" width={30} height={30}>
            {kind === "solid" ? <rect x={2} y={2} width={26} height={26} rx={4} fill={color} /> : null}
            {kind === "thin" ? <rect x={0} y={9} width={30} height={12} fill={color} opacity={0.5} /> : null}
            {kind === "outline" ? <rect x={3} y={3} width={24} height={24} rx={4} fill="none" stroke={color} strokeWidth={2} /> : null}
            {kind === "dim" ? <rect x={3} y={11} width={24} height={8} rx={2} fill={color} opacity={0.35} /> : null}
          </svg>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.text }}>{text}</div>
        </div>
      );
      return (
        <Wrap gap={18}>
          <Kick text="IT SWITCHES" />
          <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <div style={{ display: "flex", gap: 26 }}>
              {legend(C.cyan, "ISSUING", "solid")}
              {legend(C.amber, "WAITING ON MEMORY", "thin")}
              {legend(C.dim, "READY", "dim")}
              {legend(C.red, "IDLE SLOT", "outline")}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 34, fontWeight: 700, color: util > 0.9 ? C.cyan : C.red }}>
              SCHEDULER BUSY {Math.round(util * 100)}%
            </div>
          </div>
          <IssueChart warps={8} joinFrac={joinFrac} rowH={40} rowGap={9} slotW={26} visible={46} labelW={200} speed={0.4} />
          <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: prog(frame, d * 0.45, 18) }}>
            <div style={{ fontFamily: F.sans, fontSize: 34, fontWeight: 800, color: C.text }}>
              “switching from one execution context to another has no cost”
            </div>
          </div>
          <div style={{ display: "flex", gap: 22 }}>
            <Tag text="SPEC FIGURE · CUDA GUIDE §4.2" at={d * 0.45} />
            <Tag text="DIAGRAM · MEMORY WAIT SHORTENED TO FIT" color={C.dim} at={4} />
          </div>
        </Wrap>
      );
    }

    /* s11 — where the silicon goes: registers, and resident threads. */
    case "registers": {
      const grow = lin(frame, d, 0.04, 0.28);
      const fill = lin(frame, d, 0.3, 0.7);
      const threads = Math.round(fill * 196608);
      const tilesFull = Math.floor(fill * 128);
      const BW = 1000;
      const cells = 64;
      return (
        <Wrap gap={22}>
          <Kick text="THAT IS WHERE THE SILICON GOES" />
          <svg viewBox="0 0 1500 200" width={1500} height={200}>
            <SvgText x={0} y={58} size={30} color={C.cyan} weight={700}>REGISTER FILE</SvgText>
            <rect x={330} y={20} width={BW * grow} height={60} rx={6} fill={C.cyan} opacity={0.2} />
            {Array.from({ length: cells }, (_, i) => {
              const x = 330 + i * (BW / cells);
              if (x > 330 + BW * grow - 4) return null;
              const a = wobble(i * 1.7, frame / 3);
              return <rect key={i} x={x + 2} y={26} width={BW / cells - 4} height={48} rx={2} fill={C.cyan} opacity={0.25 + 0.6 * a} />;
            })}
            <SvgText x={330 + BW * grow + 16} y={60} size={34} color={C.text} weight={700} opacity={grow}>256 KB</SvgText>
            <SvgText x={0} y={158} size={30} color={C.violet} weight={700}>L1 / SHARED</SvgText>
            <rect x={330} y={120} width={(BW / 2) * grow} height={60} rx={6} fill={C.violet} opacity={0.55} />
            <SvgText x={330 + (BW / 2) * grow + 16} y={160} size={34} color={C.text} weight={700} opacity={grow}>128 KB</SvgText>
          </svg>
          <Tag text="PER SM · SPEC FIGURE · NVIDIA ADA WHITEPAPER" at={d * 0.1} />
          <div style={{ display: "flex", gap: 46, alignItems: "center", marginTop: 8 }}>
            <svg viewBox="0 0 752 300" width={752} height={300}>
              {Array.from({ length: 128 }, (_, k) => {
                const x = (k % 16) * 47;
                const y = Math.floor(k / 16) * 37.5;
                const on = k < tilesFull;
                const sh = 0.5 + 0.5 * Math.sin(frame * 0.2 - k * 0.3);
                return (
                  <g key={k}>
                    <rect x={x} y={y} width={42} height={32} rx={4} fill="#151924" />
                    {on
                      ? Array.from({ length: 6 }, (_, j) => (
                          <rect key={j} x={x + 3} y={y + 3 + j * 4.6} width={36} height={3.2} rx={1} fill={C.cyan} opacity={0.45 + 0.45 * sh} />
                        ))
                      : null}
                  </g>
                );
              })}
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <Stat
                label="THREADS RESIDENT · RTX 4090"
                value={fmt(threads)}
                note="128 SMs × 1,536 · OUR ARITHMETIC"
                color={C.cyan}
                at={d * 0.28}
                width={640}
                valueSize={70}
              />
              <Stat
                label="CPU · CORE i9-14900K"
                value="32 threads"
                note="SPEC FIGURE · INTEL"
                color={C.amber}
                at={d * 0.6}
                width={640}
                valueSize={50}
              />
            </div>
          </div>
        </Wrap>
      );
    }

    /* s12 — the price: branch divergence. */
    case "diverge": {
      const P = 48;
      const pass = Math.floor(frame / P) % 2;
      const within = (frame % P) / P;
      /* exactly 16 lanes take each path, scattered */
      const order = Array.from({ length: 32 }, (_, i) => i).sort((a, b) => rnd(a * 5.3 + 2) - rnd(b * 5.3 + 2));
      const isA = new Set(order.slice(0, 16));
      const code = [
        { t: "if (x[i] > 0)", path: -1 },
        { t: "    y = shade_a(x[i]);", path: 0 },
        { t: "else", path: -1 },
        { t: "    y = shade_b(x[i]);", path: 1 },
      ];
      const pathCol = pass === 0 ? C.cyan : C.violet;
      return (
        <Wrap gap={26}>
          <Kick text="THE PRICE: A BRANCH" />
          <div style={{ display: "flex", gap: 46, alignItems: "center" }}>
            <Panel width={560} pad="20px 24px">
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, letterSpacing: "0.12em", marginBottom: 8 }}>EVERY THREAD RUNS</div>
              {code.map((l, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: F.mono,
                    fontSize: 30,
                    whiteSpace: "pre",
                    padding: "6px 10px",
                    borderRadius: 6,
                    color: l.path === pass ? C.bg : C.text,
                    background: l.path === pass ? pathCol : "transparent",
                  }}
                >
                  {l.t}
                </div>
              ))}
            </Panel>
            <div>
              <svg viewBox="0 0 960 240" width={960} height={240}>
                {Array.from({ length: 32 }, (_, i) => {
                  const x = (i % 16) * 60;
                  const y = Math.floor(i / 16) * 110;
                  const a = isA.has(i);
                  const on = (a && pass === 0) || (!a && pass === 1);
                  const col = a ? C.cyan : C.violet;
                  const beat = 0.75 + 0.25 * Math.sin(frame * 0.5 + i);
                  return (
                    <g key={i}>
                      <rect x={x} y={y} width={52} height={96} rx={6} fill={on ? col : "#151924"} opacity={on ? beat : 1} stroke={on ? col : C.panelEdge} strokeWidth={2} />
                      <SvgText x={x + 26} y={y + 44} anchor="middle" size={30} weight={700} color={on ? C.bg : C.dim} ls="0">
                        {a ? "A" : "B"}
                      </SvgText>
                      <SvgText x={x + 26} y={y + 80} anchor="middle" size={26} color={on ? C.bg : C.faint} ls="0">
                        {on ? "ON" : "OFF"}
                      </SvgText>
                    </g>
                  );
                })}
              </svg>
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                {[0, 1].map((k) => (
                  <div key={k} style={{ flex: 1, height: 44, borderRadius: 8, background: "rgba(255,255,255,0.05)", position: "relative", overflow: "hidden" }}>
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: `${(k < pass ? 1 : k === pass ? within : 0) * 100}%`,
                        background: k === 0 ? C.cyan : C.violet,
                        opacity: 0.5,
                      }}
                    />
                    <div style={{ position: "absolute", left: 14, top: 7, fontFamily: F.mono, fontSize: 26, color: C.text }}>
                      {k === 0 ? "PASS 1 · PATH A" : "PASS 2 · PATH B"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 28 }}>
            <div style={{ opacity: 0.4 + 0.6 * prog(frame, d * 0.3, 16) }}>
              <Stat label="ACTIVE LANES" value="16 / 32" note="50% · OUR ARITHMETIC" color={C.amber} at={4} width={520} />
            </div>
            <div style={{ opacity: 0.4 + 0.6 * prog(frame, d * 0.42, 16) }}>
              <Stat label="TIME" value="2 passes, not 1" note="EQUAL PATHS · OUR ARITHMETIC" color={C.red} at={10} width={620} />
            </div>
          </div>
          <Note at={8}>
            “THE WARP EXECUTES EACH BRANCH PATH TAKEN, DISABLING THREADS THAT ARE NOT ON THAT PATH.”
            <br />
            CUDA C++ PROGRAMMING GUIDE §4.1
          </Note>
        </Wrap>
      );
    }

    /* s13 — division of labour. */
    case "split": {
      /* CPU: a branchy path, decided step by step. */
      const cyc = 90;
      const n = Math.floor(frame / cyc);
      const tt = (frame % cyc) / cyc;
      const nodes = Array.from({ length: 6 }, (_, k) => ({
        x: 50 + k * 124,
        y: k === 0 ? 110 : rnd(n * 13.1 + k * 2.7) > 0.5 ? 50 : 170,
      }));
      const segF = tt * (nodes.length - 1);
      const si = Math.min(nodes.length - 2, Math.floor(segF));
      const su = segF - si;
      const dx = nodes[si].x + (nodes[si + 1].x - nodes[si].x) * su;
      const dy = nodes[si].y + (nodes[si + 1].y - nodes[si].y) * su;
      const beat = 0.5 + 0.5 * Math.sin(frame * 0.3);
      const item = (t: string, at: number, color: string) => (
        <div
          key={t}
          style={{
            fontFamily: F.sans,
            fontSize: 38,
            fontWeight: 800,
            color: C.text,
            opacity: prog(frame, at, 14),
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: 6, background: color }} />
          {t}
        </div>
      );
      return (
        <Wrap gap={26}>
          <Kick text="SO EACH CHIP GETS THE WORK IT IS BUILT FOR" />
          <div style={{ display: "flex", gap: 40 }}>
            <Panel width={790} color={C.amber}>
              <div style={{ fontFamily: F.mono, fontSize: 28, color: C.amber, letterSpacing: "0.14em" }}>THE CPU GETS</div>
              <svg viewBox="0 0 730 220" width={730} height={220} style={{ marginTop: 8 }}>
                {nodes.slice(0, -1).map((a, k) => (
                  <line key={k} x1={a.x} y1={a.y} x2={nodes[k + 1].x} y2={nodes[k + 1].y} stroke={C.amber} strokeWidth={3} opacity={0.5} />
                ))}
                {nodes.map((a, k) => (
                  <rect key={k} x={a.x - 16} y={a.y - 16} width={32} height={32} transform={`rotate(45 ${a.x} ${a.y})`} fill={AMBER_FILL} stroke={C.amber} strokeWidth={2} />
                ))}
                <circle cx={dx} cy={dy} r={11} fill={C.text} />
              </svg>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginBottom: 14 }}>EACH STEP DEPENDS ON THE LAST</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {item("Operating system", d * 0.05, C.amber)}
                {item("Browser", d * 0.12, C.amber)}
                {item("Game logic", d * 0.19, C.amber)}
              </div>
            </Panel>
            <Panel width={790} color={C.cyan}>
              <div style={{ fontFamily: F.mono, fontSize: 28, color: C.cyan, letterSpacing: "0.14em" }}>THE GPU GETS</div>
              <svg viewBox="0 0 730 220" width={730} height={220} style={{ marginTop: 8 }}>
                {Array.from({ length: 20 * 5 }, (_, i) => {
                  const c = i % 20;
                  const r = Math.floor(i / 20);
                  return <circle key={i} cx={30 + c * 35.5} cy={30 + r * 40} r={11} fill={C.cyan} opacity={0.25 + 0.7 * beat} />;
                })}
              </svg>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginBottom: 14 }}>THE SAME STEP, ALL AT ONCE</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {item("Pixels", d * 0.45, C.cyan)}
                {item("Matrices", d * 0.85, C.cyan)}
              </div>
            </Panel>
          </div>
        </Wrap>
      );
    }

    /* s14 — stakes: AlexNet on two gaming cards. */
    case "alexnet": {
      const growA = lin(frame, d, 0.4, 0.6);
      const growB = lin(frame, d, 0.6, 0.8);
      const card = (y: number, key: number) => (
        <g key={key}>
          <rect x={0} y={y} width={330} height={110} rx={12} fill={C.panel} stroke={C.panelEdge} strokeWidth={2} />
          {[85, 245].map((fx) => (
            <g key={fx} transform={`rotate(${(frame * 9 + fx) % 360} ${fx} ${y + 55})`}>
              <circle cx={fx} cy={y + 55} r={40} fill="#0B0D14" stroke={C.dim} strokeWidth={2} />
              {[0, 72, 144, 216, 288].map((a) => (
                <path
                  key={a}
                  d={`M ${fx} ${y + 55} L ${fx + 34} ${y + 47} Q ${fx + 30} ${y + 62} ${fx} ${y + 55} Z`}
                  transform={`rotate(${a} ${fx} ${y + 55})`}
                  fill={C.dim}
                  opacity={0.7}
                />
              ))}
            </g>
          ))}
        </g>
      );
      /* matrix multiply: one output cell at a time, row × column */
      const N = 6;
      const cell = 34;
      const step = Math.floor(frame / 6) % (N * N);
      const ri = Math.floor(step / N);
      const ci = step % N;
      const mat = (ox: number, hiRow: number, hiCol: number, color: string, fillUpTo = -1) =>
        Array.from({ length: N * N }, (_, i) => {
          const r = Math.floor(i / N);
          const c = i % N;
          const hi = r === hiRow || c === hiCol;
          const filled = fillUpTo >= 0 && i <= fillUpTo;
          return (
            <rect
              key={i}
              x={ox + c * (cell + 3)}
              y={r * (cell + 3)}
              width={cell}
              height={cell}
              rx={3}
              fill={hi || filled ? color : "#151924"}
              opacity={hi ? 0.9 : filled ? 0.45 : 1}
            />
          );
        });
      return (
        <Wrap gap={26}>
          <Kick text="2012: THE OTHER JOB MADE OF IDENTICAL MATH" />
          <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
            <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
              <svg viewBox="0 0 330 250" width={330} height={250}>
                {card(0, 0)}
                {card(136, 1)}
              </svg>
              <div>
                <div style={{ fontFamily: F.sans, fontSize: 64, fontWeight: 800, color: C.text }}>AlexNet</div>
                <div style={{ fontFamily: F.mono, fontSize: 30, color: C.text, marginTop: 8 }}>2 × GTX 580 3GB</div>
                <div style={{ fontFamily: F.mono, fontSize: 30, color: C.text, marginTop: 6 }}>5–6 DAYS TO TRAIN</div>
                <div style={{ marginTop: 12 }}>
                  <Tag text="PAPER FIGURE" at={d * 0.15} />
                </div>
              </div>
            </div>
            <div style={{ width: 700 }}>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, letterSpacing: "0.1em", marginBottom: 14 }}>
                IMAGENET 2012 · TOP-5 TEST ERROR (LOWER IS BETTER)
              </div>
              {[
                { name: "ALEXNET", v: 15.3, g: growA, col: C.cyan },
                { name: "NEXT BEST", v: 26.2, g: growB, col: C.dim },
              ].map((b) => (
                <div key={b.name} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 14 }}>
                  <div style={{ width: 190, fontFamily: F.mono, fontSize: 28, color: C.text }}>{b.name}</div>
                  <div style={{ width: (b.v / 30) * 380 * b.g, height: 50, borderRadius: 6, background: b.col, opacity: 0.85 }} />
                  <div style={{ fontFamily: F.mono, fontSize: 36, fontWeight: 700, color: C.text, opacity: b.g }}>{`${b.v}%`}</div>
                </div>
              ))}
              <Tag text="STUDY FIGURE · KRIZHEVSKY ET AL., NIPS 2012" at={d * 0.45} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 40, marginTop: 6 }}>
            <svg viewBox="0 0 760 222" width={760} height={222}>
              {mat(0, ri, -1, C.violet)}
              <SvgText x={238} y={124} size={40} color={C.text} anchor="middle" ls="0">×</SvgText>
              {mat(264, -1, ci, C.violet)}
              <SvgText x={500} y={124} size={40} color={C.text} anchor="middle" ls="0">=</SvgText>
              {mat(526, -1, -1, C.cyan, step)}
            </svg>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim, maxWidth: 640, lineHeight: 1.45 }}>
              EVERY OUTPUT CELL IS THE SAME MULTIPLY-ADDS ON DIFFERENT NUMBERS. THAT IS A GPU-SHAPED JOB.
            </div>
          </div>
        </Wrap>
      );
    }

    /* s15 — the line to remember. */
    case "end":
      return (
        <Wrap gap={26}>
          <Kick text="WHAT A GPU ACTUALLY IS" />
          <Statement
            lines={p.lines ?? []}
            accent={1}
            size={84}
          />
          <div style={{ fontFamily: F.sans, fontSize: 40, color: C.dim, opacity: prog(frame, 24, 16), textAlign: "center" }}>
            Each lane is slow. When one warp waits for memory, another is already running.
          </div>
          <div style={{ opacity: 0.85 }}>
            <IssueChart warps={8} rowH={14} rowGap={5} slotW={18} visible={70} labelW={0} labels={false} speed={0.5} />
          </div>
          <Note at={d * 0.3}>
            SOURCES: NVIDIA CUDA GUIDE · NVIDIA ADA WHITEPAPER · IEEE MICRO 2008 · NIPS 2012 · INTEL
          </Note>
        </Wrap>
      );

    default:
      return (
        <Wrap>
          <Statement lines={p.lines ?? []} />
        </Wrap>
      );
  }
};
