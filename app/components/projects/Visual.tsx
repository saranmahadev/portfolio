import type { CSSProperties, ReactNode } from "react";

// Small looping illustration for a project card. `text` is "|" separated.

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const at = <T,>(list: T[], i: number) => list[i % list.length];
const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });
const col = (gap: number, extra: CSSProperties = {}): CSSProperties => ({ display: "flex", flexDirection: "column", gap, ...extra });
const row = (gap: number, extra: CSSProperties = {}): CSSProperties => ({ display: "flex", gap, ...extra });
const MONO = "var(--font-mono), monospace";
const DARK = "#493020";

export default function Visual({ type, text = "", color: c }: { type: string; text?: string; color: string }): ReactNode {
  const parts = text.split("|");

  switch (type) {
    case "eq":
      return <div style={row(8, { alignItems: "flex-end", height: 140, width: "80%" })}>{range(18).map((i) => <div key={i} className="eq" style={{ flex: 1, height: "100%", background: c, transformOrigin: "bottom", ...delay(-((i * 37) % 90) / 100) }} />)}</div>;
    case "sun":
      return (
        <div style={{ position: "relative", width: 200, height: 140 }}>
          <div className="spin" style={{ position: "absolute", left: 20, top: 0, width: 90, height: 90, borderRadius: "50%", border: `8px dashed ${c}`, boxSizing: "content-box" }} />
          <div className="float" style={{ position: "absolute", left: 60, top: 70, width: 130, height: 50, borderRadius: 30, background: "#DCCBB7" }} />
        </div>
      );
    case "chat":
      return <div style={col(10, { width: "75%" })}>{parts.map((x, i) => <div key={i} className="pop" style={{ alignSelf: i % 2 ? "flex-start" : "flex-end", padding: "10px 16px", borderRadius: 16, background: i % 2 ? DARK : c, color: i % 2 ? "#F5EFE5" : "#100D0B", ...delay(i * 0.7) }}>{x}</div>)}</div>;
    case "qr":
      return <div style={{ display: "grid", gridTemplateColumns: "repeat(9,14px)", gap: 2 }}>{range(81).map((i) => <div key={i} className="blink" style={{ height: 14, background: (i * 7 + Math.floor(i / 9) * 5) % 3 ? "#F5EFE5" : "transparent", ...delay(-(i % 13) / 6) }} />)}</div>;
    case "term":
      return <div style={{ width: "85%", background: "#000", borderRadius: 10, padding: 18, fontFamily: MONO, fontSize: 14, lineHeight: 2, color: c }}>{parts.map((x, i) => <div key={i} className="type" style={{ whiteSpace: "nowrap", overflow: "hidden", ...delay(i * 0.8) }}>{x}</div>)}</div>;
    case "page":
      return (
        <div style={{ width: "80%", borderRadius: 12, overflow: "hidden", background: "#281C15", border: `1px solid ${DARK}` }}>
          <div style={row(6, { padding: 10 })}>{range(3).map((i) => <div key={i} style={{ width: 10, height: 10, borderRadius: 5, background: c }} />)}</div>
          <div style={{ height: 120, overflow: "hidden", padding: "0 16px" }}>
            <div className="roll" style={col(10)}>
              <div style={{ fontSize: 20, fontWeight: 800 }}>{text}</div>
              {range(7).map((i) => <div key={i} style={{ flex: "none", height: 10, borderRadius: 5, background: DARK, width: `${95 - ((i * 17) % 45)}%` }} />)}
            </div>
          </div>
        </div>
      );
    case "search":
      return (
        <div style={col(14, { width: "80%" })}>
          <div style={{ border: `2px solid ${c}`, borderRadius: 30, padding: "14px 20px", fontFamily: MONO }}><div className="type" style={{ whiteSpace: "nowrap", overflow: "hidden" }}>{text}</div></div>
          <div style={row(10)}>{range(3).map((i) => <div key={i} className="pop" style={{ flex: 1, height: 36, borderRadius: 10, background: DARK, ...delay(i * 0.5) }} />)}</div>
        </div>
      );
    case "table":
      return (
        <div style={col(8, { width: "80%" })}>
          {range(5).map((i) => (
            <div key={i} className="slide" style={row(8, delay(i * 0.35))}>
              <div style={{ width: 24, height: 22, borderRadius: 5, background: c }} />
              <div style={{ flex: 2, height: 22, borderRadius: 5, background: DARK }} />
              <div style={{ flex: 1, height: 22, borderRadius: 5, background: "#332016" }} />
            </div>
          ))}
        </div>
      );
    case "write":
      return <div style={{ fontFamily: "Caveat, 'Segoe Script', cursive", fontSize: 38, color: c }}><div className="type" style={{ whiteSpace: "nowrap", overflow: "hidden" }}>{text}</div></div>;
    case "net": {
      const pts = [[30, 80], [110, 20], [120, 130], [200, 70], [290, 25], [285, 135]];
      const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]];
      return (
        <svg width="320" height="160" viewBox="0 0 320 160">
          {edges.map(([a, b]) => <path key={`${a}-${b}`} className="dash" d={`M${pts[a][0]} ${pts[a][1]}L${pts[b][0]} ${pts[b][1]}`} stroke={c} strokeWidth="2" fill="none" />)}
          {pts.map(([x, y], i) => <circle key={i} className="pulse" style={delay(i * 0.25)} cx={x} cy={y} r="11" fill={c} />)}
        </svg>
      );
    }
    case "candles":
      return <div style={row(10, { alignItems: "center", height: 140 })}>{range(12).map((i) => <div key={i} className="eq" style={{ width: 12, height: 40 + ((i * 29) % 90), background: (i * 5) % 3 ? "#83B88A" : "#E58A80", ...delay(-i * 0.23) }} />)}</div>;
    case "path":
      return <div style={row(10, { alignItems: "flex-end", height: 140 })}>{range(7).map((i) => <div key={i} className="pop" style={{ width: 34, height: 30 + i * 17, borderRadius: "8px 8px 0 0", background: c, ...delay(i * 0.3) }} />)}</div>;
    case "cloud":
      return (
        <div style={{ position: "relative", width: 220, height: 150 }}>
          <div className="float" style={{ position: "absolute", left: 40, top: 10, width: 140, height: 60, borderRadius: 40, background: c }} />
          <div className="float" style={{ position: "absolute", left: 75, top: -10, width: 70, height: 70, borderRadius: "50%", background: c }} />
          {range(5).map((i) => <div key={i} className="drip" style={{ position: "absolute", left: 55 + i * 25, top: 90, width: 10, height: 10, borderRadius: 5, background: "#F5EFE5", ...delay(i * 0.3) }} />)}
        </div>
      );
    case "layers":
      return <div style={col(0, { alignItems: "center" })}>{range(4).map((i) => <div key={i} className="sway" style={{ width: 200 - i * 14, height: 28, marginTop: 6, borderRadius: 14, background: ["#D97835", "#DCCBB7", "#75432D", c][i], ...delay(i * 0.25) }} />)}</div>;
    case "code":
      return <div style={col(11, { width: "80%" })}>{range(7).map((i) => <div key={i} className="slide" style={{ marginLeft: at([0, 24, 48, 48, 24, 24, 0], i), width: `${at([45, 60, 40, 55, 30, 50, 20], i)}%`, height: 11, borderRadius: 6, background: i % 3 ? "#75432D" : c, ...delay(i * 0.25) }} />)}</div>;
    case "files":
      return <div style={{ display: "grid", gridTemplateColumns: "repeat(4,56px)", gap: 14 }}>{range(8).map((i) => <div key={i} className="pop" style={{ height: 66, borderRadius: "6px 18px 6px 6px", background: i === 1 || i === 6 ? c : DARK, ...delay(i * 0.2) }} />)}</div>;
    case "cipher":
      return (
        <div style={{ textAlign: "center", fontFamily: MONO, fontSize: 28, letterSpacing: 4 }}>
          <div className="swapA">{text}</div>
          <div className="swapB" style={{ color: c, marginTop: 16 }}>KHOOR ZRUOG</div>
        </div>
      );
    case "phone":
      return (
        <div className="float" style={col(9, { width: 110, height: 190, border: `5px solid ${DARK}`, borderRadius: 24, background: "#100D0B", padding: "14px 10px" })}>
          <div style={{ fontWeight: 800, textAlign: "center" }}>{text}</div>
          {range(5).map((i) => <div key={i} className="slide" style={{ flex: "none", height: 18, borderRadius: 6, background: i % 2 ? DARK : c, ...delay(i * 0.3) }} />)}
        </div>
      );
    case "tiers":
      return <div style={col(10, { width: "75%" })}>{parts.map((x, i) => <div key={i} className="glow" style={{ padding: 14, borderRadius: 12, border: `2px solid ${c}`, textAlign: "center", fontWeight: 600, ...delay(i * 0.8) }}>{x}</div>)}</div>;
    case "steps":
      return <div style={row(10, { flexWrap: "wrap", justifyContent: "center" })}>{parts.map((x, i) => <div key={i} className="glow" style={{ padding: "14px 16px", borderRadius: 12, border: `2px solid ${c}`, fontWeight: 600, ...delay(i * 0.8) }}>{x}</div>)}</div>;
    case "stick":
      return (
        <svg width="200" height="170" viewBox="0 0 200 170" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round">
          <g className="walk"><circle cx="100" cy="30" r="17" /><path d="M100 48V105M100 105L75 155M100 105L128 155M100 68L68 92" /><path className="wave" d="M100 68L140 45" /></g>
        </svg>
      );
    case "board":
      return <div style={{ display: "grid", gridTemplateColumns: "repeat(3,80px)", gap: 12 }}>{range(6).map((i) => <div key={i} className="sway" style={{ height: 64, borderRadius: 8, background: at(["#D97835", "#DCCBB7", "#85B5CE"], i), ...delay(-i * 0.4) }} />)}</div>;
    case "world":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(10,22px)", gap: 3 }}>
          {range(60).map((i) => {
            const lit = [13, 27, 34, 46].includes(i);
            return <div key={i} className={lit ? "pulse" : undefined} style={{ height: 22, borderRadius: 4, background: lit ? "#F4A166" : i % 10 === 0 || i % 10 === 9 ? "#1B2C35" : "#3d5a3a", ...delay(-(i % 7) * 0.4) }} />;
          })}
        </div>
      );
    case "bids":
      return (
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 15, color: "#B9A792" }}>CURRENT BID</div>
          <div style={{ height: 56, overflow: "hidden", fontSize: 44, fontWeight: 800, color: c }}>
            <div className="tick" style={{ lineHeight: "56px" }}>{["2.0 Cr", "2.4 Cr", "3.1 Cr", "SOLD!"].map((bid) => <div key={bid}>{bid}</div>)}</div>
          </div>
          <div style={row(10, { marginTop: 18 })}>{range(4).map((i) => <div key={i} className="glow" style={{ width: 44, height: 44, borderRadius: "50%", background: DARK, ...delay(i * 0.5) }} />)}</div>
        </div>
      );
    case "chess":
      return (
        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(6,28px)" }}>
          {range(36).map((i) => <div key={i} style={{ height: 28, background: (i + Math.floor(i / 6)) % 2 ? "#75432D" : "#DCCBB7" }} />)}
          <div className="knight" style={{ position: "absolute", left: 5, top: 145, width: 18, height: 18, boxSizing: "content-box", borderRadius: 9, background: "#100D0B", border: "2px solid #D97835" }} />
        </div>
      );
    default:
      return null;
  }
}
