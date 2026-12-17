import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement, Panel, prog } from "../../kit/film";
import { ph, lin, rnd, wobble } from "../../kit/core";

/* Quantum teleportation: the original is destroyed and the state is rebuilt
 * elsewhere from a spent entangled pair plus two classical bits.
 *
 * Claim labels on screen:
 *   SCHEMATIC   a simplified drawing of the protocol, not a device blueprint
 *
 * Text sizes: nothing under 26px, in the diagrams either. The bottom 140px
 * belong to the rail. */

export type Kind =
  | "hook"
  | "transporter"
  | "qubit"
  | "pair"
  | "bell"
  | "bits"
  | "correct"
  | "nolight"
  | "clone"
  | "spent"
  | "fibre"
  | "loss"
  | "internet"
  | "limit"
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
        fontSize: Math.max(26, size),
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

/** A small state dot: a circle with a label, optionally pulsing. */
const Node: React.FC<{
  label: string;
  color: string;
  size?: number;
  pulse?: number;
  dim?: boolean;
}> = ({ label, color, size = 118, pulse = 0, dim = false }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      border: `4px solid ${color}`,
      backgroundColor: `${color}22`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: F.mono,
      fontSize: 30,
      color,
      opacity: dim ? 0.35 : 1,
      transform: `scale(${1 + pulse * 0.06})`,
      boxSizing: "border-box",
      flexShrink: 0,
    }}
  >
    {label}
  </div>
);

/* ----------------------------------------------------------------- scenes -- */

const HOOK: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const travel = (frame * 4) % 1100;
  return (
    <Wrap>
      <Mono text="NOT MATTER TRANSPORT" at={0} />
      <div
        style={{
          fontFamily: F.sans,
          fontWeight: 800,
          fontSize: 240,
          letterSpacing: "-0.05em",
          color: C.cyan,
          lineHeight: 1,
          transform: `scale(${1 + Math.sin(p * Math.PI * 2) * 0.015})`,
        }}
      >
        2 BITS
      </div>
      <div style={{ position: "relative", width: 1100, height: 70 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 33, height: 4, backgroundColor: C.panelEdge }} />
        {[0, 1].map((i) => {
          const x = (travel + i * 550) % 1100;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: 18,
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: C.amber,
                opacity: 0.45 + 0.55 * Math.sin(frame / 9 + i * 2.1) ** 2,
              }}
            />
          );
        })}
      </div>
      <Mono text="ZERO ATOMS MOVED" at={10} color={C.text} size={34} />
      <Tag text="THE ORIGINAL IS DESTROYED" color={C.red} at={16} />
    </Wrap>
  );
};

