import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement, Panel, prog } from "../../kit/film";

/* Why a phone can die at "2%": the percentage is an estimate, not a measurement.
 *
 * Claim labels on screen:
 *   ILLUSTRATIVE   a drawing, not a measurement
 *   SCHEMATIC      a simplified picture of how the gauge works
 *   TYPICAL        a value that varies between phones and cells
 *
 * Text sizes: nothing under 26px. The bottom 140px belong to the rail. */

export type Kind =
  | "hook"
  | "cell"
  | "curve"
  | "flat"
  | "gauge"
  | "drift"
  | "sag"
  | "cutoff"
  | "smoothing"
  | "full"
  | "cold"
  | "health"
  | "model"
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

/* ------------------------------------------------------------------ svg -- */

const Axes: React.FC<{ w?: number; h?: number }> = ({ w = 1240, h = 430 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
    <line x1={70} y1={h - 60} x2={w - 20} y2={h - 60} stroke={C.panelEdge} strokeWidth={2} />
    <line x1={70} y1={20} x2={70} y2={h - 60} stroke={C.panelEdge} strokeWidth={2} />
  </svg>
);

/** Voltage vs state of charge: steep, flat, steep. Schematic, not data. */
const curvePoints = (shift = 0, n = 120) => {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= n; i++) {
    const x = i / n; // charge 0..1
    // flattened middle: a soft sigmoid plus steep ends
    const v = 0.5 + 0.45 * Math.tanh((x - 0.5) * 1.6) + 0.09 * Math.pow(2 * x - 1, 7);
    const y = Math.max(0, Math.min(1, v)) - shift;
    pts.push([70 + x * 1140, 360 - y * 300]);
  }
  return pts;
};

const polyline = (pts: Array<[number, number]>) => pts.map((p) => p.join(",")).join(" ");

/* ----------------------------------------------------------------- text -- */

const HOOK: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const pct = Math.max(0, 2 - p * 3);
  const fill = Math.max(0, 0.18 - p * 0.3);
  return (
    <Wrap>
      <Mono text="THE LAST TWO PERCENT" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 90 }}>
        <div
          style={{
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 300,
            letterSpacing: "-0.06em",
            color: C.red,
            lineHeight: 1,
            transform: `scale(${1 + Math.sin(p * Math.PI) * 0.02})`,
          }}
        >
          {pct.toFixed(0)}%
        </div>
        <div
          style={{
            width: 300,
            height: 140,
            borderRadius: 18,
            border: `4px solid ${C.dim}`,
            padding: 10,
            position: "relative",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -18,
              top: 44,
              width: 12,
              height: 48,
              borderRadius: 4,
              backgroundColor: C.dim,
            }}
          />
          <div
            style={{
              width: `${fill * 100}%`,
              height: "100%",
              borderRadius: 10,
              backgroundColor: C.red,
            }}
          />
        </div>
      </div>
      <Statement lines={["The number was never measured."]} accent={0} size={64} at={16} />
    </Wrap>
  );
};

const CELL: React.FC = () => {
  const { frame } = useT();
  return (
    <Wrap>
      <Mono text="A CELL, NOT A TANK" at={0} />
      <div style={{ position: "relative", width: 820, height: 300 }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 24,
            border: `4px solid ${C.cyan}88`,
            backgroundColor: "rgba(34,211,238,0.06)",
            boxSizing: "border-box",
          }}
        />
        {Array.from({ length: 9 }).map((_, i) => {
          const x = 80 + ((i * 173 + frame * 2.4) % 660);
          const y = 90 + Math.sin(frame / 18 + i * 1.7) * 55;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x,
                top: 150 + y * 0.3,
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: i % 2 ? C.violet : C.cyan,
                opacity: 0.8,
              }}
            />
          );
        })}
        <div style={{ position: "absolute", right: -22, top: 110, width: 18, height: 80, borderRadius: 5, backgroundColor: C.amber }} />
      </div>
      <div style={{ display: "flex", gap: 120 }}>
        <Mono text="3.0 V  EMPTY" color={C.red} />
        <Mono text="4.2 V  FULL" color={C.green} />
      </div>
      <Sub text="What you want is the energy left. What the phone can measure is volts, amps and temperature." at={12} />
    </Wrap>
  );
};

