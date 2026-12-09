import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement, Panel, prog } from "../../kit/film";

/* Why a phone screen is hard to read in sunlight.
 *
 * Claim labels on screen:
 *   TYPICAL      a value that varies between devices, skies and places
 *   SCHEMATIC    a simplified picture of how the light behaves
 *   ILLUSTRATIVE a drawing, not a measurement
 *
 * Text sizes: nothing under 26px. The bottom 140px belong to the rail. */

export type Kind =
  | "hook"
  | "eye"
  | "lux"
  | "nits"
  | "contrast"
  | "mirror"
  | "black"
  | "oled"
  | "heat"
  | "polar"
  | "darkmode"
  | "angle"
  | "coatings"
  | "advice"
  | "end";

const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/* ---------------------------------------------------------------- frame -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 30 }) => {
  const { frame, d } = useT();
  const p = frame / d;
  const zoom = 1 + p * 0.03;
  const driftY = (p - 0.5) * -14;
  const driftX = Math.sin(p * Math.PI * 2) * 8;
  const gridPos = (frame * 1.1) % 96;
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

const Sub: React.FC<{ text: string; at?: number; color?: string }> = ({ text, at = 0, color = C.dim }) => {
  const { frame } = useT();
  return (
    <div
      style={{
        fontFamily: F.sans,
        fontSize: 40,
        color,
        opacity: prog(frame, at, 16),
        maxWidth: FILM.safeW,
        textAlign: "center",
        lineHeight: 1.3,
      }}
    >
      {text}
    </div>
  );
};

const Mono: React.FC<{ text: string; at?: number; color?: string; size?: number }> = ({
  text,
  at = 0,
  color = C.faint,
  size = 26,
}) => {
  const { frame } = useT();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: "0.18em",
        color,
        opacity: prog(frame, at, 14),
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

/* ----------------------------------------------------------------- text -- */

const HOOK: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const glare = 0.18 + 0.62 * clamp01(p * 1.3);
  return (
    <Wrap>
      <Mono text="DIRECT SUNLIGHT · THE EVERYDAY PROBLEM" at={0} />
      <div style={{ position: "relative", width: 1100, height: 470 }}>
        <svg width={1100} height={470} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(915 105)">
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={i}
                x1={0}
                y1={-112}
                x2={0}
                y2={-138}
                transform={`rotate(${i * 30 + frame / 6})`}
                stroke={C.amber}
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.65}
              />
            ))}
            <circle r={96} fill={C.amber} opacity={0.08} />
            <circle r={78} fill={C.amber} opacity={0.16} />
            <circle r={58} fill={C.amber} opacity={0.9} />
          </g>
        </svg>
        <div
          style={{
            position: "absolute",
            left: 190,
            top: 40,
            width: 280,
            height: 400,
            borderRadius: 36,
            border: `3px solid ${C.dim}`,
            backgroundColor: "#0B0D14",
            padding: 16,
            boxSizing: "border-box",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 22,
              backgroundColor: "#10131B",
              padding: 18,
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            {[0.9, 0.6, 0.75, 0.45, 0.8].map((w, i) => (
              <div
                key={i}
                style={{
                  width: `${w * 100}%`,
                  height: 16,
                  borderRadius: 4,
                  backgroundColor: i === 0 ? C.cyan : "rgba(237,239,245,0.7)",
                }}
              />
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 36,
              background:
                "linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.2) 42%, transparent 72%)",
              opacity: glare,
            }}
          />
        </div>
        <div style={{ position: "absolute", left: 600, top: 170, fontFamily: F.mono, fontSize: 32, color: C.amber }}>
          GLARE
        </div>
        <div style={{ position: "absolute", left: 600, top: 215, fontFamily: F.mono, fontSize: 26, color: C.faint }}>
          SKY + SCREEN
        </div>
      </div>
      <Statement lines={["Nothing broke.", "The sun outruns the screen."]} accent={1} size={72} at={16} />
    </Wrap>
  );
};

const EYE: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const pupil = 46 - 30 * clamp01(p * 1.25);
  const ambient = clamp01(p * 1.2);
  const perceived = 1 - ambient * 0.62;
  return (
    <Wrap>
      <Mono text="YOUR EYE RESETS ITS RANGE" at={0} />
      <svg width={1100} height={330} viewBox="0 0 1100 330">
        <path d="M 70 165 Q 280 40 510 165 Q 280 290 70 165 Z" fill="none" stroke={C.dim} strokeWidth={4} />
        <circle cx={285} cy={165} r={78} fill="none" stroke={C.cyan} strokeWidth={4} />
        <circle cx={285} cy={165} r={pupil} fill={C.text} />
        <circle cx={258} cy={138} r={9} fill={C.bg} opacity={0.6} />
        {[0, 1, 2].map((i) => (
          <line
            key={i}
            x1={560}
            y1={115 + i * 50}
            x2={680}
            y2={115 + i * 50}
            stroke={C.amber}
            strokeWidth={4}
            opacity={0.65}
            strokeDasharray="12 10"
            strokeDashoffset={-frame * 2.4}
          />
        ))}
        <text x={560} y={80} fill={C.amber} fontFamily={F.mono} fontSize={28}>
          SUNLIGHT
        </text>
        <text x={285} y={300} fill={C.faint} fontFamily={F.mono} fontSize={26} textAnchor="middle">
          PUPIL
        </text>
      </svg>
      <div style={{ display: "flex", gap: 60, width: 1100 }}>
        {[
          { label: "AMBIENT LIGHT", value: ambient, color: C.amber },
          { label: "PERCEIVED SCREEN", value: perceived, color: C.cyan },
        ].map((m) => (
          <div key={m.label} style={{ width: 520 }}>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: m.color, letterSpacing: "0.1em", marginBottom: 10 }}>
              {m.label}
            </div>
            <div
              style={{
                height: 26,
                borderRadius: 7,
                backgroundColor: "#0B0D14",
                border: `1px solid ${C.panelEdge}`,
                overflow: "hidden",
              }}
            >
              <div style={{ width: `${m.value * 100}%`, height: 26, backgroundColor: m.color, opacity: 0.85 }} />
            </div>
          </div>
        ))}
      </div>
      <Tag text="SCHEMATIC · ADAPTATION" at={18} />
      <Sub text="The screen did not change. Your reference did." at={22} />
    </Wrap>
  );
};