const TRANSPORTER: React.FC = () => {
  const { frame, d } = useT();
  const scanY = (frame * 2.2) % 210;
  const flowX = (frame * 3) % 260;
  const panels = [
    { title: "SCAN", note: "pattern read, body destroyed", color: C.red, at: 0 },
    { title: "CHANNEL", note: "only the pattern travels", color: C.amber, at: 12 },
    { title: "REBUILD", note: "new matter, same pattern", color: C.green, at: 24 },
  ] as const;
  return (
    <Wrap>
      <Mono text="THE TRANSPORTER SHAPE, ON INFORMATION" at={0} />
      <div style={{ display: "flex", alignItems: "stretch", gap: 28 }}>
        {panels.map((pn, idx) => (
          <React.Fragment key={pn.title}>
            {idx > 0 ? (
              <div style={{ display: "flex", alignItems: "center", fontFamily: F.mono, fontSize: 44, color: C.dim }}>
                →
              </div>
            ) : null}
            <Panel width={440} at={pn.at} accent={pn.color}>
              <div style={{ fontFamily: F.mono, fontSize: 34, letterSpacing: "0.14em", color: pn.color }}>
                {pn.title}
              </div>
              <div style={{ position: "relative", height: 210, marginTop: 18, overflow: "hidden" }}>
                {idx === 0 ? (
                  <>
                    <div style={{ position: "absolute", left: 40, top: 20, width: 300, height: 170, borderRadius: 16, border: `3px solid ${C.red}88` }} />
                    <div style={{ position: "absolute", left: 40, top: scanY, width: 300, height: 5, backgroundColor: C.red }} />
                    <div style={{ position: "absolute", left: 40, top: 190, width: 300, height: 3, backgroundColor: C.panelEdge }} />
                  </>
                ) : idx === 1 ? (
                  <>
                    <div style={{ position: "absolute", left: 10, right: 10, top: 100, height: 4, backgroundColor: C.panelEdge }} />
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        style={{
                          position: "absolute",
                          left: (flowX + i * 130) % 340,
                          top: 88,
                          width: 28,
                          height: 28,
                          borderRadius: 14,
                          backgroundColor: C.amber,
                          opacity: 0.5 + 0.5 * Math.abs(Math.sin(frame / 12 + i)),
                        }}
                      />
                    ))}
                  </>
                ) : (
                  Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: 50 + (i % 3) * 110,
                        top: 30 + Math.floor(i / 3) * 80 + Math.sin(frame / 16 + i * 1.3) * 6,
                        width: 84,
                        height: 56,
                        borderRadius: 10,
                        backgroundColor: `${C.green}55`,
                        border: `2px solid ${C.green}`,
                      }}
                    />
                  ))
                )}
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, marginTop: 14, lineHeight: 1.3 }}>
                {pn.note}
              </div>
            </Panel>
          </React.Fragment>
        ))}
      </div>
      <div style={{ width: 980, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
        <div style={{ width: `${lin(frame, d, 0.05, 0.95) * 100}%`, height: 6, backgroundColor: C.cyan }} />
      </div>
      <Tag text="ONLY THE PATTERN MOVES" color={C.cyan} at={20} />
      <Sub text="Same shape, on information. No atoms move towards the destination." at={26} />
    </Wrap>
  );
};

const QUBIT: React.FC = () => {
  const { frame, d } = useT();
  const appear = ph(frame, d, 0, 0.25);
  const ang = frame * 0.022 - Math.PI / 2;
  const cx = 620;
  const cy = 210;
  const r = 150;
  const ex = cx + Math.cos(ang) * r;
  const ey = cy + Math.sin(ang) * r;
  return (
    <Wrap>
      <Mono text="ONE QUBIT: A WEIGHTED BLEND" at={0} />
      <svg width={1240} height={420} viewBox="0 0 1240 420" style={{ overflow: "visible" }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.panelEdge} strokeWidth={3} />
        <ellipse cx={cx} cy={cy} rx={r} ry={52} fill="none" stroke={C.panelEdge} strokeWidth={2} />
        <line x1={cx - r - 30} y1={cy} x2={cx + r + 30} y2={cy} stroke={C.panelEdge} strokeWidth={2} />
        <line x1={cx} y1={cy - r - 24} x2={cx} y2={cy + r + 24} stroke={C.panelEdge} strokeWidth={2} />
        <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={C.cyan} strokeWidth={6} strokeLinecap="round" opacity={appear} />
        <circle cx={ex} cy={ey} r={16} fill={C.amber} opacity={appear} />
        <text x={cx + 18} y={cy - r + 36} fill={C.text} fontFamily={F.mono} fontSize={34}>|0&gt;</text>
        <text x={cx + 18} y={cy + r + 8} fill={C.dim} fontFamily={F.mono} fontSize={34}>|1&gt;</text>
        <text x={cx - r - 120} y={cy - r - 28} fill={C.cyan} fontFamily={F.mono} fontSize={30}>alpha</text>
        <text x={cx + r + 34} y={cy + r + 64} fill={C.amber} fontFamily={F.mono} fontSize={30}>beta</text>
        <text x={40} y={cy - 20} fill={C.faint} fontFamily={F.mono} fontSize={28}>STATE VECTOR</text>
        <text x={40} y={cy + 26} fill={C.faint} fontFamily={F.mono} fontSize={28}>ROTATES FREELY</text>
      </svg>
      <div style={{ fontFamily: F.mono, fontSize: 48, color: C.text }}>
        alpha|0&gt; + beta|1&gt;
      </div>
      <Tag text="SCHEMATIC" at={12} />
    </Wrap>
  );
};

