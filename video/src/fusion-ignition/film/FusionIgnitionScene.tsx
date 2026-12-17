import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement, Panel, prog } from "../../kit/film";
import { ph, lin, rnd, wobble } from "../../kit/core";

/* Fusion ignition: the fuel out-yielded the laser energy delivered to the
 * target (scientific gain), inside a facility that drew far more electricity
 * from the wall (no engineering gain yet, and no power plant).
 *
 * Claim labels on screen:
 *   PAPER FIGURE          the 2.05 MJ in / 3.15 MJ out shot, December 2022
 *   WALL-PLUG REPORTED    roughly 300 MJ of electricity for the whole facility
 *   SCIENTIFIC GAIN       fuel output over laser energy delivered to the target
 *   SCHEMATIC             a simplified drawing, not a device blueprint
 *
 * Text sizes: nothing under 26px, in the diagrams either. The bottom 140px
 * belong to the rail. */

export type Kind =
  | "hook"
  | "fvf"
  | "fuel"
  | "machine"
  | "numbers"
  | "gainscope"
  | "threegains"
  | "caveats"
  | "why"
  | "repeats"
  | "race"
  | "gap"
  | "verdict"
  | "watch"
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

/* ----------------------------------------------------------------- scenes -- */

const HOOK: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const travel = (frame * 4) % 1100;
  const bars = [
    { label: "LASER IN", value: "2.05 MJ", frac: 2.05 / 3.15, color: C.cyan },
    { label: "FUSION OUT", value: "3.15 MJ", frac: 1, color: C.green },
  ];
  return (
    <Wrap>
      <Mono text="MORE OUT THAN THE LASERS PUT IN" at={0} size={30} />
      <div
        style={{
          fontFamily: F.sans,
          fontWeight: 800,
          fontSize: 128,
          letterSpacing: "-0.04em",
          color: C.text,
          lineHeight: 1,
          whiteSpace: "nowrap",
          transform: `scale(${1 + Math.sin(p * Math.PI * 2) * 0.012})`,
        }}
      >
        <span style={{ color: C.green }}>3.15 MJ</span>
        <span style={{ color: C.dim, fontSize: 72 }}> vs </span>
        <span style={{ color: C.cyan }}>2.05 MJ</span>
      </div>
      <div style={{ width: 1150, display: "flex", flexDirection: "column", gap: 22 }}>
        {bars.map((b, i) => (
          <div key={b.label}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
              <span style={{ fontFamily: F.mono, fontSize: 28, letterSpacing: "0.16em", color: b.color }}>{b.label}</span>
              <span style={{ fontFamily: F.mono, fontSize: 34, color: b.color }}>{b.value}</span>
            </div>
            <div style={{ width: "100%", height: 34, borderRadius: 8, backgroundColor: C.bgLift, border: `1px solid ${C.panelEdge}`, overflow: "hidden" }}>
              <div style={{ width: `${Math.max(0.5, lin(frame, d, 0.08 + i * 0.18, 0.75 + i * 0.12) * b.frac * 100)}%`, height: 34, backgroundColor: b.color }} />
            </div>
          </div>
        ))}
      </div>
      <div style={{ position: "relative", width: 1100, height: 40 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 18, height: 4, backgroundColor: C.panelEdge }} />
        <div style={{ position: "absolute", left: travel, top: 6, width: 28, height: 28, borderRadius: 14, backgroundColor: C.amber, opacity: 0.5 + 0.5 * Math.abs(Math.sin(frame / 9)) }} />
      </div>
      <Mono text="DECEMBER 2022 · FIRST IGNITION SHOT" at={10} color={C.text} size={30} />
      <Tag text="SCIENTIFIC GAIN" color={C.green} at={16} />
    </Wrap>
  );
};

