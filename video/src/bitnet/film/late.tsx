import React from "react";
import { C, F } from "../../theme";
import { Statement } from "../../kit/film";
import { ph } from "../../kit/core";
import { useT, Wrap, Tag, Sub, Mono, Card, Stat, PulseLine } from "./ui";

/* s15-s21: running ternary models on CPUs, the 2B mental arithmetic, three
 * honest caveats, and the close. */

export const Cpp: React.FC = () => {
  const { frame } = useT();
  const lane = (frame * 2.2) % 640;
  return (
    <Wrap gap={22}>
      <Mono text="bitnet.cpp: MAKING 1.58 BITS RUN ON ORDINARY CPUs" at={0} />
      <div style={{ display: "flex", gap: 24, alignItems: "stretch" }}>
        <Card at={2} accent={`${C.violet}88`} width={820} pad="24px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.violet }}>THE OBSTACLE: 1.58 BITS DOES NOT ALIGN</div>
          <div style={{ fontFamily: F.mono, fontSize: 32, color: C.text, marginTop: 10 }}>Memory is addressed in whole bytes.</div>
          <div style={{ marginTop: 22 }}>
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>TERNARY WEIGHTS, PACKED TIGHT</div>
            <div style={{ display: "flex", gap: 5, marginTop: 8 }}>
              {Array.from({ length: 32 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 20,
                    height: 44,
                    borderRadius: 4,
                    backgroundColor: [C.cyan, C.faint, C.pink][i % 3],
                    opacity: 0.35 + 0.65 * (i % 3 === 0 ? 1 : 0.5),
                  }}
                />
              ))}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 20 }}>8-BIT ACTIVATIONS, ALIGNED</div>
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 86,
                    height: 44,
                    borderRadius: 8,
                    border: `1px solid ${C.violet}77`,
                    backgroundColor: "rgba(167,139,250,0.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: F.mono,
                    fontSize: 26,
                    color: C.violet,
                  }}
                >
                  {`int8`}
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: "relative", height: 26, marginTop: 16 }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 11, height: 3, backgroundColor: C.panelEdge }} />
            <div style={{ position: "absolute", left: Math.min(lane, 612), top: 2, width: 28, height: 22, borderRadius: 5, backgroundColor: C.amber }} />
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim }}>
            So the team wrote lookup-table kernels that skip bit-by-bit unpacking.
          </div>
        </Card>
        <Card at={12} accent={`${C.cyan}99`} width={836} pad="24px 30px">
          <div style={{ display: "flex", gap: 14 }}>
            {[
              { k: "TL", s: "TERNARY LOOKUP TABLE", c: C.cyan },
              { k: "I2_S", s: "INT2 + SCALE · LOSSLESS FOR BITNET b1.58", c: C.green },
            ].map((x) => (
              <div key={x.k} style={{ flex: 1, padding: "16px 20px", borderRadius: 14, border: `1px solid ${x.c}77`, backgroundColor: `${x.c}12` }}>
                <div style={{ fontFamily: F.mono, fontSize: 44, fontWeight: 700, color: x.c }}>{x.k}</div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 6, lineHeight: 1.25 }}>{x.s}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 18, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.mono, fontSize: 108, fontWeight: 700, color: C.cyan, lineHeight: 1 }}>6.25x</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 38, color: C.text, lineHeight: 1.1 }}>speedup vs Float16</div>
              <div style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: C.dim, lineHeight: 1.1 }}>on CPUs, up to</div>
            </div>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 14, lineHeight: 1.3 }}>
            Reported across edge devices for the I2_S kernel. Lossless relative to the trained BitNet model.
          </div>
          <div style={{ marginTop: 12 }}>
            <PulseLine width={760} color={C.cyan} speed={4.5} />
          </div>
        </Card>
      </div>
      <Tag text="PAPER FIGURE · BITNET.CPP, arXiv 2502.11880" color={C.cyan} at={14} />
    </Wrap>
  );
};