const LUX_ROWS: Array<[string, number, string]> = [
  ["MOONLIGHT", 0.3, "0.3 lx"],
  ["LIT OFFICE", 400, "400 lx"],
  ["OVERCAST SKY", 1000, "1k lx"],
  ["FULL DAYLIGHT", 20000, "20k lx"],
  ["DIRECT SUN", 100000, "100k lx"],
];

const LUX: React.FC = () => {
  const { frame } = useT();
  const logMin = -1;
  const logMax = 5.3;
  return (
    <Wrap>
      <Mono text="AMBIENT LIGHT · LUX · LOG SCALE" at={0} />
      <div style={{ width: 1340, display: "flex", flexDirection: "column", gap: 18 }}>
        {LUX_ROWS.map(([name, value, shown], i) => {
          const frac = (Math.log10(value) - logMin) / (logMax - logMin);
          const grow = prog(frame, 6 + i * 9, 22);
          const hot = i === LUX_ROWS.length - 1;
          return (
            <div
              key={name}
              style={{ display: "flex", alignItems: "center", gap: 24, opacity: prog(frame, i * 9, 12) }}
            >
              <div
                style={{
                  width: 260,
                  fontFamily: F.mono,
                  fontSize: 28,
                  color: hot ? C.amber : C.dim,
                  letterSpacing: "0.06em",
                }}
              >
                {name}
              </div>
              <div
                style={{
                  flex: 1,
                  height: 34,
                  borderRadius: 8,
                  backgroundColor: "#0B0D14",
                  border: `1px solid ${C.panelEdge}`,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${frac * grow * 100}%`,
                    height: 34,
                    backgroundColor: hot ? C.amber : C.cyan,
                    opacity: hot ? 0.9 : 0.5,
                  }}
                />
              </div>
              <div
                style={{
                  width: 150,
                  textAlign: "right",
                  fontFamily: F.mono,
                  fontSize: 28,
                  color: hot ? C.amber : C.faint,
                }}
              >
                {shown}
              </div>
            </div>
          );
        })}
      </div>
      <Tag text="TYPICAL VALUES · VARIES WITH SKY AND PLACE" at={20} />
      <Sub text="Every step up the scale is ten times more light. The screen is built for the lower half." at={14} />
    </Wrap>
  );
};

const NITS: React.FC = () => {
  const { frame } = useT();
  const bars = [
    { label: "PHONE PEAK · TYPICAL", value: "2,000 nits", frac: 0.08, color: C.cyan },
    { label: "WHITE PAPER IN SUN · TYPICAL", value: "25,000 nits", frac: 1, color: C.amber },
  ];
  return (
    <Wrap>
      <Mono text="HOW BRIGHT A SURFACE LOOKS · NITS" at={0} />
      <div style={{ width: 1250, display: "flex", flexDirection: "column", gap: 36 }}>
        {bars.map((b, i) => {
          const p = prog(frame, 6 + i * 12, 30);
          return (
            <div key={b.label}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: F.mono,
                  fontSize: 28,
                  color: b.color,
                  marginBottom: 10,
                }}
              >
                <span>{b.label}</span>
                <span style={{ fontSize: 32 }}>{b.value}</span>
              </div>
              <div
                style={{
                  height: 58,
                  borderRadius: 10,
                  backgroundColor: "#0B0D14",
                  border: `1px solid ${C.panelEdge}`,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.max(1.5, b.frac * p * 100)}%`,
                    height: 58,
                    backgroundColor: b.color,
                    opacity: 0.85,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <Tag text="TYPICAL · VARIES WITH DEVICE AND SKY" at={22} />
      <Sub text="Displays make light upward. The sun floods everything, and paper simply reflects it." at={18} />
    </Wrap>
  );
};

const CONTRAST: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const veil = clamp01(p * 1.2) * 0.6;
  const cards = [
    { label: "INDOORS", veil: 0, fill: 0.88, color: C.green, note: "TEXT vs BACKGROUND" },
    { label: "IN SUN", veil, fill: Math.max(0.16, 0.88 - veil * 1.1), color: C.amber, note: "THE SAME IMAGE" },
  ];
  return (
    <Wrap>
      <Mono text="LEGIBILITY IS A RATIO, NOT A BRIGHTNESS" at={0} />
      <div style={{ display: "flex", gap: 60 }}>
        {cards.map((c) => (
          <div key={c.label} style={{ width: 560 }}>
            <div
              style={{
                position: "relative",
                height: 300,
                borderRadius: 18,
                backgroundColor: "#10131B",
                border: `1px solid ${C.panelEdge}`,
                overflow: "hidden",
                padding: 34,
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              <div style={{ fontFamily: F.mono, fontSize: 28, color: C.cyan, letterSpacing: "0.14em" }}>{c.label}</div>
              {[0.92, 0.7, 0.84, 0.55].map((w, j) => (
                <div
                  key={j}
                  style={{
                    width: `${w * 100}%`,
                    height: 18,
                    borderRadius: 4,
                    backgroundColor: "rgba(237,239,245,0.92)",
                  }}
                />
              ))}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(150deg, rgba(255,255,255,0.95), rgba(255,255,255,0.35) 60%, transparent)",
                  opacity: c.veil,
                }}
              />
            </div>
            <div style={{ marginTop: 16, fontFamily: F.mono, fontSize: 26, color: C.faint }}>{c.note}</div>
            <div
              style={{
                marginTop: 10,
                height: 22,
                borderRadius: 6,
                backgroundColor: "#0B0D14",
                border: `1px solid ${C.panelEdge}`,
                overflow: "hidden",
              }}
            >
              <div style={{ width: `${c.fill * 100}%`, height: 22, backgroundColor: c.color, opacity: 0.85 }} />
            </div>
          </div>
        ))}
      </div>
      <Tag text="ILLUSTRATIVE · NOT A MEASUREMENT OF YOUR PHONE" at={20} />
      <Sub text="Add the same light to text and background, and the ratio between them collapses." at={14} />
    </Wrap>
  );
};

const MIRROR: React.FC = () => {
  const { frame } = useT();
  const dash = -frame * 2.2;
  return (
    <Wrap>
      <Mono text="THE GLASS ADDS THE SKY TO THE IMAGE" at={0} />
      <svg width={1250} height={430} viewBox="0 0 1250 430">
        <rect x={40} y={0} width={1170} height={180} fill="rgba(251,191,36,0.06)" />
        <text x={60} y={40} fill={C.amber} fontFamily={F.mono} fontSize={28}>
          SKY · BRIGHT
        </text>
        <line x1={40} y1={210} x2={1210} y2={210} stroke={C.cyan} strokeWidth={4} opacity={0.7} />
        <text x={60} y={244} fill={C.cyan} fontFamily={F.mono} fontSize={26}>
          GLASS SURFACE
        </text>
        <rect x={40} y={330} width={1170} height={60} fill="rgba(34,211,238,0.08)" />
        <text x={60} y={370} fill={C.cyan} fontFamily={F.mono} fontSize={26}>
          DISPLAY IMAGE · BELOW THE GLASS
        </text>
        <line
          x1={420}
          y1={40}
          x2={620}
          y2={210}
          stroke={C.amber}
          strokeWidth={4}
          strokeDasharray="12 10"
          strokeDashoffset={dash}
        />
        <line
          x1={620}
          y1={210}
          x2={980}
          y2={120}
          stroke={C.amber}
          strokeWidth={4}
          strokeDasharray="12 10"
          strokeDashoffset={dash}
        />
        <line
          x1={620}
          y1={330}
          x2={620}
          y2={210}
          stroke={C.cyan}
          strokeWidth={4}
          strokeDasharray="12 10"
          strokeDashoffset={dash}
        />
        <line
          x1={620}
          y1={210}
          x2={980}
          y2={120}
          stroke={C.cyan}
          strokeWidth={4}
          strokeDasharray="12 10"
          strokeDashoffset={dash}
          opacity={0.55}
        />
        <ellipse cx={1020} cy={116} rx={46} ry={26} fill="none" stroke={C.text} strokeWidth={3} />
        <circle cx={1020} cy={116} r={12} fill={C.text} />
        <text x={930} y={70} fill={C.text} fontFamily={F.mono} fontSize={26}>
          YOUR EYE
        </text>
        <text x={960} y={205} fill={C.text} fontFamily={F.mono} fontSize={28}>
          SEES BOTH
        </text>
      </svg>
      <Tag text="SCHEMATIC · ONE REFLECTING SURFACE" at={12} />
      <Sub
        text="The sky does not need to be brighter than the screen. It only needs to be added on top of it."
        at={16}
      />
    </Wrap>
  );
};

const BLACK: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const floor = 0.05 + clamp01(p * 1.1) * 0.34;
  const panels = [
    { label: "INDOORS", floor: 0.05, color: C.green, at: 6 },
    { label: "IN SUN", floor, color: C.amber, at: 14 },
  ];
  return (
    <Wrap>
      <Mono text="REFLECTION RAISES THE BLACK FLOOR" at={0} />
      <div style={{ display: "flex", gap: 70 }}>
        {panels.map((pa) => (
          <div key={pa.label} style={{ width: 560 }}>
            <div
              style={{
                fontFamily: F.mono,
                fontSize: 28,
                color: pa.color,
                marginBottom: 12,
                opacity: prog(frame, pa.at, 12),
              }}
            >
              {pa.label}
            </div>
            <div
              style={{
                position: "relative",
                height: 300,
                borderRadius: 16,
                backgroundColor: "#0B0D14",
                border: `1px solid ${C.panelEdge}`,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 40,
                  right: 40,
                  top: 40,
                  height: 56,
                  borderRadius: 6,
                  backgroundColor: C.text,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  height: `${pa.floor * 300}px`,
                  backgroundColor: "#8B90A0",
                  opacity: 0.35,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: 22,
                  top: 96,
                  bottom: `${pa.floor * 100}%`,
                  width: 4,
                  backgroundColor: pa.color,
                  opacity: 0.7,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  right: 10,
                  top: 66,
                  fontFamily: F.mono,
                  fontSize: 26,
                  color: pa.color,
                }}
              >
                RATIO
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 40,
                  bottom: pa.floor * 300 + 10,
                  fontFamily: F.mono,
                  fontSize: 26,
                  color: C.text,
                }}
              >
                BLACK FLOOR
              </div>
            </div>
          </div>
        ))}
      </div>
      <Tag text="ILLUSTRATIVE · NOT A MEASUREMENT" at={22} />
      <Sub text="A dark pixel is not a value. It is a floor, and the sky lifts it." at={16} />
    </Wrap>
  );
};

const OLED: React.FC = () => {
  const { frame } = useT();
  const win = Math.floor(frame / 40) % 6;
  const lit = (col: number, row: number) => col >= win && col <= win + 2 && row >= 1 && row <= 3;
  return (
    <Wrap>
      <Mono text="TWO WAYS A PANEL MAKES LIGHT" at={0} />
      <div style={{ display: "flex", gap: 50 }}>
        <Panel width={640} at={4} accent={C.cyan}>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.cyan, letterSpacing: "0.12em" }}>
            OLED · EACH PIXEL LIGHTS ITSELF
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 8, marginTop: 18 }}>
            {Array.from({ length: 72 }).map((_, i) => {
              const col = i % 12;
              const row = Math.floor(i / 12);
              return (
                <div
                  key={i}
                  style={{
                    height: 26,
                    borderRadius: 4,
                    backgroundColor: lit(col, row) ? C.text : "rgba(34,211,238,0.16)",
                  }}
                />
              );
            })}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 14 }}>
            BRIGHT WINDOW · SMALL AREA
          </div>
        </Panel>
        <Panel width={640} at={12} accent={C.amber}>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.amber, letterSpacing: "0.12em" }}>
            LCD · ONE BACKLIGHT, MANY SHUTTERS
          </div>
          <div
            style={{
              position: "relative",
              marginTop: 18,
              borderRadius: 8,
              background: `rgba(251,191,36,${0.22 + Math.sin(frame / 24) * 0.05})`,
              padding: 10,
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 8 }}>
              {Array.from({ length: 72 }).map((_, i) => {
                const col = i % 12;
                const row = Math.floor(i / 12);
                return (
                  <div
                    key={i}
                    style={{
                      height: 26,
                      borderRadius: 4,
                      backgroundColor: lit(col, row) ? "rgba(8,9,13,0.15)" : "rgba(8,9,13,0.6)",
                    }}
                  />
                );
              })}
            </div>
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 14 }}>
            BACKLIGHT IS EVEN · SHUTTERS CHOOSE
          </div>
        </Panel>
      </div>
      <Sub text="OLED can concentrate a burst of brightness. LCD spreads it. Outdoors, both meet a much brighter sky." at={18} />
    </Wrap>
  );
};