const PAIR: React.FC = () => {
  const { frame } = useT();
  const pulse = 0.5 + 0.5 * Math.sin(frame / 14);
  const travel = (frame * 3.2) % 760;
  return (
    <Wrap>
      <Mono text="AN ENTANGLED PAIR: NEITHER HALF ALONE" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <Node label="A" color={C.cyan} pulse={pulse} />
          <Mono text="ALICE" size={28} />
        </div>
        <div style={{ position: "relative", width: 760, height: 120 }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 56,
              height: 4 + pulse * 4,
              backgroundColor: C.violet,
              opacity: 0.55 + pulse * 0.45,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: travel,
              top: 44,
              width: 30,
              height: 30,
              borderRadius: 15,
              backgroundColor: C.violet,
            }}
          />
          <div style={{ position: "absolute", left: 0, right: 0, top: 92, textAlign: "center", fontFamily: F.mono, fontSize: 28, color: C.dim }}>
            shared over optical fibre
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <Node label="B" color={C.pink} pulse={1 - pulse} />
          <Mono text="BOB" size={28} />
        </div>
      </div>
      <Mono text="ONE JOINT STATE, SHARED AHEAD OF TIME" at={12} color={C.violet} size={30} />
      <Tag text="SCHEMATIC" at={18} />
    </Wrap>
  );
};

const BELL: React.FC = () => {
  const { frame, d } = useT();
  const sweep = lin(frame, d, 0.1, 0.9);
  const stamp = ph(frame, d, 0.45, 0.6);
  const scanX = (frame * 2.6) % 420;
  return (
    <Wrap>
      <Mono text="ALICE MEASURES BOTH TOGETHER" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
        <Panel width={380} at={4} accent={C.cyan}>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.cyan, letterSpacing: "0.1em" }}>UNKNOWN</div>
          <div style={{ position: "relative", height: 120, marginTop: 16 }}>
            <div style={{ position: "absolute", left: 20, top: 10, width: 120, height: 120, borderRadius: 60, border: `5px solid ${C.cyan}`, transform: `rotate(${frame * 0.6}deg)` }} />
            <div style={{ position: "absolute", left: 170, top: 10, width: 120, height: 120, borderRadius: 60, border: `5px solid ${C.violet}`, transform: `scale(${1 + Math.sin(frame / 15) * 0.04})` }} />
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim }}>+ her half of the pair</div>
        </Panel>
        <div style={{ fontFamily: F.mono, fontSize: 48, color: C.dim }}>→</div>
        <Panel width={460} at={14} accent={C.amber}>
          <div style={{ fontFamily: F.mono, fontSize: 30, color: C.amber, letterSpacing: "0.08em" }}>BELL MEASUREMENT</div>
          <div style={{ position: "relative", height: 70, marginTop: 20 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 32, height: 4, backgroundColor: C.panelEdge }} />
            <div style={{ position: "absolute", left: scanX, top: 16, width: 36, height: 36, borderRadius: 18, backgroundColor: C.amber }} />
          </div>
          <div style={{ height: 8, borderRadius: 4, backgroundColor: C.panelEdge, overflow: "hidden" }}>
            <div style={{ width: `${sweep * 100}%`, height: 8, backgroundColor: C.amber }} />
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 12 }}>does not read the state</div>
        </Panel>
        <div style={{ fontFamily: F.mono, fontSize: 48, color: C.dim }}>→</div>
        <div style={{ position: "relative", width: 300, height: 220 }}>
          <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 64, color: C.red, opacity: 0.25 + stamp * 0.75, transform: `rotate(${-8 + stamp * 4}deg) scale(${1 + Math.sin(frame / 20) * 0.02})`, textAlign: "center", lineHeight: 1.15 }}>
            DESTROYED
          </div>
          <svg width={300} height={120} viewBox="0 0 300 120" style={{ position: "absolute", left: 0, top: 60, overflow: "visible" }}>
            <line x1={90} y1={10} x2={210} y2={110} stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={stamp} />
            <line x1={210} y1={10} x2={90} y2={110} stroke={C.red} strokeWidth={10} strokeLinecap="round" opacity={stamp} />
          </svg>
        </div>
      </div>
      <Tag text="MEASUREMENT DESTROYS THE INPUT" color={C.red} at={12} />
    </Wrap>
  );
};

