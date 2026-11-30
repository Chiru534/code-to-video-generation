import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement } from "../../kit/film";
import { lin, ph, prog, rnd } from "../../kit/core";

/* How ChatGPT works: it never writes an answer. It scores every token in its
 * vocabulary, draws one, appends it, and runs again.
 *
 * Every figure on screen carries its label next to it:
 *   SPEC FIGURE   tiktoken encodings (o200k_base, cl100k_base)
 *   PAPER FIGURE  Brown et al. 2020, Ouyang et al. 2022, OpenAI 2025
 *   OUR ARITHMETIC  derived here from a published rule of thumb
 *   ILLUSTRATIVE  a diagram of the shape, not a measurement
 *   NOT PUBLISHED  what OpenAI has not disclosed
 */

type Kind =
  | "hook"
  | "belief"
  | "tokens"
  | "scores"
  | "temperature"
  | "loop"
  | "origin"
  | "scale"
  | "gap"
  | "rlhf"
  | "evidence"
  | "hallucinate"
  | "grading"
  | "stakes"
  | "end";

export interface ChatgptSceneProps {
  kind: Kind;
  lines?: string[];
}

const W = 1600;

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 26 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const p = frame / d;
  /* A slow push and drift for the whole scene, so no stretch is ever still.
   * Kept small: the content block is sized to stay clear of the rail. */
  const zoom = 1.0 + p * 0.03;
  const driftY = (p - 0.5) * -14;
  const driftX = Math.sin(p * Math.PI * 2) * 10;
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
          padding: `56px ${FILM.pad}px 150px`,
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
        opacity: 0.35 + 0.65 * prog(frame, 0, 12),
        textAlign: "center",
      }}
    >
      {text}
    </div>
  );
};

const Note: React.FC<{ children: React.ReactNode; color?: string; at?: number; width?: number }> = ({
  children,
  color = C.dim,
  at = 0,
  width = W,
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
        maxWidth: width,
      }}
    >
      {children}
    </div>
  );
};

const Label: React.FC<{ text: string; color?: string; size?: number }> = ({ text, color = C.dim, size = 26 }) => (
  <div style={{ fontFamily: F.mono, fontSize: size, letterSpacing: "0.14em", color, lineHeight: 1.3 }}>{text}</div>
);

/** A claim label, drawn next to the number it qualifies. */
const Tag: React.FC<{ text: string; color?: string }> = ({ text, color = C.amber }) => (
  <div
    style={{
      display: "inline-block",
      fontFamily: F.mono,
      fontSize: 26,
      letterSpacing: "0.06em",
      color,
      border: `1px solid ${color}`,
      borderRadius: 8,
      padding: "4px 12px",
      lineHeight: 1.25,
    }}
  >
    {text}
  </div>
);

const Card: React.FC<{
  children: React.ReactNode;
  width?: number | string;
  edge?: string;
  at?: number;
  pad?: string;
  style?: React.CSSProperties;
  /** Opacity before `at`. 0 = absent until it arrives; > 0 = drawn dimmed
   *  from the first frame and lit at `at`, so the frame is never half-empty. */
  floor?: number;
}> = ({ children, width, edge = C.panelEdge, at = 0, pad = "24px 30px", style, floor = 0 }) => {
  const frame = useCurrentFrame();
  const q0 = at < 0 ? 1 : prog(frame, at, 16);
  const q = floor + (1 - floor) * q0;
  return (
    <div
      style={{
        width,
        padding: pad,
        borderRadius: 18,
        background: C.panel,
        border: `1px solid ${edge}`,
        boxSizing: "border-box",
        opacity: q,
        transform: floor > 0 ? undefined : `translateY(${(1 - q) * 16}px)`,
        ...style,
      }}
    >
      {children}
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
  floor?: number;
}> = ({ label, value, note, color, at = 0, width = 520, valueSize = 56, floor = 0 }) => (
  <Card width={width} edge={color} at={at} pad="20px 26px" floor={floor}>
    <Label text={label} color={color} />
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
      <div style={{ fontFamily: F.mono, fontSize: 26, color: C.amber, marginTop: 8, letterSpacing: "0.06em", lineHeight: 1.3 }}>
        {note}
      </div>
    ) : null}
  </Card>
);

/* ----------------------------------------------------------------- tokens -- */

/** Token text. A leading space is part of the token, so it is drawn as a dot. */
const TokText: React.FC<{ t: string }> = ({ t }) =>
  t.startsWith(" ") ? (
    <>
      <span style={{ color: C.faint }}>·</span>
      {t.slice(1)}
    </>
  ) : (
    <>{t}</>
  );

const Chip: React.FC<{
  t: string;
  color?: string;
  active?: boolean;
  size?: number;
  opacity?: number;
  dashed?: boolean;
}> = ({ t, color = C.cyan, active = false, size = 38, opacity = 1, dashed = false }) => (
  <div
    style={{
      fontFamily: F.mono,
      fontSize: size,
      color: active ? C.bg : C.text,
      background: active ? color : "rgba(255,255,255,0.04)",
      border: `2px ${dashed ? "dashed" : "solid"} ${color}`,
      borderRadius: 10,
      padding: `${Math.round(size * 0.14)}px ${Math.round(size * 0.32)}px`,
      whiteSpace: "pre",
      lineHeight: 1.15,
      opacity,
    }}
  >
    <TokText t={t} />
  </div>
);

/* Illustrative next-token scores for "The cat sat on the". The SHAPE is the
 * real thing (one dominant token, a long tail); these numbers are not
 * measured and every scene that shows them says so. */
const CANDS = [
  { t: " mat", p: 0.41 },
  { t: " floor", p: 0.17 },
  { t: " couch", p: 0.11 },
  { t: " bed", p: 0.08 },
  { t: " sofa", p: 0.06 },
  { t: " chair", p: 0.04 },
  { t: " rug", p: 0.03 },
  { t: " roof", p: 0.02 },
];
const TAIL = 0.08;

/** Softmax with temperature over the listed candidates only (renormalised). */
const withTemp = (T: number, list = CANDS.slice(0, 6)) => {
  const w = list.map((c) => Math.pow(c.p, 1 / T));
  const s = w.reduce((a, b) => a + b, 0);
  return w.map((x) => x / s);
};

const pickBy = (probs: number[], u: number) => {
  let acc = 0;
  for (let i = 0; i < probs.length; i++) {
    acc += probs[i];
    if (u < acc) return i;
  }
  return probs.length - 1;
};

const pct = (x: number) => `${Math.round(x * 100)}%`;

/** One horizontal probability bar. */
const ProbRow: React.FC<{
  t: string;
  p: number;
  max: number;
  width: number;
  color?: string;
  hot?: boolean;
  grow?: number;
  labelW?: number;
}> = ({ t, p, max, width, color = C.cyan, hot = false, grow = 1, labelW = 220 }) => {
  const track = width - labelW - 110;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, width }}>
      <div
        style={{
          width: labelW,
          fontFamily: F.mono,
          fontSize: 32,
          color: hot ? C.text : C.dim,
          textAlign: "right",
          whiteSpace: "pre",
        }}
      >
        <TokText t={t} />
      </div>
      <div style={{ width: track, height: 34, borderRadius: 6, background: "rgba(255,255,255,0.05)", overflow: "hidden" }}>
        <div
          style={{
            width: `${Math.max(0.4, (p / max) * 100 * grow)}%`,
            height: 34,
            borderRadius: 6,
            background: color,
            opacity: hot ? 0.95 : 0.6,
          }}
        />
      </div>
      <div style={{ width: 94, fontFamily: F.mono, fontSize: 30, color: hot ? C.text : C.dim, textAlign: "right" }}>
        {pct(p)}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ data -- */

