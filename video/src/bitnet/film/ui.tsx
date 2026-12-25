import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, prog } from "../../kit/film";
import { rnd } from "../../kit/core";

/* Shared frame + small parts for the BitNet b1.58 film.
 * Text floor: 26px, including SVG labels. Bottom 140px belong to the rail. */

export const useT = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return { frame, d: Math.max(1, durationInFrames) };
};

export const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 24 }) => {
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

export const Tag: React.FC<{ text: string; color?: string; at?: number }> = ({ text, color = C.amber, at = 0 }) => {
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

export const Sub: React.FC<{ text: string; at?: number; color?: string; size?: number; max?: number }> = ({
  text,
  at = 0,
  color = C.dim,
  size = 38,
  max = FILM.safeW,
}) => {
  const { frame } = useT();
  return (
    <div
      style={{
        fontFamily: F.sans,
        fontSize: size,
        color,
        opacity: prog(frame, at, 16),
        maxWidth: max,
        textAlign: "center",
        lineHeight: 1.28,
      }}
    >
      {text}
    </div>
  );
};

export const Mono: React.FC<{ text: string; at?: number; color?: string; size?: number }> = ({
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
        letterSpacing: "0.16em",
        color,
        opacity: prog(frame, at, 14),
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  at?: number;
  accent?: string;
  width?: number;
  pad?: string;
  style?: React.CSSProperties;
}> = ({ children, at = 0, accent = C.panelEdge, width, pad = "24px 30px", style }) => {
  const { frame } = useT();
  const p = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        boxSizing: "border-box",
        padding: pad,
        borderRadius: 18,
        backgroundColor: C.panel,
        border: `1px solid ${accent}`,
        opacity: p,
        transform: `translateY(${(1 - p) * 18}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Ternary matrix, values in {-1, 0, +1}, scanned by a drifting highlight. */
export const TernaryGrid: React.FC<{
  rows?: number;
  cols?: number;
  cell?: number;
  seed?: number;
  scan?: boolean;
  at?: number;
}> = ({ rows = 6, cols = 10, cell = 62, seed = 1, scan = true, at = 0 }) => {
  const { frame } = useT();
  const p = prog(frame, at, 16);
  const scanRow = Math.floor(frame / 26) % rows;
  const scanCol = Math.floor(frame / 13) % cols;
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${cols}, ${cell}px)`,
        gap: 7,
        opacity: p,
      }}
    >
      {Array.from({ length: rows * cols }).map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const v = Math.floor(rnd(seed + i * 7.13) * 3) - 1;
        const hot = scan && ((r === scanRow && c <= scanCol) || rnd(seed + i * 3.1 + frame * 0.07) > 0.97);
        const col = v === 1 ? C.cyan : v === -1 ? C.pink : C.faint;
        return (
          <div
            key={i}
            style={{
              width: cell,
              height: cell,
              borderRadius: 10,
              border: `1px solid ${hot ? col : C.panelEdge}`,
              backgroundColor: hot ? `${col}22` : C.panel,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: F.mono,
              fontSize: Math.max(26, Math.round(cell * 0.44)),
              fontWeight: 700,
              color: v === 0 ? C.faint : col,
              boxSizing: "border-box",
            }}
          >
            {v === 1 ? "+1" : v === -1 ? "-1" : "0"}
          </div>
        );
      })}
    </div>
  );
};

/** Moving dot travelling on a line. */
export const PulseLine: React.FC<{ width: number; color?: string; speed?: number; y?: number }> = ({
  width,
  color = C.cyan,
  speed = 4,
  y = 0,
}) => {
  const { frame } = useT();
  const x = (frame * speed) % width;
  return (
    <div style={{ position: "relative", width, height: 22 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 9, height: 3, backgroundColor: C.panelEdge }} />
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: color,
          opacity: 0.9,
        }}
      />
    </div>
  );
};

export const Stat: React.FC<{
  value: string;
  label: string;
  color?: string;
  note?: string;
  at?: number;
  width?: number;
  valueSize?: number;
}> = ({ value, label, color = C.cyan, note, at = 0, width, valueSize = 76 }) => (
  <Card at={at} accent={`${color}88`} width={width} pad="22px 26px">
    <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: valueSize, letterSpacing: "-0.04em", color, lineHeight: 1 }}>
      {value}
    </div>
    <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.1em", color: C.dim, marginTop: 12 }}>{label}</div>
    {note ? <div style={{ fontFamily: F.mono, fontSize: 26, color: C.amber, marginTop: 8 }}>{note}</div> : null}
  </Card>
);
