import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement } from "../../kit/film";
import { lin, prog } from "../../kit/core";

/* Why a laptop slows down on battery: power limits and DVFS.
 *
 * Every number on screen carries its claim label next to it:
 *   SPEC FIGURE     a vendor specification page (intel.com, nvidia.com)
 *   VENDOR DOCS     vendor documentation (Microsoft Learn / Support, Intel
 *                   datasheet and white paper, Apple Support, ASUS ROG)
 *   OUR ARITHMETIC  a ratio or product we computed from those figures
 *   ILLUSTRATIVE    a shape or motion that is not a measurement
 *
 * Text sizes: nothing under 26px. Everything stays inside FILM.pad, and the
 * bottom 140px are left for the progress rail. */

type Kind =
  | "hook"
  | "assumption"
  | "modes"
  | "factory"
  | "epp"
  | "eppExample"
  | "limits"
  | "chip"
  | "equation"
  | "points"
  | "curve"
  | "gpu"
  | "budget"
  | "brownout"
  | "apple"
  | "end";

export interface UnpluggedSceneProps {
  kind: Kind;
  lines?: string[];
}

const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/* Pentium M at 1.6 GHz, Table 1.1 of Intel white paper 301170-001 (2004).
 * rel = (f/1.6) * (V/1.484)^2, relative dynamic power from P = C V^2 f.
 * The rel column is OUR ARITHMETIC. */
const PM = [
  { ghz: 0.6, v: 0.956 },
  { ghz: 0.8, v: 1.036 },
  { ghz: 1.0, v: 1.164 },
  { ghz: 1.2, v: 1.276 },
  { ghz: 1.4, v: 1.42 },
  { ghz: 1.6, v: 1.484 },
].map((p) => ({ ...p, rel: (p.ghz / 1.6) * Math.pow(p.v / 1.484, 2) }));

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

const Row: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 22 }) => (
  <div style={{ display: "flex", gap, alignItems: "center", justifyContent: "center", flexWrap: "nowrap" }}>
    {children}
  </div>
);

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
      <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.1em", color, whiteSpace: "nowrap" }}>
        {label}
      </div>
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
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 26,
            color: C.amber,
            marginTop: 6,
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
          }}
        >
          {note}
        </div>
      ) : null}
    </div>
  );
};

