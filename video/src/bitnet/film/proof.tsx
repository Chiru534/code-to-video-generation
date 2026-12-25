import React from "react";
import { C, F } from "../../theme";
import { prog } from "../../kit/film";
import { ph, lin } from "../../kit/core";
import { useT, Wrap, Tag, Sub, Mono, Card } from "./ui";

/* s08-s14: the first paper's scaling results, the 2B4T release, and the
 * benchmark tables. Every number on screen is a paper figure. */

const BarRow: React.FC<{
  label: string;
  value: string;
  frac: number;
  color: string;
  at?: number;
  sub?: string;
  floor?: number;
  labelWidth?: number;
}> = ({ label, value, frac, color, at = 0, sub, floor = 0.06, labelWidth = 330 }) => {
  const { frame } = useT();
  const p = prog(frame, at, 26);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 18, width: "100%" }}>
      <div style={{ width: labelWidth, fontFamily: F.mono, fontSize: 28, color: C.dim, textAlign: "right", whiteSpace: "nowrap" }}>{label}</div>
      <div style={{ flex: 1, height: 44, borderRadius: 10, backgroundColor: "#0B0D14", border: `1px solid ${C.panelEdge}`, overflow: "hidden" }}>
        <div style={{ width: `${Math.max(floor, frac * p) * 100}%`, height: 44, backgroundColor: color, borderRadius: 9, opacity: 0.88 }} />
      </div>
      <div style={{ width: 150, fontFamily: F.mono, fontSize: 30, fontWeight: 700, color, textAlign: "right", whiteSpace: "nowrap" }}>{value}</div>
      {sub ? <div style={{ width: 190, fontFamily: F.mono, fontSize: 26, color: C.faint, whiteSpace: "nowrap" }}>{sub}</div> : null}
    </div>
  );
};

export const Match: React.FC = () => {
  return (
    <Wrap gap={22}>
      <Mono text="THE RESULT THAT MADE PEOPLE PAY ATTENTION: 3B PARAMETERS" at={0} />
      <div style={{ display: "flex", gap: 24, alignItems: "stretch" }}>
        <Card at={2} accent={`${C.cyan}99`} width={720} pad="24px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.cyan }}>3B vs LLaMA 3B BASELINE</div>
          <div style={{ display: "flex", gap: 22, marginTop: 16 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, whiteSpace: "nowrap" }}>PERPLEXITY</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 4, whiteSpace: "nowrap" }}>
                <div style={{ fontFamily: F.mono, fontSize: 58, fontWeight: 700, color: C.cyan, lineHeight: 1.1 }}>10.04</div>
                <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>vs 9.91</div>
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 4 }}>LOWER IS BETTER</div>
            </div>
            <div style={{ width: 1, backgroundColor: C.panelEdge }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, whiteSpace: "nowrap" }}>END-TASK AVG</div>
              <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 4, whiteSpace: "nowrap" }}>
                <div style={{ fontFamily: F.mono, fontSize: 58, fontWeight: 700, color: C.cyan, lineHeight: 1.1 }}>50.2</div>
                <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>vs 49.7</div>
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 4 }}>HIGHER IS BETTER</div>
            </div>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 16, lineHeight: 1.3 }}>
            On par at 3B: same size, same token budget, ternary weights.
          </div>
        </Card>
        <Card at={12} accent={`${C.amber}88`} width={920} pad="24px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.amber }}>RTX 4090 GPU MEMORY (GB)</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 6, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.mono, fontSize: 68, fontWeight: 700, color: C.cyan, lineHeight: 1 }}>2.22 GB</div>
            <div style={{ fontFamily: F.mono, fontSize: 34, color: C.dim }}>vs 7.89 GB</div>
            <div style={{ marginLeft: "auto", fontFamily: F.mono, fontSize: 48, fontWeight: 700, color: C.amber }}>3.55x less</div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <div style={{ width: `${(2.22 / 7.89) * 100}%`, height: 34, borderRadius: 8, backgroundColor: C.cyan }} />
            <div style={{ width: `${((7.89 - 2.22) / 7.89) * 100}%`, height: 34, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.10)", border: `1px solid ${C.panelEdge}` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 8 }}>
            <span>BitNet b1.58 3B</span>
            <span>LLaMA 3B floor</span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 18, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim }}>LATENCY/TOKEN</div>
            <div style={{ fontFamily: F.mono, fontSize: 38, fontWeight: 700, color: C.cyan }}>1.87 ms</div>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>vs 5.07 ms</div>
            <div style={{ marginLeft: "auto", fontFamily: F.mono, fontSize: 36, fontWeight: 700, color: C.amber }}>2.7x faster</div>
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 12 }}>
            RTX 4090 · 3B model · measured on GPU
          </div>
        </Card>
      </div>
      <Tag text="PAPER FIGURE · arXiv 2402.17764 · 3B RESULTS" color={C.cyan} at={14} />
    </Wrap>
  );
};

