import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { Ground } from "../../kit/film";
import { lin, ph, rnd } from "../../kit/core";

export type Kind =
  | "title"
  | "pump"
  | "ports"
  | "origin"
  | "handshake"
  | "ceiling"
  | "cable"
  | "pps"
  | "pixel"
  | "halves"
  | "cccv"
  | "heat"
  | "controller"
  | "fix"
  | "end";

/* Every scene is one 1920x1080 SVG, so positions are exact. The bottom 110px
 * belong to the progress rail: nothing is drawn below y = 950. */

/* ------------------------------------------------------------- primitives -- */

type Anchor = "start" | "middle" | "end";

const T: React.FC<{
  x: number;
  y: number;
  s?: number;
  c?: string;
  a?: Anchor;
  w?: number;
  mono?: boolean;
  o?: number;
  ls?: number;
  children: React.ReactNode;
}> = ({ x, y, s = 28, c = C.text, a = "start", w = 400, mono = true, o = 1, ls = 0, children }) => (
  <text
    x={x}
    y={y}
    textAnchor={a}
    fill={c}
    opacity={o}
    fontFamily={mono ? F.mono : F.sans}
    fontSize={s}
    fontWeight={w}
    letterSpacing={ls}
  >
    {children}
  </text>
);

const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  c?: string;
  fill?: string;
  r?: number;
  o?: number;
  dash?: string;
  sw?: number;
}> = ({ x, y, w, h, c = C.panelEdge, fill = C.panel, r = 18, o = 1, dash, sw = 2 }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={c} strokeWidth={sw} opacity={o} strokeDasharray={dash} />
);

/* Entrance: fade and rise over a fraction window of the scene. */
const In: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);
  const p = ph(frame, d, a, b ?? a + 0.08);
  return (
    <g opacity={p} transform={`translate(0 ${(1 - p) * 20})`}>
      {children}
    </g>
  );
};

/* Source / qualifier label, drawn next to the number it qualifies. */
const Tag: React.FC<{ x: number; y: number; text: string; c?: string; a?: Anchor }> = ({
  x,
  y,
  text,
  c = C.dim,
  a = "start",
}) => {
  const w = text.length * 15.8 + 32;
  const left = a === "start" ? x : a === "middle" ? x - w / 2 : x - w;
  return (
    <g>
      <rect x={left} y={y - 30} width={w} height={42} rx={8} fill={C.bgLift} stroke={c} strokeOpacity={0.55} strokeWidth={1.5} />
      <T x={left + w / 2} y={y} s={26} c={c} a="middle">
        {text}
      </T>
    </g>
  );
};

/* Dots travelling along a straight wire. Speed is in pixels per frame. */
const Flow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  c?: string;
  n?: number;
  speed?: number;
  r?: number;
  o?: number;
  wire?: boolean;
}> = ({ x1, y1, x2, y2, c = C.cyan, n = 6, speed = 5, r = 9, o = 1, wire = true }) => {
  const frame = useCurrentFrame();
  const len = Math.max(1, Math.hypot(x2 - x1, y2 - y1));
  return (
    <g opacity={o}>
      {wire ? <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeOpacity={0.25} strokeWidth={r * 2.4} strokeLinecap="round" /> : null}
      {Array.from({ length: n }, (_, i) => {
        const t = ((frame * speed) / len + i / n) % 1;
        return <circle key={i} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={r} fill={c} />;
      })}
    </g>
  );
};

const Charger: React.FC<{ x: number; y: number; w?: number; h?: number; big: string; small?: string; c?: string }> = ({
  x,
  y,
  w = 300,
  h = 220,
  big,
  small,
  c = C.amber,
}) => (
  <g>
    <rect x={x + w * 0.24} y={y - 46} width={22} height={50} rx={5} fill={C.dim} />
    <rect x={x + w * 0.68} y={y - 46} width={22} height={50} rx={5} fill={C.dim} />
    <Box x={x} y={y} w={w} h={h} c={c} r={34} sw={3} />
    <T x={x + w / 2} y={y + h / 2 + (small ? 4 : 22)} s={66} a="middle" w={800}>
      {big}
    </T>
    {small ? (
      <T x={x + w / 2} y={y + h / 2 + 58} s={26} c={c} a="middle">
        {small}
      </T>
    ) : null}
  </g>
);

const Phone: React.FC<{ x: number; y: number; w?: number; h?: number; level?: number; c?: string }> = ({
  x,
  y,
  w = 240,
  h = 440,
  level = 0.4,
  c = C.cyan,
}) => {
  const frame = useCurrentFrame();
  const inner = h - 60;
  const lv = Math.max(0.03, Math.min(1, level));
  return (
    <g>
      <Box x={x} y={y} w={w} h={h} c={c} r={38} sw={4} />
      <rect x={x + w / 2 - 36} y={y + 14} width={72} height={10} rx={5} fill={C.panelEdge} />
      <rect x={x + 18} y={y + 36 + inner * (1 - lv)} width={w - 36} height={inner * lv} rx={16} fill={C.green} opacity={0.2} />
      <rect
        x={x + 18}
        y={y + 36 + inner * (1 - lv) + Math.sin(frame / 9) * 4}
        width={w - 36}
        height={6}
        rx={3}
        fill={C.green}
        opacity={0.85}
      />
    </g>
  );
};

/* Frame: kicker, headline, slow push, and a light band that keeps crossing. */
const Scene: React.FC<{ kicker: string; head?: string; children: React.ReactNode }> = ({ kicker, head, children }) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);
  const p = frame / d;
  const sweep = ((frame * 5) % 2600) - 340;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Ground />
      <AbsoluteFill
        style={{
          transform: `scale(${1 + p * 0.035}) translate(${Math.sin(p * Math.PI * 2) * 10}px, ${(0.5 - p) * 8}px)`,
        }}
      >
        <svg width={1920} height={1080} viewBox="0 0 1920 1080">
          <defs>
            <linearGradient id="band" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#22D3EE" stopOpacity="0" />
              <stop offset="0.5" stopColor="#22D3EE" stopOpacity="0.07" />
              <stop offset="1" stopColor="#22D3EE" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x={sweep} y={0} width={340} height={1080} fill="url(#band)" />
          <T x={120} y={104} s={27} c={C.cyan} ls={6}>
            {kicker}
          </T>
          {head ? (
            <T x={120} y={176} s={56} mono={false} w={800}>
              {head}
            </T>
          ) : null}
          {children}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------------- scenes -- */

