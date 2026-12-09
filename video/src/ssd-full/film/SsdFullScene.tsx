import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Statement, Panel, prog } from "../../kit/film";
import { ph } from "../../kit/core";

/* Why an SSD gets slower as it fills.
 *
 * The short version the film argues:
 *   flash cannot be overwritten in place  ->  a write becomes an erase,
 *   an erase is block-sized               ->  live pages must be copied,
 *   copying is write amplification        ->  the drive needs free blocks,
 *   free blocks are the SLC cache too     ->  a full drive has neither,
 *   and garbage collection competes       ->  latency rises.
 *
 * Claim labels on screen:
 *   SCHEMATIC    a simplified drawing of a mechanism, not data
 *   SIMPLIFIED   true in outline, with details left out
 *   ILLUSTRATIVE a picture, not a measurement
 *
 * Text sizes: nothing under 26px. The bottom 140px belong to the rail. */

export type Kind =
  | "hook"
  | "nand"
  | "erase"
  | "amplify"
  | "wear"
  | "slc"
  | "shrink"
  | "gc"
  | "trim"
  | "spare"
  | "cliff"
  | "random"
  | "full"
  | "advice"
  | "end";

const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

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

/* ------------------------------------------------------------- widgets -- */

const Meter: React.FC<{ label: string; frac: number; color: string; value?: string; w?: number; h?: number }> = ({
  label,
  frac,
  color,
  value,
  w = 620,
  h = 28,
}) => {
  const f = clamp01(frac);
  return (
    <div style={{ width: w }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          fontFamily: F.mono,
          fontSize: 26,
          letterSpacing: "0.12em",
          color,
          marginBottom: 8,
        }}
      >
        <span>{label}</span>
        <span style={{ color: C.text }}>{value ?? `${Math.round(f * 100)}%`}</span>
      </div>
      <div
        style={{
          height: h,
          borderRadius: 7,
          backgroundColor: "#0B0D14",
          border: `1px solid ${C.panelEdge}`,
          overflow: "hidden",
        }}
      >
        <div style={{ width: `${f * 100}%`, height: h, backgroundColor: color, opacity: 0.85 }} />
      </div>
    </div>
  );
};

const BlockBar: React.FC<{
  pages: string[];
  w?: number;
  h?: number;
  accent?: string;
  glow?: number;
  mark?: number;
  markColor?: string;
}> = ({ pages, w = 900, h = 100, accent = C.panelEdge, glow = 0, mark = -1, markColor = C.amber }) => (
  <div
    style={{
      display: "flex",
      width: w,
      height: h,
      border: `2px solid ${accent}`,
      borderRadius: 12,
      overflow: "hidden",
      backgroundColor: "#0B0D14",
      boxShadow: glow > 0 ? `0 0 ${26 * glow}px ${accent}88` : "none",
      boxSizing: "border-box",
    }}
  >
    {pages.map((col, i) => (
      <div
        key={i}
        style={{
          flex: 1,
          backgroundColor: col || "rgba(255,255,255,0.025)",
          borderRight: i < pages.length - 1 ? `1px solid ${C.panelEdge}` : "none",
          outline: i === mark ? `3px dashed ${markColor}` : "none",
          outlineOffset: -5,
        }}
      />
    ))}
  </div>
);

/* ------------------------------------------------------------------ svg -- */

/** Speed over time for a sustained write: a plateau, then a fall, then a floor. */
const cliffSpeed = (t: number) => {
  const drop = t < 0.42 ? 0 : Math.min(1, (t - 0.42) / 0.2);
  return 0.92 - drop * 0.66;
};

/* ----------------------------------------------------------------- text -- */

const HOOK: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const used = 0.55 + 0.4 * Math.min(1, p * 1.3);
  const speed = 1 - 0.62 * Math.min(1, Math.max(0, (p - 0.2) * 1.4));
  return (
    <Wrap>
      <Mono text="ALMOST FULL IS NOT ALMOST THE SAME" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 80 }}>
        <div
          style={{
            fontFamily: F.sans,
            fontWeight: 800,
            fontSize: 230,
            letterSpacing: "-0.06em",
            lineHeight: 1,
            color: used > 0.9 ? C.red : C.text,
          }}
        >
          {Math.round(used * 100)}%
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
          <Meter label="SPACE USED" frac={used} color={C.violet} />
          <Meter
            label="WRITE SPEED"
            frac={speed}
            color={speed < 0.5 ? C.red : C.green}
            value={speed > 0.7 ? "FAST" : speed > 0.45 ? "SLOWER" : "SLOW"}
          />
        </div>
      </div>
      <Statement lines={["Full is a different machine."]} accent={0} size={66} at={16} />
      <Tag text="ILLUSTRATIVE · NOT A MEASUREMENT" at={26} />
    </Wrap>
  );
};