const BITS: React.FC = () => {
  const { frame } = useT();
  const active = Math.floor(frame / 50) % 4;
  const travel = (frame * 3.4) % 980;
  const outcomes = ["00", "01", "10", "11"] as const;
  const notes = ["apply I", "apply X", "apply Z", "apply -iY"] as const;
  return (
    <Wrap>
      <Mono text="TWO ORDINARY CLASSICAL BITS" at={0} />
      <div style={{ display: "flex", gap: 28 }}>
        {outcomes.map((o, i) => (
          <div
            key={o}
            style={{
              width: 220,
              padding: "26px 10px",
              borderRadius: 16,
              border: `3px solid ${i === active ? C.amber : C.panelEdge}`,
              backgroundColor: i === active ? "rgba(251,191,36,0.12)" : C.panel,
              textAlign: "center",
              transform: `scale(${i === active ? 1.06 : 1})`,
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 64, fontWeight: 700, color: i === active ? C.amber : C.dim }}>{o}</div>
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 8 }}>{notes[i]}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "relative", width: 1100, height: 110 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 46, height: 4, backgroundColor: C.amber, opacity: 0.7 }} />
        <div style={{ position: "absolute", left: travel, top: 30, width: 36, height: 36, borderRadius: 18, backgroundColor: C.amber }} />
        <div style={{ position: "absolute", left: 0, top: 0, fontFamily: F.mono, fontSize: 28, color: C.dim }}>ALICE</div>
        <div style={{ position: "absolute", right: 0, top: 0, fontFamily: F.mono, fontSize: 28, color: C.dim }}>BOB</div>
        <div style={{ position: "absolute", left: 220, right: 220, top: 78, textAlign: "center", fontFamily: F.mono, fontSize: 28, color: C.faint }}>
          classical channel · fibre, radio, phone call
        </div>
      </div>
      <Tag text="AT OR BELOW c" color={C.amber} at={14} />
    </Wrap>
  );
};

const CORRECT: React.FC = () => {
  const { frame, d } = useT();
  const active = Math.floor(frame / 55) % 4;
  const land = ph(frame, d, 0.2, 0.75);
  const chips = ["I", "X", "Z", "-iY"] as const;
  const ang = -0.9 + land * 1.15 + Math.sin(frame / 22) * 0.05;
  const cx = 240;
  const cy = 130;
  const r = 92;
  const ex = cx + Math.cos(ang) * r;
  const ey = cy + Math.sin(ang) * r;
  return (
    <Wrap>
      <Mono text="BOB APPLIES THE MATCHING CORRECTION" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
        <svg width={480} height={260} viewBox="0 0 480 260" style={{ overflow: "visible" }}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.panelEdge} strokeWidth={3} />
          <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke={C.panelEdge} strokeWidth={2} />
          <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke={C.panelEdge} strokeWidth={2} />
          <line x1={cx} y1={cy} x2={ex} y2={ey} stroke={C.green} strokeWidth={6} strokeLinecap="round" />
          <circle cx={ex} cy={ey} r={14} fill={C.green} />
          <text x={cx - 190} y={36} fill={C.faint} fontFamily={F.mono} fontSize={28}>BEFORE</text>
          <text x={cx + 110} y={36} fill={C.green} fontFamily={F.mono} fontSize={28}>MATCHES</text>
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", gap: 18 }}>
            {chips.map((c, i) => (
              <div
                key={c}
                style={{
                  width: 110,
                  height: 110,
                  borderRadius: 16,
                  border: `3px solid ${i === active ? C.green : C.panelEdge}`,
                  backgroundColor: i === active ? "rgba(52,211,153,0.14)" : C.panel,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 40,
                  color: i === active ? C.green : C.dim,
                  transform: `scale(${i === active ? 1.08 : 1}) rotate(${Math.sin(frame / 18 + i) * 2}deg)`,
                }}
              >
                {c}
              </div>
            ))}
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 34, color: C.dim, maxWidth: 520, lineHeight: 1.3 }}>
            A Pauli operation turns Bob's particle into the original state. The state itself, not a description of it.
          </div>
        </div>
      </div>
      <Tag text="SCHEMATIC" color={C.green} at={14} />
    </Wrap>
  );
};

