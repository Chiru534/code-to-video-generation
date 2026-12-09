import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement, Panel, prog, wobble } from "../../kit/film";

/* Why wireless earbuds lag: the sound is packetised, compressed, buffered and
 * sometimes sent twice. The delay is a design decision, not a broken speaker.
 *
 * Claim labels on screen:
 *   ILLUSTRATIVE   a drawing of the stages, not a measurement of your buds
 *   SCHEMATIC      a simplified picture of the radio band
 *
 * Text sizes: nothing under 26px. The bottom 140px belong to the rail. */

export type Kind =
  | "hook"
  | "packets"
  | "codec"
  | "tradeoff"
  | "jitter"
  | "buffer"
  | "retransmit"
  | "budget"
  | "sync"
  | "gaming"
  | "range"
  | "interference"
  | "design"
  | "advice"
  | "end";

const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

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

/* ------------------------------------------------------------- graphics -- */

const wave = (w: number, h: number, amp: number, phase: number, cycles = 6, n = 180) => {
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    const y = h / 2 + Math.sin((i / n) * Math.PI * 2 * cycles + phase) * amp;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
};

const Packet: React.FC<{ label?: string; color?: string; size?: number; dim?: number }> = ({
  label,
  color = C.cyan,
  size = 48,
  dim = 1,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 8,
      border: `2px solid ${color}`,
      backgroundColor: "rgba(255,255,255,0.03)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: F.mono,
      fontSize: 26,
      color,
      opacity: dim,
      boxSizing: "border-box",
    }}
  >
    {label ?? ""}
  </div>
);

const PhoneIcon: React.FC<{ color?: string }> = ({ color = C.dim }) => (
  <div
    style={{
      width: 84,
      height: 158,
      borderRadius: 16,
      border: `3px solid ${color}`,
      position: "relative",
      boxSizing: "border-box",
      backgroundColor: "rgba(255,255,255,0.02)",
      flex: "none",
    }}
  >
    <div
      style={{
        position: "absolute",
        top: 10,
        left: "50%",
        transform: "translateX(-50%)",
        width: 28,
        height: 5,
        borderRadius: 3,
        backgroundColor: color,
      }}
    />
    <div
      style={{
        position: "absolute",
        bottom: 10,
        left: "50%",
        transform: "translateX(-50%)",
        width: 10,
        height: 10,
        borderRadius: 5,
        border: `2px solid ${color}`,
        boxSizing: "border-box",
      }}
    />
  </div>
);

const EarbudIcon: React.FC<{ color?: string; size?: number }> = ({ color = C.cyan, size = 120 }) => (
  <div style={{ position: "relative", width: size * 0.7, height: size, flex: "none" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: size * 0.6,
        height: size * 0.6,
        borderRadius: "50%",
        border: `3px solid ${color}`,
        backgroundColor: `${color}1A`,
        boxSizing: "border-box",
      }}
    />
    <div
      style={{
        position: "absolute",
        left: size * 0.16,
        top: size * 0.36,
        width: size * 0.22,
        height: size * 0.6,
        borderRadius: 12,
        border: `3px solid ${color}`,
        backgroundColor: `${color}22`,
        boxSizing: "border-box",
      }}
    />
  </div>
);

const Meter: React.FC<{ label: string; value: string; frac: number; color: string }> = ({
  label,
  value,
  frac,
  color,
}) => {
  const { frame } = useT();
  const p = prog(frame, 4, 34);
  return (
    <div style={{ width: 320 }}>
      <div style={{ fontFamily: F.mono, fontSize: 28, color, letterSpacing: "0.1em" }}>{label}</div>
      <div
        style={{
          height: 26,
          borderRadius: 8,
          backgroundColor: "#0B0D14",
          border: `1px solid ${C.panelEdge}`,
          overflow: "hidden",
          marginTop: 10,
        }}
      >
        <div
          style={{
            width: `${Math.max(3, Math.min(1, frac) * p * 100)}%`,
            height: 26,
            borderRadius: 7,
            backgroundColor: color,
          }}
        />
      </div>
      <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 8 }}>{value}</div>
    </div>
  );
};

/* ----------------------------------------------------------------- text -- */

