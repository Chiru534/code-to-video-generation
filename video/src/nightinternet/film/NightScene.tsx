import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "../../theme";
import { Ground } from "../../kit/film";
import { lin, ph, rnd } from "../../kit/core";

/* Every scene is one 1920x1080 SVG with absolute coordinates. Content stays
 * inside x 120..1800 and y 60..940; the progress rail owns the bottom. */

type Kind =
  | "title"
  | "road"
  | "erlang"
  | "pon"
  | "sum"
  | "toy"
  | "cable"
  | "cell"
  | "ofcom"
  | "tech"
  | "fcc"
  | "reveal"
  | "test"
  | "read"
  | "queue"
  | "end";

type P = { f: number; d: number };
type Pt = [number, number];

/* ------------------------------------------------------------- primitives -- */

/** Entrance: fade in from scene fraction `at`. */
const on = ({ f, d }: P, at: number) => ph(f, d, at, at + 0.09);

const T: React.FC<{
  x: number;
  y: number;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  sans?: boolean;
  weight?: number;
  ls?: number;
  op?: number;
  children: React.ReactNode;
}> = ({ x, y, size = 28, color = C.text, anchor = "start", sans, weight, ls = 0, op = 1, children }) => (
  <text
    x={x}
    y={y}
    fill={color}
    fontSize={size}
    textAnchor={anchor}
    fontFamily={sans ? F.sans : F.mono}
    fontWeight={weight ?? (sans ? 800 : 500)}
    letterSpacing={ls}
    opacity={op}
  >
    {children}
  </text>
);

const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  stroke?: string;
  fill?: string;
  r?: number;
  op?: number;
  sw?: number;
}> = ({ x, y, w, h, stroke = C.panelEdge, fill = C.panel, r = 18, op = 1, sw = 2 }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={stroke} strokeWidth={sw} opacity={op} />
);

/** Source / qualifier chip. `x` is the centre. */
const Tag: React.FC<{ x: number; y: number; text: string; color?: string; op?: number }> = ({
  x,
  y,
  text,
  color = C.amber,
  op = 1,
}) => {
  const w = text.length * 26 * 0.61 + 44;
  return (
    <g opacity={op}>
      <rect x={x - w / 2} y={y - 33} width={w} height={48} rx={10} fill={C.bg} stroke={color} strokeOpacity={0.55} strokeWidth={2} />
      <T x={x} y={y} size={26} color={color} anchor="middle">
        {text}
      </T>
    </g>
  );
};

const Head: React.FC<{ k: string; title: string; f: number }> = ({ k, title, f }) => (
  <g>
    <T x={960} y={96} size={28} color={C.cyan} anchor="middle" ls={7}>
      {k}
    </T>
    <T x={960} y={172} size={60} anchor="middle" sans op={Math.min(1, 0.2 + f / 14)}>
      {title}
    </T>
  </g>
);

/** Point at fraction u along a polyline. */
const along = (pts: Pt[], u: number): Pt => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = u * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (left <= seg[i] || i === seg.length - 1) {
      const t = seg[i] ? left / seg[i] : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
    }
    left -= seg[i];
  }
  return pts[0];
};

const Wire: React.FC<{ pts: Pt[]; color?: string; w?: number; op?: number }> = ({
  pts,
  color = C.panelEdge,
  w = 4,
  op = 1,
}) => (
  <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" opacity={op} />
);

/** Packets travelling along a path, forever. */
const Flow: React.FC<{
  pts: Pt[];
  f: number;
  n?: number;
  speed?: number;
  color?: string;
  r?: number;
  phase?: number;
}> = ({ pts, f, n = 3, speed = 0.012, color = C.cyan, r = 7, phase = 0 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const u = (((f * speed + i / n + phase) % 1) + 1) % 1;
      const [x, y] = along(pts, u);
      return <circle key={i} cx={x} cy={y} r={r} fill={color} />;
    })}
  </g>
);