const NOLIGHT: React.FC = () => {
  const { frame, d } = useT();
  const cycle = (frame % 300) / 300;
  const arrivals = Math.floor(frame / 300);
  const bobX = 980 + wobble(7, frame / 8) * 40 - 20;
  const locked = cycle > 0.82;
  return (
    <Wrap>
      <Mono text="NOTHING TRAVELLED FASTER THAN LIGHT" at={0} />
      <svg width={1240} height={400} viewBox="0 0 1240 400" style={{ overflow: "visible" }}>
        <line x1={60} y1={190} x2={1180} y2={190} stroke={C.panelEdge} strokeWidth={4} />
        <line x1={60} y1={190} x2={60 + cycle * 1120} y2={190} stroke={C.amber} strokeWidth={4} />
        <circle cx={60 + cycle * 1120} cy={190} r={18} fill={C.amber} />
        <text x={60} y={150} fill={C.cyan} fontFamily={F.mono} fontSize={30}>ALICE</text>
        <text x={1060} y={150} fill={C.pink} fontFamily={F.mono} fontSize={30}>BOB</text>
        <text x={60} y={250} fill={C.faint} fontFamily={F.mono} fontSize={28}>pair shared ahead of time</text>
        <text x={760} y={250} fill={C.faint} fontFamily={F.mono} fontSize={28}>two bits, at or below c</text>
        {[0, 1, 2, 3, 4].map((i) => {
          const jx = bobX + (rnd(i * 17 + 3) - 0.5) * 260;
          const jy = 300 + Math.sin(frame / 10 + i * 1.9) * 18 + (wobble(i + 11, frame / 6) - 0.5) * 24;
          return (
            <circle
              key={i}
              cx={jx}
              cy={jy}
              r={13}
              fill={locked ? C.green : C.dim}
              opacity={locked ? 0.95 : 0.45 + 0.4 * wobble(i * 3 + 1, frame / 5)}
            />
          );
        })}
        <text x={880} y={368} fill={locked ? C.green : C.dim} fontFamily={F.mono} fontSize={28}>
          {locked ? "LOCKS WHEN THE BITS ARRIVE" : "RANDOM NOISE UNTIL THEN"}
        </text>
        <text x={900} y={56} fill={C.faint} fontFamily={F.mono} fontSize={28}>SPEED LIMIT: c</text>
      </svg>
      <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>
        {`completed cycles: ${arrivals} · scene progress ${Math.round(lin(frame, d, 0, 1) * 100)}%`}
      </div>
      <Tag text="NOTHING BEATS c" color={C.cyan} at={14} />
    </Wrap>
  );
};

const CLONE: React.FC = () => {
  const { frame } = useT();
  const cycleP = (frame % 260) / 260;
  const copyO = cycleP < 0.5 ? cycleP * 2 : 2 - cycleP * 2;
  const scanX = (frame * 2) % 380;
  return (
    <Wrap>
      <Mono text="TRY TO COPY IT, AND THE RULES SAY NO" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Node label="?" color={C.cyan} pulse={Math.sin(frame / 14)} dim={cycleP > 0.55} />
          <Mono text="UNKNOWN STATE" size={28} />
        </div>
        <Panel width={430} at={8} accent={C.red}>
          <div style={{ fontFamily: F.mono, fontSize: 30, color: C.red, textAlign: "center" }}>COPY MACHINE</div>
          <div style={{ position: "relative", height: 150, marginTop: 14 }}>
            <div style={{ position: "absolute", left: 60, right: 60, top: 70, height: 4, backgroundColor: C.panelEdge }} />
            <div style={{ position: "absolute", left: scanX, top: 56, width: 32, height: 32, borderRadius: 16, backgroundColor: C.red, opacity: 0.8 }} />
            <svg width={300} height={150} viewBox="0 0 300 150" style={{ position: "absolute", left: 65, top: 0, overflow: "visible" }}>
              <circle cx={150} cy={75} r={58} fill="none" stroke={C.red} strokeWidth={7} />
              <line x1={110} y1={115} x2={190} y2={35} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, textAlign: "center" }}>a perfect copier cannot exist</div>
        </Panel>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: copyO }}>
          <Node label="?" color={C.green} pulse={Math.cos(frame / 14)} />
          <Mono text="NO SECOND COPY" size={28} color={C.green} />
        </div>
      </div>
      <Tag text="NO-CLONING THEOREM" color={C.red} at={14} />
      <Sub text="Teleportation respects the theorem by destroying the original in the act of moving it." at={20} />
    </Wrap>
  );
};

