import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement, Panel, prog } from "../../kit/film";

/* Why a microwave interferes with Wi-Fi: two very different transmitters
 * sharing one unlicensed band.
 *
 * Claim labels on screen:
 *   TYPICAL     a value that varies by device and region
 *   SCHEMATIC   a drawing of the idea, not measured data
 *   ARITHMETIC  a comparison we computed
 *
 * Text sizes: nothing under 26px. The bottom 140px belong to the rail. */

export type Kind =
  | "hook"
  | "magnetron"
  | "ism"
  | "band"
  | "cage"
  | "leak"
  | "loud"
  | "deaf"
  | "smear"
  | "fiveg"
  | "tips"
  | "water"
  | "backwards"
  | "close"
  | "end";

const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 28 }) => {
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

const Mono: React.FC<{ text: string; at?: number; color?: string; size?: number }> = ({
  text, at = 0, color = C.faint, size = 26,
}) => {
  const { frame } = useT();
  return (
    <div style={{ fontFamily: F.mono, fontSize: size, letterSpacing: "0.18em", color, opacity: prog(frame, at, 14), whiteSpace: "nowrap" }}>
      {text}
    </div>
  );
};

const Sub: React.FC<{ text: string; at?: number; color?: string }> = ({ text, at = 0, color = C.dim }) => {
  const { frame } = useT();
  return (
    <div style={{ fontFamily: F.sans, fontSize: 40, color, opacity: prog(frame, at, 16), maxWidth: FILM.safeW, textAlign: "center", lineHeight: 1.3 }}>
      {text}
    </div>
  );
};

/* A little oven, reused by several scenes. */
const Oven: React.FC<{ on?: boolean; w?: number; h?: number; door?: boolean }> = ({ on = true, w = 360, h = 240, door = true }) => {
  const { frame } = useT();
  const glow = on ? 0.35 + 0.25 * Math.sin(frame / 7) : 0.05;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 16, border: `3px solid ${C.dim}`,
      backgroundColor: "#0B0D14", boxSizing: "border-box", overflow: "hidden" }}>
      {door ? (
        <div style={{ position: "absolute", left: 14, top: 14, bottom: 14, width: w * 0.62, borderRadius: 10,
          border: `2px solid ${C.faint}`, backgroundColor: `rgba(251,191,36,${glow})` }}>
          <div style={{ position: "absolute", inset: 0, backgroundImage:
            "linear-gradient(to right, rgba(200,205,220,0.20) 1px, transparent 1px),linear-gradient(to bottom, rgba(200,205,220,0.20) 1px, transparent 1px)",
            backgroundSize: "22px 22px" }} />
        </div>
      ) : null}
      <div style={{ position: "absolute", right: 22, top: 22, display: "flex", flexDirection: "column", gap: 12 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 46, height: 10, borderRadius: 5, backgroundColor: i === 0 && on ? C.amber : C.faint, opacity: 0.8 }} />
        ))}
        <div style={{ width: 40, height: 40, borderRadius: 20, border: `2px solid ${C.faint}`, marginTop: 10 }} />
      </div>
    </div>
  );
};

/* Concentric signal arcs. */
const Arcs: React.FC<{ x: number; y: number; n?: number; color: string; phase?: number; maxR?: number }> = ({
  x, y, n = 4, color, phase = 0, maxR = 160,
}) => {
  const { frame } = useT();
  return (
    <svg width={maxR * 2 + 40} height={maxR * 2 + 40} style={{ position: "absolute", left: x - maxR - 20, top: y - maxR - 20, overflow: "visible" }}>
      {Array.from({ length: n }).map((_, i) => {
        const t = ((frame / 40 + i / n + phase) % 1);
        const r = 20 + t * maxR;
        return <circle key={i} cx={maxR + 20} cy={maxR + 20} r={r} fill="none" stroke={color} strokeWidth={4} opacity={(1 - t) * 0.7} />;
      })}
    </svg>
  );
};