export const Laptop: React.FC = () => {
  const { frame } = useT();
  const tok = Math.floor(frame / 8) % 24;
  return (
    <Wrap gap={22}>
      <Mono text="THE HEADLINE DEMO: A 100-BILLION-PARAMETER TERNARY MODEL" at={0} />
      <div style={{ display: "flex", gap: 26 }}>
        {[
          { dev: "APPLE M2 ULTRA", tps: "7.45", color: C.cyan, w: 800 },
          { dev: "INTEL i7-13700H LAPTOP CHIP", tps: "1.69", color: C.amber, w: 854 },
        ].map((m, i) => (
          <Card key={m.dev} at={i * 8} accent={`${m.color}99`} width={m.w} pad="24px 30px">
            <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.dim }}>{m.dev}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginTop: 6 }}>
              <div style={{ fontFamily: F.mono, fontSize: 116, fontWeight: 700, color: m.color, lineHeight: 1 }}>{m.tps}</div>
              <div style={{ fontFamily: F.mono, fontSize: 34, color: C.dim }}>tokens / second</div>
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 18, height: 42, alignItems: "center" }}>
              {Array.from({ length: 24 }).map((_, j) => (
                <div
                  key={j}
                  style={{
                    flex: 1,
                    height: 12 + ((j * 11 + i * 7) % 28),
                    borderRadius: 4,
                    backgroundColor: j <= tok ? m.color : "rgba(255,255,255,0.08)",
                    opacity: j === tok ? 1 : 0.7,
                  }}
                />
              ))}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint, marginTop: 12 }}>
              100B ternary model · {i === 0 ? "Apple silicon" : "x86 laptop CPU"}
            </div>
          </Card>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Stat value="1.37x - 6.17x" label="SPEEDUP vs FULL PRECISION" color={C.cyan} at={16} valueSize={56} />
        <Stat value="55% - 82%" label="LOWER ENERGY USE" color={C.green} at={22} valueSize={56} />
        <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, maxWidth: 560, lineHeight: 1.3 }}>
          A 16-bit 100B model does not fit on either machine. These ternary numbers do.
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Tag text="PAPER FIGURE · TABLE 7, arXiv 2502.11880 · README RANGE" color={C.amber} at={14} />
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>unlimited-thread setting, average of 10 runs</div>
      </div>
    </Wrap>
  );
};

export const Arithmetic: React.FC = () => {
  const { frame, d } = useT();
  const run = ph(frame, d, 0.12, 0.86);
  const done = Math.round(run * 500);
  return (
    <Wrap gap={24}>
      <Mono text="WHAT 29 MILLISECONDS PER TOKEN MEANS" at={0} />
      <div style={{ display: "flex", gap: 24 }}>
        <Card at={2} accent={`${C.cyan}99`} width={820} pad="26px 32px">
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>THROUGHPUT ON ONE CPU</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 8, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.mono, fontSize: 52, fontWeight: 700, color: C.cyan }}>1 / 0.029 s</div>
            <div style={{ fontFamily: F.mono, fontSize: 36, color: C.faint }}>=</div>
            <div style={{ fontFamily: F.mono, fontSize: 76, fontWeight: 700, color: C.cyan }}>34.5</div>
            <div style={{ fontFamily: F.mono, fontSize: 30, color: C.dim }}>tok/s</div>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 34, color: C.text, marginTop: 14 }}>
            Faster than a person reads. About 1,725 words per minute at ~2.5 tokens per word.
          </div>
        </Card>
        <Card at={10} accent={`${C.amber}99`} width={836} pad="26px 32px">
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>A 500-TOKEN ANSWER</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 8, whiteSpace: "nowrap" }}>
            <div style={{ fontFamily: F.mono, fontSize: 52, fontWeight: 700, color: C.amber }}>500 x 0.029 s</div>
            <div style={{ fontFamily: F.mono, fontSize: 36, color: C.faint }}>=</div>
            <div style={{ fontFamily: F.mono, fontSize: 76, fontWeight: 700, color: C.amber }}>14.5 s</div>
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 34, color: C.text, marginTop: 14 }}>
            About fifteen seconds of decoding. Not counting prefill or load time.
          </div>
        </Card>
      </div>
      <div style={{ width: 1680 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: F.mono, fontSize: 28, color: C.dim, marginBottom: 8 }}>
          <span>TOKENS DECODED: {done} / 500</span>
          <span>{(done * 0.029).toFixed(1)} s</span>
        </div>
        <div style={{ display: "flex", gap: 3, height: 46 }}>
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                borderRadius: 5,
                backgroundColor: i < Math.round((done / 500) * 50) ? C.amber : "rgba(255,255,255,0.07)",
                opacity: 0.9,
              }}
            />
          ))}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Tag text="OUR ARITHMETIC · FROM PAPER'S 29 ms CPU LATENCY (BITNET 2B)" color={C.amber} at={14} />
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>not a benchmark of your laptop</div>
      </div>
    </Wrap>
  );
};

