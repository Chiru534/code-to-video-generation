import React from "react";
import { AbsoluteFill, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground } from "../../kit/film";
import { lin, ph, prog, rnd } from "../../kit/core";

/* Why a phone drains overnight: it is never asleep.
 *
 * Every figure below is sourced in upload.json and labelled ON SCREEN:
 *   STUDY FIGURE  — Huang et al., MobiSys 2012 (4G LTE power model, one
 *                   test phone on one network); Ding et al., SIGMETRICS 2013.
 *   SPEC          — 3GPP TS 36.304 / 36.331 / 36.101.
 *   VENDOR DOCS   — Android Developers, Apple developer / support pages.
 *   OUR ARITHMETIC— sums done on those figures, said so next to the number. */

type Kind =
  | "hook"
  | "assumption"
  | "paging"
  | "count"
  | "push"
  | "wakelock"
  | "tail"
  | "joules"
  | "sum"
  | "signal"
  | "search"
  | "doze"
  | "batch"
  | "myth"
  | "fix"
  | "end";

export interface OvernightSceneProps {
  kind: Kind;
  lines?: string[];
}

/* ---------------------------------------------------------------- figures -- */

const FPS = 30;
const PAGING_S = 1.28; // measured paging cycle (Tpi), Huang et al. 2012
const LISTEN_MS = 43; // measured on-duration in idle (Toni 43.2 ms)
const TAIL_S = 11.576; // measured LTE tail
const TAIL_MW = 1060; // measured tail base power
const PROMO_MW = 1210; // measured promotion power
const PROMO_S = 0.26; // measured promotion time
const PAGE_MW = 594; // measured DRX-on power in idle
const IDLE_MW = 30; // drawing baseline only (screen-off base 11.4 mW + paging)
const J_LTE = 12.76;
const J_3G = 7.38;
const J_WIFI = 0.04;
const NIGHT_H = 8;
const WAKES = Math.round((NIGHT_H * 3600) / PAGING_S); // 22,500 — our arithmetic
const BATT_WH = 15; // assumed battery for the arithmetic
const BATT_J = BATT_WH * 3600; // 54,000 J
const CHECKS = 96; // one check-in every 5 min for 8 h
const SUM_J = CHECKS * J_LTE; // 1,225 J
const SUM_PCT = (SUM_J / BATT_J) * 100; // 2.3 %
const SUM_MIN = (CHECKS * TAIL_S) / 60; // 18.5 min

const commas = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 30 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const p = frame / d;
  const zoom = 1.0 + p * 0.035;
  const driftY = (p - 0.5) * -18;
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
          gap,
          padding: `44px ${FILM.pad}px 150px`,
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

const Kick: React.FC<{ text: string; color?: string }> = ({ text, color = C.dim }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 26,
        letterSpacing: "0.3em",
        color,
        opacity: prog(frame, 0, 14),
      }}
    >
      {text}
    </div>
  );
};

/** The claim label. Always next to its number, never in a caption. */
const Tag: React.FC<{ text: string; color?: string; at?: number }> = ({
  text,
  color = C.amber,
  at = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 26,
        letterSpacing: "0.08em",
        color,
        padding: "8px 18px",
        borderRadius: 10,
        border: `1px solid ${color}`,
        background: "rgba(8,9,13,0.7)",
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
        lineHeight: 1.45,
        maxWidth: 1560,
      }}
    >
      {children}
    </div>
  );
};

const Head: React.FC<{
  lines: string[];
  size?: number;
  accent?: number;
  width?: number;
  align?: "left" | "center";
}> = ({ lines, size = 72, accent = 1, width = 1500, align = "left" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ width, textAlign: align }}>
      {lines.map((line, i) => {
        const s = spring({ frame: frame - i * 8, fps, config: { damping: 18, stiffness: 110 } });
        return (
          <div
            key={line}
            style={{
              fontFamily: F.sans,
              fontWeight: 800,
              fontSize: size,
              lineHeight: 1.08,
              letterSpacing: "-0.035em",
              color: i === accent ? C.cyan : C.text,
              opacity: Math.max(0, Math.min(1, s)),
              transform: `translateY(${(1 - s) * 26}px)`,
            }}
          >
            {line}
          </div>
        );
      })}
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
  size?: number;
}> = ({ label, value, note, color, at = 0, width = 520, size = 64 }) => {
  const frame = useCurrentFrame();
  const q = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        padding: "20px 28px",
        borderRadius: 18,
        background: C.panel,
        border: `1px solid ${color}`,
        boxSizing: "border-box",
        opacity: q,
        transform: `translateY(${(1 - q) * 16}px)`,
      }}
    >
      <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color }}>{label}</div>
      <div
        style={{
          fontFamily: F.mono,
          fontSize: size,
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
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 26,
            color: C.amber,
            marginTop: 8,
            letterSpacing: "0.06em",
          }}
        >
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
  at?: number;
  style?: React.CSSProperties;
}> = ({ children, width, color = C.panelEdge, at = 0, style }) => {
  const frame = useCurrentFrame();
  const q = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        padding: "24px 30px",
        borderRadius: 20,
        background: C.panel,
        border: `1px solid ${color}`,
        boxSizing: "border-box",
        opacity: q,
        transform: `translateY(${(1 - q) * 16}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* SVG text with the film's defaults. */
const T: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  mono?: boolean;
  opacity?: number;
  spacing?: string;
}> = ({ x, y, children, size = 26, color = C.dim, anchor = "start", weight = 400, mono = true, opacity = 1, spacing = "0.06em" }) => (
  <text
    x={x}
    y={y}
    fill={color}
    fontFamily={mono ? F.mono : F.sans}
    fontSize={size}
    fontWeight={weight}
    textAnchor={anchor}
    letterSpacing={spacing}
    opacity={opacity}
  >
    {children}
  </text>
);

/* -------------------------------------------------------------- radio trace -- */

/* One app event: promotion, a tiny packet, then the long tail. */
const tailPath = (
  x: (t: number) => number,
  y: (mw: number) => number,
  t0: number,
  tail = TAIL_S,
) => {
  const a = x(t0);
  const b = x(t0 + PROMO_S);
  const c = x(t0 + PROMO_S + tail);
  return `M ${a} ${y(0)} L ${a} ${y(PROMO_MW)} L ${b} ${y(PROMO_MW)} L ${b} ${y(TAIL_MW)} L ${c} ${y(TAIL_MW)} L ${c} ${y(0)} Z`;
};

/** A scrolling strip of what the radio does with the screen off: a listen
 *  every paging cycle, and now and then an app wake with its tail.
 *  Diagram: event spacing is illustrative; paging and tail are study figures. */
const WakeStrip: React.FC<{
  width: number;
  height: number;
  windowS?: number;
  spacing?: number;
  id: string;
}> = ({ width, height, windowS = 40, spacing = 19, id }) => {
  const frame = useCurrentFrame();
  const now = frame / FPS + 30;
  const t0 = now - windowS;
  const x = (t: number) => ((t - t0) / windowS) * width;
  const base = height - 34;
  const y = (mw: number) => base - (mw / 1300) * (base - 14);
  const pages: number[] = [];
  for (let k = Math.ceil(t0 / PAGING_S); k * PAGING_S <= now; k++) pages.push(k * PAGING_S);
  const events: number[] = [];
  for (let j = Math.floor((t0 - TAIL_S - spacing) / spacing); j * spacing <= now; j++) {
    events.push(j * spacing + rnd(j * 3.7 + 11) * spacing * 0.6);
  }
  /* no paging while connected: skip pages that fall inside a tail */
  const inTail = (t: number) => events.some((e) => t >= e && t <= e + PROMO_S + TAIL_S);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
      <defs>
        <clipPath id={`clip-${id}`}>
          <rect x={0} y={0} width={width} height={height} />
        </clipPath>
        <linearGradient id={`fade-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={C.bg} stopOpacity={1} />
          <stop offset="0.12" stopColor={C.bg} stopOpacity={0} />
          <stop offset="1" stopColor={C.bg} stopOpacity={0} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#clip-${id})`}>
        <line x1={0} y1={base} x2={width} y2={base} stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
        {events.map((e, i) => (
          <g key={`e-${i}`}>
            <path d={tailPath(x, y, e)} fill="rgba(251,191,36,0.22)" stroke={C.amber} strokeWidth={2} />
            <circle cx={x(e + PROMO_S)} cy={y(PROMO_MW) - 14} r={6} fill={C.cyan} />
          </g>
        ))}
        {pages
          .filter((t) => !inTail(t))
          .map((t, i) => (
            <rect key={`p-${i}`} x={x(t) - 2} y={y(PAGE_MW)} width={4} height={base - y(PAGE_MW)} fill={C.cyan} opacity={0.75} />
          ))}
        <rect x={0} y={0} width={width} height={height} fill={`url(#fade-${id})`} />
        {/* the "now" edge */}
        <line x1={width - 2} y1={8} x2={width - 2} y2={base} stroke={C.text} strokeWidth={2} opacity={0.35} />
      </g>
      <T x={8} y={height - 4} size={26} color={C.cyan}>
        ▮ PAGING LISTEN
      </T>
      <T x={width - 8} y={height - 4} size={26} color={C.amber} anchor="end">
        ▮ APP WAKE + RADIO TAIL
      </T>
    </svg>
  );
};

