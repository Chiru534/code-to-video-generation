import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Kicker, Statement } from "../../kit/film";
import { lin, ph, prog, rnd } from "../../kit/core";

type Kind =
  | "title"
  | "assumption"
  | "band"
  | "hop"
  | "collision"
  | "afh"
  | "squeeze"
  | "body"
  | "fix"
  | "end";

export interface BluetoothSceneProps {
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
          padding: `40px ${FILM.pad}px 96px`,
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
        maxWidth: 1460,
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

/* --------------------------------------------------------------- channels -- */

/* Bluetooth Classic: 79 channels, 1 MHz apart, 2402..2480 MHz.
 * Wi-Fi 2.4 GHz: 20 MHz wide. The three non-overlapping channels (1, 6, 11)
 * map onto Bluetooth channels 1-20, 25-45 and 50-70 (802.11/Bluetooth
 * coexistence channel map). Indices below are 0-based. */
const NCH = 79;
const MCS = 2402;
const WIFI = [
  { lo: 0, hi: 19, name: "WI-FI CH 1" },
  { lo: 24, hi: 44, name: "WI-FI CH 6" },
  { lo: 49, hi: 69, name: "WI-FI CH 11" },
];
const WIFI_COVERED = WIFI.reduce((n, w) => n + (w.hi - w.lo + 1), 0); // 62

const Strip: React.FC<{
  width?: number;
  height?: number;
  stateOf: (i: number) => "ok" | "wifi" | "bad";
  tickH?: number;
  y?: number;
}> = ({ width = 1560, height = 150, stateOf, tickH = 70, y = 40 }) => {
  const pad = 24;
  const span = width - pad * 2;
  const step = span / (NCH - 1);
  const tickW = Math.max(6, step * 0.52);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height}>
      {Array.from({ length: NCH }, (_, i) => {
        const s = stateOf(i);
        const x = pad + i * step;
        const fill = s === "wifi" ? C.violet : s === "bad" ? C.red : C.cyan;
        const op = s === "ok" ? 0.9 : s === "wifi" ? 0.75 : 0.55;
        return (
          <rect
            key={i}
            x={x - tickW / 2}
            y={y}
            width={tickW}
            height={tickH}
            rx={2}
            fill={fill}
            opacity={op}
          />
        );
      })}
    </svg>
  );
};

/* A dot that hops. The real rate is 1,600 hops a second; at 30 fps that is
 * 53 hops per frame, so the animation is slowed to a readable rate and
 * labelled as a diagram.
 *
 * No motion trail: a hop is a teleport, not a slide. A trail drawn between
 * two far-apart channels reads as two dots and looks like a defect. */
const hopAt = (k: number) => Math.floor(rnd(k * 7.3 + 1.7) * NCH);

const HopDot: React.FC<{
  width: number;
  y: number;
  hopsPerSecond?: number;
  stateOf?: (i: number) => "ok" | "wifi" | "bad";
  onlyOk?: boolean;
  markTop?: number;
  markH?: number;
}> = ({ width, y, hopsPerSecond = 9, stateOf, onlyOk = false, markTop, markH }) => {
  const frame = useCurrentFrame();
  const pad = 24;
  const span = width - pad * 2;
  const step = span / (NCH - 1);
  const k = Math.floor((frame * hopsPerSecond) / 30);
  let idx = hopAt(k);
  if (onlyOk && stateOf) {
    /* Under AFH the sequence skips channels marked bad. */
    let guard = 0;
    while (stateOf(idx) === "bad" && guard < NCH) {
      idx = (idx + 1) % NCH;
      guard++;
    }
  }
  const cx = pad + idx * step;
  const pulse = 1 + 0.18 * Math.sin(frame * 0.5);
  return (
    <g>
      {markTop !== undefined && markH ? (
        <rect
          x={cx - 5}
          y={markTop}
          width={10}
          height={markH}
          rx={3}
          fill={C.cyan}
          opacity={0.22}
        />
      ) : null}
      <circle cx={cx} cy={y} r={22 * pulse} fill={C.cyan} opacity={0.13} />
      <circle cx={cx} cy={y} r={9} fill={C.cyan} />
      <circle cx={cx} cy={y} r={3.4} fill={C.bg} opacity={0.55} />
    </g>
  );
};