const FVF: React.FC = () => {
  const { frame } = useT();
  const cyc = (frame % 280) / 280;
  const sep = cyc < 0.5 ? cyc * 2 : 2 - cyc * 2;
  const panels: Array<{ title: string; note: string; color: string; join: boolean }> = [
    { title: "FISSION", note: "heavy nucleus splits apart", color: C.red, join: false },
    { title: "FUSION", note: "light nuclei join together", color: C.green, join: true },
  ];
  return (
    <Wrap>
      <Mono text="SPLIT APART vs JOIN TOGETHER" at={0} size={30} />
      <div style={{ display: "flex", alignItems: "stretch", gap: 36 }}>
        {panels.map((pn, idx) => {
          const off = pn.join ? (1 - sep) * 110 : sep * 110;
          const flash = pn.join ? sep : 1 - sep;
          return (
            <Panel key={pn.title} width={620} at={idx * 12} accent={pn.color}>
              <div style={{ fontFamily: F.mono, fontSize: 36, letterSpacing: "0.14em", color: pn.color, textAlign: "center" }}>{pn.title}</div>
              <div style={{ position: "relative", height: 220, marginTop: 18 }}>
                <div
                  style={{
                    position: "absolute",
                    left: 310 - 52 - off,
                    top: 66,
                    width: 104,
                    height: 104,
                    borderRadius: 52,
                    border: `5px solid ${pn.color}`,
                    backgroundColor: `${pn.color}22`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: F.mono,
                    fontSize: 30,
                    color: pn.color,
                  }}
                >
                  {pn.join ? "H" : "U"}
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: 310 + 52 + off - 104,
                    top: 66,
                    width: 104,
                    height: 104,
                    borderRadius: 52,
                    border: `5px solid ${pn.color}`,
                    backgroundColor: `${pn.color}22`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: F.mono,
                    fontSize: 30,
                    color: pn.color,
                  }}
                >
                  {pn.join ? "H" : "U"}
                </div>
                {[0, 1, 2].map((i) => {
                  const dir = pn.join ? -1 : 1;
                  const dx = dir * (30 + sep * 130 + i * 22);
                  const dy = (i - 1) * (26 + sep * 20) + Math.sin(frame / 10 + i * 2.2) * 6;
                  return (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: 310 + (pn.join ? dx * -1 : dx) - 11,
                        top: 118 + dy - 11,
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        backgroundColor: C.amber,
                        opacity: Math.max(0.12, flash * (0.5 + 0.5 * wobble(i * 7 + idx * 13, frame / 6))),
                      }}
                    />
                  );
                })}
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, textAlign: "center", lineHeight: 1.3 }}>{pn.note}</div>
              <div style={{ fontFamily: F.mono, fontSize: 28, color: pn.color, textAlign: "center", marginTop: 10 }}>energy released</div>
            </Panel>
          );
        })}
      </div>
      <Tag text="SCHEMATIC · OPPOSITE DIRECTIONS" color={C.cyan} at={18} />
      <Sub text="The question was never whether fusion releases energy. It is whether more comes out than goes in." at={24} />
    </Wrap>
  );
};

const FUEL: React.FC = () => {
  const { frame } = useT();
  const cyc = (frame % 300) / 300;
  const approach = cyc < 0.5 ? cyc * 2 : 1;
  const exit = cyc < 0.5 ? 0 : (cyc - 0.5) * 2;
  const cx = 620;
  const cy = 190;
  const dX = 230 + approach * 300;
  const tX = 1010 - approach * 300;
  const heX = cx + exit * 240;
  const nX = cx + exit * 330;
  const nY = cy - exit * 90;
  return (
    <Wrap>
      <Mono text="THE FUEL IN THE CAPSULE" at={0} size={30} />
      <svg width={1240} height={380} viewBox="0 0 1240 380" style={{ overflow: "visible" }}>
        <circle cx={cx} cy={cy} r={120} fill="none" stroke={C.panelEdge} strokeWidth={3} strokeDasharray="10 10" />
        <text x={cx - 70} y={cy - 140} fill={C.faint} fontFamily={F.mono} fontSize={28}>CAPSULE</text>
        <circle cx={dX} cy={cy + Math.sin(frame / 14) * 8} r={54} fill={`${C.cyan}22`} stroke={C.cyan} strokeWidth={5} opacity={1 - exit} />
        <text x={dX - 16} y={cy + 12 + Math.sin(frame / 14) * 8} fill={C.cyan} fontFamily={F.mono} fontSize={40} opacity={1 - exit}>D</text>
        <circle cx={tX} cy={cy + Math.cos(frame / 14) * 8} r={54} fill={`${C.pink}22`} stroke={C.pink} strokeWidth={5} opacity={1 - exit} />
        <text x={tX - 14} y={cy + 12 + Math.cos(frame / 14) * 8} fill={C.pink} fontFamily={F.mono} fontSize={40} opacity={1 - exit}>T</text>
        <circle cx={heX} cy={cy} r={48} fill={`${C.green}22`} stroke={C.green} strokeWidth={5} opacity={exit} />
        <text x={heX - 24} y={cy + 12} fill={C.green} fontFamily={F.mono} fontSize={36} opacity={exit}>He</text>
        <circle cx={nX} cy={nY} r={26} fill={`${C.amber}33`} stroke={C.amber} strokeWidth={4} opacity={exit} />
        <text x={nX - 11} y={nY + 10} fill={C.amber} fontFamily={F.mono} fontSize={34} opacity={exit}>n</text>
        <text x={120} y={330} fill={C.cyan} fontFamily={F.mono} fontSize={28}>DEUTERIUM · 2x HYDROGEN</text>
        <text x={740} y={330} fill={C.pink} fontFamily={F.mono} fontSize={28}>TRITIUM · 3x HYDROGEN</text>
        <text x={880} y={110} fill={C.dim} fontFamily={F.mono} fontSize={28}>HELIUM + NEUTRON + ENERGY</text>
      </svg>
      <div style={{ fontFamily: F.mono, fontSize: 48, color: C.text }}>
        D + T <span style={{ color: C.amber }}>→</span> He + n + energy
      </div>
      <Tag text="SCHEMATIC" at={14} />
    </Wrap>
  );
};