/* A locked phone, drawn. */
const Phone: React.FC<{ clock: string; battery: number; flash: number; w?: number; h?: number }> = ({
  clock,
  battery,
  flash,
  w = 300,
  h = 600,
}) => (
  <svg viewBox="0 0 300 600" width={w} height={h}>
    <rect x={6} y={6} width={288} height={588} rx={44} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={6} />
    <rect x={20} y={20} width={260} height={560} rx={34} fill="#06070A" />
    <rect x={112} y={34} width={76} height={18} rx={9} fill="#14161E" />
    <T x={150} y={190} size={78} color={C.text} anchor="middle" mono={false} weight={300} spacing="-0.02em">
      {clock}
    </T>
    <T x={150} y={232} size={26} color={C.dim} anchor="middle">
      LOCKED
    </T>
    {/* battery */}
    <rect x={196} y={66} width={56} height={24} rx={5} fill="none" stroke={C.dim} strokeWidth={2} />
    <rect x={252} y={73} width={5} height={10} rx={2} fill={C.dim} />
    <rect x={199} y={69} width={50 * (battery / 100)} height={18} rx={3} fill={C.green} opacity={0.85} />
    <T x={188} y={86} size={22} color={C.dim} anchor="end">
      {`${Math.round(battery)}%`}
    </T>
    {/* the radio, waking */}
    <circle cx={150} cy={420} r={70 + flash * 26} fill={C.cyan} opacity={0.05 + flash * 0.16} />
    <circle cx={150} cy={420} r={18} fill={C.cyan} opacity={0.35 + flash * 0.65} />
    <T x={150} y={530} size={22} color={C.cyan} anchor="middle" opacity={0.6 + flash * 0.4}>
      MODEM
    </T>
  </svg>
);

/* A small cell tower glyph. */
const Tower: React.FC<{ x: number; y: number; s?: number; color?: string; opacity?: number }> = ({
  x,
  y,
  s = 1,
  color = C.violet,
  opacity = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <path d="M -34 70 L 0 -60 L 34 70" fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -22 25 L 22 25 M -14 -10 L 14 -10" stroke={color} strokeWidth={4} />
    <circle cx={0} cy={-64} r={9} fill={color} />
  </g>
);

const SignalBars: React.FC<{ x: number; y: number; n: number; color: string }> = ({ x, y, n, color }) => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <rect
        key={i}
        x={x + i * 16}
        y={y - (i + 1) * 12}
        width={11}
        height={(i + 1) * 12}
        rx={2}
        fill={i < n ? color : "rgba(255,255,255,0.12)"}
      />
    ))}
  </g>
);