/* ----------------------------------------------------------------- scenes -- */

const HOOK: React.FC = () => {
  const { frame } = useT();
  const jitter = Math.sin(frame / 2.1) * 8;
  return (
    <Wrap>
      <Mono text="THE OVEN AND THE ROUTER" at={0} />
      <div style={{ position: "relative", width: 1100, height: 420 }}>
        <div style={{ position: "absolute", left: 60, top: 90 }}><Oven on /></div>
        <div style={{ position: "absolute", right: 180, top: 150 }}>
          <div style={{ width: 150, height: 40, borderRadius: 8, backgroundColor: C.cyan, opacity: 0.8 }} />
          <div style={{ width: 90, height: 100, marginLeft: 30, borderRadius: 8, backgroundColor: C.cyan, opacity: 0.5 }} />
          <Arcs x={75} y={-20} color={C.cyan} phase={0} maxR={200} />
        </div>
        <div style={{ position: "absolute", left: 490, top: 200, fontFamily: F.mono, fontSize: 30, color: C.red, transform: `translate(${jitter}px, ${Math.cos(frame / 3) * 6}px)` }}>
          ⚡ INTERFERENCE
        </div>
      </div>
      <Statement lines={["The call stutters when the oven starts."]} size={62} at={14} />
    </Wrap>
  );
};