const CURVE: React.FC = () => {
  const { frame, d } = useT();
  const pts = curvePoints();
  const p = Math.min(1, frame / Math.max(1, d * 0.7));
  const dot = pts[Math.round(p * (pts.length - 1))];
  return (
    <Wrap>
      <Mono text="VOLTAGE IS NOT A STRAIGHT MEASURE OF CHARGE" at={0} />
      <svg width={1240} height={430} viewBox="0 0 1240 430" style={{ overflow: "visible" }}>
        <line x1={70} y1={370} x2={1220} y2={370} stroke={C.panelEdge} strokeWidth={2} />
        <line x1={70} y1={20} x2={70} y2={370} stroke={C.panelEdge} strokeWidth={2} />
        <polyline points={polyline(pts)} fill="none" stroke={C.cyan} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={dot[0]} cy={dot[1]} r={12} fill={C.amber} />
        <text x={1130} y={408} fill={C.faint} fontFamily={F.mono} fontSize={24}>CHARGE</text>
        <text x={8} y={30} fill={C.faint} fontFamily={F.mono} fontSize={24}>V</text>
        <text x={76} y={392} fill={C.faint} fontFamily={F.mono} fontSize={22}>0%</text>
        <text x={1160} y={392} fill={C.faint} fontFamily={F.mono} fontSize={22}>100%</text>
      </svg>
      <Tag text="SCHEMATIC · THE SHAPE, NOT DATA" at={10} />
    </Wrap>
  );
};

const FLAT: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  return (
    <Wrap>
      <Mono text="THE MIDDLE IS A PLATEAU" at={0} />
      <Panel width={1240} at={6}>
        <div style={{ position: "relative", height: 300 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 90, backgroundColor: "rgba(34,211,238,0.10)", borderTop: `2px solid ${C.cyan}55`, borderBottom: `2px solid ${C.cyan}55` }} />
          <div style={{ position: "absolute", left: 0, top: 150, fontFamily: F.mono, fontSize: 28, color: C.cyan }}>3.7 V</div>
          <div style={{ position: "absolute", left: 0, top: 190, fontFamily: F.mono, fontSize: 28, color: C.cyan }}>3.9 V</div>
          <div
            style={{
              position: "absolute",
              left: 150,
              top: 148,
              width: `${20 + p * 80}%`,
              height: 4,
              backgroundColor: C.text,
              opacity: 0.85,
            }}
          />
          <div style={{ position: "absolute", left: 160, top: 80, fontFamily: F.sans, fontSize: 38, color: C.text }}>
            most of the charge lives here
          </div>
          <div style={{ position: "absolute", left: 160, top: 230, fontFamily: F.mono, fontSize: 28, color: C.amber }}>
            1 mV  →  a lot of percent
          </div>
        </div>
      </Panel>
      <Sub text="On the plateau, a tiny voltage error becomes a huge charge error. That is why the number is jumpy at the ends and calm in the middle." at={14} />
    </Wrap>
  );
};

const GAUGE: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const count = (0.42 + p * 0.18).toFixed(4);
  return (
    <Wrap>
      <Mono text="SO IT COUNTS INSTEAD" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
        <Panel width={420} at={6} accent={C.green}>
          <div style={{ fontFamily: F.mono, fontSize: 30, color: C.green }}>IN  +I</div>
          <div style={{ height: 16 }} />
          <div style={{ fontFamily: F.mono, fontSize: 30, color: C.pink }}>OUT  -I</div>
        </Panel>
        <div style={{ width: 120, height: 4, backgroundColor: C.dim }} />
        <Panel width={520} at={14} accent={C.cyan}>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: "0.2em" }}>FUEL GAUGE</div>
          <div style={{ fontFamily: F.mono, fontSize: 76, color: C.cyan, marginTop: 10 }}>{count} Ah</div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 8 }}>charge in minus charge out</div>
        </Panel>
      </div>
      <Statement lines={["Coulomb counting: add up the current."]} size={56} at={20} />
    </Wrap>
  );
};