const House: React.FC<{ x: number; y: number; s?: number; color?: string; lit?: boolean }> = ({
  x,
  y,
  s = 1,
  color = C.dim,
  lit = true,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 0 L0 -30 L34 0 L34 34 L-34 34 Z" fill={C.panel} stroke={color} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-10} y={6} width={20} height={16} fill={lit ? C.amber : C.panelEdge} />
  </g>
);

/* ----------------------------------------------------------------- scenes -- */

const Title: React.FC<P> = (p) => {
  const { f, d } = p;
  const spin = f * 7;
  const lanes = [0, 1, 2, 3, 4, 5];
  const crowd = lin(f, d, 0.05, 0.6);
  return (
    <g>
      <T x={960} y={170} size={92} anchor="middle" sans op={Math.min(1, 0.35 + f / 12)}>
        Your internet plan isn't a private lane.
      </T>
      <T x={960} y={282} size={92} anchor="middle" sans color={C.cyan} op={on(p, 0.2)}>
        It's a shared one.
      </T>

      <Box x={150} y={380} w={640} h={420} />
      <T x={180} y={430} size={30} color={C.dim}>
        9:00 PM
      </T>
      <g transform={`translate(470 570) rotate(${spin})`}>
        {Array.from({ length: 10 }, (_, i) => (
          <circle
            key={i}
            cx={Math.cos((i / 10) * Math.PI * 2) * 76}
            cy={Math.sin((i / 10) * Math.PI * 2) * 76}
            r={12}
            fill={C.text}
            opacity={0.12 + (i / 10) * 0.88}
          />
        ))}
      </g>
      <T x={470} y={724} size={36} anchor="middle" color={C.red}>
        BUFFERING
      </T>
      <rect x={180} y={758} width={580} height={10} rx={5} fill={C.panelEdge} />
      <rect x={180} y={758} width={150 + (f % 90) * 0.6} height={10} rx={5} fill={C.red} />

      <Box x={850} y={380} w={920} h={420} />
      <T x={890} y={435} size={30} color={C.cyan}>
        YOUR PLAN: 500 Mbit/s
      </T>
      {lanes.map((i) => {
        const y = 490 + i * 46;
        const joined = i === 0 || crowd > i / 7;
        const pts: Pt[] = [
          [900, y],
          [1180, y],
          [1360, 605],
          [1720, 605],
        ];
        return (
          <g key={i} opacity={joined ? 1 : 0.25}>
            <Wire pts={pts} w={3} />
            {joined ? <Flow pts={pts} f={f} n={4} speed={0.01} phase={i * 0.07} color={i === 0 ? C.cyan : C.violet} r={i === 0 ? 10 : 7} /> : null}
          </g>
        );
      })}
      <T x={1720} y={560} size={28} anchor="end" color={C.amber}>
        ONE SHARED PIPE
      </T>
      <T x={890} y={776} size={26} color={C.cyan}>
        YOU
      </T>
      <T x={980} y={776} size={26} color={C.violet}>
        NEIGHBOURS
      </T>
      <Tag x={960} y={890} text="500 Mbit/s IS AN EXAMPLE PLAN · SCHEMATIC" />
    </g>
  );
};

const Road: React.FC<P> = (p) => {
  const { f, d } = p;
  const hour = lin(f, d, 0.02, 0.6);
  const clock = hour < 0.34 ? "6 PM" : hour < 0.67 ? "7:30 PM" : "9 PM";
  const homes = Array.from({ length: 6 }, (_, i) => 300 + i * 108);
  return (
    <g>
      <Head k="PAST YOUR FRONT DOOR" title="A top speed, on a road you share" f={f} />
      {homes.map((y, i) => {
        const active = i === 2 || hour > [0.1, 0.35, 0, 0.55, 0.75, 0.2][i];
        const pts: Pt[] = [
          [300, y],
          [480, y],
          [640, 570],
        ];
        const me = i === 2;
        return (
          <g key={y}>
            <House x={250} y={y - 6} color={me ? C.cyan : C.dim} lit={active} />
            <Wire pts={pts} color={me ? C.cyan : C.panelEdge} op={me ? 0.6 : 1} />
            {active ? <Flow pts={pts} f={f} n={3} speed={0.018} phase={i * 0.13} color={me ? C.cyan : C.violet} /> : null}
          </g>
        );
      })}
      <T x={130} y={homes[2] + 12} size={30} color={C.cyan}>
        YOU
      </T>
      <rect x={640} y={530} width={520} height={80} rx={40} fill={C.panel} stroke={C.amber} strokeWidth={4} />
      <Flow
        pts={[
          [670, 550],
          [1130, 550],
        ]}
        f={f}
        n={Math.round(3 + hour * 11)}
        speed={0.007}
        color={C.violet}
      />
      <Flow
        pts={[
          [670, 590],
          [1130, 590],
        ]}
        f={f}
        n={Math.round(2 + hour * 8)}
        speed={0.0062}
        color={C.cyan}
      />
      <T x={900} y={500} size={36} anchor="middle" color={C.amber}>
        SHARED SEGMENT
      </T>
      <Wire
        pts={[
          [1160, 570],
          [1500, 570],
        ]}
        w={8}
      />
      <Flow
        pts={[
          [1160, 570],
          [1380, 570],
        ]}
        f={f}
        n={6}
        speed={0.012}
      />
      <Box x={1300} y={515} w={220} h={110} stroke={C.dim} />
      <T x={1410} y={582} size={30} anchor="middle">
        PROVIDER
      </T>
      <Wire
        pts={[
          [1520, 570],
          [1600, 570],
        ]}
        w={8}
      />
      <circle cx={1690} cy={570} r={90} fill={C.panel} stroke={C.dim} strokeWidth={3} strokeDasharray="14 10" strokeDashoffset={-f} />
      <T x={1690} y={580} size={28} anchor="middle">
        INTERNET
      </T>
      <T x={900} y={730} size={76} anchor="middle" sans color={hour > 0.67 ? C.amber : C.text}>
        {clock}
      </T>
      <T x={900} y={786} size={28} anchor="middle" color={C.dim}>
        more homes online, same segment
      </T>
      <Tag x={960} y={900} text="SCHEMATIC" />
    </g>
  );
};

const Erlang: React.FC<P> = (p) => {
  const { f, d } = p;
  const step = Math.floor(f / 14);
  /* 12 subscribers, 4 lines. Which callers want a line right now. */
  const wants = Array.from({ length: 12 }, (_, i) => rnd(step * 13.1 + i * 3.7) < 0.27);
  const callers = wants.map((w, i) => (w ? i : -1)).filter((i) => i >= 0);
  const busy = callers.length > 4;
  const subY = (i: number) => 270 + i * 52;
  const lineY = (j: number) => 390 + j * 100;
  return (
    <g>
      <Head k="THE ORIGIN" title="Nobody builds a line for everyone at once" f={f} />
      <T x={150} y={370} size={190} sans color={C.amber} op={on(p, 0.04)}>
        1917
      </T>
      <g opacity={on(p, 0.12)}>
        <T x={160} y={450} size={44} sans>
          A. K. Erlang
        </T>
        <T x={160} y={504} size={28} color={C.dim}>
          Copenhagen Telephone Company
        </T>
      </g>
      <g opacity={on(p, 0.24)}>
        <Box x={150} y={560} w={600} h={170} stroke={C.amber} />
        <T x={180} y={622} size={32}>
          Published formulas for
        </T>
        <T x={180} y={676} size={40} color={C.amber} weight={700}>
          LOSS and WAITING TIME
        </T>
      </g>

      <g opacity={on(p, 0.08)}>
        <T x={930} y={228} size={28} anchor="middle" color={C.dim}>
          12 SUBSCRIBERS
        </T>
        <T x={1500} y={330} size={28} anchor="middle" color={C.dim}>
          4 LINES
        </T>
        {wants.map((w, i) => {
          const slot = callers.indexOf(i);
          const got = w && slot < 4;
          return (
            <g key={i}>
              <circle cx={930} cy={subY(i)} r={17} fill={got ? C.cyan : w ? C.red : C.panelEdge} />
              {got ? (
                <g>
                  <Wire
                    pts={[
                      [950, subY(i)],
                      [1300, lineY(slot)],
                    ]}
                    color={C.cyan}
                    op={0.5}
                  />
                  <Flow
                    pts={[
                      [950, subY(i)],
                      [1300, lineY(slot)],
                    ]}
                    f={f}
                    n={2}
                    speed={0.03}
                    r={6}
                  />
                </g>
              ) : null}
            </g>
          );
        })}
        {[0, 1, 2, 3].map((j) => (
          <g key={j}>
            <Box x={1300} y={lineY(j) - 30} w={400} h={60} stroke={j < callers.length ? C.cyan : C.panelEdge} r={10} />
            <T x={1500} y={lineY(j) + 10} size={28} anchor="middle" color={j < callers.length ? C.cyan : C.faint}>
              {j < callers.length ? "IN USE" : "FREE"}
            </T>
          </g>
        ))}
        <T x={1500} y={794} size={36} anchor="middle" color={busy ? C.red : C.green} weight={700}>
          {busy ? "ALL BUSY: CALL LOST" : "EVERY CALL FITS"}
        </T>
      </g>
      <Tag x={560} y={900} text="HISTORY: MacTUTOR, ST ANDREWS" />
      <Tag x={1400} y={900} text="SCHEMATIC EXCHANGE" color={C.dim} />
    </g>
  );
};

const Pon: React.FC<P> = (p) => {
  const { f } = p;
  const homes = Array.from({ length: 32 }, (_, i) => ({
    x: 1130 + (i % 4) * 170,
    y: 262 + Math.floor(i / 4) * 78,
  }));
  return (
    <g>
      <Head k="FIBRE · GPON" title="One strand, split many ways" f={f} />
      <Box x={140} y={450} w={250} h={150} stroke={C.cyan} />
      <T x={265} y={516} size={34} anchor="middle">
        PROVIDER
      </T>
      <T x={265} y={562} size={28} anchor="middle" color={C.dim}>
        one port
      </T>
      <Wire
        pts={[
          [390, 525],
          [770, 525],
        ]}
        color={C.cyan}
        w={10}
        op={0.45}
      />
      <Flow
        pts={[
          [390, 525],
          [770, 525],
        ]}
        f={f}
        n={5}
        speed={0.012}
        r={11}
      />
      <path d="M770 525 L880 440 L880 610 Z" fill={C.panel} stroke={C.amber} strokeWidth={5} />
      <T x={830} y={660} size={28} anchor="middle" color={C.amber}>
        PASSIVE SPLITTER
      </T>
      {homes.map((h, i) => {
        const pts: Pt[] = [
          [880, 525],
          [1060, h.y + 8],
          [h.x - 34, h.y + 8],
        ];
        return (
          <g key={i}>
            {i % 4 === 0 ? <Wire pts={pts} w={2} /> : null}
            {i % 4 === 0 ? <Flow pts={pts} f={f} n={3} speed={0.014} r={5} /> : null}
            <House x={h.x} y={h.y} s={0.8} color={i === 13 ? C.cyan : C.dim} />
            <circle cx={h.x + 46} cy={h.y + 8} r={7} fill={C.cyan} opacity={0.15 + 0.85 * Math.max(0, Math.sin(f * 0.12 - Math.floor(i / 4) * 0.5))} />
          </g>
        );
      })}
      <T x={1385} y={912} size={26} anchor="middle" color={C.dim}>
        32 homes drawn (an example split)
      </T>
      <g opacity={on(p, 0.3)}>
        <T x={430} y={320} size={96} anchor="middle" sans color={C.cyan}>
          2.4 Gbit/s
        </T>
        <T x={430} y={374} size={30} anchor="middle">
          DOWNSTREAM, SHARED BY ALL
        </T>
      </g>
      <g opacity={on(p, 0.4)}>
        <T x={430} y={760} size={28} anchor="middle" color={C.dim}>
          splits up to 1:64 are "realistic"
        </T>
      </g>
      <Tag x={490} y={840} text="SPEC FIGURE · ITU-T G.984.1" />
    </g>
  );
};

const Sum: React.FC<P> = (p) => {
  const { f } = p;
  const full = 1560;
  const carried = (2.4 / 32) * full;
  const stripes = (x: number, y: number, w: number, h: number, id: string) => (
    <g>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} rx={10} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {Array.from({ length: Math.ceil(w / 60) + 3 }, (_, i) => (
          <rect key={i} x={x - 120 + i * 60 + ((f * 1.6) % 60)} y={y - 10} width={22} height={h + 20} fill="#000" opacity={0.2} />
        ))}
      </g>
    </g>
  );
  return (
    <g>
      <Head k="DO THE SUM" title="32 homes, each sold 1 Gbit/s" f={f} />
      <g opacity={on(p, 0.03)}>
        <T x={180} y={270} size={30} color={C.violet}>
          SOLD: 32 × 1 Gbit/s = 32 Gbit/s
        </T>
        <rect x={180} y={292} width={full} height={90} rx={10} fill={C.violet} />
        {stripes(180, 292, full, 90, "ni-sold")}
        {Array.from({ length: 31 }, (_, i) => (
          <rect key={i} x={180 + ((i + 1) * full) / 32 - 2} y={292} width={4} height={90} fill={C.bg} />
        ))}
      </g>
      <g opacity={on(p, 0.15)}>
        <T x={180} y={452} size={30} color={C.cyan}>
          CARRIED: 2.4 Gbit/s
        </T>
        <rect x={180} y={474} width={carried} height={90} rx={10} fill={C.cyan} />
        {stripes(180, 474, carried, 90, "ni-carried")}
        <T x={180 + carried + 50} y={540} size={56} sans color={C.amber}>
          about 13 times oversold
        </T>
      </g>
      <g opacity={on(p, 0.3)}>
        <Box x={180} y={620} w={1560} h={200} stroke={C.amber} />
        <T x={960} y={686} size={32} anchor="middle" color={C.dim}>
          IF ALL 32 PULLED AT ONCE
        </T>
        <T x={960} y={780} size={80} anchor="middle" sans color={C.amber}>
          2,400 ÷ 32 = 75 Mbit/s each
        </T>
      </g>
      <Tag x={960} y={900} text="OUR ARITHMETIC · ILLUSTRATIVE STREET AND PLANS" />
    </g>
  );
};

