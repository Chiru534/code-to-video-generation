import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { Ground } from "../../kit/film";
import { prog, rnd } from "../../kit/core";

/* Every scene is one 1920x1080 SVG, so every label has a fixed position that
 * can be checked by arithmetic. Content stays above y=970 (the progress rail).
 * Smallest text is 26px. */

export type Kind =
  | "title" | "belief" | "origin" | "methods" | "modes" | "maker" | "loop" | "curve"
  | "hottest" | "burst" | "hyst" | "chores" | "air" | "noise" | "checks" | "end";

/* ------------------------------------------------------------ primitives -- */

const T: React.FC<{
  x: number; y: number; s?: number; c?: string; w?: number; a?: "start" | "middle" | "end";
  m?: boolean; ls?: number; o?: number; children: React.ReactNode;
}> = ({ x, y, s = 30, c = C.text, w = 500, a = "start", m = false, ls = 0, o = 1, children }) => (
  <text x={x} y={y} fontSize={s} fill={c} fontWeight={w} textAnchor={a} opacity={o}
    fontFamily={m ? F.mono : F.sans} letterSpacing={ls}>
    {children}
  </text>
);

const Box: React.FC<{
  x: number; y: number; w: number; h: number; c?: string; fill?: string; r?: number; o?: number; sw?: number;
}> = ({ x, y, w, h, c = C.panelEdge, fill = C.panel, r = 20, o = 1, sw = 2 }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={c} strokeWidth={sw} opacity={o} />
);

/** Fade in at a frame. Entrances finish early so the midpoint is complete. */
const In: React.FC<{ at?: number; children: React.ReactNode }> = ({ at = 0, children }) => {
  const frame = useCurrentFrame();
  const p = prog(frame, at, 16);
  return <g opacity={p} transform={`translate(0 ${(1 - p) * 18})`}>{children}</g>;
};

/** A source label, next to the numbers it qualifies. */
const Tag: React.FC<{ x: number; y: number; text: string; c?: string; a?: "start" | "middle" }> = ({
  x, y, text, c = C.amber, a = "middle",
}) => {
  const w = text.length * 16.2 + 40;
  const left = a === "middle" ? x - w / 2 : x;
  return (
    <g>
      <rect x={left} y={y - 33} width={w} height={48} rx={10} fill={C.bg} stroke={c} strokeOpacity={0.55} strokeWidth={1.5} />
      <T x={left + w / 2} y={y} s={26} c={c} m a="middle">{text}</T>
    </g>
  );
};

/** Particles that travel along a straight segment, forever. */
const Flow: React.FC<{
  x1: number; y1: number; x2: number; y2: number; c?: string; n?: number; speed?: number; r?: number;
}> = ({ x1, y1, x2, y2, c = C.cyan, n = 5, speed = 0.012, r = 6 }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeOpacity={0.28} strokeWidth={3} />
      {Array.from({ length: n }, (_, i) => {
        const t = (frame * speed + i / n) % 1;
        return <circle key={i} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} r={r} fill={c}
          opacity={Math.min(1, Math.sin(t * Math.PI) * 2)} />;
      })}
    </g>
  );
};

/** A blower seen from above. `rate` is degrees per frame (diagram speed). */
const Fan: React.FC<{ cx: number; cy: number; r: number; rate: number; c?: string; angle?: number }> = ({
  cx, cy, r, rate, c = C.cyan, angle,
}) => {
  const frame = useCurrentFrame();
  const a = angle ?? frame * rate;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 10} fill="#0B0D14" stroke={c} strokeOpacity={0.55} strokeWidth={3} />
      <g transform={`translate(${cx} ${cy}) rotate(${a})`}>
        {Array.from({ length: 7 }, (_, i) => (
          <path key={i} transform={`rotate(${(i * 360) / 7})`}
            d={`M ${r * 0.18} 0 C ${r * 0.45} ${-r * 0.34}, ${r * 0.82} ${-r * 0.3}, ${r * 0.95} ${-r * 0.04} C ${r * 0.72} ${r * 0.06}, ${r * 0.45} ${r * 0.14}, ${r * 0.18} ${r * 0.1} Z`}
            fill={c} opacity={0.75} />
        ))}
        <circle r={r * 0.2} fill={c} />
        <circle r={r * 0.08} fill={C.bg} />
      </g>
    </g>
  );
};

/** Sound arcs leaving a point to the right. */
const Waves: React.FC<{ x: number; y: number; c?: string; n?: number; reach?: number; speed?: number }> = ({
  x, y, c = C.amber, n = 3, reach = 110, speed = 0.018,
}) => {
  const frame = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = (frame * speed + i / n) % 1;
        const r = 20 + t * reach;
        return <path key={i} d={`M ${x + r * 0.62} ${y - r * 0.78} A ${r} ${r} 0 0 1 ${x + r * 0.62} ${y + r * 0.78}`}
          fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" opacity={(1 - t) * 0.9} />;
      })}
    </g>
  );
};