const NAND: React.FC = () => {
  const { frame } = useT();
  const idx = Math.floor(frame / 10) % 24;
  const blockAt = Math.floor(idx / 8);
  return (
    <Wrap>
      <Mono text="FLASH IS NOT A FILING CABINET" at={0} />
      <div style={{ display: "flex", gap: 26 }}>
        {[0, 1, 2].map((b) => (
          <div
            key={b}
            style={{
              border: `2px solid ${blockAt === b ? C.amber : C.panelEdge}`,
              borderRadius: 14,
              padding: 16,
              backgroundColor: "rgba(255,255,255,0.02)",
            }}
          >
            <div
              style={{
                fontFamily: F.mono,
                fontSize: 26,
                letterSpacing: "0.2em",
                color: blockAt === b ? C.amber : C.faint,
                marginBottom: 12,
              }}
            >
              BLOCK {b + 1}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 84px)", gap: 8 }}>
              {Array.from({ length: 8 }).map((_, i) => {
                const n = b * 8 + i;
                const on = n === idx;
                const data = n % 4 === 0;
                return (
                  <div
                    key={i}
                    style={{
                      height: 80,
                      borderRadius: 6,
                      border: `1px solid ${on ? C.cyan : C.panelEdge}`,
                      backgroundColor: on
                        ? "rgba(34,211,238,0.32)"
                        : data
                          ? "rgba(167,139,250,0.20)"
                          : "rgba(255,255,255,0.02)",
                    }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 34 }}>
        <Tag text="PAGE · READ AND WRITE" color={C.cyan} at={8} />
        <Tag text="BLOCK · ERASE" color={C.amber} at={14} />
      </div>
      <Sub text="The erase unit is the block. One block holds many pages." at={18} />
    </Wrap>
  );
};

const ERASE: React.FC = () => {
  const { frame, d } = useT();
  const erase = ph(frame, d, 0.24, 0.42);
  const rewrite = ph(frame, d, 0.52, 0.76);
  const flash = erase * (1 - rewrite);
  const target = 5;
  const old = [0, 2, 4, 6];
  const showOld = Math.min(1, 1 - erase + rewrite);
  const pages = Array.from({ length: 8 }).map((_, i) => {
    if (i === target) return rewrite > 0.05 ? C.cyan : "";
    return old.includes(i) ? `rgba(167,139,250,${showOld.toFixed(3)})` : "";
  });
  return (
    <Wrap>
      <Mono text="A WRITE TO A USED PAGE IS NOT A WRITE" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 50 }}>
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              width: 960,
              fontFamily: F.mono,
              fontSize: 26,
              letterSpacing: "0.14em",
              color: flash > 0.4 ? C.red : C.faint,
              marginBottom: 12,
            }}
          >
            <span>ONE BLOCK · MANY PAGES</span>
            <span>{flash > 0.4 ? "ERASING THE WHOLE BLOCK" : rewrite > 0.5 ? "OLD DATA REWRITTEN + NEW PAGE" : "NEW PAGE MARKED"}</span>
          </div>
          <BlockBar
            pages={pages}
            w={960}
            h={110}
            accent={flash > 0.4 ? C.red : C.amber}
            glow={flash}
            mark={rewrite < 0.5 ? target : -1}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <Tag text="ERASE" color={C.red} at={Math.round(d * 0.24)} />
          <Tag text="WRITE BACK" color={C.cyan} at={Math.round(d * 0.52)} />
        </div>
      </div>
      <Sub text="A whole block is erased to rewrite one page. That is the unit the flash gives you." at={Math.round(d * 0.16)} />
    </Wrap>
  );
};

const AMPLIFY: React.FC = () => {
  const { frame, d } = useT();
  const copy = ph(frame, d, 0.28, 0.48);
  const erase = ph(frame, d, 0.5, 0.64);
  const back = ph(frame, d, 0.66, 0.92);
  const valid = [0, 2, 5];
  const pages = Array.from({ length: 8 }).map((_, i) => {
    if (valid.includes(i)) return `rgba(52,211,153,${clamp01(1 - erase + back).toFixed(3)})`;
    return `rgba(139,144,160,${(0.4 * (1 - erase)).toFixed(3)})`;
  });
  const chips: Array<[string, string, number]> = [
    ["COPY VALID PAGES", C.green, copy],
    ["ERASE THE BLOCK", C.red, erase],
    ["WRITE EVERYTHING BACK", C.cyan, back],
  ];
  return (
    <Wrap>
      <Mono text="ONE WRITE IN, MANY WRITES OUT" at={0} />
      <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.faint }}>FROM YOUR COMPUTER</div>
          <div
            style={{
              width: 150,
              height: 96,
              borderRadius: 10,
              border: `2px solid ${C.amber}`,
              backgroundColor: "rgba(251,191,36,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 28,
              color: C.amber,
            }}
          >
            NEW DATA
          </div>
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 60, color: C.dim }}>→</div>
        <div>
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.faint, marginBottom: 12 }}>
            INSIDE THE DRIVE
          </div>
          <BlockBar pages={pages} w={820} h={96} accent={erase > 0.35 ? C.red : C.panelEdge} glow={erase * (1 - back)} />
          <div style={{ display: "flex", gap: 10, marginTop: 14, alignItems: "center" }}>
            {valid.map((v, k) => {
              const on = copy > (k + 0.3) / 3;
              return (
                <div
                  key={v}
                  style={{
                    width: 54,
                    height: 38,
                    borderRadius: 5,
                    border: `1px solid ${on ? C.green : C.panelEdge}`,
                    backgroundColor: on ? "rgba(52,211,153,0.3)" : "transparent",
                  }}
                />
              );
            })}
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.green, opacity: copy, marginLeft: 10 }}>
              COPIED OUT BEFORE THE ERASE
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 18 }}>
        {chips.map(([t, col, v]) => (
          <div
            key={t}
            style={{
              fontFamily: F.mono,
              fontSize: 26,
              letterSpacing: "0.1em",
              color: col,
              border: `1px solid ${col}`,
              borderRadius: 8,
              padding: "8px 16px",
              opacity: 0.2 + v * 0.8,
              backgroundColor: v > 0.5 ? `${col}22` : "transparent",
            }}
          >
            {t}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 22, fontFamily: F.mono, fontSize: 30 }}>
        <span style={{ color: C.amber }}>WRITE AMPLIFICATION</span>
        <span style={{ color: C.faint }}>=</span>
        <span style={{ color: C.text }}>FLASH WRITES</span>
        <span style={{ color: C.faint }}>÷</span>
        <span style={{ color: C.text }}>HOST WRITES</span>
      </div>
      <Tag text="SCHEMATIC · THE MECHANISM, NOT COUNTS" at={20} />
    </Wrap>
  );
};