const SPENT: React.FC = () => {
  const { frame } = useT();
  const cycleP = (frame % 320) / 320;
  const left = Math.max(0, 1 - cycleP);
  return (
    <Wrap>
      <Mono text="ENTANGLEMENT IS FUEL, NOT A PERMANENT LINK" at={0} />
      <div style={{ display: "flex", gap: 34 }}>
        {[0, 1, 2, 3].map((i) => {
          const spent = cycleP > (i + 1) / 4;
          const pulse = 0.5 + 0.5 * Math.sin(frame / 13 + i * 1.2);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, opacity: spent ? 0.28 : 1 }}>
              <Node label="A" color={C.cyan} size={92} pulse={spent ? 0 : pulse} dim={spent} />
              <div style={{ width: 44, height: 4, backgroundColor: spent ? C.panelEdge : C.violet }} />
              <Node label="B" color={C.pink} size={92} pulse={spent ? 0 : 1 - pulse} dim={spent} />
            </div>
          );
        })}
      </div>
      <div style={{ width: 1100, height: 34, borderRadius: 12, backgroundColor: "#0B0D14", border: `1px solid ${C.panelEdge}`, overflow: "hidden", position: "relative" }}>
        <div style={{ width: `${left * 100}%`, height: 34, backgroundColor: C.violet, opacity: 0.8 }} />
      </div>
      <div style={{ display: "flex", gap: 60, alignItems: "baseline" }}>
        <Mono text={`PAIRS LEFT: ${(left * 4).toFixed(1)} / 4`} color={C.violet} size={34} />
        <Mono text="1 PAIR SPENT PER QUBIT MOVED" color={C.text} />
      </div>
      <Tag text="1 PAIR PER QUBIT" color={C.violet} at={14} />
      <Sub text="Making more entangled pairs is the hard engineering underneath everything." at={20} />
    </Wrap>
  );
};

const FIBRE: React.FC = () => {
  const { frame } = useT();
  const nodes = [
    { x: 120, label: "CITY A", color: C.cyan },
    { x: 620, label: "CITY B", color: C.violet },
    { x: 1120, label: "CITY C", color: C.pink },
  ] as const;
  const photons = [0, 1, 2].map((i) => {
    const t = ((frame * 0.006 + i * 0.33) % 1);
    return 120 + t * 1000;
  });
  return (
    <Wrap>
      <Mono text="OVER ORDINARY COMMERCIAL TELECOM FIBRE" at={0} />
      <svg width={1240} height={360} viewBox="0 0 1240 360" style={{ overflow: "visible" }}>
        <line x1={120} y1={180} x2={1120} y2={180} stroke={C.cyan} strokeWidth={5} />
        {photons.map((x, i) => (
          <circle key={i} cx={x} cy={180 + Math.sin(frame / 8 + i * 2) * 10} r={15} fill={C.amber} opacity={0.9} />
        ))}
        {nodes.map((n) => (
          <React.Fragment key={n.label}>
            <circle cx={n.x} cy={180} r={34} fill={C.panel} stroke={n.color} strokeWidth={5} />
            <circle cx={n.x} cy={180} r={12} fill={n.color} opacity={0.6 + 0.4 * Math.abs(Math.sin(frame / 15))} />
            <text x={n.x - 52} y={258} fill={n.color} fontFamily={F.mono} fontSize={30}>{n.label}</text>
          </React.Fragment>
        ))}
        <text x={300} y={110} fill={C.dim} fontFamily={F.mono} fontSize={30}>TENS OF KM</text>
        <text x={820} y={110} fill={C.dim} fontFamily={F.mono} fontSize={30}>TENS OF KM</text>
        <text x={170} y={320} fill={C.faint} fontFamily={F.mono} fontSize={28}>real network: noise, loss, other traffic</text>
        <line x1={120} y1={290} x2={1120} y2={290} stroke={C.panelEdge} strokeWidth={2} strokeDasharray="8 8" />
      </svg>
      <Tag text="TENS OF KM · TYPICAL LAB DEMOS" color={C.cyan} at={12} />
    </Wrap>
  );
};