const HOOK: React.FC = () => {
  const { frame, d } = useT();
  const late = prog(frame, Math.round(d * 0.35), Math.round(d * 0.25));
  return (
    <Wrap>
      <Mono text="WHY WIRELESS EARBUDS LAG" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
        <PhoneIcon />
        <div style={{ position: "relative", width: 440, height: 84 }}>
          <div style={{ position: "absolute", top: 40, left: 0, right: 0, height: 2, backgroundColor: C.panelEdge }} />
          {[0, 1, 2, 3].map((i) => {
            const x = (frame * 3.2 + i * 110) % 440;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x,
                  top: 31,
                  width: 20,
                  height: 20,
                  borderRadius: 5,
                  backgroundColor: C.cyan,
                  opacity: 0.85,
                }}
              />
            );
          })}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              fontFamily: F.mono,
              fontSize: 26,
              letterSpacing: "0.16em",
              color: C.faint,
            }}
          >
            PACKETS
          </div>
        </div>
        <EarbudIcon />
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 36 }}>
        <div
          style={{
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 110,
            letterSpacing: "-0.05em",
            color: C.green,
          }}
        >
          CONNECTED
        </div>
        <div
          style={{
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 110,
            letterSpacing: "-0.05em",
            color: C.amber,
            opacity: late,
            transform: `translateY(${(1 - late) * 18}px)`,
          }}
        >
          LATE
        </div>
      </div>
      <Statement lines={["The gap is a queue."]} size={64} at={Math.round(d * 0.5)} />
    </Wrap>
  );
};

const PACKETS: React.FC = () => {
  const { frame } = useT();
  const travel = 820;
  return (
    <Wrap>
      <Mono text="BLUETOOTH AUDIO IS PACKETISED" at={0} />
      <svg width={1240} height={120} viewBox="0 0 1240 120">
        <polyline points={wave(1240, 120, 34, frame / 5)} fill="none" stroke={C.cyan} strokeWidth={3} opacity={0.55} />
      </svg>
      <div style={{ position: "relative", width: 1240, height: 110 }}>
        <div style={{ position: "absolute", top: 54, left: 0, width: travel, height: 2, backgroundColor: C.panelEdge }} />
        {Array.from({ length: 8 }).map((_, i) => {
          const x = (frame * 5 + i * 118) % travel;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: 30 }}>
              <Packet
                label={String(i + 1).padStart(2, "0")}
                dim={0.4 + 0.6 * Math.min(1, x / (travel * 0.8))}
              />
            </div>
          );
        })}
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 8,
            width: 340,
            height: 94,
            borderRadius: 14,
            border: `2px solid ${C.amber}66`,
            backgroundColor: "rgba(251,191,36,0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.amber }}>BUFFER</div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 16,
                height: 44,
                borderRadius: 4,
                backgroundColor: C.amber,
                opacity: Math.max(0.12, Math.min(1, (frame / 30) * 0.6 - i * 0.6)),
              }}
            />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 80 }}>
        <Mono text="SENT IN ORDER" />
        <Mono text="PLAYED ON A CLOCK" color={C.amber} />
      </div>
      <Sub
        text="Each packet carries a slice of sound. The earbud cannot play a slice it has not received yet."
        at={12}
      />
    </Wrap>
  );
};

const CODEC: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const stages = ["CAPTURE", "ENCODE", "RADIO", "DECODE", "DRIVER"];
  const active = Math.min(stages.length - 1, Math.floor(p * stages.length));
  return (
    <Wrap>
      <Mono text="EVERY PACKET IS COMPRESSED" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {stages.map((s, i) => (
          <React.Fragment key={s}>
            <div
              style={{
                padding: "14px 20px",
                borderRadius: 12,
                border: `2px solid ${i === active ? C.cyan : C.panelEdge}`,
                backgroundColor: i === active ? "rgba(34,211,238,0.10)" : C.panel,
                fontFamily: F.mono,
                fontSize: 28,
                letterSpacing: "0.08em",
                color: i === active ? C.cyan : C.dim,
                transform: `translateY(${i === active ? -6 : 0}px)`,
              }}
            >
              {s}
            </div>
            {i < stages.length - 1 ? (
              <div style={{ fontFamily: F.mono, fontSize: 30, color: C.faint }}>→</div>
            ) : null}
          </React.Fragment>
        ))}
      </div>
      <div style={{ display: "flex", gap: 24 }}>
        {[
          ["SBC", "the baseline", C.dim],
          ["AAC", "common on phones", C.cyan],
          ["LC3", "newer, leaner", C.violet],
        ].map(([name, note, col], i) => (
          <div
            key={name}
            style={{
              width: 300,
              padding: "18px 22px",
              borderRadius: 14,
              border: `1px solid ${col}55`,
              backgroundColor: "rgba(255,255,255,0.02)",
              opacity: prog(frame, 10 + i * 8, 16),
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 40, color: col }}>{name}</div>
            <div style={{ fontFamily: F.sans, fontSize: 28, color: C.dim, marginTop: 6 }}>{note}</div>
          </div>
        ))}
      </div>
      <Sub
        text="A codec spends time to save bits. The bits travel; the work happens twice, once at each end."
        at={16}
      />
    </Wrap>
  );
};

