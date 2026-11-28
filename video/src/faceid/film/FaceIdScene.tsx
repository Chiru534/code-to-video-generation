import React from "react";
import {
  AbsoluteFill,
  interpolateColors,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Kicker, Statement } from "../../kit/film";
import { lin, ph, prog, rnd } from "../../kit/core";

type Kind =
  | "title"
  | "camera"
  | "projector"
  | "distortion"
  | "depthmap"
  | "photo"
  | "dark"
  | "enclave"
  | "caveat"
  | "end";

export interface FaceIdSceneProps {
  kind: Kind;
  lines?: string[];
}

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const p = frame / d;
  const zoom = 1.0 + p * 0.06;
  const driftY = (p - 0.5) * -30;
  const driftX = Math.sin(p * Math.PI * 2) * 16;
  const gridPos = (frame * 1.4) % 96;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Ground />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.032) 1px, transparent 1px)," +
            "linear-gradient(to bottom, rgba(255,255,255,0.032) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
          backgroundPosition: `${gridPos}px ${gridPos}px`,
          maskImage:
            "radial-gradient(ellipse 100% 100% at 50% 50%, black 0%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 100% 100% at 50% 50%, black 0%, transparent 100%)",
          pointerEvents: "none",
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
          gap: 26,
          padding: `0 ${FILM.pad}px 96px`,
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

const Note: React.FC<{
  children: React.ReactNode;
  color?: string;
  at?: number;
}> = ({ children, color = C.faint, at = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: 20,
        letterSpacing: "0.08em",
        color,
        opacity: prog(frame, at, 18),
        textAlign: "center",
        lineHeight: 1.5,
        maxWidth: 1400,
      }}
    >
      {children}
    </div>
  );
};

const Label: React.FC<{ text: string; color?: string; size?: number }> = ({
  text,
  color = C.faint,
  size = 22,
}) => (
  <div
    style={{
      fontFamily: F.mono,
      fontSize: size,
      letterSpacing: "0.26em",
      color,
    }}
  >
    {text}
  </div>
);

/* ------------------------------------------------------------- the face ---- */

/* A side-view outline, drawn as a diagram. It is deliberately a line drawing:
 * the film is about geometry, not about pretending to show a real person. */
const HEAD_PATH =
  "M 240 30 " +
  "C 170 34 120 90 120 170 " +
  "C 120 250 135 300 150 340 " +
  "C 160 390 180 430 220 460 " +
  "C 250 480 290 486 310 470 " +
  "C 330 455 335 440 330 425 " +
  "C 350 420 352 408 338 402 " +
  "L 320 400 " +
  "C 338 392 340 380 326 376 " +
  "C 322 366 324 358 330 352 " +
  "L 360 348 " +
  "C 378 344 386 332 380 318 " +
  "L 350 250 " +
  "C 344 232 346 214 356 202 " +
  "C 370 180 372 140 350 100 " +
  "C 330 60 290 32 240 30 Z";

const NECK_PATH =
  "M 225 455 C 222 490 220 520 218 560 L 320 560 C 318 520 316 490 312 468 Z";

const EYE_PATH = "M 296 212 Q 320 194 344 212 Q 320 230 296 212 Z";
const BROW_PATH = "M 292 186 Q 320 174 348 188";

const FaceOutline: React.FC<{
  stroke?: string;
  fill?: string;
  width?: number;
  opacity?: number;
}> = ({
  stroke = "rgba(34,211,238,0.6)",
  fill = "rgba(34,211,238,0.05)",
  width = 2.6,
  opacity = 1,
}) => (
  <g opacity={opacity}>
    <path d={NECK_PATH} fill="rgba(34,211,238,0.035)" />
    <path
      d={HEAD_PATH}
      fill={fill}
      stroke={stroke}
      strokeWidth={width}
      strokeLinejoin="round"
    />
    <path d={EYE_PATH} fill="none" stroke={stroke} strokeWidth={width * 0.8} />
    <circle cx={321} cy={212} r={5} fill={stroke} />
    <path
      d={BROW_PATH}
      fill="none"
      stroke={stroke}
      strokeWidth={width * 0.8}
      opacity={0.65}
    />
  </g>
);