export const Scale: React.FC = () => {
  const { frame } = useT();
  const scan = (frame * 3) % 100;
  return (
    <Wrap gap={22}>
      <Mono text="SCALE IT UP: 70B PARAMETERS ON 2 x 80 GB A100" at={0} />
      <div style={{ display: "flex", gap: 24, width: 1680 }}>
        <Card at={2} accent={`${C.cyan}99`} width={820} pad="24px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.cyan }}>MAX BATCH SIZE, SEQUENCE 512</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 6 }}>
            <div style={{ fontFamily: F.mono, fontSize: 92, fontWeight: 700, color: C.cyan, lineHeight: 1 }}>176</div>
            <div style={{ fontFamily: F.mono, fontSize: 38, color: C.dim }}>vs 16</div>
            <div style={{ marginLeft: "auto", fontFamily: F.mono, fontSize: 64, fontWeight: 700, color: C.amber }}>11.0x</div>
          </div>
          <div style={{ position: "relative", height: 38, marginTop: 16, display: "flex", gap: 8 }}>
            <div style={{ width: "30%", height: 34, borderRadius: 8, backgroundColor: C.cyan }} />
            <div style={{ flex: 1, height: 34, borderRadius: 8, backgroundColor: "rgba(34,211,238,0.12)", border: `1px solid ${C.cyan}55` }} />
            <div style={{ position: "absolute", left: `${Math.min(97, scan)}%`, top: -8, width: 8, height: 50, backgroundColor: C.amber, opacity: 0.8 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 10 }}>
            <span>BitNet b1.58 70B</span>
            <span>LLaMA 70B: 16</span>
          </div>
        </Card>
        <Card at={12} accent={`${C.green}88`} width={836} pad="24px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.green }}>THROUGHPUT, TOKENS PER SECOND</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 6 }}>
            <div style={{ fontFamily: F.mono, fontSize: 92, fontWeight: 700, color: C.green, lineHeight: 1 }}>2977</div>
            <div style={{ fontFamily: F.mono, fontSize: 38, color: C.dim }}>vs 333</div>
            <div style={{ marginLeft: "auto", fontFamily: F.mono, fontSize: 64, fontWeight: 700, color: C.amber }}>8.9x</div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 7, height: 80, marginTop: 12 }}>
            {Array.from({ length: 28 }).map((_, i) => {
              const on = i < Math.round(((frame % 180) / 180) * 28);
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: 18 + ((i * 37) % 62),
                    borderRadius: 5,
                    backgroundColor: on ? C.green : "rgba(52,211,153,0.16)",
                    opacity: on ? 0.9 : 0.5,
                  }}
                />
              );
            })}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 10 }}>BitNet b1.58 70B vs LLaMA 70B</div>
        </Card>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Card at={22} accent={`${C.violet}88`} width={820} pad="14px 26px" style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim }}>3.9B END-TASK AVG</div>
          <div style={{ fontFamily: F.mono, fontSize: 44, fontWeight: 700, color: C.violet }}>51.2</div>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>vs LLaMA 3B 49.7</div>
        </Card>
        <Tag text="PAPER FIGURE · 70B & 3.9B RESULTS, arXiv 2402.17764" color={C.cyan} at={16} />
      </div>
    </Wrap>
  );
};