const TRADEOFF: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  return (
    <Wrap>
      <Mono text="COMPRESSION IS A TRADE" at={0} />
      <div style={{ display: "flex", gap: 70, alignItems: "flex-start" }}>
        <Meter label="AIRTIME SAVED" value="smaller packets" frac={0.35 + p * 0.45} color={C.green} />
        <Meter label="CHIP WORK" value="more to encode" frac={0.92 - p * 0.38} color={C.violet} />
        <Meter label="DELAY" value="low-latency mode" frac={0.85 - p * 0.55} color={C.amber} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: "0.18em" }}>QUALITY</div>
        <div style={{ position: "relative", width: 720, height: 8, borderRadius: 4, backgroundColor: C.panelEdge }}>
          <div
            style={{
              position: "absolute",
              left: p * 660,
              top: -12,
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: C.cyan,
            }}
          />
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: "0.18em" }}>SPEED</div>
      </div>
      <Tag text="ILLUSTRATIVE TRADE · NOT A MEASUREMENT" color={C.amber} at={18} />
      <Sub
        text="There is no free lunch: the bits you save are paid for in processing, and the delay you cut is paid for in robustness."
        at={22}
      />
    </Wrap>
  );
};

const JITTER: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const arrivals = Array.from({ length: 14 }).map((_, i) => {
    const t = i / 13;
    const wob = (wobble(i + 3, 7) - 0.5) * 0.05;
    return Math.min(1, Math.max(0, t + wob));
  });
  return (
    <Wrap>
      <Mono text="PACKETS DO NOT ARRIVE ON A METRONOME" at={0} />
      <div style={{ position: "relative", width: 1240, height: 220 }}>
        <div style={{ position: "absolute", top: 110, left: 0, right: 0, height: 2, backgroundColor: C.panelEdge }} />
        {arrivals.map((t, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: t * 1140,
              top: 62,
              width: 3,
              height: 48,
              backgroundColor: C.cyan,
              opacity: p > t * 0.85 ? 1 : 0,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 130,
            fontFamily: F.mono,
            fontSize: 26,
            color: C.faint,
            letterSpacing: "0.16em",
          }}
        >
          ARRIVAL: UNEVEN
        </div>
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (i / 13) * 1140,
              top: 170,
              width: 3,
              height: 26,
              backgroundColor: C.amber,
              opacity: p > (i / 13) * 0.85 ? 1 : 0.15,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 202,
            fontFamily: F.mono,
            fontSize: 26,
            color: C.amber,
            letterSpacing: "0.16em",
          }}
        >
          PLAYBACK: STEADY
        </div>
      </div>
      <Sub
        text="The buffer absorbs the difference. Everything that arrives early waits; everything that arrives late is a problem."
        at={14}
      />
    </Wrap>
  );
};