const WEAR: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const hop = Math.floor(frame / 9) % 10;
  return (
    <Wrap>
      <Mono text="SPREAD THE WEAR, KEEP FREE BLOCKS" at={0} />
      <div style={{ display: "flex", gap: 14, alignItems: "flex-end" }}>
        {Array.from({ length: 10 }).map((_, i) => {
          const base = 0.18 + p * 0.55;
          const spread = (1 - p) * (0.16 + 0.1 * Math.sin(i * 2.1));
          const h = 100 + clamp01(base + spread) * 200;
          const on = i === hop;
          return (
            <div key={i} style={{ width: 94, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 94,
                  height: 330,
                  borderRadius: 8,
                  border: `1px solid ${on ? C.cyan : C.panelEdge}`,
                  backgroundColor: "#0B0D14",
                  display: "flex",
                  alignItems: "flex-end",
                  overflow: "hidden",
                }}
              >
                <div style={{ width: "100%", height: h, backgroundColor: on ? C.cyan : C.violet, opacity: on ? 0.8 : 0.45 }} />
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: on ? C.cyan : C.faint }}>{i + 1}</div>
            </div>
          );
        })}
        <div style={{ marginLeft: 34 }}>
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.16em", color: C.faint, marginBottom: 14 }}>
            FREE, ERASED BLOCKS
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 112px)", gap: 12 }}>
            {Array.from({ length: 4 }).map((_, i) => {
              const on = Math.floor(frame / 9) % 4 === i;
              return (
                <div
                  key={i}
                  style={{
                    height: 76,
                    borderRadius: 8,
                    border: `2px ${on ? "solid" : "dashed"} ${on ? C.green : C.panelEdge}`,
                    backgroundColor: on ? "rgba(52,211,153,0.12)" : "transparent",
                  }}
                />
              );
            })}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.green, marginTop: 14 }}>WRITE HERE NEXT</div>
        </div>
      </div>
      <Sub text="Levelling the wear is good for the drive's life, and it is one more reason the drive needs spare erased blocks." at={14} />
    </Wrap>
  );
};

