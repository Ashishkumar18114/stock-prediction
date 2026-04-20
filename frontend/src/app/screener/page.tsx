"use client";
import { useState } from "react";

const stocks = [
  { symbol:"NIFTY50",  price:22571, change:1.32,  volume:"128M", rsi:58.4, pe:22.1, mcap:"Large", sector:"Index",   sentiment:"Bullish" },
  { symbol:"RELIANCE", price:2864,  change:0.50,  volume:"8.2M", rsi:52.1, pe:28.4, mcap:"Large", sector:"Energy",  sentiment:"Neutral" },
  { symbol:"TCS",      price:3951,  change:-0.82, volume:"3.1M", rsi:68.2, pe:32.1, mcap:"Large", sector:"IT",      sentiment:"Bearish" },
  { symbol:"INFY",     price:1765,  change:0.86,  volume:"5.4M", rsi:55.0, pe:26.8, mcap:"Large", sector:"IT",      sentiment:"Bullish" },
  { symbol:"HDFC",     price:1682,  change:0.14,  volume:"4.2M", rsi:49.3, pe:19.2, mcap:"Large", sector:"Finance", sentiment:"Neutral" },
  { symbol:"WIPRO",    price:487,   change:1.58,  volume:"6.8M", rsi:61.2, pe:21.5, mcap:"Mid",   sector:"IT",      sentiment:"Bullish" },
  { symbol:"ICICI",    price:1120,  change:0.07,  volume:"7.1M", rsi:60.1, pe:17.8, mcap:"Large", sector:"Finance", sentiment:"Bullish" },
  { symbol:"SENSEX",   price:73955, change:-0.06, volume:"92M",  rsi:57.8, pe:24.3, mcap:"Large", sector:"Index",   sentiment:"Bullish" },
];

export default function Screener() {
  const [filter, setFilter] = useState("All");
  const [sort,   setSort]   = useState("symbol");
  const [search, setSearch] = useState("");

  const sectors = ["All","IT","Finance","Energy","Index","Mid"];
  const filtered = stocks
    .filter(s => filter === "All" || s.sector === filter || s.mcap === filter)
    .filter(s => s.symbol.toLowerCase().includes(search.toLowerCase()))
    .sort((a: any, b: any) => typeof a[sort] === "number" ? b[sort] - a[sort] : a[sort].localeCompare(b[sort]));

  const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

  return (
    <main style={{ background: "#0a0e1a", minHeight: "100vh", color: "#e2e8f0", fontFamily: "monospace" }}>
      <header style={{ borderBottom: "1px solid #1e2d40", padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, background: "#3b82f6", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16 }}>Q</div>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2 }}>QUANTEX <span style={{ color: "#3b82f6" }}>AI</span></span>
        </div>
        <div style={{ display: "flex", gap: 24, fontSize: 13 }}>
          {[["Dashboard","/"],["Portfolio","/portfolio"],["Screener","/screener"],["AI Lab","/ai-lab"],["Alerts","/alerts"]].map(([n,h]) => (
            <a key={n} href={h} style={{ cursor:"pointer", color: n==="Screener" ? "#3b82f6" : "#64748b", textDecoration:"none" }}>{n}</a>
          ))}
        </div>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search symbol..." style={{ background:"#0f1729", border:"1px solid #1e2d40", borderRadius:8, color:"#e2e8f0", padding:"6px 12px", fontSize:13 }} />
      </header>

      <div style={{ padding:"24px 32px" }}>
        <div style={{ display:"flex", gap:8, marginBottom:20 }}>
          {sectors.map(s => (
            <button key={s} onClick={() => setFilter(s)} style={{ padding:"6px 16px", borderRadius:8, border:`1px solid ${filter===s?"#3b82f6":"#1e2d40"}`, background:filter===s?"#1d4ed8":"transparent", color:filter===s?"#fff":"#64748b", cursor:"pointer", fontSize:12 }}>{s}</button>
          ))}
        </div>

        <div style={{ background:"#0f1729", border:"1px solid #1e2d40", borderRadius:12, overflow:"hidden" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ borderBottom:"1px solid #1e2d40" }}>
                {[["Symbol","symbol"],["Price","price"],["Change %","change"],["Volume","volume"],["RSI","rsi"],["P/E","pe"],["Sector","sector"],["Signal","sentiment"]].map(([h,k]) => (
                  <th key={h} onClick={() => setSort(k)} style={{ padding:"12px 16px", textAlign:"left", fontSize:11, color: sort===k?"#3b82f6":"#64748b", fontWeight:500, cursor:"pointer" }}>{h} {sort===k?"↓":""}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s,i) => {
                const up  = s.change >= 0;
                const sc  = s.sentiment === "Bullish" ? "#22c55e" : s.sentiment === "Bearish" ? "#ef4444" : "#f59e0b";
                return (
                  <tr key={s.symbol} style={{ borderBottom:"1px solid #131c2e", background:i%2===0?"transparent":"#0a1020" }}>
                    <td style={{ padding:"12px 16px", fontWeight:700, color:"#e2e8f0" }}>{s.symbol}</td>
                    <td style={{ padding:"12px 16px", color:"#3b82f6" }}>Rs {fmt(s.price)}</td>
                    <td style={{ padding:"12px 16px", color:up?"#22c55e":"#ef4444" }}>{up?"+":""}{s.change}%</td>
                    <td style={{ padding:"12px 16px", color:"#64748b" }}>{s.volume}</td>
                    <td style={{ padding:"12px 16px", color:s.rsi>70?"#ef4444":s.rsi<30?"#22c55e":"#94a3b8" }}>{s.rsi}</td>
                    <td style={{ padding:"12px 16px", color:"#94a3b8" }}>{s.pe}</td>
                    <td style={{ padding:"12px 16px", color:"#64748b" }}>{s.sector}</td>
                    <td style={{ padding:"12px 16px" }}><span style={{ padding:"2px 10px", borderRadius:4, background:s.sentiment==="Bullish"?"#16423c":s.sentiment==="Bearish"?"#3d1515":"#3d2e00", color:sc, fontSize:11, fontWeight:700 }}>{s.sentiment}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}