const BUFFER: React.FC = () => {
  const { frame, d } = useT();
  const p = Math.min(1, frame / (d * 0.8));
  const fillBig = Math.min(10, 3 + Math.floor(p * 7));
  const fillSmall = Math.min(3, 1 + Math.floor(p * 2));
  const risky = p > 0.55;
  return (
    <Wrap>
      <Mono text="THE WAITING ROOM IS THE DELAY" at={0} />
      <div style={{ display: "flex", gap: 48 }}>
        <Panel width={560} at={6} accent={C.cyan}>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.cyan, letterSpacing: "0.14em" }}>BIG BUFFER</div>
          <div style={{ display: "flex", gap: 10, margin: "18px 0" }}>
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: 34,
                  height: 56,
                  borderRadius: 6,
                  backgroundColor: i < fillBig ? C.cyan : "rgba(255,255,255,0.06)",
                }}
              />
            ))}
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim }}>smooth · and late</div>
        </Panel>
        <Panel width={560} at={16} accent={risky ? C.red : C.amber}>
          <div
            style={{
              fontFamily: F.mono,
              fontSize: 28,
              color: risky ? C.red : C.amber,
              letterSpacing: "0.14em",
            }}
          >
            SMALL BUFFER
          </div>
          <div style={{ display: "flex", gap: 10, margin: "18px 0" }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                style={{
                  width: 34,
                  height: 56,
                  borderRadius: 6,
                  backgroundColor: i < fillSmall ? (risky ? C.red : C.amber) : "rgba(255,255,255,0.06)",
                }}
              />
            ))}
            <div
              style={{
                width: 34,
                height: 56,
                borderRadius: 6,
                border: `2px dashed ${C.red}`,
                boxSizing: "border-box",
                opacity: risky ? Math.abs(Math.sin(frame / 4)) : 0,
              }}
            />
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim }}>
            {risky ? "quick · and fragile" : "quick · less room"}
          </div>
        </Panel>
      </div>
      <Sub
        text="Buffer size is a policy, not a law of physics. It decides whether a hiccup is smoothed or heard."
        at={20}
      />
    </Wrap>
  );
};

const RETRANSMIT: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const resend = Math.min(1, Math.max(0, (p - 0.3) / 0.5));
  const copyArrives = resend > 0.65;
  return (
    <Wrap>
      <Mono text="LOST? SEND IT AGAIN" at={0} />
      <div style={{ position: "relative", width: 1240, height: 240 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 36,
            fontFamily: F.mono,
            fontSize: 26,
            color: C.faint,
            letterSpacing: "0.16em",
          }}
        >
          SENT
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 152,
            fontFamily: F.mono,
            fontSize: 26,
            color: C.faint,
            letterSpacing: "0.16em",
          }}
        >
          PLAYED
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 190 + i * 190, top: 24 }}>
            <Packet label={String(i + 1)} color={i === 2 ? C.red : C.cyan} dim={i === 2 ? 0.45 : 1} />
          </div>
        ))}
        {Array.from({ length: 5 }).map((_, i) => {
          const missing = i === 2;
          const filled = !missing || copyArrives;
          return (
            <div key={i} style={{ position: "absolute", left: 190 + i * 190, top: 132 }}>
              {filled ? (
                <Packet label={String(i + 1)} color={missing ? C.amber : C.cyan} />
              ) : (
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 8,
                    border: `2px dashed ${C.red}66`,
                    boxSizing: "border-box",
                  }}
                />
              )}
            </div>
          );
        })}
        <div
          style={{
            position: "absolute",
            left: 560,
            top: 0,
            fontFamily: F.mono,
            fontSize: 26,
            color: C.red,
            opacity: prog(frame, 16, 12) * (1 - (copyArrives ? 0.4 : 0)),
          }}
        >
          LOST TO INTERFERENCE
        </div>
        <div
          style={{
            position: "absolute",
            left: 570,
            top: 200,
            fontFamily: F.mono,
            fontSize: 26,
            color: C.amber,
            opacity: resend,
          }}
        >
          ↺ RESEND · THE GAP IS THE DELAY
        </div>
      </div>
      <Sub text="The copy is correct, and late. Correct is not the same as on time." at={12} />
    </Wrap>
  );
};

const SLOTS = [
  { who: "CAPTURE", ms: 8, color: C.dim },
  { who: "ENCODE", ms: 26, color: C.cyan },
  { who: "RADIO", ms: 16, color: C.violet },
  { who: "BUFFER", ms: 58, color: C.amber },
  { who: "RESEND", ms: 18, color: C.pink },
  { who: "DECODE", ms: 26, color: C.green },
  { who: "DRIVER", ms: 10, color: C.dim },
];
const TOTAL_MS = SLOTS.reduce((n, s) => n + s.ms, 0);

