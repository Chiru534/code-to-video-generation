import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { FILM, Ground, Kicker, Statement } from "../../kit/film";
import { lin, ph, prog, rnd } from "../../kit/core";

type Kind =
  | "hook"
  | "jam"
  | "patent"
  | "telegraph"
  | "pace"
  | "morse"
  | "evolve"
  | "sg1874"
  | "finish"
  | "basket"
  | "heat"
  | "lockin"
  | "teletype"
  | "dvorak"
  | "stakes"
  | "end";

export interface QwertySceneProps {
  kind: Kind;
  lines?: string[];
}

/* ------------------------------------------------------------- sources -- *
 * Every layout and date drawn here is from one of:
 *  - US Patent 79,265 (Sholes, Glidden, Soule), granted June 23, 1868.
 *  - US Patent 207,559 (C. L. Sholes), granted Aug 27, 1878.
 *  - K. Yasuoka & M. Yasuoka, "On the Prehistory of QWERTY",
 *    ZINBUN No. 42, Kyoto University (published 2011).
 *  - S. J. Liebowitz & S. E. Margolis, "The Fable of the Keys",
 *    J. Law & Economics 33(1), 1990; and their 1996 Reason summary.
 *  - Letter frequencies: R. E. Lewand's standard English table.
 * Row layouts for 1868, c.1870 and 1874 follow the reconstruction in
 * Yasuoka & Yasuoka (Figs 2, 7) as tabulated on Wikipedia's QWERTY page.
 */

/* ------------------------------------------------------------------ frame -- */

const Wrap: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 26 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const p = frame / d;
  const zoom = 1.0 + p * 0.05;
  const driftY = (p - 0.5) * -24;
  const driftX = Math.sin(p * Math.PI * 2) * 14;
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
          maskImage: "radial-gradient(ellipse 100% 100% at 50% 50%, black 0%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 100% 100% at 50% 50%, black 0%, transparent 100%)",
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
          gap,
          padding: `44px ${FILM.pad}px 136px`,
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

const Note: React.FC<{ children: React.ReactNode; color?: string; at?: number; size?: number }> = ({
  children,
  color = C.dim,
  at = 0,
  size = 27,
}) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: "0.06em",
        color,
        opacity: prog(frame, at, 18),
        textAlign: "center",
        lineHeight: 1.4,
        maxWidth: 1560,
      }}
    >
      {children}
    </div>
  );
};

/* The honesty label. It sits next to the claim it qualifies. */
const TAG = {
  patent: C.green,
  record: C.green,
  scholar: C.violet,
  disputed: C.red,
  ours: C.cyan,
  diagram: C.dim,
  gov: C.amber,
};

const Tag: React.FC<{ text: string; color: string; at?: number; size?: number }> = ({
  text,
  color,
  at = 0,
  size = 26,
}) => {
  const frame = useCurrentFrame();
  const q = prog(frame, at, 14);
  return (
    <div
      style={{
        display: "inline-block",
        fontFamily: F.mono,
        fontSize: size,
        letterSpacing: "0.1em",
        color,
        border: `2px solid ${color}`,
        borderRadius: 8,
        padding: "5px 14px",
        background: "rgba(8,9,13,0.6)",
        opacity: q,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const Card: React.FC<{
  children: React.ReactNode;
  color?: string;
  at?: number;
  width?: number | string;
  pad?: string;
  glow?: number;
}> = ({ children, color = C.panelEdge, at = 0, width, pad = "22px 30px", glow = 0 }) => {
  const frame = useCurrentFrame();
  const q = prog(frame, at, 16);
  return (
    <div
      style={{
        width,
        padding: pad,
        borderRadius: 18,
        background: C.panel,
        border: `2px solid ${color}`,
        boxSizing: "border-box",
        opacity: q,
        transform: `translateY(${(1 - q) * 16}px)`,
        boxShadow: glow > 0 ? `0 0 ${40 * glow}px ${color}55` : undefined,
      }}
    >
      {children}
    </div>
  );
};

const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; mono?: boolean }> = ({
  children,
  size = 44,
  color = C.text,
  mono = false,
}) => (
  <div
    style={{
      fontFamily: mono ? F.mono : F.sans,
      fontWeight: 800,
      fontSize: size,
      color,
      lineHeight: 1.15,
      letterSpacing: mono ? "0.02em" : "-0.02em",
    }}
  >
    {children}
  </div>
);

const Small: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({
  children,
  color = C.dim,
  size = 27,
}) => (
  <div style={{ fontFamily: F.mono, fontSize: size, color, letterSpacing: "0.06em", lineHeight: 1.35 }}>
    {children}
  </div>
);

/* --------------------------------------------------------------- keyboard -- */

type Layout = { rows: string[][]; off: number[] };
const L = (rows: string[], off: number[]): Layout => ({ rows: rows.map((r) => r.split(" ")), off });

/* 1868: two rows, alphabetical, piano-like. */
const L1868 = L(
  ["- 3 5 7 9 N O P Q R S T U V W X Y Z", "2 4 6 8 . A B C D E F G H I J K L M"],
  [0.5, 0],
);
/* c. April 1870: Yasuoka's reconstruction (vowels pulled into one row). */
const L1870 = L(
  ["2 3 4 5 6 7 8 9 -", "A E I . ? Y U O ,", "B C D F G H J K L M", "Z X W V T S R Q P N"],
  [0, 0.5, 0.75, 1.25],
);
/* 1874: the Sholes & Glidden Type-Writer. */
const L1874 = L(
  ["2 3 4 5 6 7 8 9 - ,", "Q W E . T Y I U O P", "Z S D F G H J K L M", "A X & C V B N ? ; R"],
  [0, 0.5, 0.75, 1.25],
);
/* Letter rows only, for the 1874 -> 1878 -> 1882 morph. */
const L1874L = L(["Q W E . T Y I U O P", "Z S D F G H J K L M", "A X & C V B N ? ; R"], [0, 0.25, 0.75]);
const L1878L = L(["Q W E R T Y U I O P", "A S D F G H J K L M", "Z C X V B N"], [0, 0.25, 0.75]);
const LMOD = L(["Q W E R T Y U I O P", "A S D F G H J K L", "Z X C V B N M"], [0, 0.25, 0.75]);
const LDVK = L(["' , . P Y F G C R L", "A O E U I D H T N S", "; Q J K X B M W V Z"], [0, 0.25, 0.75]);

/* Standard English letter frequencies, percent (Lewand). */
const FREQ: Record<string, number> = {
  E: 12.702, T: 9.056, A: 8.167, O: 7.507, I: 6.966, N: 6.749, S: 6.327, H: 6.094, R: 5.987,
  D: 4.253, L: 4.025, C: 2.782, U: 2.758, M: 2.406, W: 2.36, F: 2.228, G: 2.015, Y: 1.974,
  P: 1.929, B: 1.492, V: 0.978, K: 0.772, J: 0.153, X: 0.15, Q: 0.095, Z: 0.074,
};
const rowShare = (row: string[]) => row.reduce((n, ch) => n + (FREQ[ch] ?? 0), 0);

type Look = {
  fill?: string;
  stroke?: string;
  text?: string;
  glow?: number;
  glowColor?: string;
  press?: number;
  op?: number;
  sub?: string;
};

const layoutPos = (lay: Layout, unit: number) => {
  const pos: Record<string, { x: number; y: number }> = {};
  let w = 0;
  lay.rows.forEach((row, r) =>
    row.forEach((ch, c) => {
      const x = (lay.off[r] + c) * unit;
      pos[ch] = { x, y: r * unit };
      w = Math.max(w, x + unit);
    }),
  );
  return { pos, w, h: lay.rows.length * unit };
};

/* A keyboard that can morph between two layouts: every key travels from
 * where it was to where it went. Keys that only exist on one side fade. */
const Keys: React.FC<{
  a: Layout;
  b?: Layout;
  t?: number;
  size: number;
  gap?: number;
  W: number;
  H: number;
  look?: (ch: string) => Look;
  font?: number;
  children?: React.ReactNode;
}> = ({ a, b, t = 0, size, gap = 10, W, H, look, font, children }) => {
  const unit = size + gap;
  const A = layoutPos(a, unit);
  const B = layoutPos(b ?? a, unit);
  const ax = (W - (A.w - gap)) / 2;
  const ay = (H - (A.h - gap)) / 2;
  const bx = (W - (B.w - gap)) / 2;
  const by = (H - (B.h - gap)) / 2;
  const chars = Array.from(new Set([...Object.keys(A.pos), ...Object.keys(B.pos)]));
  const fs = font ?? size * 0.46;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ overflow: "visible" }}>
      {chars.map((ch) => {
        const pa = A.pos[ch];
        const pb = B.pos[ch];
        /* No key ever flies across the board: flying keys pass over each
         * other and put text on text. A key that changes place fades out of
         * its old slot and then into its new one, in a left-to-right wave.
         * Each slot uses its own x for its timing, and "out" finishes
         * (local 0.45) before "in" starts (local 0.55), so an outgoing and an
         * incoming key are never visible in the same spot at once. */
        const local = (sx: number) => Math.max(0, Math.min(1, (t - 0.35 * (sx / W)) / 0.65));
        const outOp = (sx: number) => 1 - Math.max(0, Math.min(1, local(sx) / 0.45));
        const inOp = (sx: number) => Math.max(0, Math.min(1, (local(sx) - 0.55) / 0.45));
        const oa = pa ? { x: ax + pa.x, y: ay + pa.y } : null;
        const ob = pb ? { x: bx + pb.x, y: by + pb.y } : null;
        const still = oa && ob && Math.abs(oa.x - ob.x) < 1 && Math.abs(oa.y - ob.y) < 1;
        let x: number;
        let y: number;
        let op = 1;
        if (still || (oa && !b)) {
          x = oa!.x;
          y = oa!.y;
        } else if (oa && (!ob || outOp(oa.x) > 0)) {
          x = oa.x;
          y = oa.y;
          op = outOp(oa.x);
        } else {
          x = ob!.x;
          y = ob!.y;
          op = inOp(ob!.x);
        }
        const lk = look ? look(ch) : {};
        const press = lk.press ?? 0;
        const o = op * (lk.op ?? 1);
        if (o <= 0.01) return null;
        const yy = y + press * 6;
        return (
          <g key={ch} opacity={o}>
            {lk.glow ? (
              <rect
                x={x - 8}
                y={yy - 8}
                width={size + 16}
                height={size + 16}
                rx={16}
                fill={lk.glowColor ?? C.cyan}
                opacity={0.22 * lk.glow}
              />
            ) : null}
            <rect
              x={x}
              y={yy}
              width={size}
              height={size}
              rx={10}
              fill={lk.fill ?? "#10131B"}
              stroke={lk.stroke ?? C.panelEdge}
              strokeWidth={2.5}
            />
            <text
              x={x + size / 2}
              y={lk.sub ? yy + size * 0.48 : yy + size / 2 + fs * 0.36}
              textAnchor="middle"
              fill={lk.text ?? C.text}
              fontFamily={F.mono}
              fontWeight={700}
              fontSize={ch === "." || ch === "," || ch === ";" ? fs * 1.3 : fs}
            >
              {ch}
            </text>
            {lk.sub ? (
              <text
                x={x + size / 2}
                y={yy + size * 0.84}
                textAnchor="middle"
                fill={lk.text ?? C.dim}
                fontFamily={F.mono}
                fontSize={26}
              >
                {lk.sub}
              </text>
            ) : null}
          </g>
        );
      })}
      {children}
    </svg>
  );
};

