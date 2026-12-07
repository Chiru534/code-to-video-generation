import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground } from "../../kit/film";
import { prog, rnd } from "../../kit/core";

/* Why AI gets math wrong: it is not running a calculator.
 *
 * Every number on screen carries its claim label next to it:
 *   STUDY FIGURE    a paper (Singh & Strouse 2024, Dziri et al. 2023,
 *                   Nikankin et al. 2024, Gao et al. 2022, Lindsey et al. 2025)
 *   OFFICIAL        a graded competition result (Google DeepMind, July 2025)
 *   VENDOR CODE     OpenAI's public tiktoken source
 *   OUR ARITHMETIC  sums and products we computed
 *   ILLUSTRATIVE    a drawing that is not a measurement
 *   SCHEMATIC       a simplified picture of a published diagram
 *
 * Text sizes: nothing under 26px. The bottom 140px belong to the rail. */

type Kind =
  | "hook"
  | "olympiad"
  | "tokens"
  | "align"
  | "study"
  | "trace"
  | "paths"
  | "explain"
  | "bag"
  | "multiply"
  | "steps"
  | "tool"
  | "pal"
  | "verify"
  | "end";

const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 28 }) => {
  const { frame, d } = useT();
  const p = frame / d;
  const zoom = 1.0 + p * 0.03;
  const driftY = (p - 0.5) * -16;
  const driftX = Math.sin(p * Math.PI * 2) * 9;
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
    <div style={{ fontFamily: F.mono, fontSize: 28, letterSpacing: "0.3em", color: C.dim, whiteSpace: "nowrap", opacity: prog(frame, 0, 12) }}>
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
        opacity: prog(frame, at, 14),
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const Fade: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; dist?: number }> = ({
  at,
  children,
  style,
  dist = 18,
}) => {
  const { frame } = useT();
  const q = prog(frame, at, 16);
  return <div style={{ opacity: q, transform: `translateY(${(1 - q) * dist}px)`, ...style }}>{children}</div>;
};

const Panel: React.FC<{
  children: React.ReactNode;
  width: number;
  color?: string;
  pad?: string;
  style?: React.CSSProperties;
}> = ({ children, width, color = C.panelEdge, pad = "24px 30px", style }) => (
  <div style={{ width, padding: pad, borderRadius: 20, background: C.panel, border: `2px solid ${color}`, boxSizing: "border-box", ...style }}>
    {children}
  </div>
);

const mono = (size: number, color: string = C.text, weight = 400): React.CSSProperties => ({
  fontFamily: F.mono,
  fontSize: size,
  color,
  fontWeight: weight,
  whiteSpace: "nowrap",
});

const sans = (size: number, color: string = C.text, weight = 800): React.CSSProperties => ({
  fontFamily: F.sans,
  fontSize: size,
  color,
  fontWeight: weight,
  letterSpacing: "-0.02em",
  lineHeight: 1.12,
});

const T: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  opacity?: number;
}> = ({ x, y, children, size = 28, color = C.dim, anchor = "middle", weight = 400, opacity = 1 }) => (
  <text x={x} y={y} textAnchor={anchor} fill={color} fontFamily={F.mono} fontSize={size} fontWeight={weight} opacity={opacity}>
    {children}
  </text>
);

/** Dots travelling along a polyline, forever. */
const Flow: React.FC<{ pts: [number, number][]; color: string; n?: number; speed?: number; r?: number; opacity?: number }> = ({
  pts,
  color,
  n = 3,
  speed = 0.014,
  r = 7,
  opacity = 1,
}) => {
  const { frame } = useT();
  const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  return (
    <g opacity={opacity}>
      <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={3} opacity={0.35} />
      {Array.from({ length: n }, (_, k) => {
        let dist = ((frame * speed + k / n) % 1) * total;
        let i = 0;
        while (i < lens.length - 1 && dist > lens[i]) {
          dist -= lens[i];
          i++;
        }
        const u = lens[i] ? dist / lens[i] : 0;
        const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u;
        const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u;
        return <circle key={k} cx={x} cy={y} r={r} fill={color} />;
      })}
    </g>
  );
};

/** A box of text inside an SVG. */
const Node: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  top: string;
  bottom?: string;
  topSize?: number;
  opacity?: number;
}> = ({ x, y, w, h, color, top, bottom, topSize = 34, opacity = 1 }) => (
  <g opacity={opacity}>
    <rect x={x} y={y} width={w} height={h} rx={14} fill="#0E1017" stroke={color} strokeWidth={3} />
    <T x={x + w / 2} y={bottom ? y + h / 2 - 4 : y + h / 2 + topSize * 0.35} size={topSize} color={C.text} weight={700}>
      {top}
    </T>
    {bottom ? (
      <T x={x + w / 2} y={y + h / 2 + 36} size={26} color={color}>
        {bottom}
      </T>
    ) : null}
  </g>
);

/* A row of digit tiles, grouped into coloured chunks. */
const Chunk: React.FC<{ text: string; color: string; w?: number; size?: number; lift?: number }> = ({
  text,
  color,
  w = 76,
  size = 64,
  lift = 0,
}) => (
  <div
    style={{
      display: "flex",
      border: `3px solid ${color}`,
      borderRadius: 14,
      background: `${color}1F`,
      padding: "6px 4px",
      transform: `translateY(${lift}px)`,
    }}
  >
    {text.split("").map((ch, i) => (
      <div key={i} style={{ ...mono(size, C.text, 700), width: w, textAlign: "center" }}>
        {ch}
      </div>
    ))}
  </div>
);