const BUDGET: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  return (
    <Wrap>
      <Mono text="WHERE THE MILLISECONDS GO" at={0} />
      <div style={{ width: 1240 }}>
        <div
          style={{
            display: "flex",
            height: 86,
            borderRadius: 12,
            overflow: "hidden",
            border: `1px solid ${C.panelEdge}`,
            backgroundColor: "#0B0D14",
          }}
        >
          {SLOTS.map((s, i) => (
            <div
              key={s.who}
              style={{
                width: `${(s.ms / TOTAL_MS) * 100 * Math.min(1, Math.max(0, p * 1.5 - i * 0.06))}%`,
                height: 86,
                backgroundColor: s.color,
                opacity: 0.85,
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>0 ms</div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>the lag you hear</div>
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "12px 34px",
          width: 1240,
        }}
      >
        {SLOTS.map((s, i) => (
          <div
            key={s.who}
            style={{ display: "flex", alignItems: "center", gap: 10, opacity: prog(frame, i * 6, 14) }}
          >
            <div style={{ width: 18, height: 18, borderRadius: 4, backgroundColor: s.color }} />
            <div style={{ fontFamily: F.mono, fontSize: 27, color: C.dim }}>
              {s.who} {s.ms}
            </div>
          </div>
        ))}
      </div>
      <Tag text="ILLUSTRATIVE BUDGET · VALUES VARY BY DEVICE" color={C.amber} at={20} />
      <Sub
        text="Most of these stages are not audio at all. They are transport, waiting, and recovery."
        at={24}
      />
    </Wrap>
  );
};

const SYNC: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const lag = 120 * (1 - Math.min(1, p * 1.3));
  return (
    <Wrap>
      <Mono text="VIDEO APPS HIDE IT" at={0} />
      <div style={{ width: 1240 }}>
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: "0.16em" }}>PICTURE</div>
        <div style={{ display: "flex", gap: 6, marginTop: 8, transform: `translateX(${lag}px)` }}>
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 68,
                height: 40,
                borderRadius: 6,
                backgroundColor: C.violet,
                opacity: 0.35 + 0.5 * ((i + Math.floor(frame / 6)) % 3 === 0 ? 1 : 0.2),
              }}
            />
          ))}
        </div>
        <div style={{ height: 22 }} />
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: "0.16em" }}>SOUND</div>
        <svg width={1240} height={70} style={{ marginTop: 8 }}>
          <polyline points={wave(1240, 70, 22, frame / 4)} fill="none" stroke={C.cyan} strokeWidth={3} />
        </svg>
      </div>
      <div style={{ display: "flex", gap: 40, alignItems: "baseline" }}>
        <Mono text={lag > 8 ? "PICTURE HELD BACK…" : "ALIGNED"} color={lag > 8 ? C.amber : C.green} />
        <Mono text="GAMES CANNOT WAIT" color={C.red} at={Math.round(d * 0.62)} />
      </div>
      <Sub
        text="Streaming video can afford to delay the picture. A game cannot: its frames answer what you just did."
        at={14}
      />
    </Wrap>
  );
};

const GAMING: React.FC = () => {
  const { frame, d } = useT();
  const on = prog(frame, Math.round(d * 0.32), 18);
  const flicker = 0.5 + 0.5 * Math.sin(frame / 2.2);
  return (
    <Wrap>
      <Mono text="GAMING MODE CUTS THE QUEUE" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 30,
            color: on > 0.5 ? C.green : C.faint,
            letterSpacing: "0.12em",
          }}
        >
          GAMING MODE
        </div>
        <div
          style={{
            width: 130,
            height: 62,
            borderRadius: 31,
            border: `2px solid ${on > 0.5 ? C.green : C.panelEdge}`,
            backgroundColor: "rgba(255,255,255,0.03)",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 7,
              left: 7 + on * 68,
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: on > 0.5 ? C.green : C.dim,
            }}
          />
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 28, color: on > 0.5 ? C.green : C.faint }}>
          {on > 0.5 ? "ON" : "OFF"}
        </div>
      </div>
      <div style={{ display: "flex", gap: 60 }}>
        <Meter label="BUFFER" value="queue length" frac={1 - on * 0.62} color={C.cyan} />
        <Meter label="LATENCY" value="delay" frac={1 - on * 0.6} color={C.amber} />
        <Meter
          label="DROPOUT RISK"
          value={on > 0.5 ? "when the band is busy" : "room to spare"}
          frac={0.15 + on * 0.75}
          color={C.red}
        />
      </div>
      <div
        style={{
          height: 8,
          width: 1240,
          borderRadius: 4,
          backgroundColor: C.red,
          opacity: on > 0.5 ? 0.25 + flicker * 0.3 : 0,
        }}
      />
      <Sub
        text="Shortening the buffer buys responsiveness with the same coin it is made of: slack."
        at={16}
      />
    </Wrap>
  );
};

