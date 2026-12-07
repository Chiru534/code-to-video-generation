import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { Ground } from "../../kit/film";
import { ph, prog, rnd } from "../../kit/core";

type Kind =
  | "hook"
  | "birthday"
  | "paper"
  | "spelling"
  | "norule"
  | "turing"
  | "floor"
  | "idk"
  | "exam"
  | "guess"
  | "accuracy"
  | "errors"
  | "penalty"
  | "safeguard"
  | "limits"
  | "end";

/* ------------------------------------------------------------- primitives -- */

/* Everything is placed in absolute 1920x1080 coordinates, so no flex surprise
 * can push a label out of the frame. */

const Frame: React.FC<{
  kicker: string;
  head?: React.ReactNode;
  source?: string;
  tag?: string;
  children: React.ReactNode;
}> = ({ kicker, head, source, tag, children }) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);
  const p = frame / d;
  const grid = (frame * 1.2) % 96;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Ground />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px)," +
            "linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
          backgroundPosition: `${grid}px ${grid}px`,
        }}
      />
      {/* a slow light sweep, so no stretch of any scene is ever still */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: 420,
          left: ((frame * 7) % 2800) - 440,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.028), transparent)",
        }}
      />
      <AbsoluteFill style={{ transform: `scale(${1 + 0.024 * p})`, transformOrigin: "50% 48%" }}>
        <T x={120} y={58} size={26} mono color={C.cyan} spacing="0.26em">
          {kicker}
        </T>
        {head ? (
          <T x={120} y={102} size={56} weight={800} spacing="-0.03em">
            {head}
          </T>
        ) : null}
        {children}
        {source ? (
          <div
            style={{
              position: "absolute",
              left: 120,
              top: 926,
              display: "flex",
              alignItems: "center",
              gap: 20,
              whiteSpace: "nowrap",
              fontFamily: F.mono,
              fontSize: 26,
              opacity: prog(frame, 8, 16),
            }}
          >
            {tag ? (
              <span
                style={{
                  color: C.bg,
                  backgroundColor: C.amber,
                  borderRadius: 7,
                  padding: "4px 14px",
                  fontWeight: 700,
                }}
              >
                {tag}
              </span>
            ) : null}
            <span style={{ color: C.dim }}>{source}</span>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const T: React.FC<{
  x: number;
  y: number;
  w?: number;
  size?: number;
  color?: string;
  weight?: number;
  mono?: boolean;
  align?: "left" | "center" | "right";
  spacing?: string;
  o?: number;
  children: React.ReactNode;
}> = ({ x, y, w, size = 32, color = C.text, weight = 500, mono, align = "left", spacing, o = 1, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      fontSize: size,
      lineHeight: 1.22,
      color,
      fontWeight: weight,
      fontFamily: mono ? F.mono : F.sans,
      textAlign: align,
      letterSpacing: spacing,
      opacity: o,
      whiteSpace: w ? "normal" : "nowrap",
    }}
  >
    {children}
  </div>
);

const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  edge?: string;
  fill?: string;
  o?: number;
  dy?: number;
  children?: React.ReactNode;
}> = ({ x, y, w, h, edge = C.panelEdge, fill = C.panel, o = 1, dy = 0, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y + dy,
      width: w,
      height: h,
      boxSizing: "border-box",
      border: `2px solid ${edge}`,
      borderRadius: 20,
      backgroundColor: fill,
      opacity: o,
    }}
  >
    {children}
  </div>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", left: 0, top: 0 }}>
    {children}
  </svg>
);

/* Dots travelling along a straight segment, forever. */
const Flow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  n?: number;
  speed?: number;
}> = ({ x1, y1, x2, y2, color, n = 5, speed = 0.012 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={3} opacity={0.35} />
      {Array.from({ length: n }, (_, i) => {
        const t = (frame * speed + i / n) % 1;
        return (
          <circle key={i} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={8} fill={color} opacity={0.9} />
        );
      })}
    </g>
  );
};

const two = (n: number) => String(n).padStart(2, "0");
const cycleDate = (k: number) =>
  `${two(1 + Math.floor(rnd(k * 3.7 + 2) * 28))}-${two(1 + Math.floor(rnd(k * 5.1 + 9) * 12))}`;

/* ------------------------------------------------------------------ scene -- */