const Toy: React.FC<P> = (p) => {
  const { f } = p;
  const step = Math.floor(f / 7);
  const panel = (x: number, prob: number, label: string, result: string, color: string, op: number, seed: number) => {
    const act = Array.from({ length: 32 }, (_, i) => rnd(step * 17.3 + i * 5.9 + seed) < prob);
    const n = act.filter(Boolean).length;
    return (
      <g opacity={op}>
        <Box x={x} y={220} w={790} h={610} stroke={color} />
        <T x={x + 395} y={274} size={32} anchor="middle" color={color}>
          {label}
        </T>
        {act.map((a, i) => (
          <rect key={i} x={x + 75 + (i % 8) * 81} y={304 + Math.floor(i / 8) * 60} width={64} height={44} rx={8} fill={a ? color : C.panelEdge} />
        ))}
        <T x={x + 395} y={586} size={34} anchor="middle" color={n >= 3 ? C.red : C.green} weight={700}>
          {n >= 3 ? `${n} at once: FIBRE FULL` : `${n} at once: it fits`}
        </T>
        <T x={x + 395} y={734} size={130} anchor="middle" sans color={color}>
          {result}
        </T>
        <T x={x + 395} y={796} size={28} anchor="middle" color={C.dim}>
          of the time the fibre is full
        </T>
      </g>
    );
  };
  return (
    <g>
      <Head k="TOY MODEL · 32 HOMES" title="Crowding doesn't creep. It tips." f={f} />
      {panel(150, 0.05, "EACH HOME BUSY 5% OF THE TIME", "21%", C.cyan, on(p, 0.04), 1)}
      {panel(980, 0.15, "EACH HOME BUSY 15% OF THE TIME", "88%", C.amber, on(p, 0.3), 2)}
      <Tag x={960} y={900} text="OUR ARITHMETIC · INVENTED INPUTS · FULL = 3+ HOMES AT 1 Gbit/s" />
    </g>
  );
};