const RANGE: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const dist = 120 + p * 520;
  const strength = Math.max(0.08, 1 - p * 0.85);
  return (
    <Wrap>
      <Mono text="DISTANCE EATS SIGNAL" at={0} />
      <div style={{ position: "relative", width: 1240, height: 260 }}>
        <div style={{ position: "absolute", left: 40, top: 60 }}>
          <PhoneIcon />
        </div>
        <div style={{ position: "absolute", left: 40 + dist, top: 70 }}>
          <EarbudIcon />
        </div>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 130 + dist * 0.4 - i * 30,
              top: 110 - i * 30,
              width: 60 + i * 60,
              height: 60 + i * 60,
              borderRadius: "50%",
              border: `2px solid ${C.cyan}`,
              opacity: strength * (0.4 - i * 0.1),
            }}
          />
        ))}
        <div style={{ position: "absolute", left: 40, top: 230, fontFamily: F.mono, fontSize: 26, color: C.faint }}>
          PHONE
        </div>
        <div
          style={{
            position: "absolute",
            left: 40 + dist - 20,
            top: 230,
            fontFamily: F.mono,
            fontSize: 26,
            color: C.faint,
          }}
        >
          EARBUD
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              width: 34,
              height: 30 + i * 22,
              borderRadius: 6,
              backgroundColor: i < Math.ceil(strength * 5) ? C.green : C.panelEdge,
            }}
          />
        ))}
        <div
          style={{
            marginLeft: 24,
            fontFamily: F.mono,
            fontSize: 28,
            color: strength < 0.4 ? C.red : C.dim,
          }}
        >
          {strength < 0.4 ? "MORE RESENDS" : "LINK MARGIN"}
        </div>
      </div>
      <Sub
        text="A pocket, a wall, or your own body absorbs the signal. A weaker link means more lost packets, and more waiting."
        at={12}
      />
    </Wrap>
  );
};

const INTERFERENCE: React.FC = () => {
  const { frame } = useT();
  const bands = [
    { name: "WI-FI", at: 0.22, w: 0.16, color: C.cyan },
    { name: "MICROWAVE", at: 0.5, w: 0.08, color: C.amber },
    { name: "OTHER EARBUDS", at: 0.72, w: 0.12, color: C.violet },
    { name: "USB NOISE", at: 0.9, w: 0.05, color: C.pink },
  ];
  const hop = 0.1 + Math.abs(Math.sin(frame / 17)) * 0.8;
  return (
    <Wrap>
      <Mono text="THE BAND IS CROWDED" at={0} />
      <svg width={1240} height={300} viewBox="0 0 1240 300">
        <line x1={60} y1={240} x2={1180} y2={240} stroke={C.panelEdge} strokeWidth={2} />
        {[0, 0.02, 0.04, 0.06, 0.08, 0.1].map((t) => (
          <g key={t}>
            <line x1={60 + t * 11200} y1={240} x2={60 + t * 11200} y2={250} stroke={C.panelEdge} strokeWidth={2} />
            <text x={60 + t * 11200 - 30} y={282} fill={C.faint} fontFamily={F.mono} fontSize={26}>
              {(2.4 + t).toFixed(2)}
            </text>
          </g>
        ))}
        {bands.map((b) => {
          const cx = 60 + b.at * 1120;
          const w = b.w * 1120;
          const h = 90 + Math.sin(frame / 10 + b.at * 20) * 18;
          return (
            <g key={b.name}>
              <path
                d={`M ${cx - w} 240 Q ${cx} ${240 - h * 2} ${cx + w} 240 Z`}
                fill={`${b.color}22`}
                stroke={`${b.color}88`}
                strokeWidth={2}
              />
              <text x={cx - w + 6} y={200} fill={b.color} fontFamily={F.mono} fontSize={26}>
                {b.name}
              </text>
            </g>
          );
        })}
        <circle cx={60 + hop * 1120} cy={240} r={10} fill={C.green} />
        <text x={60 + hop * 1120 - 20} y={222} fill={C.green} fontFamily={F.mono} fontSize={26}>
          LINK
        </text>
      </svg>
      <Sub
        text="Bluetooth hops between channels to dodge traffic. When every channel is busy, there is nowhere to hop."
        at={12}
      />
      <Tag text="SCHEMATIC SPECTRUM · NOT A SCAN" color={C.amber} at={16} />
    </Wrap>
  );
};

