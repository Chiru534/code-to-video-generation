import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement } from "../../kit/film";
import { lin, prog, rnd, wobble } from "../../kit/core";

type Kind =
  | "hook"
  | "belief"
  | "myers"
  | "experiment"
  | "catch"
  | "proxies"
  | "setup"
  | "files"
  | "bytes"
  | "chen"
  | "stall"
  | "shape"
  | "ribs"
  | "spinner"
  | "read"
  | "end";

export interface ProgressBarSceneProps {
  kind: Kind;
  lines?: string[];
}

/* ------------------------------------------------------------- sources -- *
 *  - B. A. Myers, "The Importance of Percent-Done Progress Indicators for
 *    Computer-Human Interfaces", CHI '85 Proceedings, pp. 11-17 (Univ. of
 *    Toronto). 48 subjects; delay constant 10 s or uniform 1-17 s; 86.1% of
 *    subjects liked progress indicators; preference pr = 0.0006. "Progress
 *    indicators are not a new idea." Graphical display implies "only an
 *    approximate estimate ... since exact times can only rarely be determined."
 *  - C. Harrison, B. Amento, S. Kuznetsov, R. Bell, "Rethinking the Progress
 *    Bar", UIST '07, pp. 115-118. 22 participants, 9 functions, 5.5 s bars,
 *    45 trials each (990 comparisons). Power / Fast Power perceived faster;
 *    the functions with pauses near the end perceived slower.
 *  - C. Harrison, Z. Yeo, S. E. Hudson, "Faster Progress Bars: Manipulating
 *    Perceived Duration with Visual Augmentations", CHI 2010. Study 4,
 *    16 participants: 5 s solid = 5.61 s backwards-decelerating ribbed;
 *    15 s solid = 16.75 s ribbed; "11% faster".
 *  - R. Chen, "Why does the copy dialog give such horrible estimates?",
 *    The Old New Thing (Microsoft devblogs), 6 Jan 2004.
 *  - Microsoft Windows UX guidelines, "Progress Bars" (Win32 uxguide).
 *  - Apple Human Interface Guidelines, "Progress indicators".
 *  - GNOME bug 579085 (Nautilus): writes complete into the kernel cache
 *    before the data reaches the disk.
 * Copy-job numbers are OUR ARITHMETIC on stated, illustrative assumptions.
 */

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 26 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const p = frame / d;
  const zoom = 1.0 + p * 0.045;
  const driftY = (p - 0.5) * -22;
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
          padding: `44px ${FILM.pad}px 140px`,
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
        fontSize: 26,
        letterSpacing: "0.26em",
        color: C.dim,
        opacity: prog(frame, -6, 14),
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/* The honesty label. It sits next to the claim it qualifies. */
const TAG = {
  paper: C.green,
  study: C.violet,
  vendor: C.amber,
  ours: C.cyan,
  diagram: C.dim,
};