/* Centre of a key in a static layout, for drawing annotations on top. */
const keyCenter = (lay: Layout, ch: string, size: number, gap: number, W: number, H: number) => {
  const unit = size + gap;
  const P = layoutPos(lay, unit);
  const ox = (W - (P.w - gap)) / 2;
  const oy = (H - (P.h - gap)) / 2;
  const p = P.pos[ch];
  return { x: ox + p.x + size / 2, y: oy + p.y + size / 2 };
};

/* Deterministic "typing": which key is down at this frame, and how far. */
const typing = (frame: number, text: string, perSec: number) => {
  const k = (frame * perSec) / 30;
  const i = Math.floor(k);
  const ch = text[i % text.length];
  const f = k - i;
  return { ch, press: Math.sin(Math.min(1, f * 1.6) * Math.PI), i };
};

/* ------------------------------------------------------------------ scene -- */

export const QwertyScene: React.FC<QwertySceneProps> = (p) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);

  switch (p.kind) {
    /* s01 — the belief, already in motion, then the break. */
    case "hook": {
      const strike = lin(frame, d, 0.5, 0.6);
      const stamp = ph(frame, d, 0.62, 0.7);
      const msg = "SLOWTYPISTSDOWNSOTHEKEYSWOULDNOTJAM";
      const ty = typing(frame, msg, 6);
      const recent = [0, 1, 2, 3].map((k) => msg[(ty.i - k + msg.length * 9) % msg.length]);
      const look = (ch: string): Look => {
        if (ch === ty.ch) return { press: ty.press, stroke: C.cyan, glow: 1, text: C.cyan };
        const r = recent.indexOf(ch);
        if (r > 0) return { stroke: C.cyan, glow: 0.6 / r, text: C.text };
        return { text: C.dim };
      };
      return (
        <Wrap gap={34}>
          <Kicker text="THE STORY EVERYONE REPEATS" />
          <div style={{ position: "relative", display: "inline-block" }}>
            <div style={{ whiteSpace: "nowrap" }}>
              <Big size={60}>“The keyboard was designed to slow typists down.”</Big>
            </div>
            <div
              style={{
                position: "absolute",
                left: -10,
                right: -10,
                top: "54%",
                height: 6,
                background: C.red,
                transform: `scaleX(${strike})`,
                transformOrigin: "left center",
              }}
            />
          </div>
          <Keys a={LMOD} size={92} gap={12} W={1240} H={330} look={look} />
          <div
            style={{
              opacity: stamp,
              transform: `scale(${1.25 - 0.25 * stamp}) rotate(-2deg)`,
              fontFamily: F.mono,
              fontWeight: 700,
              fontSize: 40,
              letterSpacing: "0.12em",
              color: C.red,
              border: `4px solid ${C.red}`,
              borderRadius: 12,
              padding: "10px 28px",
            }}
          >
            THE HISTORICAL RECORD DOES NOT SUPPORT IT
          </div>
        </Wrap>
      );
    }

    /* s02 — the popular story, drawn as a working typebar basket. */
    case "jam": {
      const W = 1300;
      const H = 500;
      const P = { x: 650, y: 70 };
      const Cc = { x: 650, y: 130 };
      const R = 300;
      const N = 25;
      const T = 66; // frames per cycle
      const cyc = Math.floor(frame / T);
      const cf = frame % T;
      const pick = (s: number) => 2 + Math.floor(rnd(cyc * 5.1 + s) * (N - 5));
      const a = pick(1);
      let b = pick(2);
      if (Math.abs(b - a) < 4) b = (a + 9) % (N - 2) + 1;
      let k = pick(3);
      if (Math.abs(k - a) < 3 || Math.abs(k - b) < 3) k = ((k + 6) % (N - 5)) + 2;
      if (Math.abs(k - a) < 3 || Math.abs(k - b) < 3) k = ((k + 6) % (N - 5)) + 2;
      const bump = (t0: number, len: number) => {
        const u = (cf - t0) / len;
        return u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI);
      };
      /* the jam: bar k, then its neighbour k+1 before k has fallen back */
      const jamOn = cf >= 46 && cf < 60;
      const up = (i: number) => {
        if (i === a) return bump(0, 14);
        if (i === b) return bump(18, 14);
        if (i === k) return cf < 36 ? 0 : cf < 44 ? (cf - 36) / 8 : cf < 60 ? 1 : Math.max(0, 1 - (cf - 60) / 6);
        if (i === k + 1) return cf < 40 ? 0 : cf < 46 ? ((cf - 40) / 6) * 0.93 : cf < 60 ? 0.93 : Math.max(0, 0.93 - (cf - 60) / 6);
        return 0;
      };
      const steps = [
        { t: "METAL TYPEBARS SWING UP", at: 0.05 },
        { t: "NEIGHBOURS CAN TANGLE", at: 0.38 },
        { t: "SO… SLOW THE TYPIST?", at: 0.68 },
      ];
      return (
        <Wrap gap={22}>
          <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
            <Kicker text="THE POPULAR STORY" />
            <div style={{ marginBottom: 28 }}>
              <Tag text="CLAIM UNDER TEST" color={C.amber} />
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* platen */}
            <rect x={P.x - 260} y={P.y - 52} width={520} height={34} rx={17} fill="#141824" stroke={C.panelEdge} strokeWidth={2} />
            <circle cx={P.x} cy={P.y} r={jamOn ? 34 : 12} fill={jamOn ? C.red : C.cyan} opacity={jamOn ? 0.3 : 0.35} />
            {Array.from({ length: N }, (_, i) => {
              const ang = (20 + (140 * i) / (N - 1)) * (Math.PI / 180);
              const px = Cc.x + Math.cos(ang) * R;
              const py = Cc.y + Math.sin(ang) * R;
              const restA = ang;
              const toP = Math.atan2(P.y - py, P.x - px);
              let dA = toP - restA;
              while (dA > Math.PI) dA -= Math.PI * 2;
              while (dA < -Math.PI) dA += Math.PI * 2;
              const u = up(i);
              const angle = restA + dA * u;
              const len = 62 + (Math.hypot(P.x - px, P.y - py) - 62) * u;
              const tx = px + Math.cos(angle) * len;
              const ty = py + Math.sin(angle) * len;
              const hot = jamOn && (i === k || i === k + 1);
              const col = hot ? C.red : u > 0.01 ? C.cyan : C.dim;
              return (
                <g key={i}>
                  <line x1={px} y1={py} x2={tx} y2={ty} stroke={col} strokeWidth={u > 0.01 ? 7 : 5} strokeLinecap="round" opacity={u > 0.01 ? 1 : 0.55} />
                  <circle cx={px} cy={py} r={6} fill={C.panelEdge} />
                  <rect x={tx - 7} y={ty - 7} width={14} height={14} rx={3} fill={col} opacity={u > 0.01 ? 1 : 0.6} />
                </g>
              );
            })}
            <text x={P.x} y={P.y - 25} textAnchor="middle" fill={C.red} fontFamily={F.mono} fontSize={30} fontWeight={700} opacity={jamOn ? 1 : 0}>
              JAM
            </text>
          </svg>
          <Note>DIAGRAM · A RING OF TYPEBARS, ALL AIMED AT ONE PRINTING POINT</Note>
          <div style={{ display: "flex", gap: 22 }}>
            {steps.map((s, i) => (
              <Card key={s.t} at={s.at * d} color={i === 2 ? C.amber : C.panelEdge} pad="14px 24px">
                <Small color={i === 2 ? C.amber : C.text} size={28}>
                  {s.t}
                </Small>
              </Card>
            ))}
          </div>
        </Wrap>
      );
    }

    /* s03 — origin: the 1868 patent, and a piano, not QWERTY. */
    case "patent": {
      const W = 1500;
      const H = 330;
      const top = L1868.rows[0];
      const bot = L1868.rows[1];
      const kw = 78;
      const x0 = (W - (bot.length + 0.5) * kw) / 2;
      const alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
      const scan = alpha[Math.floor(lin(frame, d, 0.0, 1.0) * 52) % 26];
      return (
        <Wrap gap={30}>
          <Kicker text="WHO, AND WHEN" />
          <Card color={C.green} width={1500} pad="26px 36px">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 30 }}>
              <div style={{ flex: 1 }}>
                <Big size={58} mono>
                  US PATENT No. 79,265
                </Big>
                <div style={{ marginTop: 10 }}>
                  <Big size={40} color={C.cyan}>
                    Granted June 23, 1868
                  </Big>
                </div>
                <div style={{ marginTop: 12 }}>
                  <Small size={28}>C. L. SHOLES · C. GLIDDEN · S. W. SOULE · MILWAUKEE</Small>
                </div>
              </div>
              <Tag text="PATENT RECORD" color={TAG.patent} />
            </div>
          </Card>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {bot.map((ch, i) => {
              const on = ch === scan;
              return (
                <g key={`b${i}`}>
                  <rect x={x0 + i * kw} y={20 + (on ? 6 : 0)} width={kw - 6} height={250} rx={8} fill={on ? "#CFF6FD" : "#D9DCE5"} stroke="#2A2E3A" strokeWidth={2} />
                  <text x={x0 + i * kw + (kw - 6) / 2} y={246 + (on ? 6 : 0)} textAnchor="middle" fill="#0B0D14" fontFamily={F.mono} fontWeight={700} fontSize={32}>
                    {ch}
                  </text>
                </g>
              );
            })}
            {top.map((ch, i) => {
              const on = ch === scan;
              const x = x0 + (i + 0.5) * kw + 8;
              return (
                <g key={`t${i}`}>
                  <rect x={x} y={20 + (on ? 5 : 0)} width={kw - 22} height={140} rx={6} fill={on ? C.cyan : "#1A1D27"} stroke="#000" strokeWidth={2} />
                  <text x={x + (kw - 22) / 2} y={70 + (on ? 5 : 0)} textAnchor="middle" fill={on ? C.bg : C.text} fontFamily={F.mono} fontWeight={700} fontSize={30}>
                    {ch}
                  </text>
                </g>
              );
            })}
            <text x={W / 2} y={318} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
              1868 · PIANO-STYLE KEYS · A–M ON ONE ROW, N–Z ON THE OTHER
            </text>
          </svg>
          <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
            <Big size={40} color={C.amber}>
              No QWERTY.
            </Big>
            <Tag text="KEY ORDER: HISTORIANS' RECONSTRUCTION" color={TAG.scholar} />
          </div>
        </Wrap>
      );
    }

    /* s04 — the first users were telegraph operators. */
    case "telegraph": {
      const W = 1500;
      const H = 330;
      const wy = 120;
      const x0 = 250;
      const x1 = 1130;
      const speed = 9; // px per frame
      /* An illustrative mark/space pattern (not a real message). */
      const segs: { s: number; e: number }[] = [];
      let t = 0;
      for (let i = 0; i < 400; i++) {
        const len = rnd(i * 2.7 + 0.3) < 0.62 ? 5 : 14;
        segs.push({ s: t, e: t + len });
        t += len + (rnd(i * 4.1 + 9) < 0.7 ? 5 : 14);
      }
      const now = frame;
      const keyDown = segs.some((g) => now >= g.s && now < g.e);
      const msg = "MARKETS OPEN FIRM IN NEW YORK · COTTON STEADY · WHEAT HIGHER · ";
      const typed = Math.floor(frame / 5);
      const shown = Array.from({ length: 48 }, (_, i) => msg[(typed - 47 + i + msg.length * 50) % msg.length]).join("");
      return (
        <Wrap gap={26}>
          <Kicker text="WHO USED IT FIRST" />
          <Card color={C.violet} width={1500} pad="20px 32px">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24 }}>
              <div>
                <Big size={40}>Late 1868: the first machine ships to</Big>
                <Big size={40} color={C.cyan}>
                  Porter's Telegraph College, Chicago
                </Big>
              </div>
              <Tag text="SCHOLARLY ACCOUNT · YASUOKA" color={TAG.scholar} />
            </div>
          </Card>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {/* sender's key */}
            <rect x={40} y={wy + 40} width={190} height={26} rx={6} fill="#1A1D27" stroke={C.panelEdge} strokeWidth={2} />
            <line x1={60} y1={wy + 30} x2={200} y2={wy + (keyDown ? 34 : 14)} stroke={C.dim} strokeWidth={8} strokeLinecap="round" />
            <circle cx={200} cy={wy + (keyDown ? 30 : 10)} r={16} fill={keyDown ? C.cyan : "#2A2E3A"} />
            <text x={135} y={wy + 110} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
              SENDER
            </text>
            {/* the wire */}
            <line x1={x0} y1={wy} x2={x1} y2={wy} stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
            {segs.map((g, i) => {
              const xa = x0 + (now - g.e) * speed;
              const xb = x0 + (now - g.s) * speed;
              const a = Math.max(x0, xa);
              const b = Math.min(x1, xb);
              if (b <= a) return null;
              return <rect key={i} x={a} y={wy - 9} width={b - a} height={18} rx={9} fill={C.cyan} opacity={0.9} />;
            })}
            <text x={(x0 + x1) / 2} y={wy - 34} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26} letterSpacing="0.1em">
              MORSE PULSES · ILLUSTRATIVE
            </text>
            {/* receiver: a typewriter */}
            <rect x={1160} y={wy - 60} width={300} height={150} rx={16} fill="#10131B" stroke={C.cyan} strokeWidth={2.5} />
            {Array.from({ length: 3 }, (_, r) =>
              Array.from({ length: 6 }, (_, c) => {
                const lit = (Math.floor(frame / 5) * 7 + r * 3 + c * 5) % 17 === 0;
                return (
                  <rect key={`${r}-${c}`} x={1186 + c * 40 + r * 12} y={wy - 40 + r * 38} width={30} height={30} rx={5} fill={lit ? C.cyan : "#1A1D27"} />
                );
              }),
            )}
            <text x={1310} y={wy + 120} textAnchor="middle" fill={C.cyan} fontFamily={F.mono} fontSize={26}>
              RECEIVER TYPES IT
            </text>
            {/* paper */}
            <rect x={300} y={250} width={1160} height={66} rx={8} fill="#E8EAF0" />
            <text x={320} y={295} fill="#0B0D14" fontFamily={F.mono} fontWeight={700} fontSize={36}>
              {shown}
            </text>
            <rect x={322 + 48 * 21.6} y={262} width={4} height={42} fill={C.red} opacity={Math.floor(frame / 8) % 2 ? 1 : 0.2} />
          </svg>
          <Note at={0.55 * d}>EARLY USERS: TELEGRAPH OPERATORS, THEN SHORTHAND WRITERS. NOT TYPISTS — THE JOB DID NOT EXIST YET.</Note>
        </Wrap>
      );
    }

    /* s05 — a receiver who is slowed down loses the message. */
    case "pace": {
      const W = 1500;
      const H = 360;
      const sec = frame / 30;
      const rate = 1.6; // words a second from the sender (diagram scale)
      const lane = (yy: number, consume: number, color: string, title: string) => {
        const rx = 1240;
        const travel = 2.2; // seconds on the wire
        const n = Math.floor(sec * rate) + 1;
        /* simulate: each word arrives after `travel` seconds and waits for
         * the receiver, which handles one word per 1/consume seconds */
        let lastDone = -1;
        const st: { born: number; arrive: number; done: number }[] = [];
        for (let i = 0; i < n; i++) {
          const born = i / rate;
          const arrive = born + travel;
          const start = Math.max(arrive, lastDone);
          const done = start + 1 / consume;
          lastDone = done;
          st.push({ born, arrive, done });
        }
        const waiting = st.filter((w) => sec >= w.arrive && sec < w.done);
        const queue = waiting.length;
        const blocks: React.ReactNode[] = [];
        const slot = (k: number) => rx - 64 - k * 58;
        waiting.forEach((w, k) => {
          const x = slot(k);
          if (x > 60) blocks.push(<rect key={`q${k}`} x={x} y={yy - 16} width={52} height={32} rx={6} fill={k > 0 ? C.red : color} opacity={0.9} />);
        });
        st.forEach((w, i) => {
          if (sec >= w.arrive) return;
          const tail = slot(queue) ;
          const x = Math.min(60 + ((sec - w.born) / travel) * (rx - 124), tail);
          blocks.push(<rect key={i} x={x} y={yy - 16} width={52} height={32} rx={6} fill={color} opacity={0.85} />);
        });
        const backlog = Math.max(0, queue - 1);
        return (
          <g>
            <text x={60} y={yy - 40} fill={color} fontFamily={F.mono} fontSize={28} letterSpacing="0.08em">
              {title}
            </text>
            <line x1={60} y1={yy} x2={rx} y2={yy} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
            {blocks}
            <rect x={rx} y={yy - 34} width={200} height={68} rx={12} fill="#10131B" stroke={color} strokeWidth={2.5} />
            <text x={rx + 100} y={yy + 10} textAnchor="middle" fill={backlog > 2 ? C.red : C.text} fontFamily={F.mono} fontSize={28} fontWeight={700}>
              {backlog > 0 ? `BEHIND ${backlog}` : "IN STEP"}
            </text>
          </g>
        );
      };
      return (
        <Wrap gap={24}>
          <Kicker text="WHY THE SLOW-DOWN STORY BREAKS" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            {lane(100, 1.6, C.green, "RECEIVER KEEPS PACE WITH THE SENDER")}
            {lane(270, 1.0, C.amber, "RECEIVER SLOWED DOWN BY ITS KEYBOARD")}
          </svg>
          <Note at={0.1 * d}>DIAGRAM · WORDS ARRIVE AT THE SENDER'S PACE, WHETHER YOU ARE READY OR NOT</Note>
          <Card color={C.violet} at={0.62 * d} width={1500} pad="20px 32px">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 24 }}>
              <div>
                <Big size={38}>Koichi &amp; Motoko Yasuoka, “On the Prehistory of QWERTY”</Big>
                <div style={{ marginTop: 8 }}>
                  <Small>ZINBUN No. 42 · KYOTO UNIVERSITY · PUBLISHED 2011</Small>
                </div>
              </div>
              <Tag text="SCHOLARLY ARGUMENT" color={TAG.scholar} />
            </div>
          </Card>
        </Wrap>
      );
    }

    /* s06 — Z versus S-then-E in American Morse, and where S sits. */
    case "morse": {
      const u = 34;
      const W = 860;
      const H = 330;
      const z = [
        [0, 1],
        [2, 3],
        [4, 5],
        [7, 8],
      ];
      const se = [
        [0, 1],
        [2, 3],
        [4, 5],
        [8, 9],
      ];
      const x0 = 210;
      const head = (frame % 90) / 90; // a repeating listen
      const hx = x0 + head * 10 * u;
      const row = (yy: number, marks: number[][], label: string, color: string) => (
        <g>
          <text x={20} y={yy + 12} fill={color} fontFamily={F.mono} fontWeight={700} fontSize={40}>
            {label}
          </text>
          <line x1={x0 - 10} y1={yy} x2={x0 + 10 * u + 10} y2={yy} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />
          {marks.map((m, i) => {
            const lit = hx >= x0 + m[0] * u;
            return <rect key={i} x={x0 + m[0] * u} y={yy - 14} width={(m[1] - m[0]) * u - 6} height={28} rx={14} fill={color} opacity={lit ? 1 : 0.3} />;
          })}
        </g>
      );
      const unsure = Math.floor(frame / 12) % 2 === 0;
      const KW = 520;
      const KH = 260;
      const frag = L(["Q W E .", "Z S D F"], [0, 0.25]);
      const ks = 96;
      const kg = 12;
      const pulse = 0.55 + 0.45 * Math.sin(frame / 7);
      const look = (ch: string): Look =>
        ch === "S" || ch === "Z" || ch === "E"
          ? { stroke: ch === "S" ? C.amber : C.cyan, text: ch === "S" ? C.amber : C.cyan, glow: pulse, glowColor: ch === "S" ? C.amber : C.cyan }
          : { text: C.dim, op: 0.7 };
      return (
        <Wrap gap={26}>
          <Kicker text="THE EVIDENCE IN THE LETTERS" />
          <div style={{ display: "flex", gap: 60, alignItems: "center" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
                {row(80, z, "Z", C.cyan)}
                {row(220, se, "S E", C.amber)}
                <line x1={hx} y1={30} x2={hx} y2={270} stroke={C.text} strokeWidth={2} opacity={0.5} />
                <text x={x0 + 5 * u} y={300} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                  ONLY THE LAST PAUSE DIFFERS
                </text>
                <text x={x0 + 10 * u + 40} y={162} textAnchor="start" fill={unsure ? C.cyan : C.amber} fontFamily={F.mono} fontWeight={700} fontSize={32}>
                  {unsure ? "Z … ?" : "S E … ?"}
                </text>
              </svg>
              <Small>AMERICAN MORSE · SPACING SIMPLIFIED</Small>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
              <Keys a={frag} size={ks} gap={kg} W={KW} H={KH} look={look} />
              <Small>SHOLES &amp; GLIDDEN ROWS, 1874</Small>
            </div>
          </div>
          <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
            <Big size={40}>
              S sits beside both <span style={{ color: C.cyan }}>Z</span> and <span style={{ color: C.cyan }}>E</span>
            </Big>
            <Tag text="SCHOLARLY ARGUMENT · YASUOKA 2011" color={TAG.scholar} at={0.1 * d} />
          </div>
        </Wrap>
      );
    }

    /* s07 — the layout moved for years: 1868 -> c.1870 -> 1874. */
    case "evolve": {
      const m1 = ph(frame, d, 0.22, 0.36);
      const m2 = ph(frame, d, 0.66, 0.8);
      const stage = frame < 0.22 * d ? 0 : frame < 0.66 * d ? 1 : 2;
      const a = m2 > 0 ? L1870 : L1868;
      const b = m2 > 0 ? L1874 : L1870;
      const t = m2 > 0 ? m2 : m1;
      const info = [
        { y: "1868", t: "Alphabetical, piano-style", tag: "HISTORIANS' RECONSTRUCTION", c: TAG.scholar },
        { y: "c.1870", t: "Vowels pulled into one row · telegraph firms ask for changes", tag: "RECONSTRUCTED · YASUOKA", c: TAG.scholar },
        { y: "1874", t: "Remington's mechanics reshuffle it · goes on sale", tag: "PRODUCT RECORD", c: TAG.record },
      ][stage];
      const wave = (frame * 0.12) % 22;
      const vowels = "AEIOUY";
      const look = (ch: string): Look => {
        const isV = vowels.includes(ch);
        const w = Math.abs(((ch.charCodeAt(0) * 7) % 22) - wave) < 1.2;
        return {
          stroke: stage === 1 && isV ? C.amber : w ? C.cyan : C.panelEdge,
          text: stage === 1 && isV ? C.amber : C.text,
          glow: w ? 0.7 : stage === 1 && isV ? 0.5 : 0,
          glowColor: stage === 1 && isV ? C.amber : C.cyan,
        };
      };
      const cursor = lin(frame, d, 0.02, 0.98);
      const nodes = [0.15, 0.5, 0.86];
      return (
        <Wrap gap={22}>
          <Kicker text="NEVER DESIGNED IN ONE GO" />
          <div style={{ display: "flex", gap: 28, alignItems: "center", height: 80 }}>
            <Big size={74} mono color={C.cyan}>
              {info.y}
            </Big>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Small color={C.text} size={30}>
                {info.t}
              </Small>
              <div>
                <Tag text={info.tag} color={info.c} />
              </div>
            </div>
          </div>
          <Keys a={a} b={b} t={t} size={68} gap={10} W={1520} H={380} look={look} />
          <svg viewBox="0 0 1400 80" width={1400} height={80}>
            <line x1={40} y1={30} x2={1360} y2={30} stroke="rgba(255,255,255,0.15)" strokeWidth={3} />
            {nodes.map((n, i) => (
              <g key={i}>
                <circle cx={40 + n * 1320} cy={30} r={12} fill={i <= stage ? C.cyan : "#2A2E3A"} />
                <text x={40 + n * 1320} y={74} textAnchor="middle" fill={i === stage ? C.cyan : C.dim} fontFamily={F.mono} fontSize={26}>
                  {["1868", "c.1870", "1874"][i]}
                </text>
              </g>
            ))}
            <circle cx={40 + cursor * 1320} cy={30} r={6} fill={C.text} />
          </svg>
        </Wrap>
      );
    }

    /* s08 — the 1874 machine: Q W E . T Y, and R on the bottom row. */
    case "sg1874": {
      const pulse = 0.5 + 0.5 * Math.sin(frame / 6);
      const topRow = ["Q", "W", "E", ".", "T", "Y"];
      const sweep = Math.floor(frame / 9) % 6;
      const look = (ch: string): Look => {
        if (ch === "R") return { stroke: C.red, text: C.red, glow: pulse, glowColor: C.red };
        if (ch === ".") return { stroke: C.amber, text: C.amber, glow: 0.8, glowColor: C.amber };
        const ti = topRow.indexOf(ch);
        if (ti >= 0) return { stroke: C.cyan, text: C.cyan, glow: ti === sweep ? 1 : 0.25 };
        return { text: C.dim };
      };
      const W = 1300;
      const H = 480;
      const r = keyCenter(L1874, "R", 88, 12, W, H);
      return (
        <Wrap gap={22}>
          <Kicker text="1874 · THE FIRST ONE ON SALE" />
          <div style={{ display: "flex", gap: 18, fontFamily: F.mono, fontWeight: 800, fontSize: 96, letterSpacing: "0.06em" }}>
            {topRow.map((ch, i) => (
              <span key={i} style={{ color: ch === "." ? C.amber : C.text, opacity: i === sweep ? 1 : 0.8 }}>
                {ch}
              </span>
            ))}
          </div>
          <Keys a={L1874} size={88} gap={12} W={W} H={H} look={look}>
            <text x={r.x + 44} y={r.y + 82} textAnchor="end" fill={C.red} fontFamily={F.mono} fontWeight={700} fontSize={30}>
              R IS STILL ON THE BOTTOM ROW ↑
            </text>
          </Keys>
          <div style={{ display: "flex", gap: 20, alignItems: "center", marginTop: 6 }}>
            <Small color={C.text} size={30}>
              SHOLES &amp; GLIDDEN TYPE-WRITER · BUILT BY E. REMINGTON &amp; SONS
            </Small>
            <Tag text="PRODUCT RECORD" color={TAG.record} />
          </div>
        </Wrap>
      );
    }

    /* s09 — 1874 -> 1878 (R up) -> c.1882 (M moves, C and X swap). */
    case "finish": {
      const m1 = ph(frame, d, 0.12, 0.3);
      const m2 = ph(frame, d, 0.6, 0.78);
      const stage = frame < 0.12 * d ? 0 : frame < 0.6 * d ? 1 : 2;
      const a = m2 > 0 ? L1878L : L1874L;
      const b = m2 > 0 ? LMOD : L1878L;
      const t = m2 > 0 ? m2 : m1;
      const changed = stage === 0 ? "R" : stage === 1 ? "R" : "MCX";
      const pulse = 0.55 + 0.45 * Math.sin(frame / 7);
      const look = (ch: string): Look =>
        changed.includes(ch) ? { stroke: C.amber, text: C.amber, glow: pulse, glowColor: C.amber } : { text: C.text };
      const cards = [
        { y: "1874", t: "QWE.TY · R on the bottom row", tag: "PRODUCT RECORD", c: TAG.record },
        { y: "1878", t: "R moves up · US Patent 207,559", tag: "PATENT RECORD", c: TAG.patent },
        { y: "c.1882", t: "M moves, C and X swap · around older patents", tag: "SCHOLARLY ACCOUNT", c: TAG.scholar },
      ];
      return (
        <Wrap gap={24}>
          <Kicker text="FINISHING QWERTY" />
          <Keys a={a} b={b} t={t} size={92} gap={12} W={1300} H={340} look={look} />
          <div style={{ display: "flex", gap: 22 }}>
            {cards.map((c, i) => (
              <Card key={c.y} color={i === stage ? C.cyan : C.panelEdge} width={500} pad="18px 22px" glow={i === stage ? 0.6 : 0}>
                <div style={{ opacity: i === stage ? 1 : 0.55 }}>
                  <Big size={44} mono color={i === stage ? C.cyan : C.text}>
                    {c.y}
                  </Big>
                  <div style={{ margin: "6px 0 12px" }}>
                    <Small color={C.text} size={27}>
                      {c.t}
                    </Small>
                  </div>
                  <Tag text={c.tag} color={c.c} />
                </div>
              </Card>
            ))}
          </div>
          <Note at={0.8 * d} color={C.cyan} size={30}>
            THAT IS THE LAYOUT YOU USE NOW · LETTER KEYS SHOWN
          </Note>
        </Wrap>
      );
    }

    /* s10 — the jamming claim, checked against surviving machines. */
    case "basket": {
      const W = 680;
      const H = 600;
      const cx = 340;
      const cy = 300;
      const N = 44;
      const r0 = 135;
      const r1 = 230;
      const sweep = (frame * 2.2) % 360;
      /* SCHEMATIC: only T, H, E, R are placed as reported; the other bars
       * are unlabeled. T and H opposite (180 deg); E and R adjacent. */
      const idxOf: Record<string, number> = { T: 33, H: 11, E: 2, R: 3 };
      const colOf: Record<string, string> = { T: C.green, H: C.green, E: C.red, R: C.red };
      const angOf = (i: number) => (i / N) * Math.PI * 2 - Math.PI / 2;
      const pt = (i: number, rr: number) => ({ x: cx + Math.cos(angOf(i)) * rr, y: cy + Math.sin(angOf(i)) * rr });
      const T = pt(idxOf.T, r1 + 40);
      const Hh = pt(idxOf.H, r1 + 40);
      return (
        <Wrap gap={22}>
          <Kicker text="SO WHAT ABOUT JAMMING?" />
          <div style={{ display: "flex", gap: 50, alignItems: "center" }}>
            <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
              <circle cx={cx} cy={cy} r={r0 - 20} fill="rgba(34,211,238,0.04)" stroke="rgba(255,255,255,0.08)" />
              {Array.from({ length: N }, (_, i) => {
                const a = pt(i, r0);
                const b = pt(i, r1);
                const name = Object.keys(idxOf).find((k) => idxOf[k] === i);
                const da = Math.abs(((angOf(i) * 180) / Math.PI + 90 - sweep + 720) % 360);
                const near = da < 14 || da > 346;
                return (
                  <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={name ? colOf[name] : near ? C.cyan : C.dim} strokeWidth={name ? 9 : 5} strokeLinecap="round" opacity={name ? 1 : near ? 0.9 : 0.35} />
                );
              })}
              <line x1={T.x} y1={T.y} x2={Hh.x} y2={Hh.y} stroke={C.green} strokeWidth={3} strokeDasharray="10 10" strokeDashoffset={-frame} opacity={0.8} />
              <text x={cx} y={cy - 16} textAnchor="middle" fill={C.green} fontFamily={F.mono} fontWeight={700} fontSize={32}>
                180°
              </text>
              {Object.keys(idxOf).map((k) => {
                const q = pt(idxOf[k], r1 + 40);
                const off = k === "E" ? -14 : k === "R" ? 14 : 0;
                return (
                  <g key={k}>
                    <circle cx={q.x + off} cy={q.y} r={26} fill={C.bg} stroke={colOf[k]} strokeWidth={3} />
                    <text x={q.x + off} y={q.y + 11} textAnchor="middle" fill={colOf[k]} fontFamily={F.mono} fontWeight={700} fontSize={30}>
                      {k}
                    </text>
                  </g>
                );
              })}
              <text x={cx} y={H - 4} textAnchor="middle" fill={C.dim} fontFamily={F.mono} fontSize={26}>
                SCHEMATIC · TOP VIEW OF THE BAR RING
              </text>
            </svg>
            <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 780 }}>
              <Card color={C.panelEdge} at={0.05 * d} pad="18px 26px">
                <Small color={C.text} size={30}>
                  THE CLAIM · HISAO YAMADA, 1980
                </Small>
                <div style={{ margin: "8px 0 0" }}>
                  <Big size={34}>Common pairs were split across the ring</Big>
                </div>
              </Card>
              <Card color={C.green} at={0.45 * d} pad="16px 26px">
                <Big size={34} color={C.green}>
                  T + H · most common pair · opposite ✓
                </Big>
              </Card>
              <Card color={C.red} at={0.65 * d} pad="16px 26px">
                <Big size={34} color={C.red}>
                  E + R · next most common · side by side ✗
                </Big>
              </Card>
              <div>
                <Tag text="SCHOLARLY ARGUMENT · SURVIVING MACHINES" color={TAG.scholar} at={0.3 * d} />
              </div>
            </div>
          </div>
        </Wrap>
      );
    }

    /* s11 — the busiest letters are on the top row, not scattered. */
    case "heat": {
      const shares = LMOD.rows.map(rowShare);
      const wave = (frame * 0.1) % 14;
      const pulse = 0.5 + 0.5 * Math.sin(frame / 7);
      const look = (ch: string): Look => {
        const f = FREQ[ch] ?? 0;
        const i = Math.min(1, f / 12.7);
        const key = "ETOI".includes(ch);
        const pos = LMOD.rows.findIndex((r) => r.includes(ch));
        const col = LMOD.rows[pos].indexOf(ch) + LMOD.off[pos];
        const w = Math.max(0, 1 - Math.abs(col - wave) / 1.5) * 0.25;
        return {
          fill: `rgba(251,191,36,${0.06 + 0.62 * i + w})`,
          stroke: key ? C.cyan : C.panelEdge,
          text: i > 0.45 ? C.bg : C.text,
          glow: key ? pulse : 0,
          sub: f >= 1 ? f.toFixed(1) : f.toFixed(2).slice(1),
        };
      };
      const rowNames = ["TOP ROW", "HOME ROW", "BOTTOM ROW"];
      const grow = ph(frame, d, 0.1, 0.4);
      return (
        <Wrap gap={24}>
          <Kicker text="WHERE THE BUSY LETTERS ACTUALLY ARE" />
          <div style={{ display: "flex", gap: 50, alignItems: "center" }}>
            <Keys a={LMOD} size={98} gap={10} W={1080} H={340} look={look} font={42} />
            <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 420 }}>
              <Small color={C.text}>SHARE OF LETTERS TYPED</Small>
              {shares.map((s, i) => (
                <div key={i}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <Small color={i === 0 ? C.amber : C.dim}>{rowNames[i]}</Small>
                    <Small color={i === 0 ? C.amber : C.text}>{Math.round(s * grow)}%</Small>
                  </div>
                  <div style={{ height: 22, borderRadius: 6, background: "rgba(255,255,255,0.07)", overflow: "hidden", marginTop: 6 }}>
                    <div style={{ width: `${s * grow}%`, height: 22, background: i === 0 ? C.amber : C.dim, opacity: 0.85 }} />
                  </div>
                </div>
              ))}
              <div>
                <Tag text="OUR ARITHMETIC" color={TAG.ours} />
              </div>
            </div>
          </div>
          <Note>LETTER FREQUENCIES: STANDARD ENGLISH TABLE (LEWAND) · % SHOWN ON EACH KEY</Note>
          <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
            <Small color={C.text} size={29}>
              THE SLOW-DOWN QUOTES THEY TAKE APART: LAND, 1982 · HOFFER, 1985
            </Small>
            <Tag text="SCHOLARLY ARGUMENT" color={TAG.scholar} at={0.55 * d} />
          </div>
        </Wrap>
      );
    }

    /* s12 — habit, then business: methods, then the 1893 trust. */
    case "lockin": {
      const W = 1500;
      const yr = (y: number) => 70 + ((y - 1874) / 28) * (W - 140);
      const cur = 1874 + lin(frame, d, 0.02, 0.98) * 28;
      const evs = [
        { y: 1878, t: "WYCKOFF · 6-FINGER METHOD", up: true },
        { y: 1882, t: "LONGLEY · 8-FINGER METHOD", up: false },
        { y: 1893, t: "UNION TYPEWRITER CO.", up: true },
        { y: 1898, t: "DE FACTO STANDARD", up: false },
      ];
      const makers = ["REMINGTON", "CALIGRAPH", "YOST", "DENSMORE", "SMITH PREMIER"];
      /* The chips fade out where they stand (a small inward drift, never
       * enough to touch), and only then does the trust card fade in. */
      const chipsOut = ph(frame, d, 0.58, 0.66);
      const cardIn = ph(frame, d, 0.66, 0.78);
      const pulse = 0.5 + 0.5 * Math.sin(frame / 8);
      return (
        <Wrap gap={24}>
          <Kicker text="HOW AN ACCIDENT BECAME THE STANDARD" />
          <svg viewBox={`0 0 ${W} 250`} width={W} height={250}>
            <line x1={70} y1={125} x2={W - 70} y2={125} stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
            {[1880, 1890, 1900].map((y) => (
              <text key={y} x={yr(y)} y={160} textAnchor="middle" fill={C.faint} fontFamily={F.mono} fontSize={26}>
                {y}
              </text>
            ))}
            {evs.map((e) => {
              const on = cur >= e.y;
              const x = yr(e.y);
              return (
                <g key={e.y}>
                  <circle cx={x} cy={125} r={on ? 14 : 9} fill={on ? C.cyan : "#2A2E3A"} />
                  <line x1={x} y1={e.up ? 111 : 139} x2={x} y2={e.up ? 66 : 184} stroke={on ? C.cyan : "#2A2E3A"} strokeWidth={2} />
                  <text x={x} y={e.up ? 30 : 214} textAnchor="middle" fill={on ? C.text : C.dim} fontFamily={F.mono} fontWeight={700} fontSize={28}>
                    {e.y}
                  </text>
                  <text x={x} y={e.up ? 60 : 244} textAnchor="middle" fill={on ? C.cyan : C.dim} fontFamily={F.mono} fontSize={26}>
                    {e.t}
                  </text>
                </g>
              );
            })}
            <circle cx={yr(cur)} cy={125} r={7} fill={C.amber} />
          </svg>
          <div style={{ position: "relative", width: 1500, height: 190 }}>
            {makers.map((m, i) => {
              const x0 = i * 304;
              const x = x0 + (610 - x0) * 0.05 * chipsOut;
              if (chipsOut > 0.99) return null;
              return (
                <div
                  key={m}
                  style={{
                    position: "absolute",
                    left: x,
                    top: 20,
                    width: 280,
                    padding: "14px 0",
                    textAlign: "center",
                    borderRadius: 12,
                    background: C.panel,
                    border: `2px solid ${C.panelEdge}`,
                    fontFamily: F.mono,
                    fontSize: 27,
                    color: C.text,
                    opacity: 1 - chipsOut,
                  }}
                >
                  {m}
                </div>
              );
            })}
            <div
              style={{
                position: "absolute",
                left: 250,
                top: 0,
                width: 1000,
                padding: "22px 30px",
                boxSizing: "border-box",
                textAlign: "center",
                borderRadius: 16,
                background: C.panel,
                border: `3px solid ${C.cyan}`,
                boxShadow: `0 0 ${30 * pulse}px rgba(34,211,238,0.35)`,
                opacity: cardIn,
              }}
            >
              <Big size={40}>Union Typewriter Company</Big>
              <div style={{ whiteSpace: "nowrap" }}>
                <Small color={C.cyan}>1893 · FIVE MAKERS · ONE LAYOUT: QWERTY</Small>
              </div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 18 }}>
            <Tag text="1893 TRUST · BUSINESS RECORD" color={TAG.record} />
            <Tag text="METHODS & 1898 STANDARD · YASUOKA" color={TAG.scholar} />
          </div>
        </Wrap>
      );
    }

    /* s13 — the road from the workshop to the phone. */
    case "teletype": {
      /* The chain starts at the workshop (alphabetical keys) and shows the
       * order fixed only from the settled c.1882 layout on, matching s03,
       * s07 and s09. */
      const W = 1560;
      const H = 420;
      const nodes = [
        { y: "1868", t: "MILWAUKEE", t2: "ALPHABETICAL", keys: "ABCDEF", dev: "paper" },
        { y: "c.1882", t: "QWERTY", t2: "SETTLED", keys: "QWERTY", dev: "paper" },
        { y: "1910s", t: "TELETYPE", t2: "MACHINES", keys: "QWERTY", dev: "roll" },
        { y: "1940s–70s", t: "COMPUTER", t2: "TERMINALS", keys: "QWERTY", dev: "screen" },
        { y: "TODAY", t: "LAPTOP", t2: "& PHONE", keys: "QWERTY", dev: "phone" },
      ];
      const nx = (i: number) => 150 + i * 315;
      const travel = (frame / (d * 0.5)) % 1;
      const px = nx(0) + travel * (nx(4) - nx(0));
      const reached = lin(frame, d, 0.0, 0.85) * 4;
      const typingKey = Math.floor(frame / 7) % 6;
      return (
        <Wrap gap={24}>
          <Kicker text="FROM A WORKSHOP TO YOUR PHONE" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <line x1={nx(0)} y1={150} x2={nx(4)} y2={150} stroke="rgba(255,255,255,0.15)" strokeWidth={4} />
            <line x1={nx(0)} y1={150} x2={nx(0) + (reached / 4) * (nx(4) - nx(0))} y2={150} stroke={C.cyan} strokeWidth={4} />
            <circle cx={px} cy={150} r={10} fill={C.amber} />
            {nodes.map((n, i) => {
              const on = reached >= i - 0.05;
              const x = nx(i);
              const old = i === 0;
              const accent = old ? C.amber : C.cyan;
              return (
                <g key={i}>
                  <rect x={x - 130} y={70} width={260} height={160} rx={n.dev === "phone" ? 30 : 18} fill={C.panel} stroke={on ? accent : C.panelEdge} strokeWidth={2.5} />
                  {n.dev === "screen" || n.dev === "phone" ? (
                    <g>
                      <rect x={x - 100} y={84} width={200} height={56} rx={8} fill="#0B0D14" stroke={on ? C.dim : C.panelEdge} strokeWidth={2} />
                      <rect x={x - 86 + ((frame / 6) % 8) * 10} y={102} width={8} height={20} fill={C.cyan} opacity={on && Math.floor(frame / 10) % 2 === 0 ? 0.9 : 0.15} />
                    </g>
                  ) : (
                    <g>
                      <rect x={x - 80} y={84} width={160} height={56} rx={4} fill={on ? "#D9DCE5" : "#2A2E3A"} opacity={0.85} />
                      {n.dev === "roll" ? <rect x={x - 96} y={136} width={192} height={10} rx={5} fill={C.dim} /> : null}
                    </g>
                  )}
                  {n.keys.split("").map((ch, c) => {
                    const lit = on && c === typingKey;
                    return (
                      <g key={c}>
                        <rect x={x - 111 + c * 38} y={158} width={34} height={38} rx={5} fill={lit ? accent : "#1E2230"} stroke={C.panelEdge} strokeWidth={1.5} />
                        <text x={x - 94 + c * 38} y={186} textAnchor="middle" fill={lit ? C.bg : on ? C.text : C.dim} fontFamily={F.mono} fontWeight={700} fontSize={26}>
                          {ch}
                        </text>
                      </g>
                    );
                  })}
                  <text x={x} y={290} textAnchor="middle" fill={on ? accent : C.dim} fontFamily={F.mono} fontWeight={700} fontSize={30}>
                    {n.y}
                  </text>
                  <text x={x} y={334} textAnchor="middle" fill={on ? C.text : C.dim} fontFamily={F.mono} fontSize={27}>
                    {n.t}
                  </text>
                  <text x={x} y={370} textAnchor="middle" fill={on ? (old ? C.amber : C.text) : C.dim} fontFamily={F.mono} fontSize={27}>
                    {n.t2}
                  </text>
                </g>
              );
            })}
          </svg>
          <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
            <Big size={38}>Same letter order from c.1882 on.</Big>
            <Tag text="TELETYPE DATES · YASUOKA" color={TAG.scholar} />
          </div>
        </Wrap>
      );
    }

    /* s14 — the "better layout" story, and why it is disputed. */
    case "dvorak": {
      const qh = rowShare(LMOD.rows[1]);
      const dh = rowShare(LDVK.rows[1]);
      const pulse = 0.5 + 0.5 * Math.sin(frame / 8);
      const lookFor = (lay: Layout) => (ch: string): Look => {
        const home = lay.rows[1].includes(ch);
        const f = FREQ[ch] ?? 0;
        return {
          fill: home ? `rgba(34,211,238,${0.08 + (f / 12.7) * 0.55})` : "#10131B",
          stroke: home ? C.cyan : C.panelEdge,
          text: home ? C.text : C.dim,
          glow: home ? pulse * 0.4 : 0,
        };
      };
      const cards = [
        { y: "1936", t: "Dvorak patents his layout", tag: "PATENT RECORD", c: TAG.patent, at: 0.05 },
        { y: "1944", t: "Navy study: a clear win. Liebowitz & Margolis: Dvorak ran it", tag: "DISPUTED", c: TAG.disputed, at: 0.3 },
        { y: "1956", t: "Controlled GSA test by Earle Strong: switching did not pay off", tag: "GOVERNMENT STUDY", c: TAG.gov, at: 0.62 },
      ];
      return (
        <Wrap gap={22}>
          <Kicker text="IS THERE A BETTER LAYOUT?" />
          <div style={{ display: "flex", gap: 60, alignItems: "flex-start" }}>
            {[
              { n: "QWERTY", lay: LMOD, s: qh },
              { n: "DVORAK", lay: LDVK, s: dh },
            ].map((k) => (
              <div key={k.n} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <Keys a={k.lay} size={58} gap={8} W={690} H={210} look={lookFor(k.lay)} font={28} />
                <Small color={C.text} size={28}>
                  {k.n} · HOME ROW CARRIES <span style={{ color: C.cyan }}>{Math.round(k.s)}%</span> OF LETTERS
                </Small>
              </div>
            ))}
          </div>
          <Tag text="HOME-ROW SHARE: OUR ARITHMETIC · NOT A SPEED MEASUREMENT" color={TAG.ours} />
          <div style={{ display: "flex", gap: 22 }}>
            {cards.map((c) => (
              <Card key={c.y} at={c.at * d} color={c.c} width={500} pad="16px 22px">
                <Big size={42} mono color={c.c}>
                  {c.y}
                </Big>
                <div style={{ margin: "4px 0 10px", minHeight: 150 }}>
                  <Small color={C.text} size={27}>
                    {c.t}
                  </Small>
                </div>
                <Tag text={c.tag} color={c.c} />
              </Card>
            ))}
          </div>
        </Wrap>
      );
    }

    /* s15 — the stakes: a real cost against an unsettled gain. */
    case "stakes": {
      const W = 1400;
      const H = 430;
      const cx = 700;
      const cy = 110;
      const ang = -9 + Math.sin(frame / 22) * 2.2;
      const rad = (ang * Math.PI) / 180;
      const arm = 420;
      const Lx = cx - Math.cos(rad) * arm;
      const Ly = cy - Math.sin(rad) * arm;
      const Rx = cx + Math.cos(rad) * arm;
      const Ry = cy + Math.sin(rad) * arm;
      const pan = (x: number, y: number, color: string, a: string, b: string) => (
        <g>
          <line x1={x} y1={y} x2={x - 150} y2={y + 110} stroke={C.dim} strokeWidth={2} />
          <line x1={x} y1={y} x2={x + 150} y2={y + 110} stroke={C.dim} strokeWidth={2} />
          <rect x={x - 190} y={y + 110} width={380} height={120} rx={16} fill={C.panel} stroke={color} strokeWidth={3} />
          <text x={x} y={y + 160} textAnchor="middle" fill={color} fontFamily={F.mono} fontWeight={700} fontSize={34}>
            {a}
          </text>
          <text x={x} y={y + 204} textAnchor="middle" fill={C.text} fontFamily={F.mono} fontSize={28}>
            {b}
          </text>
        </g>
      );
      const q = Math.floor(frame / 15) % 2 === 0;
      return (
        <Wrap gap={22}>
          <Kicker text="WHAT IT MEANS FOR YOU" />
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <polygon points={`${cx - 50},${H - 10} ${cx + 50},${H - 10} ${cx},${cy + 10}`} fill="#1A1D27" stroke={C.panelEdge} strokeWidth={2} />
            <line x1={Lx} y1={Ly} x2={Rx} y2={Ry} stroke={C.text} strokeWidth={8} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={12} fill={C.amber} />
            {pan(Lx, Ly, C.amber, "COST", "WEEKS OF RETRAINING")}
            {pan(Rx, Ry, C.violet, `GAIN ${q ? "?" : " "}`, "STILL ARGUED OVER")}
          </svg>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
            <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
              <Small color={C.text} size={28}>
                STRONG'S RETRAINED TYPISTS: 25+ DAYS TO REGAIN THEIR OLD SPEED
              </Small>
              <Tag text="GOVERNMENT STUDY" color={TAG.gov} />
            </div>
            <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
              <Small color={C.text} size={28}>
                DVORAK'S SUPPORTERS DISPUTE THAT CRITIQUE
              </Small>
              <Tag text="DISPUTED" color={TAG.disputed} />
            </div>
          </div>
        </Wrap>
      );
    }

    /* s16 — the reversal, restated. */
    case "end": {
      const msg = "QWERTY";
      const ty = typing(frame, msg, 3);
      const row = L(["Q W E R T Y"], [0]);
      const look = (ch: string): Look => (ch === ty.ch ? { press: ty.press, stroke: C.cyan, text: C.cyan, glow: 1 } : { text: C.dim });
      const chips = [
        { t: "TELEGRAPH OPERATORS", tag: "ARGUED", c: TAG.scholar },
        { t: "A GUN MAKER'S FACTORY", tag: "RECORD: REMINGTON", c: TAG.record },
        { t: "PATENT TACTICS", tag: "ARGUED", c: TAG.scholar },
      ];
      return (
        <Wrap gap={30}>
          <Statement lines={p.lines ?? []} accent={1} size={84} />
          <div style={{ display: "flex", gap: 22 }}>
            {chips.map((c, i) => (
              <Card key={c.t} at={0.35 * d + i * 10} color={C.panelEdge} pad="16px 24px">
                <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>
                  <Small color={C.text} size={28}>
                    {c.t}
                  </Small>
                  <Tag text={c.tag} color={c.c} />
                </div>
              </Card>
            ))}
          </div>
          <Keys a={row} size={84} gap={12} W={700} H={110} look={look} />
        </Wrap>
      );
    }

    default:
      return (
        <Wrap>
          <Statement lines={p.lines ?? []} />
        </Wrap>
      );
  }
};