export const Equiv: React.FC = () => {
  const { frame, d } = useT();
  const rows = [
    { small: "13B", big: "3B", note: "ternary 13B ~ full-precision 3B" },
    { small: "30B", big: "7B", note: "ternary 30B ~ full-precision 7B" },
    { small: "70B", big: "13B", note: "ternary 70B ~ full-precision 13B" },
  ];
  const p = ph(frame, d, 0.42, 0.66);
  return (
    <Wrap gap={24}>
      <Mono text="THE PAPER'S RULE OF THUMB: MATCHED EFFICIENCY" at={0} />
      <div style={{ display: "flex", alignItems: "center", gap: 22, width: 1680 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 880 }}>
          {rows.map((r, i) => (
            <Card key={r.small} at={i * 8} accent={`${C.cyan}66`} width={880} pad="16px 26px">
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ width: 190 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 52, fontWeight: 700, color: C.cyan }}>{r.small}</div>
                  <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>TERNARY</div>
                </div>
                <div style={{ fontFamily: F.mono, fontSize: 42, color: C.amber }}>&#8776;</div>
                <div style={{ width: 190 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 52, fontWeight: 700, color: C.text }}>{r.big}</div>
                  <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>FP16</div>
                </div>
                <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, flex: 1, lineHeight: 1.22 }}>
                  {r.note}
                </div>
              </div>
            </Card>
          ))}
        </div>
        <Card at={18} accent={`${C.amber}88`} width={778} pad="26px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.14em", color: C.amber }}>8-BIT ACTIVATIONS: THE KV CACHE HALVES</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 10 }}>
            <div style={{ fontFamily: F.mono, fontSize: 92, fontWeight: 700, color: C.amber, lineHeight: 1 }}>2x</div>
            <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: C.text }}>context, same memory</div>
          </div>
          <div style={{ marginTop: 22, opacity: p }}>
            {["16-BIT ACTIVATIONS", "8-BIT ACTIVATIONS"].map((l, i) => (
              <div key={l} style={{ marginTop: i ? 16 : 0 }}>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: i ? C.cyan : C.dim }}>{l}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  {Array.from({ length: 16 }).map((_, j) => (
                    <div
                      key={j}
                      style={{
                        flex: 1,
                        height: 28,
                        borderRadius: 6,
                        backgroundColor: j < (i === 0 ? 8 : 16) && j >= (i === 0 ? 8 : 0) ? (i ? C.cyan : C.violet) : "rgba(255,255,255,0.07)",
                        opacity: i === 0 ? 0.85 - j * 0.03 : 0.85,
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 8 }}>
              <span>0</span>
              <span>CONTEXT LENGTH</span>
              <span>2x</span>
            </div>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, marginTop: 18, lineHeight: 1.28 }}>
            The authors argue fully unlocking this needs chips built for 1-bit arithmetic.
          </div>
        </Card>
      </div>
      <Tag text="PAPER RULE OF THUMB · LATENCY, MEMORY, ENERGY · arXiv 2402.17764" color={C.amber} at={14} />
    </Wrap>
  );
};

export const Proof: React.FC = () => {
  const { frame, d } = useT();
  const pulse = 0.6 + 0.4 * Math.sin(frame / 16);
  const specs = [
    ["PARAMETERS", "2 billion"],
    ["TRAINING TOKENS", "4 trillion"],
    ["LAYERS", "30"],
    ["FFN ACTIVATION", "ReLU squared"],
    ["TOKENIZER", "LLaMA 3 · 128,256"],
    ["RELEASE", "open weights + GPU/CPU code"],
  ];
  return (
    <Wrap gap={24}>
      <Mono text="APRIL 2025: THE OPEN PROOF" at={0} />
      <div style={{ display: "flex", gap: 28, alignItems: "center" }}>
        <Card at={2} accent={C.cyan} width={500} pad="30px 34px" style={{ textAlign: "center", boxShadow: `0 0 ${24 + pulse * 20}px rgba(34,211,238,0.14)` }}>
          <div style={{ fontFamily: F.mono, fontSize: 28, letterSpacing: "0.14em", color: C.dim }}>MICROSOFT · arXiv 2504.12285</div>
          <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 92, letterSpacing: "-0.05em", color: C.cyan, lineHeight: 1.05, marginTop: 12 }}>
            BitNet b1.58
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 104, fontWeight: 700, color: C.text, lineHeight: 1.05 }}>2B4T</div>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.amber, marginTop: 12 }}>TRAINED FROM SCRATCH · TERNARY</div>
        </Card>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, width: 1148 }}>
          {specs.map(([k, v], i) => (
            <Card key={k} at={8 + i * 5} accent={C.panelEdge} pad="18px 24px">
              <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.faint }}>{k}</div>
              <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 44, letterSpacing: "-0.03em", color: C.text, marginTop: 4 }}>{v}</div>
            </Card>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Tag text="PAPER FIGURE · TECHNICAL REPORT (16 APR 2025)" color={C.cyan} at={14} />
        <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim }}>
          Compared with the strongest full-precision models in the 1-2 billion class.
        </div>
      </div>
    </Wrap>
  );
};