const Cable: React.FC<P> = (p) => {
  const { f } = p;
  const xs = Array.from({ length: 10 }, (_, i) => 560 + i * 130);
  return (
    <g>
      <Head k="CABLE · DOCSIS" title="Same shape, in copper coax" f={f} />
      <Box x={150} y={380} w={260} h={140} stroke={C.cyan} />
      <T x={280} y={440} size={32} anchor="middle">
        OPTICAL
      </T>
      <T x={280} y={486} size={32} anchor="middle">
        NODE
      </T>
      <Wire
        pts={[
          [120, 300],
          [280, 300],
          [280, 380],
        ]}
        color={C.cyan}
        op={0.5}
        w={6}
      />
      <T x={150} y={278} size={28} color={C.cyan}>
        fibre in
      </T>
      <Wire
        pts={[
          [410, 450],
          [1780, 450],
        ]}
        color={C.amber}
        w={14}
        op={0.5}
      />
      <Flow
        pts={[
          [410, 450],
          [1780, 450],
        ]}
        f={f}
        n={22}
        speed={0.0035}
        r={8}
        color={C.violet}
      />
      <T x={1100} y={405} size={30} anchor="middle" color={C.amber}>
        ONE COAX SEGMENT, ONE SHARED CAPACITY
      </T>
      {xs.map((x, i) => {
        const me = i === 6;
        const pts: Pt[] = [
          [x, 450],
          [x, 560],
        ];
        return (
          <g key={x}>
            <Wire pts={pts} color={me ? C.cyan : C.panelEdge} />
            <Flow pts={pts} f={f} n={2} speed={0.02} phase={i * 0.17} color={me ? C.cyan : C.violet} r={6} />
            <House x={x} y={590} color={me ? C.cyan : C.dim} />
            {me ? (
              <T x={x} y={668} size={28} anchor="middle" color={C.cyan}>
                YOU
              </T>
            ) : null}
          </g>
        );
      })}
      <g opacity={on(p, 0.28)}>
        <T x={960} y={780} size={92} anchor="middle" sans color={C.amber}>
          100 to 450 homes
        </T>
        <T x={960} y={830} size={30} anchor="middle">
          typically passed per optical node
        </T>
      </g>
      <Tag x={960} y={912} text="INDUSTRY FIGURE · CableLabs · LAYOUT IS SCHEMATIC" />
    </g>
  );
};