const MAGNETRON: React.FC = () => {
  const { frame } = useT();
  return (
    <Wrap>
      <Mono text="WHAT HEATS YOUR FOOD" at={0} />
      <Panel width={1050} at={6}>
        <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
          <div style={{ width: 220, height: 120, borderRadius: 12, border: `3px solid ${C.violet}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.mono, fontSize: 28, color: C.violet }}>
            MAGNETRON
          </div>
          <Arcs x={330} y={60} color={C.amber} maxR={160} />
          <div style={{ display: "flex", gap: 18, marginLeft: 140 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: C.cyan, transform: `rotate(${frame * 4 + i * 30}deg)` }} />
            ))}
          </div>
        </div>
        <div style={{ marginTop: 26, fontFamily: F.mono, fontSize: 34, color: C.amber }}>≈ 2.45 GHz · water absorbs it · food heats</div>
      </Panel>
      <Sub text="A magnetron makes radio waves. Water in the food turns them into heat." at={12} />
    </Wrap>
  );
};

const ISM: React.FC = () => {
  const { frame } = useT();
  const items = [["MICROWAVE", C.amber], ["WI-FI", C.cyan], ["BLUETOOTH", C.violet], ["BABY MONITOR", C.green]];
  return (
    <Wrap>
      <Mono text="ONE BAND, EVERYONE WELCOME" at={0} />
      <div style={{ width: 1200 }}>
        <div style={{ position: "relative", height: 130, borderRadius: 12, border: `2px solid ${C.panelEdge}`, backgroundColor: "#0B0D14", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: "12%", right: "12%", top: 0, bottom: 0, backgroundColor: "rgba(34,211,238,0.10)", borderLeft: `2px solid ${C.cyan}66`, borderRight: `2px solid ${C.cyan}66` }} />
          <div style={{ position: "absolute", left: "14%", top: 40, fontFamily: F.mono, fontSize: 26, color: C.cyan }}>ISM · 2.4 - 2.5 GHz</div>
          {items.map(([t, col], i) => (
            <div key={t} style={{ position: "absolute", left: `${16 + i * 22}%`, bottom: 14, fontFamily: F.mono, fontSize: 22, color: col as string,
              opacity: prog(frame, 6 + i * 5, 12) }}>{t}</div>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontFamily: F.mono, fontSize: 22, color: C.faint }}>
          <span>2.400</span><span>2.450</span><span>2.4835 GHz</span>
        </div>
      </div>
      <Tag text="UNLICENSED · SHARED BY DESIGN" at={16} />
    </Wrap>
  );
};

const BAND: React.FC = () => {
  const { frame } = useT();
  return (
    <Wrap>
      <Mono text="CHANNELS OVERLAP. THE OVEN DOESN'T CARE." at={0} />
      <svg width={1200} height={360} viewBox="0 0 1200 360">
        {Array.from({ length: 11 }).map((_, i) => {
          const x = 60 + i * 96;
          return <path key={i} d={`M ${x} 320 Q ${x + 60} ${320 - 190} ${x + 120} 320`} fill="none" stroke={C.cyan} strokeWidth={3} opacity={0.5} />;
        })}
        <line x1={60} y1={320} x2={1140} y2={320} stroke={C.panelEdge} strokeWidth={2} />
        <line x1={505} y1={40} x2={505} y2={330} stroke={C.amber} strokeWidth={4} strokeDasharray="10 8" />
        <text x={515} y={60} fill={C.amber} fontFamily={F.mono} fontSize={26}>2.45 GHz · OVEN</text>
        <text x={70} y={352} fill={C.faint} fontFamily={F.mono} fontSize={22}>CH 1</text>
        <text x={1090} y={352} fill={C.faint} fontFamily={F.mono} fontSize={22}>CH 11</text>
        <text x={70} y={30} fill={C.cyan} fontFamily={F.mono} fontSize={24}>WI-FI CHANNELS</text>
      </svg>
      <Sub text="Eleven overlapping channels in one narrow band. The oven sits right in the middle of them." at={10} />
    </Wrap>
  );
};

const CAGE: React.FC = () => {
  const { frame } = useT();
  const p = Math.min(1, frame / 120);
  return (
    <Wrap>
      <Mono text="THE DOOR IS A FARADAY CAGE" at={0} />
      <div style={{ display: "flex", gap: 80, alignItems: "center" }}>
        <Panel width={520} at={6}>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.amber }}>MICROWAVE · λ ≈ 12 cm</div>
          <div style={{ position: "relative", height: 160, marginTop: 10 }}>
            <svg width={440} height={160}>
              {Array.from({ length: 13 }).map((_, i) => (
                <g key={i}>
                  <line x1={20 + i * 32} y1={20} x2={20 + i * 32} y2={140} stroke={C.dim} strokeWidth={4} />
                </g>
              ))}
              <path d={`M 20 80 q 16 -30 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0 t 32 0`} fill="none" stroke={C.amber} strokeWidth={5} opacity={1 - p} />
            </svg>
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: C.faint }}>holes ≪ wavelength → blocked</div>
        </Panel>
        <Panel width={520} at={16}>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.cyan }}>LIGHT · λ ≈ 0.00005 cm</div>
          <div style={{ position: "relative", height: 160, marginTop: 10 }}>
            <svg width={440} height={160}>
              {Array.from({ length: 13 }).map((_, i) => (
                <line key={i} x1={20 + i * 32} y1={20} x2={20 + i * 32} y2={140} stroke={C.dim} strokeWidth={4} />
              ))}
              {[60, 80, 100].map((y) => (
                <line key={y} x1={10} y1={y} x2={430} y2={y} stroke={C.cyan} strokeWidth={3} opacity={0.9} />
              ))}
            </svg>
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: C.faint }}>holes ≫ wavelength → passes</div>
        </Panel>
      </div>
      <Tag text="SCHEMATIC" at={20} />
    </Wrap>
  );
};

const LEAK: React.FC = () => {
  const { frame } = useT();
  const pulse = 0.5 + 0.5 * Math.sin(frame / 10);
  return (
    <Wrap>
      <Mono text="AND A LITTLE ALWAYS ESCAPES" at={0} />
      <div style={{ position: "relative", width: 900, height: 300 }}>
        <div style={{ position: "absolute", left: 0, top: 30 }}><Oven on /></div>
        <div style={{ position: "absolute", left: 380, top: 130, display: "flex", alignItems: "center", gap: 10 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} style={{ width: 26, height: 4, backgroundColor: C.red, opacity: (1 - i / 5) * (0.4 + pulse * 0.6) }} />
          ))}
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.red, marginLeft: 12 }}>LEAK</div>
        </div>
        <div style={{ position: "absolute", left: 360, top: 210, width: 210, height: 2, backgroundColor: C.dim }} />
        <div style={{ position: "absolute", left: 360, top: 200, fontFamily: F.mono, fontSize: 22, color: C.faint }}>5 cm</div>
      </div>
      <Sub text="Regulators allow up to 5 mW per square centimetre at 5 cm from the surface. That is the limit, not the promise." at={12} />
      <Tag text="TYPICAL · REGION DEPENDENT" at={20} />
    </Wrap>
  );
};

const LOUD: React.FC = () => {
  const { frame } = useT();
  const scale = [
    ["-90 dBm", "Wi-Fi signal at the edge", C.cyan, 8],
    ["-60 dBm", "router across the room", C.cyan, 30],
    ["?", "oven leak, at the antenna", C.amber, 88],
    ["0 dBm", "a milliwatt", C.faint, 80],
  ] as const;
  return (
    <Wrap>
      <Mono text="WHY A TINY LEAK WINS" at={0} />
      <div style={{ width: 1100, display: "flex", flexDirection: "column", gap: 22 }}>
        {scale.map(([db, what, col, w], i) => (
          <div key={db} style={{ display: "flex", alignItems: "center", gap: 20, opacity: prog(frame, i * 6, 12) }}>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: col, width: 130 }}>{db}</div>
            <div style={{ height: 44, width: `${w}%`, borderRadius: 8, backgroundColor: col, opacity: 0.55 }} />
            <div style={{ fontFamily: F.mono, fontSize: 24, color: C.faint }}>{what}</div>
          </div>
        ))}
      </div>
      <Sub text="A receiver hears in a logarithmic scale. The leak only needs to be louder than the whisper it is listening for." at={26} />
    </Wrap>
  );
};

const DEAF: React.FC = () => {
  const { frame } = useT();
  return (
    <Wrap>
      <Mono text="IT IS NOT DAMAGE. IT IS DEAFNESS." at={0} />
      <svg width={1200} height={400} viewBox="0 0 1200 400">
        {[C.cyan, C.amber].map((col, k) => {
          const amp = k === 0 ? 26 : 120;
          const freq = k === 0 ? 0.22 : 0.09;
          return (
            <polyline key={k}
              points={Array.from({ length: 240 }).map((_, i) => `${60 + i * 4.6},${200 + Math.sin(i * freq + frame / (k ? 6 : 10)) * amp}`).join(" ")}
              fill="none" stroke={col} strokeWidth={k === 0 ? 4 : 6} opacity={k === 0 ? 0.9 : 0.55} />
          );
        })}
        <text x={70} y={40} fill={C.cyan} fontFamily={F.mono} fontSize={24}>WHAT YOU WANT TO HEAR</text>
        <text x={70} y={390} fill={C.amber} fontFamily={F.mono} fontSize={24}>WHAT THE OVEN ADDS</text>
      </svg>
      <Sub text="The signal is still there. It is just buried under something much louder." at={10} />
    </Wrap>
  );
};

const SMEAR: React.FC = () => {
  const { frame } = useT();
  return (
    <Wrap>
      <Mono text="AND IT IS NOT ONE CLEAN TONE" at={0} />
      <svg width={1200} height={380} viewBox="0 0 1200 380">
        <line x1={60} y1={330} x2={1140} y2={330} stroke={C.panelEdge} strokeWidth={2} />
        <path
          d={Array.from({ length: 120 }).map((_, i) => {
            const x = 60 + i * 9;
            const h = 30 + Math.abs(Math.sin(i * 0.7 + frame / 14)) * 70 + Math.abs(Math.sin(i * 2.3)) * 50;
            return `${i === 0 ? "M" : "L"} ${x} ${330 - h}`;
          }).join(" ")}
          fill="none" stroke={C.amber} strokeWidth={3} opacity={0.6}
        />
        {[200, 420, 640, 860].map((x, i) => (
          <g key={x}>
            <path d={`M ${x} 330 Q ${x + 20} 180 ${x + 40} 330`} fill="none" stroke={C.cyan} strokeWidth={4} />
            <text x={x - 4} y={352} fill={C.faint} fontFamily={F.mono} fontSize={20}>CH {i * 3 + 1}</text>
          </g>
        ))}
        <text x={70} y={40} fill={C.amber} fontFamily={F.mono} fontSize={24}>OVEN NOISE</text>
        <text x={70} y={70} fill={C.cyan} fontFamily={F.mono} fontSize={24}>WI-FI</text>
      </svg>
      <Sub text="Mains wobble and oven electronics spread the interference, so moving to another channel does not rescue you." at={10} />
    </Wrap>
  );
};

const FIVEG: React.FC = () => {
  const { frame } = useT();
  const p = Math.min(1, frame / 120);
  return (
    <Wrap>
      <Mono text="WHY 5 GHz BARELY NOTICES" at={0} />
      <svg width={1200} height={330} viewBox="0 0 1200 330">
        <line x1={60} y1={280} x2={1140} y2={280} stroke={C.panelEdge} strokeWidth={2} />
        <rect x={280} y={200} width={150} height={80} fill="rgba(251,191,36,0.25)" stroke={C.amber} strokeWidth={2} />
        <text x={300} y={190} fill={C.amber} fontFamily={F.mono} fontSize={24}>2.45 GHz · OVEN</text>
        <rect x={840} y={200} width={230} height={80} fill="rgba(34,211,238,0.20)" stroke={C.cyan} strokeWidth={2} />
        <text x={850} y={190} fill={C.cyan} fontFamily={F.mono} fontSize={24}>5 GHz · WI-FI</text>
        <line x1={430} y1={240} x2={840} y2={240} stroke={C.green} strokeWidth={4 + p * 2} />
        <text x={520} y={330} fill={C.green} fontFamily={F.mono} fontSize={26}>far away · non-event</text>
      </svg>
      <Sub text="The 5 GHz band is nowhere near the oven, which is why switching bands is the whole fix." at={10} />
    </Wrap>
  );
};

const TIPS: React.FC = () => {
  const { frame } = useT();
  const items = [
    ["SWITCH TO 5 GHz", "if your router offers it, this is the whole fix", C.green],
    ["MOVE APART", "leakage falls quickly with distance", C.cyan],
    ["EDGE CHANNELS", "away from 2.45 GHz when you must stay", C.amber],
  ] as const;
  return (
    <Wrap>
      <Mono text="WHAT ACTUALLY HELPS" at={0} />
      {items.map(([t, s, col], i) => (
        <Panel key={t} width={1020} at={i * 12} accent={col as string} style={{ transform: `translateX(${Math.sin(frame / 40 + i) * 3}px)` }}>
          <div style={{ fontFamily: F.sans, fontSize: 44, fontWeight: 800, color: col as string }}>{t}</div>
          <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, marginTop: 6 }}>{s}</div>
        </Panel>
      ))}
    </Wrap>
  );
};

const WATER: React.FC = () => {
  const { frame } = useT();
  return (
    <Wrap>
      <Mono text="THE 'WATER RESONANCE' STORY" at={0} />
      <svg width={1100} height={340} viewBox="0 0 1100 340">
        <line x1={60} y1={290} x2={1040} y2={290} stroke={C.panelEdge} strokeWidth={2} />
        <path
          d={Array.from({ length: 100 }).map((_, i) => `${60 + i * 9.8},${290 - (60 + Math.sin(i / 12) * 30 + 20)}`).join(" ").replace(/^/, "M ").replace(/ (\d)/g, " L $1")}
          fill="none" stroke={C.cyan} strokeWidth={4}
        />
        <line x1={480} y1={40} x2={480} y2={300} stroke={C.amber} strokeWidth={3} strokeDasharray="10 8" />
        <text x={490} y={60} fill={C.amber} fontFamily={F.mono} fontSize={24}>2.45 GHz</text>
        <text x={70} y={320} fill={C.faint} fontFamily={F.mono} fontSize={22}>ABSORPTION IS BROAD, NOT A SPIKE</text>
        <circle cx={480 + Math.sin(frame / 20) * 4} cy={290 - 90} r={10} fill={C.amber} />
      </svg>
      <Sub text="Water absorbs across a wide range. There is no sharp resonance at 2.45 GHz that the oven was designed around." at={12} />
      <Tag text="SCHEMATIC" at={20} />
    </Wrap>
  );
};

const BACKWARDS: React.FC = () => {
  const { frame } = useT();
  const p = Math.min(1, frame / 130);
  return (
    <Wrap>
      <Mono text="THE ORDER MOST PEOPLE ASSUME IS REVERSED" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Panel width={380} at={6} accent={C.amber}>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: C.faint }}>FIRST</div>
          <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 800, color: C.amber }}>heating band allocated</div>
        </Panel>
        <div style={{ fontFamily: F.mono, fontSize: 40, color: C.dim, opacity: p }}>→</div>
        <Panel width={380} at={16} accent={C.cyan}>
          <div style={{ fontFamily: F.mono, fontSize: 24, color: C.faint }}>LATER</div>
          <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 800, color: C.cyan }}>Wi-Fi, Bluetooth let in</div>
        </Panel>
      </div>
      <Sub text="The congestion is an allocation decision, not a property of water." at={24} />
    </Wrap>
  );
};

const CLOSE: React.FC = () => {
  const { frame } = useT();
  const calm = 0.5 + 0.5 * Math.sin(frame / 30);
  return (
    <Wrap>
      <div style={{ position: "relative", width: 1000, height: 360 }}>
        <div style={{ position: "absolute", left: 60, top: 60 }}><Oven on door /></div>
        <div style={{ position: "absolute", right: 220, top: 140 }}>
          <div style={{ width: 140, height: 36, borderRadius: 8, backgroundColor: C.cyan, opacity: 0.75 }} />
          <div style={{ width: 80, height: 90, marginLeft: 30, borderRadius: 8, backgroundColor: C.cyan, opacity: 0.45 }} />
          <Arcs x={70} y={-20} color={C.cyan} phase={calm * 0.2} maxR={170} />
        </div>
      </div>
      <Statement lines={["A loud neighbour,", "not an attacker."]} accent={1} size={84} at={12} />
    </Wrap>
  );
};

const END: React.FC = () => (
  <Wrap>
    <Statement lines={["It isn't jamming you.", "It's sharing the band."]} accent={1} size={104} />
    <Sub text="One unlicensed space, many transmitters, and a door that blocks more than you think." at={14} />
    <Mono text="COGNIVISIONARY" at={30} color={C.cyan} />
  </Wrap>
);

/* ------------------------------------------------------------------- map -- */

const SCENE: Record<Kind, React.FC> = {
  hook: HOOK,
  magnetron: MAGNETRON,
  ism: ISM,
  band: BAND,
  cage: CAGE,
  leak: LEAK,
  loud: LOUD,
  deaf: DEAF,
  smear: SMEAR,
  fiveg: FIVEG,
  tips: TIPS,
  water: WATER,
  backwards: BACKWARDS,
  close: CLOSE,
  end: END,
};

export const MicrowaveWifiScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const S = SCENE[kind];
  return <S />;
};
