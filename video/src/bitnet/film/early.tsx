import React from "react";
import { C, F } from "../../theme";
import { Statement, Panel } from "../../kit/film";
import { ph } from "../../kit/core";
import { useT, Wrap, Tag, Sub, Mono, Card, TernaryGrid, Stat, PulseLine } from "./ui";

/* s01-s07: hook, ordinary weights, where 1.58 comes from, zero, the BitLinear
 * layer, add-only arithmetic, and training from scratch. */

export const Hook: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const glow = 0.55 + 0.45 * Math.abs(Math.sin(frame / 20));
  const tiles = [
    { t: "-1", c: C.pink },
    { t: "0", c: C.dim },
    { t: "+1", c: C.cyan },
  ];
  return (
    <Wrap gap={30}>
      <Mono text="BITNET b1.58  /  THE ERA OF 1-BIT LLMs  / ARXIV 2402.17764" at={0} />
      <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 92, letterSpacing: "-0.05em", color: C.text, lineHeight: 1.02 }}>
        Every weight is one of three numbers.
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 44 }}>
        {tiles.map((tile, i) => {
          const s = ph(frame, d, 0.06 + i * 0.07, 0.22 + i * 0.07);
          return (
            <React.Fragment key={tile.t}>
              {i > 0 ? <div style={{ fontFamily: F.mono, fontSize: 52, color: C.faint, opacity: s }}>,</div> : null}
              <div
                style={{
                  width: 300,
                  height: 220,
                  borderRadius: 28,
                  border: `3px solid ${tile.c}`,
                  backgroundColor: `${tile.c}16`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontWeight: 700,
                  fontSize: 132,
                  color: tile.c,
                  opacity: s,
                  transform: `scale(${0.92 + s * 0.08 + Math.sin(p * Math.PI * 2 + i * 1.4) * 0.015}) translateY(${(1 - s) * 30}px)`,
                  boxShadow: `0 0 ${30 + glow * 34}px ${tile.c}22`,
                }}
              >
                {tile.t}
              </div>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 42, color: C.dim }}>No decimals. No 16-bit floats.</div>
        <Tag text="PAPER FIGURE · TERNARY WEIGHTS" color={C.cyan} at={12} />
      </div>
      <Sub text="This is BitNet b1.58, and it still writes, reasons, and answers." at={20} color={C.text} size={38} />
    </Wrap>
  );
};