export const CaveatRounded: React.FC = () => {
  const { frame } = useT();
  const scan = (frame * 2.2) % 720;
  return (
    <Wrap gap={22}>
      <Mono text="THE HONEST PART · 1 OF 3" at={0} />
      <div style={{ display: "flex", gap: 24 }}>
        <Card at={2} accent={`${C.red}99`} width={760} pad="26px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.red }}>NOT A POST-TRAINING DROP-IN</div>
          <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 46, color: C.text, marginTop: 8, lineHeight: 1.15 }}>
            You cannot round a finished model down to ternary and expect this.
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 32, color: C.dim, marginTop: 18, lineHeight: 1.3 }}>
            Every result comes from training with the constraint on. The released 2B4T model consumed 4 trillion tokens to get there.
          </div>
          <div style={{ position: "relative", height: 72, marginTop: 22, borderRadius: 12, border: `1px solid ${C.panelEdge}`, overflow: "hidden", backgroundColor: "#0B0D14" }}>
            <div style={{ position: "absolute", left: Math.min(scan, 694), top: 0, bottom: 0, width: 3, backgroundColor: C.red, opacity: 0.55 }} />
            <div style={{ position: "absolute", left: 20, top: 20, fontFamily: F.mono, fontSize: 28, color: C.amber, whiteSpace: "nowrap" }}>TRAINED ON 4,000,000,000,000 TOKENS</div>
          </div>
        </Card>
        <Card at={10} accent={`${C.amber}99`} width={896} pad="26px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.amber }}>THE TINY-MODEL CAVEAT: arXiv 2407.09527</div>
          <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: C.text, marginTop: 10, lineHeight: 1.16 }}>
            At small scale, 1.58-bit needed about twice the hidden width to match full precision.
          </div>
          <div style={{ display: "flex", gap: 16, marginTop: 22 }}>
            {[
              ["100K - 48M", "PARAMETERS TESTED"],
              ["2x", "HIDDEN WIDTH"],
              ["MEDIAN", "QUANTIZATION VARIANT"],
            ].map(([v, l]) => (
              <div key={l} style={{ flex: 1, padding: "14px 18px", borderRadius: 14, border: `1px solid ${C.panelEdge}`, backgroundColor: "#0B0D14" }}>
                <div style={{ fontFamily: F.mono, fontSize: 38, fontWeight: 700, color: C.amber, whiteSpace: "nowrap" }}>{v}</div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, marginTop: 18, lineHeight: 1.3 }}>
            Small language and vision models. Larger ternary scales than 2B remain future work in the 2025 report.
          </div>
        </Card>
      </div>
      <Tag text="CAVEAT · PAPER SCOPE, NOT A UNIVERSAL DOWNGRADE" color={C.red} at={14} />
    </Wrap>
  );
};

export const CaveatHardware: React.FC = () => {
  const { frame } = useT();
  const packet = (frame * 3) % 240;
  const cards = [
    {
      c: C.violet,
      k: "HARDWARE",
      h: "Commodity GPUs have no native 1.58-bit path",
      b: "Weights are packed, loaded, and unpacked. The custom CUDA kernel packs 4 ternary values per int8, then unpacks on the way from HBM to SRAM.",
    },
    {
      c: C.amber,
      k: "ENERGY",
      h: "71.4x is an arithmetic model, not a wall-plug number",
      b: "The first paper compares the energy of multiply-accumulate operations on 7 nm cells. It is not a measurement of a whole chip, server, or laptop.",
    },
    {
      c: C.cyan,
      k: "MEMORY",
      h: "0.4 GB excludes the embedding table",
      b: "Embeddings stay full precision. The released 2B4T checkpoint download is about 1.1 GB, not 0.4 GB.",
    },
  ];
  return (
    <Wrap gap={20}>
      <Mono text="THE HONEST PART · 2 OF 3: THE HARDWARE IS NOT READY" at={0} />
      <div style={{ display: "flex", gap: 22 }}>
        {cards.map((x, i) => (
          <Card key={x.k} at={i * 8} accent={`${x.c}88`} width={545} pad="24px 26px">
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ fontFamily: F.mono, fontSize: 30, fontWeight: 700, color: x.c, letterSpacing: "0.1em" }}>{x.k}</div>
              <div style={{ flex: 1, height: 3, backgroundColor: `${x.c}44`, position: "relative" }}>
                <div style={{ position: "absolute", left: `${(packet / 240) * 100}%`, top: -6, width: 14, height: 14, borderRadius: 7, backgroundColor: x.c }} />
              </div>
            </div>
            <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 38, color: C.text, marginTop: 16, lineHeight: 1.18 }}>{x.h}</div>
            <div style={{ fontFamily: F.sans, fontSize: 30, color: C.dim, marginTop: 16, lineHeight: 1.34 }}>{x.b}</div>
          </Card>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <Tag text="CAVEAT · PAPER LIMITS, arXiv 2402.17764 / 2504.12285v2" color={C.red} at={14} />
        <div style={{ fontFamily: F.mono, fontSize: 26, color: C.faint }}>0.4 GB non-embedding vs ~1.1 GB release download</div>
      </div>
    </Wrap>
  );
};