const Title: React.FC<{ frame: number; d: number }> = ({ frame, d }) => {
  const taken = 20 + Math.sin(frame / 11) * 0.6;
  const gy = (watts: number) => 850 - (watts / 100) * 390;
  return (
    <Scene kicker="WHY DOES MY PHONE CHARGE SLOWLY?">
      <T x={120} y={218} s={78} mono={false} w={800}>
        The number on your charger isn&apos;t a speed.
      </T>
      <In a={0.14}>
        <T x={120} y={314} s={78} mono={false} w={800} c={C.cyan}>
          It&apos;s a ceiling.
        </T>
      </In>
      <Charger x={150} y={550} big="100 W" small="PRINTED RATING" />
      <Flow x1={450} y1={660} x2={920} y2={660} n={3} speed={5} />
      <T x={685} y={620} s={30} c={C.cyan} a="middle">
        ONLY 20 W FLOWS
      </T>
      <Phone x={920} y={430} w={230} h={430} level={lin(frame, d, 0, 1) * 0.35 + 0.25} />
      <Box x={1420} y={gy(100)} w={110} h={390} r={10} />
      <rect x={1426} y={gy(taken)} width={98} height={850 - gy(taken) - 6} rx={6} fill={C.cyan} />
      <line x1={1330} y1={gy(100)} x2={1620} y2={gy(100)} stroke={C.amber} strokeWidth={6} strokeDasharray="18 12" strokeDashoffset={-frame * 2} />
      <T x={1550} y={gy(100) + 44} s={34} c={C.amber} w={700}>
        CEILING
      </T>
      <T x={1550} y={gy(100) + 84} s={30} c={C.amber}>
        100 W
      </T>
      <T x={1550} y={gy(20) + 8} s={34} c={C.cyan} w={700}>
        TAKEN
      </T>
      <T x={1550} y={gy(20) + 48} s={30} c={C.cyan}>
        20 W
      </T>
      <Tag x={150} y={925} text="ILLUSTRATIVE EXAMPLE" />
    </Scene>
  );
};