export const Weights: React.FC = () => {
  const { frame, d } = useT();
  const row = Math.floor(frame / 34) % 4;
  const a = [0.42, -1.37, 0.91, 0.18];
  const w = [
    [0.12, -0.44, 1.02, 0.31],
    [-0.77, 0.55, 0.08, -0.21],
    [0.63, 0.19, -0.92, 0.47],
    [0.27, -0.61, 0.35, 0.74],
  ];
  const out = w.map((r) => r.reduce((s, v, j) => s + v * a[j], 0));
  const y = ph(frame, d, 0.05, 0.3);
  const bits = [1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1];
  return (
    <Wrap gap={22}>
      <Mono text="AN ORDINARY LANGUAGE MODEL" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 26, opacity: y, transform: `translateY(${(1 - y) * 18}px)` }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 104px)", gap: 8 }}>
          {w.flatMap((r, i) =>
            r.map((v, j) => (
              <div
                key={`${i}-${j}`}
                style={{
                  width: 104,
                  height: 54,
                  borderRadius: 10,
                  border: `1px solid ${i === row ? C.amber : C.panelEdge}`,
                  backgroundColor: i === row ? "rgba(251,191,36,0.12)" : C.panel,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 26,
                  color: i === row ? C.amber : C.dim,
                }}
              >
                {v.toFixed(2)}
              </div>
            ))
          )}
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 44, color: C.dim }}>x</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {a.map((v, i) => (
            <div
              key={i}
              style={{
                width: 112,
                height: 54,
                borderRadius: 10,
                border: `1px solid ${C.violet}88`,
                backgroundColor: "rgba(167,139,250,0.10)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 26,
                color: C.violet,
              }}
            >
              {v.toFixed(2)}
            </div>
          ))}
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 44, color: C.dim }}>=</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {out.map((v, i) => (
            <div
              key={i}
              style={{
                width: 150,
                height: 54,
                borderRadius: 10,
                border: `1px solid ${i === row ? C.green : C.panelEdge}`,
                backgroundColor: i === row ? "rgba(52,211,153,0.12)" : C.panel,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 26,
                color: i === row ? C.green : C.dim,
              }}
            >
              {v.toFixed(2)}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>ONE 16-BIT FLOAT WEIGHT =</div>
        <div style={{ display: "flex", gap: 5 }}>
          {bits.map((b, i) => {
            const col = i === 0 ? C.pink : i < 6 ? C.amber : C.cyan;
            return (
              <div
                key={i}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 8,
                  border: `1px solid ${col}99`,
                  backgroundColor: `${col}${b ? "33" : "10"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: F.mono,
                  fontSize: 26,
                  color: col,
                }}
              >
                {b}
              </div>
            );
          })}
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 28, color: C.faint }}>2 BYTES</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <Stat value="65,536" label="POSSIBLE 16-BIT PATTERNS" color={C.amber} at={14} valueSize={64} />
        <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, maxWidth: 720, lineHeight: 1.3 }}>
          Every token multiplies activations by matrices of these weights. That is where the memory and the arithmetic go.
        </div>
      </div>
      <Tag text="ARITHMETIC · 2^16 = 65,536" color={C.amber} at={20} />
    </Wrap>
  );
};

export const Bits: React.FC = () => {
  const { frame, d } = useT();
  const fp = ph(frame, d, 0.42, 0.68);
  const cards = [
    { name: "1 BIT", values: "-1  +1", count: "2 values", eq: "log2(2) = 1.00 bit", color: C.violet },
    { name: "TERNARY", values: "-1  0  +1", count: "3 values", eq: "log2(3) = 1.58496 bits", color: C.cyan },
  ];
  return (
    <Wrap gap={24}>
      <Mono text="HOW MANY BITS IS A CHOICE OF THREE?" at={0} />
      <div style={{ display: "flex", gap: 30 }}>
        {cards.map((c, i) => (
          <Card key={c.name} at={i * 10} accent={`${c.color}77`} width={i === 0 ? 580 : 700} pad="26px 32px">
            <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.2em", color: c.color }}>{c.name}</div>
            <div style={{ fontFamily: F.mono, fontSize: 66, fontWeight: 700, color: C.text, marginTop: 10, letterSpacing: "0.02em" }}>{c.values}</div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 14, fontFamily: F.mono, fontSize: 28 }}>
              <span style={{ color: C.dim }}>{c.count}</span>
              <span style={{ color: c.color }}>{c.eq}</span>
            </div>
          </Card>
        ))}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: 28,
          opacity: fp,
          transform: `translateY(${(1 - fp) * 20}px)`,
        }}
      >
        <div style={{ fontFamily: F.mono, fontSize: 58, color: C.dim }}>log2(3)</div>
        <div style={{ fontFamily: F.mono, fontSize: 58, color: C.faint }}>=</div>
        <div style={{ fontFamily: F.mono, fontSize: 108, fontWeight: 700, color: C.cyan, letterSpacing: "-0.03em" }}>1.58496...</div>
        <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 68, color: C.text }}>bits</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <Tag text="OUR ARITHMETIC · LOG2(3)" color={C.cyan} at={18} />
        <div style={{ fontFamily: F.sans, fontSize: 34, color: C.dim }}>Round it to the name: 1.58 bits per weight.</div>
      </div>
    </Wrap>
  );
};

export const Zero: React.FC = () => {
  const { frame, d } = useT();
  const active = Math.floor(frame / 55) % 3;
  const gates = [
    { w: "+1", title: "PASS", body: "keep the feature", out: "x", color: C.cyan },
    { w: "0", title: "DROP", body: "feature filtering", out: "0", color: C.dim },
    { w: "-1", title: "INVERT", body: "flip the sign", out: "-x", color: C.pink },
  ];
  return (
    <Wrap gap={26}>
      <Mono text="ZERO IS NOT A ROUNDING LEFTOVER" at={0} />
      <div style={{ display: "flex", gap: 24 }}>
        {gates.map((g, i) => {
          const s = ph(frame, d, 0.04 + i * 0.06, 0.22 + i * 0.06);
          const on = i === active;
          return (
            <div
              key={g.w}
              style={{
                width: 470,
                padding: "22px 26px",
                borderRadius: 20,
                border: `2px solid ${on ? g.color : C.panelEdge}`,
                backgroundColor: on ? `${g.color}18` : C.panel,
                opacity: s,
                transform: `translateY(${(1 - s) * 20 + (on ? -6 : 0)}px) scale(${on ? 1.03 : 1})`,
                boxSizing: "border-box",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <div style={{ fontFamily: F.mono, fontSize: 68, fontWeight: 700, color: g.color }}>{g.w}</div>
                <div style={{ fontFamily: F.mono, fontSize: 28, letterSpacing: "0.16em", color: C.dim }}>{g.title}</div>
              </div>
              <div style={{ fontFamily: F.sans, fontSize: 36, color: C.text, marginTop: 10 }}>{g.body}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 18 }}>
                <div style={{ fontFamily: F.mono, fontSize: 28, color: C.violet }}>x</div>
                <div style={{ flex: 1, height: 4, backgroundColor: C.panelEdge, position: "relative" }}>
                  <div
                    style={{
                      position: "absolute",
                      left: `${((frame * 2.4 + i * 90) % 360) / 3.6}%`,
                      top: -8,
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      backgroundColor: on ? g.color : C.faint,
                    }}
                  />
                </div>
                <div style={{ fontFamily: F.mono, fontSize: 28, color: g.color }}>{g.out}</div>
              </div>
            </div>
          );
        })}
      </div>
      <Sub text="A gate that can close: the network learns which connections matter, and silences the rest." at={16} color={C.text} size={36} />
      <Tag text="PAPER MECHANISM · FEATURE FILTERING" color={C.cyan} at={22} />
    </Wrap>
  );
};

export const BitLinear: React.FC = () => {
  const { frame, d } = useT();
  const stage = Math.floor(frame / 70) % 4;
  const steps = [
    { t: "W", s: "float weights", c: C.violet },
    { t: "W / (mean|W| + eps)", s: "scale by average size", c: C.amber },
    { t: "RoundClip(-1, 1)", s: "ternary matrix", c: C.cyan },
  ];
  return (
    <Wrap gap={22}>
      <Mono text="THE LAYER: BitLinear" at={0} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "18px 30px",
          borderRadius: 18,
          border: `2px solid ${C.cyan}66`,
          backgroundColor: "rgba(34,211,238,0.07)",
        }}
      >
        <div style={{ fontFamily: F.mono, fontSize: 46, color: C.cyan, fontWeight: 700 }}>W&#771; = RoundClip( W / (&#947; + &#949;), -1, 1 )</div>
        <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim, marginLeft: 10 }}>&#947; = mean(|W|)</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        {steps.map((st, i) => (
          <React.Fragment key={st.t}>
            {i > 0 ? <div style={{ fontFamily: F.mono, fontSize: 40, color: C.faint }}>&#8594;</div> : null}
            <Card at={i * 8} accent={stage === i ? st.c : C.panelEdge} width={i === 1 ? 430 : 360} pad="20px 24px">
              <div style={{ fontFamily: F.mono, fontSize: i === 0 ? 38 : 30, color: st.c, fontWeight: 700, whiteSpace: "nowrap" }}>{st.t}</div>
              <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, marginTop: 8 }}>{st.s}</div>
            </Card>
          </React.Fragment>
        ))}
        <div style={{ fontFamily: F.mono, fontSize: 40, color: C.faint }}>&#8594;</div>
        <TernaryGrid rows={4} cols={4} cell={62} seed={9} at={20} />
      </div>
      <div style={{ display: "flex", gap: 26, alignItems: "stretch" }}>
        <Card at={18} accent={`${C.violet}88`} width={760} pad="20px 26px">
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: C.violet, letterSpacing: "0.12em" }}>ACTIVATIONS</div>
            <div style={{ fontFamily: F.mono, fontSize: 32, color: C.text }}>8-bit integer per token</div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            {Array.from({ length: 12 }).map((_, i) => {
              const h = 22 + Math.round(34 * Math.abs(Math.sin(i * 1.3 + frame / 18)));
              return (
                <div
                  key={i}
                  style={{
                    width: 46,
                    height: 60,
                    display: "flex",
                    alignItems: "flex-end",
                    borderRadius: 6,
                    backgroundColor: "rgba(167,139,250,0.10)",
                  }}
                >
                  <div style={{ width: 46, height: h, borderRadius: 6, backgroundColor: C.violet, opacity: 0.8 }} />
                </div>
              );
            })}
          </div>
        </Card>
        <Card at={26} accent={`${C.amber}66`} width={880} pad="20px 26px">
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.amber, letterSpacing: "0.12em" }}>TRAINING ONLY</div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.text, marginTop: 12, lineHeight: 1.3 }}>
            Keep a higher-precision copy of the weights. Gradients pass straight through the rounding step.
          </div>
          <PulseLine width={790} color={C.amber} speed={5} />
        </Card>
      </div>
      <Tag text="SCHEMATIC · PAPER EQUATION (ABSMEAN QUANTIZATION)" color={C.cyan} at={14} />
    </Wrap>
  );
};

export const AddOnly: React.FC = () => {
  const { frame, d } = useT();
  const x = 0.75;
  const rows = [
    { w: "+1", op: "ADD", calc: `x + x = +${(x + x).toFixed(2)}`, color: C.cyan },
    { w: "-1", op: "SUBTRACT", calc: `x - x = 0.00`, color: C.pink },
    { w: "0", op: "SKIP", calc: "do nothing", color: C.dim },
  ];
  const ep = ph(frame, d, 0.34, 0.58);
  const active = Math.floor(frame / 42) % 3;
  return (
    <Wrap gap={22}>
      <Mono text="WHAT A MATRIX MULTIPLY BECOMES" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", gap: 12, marginBottom: 2 }}>
            <div style={{ width: 110, fontFamily: F.mono, fontSize: 26, color: C.faint }}>WEIGHT</div>
            <div style={{ width: 220, fontFamily: F.mono, fontSize: 26, color: C.faint }}>OPERATION</div>
            <div style={{ width: 410, fontFamily: F.mono, fontSize: 26, color: C.faint }}>ON ACTIVATION x = +0.75</div>
          </div>
          {rows.map((r, i) => (
            <div
              key={r.w}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "14px 18px",
                borderRadius: 16,
                border: `1px solid ${active === i ? r.color : C.panelEdge}`,
                backgroundColor: active === i ? `${r.color}16` : C.panel,
                opacity: ph(frame, d, 0.03 + i * 0.06, 0.2 + i * 0.06),
              }}
            >
              <div style={{ width: 110, fontFamily: F.mono, fontSize: 46, fontWeight: 700, color: r.color }}>{r.w}</div>
              <div style={{ width: 220, fontFamily: F.mono, fontSize: 32, letterSpacing: "0.08em", color: C.text }}>{r.op}</div>
              <div style={{ width: 410, fontFamily: F.mono, fontSize: 34, color: r.color }}>{r.calc}</div>
            </div>
          ))}
        </div>
        <div
          style={{
            width: 520,
            padding: "30px 34px",
            borderRadius: 24,
            border: `2px solid ${C.amber}`,
            backgroundColor: "rgba(251,191,36,0.08)",
            opacity: ep,
            transform: `scale(${0.94 + 0.06 * ep})`,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.amber }}>ESTIMATED ARITHMETIC ENERGY</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 8 }}>
            <div style={{ fontFamily: F.mono, fontSize: 128, fontWeight: 700, color: C.amber, lineHeight: 1 }}>71.4x</div>
            <div style={{ fontFamily: F.sans, fontSize: 40, fontWeight: 800, color: C.text }}>less</div>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 14, lineHeight: 1.3 }}>
            for matrix-multiply arithmetic, on 7 nm cells.
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 16 }}>
            No multipliers. Integer adds only.
          </div>
        </div>
      </div>
      <Tag text="POTENTIAL · PAPER ESTIMATE (HOROWITZ 7 nm ARITHMETIC MODEL, NOT WALL-PLUG)" color={C.amber} at={16} />
    </Wrap>
  );
};

export const FromScratch: React.FC = () => {
  const { frame, d } = useT();
  const run = ph(frame, d, 0.2, 0.8);
  const tokens = Math.round(run * 100);
  const scan = (frame * 3.4) % 1280;
  return (
    <Wrap gap={24}>
      <Mono text="YOU DO NOT GET THIS BY ROUNDING A FINISHED MODEL" at={0} />
      <div style={{ display: "flex", gap: 26 }}>
        <Card at={4} accent={`${C.red}88`} width={620} pad="26px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.red }}>ROUND AFTER TRAINING</div>
          <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 46, color: C.text, marginTop: 10 }}>A finished 16-bit model</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 22 }}>
            <TernaryGrid rows={3} cols={6} cell={56} seed={4} scan={false} />
            <div style={{ position: "relative", width: 120, height: 120 }}>
              <div style={{ position: "absolute", left: 8, top: 8, width: 100, height: 100, borderRadius: 50, border: `5px solid ${C.red}` }} />
              <div style={{ position: "absolute", left: 22, top: 56, width: 76, height: 8, borderRadius: 4, backgroundColor: C.red, transform: "rotate(45deg)" }} />
            </div>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 18 }}>Squeezed down: the weights never learned to live there.</div>
        </Card>
        <Card at={12} accent={`${C.green}99`} width={1020} pad="26px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.green }}>QUANTIZATION-AWARE TRAINING</div>
          <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 46, color: C.text, marginTop: 10 }}>
            Train from scratch with ternary weights from step zero
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 24 }}>
            <div style={{ flex: 1, position: "relative", height: 122, borderRadius: 14, backgroundColor: "#0B0D14", border: `1px solid ${C.panelEdge}`, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${run * 100}%`, backgroundColor: "rgba(52,211,153,0.22)" }} />
              <div style={{ position: "absolute", left: Math.min(scan, 1250), top: 0, bottom: 0, width: 4, backgroundColor: C.green, opacity: 0.8 }} />
              <div style={{ position: "absolute", left: 22, top: 16, fontFamily: F.mono, fontSize: 32, color: C.green, whiteSpace: "nowrap" }}>{tokens}B / 100B TOKENS</div>
              <div style={{ position: "absolute", left: 22, bottom: 16, fontFamily: F.mono, fontSize: 23, color: C.dim, whiteSpace: "nowrap" }}>REDPAJAMA · CONSTRAINT ON EVERY STEP</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ fontFamily: F.mono, fontSize: 34, color: C.cyan }}>700M &#8594; 3.9B params</div>
              <div style={{ fontFamily: F.mono, fontSize: 34, color: C.cyan }}>100B tokens</div>
            </div>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 18 }}>
            First paper: 700 million to 3.9 billion parameters.
          </div>
        </Card>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Tag text="PAPER METHOD · QUANTIZATION-AWARE TRAINING" color={C.cyan} at={16} />
        <div style={{ fontFamily: F.mono, fontSize: 28, color: C.faint }}>constraint on during pretraining, not applied afterward</div>
      </div>
    </Wrap>
  );
};