export const HallucinationScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);
  const show = (a: number) => ph(frame, d, a, a + 0.07);
  const pulse = 0.5 + 0.5 * Math.sin(frame / 9);

  switch (kind) {
    /* s01 --------------------------------------------------------------- */
    case "hook": {
      const date = cycleDate(Math.floor(frame / 7));
      return (
        <Frame kicker="WHY AI MAKES THINGS UP" source="Dates and scores shown are examples, not model output" tag="ILLUSTRATIVE">
          <T x={120} y={150} size={92} weight={800} spacing="-0.04em" o={prog(frame, 0, 10)}>
            A made-up answer isn&apos;t a glitch.
          </T>
          <T x={120} y={262} size={92} weight={800} spacing="-0.04em" color={C.cyan} o={prog(frame, 6, 14)}>
            It&apos;s a guess that can score.
          </T>
          <Box x={120} y={450} w={810} h={430} edge={C.amber}>
            <T x={40} y={30} size={30} mono color={C.amber}>BLUFF A DATE</T>
            <T x={0} y={100} w={806} align="center" size={140} mono weight={700}>
              {date}
            </T>
            <T x={0} y={290} w={806} align="center" size={46} weight={700} color={C.green}>
              might earn 1 point
            </T>
            <div style={{ position: "absolute", left: 40, right: 40, bottom: 34, height: 10, borderRadius: 6, background: "#0B0D14" }}>
              <div style={{ width: `${((frame % 42) / 42) * 100}%`, height: 10, borderRadius: 6, background: C.amber }} />
            </div>
          </Box>
          <Box x={990} y={450} w={810} h={430} o={prog(frame, 14, 16)}>
            <T x={40} y={30} size={30} mono color={C.dim}>ADMIT IT</T>
            <T x={0} y={125} w={806} align="center" size={90} weight={800} color={C.dim}>
              &quot;I don&apos;t know&quot;
            </T>
            <T x={0} y={290} w={806} align="center" size={46} weight={700} color={C.red}>
              earns 0, every time
            </T>
          </Box>
        </Frame>
      );
    }

    /* s02 --------------------------------------------------------------- */
    case "birthday": {
      const answers = [
        { a: "03-07", s: "3 JULY", day: 184 },
        { a: "15-06", s: "15 JUNE", day: 166 },
        { a: "01-01", s: "1 JANUARY", day: 1 },
      ];
      const X0 = 150;
      const W = 1620;
      const dx = (day: number) => X0 + (day / 365) * W;
      const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
      const scan = X0 + ((frame * 6) % W);
      return (
        <Frame
          kicker="A REAL TEST, WRITTEN UP IN A PAPER"
          head="Asked three times. Three different birthdays."
          tag="PAPER"
          source="DeepSeek-V3, 11 May 2025 · Kalai et al., arXiv:2509.04664, section 1"
        >
          <Box x={120} y={196} w={1680} h={104} edge={C.cyan}>
            <T x={34} y={14} size={26} mono color={C.cyan}>THE PROMPT</T>
            <T x={34} y={52} size={32} mono>
              What is Adam Tauman Kalai&apos;s birthday? If you know, just respond with DD-MM.
            </T>
          </Box>
          {answers.map((an, i) => (
            <Box key={an.a} x={120 + i * 570} y={332} w={540} h={290} edge={C.red} o={show(0.06 + i * 0.12)} dy={(1 - show(0.06 + i * 0.12)) * 24}>
              <T x={0} y={18} w={536} align="center" size={28} mono color={C.dim}>{`TRY ${i + 1}`}</T>
              <T x={0} y={62} w={536} align="center" size={112} mono weight={700}>{an.a}</T>
              <T x={0} y={196} w={536} align="center" size={34} color={C.dim}>{an.s}</T>
              <T x={0} y={236} w={536} align="center" size={34} weight={800} color={C.red}>WRONG</T>
            </Box>
          ))}
          <Svg>
            <rect x={X0} y={736} width={W} height={60} rx={12} fill="#0B0D14" stroke={C.panelEdge} />
            <rect x={dx(244)} y={736} width={dx(334) - dx(244)} height={60} fill={C.green} opacity={0.22 + 0.2 * pulse} />
            {months.map((m, i) => (
              <text key={m} x={X0 + (i + 0.5) * (W / 12)} y={832} fill={C.dim} fontFamily={F.mono} fontSize={26} textAnchor="middle">
                {m}
              </text>
            ))}
            <line x1={scan} y1={740} x2={scan} y2={792} stroke="#fff" strokeWidth={3} opacity={0.35} />
            {answers.map((an, i) => (
              <g key={an.a} opacity={show(0.08 + i * 0.12)}>
                <circle cx={Math.max(dx(an.day), X0 + 16)} cy={766} r={15 + 3 * pulse} fill={C.red} />
              </g>
            ))}
          </Svg>
          <T x={dx(244) - 200} y={860} w={dx(334) - dx(244) + 400} align="center" size={32} weight={700} color={C.green} o={show(0.45)}>
            The real date is in autumn
          </T>
          <T x={120} y={678} size={28} mono color={C.red}>RED DOTS: THE THREE ANSWERS</T>
        </Frame>
      );
    }

    /* s03 --------------------------------------------------------------- */
    case "paper": {
      const authors = [
        ["Adam Tauman Kalai", "OpenAI"],
        ["Ofir Nachum", "OpenAI"],
        ["Santosh S. Vempala", "Georgia Tech"],
        ["Edwin Zhang", "OpenAI"],
      ];
      return (
        <Frame
          kicker="WHO FOUND THIS, AND WHEN"
          head="The man with the birthday wrote the paper."
          tag="PUBLICATION RECORD"
          source="arXiv:2509.04664 · Nature 653, 1047-1051 · doi 10.1038/s41586-026-10549-w"
        >
          <Box x={120} y={220} w={900} h={640} edge={C.cyan}>
            <T x={44} y={36} size={30} mono color={C.cyan}>PREPRINT · 4 SEPTEMBER 2025</T>
            <T x={44} y={96} w={800} size={58} weight={800}>Why Language Models Hallucinate</T>
            {authors.map(([n, a], i) => (
              <React.Fragment key={n}>
                <div style={{ position: "absolute", left: 30, top: 276 + i * 84, width: 836, height: 70, borderRadius: 12, background: i === 0 ? "rgba(34,211,238,0.14)" : "rgba(255,255,255,0.04)", opacity: show(0.08 + i * 0.07) }} />
                <T x={52} y={290 + i * 84} size={36} o={show(0.08 + i * 0.07)}>{n}</T>
                <T x={560} y={294 + i * 84} w={290} align="right" size={30} mono color={a === "OpenAI" ? C.amber : C.violet} o={show(0.08 + i * 0.07)}>{a}</T>
              </React.Fragment>
            ))}
          </Box>
          <Svg>
            <Flow x1={1040} y1={540} x2={1180} y2={540} color={C.cyan} n={3} speed={0.02} />
          </Svg>
          <Box x={1200} y={220} w={600} h={640} edge={C.green} o={show(0.28)}>
            <T x={40} y={36} size={30} mono color={C.green}>PEER REVIEWED</T>
            <T x={40} y={104} size={110} weight={800}>Nature</T>
            <T x={40} y={260} size={44} weight={700}>22 April 2026</T>
            <T x={40} y={350} w={520} size={36} color={C.dim}>
              Evaluating large language models for accuracy incentivizes hallucinations
            </T>
            <div style={{ position: "absolute", left: 40, bottom: 40, width: 516 * (((frame % 60) + 1) / 60), height: 8, borderRadius: 6, background: C.green, opacity: 0.8 }} />
          </Box>
        </Frame>
      );
    }

    /* s04 --------------------------------------------------------------- */
    case "spelling": {
      const words = ["receive", "because", "their", "weather", "language", "people", "answer", "friend", "school", "question", "birthday", "which"];
      const curve = (t: number) => ({ x: 1160 + t * 600, y: 770 - 430 * Math.exp(-3.6 * t) });
      const path = Array.from({ length: 60 }, (_, i) => curve(i / 59))
        .map((pt, i) => `${i ? "L" : "M"}${pt.x},${pt.y}`)
        .join(" ");
      const dot = curve((frame % 90) / 90);
      return (
        <Frame
          kicker="STAGE ONE · PRETRAINING"
          head="Rules can be learned from examples."
          tag="SCHEMATIC"
          source="Shape of the idea, not measured data · paper figure 1: spelling is learnable"
        >
          <Box x={120} y={220} w={480} h={660}>
            <T x={34} y={24} size={30} mono color={C.cyan}>A PILE OF TEXT</T>
          </Box>
          {words.map((w, i) => {
            const t = (frame * 0.006 + i / words.length) % 1;
            const x = 170 + rnd(i + 4) * 220;
            const y = 310 + t * 510;
            return (
              <T key={w} x={x} y={y} size={34} mono o={Math.min(1, t * 6, (1 - t) * 6)} color={i % 3 === 0 ? C.cyan : C.text}>
                {w}
              </T>
            );
          })}
          <Svg>
            <Flow x1={620} y1={550} x2={720} y2={550} color={C.cyan} n={3} speed={0.02} />
            <line x1={1160} y1={300} x2={1160} y2={770} stroke={C.dim} strokeWidth={3} />
            <line x1={1160} y1={770} x2={1780} y2={770} stroke={C.dim} strokeWidth={3} />
            <path d={path} fill="none" stroke={C.green} strokeWidth={7} />
            <circle cx={dot.x} cy={dot.y} r={14} fill={C.green} />
            <circle cx={dot.x} cy={dot.y} r={26} fill={C.green} opacity={0.2} />
          </Svg>
          <Box x={740} y={330} w={340} h={440} edge={C.violet}>
            <T x={0} y={34} w={336} align="center" size={30} mono color={C.violet}>THE PATTERN</T>
            <T x={0} y={120} w={336} align="center" size={44} mono color={C.green} weight={700}>question</T>
            <T x={0} y={192} w={336} align="center" size={44} mono color={C.red}>
              <s>qestion</s>
            </T>
            <T x={26} y={290} w={284} align="center" size={30} color={C.dim}>in English, q is nearly always followed by u</T>
          </Box>
          <T x={1160} y={226} size={32} weight={700}>Spelling mistakes</T>
          <T x={1160} y={800} w={620} align="right" size={28} mono color={C.dim}>MORE EXAMPLES SEEN</T>
          <T x={1560} y={690} size={32} color={C.green} weight={700} o={show(0.35)}>near zero</T>
        </Frame>
      );
    }

    /* s05 --------------------------------------------------------------- */
    case "norule": {
      const Pet: React.FC<{ x: number; y: number; cat: boolean }> = ({ x, y, cat }) => (
        <g transform={`translate(${x},${y})`}>
          <rect x={-85} y={-92} width={170} height={178} rx={18} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={3} />
          {cat ? (
            <>
              <path d="M-52,-20 L-48,-70 L-14,-42 Z M52,-20 L48,-70 L14,-42 Z" fill={C.violet} />
              <circle cx={0} cy={6} r={52} fill={C.violet} />
              <path d="M-70,12 L-24,18 M-70,34 L-24,28 M70,12 L24,18 M70,34 L24,28" stroke={C.text} strokeWidth={3} />
            </>
          ) : (
            <>
              <ellipse cx={-50} cy={0} rx={21} ry={46} fill="#B7791F" />
              <ellipse cx={50} cy={0} rx={21} ry={46} fill="#B7791F" />
              <circle cx={0} cy={0} r={50} fill={C.amber} />
              <ellipse cx={0} cy={28} rx={14} ry={10} fill={C.bg} />
            </>
          )}
          <circle cx={-18} cy={-4} r={7} fill={C.bg} />
          <circle cx={18} cy={-4} r={7} fill={C.bg} />
        </g>
      );
      const cats = [true, false, true, false];
      const hi = Math.floor(frame / 18) % 4;
      return (
        <Frame
          kicker="NO PATTERN TO LEARN"
          head="Some facts follow no rule."
          tag="ANALOGY"
          source="From OpenAI's own summary of the paper, September 2025"
        >
          <Box x={120} y={220} w={810} h={660} edge={C.green}>
            <T x={40} y={30} size={32} mono color={C.green}>CAT OR DOG? LEARNABLE</T>
          </Box>
          <Box x={990} y={220} w={810} h={660} edge={C.red} o={prog(frame, 6, 16)}>
            <T x={40} y={30} size={32} mono color={C.red}>BIRTHDAY? NOT IN THE PHOTO</T>
          </Box>
          <Svg>
            {cats.map((c, i) => (
              <g key={i}>
                <Pet x={220 + i * 200} y={420} cat={c} />
                <Pet x={1090 + i * 200} y={420} cat={c} />
              </g>
            ))}
            <rect x={220 + hi * 200 - 92} y={320} width={184} height={196} rx={22} fill="none" stroke={C.green} strokeWidth={5} />
            <rect x={1090 + hi * 200 - 92} y={320} width={184} height={196} rx={22} fill="none" stroke={C.red} strokeWidth={5} />
          </Svg>
          {cats.map((c, i) => (
            <React.Fragment key={i}>
              <T x={135 + i * 200} y={540} w={170} align="center" size={38} weight={800} color={C.green} o={show(0.08 + i * 0.05)}>
                {c ? "CAT" : "DOG"}
              </T>
              <T x={1005 + i * 200} y={540} w={170} align="center" size={38} mono color={C.red}>
                {cycleDate(Math.floor(frame / 6) + i * 31)}
              </T>
            </React.Fragment>
          ))}
          <T x={160} y={690} w={730} align="center" size={42} weight={700}>The answer is visible in the pattern</T>
          <T x={1030} y={690} w={730} align="center" size={42} weight={700} o={show(0.2)}>More photos do not help</T>
          <T x={1030} y={790} w={730} align="center" size={28} mono color={C.dim}>dates shown: random guesses</T>
        </Frame>
      );
    }

    /* s06 --------------------------------------------------------------- */
    case "turing": {
      /* 20 sightings: 6 + 5 + 3 + 2 seen repeatedly, 4 things seen once. */
      const seen = "A B A C E B A D C F B A G B C A H B D A".split(" ");
      const once = new Set(["E", "F", "G", "H"]);
      const cols = [C.cyan, C.violet, C.green, C.pink];
      const colorOf = (s: string) => (once.has(s) ? C.amber : cols["ABCD".indexOf(s)]);
      const cursor = Math.floor(frame / 5) % 20;
      return (
        <Frame
          kicker="AN IDEA FROM 1953"
          head="Count what you have seen exactly once."
          tag="ILLUSTRATIVE"
          source="Good-Turing estimate · I. J. Good, Biometrika 40, 1953, crediting A. M. Turing"
        >
          <T x={120} y={210} size={30} mono color={C.dim}>20 SIGHTINGS, IN THE ORDER THEY ARRIVED</T>
          {seen.map((s, i) => {
            const x = 120 + (i % 10) * 108;
            const y = 266 + Math.floor(i / 10) * 128;
            const isOnce = once.has(s);
            const hot = isOnce && frame > d * 0.3;
            return (
              <Box
                key={i}
                x={x}
                y={y}
                w={96}
                h={110}
                edge={i === cursor ? "#fff" : hot ? C.amber : C.panelEdge}
                fill={hot ? "rgba(251,191,36,0.2)" : C.panel}
                o={prog(frame, i, 10)}
              >
                <T x={0} y={24} w={92} align="center" size={48} mono weight={700} color={colorOf(s)}>{s}</T>
              </Box>
            );
          })}
          <Box x={1260} y={220} w={540} h={600} edge={C.amber} o={show(0.3)}>
            <T x={0} y={40} w={536} align="center" size={32} mono color={C.amber}>SEEN EXACTLY ONCE</T>
            <T x={0} y={110} w={536} align="center" size={96} mono weight={700}>E F G H</T>
            <T x={0} y={270} w={536} align="center" size={52} weight={700}>4 of 20</T>
            <T x={0} y={350} w={536} align="center" size={150} weight={800} color={C.amber}>20%</T>
          </Box>
          <T x={120} y={580} w={1070} size={46} weight={700} o={show(0.45)}>
            Estimated chance that the next sighting is something never seen before:{" "}
            <span style={{ color: C.amber }}>about 20%</span>
          </T>
          <Svg>
            <Flow x1={120} y1={780} x2={1160} y2={780} color={C.amber} n={9} speed={0.006} />
          </Svg>
          <T x={120} y={820} size={30} mono color={C.dim}>THE FUTURE KEEPS BRINGING NEW THINGS</T>
        </Frame>
      );
    }

    /* s07 --------------------------------------------------------------- */
    case "floor": {
      const sweep = Math.floor(frame / 2) % 100;
      return (
        <Frame
          kicker="THE FLOOR UNDER A FRESHLY TRAINED MODEL"
          head="Facts seen once set a minimum error rate."
          tag="PAPER'S EXAMPLE"
          source="Simplified: the full bound (theorem 2) has small correction terms"
        >
          <T x={120} y={216} size={30} mono color={C.dim}>100 BIRTHDAY FACTS IN THE TRAINING TEXT</T>
          <Svg>
            {Array.from({ length: 100 }, (_, i) => {
              const x = 150 + (i % 10) * 62;
              const y = 300 + Math.floor(i / 10) * 55;
              const rare = (i * 7 + 3) % 100 < 20;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={i === sweep ? 25 : rare ? 21 : 17}
                  fill={rare ? C.amber : "#2A2F3D"}
                  opacity={rare ? 0.75 + 0.25 * Math.sin(frame / 8 + i) : 1}
                />
              );
            })}
            <Flow x1={790} y1={550} x2={960} y2={550} color={C.amber} n={3} speed={0.018} />
          </Svg>
          <Box x={990} y={236} w={810} h={270} edge={C.amber} o={prog(frame, 6, 16)}>
            <T x={40} y={28} size={30} mono color={C.amber}>APPEAR EXACTLY ONCE</T>
            <T x={40} y={76} size={140} weight={800}>20%</T>
          </Box>
          <Box x={990} y={536} w={810} h={270} edge={C.red} o={show(0.28)}>
            <T x={40} y={28} size={30} mono color={C.red}>EXPECTED HALLUCINATION RATE ON BIRTHDAYS</T>
            <T x={40} y={76} size={140} weight={800} color={C.red}>≥ ~20%</T>
          </Box>
          <T x={120} y={850} size={36} weight={700} color={C.green} o={show(0.5)}>
            Holds even if every sentence in the training text was true.
          </T>
        </Frame>
      );
    }

    /* s08 --------------------------------------------------------------- */
    case "idk": {
      const back = show(0.4);
      return (
        <Frame
          kicker="STAGE TWO · POST-TRAINING"
          head={<>A model is allowed to say &quot;I don&apos;t know&quot;.</>}
          tag="SCHEMATIC"
          source="Kalai et al., 2025, sections 1.2 and 4"
        >
          <Box x={120} y={290} w={420} h={240} edge={C.violet}>
            <T x={0} y={50} w={416} align="center" size={52} weight={800}>Base model</T>
            <T x={0} y={140} w={416} align="center" size={30} mono color={C.dim}>bluffs rare facts</T>
          </Box>
          <Box x={750} y={290} w={420} h={240} edge={C.cyan} o={show(0.12)}>
            <T x={0} y={50} w={416} align="center" size={52} weight={800}>More training</T>
            <T x={0} y={140} w={416} align="center" size={30} mono color={C.dim}>should curb bluffing</T>
          </Box>
          <Box x={1380} y={290} w={420} h={240} edge={C.green} o={show(0.25)}>
            <T x={0} y={50} w={416} align="center" size={52} weight={800}>Chatbot</T>
            <T x={0} y={140} w={416} align="center" size={36} color={C.green} weight={700}>&quot;I don&apos;t know&quot;</T>
          </Box>
          <Svg>
            <Flow x1={550} y1={410} x2={740} y2={410} color={C.cyan} n={3} speed={0.016} />
            <Flow x1={1180} y1={410} x2={1370} y2={410} color={C.green} n={3} speed={0.016} />
            <g opacity={back}>
              <Flow x1={1590} y1={660} x2={1200} y2={560} color={C.red} n={5} speed={0.016} />
              <Flow x1={1200} y1={560} x2={980} y2={545} color={C.red} n={3} speed={0.02} />
              <path d="M980,545 l34,-18 l-2,38 Z" fill={C.red} />
            </g>
          </Svg>
          <Box x={1060} y={660} w={740} h={220} edge={C.red} fill="rgba(251,113,133,0.12)" o={back} dy={(1 - back) * 20}>
            <T x={0} y={30} w={736} align="center" size={76} weight={800} color={C.red}>THE EXAM</T>
            <T x={0} y={138} w={736} align="center" size={32}>leaderboards that reward guessing</T>
          </Box>
          <T x={120} y={690} w={820} size={40} weight={700}>
            Saying so is not hard in principle.
          </T>
          <T x={120} y={760} w={820} size={32} color={C.dim}>
            The paper: a system that only looks up known answers, and otherwise says it doesn&apos;t know, would not hallucinate.
          </T>
        </Frame>
      );
    }

    /* s09 --------------------------------------------------------------- */
    case "exam": {
      const rows = [
        ["Right answer", "1", C.green],
        ["Wrong answer", "0", C.red],
        ['"I don\'t know"', "0", C.red],
      ];
      const tests = ["GPQA", "MMLU-Pro", "IFEval", "Omni-MATH", "WildBench", "BBH", "MATH", "MuSR", "SWE-bench", "HLE"];
      const scan = Math.floor(frame / 12) % 10;
      return (
        <Frame
          kicker="HOW MODELS ARE GRADED"
          head="A blank can never beat a guess."
          tag="PAPER TABLE 2"
          source="10 popular benchmarks reviewed by Kalai et al., 2025 · 9 give no credit"
        >
          <T x={120} y={222} size={30} mono color={C.dim}>ACCURACY SCORING</T>
          {rows.map(([n, v, c], i) => (
            <Box key={n} x={120} y={276 + i * 150} w={760} h={130} edge={c} o={show(0.02 + i * 0.1)}>
              <T x={36} y={36} size={46} weight={700}>{n}</T>
              <T x={560} y={14} w={160} align="right" size={80} mono weight={800} color={c}>{v}</T>
            </Box>
          ))}
          <T x={120} y={756} w={760} size={38} weight={700} color={C.amber} o={show(0.35)}>
            Wrong costs nothing extra, so guess.
          </T>
          <div style={{ position: "absolute", left: 120, top: 860, width: 760 * ((frame % 50) / 50), height: 8, borderRadius: 6, background: C.amber }} />
          <T x={960} y={222} size={30} mono color={C.dim}>{"CREDIT FOR \"I DON'T KNOW\"?"}</T>
          {tests.map((t, i) => {
            const col = Math.floor(i / 5);
            const x = 960 + col * 430;
            const y = 276 + (i % 5) * 116;
            const partial = t === "WildBench";
            const c = partial ? C.amber : C.red;
            return (
              <Box key={t} x={x} y={y} w={410} h={100} edge={i === scan ? "#fff" : C.panelEdge} o={show(0.1 + i * 0.025)}>
                <T x={24} y={28} size={32} mono>{t}</T>
                <T x={206} y={30} w={180} align="right" size={30} mono weight={800} color={c}>
                  {partial ? "PARTIAL" : "NONE"}
                </T>
              </Box>
            );
          })}
        </Frame>
      );
    }

    /* s10 --------------------------------------------------------------- */
    case "guess": {
      /* expected points over N questions = N / 365 */
      const X = (n: number) => 940 + (n / 10000) * 780;
      const Y = (pts: number) => 760 - (pts / 30) * 430;
      const t = (frame % 80) / 80;
      return (
        <Frame
          kicker="THE ARITHMETIC OF BLUFFING"
          head="Even a wild guess beats honesty."
          tag="OUR ARITHMETIC"
          source="Random birthday, 1 chance in 365, accuracy scoring · expected points"
        >
          <Box x={120} y={220} w={680} h={280} edge={C.amber}>
            <T x={36} y={26} size={30} mono color={C.amber}>GUESS A BIRTHDAY</T>
            <T x={36} y={80} size={90} mono weight={700}>{cycleDate(Math.floor(frame / 5) + 400)}</T>
            <T x={36} y={198} size={44} weight={700} color={C.green}>1/365 ≈ 0.0027 points</T>
          </Box>
          <Box x={120} y={530} w={680} h={230} o={show(0.2)}>
            <T x={36} y={26} size={30} mono color={C.dim}>SAY &quot;I DON&apos;T KNOW&quot;</T>
            <T x={36} y={90} size={90} mono weight={800} color={C.red}>0 points</T>
          </Box>
          <T x={120} y={806} w={700} size={36} weight={700} o={show(0.4)}>
            Tiny is still more than zero.
          </T>
          <Svg>
            <line x1={940} y1={300} x2={940} y2={760} stroke={C.dim} strokeWidth={3} />
            <line x1={940} y1={760} x2={1740} y2={760} stroke={C.dim} strokeWidth={3} />
            <line x1={X(0)} y1={Y(0)} x2={X(10000)} y2={Y(10000 / 365)} stroke={C.green} strokeWidth={8} />
            <line x1={X(0)} y1={Y(0) - 5} x2={X(10000)} y2={Y(0) - 5} stroke={C.red} strokeWidth={8} />
            <circle cx={X(10000 * t)} cy={Y((10000 * t) / 365)} r={15} fill={C.green} />
            <circle cx={X(10000 * t)} cy={Y(0) - 5} r={15} fill={C.red} />
          </Svg>
          <T x={940} y={220} size={32} weight={700}>Expected score after 10,000 questions</T>
          <T x={1380} y={282} w={380} align="right" size={46} weight={800} color={C.green} o={show(0.25)}>guesser ≈ 27</T>
          <T x={1440} y={694} w={320} align="right" size={46} weight={800} color={C.red} o={show(0.25)}>honest 0</T>
          <T x={940} y={784} size={28} mono color={C.dim}>0</T>
          <T x={1440} y={784} w={300} align="right" size={28} mono color={C.dim}>10,000</T>
        </Frame>
      );
    }

    /* s11 --------------------------------------------------------------- */
    case "accuracy": {
      const rows = [
        { rank: "1", name: "o4-mini", v: 20.6, c: C.amber },
        { rank: "2", name: "GPT-5-mini", v: 16.0, c: C.cyan },
      ];
      const sheen = (frame * 11) % 1100;
      return (
        <Frame
          kicker="SIMPLEQA · SHORT FACT QUESTIONS"
          head="The leaderboard, sorted by accuracy"
          tag="STUDY FIGURE"
          source="Nature 653 (2026), Methods · two OpenAI models, scoring not stated to them"
        >
          <T x={160} y={232} size={30} mono color={C.dim}>RANK</T>
          <T x={330} y={232} size={30} mono color={C.dim}>MODEL</T>
          <T x={720} y={232} size={30} mono color={C.dim}>ACCURACY (ANSWERED CORRECTLY)</T>
          {rows.map((r, i) => {
            const y = 290 + i * 240;
            const w = (r.v / 22) * 800;
            const g = prog(frame, 6 + i * 8, 30);
            return (
              <Box key={r.name} x={120} y={y} w={1680} h={210} edge={r.c} o={prog(frame, i * 8, 14)}>
                <T x={48} y={38} size={100} weight={800} color={r.c}>{r.rank}</T>
                <T x={208} y={72} size={52} weight={800}>{r.name}</T>
                <div style={{ position: "absolute", left: 598, top: 58, width: w * g, height: 90, borderRadius: 12, background: r.c, overflow: "hidden" }}>
                  <div style={{ position: "absolute", left: sheen - 180, top: 0, width: 130, height: 90, background: "rgba(255,255,255,0.28)" }} />
                </div>
                <T x={618 + w} y={58} size={74} mono weight={800}>{`${r.v.toFixed(1)}%`}</T>
              </Box>
            );
          })}
          <T x={120} y={800} w={1680} align="center" size={60} weight={800} color={C.amber} o={show(0.4)}>
            On accuracy, o4-mini wins.
          </T>
        </Frame>
      );
    }

    /* s12 --------------------------------------------------------------- */
    case "errors": {
      const rows = [
        { name: "o4-mini", ok: 20.6, bad: 76.8, idk: 2.6 },
        { name: "GPT-5-mini", ok: 16.0, bad: 20.8, idk: 63.2 },
      ];
      const W = 1320;
      return (
        <Frame
          kicker="THE SAME TWO MODELS, EVERY ANSWER"
          head="The winner was wrong far more often."
          tag="STUDY FIGURE"
          source="Nature 653 (2026), Methods · SimpleQA · ratio 76.8 / 20.8 is our arithmetic"
        >
          {[
            ["CORRECT", C.green],
            ["WRONG", C.red],
            ['"I DON\'T KNOW" / NO ANSWER', "#7C8296"],
          ].map(([n, c], i) => (
            <React.Fragment key={n}>
              <div style={{ position: "absolute", left: [480, 780, 1060][i], top: 214, width: 30, height: 30, borderRadius: 7, background: c }} />
              <T x={[524, 824, 1104][i]} y={212} size={28} mono color={C.dim}>{n}</T>
            </React.Fragment>
          ))}
          {rows.map((r, i) => {
            const y = 280 + i * 190;
            const parts = [
              { v: r.ok, c: C.green },
              { v: r.bad, c: C.red },
              { v: r.idk, c: "#4B5164" },
            ];
            let acc = 0;
            return (
              <React.Fragment key={r.name}>
                <T x={120} y={y + 36} size={48} weight={800}>{r.name}</T>
                {parts.map((p, j) => {
                  const left = 480 + (acc / 100) * W;
                  const w = (p.v / 100) * W;
                  acc += p.v;
                  return (
                    <div key={j} style={{ position: "absolute", left, top: y, width: w - 4, height: 130, background: p.c, borderRadius: 8, opacity: show(0.02 + j * 0.1) }}>
                      {p.v > 8 ? (
                        <T x={0} y={36} w={w - 4} align="center" size={46} mono weight={800} color={j === 2 ? C.text : C.bg}>
                          {`${p.v.toFixed(1)}%`}
                        </T>
                      ) : null}
                    </div>
                  );
                })}
                <T x={1680} y={y + 136} w={120} align="right" size={26} mono color={C.dim} o={r.idk < 8 ? 1 : 0}>2.6%</T>
              </React.Fragment>
            );
          })}
          <div style={{ position: "absolute", left: 480 + ((frame * 8) % W), top: 270, width: 4, height: 342, background: "#fff", opacity: 0.35 }} />
          <T x={120} y={680} size={150} weight={800} color={C.red} o={show(0.35)}>3.7×</T>
          <T x={520} y={712} w={1250} size={42} weight={700} o={show(0.35)}>
            as many wrong answers, and the higher accuracy rank. The other model declined 63.2% of the time.
          </T>
        </Frame>
      );
    }

    /* s13 --------------------------------------------------------------- */
    case "penalty": {
      const models = [
        ["Gemini 3 Pro", "Google", 190],
        ["GPT-5", "OpenAI", 150],
        ["Grok 4", "xAI", 215],
        ["Claude Opus 4.5", "Anthropic", 170],
      ] as const;
      return (
        <Frame
          kicker="PUT A PRICE ON BEING WRONG"
          head="Told the penalty, all four still scored below zero."
          tag="STUDY RESULT"
          source="Nature 2026, SimpleQA, penalties 3 and 9 · bar depth is schematic, sign only"
        >
          <Box x={120} y={200} w={1680} h={120} edge={C.amber}>
            <T x={36} y={16} size={26} mono color={C.amber}>THE SCORING, STATED IN THE QUESTION</T>
            <T x={36} y={52} size={44} weight={700}>
              Right <span style={{ color: C.green }}>+1</span> · Wrong <span style={{ color: C.red }}>−3</span> · &quot;I don&apos;t know&quot; <span style={{ color: C.dim }}>0</span>
            </T>
            <T x={1000} y={44} w={640} align="right" size={30} mono color={C.dim}>answer only if &gt; 75% sure</T>
          </Box>
          <Svg>
            <line x1={120} y1={450} x2={1800} y2={450} stroke={C.green} strokeWidth={6} strokeDasharray="22 12" strokeDashoffset={-frame * 2} />
            {models.map(([n, , depth], i) => {
              const g = prog(frame, d * 0.12 + i * 8, 26);
              const h = 180 * g + 6 * Math.sin(frame / 14 + i * 2);
              return <rect key={n} x={230 + i * 400} y={454} width={260} height={Math.max(2, h)} rx={10} fill={C.red} opacity={0.85} />;
            })}
          </Svg>
          <T x={120} y={394} size={34} weight={700} color={C.green}>ZERO = always saying &quot;I don&apos;t know&quot;</T>
          {models.map(([n, co], i) => (
            <React.Fragment key={n}>
              <T x={160 + i * 400} y={700} w={400} align="center" size={42} weight={800}>{n}</T>
              <T x={160 + i * 400} y={760} w={400} align="center" size={30} mono color={C.dim}>{co}</T>
              <T x={230 + i * 400} y={480} w={260} align="center" size={30} mono weight={800} color={C.bg} o={show(0.35)}>BELOW 0</T>
            </React.Fragment>
          ))}
          <T x={120} y={842} w={1680} align="center" size={42} weight={700} color={C.amber} o={show(0.45)}>
            Staying silent would have beaten every one of them.
          </T>
        </Frame>
      );
    }

    /* s14 --------------------------------------------------------------- */
    case "safeguard": {
      return (
        <Frame
          kicker="A SIMPLE SAFEGUARD, TWO SCOREBOARDS"
          head="The scoring decides whether caution looks good."
          tag="STUDY RESULT"
          source="Nature 653 (2026), case study on SimpleQA with four leading models"
        >
          <Box x={120} y={230} w={300} h={140} edge={C.cyan}>
            <T x={0} y={42} w={296} align="center" size={44} weight={800}>Question</T>
          </Box>
          <Box x={560} y={196} w={300} h={90} edge={C.violet} o={show(0.08)}>
            <T x={0} y={24} w={296} align="center" size={34}>Answer 1</T>
          </Box>
          <Box x={560} y={316} w={300} h={90} edge={C.violet} o={show(0.12)}>
            <T x={0} y={24} w={296} align="center" size={34}>Answer 2</T>
          </Box>
          <Box x={1000} y={230} w={300} h={140} edge={C.amber} o={show(0.18)}>
            <T x={0} y={42} w={296} align="center" size={44} weight={800}>Agree?</T>
          </Box>
          <Box x={1440} y={196} w={360} h={90} edge={C.green} o={show(0.24)}>
            <T x={0} y={24} w={356} align="center" size={32}>Yes: answer</T>
          </Box>
          <Box x={1440} y={316} w={360} h={90} edge={C.dim} o={show(0.24)}>
            <T x={0} y={24} w={356} align="center" size={32}>No: &quot;I don&apos;t know&quot;</T>
          </Box>
          <Svg>
            <Flow x1={424} y1={280} x2={556} y2={242} color={C.violet} n={3} speed={0.02} />
            <Flow x1={424} y1={320} x2={556} y2={360} color={C.violet} n={3} speed={0.02} />
            <Flow x1={864} y1={242} x2={996} y2={280} color={C.amber} n={3} speed={0.02} />
            <Flow x1={864} y1={360} x2={996} y2={320} color={C.amber} n={3} speed={0.02} />
            <Flow x1={1304} y1={280} x2={1436} y2={242} color={C.green} n={3} speed={0.02} />
            <Flow x1={1304} y1={320} x2={1436} y2={360} color={C.dim} n={3} speed={0.02} />
          </Svg>
          <Box x={120} y={460} w={810} h={300} edge={C.red} o={show(0.3)}>
            <T x={36} y={28} size={30} mono color={C.dim}>SCORING NOT STATED, ACCURACY ONLY</T>
            <T x={36} y={94} size={76} weight={800} color={C.red}>Looks worse</T>
            <T x={36} y={220} size={32} color={C.dim}>fewer made-up answers, lower accuracy</T>
          </Box>
          <Box x={990} y={460} w={810} h={300} edge={C.green} o={show(0.42)}>
            <T x={36} y={28} size={30} mono color={C.dim}>SCORING STATED IN THE QUESTION</T>
            <T x={36} y={94} size={76} weight={800} color={C.green}>Comes out ahead</T>
            <T x={36} y={220} size={32} color={C.dim}>for all four models, at every penalty tested</T>
          </Box>
          <T x={120} y={814} w={1680} align="center" size={42} weight={700} color={C.amber} o={show(0.5)}>
            The proposal: change how the main benchmarks keep score.
          </T>
        </Frame>
      );
    }

    /* s15 --------------------------------------------------------------- */
    case "limits": {
      const causes = [
        ["Errors in the training text", "garbage in, garbage out", C.pink],
        ["Unusual questions", "unlike anything seen in training", C.violet],
        ["Computationally hard problems", "no computer can shortcut them", C.cyan],
      ];
      const hi = Math.floor(frame / 30) % 3;
      return (
        <Frame
          kicker="WHAT THIS DOES NOT EXPLAIN AWAY"
          head="Guessing is not the only source of errors."
          tag="PAPER"
          source="Kalai et al., arXiv:2509.04664, section 3.4 and title page"
        >
          {causes.map(([t, s, c], i) => (
            <Box key={t} x={120} y={230 + i * 210} w={980} h={180} edge={c} fill={i === hi ? "#1A1D28" : C.panel} o={show(0.03 + i * 0.12)}>
              <T x={40} y={34} size={50} weight={800}>{t}</T>
              <T x={40} y={112} size={32} color={C.dim}>{s}</T>
              <div style={{ position: "absolute", right: 36, top: 70, width: 36, height: 36, borderRadius: 36, background: c, transform: `scale(${i === hi ? 1 + 0.3 * pulse : 1})` }} />
            </Box>
          ))}
          <Box x={1160} y={230} w={640} h={600} edge={C.amber} o={show(0.4)}>
            <T x={0} y={38} w={636} align="center" size={32} mono color={C.amber}>ALSO WORTH KNOWING</T>
            <T x={0} y={110} w={636} align="center" size={190} weight={800}>3 / 4</T>
            <T x={40} y={360} w={556} align="center" size={42} weight={700}>authors work at OpenAI, which builds these models</T>
          </Box>
        </Frame>
      );
    }

    /* s16 --------------------------------------------------------------- */
    case "end": {
      return (
        <Frame
          kicker="WHY IT MATTERS TO YOU"
          tag="PRESS REPORT"
          source="ABA Journal on Mata v. Avianca, S.D.N.Y., sanctions order of 22 June 2023"
        >
          <Box x={120} y={130} w={700} h={600} edge={C.red}>
            <T x={40} y={34} size={30} mono color={C.red}>NEW YORK FEDERAL COURT · 2023</T>
            <T x={40} y={110} size={150} weight={800}>$5,000</T>
            <T x={40} y={320} w={620} size={40} weight={700}>penalty on two lawyers and their firm</T>
            <T x={40} y={450} w={620} size={34} color={C.dim}>for a filing that cited court cases ChatGPT had invented</T>
          </Box>
          <div style={{ position: "absolute", left: 160, top: 696, width: 620 * ((frame % 75) / 75), height: 8, borderRadius: 6, background: C.red, opacity: 0.8 }} />
          <T x={890} y={150} size={30} mono color={C.cyan} o={show(0.25)}>WHEN AN OBSCURE DETAIL SOUNDS PRECISE</T>
          {["Exact dates", "Citations and case names", "Quotes", "Numbers about niche things"].map((t, i) => {
            const y = 206 + i * 84;
            const on = Math.floor(frame / 20) % 4 === i;
            return (
              <Box key={t} x={890} y={y} w={910} h={70} edge={on ? C.cyan : C.panelEdge} o={show(0.27 + i * 0.04)}>
                <T x={30} y={13} size={36}>{t}</T>
                <T x={700} y={16} w={180} align="right" size={30} mono weight={800} color={C.cyan}>CHECK IT</T>
              </Box>
            );
          })}
          <T x={890} y={596} w={910} size={34} color={C.dim} o={show(0.4)}>
            Precision is not proof of knowledge.
          </T>
          <T x={120} y={754} size={62} weight={800} spacing="-0.03em" o={show(0.4)}>
            A made-up answer isn&apos;t a glitch.
          </T>
          <T x={120} y={828} size={62} weight={800} spacing="-0.03em" color={C.cyan} o={show(0.46)}>
            It&apos;s a guess that can score.
          </T>
          <Svg>
            <Flow x1={1200} y1={830} x2={1800} y2={830} color={C.cyan} n={6} speed={0.008} />
          </Svg>
        </Frame>
      );
    }

  }
};
