import React from "react";
import { AbsoluteFill } from "remotion";
import { C, F } from "../../theme";

/* Custom 1280x720 thumbnail for the BitNet b1.58 film.
 *
 * One number and three words: 1.58 / BITS PER WEIGHT, next to the three
 * values a weight can actually take (-1, 0, +1). Static by design: a
 * thumbnail is a single frame, so nothing here reads the current frame.
 * Lookdev'd through lookdev.yml (composition BitNetThumb) before the full
 * render is dispatched. */
export const BitNetThumb: React.FC = () => {
  const tiles = [
    { t: "-1", c: C.pink },
    { t: "0", c: C.dim },
    { t: "+1", c: C.cyan },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px)," +
            "linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(620px 480px at 22% 38%, rgba(34,211,238,0.18), transparent 72%)," +
            "radial-gradient(560px 460px at 82% 74%, rgba(167,139,250,0.15), transparent 72%)," +
            "radial-gradient(120% 120% at 50% 50%, transparent 44%, rgba(0,0,0,0.62) 100%)",
        }}
      />

      {/* brand row */}
      <div
        style={{
          position: "absolute",
          top: 40,
          left: 56,
          right: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: "0.14em",
            color: C.cyan,
            border: `2px solid ${C.cyan}88`,
            backgroundColor: "rgba(34,211,238,0.08)",
            borderRadius: 10,
            padding: "7px 16px",
          }}
        >
          BITNET b1.58
        </div>
        <div
          style={{
            fontFamily: F.mono,
            fontSize: 24,
            letterSpacing: "0.26em",
            color: C.dim,
          }}
        >
          HOW AI GETS SMALL
        </div>
      </div>

      {/* number on the left, the three values on the right */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          padding: "112px 72px 52px 76px",
          display: "flex",
          alignItems: "center",
          gap: 54,
          boxSizing: "border-box",
        }}
      >
        <div style={{ width: 512, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <div
            style={{
              fontFamily: F.sans,
              fontWeight: 800,
              fontSize: 252,
              lineHeight: 0.86,
              letterSpacing: "-0.06em",
              color: C.cyan,
              textShadow: "0 0 60px rgba(34,211,238,0.35)",
            }}
          >
            1.58
          </div>
          <div
            style={{
              fontFamily: F.mono,
              fontWeight: 700,
              fontSize: 42,
              letterSpacing: "0.1em",
              color: C.text,
              marginTop: 26,
              whiteSpace: "nowrap",
            }}
          >
            BITS PER WEIGHT
          </div>
          <div style={{ width: 132, height: 7, borderRadius: 4, backgroundColor: C.cyan, marginTop: 22 }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 566 }}>
          {tiles.map((tile) => (
            <div
              key={tile.t}
              style={{
                width: 566,
                height: 146,
                boxSizing: "border-box",
                borderRadius: 26,
                border: `3px solid ${tile.c}`,
                backgroundColor: `${tile.c}18`,
                boxShadow: `0 0 46px ${tile.c}26`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: F.mono,
                fontWeight: 700,
                fontSize: 104,
                letterSpacing: "-0.02em",
                color: tile.c,
              }}
            >
              {tile.t}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