const Card: React.FC<{
  children: React.ReactNode;
  width: number;
  color?: string;
  at?: number;
  pad?: string;
}> = ({ children, width, color = C.panelEdge, at = 0, pad = "26px 32px" }) => {
  const { frame } = useT();
  const q = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        padding: pad,
        borderRadius: 20,
        background: C.panel,
        border: `1px solid ${color}`,
        boxSizing: "border-box",
        opacity: q,
        transform: `translateY(${(1 - q) * 16}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Cap: React.FC<{ text: string; color?: string; size?: number }> = ({ text, color = C.dim, size = 26 }) => (
  <div style={{ fontFamily: F.mono, fontSize: size, letterSpacing: "0.12em", color, whiteSpace: "nowrap" }}>
    {text}
  </div>
);

const Big: React.FC<{ text: string; color?: string; size?: number }> = ({ text, color = C.text, size = 40 }) => (
  <div style={{ fontFamily: F.sans, fontSize: size, fontWeight: 800, color, letterSpacing: "-0.02em", lineHeight: 1.15 }}>
    {text}
  </div>
);

/* A small plug glyph that pulls out of its socket and goes back in. */
const Plug: React.FC<{ gap: number; x: number; y: number }> = ({ gap, x, y }) => (
  <g transform={`translate(${x}, ${y})`}>
    {/* socket */}
    <rect x={0} y={-46} width={70} height={92} rx={14} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={3} />
    <rect x={24} y={-22} width={8} height={18} rx={3} fill={C.faint} />
    <rect x={40} y={-22} width={8} height={18} rx={3} fill={C.faint} />
    {/* plug body */}
    <g transform={`translate(${70 + gap}, 0)`}>
      <rect x={-22} y={-16} width={24} height={6} rx={2} fill={C.dim} />
      <rect x={-22} y={10} width={24} height={6} rx={2} fill={C.dim} />
      <rect x={0} y={-34} width={64} height={68} rx={12} fill={C.panel} stroke={C.dim} strokeWidth={3} />
      <line x1={64} y1={0} x2={150} y2={0} stroke={C.dim} strokeWidth={6} strokeLinecap="round" />
    </g>
  </g>
);

/* --------------------------------------------------------------- the gauge -- */

/* The EPP register: 0 favours performance, 255 favours energy saving. */
const EppGauge: React.FC<{
  width: number;
  markers: { at: number; label: string; color: string; anchor?: "start" | "middle" | "end" }[];
  needle?: number;
}> = ({ width, markers, needle }) => {
  const H = 210;
  const x0 = 40;
  const x1 = width - 40;
  const xv = (v: number) => x0 + (v / 255) * (x1 - x0);
  return (
    <svg viewBox={`0 0 ${width} ${H}`} width={width} height={H}>
      <defs>
        <linearGradient id="eppg" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor={C.cyan} stopOpacity={0.85} />
          <stop offset="100%" stopColor={C.green} stopOpacity={0.85} />
        </linearGradient>
      </defs>
      <rect x={x0} y={70} width={x1 - x0} height={40} rx={10} fill="url(#eppg)" opacity={0.35} />
      {[0, 64, 128, 192, 255].map((v) => (
        <g key={v}>
          <line x1={xv(v)} y1={112} x2={xv(v)} y2={126} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
          <text x={xv(v)} y={158} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
            {v}
          </text>
        </g>
      ))}
      {markers.map((m) => (
        <g key={m.label}>
          <line x1={xv(m.at)} y1={56} x2={xv(m.at)} y2={124} stroke={m.color} strokeWidth={5} />
          <circle cx={xv(m.at)} cy={56} r={9} fill={m.color} />
          <text
            x={xv(m.at) + (m.anchor === "end" ? 24 : m.anchor === "start" ? -24 : 0)}
            y={38}
            textAnchor={m.anchor ?? "middle"}
            fill={m.color}
            fontFamily={F.mono}
            fontSize={26}
          >
            {m.label}
          </text>
        </g>
      ))}
      {needle !== undefined ? (
        <g>
          <line x1={xv(needle)} y1={62} x2={xv(needle)} y2={118} stroke={C.text} strokeWidth={4} />
          <circle cx={xv(needle)} cy={62} r={8} fill={C.text} />
        </g>
      ) : null}
      <text x={x0} y={200} fill={C.cyan} fontFamily={F.mono} fontSize={26}>
        ← FAVOUR PERFORMANCE
      </text>
      <text x={x1} y={200} textAnchor="end" fill={C.green} fontFamily={F.mono} fontSize={26}>
        FAVOUR ENERGY SAVING →
      </text>
    </svg>
  );
};

/* ------------------------------------------------------------------ scene -- */

export const UnpluggedScene: React.FC<UnpluggedSceneProps> = (p) => {
  const { frame, d } = useT();

  switch (p.kind) {
    /* s01 — the hook: a plug that keeps coming out, and an allowance that
     * shrinks every time it does. */
    case "hook": {
      const cyc = (frame % 150) / 150;
      const out = clamp01(Math.sin(cyc * Math.PI * 2) * 1.6 + 0.2);
      const gap = out * 70;
      const allow = 0.92 - out * 0.47;
      return (
        <Wrap gap={30}>
          <Kick text="WHY A LAPTOP SLOWS DOWN UNPLUGGED" />
          <Statement lines={p.lines ?? []} accent={1} size={86} />
          <Row gap={46}>
            <svg viewBox="0 0 420 140" width={420} height={140}>
              <Plug gap={gap} x={30} y={70} />
            </svg>
            <div style={{ width: 860 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <Cap text="POWER THE CHIP IS ALLOWED" />
                <Cap text={out > 0.5 ? "ON BATTERY" : "ON CHARGER"} color={out > 0.5 ? C.amber : C.cyan} />
              </div>
              <div style={{ height: 36, borderRadius: 8, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                <div
                  style={{
                    width: `${allow * 100}%`,
                    height: 36,
                    background: out > 0.5 ? C.amber : C.cyan,
                    opacity: 0.85,
                  }}
                />
              </div>
            </div>
          </Row>
          <Row>
            <Tag text="SCHEMATIC · NOT A MEASUREMENT" color={C.faint} at={0.1 * d} />
            <Tag text="A RULE, NOT A FAULT" color={C.cyan} at={0.25 * d} />
          </Row>
        </Wrap>
      );
    }

    /* s02 — the guess vs the two rulebooks. */
    case "assumption": {
      const s1 = prog(frame, 0.12 * d, 20);
      const s2 = prog(frame, 0.24 * d, 20);
      const hi = Math.floor(frame / 75) % 2;
      const strikeLine = (s: number) => (
        <div
          style={{
            position: "absolute",
            left: -6,
            right: -6,
            top: "54%",
            height: 4,
            background: C.red,
            transform: `scaleX(${s})`,
            transformOrigin: "left center",
          }}
        />
      );
      const book = (title: string, line1: string, color: string, on: boolean) => (
        <div
          style={{
            flex: 1,
            padding: "18px 20px",
            borderRadius: 14,
            border: `2px solid ${on ? color : C.panelEdge}`,
            background: on ? `${color}14` : "#0B0D14",
          }}
        >
          <Cap text={title} color={color} />
          <div style={{ fontFamily: F.sans, fontSize: 30, fontWeight: 700, color: C.text, marginTop: 8 }}>
            {line1}
          </div>
        </div>
      );
      return (
        <Wrap gap={34}>
          <Kick text="THE USUAL GUESS" />
          <Row gap={40}>
            <Card width={760}>
              <Cap text="WHAT PEOPLE ASSUME" />
              <div style={{ position: "relative", display: "inline-block", marginTop: 22 }}>
                <Big text="The battery is too weak" />
                {strikeLine(s1)}
              </div>
              <div style={{ position: "relative", display: "inline-block", marginTop: 18 }}>
                <Big text="Something is broken" />
                {strikeLine(s2)}
              </div>
              <div style={{ marginTop: 26 }}>
                <Tag text="PARTLY TRUE AT THE VERY TOP" color={C.amber} at={0.3 * d} />
              </div>
            </Card>
            <Card width={760} color={C.cyan} at={10}>
              <Cap text="WHAT MOSTLY DECIDES IT" color={C.cyan} />
              <div style={{ marginTop: 18 }}>
                <Big text="Two rulebooks, written in advance" size={36} />
              </div>
              <div style={{ display: "flex", gap: 18, marginTop: 22 }}>
                {book("PLUGGED IN", "Higher limits", C.cyan, hi === 0)}
                {book("ON BATTERY", "Lower limits", C.amber, hi === 1)}
              </div>
            </Card>
          </Row>
          <Note at={0.35 * d}>SAME CHIP. SAME WORK. A DIFFERENT SET OF RULES.</Note>
        </Wrap>
      );
    }

    /* s03 — the two power-mode rows in Windows settings. */
    case "modes": {
      const opts = ["Best power efficiency", "Balanced", "Best performance"];
      const row = (label: string, color: string, phase: number, at: number) => {
        const t = (frame / 90 + phase) % 3;
        const idx = Math.floor(t);
        const q = prog(frame, at, 16);
        return (
          <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: q }}>
            <div style={{ width: 260 }}>
              <Cap text={label} color={color} size={28} />
            </div>
            <div
              style={{
                display: "flex",
                borderRadius: 14,
                border: `1px solid ${C.panelEdge}`,
                overflow: "hidden",
              }}
            >
              {opts.map((o, i) => (
                <div
                  key={o}
                  style={{
                    width: 380,
                    padding: "20px 0",
                    textAlign: "center",
                    fontFamily: F.sans,
                    fontSize: 30,
                    fontWeight: 600,
                    color: i === idx ? C.bg : C.dim,
                    background: i === idx ? color : "#0B0D14",
                    borderLeft: i === 0 ? "none" : `1px solid ${C.panelEdge}`,
                  }}
                >
                  {o}
                </div>
              ))}
            </div>
          </div>
        );
      };
      return (
        <Wrap gap={34}>
          <Kick text="YOU CAN SEE THE RULEBOOKS" />
          <Card width={1560} pad="34px 40px">
            <Cap text="SETTINGS  ›  SYSTEM  ›  POWER & BATTERY  ›  POWER MODE" color={C.faint} />
            <div style={{ display: "flex", flexDirection: "column", gap: 28, marginTop: 32 }}>
              {row("PLUGGED IN", C.cyan, 2, 8)}
              {row("ON BATTERY", C.amber, 0.6, 20)}
            </div>
          </Card>
          <Row>
            <Tag text="VENDOR DOCS · MICROSOFT SUPPORT" color={C.amber} at={0.15 * d} />
            <Tag text="TWO SEPARATE SETTINGS" color={C.cyan} at={0.25 * d} />
          </Row>
          <Note at={0.3 * d}>THE SELECTIONS ABOVE CYCLE FOR THE DIAGRAM. THEY ARE NOT DEFAULTS.</Note>
        </Wrap>
      );
    }

    /* s04 — what the slider is wired to, and who wired it. */
    case "factory": {
      const W = 1560;
      const H = 470;
      const flow = (frame % 60) / 60;
      const dotOn = (x1: number, y1: number, x2: number, y2: number, k: number) => {
        /* ride the same cubic as the drawn link: controls at (520,y1), (520,y2) */
        const t = (flow + k) % 1;
        const u = 1 - t;
        const bx = u * u * u * x1 + 3 * u * u * t * 520 + 3 * u * t * t * 520 + t * t * t * x2;
        const by = u * u * u * y1 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y2;
        return <circle cx={bx} cy={by} r={8} fill={C.cyan} />;
      };
      const node = (
        x: number,
        y: number,
        w: number,
        h: number,
        color: string,
        title: string,
        sub: string,
        who: string,
        at: number,
      ) => (
        <g opacity={prog(frame, at, 16)}>
          <rect x={x} y={y} width={w} height={h} rx={18} fill={C.panel} stroke={color} strokeWidth={2} />
          <text x={x + 30} y={y + 52} fill={C.text} fontFamily={F.sans} fontSize={34} fontWeight={800}>
            {title}
          </text>
          <text x={x + 30} y={y + 96} fill={C.dim} fontFamily={F.mono} fontSize={26}>
            {sub}
          </text>
          <text x={x + 30} y={y + 138} fill={color} fontFamily={F.mono} fontSize={26}>
            {who}
          </text>
        </g>
      );
      return (
        <Wrap gap={26}>
          <Kick text="BEHIND THE SLIDER" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* source */}
            <g>
              <rect x={10} y={150} width={420} height={170} rx={18} fill={C.panel} stroke={C.panelEdge} strokeWidth={2} />
              <text x={40} y={205} fill={C.text} fontFamily={F.sans} fontSize={34} fontWeight={800}>
                Power mode
              </text>
              <text x={40} y={250} fill={C.cyan} fontFamily={F.mono} fontSize={26}>
                · PLUGGED IN
              </text>
              <text x={40} y={290} fill={C.amber} fontFamily={F.mono} fontSize={26}>
                · ON BATTERY
              </text>
            </g>
            {/* links */}
            <path d="M 430 220 C 520 220, 520 105, 610 105" stroke="rgba(34,211,238,0.35)" strokeWidth={3} fill="none" />
            <path d="M 430 250 C 520 250, 520 365, 610 365" stroke="rgba(167,139,250,0.35)" strokeWidth={3} fill="none" />
            {dotOn(430, 220, 610, 105, 0)}
            {dotOn(430, 250, 610, 365, 0.5)}
            {node(610, 20, 940, 170, C.cyan, "Processor settings", "TUNED PER MODE · ON AC AND ON DC", "SET BY THE MAKER THROUGH WINDOWS", 10)}
            {node(610, 280, 940, 170, C.violet, "Graphics chip · thermals", "LEFT TO THE LAPTOP MAKER", "THE MAKER'S OWN POWER SETTINGS", 22)}
          </svg>
          <Row>
            <Tag text="VENDOR DOCS · MICROSOFT LEARN · POWER SLIDER" color={C.amber} at={0.12 * d} />
          </Row>
          <Note at={0.3 * d} color={C.text}>
            MUCH OF THE BATTERY BEHAVIOUR SHIPS WITH THE LAPTOP.
          </Note>
        </Wrap>
      );
    }

    /* s05 — the EPP register. */
    case "epp": {
      const needle = 127.5 + Math.sin(frame / 34) * 110;
      return (
        <Wrap gap={30}>
          <Kick text="ENERGY PERFORMANCE PREFERENCE" />
          <div
            style={{
              fontFamily: F.mono,
              fontSize: 52,
              fontWeight: 700,
              color: C.text,
              opacity: prog(frame, 6, 16),
            }}
          >
            REGISTER = SETTING % × 255 ÷ 100
          </div>
          <EppGauge
            width={1500}
            markers={[
              { at: 0, label: "0", color: C.cyan },
              { at: 255, label: "255", color: C.green },
            ]}
            needle={needle}
          />
          <Row>
            <Tag text="VENDOR DOCS · MICROSOFT LEARN (PERFEPP)" color={C.amber} at={0.1 * d} />
            <Tag text="NEEDLE: DIAGRAM ONLY" color={C.faint} at={0.2 * d} />
          </Row>
          <Note at={0.25 * d}>
            A HINT TO THE PROCESSOR, ON CHIPS THAT SUPPORT IT (CPPC V2, AUTONOMOUS MODE).
          </Note>
        </Wrap>
      );
    }

    /* s06 — Microsoft's sample DC values, and what the hint changes. */
    case "eppExample": {
      const W = 1500;
      const H = 280;
      const loop = (frame % 150) / 150;
      const x0 = 60;
      const x1 = W - 40;
      const yTop = 40;
      const yBot = 230;
      /* Clock ramps after a burst of work arrives. ILLUSTRATIVE shapes. */
      const ramp = (k: number) => (t: number) => 1 - Math.exp(-t * k);
      const fast = ramp(9);
      const slow = ramp(2.2);
      const path = (fn: (t: number) => number, upto: number) =>
        Array.from({ length: 60 }, (_, i) => {
          const t = (i / 59) * upto;
          const x = x0 + t * (x1 - x0);
          const y = yBot - fn(t) * (yBot - yTop);
          return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
        }).join(" ");
      const upto = 0.25 + 0.75 * loop;
      return (
        <Wrap gap={22}>
          <Kick text="MICROSOFT'S OWN SAMPLE · ON BATTERY" />
          <EppGauge
            width={1500}
            markers={[
              { at: 76.5, label: "BEST PERFORMANCE 30% → 76.5", color: C.cyan, anchor: "end" },
              { at: 153, label: "BETTER BATTERY 60% → 153", color: C.amber, anchor: "start" },
            ]}
          />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <line x1={x0} y1={yBot} x2={x1} y2={yBot} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
            <line x1={x0} y1={yTop} x2={x0} y2={yBot} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
            <text x={x0 + 12} y={yTop - 8} fill={C.dim} fontFamily={F.mono} fontSize={26}>
              CLOCK SPEED
            </text>
            <text x={x1} y={yBot + 40} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
              TIME AFTER WORK ARRIVES →
            </text>
            <path d={path(fast, upto)} stroke={C.cyan} strokeWidth={5} fill="none" />
            <path d={path(slow, upto)} stroke={C.amber} strokeWidth={5} fill="none" />
            <text x={x1} y={yTop - 16} textAnchor="end" fill={C.cyan} fontFamily={F.mono} fontSize={26}>
              EPP 76.5 · CLIMBS EAGERLY
            </text>
            <text x={x1} y={yBot - 60} textAnchor="end" fill={C.amber} fontFamily={F.mono} fontSize={26}>
              EPP 153 · CLIMBS RELUCTANTLY
            </text>
          </svg>
          <Row>
            <Tag text="VENDOR DOCS · MICROSOFT LEARN SAMPLE" color={C.amber} at={0.08 * d} />
            <Tag text="REGISTER VALUES: OUR ARITHMETIC" color={C.green} at={0.15 * d} />
            <Tag text="CURVES: ILLUSTRATIVE" color={C.faint} at={0.22 * d} />
          </Row>
        </Wrap>
      );
    }

    /* s07 — PL1, PL2 and the averaging window. */
    case "limits": {
      const W = 1560;
      const H = 470;
      const x0 = 90;
      const x1 = W - 30;
      const yPL2 = 90;
      const yPL1 = 270;
      const yIdle = 400;
      const rate = 1.45;
      /* the burst ends exactly when the running average reaches PL1 */
      const tCut = 0.08 - Math.log(1 - (yIdle - yPL1) / (yIdle - yPL2)) / rate;
      /* Power trace: idle, burst at PL2, then held at PL1. Average follows an
       * exponential moving average, as Intel's datasheet describes. */
      const powerAt = (t: number) => (t < 0.08 ? yIdle : t < tCut ? yPL2 : yPL1);
      const avgAt = (t: number) => {
        if (t < 0.08) return yIdle;
        const k = 1 - Math.exp(-(t - 0.08) * rate);
        const target = yIdle + (yPL2 - yIdle) * k;
        return Math.max(target, yPL1);
      };
      const sweep = lin(frame, d, 0.03, 0.5);
      const N = 140;
      const pts = (fn: (t: number) => number) =>
        Array.from({ length: N + 1 }, (_, i) => {
          const t = (i / N) * sweep;
          return `${i === 0 ? "M" : "L"} ${(x0 + t * (x1 - x0)).toFixed(1)} ${fn(t).toFixed(1)}`;
        }).join(" ");
      const cx = x0 + sweep * (x1 - x0);
      const pulse = 1 + 0.25 * Math.sin(frame / 5);
      return (
        <Wrap gap={22}>
          <Kick text="INTEL'S TWO POWER LIMITS" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <line x1={x0} y1={yPL2} x2={x1} y2={yPL2} stroke={C.red} strokeWidth={3} strokeDasharray="12 10" />
            <line x1={x0} y1={yPL1} x2={x1} y2={yPL1} stroke={C.green} strokeWidth={3} strokeDasharray="12 10" />
            <text x={x1} y={yPL2 - 16} textAnchor="end" fill={C.red} fontFamily={F.mono} fontSize={28}>
              PL2 · HIGHER CEILING, SHORT BURSTS
            </text>
            <text x={x1} y={yPL1 - 16} textAnchor="end" fill={C.green} fontFamily={F.mono} fontSize={28}>
              PL1 · AVERAGE LIMIT ≈ BASE POWER
            </text>
            <line x1={x0} y1={40} x2={x0} y2={430} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
            <line x1={x0} y1={430} x2={x1} y2={430} stroke="rgba(255,255,255,0.2)" strokeWidth={2} />
            <text x={x0 - 14} y={60} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
              W
            </text>
            <text x={x1} y={466} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
              TIME →
            </text>
            <path d={pts(avgAt)} stroke={C.violet} strokeWidth={3} strokeDasharray="6 8" fill="none" />
            <path d={pts(powerAt)} stroke={C.cyan} strokeWidth={6} fill="none" />
            <circle cx={cx} cy={powerAt(sweep)} r={12 * pulse} fill={C.cyan} opacity={0.3} />
            <circle cx={cx} cy={powerAt(sweep)} r={7} fill={C.cyan} />
            <g opacity={prog(frame, 0.3 * d, 16)}>
              <text x={x0 + 0.2 * (x1 - x0)} y={yIdle - 20} fill={C.violet} fontFamily={F.mono} fontSize={26}>
                RUNNING AVERAGE (TAU WINDOW)
              </text>
            </g>
          </svg>
          <Row>
            <Tag text="VENDOR DOCS · INTEL CORE DATASHEET" color={C.amber} at={0.08 * d} />
            <Tag text="TRACE SHAPE: ILLUSTRATIVE" color={C.faint} at={0.16 * d} />
          </Row>
          <Note at={0.3 * d}>WHEN THE AVERAGE REACHES PL1, THE BURST ENDS.</Note>
        </Wrap>
      );
    }

    /* s08 — a real chip's two numbers, and the maker's setting between them. */
    case "chip": {
      const W = 1500;
      const H = 190;
      const x0 = 40;
      const x1 = W - 40;
      const xw = (w: number) => x0 + (w / 120) * (x1 - x0);
      const maker = 64 + Math.sin(frame / 40) * 26;
      return (
        <Wrap gap={28}>
          <Kick text="INTEL CORE ULTRA 7 155H" />
          <Row gap={28}>
            <Stat label="PROCESSOR BASE POWER" value="28 W" note="SPEC FIGURE · INTEL" color={C.green} width={500} valueSize={72} />
            <Stat label="MAXIMUM TURBO POWER" value="115 W" note="SPEC FIGURE · INTEL" color={C.red} width={500} valueSize={72} at={10} />
            <Stat label="TOP ÷ BASE" value="≈ 4.1×" note="OUR ARITHMETIC" color={C.cyan} width={420} valueSize={72} at={20} />
          </Row>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <rect x={x0} y={60} width={x1 - x0} height={34} rx={8} fill="rgba(255,255,255,0.06)" />
            <rect x={xw(28)} y={60} width={xw(115) - xw(28)} height={34} rx={8} fill={C.cyan} opacity={0.22} />
            {[0, 28, 60, 115].map((w) => (
              <text key={w} x={xw(w)} y={136} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                {w} W
              </text>
            ))}
            <line x1={xw(28)} y1={50} x2={xw(28)} y2={104} stroke={C.green} strokeWidth={4} />
            <line x1={xw(115)} y1={50} x2={xw(115)} y2={104} stroke={C.red} strokeWidth={4} />
            <g>
              <line x1={xw(maker)} y1={40} x2={xw(maker)} y2={110} stroke={C.amber} strokeWidth={5} />
              <circle cx={xw(maker)} cy={40} r={9} fill={C.amber} />
              <text x={xw(maker)} y={24} textAnchor="middle" fill={C.amber} fontFamily={F.mono} fontSize={26}>
                MAKER'S SETTING
              </text>
            </g>
            <text x={W / 2} y={180} textAnchor="middle" fill={C.faint} fontFamily={F.mono} fontSize={26}>
              WHERE THE LAPTOP RUNS INSIDE THIS RANGE · MARKER ILLUSTRATIVE
            </text>
          </svg>
          <Note at={0.3 * d}>THE SAME CHIP CAN SHIP AT VERY DIFFERENT LIMITS IN DIFFERENT LAPTOPS.</Note>
        </Wrap>
      );
    }

    /* s09 — P = C V^2 f, from Intel's own white paper. */
    case "equation": {
      const pulse = 1 + 0.06 * Math.sin(frame / 6);
      const chain = ["MORE CLOCK", "MORE VOLTAGE", "VOLTAGE SQUARED", "POWER CLIMBS FAST"];
      const lit = Math.floor(frame / 30) % chain.length;
      return (
        <Wrap gap={34}>
          <Kick text="WHY RATION AT ALL" />
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 30,
              fontFamily: F.mono,
              fontWeight: 700,
              fontSize: 150,
              color: C.text,
              opacity: prog(frame, 4, 16),
            }}
          >
            <span>P</span>
            <span style={{ color: C.faint }}>=</span>
            <span style={{ color: C.violet }}>C</span>
            <span style={{ color: C.faint }}>·</span>
            <span style={{ color: C.amber, display: "inline-block", transform: `scale(${pulse})` }}>
              V²
            </span>
            <span style={{ color: C.faint }}>·</span>
            <span style={{ color: C.cyan }}>f</span>
          </div>
          <Row gap={26}>
            <Tag text="C · CAPACITANCE SWITCHED" color={C.violet} at={0.06 * d} />
            <Tag text="V · SUPPLY VOLTAGE, SQUARED" color={C.amber} at={0.1 * d} />
            <Tag text="f · CLOCK FREQUENCY" color={C.cyan} at={0.14 * d} />
          </Row>
          <Row gap={14}>
            {chain.map((c, i) => (
              <React.Fragment key={c}>
                <div
                  style={{
                    padding: "14px 20px",
                    borderRadius: 12,
                    fontFamily: F.mono,
                    fontSize: 28,
                    color: i === lit ? C.bg : C.text,
                    background: i === lit ? C.amber : C.panel,
                    border: `1px solid ${C.panelEdge}`,
                    opacity: prog(frame, 0.18 * d + i * 6, 14),
                    whiteSpace: "nowrap",
                  }}
                >
                  {c}
                </div>
                {i < chain.length - 1 ? (
                  <div
                    style={{
                      fontFamily: F.mono,
                      fontSize: 34,
                      color: C.faint,
                      opacity: prog(frame, 0.18 * d + (i + 1) * 6, 14),
                    }}
                  >
                    →
                  </div>
                ) : null}
              </React.Fragment>
            ))}
          </Row>
          <Tag text="VENDOR DOCS · INTEL WHITE PAPER 301170-001 (MARCH 2004)" color={C.amber} at={0.2 * d} />
        </Wrap>
      );
    }

    /* s10 — the six Pentium M operating points. */
    case "points": {
      const W = 1560;
      const H = 520;
      const colW = 230;
      const gap = (W - colW * 6) / 7;
      const base = 400;
      const maxH = 300;
      const grow = prog(frame, 0.04 * d, 0.3 * d);
      const hiIdx = 3;
      const glow = 0.55 + 0.45 * Math.sin(frame / 8);
      return (
        <Wrap gap={18}>
          <Kick text="PENTIUM M · SIX OPERATING POINTS" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {PM.map((pt, i) => {
              const x = gap + i * (colW + gap);
              const hc = (pt.ghz / 1.6) * maxH * grow;
              const hp = pt.rel * maxH * grow;
              const hl = i === hiIdx || i === 5;
              return (
                <g key={pt.ghz}>
                  {i === hiIdx ? (
                    <rect
                      x={x - 14}
                      y={30}
                      width={colW + 28}
                      height={H - 40}
                      rx={16}
                      fill="none"
                      stroke={C.amber}
                      strokeWidth={3}
                      opacity={glow}
                    />
                  ) : null}
                  <rect x={x + 10} y={base - hc} width={95} height={hc} rx={6} fill={C.cyan} opacity={hl ? 0.95 : 0.55} />
                  <rect x={x + 125} y={base - hp} width={95} height={hp} rx={6} fill={C.amber} opacity={hl ? 0.95 : 0.55} />
                  <text x={x + 57} y={base - hc - 12} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26}>
                    {+((pt.ghz / 1.6) * 100).toFixed(1)}
                  </text>
                  <text x={x + 172} y={base - hp - 12} textAnchor="middle" fill={C.amber} fontFamily={F.mono} fontSize={26}>
                    {Math.round(pt.rel * 100)}
                  </text>
                  <text x={x + colW / 2} y={base + 44} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={30} fontWeight={700}>
                    {pt.ghz.toFixed(1)} GHz
                  </text>
                  <text x={x + colW / 2} y={base + 84} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={28}>
                    {pt.v.toFixed(3)} V
                  </text>
                </g>
              );
            })}
          </svg>
          <Row gap={26}>
            <Cap text="■ CLOCK, % OF 1.6 GHZ" color={C.cyan} />
            <Cap text="■ SWITCHING POWER, % OF 1.6 GHZ" color={C.amber} />
          </Row>
          <Row>
            <Tag text="GHZ & VOLTS: VENDOR DOCS · INTEL 2004" color={C.cyan} at={0.1 * d} />
            <Tag text="1.2 GHZ: −25% CLOCK → −45% POWER · OUR ARITHMETIC" color={C.amber} at={0.2 * d} />
          </Row>
        </Wrap>
      );
    }

    /* s11 — the curve: the top of the clock range is the expensive part. */
    case "curve": {
      const W = 1000;
      const H = 560;
      const x0 = 110;
      const x1 = W - 40;
      const y0 = 470;
      const y1 = 50;
      const xg = (g: number) => x0 + ((g - 0.6) / 1.0) * (x1 - x0);
      const yp = (r: number) => y0 - r * (y0 - y1);
      const line = PM.map((pt, i) => `${i === 0 ? "M" : "L"} ${xg(pt.ghz)} ${yp(pt.rel)}`).join(" ");
      /* a dot that rides the curve back and forth */
      const s = (Math.sin(frame / 30) + 1) / 2;
      const g = 0.6 + s * 1.0;
      const seg = Math.min(4, Math.floor((g - 0.6) / 0.2));
      const a = PM[seg];
      const b = PM[seg + 1];
      const tt = (g - a.ghz) / (b.ghz - a.ghz);
      const r = a.rel + (b.rel - a.rel) * tt;
      const band = prog(frame, 0.1 * d, 20);
      return (
        <Wrap gap={22}>
          <Kick text="THE LAST FEW HUNDRED MEGAHERTZ" />
          <Row gap={40}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              <rect
                x={xg(1.2)}
                y={y1}
                width={xg(1.6) - xg(1.2)}
                height={y0 - y1}
                fill={C.amber}
                opacity={0.1 * band}
              />
              <line x1={x0} y1={y0} x2={x1} y2={y0} stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
              <line x1={x0} y1={y0} x2={x0} y2={y1} stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
              {[0, 50, 100].map((v) => (
                <text key={v} x={x0 - 14} y={yp(v / 100) + 9} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                  {v}%
                </text>
              ))}
              {[0.6, 1.0, 1.2, 1.6].map((v) => (
                <text key={v} x={xg(v)} y={y0 + 40} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                  {v.toFixed(1)}
                </text>
              ))}
              <text x={x1} y={y0 + 80} textAnchor="end" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                CLOCK, GHZ →
              </text>
              <text x={x0 + 14} y={y1 + 10} fill={C.dim} fontFamily={F.mono} fontSize={26}>
                SWITCHING POWER
              </text>
              <path d={line} stroke={C.amber} strokeWidth={6} fill="none" />
              {PM.map((pt) => (
                <circle key={pt.ghz} cx={xg(pt.ghz)} cy={yp(pt.rel)} r={8} fill={C.amber} />
              ))}
              <circle cx={xg(g)} cy={yp(r)} r={16} fill={C.text} opacity={0.25} />
              <circle cx={xg(g)} cy={yp(r)} r={8} fill={C.text} />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <Stat label="TOP 25% OF CLOCK" value="45% of power" note="OUR ARITHMETIC" color={C.amber} width={560} valueSize={54} at={0.08 * d} />
              <Stat label="TOP 12.5% OF CLOCK" value="20% of power" note="OUR ARITHMETIC" color={C.cyan} width={560} valueSize={54} at={0.16 * d} />
            </div>
          </Row>
          <Note at={0.25 * d}>
            FROM INTEL'S 2004 PENTIUM M POINTS. SWITCHING POWER ONLY; LEAKAGE NOT INCLUDED.
          </Note>
        </Wrap>
      );
    }

    /* s12 — Optimus (dGPU off) and Battery Boost (frame cap). */
    case "gpu": {
      const W = 1560;
      const H = 400;
      const flow = (frame % 45) / 45;
      const fpsCap = 0.45;
      const bars = Array.from({ length: 30 }, (_, i) => {
        const k = (i + Math.floor(frame / 3)) % 30;
        return 0.55 + 0.4 * Math.abs(Math.sin(k * 1.7));
      });
      return (
        <Wrap gap={24}>
          <Kick text="GRAPHICS GET THE SAME TREATMENT" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* processor package with built-in graphics */}
            <rect x={20} y={40} width={560} height={300} rx={20} fill={C.panel} stroke={C.cyan} strokeWidth={2} />
            <text x={50} y={92} fill={C.dim} fontFamily={F.mono} fontSize={26}>
              PROCESSOR
            </text>
            <rect x={50} y={120} width={230} height={180} rx={12} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={2} />
            <text x={165} y={218} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26}>
              CPU CORES
            </text>
            <rect
              x={310}
              y={120}
              width={240}
              height={180}
              rx={12}
              fill={`rgba(34,211,238,${0.14 + 0.08 * Math.sin(frame / 7)})`}
              stroke={C.cyan}
              strokeWidth={3}
            />
            <text x={430} y={205} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26}>
              BUILT-IN
            </text>
            <text x={430} y={240} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26}>
              GRAPHICS
            </text>
            {/* display */}
            <rect x={700} y={110} width={300} height={190} rx={14} fill="#0B0D14" stroke={C.text} strokeWidth={3} />
            <text x={850} y={215} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26}>
              DISPLAY
            </text>
            <line x1={550} y1={210} x2={700} y2={210} stroke="rgba(34,211,238,0.4)" strokeWidth={3} />
            {[0, 0.33, 0.66].map((k) => (
              <rect key={k} x={550 + ((flow + k) % 1) * 140} y={202} width={16} height={16} rx={3} fill={C.cyan} />
            ))}
            {/* discrete GPU, powered off */}
            <rect x={1120} y={40} width={420} height={300} rx={20} fill="#0B0D14" stroke={C.faint} strokeWidth={2} strokeDasharray="10 8" />
            <text x={1330} y={150} textAnchor="middle" fill={C.faint} fontFamily={F.mono} fontSize={26}>
              SEPARATE
            </text>
            <text x={1330} y={186} textAnchor="middle" fill={C.faint} fontFamily={F.mono} fontSize={26}>
              GRAPHICS CHIP
            </text>
            <text x={1330} y={256} textAnchor="middle" fill={C.red} fontFamily={F.mono} fontSize={30} fontWeight={700}>
              POWERED OFF
            </text>
            <line x1={1000} y1={210} x2={1120} y2={210} stroke={C.faint} strokeWidth={2} strokeDasharray="6 8" />
            <text x={20} y={386} fill={C.dim} fontFamily={F.mono} fontSize={26}>
              OPTIMUS · LIGHT WORK STAYS ON THE BUILT-IN GRAPHICS
            </text>
          </svg>
          <Row gap={30}>
            <div style={{ width: 760 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <Cap text="FRAME RATE · DASHED = UNCAPPED" color={C.dim} />
                <Cap text="CAPPED" color={C.amber} />
              </div>
              <div style={{ position: "relative", height: 110, display: "flex", alignItems: "flex-end", gap: 5 }}>
                {bars.map((b, i) => (
                  <div key={i} style={{ flex: 1, height: b * 110, position: "relative" }}>
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        border: `1px dashed ${C.dim}`,
                        borderRadius: 2,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: fpsCap * 110,
                        background: C.amber,
                        opacity: 0.8,
                        borderRadius: 2,
                      }}
                    />
                  </div>
                ))}
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: fpsCap * 110,
                    height: 3,
                    background: C.text,
                    opacity: 0.8,
                  }}
                />
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Tag text="VENDOR DOCS · NVIDIA OPTIMUS" color={C.amber} at={0.1 * d} />
              <Tag text="VENDOR DOCS · ASUS ROG (BATTERY BOOST)" color={C.amber} at={0.18 * d} />
              <Tag text="BARS: ILLUSTRATIVE" color={C.faint} at={0.24 * d} />
            </div>
          </Row>
        </Wrap>
      );
    }

    /* s13 — the gaming-laptop budget: where the battery really is the limit. */
    case "budget": {
      const cyc = (frame % 180) / 180;
      const charge = 1 - cyc;
      const total = 307;
      const grow = prog(frame, 0.05 * d, 0.2 * d);
      return (
        <Wrap gap={26}>
          <Kick text="WHERE THE OLD BELIEF IS TRUE" />
          <Row gap={24}>
            <Stat label="CPU MAX TURBO POWER" value="157 W" note="SPEC FIGURE · INTEL i9-14900HX" color={C.cyan} width={620} valueSize={64} />
            <Stat label="GPU SUBSYSTEM POWER" value="≤ 150 W" note="SPEC · NVIDIA RTX 4090 LAPTOP" color={C.violet} width={620} valueSize={64} at={10} />
          </Row>
          <div style={{ width: 1500 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <Cap text="PEAK LIMITS, ADDED" />
              <Cap text="≈ 307 W · OUR ARITHMETIC" color={C.amber} />
            </div>
            <div style={{ display: "flex", height: 44, borderRadius: 8, overflow: "hidden", background: "rgba(255,255,255,0.06)" }}>
              <div style={{ width: `${(157 / 320) * 100 * grow}%`, background: C.cyan, opacity: 0.85 }} />
              <div style={{ width: `${(150 / 320) * 100 * grow}%`, background: C.violet, opacity: 0.85 }} />
            </div>
          </div>
          <Row gap={40}>
            <svg viewBox="0 0 330 150" width={330} height={150}>
              <rect x={10} y={20} width={280} height={110} rx={16} fill="#0B0D14" stroke={C.text} strokeWidth={4} />
              <rect x={290} y={55} width={22} height={40} rx={5} fill={C.text} />
              <rect
                x={22}
                y={32}
                width={256 * charge}
                height={86}
                rx={10}
                fill={charge > 0.25 ? C.green : C.red}
                opacity={0.8}
              />
              <text x={150} y={88} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={30} fontWeight={700}>
                100 Wh
              </text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ fontFamily: F.mono, fontSize: 60, fontWeight: 700, color: C.text, whiteSpace: "nowrap" }}>
                100 Wh ÷ {total} W ≈ 19.5 min
              </div>
              <Row gap={16}>
                <Tag text="OUR ARITHMETIC" color={C.green} at={0.12 * d} />
                <Tag text="100 Wh: FAA LIMIT WITHOUT AIRLINE APPROVAL" color={C.amber} at={0.18 * d} />
              </Row>
            </div>
          </Row>
          <Note at={0.3 * d}>SPEC CEILINGS ADDED TOGETHER, NOT A MEASURED DRAW. BATTERY DRAIN LOOP IS A DIAGRAM.</Note>
        </Wrap>
      );
    }

    /* s14 — PL4 and the two-cell battery: the real ceiling at the top. */
    case "brownout": {
      const W = 1100;
      const H = 460;
      const x0 = 60;
      const x1 = W - 20;
      const rsoc = 1 - lin(frame, d, 0.05, 0.42) * 0.85;
      const sag = 1 - rsoc;
      /* As charge falls the rail sits lower and the same spike pulls it
       * down harder. Dashed: that spike with the peak limit unchanged; it
       * crosses the brownout line late in the scene. Solid: with PL4
       * lowered, the spike is smaller and the dip stays above the line.
       * Deepest dashed tip: 186.5 + 207.5 = 394; the label's top is ~416. */
      const yNom = 110 + sag * 90;
      const yCrit = 380;
      const rawDepth = 80 + sag * 150;
      const limDepth = Math.min(rawDepth, yCrit - 26 - yNom);
      const scroll = frame * 4;
      const N = 160;
      const wave = (depth: number) =>
        Array.from({ length: N + 1 }, (_, i) => {
          const x = x0 + (i / N) * (x1 - x0);
          const ph = (x + scroll) % 260;
          const spike = ph > 120 && ph < 150 ? Math.sin(((ph - 120) / 30) * Math.PI) : 0;
          const y = yNom + spike * depth;
          return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
        }).join(" ");
      const pl4 = 0.4 + rsoc * 0.55;
      return (
        <Wrap gap={22}>
          <Kick text="ONE MORE LIMIT · INTEL PL4" />
          <Row gap={40}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              <line x1={x0} y1={yCrit} x2={x1} y2={yCrit} stroke={C.red} strokeWidth={3} strokeDasharray="12 10" />
              <text x={x1} y={yCrit + 56} textAnchor="end" fill={C.red} fontFamily={F.mono} fontSize={26}>
                BROWNOUT RISK
              </text>
              <text x={x0} y={40} fill={C.dim} fontFamily={F.mono} fontSize={26}>
                SYSTEM RAIL VOLTAGE · DIPS AT EACH POWER SPIKE
              </text>
              <text x={x0} y={82} fill={C.cyan} fontFamily={F.mono} fontSize={26}>
                ── WITH PL4 LOWERED
              </text>
              <text x={x0 + 420} y={82} fill={C.dim} fontFamily={F.mono} fontSize={26}>
                - - LIMIT LEFT HIGH
              </text>
              <path d={wave(rawDepth)} stroke={C.dim} strokeWidth={3} strokeDasharray="8 8" fill="none" />
              <path d={wave(limDepth)} stroke={C.cyan} strokeWidth={5} fill="none" />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 26, width: 420 }}>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <Cap text="CHARGE LEFT" />
                  <Cap text={`${Math.round(rsoc * 100)}%`} color={rsoc > 0.35 ? C.green : C.red} />
                </div>
                <div style={{ height: 30, borderRadius: 6, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <div style={{ width: `${rsoc * 100}%`, height: 30, background: rsoc > 0.35 ? C.green : C.red, opacity: 0.85 }} />
                </div>
              </div>
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <Cap text="PL4 PEAK LIMIT" />
                  <Cap text="FALLS" color={C.amber} />
                </div>
                <div style={{ height: 30, borderRadius: 6, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                  <div style={{ width: `${pl4 * 100}%`, height: 30, background: C.amber, opacity: 0.85 }} />
                </div>
              </div>
              <Tag text="2-CELL (2S) BATTERY" color={C.violet} />
            </div>
          </Row>
          <Row>
            <Tag text="VENDOR DOCS · INTEL CORE DATASHEET (PL4)" color={C.amber} at={0.08 * d} />
            <Tag text="SHAPES & PERCENTAGES: ILLUSTRATIVE" color={C.faint} at={0.15 * d} />
          </Row>
          <Note at={0.3 * d} color={C.text}>A REAL CEILING AT THE VERY TOP. BELOW IT, THE SLOWDOWN IS POLICY.</Note>
        </Wrap>
      );
    }

    /* s15 — Apple's Low Power Mode, set per power source. */
    case "apple": {
      const flip = Math.floor(frame / 80) % 2;
      const toggle = (label: string, on: boolean, color: string) => (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: 640 }}>
          <Cap text={label} color={C.text} size={28} />
          <div
            style={{
              width: 110,
              height: 56,
              borderRadius: 28,
              background: on ? color : "rgba(255,255,255,0.1)",
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                top: 6,
                left: on ? 60 : 6,
                width: 44,
                height: 44,
                borderRadius: 22,
                background: C.text,
              }}
            />
          </div>
        </div>
      );
      return (
        <Wrap gap={30}>
          <Kick text="THE SAME TRADE, ON A MAC" />
          <Row gap={40}>
            <Card width={760} color={C.green}>
              <Cap text="LOW POWER MODE" color={C.green} size={30} />
              <div style={{ display: "flex", flexDirection: "column", gap: 24, marginTop: 28 }}>
                {toggle("ON BATTERY", true, C.green)}
                {toggle("ON POWER ADAPTER", flip === 1, C.green)}
              </div>
            </Card>
            <Card width={760} color={C.panelEdge} at={12}>
              <Cap text="APPLE'S DESCRIPTION" />
              <div
                style={{
                  fontFamily: F.sans,
                  fontSize: 44,
                  fontWeight: 800,
                  color: C.text,
                  lineHeight: 1.2,
                  marginTop: 22,
                }}
              >
                “Reduce energy usage to increase battery life.”
              </div>
            </Card>
          </Row>
          <Row>
            <Tag text="VENDOR DOCS · APPLE SUPPORT" color={C.amber} at={0.1 * d} />
            <Tag text="SET SEPARATELY FOR BATTERY AND ADAPTER" color={C.cyan} at={0.18 * d} />
          </Row>
          <Note at={0.3 * d}>LOWER ENERGY, LONGER RUNTIME. THE SPEED IS WHAT PAYS FOR IT.</Note>
        </Wrap>
      );
    }

    /* s16 — stakes and close. */
    case "end": {
      const pulse = 0.6 + 0.4 * Math.sin(frame / 9);
      const row = (title: string, detail: string, color: string, at: number) => {
        const q = prog(frame, at, 16);
        return (
          <div
            style={{
              width: 1300,
              display: "flex",
              alignItems: "center",
              gap: 26,
              padding: "18px 28px",
              borderRadius: 16,
              background: C.panel,
              border: `1px solid ${C.panelEdge}`,
              boxSizing: "border-box",
              opacity: q,
              transform: `translateY(${(1 - q) * 14}px)`,
            }}
          >
            <div style={{ width: 12, height: 56, borderRadius: 6, background: color, opacity: pulse }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: F.sans, fontSize: 36, fontWeight: 800, color: C.text }}>{title}</div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4, letterSpacing: "0.04em" }}>
                {detail}
              </div>
            </div>
          </div>
        );
      };
      return (
        <Wrap gap={22}>
          <Kick text="WHAT ACTUALLY HELPS" />
          {row("Heavy work: plug in", "THE HIGHER POWER LIMITS APPLY AGAIN", C.cyan, 0)}
          {row("Stuck on battery: choose best performance", "FOR THAT SESSION · ACCEPT FEWER HOURS", C.amber, 0.08 * d)}
          <div style={{ marginTop: 18 }}>
            <Statement lines={p.lines ?? []} accent={1} size={74} at={0.18 * d} />
          </div>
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