const DRIFT: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const err = (p - 0.5) * 60;
  return (
    <Wrap>
      <Mono text="AN ACCOUNTANT THAT NEVER RECONCILES WILL DRIFT" at={0} />
      <svg width={1100} height={360} viewBox="0 0 1100 360">
        <line x1={60} y1={40} x2={1040} y2={40} stroke={C.green} strokeWidth={2} strokeDasharray="8 8" />
        <line x1={60} y1={320} x2={1040} y2={320} stroke={C.red} strokeWidth={2} strokeDasharray="8 8" />
        <text x={70} y={28} fill={C.green} fontFamily={F.mono} fontSize={24}>TOP ANCHOR · CHARGING TAPERS OFF</text>
        <text x={70} y={352} fill={C.red} fontFamily={F.mono} fontSize={24}>BOTTOM ANCHOR · VOLTAGE COLLAPSES</text>
        <polyline
          points={Array.from({ length: 80 }).map((_, i) => {
            const x = 60 + i * 12.3;
            const wig = Math.sin(i / 3) * 8 + (i / 80) * 40;
            return `${x},${180 + wig + err}`;
          }).join(" ")}
          fill="none"
          stroke={C.amber}
          strokeWidth={4}
        />
      </svg>
      <Sub text="Small current errors add up, so the estimate is pulled back to a known point at the top and the bottom." at={12} />
    </Wrap>
  );
};

const SAG: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const load = p > 0.25 ? Math.min(1, (p - 0.25) * 3) : 0;
  const volts = 3.72 - load * 0.28;
  return (
    <Wrap>
      <Mono text="VOLTAGE SAGS UNDER LOAD" at={0} />
      <Panel width={1000} at={6}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 30, height: 250 }}>
          <div style={{ width: 90, height: `${((volts - 3.0) / 1.2) * 240}px`, backgroundColor: C.cyan, borderRadius: 8 }} />
          <div style={{ fontFamily: F.mono, fontSize: 64, color: C.text }}>{volts.toFixed(2)} V</div>
          <div style={{ marginLeft: "auto", opacity: load, fontFamily: F.mono, fontSize: 30, color: C.red }}>
            LOAD  ×  RESISTANCE
          </div>
        </div>
      </Panel>
      <Sub text="Open the camera at two percent, and the voltage dips as if the battery were emptier than it is." at={12} />
    </Wrap>
  );
};

const CUTOFF: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const drop = Math.min(1, p * 1.4);
  return (
    <Wrap>
      <Mono text="WHY IT DIES AT 2%, NOT 0%" at={0} />
      <svg width={1200} height={430} viewBox="0 0 1200 430">
        <line x1={70} y1={360} x2={1140} y2={360} stroke={C.panelEdge} strokeWidth={2} />
        <line x1={70} y1={20} x2={70} y2={360} stroke={C.panelEdge} strokeWidth={2} />
        <line x1={70} y1={300} x2={1140} y2={300} stroke={C.red} strokeWidth={3} strokeDasharray="10 10" />
        <text x={80} y={292} fill={C.red} fontFamily={F.mono} fontSize={24}>CUTOFF · ABOUT 3.0 V (TYPICAL)</text>
        <polyline points={`70,${120}, 400,${170}, 700,${230}, 900,${300 - 6}}`} fill="none" stroke={C.cyan} strokeWidth={5} />
        <polyline
          points={`70,${150}, 400,${205}, 700,${275}, 900,${300 + 60 * drop}}`}
          fill="none"
          stroke={C.amber}
          strokeWidth={5}
          strokeDasharray="12 10"
        />
        <circle cx={900} cy={300} r={12} fill={C.amber} opacity={drop} />
        <text x={930} y={280} fill={C.amber} fontFamily={F.mono} fontSize={26} opacity={drop}>SHUTDOWN</text>
        <text x={80} y={108} fill={C.cyan} fontFamily={F.mono} fontSize={24}>RESTING VOLTAGE</text>
        <text x={80} y={140} fill={C.amber} fontFamily={F.mono} fontSize={24}>UNDER LOAD</text>
      </svg>
      <Sub text="The phone stops when the loaded voltage hits the floor. That protects the cell. The percentage is just where the estimate happened to be." at={12} />
    </Wrap>
  );
};