/* s01: an illustrative reply, built one piece at a time. */
const REPLY: { t: string; alt: [string, string] }[] = [
  { t: "It", alt: ["This", "Each"] },
  { t: " predicts", alt: [" guesses", " writes"] },
  { t: " the", alt: [" one", " a"] },
  { t: " next", alt: [" most", " following"] },
  { t: " token", alt: [" word", " piece"] },
  { t: ",", alt: [" and", " then"] },
  { t: " adds", alt: [" appends", " places"] },
  { t: " it", alt: [" that", " them"] },
  { t: ",", alt: [" and", " then"] },
  { t: " and", alt: [" then", " so"] },
  { t: " repeats", alt: [" loops", " continues"] },
  { t: ".", alt: ["!", " until"] },
];

/* s03: real splits from the OpenAI Cookbook, "How to count tokens with
 * tiktoken", encoding o200k_base. */
const SPLIT_A = [
  { t: "t", id: 83 },
  { t: "ikt", id: 8251 },
  { t: "oken", id: 2488 },
  { t: " is", id: 382 },
  { t: " great", id: 2212 },
  { t: "!", id: 0 },
];
const SPLIT_B = [
  { t: "ant", id: 493 },
  { t: "idis", id: 129901 },
  { t: "est", id: 376 },
  { t: "ablishment", id: 160388 },
  { t: "arian", id: 21203 },
  { t: "ism", id: 2367 },
];

/* s06: the tokens the loop appends, one per trip. Illustrative. */
const APPEND = [" mat", ".", " It", " looked", " very", " pleased", " with", " itself", ".", " Then", " it", " slept", "."];

/* ------------------------------------------------------------------ scene -- */