const Cell: React.FC<P> = (p) => {
  const { f, d } = p;
  const colors = [C.cyan, C.violet, C.amber, C.green, C.pink, C.red, "#60A5FA", "#F59E0B"];
  const n = Math.min(8, 2 + Math.floor(lin(f, d, 0.05, 0.55) * 6.99));
  const shift = Math.floor(f / 8);
  const COLS = 16;
  const ROWS = 8;
  const gx = 920;
  const gy = 270;
  return (
    <g>
      <Head k="MOBILE AND 5G HOME INTERNET" title="The tower deals out the radio" f={f} />
      <path d="M270 760 L330 330 L390 760 M296 580 L364 580 M308 480 L352 480" stroke={C.text} strokeWidth={6} fill="none" />
      <circle cx={330} cy={318} r={14} fill={C.cyan} />
      {[0, 1, 2].map((k) => {
        const r = 30 + ((f * 2 + k * 60) % 180);
        return <circle key={k} cx={330} cy={318} r={r} fill="none" stroke={C.cyan} strokeWidth={3} opacity={Math.max(0, 1 - r / 210) * 0.6} />;
      })}
      {Array.from({ length: n }, (_, i) => {
        const x = 560 + (i % 2) * 150;
        const y = 290 + Math.floor(i / 2) * 140;
        return (
          <g key={i}>
            <rect x={x} y={y} width={46} height={80} rx={9} fill={C.panel} stroke={colors[i]} strokeWidth={5} />
            <Flow
              pts={[
                [345, 330],
                [x - 6, y + 40],
              ]}
              f={f}
              n={2}
              speed={0.022}
              phase={i * 0.11}
              color={colors[i]}
              r={6}
            />
          </g>
        );
      })}
      <T x={gx} y={250} size={28} color={C.dim}>
        RESOURCE BLOCKS (frequency × time)
      </T>
      {Array.from({ length: ROWS * COLS }, (_, k) => {
        const c = k % COLS;
        const r = Math.floor(k / COLS);
        const owner = Math.floor(rnd((c + shift) * 31.7 + r * 7.1) * n);
        return <rect key={k} x={gx + c * 54} y={gy + r * 50} width={48} height={44} rx={6} fill={colors[owner]} opacity={0.85} />;
      })}
      <T x={gx} y={736} size={40} sans color={C.text}>
        {n} devices asking
      </T>
      <T x={gx} y={790} size={32} color={C.amber}>
        about 1/{n} of the grid each
      </T>
      <Tag x={600} y={900} text="SPEC: 3GPP TS 38.300 §10.1" />
      <Tag x={1370} y={900} text="ILLUSTRATIVE: EQUAL SHARES" color={C.dim} />
    </g>
  );
};

const Ofcom: React.FC<P> = (p) => {
  const { f, d } = p;
  const tx = (h: number) => 180 + (h / 24) * 1560;
  const cursor = (lin(f, d, 0, 1) * 48) % 24;
  const W = 1000;
  return (
    <g>
      <Head k="EVIDENCE · UK, MARCH 2023" title="How bad is the evening, really?" f={f} />
      <g opacity={on(p, 0.06)}>
        <T x={180} y={262} size={28} color={C.dim}>
          AVERAGE MAXIMUM SPEED
        </T>
        <rect x={180} y={280} width={W} height={76} rx={10} fill={C.panelEdge} />
        <T x={180 + W - 24} y={333} size={42} anchor="end" weight={700}>
          71.0 Mbit/s
        </T>
        <T x={180} y={420} size={28} color={C.cyan}>
          AVERAGE 8 TO 10 PM
        </T>
        <rect x={180} y={438} width={W * (67.7 / 71)} height={76} rx={10} fill={C.cyan} />
        <T x={180 + W * (67.7 / 71) - 24} y={491} size={42} anchor="end" color={C.bg} weight={700}>
          67.7 Mbit/s
        </T>
        <Flow
          pts={[
            [200, 534],
            [180 + W * (67.7 / 71), 534],
          ]}
          f={f}
          n={9}
          speed={0.004}
          r={6}
        />
      </g>
      <g opacity={on(p, 0.24)}>
        <T x={1500} y={440} size={190} anchor="middle" sans color={C.cyan}>
          95%
        </T>
        <T x={1500} y={510} size={30} anchor="middle">
          of maximum, at peak
        </T>
      </g>
      <rect x={180} y={640} width={1560} height={64} rx={10} fill={C.panel} stroke={C.panelEdge} strokeWidth={2} />
      <rect x={tx(20)} y={640} width={tx(22) - tx(20)} height={64} fill={C.amber} opacity={0.7} />
      <rect x={tx(cursor) - 3} y={628} width={6} height={88} fill={C.text} />
      {[0, 6, 12, 18, 24].map((h) => (
        <T key={h} x={tx(h)} y={752} size={26} anchor="middle" color={C.dim}>
          {`${String(h).padStart(2, "0")}:00`}
        </T>
      ))}
      <T x={tx(21)} y={614} size={28} anchor="middle" color={C.amber}>
        PEAK 8-10 PM
      </T>
      <T x={960} y={820} size={28} anchor="middle" color={C.dim}>
        measured to the customer's router, not to phones over Wi-Fi
      </T>
      <Tag x={960} y={900} text="STUDY FIGURE · OFCOM, UK HOME BROADBAND PERFORMANCE, 2023" />
    </g>
  );
};