export const Efficiency: React.FC = () => {
  const { frame, d } = useT();
  const rows = [
    { m: "LLaMA 3.2 1B", mem: "2.0 GB", ms: "48 ms", j: "0.258 J", avg: "44.90" },
    { m: "Gemma-3 1B", mem: "1.4 GB", ms: "41 ms", j: "0.186 J", avg: "43.74" },
    { m: "Qwen2.5 1.5B", mem: "2.6 GB", ms: "65 ms", j: "0.347 J", avg: "55.23" },
    { m: "SmolLM2 1.7B", mem: "3.2 GB", ms: "67 ms", j: "0.425 J", avg: "48.70" },
    { m: "MiniCPM 2B", mem: "4.8 GB", ms: "124 ms", j: "0.649 J", avg: "42.05" },
    { m: "BitNet b1.58 2B", mem: "0.4 GB", ms: "29 ms", j: "0.028 J", avg: "54.19" },
  ];
  const scan = Math.floor(frame / 22) % rows.length;
  const appear = ph(frame, d, 0.04, 0.26);
  return (
    <Wrap gap={18}>
      <Mono text="EFFICIENCY TABLE: BITNET b1.58 2B AGAINST ITS 1-2B CLASS" at={0} />
      <div style={{ width: 1680, border: `1px solid ${C.panelEdge}`, borderRadius: 18, overflow: "hidden", backgroundColor: C.panel, opacity: appear }}>
        <div style={{ display: "grid", gridTemplateColumns: "350px 280px 230px 340px 190px 242px", padding: "14px 24px", backgroundColor: "#0B0D14", borderBottom: `1px solid ${C.panelEdge}` }}>
          {["MODEL", "NON-EMB MEMORY", "CPU / TOKEN", "EST. DECODE ENERGY", "AVG SCORE", "CLASS"].map((h) => (
            <div key={h} style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.06em", color: C.faint }}>{h}</div>
          ))}
        </div>
        {rows.map((r, i) => {
          const hot = i === rows.length - 1;
          const bg = hot ? "rgba(34,211,238,0.13)" : i === scan ? "rgba(255,255,255,0.035)" : "transparent";
          return (
            <div
              key={r.m}
              style={{
                display: "grid",
                gridTemplateColumns: "350px 280px 230px 340px 190px 242px",
                padding: "10px 24px",
                alignItems: "center",
                backgroundColor: bg,
                borderBottom: i === rows.length - 1 ? "none" : `1px solid ${C.panelEdge}`,
              }}
            >
              <div style={{ fontFamily: F.sans, fontWeight: hot ? 800 : 600, fontSize: 32, color: hot ? C.cyan : C.text }}>{r.m}</div>
              <div style={{ fontFamily: F.mono, fontSize: 32, fontWeight: hot ? 700 : 400, color: hot ? C.cyan : C.dim }}>{r.mem}</div>
              <div style={{ fontFamily: F.mono, fontSize: 32, fontWeight: hot ? 700 : 400, color: hot ? C.green : C.dim }}>{r.ms}</div>
              <div style={{ fontFamily: F.mono, fontSize: 32, fontWeight: hot ? 700 : 400, color: hot ? C.amber : C.dim }}>{r.j}</div>
              <div style={{ fontFamily: F.mono, fontSize: 32, fontWeight: hot ? 700 : 400, color: hot ? C.cyan : C.dim }}>{r.avg}</div>
              <div style={{ fontFamily: F.mono, fontSize: 26, color: hot ? C.cyan : C.faint, whiteSpace: "nowrap" }}>{hot ? "TERNARY 1.58b" : "FULL PRECISION"}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Tag text="PAPER FIGURE · TABLE 1, arXiv 2504.12285v2 · CPU LATENCY & ESTIMATED ENERGY" color={C.amber} at={14} />
      </div>
      <Sub text="Non-embedding memory on device. CPU latency measured. Decoding energy is the paper's estimate." at={20} size={32} max={1600} />
    </Wrap>
  );
};

export const Quality: React.FC = () => {
  const rows = [
    { label: "Qwen2.5 1.5B", v: 55.23, c: C.amber },
    { label: "BitNet b1.58 2B", v: 54.19, c: C.cyan },
    { label: "SmolLM2 1.7B", v: 48.70, c: C.dim },
    { label: "LLaMA 3.2 1B", v: 44.90, c: C.dim },
    { label: "Gemma-3 1B", v: 43.74, c: C.dim },
    { label: "MiniCPM 2B", v: 42.05, c: C.dim },
  ];
  return (
    <Wrap gap={18}>
      <Mono text="DOES IT HOLD UP ON QUALITY? AVERAGE OVER THE PAPER'S BENCHMARKS" at={0} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 1680 }}>
        {rows.map((r, i) => (
          <BarRow
            key={r.label}
            label={r.label}
            value={r.v.toFixed(2)}
            frac={r.v / 60}
            color={r.c}
            at={4 + i * 5}
            sub={r.label.startsWith("BitNet") ? "TERNARY" : undefined}
          />
        ))}
      </div>
      <div style={{ display: "flex", gap: 22, alignItems: "stretch" }}>
        <Card at={24} accent={`${C.green}88`} width={640} pad="14px 24px">
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: C.green, letterSpacing: "0.1em" }}>GSM8K · WINS</div>
            <div style={{ fontFamily: F.mono, fontSize: 40, fontWeight: 700, color: C.green }}>58.38</div>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>vs 56.79</div>
          </div>
        </Card>
        <Card at={28} accent={`${C.red}88`} width={620} pad="14px 24px">
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: C.red, letterSpacing: "0.1em" }}>MMLU · LOSES</div>
            <div style={{ fontFamily: F.mono, fontSize: 40, fontWeight: 700, color: C.red }}>53.17</div>
            <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>vs 60.25</div>
          </div>
        </Card>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Tag text="PAPER FIGURE · TABLE 1, arXiv 2504.12285v2" color={C.cyan} at={12} />
        <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, whiteSpace: "nowrap" }}>
          Beats four in its class; trails Qwen2.5 1.5B on average and MMLU.
        </div>
      </div>
    </Wrap>
  );
};