const LOSS: React.FC = () => {
  const { frame } = useT();
  const rows = [90, 170, 250] as const;
  return (
    <Wrap>
      <Mono text="FIBRE EATS PHOTONS AS DISTANCE GROWS" at={0} />
      <svg width={1240} height={380} viewBox="0 0 1240 380" style={{ overflow: "visible" }}>
        {rows.map((y, r) => (
          <React.Fragment key={y}>
            <line x1={60} y1={y} x2={1180} y2={y} stroke={C.panelEdge} strokeWidth={2} />
            {Array.from({ length: 14 }).map((_, i) => {
              const baseX = 80 + i * 80;
              const x = 60 + ((baseX + frame * (1.6 + r * 0.25)) % 1140);
              const survive = 1 - x / 1300;
              const flick = wobble(i * 5 + r * 31, frame / 7);
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y + Math.sin(frame / 12 + i + r) * 8}
                  r={11}
                  fill={C.amber}
                  opacity={Math.max(0.06, survive * (0.35 + flick * 0.65))}
                />
              );
            })}
          </React.Fragment>
        ))}
        {[380, 760].map((x, i) => (
          <React.Fragment key={x}>
            <rect x={x - 70} y={120} width={140} height={170} rx={16} fill={C.panel} stroke={C.cyan} strokeWidth={3} />
            <text x={x - 52} y={200} fill={C.cyan} fontFamily={F.mono} fontSize={28}>REPEATER</text>
            <circle cx={x} cy={240} r={12} fill={C.cyan} opacity={0.5 + 0.5 * Math.abs(Math.sin(frame / 11 + i * 2))} />
          </React.Fragment>
        ))}
        <text x={60} y={50} fill={C.dim} fontFamily={F.mono} fontSize={28}>MANY PHOTONS</text>
        <text x={980} y={360} fill={C.dim} fontFamily={F.mono} fontSize={28}>FEW SURVIVE</text>
      </svg>
      <div style={{ display: "flex", gap: 40 }}>
        <Mono text="REPEATERS" color={C.cyan} />
        <Mono text="PURIFICATION" color={C.violet} />
        <Mono text="ERROR CORRECTION" color={C.green} />
      </div>
      <Tag text="SCHEMATIC · LOSS GROWS WITH DISTANCE" at={14} />
    </Wrap>
  );
};

const INTERNET: React.FC = () => {
  const { frame } = useT();
  const nodes = [
    { x: 180, y: 120, label: "CPU 1", color: C.cyan },
    { x: 620, y: 70, label: "CPU 2", color: C.violet },
    { x: 1060, y: 120, label: "CPU 3", color: C.pink },
    { x: 380, y: 300, label: "CPU 4", color: C.amber },
    { x: 860, y: 300, label: "CPU 5", color: C.green },
  ] as const;
  const edges: Array<[number, number]> = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 4], [3, 4], [3, 1]];
  return (
    <Wrap>
      <Mono text="THE PRIMITIVE UNDER A QUANTUM INTERNET" at={0} />
      <svg width={1240} height={400} viewBox="0 0 1240 400" style={{ overflow: "visible" }}>
        {edges.map(([a, b], i) => {
          const A = nodes[a];
          const B = nodes[b];
          const t = ((frame * 0.005 + i * 0.17) % 1);
          const px = A.x + (B.x - A.x) * t;
          const py = A.y + (B.y - A.y) * t;
          return (
            <React.Fragment key={i}>
              <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={C.panelEdge} strokeWidth={3} />
              <circle cx={px} cy={py} r={12} fill={C.amber} opacity={0.55 + 0.45 * Math.abs(Math.sin(frame / 10 + i))} />
            </React.Fragment>
          );
        })}
        {nodes.map((n, i) => (
          <React.Fragment key={n.label}>
            <rect x={n.x - 78} y={n.y - 42} width={156} height={84} rx={16} fill={C.panel} stroke={n.color} strokeWidth={3} />
            <text x={n.x - 44} y={n.y + 4} fill={n.color} fontFamily={F.mono} fontSize={28}>{n.label}</text>
            <text x={n.x - 44} y={n.y + 32} fill={C.faint} fontFamily={F.mono} fontSize={26}>QPU</text>
            <circle cx={n.x} cy={n.y - 58} r={8} fill={n.color} opacity={0.5 + 0.5 * Math.sin(frame / 12 + i * 1.4)} />
          </React.Fragment>
        ))}
      </svg>
      <Mono text="CARGO: QUANTUM INFORMATION" at={12} color={C.text} size={34} />
      <Tag text="SCHEMATIC" at={18} />
      <Sub text="Linking distant processors and teleporting gates between them. Not people, not files." at={24} />
    </Wrap>
  );
};