export const ChatgptScene: React.FC<ChatgptSceneProps> = (p) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);

  switch (p.kind) {
    /* s01 — the hook: a reply that is built one piece at a time. */
    case "hook": {
      const n = REPLY.length;
      const step = Math.min(n, Math.floor(lin(frame, d, 0.05, 0.8) * n + 0.0001));
      const done = step >= n;
      const cur = REPLY[Math.min(step, n - 1)];
      const order = [cur.t, cur.alt[0], cur.alt[1]];
      /* illustrative shares; the chosen one is first */
      const share = [0.58 + 0.06 * Math.sin(frame / 9), 0.24, 0.1];
      const blink = Math.floor(frame / 15) % 2 === 0;
      return (
        <Wrap>
          <Kick text="WHAT YOU SEE, AND WHAT ACTUALLY HAPPENS" />
          <div style={{ width: W, display: "flex", justifyContent: "flex-end" }}>
            <div
              style={{
                fontFamily: F.sans,
                fontSize: 46,
                fontWeight: 600,
                color: C.text,
                background: "#1A1D27",
                border: `1px solid ${C.panelEdge}`,
                borderRadius: 26,
                padding: "18px 34px",
              }}
            >
              How does ChatGPT work?
            </div>
          </div>
          <div style={{ width: W, display: "flex", gap: 30, alignItems: "stretch" }}>
            <Card width={1040} at={-1} edge={done ? C.green : C.panelEdge}>
              <Label text="THE REPLY, AS IT IS BUILT" color={C.cyan} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 18, minHeight: 210, alignContent: "flex-start" }}>
                {REPLY.slice(0, step).map((r, i) => (
                  <Chip key={i} t={r.t} size={36} active={i === step - 1 && !done} />
                ))}
                {!done ? (
                  <div
                    style={{
                      width: 22,
                      height: 52,
                      background: C.cyan,
                      opacity: blink ? 0.9 : 0.2,
                      borderRadius: 3,
                      alignSelf: "center",
                    }}
                  />
                ) : null}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14 }}>
                <Label text={`PIECES CHOSEN: ${step} OF ${n}`} color={C.dim} />
                <Label text="ILLUSTRATIVE SPLIT" color={C.amber} />
              </div>
            </Card>
            <Card width={530} at={-1}>
              <Label text="CANDIDATES FOR" color={C.dim} />
              <Label text="THE NEXT PIECE" color={C.dim} />
              <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 20 }}>
                {done ? (
                  <div style={{ fontFamily: F.mono, fontSize: 32, color: C.green, lineHeight: 1.4 }}>
                    NONE. THE REPLY
                    <br />
                    ENDS HERE.
                  </div>
                ) : (
                  order.map((t, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 210, fontFamily: F.mono, fontSize: 30, color: i === 0 ? C.text : C.dim, whiteSpace: "pre" }}>
                        <TokText t={t} />
                      </div>
                      <div style={{ flex: 1, height: 26, borderRadius: 5, background: "rgba(255,255,255,0.05)" }}>
                        <div
                          style={{
                            width: `${share[i] * 100}%`,
                            height: 26,
                            borderRadius: 5,
                            background: i === 0 ? C.cyan : C.violet,
                            opacity: i === 0 ? 0.9 : 0.5,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
          <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
            <Label text="THE FINISHED REPLY:" color={C.dim} size={30} />
            <div
              style={{
                fontFamily: F.mono,
                fontSize: 30,
                letterSpacing: "0.12em",
                color: done ? C.green : C.red,
                border: `2px solid ${done ? C.green : C.red}`,
                borderRadius: 10,
                padding: "6px 16px",
              }}
            >
              {done ? "EXISTS ONLY NOW, AFTER THE LAST PIECE" : "DOES NOT EXIST YET"}
            </div>
          </div>
        </Wrap>
      );
    }

    /* s02 — the belief: look it up and reword it. */
    case "belief": {
      const strike = ph(frame, d, 0.3, 0.38);
      const t = (frame % 60) / 60;
      const emitted = Math.floor(frame / 14) % 7;
      return (
        <Wrap>
          <Kick text="THE PICTURE MOST PEOPLE CARRY" />
          <div style={{ display: "flex", gap: 40, width: W }}>
            <Card width={780} at={0}>
              <Label text="THE ASSUMED MODEL" color={C.dim} />
              <div style={{ position: "relative", display: "inline-block", marginTop: 12 }}>
                <div style={{ fontFamily: F.sans, fontSize: 40, fontWeight: 800, color: C.text }}>
                  Look it up, then reword it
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
              <svg viewBox="0 0 720 330" width={720} height={330}>
                {/* question */}
                <rect x={10} y={120} width={180} height={80} rx={12} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={2} />
                <text x={100} y={170} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26}>QUESTION</text>
                {/* database */}
                <g opacity={1 - 0.55 * strike}>
                  <ellipse cx={360} cy={95} rx={95} ry={26} fill="#0B0D14" stroke={C.dim} strokeWidth={2} />
                  <path d="M 265 95 L 265 225 A 95 26 0 0 0 455 225 L 455 95" fill="#0B0D14" stroke={C.dim} strokeWidth={2} />
                  <ellipse cx={360} cy={95} rx={95} ry={26} fill="#151821" stroke={C.dim} strokeWidth={2} />
                  <text x={360} y={160} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>STORED</text>
                  <text x={360} y={194} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>ANSWERS</text>
                </g>
                {/* reply */}
                <rect x={530} y={120} width={180} height={80} rx={12} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={2} />
                <text x={620} y={170} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26}>REPLY</text>
                <line x1={190} y1={160} x2={262} y2={160} stroke={C.faint} strokeWidth={2} />
                <line x1={458} y1={160} x2={528} y2={160} stroke={C.faint} strokeWidth={2} />
                <circle cx={190 + 72 * t} cy={160} r={7} fill={C.dim} />
                <circle cx={458 + 70 * t} cy={160} r={7} fill={C.dim} />
                {/* the cross */}
                <g opacity={strike}>
                  <line x1={285} y1={70} x2={435} y2={250} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
                  <line x1={435} y1={70} x2={285} y2={250} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
                  <text x={360} y={310} textAnchor="middle" fill={C.red} fontFamily={F.mono} fontSize={26} letterSpacing="0.08em">
                    THERE IS NO STORED ANSWER
                  </text>
                </g>
              </svg>
            </Card>
            <Card width={780} at={14} edge={C.cyan}>
              <Label text="WHAT IS ACTUALLY THERE" color={C.cyan} />
              <div style={{ fontFamily: F.sans, fontSize: 40, fontWeight: 800, color: C.text, marginTop: 12 }}>
                More text in, one token out
              </div>
              <svg viewBox="0 0 720 330" width={720} height={330}>
                {/* web results and the question, stacked as plain text */}
                <rect x={10} y={30} width={230} height={120} rx={12} fill="#0B0D14" stroke={C.violet} strokeWidth={2} />
                <text x={125} y={70} textAnchor="middle" fill={C.violet} fontFamily={F.mono} fontSize={26}>WEB RESULTS</text>
                {[0, 1, 2].map((i) => (
                  <rect key={i} x={34} y={88 + i * 18} width={182 - i * 34} height={8} rx={4} fill={C.violet} opacity={0.45} />
                ))}
                <rect x={10} y={175} width={230} height={80} rx={12} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={2} />
                <text x={125} y={224} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={26}>QUESTION</text>
                <text x={125} y={300} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>= JUST TEXT</text>
                {/* model */}
                <rect x={330} y={80} width={150} height={150} rx={16} fill="#0B0D14" stroke={C.cyan} strokeWidth={2} />
                {[0, 1, 2, 3, 4].map((i) => {
                  const on = Math.floor(frame / 5) % 5 === i;
                  return <rect key={i} x={350 + i * 24} y={104} width={14} height={102} rx={4} fill={C.cyan} opacity={on ? 0.9 : 0.25} />;
                })}
                <line x1={240} y1={90} x2={328} y2={140} stroke={C.faint} strokeWidth={2} />
                <line x1={240} y1={215} x2={328} y2={175} stroke={C.faint} strokeWidth={2} />
                <circle cx={240 + 88 * t} cy={90 + 50 * t} r={6} fill={C.violet} />
                <circle cx={240 + 88 * t} cy={215 - 40 * t} r={6} fill={C.text} />
                {/* tokens coming out, one at a time */}
                <line x1={480} y1={155} x2={520} y2={155} stroke={C.faint} strokeWidth={2} />
                {Array.from({ length: 6 }, (_, i) => (
                  <rect
                    key={i}
                    x={530 + (i % 3) * 62}
                    y={110 + Math.floor(i / 3) * 62}
                    width={50}
                    height={46}
                    rx={8}
                    fill={i < emitted ? C.cyan : "transparent"}
                    stroke={C.cyan}
                    strokeWidth={2}
                    opacity={i < emitted ? (i === emitted - 1 ? 1 : 0.55) : 0.25}
                  />
                ))}
                <text x={600} y={300} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26}>ONE AT A TIME</text>
              </svg>
            </Card>
          </div>
          <Note at={40}>WEB SEARCH ADDS TEXT TO THE INPUT. IT DOES NOT CHANGE HOW THE REPLY IS MADE.</Note>
        </Wrap>
      );
    }

    /* s03 — tokens: real o200k_base splits and the two vocabulary sizes. */
    case "tokens": {
      const reveal = lin(frame, d, 0.03, 0.28);
      const cycle = Math.floor(frame / 16);
      const row = (split: { t: string; id: number }[], offset: number, at: number) => {
        const shown = Math.ceil(lin(frame, d, at, at + 0.14) * split.length);
        const hot = (cycle + offset) % split.length;
        return (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            {/* the source string, each span lit when its token is lit */}
            <div style={{ fontFamily: F.mono, fontSize: 36, color: C.dim, whiteSpace: "pre", opacity: 0.4 + 0.6 * reveal }}>
              {'"'}
              {split.map((s, i) => (
                <span
                  key={i}
                  style={{
                    color: i === hot && i < shown ? C.text : C.dim,
                    background: i === hot && i < shown ? "rgba(34,211,238,0.22)" : "transparent",
                    borderRadius: 4,
                  }}
                >
                  {s.t}
                </span>
              ))}
              {'"'}
            </div>
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              {split.map((s, i) => (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: i < shown ? 1 : 0.08 }}>
                  <Chip t={s.t} size={36} active={i === hot && i < shown} />
                  <div style={{ fontFamily: F.mono, fontSize: 26, color: i === hot ? C.cyan : C.faint }}>{s.id}</div>
                </div>
              ))}
            </div>
          </div>
        );
      };
      return (
        <Wrap gap={22}>
          <Kick text="STEP ONE: CUT THE TEXT INTO TOKENS" />
          {row(SPLIT_A, 0, 0.04)}
          {row(SPLIT_B, 3, 0.16)}
          <div style={{ display: "flex", gap: 40 }}>
            <Tag text="REAL SPLITS · o200k_base · OPENAI COOKBOOK" color={C.amber} />
            <Label text="· = A SPACE, PART OF THE TOKEN" color={C.dim} />
          </div>
          <div style={{ display: "flex", gap: 36 }}>
            <StatBox
              label="o200k_base · GPT-4o, GPT-5"
              value="≈ 200K TOKENS"
              note="SPEC FIGURE · TIKTOKEN"
              color={C.cyan}
              at={0.4 * d}
              floor={0.22}
              width={640}
            />
            <StatBox
              label="cl100k_base · GPT-4"
              value="≈ 100K TOKENS"
              note="SPEC FIGURE · TIKTOKEN"
              color={C.violet}
              at={0.52 * d}
              floor={0.22}
              width={640}
            />
          </div>
        </Wrap>
      );
    }

    /* s04 — the output is a probability for every token in the vocabulary. */
    case "scores": {
      const list = CANDS;
      const max = list[0].p;
      const scan = Math.floor(frame / 10) % (list.length + 1);
      const pulse = (frame % 40) / 40;
      return (
        <Wrap>
          <Kick text="STEP TWO: SCORE EVERY POSSIBLE NEXT TOKEN" />
          <div style={{ display: "flex", gap: 40, width: W, alignItems: "center" }}>
            <div style={{ width: 560, display: "flex", flexDirection: "column", gap: 26, alignItems: "center" }}>
              <Card width={560} at={-1}>
                <Label text="TEXT SO FAR" color={C.dim} />
                <div style={{ fontFamily: F.mono, fontSize: 40, color: C.text, marginTop: 10 }}>
                  The cat sat on the
                  <span style={{ color: C.cyan, opacity: Math.floor(frame / 15) % 2 ? 0.2 : 1 }}> _</span>
                </div>
              </Card>
              <svg viewBox="0 0 560 230" width={560} height={230}>
                <rect x={130} y={20} width={300} height={170} rx={18} fill="#0B0D14" stroke={C.cyan} strokeWidth={2} />
                {Array.from({ length: 8 }, (_, i) => {
                  const lit = Math.abs(i / 7 - pulse) < 0.12;
                  return <rect key={i} x={160 + i * 32} y={45} width={20} height={120} rx={5} fill={C.cyan} opacity={lit ? 0.95 : 0.22} />;
                })}
                <text x={280} y={222} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26} letterSpacing="0.14em">
                  THE NETWORK
                </text>
              </svg>
            </div>
            <Card width={1000} at={8}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <Label text="NEXT-TOKEN PROBABILITIES" color={C.cyan} />
                <Label text="ILLUSTRATIVE" color={C.amber} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {list.map((c, i) => (
                  <ProbRow
                    key={c.t}
                    t={c.t}
                    p={c.p}
                    max={max}
                    width={940}
                    hot={scan === i}
                    grow={lin(frame, d, 0.1 + i * 0.03, 0.3 + i * 0.03)}
                  />
                ))}
                <ProbRow
                  t="≈200K others"
                  p={TAIL}
                  max={max}
                  width={940}
                  color={C.violet}
                  hot={scan === list.length}
                  grow={lin(frame, d, 0.4, 0.55)}
                  labelW={260}
                />
              </div>
            </Card>
          </div>
          <Note at={0.5 * d}>
            ONE PROBABILITY FOR EVERY TOKEN IN THE VOCABULARY. TOGETHER THEY SUM TO 100%. NO SENTENCE YET.
          </Note>
        </Wrap>
      );
    }

    /* s05 — temperature reshapes the list; one token is drawn. */
    case "temperature": {
      /* down first ("turn it down"), then up ("turn it up"), then back */
      const x = frame / d;
      const T =
        x < 0.2
          ? 1.0
          : x < 0.45
            ? 1.0 - 0.75 * lin(frame, d, 0.2, 0.45)
            : x < 0.75
              ? 0.25 + 1.35 * lin(frame, d, 0.45, 0.75)
              : 1.6 - 0.6 * lin(frame, d, 0.75, 1.0);
      const list = CANDS.slice(0, 6);
      const probs = withTemp(T, list);
      const max = Math.max(...probs);
      const EVERY = 10;
      const k = Math.floor(frame / EVERY);
      const draws = Array.from({ length: 10 }, (_, j) => {
        const kk = k - 9 + j;
        if (kk < 0) return -1;
        const ff = kk * EVERY;
        const xx = ff / d;
        const TT =
          xx < 0.2 ? 1.0 : xx < 0.45 ? 1.0 - 0.75 * ((xx - 0.2) / 0.25) : xx < 0.75 ? 0.25 + 1.35 * ((xx - 0.45) / 0.3) : 1.6 - 0.6 * ((xx - 0.75) / 0.25);
        return pickBy(withTemp(TT, list), rnd(kk * 3.7 + 11));
      });
      const knob = T / 2;
      return (
        <Wrap>
          <Kick text="STEP THREE: DRAW ONE TOKEN" />
          <div style={{ display: "flex", gap: 40, width: W, alignItems: "stretch" }}>
            <Card width={600} at={-1}>
              <Label text="TEMPERATURE" color={C.amber} />
              <div style={{ fontFamily: F.mono, fontSize: 72, fontWeight: 700, color: C.text, marginTop: 4 }}>
                {T.toFixed(2)}
              </div>
              <div style={{ position: "relative", height: 40, marginTop: 10 }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 16, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.1)" }} />
                <div style={{ position: "absolute", left: 0, width: `${knob * 100}%`, top: 16, height: 8, borderRadius: 4, background: C.amber }} />
                <div
                  style={{
                    position: "absolute",
                    left: `calc(${knob * 100}% - 18px)`,
                    top: 2,
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    background: C.amber,
                  }}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                <Label text="0 FOCUSED" color={C.dim} />
                <Label text="2 RANDOM" color={C.dim} />
              </div>
              <div style={{ marginTop: 26 }}>
                <Label text="LAST 10 DRAWS" color={C.cyan} />
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
                  {draws.map((i, j) =>
                    i < 0 ? null : <Chip key={`${k}-${j}`} t={list[i].t} size={28} active={j === 9} color={i === 0 ? C.cyan : C.violet} />,
                  )}
                </div>
              </div>
            </Card>
            <Card width={960} at={-1}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <Label text="CHANCES AT THIS TEMPERATURE" color={C.cyan} />
                <Label text="TOP 6" color={C.dim} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {list.map((c, i) => (
                  <ProbRow key={c.t} t={c.t} p={probs[i]} max={max} width={900} hot={draws[9] === i} />
                ))}
              </div>
              <div style={{ marginTop: 18 }}>
                <Tag text="OUR ARITHMETIC · ILLUSTRATIVE SCORES, RENORMALISED" />
              </div>
            </Card>
          </div>
          <Note at={0.3 * d}>
            OPENAI API DOCS: TEMPERATURE RUNS 0 TO 2. LOWER = MORE FOCUSED. HIGHER = MORE RANDOM.
          </Note>
        </Wrap>
      );
    }

    /* s06 — append, and run the whole thing again. */
    case "loop": {
      const P = 40;
      const trip = Math.floor(frame / P);
      const phase = (frame % P) / P;
      const appended = Array.from({ length: trip + (phase > 0.9 ? 1 : 0) }, (_, i) => APPEND[i % APPEND.length]);
      const all = ["The", " cat", " sat", " on", " the", ...appended];
      const view = all.slice(-9);
      const cut = all.length > view.length;
      const next = APPEND[trip % APPEND.length];
      /* dot position round the loop */
      const pass = Math.min(1, phase / 0.5);
      const bars = [0, 1, 2, 3, 4].map((i) => 0.25 + 0.75 * rnd(trip * 5.1 + i * 1.3));
      bars[0] = 1;
      return (
        <Wrap>
          <Kick text="STEP FOUR: ADD IT, AND GO AGAIN" />
          <div style={{ width: W, display: "flex", alignItems: "center", gap: 10, height: 70 }}>
            <Label text="TEXT:" color={C.dim} size={30} />
            {cut ? <Label text="…" color={C.dim} size={30} /> : null}
            {view.map((t, i) => (
              <Chip key={`${all.length}-${i}`} t={t} size={32} active={i === view.length - 1 && appended.length > 0} />
            ))}
          </div>
          <svg viewBox={`0 0 ${W} 330`} width={W} height={330}>
            {/* boxes */}
            {[
              { x: 20, w: 300, t: "TEXT SO FAR", c: C.text },
              { x: 430, w: 330, t: "EVERY LAYER", c: C.cyan },
              { x: 870, w: 300, t: "CHANCES", c: C.violet },
              { x: 1280, w: 300, t: "DRAW ONE", c: C.amber },
            ].map((b, i) => (
              <g key={i}>
                <rect x={b.x} y={40} width={b.w} height={170} rx={16} fill="#0B0D14" stroke={b.c} strokeWidth={2} />
                <text x={b.x + b.w / 2} y={28} textAnchor="middle" fill={b.c} fontFamily={F.mono} fontSize={26} letterSpacing="0.12em">
                  {b.t}
                </text>
              </g>
            ))}
            {/* text lines */}
            {[0, 1, 2].map((i) => (
              <rect key={i} x={50} y={80 + i * 36} width={240 - i * 50} height={14} rx={7} fill={C.text} opacity={0.35} />
            ))}
            {/* the layers, lit by the pass */}
            {Array.from({ length: 9 }, (_, i) => {
              const lit = phase < 0.5 && Math.abs(i / 8 - pass) < 0.1;
              return <rect key={i} x={455 + i * 33} y={65} width={20} height={120} rx={5} fill={C.cyan} opacity={lit ? 0.95 : 0.2} />;
            })}
            {/* chances */}
            {bars.map((h, i) => (
              <rect
                key={i}
                x={905 + i * 50}
                y={190 - 130 * h * (phase > 0.5 ? 1 : 0.15)}
                width={32}
                height={130 * h * (phase > 0.5 ? 1 : 0.15)}
                rx={4}
                fill={i === 0 ? C.violet : C.faint}
                opacity={0.85}
              />
            ))}
            {/* the draw */}
            <g opacity={phase > 0.68 ? 1 : 0.15}>
              <rect x={1330} y={95} width={200} height={64} rx={10} fill={C.amber} />
              <text x={1430} y={137} textAnchor="middle" fill={C.bg} fontFamily={F.mono} fontSize={30} fontWeight={700}>
                {next.startsWith(" ") ? `·${next.slice(1)}` : next}
              </text>
            </g>
            {/* arrows */}
            {[
              [320, 430],
              [760, 870],
              [1170, 1280],
            ].map(([a, b], i) => (
              <g key={i}>
                <line x1={a} y1={125} x2={b - 10} y2={125} stroke={C.faint} strokeWidth={3} />
                <path d={`M ${b - 12} 115 L ${b} 125 L ${b - 12} 135 Z`} fill={C.faint} />
              </g>
            ))}
            <path d="M 1430 210 L 1430 290 L 170 290 L 170 222" fill="none" stroke={C.amber} strokeWidth={3} strokeDasharray="10 8" opacity={0.7} />
            <path d="M 160 224 L 170 210 L 180 224 Z" fill={C.amber} opacity={0.7} />
            <text x={800} y={256} textAnchor="middle" fill={C.amber} fontFamily={F.mono} fontSize={26}>
              APPENDED, THEN BACK IN
            </text>
            {phase > 0.8 ? (
              <circle
                cx={1430 - (1430 - 170) * ((phase - 0.8) / 0.2)}
                cy={290}
                r={10}
                fill={C.amber}
              />
            ) : null}
          </svg>
          <div style={{ display: "flex", gap: 30 }}>
            <StatBox label="TRIP" value={`#${trip + 1}`} color={C.cyan} at={0} width={300} />
            <StatBox
              label="500-WORD REPLY"
              value="≈ 667 TOKENS"
              note="OUR ARITHMETIC · 100 TOKENS ≈ 75 WORDS (OPENAI)"
              color={C.violet}
              at={0.55 * d}
              floor={0.22}
              width={720}
            />
            <StatBox label="SO ABOUT" value="700 TRIPS" note="OUR ARITHMETIC" color={C.amber} at={0.68 * d} floor={0.22} width={480} />
          </div>
          <Note at={0.35 * d}>EARLIER WORK IS CACHED, BUT EVERY NEW TOKEN IS ONE MORE PASS THROUGH EVERY LAYER.</Note>
        </Wrap>
      );
    }

    /* s07 — origin: the transformer (2017) and next-token pre-training (2018). */
    case "origin": {
      const head = lin(frame, d, 0.05, 0.95);
      const SENT = ["Paris", " is", " the", " capital", " of", " France", "."];
      const P = 40;
      const k = Math.floor(frame / P);
      const ph2 = (frame % P) / P;
      const idx = (k % (SENT.length - 1)) + 1;
      const yrX = (y: number) => 60 + ((y - 2016) / 3) * 1480;
      return (
        <Wrap>
          <Kick text="WHERE THE DESIGN CAME FROM" />
          <svg viewBox={`0 0 ${W} 110`} width={W} height={110}>
            <line x1={60} y1={50} x2={1540} y2={50} stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
            {[2016, 2017, 2018, 2019].map((y) => (
              <g key={y}>
                <line x1={yrX(y)} y1={40} x2={yrX(y)} y2={60} stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
                <text x={yrX(y)} y={98} textAnchor="middle" fill={y === 2017 || y === 2018 ? C.text : C.faint} fontFamily={F.mono} fontSize={28}>
                  {y}
                </text>
              </g>
            ))}
            <circle cx={yrX(2017.45)} cy={50} r={13} fill={C.violet} opacity={prog(frame, 0.1 * d, 14)} />
            <circle cx={yrX(2018.45)} cy={50} r={13} fill={C.cyan} opacity={prog(frame, 0.45 * d, 14)} />
            <line x1={60 + head * 1480} y1={26} x2={60 + head * 1480} y2={74} stroke={C.amber} strokeWidth={3} />
          </svg>
          <div style={{ display: "flex", gap: 40, width: W }}>
            <Card width={780} edge={C.violet} at={0.1 * d} floor={0.22}>
              <Label text="2017 · THE ARCHITECTURE" color={C.violet} />
              <div style={{ fontFamily: F.sans, fontSize: 44, fontWeight: 800, color: C.text, marginTop: 10 }}>The transformer</div>
              <div style={{ fontFamily: F.sans, fontSize: 32, fontStyle: "italic", color: C.dim, marginTop: 8 }}>
                “Attention Is All You Need”
              </div>
              <div style={{ marginTop: 12 }}>
                <Label text="VASWANI ET AL. · GOOGLE" color={C.dim} />
              </div>
            </Card>
            <Card width={780} edge={C.cyan} at={0.45 * d} floor={0.22}>
              <Label text="2018 · THE TASK" color={C.cyan} />
              <div style={{ fontFamily: F.sans, fontSize: 44, fontWeight: 800, color: C.text, marginTop: 10 }}>Predict the next token</div>
              <div style={{ fontFamily: F.sans, fontSize: 32, fontStyle: "italic", color: C.dim, marginTop: 8, lineHeight: 1.25 }}>
                “Improving Language Understanding by Generative Pre-Training”
              </div>
              <div style={{ marginTop: 12 }}>
                <Label text="RADFORD ET AL. · OPENAI" color={C.dim} />
              </div>
            </Card>
          </div>
          <Card width={W} at={0.55 * d} floor={0.22}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ width: 250 }}>
                <Label text="THE TASK" color={C.cyan} />
              </div>
              {SENT.slice(0, idx).map((t, i) => (
                <Chip key={i} t={t} size={32} color={C.panelEdge} />
              ))}
              <Chip
                t={ph2 < 0.55 ? " ?" : SENT[idx]}
                size={32}
                color={ph2 < 0.55 ? C.amber : C.green}
                active={ph2 >= 0.55}
                dashed={ph2 < 0.55}
              />
              <Label text={ph2 < 0.55 ? "GUESS" : "CHECK, ADJUST"} color={ph2 < 0.55 ? C.amber : C.green} />
            </div>
          </Card>
        </Wrap>
      );
    }

    /* s08 — scale: GPT-3's published numbers; today's are not published. */
    case "scale": {
      const sweep = (frame % 70) / 70;
      const Redacted: React.FC<{ label: string; at: number }> = ({ label, at }) => (
        <Card width={760} edge={C.red} at={at} pad="20px 26px" floor={0.22}>
          <Label text={label} color={C.red} />
          <div style={{ position: "relative", marginTop: 10, height: 66, borderRadius: 8, overflow: "hidden", background: "rgba(251,113,133,0.10)" }}>
            <div
              style={{
                position: "absolute",
                bottom: 0,
                height: 4,
                left: `${sweep * 120 - 20}%`,
                width: "20%",
                background: "linear-gradient(90deg, transparent, rgba(251,113,133,0.9), transparent)",
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 46,
                fontWeight: 700,
                color: C.text,
                letterSpacing: "0.1em",
              }}
            >
              NOT PUBLISHED
            </div>
          </div>
        </Card>
      );
      return (
        <Wrap>
          <Kick text="THEN THEY SCALED IT" />
          <Label text="GPT-3 · 2020" color={C.cyan} size={30} />
          <div style={{ display: "flex", gap: 40 }}>
            <StatBox
              label="PARAMETERS"
              value="175 BILLION"
              note="PAPER FIGURE · BROWN ET AL. 2020"
              color={C.cyan}
              at={0.08 * d}
              width={760}
              valueSize={64}
            />
            <StatBox
              label="TRAINING TOKENS"
              value="≈ 300 BILLION"
              note="PAPER FIGURE · BROWN ET AL. 2020"
              color={C.cyan}
              at={0.18 * d}
              width={760}
              valueSize={64}
            />
          </div>
          <div style={{ opacity: 0.3 + 0.7 * prog(frame, 0.44 * d, 16) }}>
            <Label text="THE MODELS BEHIND CHATGPT TODAY" color={C.red} size={30} />
          </div>
          <div style={{ display: "flex", gap: 40 }}>
            <Redacted label="PARAMETERS" at={0.46 * d} />
            <Redacted label="TRAINING TOKENS" at={0.5 * d} />
          </div>
          <Note at={0.7 * d}>
            GPT-4 TECHNICAL REPORT (2023): NO FURTHER DETAILS ON ARCHITECTURE, INCLUDING MODEL SIZE.
          </Note>
        </Wrap>
      );
    }

    /* s09 — the gap: next token on a web page vs following your instruction. */
    case "gap": {
      const CONT = "\n2. What is the capital of Spain?\n3. What is the capital of Peru?\n4. What is the";
      const shown = Math.floor(lin(frame, d, 0.15, 0.85) * CONT.length);
      const blink = Math.floor(frame / 15) % 2 === 0;
      const goals = ph(frame, d, 0.45, 0.6);
      return (
        <Wrap>
          <Kick text="A TEXT PREDICTOR IS NOT AN ASSISTANT" />
          <div style={{ display: "flex", gap: 40, width: W, alignItems: "stretch" }}>
            <Card width={880} at={-1}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Label text="PRE-TRAINED ONLY" color={C.dim} />
                <Label text="ILLUSTRATIVE" color={C.amber} />
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 34, color: C.text, marginTop: 18, lineHeight: 1.5, whiteSpace: "pre-wrap", minHeight: 260 }}>
                1. What is the capital of France?
                <span style={{ color: C.cyan }}>{CONT.slice(0, shown)}</span>
                <span style={{ color: C.cyan, opacity: blink ? 1 : 0.15 }}>▌</span>
              </div>
              <div style={{ marginTop: 10 }}>
                <Label text="IT CONTINUES THE PAGE. IT DOES NOT ANSWER." color={C.red} />
              </div>
            </Card>
            <div style={{ width: 680, display: "flex", flexDirection: "column", gap: 24, opacity: 0.25 + 0.75 * goals }}>
              <Card width={680} at={-1} edge={C.violet}>
                <Label text="WHAT IT WAS TRAINED FOR" color={C.violet} />
                <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 700, color: C.text, marginTop: 8 }}>
                  Predict the next token on a web page
                </div>
              </Card>
              <div style={{ fontFamily: F.mono, fontSize: 40, color: C.red, textAlign: "center" }}>≠</div>
              <Card width={680} at={-1} edge={C.green}>
                <Label text="WHAT YOU WANT" color={C.green} />
                <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 700, color: C.text, marginTop: 8 }}>
                  Follow my instruction
                </div>
              </Card>
            </div>
          </div>
          <Note at={0.55 * d}>THE GAP, AS STATED IN THE INSTRUCTGPT PAPER · OUYANG ET AL. 2022</Note>
        </Wrap>
      );
    }

    /* s10 — the second stage: demonstrations, rankings, tuning. */
    case "rlhf": {
      const flow = (frame % 60) / 60;
      /* the ranking list reorders itself, so the step reads as "ranking" */
      const swap = Math.floor(frame / 45) % 2 === 1;
      const ranks = swap ? ["B", "A", "C"] : ["A", "C", "B"];
      const tuned = 0.5 + 0.5 * Math.sin(frame / 20);
      const step = (n: string, title: string, body: React.ReactNode, color: string, at: number) => (
        <Card width={480} edge={color} at={at} floor={0.22} style={{ minHeight: 340 }}>
          <Label text={n} color={color} />
          <div style={{ fontFamily: F.sans, fontSize: 36, fontWeight: 800, color: C.text, marginTop: 8, lineHeight: 1.15 }}>{title}</div>
          <div style={{ marginTop: 18 }}>{body}</div>
        </Card>
      );
      return (
        <Wrap>
          <Kick text="SO OPENAI ADDED A SECOND STAGE" />
          <div style={{ display: "flex", gap: 40, alignItems: "stretch", position: "relative" }}>
            {step(
              "1 · DEMONSTRATIONS",
              "People write example answers",
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    style={{
                      height: 16,
                      borderRadius: 8,
                      width: `${Math.min(1, lin(frame, d, 0.05 + i * 0.05, 0.2 + i * 0.05)) * (90 - i * 18)}%`,
                      background: C.green,
                      opacity: 0.6,
                    }}
                  />
                ))}
              </div>,
              C.green,
              0,
            )}
            {step(
              "2 · RANKINGS",
              "People rank the model's replies",
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {ranks.map((r, i) => (
                  <div key={r} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim, width: 40 }}>{i + 1}.</div>
                    <div
                      style={{
                        fontFamily: F.mono,
                        fontSize: 28,
                        color: i === 0 ? C.bg : C.text,
                        background: i === 0 ? C.amber : "rgba(255,255,255,0.05)",
                        border: `1px solid ${C.amber}`,
                        borderRadius: 8,
                        padding: "2px 14px",
                      }}
                    >
                      REPLY {r}
                    </div>
                  </div>
                ))}
              </div>,
              C.amber,
              0.25 * d,
            )}
            {step(
              "3 · TUNING",
              "Shift toward what people preferred",
              <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 110 }}>
                {[0.35 + 0.45 * tuned, 0.5 - 0.2 * tuned, 0.3 - 0.15 * tuned].map((h, i) => (
                  <div key={i} style={{ width: 50, height: `${h * 100}%`, borderRadius: 6, background: i === 0 ? C.cyan : C.faint }} />
                ))}
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, lineHeight: 1.3 }}>
                  VIA A
                  <br />
                  REWARD MODEL
                </div>
              </div>,
              C.cyan,
              0.4 * d,
            )}
            {/* pulses between steps */}
            {[0, 1].map((i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  top: 166,
                  left: 487 + i * 520 + flow * 14,
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  background: C.text,
                  opacity: 0.85 * prog(frame, (i === 0 ? 0.25 : 0.4) * d, 16),
                }}
              />
            ))}
          </div>
          <div style={{ display: "flex", gap: 30 }}>
            <StatBox label="LABELERS HIRED" value="≈ 40" note="PAPER FIGURE · OUYANG ET AL. 2022" color={C.amber} at={0.4 * d} floor={0.22} width={700} />
            <StatBox
              label="CHATGPT LAUNCH"
              value="NOV 30, 2022"
              note="OPENAI: SAME METHOD AS INSTRUCTGPT"
              color={C.cyan}
              at={0.6 * d}
              floor={0.22}
              width={720}
            />
          </div>
        </Wrap>
      );
    }

    /* s11 — evidence: 1.3B tuned preferred over 175B GPT-3. */
    case "evidence": {
      const fill = lin(frame, d, 0.05, 0.4);
      const lit = Math.floor(fill * 175);
      const col = Math.floor(frame / 3) % 25;
      const morph = ph(frame, d, 0.6, 0.85);
      const badge = 0.75 + 0.25 * Math.sin(frame / 8);
      const cell = 28;
      const gap = 6;
      return (
        <Wrap>
          <Kick text="THE EVIDENCE · INSTRUCTGPT, 2022" />
          <div style={{ display: "flex", gap: 36, width: W, alignItems: "stretch" }}>
            <Card width={1000} at={-1} edge={C.violet}>
              <Label text="GPT-3 · 175 BILLION PARAMETERS" color={C.violet} />
              <div style={{ display: "grid", gridTemplateColumns: `repeat(25, ${cell}px)`, gap, marginTop: 18 }}>
                {Array.from({ length: 175 }, (_, i) => (
                  <div
                    key={i}
                    style={{
                      width: cell,
                      height: cell,
                      borderRadius: 4,
                      background: C.violet,
                      opacity: i < lit ? (i % 25 === col ? 0.95 : 0.5) : 0.07,
                    }}
                  />
                ))}
              </div>
              <div style={{ marginTop: 14 }}>
                <Label text="1 SQUARE = 1 BILLION PARAMETERS" color={C.dim} />
              </div>
            </Card>
            <Card width={560} at={0.3 * d} edge={C.green} floor={0.22}>
              <Label text="TUNED · 1.3 BILLION" color={C.green} />
              <div style={{ display: "flex", gap: gap, marginTop: 18, alignItems: "flex-start" }}>
                <div style={{ width: cell, height: cell, borderRadius: 4, background: C.green }} />
                <div style={{ width: cell * 0.3, height: cell, borderRadius: 2, background: C.green }} />
              </div>
              <div
                style={{
                  marginTop: 26,
                  display: "inline-block",
                  fontFamily: F.mono,
                  fontSize: 30,
                  fontWeight: 700,
                  color: C.bg,
                  background: C.green,
                  borderRadius: 10,
                  padding: "8px 16px",
                  opacity: badge * prog(frame, 0.38 * d, 14),
                }}
              >
                PREFERRED BY LABELERS
              </div>
              <div style={{ marginTop: 22 }}>
                <Tag text="PAPER FIGURE · OUYANG 2022" />
              </div>
            </Card>
          </div>
          <div style={{ display: "flex", gap: 36, width: W, alignItems: "stretch" }}>
            <StatBox label="SMALLER BY" value="≈ 135×" note="OUR ARITHMETIC · 175 ÷ 1.3" color={C.amber} at={0.45 * d} floor={0.22} width={520} />
            <Card width={1044} at={0.55 * d} floor={0.22}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Label text="WHAT TUNING CHANGED" color={C.cyan} />
                <Label text="ILLUSTRATIVE" color={C.amber} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
                <ProbRow t="continue the page" p={0.6 - 0.45 * morph} max={1} width={980} labelW={340} color={C.violet} />
                <ProbRow t="answer you" p={0.25 + 0.55 * morph} max={1} width={980} labelW={340} hot />
              </div>
            </Card>
          </div>
        </Wrap>
      );
    }

    /* s12 — hallucination: the same draw makes a true and a false sentence. */
    case "hallucinate": {
      const common = [
        { t: " Paris", p: 0.94 },
        { t: " a", p: 0.03 },
        { t: " located", p: 0.02 },
      ];
      /* twelve months, nearly flat; the top four are drawn */
      const MONTHS = [" March", " June", " October", " July"];
      const rare = [0.1, 0.09, 0.09, 0.08];
      const k = Math.floor(frame / 50);
      const pick = pickBy(rare.map((r) => r / 0.36), rnd(k * 5.3 + 2));
      const hot = Math.floor(frame / 12) % 3;
      return (
        <Wrap>
          <Kick text="NOTHING IN THE LOOP CHECKS A FACT" />
          <div style={{ display: "flex", gap: 40, width: W, alignItems: "stretch" }}>
            <Card width={780} at={-1} edge={C.green}>
              <Label text="A COMMON FACT" color={C.green} />
              <div style={{ fontFamily: F.mono, fontSize: 32, color: C.text, marginTop: 10 }}>The capital of France is _</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
                {common.map((c, i) => (
                  <ProbRow key={c.t} t={c.t} p={c.p} max={1} width={720} labelW={180} hot={i === 0 && hot === 0} color={C.green} />
                ))}
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 36, fontWeight: 700, color: C.text, marginTop: 24 }}>
                “The capital of France is Paris.”
              </div>
            </Card>
            <Card width={780} at={0.2 * d} edge={C.red} floor={0.22}>
              <Label text="A RARE FACT · A STRANGER'S BIRTHDAY" color={C.red} />
              <div style={{ fontFamily: F.mono, fontSize: 32, color: C.text, marginTop: 10 }}>They were born in _</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
                {MONTHS.map((m, i) => (
                  <ProbRow key={m} t={m} p={rare[i]} max={1} width={720} labelW={180} hot={pick === i} color={C.red} />
                ))}
                <Label text="… AND 8 MORE MONTHS, ALMOST AS LIKELY" color={C.dim} />
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 36, fontWeight: 700, color: C.text, marginTop: 24 }}>
                “They were born in{MONTHS[pick]}.”
              </div>
            </Card>
          </div>
          <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
            <Label text="SAME DRAW · SAME CONFIDENT TONE" color={C.amber} size={30} />
            <Tag text="PROBABILITIES ILLUSTRATIVE" />
          </div>
          <Note at={0.45 * d}>
            OPENAI, 2025: ARBITRARY RARE FACTS, LIKE BIRTHDAYS, CANNOT BE PREDICTED FROM PATTERNS ALONE.
          </Note>
        </Wrap>
      );
    }

    /* s13 — grading rewards guessing. SimpleQA figures from OpenAI (2025). */
    case "grading": {
      const growAt = (i: number) => lin(frame, d, 0.08 + i * 0.1, 0.22 + i * 0.1);
      const sweep = Math.floor(frame / 30) % 3;
      const ROWS = [
        { m: "ABSTAINED (I DON'T KNOW)", a: 0.52, b: 0.01 },
        { m: "RIGHT", a: 0.22, b: 0.24 },
        { m: "WRONG", a: 0.26, b: 0.75 },
      ];
      const bar = (v: number, color: string, name: string, hotRow: boolean, grow: number) => (
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 360, fontFamily: F.mono, fontSize: 26, color, textAlign: "right" }}>{name}</div>
          <div style={{ width: 420, height: 30, background: "rgba(255,255,255,0.05)", borderRadius: 5 }}>
            <div style={{ width: `${Math.max(0.5, v * 100 * grow)}%`, height: 30, borderRadius: 5, background: color, opacity: hotRow ? 0.95 : 0.6 }} />
          </div>
          <div style={{ width: 80, fontFamily: F.mono, fontSize: 30, color: C.text }}>{Math.round(v * 100)}%</div>
        </div>
      );
      return (
        <Wrap>
          <Kick text="WHY IT GUESSES: HOW MODELS ARE GRADED" />
          <div style={{ display: "flex", gap: 36, width: W, alignItems: "stretch" }}>
            <Card width={500} at={-1} edge={C.amber}>
              <Label text="ACCURACY-ONLY SCORING" color={C.amber} />
              <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 20 }}>
                {[
                  ["RIGHT", "+1", C.green],
                  ["WRONG GUESS", "0", C.red],
                  ["I DON'T KNOW", "0", C.dim],
                ].map(([a, b, c], i) => (
                  <div
                    key={a}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontFamily: F.mono,
                      fontSize: 30,
                      color: c,
                      padding: "6px 10px",
                      borderRadius: 8,
                      background: sweep === i ? "rgba(255,255,255,0.06)" : "transparent",
                    }}
                  >
                    <span>{a}</span>
                    <span style={{ fontWeight: 700 }}>{b}</span>
                  </div>
                ))}
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 32, fontWeight: 700, color: C.text, marginTop: 26, lineHeight: 1.25 }}>
                A guess never scores less than “I don't know.”
              </div>
            </Card>
            <Card width={1064} at={0.05 * d}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <Label text="ONE TEST: SIMPLEQA" color={C.cyan} />
                <div style={{ display: "flex", gap: 24 }}>
                  <Label text="■ gpt-5-thinking-mini" color={C.cyan} />
                  <Label text="■ o4-mini" color={C.red} />
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 20, marginTop: 20 }}>
                {ROWS.map((r, ri) => (
                  <div key={r.m}>
                    <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, letterSpacing: "0.1em", marginBottom: 6 }}>{r.m}</div>
                    {bar(r.a, C.cyan, "gpt-5-thinking-mini", r.m === "WRONG", growAt(ri))}
                    <div style={{ height: 8 }} />
                    {bar(r.b, C.red, "o4-mini", r.m === "WRONG", growAt(ri))}
                  </div>
                ))}
              </div>
            </Card>
          </div>
          <Note at={0.1 * d} color={C.amber}>
            PAPER FIGURE · OPENAI 2025, “WHY LANGUAGE MODELS HALLUCINATE” · VIA GPT-5 SYSTEM CARD
          </Note>
        </Wrap>
      );
    }

    /* s14 — stakes: how to use it, given how it works. */
    case "stakes": {
      const cyc = (frame % 90) / 90;
      const row = (title: string, detail: string, color: string, at: number, i: number) => {
        const q = prog(frame, at, 16);
        const lit = Math.floor(frame / 40) % 3 === i;
        return (
          <div
            style={{
              width: 1400,
              display: "flex",
              alignItems: "center",
              gap: 26,
              padding: "20px 28px",
              borderRadius: 16,
              background: C.panel,
              border: `1px solid ${lit ? color : C.panelEdge}`,
              boxSizing: "border-box",
              opacity: 0.22 + 0.78 * q,
            }}
          >
            <div style={{ width: 10, height: 70, borderRadius: 5, background: color, flex: "0 0 auto", opacity: lit ? 1 : 0.5 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: F.sans, fontSize: 40, fontWeight: 700, color: C.text }}>{title}</div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 6, letterSpacing: "0.06em" }}>{detail}</div>
            </div>
          </div>
        );
      };
      return (
        <Wrap>
          <Kick text="SO USE IT THE WAY IT WORKS" />
          <div style={{ fontFamily: F.sans, fontSize: 52, fontWeight: 800, color: C.text, textAlign: "center", maxWidth: 1500, lineHeight: 1.15 }}>
            A reply is the likeliest <span style={{ color: C.cyan }}>continuation</span> of your words.
          </div>
          <div style={{ width: 1400, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
            <div style={{ width: "18%", height: 6, marginLeft: `${cyc * 82}%`, background: C.cyan, borderRadius: 3 }} />
          </div>
          {row("Give it the source", "IT CONTINUES FROM THE TEXT YOU GAVE IT", C.green, 0.15 * d, 0)}
          {row("Ask for a detail it never saw", "IT STILL PRODUCES THE LIKELIEST-SOUNDING ONE", C.red, 0.45 * d, 1)}
          {row("Check what matters", "NAMES · NUMBERS · DATES · QUOTES · CITATIONS", C.amber, 0.7 * d, 2)}
        </Wrap>
      );
    }

    /* s15 — the end: a stream of draws that stops on the stop token. */
    case "end": {
      const STREAM = ["It", " never", " had", " the", " answer", ".", " It", " drew", " one", " token", " at", " a", " time", "."];
      const shown = Math.min(STREAM.length, Math.floor(lin(frame, d, 0.05, 0.75) * STREAM.length));
      const stop = lin(frame, d, 0.78, 0.82) > 0;
      const glow = 0.6 + 0.4 * Math.sin(frame / 7);
      return (
        <Wrap>
          <Kick text="WHAT ACTUALLY HAPPENED" />
          <Statement lines={p.lines ?? []} accent={1} size={84} sub="About 200,000 choices. One draw. Then again." />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, width: W, justifyContent: "center", minHeight: 130, alignContent: "flex-start" }}>
            {STREAM.slice(0, shown).map((t, i) => (
              <Chip key={i} t={t} size={30} active={i === shown - 1 && !stop} />
            ))}
            {stop ? (
              <div
                style={{
                  fontFamily: F.mono,
                  fontSize: 30,
                  color: C.bg,
                  background: C.amber,
                  borderRadius: 10,
                  padding: "4px 14px",
                  opacity: glow,
                }}
              >
                [STOP]
              </div>
            ) : null}
          </div>
          <Note at={0.4 * d}>
            SOURCES: TIKTOKEN · VASWANI 2017 · RADFORD 2018 · BROWN 2020 · OUYANG 2022 · OPENAI 2025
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