const Tech: React.FC<P> = (p) => {
  const { f } = p;
  const rows = [
    { name: "FULL FIBRE", lo: 97.6, hi: 99.3, txt: "97.6 to 99.3%", c: C.green },
    { name: "CABLE", lo: 94.2, hi: 97.9, txt: "94.2 to 97.9%", c: C.amber },
    { name: "PART FIBRE (FTTC)", lo: 94.7, hi: 96.3, txt: "94.7 to 96.3%", c: C.violet },
    { name: "ADSL2+ COPPER", lo: 92.0, hi: 92.0, txt: "92.0%", c: C.red },
  ];
  const x = (v: number) => 560 + ((v - 80) / 20) * 860;
  return (
    <g>
      <Head k="8 TO 10 PM SPEED AS A SHARE OF MAXIMUM" title="The pipe matters" f={f} />
      {rows.map((r, i) => {
        const y = 290 + i * 118;
        const op = on(p, [0.02, 0.18, 0.1, 0.34][i]);
        const sweep = ((f * 6 + i * 140) % 900) + 560;
        return (
          <g key={r.name} opacity={op}>
            <T x={530} y={y + 12} size={30} anchor="end" color={r.c}>
              {r.name}
            </T>
            <rect x={560} y={y - 26} width={860} height={52} rx={8} fill={C.panel} />
            <rect x={560} y={y - 26} width={x(r.lo) - 560} height={52} rx={8} fill={r.c} opacity={0.5} />
            <rect x={x(r.lo)} y={y - 26} width={Math.max(7, x(r.hi) - x(r.lo))} height={52} fill={r.c} />
            {sweep < x(r.lo) - 20 ? <rect x={sweep} y={y - 26} width={18} height={52} fill="#fff" opacity={0.35} /> : null}
            <T x={1460} y={y + 13} size={38} weight={700}>
              {r.txt}
            </T>
          </g>
        );
      })}
      {[80, 85, 90, 95, 100].map((v) => (
        <g key={v}>
          <line x1={x(v)} y1={250} x2={x(v)} y2={690} stroke={C.text} strokeOpacity={0.12} strokeWidth={2} />
          <T x={x(v)} y={722} size={26} anchor="middle" color={C.dim}>
            {v}%
          </T>
        </g>
      ))}
      <T x={990} y={764} size={26} anchor="middle" color={C.dim}>
        axis starts at 80% · solid part = range across packages
      </T>
      <T x={960} y={826} size={30} anchor="middle" color={C.amber} op={on(p, 0.4)}>
        Ofcom: cable congestion occurs nearer the customer
      </T>
      <Tag x={960} y={908} text="STUDY FIGURE · OFCOM, MARCH 2023 DATA · MEDIAN AVERAGES" />
    </g>
  );
};

const Fcc: React.FC<P> = (p) => {
  const { f } = p;
  return (
    <g>
      <Head k="EVIDENCE · UNITED STATES" title="FCC tests point the same way" f={f} />
      <g opacity={on(p, 0.04)}>
        <Box x={150} y={230} w={600} h={190} stroke={C.amber} />
        <T x={450} y={292} size={28} anchor="middle" color={C.amber}>
          PEAK = WEEKNIGHTS
        </T>
        <T x={450} y={382} size={72} anchor="middle" sans>
          7 to 11 PM
        </T>
      </g>
      <g opacity={on(p, 0.2)}>
        <Box x={810} y={230} w={960} h={190} stroke={C.cyan} />
        <T x={1290} y={296} size={30} anchor="middle" color={C.dim}>
          off-peak to peak, most subscribers saw
        </T>
        <T x={1290} y={382} size={64} anchor="middle" sans color={C.cyan}>
          only a slight drop
        </T>
      </g>
      <g opacity={on(p, 0.3)}>
        <T x={960} y={492} size={30} anchor="middle">
          12 provider and technology groups, download speed AT PEAK
        </T>
        {Array.from({ length: 12 }, (_, i) => {
          const good = i < 8;
          const x = 168 + i * 133;
          const lift = Math.sin(f * 0.09 - i * 0.55) * 9;
          return (
            <g key={i} transform={`translate(0 ${lift})`}>
              <rect x={x} y={530} width={118} height={118} rx={14} fill={good ? C.green : C.amber} opacity={0.85} />
              <T x={x + 59} y={602} size={30} anchor="middle" color={C.bg} weight={700}>
                {good ? "100+" : "86-90"}
              </T>
            </g>
          );
        })}
        <T x={168} y={704} size={30} color={C.green}>
          8 groups: 100% of advertised or better
        </T>
        <T x={1754} y={704} size={30} anchor="end" color={C.amber}>
          4 groups: 86 to 90%
        </T>
      </g>
      <T x={960} y={800} size={32} anchor="middle" color={C.red} op={on(p, 0.45)}>
        A median can still hide one badly crowded street.
      </T>
      <Tag x={960} y={900} text="STUDY FIGURE · FCC 13th MEASURING BROADBAND AMERICA, 2022 DATA" />
    </g>
  );
};

const Reveal: React.FC<P> = (p) => {
  const { f } = p;
  const nodes = [
    { x: 150, label: "INTERNET", c: C.dim },
    { x: 610, label: "PROVIDER", c: C.dim },
    { x: 1070, label: "YOUR ROUTER", c: C.cyan },
    { x: 1550, label: "YOUR PHONE", c: C.red },
  ];
  return (
    <g>
      <Head k="THE PART PEOPLE MISS" title="Those tests stop before your Wi-Fi" f={f} />
      <g opacity={on(p, 0.08)}>
        <path d="M170 350 L170 320 L1270 320 L1270 350" stroke={C.cyan} strokeWidth={5} fill="none" />
        <T x={720} y={294} size={34} anchor="middle" color={C.cyan}>
          WHAT THE STUDIES AIM TO MEASURE
        </T>
      </g>
      <g opacity={on(p, 0.22)}>
        <path d="M1310 350 L1310 320 L1750 320 L1750 350" stroke={C.red} strokeWidth={5} fill="none" strokeDasharray="14 10" strokeDashoffset={-f} />
        <T x={1530} y={294} size={34} anchor="middle" color={C.red}>
          LEFT OUT
        </T>
      </g>
      {nodes.map((n) => (
        <g key={n.label}>
          <Box x={n.x} y={400} w={220} h={120} stroke={n.c} />
          <T x={n.x + 110} y={470} size={28} anchor="middle">
            {n.label}
          </T>
        </g>
      ))}
      {[370, 830].map((x) => (
        <g key={x}>
          <Wire
            pts={[
              [x, 460],
              [x + 240, 460],
            ]}
            color={C.cyan}
            op={0.4}
            w={8}
          />
          <Flow
            pts={[
              [x, 460],
              [x + 240, 460],
            ]}
            f={f}
            n={5}
            speed={0.015}
          />
        </g>
      ))}
      {[0, 1, 2, 3].map((k) => {
        const u = ((f * 0.012 + k / 4) % 1 + 1) % 1;
        const x = 1300 + u * 240;
        return <path key={k} d={`M${x} 425 q 24 35 0 70`} stroke={C.red} strokeWidth={5} fill="none" opacity={1 - u * 0.75} />;
      })}
      <g opacity={on(p, 0.34)}>
        <Box x={300} y={580} w={1320} h={220} stroke={C.red} />
        <T x={600} y={656} size={30} anchor="middle" color={C.dim}>
          PLAN
        </T>
        <T x={600} y={744} size={70} anchor="middle" sans>
          500 Mbit/s
        </T>
        <T x={1020} y={656} size={30} anchor="middle" color={C.dim}>
          PHONE AT 9 PM
        </T>
        <T x={1020} y={744} size={70} anchor="middle" sans color={C.red}>
          125 Mbit/s
        </T>
        <T x={1420} y={700} size={34} anchor="middle" color={C.amber}>
          a 5% dip does
        </T>
        <T x={1420} y={746} size={34} anchor="middle" color={C.amber}>
          not explain this
        </T>
      </g>
      <Tag x={960} y={900} text="EXAMPLE SPEEDS ARE ILLUSTRATIVE · SCOPE PER OFCOM AND FCC" />
    </g>
  );
};