const DESIGN: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const rows: Array<{ title: string; color: string; n: number; note: string }> = [
    { title: "SMALL BUFFER", color: C.green, n: 3, note: "answers fast, forgives little" },
    { title: "BIG BUFFER", color: C.amber, n: 10, note: "steady, and behind" },
  ];
  return (
    <Wrap>
      <Mono text="SAME SPEAKER, DIFFERENT FEEL" at={0} />
      <div style={{ display: "flex", gap: 40 }}>
        {rows.map((r, k) => (
          <Panel key={r.title} width={560} at={k * 10} accent={r.color}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <EarbudIcon color={r.color} size={86} />
              <div style={{ fontFamily: F.mono, fontSize: 30, color: r.color }}>{r.title}</div>
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 22, position: "relative" }}>
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 26,
                    height: 44,
                    borderRadius: 5,
                    backgroundColor: i < r.n ? r.color : "rgba(255,255,255,0.05)",
                  }}
                />
              ))}
              <div
                style={{
                  position: "absolute",
                  left: Math.min(11, r.n + p * 1.5) * 34,
                  top: -10,
                  width: 3,
                  height: 64,
                  backgroundColor: C.text,
                  opacity: 0.7,
                }}
              />
            </div>
            <div style={{ fontFamily: F.sans, fontSize: 34, color: C.text, marginTop: 16 }}>{r.note}</div>
          </Panel>
        ))}
      </div>
      <Sub
        text="The driver can be identical. What changes is how long the design is willing to wait, and what it does when the wait runs long."
        at={20}
      />
    </Wrap>
  );
};

const ADVICE: React.FC = () => {
  const { frame } = useT();
  const items = [
    ["KEEP THE PHONE CLOSE", "distance costs resends", C.green],
    ["CLEAR THE PATH", "a body is a wall at 2.4 GHz", C.cyan],
    ["USE LOW-LATENCY MODE", "when the app offers it", C.amber],
  ] as const;
  return (
    <Wrap>
      <Mono text="WHAT ACTUALLY HELPS" at={0} />
      {items.map(([t, s, col], i) => (
        <Panel
          key={t}
          width={1050}
          at={i * 12}
          accent={col as string}
          style={{ transform: `translateX(${Math.sin(frame / 40 + i) * 3}px)` }}
        >
          <div style={{ fontFamily: F.sans, fontSize: 46, fontWeight: 800, color: col as string }}>{t}</div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 8 }}>{s}</div>
        </Panel>
      ))}
    </Wrap>
  );
};

const END: React.FC = () => (
  <Wrap>
    <Statement lines={["It isn't slow.", "It's careful."]} accent={1} size={110} />
    <Sub text="The lag is the price of the packets arriving at all." at={14} />
    <Mono text="COGNIVISIONARY" at={30} color={C.cyan} />
  </Wrap>
);

/* ------------------------------------------------------------------ map -- */

const SCENE: Record<Kind, React.FC> = {
  hook: HOOK,
  packets: PACKETS,
  codec: CODEC,
  tradeoff: TRADEOFF,
  jitter: JITTER,
  buffer: BUFFER,
  retransmit: RETRANSMIT,
  budget: BUDGET,
  sync: SYNC,
  gaming: GAMING,
  range: RANGE,
  interference: INTERFERENCE,
  design: DESIGN,
  advice: ADVICE,
  end: END,
};

export const EarbudLagScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const S = SCENE[kind];
  return <S />;
};