export const VersusInt4: React.FC = () => {
  const rows = [
    { label: "Qwen2.5 1.5B · BF16", v: 55.72, c: C.violet },
    { label: "BitNet b1.58 2B · ternary", v: 55.01, c: C.cyan },
    { label: "Qwen2.5 1.5B · GPTQ int4", v: 52.15, c: C.amber },
    { label: "Qwen2.5 1.5B · AWQ int4", v: 51.17, c: C.pink },
  ];
  const { frame, d } = useT();
  const mem = lin(frame, d, 0.1, 0.4);
  return (
    <Wrap gap={20}>
      <Mono text="NATIVE 1.58-BIT TRAINING vs 4-BIT QUANTIZATION AFTER TRAINING" at={0} />
      <div style={{ display: "flex", gap: 26, alignItems: "stretch" }}>
        <Card at={2} accent={`${C.cyan}77`} width={1020} pad="24px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.cyan }}>AVERAGE ACROSS 14 TASKS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 22 }}>
            {rows.map((r, i) => (
              <BarRow key={r.label} label={r.label} value={r.v.toFixed(2)} frac={(r.v - 45) / 12} color={r.c} at={6 + i * 7} labelWidth={470} />
            ))}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 20 }}>
            Bars start at 45 so the gap is readable.
          </div>
        </Card>
        <Card at={14} accent={`${C.amber}88`} width={634} pad="24px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.amber, whiteSpace: "nowrap" }}>NON-EMB MEMORY · QWEN vs BITNET</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 12, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.mono, fontSize: 72, fontWeight: 700, color: C.cyan, lineHeight: 1 }}>0.4 GB</div>
            <div style={{ fontFamily: F.mono, fontSize: 32, color: C.dim }}>vs 0.7 GB int4</div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <div style={{ width: `${(0.4 / 0.7) * 100 * mem}%`, height: 40, borderRadius: 8, backgroundColor: C.cyan }} />
            <div style={{ flex: 1, height: 40, borderRadius: 8, backgroundColor: "rgba(255,255,255,0.08)", border: `1px solid ${C.panelEdge}` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 8 }}>
            <span>0.4 GB</span>
            <span>0.7 GB</span>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.text, marginTop: 22, lineHeight: 1.3 }}>
            Doing 1.58 bits natively during training loses less than squeezing a finished model to 4 bits.
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 26, color: C.amber, marginTop: 16, whiteSpace: "nowrap" }}>GPTQ and AWQ: both listed at 0.7 GB</div>
        </Card>
      </div>
      <Tag text="PAPER FIGURE · TABLE 2, arXiv 2504.12285v2" color={C.amber} at={14} />
    </Wrap>
  );
};