const SMOOTHING: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  return (
    <Wrap>
      <Mono text="THE NUMBER IS FILTERED BEFORE YOU SEE IT" at={0} />
      <svg width={1200} height={380} viewBox="0 0 1200 380">
        <polyline
          points={Array.from({ length: 60 }).map((_, i) => `${70 + i * 18},${170 + Math.sin(i * 2.3) * 60 + Math.sin(i) * 20}`).join(" ")}
          fill="none"
          stroke={C.faint}
          strokeWidth={3}
        />
        <polyline
          points={Array.from({ length: 60 }).map((_, i) => `${70 + i * 18},${170 + Math.sin(i / 9) * 40 - (i / 60) * p * 60}`).join(" ")}
          fill="none"
          stroke={C.cyan}
          strokeWidth={5}
        />
        <text x={80} y={30} fill={C.faint} fontFamily={F.mono} fontSize={24}>RAW ESTIMATE</text>
        <text x={80} y={360} fill={C.cyan} fontFamily={F.mono} fontSize={24}>WHAT IS SHOWN · FILTERED, RATE-LIMITED</text>
      </svg>
      <Sub text="Smoothing stops the percentage from flickering. It also adds lag: the number you see is a little behind reality, by design." at={12} />
    </Wrap>
  );
};

const FULL: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const after = Math.max(0, 100 - Math.floor(p * 6) * 1);
  return (
    <Wrap>
      <Mono text="100% IS A DECISION, NOT A MEASUREMENT" at={0} />
      <Panel width={1100} at={6}>
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: "0.2em" }}>CHARGE CURRENT NEAR FULL</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 170, marginTop: 16 }}>
          {Array.from({ length: 24 }).map((_, i) => {
            const taper = Math.max(0.08, 1 - Math.pow(i / 24, 2.2));
            return <div key={i} style={{ flex: 1, height: `${taper * 150}px`, backgroundColor: i < p * 24 ? C.green : C.panelEdge, borderRadius: 4 }} />;
          })}
        </div>
      </Panel>
      <div style={{ display: "flex", gap: 40, alignItems: "baseline" }}>
        <Mono text="UNPLUG AT 100%" />
        <Mono text={`${after}% ONE MINUTE LATER`} color={C.amber} />
      </div>
    </Wrap>
  );
};

const COLD: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const temp = Math.round(20 - Math.min(1, p * 1.6) * 30);
  const shift = Math.min(1, p * 1.6) * 0.18;
  const warm = p > 0.7 ? (p - 0.7) / 0.3 : 0;
  const eff = shift * (1 - warm);
  return (
    <Wrap>
      <Mono text="COLD MOVES THE WHOLE CURVE" at={0} />
      <svg width={1200} height={410} viewBox="0 0 1200 410">
        <line x1={70} y1={350} x2={1140} y2={350} stroke={C.panelEdge} strokeWidth={2} />
        <line x1={70} y1={20} x2={70} y2={350} stroke={C.panelEdge} strokeWidth={2} />
        <polyline points={polyline(curvePoints(0))} fill="none" stroke={C.cyan} strokeWidth={5} opacity={0.45} />
        <polyline points={polyline(curvePoints(eff))} fill="none" stroke={C.cyan} strokeWidth={5} />
        <line x1={70} y1={330} x2={1140} y2={330} stroke={C.red} strokeWidth={3} strokeDasharray="10 10" />
        <text x={80} y={322} fill={C.red} fontFamily={F.mono} fontSize={24}>CUTOFF</text>
      </svg>
      <div style={{ display: "flex", gap: 60, alignItems: "baseline" }}>
        <Mono text={`${temp} C`} color={temp < 0 ? C.cyan : C.amber} size={40} />
        <Mono text={warm > 0 ? "WARMED UP · VOLTAGE RECOVERS" : "30% CAN SHUT OFF"} color={warm > 0 ? C.green : C.amber} />
      </div>
    </Wrap>
  );
};