const MACHINE: React.FC = () => {
  const { frame } = useT();
  const cx = 620;
  const cy = 250;
  const rx = 430;
  const ry = 185;
  const pulse = 0.5 + 0.5 * Math.sin(frame / 10);
  const beams = Array.from({ length: 192 }).map((_, i) => {
    const a = (i / 192) * Math.PI * 2;
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry };
  });
  const dots = beams.filter((_, i) => i % 16 === 0).map((b, i) => {
    const t = (frame * 0.018 + i * 0.17) % 1;
    return { x: b.x + (cx - b.x) * t, y: b.y + (cy - b.y) * t };
  });
  return (
    <Wrap>
      <Mono text="A STADIUM-SIZED LASER, FIRED AS ONE" at={0} size={30} />
      <svg width={1240} height={500} viewBox="0 0 1240 500" style={{ overflow: "visible" }}>
        {beams.map((b, i) => (
          <line key={i} x1={b.x} y1={b.y} x2={cx} y2={cy} stroke={C.amber} strokeWidth={2} opacity={0.08 + rnd(i * 3 + 1) * 0.1 + pulse * 0.06} />
        ))}
        {dots.map((dt, i) => (
          <circle key={i} cx={dt.x} cy={dt.y} r={9} fill={C.amber} opacity={0.9} />
        ))}
        <circle cx={cx} cy={cy} r={26 + pulse * 6} fill={`${C.red}55`} stroke={C.red} strokeWidth={5} />
        <circle cx={cx} cy={cy} r={10} fill={C.text} opacity={0.85} />
        <text x={cx - 120} y={cy - 52} fill={C.red} fontFamily={F.mono} fontSize={32}>CAPSULE</text>
        <text x={90} y={70} fill={C.amber} fontFamily={F.mono} fontSize={34}>192 BEAMS</text>
        <text x={90} y={116} fill={C.dim} fontFamily={F.mono} fontSize={28}>for a few billionths of a second</text>
        <text x={880} y={462} fill={C.dim} fontFamily={F.mono} fontSize={28}>PEPPERCORN-SIZED TARGET</text>
      </svg>
      <Mono text="CRUSHED TO STAR-LIKE DENSITY, FOR A MOMENT" at={12} color={C.text} size={30} />
      <Tag text="SCHEMATIC · 192 BEAMS" color={C.amber} at={18} />
    </Wrap>
  );
};

const NUMBERS: React.FC = () => {
  const { frame, d } = useT();
  const bars = [
    { label: "LASER DELIVERED IN", value: "2.05 MJ", frac: 2.05 / 3.15, color: C.cyan },
    { label: "FUSION RELEASED OUT", value: "3.15 MJ", frac: 1, color: C.green },
  ];
  return (
    <Wrap>
      <Mono text="5 DECEMBER 2022: OUTPUT CROSSED INPUT" at={0} size={30} />
      <div style={{ width: 1250, display: "flex", flexDirection: "column", gap: 34 }}>
        {bars.map((b, i) => (
          <div key={b.label}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
              <span style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: "0.14em", color: b.color }}>{b.label}</span>
              <span style={{ fontFamily: F.mono, fontSize: 44, color: b.color }}>{b.value}</span>
            </div>
            <div style={{ width: "100%", height: 56, borderRadius: 10, backgroundColor: C.bgLift, border: `1px solid ${C.panelEdge}`, overflow: "hidden" }}>
              <div style={{ width: `${Math.max(0.5, lin(frame, d, 0.08 + i * 0.2, 0.7 + i * 0.15) * b.frac * 100)}%`, height: 56, backgroundColor: b.color }} />
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          fontFamily: F.sans,
          fontWeight: 800,
          fontSize: 110,
          color: C.green,
          lineHeight: 1,
          transform: `scale(${1 + Math.sin(frame / 16) * 0.03})`,
        }}
      >
        ×1.5
      </div>
      <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>out greater than in — that crossing is ignition</div>
      <Tag text="PAPER FIGURE · DEC 2022" color={C.green} at={16} />
    </Wrap>
  );
};