const HEAT: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const heat = clamp01(p * 1.15);
  const curve = (t: number) => (t < 0.3 ? t / 0.3 : Math.max(0.6, 1 - (t - 0.3) * 0.5));
  const pts = Array.from({ length: 60 })
    .map((_, i) => {
      const t = i / 59;
      return `${90 + t * 760},${280 - curve(t) * 210}`;
    })
    .join(" ");
  const cursorX = 90 + p * 760;
  const cursorY = 280 - curve(p) * 210;
  return (
    <Wrap>
      <Mono text="BRIGHTNESS IS A BUDGET OF POWER AND HEAT" at={0} />
      <div style={{ display: "flex", gap: 70, alignItems: "center" }}>
        <div
          style={{
            position: "relative",
            width: 260,
            height: 470,
            borderRadius: 34,
            border: `3px solid ${C.dim}`,
            backgroundColor: "#0B0D14",
            padding: 16,
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 22,
              background: `linear-gradient(180deg, rgba(251,191,36,${0.12 + heat * 0.4}), rgba(34,211,238,0.08))`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 30,
              right: 30,
              bottom: 26,
              height: 18,
              borderRadius: 9,
              backgroundColor: "#22252F",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${heat * 100}%`,
                height: 18,
                borderRadius: 9,
                backgroundColor: heat > 0.7 ? C.red : C.amber,
              }}
            />
          </div>
        </div>
        <div style={{ width: 900 }}>
          <svg width={900} height={330} viewBox="0 0 900 330">
            <line x1={90} y1={280} x2={860} y2={280} stroke={C.panelEdge} strokeWidth={2} />
            <line x1={90} y1={20} x2={90} y2={280} stroke={C.panelEdge} strokeWidth={2} />
            <line x1={90} y1={70} x2={850} y2={70} stroke={C.faint} strokeWidth={2} strokeDasharray="8 8" />
            <line x1={90} y1={154} x2={850} y2={154} stroke={C.amber} strokeWidth={2} strokeDasharray="8 8" />
            <polyline points={pts} fill="none" stroke={C.cyan} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={cursorX} cy={cursorY} r={11} fill={C.amber} />
            <text x={300} y={58} fill={C.faint} fontFamily={F.mono} fontSize={26}>
              PEAK · A BURST
            </text>
            <text x={560} y={196} fill={C.amber} fontFamily={F.mono} fontSize={26}>
              SETTLED · AFTER HEAT
            </text>
            <text x={770} y={312} fill={C.faint} fontFamily={F.mono} fontSize={26}>
              TIME
            </text>
          </svg>
          <div style={{ display: "flex", gap: 60, fontFamily: F.mono, fontSize: 28 }}>
            <span style={{ color: C.cyan }}>BRIGHTNESS {Math.round(curve(p) * 100)}%</span>
            <span style={{ color: heat > 0.7 ? C.red : C.amber }}>HEAT RISING</span>
          </div>
        </div>
      </div>
      <Sub text="A phone in the sun is also a phone getting hot. The display is one of the things that gets turned down." at={16} />
    </Wrap>
  );
};

const POLAR: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const theta = p * (Math.PI / 2);
  const transmission = Math.pow(Math.cos(theta), 2);
  return (
    <Wrap>
      <Mono text="POLARISED LIGHT · A SECOND FILTER" at={0} />
      <svg width={1300} height={400} viewBox="0 0 1300 400">
        <rect x={60} y={120} width={190} height={120} rx={12} fill="rgba(34,211,238,0.10)" stroke={C.cyan} strokeWidth={3} />
        <text x={80} y={108} fill={C.cyan} fontFamily={F.mono} fontSize={28}>
          LCD
        </text>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={270} y1={140 + i * 27} x2={330} y2={140 + i * 27} stroke={C.cyan} strokeWidth={4} opacity={0.8} />
        ))}
        <g transform={`translate(470 180) rotate(${(-theta * 180) / Math.PI})`}>
          <rect x={-28} y={-110} width={56} height={220} rx={26} fill="rgba(237,239,245,0.08)" stroke={C.text} strokeWidth={3} />
          <line x1={0} y1={-90} x2={0} y2={90} stroke={C.amber} strokeWidth={3} strokeDasharray="10 8" />
        </g>
        <text x={330} y={40} fill={C.text} fontFamily={F.mono} fontSize={26}>
          SUNGLASSES · FILTER AXIS
        </text>
        {[0, 1, 2, 3].map((i) => (
          <line
            key={i}
            x1={540}
            y1={140 + i * 27}
            x2={620}
            y2={140 + i * 27}
            stroke={C.amber}
            strokeWidth={4}
            opacity={transmission}
          />
        ))}
        <ellipse cx={700} cy={180} rx={42} ry={24} fill="none" stroke={C.text} strokeWidth={3} />
        <circle cx={700} cy={180} r={10} fill={C.text} opacity={0.4 + transmission * 0.6} />
        <text x={60} y={330} fill={C.faint} fontFamily={F.mono} fontSize={26}>
          LIGHT REACHING THE EYE
        </text>
        <rect x={500} y={306} width={420} height={30} rx={8} fill="#0B0D14" stroke={C.panelEdge} />
        <rect x={500} y={306} width={Math.max(4, 420 * transmission)} height={30} rx={8} fill={C.amber} opacity={0.85} />
        <text x={950} y={332} fill={C.amber} fontFamily={F.mono} fontSize={30}>
          {Math.round(transmission * 100)}%
        </text>
        <text x={60} y={380} fill={C.faint} fontFamily={F.mono} fontSize={26}>
          OLED · GENERALLY LESS AFFECTED BY POLARISED LENSES
        </text>
      </svg>
      <Sub text="Rotate the phone ninety degrees and an LCD can go dark while the world stays bright." at={14} />
    </Wrap>
  );
};

const DARKMODE: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const veil = clamp01(p * 1.25) * 0.75;
  const card = (dark: boolean) => (
    <div style={{ width: 600 }}>
      <div
        style={{
          position: "relative",
          height: 320,
          borderRadius: 24,
          overflow: "hidden",
          border: `1px solid ${C.panelEdge}`,
          backgroundColor: dark ? "#05060A" : "#F2F3F7",
        }}
      >
        <div style={{ padding: 30, display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            style={{
              width: 150,
              height: 22,
              borderRadius: 5,
              backgroundColor: dark ? C.cyan : "#1E2430",
            }}
          />
          {[0.9, 0.7, 0.82, 0.5].map((w, i) => (
            <div
              key={i}
              style={{
                width: `${w * 100}%`,
                height: 16,
                borderRadius: 4,
                backgroundColor: dark ? "rgba(237,239,245,0.9)" : "rgba(20,24,32,0.85)",
              }}
            />
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(140deg, rgba(214,230,255,0.95), rgba(214,230,255,0.35) 55%, transparent)",
            opacity: veil,
          }}
        />
      </div>
      <div style={{ marginTop: 14, fontFamily: F.mono, fontSize: 28, color: dark ? C.violet : C.green }}>
        {dark ? "DARK MODE" : "LIGHT MODE"}
      </div>
    </div>
  );
  return (
    <Wrap>
      <Mono text="THE SAME REFLECTION ON BOTH" at={0} />
      <div style={{ display: "flex", gap: 60 }}>
        {card(true)}
        {card(false)}
      </div>
      <Sub
        text="Dark mode saves power on OLED. In direct sun it usually costs contrast, because the dark field is where the sky shows up."
        at={16}
      />
    </Wrap>
  );
};

const ANGLE: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const tilt = ((14 + p * 26) * Math.PI) / 180;
  const P = { x: 640, y: 340 };
  const sun = { x: 150, y: 80 };
  const eye = { x: 1160, y: 150 };
  const dx = P.x - sun.x;
  const dy = P.y - sun.y;
  const len = Math.hypot(dx, dy);
  const dv = { x: dx / len, y: dy / len };
  const n = { x: Math.sin(tilt), y: -Math.cos(tilt) };
  const dot = dv.x * n.x + dv.y * n.y;
  const r = { x: dv.x - 2 * dot * n.x, y: dv.y - 2 * dot * n.y };
  const ex = eye.x - P.x;
  const ey = eye.y - P.y;
  const t = Math.max(0, ex * r.x + ey * r.y);
  const cx = P.x + r.x * t;
  const cy = P.y + r.y * t;
  const dist = Math.hypot(eye.x - cx, eye.y - cy);
  const glare = clamp01(1 - dist / 280);
  const tangent = { x: Math.cos(tilt), y: Math.sin(tilt) };
  const dash = -frame * 2.4;
  return (
    <Wrap>
      <Mono text="GLARE IS GEOMETRY · THE MIRROR ANGLE" at={0} />
      <svg width={1300} height={430} viewBox="0 0 1300 430">
        <circle cx={sun.x} cy={sun.y} r={40} fill={C.amber} opacity={0.9} />
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + frame / 180;
          return (
            <line
              key={i}
              x1={sun.x + Math.cos(a) * 50}
              y1={sun.y + Math.sin(a) * 50}
              x2={sun.x + Math.cos(a) * 66}
              y2={sun.y + Math.sin(a) * 66}
              stroke={C.amber}
              strokeWidth={4}
              opacity={0.6}
            />
          );
        })}
        <text x={110} y={40} fill={C.amber} fontFamily={F.mono} fontSize={28}>
          SUN
        </text>
        <line
          x1={P.x - tangent.x * 280}
          y1={P.y - tangent.y * 280}
          x2={P.x + tangent.x * 280}
          y2={P.y + tangent.y * 280}
          stroke={C.cyan}
          strokeWidth={7}
          strokeLinecap="round"
        />
        <text x={440} y={400} fill={C.cyan} fontFamily={F.mono} fontSize={26}>
          GLASS
        </text>
        <line
          x1={sun.x + 40}
          y1={sun.y + 34}
          x2={P.x}
          y2={P.y}
          stroke={C.amber}
          strokeWidth={3}
          strokeDasharray="12 10"
          strokeDashoffset={dash}
        />
        <line
          x1={P.x}
          y1={P.y}
          x2={P.x + r.x * 560}
          y2={P.y + r.y * 560}
          stroke={C.amber}
          strokeWidth={2 + glare * 5}
          strokeDasharray="12 10"
          strokeDashoffset={dash}
          opacity={0.3 + glare * 0.7}
        />
        <ellipse cx={eye.x} cy={eye.y} rx={44} ry={26} fill="none" stroke={C.text} strokeWidth={3} />
        <circle cx={eye.x} cy={eye.y} r={11} fill={C.text} />
        <text x={eye.x - 40} y={eye.y - 48} fill={C.text} fontFamily={F.mono} fontSize={26}>
          YOUR EYE
        </text>
        <text x={880} y={60} fill={C.faint} fontFamily={F.mono} fontSize={28}>
          TILT {Math.round((tilt * 180) / Math.PI)}°
        </text>
      </svg>
      <div style={{ display: "flex", alignItems: "center", gap: 24, width: 1100 }}>
        <div style={{ fontFamily: F.mono, fontSize: 28, color: C.amber, width: 220 }}>GLARE AT EYE</div>
        <div
          style={{
            flex: 1,
            height: 26,
            borderRadius: 7,
            backgroundColor: "#0B0D14",
            border: `1px solid ${C.panelEdge}`,
            overflow: "hidden",
          }}
        >
          <div style={{ width: `${glare * 100}%`, height: 26, backgroundColor: C.amber, opacity: 0.85 }} />
        </div>
      </div>
      <Sub text="Tilt the phone, or turn your back to the sun, and the reflection moves off the text." at={16} />
    </Wrap>
  );
};

const COAT: Array<{ label: string; coat: boolean; matte: boolean; color: string; refl: number }> = [
  { label: "BARE GLASS", coat: false, matte: false, color: C.amber, refl: 1 },
  { label: "ANTI-REFLECTIVE", coat: true, matte: false, color: C.green, refl: 0.3 },
  { label: "MATTE FILM", coat: false, matte: true, color: C.cyan, refl: 0.4 },
];

const COATINGS: React.FC = () => {
  const { frame } = useT();
  const dash = -frame * 2;
  return (
    <Wrap>
      <Mono text="COATINGS CHANGE WHERE THE LIGHT GOES" at={0} />
      <div style={{ display: "flex", gap: 50 }}>
        {COAT.map((c, i) => (
          <Panel key={c.label} width={520} at={6 + i * 10} accent={c.color}>
            <svg width={440} height={240} viewBox="0 0 440 240">
              <line
                x1={60}
                y1={20}
                x2={210}
                y2={110}
                stroke={C.text}
                strokeWidth={3}
                strokeDasharray="10 8"
                strokeDashoffset={dash}
              />
              <line x1={30} y1={130} x2={410} y2={130} stroke={C.dim} strokeWidth={3} />
              {c.coat ? <line x1={30} y1={118} x2={410} y2={118} stroke={c.color} strokeWidth={5} /> : null}
              {c.matte ? (
                <line
                  x1={30}
                  y1={118}
                  x2={410}
                  y2={118}
                  stroke={c.color}
                  strokeWidth={5}
                  strokeDasharray="4 6"
                />
              ) : null}
              {c.matte
                ? [0, 1, 2, 3, 4].map((k) => (
                    <line
                      key={k}
                      x1={210}
                      y1={118}
                      x2={270 + k * 24}
                      y2={30 + k * 9}
                      stroke={c.color}
                      strokeWidth={2}
                      opacity={0.55}
                    />
                  ))
                : (
                  <line
                    x1={210}
                    y1={118}
                    x2={330}
                    y2={30}
                    stroke={c.color}
                    strokeWidth={c.coat ? 2 : 5}
                    opacity={c.refl}
                  />
                )}
              <line
                x1={210}
                y1={130}
                x2={210}
                y2={215}
                stroke={C.cyan}
                strokeWidth={3}
                strokeDasharray="10 8"
                strokeDashoffset={dash}
                opacity={0.7}
              />
              <rect x={120} y={215} width={180} height={14} rx={4} fill={C.cyan} opacity={0.4} />
            </svg>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: c.color, marginTop: 8 }}>{c.label}</div>
          </Panel>
        ))}
      </div>
      <Sub text="A coating can cancel some reflection or scatter it. It cannot add light to the image." at={16} />
    </Wrap>
  );
};

const ADVICE: React.FC = () => {
  const { frame } = useT();
  const items: Array<[string, string, string]> = [
    ["FIND SHADE", "the reflection is the sky, so remove the sky", C.green],
    ["RAISE THE BRIGHTNESS", "peak is temporary, but use what the panel gives", C.cyan],
    ["PREFER LIGHT MODE OUTDOORS", "dark fields become mirrors", C.amber],
    ["CHECK YOUR SUNGLASSES", "if the screen goes black, rotate it", C.violet],
  ];
  return (
    <Wrap>
      <Mono text="WHAT ACTUALLY HELPS" at={0} />
      {items.map(([t, s, col], i) => (
        <Panel
          key={t}
          width={1150}
          at={i * 10}
          accent={col}
          style={{ transform: `translateX(${Math.sin(frame / 40 + i) * 3}px)` }}
        >
          <div style={{ fontFamily: F.sans, fontSize: 42, fontWeight: 800, color: col }}>{t}</div>
          <div style={{ fontFamily: F.sans, fontSize: 28, color: C.dim, marginTop: 8 }}>{s}</div>
        </Panel>
      ))}
    </Wrap>
  );
};

const END: React.FC = () => (
  <Wrap>
    <Statement lines={["The screen isn't broken.", "The sun is just very bright."]} accent={1} size={96} />
    <Sub
      text="Your eye adapts to the sun, the glass reflects it, and the panel spends its brightness on heat. Change the conditions, not the phone."
      at={14}
    />
    <Mono text="COGNIVISIONARY" at={30} color={C.cyan} />
  </Wrap>
);

/* ------------------------------------------------------------------ map -- */

const SCENE: Record<Kind, React.FC> = {
  hook: HOOK,
  eye: EYE,
  lux: LUX,
  nits: NITS,
  contrast: CONTRAST,
  mirror: MIRROR,
  black: BLACK,
  oled: OLED,
  heat: HEAT,
  polar: POLAR,
  darkmode: DARKMODE,
  angle: ANGLE,
  coatings: COATINGS,
  advice: ADVICE,
  end: END,
};

export const ScreenSunlightScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const S = SCENE[kind];
  return <S />;
};