/* ------------------------------------------------------------------ scene -- */

export const AiMathScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const { frame, d } = useT();

  switch (kind) {
    /* s01 — belief and break: the chip multiplies all day, not your sum. */
    case "hook": {
      const cands: [string, number][] = [
        ["95", 0.9],
        ["85", 0.06],
        ["96", 0.03],
        ["105", 0.01],
      ];
      const cols = 14;
      const rows = 8;
      const sweep = frame * 0.28;
      return (
        <Wrap gap={30}>
          <div style={{ textAlign: "center" }}>
            <div style={sans(80)}>AI isn't bad at math.</div>
            <div style={sans(80, C.cyan)}>It just isn't using a calculator.</div>
          </div>
          <div style={{ display: "flex", gap: 40, alignItems: "stretch" }}>
            <Panel width={800} color={C.cyan}>
              <div style={mono(28, C.cyan)}>WHAT YOU SEE</div>
              <div style={{ ...mono(66, C.text, 700), marginTop: 16 }}>
                36 + 59 = <span style={{ color: C.cyan }}>{frame % 60 < 8 ? "▍" : "95"}</span>
              </div>
              <div style={{ ...mono(26, C.dim), marginTop: 22 }}>NEXT-TEXT GUESSES</div>
              {cands.map(([t, p], i) => (
                <div key={t} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 10 }}>
                  <div style={{ ...mono(30), width: 70, textAlign: "right" }}>{t}</div>
                  <div style={{ width: 520, height: 24, background: "#0B0D14", borderRadius: 6, overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${(p + (i ? 0.015 : 0.03) * Math.sin(frame * 0.12 + i)) * 100}%`,
                        height: 24,
                        background: i === 0 ? C.cyan : C.faint,
                      }}
                    />
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 18 }}>
                <Tag text="ILLUSTRATIVE ODDS" color={C.dim} />
              </div>
            </Panel>
            <Panel width={800} color={C.violet}>
              <div style={mono(28, C.violet)}>WHAT THE CHIP IS MULTIPLYING</div>
              <svg width={736} height={290} viewBox="0 0 736 290" style={{ marginTop: 16 }}>
                {Array.from({ length: cols * rows }, (_, i) => {
                  const c = i % cols;
                  const r = Math.floor(i / cols);
                  const hot = Math.max(0, 1 - Math.abs(((c + r * 0.6 - sweep) % 12 + 12) % 12 - 2) / 2);
                  const v = (rnd(i * 3.1) * 1.8 - 0.9).toFixed(1).replace("-0.0", "0.0");
                  return (
                    <g key={i}>
                      <rect x={c * 52.6} y={r * 36} width={48} height={32} rx={5} fill={C.violet} opacity={0.12 + 0.6 * hot} />
                      <T x={c * 52.6 + 24} y={r * 36 + 25} size={26} color={C.text} opacity={0.45 + 0.55 * hot}>
                        {v.replace("0.", ".")}
                      </T>
                    </g>
                  );
                })}
              </svg>
              <div style={{ ...mono(28, C.text), marginTop: 10 }}>THE NETWORK'S WEIGHTS. NOT 36 AND 59.</div>
              <div style={{ marginTop: 14 }}>
                <Tag text="SCHEMATIC · NO ADDER FOR YOUR SUM" color={C.dim} />
              </div>
            </Panel>
          </div>
        </Wrap>
      );
    }

    /* s02 — today's models are strong. */
    case "olympiad": {
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.12);
      return (
        <Wrap gap={30}>
          <Kick text="FIRST, BE FAIR TO IT" />
          <div style={sans(62)}>International Mathematical Olympiad, July 2025</div>
          <div style={{ display: "flex", gap: 22 }}>
            {[1, 2, 3, 4, 5, 6].map((n) => {
              const on = n <= 5;
              const q = prog(frame, 8 + n * 6, 14);
              const glow = on ? Math.max(0, 1 - Math.abs(((frame / 9) % 8) - n)) : 0;
              return (
                <div
                  key={n}
                  style={{
                    width: 230,
                    height: 150,
                    borderRadius: 18,
                    border: `3px solid ${on ? C.green : C.faint}`,
                    background: on ? `rgba(52,211,153,${0.1 + 0.2 * glow})` : "rgba(255,255,255,0.02)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: q,
                  }}
                >
                  <div style={mono(30, C.dim)}>PROBLEM {n}</div>
                  <div style={mono(40, on ? C.green : C.dim, 700)}>{on ? "SOLVED" : "—"}</div>
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
            <div style={{ ...mono(150, C.green, 700), lineHeight: 1 }}>35 / 42</div>
            <Fade at={20}>
              <div style={sans(40)}>Gold-medal score</div>
              <div style={{ ...mono(28, C.dim), margin: "8px 0 12px" }}>Gemini with Deep Think</div>
              <Tag text="GRADED BY IMO COORDINATORS · GOOGLE DEEPMIND" color={C.green} />
            </Fade>
          </div>
          <Fade at={d * 0.34}>
            <Panel width={1300} color={C.amber} pad="22px 30px" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={mono(56, C.text, 700)}>4817 × 6253 =</div>
              <div style={{ ...mono(56, C.amber, 700), opacity: 0.4 + 0.6 * pulse }}>? ? ?</div>
              <div style={{ ...mono(28, C.dim), whiteSpace: "normal", width: 420 }}>So why can it still slip here?</div>
            </Panel>
          </Fade>
        </Wrap>
      );
    }

    /* s03 — digits are cut into chunks of up to three, from the left. */
    case "tokens": {
      const cur = (frame % 90) / 90;
      const cuts = prog(frame, d * 0.22, 22);
      const gap = 6 + 70 * cuts;
      const active = Math.floor(frame / 26) % 3;
      const chunks: [string, string][] = [
        ["123", C.cyan],
        ["456", C.violet],
        ["7", C.amber],
      ];
      return (
        <Wrap gap={34}>
          <Kick text="WHAT THE MODEL ACTUALLY READS" />
          <div style={mono(44, C.dim)}>
            you type <span style={{ color: C.text }}>1234567</span>
          </div>
          <div style={{ position: "relative", display: "flex", gap, alignItems: "flex-start" }}>
            {chunks.map(([t, col], i) => (
              <div key={t} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <Chunk text={t} color={cuts > 0.05 ? col : C.faint} w={130} size={120} lift={active === i ? -10 : 0} />
                <div style={{ ...mono(32, col, 700), opacity: cuts }}>TOKEN {i + 1}</div>
              </div>
            ))}
            <div style={{ position: "absolute", top: -14, bottom: 46, left: `${cur * 100}%`, width: 5, background: C.text, opacity: 0.55 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, ...mono(36, C.text) }}>
            <span>CUT FROM THE LEFT</span>
            <svg width={420} height={30}>
              <Flow pts={[[0, 15], [420, 15]]} color={C.cyan} n={4} speed={0.012} />
            </svg>
            <span>3 · 3 · 1</span>
          </div>
          <Panel width={1160} pad="20px 30px" style={{ textAlign: "center" }}>
            <div style={mono(38, C.green, 700)}>digit rule:&nbsp; \p&#123;N&#125;&#123;1,3&#125;</div>
            <div style={{ ...mono(28, C.dim), marginTop: 8 }}>"up to three digits at a time"</div>
          </Panel>
          <Tag text="VENDOR CODE · OPENAI tiktoken, o200k_base (GPT-4o)" color={C.green} at={10} />
        </Wrap>
      );
    }

    /* s04 — chunk borders do not respect place value. */
    case "align": {
      const W = 1500;
      const cw = 110;
      const right = 1360;
      const xOf = (place: number) => right - (place + 1) * cw; // place 0 = ones
      const top = "486152937";
      const bot = "3790206";
      const sweepPlace = Math.floor(frame / 12) % 9;
      const boxes = (num: string, y: number, color: string) => {
        const out: React.ReactNode[] = [];
        for (let i = 0; i < num.length; i += 3) {
          const len = Math.min(3, num.length - i);
          const hiPlace = num.length - 1 - i;
          out.push(
            <rect key={i} x={xOf(hiPlace) + 6} y={y} width={len * cw - 12} height={118} rx={16} fill={`${color}1F`} stroke={color} strokeWidth={4} />,
          );
        }
        return out;
      };
      const digits = (num: string, y: number) =>
        num.split("").map((ch, i) => (
          <T key={i} x={xOf(num.length - 1 - i) + cw / 2} y={y} size={76} color={C.text} weight={700}>
            {ch}
          </T>
        ));
      const show = prog(frame, d * 0.2, 20);
      return (
        <Wrap gap={24}>
          <Kick text="BUT ADDITION RUNS FROM THE RIGHT" />
          <svg width={W} height={500} viewBox={`0 0 ${W} 500`}>
            <rect x={xOf(sweepPlace) + 4} y={8} width={cw - 8} height={452} rx={14} fill={C.text} opacity={0.1} />
            {boxes(top, 40, C.cyan)}
            {digits(top, 126)}
            {boxes(bot, 188, C.violet)}
            {digits(bot, 274)}
            <T x={150} y={274} size={76} color={C.dim}>+</T>
            <line x1={120} x2={right} y1={336} y2={336} stroke={C.dim} strokeWidth={4} />
            {digits("489943143", 428)}
            {/* the top number's chunk borders, carried down */}
            <g opacity={show}>
              {[3, 6].map((p) => (
                <line key={p} x1={right - p * cw} x2={right - p * cw} y1={24} y2={320} stroke={C.cyan} strokeWidth={4} strokeDasharray="12 10" strokeDashoffset={-frame * 1.2} />
              ))}
              {[1, 4].map((p) => (
                <line key={p} x1={right - p * cw} x2={right - p * cw} y1={176} y2={330} stroke={C.red} strokeWidth={6} />
              ))}
            </g>
            <T x={150} y={478} size={28} color={C.dim}>PLACE VALUE ◄</T>
          </svg>
          <Fade at={d * 0.3}>
            <div style={{ display: "flex", gap: 40, ...mono(34) }}>
              <span style={{ color: C.cyan }}>top: 486 | 152 | 937</span>
              <span style={{ color: C.violet }}>bottom: 379 | 020 | 6</span>
              <span style={{ color: C.red }}>borders miss</span>
            </div>
          </Fade>
          <div style={{ display: "flex", gap: 20 }}>
            <Tag text="LEFT-TO-RIGHT 3-DIGIT CHUNKS" color={C.dim} />
            <Tag text="SUM: OUR ARITHMETIC" />
          </div>
        </Wrap>
      );
    }

    /* s05 — the measured cost. */
    case "study": {
      const row = (title: string, text: string, toks: string[], pct: number, color: string, at: number) => {
        const q = prog(frame, at, 20);
        const hi = Math.floor(frame / 10) % toks.length;
        return (
          <Panel width={1600} color={color} pad="22px 32px" style={{ opacity: q }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={mono(28, color)}>{title}</div>
                <div style={{ ...mono(46, C.text, 700), marginTop: 8 }}>{text}</div>
                <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                  {toks.map((t, i) => (
                    <div key={i} style={{ ...mono(28), border: `2px solid ${color}`, borderRadius: 8, padding: "3px 10px", background: i === hi ? `${color}55` : `${color}14` }}>
                      {t}
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ ...mono(110, color, 700) }}>{pct.toFixed(1)}%</div>
            </div>
            <div style={{ height: 22, background: "#0B0D14", borderRadius: 8, marginTop: 16, overflow: "hidden", position: "relative" }}>
              <div style={{ width: `${pct * prog(frame, at, 30)}%`, height: 22, background: color }} />
              <div style={{ position: "absolute", top: 0, height: 22, width: 90, left: ((frame * 9) % 1700) - 100, background: "rgba(255,255,255,0.35)" }} />
            </div>
          </Panel>
        );
      };
      return (
        <Wrap gap={26}>
          <Kick text="SAME SUMS, DIFFERENT CUTS" />
          <div style={sans(52)}>Adding 7 to 9 digit numbers, GPT-3.5, share correct</div>
          {row("WRITTEN NORMALLY", "3790206+6739555=", ["379", "020", "6", "+", "673", "955", "5", "="], 75.6, C.red, 6)}
          {row("WITH COMMAS", "3,790,206+6,739,555=", ["3", ",", "790", ",", "206", "+", "6", ",", "739", ",", "555", "="], 97.8, C.green, d * 0.3)}
          <Tag text="STUDY FIGURE · SINGH & STROUSE 2024 · 8 WORKED EXAMPLES IN THE PROMPT" at={10} />
        </Wrap>
      );
    }

    /* s06 — origin: who looked inside, and when. */
    case "trace": {
      const layers = [5, 8, 8, 8, 3];
      const X = (l: number) => 60 + l * 210;
      const Y = (l: number, i: number) => 270 + (i - (layers[l] - 1) / 2) * 60;
      const wave = (frame / 16) % 6;
      const lit = (l: number, i: number) => rnd(l * 17 + i * 5.3) > 0.55;
      return (
        <Wrap gap={26}>
          <Kick text="SOMEONE LOOKED INSIDE" />
          <div style={{ display: "flex", gap: 44, alignItems: "stretch" }}>
            <Panel width={600} color={C.violet}>
              <div style={mono(30, C.violet)}>MARCH 2025 · ANTHROPIC</div>
              <div style={{ ...sans(44), marginTop: 18 }}>On the Biology of a Large Language Model</div>
              <div style={{ ...mono(28, C.dim), marginTop: 22 }}>Lindsey et al.</div>
              <div style={{ ...mono(28, C.dim), marginTop: 26 }}>MODEL STUDIED</div>
              <div style={{ ...mono(40, C.text, 700), marginTop: 6 }}>Claude 3.5 Haiku</div>
              <div style={{ ...mono(28, C.dim), marginTop: 26 }}>PROMPT</div>
              <div style={{ ...mono(46, C.cyan, 700), marginTop: 6 }}>calc: 36+59=</div>
            </Panel>
            <Panel width={1040} color={C.cyan}>
              <div style={mono(28, C.cyan)}>FOLLOW WHICH FEATURES SWITCH ON</div>
              <svg width={960} height={500} viewBox="0 0 960 540" style={{ marginTop: 14 }}>
                {layers.slice(0, -1).map((n, l) =>
                  Array.from({ length: n }, (_, i) =>
                    Array.from({ length: layers[l + 1] }, (_, j) => {
                      const on = lit(l, i) && lit(l + 1, j);
                      const near = Math.max(0, 1 - Math.abs(wave - l - 0.5));
                      return (
                        <line
                          key={`${l}-${i}-${j}`}
                          x1={X(l)}
                          y1={Y(l, i)}
                          x2={X(l + 1)}
                          y2={Y(l + 1, j)}
                          stroke={on ? C.cyan : C.faint}
                          strokeWidth={on ? 2.5 : 1}
                          opacity={on ? 0.2 + 0.7 * near : 0.18}
                        />
                      );
                    }),
                  ),
                )}
                {layers.map((n, l) =>
                  Array.from({ length: n }, (_, i) => {
                    const near = Math.max(0, 1 - Math.abs(wave - l));
                    const on = lit(l, i);
                    return <circle key={`${l}-${i}`} cx={X(l)} cy={Y(l, i)} r={on ? 15 + 6 * near : 12} fill={on ? C.cyan : C.panelEdge} opacity={on ? 0.45 + 0.55 * near : 1} />;
                  }),
                )}
                <T x={60} y={528}>INPUT</T>
                <T x={900} y={528}>OUTPUT</T>
              </svg>
            </Panel>
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            <Tag text="SCHEMATIC NETWORK" color={C.dim} />
            <Tag text="TRACED THROUGH A SIMPLIFIED STAND-IN MODEL" />
          </div>
        </Wrap>
      );
    }

    /* s07 — the reveal: rough path + last-digit path. */
    case "paths": {
      const a = prog(frame, d * 0.08, 18);
      const b = prog(frame, d * 0.32, 18);
      const c = prog(frame, d * 0.45, 16);
      const pulse = 1 + 0.03 * Math.sin(frame * 0.18);
      return (
        <Wrap gap={20}>
          <Kick text="TWO KINDS OF CLUE, SIDE BY SIDE" />
          <svg width={1668} height={680} viewBox="-4 0 1668 680">
            <Flow pts={[[250, 300], [330, 145], [400, 145]]} color={C.violet} opacity={a} />
            <Flow pts={[[830, 145], [920, 145]]} color={C.violet} opacity={a} />
            <Flow pts={[[250, 380], [330, 535], [400, 535]]} color={C.amber} opacity={b} />
            <Flow pts={[[830, 535], [920, 535]]} color={C.amber} opacity={b} />
            <Flow pts={[[1280, 145], [1340, 145], [1420, 285]]} color={C.violet} opacity={c} />
            <Flow pts={[[1280, 535], [1340, 535], [1420, 395]]} color={C.amber} opacity={c} />
            <Node x={0} y={280} w={250} h={120} color={C.cyan} top="36+59" topSize={52} />
            <T x={400} y={44} anchor="start" color={C.violet} size={32} weight={700} opacity={a}>ROUGH SIZE</T>
            <Node x={400} y={80} w={430} h={130} color={C.violet} top="~36  +  ~60" bottom="near these two values" topSize={44} opacity={a} />
            <Node x={920} y={80} w={360} h={130} color={C.violet} top="≈ 92" bottom="sum is near 92" topSize={56} opacity={a} />
            <T x={400} y={656} anchor="start" color={C.amber} size={32} weight={700} opacity={b}>EXACT LAST DIGIT ONLY</T>
            <Node x={400} y={470} w={430} h={130} color={C.amber} top="_6  +  _9" bottom="a lookup on last digits" topSize={44} opacity={b} />
            <Node x={920} y={470} w={360} h={130} color={C.amber} top="_ 5" bottom="sum ends in 5" topSize={56} opacity={b} />
            <g opacity={c} transform={`translate(1520 340) scale(${pulse}) translate(-1520 -340)`}>
              <rect x={1405} y={285} width={230} height={110} rx={18} fill="rgba(52,211,153,0.18)" stroke={C.green} strokeWidth={4} />
              <T x={1520} y={366} size={80} color={C.green} weight={700}>95</T>
            </g>
          </svg>
          <Tag text="SCHEMATIC · AFTER THE ATTRIBUTION GRAPH, LINDSEY ET AL. 2025" color={C.dim} />
        </Wrap>
      );
    }

    /* s08 — its own explanation does not match. */
    case "explain": {
      const step = Math.floor(frame / 22) % 3;
      const lines = ["ones:  6 + 9 = 15", "carry the 1", "tens:  3 + 5 + 1 = 9"];
      return (
        <Wrap gap={26}>
          <Kick text="THEN THEY ASKED HOW IT DID IT" />
          <Fade at={4}>
            <div style={{ ...mono(38), border: `2px solid ${C.panelEdge}`, borderRadius: 18, padding: "14px 30px", background: C.panel }}>
              "Briefly, how did you get that?"
            </div>
          </Fade>
          <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
            <Panel width={730} color={C.amber} style={{ height: 460 }}>
              <div style={mono(30, C.amber)}>WHAT IT SAID</div>
              {lines.map((l, i) => (
                <Fade key={l} at={10 + i * 14}>
                  <div style={{ ...mono(46, C.text, 700), marginTop: 30, padding: "8px 16px", borderRadius: 12, background: step === i ? "rgba(251,191,36,0.18)" : "transparent" }}>{l}</div>
                </Fade>
              ))}
              <div style={{ ...mono(28, C.dim), marginTop: 30 }}>the school method (paraphrased)</div>
            </Panel>
            <Fade at={d * 0.3}>
              <div style={{ ...mono(110, C.red, 700), transform: `scale(${1 + 0.08 * Math.sin(frame * 0.2)})` }}>≠</div>
            </Fade>
            <Fade at={d * 0.2}>
              <Panel width={730} color={C.cyan} style={{ height: 460 }}>
                <div style={mono(30, C.cyan)}>WHAT THE TRACE SHOWED</div>
                <svg width={666} height={320} viewBox="-4 0 666 320" style={{ marginTop: 18 }}>
                  <Flow pts={[[300, 60], [430, 60], [520, 130]]} color={C.violet} />
                  <Flow pts={[[300, 250], [430, 250], [520, 180]]} color={C.amber} />
                  <Node x={0} y={10} w={310} h={100} color={C.violet} top="≈ 92" bottom="rough size" topSize={40} />
                  <Node x={0} y={200} w={310} h={100} color={C.amber} top="ends in 5" bottom="last digit" topSize={40} />
                  <Node x={500} y={106} w={160} h={100} color={C.green} top="95" topSize={52} />
                </svg>
                <div style={mono(28, C.dim)}>parallel clues, no carry step seen</div>
              </Panel>
            </Fade>
          </div>
          <Tag text="STUDY FINDING · LINDSEY ET AL. 2025 · CLAUDE 3.5 HAIKU" at={10} />
        </Wrap>
      );
    }

    /* s09 — bag of heuristics: clues pile up on one answer. */
    case "bag": {
      const lo = 140;
      const hi = 180;
      const phase = (frame % 120) / 120;
      const rules: { label: string; color: string; test: (n: number) => boolean }[] = [
        { label: "result is 150 to 180", color: C.violet, test: (n) => n >= 150 && n <= 180 },
        { label: "result ends in 8", color: C.amber, test: (n) => n % 10 === 8 },
        { label: "result is even", color: C.cyan, test: (n) => n % 2 === 0 },
        { label: "result is near 160", color: C.pink, test: (n) => Math.abs(n - 160) <= 4 },
      ];
      const on = (i: number) => prog(frame, 8 + i * d * 0.09, 16);
      const bw = 1560 / (hi - lo + 1);
      return (
        <Wrap gap={22}>
          <Kick text="A BAG OF HEURISTICS" />
          <div style={mono(60, C.text, 700)}>226 − 68 = ?</div>
          <div style={{ display: "flex", gap: 20 }}>
            {rules.map((r, i) => (
              <div key={r.label} style={{ opacity: on(i) }}>
                <Panel width={405} color={r.color} pad="16px 18px" style={{ textAlign: "center", background: Math.floor(frame / 20) % 4 === i ? `${r.color}2A` : C.panel }}>
                  <div style={mono(26, r.color)}>NEURON RULE {i + 1}</div>
                  <div style={{ ...mono(28, C.text, 700), marginTop: 8 }}>{r.label}</div>
                </Panel>
              </div>
            ))}
          </div>
          <svg width={1600} height={350} viewBox="0 0 1600 350">
            {Array.from({ length: hi - lo + 1 }, (_, k) => {
              const n = lo + k;
              let y = 300;
              const parts = rules.map((r, i) => {
                if (!r.test(n)) return null;
                const h = 66 * on(i) * (1 + 0.1 * Math.sin(frame * 0.16 + k * 0.5 + i));
                y -= h;
                return <rect key={i} x={20 + k * bw + 3} y={y} width={bw - 6} height={Math.max(0, h - 3)} rx={3} fill={r.color} opacity={n === 158 ? 1 : 0.55} />;
              });
              return <g key={n}>{parts}</g>;
            })}
            <line x1={20} x2={1580} y1={302} y2={302} stroke={C.dim} strokeWidth={3} />
            <rect x={20 + phase * 1520} y={20} width={40} height={282} fill={C.text} opacity={0.07} />
            {[140, 150, 170, 180].map((n) => (
              <T key={n} x={20 + (n - lo) * bw + bw / 2} y={338}>{n}</T>
            ))}
            <T x={20 + (158 - lo) * bw + bw / 2} y={340} size={40} color={C.green} weight={700}>158</T>
          </svg>
          <div style={{ display: "flex", gap: 20 }}>
            <Tag text="ILLUSTRATIVE VOTES" color={C.dim} />
            <Tag text="STUDY · NIKANKIN ET AL. 2024 · LLAMA 3, PYTHIA, GPT-J" />
          </div>
        </Wrap>
      );
    }

    /* s10 — long multiplication falls off a cliff (2023 GPT-4). */
    case "multiply": {
      const grid = (n: number, color: string, at: number) => {
        const cell = 56;
        const hot = Math.floor(frame / 6) % (n * n);
        return (
          <div style={{ opacity: prog(frame, at, 16), display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <svg width={4 * cell} height={4 * cell}>
              {Array.from({ length: n * n }, (_, i) => (
                <rect key={i} x={(i % n) * cell + (4 - n) * cell * 0.5 + 4} y={Math.floor(i / n) * cell + (4 - n) * cell * 0.5 + 4} width={cell - 8} height={cell - 8} rx={8} fill={color} opacity={i === hot ? 1 : 0.28} />
              ))}
            </svg>
            <div style={mono(28, C.text)}>{n * n} digit products</div>
          </div>
        );
      };
      const bar = (label: string, pct: number, color: string, at: number) => {
        const H = 380;
        const h = (H * pct * prog(frame, at, 26)) / 100;
        return (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: prog(frame, at, 14) }}>
            <div style={mono(96, color, 700)}>{pct}%</div>
            <div style={{ width: 300, height: H, border: `2px solid ${C.panelEdge}`, borderRadius: 16, background: "#0B0D14", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: h, background: color }} />
              <div style={{ position: "absolute", left: 0, right: 0, height: 40, bottom: ((frame * 5) % (H + 60)) - 40, background: "rgba(255,255,255,0.08)" }} />
            </div>
            <div style={mono(34, C.text, 700)}>{label}</div>
          </div>
        );
      };
      return (
        <Wrap gap={26}>
          <Kick text="SHORTCUTS DON'T STRETCH BY THEMSELVES" />
          <div style={{ display: "flex", gap: 80, alignItems: "flex-end" }}>
            {grid(3, C.green, 6)}
            {bar("3 × 3 digits", 59, C.green, 8)}
            {bar("4 × 4 digits", 4, C.red, d * 0.34)}
            {grid(4, C.red, d * 0.34)}
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            <Tag text="STUDY FIGURE · DZIRI ET AL. 2023 · GPT-4, NO WORKED EXAMPLES" at={6} />
            <Tag text="GRIDS: OUR ARITHMETIC" color={C.dim} at={6} />
          </div>
        </Wrap>
      );
    }

    /* s11 — writing the steps helps a lot. */
    case "steps": {
      const rows = [
        "4817 × 6000 = 28,902,000",
        "4817 ×  200 =    963,400",
        "4817 ×   50 =    240,850",
        "4817 ×    3 =     14,451",
        "total       = 30,120,701",
      ];
      const hi = Math.floor(frame / 18) % rows.length;
      return (
        <Wrap gap={30}>
          <Kick text="TODAY: IT WRITES THE STEPS" />
          <div style={{ display: "flex", gap: 44, alignItems: "stretch" }}>
            <Panel width={800} color={C.cyan}>
              <div style={mono(30, C.cyan)}>4817 × 6253, WORKED IN TEXT</div>
              {rows.map((r, i) => (
                <Fade key={r} at={6 + i * d * 0.07}>
                  <div
                    style={{
                      ...mono(40, i === 4 ? C.green : C.text, 700),
                      whiteSpace: "pre",
                      marginTop: 22,
                      padding: "8px 14px",
                      borderRadius: i === 4 ? 0 : 10,
                      background: i === hi ? "rgba(34,211,238,0.16)" : "transparent",
                      borderTop: i === 4 ? `3px solid ${C.dim}` : "3px solid transparent",
                    }}
                  >
                    {r}
                  </div>
                </Fade>
              ))}
              <div style={{ marginTop: 22 }}>
                <Tag text="EXAMPLE · OUR ARITHMETIC" color={C.dim} />
              </div>
            </Panel>
            <div style={{ display: "flex", flexDirection: "column", gap: 28, justifyContent: "center" }}>
              <Fade at={d * 0.2}>
                <Panel width={800} color={C.green}>
                  <div style={mono(30, C.green)}>GPT-4, 3 × 3 DIGITS, SAME STUDY</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 14 }}>
                    <div style={mono(100, C.dim, 700)}>59%</div>
                    <svg width={160} height={40}>
                      <Flow pts={[[0, 20], [160, 20]]} color={C.green} n={3} speed={0.02} />
                    </svg>
                    <div style={mono(100, C.green, 700)}>92%</div>
                  </div>
                  <div style={{ ...mono(28, C.dim), margin: "4px 0 14px" }}>answer only → worked step examples</div>
                  <Tag text="STUDY FIGURE · DZIRI ET AL. 2023" />
                </Panel>
              </Fade>
              <Fade at={d * 0.34}>
                <Panel width={800} color={C.violet}>
                  <div style={mono(30, C.violet)}>REASONING MODELS GO FURTHER</div>
                  <div style={{ ...mono(48, C.text, 700), marginTop: 14 }}>o1: decent to 9 × 9</div>
                  <div style={{ ...mono(32, C.dim), margin: "8px 0 14px" }}>GPT-4o: struggled past 4 × 4</div>
                  <Tag text="INFORMAL TEST · YUNTIAN DENG, 2024" />
                </Panel>
              </Fade>
            </div>
          </div>
        </Wrap>
      );
    }

    /* s12 — the tool route. */
    case "tool": {
      const a = prog(frame, 6, 16);
      const b = prog(frame, d * 0.18, 16);
      const c = prog(frame, d * 0.34, 16);
      return (
        <Wrap gap={36}>
          <Kick text="THE OTHER FIX: GIVE IT A REAL CALCULATOR" />
          <svg width={1668} height={460} viewBox="-4 0 1668 460">
            <Flow pts={[[380, 140], [500, 140]]} color={C.cyan} opacity={a} speed={0.02} />
            <Flow pts={[[1010, 140], [1140, 140]]} color={C.green} opacity={b} speed={0.02} />
            <Flow pts={[[1400, 250], [1400, 360], [1010, 360]]} color={C.green} opacity={c} />
            <Node x={0} y={40} w={380} h={200} color={C.cyan} top="YOUR WORDS" bottom="what is 4817 × 6253?" opacity={a} />
            <g opacity={a}>
              <rect x={500} y={40} width={510} height={200} rx={14} fill="#0E1017" stroke={C.violet} strokeWidth={3} />
              <T x={755} y={90} color={C.violet} size={30} weight={700}>MODEL WRITES CODE</T>
              <rect x={530} y={115} width={450} height={95} rx={10} fill="#05060A" />
              <T x={550} y={175} anchor="start" color={C.text} size={36}>
                {"print(4817 * 6253)".slice(0, Math.max(6, (Math.floor(frame / 3) % 34))) + (frame % 20 < 12 ? "▍" : "")}
              </T>
            </g>
            <g opacity={b}>
              <rect x={1140} y={30} width={520} height={220} rx={14} fill="#0E1017" stroke={C.green} strokeWidth={3} />
              <T x={1400} y={80} color={C.green} size={30} weight={700}>PYTHON RUNS IT</T>
              <T x={1400} y={170} color={C.text} size={64} weight={700}>30120701</T>
              {Array.from({ length: 14 }, (_, i) => (
                <rect key={i} x={1170 + i * 33} y={205} width={25} height={22} rx={4} fill={C.green} opacity={0.2 + 0.8 * Math.max(0, 1 - Math.abs(((frame / 3) % 16) - i) / 3)} />
              ))}
            </g>
            <Node x={500} y={300} w={510} h={140} color={C.cyan} top="REPLY" bottom="4817 × 6253 = 30,120,701" opacity={c} />
          </svg>
          <div style={{ display: "flex", gap: 60 }}>
            <Fade at={d * 0.4}>
              <div style={sans(40, C.violet)}>Model: words into steps</div>
            </Fade>
            <Fade at={d * 0.46}>
              <div style={sans(40, C.green)}>Computer: the arithmetic</div>
            </Fade>
          </div>
          <Tag text="SCHEMATIC · PRODUCT: OUR ARITHMETIC" color={C.dim} />
        </Wrap>
      );
    }

    /* s13 — measured: program beats words. */
    case "pal": {
      const bar = (label: string, sub: string, pct: number, color: string, at: number) => {
        const q = prog(frame, at, 30);
        return (
          <div style={{ width: 1600, opacity: prog(frame, at, 14) }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={mono(34, color, 700)}>
                {label} <span style={{ color: C.dim, fontWeight: 400 }}>· {sub}</span>
              </div>
              <div style={mono(90, color, 700)}>{pct}%</div>
            </div>
            <div style={{ height: 70, background: "#0B0D14", border: `2px solid ${C.panelEdge}`, borderRadius: 14, overflow: "hidden", position: "relative" }}>
              <div style={{ width: `${pct * q}%`, height: 70, background: color }} />
              <div style={{ position: "absolute", top: 0, height: 70, width: 70, left: ((frame * 8) % 1700) - 80, background: "rgba(255,255,255,0.16)" }} />
            </div>
          </div>
        );
      };
      return (
        <Wrap gap={28}>
          <Kick text="MEASURED: WORDS VERSUS A PROGRAM" />
          <Panel width={1600} pad="20px 30px">
            <div style={mono(28, C.dim)}>THE TASK: GRADE-SCHOOL WORD PROBLEMS, ONE NUMBER SWAPPED FOR ONE UP TO 7 DIGITS</div>
            <div style={{ ...mono(34), marginTop: 12 }}>
              "A farm packs <span style={{ color: C.amber }}>{["3,418,265", "7,052,913", "5,640,877"][Math.floor(frame / 40) % 3]}</span> eggs in boxes of 12..."
              <span style={{ color: C.dim }}> (made-up example)</span>
            </div>
          </Panel>
          {bar("REASONING IN WORDS", "model does the sums", 23.1, C.red, 8)}
          {bar("REASONING AS A PROGRAM", "Python does the sums", 61.2, C.green, d * 0.3)}
          <Tag text="STUDY FIGURE · PAL, GAO ET AL. 2022 · GSM-HARD · CODEX MODEL" at={8} />
        </Wrap>
      );
    }

    /* s14 — stakes: saying is not running. */
    case "verify": {
      const checks = ["Ask it to run code", "Confirm the code actually ran", "Read the numbers it typed in"];
      const hi = Math.floor(frame / 30) % 3;
      return (
        <Wrap gap={30}>
          <Kick text="FOR ANYTHING THAT COUNTS" />
          <div style={{ display: "flex", gap: 44, alignItems: "stretch" }}>
            <Panel width={780} color={C.green}>
              <div style={mono(30, C.green)}>DO THIS</div>
              {checks.map((c, i) => (
                <Fade key={c} at={6 + i * d * 0.1}>
                  <div style={{ display: "flex", gap: 22, alignItems: "center", marginTop: 34, padding: "16px 14px", borderRadius: 14, background: hi === i ? "rgba(52,211,153,0.16)" : "transparent" }}>
                    <div style={{ ...mono(44, C.green, 700), width: 40 }}>{i + 1}</div>
                    <div style={sans(38)}>{c}</div>
                  </div>
                </Fade>
              ))}
            </Panel>
            <Fade at={d * 0.28}>
              <Panel width={820} color={C.red} style={{ height: "100%" }}>
                <div style={mono(30, C.red)}>SAYING IS NOT RUNNING</div>
                <div style={{ ...mono(32), marginTop: 26 }}>a task that needed cos(23423)</div>
                <div style={{ ...mono(32, C.dim), marginTop: 22 }}>the model's reasoning claimed:</div>
                <div style={{ ...mono(44, C.amber, 700), marginTop: 8 }}>
                  it used a calculator{".".repeat(1 + (Math.floor(frame / 10) % 3))}
                </div>
                <div
                  style={{
                    ...mono(52, C.red, 700),
                    marginTop: 40,
                    border: `5px solid ${C.red}`,
                    borderRadius: 16,
                    padding: "14px 0",
                    textAlign: "center",
                    transform: `rotate(-3deg) scale(${1 + 0.03 * Math.sin(frame * 0.2)})`,
                  }}
                >
                  IT HAD NONE
                </div>
                <div style={{ marginTop: 34 }}>
                  <Tag text="STUDY · LINDSEY ET AL. 2025 · HAIKU 3.5" />
                </div>
              </Panel>
            </Fade>
          </div>
        </Wrap>
      );
    }

    /* s15 — close. */
    case "end": {
      const a = prog(frame, d * 0.3, 18);
      return (
        <Wrap gap={34}>
          <div style={{ textAlign: "center" }}>
            <div style={sans(76)}>Not simply bad at math.</div>
            <div style={sans(76, C.cyan)}>Not a calculator either.</div>
          </div>
          <svg width={1668} height={450} viewBox="-4 0 1668 450">
            <T x={0} y={36} anchor="start" color={C.violet} size={30} weight={700}>ON ITS OWN</T>
            <Flow pts={[[380, 120], [500, 120]]} color={C.violet} speed={0.02} />
            <Flow pts={[[950, 120], [1070, 120]]} color={C.violet} speed={0.02} />
            <Node x={0} y={60} w={380} h={120} color={C.violet} top="CHUNKS" bottom="486 | 152 | 937" />
            <Node x={500} y={60} w={450} h={120} color={C.violet} top="LEARNED CLUES" bottom="rough size + last digit" />
            <Node x={1070} y={60} w={590} h={120} color={C.amber} top="USUALLY RIGHT" bottom="not guaranteed" />
            <g opacity={a}>
              <T x={0} y={276} anchor="start" color={C.green} size={30} weight={700}>WITH A TOOL</T>
              <Flow pts={[[380, 360], [500, 360]]} color={C.green} speed={0.02} />
              <Flow pts={[[950, 360], [1070, 360]]} color={C.green} speed={0.02} />
              <Node x={0} y={300} w={380} h={120} color={C.green} top="YOUR WORDS" bottom="the problem" />
              <Node x={500} y={300} w={450} h={120} color={C.green} top="CODE, RUN" bottom="exact integer math" />
              <Node x={1070} y={300} w={590} h={120} color={C.green} top="CHECK THE INPUT" bottom="right sum, right numbers?" />
            </g>
          </svg>
          <Tag text="SCHEMATIC" color={C.dim} />
        </Wrap>
      );
    }
    default:
      return null;
  }
};