const GAINSCOPE: React.FC = () => {
  const { frame, d } = useT();
  const wallW = lin(frame, d, 0.05, 0.75);
  const laserW = lin(frame, d, 0.25, 0.85);
  return (
    <Wrap>
      <Mono text="WHAT THE HEADLINE NUMBER LEAVES OUT" at={0} size={30} />
      <div style={{ width: 1350, display: "flex", flexDirection: "column", gap: 40 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
            <span style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: "0.12em", color: C.red }}>WALL-PLUG ELECTRICITY — WHOLE FACILITY</span>
            <span style={{ fontFamily: F.mono, fontSize: 44, color: C.red }}>≈300 MJ</span>
          </div>
          <div style={{ width: "100%", height: 58, borderRadius: 10, backgroundColor: C.bgLift, border: `1px solid ${C.panelEdge}`, overflow: "hidden" }}>
            <div style={{ width: `${wallW * 100}%`, height: 58, backgroundColor: C.red, opacity: 0.85 }} />
          </div>
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12 }}>
            <span style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: "0.12em", color: C.cyan }}>LASER ENERGY THAT REACHED THE TARGET</span>
            <span style={{ fontFamily: F.mono, fontSize: 44, color: C.cyan }}>2.05 MJ</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
            <div style={{ width: "100%", height: 58, borderRadius: 10, backgroundColor: C.bgLift, border: `1px solid ${C.panelEdge}`, overflow: "hidden", position: "relative" }}>
              <div style={{ width: `${Math.max(1.2, laserW * (2.05 / 300) * 100)}%`, minWidth: 14, height: 58, backgroundColor: C.cyan }} />
            </div>
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim, marginTop: 12 }}>
            drawn to the same scale — the laser bar is the honest stub at the left
          </div>
        </div>
      </div>
      <Sub text="The fuel gave back more than the lasers delivered to it. The facility did not." at={18} />
      <Tag text="WALL-PLUG ≈ 300 MJ · REPORTED" color={C.red} at={14} />
    </Wrap>
  );
};