const Lane: React.FC<{ label: string; color: string; speed: number; frame: number; w: number }> = ({
  label,
  color,
  speed,
  frame,
  w,
}) => (
  <div style={{ width: w }}>
    <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color, marginBottom: 8 }}>{label}</div>
    <div
      style={{
        position: "relative",
        height: 58,
        borderRadius: 10,
        border: `1px solid ${C.panelEdge}`,
        backgroundColor: "#0B0D14",
        overflow: "hidden",
      }}
    >
      {Array.from({ length: 7 }).map((_, i) => {
        const x = (frame * speed + i * 190) % (w - 60);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 12,
              left: x,
              width: 40,
              height: 32,
              borderRadius: 5,
              backgroundColor: color,
              opacity: 0.7,
            }}
          />
        );
      })}
    </div>
  </div>
);

const SLC: React.FC = () => {
  const { frame } = useT();
  const W = 1300;
  const used = 0.5;
  const cache = 0.28;
  const free = 1 - used - cache;
  const pulse = 0.6 + 0.4 * Math.sin(frame / 12);
  return (
    <Wrap>
      <Mono text="A FAST REGION BORROWED FROM FREE SPACE" at={0} />
      <div style={{ width: W }}>
        <div
          style={{
            display: "flex",
            height: 96,
            borderRadius: 12,
            overflow: "hidden",
            border: `1px solid ${C.panelEdge}`,
            backgroundColor: "#0B0D14",
          }}
        >
          <div
            style={{
              width: `${used * 100}%`,
              backgroundColor: "rgba(139,144,160,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 26,
              color: C.dim,
            }}
          >
            DATA
          </div>
          <div
            style={{
              width: `${cache * 100}%`,
              backgroundColor: `rgba(34,211,238,${0.2 + pulse * 0.18})`,
              borderLeft: `2px solid ${C.cyan}`,
              borderRight: `2px solid ${C.cyan}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 26,
              letterSpacing: "0.1em",
              color: C.cyan,
            }}
          >
            SLC CACHE
          </div>
          <div
            style={{
              width: `${free * 100}%`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 26,
              color: C.faint,
            }}
          >
            FREE
          </div>
        </div>
      </div>
      <Lane label="THROUGH THE CACHE · ONE BIT PER CELL" color={C.cyan} speed={14} frame={frame} w={W} />
      <Lane label="STRAIGHT TO FLASH · MORE BITS PER CELL" color={C.violet} speed={4.5} frame={frame} w={W} />
      <div style={{ display: "flex", gap: 34, alignItems: "center" }}>
        <Tag text="SIMPLIFIED · CACHE SIZE VARIES BY DRIVE" at={10} />
        <Mono text={`${Math.round(used * 100)}% DATA · ${Math.round(cache * 100)}% CACHE · ${Math.round(free * 100)}% FREE`} at={16} color={C.dim} />
      </div>
    </Wrap>
  );
};

const SHRINK: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const used = Math.min(0.94, 0.3 + p * 0.64);
  const cache = Math.max(0.02, 0.34 * (1 - used));
  const free = Math.max(0, 1 - used - cache);
  const W = 1360;
  return (
    <Wrap>
      <Mono text="THE CACHE IS MADE OF FREE SPACE" at={0} />
      <div style={{ width: W }}>
        <div
          style={{
            display: "flex",
            height: 120,
            borderRadius: 14,
            overflow: "hidden",
            border: `1px solid ${C.panelEdge}`,
            backgroundColor: "#0B0D14",
          }}
        >
          <div
            style={{
              width: `${used * 100}%`,
              background: "repeating-linear-gradient(135deg, rgba(167,139,250,0.22) 0 14px, rgba(167,139,250,0.11) 14px 28px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 30,
              color: C.violet,
            }}
          >
            USED
          </div>
          <div
            style={{
              width: `${cache * 100}%`,
              backgroundColor: "rgba(34,211,238,0.24)",
              borderLeft: `3px solid ${C.cyan}`,
              borderRight: `3px solid ${C.cyan}`,
            }}
          />
          <div
            style={{
              width: `${free * 100}%`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 30,
              color: C.faint,
            }}
          >
            FREE
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 26, marginTop: 12 }}>
          <span style={{ color: C.violet }}>YOUR DATA · {Math.round(used * 100)}%</span>
          <span style={{ color: C.cyan }}>SLC CACHE · SHRINKING</span>
          <span style={{ color: C.faint }}>FREE</span>
        </div>
      </div>
      <Meter
        label="SLC CACHE ROOM LEFT"
        frac={cache / 0.34}
        color={C.cyan}
        w={900}
        value={`${Math.round((cache / 0.34) * 100)}%`}
      />
      <Sub text="With a dynamic cache, the fast region is the empty part of the same drive." at={14} />
    </Wrap>
  );
};

const GC: React.FC = () => {
  const { frame, d } = useT();
  const clean = ph(frame, d, 0.08, 0.88);
  const gcShare = 0.28 + 0.3 * (0.5 + 0.5 * Math.sin(frame / 21));
  const valid = [1, 4, 6];
  const pages = Array.from({ length: 8 }).map((_, i) => {
    if (valid.includes(i)) return `rgba(52,211,153,${clean > 0.9 ? 0.12 : 1})`;
    return `rgba(139,144,160,${(0.55 * (1 - clean)).toFixed(3)})`;
  });
  return (
    <Wrap>
      <div style={{ width: 1240 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: F.mono,
            fontSize: 26,
            color: C.faint,
            letterSpacing: "0.14em",
            marginBottom: 10,
          }}
        >
          <span>BACKGROUND CLEANING</span>
          <span style={{ color: C.amber }}>SAME CHIPS AS YOUR WRITES</span>
        </div>
        <BlockBar pages={pages} w={1240} h={92} accent={clean > 0.85 ? C.cyan : C.amber} />
        <div style={{ display: "flex", gap: 14, marginTop: 14, alignItems: "center" }}>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.green }}>LIVE PAGES COPIED:</div>
          {valid.map((v, i) => {
            const on = clean > 0.25 + i * 0.18;
            return (
              <div
                key={v}
                style={{
                  width: 56,
                  height: 40,
                  borderRadius: 6,
                  border: `2px solid ${on ? C.green : C.panelEdge}`,
                  backgroundColor: on ? "rgba(52,211,153,0.25)" : "transparent",
                }}
              />
            );
          })}
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.cyan, opacity: clean > 0.85 ? 1 : 0.25, marginLeft: 8 }}>
            BLOCK ERASED
          </div>
        </div>
      </div>
      <div style={{ width: 1240, marginTop: 10 }}>
        <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.faint, marginBottom: 10 }}>
          ONE BUS, TWO JOBS
        </div>
        <div style={{ display: "flex", height: 54, borderRadius: 10, overflow: "hidden", border: `1px solid ${C.panelEdge}` }}>
          <div style={{ width: `${(1 - gcShare) * 100}%`, backgroundColor: C.cyan, opacity: 0.8 }} />
          <div style={{ width: `${gcShare * 100}%`, backgroundColor: C.amber, opacity: 0.8 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 26, marginTop: 10 }}>
          <span style={{ color: C.cyan }}>YOUR WRITES</span>
          <span style={{ color: C.amber }}>GARBAGE COLLECTION</span>
        </div>
      </div>
    </Wrap>
  );
};

const TRIM: React.FC = () => {
  const { frame, d } = useT();
  const del = ph(frame, d, 0.3, 0.42);
  const panel = (withTrim: boolean) => {
    const freed = withTrim ? del : 0;
    return (
      <div
        style={{
          width: 740,
          padding: 24,
          borderRadius: 16,
          border: `1px solid ${C.panelEdge}`,
          backgroundColor: C.panel,
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontFamily: F.mono, fontSize: 28, letterSpacing: "0.14em", color: withTrim ? C.cyan : C.red }}>
            {withTrim ? "WITH TRIM" : "WITHOUT TRIM"}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>BLOCK MAP</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16, fontFamily: F.sans, fontSize: 30, color: C.text }}>
          <span style={{ textDecoration: del > 0.5 ? "line-through" : "none", opacity: del > 0.5 ? 0.5 : 1 }}>holiday.mp4</span>
          <span style={{ fontFamily: F.mono, fontSize: 26, color: C.red, opacity: del > 0.5 ? 1 : 0 }}>DELETED</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 14 }}>
          {Array.from({ length: 8 }).map((_, i) => {
            const isFile = i < 4;
            const state = !isFile ? "other" : freed > 0.6 ? "free" : del > 0.5 ? "stale" : "used";
            const col = state === "free" ? C.cyan : state === "stale" ? C.amber : state === "used" ? C.violet : C.faint;
            return (
              <div
                key={i}
                style={{
                  height: 64,
                  borderRadius: 7,
                  border: `2px solid ${col}55`,
                  backgroundColor: `${col}22`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 26,
                  color: col,
                }}
              >
                {state === "free" ? "FREE" : state === "stale" ? "STALE" : ""}
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: F.sans, fontSize: 28, color: C.dim, marginTop: 14, minHeight: 40 }}>
          {withTrim
            ? freed > 0.6
              ? "The drive is told: these blocks are free. It skips them."
              : "Waiting for the delete."
            : del > 0.5
              ? "The drive still sees them as in use. It copies them."
              : "Waiting for the delete."}
        </div>
      </div>
    );
  };
  return (
    <Wrap>
      <Mono text="WHAT THE DRIVE KNOWS ABOUT A DELETED FILE" at={0} />
      <div style={{ display: "flex", gap: 30 }}>
        {panel(false)}
        {panel(true)}
      </div>
      <Sub text="TRIM is the message from the operating system that turns deleted into free." at={18} />
    </Wrap>
  );
};

const SPARE: React.FC = () => {
  const { frame, d } = useT();
  const swap = ph(frame, d, 0.45, 0.72);
  const W = 1340;
  const user = 0.84;
  return (
    <Wrap>
      <Mono text="THE SPACE YOU CANNOT SEE" at={0} />
      <div style={{ width: W }}>
        <div style={{ display: "flex", height: 104, borderRadius: 12, overflow: "hidden", border: `1px solid ${C.panelEdge}` }}>
          <div
            style={{
              width: `${user * 100}%`,
              backgroundColor: "rgba(167,139,250,0.16)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 30,
              color: C.violet,
            }}
          >
            CAPACITY YOU CAN USE
          </div>
          <div
            style={{
              width: `${(1 - user) * 100}%`,
              background: "repeating-linear-gradient(45deg, rgba(34,211,238,0.3) 0 10px, rgba(34,211,238,0.12) 10px 20px)",
              borderLeft: `2px solid ${C.cyan}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: 26,
              color: C.cyan,
            }}
          >
            SPARE
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 10 }}>
          <span>WHAT THE OPERATING SYSTEM SEES</span>
          <span style={{ color: C.cyan }}>OVER-PROVISIONING · HIDDEN</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 30 }}>
        <Panel width={650} at={10}>
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.amber }}>SPENT ON CLEANING</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 18 }}>
            <div style={{ width: 110, height: 66, borderRadius: 8, border: `2px solid ${C.amber}`, backgroundColor: "rgba(251,191,36,0.12)" }} />
            <div style={{ fontFamily: F.mono, fontSize: 34, color: C.dim }}>→</div>
            <div style={{ width: 110, height: 66, borderRadius: 8, border: `2px solid ${C.green}`, backgroundColor: "rgba(52,211,153,0.12)" }} />
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 28, color: C.dim, marginTop: 12 }}>a stale block erased, then reused</div>
        </Panel>
        <Panel width={650} at={18}>
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.red }}>SPENT ON WEAR</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 18, position: "relative", height: 66 }}>
            <div
              style={{
                position: "absolute",
                width: 110,
                height: 66,
                borderRadius: 8,
                border: `2px solid ${C.red}`,
                backgroundColor: "rgba(251,113,133,0.12)",
                opacity: 1 - swap,
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 128,
                width: 110,
                height: 66,
                borderRadius: 8,
                border: `2px solid ${C.cyan}`,
                backgroundColor: "rgba(34,211,238,0.12)",
                opacity: swap,
              }}
            />
            <div style={{ position: "absolute", left: 110, top: 16, fontFamily: F.mono, fontSize: 34, color: C.dim, opacity: swap }}>
              →
            </div>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 28, color: C.dim, marginTop: 12 }}>a worn block retired and replaced</div>
        </Panel>
      </div>
    </Wrap>
  );
};