const hhmm = (mins: number) => {
  const m = ((Math.floor(mins) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/* ------------------------------------------------------------------ scene -- */

export const OvernightScene: React.FC<OvernightSceneProps> = (p) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);
  const sec = frame / FPS;

  switch (p.kind) {
    /* s01 — assertion + break, moving from frame 0 */
    case "hook": {
      const mins = 23 * 60 + 40 + lin(frame, d, 0, 1) * 150;
      const batt = 78 - lin(frame, d, 0, 1) * 6;
      const phase = ((sec + 30) % PAGING_S) / PAGING_S;
      const flash = Math.max(0, 1 - phase * 6);
      return (
        <Wrap>
          <div style={{ display: "flex", alignItems: "center", gap: 70 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <Phone clock={hhmm(mins)} battery={batt} flash={flash} w={290} h={580} />
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: "0.12em" }}>
                ILLUSTRATIVE
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 30, width: 1240 }}>
              <Kick text="WHY YOUR BATTERY DRAINS OVERNIGHT" />
              <Head lines={p.lines ?? []} size={62} width={1240} />
              <WakeStrip width={1240} height={210} id="hook" />
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, letterSpacing: "0.06em" }}>
                THE RADIO WITH THE SCREEN OFF · DIAGRAM · EVENT TIMES ILLUSTRATIVE
              </div>
            </div>
          </div>
        </Wrap>
      );
    }

    /* s02 — the light-switch model, and what the radio actually does */
    case "assumption": {
      const strike = ph(frame, d, 0.3, 0.42);
      const W = 700;
      const H = 300;
      const base = 250;
      const on = (
        <g>
          <rect x={30} y={60} width={200} height={base - 60} rx={6} fill="rgba(237,239,245,0.12)" stroke={C.text} strokeWidth={2} />
          <T x={130} y={46} anchor="middle" color={C.text}>
            SCREEN ON
          </T>
          <line x1={20} y1={base} x2={W - 10} y2={base} stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
          <T x={W - 10} y={base + 36} anchor="end" color={C.faint}>
            TIME →
          </T>
        </g>
      );
      const now = sec + 12;
      const win = 16;
      const xr = (t: number) => 250 + ((t - (now - win)) / win) * (W - 270);
      const yr = (mw: number) => base - (mw / 1300) * 150;
      const pages: number[] = [];
      for (let k = Math.ceil((now - win) / PAGING_S); k * PAGING_S <= now; k++) pages.push(k * PAGING_S);
      const evs = [-2, 1, 2, 3].map((j) => j * 13 + rnd(j + 4) * 4);
      return (
        <Wrap>
          <Kick text="THE MODEL MOST OF US CARRY" />
          <div style={{ display: "flex", gap: 44 }}>
            <Panel width={780}>
              <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.16em", color: C.dim }}>WHAT WE PICTURE</div>
              <div style={{ position: "relative", display: "inline-block", marginTop: 14 }}>
                <div style={{ fontFamily: F.sans, fontSize: 46, fontWeight: 800, color: C.text }}>Screen off = asleep</div>
                <div
                  style={{
                    position: "absolute",
                    left: -6,
                    right: -6,
                    top: "54%",
                    height: 5,
                    background: C.red,
                    transform: `scaleX(${strike})`,
                    transformOrigin: "left center",
                  }}
                />
              </div>
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ marginTop: 18 }}>
                {on}
                <T x={460} y={base - 20} anchor="middle" color={C.faint}>
                  SCREEN OFF · NOTHING
                </T>
                {[0, 1, 2].map((i) => {
                  const q = ((sec * 0.5 + i / 3) % 1);
                  return (
                    <T key={i} x={480 + i * 40} y={170 - q * 90} size={34 - i * 4} color={C.dim} opacity={1 - q} mono={false} weight={700}>
                      z
                    </T>
                  );
                })}
              </svg>
            </Panel>
            <Panel width={780} color={C.cyan} at={10}>
              <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.16em", color: C.cyan }}>WHAT THE RADIO DOES</div>
              <div style={{ fontFamily: F.sans, fontSize: 46, fontWeight: 800, color: C.text, marginTop: 14 }}>
                Screen off ≠ radio off
              </div>
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ marginTop: 18 }}>
                <defs>
                  <clipPath id="asm-clip">
                    <rect x={250} y={0} width={W - 260} height={H} />
                  </clipPath>
                </defs>
                {on}
                <g clipPath="url(#asm-clip)">
                  {evs.map((e, i) => (
                    <path key={i} d={tailPath(xr, yr, e)} fill="rgba(251,191,36,0.22)" stroke={C.amber} strokeWidth={2} />
                  ))}
                  {pages.map((t, i) => (
                    <rect key={i} x={xr(t) - 2} y={yr(PAGE_MW)} width={4} height={base - yr(PAGE_MW)} fill={C.cyan} opacity={0.8} />
                  ))}
                </g>
                <T x={470} y={46} anchor="middle" color={C.amber}>
                  SCREEN OFF · STILL WAKING
                </T>
              </svg>
            </Panel>
          </div>
          <Note at={20}>THE DISPLAY GOES DARK. THE CELLULAR RADIO STAYS ON THE NETWORK, LISTENING.</Note>
        </Wrap>
      );
    }

    /* s03 — idle paging: the phone listens on a schedule */
    case "paging": {
      const W = 1600;
      const now = sec + 20;
      const win = 8;
      const x0 = 120;
      const x1 = 1480;
      const xt = (t: number) => x0 + ((t - (now - win)) / win) * (x1 - x0);
      const occ: number[] = [];
      for (let k = Math.ceil((now - win) / PAGING_S); k * PAGING_S <= now; k++) occ.push(k * PAGING_S);
      const last = occ[occ.length - 1];
      const prev = occ[occ.length - 2];
      const phase = (now % PAGING_S) / PAGING_S;
      const flash = Math.max(0, 1 - phase * 5);
      const ringT = (sec * 0.8) % 1;
      return (
        <Wrap>
          <Kick text="THE MODEM NEVER STOPS LISTENING" />
          <svg viewBox={`0 0 ${W} 470`} width={W} height={470}>
            {/* tower and phone */}
            <Tower x={200} y={140} s={1.2} />
            <T x={200} y={260} anchor="middle" color={C.violet}>
              CELL TOWER
            </T>
            {[0, 1, 2].map((i) => {
              const q = (ringT + i / 3) % 1;
              return (
                <circle key={i} cx={200} cy={80} r={30 + q * 70} fill="none" stroke={C.violet} strokeWidth={3} opacity={0.6 * (1 - q)} />
              );
            })}
            <T x={800} y={110} anchor="middle" color={C.text} size={34} mono={false} weight={700}>
              “Is there a call or data for this phone?”
            </T>
            <rect x={1340} y={40} width={110} height={200} rx={20} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={4} />
            <circle cx={1395} cy={140} r={26 + flash * 30} fill={C.cyan} opacity={0.12 + flash * 0.3} />
            <circle cx={1395} cy={140} r={14} fill={C.cyan} opacity={0.4 + flash * 0.6} />
            <T x={1395} y={276} anchor="middle" color={C.cyan}>
              YOUR PHONE
            </T>
            {/* the schedule */}
            <line x1={x0} y1={420} x2={x1} y2={420} stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
            {occ.map((t, i) => (
              <rect key={i} x={xt(t) - 5} y={330} width={10} height={90} rx={2} fill={C.cyan} opacity={0.9} />
            ))}
            {prev !== undefined && last !== undefined ? (
              <g>
                <line x1={xt(prev)} y1={316} x2={xt(last)} y2={316} stroke={C.amber} strokeWidth={2} />
                <line x1={xt(prev)} y1={306} x2={xt(prev)} y2={326} stroke={C.amber} strokeWidth={2} />
                <line x1={xt(last)} y1={306} x2={xt(last)} y2={326} stroke={C.amber} strokeWidth={2} />
                <T x={(xt(prev) + xt(last)) / 2} y={304} anchor="middle" color={C.amber}>
                  1.28 s
                </T>
              </g>
            ) : null}
            <T x={x0} y={460} color={C.faint}>
              8 SECONDS AGO
            </T>
            <T x={x1} y={460} color={C.faint} anchor="end">
              NOW
            </T>
          </svg>
          <div style={{ display: "flex", gap: 30 }}>
            <StatBox label="PAGING CYCLE, MEASURED" value="1.28 s" note="STUDY FIGURE · HUANG ET AL. 2012" color={C.cyan} at={12} width={620} />
            <StatBox label="RANGE THE STANDARD ALLOWS" value="0.32 – 2.56 s" note="SPEC · 3GPP TS 36.331" color={C.violet} at={22} width={620} />
          </div>
        </Wrap>
      );
    }

    /* s04 — 43 ms each, 22,500 a night */
    case "count": {
      const n = Math.round(lin(frame, d, 0.03, 0.45) * WAKES);
      const fill = lin(frame, d, 0.03, 0.45);
      const W = 1400;
      const cyc = (sec % PAGING_S) / PAGING_S;
      const onW = (LISTEN_MS / (PAGING_S * 1000)) * (W - 40);
      const awake = cyc * PAGING_S * 1000 < LISTEN_MS;
      return (
        <Wrap gap={26}>
          <Kick text="CHEAP BY DESIGN — BUT IT NEVER STOPS" />
          <div style={{ display: "flex", alignItems: "baseline", gap: 26 }}>
            <div style={{ fontFamily: F.mono, fontSize: 150, fontWeight: 700, color: C.cyan, lineHeight: 1 }}>
              {commas(n)}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 34, color: C.dim }}>WAKE-UPS / NIGHT</div>
          </div>
          <Tag text="OUR ARITHMETIC · 8 h × 3,600 s ÷ 1.28 s = 22,500" />
          {/* the night filling up */}
          <svg viewBox={`0 0 ${W} 110`} width={W} height={110}>
            <rect x={20} y={20} width={W - 40} height={44} rx={8} fill="rgba(255,255,255,0.05)" stroke={C.panelEdge} />
            {Array.from({ length: 220 }, (_, i) => {
              const xx = 20 + (i / 220) * (W - 40) + 2;
              const vis = i / 220 <= fill;
              return vis ? <rect key={i} x={xx} y={24} width={2.5} height={36} fill={C.cyan} opacity={0.35 + 0.4 * rnd(i + 2)} /> : null;
            })}
            <T x={20} y={100} color={C.faint}>
              23:00
            </T>
            <T x={W / 2} y={100} color={C.faint} anchor="middle">
              EIGHT HOURS ON THE NIGHTSTAND
            </T>
            <T x={W - 20} y={100} color={C.faint} anchor="end">
              07:00
            </T>
          </svg>
          {/* one cycle, in real time */}
          <Panel width={W} at={14} style={{ padding: "20px 0 10px" }}>
            <svg viewBox={`0 0 ${W} 190`} width={W} height={190}>
              <T x={20} y={30} color={C.dim}>
                ONE PAGING CYCLE, REAL TIME
              </T>
              <rect x={20} y={60} width={W - 40} height={70} rx={6} fill="rgba(255,255,255,0.04)" />
              <rect x={20} y={60} width={onW} height={70} rx={4} fill={C.cyan} opacity={awake ? 1 : 0.7} />
              <line x1={20 + cyc * (W - 40)} y1={50} x2={20 + cyc * (W - 40)} y2={140} stroke={C.text} strokeWidth={3} opacity={0.8} />
              <T x={20} y={172} color={C.cyan}>
                LISTEN ≈ 43 ms
              </T>
              <T x={W / 2 + 40} y={172} color={C.dim} anchor="middle">
                THEN QUIET UNTIL THE NEXT 1.28 s MARK
              </T>
              <T x={W - 20} y={172} color={C.amber} anchor="end">
                STUDY FIGURES
              </T>
            </svg>
          </Panel>
        </Wrap>
      );
    }

    /* s05 — one shared push connection */
    case "push": {
      const W = 1600;
      const H = 520;
      const apps = ["MESSAGES", "MAIL", "NEWS", "CHAT", "SOCIAL"];
      const ay = (i: number) => 70 + i * 95;
      const ghost = 1 - ph(frame, d, 0.22, 0.38);
      const shared = ph(frame, d, 0.24, 0.4);
      const hub = { x: 720, y: 260 };
      const cloudX = 1260;
      return (
        <Wrap gap={24}>
          <Kick text="EVERY APP WANTS TO REACH YOU INSTANTLY" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* the wasteful way: one connection each */}
            <g opacity={ghost}>
              {apps.map((a, i) => (
                <g key={a}>
                  <line x1={370} y1={ay(i)} x2={cloudX} y2={ay(i)} stroke={C.red} strokeWidth={2} strokeDasharray="10 9" opacity={0.7} />
                  <circle cx={370 + (((sec * 0.6 + i * 0.21) % 1) * (cloudX - 370))} cy={ay(i)} r={6} fill={C.red} />
                </g>
              ))}
              <T x={(370 + cloudX) / 2} y={30} anchor="middle" color={C.red}>
                ONE CONNECTION PER APP = THE PHONE NEVER RESTS
              </T>
            </g>
            {/* the shared way */}
            <g opacity={shared}>
              {apps.map((a, i) => (
                <line key={a} x1={370} y1={ay(i)} x2={hub.x - 80} y2={hub.y} stroke={C.cyan} strokeWidth={2} opacity={0.6} />
              ))}
              <line x1={hub.x + 80} y1={hub.y} x2={cloudX} y2={hub.y} stroke={C.cyan} strokeWidth={14} opacity={0.35} strokeLinecap="round" />
              {Array.from({ length: 6 }, (_, k) => {
                const q = (sec * 0.45 + k / 6) % 1;
                return <circle key={k} cx={hub.x + 80 + q * (cloudX - hub.x - 80)} cy={hub.y} r={8} fill={C.cyan} />;
              })}
              <circle cx={hub.x} cy={hub.y} r={80} fill={C.panel} stroke={C.cyan} strokeWidth={3} />
              <T x={hub.x} y={hub.y + 9} anchor="middle" color={C.text}>
                PHONE OS
              </T>
              <T x={(hub.x + 80 + cloudX) / 2} y={hub.y - 34} anchor="middle" color={C.cyan}>
                ONE SHARED CONNECTION
              </T>
            </g>
            {apps.map((a, i) => (
              <g key={a}>
                <rect x={130} y={ay(i) - 34} width={240} height={68} rx={14} fill={C.panel} stroke={C.panelEdge} strokeWidth={2} />
                <T x={250} y={ay(i) + 9} anchor="middle" color={C.text}>
                  {a}
                </T>
              </g>
            ))}
            <rect x={cloudX} y={130} width={330} height={260} rx={24} fill={C.panel} stroke={C.violet} strokeWidth={3} />
            <T x={cloudX + 165} y={180} anchor="middle" color={C.violet}>
              PUSH SERVICE
            </T>
            <T x={cloudX + 165} y={262} anchor="middle" color={C.text} size={30}>
              FCM · ANDROID
            </T>
            <T x={cloudX + 165} y={322} anchor="middle" color={C.text} size={30}>
              APNs · iPHONE
            </T>
          </svg>
          <Tag text="ANDROID DOCS: “A SINGLE, PERSISTENT CONNECTION TO THE CLOUD” · VENDOR DOCS" color={C.cyan} at={30} />
        </Wrap>
      );
    }

    /* s06 — apps wake themselves; wake locks */
    case "wakelock": {
      const W = 1600;
      const X0 = 300;
      const X1 = 1560;
      const xh = (h: number) => X0 + (h / NIGHT_H) * (X1 - X0);
      const cur = lin(frame, d, 0.04, 0.9) * NIGHT_H;
      /* illustrative night: [start hour, duration in minutes] */
      const rows: { name: string; color: string; bars: [number, number][] }[] = [
        { name: "MAIL SYNC", color: C.cyan, bars: Array.from({ length: 11 }, (_, i) => [0.3 + i * 0.7 + rnd(i + 1) * 0.2, 4] as [number, number]) },
        { name: "FEED REFRESH", color: C.violet, bars: Array.from({ length: 6 }, (_, i) => [0.6 + i * 1.25 + rnd(i + 9) * 0.3, 8] as [number, number]) },
        { name: "PHOTO BACKUP", color: C.amber, bars: [[1.2, 52]] },
      ];
      const held = rows.reduce(
        (sum, r) => sum + r.bars.reduce((s, [h, m]) => s + Math.max(0, Math.min(m / 60, cur - h)), 0),
        0,
      );
      const hm = `${Math.floor(held)} h ${String(Math.floor((held % 1) * 60)).padStart(2, "0")} m`;
      const pushes = Array.from({ length: 26 }, (_, i) => rnd(i * 5.3 + 2) * NIGHT_H);
      const flagged = held >= 2;
      return (
        <Wrap gap={24}>
          <Kick text="A NOTIFICATION IS ONLY THE KNOCK" />
          <svg viewBox={`0 0 ${W} 420`} width={W} height={420}>
            <defs>
              <clipPath id="wl-clip">
                <rect x={X0} y={0} width={Math.max(0, xh(cur) - X0)} height={420} />
              </clipPath>
            </defs>
            <T x={X0 - 24} y={66} anchor="end" color={C.text}>
              PUSH KNOCKS
            </T>
            {[
              ["MAIL SYNC", 150],
              ["FEED REFRESH", 234],
              ["PHOTO BACKUP", 318],
            ].map(([n, yy]) => (
              <T key={n as string} x={X0 - 24} y={(yy as number) + 8} anchor="end" color={C.text}>
                {n}
              </T>
            ))}
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1={X0} y1={58 + i * 84} x2={X1} y2={58 + i * 84} stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
            ))}
            <g clipPath="url(#wl-clip)">
              {pushes.map((h, i) => (
                <rect key={i} x={xh(h) - 3} y={38} width={6} height={40} rx={2} fill={C.green} opacity={0.85} />
              ))}
              {rows.map((r, ri) =>
                r.bars.map(([h, m], bi) => (
                  <rect key={`${ri}-${bi}`} x={xh(h)} y={124 + ri * 84} width={Math.max(8, xh(h + m / 60) - xh(h))} height={52} rx={6} fill={r.color} opacity={0.8} />
                )),
              )}
            </g>
            <line x1={xh(cur)} y1={20} x2={xh(cur)} y2={360} stroke={C.text} strokeWidth={3} opacity={0.7} />
            {[0, 2, 4, 6, 8].map((h) => (
              <T key={h} x={xh(h)} y={404} anchor="middle" color={C.faint}>
                {hhmm((23 + h) * 60)}
              </T>
            ))}
          </svg>
          <div style={{ display: "flex", gap: 30, alignItems: "stretch" }}>
            <StatBox label="CPU HELD AWAKE TONIGHT" value={hm} note="ILLUSTRATIVE NIGHT" color={flagged ? C.red : C.cyan} width={560} />
            <Panel width={900} color={C.red} at={10}>
              <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.red }}>
                GOOGLE'S LINE: 2 HOURS IN 24 = EXCESSIVE
              </div>
              <div style={{ position: "relative", height: 40, marginTop: 20, borderRadius: 8, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                <div style={{ width: `${Math.min(1, held / 3) * 100}%`, height: 40, background: flagged ? C.red : C.cyan, opacity: 0.85 }} />
                <div style={{ position: "absolute", left: `${(2 / 3) * 100}%`, top: 0, bottom: 0, width: 4, background: C.text }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontFamily: F.mono, fontSize: 26, color: C.amber }}>
                <span>VENDOR DOCS · ANDROID VITALS</span>
                <span style={{ color: flagged ? C.red : C.faint }}>{flagged ? "FLAGGED" : "0 — 3 h"}</span>
              </div>
            </Panel>
          </div>
        </Wrap>
      );
    }

    /* s07 — the reveal: the tail */
    case "tail": {
      const W = 1600;
      const H = 480;
      const X0 = 170;
      const X1 = 1560;
      const span = 16;
      const x = (t: number) => X0 + (t / span) * (X1 - X0);
      const B = 400;
      const y = (mw: number) => B - (mw / 1400) * 340;
      const ev = 1.6;
      const tEnd = ev + PROMO_S + TAIL_S;
      const tc = lin(frame, d, 0.04, 0.48) * span;
      const pages: number[] = [];
      for (let k = 0; k * PAGING_S <= span; k++) {
        const t = 0.4 + k * PAGING_S;
        if (t < ev || t > tEnd) pages.push(t);
      }
      const inTailS = Math.max(0, Math.min(TAIL_S, tc - ev - PROMO_S));
      const glow = ((sec * 0.35) % 1) * TAIL_S + ev + PROMO_S;
      const done = tc >= tEnd;
      return (
        <Wrap gap={22}>
          <Kick text="THE DATA IS TINY. THE COST IS WAKING THE RADIO." />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <defs>
              <clipPath id="tail-clip">
                <rect x={0} y={0} width={x(tc)} height={H} />
              </clipPath>
            </defs>
            {/* axes */}
            {[0, 500, 1000].map((mw) => (
              <g key={mw}>
                <line x1={X0} y1={y(mw)} x2={X1} y2={y(mw)} stroke="rgba(255,255,255,0.07)" strokeWidth={2} />
                <T x={X0 - 16} y={y(mw) + 9} anchor="end" color={C.faint}>
                  {mw === 0 ? "0" : `${commas(mw)}`}
                </T>
              </g>
            ))}
            <T x={X0 - 16} y={30} anchor="end" color={C.faint}>
              mW
            </T>
            {[0, 4, 8, 12, 16].map((t) => (
              <T key={t} x={x(t)} y={B + 40} anchor="middle" color={C.faint}>
                {`${t} s`}
              </T>
            ))}
            <g clipPath="url(#tail-clip)">
              <line x1={X0} y1={y(IDLE_MW)} x2={X1} y2={y(IDLE_MW)} stroke={C.dim} strokeWidth={3} />
              {pages.map((t, i) => (
                <rect key={i} x={x(t) - 3} y={y(PAGE_MW)} width={6} height={y(0) - y(PAGE_MW)} fill={C.cyan} opacity={0.7} />
              ))}
              <path d={tailPath(x, y, ev)} fill="rgba(251,191,36,0.25)" stroke={C.amber} strokeWidth={3} />
              {/* travelling glow along the tail */}
              {done ? <rect x={x(glow) - 40} y={y(TAIL_MW) - 4} width={80} height={8} rx={4} fill={C.amber} opacity={0.9} /> : null}
            </g>
            {/* the packet */}
            <g opacity={Math.min(1, Math.max(0, (tc - 5.8) / 1.2))}>
              <circle cx={x(ev + PROMO_S)} cy={y(PROMO_MW) - 26} r={11} fill={C.cyan} />
              <T x={x(ev + PROMO_S) + 24} y={y(PROMO_MW) - 18} color={C.cyan}>
                ONE SMALL PACKET
              </T>
            </g>
            {/* the tail bracket */}
            <g opacity={prog(frame, 0.4 * d, 14)}>
              <T x={(x(ev + PROMO_S) + x(tEnd)) / 2} y={y(TAIL_MW) + 110} anchor="middle" color={C.amber} size={40} weight={700}>
                THE TAIL
              </T>
              <T x={(x(ev + PROMO_S) + x(tEnd)) / 2} y={y(TAIL_MW) + 160} anchor="middle" color={C.amber} size={30}>
                11.6 s AT ≈ 1,060 mW · WAITING FOR MORE
              </T>
            </g>
            <T x={x(14.8)} y={y(PAGE_MW) - 16} anchor="middle" color={C.cyan} opacity={tc >= span ? prog(frame, 0.48 * d, 12) : 0}>
              BACK TO IDLE
            </T>
            <line x1={x(tc)} y1={20} x2={x(tc)} y2={B} stroke={C.text} strokeWidth={2} opacity={tc < span ? 0.6 : 0} />
          </svg>
          <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
            <StatBox label="RADIO STILL AT HIGH POWER" value={`${inTailS.toFixed(1)} s`} color={C.amber} width={560} />
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Tag text="STUDY FIGURE · HUANG ET AL., MOBISYS 2012" at={0.1 * d} />
              <Tag text="4G LTE · ONE TEST PHONE ON ONE NETWORK" color={C.dim} at={0.14 * d} />
            </div>
          </div>
        </Wrap>
      );
    }

    /* s08 — one lonely packet, priced */
    case "joules": {
      const grow = ph(frame, d, 0.04, 0.32);
      const BW = 1000;
      const rows: [string, number, string, string][] = [
        ["4G LTE", J_LTE, "12.76 J", C.amber],
        ["3G", J_3G, "7.38 J", C.violet],
        ["WI-FI", J_WIFI, "0.04 J", C.green],
      ];
      const shimmer = ((sec * 0.4) % 1.3) - 0.15;
      return (
        <Wrap gap={26}>
          <Kick text="ONE LONE PACKET: WAKE UP, SEND, WAIT OUT THE TAIL" />
          <Panel width={1560}>
            {rows.map(([name, j, label, color], i) => {
              const w = Math.max(6, (j / J_LTE) * BW * grow);
              return (
                <div key={name} style={{ display: "flex", alignItems: "center", gap: 26, marginTop: i ? 22 : 0 }}>
                  <div style={{ width: 170, fontFamily: F.mono, fontSize: 30, color, letterSpacing: "0.1em" }}>{name}</div>
                  <div style={{ position: "relative", width: BW, height: 66, borderRadius: 10, background: "#0B0D14", border: `1px solid ${C.panelEdge}`, overflow: "hidden" }}>
                    <div style={{ position: "relative", width: w, height: 66, background: color, opacity: 0.85, borderRadius: 9, overflow: "hidden" }}>
                      <div style={{ position: "absolute", top: 0, bottom: 0, left: shimmer * BW, width: 90, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.28), transparent)" }} />
                    </div>
                  </div>
                  <div style={{ fontFamily: F.mono, fontSize: 44, fontWeight: 700, color: C.text, width: 220, textAlign: "right" }}>{label}</div>
                </div>
              );
            })}
            <div style={{ display: "flex", gap: 20, marginTop: 24 }}>
              <Tag text="STUDY FIGURE · HUANG ET AL., MOBISYS 2012" at={0.12 * d} />
              <Tag text="4G ÷ WI-FI ≈ 320× · OUR ARITHMETIC" color={C.cyan} at={0.2 * d} />
            </div>
          </Panel>
          <Panel width={1560} color={C.violet} at={0.26 * d}>
            <div style={{ fontFamily: F.sans, fontSize: 52, fontWeight: 800, color: C.text, letterSpacing: "-0.02em" }}>
              “Networking has a high fixed cost in iOS.”
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.violet, marginTop: 12, letterSpacing: "0.08em" }}>
              APPLE · ENERGY EFFICIENCY GUIDE FOR iOS APPS · VENDOR DOCS
            </div>
          </Panel>
        </Wrap>
      );
    }

    /* s09 — the sum, done out loud */
    case "sum": {
      const lit = Math.floor(lin(frame, d, 0.03, 0.5) * CHECKS);
      const wave = (sec * 8) % (CHECKS + 30);
      const eq = (a: number) => prog(frame, a * d, 16);
      const row = (main: string, sub: string, color: string, a: number) => (
        <div style={{ opacity: eq(a), transform: `translateY(${(1 - eq(a)) * 14}px)` }}>
          <div style={{ fontFamily: F.mono, fontSize: 46, fontWeight: 700, color, whiteSpace: "nowrap" }}>{main}</div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4, letterSpacing: "0.06em" }}>{sub}</div>
        </div>
      );
      return (
        <Wrap gap={26}>
          <Kick text="ONE APP · A CHECK-IN EVERY FIVE MINUTES · ALL NIGHT" />
          <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
            <div>
              <svg viewBox="0 0 720 440" width={720} height={440}>
                {Array.from({ length: CHECKS }, (_, i) => {
                  const r = Math.floor(i / 12);
                  const c = i % 12;
                  const on = i < lit;
                  const hot = on && Math.abs(i - wave) < 3;
                  return (
                    <circle key={i} cx={130 + c * 48} cy={28 + r * 54} r={hot ? 17 : 14} fill={on ? C.amber : "rgba(255,255,255,0.08)"} opacity={on ? (hot ? 1 : 0.8) : 1} />
                  );
                })}
                {Array.from({ length: 8 }, (_, r) => (
                  <T key={r} x={0} y={37 + r * 54} color={C.faint}>
                    {hhmm((23 + r) * 60)}
                  </T>
                ))}
              </svg>
              <div style={{ fontFamily: F.mono, fontSize: 30, color: C.amber, textAlign: "center", marginTop: 6 }}>
                {`RADIO WAKE-UPS: ${lit} / ${CHECKS}`}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 26, width: 800 }}>
              {row(`96 × 12.76 J ≈ ${commas(SUM_J)} J`, "WAKE-UPS × ENERGY PER LONE PACKET", C.text, 0.12)}
              {row(`${commas(SUM_J)} J ÷ ${commas(BATT_J)} J ≈ ${SUM_PCT.toFixed(1)}%`, `OF A ${BATT_WH} Wh BATTERY (ASSUMED)`, C.amber, 0.22)}
              {row(`96 × 11.6 s ≈ ${SUM_MIN.toFixed(1)} min`, "OF RADIO HELD AT HIGH POWER", C.cyan, 0.32)}
              <div style={{ position: "relative", height: 34, borderRadius: 8, background: "rgba(255,255,255,0.06)", overflow: "hidden", opacity: eq(0.22) }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${SUM_PCT}%`, background: C.amber, opacity: 0.6 + 0.4 * Math.sin(sec * 3) }} />
                <div style={{ position: "absolute", left: `${SUM_PCT}%`, top: 0, bottom: 0, right: 0, background: C.green, opacity: 0.25 }} />
              </div>
            </div>
          </div>
          <Tag text="OUR ARITHMETIC · ON THE 2012 STUDY FIGURES · ORDER OF MAGNITUDE ONLY" at={0.1 * d} />
          <Note at={0.4 * d}>NEWER PHONES AND NETWORKS USE DIFFERENT TIMERS. THE POINT IS THE SHAPE: THE WAKE COSTS MORE THAN THE DATA.</Note>
        </Wrap>
      );
    }

    /* s10 — weak signal makes every wake dearer */
    case "signal": {
      const W = 1600;
      const lane = (yy: number, weak: boolean) => {
        const items = Array.from({ length: 7 }, (_, k) => {
          const q = (sec * 0.32 + k / 7) % 1;
          const lost = weak && k % 3 === 1;
          const xx = 240 + q * 1080;
          if (lost && q > 0.5) {
            return (
              <g key={k} opacity={1 - (q - 0.5) * 2}>
                <path d={`M ${xx - 12} ${yy - 12} L ${xx + 12} ${yy + 12} M ${xx + 12} ${yy - 12} L ${xx - 12} ${yy + 12}`} stroke={C.red} strokeWidth={5} />
              </g>
            );
          }
          return <circle key={k} cx={xx} cy={yy} r={weak ? 9 : 9} fill={lost ? C.red : weak ? C.amber : C.cyan} />;
        });
        return items;
      };
      const txWeak = 0.86 + 0.06 * Math.sin(sec * 5);
      const txGood = 0.34 + 0.04 * Math.sin(sec * 4 + 1);
      const grow = ph(frame, d, 0.25, 0.45);
      return (
        <Wrap gap={24}>
          <Kick text="WEAK SIGNAL MAKES EVERY WAKE DEARER" />
          <svg viewBox={`0 0 ${W} 350`} width={W} height={350}>
            {[
              { yy: 80, weak: false, label: "GOOD · −85 dBm", n: 4, tx: txGood, c: C.cyan },
              { yy: 240, weak: true, label: "WEAK · −105 dBm", n: 1, tx: txWeak, c: C.amber },
            ].map((L) => (
              <g key={L.label}>
                <rect x={110} y={L.yy - 56} width={70} height={112} rx={14} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={4} />
                <SignalBars x={200} y={L.yy - 14} n={L.n} color={L.c} />
                <T x={110} y={L.yy + 92} color={L.c}>
                  {L.label}
                </T>
                <line x1={240} y1={L.yy} x2={1320} y2={L.yy} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />
                {lane(L.yy, L.weak)}
                <Tower x={1400} y={L.yy - 6} s={0.75} />
                {/* transmit power meter */}
                <rect x={1470} y={L.yy - 50} width={26} height={100} rx={5} fill="rgba(255,255,255,0.08)" />
                <rect x={1470} y={L.yy + 50 - 100 * L.tx} width={26} height={100 * L.tx} rx={5} fill={L.c} />
              </g>
            ))}
            <T x={1483} y={326} anchor="middle" color={C.dim} size={26}>
              TX
            </T>
            <T x={780} y={176} anchor="middle" color={C.red}>
              LOST · RESENT
            </T>
          </svg>
          <div style={{ display: "flex", gap: 30, alignItems: "stretch" }}>
            <Panel width={1000}>
              <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.1em", color: C.dim }}>ENERGY FOR THE SAME 100 KB DOWNLOAD OVER 3G</div>
              {[
                ["GOOD SIGNAL", 1.0, C.cyan, "1.00×"],
                ["WEAK SIGNAL", 1.52, C.amber, "1.52×"],
              ].map(([n, v, c, l], i) => (
                <div key={n as string} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: i ? 12 : 18 }}>
                  <div style={{ width: 230, fontFamily: F.mono, fontSize: 26, color: c as string }}>{n}</div>
                  <div style={{ width: 560, height: 44, borderRadius: 8, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
                    <div style={{ width: `${((v as number) / 1.6) * 100 * (i ? grow : 1)}%`, height: 44, background: c as string, opacity: 0.85 }} />
                  </div>
                  <div style={{ fontFamily: F.mono, fontSize: 32, color: C.text }}>{l}</div>
                </div>
              ))}
            </Panel>
            <StatBox label="EXTRA ENERGY" value="+52%" note="STUDY FIGURE" color={C.amber} width={460} size={88} at={0.3 * d} />
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            <Tag text="DING ET AL., SIGMETRICS 2013" at={0.32 * d} />
            <Tag text="TX MAX 23 dBm · SPEC · 3GPP TS 36.101" color={C.violet} at={0.36 * d} />
          </div>
        </Wrap>
      );
    }

    /* s11 — weak signal at rest: the phone must measure its neighbours */
    case "search": {
      const W = 1600;
      const H = 440;
      const level = (f: number) => {
        const t = f / d;
        const trend = 0.82 - 0.55 * Math.min(1, Math.max(0, (t - 0.05) / 0.3));
        return trend + 0.05 * Math.sin(f / 9) + 0.03 * Math.sin(f / 3.3);
      };
      const TH = 0.45;
      const cur = level(frame);
      /* The state changes ONCE: at the frame where the smooth trend (not the
       * wiggling curve) crosses the threshold, with a 9-frame cross-fade. */
      const switchT = 0.05 + 0.3 * ((0.82 - TH) / 0.55);
      const m = Math.min(1, Math.max(0, (frame - switchT * d) / 9));
      const below = m > 0;
      const CX0 = 980;
      const CX1 = 1560;
      const CY0 = 80;
      const CY1 = 380;
      const N = 120;
      const ly = (v: number) => CY1 - v * (CY1 - CY0);
      const pts = Array.from({ length: N }, (_, i) => {
        const f = frame - (N - 1 - i) * 2;
        return `${CX0 + (i / (N - 1)) * (CX1 - CX0)},${ly(level(f))}`;
      }).join(" ");
      const phone = { x: 470, y: 240 };
      const nbrs = [
        { x: 830, y: 110 },
        { x: 820, y: 380 },
        { x: 150, y: 400 },
      ];
      const scan = (sec * 0.9) % 1;
      return (
        <Wrap gap={24}>
          <Kick text="WEAK SIGNAL CHANGES THE RULES AT REST" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* map */}
            <Tower x={130} y={150} s={0.9} color={C.cyan} />
            <T x={130} y={250} anchor="middle" color={C.cyan}>
              SERVING CELL
            </T>
            <line x1={170} y1={110} x2={phone.x - 40} y2={phone.y} stroke={C.cyan} strokeWidth={4} opacity={(1 - m) * (0.3 + cur * 0.7)} />
            <line x1={170} y1={110} x2={phone.x - 40} y2={phone.y} stroke={C.cyan} strokeWidth={4} opacity={m * (0.3 + cur * 0.7)} strokeDasharray="8 10" />
            {nbrs.map((n, i) => {
              const q = (scan + i / 3) % 1;
              return (
                <g key={i}>
                  <Tower x={n.x} y={n.y - 20} s={0.6} opacity={0.35 + 0.65 * m} />
                  {below ? (
                    <g opacity={m}>
                      <line x1={phone.x} y1={phone.y} x2={n.x} y2={n.y - 40} stroke={C.violet} strokeWidth={2} strokeDasharray="6 8" opacity={0.7} />
                      <circle cx={phone.x + (n.x - phone.x) * q} cy={phone.y + (n.y - 40 - phone.y) * q} r={8} fill={C.violet} />
                    </g>
                  ) : null}
                </g>
              );
            })}
            {below
              ? [0, 1].map((i) => {
                  const q = (scan + i / 2) % 1;
                  return <circle key={i} cx={phone.x} cy={phone.y} r={50 + q * 70} fill="none" stroke={C.violet} strokeWidth={3} opacity={0.6 * (1 - q) * m} />;
                })
              : null}
            <rect x={phone.x - 32} y={phone.y - 56} width={64} height={112} rx={12} fill="#0B0D14" stroke={interpolateColors(m, [0, 1], [C.panelEdge, C.violet])} strokeWidth={4} />
            <T x={phone.x} y={phone.y + 152} anchor="middle" color={C.text} opacity={1 - m}>
              RESTING
            </T>
            <T x={phone.x} y={phone.y + 152} anchor="middle" color={C.text} opacity={m}>
              MEASURING NEIGHBOURS
            </T>
            {/* serving level chart */}
            <rect x={CX0} y={CY0} width={CX1 - CX0} height={CY1 - CY0} fill="rgba(255,255,255,0.03)" stroke={C.panelEdge} />
            <rect x={CX0} y={ly(TH)} width={CX1 - CX0} height={CY1 - ly(TH)} fill="rgba(251,113,133,0.10)" />
            <line x1={CX0} y1={ly(TH)} x2={CX1} y2={ly(TH)} stroke={C.red} strokeWidth={3} strokeDasharray="12 8" />
            <polyline points={pts} fill="none" stroke={C.cyan} strokeWidth={4} />
            <circle cx={CX1} cy={ly(cur)} r={9} fill={interpolateColors(m, [0, 1], [C.cyan, C.red])} />
            <T x={CX0} y={CY0 - 22} color={C.dim}>
              SERVING CELL LEVEL
            </T>
            <line x1={CX1 - 330} y1={CY1 + 31} x2={CX1 - 296} y2={CY1 + 31} stroke={C.red} strokeWidth={3} strokeDasharray="10 6" />
            <T x={CX1} y={CY1 + 40} anchor="end" color={C.red}>
              SEARCH THRESHOLD
            </T>
            <T x={CX0} y={CY1 + 40} color={C.faint}>
              TIME →
            </T>
          </svg>
          <div style={{ display: "flex", gap: 30 }}>
            <Panel width={760} color={interpolateColors(m, [0, 1], [C.cyan, C.panelEdge])}>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.cyan, letterSpacing: "0.1em" }}>ABOVE THE THRESHOLD</div>
              <div style={{ fontFamily: F.sans, fontSize: 36, fontWeight: 700, color: C.text, marginTop: 8 }}>May skip measuring neighbours</div>
            </Panel>
            <Panel width={760} color={interpolateColors(m, [0, 1], [C.panelEdge, C.red])}>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.red, letterSpacing: "0.1em" }}>BELOW THE THRESHOLD</div>
              <div style={{ fontFamily: F.sans, fontSize: 36, fontWeight: 700, color: C.text, marginTop: 8 }}>Must measure them</div>
            </Panel>
          </div>
          <Tag text="SPEC · 3GPP TS 36.304, IDLE-MODE MEASUREMENT RULES" color={C.violet} />
        </Wrap>
      );
    }

    /* s12 — origin: Doze */
    case "doze": {
      const W = 1600;
      const X0 = 300;
      const X1 = 1560;
      const xh = (h: number) => X0 + (h / NIGHT_H) * (X1 - X0);
      const cur = lin(frame, d, 0.06, 0.92) * NIGHT_H;
      const spikes = Array.from({ length: 46 }, (_, i) => rnd(i * 2.9 + 7) * NIGHT_H);
      const windows = [0.5, 1.2, 2.3, 3.9, 6.2];
      const conds = ["UNPLUGGED", "STILL", "SCREEN OFF"];
      return (
        <Wrap gap={24}>
          <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
            <div style={{ fontFamily: F.sans, fontSize: 96, fontWeight: 800, color: C.green, letterSpacing: "-0.04em", lineHeight: 1 }}>Doze</div>
            <div>
              <div style={{ fontFamily: F.mono, fontSize: 34, color: C.text, letterSpacing: "0.1em" }}>GOOGLE · ANDROID 6.0 · 2015</div>
              <div style={{ display: "flex", gap: 14, marginTop: 12 }}>
                {conds.map((c, i) => (
                  <div key={c} style={{ fontFamily: F.mono, fontSize: 26, color: C.green, padding: "6px 14px", border: `1px solid ${C.green}`, borderRadius: 10, opacity: prog(frame, 0.12 * d + i * 8, 14) }}>
                    ✓ {c}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} 372`} width={W} height={372}>
            <defs>
              <clipPath id="dz-clip">
                <rect x={X0} y={0} width={Math.max(0, xh(cur) - X0)} height={372} />
              </clipPath>
            </defs>
            <T x={X0 - 24} y={78} anchor="end" color={C.amber}>
              WITHOUT DOZE
            </T>
            <T x={X0 - 24} y={218} anchor="end" color={C.green}>
              WITH DOZE
            </T>
            <line x1={X0} y1={110} x2={X1} y2={110} stroke="rgba(255,255,255,0.14)" strokeWidth={2} />
            <line x1={X0} y1={250} x2={X1} y2={250} stroke="rgba(255,255,255,0.14)" strokeWidth={2} />
            <g clipPath="url(#dz-clip)">
              {spikes.map((h, i) => (
                <rect key={i} x={xh(h) - 3} y={40 + rnd(i + 30) * 30} width={6} height={70 - rnd(i + 30) * 30} rx={2} fill={C.amber} opacity={0.8} />
              ))}
              {windows.map((h, i) => (
                <g key={i}>
                  <rect x={xh(h)} y={170} width={30} height={80} rx={4} fill={C.green} opacity={0.85} />
                </g>
              ))}
            </g>
            {windows.slice(0, -1).map((h, i) => {
              const a = xh(h) + 30;
              const b = xh(windows[i + 1]);
              return cur > windows[i + 1] ? (
                <g key={i}>
                  <line x1={a + 6} y1={210} x2={b - 6} y2={210} stroke={C.green} strokeWidth={2} strokeDasharray="6 8" opacity={0.5} />
                </g>
              ) : null;
            })}
            <T x={X1} y={306} anchor="end" color={C.green} opacity={prog(frame, 0.3 * d, 14)}>
              MAINTENANCE WINDOWS, FURTHER AND FURTHER APART
            </T>
            <line x1={xh(cur)} y1={20} x2={xh(cur)} y2={270} stroke={C.text} strokeWidth={3} opacity={0.7} />
            {[0, 2, 4, 6, 8].map((h) => (
              <T key={h} x={xh(h)} y={364} anchor="middle" color={C.faint}>
                {hhmm((23 + h) * 60)}
              </T>
            ))}
          </svg>
          <div style={{ display: "flex", gap: 18 }}>
            {["NETWORK CUT OFF", "WAKE LOCKS IGNORED", "JOBS · SYNCS · ALARMS WAIT"].map((t, i) => (
              <div key={t} style={{ fontFamily: F.mono, fontSize: 28, color: C.text, padding: "12px 20px", borderRadius: 12, background: C.panel, border: `1px solid ${C.panelEdge}`, opacity: prog(frame, 0.3 * d + i * 8, 14) }}>
                {t}
              </div>
            ))}
          </div>
          <Tag text="VENDOR DOCS · ANDROID DEVELOPERS · WINDOW SPACING ILLUSTRATIVE" color={C.green} at={0.2 * d} />
        </Wrap>
      );
    }

    /* s13 — batching */
    case "batch": {
      const W = 1600;
      const X0 = 330;
      const X1 = 1560;
      const span = 150;
      const x = (t: number) => X0 + (t / span) * (X1 - X0);
      const tc = lin(frame, d, 0.04, 0.62) * span;
      const y1 = (mw: number) => 160 - (mw / 1300) * 120;
      const y2 = (mw: number) => 360 - (mw / 1300) * 120;
      const evs = Array.from({ length: 10 }, (_, i) => 4 + i * 14);
      const tailOn = (e: number) => Math.max(0, Math.min(TAIL_S, tc - e - PROMO_S));
      const up1 = evs.reduce((s, e) => s + tailOn(e), 0);
      const up2 = Math.max(0, Math.min(TAIL_S, tc - 4 - 2));
      const glow = (sec * 40) % span;
      return (
        <Wrap gap={24}>
          <Kick text="THE IDEA IS BATCHING" />
          <svg viewBox={`0 0 ${W} 420`} width={W} height={420}>
            <defs>
              <clipPath id="bt-clip">
                <rect x={X0} y={0} width={Math.max(0, x(tc) - X0)} height={420} />
              </clipPath>
            </defs>
            <T x={X0 - 24} y={110} anchor="end" color={C.amber}>
              TEN APPS,
            </T>
            <T x={X0 - 24} y={144} anchor="end" color={C.amber}>
              TEN WAKES
            </T>
            <T x={X0 - 24} y={310} anchor="end" color={C.green}>
              ONE WAKE,
            </T>
            <T x={X0 - 24} y={344} anchor="end" color={C.green}>
              ONE TAIL
            </T>
            <line x1={X0} y1={160} x2={X1} y2={160} stroke="rgba(255,255,255,0.16)" strokeWidth={2} />
            <line x1={X0} y1={360} x2={X1} y2={360} stroke="rgba(255,255,255,0.16)" strokeWidth={2} />
            <g clipPath="url(#bt-clip)">
              {evs.map((e, i) => (
                <path key={i} d={tailPath(x, y1, e)} fill="rgba(251,191,36,0.24)" stroke={C.amber} strokeWidth={2} />
              ))}
              <path d={tailPath(x, y2, 4 + 2 - PROMO_S)} fill="rgba(52,211,153,0.24)" stroke={C.green} strokeWidth={2} />
              {evs.map((_, i) => (
                <rect key={i} x={x(4 + i * 0.2) - 2} y={y2(PROMO_MW) - 10} width={4} height={y2(0) - y2(PROMO_MW) + 10} fill={C.cyan} />
              ))}
              <rect x={x(glow) - 10} y={20} width={20} height={350} fill={C.text} opacity={0.05} />
            </g>
            <line x1={x(tc)} y1={20} x2={x(tc)} y2={380} stroke={C.text} strokeWidth={2} opacity={tc < span ? 0.6 : 0} />
            <T x={X1} y={410} anchor="end" color={C.faint}>
              150 SECONDS →
            </T>
          </svg>
          <div style={{ display: "flex", gap: 30, alignItems: "stretch" }}>
            <StatBox label="RADIO HIGH · SPREAD OUT" value={`${up1.toFixed(0)} s`} note="OUR ARITHMETIC · 10 × 11.6 s" color={C.amber} width={540} />
            <StatBox label="RADIO HIGH · BATCHED" value={`${up2.toFixed(1)} s`} note="+ THE WORK ITSELF" color={C.green} width={480} />
            <Panel width={560} color={C.violet}>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.violet, letterSpacing: "0.12em" }}>iPHONE</div>
              <div style={{ fontFamily: F.sans, fontSize: 32, fontWeight: 700, color: C.text, marginTop: 8, lineHeight: 1.2 }}>
                Background apps are suspended. The system decides when they refresh.
              </div>
            </Panel>
          </div>
        </Wrap>
      );
    }

    /* s14 — what does not help: swiping apps away */
    case "myth": {
      const cyc = (sec * 0.55) % 1;
      const cards = [0, 1, 2];
      return (
        <Wrap gap={30}>
          <Kick text="WHAT DOES NOT HELP" color={C.red} />
          <div style={{ display: "flex", gap: 80, alignItems: "center" }}>
            <svg viewBox="0 0 560 560" width={560} height={560}>
              {cards.map((i) => {
                const front = i === 1;
                const lift = front && cyc < 0.78 ? ph(cyc * 100, 100, 0.15, 0.75) : 0;
                const back = front ? ph(cyc * 100, 100, 0.8, 1) : 1;
                const xx = 20 + i * 180;
                const yy = 170 - lift * 70;
                const op = front ? (cyc < 0.78 ? 1 - lift : back) : 0.6;
                return (
                  <g key={i} opacity={op}>
                    <rect x={xx} y={yy} width={160} height={300} rx={24} fill={C.panel} stroke={front ? C.dim : C.panelEdge} strokeWidth={3} />
                    <T x={xx + 80} y={yy + 48} anchor="middle" color={C.text}>
                      {["MAIL", "NEWS", "CHAT"][i]}
                    </T>
                    <rect x={xx + 20} y={yy + 80} width={120} height={16} rx={6} fill="rgba(255,255,255,0.08)" />
                    <rect x={xx + 20} y={yy + 110} width={90} height={16} rx={6} fill="rgba(255,255,255,0.06)" />
                    <rect x={xx + 22} y={yy + 220} width={116} height={46} rx={10} fill="none" stroke={C.violet} strokeWidth={2} />
                    <T x={xx + 80} y={yy + 252} anchor="middle" color={C.violet}>
                      FROZEN
                    </T>
                  </g>
                );
              })}
              {/* the swipe */}
              <g opacity={0.5 + 0.5 * Math.sin(sec * 4)}>
                <path d="M 280 84 L 280 20 M 258 42 L 280 20 L 302 42" stroke={C.red} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
              <T x={280} y={530} anchor="middle" color={C.red}>
                SWIPING APPS AWAY
              </T>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 28, width: 900 }}>
              <div style={{ fontFamily: F.sans, fontSize: 58, fontWeight: 800, color: C.text, letterSpacing: "-0.03em", lineHeight: 1.1 }}>
                A suspended app is already frozen.
              </div>
              <Panel width={900} color={C.violet} at={0.2 * d}>
                <div style={{ fontFamily: F.sans, fontSize: 40, fontWeight: 700, color: C.text, lineHeight: 1.2 }}>
                  “You should close an app only if it’s unresponsive.”
                </div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.violet, marginTop: 12, letterSpacing: "0.06em" }}>
                  APPLE SUPPORT · VENDOR DOCS
                </div>
              </Panel>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, letterSpacing: "0.06em", opacity: prog(frame, 0.35 * d, 16) }}>
                THE WAKES COME FROM PAGING, PUSH AND SCHEDULED SYNC — NOT THE APP SWITCHER.
              </div>
              <Tag text="WE HAVE A SHORT ON THIS ONE" color={C.cyan} at={0.45 * d} />
            </div>
          </div>
        </Wrap>
      );
    }

    /* s15 — what actually helps */
    case "fix": {
      const toggle = ph(frame, d, 0.42, 0.5);
      const row = (
        title: string,
        detail: string,
        color: string,
        at: number,
        widget: React.ReactNode,
      ) => {
        const q = 0.3 + 0.7 * prog(frame, at, 16);
        return (
          <div
            style={{
              width: 1560,
              display: "flex",
              alignItems: "center",
              gap: 28,
              padding: "26px 32px",
              borderRadius: 18,
              background: C.panel,
              border: `1px solid ${q > 0.95 ? color : C.panelEdge}`,
              boxSizing: "border-box",
              opacity: q,
            }}
          >
            <div style={{ width: 10, height: 84, borderRadius: 5, background: color, flex: "0 0 auto" }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: F.sans, fontSize: 42, fontWeight: 700, color: C.text }}>{title}</div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 6, letterSpacing: "0.04em" }}>{detail}</div>
            </div>
            <svg viewBox="0 0 220 90" width={220} height={90}>
              {widget}
            </svg>
          </div>
        );
      };
      const bars = [0.35, 0.5, 0.95, 0.3, 0.42];
      return (
        <Wrap gap={24}>
          <Kick text="WHAT HELPS IS FEWER WAKE-UPS" color={C.green} />
          {row(
            "Find the app that ran in the background",
            "SETTINGS → BATTERY → USAGE BY APP",
            C.cyan,
            0.08 * d,
            bars.map((b, i) => {
              const h = (i === 2 ? b * (0.85 + 0.15 * Math.sin(sec * 4)) : b) * 80;
              return <rect key={i} x={20 + i * 40} y={86 - h} width={28} height={h} rx={4} fill={i === 2 ? C.red : C.faint} />;
            }),
          )}
          {row(
            "Restrict it, or turn off its background refresh",
            "ANDROID: RESTRICTED BATTERY USE · iPHONE: BACKGROUND APP REFRESH",
            C.violet,
            0.36 * d,
            <g>
              <rect x={60} y={20} width={110} height={52} rx={26} fill={toggle > 0.5 ? "rgba(255,255,255,0.12)" : C.green} />
              <circle cx={146 - toggle * 62} cy={46} r={21} fill={C.text} />
              <circle cx={146 - toggle * 62} cy={46} r={26 + 4 * Math.sin(sec * 3)} fill="none" stroke={C.text} opacity={0.2} />
            </g>,
          )}
          {row(
            "Wi-Fi at home",
            "LONE PACKET: 0.04 J ON WI-FI vs 12.76 J ON 4G · STUDY FIGURE",
            C.green,
            0.6 * d,
            <g>
              {[0, 1, 2].map((i) => {
                const on = (Math.floor(sec * 3) % 4) > i;
                return (
                  <path key={i} d={`M ${110 - (i + 1) * 24} ${78 - (i + 1) * 18} A ${(i + 1) * 34} ${(i + 1) * 34} 0 0 1 ${110 + (i + 1) * 24} ${78 - (i + 1) * 18}`} fill="none" stroke={C.green} strokeWidth={7} strokeLinecap="round" opacity={on ? 1 : 0.2} />
                );
              })}
              <circle cx={110} cy={80} r={7} fill={C.green} />
            </g>,
          )}
          {row(
            "Dead zone all night? Airplane mode",
            "STOPS THE TOWER HUNTING · NO CALLS WHILE IT IS ON",
            C.amber,
            0.8 * d,
            <g transform={`translate(${30 + ((sec * 50) % 140)} 45)`}>
              <path d="M -30 0 L 30 0 M 0 0 L -14 -26 M 0 0 L -14 26 M -26 0 L -34 -12 M -26 0 L -34 12" stroke={C.amber} strokeWidth={7} strokeLinecap="round" />
            </g>,
          )}
        </Wrap>
      );
    }

    /* s16 — callback to the hook */
    case "end":
      return (
        <Wrap gap={30}>
          <Kick text="THE PHONE ON YOUR NIGHTSTAND" />
          <Head lines={p.lines ?? []} size={92} width={1400} align="center" />
          <div style={{ fontFamily: F.sans, fontSize: 38, color: C.dim, opacity: prog(frame, 20, 16) }}>
            A listen every 1.28 s. A tail after every wake. All night.
          </div>
          <WakeStrip width={1400} height={190} id="end" />
          <Note at={30}>
            SOURCES: HUANG ET AL. 2012 · DING ET AL. 2013 · 3GPP TS 36.304 / 36.331 · ANDROID AND APPLE DEVELOPER DOCS
          </Note>
        </Wrap>
      );

    default:
      return (
        <Wrap>
          <Head lines={p.lines ?? []} />
        </Wrap>
      );
  }
};