const Test: React.FC<P> = (p) => {
  const { f } = p;
  const cell = (x: number, y: number, link: string, when: string, c: string, at: number) => {
    const sweep = (f * 3) % 360;
    return (
      <g opacity={on(p, at)}>
        <Box x={x} y={y} w={390} h={230} stroke={c} />
        <T x={x + 195} y={y + 50} size={30} anchor="middle" color={c}>
          {`${link} · ${when}`}
        </T>
        <path d={`M${x + 115} ${y + 180} A80 80 0 0 1 ${x + 275} ${y + 180}`} stroke={C.panelEdge} strokeWidth={16} fill="none" />
        <g transform={`rotate(${-80 + (sweep < 180 ? sweep : 360 - sweep) * 0.8} ${x + 195} ${y + 180})`}>
          <line x1={x + 195} y1={y + 180} x2={x + 195} y2={y + 108} stroke={C.text} strokeWidth={6} />
        </g>
        <circle cx={x + 195} cy={y + 180} r={10} fill={C.text} />
        <T x={x + 195} y={y + 216} size={26} anchor="middle" color={C.dim}>
          write it down
        </T>
      </g>
    );
  };
  return (
    <g>
      <Head k="TEST IT YOURSELF" title="Cable first, then Wi-Fi" f={f} />
      <g opacity={on(p, 0.02)}>
        <rect x={160} y={320} width={250} height={160} rx={10} fill={C.panel} stroke={C.cyan} strokeWidth={5} />
        <rect x={130} y={484} width={310} height={22} rx={8} fill={C.cyan} />
        <T x={285} y={410} size={28} anchor="middle">
          COMPUTER
        </T>
        <Wire
          pts={[
            [285, 506],
            [285, 640],
          ]}
          color={C.cyan}
          w={8}
        />
        <Flow
          pts={[
            [285, 506],
            [285, 640],
          ]}
          f={f}
          n={4}
          speed={0.02}
        />
        <T x={315} y={584} size={30} color={C.cyan}>
          ETHERNET CABLE
        </T>
        <Box x={160} y={640} w={250} h={100} stroke={C.text} />
        <T x={285} y={702} size={32} anchor="middle">
          ROUTER
        </T>
        <T x={285} y={794} size={28} anchor="middle" color={C.amber}>
          pause everything else
        </T>
      </g>
      <T x={1035} y={262} size={36} anchor="middle" sans>
        9 AM
      </T>
      <T x={1475} y={262} size={36} anchor="middle" sans>
        9 PM
      </T>
      {cell(840, 290, "WIRED", "MORNING", C.cyan, 0.08)}
      {cell(1280, 290, "WIRED", "NIGHT", C.cyan, 0.18)}
      {cell(840, 550, "WI-FI", "MORNING", C.violet, 0.28)}
      {cell(1280, 550, "WI-FI", "NIGHT", C.violet, 0.36)}
      <T x={1255} y={830} size={28} anchor="middle" color={C.dim}>
        Wi-Fi runs from your usual seat
      </T>
      <Tag x={960} y={908} text="SCHEMATIC · CHECK THE PORT AND CABLE CAN CARRY YOUR PLAN" />
    </g>
  );
};

const Read: React.FC<P> = (p) => {
  const { f } = p;
  const rows = [
    { bars: [0.95, 0.93, 0.35, 0.28], a: "Wired fine, Wi-Fi slow", b: "The problem is inside your home", c: C.violet, at: 0.02 },
    { bars: [0.95, 0.45, 0.8, 0.4], a: "Wired drops only at night", b: "Likely crowding: send dated results", c: C.amber, at: 0.2 },
    { bars: [0.4, 0.38, 0.34, 0.3], a: "Wired slow all day", b: "Suspect line, equipment or plan", c: C.red, at: 0.38 },
  ];
  const labels = ["W·AM", "W·PM", "Fi·AM", "Fi·PM"];
  return (
    <g>
      <Head k="NOW READ IT" title="Three patterns, three culprits" f={f} />
      {rows.map((r, i) => {
        const y = 220 + i * 208;
        return (
          <g key={r.a} opacity={on(p, r.at)}>
            <Box x={150} y={y} w={1620} h={188} stroke={r.c} />
            {r.bars.map((v, k) => (
              <g key={k}>
                <rect x={190 + k * 112} y={y + 140 - v * 118} width={78} height={v * 118} rx={6} fill={k < 2 ? C.cyan : C.violet} opacity={0.75 + 0.25 * Math.sin(f * 0.13 - k * 0.9 - i)} />
                <T x={229 + k * 112} y={y + 174} size={26} anchor="middle" color={C.dim}>
                  {labels[k]}
                </T>
              </g>
            ))}
            <T x={680} y={y + 74} size={34} color={C.dim}>
              {r.a}
            </T>
            <T x={680} y={y + 138} size={44} sans color={r.c}>
              {r.b}
            </T>
            <Flow
              pts={[
                [680, y + 164],
                [1720, y + 164],
              ]}
              f={f}
              n={6}
              speed={0.005}
              color={r.c}
              r={5}
            />
          </g>
        );
      })}
      <Tag x={960} y={910} text="ILLUSTRATIVE BARS · W = WIRED, Fi = WI-FI" />
    </g>
  );
};