const CLIFF: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const W = 1240;
  const H = 430;
  const x0 = 80;
  const x1 = 1200;
  const y0 = 370;
  const yTop = 40;
  const pts = Array.from({ length: 101 }).map((_, i) => {
    const t = i / 100;
    return [x0 + t * (x1 - x0), y0 - cliffSpeed(t) * (y0 - yTop)] as [number, number];
  });
  const shown = pts.filter((_, i) => i / 100 <= p);
  const dot = pts[Math.min(100, Math.round(p * 100))];
  const line = (shown.length > 1 ? shown : [pts[0]]).map((q) => q.join(",")).join(" ");
  const dropX = x0 + 0.42 * (x1 - x0);
  const floorY = y0 - cliffSpeed(1) * (y0 - yTop);
  return (
    <Wrap>
      <Mono text="SUSTAINED WRITES, AFTER THE CACHE" at={0} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ overflow: "visible" }}>
        <defs>
          <linearGradient id="ssdCliffFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={C.cyan} stopOpacity={0.28} />
            <stop offset="100%" stopColor={C.cyan} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <line x1={x0} y1={y0} x2={x1} y2={y0} stroke={C.panelEdge} strokeWidth={2} />
        <line x1={x0} y1={yTop} x2={x0} y2={y0} stroke={C.panelEdge} strokeWidth={2} />
        <rect x={x0} y={yTop} width={dropX - x0} height={y0 - yTop} fill={C.cyan} opacity={0.05} />
        <line x1={dropX} y1={yTop} x2={dropX} y2={y0} stroke={C.amber} strokeWidth={2} strokeDasharray="8 8" />
        <line x1={x0} y1={floorY} x2={x1} y2={floorY} stroke={C.violet} strokeWidth={2} strokeDasharray="8 8" />
        {shown.length > 1 ? (
          <polygon
            points={`${x0},${y0} ${line} ${shown[shown.length - 1][0]},${y0}`}
            fill="url(#ssdCliffFill)"
          />
        ) : null}
        <polyline points={line} fill="none" stroke={C.cyan} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={dot[0]} cy={dot[1]} r={12} fill={C.amber} />
        <text x={x0 + 24} y={yTop + 34} fill={C.cyan} fontFamily={F.mono} fontSize={28}>
          SLC CACHE ABSORBS IT
        </text>
        <text x={dropX + 16} y={yTop + 76} fill={C.amber} fontFamily={F.mono} fontSize={26}>
          CACHE EXHAUSTED
        </text>
        <text x={x1 - 330} y={floorY - 20} fill={C.violet} fontFamily={F.mono} fontSize={26}>
          WHAT THE FLASH CAN DO
        </text>
        <text x={x1 - 130} y={y0 + 36} fill={C.faint} fontFamily={F.mono} fontSize={26}>
          TIME
        </text>
        <text x={x0 + 6} y={yTop - 12} fill={C.faint} fontFamily={F.mono} fontSize={26}>
          WRITE SPEED
        </text>
      </svg>
      <Tag text="SCHEMATIC · THE SHAPE OF THE DROP, NOT DATA" at={12} />
    </Wrap>
  );
};