const THREEGAINS: React.FC = () => {
  const { frame } = useT();
  const rows: Array<{ title: string; def: string; verdict: string; color: string; proved: boolean }> = [
    { title: "SCIENTIFIC GAIN", def: "fuel output ÷ laser energy to the target", verdict: "PROVED AT NIF", color: C.green, proved: true },
    { title: "ENGINEERING GAIN", def: "output ÷ wall-plug electricity", verdict: "NOT YET AT POWER SCALE", color: C.amber, proved: false },
    { title: "COMMERCIAL GAIN", def: "sellable electricity after all losses", verdict: "NOT YET — NO PRODUCT", color: C.red, proved: false },
  ];
  return (
    <Wrap gap={24}>
      <Mono text="THREE GAINS PEOPLE BLUR TOGETHER" at={0} size={30} />
      {rows.map((r, i) => (
        <Panel key={r.title} width={1250} at={i * 14} accent={r.color} style={{ transform: `translateX(${Math.sin(frame / 40 + i * 1.6) * 5}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                border: `4px solid ${r.color}`,
                backgroundColor: r.proved ? `${C.green}33` : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 36,
                color: r.proved ? C.green : C.faint,
                opacity: r.proved ? 0.75 + 0.25 * Math.sin(frame / 12) : 0.6,
                flexShrink: 0,
              }}
            >
              {r.proved ? "✓" : "—"}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: r.color }}>{r.title}</div>
              <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, marginTop: 4 }}>{r.def}</div>
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 28, letterSpacing: "0.08em", color: r.proved ? C.green : C.faint, whiteSpace: "nowrap" }}>{r.verdict}</div>
          </div>
        </Panel>
      ))}
      <Tag text="ASK WHICH GAIN, EVERY TIME" color={C.cyan} at={18} />
    </Wrap>
  );
};

const CAVEATS: React.FC = () => {
  const { frame, d } = useT();
  const markerX = (frame * 3.2) % 1100;
  const items: Array<{ title: string; note: string; color: string }> = [
    { title: "ROUGHLY ONCE A DAY", note: "one shot, not a continuous burn", color: C.amber },
    { title: "CAPSULE DESTROYED EVERY SHOT", note: "a fresh target, built and spent, every time", color: C.red },
    { title: "NO REPETITION RATE YET", note: "target factory, optics and cost are still engineering to build", color: C.cyan },
  ];
  return (
    <Wrap gap={24}>
      <Mono text="CAVEATS INSIDE THE CAVEATS" at={0} size={30} />
      {items.map((it, i) => (
        <Panel key={it.title} width={1200} at={i * 14} accent={it.color} style={{ transform: `translateX(${Math.sin(frame / 38 + i * 1.7) * 5}px)` }}>
          <div style={{ fontFamily: F.sans, fontSize: 46, fontWeight: 800, color: it.color }}>{it.title}</div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 8 }}>{it.note}</div>
        </Panel>
      ))}
      <div style={{ position: "relative", width: 1100, height: 44 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 20, height: 4, backgroundColor: C.panelEdge }} />
        <div style={{ position: "absolute", left: markerX, top: 8, width: 28, height: 28, borderRadius: 14, backgroundColor: C.amber, opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 0, top: 0, fontFamily: F.mono, fontSize: 26, color: C.faint }}>ONE SHOT</div>
        <div style={{ position: "absolute", right: 0, top: 0, fontFamily: F.mono, fontSize: 26, color: C.faint }}>A POWER PLANT</div>
      </div>
      <Tag text="NOT A GRID TECHNOLOGY — YET" color={C.red} at={16} />
      <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>
        {`physics result stands · ${Math.round(lin(frame, d, 0, 1) * 100)}% through the caveats`}
      </div>
    </Wrap>
  );
};

const WHY: React.FC = () => {
  const { frame, d } = useT();
  const sweepX = 60 + lin(frame, d, 0, 1) * 1120;
  const ticks = Array.from({ length: 25 }).map((_, i) => 80 + i * 44);
  return (
    <Wrap>
      <Mono text="FIFTY YEARS OF FALLING SHORT" at={0} size={30} />
      <svg width={1240} height={380} viewBox="0 0 1240 380" style={{ overflow: "visible" }}>
        <line x1={60} y1={200} x2={1180} y2={200} stroke={C.panelEdge} strokeWidth={4} />
        <line x1={60} y1={200} x2={sweepX} y2={200} stroke={C.cyan} strokeWidth={4} />
        {ticks.map((x, i) => {
          const jit = (wobble(i * 11 + 4, frame / 9) - 0.5) * 22;
          const last = i === ticks.length - 1;
          return (
            <React.Fragment key={i}>
              <line x1={x} y1={200} x2={x} y2={last ? 130 : 200 + 34 + jit} stroke={last ? C.green : C.dim} strokeWidth={last ? 7 : 4} opacity={last ? 1 : 0.75} />
              {!last ? <circle cx={x} cy={200 + 52 + jit} r={9} fill={C.dim} opacity={0.6} /> : null}
            </React.Fragment>
          );
        })}
        <circle cx={sweepX} cy={200} r={17} fill={C.cyan} />
        <circle cx={1160} cy={118} r={20} fill={C.green} opacity={0.65 + 0.35 * Math.abs(Math.sin(frame / 11))} />
        <text x={60} y={120} fill={C.dim} fontFamily={F.mono} fontSize={30}>EQUATIONS SAID POSSIBLE</text>
        <text x={60} y={300} fill={C.faint} fontFamily={F.mono} fontSize={28}>EXPERIMENTS FELL SHORT</text>
        <text x={820} y={160} fill={C.green} fontFamily={F.mono} fontSize={30}>CROSSED THE LINE · DEC 2022</text>
        <text x={930} y={300} fill={C.faint} fontFamily={F.mono} fontSize={28}>~50 YEARS</text>
      </svg>
      <Sub text="Crossing once — even with asterisks — proved the physics package works." at={16} />
      <Tag text="SCHEMATIC TIMELINE" color={C.cyan} at={20} />
    </Wrap>
  );
};

const REPEATS: React.FC = () => {
  const { frame, d } = useT();
  const heights = [130, 180, 225, 275, 335];
  const colors = [C.cyan, C.cyan, C.green, C.green, C.green];
  return (
    <Wrap>
      <Mono text="THEN IT REPEATED — HIGHER EACH TIME" at={0} size={30} />
      <div style={{ display: "flex", alignItems: "flex-end", gap: 44, height: 380 }}>
        {heights.map((h, i) => {
          const grow = ph(frame, d, i * 0.11, i * 0.11 + 0.3);
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
              <div style={{ fontFamily: F.mono, fontSize: 28, color: colors[i], opacity: grow }}>↑</div>
              <div
                style={{
                  width: 150,
                  height: h * grow,
                  borderRadius: "12px 12px 0 0",
                  backgroundColor: colors[i],
                  opacity: 0.35 + grow * 0.65,
                  border: `2px solid ${colors[i]}`,
                }}
              />
              <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>SHOT {i + 1}</div>
            </div>
          );
        })}
      </div>
      <div style={{ fontFamily: F.sans, fontSize: 36, color: C.dim, textAlign: "center", maxWidth: 1250, lineHeight: 1.3 }}>
        Repetition turns a headline into a result. The debate moved from <span style={{ color: C.text }}>is it possible</span> to <span style={{ color: C.text }}>what does scaling cost</span>.
      </div>
      <Tag text="SCHEMATIC TREND" color={C.green} at={16} />
      <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>
        {`records keep moving · ${Math.round(ph(frame, d, 0.55, 0.95) * 100)}% of the trend shown`}
      </div>
    </Wrap>
  );
};

const RACE: React.FC = () => {
  const { frame } = useT();
  const orbitA = frame * 0.045;
  const orbitB = frame * 0.03;
  const beamT = (frame * 0.02) % 1;
  const cards: Array<{ title: string; note: string; color: string }> = [
    { title: "TOKAMAK", note: "magnetic confinement ring", color: C.cyan },
    { title: "STELLARATOR", note: "twisted magnetic cage", color: C.violet },
    { title: "LASER CONCEPTS", note: "smaller drivers, fast firing", color: C.amber },
  ];
  return (
    <Wrap>
      <Mono text="THE PRIVATE RACE: DIFFERENT MACHINES" at={0} size={30} />
      <div style={{ display: "flex", gap: 30, alignItems: "stretch" }}>
        {cards.map((c, idx) => (
          <Panel key={c.title} width={430} at={idx * 12} accent={c.color}>
            <div style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: "0.1em", color: c.color, textAlign: "center" }}>{c.title}</div>
            <div style={{ position: "relative", height: 210, marginTop: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {idx === 0 ? (
                <div style={{ position: "relative", width: 170, height: 170 }}>
                  <div style={{ position: "absolute", inset: 0, borderRadius: 85, border: `14px solid ${c.color}`, opacity: 0.85 }} />
                  <div style={{ position: "absolute", left: 85 + Math.cos(orbitA) * 78 - 11, top: 85 + Math.sin(orbitA) * 78 - 11, width: 22, height: 22, borderRadius: 11, backgroundColor: C.text }} />
                  <div style={{ position: "absolute", left: 63, top: 63, width: 44, height: 44, borderRadius: 22, backgroundColor: `${c.color}44` }} />
                </div>
              ) : idx === 1 ? (
                <div style={{ position: "relative", width: 220, height: 150 }}>
                  <div style={{ position: "absolute", inset: 0, borderRadius: 80, border: `12px solid ${c.color}`, transform: `rotate(${Math.sin(frame / 30) * 7}deg)`, opacity: 0.9 }} />
                  <div style={{ position: "absolute", left: 24, top: 34, width: 172, height: 82, borderRadius: 44, border: `8px solid ${c.color}`, transform: `rotate(${orbitB * 12}deg) scale(${1 + Math.sin(frame / 18) * 0.04})`, opacity: 0.65 }} />
                  <div style={{ position: "absolute", left: 99, top: 64, width: 22, height: 22, borderRadius: 11, backgroundColor: C.amber, opacity: 0.6 + 0.4 * Math.abs(Math.sin(frame / 12)) }} />
                </div>
              ) : (
                <svg width={260} height={170} viewBox="0 0 260 170" style={{ overflow: "visible" }}>
                  {[20, 70, 120, 170, 220].map((x, i) => (
                    <line key={i} x1={x} y1={16} x2={130} y2={120} stroke={c.color} strokeWidth={3} opacity={0.55} />
                  ))}
                  <circle cx={130} cy={120} r={20} fill={`${c.color}44`} stroke={c.color} strokeWidth={4} />
                  <circle cx={130 - beamT * 110 + 55} cy={16 + beamT * 104} r={10} fill={C.text} opacity={0.95} />
                  <circle cx={130 + beamT * 55 - 27} cy={16 + beamT * 104} r={10} fill={C.text} opacity={0.7} />
                </svg>
              )}
            </div>
            <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, textAlign: "center", lineHeight: 1.3 }}>{c.note}</div>
          </Panel>
        ))}
      </div>
      <Sub text="Read every claim with the same three-gain ruler: which gain, measured how, over what wall-plug, for how long?" at={20} />
      <Tag text="SCHEMATIC" color={C.cyan} at={16} />
    </Wrap>
  );
};

const GAP: React.FC = () => {
  const { frame } = useT();
  const active = Math.floor(frame / 48) % 5;
  const items = [
    "Engineering gain — output over wall-plug",
    "Repetition — many shots a second, for years",
    "Materials that survive neutron bombardment",
    "Tritium breeding — making its own fuel",
    "Cost that competes with solar and wind",
  ] as const;
  const travel = (frame * 3) % 1150;
  return (
    <Wrap gap={24}>
      <Mono text="THE ENGINEERING GAP" at={0} size={30} />
      <Panel width={1280} at={6} accent={C.amber}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {items.map((t, i) => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 24, opacity: i === active ? 1 : 0.72 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 8,
                  border: `4px solid ${i === active ? C.amber : C.panelEdge}`,
                  backgroundColor: i === active ? "rgba(251,191,36,0.14)" : "transparent",
                  transform: `scale(${i === active ? 1 + Math.sin(frame / 10) * 0.05 : 1})`,
                  flexShrink: 0,
                }}
              />
              <div style={{ fontFamily: F.sans, fontSize: 36, color: i === active ? C.text : C.dim }}>{t}</div>
            </div>
          ))}
        </div>
        <div style={{ position: "relative", height: 36, marginTop: 26 }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 16, height: 4, backgroundColor: C.panelEdge }} />
          <div style={{ position: "absolute", left: travel, top: 4, width: 28, height: 28, borderRadius: 14, backgroundColor: C.amber }} />
          <div style={{ position: "absolute", left: 0, top: 0, fontFamily: F.mono, fontSize: 26, color: C.faint }}>OPEN</div>
          <div style={{ position: "absolute", right: 0, top: 0, fontFamily: F.mono, fontSize: 26, color: C.faint }}>CLOSED</div>
        </div>
      </Panel>
      <Tag text="OPEN BOXES · DECADES, NOT NEWS CYCLES" color={C.amber} at={16} />
    </Wrap>
  );
};

const VERDICT: React.FC = () => {
  const { frame, d } = useT();
  const travel = (frame * 3.4) % 900;
  return (
    <Wrap>
      <Statement lines={["Real science.", "Not a power plant."]} accent={1} size={110} />
      <div style={{ display: "flex", gap: 36, alignItems: "baseline" }}>
        <Mono text="3.15 MJ OUT OF THE FUEL" size={30} color={C.green} />
        <Mono text="≈300 MJ IN AT THE WALL" size={30} color={C.red} />
      </div>
      <div style={{ position: "relative", width: 900, height: 56 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 26, height: 6, borderRadius: 3, backgroundColor: C.panelEdge, overflow: "hidden" }}>
          <div style={{ width: `${lin(frame, d, 0.05, 0.9) * 100}%`, height: 6, backgroundColor: C.cyan }} />
        </div>
        <div style={{ position: "absolute", left: travel, top: 14, width: 30, height: 30, borderRadius: 15, backgroundColor: C.green, opacity: 0.9 }} />
        <div style={{ position: "absolute", left: 900 - travel, top: 14, width: 30, height: 30, borderRadius: 15, backgroundColor: C.red, opacity: 0.9 }} />
      </div>
      <Tag text="BOTH SENTENCES ARE TRUE" color={C.cyan} at={16} />
      <Sub text="Holding those two together is exactly the skill these headlines demand." at={22} />
    </Wrap>
  );
};

const WATCH: React.FC = () => {
  const { frame, d } = useT();
  const active = Math.floor(frame / 70) % 3;
  const cards: Array<{ n: string; title: string; note: string; color: string }> = [
    { n: "1", title: "REPEATED HIGHER YIELDS", note: "shots keep beating the record", color: C.green },
    { n: "2", title: "A FAST, EFFICIENT DRIVER", note: "fires often, wastes little", color: C.amber },
    { n: "3", title: "A WALL-PLUG BUDGET", note: "published, measured, whole facility", color: C.cyan },
  ];
  return (
    <Wrap>
      <Mono text="WHAT TO WATCH" at={0} size={30} />
      <div style={{ display: "flex", gap: 28, alignItems: "stretch" }}>
        {cards.map((c, idx) => (
          <Panel key={c.title} width={460} at={idx * 12} accent={idx === active ? c.color : C.panelEdge}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  border: `4px solid ${c.color}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 32,
                  color: c.color,
                  transform: `scale(${idx === active ? 1 + Math.sin(frame / 12) * 0.05 : 1})`,
                }}
              >
                {c.n}
              </div>
              <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 34, color: idx === active ? C.text : C.dim, lineHeight: 1.2 }}>{c.title}</div>
            </div>
            <div style={{ position: "relative", height: 110, marginTop: 22 }}>
              {idx === 0 ? (
                <div style={{ display: "flex", alignItems: "flex-end", gap: 18, height: 110 }}>
                  {[38, 62, 88].map((h, i) => (
                    <div key={i} style={{ width: 64, height: h * (0.75 + 0.25 * Math.abs(Math.sin(frame / 14 + i * 1.3))), borderRadius: "8px 8px 0 0", backgroundColor: c.color, opacity: 0.55 + i * 0.2 }} />
                  ))}
                </div>
              ) : idx === 1 ? (
                <div style={{ position: "relative", height: 110 }}>
                  <div style={{ position: "absolute", left: 0, right: 0, top: 52, height: 4, backgroundColor: C.panelEdge }} />
                  {[0, 1, 2, 3].map((i) => {
                    const x = (frame * 3 + i * 110) % 360;
                    return <div key={i} style={{ position: "absolute", left: x, top: 40, width: 28, height: 28, borderRadius: 14, backgroundColor: c.color, opacity: 0.9 }} />;
                  })}
                </div>
              ) : (
                <div>
                  <div style={{ width: "100%", height: 30, borderRadius: 8, backgroundColor: C.bgLift, border: `1px solid ${C.panelEdge}`, overflow: "hidden" }}>
                    <div style={{ width: `${(((frame % 240) / 240) * 100).toFixed(1)}%`, height: 30, backgroundColor: c.color }} />
                  </div>
                  <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 10 }}>budget, not a headline</div>
                </div>
              )}
            </div>
            <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, lineHeight: 1.3 }}>{c.note}</div>
          </Panel>
        ))}
      </div>
      <div style={{ width: 1100, height: 6, borderRadius: 3, backgroundColor: C.panelEdge, overflow: "hidden" }}>
        <div style={{ width: `${lin(frame, d, 0.05, 0.95) * 100}%`, height: 6, backgroundColor: C.cyan }} />
      </div>
      <Tag text="WHEN ALL THREE LINE UP, IT BECOMES INDUSTRY" color={C.amber} at={18} />
    </Wrap>
  );
};