const Pump: React.FC<{ frame: number; d: number }> = ({ frame, d }) => {
  const strike = lin(frame, d, 0.34, 0.42);
  const push = (frame % 24) / 24;
  return (
    <Scene kicker="THE PICTURE MOST OF US CARRY" head="A charger is not a pump.">
      <In a={0}>
        <Box x={120} y={240} w={720} h={660} />
        <T x={160} y={300} s={30} c={C.dim} ls={4}>
          WHAT WE PICTURE
        </T>
        <Charger x={170} y={450} w={240} h={200} big="BIG" small="PUSHES" />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M ${440 + i * 80 + push * 80} 500 l 60 50 l -60 50`}
            fill="none"
            stroke={C.amber}
            strokeWidth={18}
            strokeLinecap="round"
            opacity={0.35 + 0.2 * i}
          />
        ))}
        <Phone x={640} y={400} w={160} h={300} level={0.55} c={C.dim} />
        <T x={480} y={800} s={34} a="middle" w={700}>
          &quot;bigger = pushes harder&quot;
        </T>
        <line x1={200} y1={789} x2={200 + 560 * strike} y2={789} stroke={C.red} strokeWidth={4} />
      </In>
      <In a={0.16}>
        <Box x={900} y={240} w={900} h={660} c={C.cyan} />
        <T x={940} y={300} s={30} c={C.cyan} ls={4}>
          WHAT HAPPENS
        </T>
        <Charger x={950} y={440} w={240} h={300} big="100 W" small="OFFERS" />
        <Phone x={1550} y={400} w={200} h={380} level={0.2 + 0.4 * lin(frame, d, 0, 1)} />
      </In>
      <In a={0.24}>
        <Flow x1={1210} y1={470} x2={1530} y2={470} c={C.amber} n={2} speed={4} r={7} />
        <T x={1370} y={436} s={30} c={C.amber} a="middle">
          1. HERE IS MY MENU
        </T>
      </In>
      <In a={0.34}>
        <Flow x1={1530} y1={590} x2={1210} y2={590} c={C.violet} n={2} speed={4} r={7} />
        <T x={1370} y={556} s={30} c={C.violet} a="middle">
          2. I&apos;LL TAKE THIS
        </T>
      </In>
      <In a={0.44}>
        <Flow x1={1210} y1={710} x2={1530} y2={710} n={5} speed={6} r={10} />
        <T x={1370} y={676} s={30} c={C.cyan} a="middle">
          3. POWER
        </T>
        <T x={1350} y={850} s={34} a="middle" w={700}>
          The phone decides what to take.
        </T>
      </In>
      <Tag x={120} y={945} text="SCHEMATIC" />
    </Scene>
  );
};

const Ports: React.FC<{ frame: number; d: number }> = () => {
  const frame = useCurrentFrame();
  const rows = [
    { y: 300, name: "BASIC USB 2.0 PORT", math: "5 V x 0.5 A", w: 2.5, c: C.dim, at: 0.02 },
    { y: 450, name: "USB-C, MIDDLE SIGNAL", math: "5 V x 1.5 A", w: 7.5, c: C.violet, at: 0.18 },
    { y: 600, name: "USB-C, TOP SIGNAL", math: "5 V x 3 A", w: 15, c: C.cyan, at: 0.3 },
  ];
  const full = 740;
  return (
    <Scene kicker="WHERE EVERY CONNECTION STARTS" head="Plug in, and you get 5 volts.">
      {rows.map((r) => {
        const bw = (r.w / 15) * full;
        return (
          <In key={r.name} a={r.at}>
            <T x={120} y={r.y + 36} s={30} c={r.c} w={700}>
              {r.name}
            </T>
            <T x={120} y={r.y + 78} s={28} c={C.dim}>
              {r.math}
            </T>
            <Box x={620} y={r.y} w={full} h={90} r={12} />
            <rect x={620} y={r.y} width={bw} height={90} rx={12} fill={r.c} opacity={0.32} />
            <Flow x1={632} y1={r.y + 45} x2={608 + bw} y2={r.y + 45} c={r.c} n={Math.max(2, Math.round(r.w / 1.8))} speed={2 + r.w / 3} r={8} wire={false} />
            <T x={1400} y={r.y + 64} s={58} w={800}>
              {`${r.w} W`}
            </T>
          </In>
        );
      })}
      <In a={0.42}>
        <Box x={120} y={740} w={1680} h={110} c={C.amber} fill={C.bgLift} dash="16 10" />
        <T x={160} y={808} s={38} c={C.amber} w={700}>
          ABOVE 15 W: THE TWO ENDS HAVE TO NEGOTIATE
        </T>
        <Flow x1={1280} y1={795} x2={1740} y2={795} c={C.amber} n={4} speed={4} r={7 + Math.sin(frame / 10)} />
      </In>
      <Tag x={120} y={925} text="CURRENTS: USB SPEC FIGURES (TI DOCS)" />
      <Tag x={1800} y={925} a="end" text="WATTS: OUR ARITHMETIC" />
    </Scene>
  );
};

const Origin: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  /* A repeating voltage trace: 5 V, a burst of messages, then up. */
  const t = (frame % 150) / 150;
  const px = (u: number) => 960 + u * 800;
  const trace = `M ${px(0)} 720 L ${px(0.5)} 720 L ${px(0.64)} 400 L ${px(1)} 400`;
  const vy = t < 0.5 ? 720 : t < 0.64 ? 720 - ((t - 0.5) / 0.14) * 320 : 400;
  return (
    <Scene kicker="ORIGIN" head="USB Power Delivery: agree first, then turn it up.">
      <In a={0}>
        <T x={120} y={360} s={104} mono={false} w={800} c={C.amber}>
          JULY 2012
        </T>
        <T x={124} y={430} s={34} w={700}>
          USB POWER DELIVERY ANNOUNCED
        </T>
        <T x={124} y={485} s={28} c={C.dim}>
          by the USB 3.0 and USB 2.0
        </T>
        <T x={124} y={525} s={28} c={C.dim}>
          Promoter Groups
        </T>
      </In>
      <In a={0.28}>
        <T x={124} y={640} s={30} c={C.dim}>
          NEW LIMIT
        </T>
        <T x={120} y={760} s={120} mono={false} w={800} c={C.cyan}>
          100 W
        </T>
        <Tag x={124} y={850} text="PRESS: ENGADGET, 23 JUL 2012" />
      </In>
      <In a={0.14}>
        <Box x={920} y={280} w={880} h={580} />
        <path d={trace} fill="none" stroke={C.cyan} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={px(t)} cy={vy} r={18} fill={C.cyan} />
        <circle cx={px(t)} cy={vy} r={34} fill={C.cyan} opacity={0.18} />
        <T x={970} y={780} s={32}>
          5 V
        </T>
        <T x={1750} y={375} s={32} a="end">
          HIGHER VOLTAGE
        </T>
        {Array.from({ length: 5 }, (_, i) => {
          const on = t > 0.18 + i * 0.06 && t < 0.5;
          return (
            <rect key={i} x={px(0.18 + i * 0.062)} y={i % 2 ? 640 : 600} width={30} height={i % 2 ? 50 : 90} rx={6} fill={C.violet} opacity={on ? 1 : 0.25} />
          );
        })}
        <T x={px(0.33)} y={560} s={30} c={C.violet} a="middle">
          AGREE
        </T>
        <T x={1360} y={835} s={26} c={C.dim} a="middle">
          SCHEMATIC: VOLTAGE OVER TIME
        </T>
      </In>
    </Scene>
  );
};

const Handshake: React.FC<{ frame: number; d: number }> = ({ frame, d }) => {
  const L = 380;
  const R = 1540;
  const msgs = [
    { y: 400, dir: 1, name: "Source_Capabilities", note: "the menu", c: C.amber, at: 0.1 },
    { y: 560, dir: -1, name: "Request", note: "\"line 2, please\" (9 V)", c: C.violet, at: 0.3 },
    { y: 690, dir: 1, name: "Accept", note: "\"agreed\"", c: C.cyan, at: 0.4 },
    { y: 820, dir: 1, name: "PS_RDY", note: "9 V is now live", c: C.green, at: 0.48 },
  ];
  const menu = ["5 V · 3 A", "9 V · 3 A", "15 V · 3 A", "20 V · 3.25 A"];
  const active = Math.floor((frame % 120) / 30);
  return (
    <Scene kicker="THE CONVERSATION" head="Menu, request, accept, ready.">
      <T x={L} y={260} s={36} a="middle" c={C.amber} w={700}>
        CHARGER
      </T>
      <T x={R} y={260} s={36} a="middle" c={C.cyan} w={700}>
        PHONE
      </T>
      <line x1={L} y1={285} x2={L} y2={860} stroke={C.panelEdge} strokeWidth={6} />
      <line x1={R} y1={285} x2={R} y2={860} stroke={C.panelEdge} strokeWidth={6} />
      {msgs.map((m, i) => {
        const x1 = m.dir > 0 ? L : R;
        const x2 = m.dir > 0 ? R : L;
        const t = ((frame % 30) / 30);
        const live = frame / d > 0.55 ? active === i : true;
        return (
          <In key={m.name} a={m.at}>
            <line x1={x1} y1={m.y} x2={x2} y2={m.y} stroke={m.c} strokeWidth={live ? 6 : 3} />
            <path d={`M ${x2 - m.dir * 30} ${m.y - 18} L ${x2} ${m.y} L ${x2 - m.dir * 30} ${m.y + 18}`} fill="none" stroke={m.c} strokeWidth={6} />
            <T x={560} y={m.y - 20} s={32} c={m.c} w={700}>
              {`${i + 1}. ${m.name}`}
            </T>
            <T x={1360} y={m.y - 20} s={28} c={C.dim} a="end">
              {m.note}
            </T>
            {live ? <circle cx={x1 + (x2 - x1) * t} cy={m.y} r={14} fill={m.c} /> : null}
          </In>
        );
      })}
      <In a={0.14}>
        {menu.map((m, i) => (
          <g key={m}>
            <Box x={548 + i * 232} y={425} w={218} h={60} r={10} c={i === 1 && frame / d > 0.3 ? C.violet : C.panelEdge} sw={i === 1 && frame / d > 0.3 ? 5 : 2} />
            <T x={657 + i * 232} y={465} s={26} a="middle">
              {m}
            </T>
          </g>
        ))}
      </In>
      <Tag x={120} y={925} text="MESSAGE NAMES: USB PD SPEC, VIA TI SLVA842" />
      <Tag x={1800} y={925} a="end" text="MENU VALUES: ILLUSTRATIVE" />
    </Scene>
  );
};

const Ceiling: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  const base = 800;
  const hy = (w: number) => base - w * 5.1;
  const cols = [
    { x: 190, rating: 20, got: 20, at: 0.02 },
    { x: 440, rating: 30, got: 27, at: 0.12 },
    { x: 690, rating: 100, got: 27, at: 0.22 },
  ];
  return (
    <Scene kicker="THE PHONE'S OWN LIMIT WINS" head="Take the smaller of the two numbers.">
      {cols.map((k) => (
        <In key={k.x} a={k.at}>
          <rect x={k.x} y={hy(k.rating)} width={150} height={base - hy(k.rating)} rx={10} fill="none" stroke={C.amber} strokeWidth={4} strokeDasharray="14 9" strokeDashoffset={-frame} />
          <rect x={k.x + 12} y={hy(k.got)} width={126} height={base - hy(k.got) - 6} rx={6} fill={C.cyan} opacity={0.4} />
          <Flow x1={k.x + 75} y1={base - 16} x2={k.x + 75} y2={hy(k.got) + 14} n={3} speed={2.5} r={9} wire={false} />
          <T x={k.x + 75} y={850} s={30} a="middle" c={C.amber}>
            {`${k.rating} W`}
          </T>
          <T x={k.x + 75} y={890} s={30} a="middle" c={C.cyan} w={700}>
            {`gets ${k.got} W`}
          </T>
        </In>
      ))}
      <In a={0.18}>
        <line x1={150} y1={hy(27)} x2={900} y2={hy(27)} stroke={C.pink} strokeWidth={5} />
        <T x={170} y={hy(27) - 70} s={30} c={C.pink} w={700}>
          THIS PHONE: 27 W MAX
        </T>
        <path d={`M 190 ${hy(27) - 55} L 190 ${hy(27) - 8}`} stroke={C.pink} strokeWidth={3} />
      </In>
      <In a={0.4}>
        <Box x={1010} y={270} w={790} h={560} />
        <T x={1050} y={330} s={30} c={C.dim} ls={3}>
          MISSING LINE ON THE MENU
        </T>
        <T x={1050} y={400} s={34} c={C.violet} w={700}>
          Phone wants: 9 V · 3 A
        </T>
        <T x={1050} y={455} s={34} c={C.violet}>
          = 27 W
        </T>
        <T x={1050} y={550} s={34} c={C.amber} w={700}>
          Charger only has: 5 V · 3 A
        </T>
        <Flow x1={1065} y1={620} x2={1735} y2={620} c={C.amber} n={4} speed={3} />
        <T x={1050} y={725} s={34}>
          Phone settles for
        </T>
        <T x={1050} y={795} s={64} w={800} c={C.cyan}>
          15 W
        </T>
        <T x={1280} y={792} s={28} c={C.dim}>
          OUR ARITHMETIC
        </T>
      </In>
      <Tag x={1800} y={925} a="end" text="ILLUSTRATIVE PHONE AND CHARGERS" />
    </Scene>
  );
};

const Cable: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  const rows = [
    { y: 300, name: "ORDINARY USB-C CABLE", amps: "3 A", math: "20 V x 3 A = 60 W", chip: false, c: C.violet, at: 0.04, n: 4 },
    { y: 600, name: "CABLE WITH E-MARKER CHIP", amps: "5 A", math: "20 V x 5 A = 100 W", chip: true, c: C.cyan, at: 0.28, n: 7 },
  ];
  return (
    <Scene kicker="THE CABLE GETS A VOTE" head="No marker chip, no more than 3 amps.">
      {rows.map((r) => (
        <In key={r.name} a={r.at}>
          <T x={120} y={r.y} s={32} c={r.c} w={700}>
            {r.name}
          </T>
          <Charger x={120} y={r.y + 70} w={250} h={160} big="100 W" />
          <Flow x1={385} y1={r.y + 150} x2={1010} y2={r.y + 150} c={r.c} n={r.n} speed={r.chip ? 8 : 5} r={r.chip ? 15 : 10} />
          {r.chip ? (
            <g>
              <Box x={610} y={r.y + 105} w={170} h={90} r={12} c={C.green} sw={4} />
              <T x={695} y={r.y + 160} s={28} a="middle" c={C.green} w={700}>
                E-MARK
              </T>
              <circle cx={695} cy={r.y + 150} r={70 + ((frame % 45) / 45) * 50} fill="none" stroke={C.green} strokeWidth={3} opacity={1 - (frame % 45) / 45} />
            </g>
          ) : null}
          <Phone x={1030} y={r.y + 40} w={120} h={220} level={0.3 + 0.2 * Math.sin(frame / 60)} c={r.c} />
          <T x={1230} y={r.y + 140} s={84} w={800}>
            {r.amps}
          </T>
          <T x={1440} y={r.y + 110} s={28} c={C.dim}>
            AT MOST
          </T>
          <T x={1230} y={r.y + 220} s={36} c={r.c}>
            {r.math}
          </T>
        </In>
      ))}
      <Tag x={120} y={940} text="3 A RULE: USB TYPE-C SPEC, VIA TI" />
      <Tag x={1800} y={940} a="end" text="WATTS: OUR ARITHMETIC" />
    </Scene>
  );
};

const Pps: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  const x0 = 180;
  const x1 = 1180;
  const yv = (v: number) => 780 - (v - 5) * 62;
  /* ILLUSTRATIVE request curve: the phone creeps the voltage upward. */
  const vAt = (u: number) => 8 + u * 2.2 + Math.sin(u * 14) * 0.08;
  const N = 60;
  let path = "";
  for (let i = 0; i < N; i++) {
    const u0 = i / N;
    const u1 = (i + 1) / N;
    const y = yv(vAt(u0));
    path += `${i ? "L" : "M"} ${x0 + u0 * (x1 - x0)} ${y} L ${x0 + u1 * (x1 - x0)} ${y} `;
  }
  const t = (frame % 180) / 180;
  const cx = x0 + t * (x1 - x0);
  return (
    <Scene kicker="PROGRAMMABLE POWER SUPPLY (PPS)" head="A dial instead of a menu.">
      <In a={0}>
        <Box x={120} y={240} w={1120} h={620} />
        {[5, 9, 12].map((v) => (
          <g key={v}>
            <line x1={x0} y1={yv(v)} x2={x1} y2={yv(v)} stroke={C.faint} strokeWidth={2} strokeDasharray="10 10" />
            <T x={x0} y={yv(v) - 12} s={28} c={C.dim}>
              {v === 12 ? "12 V" : `${v} V  fixed step`}
            </T>
          </g>
        ))}
        <T x={x0} y={295} s={28} c={C.dim}>
          VOLTAGE OVER TIME (ILLUSTRATIVE)
        </T>
      </In>
      <In a={0.16}>
        <path d={path} fill="none" stroke={C.cyan} strokeWidth={7} />
        <circle cx={cx} cy={yv(vAt(t))} r={16} fill={C.cyan} />
        {Array.from({ length: 6 }, (_, i) => {
          const u = (i + 0.5) / 6;
          const hot = Math.abs(t - u) < 0.07;
          return (
            <g key={i} opacity={hot ? 1 : 0.45}>
              <line x1={x0 + u * (x1 - x0)} y1={yv(vAt(u)) + 100} x2={x0 + u * (x1 - x0)} y2={yv(vAt(u)) + 22} stroke={C.violet} strokeWidth={5} />
              <path d={`M ${x0 + u * (x1 - x0) - 14} ${yv(vAt(u)) + 40} l 14 -18 l 14 18`} fill="none" stroke={C.violet} strokeWidth={5} />
              <T x={x0 + u * (x1 - x0)} y={yv(vAt(u)) + 132} s={26} c={C.violet} a="middle">
                ask
              </T>
            </g>
          );
        })}
      </In>
      <In a={0.28}>
        <T x={1300} y={300} s={30} c={C.dim}>
          VOLTAGE STEP
        </T>
        <T x={1296} y={390} s={90} w={800} c={C.cyan}>
          20 mV
        </T>
        <T x={1300} y={470} s={30} c={C.dim}>
          CURRENT-LIMIT STEP
        </T>
        <T x={1296} y={560} s={90} w={800} c={C.cyan}>
          50 mA
        </T>
        <Tag x={1300} y={630} text="VENDOR DOCS: RENESAS" />
      </In>
      <In a={0.42}>
        <T x={1300} y={730} s={32} c={C.amber} w={700}>
          Charger without PPS?
        </T>
        <T x={1300} y={780} s={28}>
          The phone may use
        </T>
        <T x={1300} y={820} s={28}>
          a slower setting.
        </T>
      </In>
      <Tag x={120} y={925} text="PPS: PART OF USB PD 3.0 (USB-IF, JAN 2018)" />
    </Scene>
  );
};

const Pixel: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  const x0 = 520;
  const full = 1000;
  const rows = [
    { y: 300, name: "CHARGER RATING", sub: "Google 30 W charger", w: 30, c: C.amber, at: 0 },
    { y: 480, name: "PIXEL 6", sub: "peak draw", w: 21, c: C.cyan, at: 0.2 },
    { y: 660, name: "PIXEL 6 PRO", sub: "peak draw", w: 23, c: C.violet, at: 0.34 },
  ];
  return (
    <Scene kicker="THE EVIDENCE" head="A 30 W charger. A phone that peaks at 21 W.">
      {rows.map((r, i) => {
        const bw = (r.w / 30) * full;
        return (
          <In key={r.name} a={r.at}>
            <T x={120} y={r.y + 48} s={34} c={r.c} w={700}>
              {r.name}
            </T>
            <T x={120} y={r.y + 92} s={26} c={C.dim}>
              {r.sub}
            </T>
            <Box x={x0} y={r.y} w={full} h={120} r={12} />
            <rect x={x0} y={r.y} width={bw} height={120} rx={12} fill={r.c} opacity={0.3} />
            <Flow x1={x0 + 16} y1={r.y + 60} x2={x0 + bw - 16} y2={r.y + 60} c={r.c} n={Math.round(r.w / 3)} speed={r.w / 4} r={10} wire={false} />
            <T x={1560} y={r.y + 86} s={76} w={800}>
              {`${r.w} W`}
            </T>
            {i > 0 ? (
              <T x={x0 + full - 16} y={r.y + 72} s={28} c={C.dim} a="end">
                {i === 1 ? "70%" : "77%"}
              </T>
            ) : null}
          </In>
        );
      })}
      <line x1={x0 + full} y1={280} x2={x0 + full} y2={800} stroke={C.amber} strokeWidth={4} strokeDasharray="14 10" strokeDashoffset={-frame} />
      <In a={0.42}>
        <T x={x0} y={845} s={32}>
          Peak. Not the average over a whole charge.
        </T>
      </In>
      <Tag x={120} y={925} text="VENDOR DOCS: GOOGLE PIXEL COMMUNITY POST, 2021" />
      <Tag x={1800} y={925} a="end" text="PERCENTS: OUR ARITHMETIC" />
    </Scene>
  );
};

const Halves: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  const gx = (min: number) => 220 + (min / 60) * 1100;
  const gy = (pct: number) => 780 - pct * 5.6;
  const curve = `M ${gx(0)} ${gy(0)} C ${gx(10)} ${gy(19)}, ${gx(20)} ${gy(38)}, ${gx(30)} ${gy(50)} C ${gx(40)} ${gy(63)}, ${gx(50)} ${gy(74)}, ${gx(60)} ${gy(80)}`;
  const t = (frame % 150) / 150;
  const m = t * 60;
  const approx = m < 30 ? (m / 30) * 50 : 50 + ((m - 30) / 30) * 30;
  return (
    <Scene kicker="AND THE PEAK DOES NOT LAST" head="Same half hour. Much less battery.">
      <In a={0}>
        <line x1={gx(0)} y1={gy(0)} x2={gx(60)} y2={gy(0)} stroke={C.dim} strokeWidth={3} />
        <line x1={gx(0)} y1={gy(0)} x2={gx(0)} y2={gy(90)} stroke={C.dim} strokeWidth={3} />
        {[0, 30, 60].map((v) => (
          <T key={v} x={gx(v)} y={825} s={28} c={C.dim} a="middle">
            {`${v} min`}
          </T>
        ))}
        {[50, 80].map((v) => (
          <g key={v}>
            <line x1={gx(0)} y1={gy(v)} x2={gx(60)} y2={gy(v)} stroke={C.faint} strokeWidth={2} strokeDasharray="8 10" />
            <T x={gx(0) - 16} y={gy(v) + 10} s={28} c={C.dim} a="end">
              {`${v}%`}
            </T>
          </g>
        ))}
        <path d={curve} fill="none" stroke={C.cyan} strokeWidth={8} />
        <circle cx={gx(m)} cy={gy(approx)} r={18} fill={C.green} />
        <circle cx={gx(30)} cy={gy(50)} r={12} fill={C.cyan} />
        <circle cx={gx(60)} cy={gy(80)} r={12} fill={C.cyan} />
      </In>
      <rect x={gx(0)} y={gy(0) - 14} width={gx(m) - gx(0)} height={12} fill={C.green} opacity={0.6} />
      <In a={0.18}>
        <Box x={1420} y={260} w={380} h={250} c={C.cyan} />
        <T x={1610} y={315} s={28} c={C.dim} a="middle">
          FIRST 30 MIN
        </T>
        <T x={1610} y={430} s={110} w={800} c={C.cyan} a="middle">
          +50
        </T>
        <T x={1610} y={482} s={28} c={C.dim} a="middle">
          points
        </T>
      </In>
      <In a={0.36}>
        <Box x={1420} y={540} w={380} h={250} c={C.amber} />
        <T x={1610} y={595} s={28} c={C.dim} a="middle">
          NEXT 30 MIN
        </T>
        <T x={1610} y={710} s={110} w={800} c={C.amber} a="middle">
          +30
        </T>
        <T x={1610} y={762} s={28} c={C.dim} a="middle">
          points
        </T>
      </In>
      <Tag x={120} y={925} text="GOOGLE, PIXEL 6: UP TO 50% ~30 MIN, 80% ~1 H" />
      <Tag x={1800} y={925} a="end" text="CURVE: SCHEMATIC · +30: OUR ARITHMETIC" />
    </Scene>
  );
};

const CcCv: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  const x0 = 200;
  const xk = 960;
  const x1 = 1740;
  const cur = (x: number) => (x < xk ? 420 : 780 - 360 * Math.exp(-(x - xk) / 250));
  const volt = (x: number) => (x < xk ? 700 - 360 * Math.pow((x - x0) / (xk - x0), 0.7) : 340);
  const pts = (f: (x: number) => number) =>
    Array.from({ length: 155 }, (_, i) => {
      const x = x0 + (i / 154) * (x1 - x0);
      return `${i ? "L" : "M"} ${x.toFixed(1)} ${f(x).toFixed(1)}`;
    }).join(" ");
  const sx = x0 + ((frame % 160) / 160) * (x1 - x0);
  return (
    <Scene kicker="CC / CV: HOW A LITHIUM-ION CELL FILLS" head="Hold the current. Then hold the voltage.">
      <In a={0}>
        <rect x={x0} y={260} width={xk - x0} height={540} fill={C.cyan} opacity={0.05} />
        <rect x={xk} y={260} width={x1 - xk} height={540} fill={C.amber} opacity={0.06} />
        <line x1={x0} y1={800} x2={x1} y2={800} stroke={C.dim} strokeWidth={3} />
        <line x1={xk} y1={260} x2={xk} y2={800} stroke={C.dim} strokeWidth={3} strokeDasharray="10 10" />
        <T x={(x0 + xk) / 2} y={850} s={32} a="middle" c={C.cyan} w={700}>
          CONSTANT CURRENT: fast
        </T>
        <T x={(xk + x1) / 2} y={850} s={32} a="middle" c={C.amber} w={700}>
          CONSTANT VOLTAGE: slow
        </T>
      </In>
      <In a={0.1}>
        <path d={pts(cur)} fill="none" stroke={C.cyan} strokeWidth={8} />
        <T x={x0 + 30} y={400} s={32} c={C.cyan} w={700}>
          CURRENT
        </T>
      </In>
      <In a={0.22}>
        <path d={pts(volt)} fill="none" stroke={C.violet} strokeWidth={8} />
        <T x={x0 + 40} y={690} s={32} c={C.violet} w={700}>
          CELL VOLTAGE
        </T>
        <T x={xk + 30} y={304} s={38} c={C.violet} w={800}>
          limit: typically 4.20 V
        </T>
      </In>
      <In a={0.4}>
        <T x={x1 - 10} y={650} s={28} c={C.dim} a="end">
          current falls away
        </T>
        <T x={x1 - 10} y={690} s={28} c={C.dim} a="end">
          full at 3-5% of rating
        </T>
      </In>
      <line x1={sx} y1={260} x2={sx} y2={800} stroke={C.text} strokeWidth={2} opacity={0.5} />
      <circle cx={sx} cy={cur(sx)} r={15} fill={C.cyan} />
      <circle cx={sx} cy={volt(sx)} r={15} fill={C.violet} />
      <Tag x={120} y={925} text="FIGURES: BATTERY UNIVERSITY BU-409" />
      <Tag x={1800} y={925} a="end" text="CURVES: SCHEMATIC" />
    </Scene>
  );
};

const Heat: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  /* Temperature axis -5..60 C. Heights are ILLUSTRATIVE; thresholds are the
   * example values in TI's account of the JEITA guideline. */
  const tx = (c: number) => 180 + ((c + 5) / 65) * 900;
  const t = 27 + 30 * Math.sin(frame / 38);
  const level = t < 0 ? 0 : t < 10 ? 0.5 : t <= 45 ? 1 : 0.5;
  const zones = [
    { a: -5, b: 0, h: 0.04, c: C.red },
    { a: 0, b: 10, h: 0.5, c: C.violet },
    { a: 10, b: 45, h: 1, c: C.green },
    { a: 45, b: 60, h: 0.5, c: C.amber },
  ];
  return (
    <Scene kicker="HEAT AND COLD" head="Outside the comfort zone, charging backs off.">
      <In a={0}>
        <Box x={120} y={240} w={1020} h={640} />
        <T x={160} y={295} s={28} c={C.dim}>
          JAPAN, 2007: JEITA CHARGING GUIDELINE
        </T>
        {zones.map((z) => (
          <rect key={z.a} x={tx(z.a)} y={740 - 340 * z.h} width={tx(z.b) - tx(z.a) - 5} height={340 * z.h} rx={6} fill={z.c} opacity={t >= z.a && t < z.b ? 0.7 : 0.28} />
        ))}
        {[0, 10, 45].map((c) => (
          <T key={c} x={tx(c)} y={782} s={28} c={C.dim} a="middle">
            {`${c}°C`}
          </T>
        ))}
        <T x={tx(27)} y={375} s={32} a="middle" c={C.green} w={700}>
          NORMAL CHARGING
        </T>
        <T x={tx(5)} y={540} s={28} a="middle" c={C.violet}>
          less
        </T>
        <T x={tx(52.5)} y={540} s={28} a="middle" c={C.amber}>
          less
        </T>
        <T x={tx(-2.5)} y={690} s={26} a="middle" c={C.red}>
          none
        </T>
        <line x1={tx(t)} y1={400} x2={tx(t)} y2={748} stroke={C.text} strokeWidth={5} />
        <circle cx={tx(t)} cy={740 - 340 * level} r={15} fill={C.text} />
        <T x={160} y={845} s={26} c={C.dim}>
          EXAMPLE THRESHOLDS (TI) · HEIGHTS SCHEMATIC
        </T>
      </In>
      <In a={0.36}>
        <Box x={1200} y={240} w={600} h={640} c={C.amber} />
        <T x={1240} y={300} s={28} c={C.amber} ls={4}>
          APPLE SUPPORT, iPHONE
        </T>
        <T x={1240} y={400} s={40} mono={false} w={700}>
          Battery too warm?
        </T>
        <T x={1240} y={470} s={40} mono={false} w={700}>
          Software might limit
        </T>
        <T x={1240} y={530} s={40} mono={false} w={700}>
          charging above
        </T>
        <T x={1236} y={680} s={140} w={800} c={C.amber}>
          80%
        </T>
        <Box x={1240} y={730} w={520} h={40} r={10} />
        <rect x={1240} y={730} width={416} height={40} rx={10} fill={C.green} opacity={0.55} />
        <Flow x1={1255} y1={750} x2={1640} y2={750} c={C.green} n={4} speed={3} r={8} wire={false} />
        <line x1={1656} y1={715} x2={1656} y2={785} stroke={C.amber} strokeWidth={7} />
        <T x={1240} y={835} s={26} c={C.dim}>
          VENDOR DOCS
        </T>
      </In>
      <Tag x={120} y={935} text="JEITA VIA TI ANALOG APPLICATIONS JOURNAL, 2010" />
    </Scene>
  );
};

const Controller: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  const gaming = Math.floor(frame / 75) % 2 === 1;
  const inputs = [
    { y: 280, t: "BATTERY VOLTAGE", c: C.violet },
    { y: 420, t: "TEMPERATURE", c: C.amber },
    { y: 560, t: "HOW FULL IT IS", c: C.green },
    { y: 700, t: "WHAT THE PHONE IS DOING", c: C.pink },
  ];
  const sys = gaming ? 0.6 : 0.15;
  return (
    <Scene kicker="WHO SETS THE SPEED" head="Your phone does, moment by moment.">
      {inputs.map((p, i) => (
        <In key={p.t} a={0.03 + i * 0.08}>
          <Box x={120} y={p.y} w={460} h={100} c={p.c} />
          <T x={350} y={p.y + 62} s={28} a="middle" c={p.c} w={700}>
            {p.t}
          </T>
          <Flow x1={595} y1={p.y + 50} x2={765} y2={540 + (i - 1.5) * 60} c={p.c} n={3} speed={3 + rnd(i) * 2} r={7} />
        </In>
      ))}
      <In a={0.1}>
        <Box x={780} y={370} w={340} h={340} c={C.cyan} sw={5} r={30} />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect x={814 + i * 52} y={346} width={18} height={24} fill={C.cyan} opacity={0.6} />
            <rect x={814 + i * 52} y={710} width={18} height={24} fill={C.cyan} opacity={0.6} />
          </g>
        ))}
        <T x={950} y={520} s={42} a="middle" w={800}>
          CHARGE
        </T>
        <T x={950} y={575} s={42} a="middle" w={800}>
          CONTROL
        </T>
        <T x={950} y={640} s={28} a="middle" c={C.cyan}>
          inside the phone
        </T>
      </In>
      <In a={0.38}>
        <T x={1220} y={290} s={30} c={C.dim}>
          POWER TAKEN GOES TO:
        </T>
        <Box x={1220} y={320} w={580} h={440} />
        <rect x={1240} y={340} width={540} height={400 * sys} rx={10} fill={C.pink} opacity={0.45} />
        <rect x={1240} y={340 + 400 * sys} width={540} height={400 * (1 - sys)} rx={10} fill={C.green} opacity={0.35} />
        <T x={1510} y={340 + 400 * sys * 0.5 + 11} s={32} a="middle" w={700}>
          {gaming ? "SCREEN + GAME" : "PHONE IDLE"}
        </T>
        <T x={1510} y={340 + 400 * sys + 400 * (1 - sys) * 0.5 + 11} s={38} a="middle" w={800}>
          BATTERY
        </T>
        <Flow x1={1135} y1={540} x2={1205} y2={540} n={2} speed={2} r={10} />
        <T x={1510} y={815} s={30} a="middle" c={gaming ? C.pink : C.green}>
          {gaming ? "less left for the battery" : "most reaches the battery"}
        </T>
      </In>
      <Tag x={120} y={925} text="FACTORS: GOOGLE PIXEL COMMUNITY POST" />
      <Tag x={1800} y={925} a="end" text="SPLIT: ILLUSTRATIVE" />
    </Scene>
  );
};

const Fix: React.FC<{ frame: number; d: number }> = ({ frame, d }) => {
  const cards = [
    { x: 120, y: 240, t: "1. MATCH THE PHONE", a: "USB Power Delivery,", b: "plus PPS if your maker lists it", c: C.cyan, at: 0.04 },
    { x: 975, y: 240, t: "2. USE A WALL OUTLET", a: "A laptop USB port", b: "charges slower", c: C.violet, at: 0.18 },
    { x: 120, y: 530, t: "3. KEEP IT COOL", a: "Out of the sun,", b: "away from heat", c: C.amber, at: 0.3 },
    { x: 975, y: 530, t: "4. LET IT REST", a: "Less screen and gaming", b: "while it charges", c: C.green, at: 0.4 },
  ];
  const hi = Math.min(3, Math.floor(lin(frame, d, 0.1, 0.98) * 4));
  return (
    <Scene kicker="WHAT YOU CAN CHANGE" head="Match what your phone asks for.">
      {cards.map((k, i) => (
        <In key={k.t} a={k.at}>
          <Box x={k.x} y={k.y} w={825} h={265} c={k.c} sw={hi === i ? 7 : 2} />
          <T x={k.x + 44} y={k.y + 68} s={36} c={k.c} w={800}>
            {k.t}
          </T>
          <T x={k.x + 44} y={k.y + 135} s={34}>
            {k.a}
          </T>
          <T x={k.x + 44} y={k.y + 185} s={34}>
            {k.b}
          </T>
          <Flow x1={k.x + 44} y1={k.y + 230} x2={k.x + 780} y2={k.y + 230} c={k.c} n={hi === i ? 7 : 3} speed={hi === i ? 7 : 3} r={6} />
        </In>
      ))}
      <In a={0.14}>
        <T x={120} y={855} s={28} c={C.dim}>
          Examples: iPhone 17 lists 40 W+ · Pixel lists PPS 30 W+ or PD 15 W+
        </T>
      </In>
      <Tag x={120} y={925} text="VENDOR DOCS: APPLE AND GOOGLE SUPPORT PAGES" />
    </Scene>
  );
};

const End: React.FC<{ frame: number; d: number }> = ({ frame }) => {
  const taken = 270 + Math.sin(frame / 14) * 40;
  return (
    <Scene kicker="THE ANSWER">
      <T x={960} y={250} s={88} mono={false} w={800} a="middle">
        It was never a speed.
      </T>
      <In a={0.2}>
        <T x={960} y={360} s={88} mono={false} w={800} a="middle" c={C.cyan}>
          It was a ceiling.
        </T>
      </In>
      <line x1={360} y1={490} x2={1560} y2={490} stroke={C.amber} strokeWidth={7} strokeDasharray="22 14" strokeDashoffset={-frame * 2} />
      <T x={1560} y={460} s={30} c={C.amber} a="end">
        WHAT THE CHARGER OFFERS
      </T>
      <Charger x={360} y={640} w={260} h={190} big="MAX" />
      <Flow x1={640} y1={735} x2={1330} y2={735} n={6} speed={4} r={11} />
      <Phone x={1360} y={540} w={190} h={360} level={taken / 400} />
      <T x={985} y={690} s={32} c={C.cyan} a="middle">
        WHAT THE PHONE TAKES
      </T>
      <Tag x={960} y={940} a="middle" text="SCHEMATIC" />
    </Scene>
  );
};

/* ------------------------------------------------------------------ scene -- */

const VIEWS: Record<Kind, React.FC<{ frame: number; d: number }>> = {
  title: Title,
  pump: Pump,
  ports: Ports,
  origin: Origin,
  handshake: Handshake,
  ceiling: Ceiling,
  cable: Cable,
  pps: Pps,
  pixel: Pixel,
  halves: Halves,
  cccv: CcCv,
  heat: Heat,
  controller: Controller,
  fix: Fix,
  end: End,
};

export const PhoneChargeScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const frame = useCurrentFrame();
  const d = Math.max(1, useVideoConfig().durationInFrames);
  const View = VIEWS[kind];
  return <View frame={frame} d={d} />;
};