const RANDOM: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const seq = [3, 8, 0, 11, 5, 1, 9, 4, 10, 2, 7, 6];
  const step = Math.floor(frame / 10);
  const idx = step % 12;
  const cur = seq[idx];
  const cycle = Math.floor(step / 12);
  const written = Math.min(12, Math.floor(p * 13));
  const touched = (i: number) => cycle > 0 || seq.indexOf(i) <= idx;
  const row = (label: string, color: string, pagesOf: (i: number) => number, flashAt: number, note: string, noteColor: string) => (
    <div style={{ width: 1300 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", marginBottom: 10 }}>
        <span style={{ color }}>{label}</span>
        <span style={{ color: noteColor }}>{note}</span>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const n = pagesOf(i);
          const flash = i === flashAt;
          return (
            <div
              key={i}
              style={{
                width: 100,
                height: 70,
                borderRadius: 7,
                border: `2px solid ${flash ? C.red : C.panelEdge}`,
                backgroundColor: flash ? "rgba(251,113,133,0.14)" : "#0B0D14",
                display: "flex",
                gap: 3,
                padding: 6,
                boxSizing: "border-box",
                overflow: "hidden",
              }}
            >
              {Array.from({ length: 4 }).map((_, k) => (
                <div
                  key={k}
                  style={{ flex: 1, borderRadius: 2, backgroundColor: k < n ? (flash ? C.red : color) : "rgba(255,255,255,0.04)" }}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
  return (
    <Wrap>
      <Mono text="SMALL RANDOM WRITES ARE THE WORST CASE" at={0} />
      {row(
        "SEQUENTIAL · FILL IN ORDER",
        C.cyan,
        (i) => (i < written ? 4 : i === written ? 2 : 0),
        -1,
        "NO ERASE UNTIL A BLOCK IS COMPLETE",
        C.faint
      )}
      {row(
        "RANDOM · JUMP AROUND",
        C.violet,
        (i) => (touched(i) ? 2 : 0),
        cur,
        "EVERY JUMP CAN COST A BLOCK ERASE",
        C.red
      )}
      <Sub text="A fuller drive has fewer clean blocks ready, so each scattered write waits longer." at={14} />
      <Tag text="SCHEMATIC · THE PATTERN, NOT COUNTS" at={20} />
    </Wrap>
  );
};

const FULL: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const del = ph(frame, d, 0.55, 0.65);
  const ready = ph(frame, d, 0.62, 0.98);
  const meters: Array<[string, number, string]> = [
    ["SLC CACHE ROOM", 1 - p * 0.85, C.cyan],
    ["FREE, ERASED BLOCKS", 1 - p * 0.8, C.green],
    ["COPY WORK PER WRITE", 0.2 + p * 0.7, C.amber],
    ["BACKGROUND CLEANING", 0.15 + p * 0.8, C.red],
  ];
  return (
    <Wrap>
      <Mono text="FOUR PRESSURES, ALL AT ONCE" at={0} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 560px)", gap: 26 }}>
        {meters.map(([label, frac, color]) => (
          <Meter key={label} label={label} frac={frac} color={color} w={560} />
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, width: 1200, marginTop: 6 }}>
        <div style={{ fontFamily: F.mono, fontSize: 28, color: C.text, width: 190 }}>DELETE A FILE</div>
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>→</div>
        <Meter label="SPACE THE OS REPORTS" frac={del} color={C.violet} w={420} />
        <Meter label="SPACE THE DRIVE CAN WRITE" frac={ready} color={C.cyan} w={420} />
      </div>
      <Sub text="Deleting is instant. Erasing is not, and only erased blocks can be written again." at={16} />
    </Wrap>
  );
};

const AdviceIcon: React.FC<{ kind: number; p: number; frame: number; color: string }> = ({ kind, p, frame, color }) => {
  if (kind === 0) {
    return (
      <div
        style={{
          width: "100%",
          height: 64,
          borderRadius: 8,
          border: `1px solid ${C.panelEdge}`,
          backgroundColor: "#0B0D14",
          display: "flex",
          overflow: "hidden",
        }}
      >
        <div style={{ width: `${40 + p * 20}%`, backgroundColor: color, opacity: 0.55 }} />
        <div
          style={{
            width: `${20 + Math.sin(frame / 14) * 6}%`,
            background: `repeating-linear-gradient(45deg, ${color}55 0 8px, transparent 8px 16px)`,
          }}
        />
      </div>
    );
  }
  if (kind === 1) {
    const on = p > 0.35;
    return (
      <div
        style={{
          width: 190,
          height: 74,
          borderRadius: 40,
          border: `2px solid ${on ? color : C.panelEdge}`,
          backgroundColor: on ? `${color}33` : "transparent",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 9,
            left: on ? 118 : 9,
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: on ? color : C.faint,
          }}
        />
      </div>
    );
  }
  const sweep = (frame / 4) % 360;
  return (
    <svg width={130} height={130} viewBox="0 0 130 130">
      <circle cx={65} cy={65} r={52} fill="none" stroke={C.panelEdge} strokeWidth={8} />
      <circle
        cx={65}
        cy={65}
        r={52}
        fill="none"
        stroke={color}
        strokeWidth={8}
        strokeDasharray={`${(sweep / 360) * 327} 327`}
        strokeLinecap="round"
        transform="rotate(-90 65 65)"
      />
      <text x={65} y={76} textAnchor="middle" fill={color} fontFamily={F.mono} fontSize={28}>
        IDLE
      </text>
    </svg>
  );
};

const ADVICE: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const items = [
    { t: "LEAVE ROOM FREE", s: "empty space is working space", col: C.cyan },
    { t: "KEEP TRIM ON", s: "tell the drive what is free", col: C.green },
    { t: "LET IT SIT IDLE", s: "cleaning needs quiet time", col: C.amber },
  ];
  return (
    <Wrap>
      <Mono text="WHAT ACTUALLY HELPS" at={0} />
      <div style={{ display: "flex", gap: 30 }}>
        {items.map((it, i) => (
          <Panel
            key={it.t}
            width={520}
            at={i * 12}
            accent={it.col}
            style={{ transform: `translateY(${Math.sin(frame / 40 + i) * 4}px)` }}
          >
            <div style={{ fontFamily: F.sans, fontSize: 38, fontWeight: 800, color: it.col }}>{it.t}</div>
            <div style={{ fontFamily: F.sans, fontSize: 28, color: C.dim, marginTop: 8, minHeight: 76 }}>{it.s}</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 140 }}>
              <AdviceIcon kind={i} p={p} frame={frame} color={it.col} />
            </div>
          </Panel>
        ))}
      </div>
      <Sub text="On a nearly full drive, these three matter more than the model number." at={20} />
    </Wrap>
  );
};

const END: React.FC = () => (
  <Wrap>
    <Statement lines={["It didn't get slower.", "It ran out of room to move."]} accent={1} size={100} />
    <Sub text="Empty space is working space." at={14} />
    <Mono text="COGNIVISIONARY" at={30} color={C.cyan} />
  </Wrap>
);

/* ------------------------------------------------------------------ map -- */

const SCENE: Record<Kind, React.FC> = {
  hook: HOOK,
  nand: NAND,
  erase: ERASE,
  amplify: AMPLIFY,
  wear: WEAR,
  slc: SLC,
  shrink: SHRINK,
  gc: GC,
  trim: TRIM,
  spare: SPARE,
  cliff: CLIFF,
  random: RANDOM,
  full: FULL,
  advice: ADVICE,
  end: END,
};

export const SsdFullScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const S = SCENE[kind];
  return <S />;
};