const Tag: React.FC<{ text: string; color: string; at?: number; size?: number }> = ({
  text,
  color,
  at = 0,
  size = 26,
}) => {
  const frame = useCurrentFrame();
  const q = prog(frame, at, 14);
  return (
    <div
      style={{
        display: "inline-block",
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: "0.08em",
        color,
        border: `2px solid ${color}`,
        borderRadius: 8,
        padding: "4px 14px",
        background: "rgba(8,9,13,0.6)",
        opacity: q,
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
      letterSpacing: mono ? "0.02em" : "-0.02em",
    }}
  >
    {children}
  </div>
);

const Small: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({
  children,
  color = C.dim,
  size = 27,
}) => (
  <div style={{ fontFamily: F.mono, fontSize: size, color, letterSpacing: "0.05em", lineHeight: 1.35 }}>
    {children}
  </div>
);

const Row: React.FC<{ children: React.ReactNode; gap?: number; align?: string }> = ({
  children,
  gap = 22,
  align = "center",
}) => (
  <div style={{ display: "flex", gap, alignItems: align, justifyContent: "center" }}>{children}</div>
);

/* ------------------------------------------------------------ the bar -- */

const PBar: React.FC<{
  w: number;
  h?: number;
  v: number;
  color?: string;
  ribs?: number;
  band?: number;
  glow?: boolean;
}> = ({ w, h = 54, v, color = C.cyan, ribs, band = 0, glow = false }) => {
  const f = Math.max(0, Math.min(1, v));
  const b = Math.max(0, Math.min(1 - f, band));
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        borderRadius: 10,
        background: "#0B0D14",
        border: `2px solid ${C.panelEdge}`,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      {b > 0 ? (
        <div
          style={{
            position: "absolute",
            left: `${f * 100}%`,
            width: `${b * 100}%`,
            top: 0,
            bottom: 0,
            background: `linear-gradient(to right, ${color}66, ${color}00)`,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: `${f * 100}%`,
          background: color,
          backgroundImage:
            ribs !== undefined
              ? `repeating-linear-gradient(115deg, rgba(255,255,255,0.0) 0px, rgba(255,255,255,0.0) 14px, rgba(255,255,255,0.32) 14px, rgba(255,255,255,0.32) 26px)`
              : undefined,
          backgroundPosition: ribs !== undefined ? `${ribs}px 0px` : undefined,
          borderRadius: 8,
          boxShadow: glow ? `0 0 26px ${color}88` : undefined,
        }}
      />
    </div>
  );
};

const Spinner: React.FC<{ size: number; angle: number; color?: string }> = ({ size, angle, color = C.cyan }) => {
  const r = size / 2 - 10;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} stroke={C.panelEdge} strokeWidth={12} fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={12}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${c * 0.28} ${c}`}
        transform={`rotate(${angle} ${size / 2} ${size / 2})`}
      />
    </svg>
  );
};

/* --------------------------------------------------------- the copy job -- *
 * OUR ARITHMETIC. Assumptions (illustrative, stated on screen):
 *   2,000 small files x 0.5 MB, then one 4,000 MB (4 GB) video.
 *   Every file costs 20 ms of overhead; the disk writes 100 MB/s.
 *   Small file: 0.020 + 0.5/100 = 0.025 s  -> 2,000 files = 50 s, 20 MB/s.
 *   Video: 0.020 + 4000/100 = 40.02 s.     -> total 90.02 s.
 * File-count bar at 50 s: 2000/2001 = 99.95 % (shown 99 %).
 * Byte bar at 50 s: 1000/5000 = 20 %. Estimate from current rate:
 *   before the video: 4000/20 = 200 s; after: 4000/100 = 40 s.
 */
const N_SMALL = 2000;
const N_FILES = 2001;
const MB_TOTAL = 5000;
const T_SMALL = 50;
const T_ALL = 90.02;

const simFiles = (t: number) =>
  t < T_SMALL ? Math.min(N_SMALL, Math.floor(t / 0.025)) : t >= T_ALL ? N_FILES : N_SMALL;
const simBytes = (t: number) =>
  t >= T_ALL - 1e-6
    ? MB_TOTAL
    : t < T_SMALL
      ? 20 * t
      : Math.min(MB_TOTAL, 1000 + Math.max(0, t - 50.02) * 100);
/* Whole percent, floored, but immune to float dust (4999.9999 / 5000 must read 100). */
const pctFloor = (x: number) => Math.floor(x * 100 + 1e-6);
const simRate = (t: number) => (t < T_SMALL ? 20 : 100);
const simEta = (t: number) => Math.max(0, (MB_TOTAL - simBytes(t)) / simRate(t));
const simLeft = (t: number) => Math.max(0, T_ALL - t);

const fmtT = (s: number) => {
  const r = Math.max(0, Math.round(s));
  const m = Math.floor(r / 60);
  const ss = r % 60;
  return m > 0 ? `${m} MIN ${ss} S` : `${ss} S`;
};
const commas = (n: number) => Math.round(n).toLocaleString("en-US");

/* Harrison et al. 2007, Table 1. */
const fLinear = (x: number) => x;
const fFastPower = (x: number) => Math.pow(x + (1 - x) / 2, 8);
const fLatePause = (x: number) => x + (1 - Math.sin(x * Math.PI * 2 + Math.PI / 2)) / 8;

const Stat: React.FC<{
  label: string;
  value: string;
  color: string;
  at?: number;
  width?: number;
  size?: number;
}> = ({ label, value, color, at = 0, width = 400, size = 52 }) => (
  <Card color={color} at={at} width={width} pad="16px 24px">
    <Small color={color} size={26}>
      {label}
    </Small>
    <div
      style={{
        fontFamily: F.mono,
        fontSize: size,
        fontWeight: 700,
        color: C.text,
        marginTop: 4,
        lineHeight: 1.1,
        whiteSpace: "nowrap",
      }}
    >
      {value}
    </div>
  </Card>
);

/* ------------------------------------------------------------------ scene -- */

export const ProgressBarScene: React.FC<ProgressBarSceneProps> = (p) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);

  switch (p.kind) {
    /* s01 — the bar says 60 %. It is a guess. */
    case "hook": {
      const v = 0.6 + 0.0095 * lin(frame, d, 0, 1);
      const etas = ["ABOUT 3 MINUTES", "40 SECONDS", "2 MINUTES", "11 SECONDS", "5 MINUTES", "1 MINUTE"];
      const eta = etas[Math.floor(frame / 34) % etas.length];
      return (
        <Wrap gap={34}>
          <Kick text="THE PROGRESS BAR · WHAT THE PERCENTAGE REALLY IS" />
          <Card at={-20} width={1180} color={C.cyan} pad="28px 36px" glow={0.4}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Big size={40}>Copying 2,001 items</Big>
              <Big size={72} mono color={C.cyan}>
                {Math.floor(v * 100)}%
              </Big>
            </div>
            <div style={{ marginTop: 18 }}>
              <PBar w={1104} h={58} v={v} glow />
            </div>
            <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between" }}>
              <Small color={C.text} size={30}>
                Time remaining: <span style={{ color: C.amber }}>{eta}</span>
              </Small>
              <Tag text="ILLUSTRATIVE DIALOG" color={TAG.diagram} at={-10} />
            </div>
          </Card>
          <Statement lines={p.lines ?? []} accent={1} size={84} at={6} />
        </Wrap>
      );
    }

    /* s02 — the belief vs what software actually knows. */
    case "belief": {
      const strike = lin(frame, d, 0.32, 0.42);
      const v = 0.15 + 0.75 * lin(frame, d, 0, 1);
      const speeds = ["38 MB/S", "112 MB/S", "9 MB/S", "71 MB/S", "3 MB/S", "54 MB/S"];
      const sp = speeds[Math.floor(frame / 16) % speeds.length];
      const nets = ["4 MB/S", "27 MB/S", "0.6 MB/S", "12 MB/S", "41 MB/S"];
      const net = nets[Math.floor(frame / 21) % nets.length];
      const rows: { k: string; v: string; s: string; c: string }[] = [
        { k: "FILES TO COPY", v: "2,001", s: "KNOWN", c: C.green },
        { k: "BYTES TO COPY", v: "5.0 GB", s: "KNOWN", c: C.green },
        { k: "DISK SPEED", v: sp, s: "UNKNOWN", c: C.red },
        { k: "NETWORK SPEED", v: net, s: "UNKNOWN", c: C.red },
        { k: "TIME LEFT", v: "?", s: "GUESSED", c: C.amber },
      ];
      return (
        <Wrap gap={30}>
          <Kick text="THE BELIEF, AND THE BREAK" />
          <Row gap={40} align="stretch">
            <Card width={740} at={-10} pad="28px 34px">
              <Small color={C.dim} size={26}>
                THE BELIEF
              </Small>
              <div style={{ position: "relative", display: "inline-block", marginTop: 14 }}>
                <Big size={46}>Bar = work done</Big>
                <div
                  style={{
                    position: "absolute",
                    left: -8,
                    right: -8,
                    top: "52%",
                    height: 6,
                    background: C.red,
                    transform: `scaleX(${strike})`,
                    transformOrigin: "left center",
                  }}
                />
              </div>
              <div style={{ marginTop: 34 }}>
                <PBar w={668} h={50} v={v} color={C.dim} />
              </div>
              <div style={{ marginTop: 16, display: "flex", gap: 6 }}>
                {Array.from({ length: 20 }, (_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 28,
                      height: 60,
                      borderRadius: 5,
                      background: i / 20 < v ? C.dim : "#0B0D14",
                      border: `2px solid ${C.panelEdge}`,
                    }}
                  />
                ))}
              </div>
              <div style={{ marginTop: 16 }}>
                <Small size={26}>WORK UNITS, ASSUMED EQUAL</Small>
              </div>
              <div style={{ marginTop: 26 }}>
                <Small color={C.text} size={28}>
                  True only if every unit takes the same time, at a speed known in advance.
                </Small>
              </div>
            </Card>
            <Card width={820} at={0.12 * d} color={C.cyan} pad="28px 34px">
              <Small color={C.cyan} size={26}>
                WHAT THE SOFTWARE ACTUALLY KNOWS
              </Small>
              <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
                {rows.map((r, i) => (
                  <div
                    key={r.k}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 16px",
                      borderRadius: 10,
                      background: "#0B0D14",
                      border: `2px solid ${C.panelEdge}`,
                      opacity: prog(frame, 0.14 * d + i * 7, 12),
                    }}
                  >
                    <Small color={C.text} size={28}>
                      {r.k}
                    </Small>
                    <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
                      <Small color={r.c === C.green ? C.text : r.c} size={30}>
                        {r.v}
                      </Small>
                      <Tag text={r.s} color={r.c} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </Row>
          <Tag text="ILLUSTRATIVE · SPEEDS CYCLE TO SHOW THEY ARE NOT KNOWN AHEAD" color={TAG.diagram} at={0.3 * d} />
        </Wrap>
      );
    }

    /* s03 — origin: Myers, CHI '85. */
    case "myers": {
      const years = [
        { y: 1976, t: "COUNT-DOWN CLOCK", s: "CITED BY MYERS", c: C.dim },
        { y: 1985, t: "MYERS, CHI '85", s: "THE PAPER", c: C.cyan },
        { y: 2007, t: "HARRISON ET AL.", s: "UIST '07", c: C.violet },
        { y: 2010, t: "HARRISON ET AL.", s: "CHI 2010", c: C.violet },
      ];
      const W = 1500;
      const colW = W / years.length;
      const xOf = (i: number) => colW * i + colW / 2;
      const cur = (years.length - 0.001) * lin(frame, d, 0.05, 0.6);
      return (
        <Wrap gap={30}>
          <Kick text="ORIGIN · THE NAME MOST OFTEN ATTACHED" />
          <Card width={1380} color={C.green} at={-10} pad="30px 40px" glow={0.25}>
            <div style={{ display: "flex", gap: 36, alignItems: "center" }}>
              <svg width={150} height={210} viewBox="0 0 150 210">
                <rect x={45} y={10} width={60} height={160} rx={30} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={3} />
                {(() => {
                  const lvl = 0.35 + 0.35 * lin(frame, d, 0, 0.9);
                  const h = 140 * lvl;
                  return <rect x={57} y={160 - h} width={36} height={h} rx={14} fill={C.cyan} />;
                })()}
                <circle cx={75} cy={180} r={26} fill={C.cyan} />
              </svg>
              <div style={{ flex: 1 }}>
                <Small color={C.green} size={26}>
                  CHI '85 PROCEEDINGS · APRIL 1985 · PP. 11–17
                </Small>
                <div style={{ marginTop: 10 }}>
                  <Big size={46}>The Importance of Percent-Done Progress Indicators for Computer-Human Interfaces</Big>
                </div>
                <div style={{ marginTop: 14 }}>
                  <Small color={C.text} size={30}>
                    Brad A. Myers · University of Toronto
                  </Small>
                </div>
                <div style={{ marginTop: 14, display: "flex", gap: 14 }}>
                  <Tag text="PAPER RECORD" color={TAG.paper} at={0.1 * d} />
                  <Tag text="CREDITED WITH POPULARIZING · CMU HCII" color={TAG.paper} at={0.18 * d} />
                </div>
              </div>
            </div>
            <div style={{ marginTop: 6 }}>
              <Small size={26}>THERMOMETER-STYLE INDICATOR, AS IN THE PAPER'S FIG. 1 (REDRAWN)</Small>
            </div>
          </Card>
          <svg width={W} height={170} viewBox={`0 0 ${W} 170`} style={{ opacity: prog(frame, 0.15 * d, 16) }}>
            <line x1={xOf(0)} y1={50} x2={xOf(years.length - 1)} y2={50} stroke={C.panelEdge} strokeWidth={4} />
            <line
              x1={xOf(0)}
              y1={50}
              x2={xOf(Math.min(years.length - 1, cur))}
              y2={50}
              stroke={C.cyan}
              strokeWidth={4}
              opacity={0.6}
            />
            {years.map((e, i) => {
              const x = xOf(i);
              const lit = cur >= i;
              return (
                <g key={e.y}>
                  <circle cx={x} cy={50} r={lit ? 14 : 10} fill={lit ? e.c : C.panelEdge} />
                  <text x={x} y={26} textAnchor="middle" fill={e.c} fontFamily={F.mono} fontSize={28} fontWeight={700}>
                    {e.y}
                  </text>
                  <text x={x} y={104} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26}>
                    {e.t}
                  </text>
                  <text x={x} y={142} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                    {e.s}
                  </text>
                </g>
              );
            })}
          </svg>
        </Wrap>
      );
    }

    /* s04 — Myers' experiment. */
    case "experiment": {
      /* A query waits a uniform 1..17 s, shown sped up 4x. */
      const cyc = (k: number) => 1 + rnd(k * 4.7 + 2) * 16;
      let k = 0;
      let acc = 0;
      const tSec = (frame / 30) * 4;
      while (acc + cyc(k) + 1.5 < tSec && k < 200) {
        acc += cyc(k) + 1.5;
        k++;
      }
      const into = tSec - acc;
      const dur = cyc(k);
      const v = Math.min(1, into / dur);
      return (
        <Wrap gap={28}>
          <Kick text="EVIDENCE · MYERS' EXPERIMENT, 1985" />
          <Row gap={34} align="stretch">
            <Card width={620} color={C.violet} at={-10} pad="30px 36px" glow={0.3}>
              <Small color={C.violet} size={26}>
                LIKED THE PROGRESS INDICATOR
              </Small>
              <div style={{ fontFamily: F.mono, fontWeight: 800, fontSize: 150, color: C.text, lineHeight: 1.05 }}>
                86.1%
              </div>
              <Small color={C.dim} size={28}>
                of subjects, comparison questionnaire
              </Small>
              <div style={{ marginTop: 18 }}>
                <Tag text="STUDY FIGURE · MYERS, CHI '85" color={TAG.study} />
              </div>
            </Card>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <Stat label="SUBJECTS" value="48" color={C.cyan} at={0.06 * d} width={820} />
              <Stat label="QUERY WAIT" value="10 S FIXED, OR 1–17 S" color={C.cyan} at={0.12 * d} width={820} size={46} />
              <Stat label="PREFERENCE FOR INDICATORS" value="p = 0.0006" color={C.cyan} at={0.18 * d} width={820} size={46} />
            </div>
          </Row>
          <Card width={1474} at={0.22 * d} pad="20px 30px">
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <div style={{ whiteSpace: "nowrap", width: 170 }}>
                <Small color={C.text} size={28}>
                  QUERY {k + 1}
                </Small>
              </div>
              <PBar w={700} h={44} v={v} color={C.violet} />
              <div style={{ whiteSpace: "nowrap", width: 230 }}>
                <Small color={C.amber} size={28}>
                  WAIT {dur.toFixed(1)} S
                </Small>
              </div>
              <Tag text="SCHEMATIC · 4× SPEED" color={TAG.diagram} />
            </div>
          </Card>
          <div style={{ display: "flex", gap: 20, alignItems: "center", opacity: prog(frame, 0.3 * d, 16) }}>
            <Big size={40} color={C.text}>
              “Progress indicators are not a new idea.”
            </Big>
            <Tag text="PAPER QUOTE" color={TAG.paper} at={0.3 * d} />
          </div>
        </Wrap>
      );
    }

    /* s05 — the catch, in Myers' own paper. */
    case "catch": {
      const cyc = lin(frame, d, 0, 0.95);
      const v = 0.08 + 0.84 * cyc;
      const band = 0.32 * (1 - cyc) + 0.04;
      const lo = Math.round(v * 100);
      const hi = Math.min(100, Math.round((v + band) * 100));
      return (
        <Wrap gap={36}>
          <Kick text="THE CATCH, WRITTEN DOWN IN 1985" />
          <Card width={1500} color={C.green} at={-10} pad="36px 48px" glow={0.25}>
            <Big size={70}>“…exact times can only rarely be determined.”</Big>
            <div style={{ marginTop: 20, display: "flex", gap: 18, alignItems: "center" }}>
              <Small color={C.text} size={30}>
                Brad A. Myers, CHI '85
              </Small>
              <Tag text="PAPER QUOTE" color={TAG.paper} />
            </div>
          </Card>
          <Card width={1500} at={0.1 * d} pad="28px 40px">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Small color={C.cyan} size={28}>
                WHAT A BAR REALLY HOLDS: AN ESTIMATE WITH A RANGE
              </Small>
              <Big size={44} mono color={C.cyan}>
                {lo}–{hi}%
              </Big>
            </div>
            <div style={{ marginTop: 16 }}>
              <PBar w={1416} h={60} v={v} band={band} />
            </div>
            <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between" }}>
              <Small size={26}>SOLID: WHAT THE BAR SHOWS · FADE: WHERE THE TRUTH MAY BE</Small>
              <Tag text="SCHEMATIC" color={TAG.diagram} />
            </div>
          </Card>
        </Wrap>
      );
    }

    /* s06 — proxies; they track time only if units are equal. */
    case "proxies": {
      const durs = [0.4, 2.6, 0.5, 0.3, 1.8, 0.4, 0.6, 3.0, 0.3, 0.6];
      const total = durs.reduce((a, b) => a + b, 0);
      const tau = total * lin(frame, d, 0, 0.92);
      let done = 0;
      let accT = 0;
      for (const u of durs) {
        if (accT + u <= tau) {
          done++;
          accT += u;
        } else break;
      }
      const W = 1460;
      const counted = done / durs.length;
      const elapsed = tau / total;
      /* Counters only ever rise: a progress counter that runs backwards undercuts the point. */
      const run = lin(frame, d, 0, 0.92);
      const files = 120 + Math.floor(880 * run);
      const mb = 260 + 3940 * run;
      const step = 1 + Math.floor(4 * run + 1e-6);
      const chips = [
        { k: "FILES FINISHED", v: `${commas(files)} / 1,000` },
        { k: "BYTES WRITTEN", v: `${commas(mb)} / 4,200 MB` },
        { k: "STEPS DONE", v: `${step} / 5` },
      ];
      return (
        <Wrap gap={26}>
          <Kick text="WHAT A BAR COUNTS INSTEAD OF TIME" />
          <Row gap={24}>
            {chips.map((c, i) => (
              <Card key={c.k} width={470} color={C.cyan} at={i * 6 - 10} pad="16px 24px">
                <Small color={C.cyan} size={26}>
                  {c.k}
                </Small>
                <Big size={40} mono>
                  {c.v}
                </Big>
              </Card>
            ))}
          </Row>
          <Card width={1540} at={0.08 * d} pad="22px 38px">
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <Small color={C.text} size={28}>
                COUNTED: 10 UNITS, EACH WORTH 10%
              </Small>
              <Small color={C.cyan} size={30}>
                BAR {Math.round(counted * 100)}%
              </Small>
            </div>
            <svg width={W} height={70} viewBox={`0 0 ${W} 70`} style={{ marginTop: 8 }}>
              {durs.map((_, i) => (
                <rect
                  key={i}
                  x={i * (W / 10) + 3}
                  y={6}
                  width={W / 10 - 6}
                  height={58}
                  rx={6}
                  fill={i < done ? C.cyan : "#0B0D14"}
                  stroke={C.panelEdge}
                  strokeWidth={2}
                />
              ))}
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
              <Small color={C.text} size={28}>
                REAL TIME: THE SAME 10 UNITS, UNEQUAL
              </Small>
              <Small color={C.amber} size={30}>
                TIME {Math.round(elapsed * 100)}%
              </Small>
            </div>
            <svg width={W} height={86} viewBox={`0 0 ${W} 86`} style={{ marginTop: 8 }}>
              {(() => {
                let x = 0;
                return durs.map((u, i) => {
                  const w = (u / total) * W;
                  const el = (
                    <rect
                      key={i}
                      x={x + 2}
                      y={6}
                      width={Math.max(2, w - 4)}
                      height={58}
                      rx={6}
                      fill={i < done ? C.amber : "#0B0D14"}
                      opacity={i < done ? 0.75 : 1}
                      stroke={C.panelEdge}
                      strokeWidth={2}
                    />
                  );
                  x += w;
                  return el;
                });
              })()}
              <rect x={elapsed * W - 3} y={0} width={6} height={76} rx={3} fill={C.text} />
            </svg>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
              <Small size={26}>THE BAR MOVES BY UNITS · THE CLOCK MOVES BY SECONDS</Small>
              <Tag text="ILLUSTRATIVE" color={TAG.diagram} />
            </div>
          </Card>
        </Wrap>
      );
    }

    /* s07 — the copy job, on stated assumptions. */
    case "setup": {
      /* One pass, never wrapping: starts a quarter in so the midpoint shows the video copying. */
      const t = T_ALL * lin(frame, d, -0.3, 0.85);
      const fDone = simFiles(t);
      const vidP = t < T_SMALL ? 0 : Math.min(1, (t - 50.02) / 40);
      const cols = 100;
      const cell = 10;
      const W = 1500;
      const sizeSplit = 1000 / MB_TOTAL;
      const timeSplit = T_SMALL / T_ALL;
      return (
        <Wrap gap={22}>
          <Kick text="OUR ARITHMETIC · ONE COPY JOB" />
          <Row gap={30} align="flex-end">
            <div>
              <Small color={C.text} size={28}>
                2,000 SMALL FILES · 0.5 MB EACH
              </Small>
              <svg width={cols * cell} height={20 * cell} viewBox={`0 0 ${cols * cell} ${20 * cell}`} style={{ marginTop: 8 }}>
                {Array.from({ length: N_SMALL }, (_, i) => (
                  <rect
                    key={i}
                    x={(i % cols) * cell}
                    y={Math.floor(i / cols) * cell}
                    width={cell - 2}
                    height={cell - 2}
                    fill={i < fDone ? C.cyan : C.panelEdge}
                  />
                ))}
              </svg>
            </div>
            <div>
              <Small color={C.text} size={28}>
                1 VIDEO · 4 GB
              </Small>
              <div
                style={{
                  marginTop: 8,
                  width: 440,
                  height: 200,
                  borderRadius: 10,
                  background: C.panelEdge,
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${vidP * 100}%`, background: C.violet }} />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: F.mono,
                    fontSize: 34,
                    fontWeight: 700,
                    color: C.text,
                  }}
                >
                  {vidP > 0 ? `${Math.floor(vidP * 100)}%` : "QUEUED"}
                </div>
              </div>
            </div>
          </Row>
          <Card width={W + 60} at={0.06 * d} pad="18px 30px">
            {[
              { k: "BY SIZE", a: "1,000 MB", b: "4,000 MB", s: sizeSplit },
              { k: "BY TIME", a: "50 S", b: "40 S", s: timeSplit },
            ].map((r, i) => (
              <div key={r.k} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: i ? 12 : 0 }}>
                <div style={{ width: 170 }}>
                  <Small color={C.text} size={28}>
                    {r.k}
                  </Small>
                </div>
                <div style={{ display: "flex", width: 1270, height: 56, borderRadius: 10, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${r.s * 100}%`,
                      background: C.cyan,
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: 14,
                      boxSizing: "border-box",
                      fontFamily: F.mono,
                      fontSize: 28,
                      fontWeight: 700,
                      color: C.bg,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {r.a}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      background: C.violet,
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: 14,
                      fontFamily: F.mono,
                      fontSize: 28,
                      fontWeight: 700,
                      color: C.bg,
                    }}
                  >
                    {r.b}
                  </div>
                </div>
              </div>
            ))}
          </Card>
          <Card width={W + 60} at={0.14 * d} color={C.cyan} pad="18px 30px">
            <Small color={C.text} size={29}>
              SMALL: 2,000 × (20 MS + 0.5 MB ÷ 100 MB/S) = 50 S
            </Small>
            <Small color={C.text} size={29}>
              VIDEO: 20 MS + 4,000 MB ÷ 100 MB/S ≈ 40 S · TOTAL ≈ 90 S
            </Small>
            <div style={{ display: "flex", gap: 14, marginTop: 10 }}>
              <Tag text="OUR ARITHMETIC" color={TAG.ours} />
              <Tag text="ASSUMED: 20 MS PER FILE · DISK 100 MB/S" color={TAG.diagram} />
            </div>
          </Card>
        </Wrap>
      );
    }

    /* s08 — bar driven by file count. */
    case "files": {
      const t = T_ALL * lin(frame, d, 0.02, 0.8);
      const fl = simFiles(t);
      const pct = fl / N_FILES;
      const shown = pctFloor(pct);
      const stuck = t >= T_SMALL && t < T_ALL;
      const pulse = stuck ? 0.55 + 0.45 * Math.abs(Math.sin(frame / 8)) : 0;
      return (
        <Wrap gap={28}>
          <Kick text="OUR ARITHMETIC · A BAR THAT COUNTS FILES" />
          <Card width={1560} color={stuck ? C.amber : C.cyan} at={-10} pad="26px 36px" glow={stuck ? pulse * 0.6 : 0.2}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Small color={C.text} size={30}>
                PROGRESS = FILES DONE ÷ 2,001
              </Small>
              <Big size={96} mono color={stuck ? C.amber : C.cyan}>
                {shown}%
              </Big>
            </div>
            <div style={{ marginTop: 10 }}>
              <PBar w={1484} h={64} v={pct} color={stuck ? C.amber : C.cyan} glow />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
              <Small color={C.text} size={28}>
                TIME ACTUALLY USED
              </Small>
              <Small color={C.violet} size={28}>
                {Math.round((t / T_ALL) * 100)}%
              </Small>
            </div>
            <div style={{ marginTop: 8 }}>
              <PBar w={1484} h={30} v={t / T_ALL} color={C.violet} />
            </div>
          </Card>
          <Row gap={24}>
            <Stat label="ELAPSED" value={`${Math.floor(t)} S`} color={C.cyan} width={360} />
            <Stat label="FILES DONE" value={`${commas(fl)} / 2,001`} color={C.cyan} width={560} />
            <Stat label="ACTUALLY LEFT" value={`${Math.ceil(simLeft(t))} S`} color={stuck ? C.amber : C.cyan} width={420} />
          </Row>
          <Row gap={18}>
            <Tag text="OUR ARITHMETIC" color={TAG.ours} />
            <Tag
              text={
                stuck
                  ? "2,000 ÷ 2,001 = 99.95% · ONE BIG FILE STILL COPYING"
                  : t >= T_ALL
                    ? "DONE AT 90 S · THE LAST 40 S SAT AT 99%"
                    : "SMALL FILES FIRST · 25 MS EACH"
              }
              color={stuck ? C.amber : TAG.diagram}
            />
          </Row>
        </Wrap>
      );
    }

    /* s09 — bar driven by bytes, and its time-left estimate. */
    case "bytes": {
      const t = T_ALL * lin(frame, d, 0.02, 0.8);
      const b = simBytes(t);
      const pct = b / MB_TOTAL;
      const fast = t >= T_SMALL;
      const CW = 1400;
      const CH = 250;
      const yMax = 260;
      const X = (s: number) => (s / T_ALL) * CW;
      const Y = (s: number) => CH - (Math.min(yMax, s) / yMax) * CH;
      const N = 120;
      const estPts: string[] = [];
      const actPts: string[] = [];
      for (let i = 0; i <= N; i++) {
        const s = (i / N) * T_ALL;
        if (s > t) break;
        estPts.push(`${X(s).toFixed(1)},${Y(simEta(s)).toFixed(1)}`);
        actPts.push(`${X(s).toFixed(1)},${Y(simLeft(s)).toFixed(1)}`);
      }
      estPts.push(`${X(t).toFixed(1)},${Y(simEta(t)).toFixed(1)}`);
      actPts.push(`${X(t).toFixed(1)},${Y(simLeft(t)).toFixed(1)}`);
      return (
        <Wrap gap={22}>
          <Kick text="OUR ARITHMETIC · A BAR THAT COUNTS BYTES" />
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <Small color={C.text} size={28}>
              BYTES ÷ 5,000 MB
            </Small>
            <PBar w={1040} h={56} v={pct} color={C.cyan} glow />
            <Big size={72} mono color={C.cyan}>
              {pctFloor(pct)}%
            </Big>
          </div>
          <Row gap={24}>
            <Stat label="RATE" value={`${simRate(t)} MB/S`} color={fast ? C.green : C.amber} width={380} />
            <Stat label="ESTIMATE SAYS LEFT" value={fmtT(simEta(t))} color={C.amber} width={540} />
            <Stat label="ACTUALLY LEFT" value={fmtT(simLeft(t))} color={C.violet} width={460} />
          </Row>
          <Card width={1560} at={0.05 * d} pad="18px 30px">
            <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
              <Small color={C.amber} size={27}>
                ━ ESTIMATE = BYTES LEFT ÷ CURRENT RATE
              </Small>
              <Small color={C.violet} size={27}>
                ━ ACTUAL TIME LEFT
              </Small>
            </div>
            <svg width={CW + 30} height={CH + 50} viewBox={`-80 -10 ${CW + 90} ${CH + 50}`} style={{ marginTop: 8 }}>
              <line x1={0} y1={CH} x2={CW} y2={CH} stroke={C.panelEdge} strokeWidth={2} />
              <line x1={0} y1={0} x2={0} y2={CH} stroke={C.panelEdge} strokeWidth={2} />
              <line x1={X(T_SMALL)} y1={0} x2={X(T_SMALL)} y2={CH} stroke={C.faint} strokeWidth={2} strokeDasharray="8 8" />
              <text x={X(T_SMALL) + 12} y={26} fill={C.dim} fontFamily={F.mono} fontSize={26}>
                VIDEO STARTS · 50 S
              </text>
              <text x={-12} y={Y(200) + 9} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                200
              </text>
              <text x={-12} y={Y(0)} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                0
              </text>
              <text x={CW} y={CH + 34} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                ELAPSED → 90 S
              </text>
              <polyline points={actPts.join(" ")} fill="none" stroke={C.violet} strokeWidth={5} />
              <polyline points={estPts.join(" ")} fill="none" stroke={C.amber} strokeWidth={5} />
              <circle cx={X(t)} cy={Y(simEta(t))} r={9} fill={C.amber} />
            </svg>
          </Card>
          <Row gap={18}>
            <Tag text="OUR ARITHMETIC" color={TAG.ours} />
            <Tag text="4,000 MB ÷ 20 MB/S = 200 S → 4,000 MB ÷ 100 MB/S = 40 S" color={TAG.diagram} />
          </Row>
        </Wrap>
      );
    }

    /* s10 — Raymond Chen: the dialog is guessing. */
    case "chen": {
      const W = 980;
      const H = 190;
      const N = 60;
      const sp = (i: number) => {
        const k = i + Math.floor(frame / 6);
        const base = 0.5 + 0.3 * Math.sin(k / 7) + 0.18 * (wobble(3, k / 3) - 0.5);
        return Math.max(0.08, Math.min(0.98, base));
      };
      const PW = W - 18;
      const pts = Array.from({ length: N }, (_, i) => `${((i / (N - 1)) * PW).toFixed(1)},${(H - sp(i) * H).toFixed(1)}`).join(" ");
      const now = sp(N - 1);
      const mbps = Math.round(15 + now * 110);
      const left = 2600;
      const eta = left / mbps;
      return (
        <Wrap gap={30}>
          <Kick text="FROM INSIDE MICROSOFT" />
          <Card width={1540} color={C.amber} at={-10} pad="32px 44px" glow={0.25}>
            <Big size={72}>“Because the copy dialog is just guessing.”</Big>
            <div style={{ marginTop: 18, display: "flex", gap: 18, alignItems: "center" }}>
              <Small color={C.text} size={30}>
                Raymond Chen, The Old New Thing, Microsoft, Jan. 6, 2004
              </Small>
              <Tag text="VENDOR BLOG" color={TAG.vendor} />
            </div>
          </Card>
          <Row gap={28} align="stretch">
            <Card width={480} at={0.1 * d} pad="22px 28px">
              {[
                { k: "FILES", s: "KNOWN", c: C.green },
                { k: "BYTES", s: "KNOWN", c: C.green },
                { k: "FUTURE SPEED", s: "UNKNOWN", c: C.red },
              ].map((r, i) => (
                <div
                  key={r.k}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: i ? 16 : 0,
                    opacity: prog(frame, 0.12 * d + i * 8, 12),
                  }}
                >
                  <Small color={C.text} size={29}>
                    {r.k}
                  </Small>
                  <Tag text={r.s} color={r.c} />
                </div>
              ))}
            </Card>
            <Card width={1032} at={0.16 * d} pad="18px 26px">
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Small color={C.dim} size={26}>
                  SPEED NOW {mbps} MB/S
                </Small>
                <Small color={C.amber} size={28}>
                  NEW FORECAST: {fmtT(eta)}
                </Small>
              </div>
              <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ marginTop: 8 }}>
                <polyline points={pts} fill="none" stroke={C.cyan} strokeWidth={4} />
                <circle cx={PW} cy={H - now * H} r={9} fill={C.amber} />
              </svg>
              <Tag text="ILLUSTRATIVE · 2,600 MB LEFT ÷ SPEED NOW" color={TAG.diagram} />
            </Card>
          </Row>
        </Wrap>
      );
    }

    /* s11 — the stall at 99 %. */
    case "stall": {
      const bar = frame / d > 0.94 ? 1 : 0.99 * lin(frame, d, 0.0, 0.36);
      const disk = lin(frame, d, 0.03, 0.94);
      const W = 1500;
      const boxes = [
        { k: "APP", x: 0, c: C.cyan },
        { k: "MEMORY CACHE", x: 560, c: C.amber },
        { k: "DISK", x: 1120, c: C.violet },
      ];
      const tail = ["FLUSH THE CACHE", "VERIFY", "CLEAN UP"];
      const lit = frame / d < 0.38 || frame / d > 0.94 ? -1 : Math.floor(frame / 24) % 3;
      return (
        <Wrap gap={24}>
          <Kick text="WHY IT STALLS AT 99%" />
          <svg width={W} height={150} viewBox={`0 0 ${W} 150`}>
            {boxes.map((b) => (
              <g key={b.k}>
                <rect x={b.x} y={20} width={380} height={110} rx={16} fill={C.panel} stroke={b.c} strokeWidth={3} />
                <text x={b.x + 190} y={88} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={32} fontWeight={700}>
                  {b.k}
                </text>
              </g>
            ))}
            {Array.from({ length: 6 }, (_, i) => {
              const a = ((frame * 6 + i * 30) % 180) / 180;
              return <circle key={`a${i}`} cx={380 + a * 180} cy={75} r={8} fill={C.cyan} opacity={bar < 0.99 ? 1 : 0.15} />;
            })}
            {Array.from({ length: 4 }, (_, i) => {
              const a = ((frame * 2 + i * 45) % 180) / 180;
              return <circle key={`b${i}`} cx={940 + a * 180} cy={75} r={8} fill={C.amber} opacity={disk < 1 ? 1 : 0.15} />;
            })}
          </svg>
          <Card width={1560} at={-10} pad="22px 34px">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Small color={C.text} size={28}>
                THE BAR · COUNTS WRITES THE CACHE ACCEPTED
              </Small>
              <Big size={60} mono color={C.cyan}>
                {Math.floor(bar * 100)}%
              </Big>
            </div>
            <PBar w={1488} h={46} v={bar} color={C.cyan} glow />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 }}>
              <Small color={C.text} size={28}>
                DATA ACTUALLY ON DISK
              </Small>
              <Big size={44} mono color={C.violet}>
                {Math.floor(disk * 100)}%
              </Big>
            </div>
            <PBar w={1488} h={30} v={disk} color={C.violet} />
          </Card>
          <Row gap={18}>
            <Small color={C.amber} size={28}>
              NOT IN THE PROXY:
            </Small>
            {tail.map((s, i) => (
              <div
                key={s}
                style={{
                  fontFamily: F.mono,
                  fontSize: 28,
                  padding: "8px 18px",
                  borderRadius: 10,
                  border: `2px solid ${i === lit ? C.amber : C.panelEdge}`,
                  color: i === lit ? C.amber : C.dim,
                  background: i === lit ? "rgba(251,191,36,0.1)" : C.panel,
                  opacity: 0.45 + 0.55 * prog(frame, 0.12 * d + i * 6, 12),
                }}
              >
                {s}
              </div>
            ))}
            <Tag text="SCHEMATIC" color={TAG.diagram} />
          </Row>
          <Row gap={16}>
            <Tag text="BUG REPORT · GNOME #579085" color={TAG.vendor} at={0.2 * d} />
            <Tag text="MICROSOFT UX GUIDE: 99% AND STAYING = “UNINFORMATIVE”" color={TAG.vendor} at={0.3 * d} />
          </Row>
        </Wrap>
      );
    }

    /* s12 — Harrison et al. 2007: shape changes how long it feels. */
    case "shape": {
      const per = 5.5 * 30;
      const rest = 24;
      const x = Math.min(1, (frame % (per + rest)) / per);
      const lanes = [
        { k: "FAST POWER · ACCELERATES", f: fFastPower, v: "FELT FASTER", c: C.green },
        { k: "LINEAR · BASELINE", f: fLinear, v: "BASELINE", c: C.dim },
        { k: "LATE PAUSE · STALLS NEAR 75%", f: fLatePause, v: "FELT SLOWER", c: C.red },
      ];
      const GW = 330;
      const GH = 230;
      return (
        <Wrap gap={24}>
          <Kick text="HARRISON ET AL. · UIST 2007 · RETHINKING THE PROGRESS BAR" />
          <Row gap={30} align="center">
            <Card width={1110} at={-10} pad="22px 30px">
              {lanes.map((l, i) => (
                <div key={l.k} style={{ marginTop: i ? 18 : 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <Small color={C.text} size={27}>
                      {l.k}
                    </Small>
                    <Tag text={l.v} color={l.c} />
                  </div>
                  <PBar w={1046} h={44} v={l.f(x)} color={l.c === C.dim ? C.cyan : l.c} />
                </div>
              ))}
              <div style={{ marginTop: 14 }}>
                <Small size={26}>EACH RUN TAKES EXACTLY 5.5 S · REAL TIME · ON REPEAT</Small>
              </div>
            </Card>
            <Card width={420} at={0.08 * d} pad="20px 24px">
              <Small color={C.dim} size={26}>
                SHOWN ÷ TIME
              </Small>
              <svg width={GW + 20} height={GH + 20} viewBox={`-10 -10 ${GW + 20} ${GH + 20}`}>
                <rect x={0} y={0} width={GW} height={GH} fill="none" stroke={C.panelEdge} strokeWidth={2} />
                {lanes.map((l) => {
                  const pts = Array.from({ length: 41 }, (_, i) => {
                    const xx = i / 40;
                    return `${(xx * GW).toFixed(1)},${(GH - Math.min(1, l.f(xx)) * GH).toFixed(1)}`;
                  }).join(" ");
                  return (
                    <g key={l.k}>
                      <polyline points={pts} fill="none" stroke={l.c === C.dim ? C.cyan : l.c} strokeWidth={4} />
                      <circle cx={x * GW} cy={GH - Math.min(1, l.f(x)) * GH} r={8} fill={l.c === C.dim ? C.cyan : l.c} />
                    </g>
                  );
                })}
              </svg>
              <Tag text="PAPER'S FUNCTIONS" color={TAG.paper} />
            </Card>
          </Row>
          <Row gap={18}>
            <Stat label="PARTICIPANTS" value="22" color={C.violet} width={300} size={44} at={0.1 * d} />
            <Stat label="BAR BEHAVIOURS" value="9" color={C.violet} width={330} size={44} at={0.14 * d} />
            <Stat label="COMPARISONS" value="990" color={C.violet} width={330} size={44} at={0.18 * d} />
            <Tag text="STUDY FIGURES" color={TAG.study} at={0.18 * d} />
          </Row>
        </Wrap>
      );
    }

    /* s13 — Harrison, Yeo, Hudson 2010: backwards ribbing. */
    case "ribs": {
      /* Shown at 2x: plain 15 s -> 7.5 s, ribbed 16.75 s -> 8.375 s. */
      const t = (frame / 30) % 9.6;
      const vPlain = Math.min(1, t / 7.5);
      const vRib = Math.min(1, t / 8.375);
      /* Backwards and decelerating: velocity falls from fast to slow. */
      const u = Math.min(1, t / 8.375);
      const ribOff = -(31.3 * u - 11.75 * u * u) * 9;
      return (
        <Wrap gap={26}>
          <Kick text="HARRISON, YEO, HUDSON · CHI 2010 · FASTER PROGRESS BARS" />
          <Card width={1560} at={-10} pad="24px 34px">
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <Small color={C.text} size={28}>
                PLAIN BAR · 15.00 S
              </Small>
              <Small color={C.dim} size={26}>
                SOLID COLOUR
              </Small>
            </div>
            <PBar w={1488} h={56} v={vPlain} color={C.dim} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20, marginBottom: 8 }}>
              <Small color={C.text} size={28}>
                RIBBED BAR · 16.75 S
              </Small>
              <Small color={C.cyan} size={26}>
                RIBS RUN BACKWARDS, SLOWING DOWN ←
              </Small>
            </div>
            <PBar w={1488} h={56} v={vRib} color={C.cyan} ribs={ribOff} glow />
            <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between" }}>
              <Small size={26}>2× SPEED · ON REPEAT · BOTH FROM THE SAME START</Small>
              <Tag text="SCHEMATIC" color={TAG.diagram} />
            </div>
          </Card>
          <Row gap={24} align="stretch">
            <Card width={620} color={C.violet} at={0.08 * d} pad="20px 30px" glow={0.3}>
              <Small color={C.violet} size={26}>
                JUDGED EQUAL IN LENGTH
              </Small>
              <Big size={60} mono>
                15 S = 16.75 S
              </Big>
              <Small color={C.dim} size={27}>
                and 5 s plain = 5.61 s ribbed
              </Small>
            </Card>
            <Card width={480} color={C.violet} at={0.14 * d} pad="20px 30px">
              <Small color={C.violet} size={26}>
                AUTHORS' SUMMARY
              </Small>
              <Big size={60} mono>
                ≈ 11%
              </Big>
              <Small color={C.dim} size={27}>
                faster, felt only
              </Small>
            </Card>
            <Card width={420} at={0.2 * d} pad="20px 30px">
              <Small color={C.violet} size={26}>
                PARTICIPANTS
              </Small>
              <Big size={60} mono>
                16
              </Big>
              <Small color={C.dim} size={27}>
                final study
              </Small>
            </Card>
          </Row>
          <Tag text="STUDY FIGURES · HARRISON, YEO & HUDSON, CHI 2010" color={TAG.study} at={0.2 * d} />
        </Wrap>
      );
    }

    /* s14 — spinner vs bar. */
    case "spinner": {
      const angle = (frame * 9) % 360;
      const v = 0.12 + 0.8 * lin(frame, d, 0, 0.95);
      const freezeAt = 0.4;
      const W = 1420;
      const H = 110;
      const N = 90;
      const pts = Array.from({ length: N }, (_, i) => {
        const tt = frame / d - (N - 1 - i) / (N * 2.5);
        const alive = tt < freezeAt;
        const y = alive ? 0.5 + 0.38 * Math.sin(i * 0.9 + frame / 4) * wobble(9, i + frame / 5) : 0.5;
        return `${((i / (N - 1)) * W).toFixed(1)},${(H - y * H).toFixed(1)}`;
      }).join(" ");
      const frozen = frame / d >= freezeAt;
      return (
        <Wrap gap={26}>
          <Kick text="SPINNER OR BAR · INDETERMINATE OR DETERMINATE" />
          <Row gap={30} align="stretch">
            <Card width={700} at={-10} color={C.amber} pad="24px 32px">
              <Small color={C.amber} size={26}>
                INDETERMINATE
              </Small>
              <div style={{ display: "flex", gap: 30, alignItems: "center", marginTop: 10 }}>
                <Spinner size={150} angle={angle} color={C.amber} />
                <Big size={38}>Says only: something is running</Big>
              </div>
            </Card>
            <Card width={760} at={0.08 * d} color={C.cyan} pad="24px 32px">
              <Small color={C.cyan} size={26}>
                DETERMINATE
              </Small>
              <div style={{ marginTop: 22 }}>
                <PBar w={690} h={50} v={v} />
              </div>
              <div style={{ marginTop: 20 }}>
                <Big size={38}>Says: about how far</Big>
              </div>
            </Card>
          </Row>
          <Row gap={16}>
            <Small color={C.text} size={28}>
              SWITCH TO A BAR ONCE THE TOTAL IS KNOWN →
            </Small>
            <Tag text="APPLE HIG" color={TAG.vendor} at={0.12 * d} />
            <Tag text="MICROSOFT UX GUIDE" color={TAG.vendor} at={0.16 * d} />
          </Row>
          <Card width={1540} at={0.2 * d} color={frozen ? C.red : C.panelEdge} pad="18px 30px">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
                <Spinner size={70} angle={angle} color={C.amber} />
                <Small color={C.text} size={28}>
                  SPINNER STILL TURNING
                </Small>
              </div>
              <Small color={frozen ? C.red : C.green} size={30}>
                WORK: {frozen ? "FROZEN" : "RUNNING"}
              </Small>
            </div>
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ marginTop: 8 }}>
              <polyline points={pts} fill="none" stroke={frozen ? C.red : C.green} strokeWidth={4} />
            </svg>
            <Tag text="MICROSOFT: ANIMATIONS USUALLY RUN APART FROM THE ACTUAL TASK" color={TAG.vendor} />
          </Card>
        </Wrap>
      );
    }

    /* s15 — stakes: how to read a bar. */
    case "read": {
      const cyc = lin(frame, d, 0, 0.9);
      const early = cyc < 0.4 ? 40 + Math.floor(rnd(Math.floor(frame / 5)) * 260) : 70 + Math.floor(6 * Math.sin(frame / 7));
      const rateHi = frame / d > 0.4;
      const rules = [
        { n: "1", t: "A forecast, not a fuel gauge" },
        { n: "2", t: "Early estimates are the least reliable" },
        { n: "3", t: "Time left jumped? The speed changed" },
        { n: "4", t: "Stuck at 99%? Uncounted work" },
      ];
      const viz = (i: number) => {
        if (i === 0) {
          const v = 0.2 + 0.6 * cyc;
          return <PBar w={600} h={40} v={v} band={0.25 * (1 - cyc) + 0.05} />;
        }
        if (i === 1) {
          return (
            <Big size={44} mono color={cyc < 0.4 ? C.red : C.green}>
              {fmtT(early)}
            </Big>
          );
        }
        if (i === 2) {
          return (
            <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
              <Small color={rateHi ? C.green : C.amber} size={30}>
                {rateHi ? "100 MB/S" : "20 MB/S"}
              </Small>
              <Small color={C.dim} size={30}>
                →
              </Small>
              <Big size={40} mono color={C.amber}>
                {rateHi ? "40 S" : "3 MIN 20 S"}
              </Big>
            </div>
          );
        }
        return (
          <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
            <PBar w={420} h={40} v={0.99} color={C.amber} glow={Math.sin(frame / 6) > 0} />
            <Small color={C.amber} size={28}>
              FLUSHING…
            </Small>
          </div>
        );
      };
      return (
        <Wrap gap={26}>
          <Kick text="STAKES · HOW TO READ ANY PROGRESS BAR" />
          <div style={{ display: "grid", gridTemplateColumns: "760px 760px", gap: 26 }}>
            {rules.map((r, i) => (
              <Card key={r.n} width={760} at={i * 0.07 * d - 10} color={C.cyan} pad="22px 30px">
                <div style={{ display: "flex", gap: 18, alignItems: "baseline" }}>
                  <Big size={40} mono color={C.cyan}>
                    {r.n}
                  </Big>
                  <Big size={36}>{r.t}</Big>
                </div>
                <div style={{ marginTop: 18, height: 60, display: "flex", alignItems: "center" }}>{viz(i)}</div>
              </Card>
            ))}
          </div>
          <Row gap={16}>
            <Tag text="RULES 2–4 FROM THE SOURCES ABOVE" color={TAG.vendor} at={0.3 * d} />
            <Tag text="NUMBERS FROM OUR COPY JOB" color={TAG.ours} at={0.34 * d} />
          </Row>
        </Wrap>
      );
    }

    /* s16 — end. */
    case "end": {
      const proxies = ["FILES", "BYTES", "STEPS", "A GUESS"];
      const pr = proxies[Math.floor(frame / 30) % proxies.length];
      const v = 0.1 + 0.85 * lin(frame, d, 0, 0.95);
      return (
        <Wrap gap={40}>
          <Statement lines={p.lines ?? []} accent={1} size={88} />
          <Card width={1200} at={0.12 * d} color={C.cyan} pad="24px 34px">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Small color={C.text} size={30}>
                THIS BAR IS COUNTING:
              </Small>
              <Big size={48} mono color={C.cyan}>
                {pr}
              </Big>
            </div>
            <div style={{ marginTop: 14 }}>
              <PBar w={1128} h={50} v={v} band={0.12} glow />
            </div>
          </Card>
          <Row gap={16}>
            <Tag text="MYERS 1985" color={TAG.paper} at={0.2 * d} />
            <Tag text="HARRISON ET AL. 2007" color={TAG.study} at={0.24 * d} />
            <Tag text="HARRISON, YEO, HUDSON 2010" color={TAG.study} at={0.28 * d} />
            <Tag text="CHEN 2004" color={TAG.vendor} at={0.32 * d} />
          </Row>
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