const END: React.FC = () => {
  const { frame } = useT();
  const travel = (frame * 3) % 900;
  return (
    <Wrap>
      <Statement lines={["The star in a capsule is real.", "The power plant is not."]} accent={1} size={92} />
      <div style={{ position: "relative", width: 900, height: 56 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 26, height: 4, backgroundColor: C.panelEdge }} />
        <div style={{ position: "absolute", left: travel, top: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: C.green, opacity: 0.85 }} />
        <div style={{ position: "absolute", left: 900 - travel, top: 12, width: 32, height: 32, borderRadius: 16, backgroundColor: C.amber, opacity: 0.85 }} />
      </div>
      <Sub text="Scientific gain was the hard physics proof. Everything after is engineering, honesty about asterisks, and time." at={14} />
      <Mono text="COGNIVISIONARY" at={30} color={C.cyan} />
    </Wrap>
  );
};

/* ------------------------------------------------------------------ map -- */

const SCENE: Record<Kind, React.FC> = {
  hook: HOOK,
  fvf: FVF,
  fuel: FUEL,
  machine: MACHINE,
  numbers: NUMBERS,
  gainscope: GAINSCOPE,
  threegains: THREEGAINS,
  caveats: CAVEATS,
  why: WHY,
  repeats: REPEATS,
  race: RACE,
  gap: GAP,
  verdict: VERDICT,
  watch: WATCH,
  end: END,
};

export const FusionIgnitionScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const S = SCENE[kind];
  return <S />;
};