const HEALTH: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  return (
    <Wrap>
      <Mono text="AND 'BATTERY HEALTH' IS AN ESTIMATE OF AN ESTIMATE" at={0} />
      <Panel width={900} at={6}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, letterSpacing: "0.2em" }}>CAPACITY</div>
          <div style={{ fontFamily: F.sans, fontSize: 90, fontWeight: 800, color: C.text }}>{Math.round(84 + p * 2)}%</div>
        </div>
        <div style={{ marginTop: 14, height: 40, borderRadius: 10, backgroundColor: "#0B0D14", border: `1px solid ${C.panelEdge}`, position: "relative", overflow: "hidden" }}>
          <div style={{ width: `${84 + p * 2}%`, height: 40, backgroundColor: C.amber, opacity: 0.75 }} />
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: "6%", backgroundImage: "repeating-linear-gradient(45deg, rgba(0,0,0,0.5) 0 8px, transparent 8px 16px)" }} />
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 12 }}>
          inferred from how the gauge behaves over many cycles
        </div>
      </Panel>
    </Wrap>
  );
};

const MODEL: React.FC = () => {
  const { frame } = useT();
  const inputs = [
    ["VOLTAGE", C.cyan],
    ["CURRENT", C.green],
    ["TEMPERATURE", C.amber],
    ["AGE", C.violet],
  ];
  return (
    <Wrap>
      <Mono text="WHAT THE PERCENTAGE ACTUALLY IS" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {inputs.map(([t, col], i) => (
            <div
              key={t}
              style={{
                fontFamily: F.mono,
                fontSize: 30,
                color: col as string,
                border: `2px solid ${col}66`,
                borderRadius: 10,
                padding: "12px 22px",
                opacity: prog(frame, i * 6, 12),
              }}
            >
              {t}
            </div>
          ))}
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 40, color: C.dim }}>→</div>
        <Panel width={320} at={20} accent={C.dim}>
          <div style={{ fontFamily: F.mono, fontSize: 30, color: C.text, textAlign: "center", lineHeight: 1.5 }}>MODEL<br />+ FILTER</div>
        </Panel>
        <div style={{ fontFamily: F.mono, fontSize: 40, color: C.dim }}>→</div>
        <div style={{ fontFamily: F.sans, fontSize: 150, fontWeight: 800, color: C.cyan }}>%</div>
      </div>
    </Wrap>
  );
};

const ADVICE: React.FC = () => {
  const { frame } = useT();
  const items = [
    ["CHARGE BEFORE THE BOTTOM", "deep discharges are the hard ones", C.green],
    ["KEEP IT COOL", "heat ages the cell faster than use does", C.cyan],
    ["DON'T TRUST THE EDGES", "neither the last percent nor the first", C.amber],
  ] as const;
  return (
    <Wrap>
      <Mono text="WHAT THAT MEANS FOR YOU" at={0} />
      {items.map(([t, s, col], i) => (
        <Panel key={t} width={1050} at={i * 12} accent={col as string} style={{ transform: `translateX(${Math.sin(frame / 40 + i) * 3}px)` }}>
          <div style={{ fontFamily: F.sans, fontSize: 46, fontWeight: 800, color: col as string }}>{t}</div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 8 }}>{s}</div>
        </Panel>
      ))}
    </Wrap>
  );
};

const END: React.FC = () => (
  <Wrap>
    <Statement lines={["It's not lying.", "It's guessing."]} accent={1} size={110} />
    <Sub text="2% is a prediction about what happens next, not a measurement of what is left." at={14} />
    <Mono text="COGNIVISIONARY" at={30} color={C.cyan} />
  </Wrap>
);

/* ------------------------------------------------------------------ map -- */

const SCENE: Record<Kind, React.FC> = {
  hook: HOOK,
  cell: CELL,
  curve: CURVE,
  flat: FLAT,
  gauge: GAUGE,
  drift: DRIFT,
  sag: SAG,
  cutoff: CUTOFF,
  smoothing: SMOOTHING,
  full: FULL,
  cold: COLD,
  health: HEALTH,
  model: MODEL,
  advice: ADVICE,
  end: END,
};

export const BatteryPercentScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const S = SCENE[kind];
  return <S />;
};