export const CaveatClass: React.FC = () => {
  const { frame } = useT();
  const pulse = 0.6 + 0.4 * Math.sin(frame / 18);
  return (
    <Wrap gap={22}>
      <Mono text="THE HONEST PART · 3 OF 3: READ THE COMPARISONS CAREFULLY" at={0} />
      <div style={{ display: "flex", gap: 24 }}>
        <Card at={2} accent={`${C.cyan}88`} width={840} pad="26px 30px">
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em", color: C.dim }}>WHAT IT IS COMPARED WITH</div>
          <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 46, color: C.text, marginTop: 8 }}>
            The 1-2 billion parameter class. Not frontier models.
          </div>
          <div style={{ marginTop: 24 }}>
            <div style={{ display: "flex", alignItems: "stretch", gap: 22 }}>
              <div style={{ width: 348, boxSizing: "border-box", padding: "14px 20px", borderRadius: 14, border: `2px solid ${C.cyan}`, backgroundColor: "rgba(34,211,238,0.10)", boxShadow: `0 0 ${18 + pulse * 18}px rgba(34,211,238,0.22)` }}>
                <div style={{ fontFamily: F.mono, fontSize: 32, fontWeight: 700, color: C.cyan, whiteSpace: "nowrap" }}>BitNet b1.58 2B</div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4 }}>AVG 54.19</div>
              </div>
              <div style={{ width: 348, boxSizing: "border-box", padding: "14px 20px", borderRadius: 14, border: `1px solid ${C.panelEdge}`, backgroundColor: C.panel }}>
                <div style={{ fontFamily: F.mono, fontSize: 32, color: C.amber, whiteSpace: "nowrap" }}>Qwen2.5 1.5B</div>
                <div style={{ fontFamily: F.mono, fontSize: 26, color: C.dim, marginTop: 4 }}>AVG 55.23</div>
              </div>
            </div>
            <div style={{ height: 4, backgroundColor: C.panelEdge, marginTop: 16 }} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontFamily: F.mono, fontSize: 26, whiteSpace: "nowrap" }}>
              <span style={{ color: C.faint }}>1B - 2B OPEN MODELS</span>
              <span style={{ color: C.dim }}>FRONTIER MODELS: FAR ABOVE</span>
            </div>
          </div>
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 816 }}>
          <Card at={10} accent={`${C.red}88`} pad="22px 28px">
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.red, letterSpacing: "0.1em" }}>MMLU · STILL LAGS</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 6 }}>
              <div style={{ fontFamily: F.mono, fontSize: 68, fontWeight: 700, color: C.red }}>53.17</div>
              <div style={{ fontFamily: F.mono, fontSize: 34, color: C.dim }}>vs Qwen2.5 1.5B 60.25</div>
            </div>
          </Card>
          <Card at={18} accent={`${C.amber}88`} pad="22px 28px">
            <div style={{ fontFamily: F.mono, fontSize: 26, color: C.amber, letterSpacing: "0.1em" }}>LONG CONTEXT · NOT DEMONSTRATED AT THIS SCALE</div>
            <div style={{ fontFamily: F.sans, fontSize: 34, color: C.text, marginTop: 10, lineHeight: 1.3 }}>
              A remarkable efficiency result, not a free upgrade for every model.
            </div>
          </Card>
        </div>
      </div>
      <Tag text="CAVEAT · COMPARISON CLASS, TABLE 1 arXiv 2504.12285v2" color={C.red} at={14} />
    </Wrap>
  );
};

export const End: React.FC = () => {
  const { frame, d } = useT();
  const p = frame / d;
  const tiles = [
    { t: "-1", c: C.pink },
    { t: "0", c: C.dim },
    { t: "+1", c: C.cyan },
  ];
  return (
    <Wrap gap={26}>
      <Mono text="HOW AI GETS SMALL · FILM 1" at={0} />
      <Statement lines={["16 bits became 1.58.", "And it still works."]} accent={1} size={94} at={4} />
      <div style={{ display: "flex", gap: 26, alignItems: "center" }}>
        {tiles.map((tile, i) => {
          const s = ph(frame, d, 0.12 + i * 0.07, 0.34 + i * 0.07);
          return (
            <div
              key={tile.t}
              style={{
                width: 176,
                height: 128,
                borderRadius: 22,
                border: `2px solid ${tile.c}`,
                backgroundColor: `${tile.c}14`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontSize: 72,
                fontWeight: 700,
                color: tile.c,
                opacity: s,
                transform: `translateY(${Math.sin(p * Math.PI * 2 + i) * 6}px)`,
              }}
            >
              {tile.t}
            </div>
          );
        })}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginLeft: 18 }}>
          <div style={{ fontFamily: F.mono, fontSize: 28, color: C.dim }}>NEXT FILM</div>
          <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 44, color: C.text }}>4-Bit AI: How a 7B Model Fits in 4 GB</div>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Tag text="COGNIVISIONARY · HOW AI GETS SMALL" color={C.cyan} at={24} />
        <div style={{ fontFamily: F.mono, fontSize: 28, color: C.faint }}>sources in the description · full film linked from the Short</div>
      </div>
    </Wrap>
  );
};