const LIMIT: React.FC = () => {
  const { frame, d } = useT();
  const markerX = (frame * 3.2) % 1100;
  const items = [
    ["NO AMPLIFIER", "no-cloning means no copier to boost a fading signal", C.red],
    ["LATENCY = CLASSICAL BITS", "the two bits that finish the job set the wait", C.amber],
    ["NOTHING BEATS c", "relativity is not broken, at any distance", C.cyan],
  ] as const;
  return (
    <Wrap>
      <Mono text="THE LIMIT IS HARD, NOT TEMPORARY" at={0} />
      {items.map(([t, s, col], i) => (
        <Panel key={t} width={1150} at={i * 14} accent={col as string} style={{ transform: `translateX(${Math.sin(frame / 38 + i * 1.7) * 5}px)` }}>
          <div style={{ fontFamily: F.sans, fontSize: 48, fontWeight: 800, color: col as string }}>{t}</div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 8 }}>{s}</div>
        </Panel>
      ))}
      <div style={{ position: "relative", width: 1100, height: 44 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 20, height: 4, backgroundColor: C.panelEdge }} />
        <div style={{ position: "absolute", left: markerX, top: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: C.cyan, opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 0, top: 0, fontFamily: F.mono, fontSize: 26, color: C.faint }}>LOSS</div>
        <div style={{ position: "absolute", right: 0, top: 0, fontFamily: F.mono, fontSize: 26, color: C.faint }}>GAIN EARNED</div>
      </div>
      <Tag text="HARD LIMIT, NOT A DELAY" color={C.red} at={16} />
      <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>
        {`engineering against loss · ${Math.round(lin(frame, d, 0, 1) * 100)}% through the limit`}
      </div>
    </Wrap>
  );
};

const END: React.FC = () => {
  const { frame } = useT();
  const travel = (frame * 3) % 900;
  return (
    <Wrap>
      <Statement lines={["The original is destroyed.", "The copy is built."]} accent={1} size={104} />
      <div style={{ position: "relative", width: 900, height: 56 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 26, height: 4, backgroundColor: C.panelEdge }} />
        <div style={{ position: "absolute", left: travel, top: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: C.cyan, opacity: 0.85 }} />
        <div style={{ position: "absolute", left: 900 - travel, top: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: C.amber, opacity: 0.85 }} />
      </div>
      <Sub text="Built from shared entanglement and two classical bits. Physics keeps the receipt." at={14} />
      <Mono text="COGNIVISIONARY" at={30} color={C.cyan} />
    </Wrap>
  );
};

/* ------------------------------------------------------------------ map -- */

const SCENE: Record<Kind, React.FC> = {
  hook: HOOK,
  transporter: TRANSPORTER,
  qubit: QUBIT,
  pair: PAIR,
  bell: BELL,
  bits: BITS,
  correct: CORRECT,
  nolight: NOLIGHT,
  clone: CLONE,
  spent: SPENT,
  fibre: FIBRE,
  loss: LOSS,
  internet: INTERNET,
  limit: LIMIT,
  end: END,
};

export const QuantumTeleportationScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const S = SCENE[kind];
  return <S />;
};