const StatBox: React.FC<{
  label: string;
  value: string;
  note?: string;
  color: string;
  at?: number;
  width?: number;
}> = ({ label, value, note, color, at = 0, width = 430 }) => {
  const frame = useCurrentFrame();
  const q = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        padding: "20px 26px",
        borderRadius: 18,
        background: C.panel,
        border: `1px solid ${color}`,
        boxSizing: "border-box",
        opacity: q,
        transform: `translateY(${(1 - q) * 16}px)`,
      }}
    >
      <Label text={label} color={color} size={18} />
      <div
        style={{
          fontFamily: F.mono,
          fontSize: 52,
          fontWeight: 700,
          color: C.text,
          marginTop: 6,
          lineHeight: 1.1,
        }}
      >
        {value}
      </div>
      {note ? (
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 15,
            color: C.faint,
            marginTop: 4,
            letterSpacing: "0.1em",
          }}
        >
          {note}
        </div>
      ) : null}
    </div>
  );
};

/* ------------------------------------------------------------------ scene -- */

export const BluetoothScene: React.FC<BluetoothSceneProps> = (p) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);

  switch (p.kind) {
    case "title":
      return (
        <Wrap>
          <Kicker text="BLUETOOTH — WHAT A DROPOUT ACTUALLY IS" />
          <Statement
            lines={p.lines ?? []}
            accent={1}
            size={92}
            sub="The signal is not fading. The band is full."
          />
        </Wrap>
      );

    case "assumption": {
      const strike = prog(frame, 0.4 * d, 20);
      /* Illustrative packet losses: the point is that loss happens with the
       * phone sitting still, so distance cannot be the whole story. */
      const packets = Array.from({ length: 44 }, (_, i) => rnd(i * 3.1 + 5) < 0.24);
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
              <div style={{ position: "relative", display: "inline-block", marginTop: 18 }}>
                <div
                  style={{
                    fontFamily: F.sans,
                    fontSize: 34,
                    fontWeight: 800,
                    color: C.text,
                  }}
                >
                  Closer is stronger
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: -6,
                    right: -6,
                    top: "52%",
                    height: 4,
                    background: C.red,
                    transform: `scaleX(${strike})`,
                    transformOrigin: "left center",
                  }}
                />
              </div>
              <svg viewBox="0 0 700 150" width={690} height={148}>
                {Array.from({ length: 12 }, (_, i) => {
                  const h = 110 - i * 8;
                  return (
                    <rect
                      key={i}
                      x={20 + i * 56}
                      y={130 - h}
                      width={34}
                      height={h}
                      rx={4}
                      fill={C.dim}
                      opacity={0.55 - i * 0.03}
                    />
                  );
                })}
                <text
                  x={350}
                  y={148}
                  textAnchor="middle"
                  fill={C.faint}
                  fontFamily={F.mono}
                  fontSize={15}
                  letterSpacing="0.18em"
                >
                  DISTANCE →
                </text>
              </svg>
              <div
                style={{
                  position: "absolute",
                  left: 24,
                  right: 24,
                  top: "56%",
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
              <Label text="WHAT ACTUALLY DECIDES IT" color={C.cyan} />
              <div
                style={{
                  fontFamily: F.sans,
                  fontSize: 34,
                  fontWeight: 800,
                  color: C.text,
                  marginTop: 18,
                }}
              >
                How full the band is
              </div>
              <div style={{ marginTop: 22, display: "flex", gap: 14 }}>
                {["OCCUPIED", "CROWDED", "NOWHERE TO HOP"].map((t, i) => (
                  <div
                    key={t}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 10,
                      border: `1px solid ${C.panelEdge}`,
                      background: "#0B0D14",
                      fontFamily: F.mono,
                      fontSize: 18,
                      color: C.cyan,
                      opacity: prog(frame, 20 + i * 8, 14),
                    }}
                  >
                    {t}
                  </div>
                ))}
              </div>
              {/* packets, ten seconds, phone stationary */}
              <div style={{ marginTop: 26 }}>
                <div
                  style={{
                    fontFamily: F.mono,
                    fontSize: 15,
                    letterSpacing: "0.16em",
                    color: C.faint,
                    marginBottom: 8,
                  }}
                >
                  PACKETS — PHONE SITTING STILL
                </div>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 58 }}>
                  {packets.map((lost, i) => {
                    const q = prog(frame, 26 + i * 0.6, 12);
                    return (
                      <div
                        key={i}
                        style={{
                          flex: 1,
                          height: lost ? 16 : 46,
                          borderRadius: 2,
                          background: lost ? C.red : C.cyan,
                          opacity: (lost ? 0.85 : 0.55) * q,
                        }}
                      />
                    );
                  })}
                </div>
                <div
                  style={{
                    fontFamily: F.mono,
                    fontSize: 15,
                    letterSpacing: "0.12em",
                    color: C.red,
                    marginTop: 8,
                    opacity: prog(frame, 40, 14),
                  }}
                >
                  LOST WHILE NOTHING MOVED
                </div>
              </div>
            </div>          </div>
          <Note at={34}>
            DISTANCE IS REAL. IT IS JUST NOT THE ONLY THING THAT REMOVES A PACKET.
          </Note>
        </Wrap>
      );
    }

    case "band": {
      /* 2400..2500 MHz mapped across the frame. */
      const W = 1560;
      const x = (mhz: number) => 24 + ((mhz - 2400) / 100) * (W - 48);
      const sweep = lin(frame, d, 0.08, 0.7);
      const spike = 1 + Math.sin(frame / 7) * 0.35;
      return (
        <Wrap>
          <Kicker text="ONE BAND, NO OWNER" />
          <div style={{ width: W }}>
            <svg viewBox={`0 0 ${W} 300`} width={W} height={300}>
              {/* the unlicensed band */}
              <rect
                x={x(2402)}
                y={70}
                width={x(2480) - x(2402)}
                height={110}
                rx={8}
                fill="rgba(34,211,238,0.05)"
                stroke="rgba(34,211,238,0.45)"
                strokeWidth={2}
              />
              {/* the 79 Bluetooth channels, drawn inside the band */}
              {Array.from({ length: NCH }, (_, i) => (
                <rect
                  key={`ch-${i}`}
                  x={x(2402 + i) - 2.5}
                  y={86}
                  width={5}
                  height={78}
                  fill={C.cyan}
                  opacity={0.18}
                />
              ))}
              {/* three Wi-Fi channels */}
              {[
                [2402, 2422, "CH 1"],
                [2427, 2447, "CH 6"],
                [2452, 2472, "CH 11"],
              ].map((b, i) => {
                const appear = prog(frame, 16 + i * 10, 16);
                return (
                  <g key={i} opacity={appear}>
                    <rect
                      x={x(b[0] as number)}
                      y={90}
                      width={x(b[1] as number) - x(b[0] as number)}
                      height={70}
                      rx={6}
                      fill="rgba(167,139,250,0.16)"
                      stroke={C.violet}
                      strokeWidth={2}
                    />
                    <text
                      x={(x(b[0] as number) + x(b[1] as number)) / 2}
                      y={132}
                      textAnchor="middle"
                      fill={C.violet}
                      fontFamily={F.mono}
                      fontSize={17}
                      letterSpacing="0.12em"
                    >
                      {b[2]}
                    </text>
                  </g>
                );
              })}
              {/* the microwave spike at 2.45 GHz */}
              <g opacity={prog(frame, 46, 16)}>
                <path
                  d={`M ${x(2450)} 200 L ${x(2450)} ${200 - 46 * spike} L ${x(2450) - 9} 200 Z M ${x(2450)} ${200 - 46 * spike} L ${x(2450)} 200 L ${x(2450) + 9} 200 Z`}
                  fill={C.amber}
                  opacity={0.8}
                />
                <text
                  x={x(2450) + 16}
                  y={196}
                  fill={C.amber}
                  fontFamily={F.mono}
                  fontSize={16}
                  letterSpacing="0.1em"
                >
                  MICROWAVE
                </text>
              </g>
              {/* axis */}
              <line
                x1={x(2400)}
                y1={210}
                x2={x(2500)}
                y2={210}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth={1}
              />
              {[2400, 2425, 2450, 2475, 2500].map((m) => (
                <g key={m}>
                  <line
                    x1={x(m)}
                    y1={210}
                    x2={x(m)}
                    y2={220}
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth={1}
                  />
                  <text
                    x={x(m)}
                    y={244}
                    textAnchor="middle"
                    fill={C.faint}
                    fontFamily={F.mono}
                    fontSize={15}
                  >
                    {m}
                  </text>
                </g>
              ))}
              <text
                x={W / 2}
                y={278}
                textAnchor="middle"
                fill={C.faint}
                fontFamily={F.mono}
                fontSize={16}
                letterSpacing="0.22em"
              >
                MEGAHERTZ — THE 2.4 GHZ ISM BAND
              </text>
              {/* scanning line */}
              <line
                x1={x(2402) + sweep * (x(2480) - x(2402))}
                y1={62}
                x2={x(2402) + sweep * (x(2480) - x(2402))}
                y2={188}
                stroke={C.cyan}
                strokeWidth={2}
                opacity={0.5}
              />
            </svg>
          </div>
          <div style={{ display: "flex", gap: 40 }}>
            <Label text="UNLICENSED" color={C.cyan} size={19} />
            <Label text="NO ONE TO ASK" color={C.faint} size={19} />
            <Label text="EVERYONE SHARES IT" color={C.amber} size={19} />
          </div>
          <Note at={30}>
            WI-FI, BLUETOOTH, MICROWAVE OVENS, CORDLESS PHONES AND BABY MONITORS ALL TRANSMIT HERE.
          </Note>
        </Wrap>
      );
    }

    case "hop": {
      const W = 1240;
      const hops = Math.round(lin(frame, d, 0.05, 0.45) * 1600);
      return (
        <Wrap>
          <Kicker text="SO IT NEVER SITS STILL" />
          <div
            style={{
              fontFamily: F.mono,
              fontSize: 96,
              fontWeight: 700,
              color: C.cyan,
              lineHeight: 1,
            }}
          >
            {hops.toLocaleString()}
            <span style={{ fontSize: 34, color: C.faint, marginLeft: 18 }}>
              HOPS / SECOND
            </span>
          </div>
          <svg viewBox={`0 0 ${W} 220`} width={W} height={220}>
            <Strip width={W} height={220} stateOf={() => "ok"} tickH={90} y={55} />
            <HopDot width={W} y={100} hopsPerSecond={9} markTop={55} markH={90} />
            <text
              x={W / 2}
              y={196}
              textAnchor="middle"
              fill={C.faint}
              fontFamily={F.mono}
              fontSize={16}
              letterSpacing="0.16em"
            >
              79 CHANNELS · 1 MHZ EACH · 2402–2480 MHZ
            </text>
          </svg>
          <div style={{ display: "flex", gap: 40, alignItems: "baseline" }}>
            <Label text="BOTH ENDS KNOW THE PATTERN" color={C.faint} size={19} />
            <Label text="THE RECEIVER IS ALREADY WAITING" color={C.cyan} size={19} />
          </div>
          <Note at={26}>
            HOPS SHOWN SLOWED TO BE VISIBLE — 1,600 A SECOND IS 53 PER FRAME AT 30 FPS.
          </Note>
        </Wrap>
      );
    }

    case "collision": {
      const W = 1240;
      /* Wi-Fi channel 6 covers Bluetooth channels 25-45, i.e. indices 24..44. */
      const lo = 24;
      const hi = 44;
      const covered = hi - lo + 1;
      const sweep = lin(frame, d, 0.1, 0.4);
      const pct = (covered / NCH) * 100;
      const stateOf = (i: number) => {
        if (i < lo) return "ok" as const;
        const front = lo + Math.floor(sweep * covered);
        if (i <= front) return "wifi" as const;
        return "ok" as const;
      };
      return (
        <Wrap>
          <Kicker text="WI-FI DOES NOT HOP" />
          <svg viewBox={`0 0 ${W} 200`} width={W} height={200}>
            <Strip width={W} height={200} stateOf={stateOf} tickH={90} y={46} />
            <text
              x={W / 2}
              y={176}
              textAnchor="middle"
              fill={C.violet}
              fontFamily={F.mono}
              fontSize={18}
              letterSpacing="0.14em"
            >
              ONE 20 MHZ WI-FI CHANNEL = {covered} BLUETOOTH CHANNELS
            </text>
          </svg>
          <div style={{ display: "flex", gap: 28, marginTop: 4 }}>
            <StatBox
              label="BAND IN USE"
              value={`${covered} / ${NCH}`}
              note="CHANNEL MAP"
              color={C.violet}
              at={10}
            />
            <StatBox
              label="HOPS LANDING IN IT"
              value={`${pct.toFixed(0)}%`}
              note="OUR ARITHMETIC"
              color={C.amber}
              at={22}
            />
          </div>
          <Note at={34}>
            WI-FI SITS ON ONE WIDE CHANNEL. BLUETOOTH MUST CROSS IT.
          </Note>
        </Wrap>
      );
    }

    case "afh": {
      const W = 1240;
      /* Mark a contiguous run bad, growing over the scene, to show the map
       * shrinking. The count stays above the 20-channel floor here. */
      const badHi = Math.round(lin(frame, d, 0.12, 0.55) * 34);
      const stateOf = (i: number) => (i >= 6 && i < 6 + badHi ? "bad" : "ok");
      const used = NCH - badHi;
      return (
        <Wrap>
          <Kicker text="ADAPTIVE FREQUENCY HOPPING" />
          <svg viewBox={`0 0 ${W} 220`} width={W} height={220}>
            <Strip width={W} height={220} stateOf={stateOf} tickH={90} y={50} />
            <HopDot width={W} y={95} hopsPerSecond={9} stateOf={stateOf} onlyOk markTop={50} markH={90} />
            <text
              x={W / 2}
              y={192}
              textAnchor="middle"
              fill={C.faint}
              fontFamily={F.mono}
              fontSize={16}
              letterSpacing="0.16em"
            >
              CHANNELS THAT KEEP FAILING ARE DROPPED FROM THE PATTERN
            </text>
          </svg>
          <div style={{ display: "flex", gap: 28 }}>
            <StatBox
              label="USABLE NOW"
              value={`${used}`}
              note="SIMULATED MAP"
              color={C.cyan}
              at={6}
              width={380}
            />
            <StatBox
              label="REQUIRED MINIMUM"
              value="20"
              note="BLUETOOTH SPEC"
              color={C.green}
              at={18}
              width={380}
            />
          </div>
          <Note at={30}>
            ADAPTIVE HOPPING REDUCES INTERFERENCE. IT DOES NOT GUARANTEE A CLEAN LINK.
          </Note>
        </Wrap>
      );
    }

    case "squeeze": {
      const W = 1240;
      const covered = WIFI_COVERED;
      const left = NCH - covered;
      const open = lin(frame, d, 0.1, 0.55);
      const stateOf = (i: number) => {
        const inWifi = WIFI.some((w) => i >= w.lo && i <= w.hi);
        return inWifi ? ("wifi" as const) : ("ok" as const);
      };
      const frac = left / NCH;
      return (
        <Wrap>
          <Kicker text="NOW PUT THREE ROUTERS IN THE ROOM" />
          <svg viewBox={`0 0 ${W} 190`} width={W} height={190}>
            <Strip width={W} height={190} stateOf={stateOf} tickH={80} y={44} />
            <text
              x={W / 2}
              y={166}
              textAnchor="middle"
              fill={C.violet}
              fontFamily={F.mono}
              fontSize={17}
              letterSpacing="0.12em"
            >
              CH 1 + CH 6 + CH 11 — THE THREE THAT DO NOT OVERLAP
            </text>
          </svg>
          <div style={{ display: "flex", gap: 26, alignItems: "stretch" }}>
            <StatBox
              label="COVERED"
              value={`${covered} / ${NCH}`}
              note="OUR ARITHMETIC · CHANNEL MAP"
              color={C.violet}
              at={6}
              width={400}
            />
            <StatBox
              label="LEFT FOR BLUETOOTH"
              value={`${left}`}
              note="OUR ARITHMETIC"
              color={C.red}
              at={16}
              width={400}
            />
            <StatBox
              label="MINIMUM REQUIRED"
              value="20"
              note="BLUETOOTH SPEC"
              color={C.green}
              at={26}
              width={400}
            />
          </div>
          {/* the floor, drawn */}
          <div style={{ width: 1150 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <Label text="CLEAN CHANNELS LEFT" color={C.faint} size={16} />
              <Label text={`FLOOR = 20`} color={C.green} size={16} />
            </div>
            <div
              style={{
                position: "relative",
                height: 26,
                borderRadius: 6,
                background: "rgba(255,255,255,0.06)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${frac * open * 100}%`,
                  background: C.red,
                  opacity: 0.85,
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: `${(20 / NCH) * 100}%`,
                  top: 0,
                  bottom: 0,
                  width: 3,
                  background: C.green,
                }}
              />
            </div>
          </div>
          <Note color={C.amber} at={40}>
            17 IS BELOW THE FLOOR. THE HOPPING PATTERN HAS NOWHERE CLEAN LEFT TO GO.
          </Note>
        </Wrap>
      );
    }

    case "body": {
      const W = 1400;
      const H = 440;
      const py = 210;
      const bodyL = 545;
      const bodyR = 855;
      /* The bar drops as the body is pushed into the path, so the cause and
       * the effect are visibly the same event. */
      const drop = lin(frame, d, 0.15, 0.5);
      return (
        <Wrap>
          <Kicker text="THE SECOND CAUSE IS YOU" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <line
              x1={258}
              y1={py}
              x2={1195}
              y2={py}
              stroke="rgba(34,211,238,0.14)"
              strokeWidth={2}
            />
            {/* the body: a slab standing in the path */}
            <rect
              x={bodyL}
              y={70}
              width={bodyR - bodyL}
              height={280}
              rx={18}
              fill="rgba(34,211,238,0.055)"
              stroke="rgba(34,211,238,0.42)"
              strokeWidth={2}
              strokeDasharray="7 7"
            />
            <text
              x={(bodyL + bodyR) / 2}
              y={112}
              textAnchor="middle"
              fill={C.cyan}
              fontFamily={F.mono}
              fontSize={17}
              letterSpacing="0.16em"
            >
              MOSTLY WATER
            </text>
            <text
              x={(bodyL + bodyR) / 2}
              y={330}
              textAnchor="middle"
              fill={C.amber}
              fontFamily={F.mono}
              fontSize={15}
              letterSpacing="0.12em"
            >
              ABSORBS 2.4 GHZ
            </text>
            {/* phone */}
            <rect
              x={170}
              y={130}
              width={84}
              height={160}
              rx={14}
              fill="#0B0D14"
              stroke={C.panelEdge}
              strokeWidth={3}
            />
            <rect x={180} y={142} width={64} height={136} rx={8} fill="rgba(34,211,238,0.08)" />
            <circle cx={212} cy={152} r={4} fill={C.cyan} />
            <text
              x={212}
              y={318}
              textAnchor="middle"
              fill={C.faint}
              fontFamily={F.mono}
              fontSize={15}
              letterSpacing="0.14em"
            >
              PHONE
            </text>
            {/* earbud */}
            <circle cx={1195} cy={py} r={26} fill="#0B0D14" stroke={C.cyan} strokeWidth={3} />
            <circle cx={1195} cy={py} r={9} fill={C.cyan} />
            <text
              x={1195}
              y={160}
              textAnchor="middle"
              fill={C.cyan}
              fontFamily={F.mono}
              fontSize={15}
              letterSpacing="0.14em"
            >
              EARBUD
            </text>
            {/* packets crossing; they shrink and warm inside the body */}
            {Array.from({ length: 10 }, (_, i) => {
              const tt = (frame * 0.016 + i / 10) % 1;
              const x = 258 + (1195 - 258) * tt;
              const inside = x > bodyL && x < bodyR;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={py}
                  r={inside ? 2.4 : 4.6}
                  fill={inside ? C.amber : C.cyan}
                  opacity={inside ? 0.32 : 0.95}
                />
              );
            })}
          </svg>
          <div style={{ width: 1060 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <Label text="SIGNAL REACHING THE EARBUD" color={C.faint} size={16} />
              <Label text="ATTENUATED · ILLUSTRATIVE" color={C.amber} size={16} />
            </div>
            <div
              style={{
                height: 24,
                borderRadius: 6,
                background: "rgba(255,255,255,0.06)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${70 - 36 * drop}%`,
                  height: 24,
                  background: C.amber,
                  opacity: 0.8,
                }}
              />
            </div>
          </div>
          <Note at={26}>
            THE SAME FREQUENCY THAT HEATS YOUR LUNCH IS THE ONE CARRYING YOUR MUSIC.
          </Note>
        </Wrap>
      );
    }

    case "fix": {
      const row = (
        title: string,
        detail: string,
        color: string,
        at: number,
      ) => {
        const q = prog(frame, at, 16);
        return (
          <div
            style={{
              width: 1180,
              display: "flex",
              alignItems: "center",
              gap: 26,
              padding: "20px 28px",
              borderRadius: 16,
              background: C.panel,
              border: `1px solid ${C.panelEdge}`,
              boxSizing: "border-box",
              opacity: q,
              transform: `translateY(${(1 - q) * 14}px)`,
            }}
          >
            <div
              style={{
                width: 10,
                height: 54,
                borderRadius: 5,
                background: color,
                flex: "0 0 auto",
              }}
            />
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: F.sans,
                  fontSize: 30,
                  fontWeight: 700,
                  color: C.text,
                }}
              >
                {title}
              </div>
              <div
                style={{
                  fontFamily: F.mono,
                  fontSize: 18,
                  color: C.faint,
                  marginTop: 4,
                  letterSpacing: "0.06em",
                }}
              >
                {detail}
              </div>
            </div>
          </div>
        );
      };
      return (
        <Wrap>
          <Kicker text="WHAT ACTUALLY HELPS" />
          {row("Move Wi-Fi to 5 GHz", "THE 2.4 GHZ BAND EMPTIES OUT", C.green, 0)}
          {row("Same side of your body", "TAKE THE WATER OUT OF THE PATH", C.cyan, 14)}
          {row("Line of sight", "FEWER THINGS BETWEEN THE TWO RADIOS", C.violet, 26)}
          <Note color={C.amber} at={40}>
            THESE REDUCE DROPOUTS. NONE OF THEM REMOVES THE SHARED BAND.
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
            size={88}
            sub="Seventy-nine channels. Sixteen hundred hops a second. All of it shared."
          />
          <Note at={30}>
            BAND AND CHANNEL FIGURES: 802.11 / BLUETOOTH COEXISTENCE DOCUMENTATION, BLUETOOTH CORE SPEC.
          </Note>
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