const Frame: React.FC<{ kicker?: string; head?: string; children: React.ReactNode }> = ({ kicker, head, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = frame / Math.max(1, durationInFrames);
  const grid = (frame * 1.1) % 96;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Ground />
      <AbsoluteFill style={{
        backgroundImage:
          "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px)," +
          "linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
        backgroundSize: "96px 96px",
        backgroundPosition: `${grid}px ${grid}px`,
      }} />
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(960 540) scale(${1 + p * 0.02}) translate(-960 -540)`}>
          {kicker ? <T x={960} y={98} s={28} c={C.cyan} m a="middle" ls={7}>{kicker}</T> : null}
          {head ? <In><T x={960} y={178} s={60} w={800} a="middle">{head}</T></In> : null}
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- scenes -- */

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const fill = 0.55 + 0.2 * prog(f, 0, 120) + 0.025 * Math.sin(f / 11);
  return (
    <Frame>
      <T x={960} y={132} s={66} w={800} a="middle">Your laptop fan isn't reading your work.</T>
      <T x={960} y={212} s={66} w={800} a="middle" c={C.cyan}>It's reading heat.</T>

      <Box x={140} y={290} w={780} h={620} />
      <T x={530} y={350} s={28} c={C.dim} m a="middle" ls={3}>WHAT YOU ARE DOING</T>
      <rect x={250} y={400} width={560} height={350} rx={16} fill="#0B0D14" stroke={C.dim} strokeWidth={3} />
      <path d="M 200 780 L 860 780 L 830 810 L 230 810 Z" fill={C.panelEdge} />
      <rect x={290} y={436} width={170} height={30} rx={8} fill={C.panelEdge} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={290} y={498 + i * 48} width={[470, 440, 480, 250][i]} height={16} rx={8} fill={C.dim} opacity={0.45} />
      ))}
      {f % 30 < 18 ? <rect x={550} y={632} width={5} height={36} fill={C.text} /> : null}
      <T x={530} y={870} s={36} w={700} a="middle">One tab. One document.</T>

      <Box x={1000} y={290} w={780} h={620} c={C.amber} />
      <T x={1390} y={350} s={28} c={C.amber} m a="middle" ls={3}>WHAT THE FAN IS GIVEN</T>
      <Fan cx={1270} cy={560} r={130} rate={31} c={C.amber} />
      <Waves x={1400} y={560} reach={90} />
      <rect x={1620} y={410} width={44} height={290} rx={22} fill="#0B0D14" stroke={C.dim} strokeWidth={3} />
      <rect x={1628} y={692 - 270 * fill} width={28} height={270 * fill} rx={14} fill={C.red} />
      <circle cx={1642} cy={718} r={42} fill={C.red} />
      <T x={1390} y={820} s={36} w={700} a="middle">A temperature reading.</T>
      <Tag x={1390} y={880} text="SCHEMATIC" c={C.dim} />
    </Frame>
  );
};

const Belief: React.FC = () => {
  const f = useCurrentFrame();
  const strike = prog(f, 45, 20);
  const srcs = [
    { t: "Your clicks", c: C.cyan, y: 440 },
    { t: "Background chores", c: C.violet, y: 560 },
    { t: "Blocked air", c: C.pink, y: 680 },
    { t: "A warm room", c: C.amber, y: 800 },
  ];
  return (
    <Frame kicker="THE USUAL BELIEF" head="Work is only one way to get hot">
      <In at={6}>
        <T x={960} y={286} s={40} c={C.dim} a="middle">Light work, quiet fan. Heavy work, loud fan.</T>
        <line x1={540} y1={274} x2={540 + 840 * strike} y2={274} stroke={C.red} strokeWidth={5} />
      </In>
      {srcs.map((s, i) => (
        <In key={s.t} at={8 + i * 6}>
          <Box x={140} y={s.y - 46} w={440} h={92} c={s.c} />
          <T x={360} y={s.y + 12} s={34} w={700} a="middle">{s.t}</T>
          <Flow x1={590} y1={s.y} x2={880} y2={620} c={s.c} speed={0.01 + i * 0.001} />
        </In>
      ))}
      <In at={20}>
        <circle cx={1040} cy={620} r={150 + 6 * Math.sin(f / 9)} fill="none" stroke={C.red} strokeOpacity={0.35} strokeWidth={4} />
        <circle cx={1040} cy={620} r={138} fill={C.panel} stroke={C.red} strokeWidth={4} />
        <T x={1040} y={610} s={34} w={800} a="middle">HOW HOT</T>
        <T x={1040} y={656} s={28} c={C.dim} a="middle" m>sensors</T>
        <Flow x1={1195} y1={620} x2={1430} y2={620} c={C.red} />
        <Fan cx={1590} cy={620} r={120} rate={16 + 8 * Math.sin(f / 40)} />
        <T x={1590} y={800} s={34} w={700} a="middle">Fan speed</T>
      </In>
      <Tag x={960} y={935} text="SCHEMATIC · BASIC TEMPERATURE CONTROL" c={C.dim} />
    </Frame>
  );
};

const Origin: React.FC = () => {
  const f = useCurrentFrame();
  const trips = [
    { k: "_ACx", t: "start a fan", c: C.cyan },
    { k: "_PSV", t: "slow the chip", c: C.violet },
    { k: "_CRT", t: "shut down", c: C.red },
  ];
  const hot = Math.floor(f / 24) % 3;
  return (
    <Frame kicker="WHERE THE RULE WAS WRITTEN DOWN" head="ACPI, December 1996">
      <In at={6}>
        <Box x={150} y={250} w={660} h={620} fill="#E9E6DC" c="#E9E6DC" r={10} />
        <T x={200} y={330} s={38} w={800} c="#15161C">Advanced Configuration</T>
        <T x={200} y={378} s={38} w={800} c="#15161C">and Power Interface</T>
        <T x={200} y={426} s={38} w={800} c="#15161C">Specification</T>
        <T x={200} y={500} s={30} c="#3A3D48" m>Revision 1.0</T>
        <T x={200} y={546} s={30} c="#3A3D48" m>December 1996</T>
        {["Intel", "Microsoft", "Toshiba"].map((n, i) => (
          <T key={n} x={200} y={640 + i * 52} s={40} w={700} c="#15161C">{n}</T>
        ))}
        <rect x={162} y={262 + ((f * 3) % 520)} width={12} height={76} rx={6} fill={C.cyan} />
      </In>
      <In at={18}>
        <rect x={900} y={260} width={870} height={380} rx={24} fill="none" stroke={C.amber} strokeWidth={3}
          strokeDasharray="14 10" strokeDashoffset={-f} />
        <T x={930} y={310} s={28} c={C.amber} m ls={3}>THERMAL ZONE</T>
        <Box x={950} y={380} w={260} h={190} c={C.red} />
        <T x={1080} y={490} s={44} w={800} a="middle">CPU</T>
        <circle cx={1180} cy={410} r={13 + 4 * Math.sin(f / 7)} fill={C.red} />
        <Flow x1={1215} y1={475} x2={1480} y2={475} c={C.red} />
        <Fan cx={1600} cy={475} r={100} rate={14} />
        <T x={1335} y={440} s={28} c={C.dim} a="middle" m>heat</T>
      </In>
      {trips.map((t, i) => (
        <In key={t.k} at={30 + i * 6}>
          <Box x={900 + i * 296} y={680} w={278} h={150} c={t.c} fill={hot === i ? "#1C2030" : C.panel} sw={hot === i ? 5 : 2} />
          <T x={1039 + i * 296} y={742} s={38} w={800} c={t.c} m a="middle">{t.k}</T>
          <T x={1039 + i * 296} y={798} s={30} a="middle">{t.t}</T>
        </In>
      ))}
      <Tag x={960} y={935} text="STANDARD · ACPI SPEC, INTEL / MICROSOFT / TOSHIBA" />
    </Frame>
  );
};

const Methods: React.FC = () => {
  const f = useCurrentFrame();
  const wave = (x0: number, y: number, period: number) => {
    const shift = (f * 4) % period;
    let d = "";
    for (let x = -period; x < 640 + period; x += period) {
      const a = x - shift;
      d += `M ${x0 + a} ${y} h ${period / 2} v -70 h ${period / 2} v 70 `;
    }
    return d;
  };
  return (
    <Frame kicker="TWO WAYS TO COOL" head="Move more air, or make less heat">
      <defs><clipPath id="lf-wave"><rect x={1090} y={420} width={600} height={140} /></clipPath></defs>
      <In at={6}>
        <Box x={140} y={260} w={790} h={590} c={C.cyan} />
        <T x={535} y={330} s={46} w={800} c={C.cyan} a="middle">ACTIVE COOLING</T>
        <Fan cx={480} cy={530} r={130} rate={19} />
        <Waves x={610} y={530} />
        <T x={535} y={740} s={34} a="middle">Do something: switch on a fan</T>
        <T x={535} y={808} s={40} w={800} c={C.amber} a="middle">Costs you: noise</T>
      </In>
      <In at={14}>
        <Box x={990} y={260} w={790} h={590} c={C.violet} />
        <T x={1385} y={330} s={46} w={800} c={C.violet} a="middle">PASSIVE COOLING</T>
        <T x={1090} y={396} s={28} c={C.dim} m>processor clock, before</T>
        <path d={wave(1090, 500, 60)} clipPath="url(#lf-wave)" fill="none" stroke={C.dim} strokeWidth={4} />
        <T x={1090} y={564} s={28} c={C.violet} m>slowed</T>
        <g transform="translate(0 120)">
          <path d={wave(1090, 540, 150)} clipPath="url(#lf-wave)" fill="none" stroke={C.violet} strokeWidth={5} />
        </g>
        <T x={1385} y={740} s={34} a="middle">Slow the processor down</T>
        <T x={1385} y={808} s={40} w={800} c={C.amber} a="middle">Costs you: speed</T>
      </In>
      <Tag x={960} y={935} text="STANDARD · ACPI 1.0b, SECTION 3.9.1" />
    </Frame>
  );
};

const Modes: React.FC = () => {
  const f = useCurrentFrame();
  const temp = 40 + 27 * (0.5 - 0.5 * Math.cos(f / 28));
  const Y = (t: number) => 800 - ((t - 30) / 65) * 490;
  const col = (x: number, title: string, c: string, trips: { t: number; l: string; c: string }[]) => (
    <g>
      <Box x={x} y={230} w={790} h={640} c={c} />
      <T x={x + 395} y={288} s={40} w={800} c={c} a="middle">{title}</T>
      <rect x={x + 90} y={Y(95)} width={46} height={Y(30) - Y(95)} rx={23} fill="#0B0D14" stroke={C.dim} strokeWidth={3} />
      <rect x={x + 99} y={Y(temp)} width={28} height={Y(30) - Y(temp)} rx={12} fill={C.red} opacity={0.85} />
      <circle cx={x + 113} cy={822} r={34} fill={C.red} />
      {trips.map((p) => {
        const on = temp >= p.t;
        return (
          <g key={p.l}>
            <line x1={x + 150} y1={Y(p.t)} x2={x + 300} y2={Y(p.t)} stroke={p.c} strokeWidth={on ? 8 : 4} />
            <T x={x + 330} y={Y(p.t) + 18} s={54} w={800} m c={p.c}>{`${p.t}°C`}</T>
            <T x={x + 520} y={Y(p.t) + 12} s={34} w={on ? 800 : 500}>{p.l}</T>
          </g>
        );
      })}
    </g>
  );
  return (
    <Frame kicker="THE SPEC'S OWN SKETCH" head="Same heat, different order">
      <In at={6}>
        {col(140, "PERFORMANCE MODE", C.cyan, [
          { t: 90, l: "shut down", c: C.red },
          { t: 60, l: "slow chip", c: C.violet },
          { t: 50, l: "fan on", c: C.cyan },
        ])}
      </In>
      <In at={14}>
        {col(990, "SILENCE MODE", C.violet, [
          { t: 90, l: "shut down", c: C.red },
          { t: 60, l: "fan on", c: C.cyan },
          { t: 45, l: "slow chip", c: C.violet },
        ])}
      </In>
      <Tag x={960} y={935} text="SPEC EXAMPLE · ACPI 1.0b §3.9.2 · NOT YOUR LAPTOP'S SETTINGS" />
    </Frame>
  );
};

const Maker: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Frame kicker="WHO ACTUALLY DRIVES THE FAN" head="The maker can give the job to its own chip">
      <In at={6}>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Box x={140} y={440 + i * 140} w={330} h={100} c={C.red} />
            <circle cx={192} cy={490 + i * 140} r={13 + 4 * Math.sin(f / 8 + i * 2)} fill={C.red} />
            <T x={235} y={501 + i * 140} s={32}>{`sensor ${i + 1}`}</T>
            <Flow x1={480} y1={490 + i * 140} x2={730} y2={630} c={C.red} />
          </g>
        ))}
      </In>
      <In at={14}>
        <Box x={740} y={490} w={440} h={280} c={C.amber} sw={4} />
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i}>
            <rect x={775 + i * 58} y={468} width={20} height={22} fill={C.amber} opacity={Math.floor(f / 5) % 7 === i ? 1 : 0.35} />
            <rect x={775 + i * 58} y={770} width={20} height={22} fill={C.amber} opacity={Math.floor(f / 5 + 3) % 7 === i ? 1 : 0.35} />
          </g>
        ))}
        <T x={960} y={590} s={40} w={800} a="middle">EMBEDDED</T>
        <T x={960} y={640} s={40} w={800} a="middle">CONTROLLER</T>
        <T x={960} y={710} s={30} c={C.amber} a="middle" m>maker's fan rules</T>
        <Flow x1={1190} y1={630} x2={1470} y2={630} c={C.cyan} n={6} speed={0.016} />
        <Fan cx={1625} cy={630} r={125} rate={17} />
      </In>
      <In at={26}>
        <Box x={740} y={250} w={440} h={130} c={C.dim} />
        <T x={960} y={306} s={40} w={800} a="middle">WINDOWS</T>
        <T x={960} y={352} s={28} c={C.dim} a="middle" m>informed, not driving</T>
        <line x1={960} y1={466} x2={960} y2={384} stroke={C.dim} strokeWidth={4} strokeDasharray="10 10" strokeDashoffset={f * 1.2} />
        <T x={985} y={434} s={28} c={C.dim} m>fan notices</T>
      </In>
      <Tag x={960} y={925} text="VENDOR DOCS · MICROSOFT THERMAL MANAGEMENT DESIGN GUIDE" />
    </Frame>
  );
};

const Loop: React.FC = () => {
  const f = useCurrentFrame();
  const beat = f % 30;
  const step = Math.floor(beat / 10);
  const steps = ["Read each sensor", "Place it between two temps", "Set the fan percentage"];
  const t = 0.5 - 0.5 * Math.cos(f / 25);
  return (
    <Frame kicker="OPEN-SOURCE FIRMWARE YOU CAN READ" head="Once a second, a very short rule">
      {steps.map((s, i) => (
        <In key={s} at={6 + i * 6}>
          <Box x={140} y={290 + i * 150} w={620} h={112} c={step === i ? C.cyan : C.panelEdge} sw={step === i ? 5 : 2} />
          <T x={190} y={360 + i * 150} s={40} w={800} c={C.cyan} m>{String(i + 1)}</T>
          <T x={260} y={358 + i * 150} s={34}>{s}</T>
        </In>
      ))}
      <In at={20}>
        <circle cx={220} cy={790} r={46} fill="none" stroke={C.dim} strokeWidth={5} />
        <line x1={220} y1={790} x2={220 + 36 * Math.sin((beat / 30) * Math.PI * 2)}
          y2={790 - 36 * Math.cos((beat / 30) * Math.PI * 2)} stroke={C.amber} strokeWidth={6} strokeLinecap="round" />
        <T x={295} y={802} s={34} c={C.amber} w={700}>repeats every 1 second</T>
      </In>
      <In at={16}>
        <line x1={920} y1={720} x2={1760} y2={720} stroke={C.dim} strokeWidth={3} />
        <line x1={920} y1={720} x2={920} y2={300} stroke={C.dim} strokeWidth={3} />
        <T x={945} y={310} s={28} c={C.dim} m>fan speed</T>
        <T x={1760} y={820} s={28} c={C.dim} m a="end">temperature →</T>
        <path d="M 920 720 L 1100 720 L 1540 360 L 1760 360" fill="none" stroke={C.cyan} strokeWidth={8} strokeLinejoin="round" />
        <line x1={1100} y1={720} x2={1100} y2={740} stroke={C.text} strokeWidth={4} />
        <line x1={1540} y1={360} x2={1540} y2={740} stroke={C.dim} strokeWidth={2} strokeDasharray="8 8" />
        <T x={1100} y={774} s={32} w={700} a="middle">fan off</T>
        <T x={1540} y={774} s={32} w={700} a="middle">fan max</T>
        <T x={1760} y={340} s={32} c={C.cyan} w={700} a="end">100%</T>
        <circle cx={1100 + 440 * t} cy={720 - 360 * t} r={17} fill={C.amber} />
      </In>
      <T x={1340} y={875} s={30} c={C.text} m a="middle" o={prog(f, 30, 16)}>fan % = 100 × (temp − off) ÷ (max − off)</T>
      <Tag x={960} y={945} text="SOURCE CODE · CHROMEOS EC, common/thermal.c" />
    </Frame>
  );
};

const Curve: React.FC = () => {
  const f = useCurrentFrame();
  const X = (t: number) => 260 + ((t - 30) / 35) * 1000;
  const Y = (p: number) => 780 - p * 4.6;
  const pct = (t: number) => Math.max(0, Math.min(100, (100 * (t - 35)) / 25));
  const at = (k: number) => 47.5 - 13 * Math.cos(k / 34);
  let angle = 0;
  for (let k = 0; k < f; k++) angle += 2 + pct(at(k)) * 0.28;
  const t = at(f);
  const marks = [{ t: 40, p: 20 }, { t: 50, p: 60 }, { t: 60, p: 100 }];
  return (
    <Frame kicker="THE DOCUMENTATION'S EXAMPLE SENSOR" head="Off at 35 °C. Flat out at 60 °C.">
      <In at={4}>
        <line x1={260} y1={780} x2={1260} y2={780} stroke={C.dim} strokeWidth={3} />
        <line x1={260} y1={780} x2={260} y2={290} stroke={C.dim} strokeWidth={3} />
        {[0, 50, 100].map((p) => (
          <g key={p}>
            <line x1={260} y1={Y(p)} x2={1260} y2={Y(p)} stroke={C.panelEdge} strokeWidth={2} />
            <T x={240} y={Y(p) + 10} s={28} c={C.dim} m a="end">{`${p}%`}</T>
          </g>
        ))}
        {[35, 40, 50, 60].map((v) => (
          <T key={v} x={X(v)} y={826} s={30} c={C.dim} m a="middle">{`${v}°`}</T>
        ))}
        <path d={`M ${X(30)} ${Y(0)} L ${X(35)} ${Y(0)} L ${X(60)} ${Y(100)} L ${X(65)} ${Y(100)}`}
          fill="none" stroke={C.cyan} strokeWidth={8} strokeLinejoin="round" />
        <line x1={X(t)} y1={780} x2={X(t)} y2={Y(pct(t))} stroke={C.amber} strokeWidth={3} strokeDasharray="8 8" />
        <circle cx={X(t)} cy={Y(pct(t))} r={16} fill={C.amber} />
      </In>
      {marks.map((m, i) => (
        <In key={m.t} at={14 + i * 8}>
          <circle cx={X(m.t)} cy={Y(m.p)} r={11} fill={C.text} />
          <T x={X(m.t) - 22} y={Y(m.p) - 22} s={52} w={800} m a="end">{`${m.p}%`}</T>
        </In>
      ))}
      <In at={20}>
        <Fan cx={1580} cy={450} r={150} rate={0} angle={angle} />
        <T x={1580} y={680} s={34} w={700} a="middle">Input: temperature</T>
        <T x={1580} y={730} s={34} c={C.red} w={700} a="middle">Not an input: your task</T>
      </In>
      <Tag x={960} y={925} text="EXAMPLE VALUES: CHROMEOS EC DOCS · PERCENTAGES: OUR ARITHMETIC" />
    </Frame>
  );
};

const Hottest: React.FC = () => {
  const f = useCurrentFrame();
  const rows = [
    { n: "sensor 1", t: 41, p: 24 },
    { n: "sensor 2", t: 38, p: 12 },
    { n: "sensor 3", t: 54, p: 76 },
    { n: "sensor 4", t: 44, p: 36 },
  ];
  return (
    <Frame kicker="MANY SENSORS, ONE ANSWER" head="The warmest spot wins">
      <T x={200} y={268} s={28} c={C.dim} m>sensor</T>
      <T x={440} y={268} s={28} c={C.dim} m>reads</T>
      <T x={620} y={268} s={28} c={C.dim} m>that sensor alone would ask for</T>
      {rows.map((r, i) => {
        const win = i === 2;
        const y = 295 + i * 130;
        return (
          <In key={r.n} at={4 + i * 5}>
            <Box x={160} y={y} w={1000} h={104} c={win ? C.amber : C.panelEdge} sw={win ? 5 : 2} />
            <T x={200} y={y + 64} s={34}>{r.n}</T>
            <T x={440} y={y + 66} s={40} w={800} m c={win ? C.amber : C.text}>{`${r.t}°C`}</T>
            <rect x={620} y={y + 34} width={370} height={36} rx={8} fill="#0B0D14" />
            <rect x={620} y={y + 34} width={3.7 * r.p} height={36} rx={8} fill={win ? C.amber : C.dim} />
            <rect x={620 + ((f * 3 + i * 40) % (3.7 * r.p - 10))} y={y + 34} width={10} height={36} fill={C.text} opacity={0.3} />
            <T x={1130} y={y + 66} s={40} w={800} m a="end" c={win ? C.amber : C.text}>{`${r.p}%`}</T>
          </In>
        );
      })}
      <In at={30}>
        <Flow x1={1165} y1={607} x2={1390} y2={540} c={C.amber} n={6} speed={0.018} />
        <T x={1560} y={316} s={30} c={C.dim} m a="middle">keep the biggest</T>
        <Fan cx={1560} cy={530} r={140} rate={22} c={C.amber} />
        <T x={1560} y={775} s={96} w={800} c={C.amber} m a="middle">76%</T>
      </In>
      <T x={660} y={855} s={30} c={C.dim} a="middle">Same 35 to 60 °C band for all four, to keep it simple</T>
      <Tag x={960} y={935} text="RULE: CHROMEOS EC DEFAULT CODE · TEMPERATURES: ILLUSTRATIVE" />
    </Frame>
  );
};

/* Illustrative power trace: idle with short sprints, scrolling left. */
const powerAt = (u: number) => {
  const cell = Math.floor(u / 90);
  const into = u - cell * 90;
  const start = 14 + rnd(cell * 3.7 + 2) * 30;
  const len = 14 + rnd(cell * 5.1 + 9) * 20;
  const base = 7 + 2 * Math.sin(u / 5.3);
  return into > start && into < start + len ? 36 : base;
};
const tempAt = (u: number) => {
  let acc = 0;
  let norm = 0;
  for (let k = 0; k < 40; k++) {
    const w = Math.exp(-k / 14);
    acc += powerAt(u - k) * w;
    norm += w;
  }
  return 38 + (acc / norm) * 0.85;
};

const Burst: React.FC = () => {
  const f = useCurrentFrame();
  const N = 220;
  const u0 = f * 1.1 + 100;
  const px = (i: number) => 160 + (i / N) * 1040;
  const PY = (w: number) => 560 - w * 6.5;
  const TY = (t: number) => 860 - (t - 38) * 6;
  let dp = "";
  let dt = "";
  for (let i = 0; i <= N; i++) {
    dp += `${i ? "L" : "M"} ${px(i)} ${PY(powerAt(u0 + i))} `;
    dt += `${i ? "L" : "M"} ${px(i)} ${TY(tempAt(u0 + i))} `;
  }
  return (
    <Frame kicker="SHORT SPRINTS OF POWER" head="Heat arrives in bursts">
      <In at={4}>
        <Box x={140} y={230} w={1080} h={370} />
        <T x={170} y={274} s={28} c={C.cyan} m>chip power</T>
        <line x1={160} y1={PY(37)} x2={1200} y2={PY(37)} stroke={C.amber} strokeWidth={3} strokeDasharray="12 10" />
        <line x1={160} y1={PY(17)} x2={1200} y2={PY(17)} stroke={C.violet} strokeWidth={3} strokeDasharray="12 10" />
        <path d={dp} fill="none" stroke={C.cyan} strokeWidth={5} />
        <rect x={792} y={PY(37) - 44} width={410} height={38} rx={8} fill={C.panel} />
        <T x={1195} y={PY(37) - 16} s={28} c={C.amber} m a="end">short-burst limit (PL2)</T>
        <rect x={826} y={PY(17) - 44} width={376} height={38} rx={8} fill={C.panel} />
        <T x={1195} y={PY(17) - 16} s={28} c={C.violet} m a="end">long-term limit (PL1)</T>
        <Box x={140} y={620} w={1080} h={260} />
        <T x={170} y={664} s={28} c={C.red} m>temperature</T>
        <path d={dt} fill="none" stroke={C.red} strokeWidth={5} />
      </In>
      <In at={14}>
        <Box x={1280} y={230} w={500} h={650} c={C.amber} />
        <T x={1530} y={292} s={34} w={800} a="middle">Core Ultra 7 258V</T>
        <T x={1530} y={400} s={96} w={800} m c={C.violet} a="middle">17 W</T>
        <T x={1530} y={450} s={30} c={C.dim} a="middle">base power</T>
        <T x={1530} y={580} s={96} w={800} m c={C.amber} a="middle">37 W</T>
        <T x={1530} y={630} s={30} c={C.dim} a="middle">maximum turbo power</T>
        <Tag x={1530} y={705} text="SPEC FIGURE · INTEL" />
        <T x={1530} y={788} s={46} w={800} a="middle">about 2.2×</T>
        <Tag x={1530} y={850} text="OUR ARITHMETIC" c={C.dim} />
      </In>
      <Tag x={680} y={940} text="TRACES ILLUSTRATIVE · MAKER SETS REAL LIMITS" c={C.dim} />
    </Frame>
  );
};

const Hyst: React.FC = () => {
  const f = useCurrentFrame();
  const X = (u: number) => 170 + u * 1580;
  const Y = (t: number) => 640 - (t - 40) * 11;
  const temp = (u: number) => {
    if (u < 0.12) return 44;
    if (u < 0.45) return 44 + 26 * (1 - Math.exp(-(u - 0.12) / 0.12)) / (1 - Math.exp(-0.33 / 0.12));
    return 44 + 26 * Math.exp(-(u - 0.45) / 0.22);
  };
  const ON = 60;
  const OFF = 52;
  let on = -1;
  let off = 1;
  let state = false;
  let d = "";
  for (let i = 0; i <= 600; i++) {
    const u = i / 600;
    const t = temp(u);
    d += `${i ? "L" : "M"} ${X(u)} ${Y(t)} `;
    if (!state && t >= ON && on < 0) { on = u; state = true; }
    if (state && t <= OFF) { off = u; state = false; }
  }
  const head = (f / 150) % 1;
  const running = head >= on && head <= off;
  return (
    <Frame kicker="WHY IT KEEPS GOING" head="It switches off lower than it switched on">
      <In at={4}>
        <Box x={140} y={230} w={1640} h={450} />
        <line x1={170} y1={Y(ON)} x2={1750} y2={Y(ON)} stroke={C.amber} strokeWidth={3} strokeDasharray="14 10" />
        <T x={200} y={Y(ON) - 14} s={32} c={C.amber} w={700} m>fan ON at 60°C</T>
        <line x1={170} y1={Y(OFF)} x2={1750} y2={Y(OFF)} stroke={C.cyan} strokeWidth={3} strokeDasharray="14 10" />
        <T x={1740} y={Y(OFF) - 14} s={32} c={C.cyan} w={700} m a="end">fan OFF at 52°C</T>
        <path d={d} fill="none" stroke={C.red} strokeWidth={6} />
        <circle cx={X(head)} cy={Y(temp(head))} r={16} fill={C.text} />
        <line x1={X(head)} y1={250} x2={X(head)} y2={830} stroke={C.text} strokeOpacity={0.3} strokeWidth={3} />
      </In>
      <In at={14}>
        <T x={170} y={728} s={30} c={C.dim} m>your work</T>
        <rect x={X(0.12)} y={700} width={X(0.45) - X(0.12)} height={40} rx={8} fill={C.violet} />
        <T x={170} y={806} s={30} c={C.dim} m>fan</T>
        <rect x={X(on)} y={778} width={X(off) - X(on)} height={40} rx={8} fill={C.cyan} />
        <Fan cx={1700} cy={775} r={60} rate={running ? 24 : 3} />
        <line x1={X(0.45)} y1={744} x2={X(0.45)} y2={856} stroke={C.violet} strokeWidth={3} />
        <T x={(X(0.45) + X(off)) / 2} y={864} s={30} w={700} a="middle">work stopped, fan still on</T>
      </In>
      <Tag x={960} y={940} text="HYSTERESIS: ACPI 1.0b §12.1.2.3 · TEMPERATURES ILLUSTRATIVE" />
    </Frame>
  );
};

const Chores: React.FC = () => {
  const f = useCurrentFrame();
  const head = (f / 180) % 1;
  const away = head > 0.28 && head < 0.72;
  const X = (u: number) => 340 + u * 1420;
  return (
    <Frame kicker="BUSY WHEN YOU ARE NOT" head="Your break can be its work shift">
      <In at={4}>
        <T x={150} y={338} s={36} w={800}>You</T>
        <rect x={X(0)} y={286} width={X(0.28) - X(0)} height={80} rx={12} fill={C.cyan} opacity={0.85} />
        <rect x={X(0.28)} y={286} width={X(0.72) - X(0.28)} height={80} rx={12} fill="#0B0D14" stroke={C.dim} strokeDasharray="10 10" strokeWidth={2} />
        <rect x={X(0.72)} y={286} width={X(1) - X(0.72)} height={80} rx={12} fill={C.cyan} opacity={0.85} />
        <T x={X(0.14)} y={337} s={32} w={800} c={C.bg} a="middle">typing</T>
        <T x={X(0.5)} y={337} s={32} c={C.dim} a="middle">away, plugged in</T>
        <T x={X(0.86)} y={337} s={32} w={800} c={C.bg} a="middle">back</T>
        <T x={150} y={458} s={36} w={800}>The PC</T>
        <rect x={X(0)} y={406} width={X(1) - X(0)} height={80} rx={12} fill="#0B0D14" />
        <rect x={X(0.3)} y={406} width={X(0.72) - X(0.3)} height={80} rx={12} fill={C.amber} />
        <T x={X(0.51)} y={457} s={32} w={800} c={C.bg} a="middle">maintenance runs</T>
        <T x={X(0.86)} y={457} s={32} c={C.dim} a="middle">paused</T>
        <path d={`M ${X(head) - 14} 252 h 28 l -14 24 Z`} fill={C.text} />
        <line x1={X(head)} y1={370} x2={X(head)} y2={402} stroke={C.text} strokeWidth={6} />
        <path d={`M ${X(head) - 14} 516 h 28 l -14 -24 Z`} fill={C.text} />
      </In>
      <In at={14}>
        <Box x={140} y={550} w={690} h={300} c={C.amber} />
        <T x={180} y={608} s={34} w={800} c={C.amber}>Windows, plugged in + idle</T>
        {["keeping software up to date", "security checks", "malware scans"].map((s, i) => (
          <g key={s}>
            <circle cx={196} cy={662 + i * 62} r={9 + (Math.floor(f / 15) % 3 === i ? 5 : 0)} fill={C.amber} />
            <T x={226} y={674 + i * 62} s={34}>{s}</T>
          </g>
        ))}
        <Box x={870} y={550} w={620} h={300} c={C.violet} />
        <T x={910} y={608} s={34} w={800} c={C.violet}>Mac</T>
        <T x={910} y={674} s={34}>Spotlight indexing after</T>
        <T x={910} y={722} s={34}>you move your data over</T>
        <rect x={910} y={772} width={540} height={26} rx={13} fill="#0B0D14" />
        <rect x={910 + ((f * 5) % 420)} y={772} width={120} height={26} rx={13} fill={C.violet} />
        <Fan cx={1650} cy={690} r={100} rate={away ? 27 : 7} c={C.amber} />
      </In>
      <Tag x={960} y={935} text="VENDOR DOCS · MICROSOFT AUTOMATIC MAINTENANCE · APPLE SUPPORT" />
    </Frame>
  );
};

const Air: React.FC = () => {
  const f = useCurrentFrame();
  const sink = (x: number, blocked: boolean) => (
    <g>
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={x + 215 + i * 40} y={340} width={14} height={200} rx={4} fill={C.dim} />
      ))}
      <rect x={x + 200} y={540} width={380} height={34} rx={8} fill={C.red} opacity={0.75 + 0.2 * Math.sin(f / 12)} />
      {Array.from({ length: blocked ? 7 : 14 }, (_, i) => {
        const t = (f * (blocked ? 0.004 : 0.016) + rnd(i * 4.2 + 1)) % 1;
        const span = blocked ? 190 : 690;
        const y = 355 + rnd(i * 9.7 + 3) * 170;
        return <rect key={i} x={x + 40 + t * span} y={y} width={44} height={7} rx={3.5} fill={C.cyan} opacity={Math.sin(t * Math.PI)} />;
      })}
      {blocked
        ? Array.from({ length: 70 }, (_, i) => (
          <circle key={i} cx={x + 205 + rnd(i * 2.3) * 60 + (i % 3) * 8} cy={345 + rnd(i * 5.9 + 4) * 190}
            r={6 + rnd(i * 7.7) * 11} fill="#8A7B66" opacity={0.9} />
        ))
        : null}
    </g>
  );
  return (
    <Frame kicker="SAME WORK, SAME WATTS" head="Heat that cannot leave builds up">
      <In at={4}>
        <Box x={140} y={230} w={790} h={640} c={C.cyan} />
        <T x={535} y={292} s={38} w={800} c={C.cyan} a="middle">CLEAR AIR PATH</T>
        {sink(140, false)}
        <T x={535} y={642} s={32} c={C.dim} m a="middle">25 + 10 W × 2 °C/W</T>
        <T x={535} y={742} s={92} w={800} m a="middle">45°C</T>
        <T x={535} y={826} s={44} w={700} c={C.cyan} a="middle">curve asks 40% fan</T>
      </In>
      <In at={14}>
        <Box x={990} y={230} w={790} h={640} c={C.pink} />
        <T x={1385} y={292} s={38} w={800} c={C.pink} a="middle">DUST OR BLANKET</T>
        {sink(990, true)}
        <T x={1385} y={642} s={32} c={C.dim} m a="middle">25 + 10 W × 3 °C/W</T>
        <T x={1385} y={742} s={92} w={800} m a="middle" c={C.amber}>55°C</T>
        <T x={1385} y={826} s={44} w={700} c={C.amber} a="middle">curve asks 80% fan</T>
      </In>
      <Tag x={960} y={940} text="NUMBERS ILLUSTRATIVE (35 TO 60 °C CURVE) · CAUSES: DELL, APPLE" />
    </Frame>
  );
};

const Noise: React.FC = () => {
  return (
    <Frame kicker="WHY THE TOP END SOUNDS SO BAD" head="Double the speed, about 15 dB more">
      <In at={4}>
        <Box x={140} y={240} w={640} h={470} c={C.cyan} />
        <Fan cx={400} cy={455} r={130} rate={8} />
        <Waves x={540} y={455} n={2} reach={70} c={C.cyan} />
        <T x={460} y={668} s={44} w={800} a="middle">speed ×1</T>
      </In>
      <In at={12}>
        <Box x={1140} y={240} w={640} h={470} c={C.amber} />
        <Fan cx={1390} cy={455} r={130} rate={16} c={C.amber} />
        <Waves x={1530} y={455} n={6} reach={130} speed={0.03} />
        <T x={1460} y={668} s={44} w={800} a="middle">speed ×2</T>
      </In>
      <In at={22}>
        <T x={960} y={445} s={92} w={800} c={C.amber} m a="middle">+15 dB</T>
        <Flow x1={805} y1={500} x2={1115} y2={500} c={C.amber} />
        <Tag x={960} y={590} text="RULE OF THUMB" />
        <T x={960} y={644} s={28} c={C.dim} m a="middle">DigiKey</T>
        <T x={960} y={810} s={62} w={800} a="middle">≈ 30× the sound power</T>
        <T x={960} y={866} s={32} c={C.dim} m a="middle">10^(15 ÷ 10) = 31.6</T>
      </In>
      <Tag x={960} y={940} text="OUR ARITHMETIC · LOUDNESS AS HEARD GROWS LESS THAN POWER" c={C.dim} />
    </Frame>
  );
};

const Checks: React.FC = () => {
  const f = useCurrentFrame();
  const hi = Math.floor(f / 45) % 4;
  const cards = [
    { h: "Hard, flat surface", s: "not a bed or a couch", c: C.cyan },
    { h: "Clear the vents", s: "dust and lint block air", c: C.pink },
    { h: "Find what is busy", s: "Task Manager / Activity Monitor", c: C.violet },
    { h: "Try a quiet mode", s: "expect a bit less speed", c: C.amber },
  ];
  const icon = (i: number, x: number, y: number, c: string) => {
    if (i === 0) {
      return (
        <g>
          <path d={`M ${x - 70} ${y + 10} h 140 l -18 -95 h -104 Z`} fill="none" stroke={c} strokeWidth={7} />
          <rect x={x - 100} y={y + 30} width={200} height={16} rx={8} fill={c} />
          <circle cx={x - 80 + ((f * 3) % 160)} cy={y + 22} r={6} fill={C.text} />
        </g>
      );
    }
    if (i === 1) {
      return (
        <g>
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={x - 80} y={y - 80 + k * 36} width={160} height={14} rx={7} fill={C.panelEdge} />
          ))}
          {[0, 1, 2].map((k) => {
            const t = (f * 0.02 + k / 3) % 1;
            return <rect key={k} x={x - 60 + k * 50} y={y - 90 + t * 140} width={12} height={34} rx={6} fill={c} opacity={Math.sin(t * Math.PI)} />;
          })}
        </g>
      );
    }
    if (i === 2) {
      return (
        <g>
          {[0, 1, 2, 3, 4].map((k) => {
            const h = k === 3 ? 120 + 15 * Math.sin(f / 7) : 30 + 14 * Math.sin(f / 9 + k * 2);
            return <rect key={k} x={x - 92 + k * 40} y={y + 45 - h} width={26} height={h} rx={5} fill={k === 3 ? c : C.dim} />;
          })}
        </g>
      );
    }
    return <Fan cx={x} cy={y - 20} r={72} rate={6} c={c} />;
  };
  return (
    <Frame kicker="WHAT YOU CAN CHECK" head="Treat the noise as a temperature reading">
      {cards.map((c, i) => {
        const x = 140 + (i % 2) * 830;
        const y = 240 + Math.floor(i / 2) * 330;
        return (
          <In key={c.h} at={4 + i * 7}>
            <Box x={x} y={y} w={810} h={300} c={c.c} sw={hi === i ? 6 : 2} fill={hi === i ? "#181C28" : C.panel} />
            {icon(i, x + 140, y + 170, c.c)}
            <T x={x + 270} y={y + 140} s={44} w={800}>{c.h}</T>
            <T x={x + 270} y={y + 195} s={30} c={C.dim}>{c.s}</T>
          </In>
        );
      })}
      <Tag x={960} y={935} text="ADVICE: APPLE SUPPORT · DELL SUPPORT · ACPI TRADE-OFF" />
    </Frame>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  const steps = ["Restart", "Update", "Get cooling checked"];
  const hi = Math.floor(f / 30) % 3;
  return (
    <Frame kicker="STILL LOUD WHILE IDLE?">
      {steps.map((s, i) => (
        <In key={s} at={4 + i * 7}>
          <Box x={200 + i * 540} y={160} w={440} h={110} c={hi === i ? C.amber : C.panelEdge} sw={hi === i ? 5 : 2} />
          <T x={420 + i * 540} y={228} s={38} w={700} a="middle">{s}</T>
          {i < 2 ? <Flow x1={650 + i * 540} y1={215} x2={730 + i * 540} y2={215} c={C.amber} n={2} speed={0.02} /> : null}
        </In>
      ))}
      <In at={20}>
        <Fan cx={960} cy={480} r={140} rate={9 + 5 * Math.sin(f / 30)} />
        <T x={960} y={760} s={72} w={800} a="middle">It isn't reacting to you.</T>
        <T x={960} y={860} s={72} w={800} a="middle" c={C.cyan}>It's reacting to heat.</T>
      </In>
    </Frame>
  );
};

const KINDS: Record<Kind, React.FC> = {
  title: Title, belief: Belief, origin: Origin, methods: Methods, modes: Modes, maker: Maker, loop: Loop,
  curve: Curve, hottest: Hottest, burst: Burst, hyst: Hyst, chores: Chores, air: Air, noise: Noise,
  checks: Checks, end: End,
};

export const LaptopFanScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const Scene = KINDS[kind];
  return <Scene />;
};