const Queue: React.FC<P> = (p) => {
  const { f } = p;
  const lane = (y: number) => (k: number, speed: number) => 360 + (((f * speed + k) % 900) + 900) % 900;
  const top = lane(380);
  return (
    <g>
      <Head k="ONE MORE TRAP" title="It may be the queue, not the speed" f={f} />
      <g opacity={on(p, 0.03)}>
        <T x={180} y={274} size={32} color={C.red}>
          ONE LONG LINE
        </T>
        <Box x={360} y={300} w={940} h={120} stroke={C.red} />
        {Array.from({ length: 15 }, (_, i) => {
          const x = 372 + ((i * 62 + f * 1.1) % 912);
          const isCall = i === 4;
          return <rect key={i} x={x} y={322} width={44} height={76} rx={8} fill={isCall ? C.cyan : C.amber} opacity={Math.min(1, (1284 - x) / 40)} />;
        })}
        <T x={1340} y={352} size={30} color={C.amber}>
          upload fills it;
        </T>
        <T x={1340} y={394} size={30} color={C.cyan}>
          your call waits
        </T>
      </g>
      <g opacity={on(p, 0.28)}>
        <T x={180} y={500} size={32} color={C.green}>
          WITH ACTIVE QUEUE MANAGEMENT (FQ-CoDel)
        </T>
        <Box x={360} y={526} w={940} h={96} stroke={C.amber} />
        {Array.from({ length: 5 }, (_, i) => (
          <rect key={i} x={top(i * 180, 5)} y={544} width={36} height={60} rx={8} fill={C.amber} />
        ))}
        <Box x={360} y={640} w={940} h={96} stroke={C.cyan} />
        {Array.from({ length: 3 }, (_, i) => (
          <rect key={i} x={top(i * 300, 13)} y={658} width={36} height={60} rx={8} fill={C.cyan} />
        ))}
        <T x={1340} y={586} size={30} color={C.amber}>
          upload: kept short
        </T>
        <T x={1340} y={700} size={30} color={C.cyan}>
          call: own queue
        </T>
      </g>
      <T x={960} y={812} size={30} anchor="middle" color={C.dim}>
        FCC measured: delay is higher while the line is loaded than when idle
      </T>
      <Tag x={960} y={900} text="IETF RFC 8290 · FCC 13th MBA REPORT · SCHEMATIC" />
    </g>
  );
};

const End: React.FC<P> = (p) => {
  const { f } = p;
  return (
    <g>
      <T x={960} y={250} size={100} anchor="middle" sans op={Math.min(1, 0.3 + f / 14)}>
        Your plan was always a share.
      </T>
      <T x={960} y={362} size={62} anchor="middle" sans color={C.cyan} op={on(p, 0.2)}>
        Plug in a cable and measure.
      </T>
      {Array.from({ length: 7 }, (_, i) => {
        const x = 360 + i * 200;
        const me = i === 3;
        const pts: Pt[] = [
          [x, 520],
          [x, 640],
          [960, 760],
        ];
        return (
          <g key={i}>
            <House x={x} y={486} color={me ? C.cyan : C.dim} />
            <Wire pts={pts} color={me ? C.cyan : C.panelEdge} />
            <Flow pts={pts} f={f} n={4} speed={0.012} phase={i * 0.09} color={me ? C.cyan : C.violet} />
          </g>
        );
      })}
      <rect x={760} y={760} width={400} height={80} rx={40} fill={C.panel} stroke={C.amber} strokeWidth={4} />
      <T x={960} y={811} size={32} anchor="middle" color={C.amber}>
        SHARED NETWORK
      </T>
      <Tag x={960} y={910} text="SCHEMATIC" color={C.dim} />
    </g>
  );
};

const KINDS: Record<Kind, React.FC<P>> = {
  title: Title,
  road: Road,
  erlang: Erlang,
  pon: Pon,
  sum: Sum,
  toy: Toy,
  cable: Cable,
  cell: Cell,
  ofcom: Ofcom,
  tech: Tech,
  fcc: Fcc,
  reveal: Reveal,
  test: Test,
  read: Read,
  queue: Queue,
  end: End,
};

export const NightScene: React.FC<{ kind: Kind }> = ({ kind }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const d = Math.max(1, durationInFrames);
  const q = f / d;
  const Body = KINDS[kind];
  const grid = (f * 1.2) % 96;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Ground />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px)," +
            "linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "96px 96px",
          backgroundPosition: `${grid}px ${grid}px`,
        }}
      />
      <svg
        viewBox="0 0 1920 1080"
        width={1920}
        height={1080}
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${1 + q * 0.025}) translate(${Math.sin(q * Math.PI * 2) * 8}px, 0px)`,
          transformOrigin: "center center",
        }}
      >
        <Body f={f} d={d} />
      </svg>
    </AbsoluteFill>
  );
};