/* A lattice that stands in for the projector pattern. It is a diagram: the
 * real pattern is over 30,000 dots, this is a readable sample of it. */
const FACE_DOTS = (() => {
  const out: { x: number; y: number; s: number }[] = [];
  for (let y = 40; y <= 500; y += 17) {
    for (let x = 110; x <= 400; x += 17) {
      out.push({
        x: x + (rnd(x * 3 + y * 7) - 0.5) * 5,
        y: y + (rnd(x * 11 + y * 5) - 0.5) * 5,
        s: rnd(x * 13 + y * 3),
      });
    }
  }
  return out;
})();

/* ---------------------------------------------------------- scene pieces --- */

const Flow: React.FC<{ items: string[]; color: string; at?: number }> = ({
  items,
  color,
  at = 0,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      {items.map((it, i) => (
        <React.Fragment key={it}>
          {i > 0 ? (
            <span style={{ color: C.faint, fontSize: 26, fontFamily: F.mono }}>
              →
            </span>
          ) : null}
          <div
            style={{
              padding: "12px 16px",
              borderRadius: 10,
              border: `1px solid ${C.panelEdge}`,
              background: "#0B0D14",
              fontFamily: F.mono,
              fontSize: 21,
              color,
              opacity: prog(frame, at + i * 6, 14),
              whiteSpace: "nowrap",
            }}
          >
            {it}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};

/* Two lattice panels: the pattern that was projected, and the pattern the
 * camera sees after it has been bent by a face. Equal spacing in, unequal out. */
const GRID_POINTS = (() => {
  const out: { u: number; v: number }[] = [];
  const N = 15;
  for (let iy = 0; iy < N; iy++) {
    for (let ix = 0; ix < N; ix++) {
      out.push({ u: (ix / (N - 1)) * 2 - 1, v: (iy / (N - 1)) * 2 - 1 });
    }
  }
  return out;
})();

const warp = (u: number, v: number) => {
  const r2 = u * u + v * v * 0.85;
  const h = Math.exp(-r2 / 0.35);
  const s = 1 + 0.85 * h;
  return { x: u * s, y: v * s };
};

const LatticePanel: React.FC<{
  warped: boolean;
  label: string;
  color: string;
  at: number;
}> = ({ warped, label, color, at }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const enter = prog(frame, at, 16);
  const ring = 12 + ((frame * 1.7) % 150);
  return (
    <div
      style={{
        width: 720,
        padding: "24px 24px 18px",
        borderRadius: 20,
        background: C.panel,
        border: `1px solid ${C.panelEdge}`,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 18}px)`,
        boxSizing: "border-box",
      }}
    >
      <Label text={label} color={color} size={20} />
      <svg
        viewBox="0 0 300 300"
        width={640}
        height={400}
        style={{ display: "block", margin: "8px auto 0" }}
      >
        {warped
          ? GRID_POINTS.map((g, i) => (
              <circle
                key={`ref-${i}`}
                cx={150 + g.u * 120}
                cy={150 + g.v * 120}
                r={1.4}
                fill={C.faint}
                opacity={0.22}
              />
            ))
          : null}
        {GRID_POINTS.map((g, i) => {
          const q = warped ? warp(g.u, g.v) : { x: g.u, y: g.v };
          return (
            <circle
              key={`dot-${i}`}
              cx={150 + q.x * 120}
              cy={150 + q.y * 120}
              r={warped ? 2.4 : 2.2}
              fill={color}
              opacity={0.55 + 0.45 * Math.abs(Math.sin(frame * 0.06 + i * 0.7))}
            />
          );
        })}
        <circle
          cx={150}
          cy={150}
          r={ring}
          fill="none"
          stroke={color}
          strokeWidth={1.2}
          opacity={0.28 * (1 - ring / 162)}
        />
      </svg>
      <div
        style={{
          fontFamily: F.mono,
          fontSize: 17,
          letterSpacing: "0.14em",
          color: C.faint,
          textAlign: "center",
          opacity: ph(frame, d, 0.2, 0.5),
        }}
      >
        {warped ? "UNEQUAL SPACING = DEPTH" : "EQUAL SPACING = KNOWN"}
      </div>
    </div>
  );
};

/* The depth cloud. A grid of points lifted by a face-like height field, then
 * turned slowly so the shape reads as a surface rather than a scatter plot. */
const DEPTH_POINTS = (() => {
  const out: { u: number; v: number; z: number }[] = [];
  const N = 27;
  for (let iy = 0; iy < N; iy++) {
    for (let ix = 0; ix < N; ix++) {
      const u = (ix / (N - 1)) * 2 - 1;
      const v = (iy / (N - 1)) * 2 - 1;
      if (u * u + v * v > 0.94) continue;
      const nose = 0.8 * Math.exp(-(u * u) / 0.035 - ((v + 0.05) * (v + 0.05)) / 0.09);
      const brow = 0.18 * Math.exp(-((v - 0.34) * (v - 0.34)) / 0.035 - (u * u) / 0.55);
      const cheeks =
        0.2 *
        Math.exp(
          -((Math.abs(u) - 0.5) * (Math.abs(u) - 0.5)) / 0.07 -
            ((v - 0.05) * (v - 0.05)) / 0.28,
        );
      out.push({ u, v, z: Math.min(0.95, nose + brow + cheeks) });
    }
  }
  return out;
})();

const DepthCloud: React.FC<{ flat?: boolean; width?: number; height?: number }> = ({
  flat = false,
  width = 1240,
  height = 700,
}) => {
  const frame = useCurrentFrame();
  const rot = flat ? 0 : Math.sin(frame / 90) * 0.38;
  return (
    <svg viewBox="0 0 1200 700" width={width} height={height}>
      {DEPTH_POINTS.map((pt, i) => {
        const z = flat ? 0.28 : pt.z;
        const x = pt.u * Math.cos(rot) + z * Math.sin(rot) * 0.9;
        const sx = 600 + x * 330;
        const sy = 350 + pt.v * 300 - z * 70;
        const c = flat
          ? C.violet
          : interpolateColors(Math.min(1, z / 0.8), [0, 1], [C.violet, C.cyan]);
        return (
          <circle
            key={i}
            cx={sx}
            cy={sy}
            r={1.8 + z * 3.6}
            fill={c}
            opacity={0.85}
          />
        );
      })}
    </svg>
  );
};

const DepthGraph: React.FC<{
  curve: boolean;
  color: string;
  start: number;
}> = ({ curve, color, start }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const p = lin(frame, d, start, Math.min(1, start + 0.45));
  const W = 600;
  const pts: string[] = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    if (t > p) break;
    const x = t * W;
    const y = curve ? 108 - 68 * Math.exp(-((x - W * 0.5) * (x - W * 0.5)) / 8100) : 108;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const last = pts.length ? pts[pts.length - 1].split(",") : null;
  return (
    <svg viewBox="0 0 600 160" width={620} height={166} style={{ display: "block" }}>
      <line x1={0} y1={132} x2={600} y2={132} stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {last ? <circle cx={parseFloat(last[0])} cy={parseFloat(last[1])} r={6} fill={color} /> : null}
    </svg>
  );
};

/* ------------------------------------------------------------------ scene -- */

export const FaceIdScene: React.FC<FaceIdSceneProps> = (p) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);

  switch (p.kind) {
    case "title":
      return (
        <Wrap>
          <Kicker text="FACE ID — WHAT THE SENSOR ACTUALLY DOES" />
          <Statement
            lines={p.lines ?? []}
            accent={1}
            size={96}
            sub="A photograph is flat. A face is not."
          />
        </Wrap>
      );

    case "camera": {
      const strike = prog(frame, 0.42 * d, 20);
      return (
        <Wrap>
          <Kicker text="THE MODEL MOST PEOPLE CARRY" />
          <div style={{ display: "flex", gap: 40, width: 1560 }}>
            <div
              style={{
                position: "relative",
                width: 760,
                padding: "30px 34px",
                borderRadius: 20,
                background: C.panel,
                border: `1px solid ${C.panelEdge}`,
                boxSizing: "border-box",
                opacity: prog(frame, 0, 16),
              }}
            >
              <Label text="THE ASSUMED MODEL" color={C.dim} />
              <div
                style={{
                  marginTop: 24,
                  opacity: 1 - 0.55 * strike,
                }}
              >
                <Flow items={["CAMERA", "STORED PHOTO", "COMPARE"]} color={C.dim} />
                <div
                  style={{
                    fontFamily: F.sans,
                    fontSize: 26,
                    color: C.dim,
                    marginTop: 22,
                    lineHeight: 1.35,
                  }}
                >
                  Take a picture. Compare it with the picture on file.
                </div>
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 24,
                  right: 24,
                  top: "55%",
                  height: 4,
                  background: C.red,
                  transform: `scaleX(${strike})`,
                  transformOrigin: "left center",
                  opacity: 0.9,
                }}
              />
            </div>

            <div
              style={{
                width: 760,
                padding: "30px 34px",
                borderRadius: 20,
                background: C.panel,
                border: `1px solid ${C.cyan}`,
                boxSizing: "border-box",
                opacity: prog(frame, 14, 16),
                transform: `translateY(${(1 - prog(frame, 14, 16)) * 16}px)`,
              }}
            >
              <Label text="WHAT THE SENSOR DOES" color={C.cyan} />
              <div style={{ marginTop: 24 }}>
                <Flow items={["IR DOTS", "DEPTH MAP", "GEOMETRY"]} color={C.cyan} at={8} />
                <div
                  style={{
                    fontFamily: F.sans,
                    fontSize: 26,
                    color: C.text,
                    marginTop: 22,
                    lineHeight: 1.35,
                  }}
                >
                  Measure the shape. Compare a representation, not a photograph.
                </div>
              </div>
            </div>
          </div>
          <Note at={34}>
            APPLE: FACE IMAGES ARE DISCARDED AFTER THE MATHEMATICAL REPRESENTATION IS
            CALCULATED.
          </Note>
        </Wrap>
      );
    }

    case "projector": {
      const n = Math.round(lin(frame, d, 0.12, 0.52) * 30000);
      const scanY = 40 + ((frame * 2.4) % 460);
      return (
        <Wrap>
          <Kicker text="THE DOT PROJECTOR" />
          <div style={{ display: "flex", alignItems: "center", gap: 70, width: 1520 }}>
            <div style={{ width: 560, display: "flex", flexDirection: "column", gap: 22 }}>
              <Label text="INFRARED DOTS" color={C.faint} />
              <div
                style={{
                  fontFamily: F.mono,
                  fontSize: 96,
                  fontWeight: 700,
                  color: C.cyan,
                  lineHeight: 1,
                }}
              >
                {n.toLocaleString()}
                {n >= 30000 ? "+" : ""}
              </div>
              <div
                style={{
                  fontFamily: F.sans,
                  fontSize: 30,
                  color: C.text,
                  lineHeight: 1.4,
                  maxWidth: 520,
                }}
              >
                fired at your face. You cannot see them.
              </div>
              <Note color={C.amber}>
                APPLE: “OVER 30,000” — FACE ID SECURITY GUIDE (2017)
              </Note>
            </div>
            <svg viewBox="0 0 520 600" width={690} height={796} style={{ overflow: "visible" }}>
              <defs>
                <clipPath id="face-clip">
                  <path d={HEAD_PATH} />
                </clipPath>
              </defs>
              <FaceOutline />
              <g clipPath="url(#face-clip)">
                {FACE_DOTS.map((dot, i) => (
                  <circle
                    key={i}
                    cx={dot.x}
                    cy={dot.y}
                    r={1.5 + dot.s * 1.7}
                    fill={C.cyan}
                    opacity={0.25 + 0.7 * (0.5 + 0.5 * Math.sin(frame * 0.09 + dot.s * 6.28))}
                  />
                ))}
                <rect
                  x={100}
                  y={scanY}
                  width={320}
                  height={3}
                  fill={C.cyan}
                  opacity={0.55}
                />
              </g>
              <text
                x={260}
                y={592}
                textAnchor="middle"
                fill={C.faint}
                fontFamily={F.mono}
                fontSize={16}
                letterSpacing="0.2em"
              >
                SIDE VIEW — DIAGRAM
              </text>
            </svg>
          </div>
        </Wrap>
      );
    }

    case "distortion":
      return (
        <Wrap>
          <Kicker text="WHY THE PATTERN ARRIVES DISTORTED" />
          <div style={{ display: "flex", gap: 48 }}>
            <LatticePanel warped={false} label="PROJECTED — KNOWN PATTERN" color={C.dim} at={0} />
            <LatticePanel warped={true} label="OBSERVED ON A FACE — DISTORTED" color={C.cyan} at={12} />
          </div>
          <Note at={30}>
            EQUAL SPACING IN. UNEQUAL SPACING OUT. THE DIFFERENCE IS DEPTH.
          </Note>
        </Wrap>
      );

    case "depthmap":
      return (
        <Wrap>
          <Kicker text="FROM DISTORTION TO DEPTH" />
          <DepthCloud width={1240} height={700} />
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Label text="FAR" color={C.violet} size={18} />
            <div
              style={{
                width: 260,
                height: 8,
                borderRadius: 4,
                background: `linear-gradient(to right, ${C.violet}, ${C.cyan})`,
              }}
            />
            <Label text="NEAR" color={C.cyan} size={18} />
          </div>
          <Note color={C.amber} at={24}>
            REPRESENTATION, NOT A CAPTURE · “OVER 30,000 DOTS” — APPLE SECURITY GUIDE
          </Note>
        </Wrap>
      );

    case "photo":
      return (
        <Wrap>
          <Kicker text="WHY A PHOTOGRAPH FAILS" />
          <div style={{ display: "flex", gap: 40, width: 1560 }}>
            <div
              style={{
                width: 760,
                padding: "28px 32px 22px",
                borderRadius: 20,
                background: C.panel,
                border: `1px solid ${C.panelEdge}`,
                boxSizing: "border-box",
                opacity: prog(frame, 0, 16),
              }}
            >
              <Label text="A PHOTOGRAPH" color={C.red} />
              <div
                style={{
                  fontFamily: F.sans,
                  fontSize: 42,
                  fontWeight: 800,
                  color: C.text,
                  marginTop: 10,
                }}
              >
                One distance
              </div>
              <DepthGraph curve={false} color={C.red} start={0.18} />
              <div style={{ fontFamily: F.mono, fontSize: 19, color: C.faint, letterSpacing: "0.12em" }}>
                FLAT DEPTH MAP — NO SURFACE TO MATCH
              </div>
            </div>

            <div
              style={{
                width: 760,
                padding: "28px 32px 22px",
                borderRadius: 20,
                background: C.panel,
                border: `1px solid ${C.cyan}`,
                boxSizing: "border-box",
                opacity: prog(frame, 12, 16),
                transform: `translateY(${(1 - prog(frame, 12, 16)) * 16}px)`,
              }}
            >
              <Label text="A FACE" color={C.cyan} />
              <div
                style={{
                  fontFamily: F.sans,
                  fontSize: 42,
                  fontWeight: 800,
                  color: C.text,
                  marginTop: 10,
                }}
              >
                Thousands of distances
              </div>
              <DepthGraph curve={true} color={C.cyan} start={0.24} />
              <div style={{ fontFamily: F.mono, fontSize: 19, color: C.faint, letterSpacing: "0.12em" }}>
                DEPTH MAP — GEOMETRY TO COMPARE
              </div>
            </div>
          </div>
          <Note at={30}>
            APPLE: AN ADDITIONAL NEURAL NETWORK IS TRAINED TO RESIST PHOTOS AND MASKS.
          </Note>
        </Wrap>
      );

    case "dark": {
      const rays = Array.from({ length: 22 }, (_, i) => i);
      return (
        <Wrap>
          <Kicker text="NO VISIBLE LIGHT REQUIRED" />
          <svg viewBox="0 0 1100 560" width={1400} height={713}>
            {/* the room */}
            <rect x={0} y={0} width={1100} height={560} rx={22} fill="#07080C" stroke={C.panelEdge} strokeWidth={2} />
            {/* visible light: a bulb, switched off and crossed out */}
            <g opacity={0.55}>
              <circle cx={250} cy={86} r={22} fill="none" stroke={C.dim} strokeWidth={2.5} />
              <rect x={240} y={108} width={20} height={12} rx={3} fill="none" stroke={C.dim} strokeWidth={2.5} />
              <line x1={214} y1={50} x2={286} y2={122} stroke={C.red} strokeWidth={4} />
            </g>
            <text x={250} y={150} textAnchor="middle" fill={C.faint} fontFamily={F.mono} fontSize={15} letterSpacing="0.16em">
              VISIBLE LIGHT — OFF
            </text>

            {/* the phone */}
            <rect x={70} y={190} width={110} height={220} rx={18} fill="#0B0D14" stroke={C.panelEdge} strokeWidth={3} />
            <rect x={82} y={205} width={86} height={190} rx={10} fill="rgba(34,211,238,0.07)" />
            <circle cx={125} cy={216} r={4} fill={C.cyan} />

            {/* the cone of dots */}
            {rays.map((i) => {
              const ty = 120 + (i / (rays.length - 1)) * 340;
              const t = (frame * 0.012 + i * 0.055) % 1;
              const x = 180 + (720 - 180) * t;
              const y = 300 + (ty - 300) * t;
              return (
                <g key={i}>
                  <line x1={180} y1={300} x2={720} y2={ty} stroke="rgba(34,211,238,0.10)" strokeWidth={1} />
                  <circle cx={x} cy={y} r={3.2} fill={C.cyan} opacity={0.9} />
                </g>
              );
            })}
            <text x={430} y={330} fill={C.cyan} fontFamily={F.mono} fontSize={17} letterSpacing="0.2em" opacity={0.8}>
              IR
            </text>

            {/* the face */}
            <g transform="translate(560 20) scale(0.88)">
              <FaceOutline />
            </g>
            <text x={810} y={530} textAnchor="middle" fill={C.faint} fontFamily={F.mono} fontSize={15} letterSpacing="0.16em">
              THE PATTERN LANDS ON GEOMETRY
            </text>
          </svg>
          <div style={{ display: "flex", gap: 48 }}>
            <Label text="VISIBLE LIGHT — OFF" color={C.red} size={20} />
            <Label text="IR PROJECTOR — ON" color={C.cyan} size={20} />
          </div>
          <Note at={20}>
            THE SAME REASON A SCREEN SHOWING YOUR FACE IS NOT YOUR FACE: IT IS FLAT.
          </Note>
        </Wrap>
      );
    }

    case "enclave": {
      const box = (
        title: string,
        sub: string,
        color: string,
        at: number,
        width = 300,
      ) => {
        const q = prog(frame, at, 16);
        return (
          <div
            style={{
              width,
              padding: "20px 16px",
              borderRadius: 16,
              background: C.panel,
              border: `1px solid ${color}`,
              boxSizing: "border-box",
              textAlign: "center",
              opacity: q,
              transform: `translateY(${(1 - q) * 16}px)`,
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 21, letterSpacing: "0.1em", color }}>
              {title}
            </div>
            <div style={{ fontFamily: F.sans, fontSize: 18, color: C.dim, marginTop: 6 }}>
              {sub}
            </div>
          </div>
        );
      };
      const arrow = (at: number) => (
        <div style={{ fontFamily: F.mono, fontSize: 34, color: C.faint, opacity: prog(frame, at, 12) }}>
          →
        </div>
      );
      const stat = (
        label: string,
        value: string,
        color: string,
        at: number,
      ) => {
        const q = prog(frame, at, 16);
        return (
          <div
            style={{
              width: 620,
              padding: "22px 28px",
              borderRadius: 18,
              background: C.panel,
              border: `1px solid ${color}`,
              boxSizing: "border-box",
              opacity: q,
              transform: `translateY(${(1 - q) * 16}px)`,
            }}
          >
            <Label text={label} color={color} size={19} />
            <div style={{ fontFamily: F.mono, fontSize: 48, fontWeight: 700, color: C.text, marginTop: 6 }}>
              {value}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 16, color: C.faint, marginTop: 4, letterSpacing: "0.1em" }}>
              APPLE PUBLISHED FIGURE
            </div>
          </div>
        );
      };
      return (
        <Wrap>
          <Kicker text="WHERE THE MATCH HAPPENS" />
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {box("DEPTH MAP", "geometry", C.cyan, 0)}
              {box("IR IMAGE", "texture", C.cyan, 6)}
            </div>
            {arrow(12)}
            {box("SECURE ENCLAVE", "isolated hardware", C.amber, 16)}
            {arrow(24)}
            {box("NEURAL NETWORK", "mathematical representation", C.violet, 28, 330)}
            {arrow(36)}
            {box("COMPARE", "enrolled face", C.green, 40)}
          </div>
          <div style={{ display: "flex", gap: 36, marginTop: 10 }}>
            {stat("FACE ID — FALSE MATCH", "1 in 1,000,000", C.cyan, 48)}
            {stat("TOUCH ID — FALSE MATCH", "1 in 50,000", C.violet, 56)}
          </div>
          <Note at={64}>APPLE PUBLISHED FIGURES — FACE ID SECURITY GUIDE, NOVEMBER 2017</Note>
        </Wrap>
      );
    }

    case "caveat": {
      const look = 4 + Math.sin(frame / 18) * 3;
      const chip = (text: string, at: number) => (
        <div
          style={{
            padding: "16px 26px",
            borderRadius: 999,
            border: `1px solid ${C.amber}`,
            background: "rgba(251,191,36,0.08)",
            fontFamily: F.mono,
            fontSize: 24,
            letterSpacing: "0.1em",
            color: C.amber,
            opacity: prog(frame, at, 14),
            whiteSpace: "nowrap",
          }}
        >
          {text}
        </div>
      );
      return (
        <Wrap>
          <Kicker text="THE DOCUMENTED WEAK CASES" />
          <div style={{ display: "flex", alignItems: "center", gap: 60 }}>
            <svg viewBox="0 0 300 200" width={420} height={280}>
              <path
                d="M 20 100 Q 150 10 280 100 Q 150 190 20 100 Z"
                fill="rgba(34,211,238,0.06)"
                stroke={C.cyan}
                strokeWidth={3}
              />
              <circle cx={130 + look} cy={100} r={26} fill={C.cyan} opacity={0.9} />
              <circle cx={130 + look} cy={100} r={9} fill={C.bg} />
            </svg>
            <div
              style={{
                fontFamily: F.sans,
                fontSize: 40,
                fontWeight: 700,
                color: C.text,
                maxWidth: 900,
                lineHeight: 1.25,
              }}
            >
              Attention check: your eyes must be open and looking at the phone.
            </div>
          </div>
          <div style={{ display: "flex", gap: 24, marginTop: 10 }}>
            {chip("TWINS", 18)}
            {chip("LOOK-ALIKE SIBLINGS", 24)}
            {chip("CHILDREN UNDER 13", 30)}
          </div>
          <Note color={C.amber} at={36}>
            APPLE: HIGHER FALSE-MATCH RISK IN THESE CASES — PASSCODE RECOMMENDED.
          </Note>
        </Wrap>
      );
    }

    case "end":
      return (
        <Wrap>
          <Kicker text="WHAT ACTUALLY HAPPENED" />
          <Statement
            lines={p.lines ?? []}
            accent={1}
            size={92}
            sub="In the dark. Over 30,000 times."
          />
          <Note at={30}>SOURCE: APPLE FACE ID SECURITY GUIDE, NOVEMBER 2017</Note>
        </Wrap>
      );

    default:
      return (
        <Wrap>
          <Statement lines={p.lines ?? []} />
        </Wrap>
      );
  }
};
