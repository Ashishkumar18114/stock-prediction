"use client";
import { useState } from "react";

const holdings = [
  { symbol: "NIFTY50",  qty: 10, avg: 22000, ltp: 22571 },
  { symbol: "RELIANCE", qty: 25, avg: 2750,  ltp: 2864  },
  { symbol: "TCS",      qty: 15, avg: 3800,  ltp: 3951  },
  { symbol: "INFY",     qty: 30, avg: 1700,  ltp: 1765  },
  { symbol: "HDFC",     qty: 20, avg: 1600,  ltp: 1682  },
];

const trades = [
  { date: "2026-04-18", symbol: "TCS",      type: "BUY",  qty: 15, price: 3800, total: 57000  },
  { date: "2026-04-17", symbol: "RELIANCE", type: "BUY",  qty: 25, price: 2750, total: 68750  },
  { date: "2026-04-16", symbol: "INFY",     type: "SELL", qty: 10, price: 1780, total: 17800  },
  { date: "2026-04-15", symbol: "HDFC",     type: "BUY",  qty: 20, price: 1600, total: 32000  },
  { date: "2026-04-14", symbol: "WIPRO",    type: "SELL", qty: 50, price: 490,  total: 24500  },
];

export default function Portfolio() {
  const [tab, setTab] = useState<"holdings"|"trades">("holdings");

  const totalInvested = holdings.reduce((s, h) => s + h.qty * h.avg, 0);
  const totalCurrent  = holdings.reduce((s, h) => s + h.qty * h.ltp, 0);
  const totalPnL      = totalCurrent - totalInvested;
  const pnlPct        = ((totalPnL / totalInvested) * 100).toFixed(2);

  const fmt = (n: number) => n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

  return (
    <main style={{ background: "#0a0e1a", minHeight: "100vh", color: "#e2e8f0", fontFamily: "monospace" }}>

      {/* Header */}
      <header style={{ borderBottom: "1px solid #1e2d40", padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, background: "#3b82f6", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16 }}>Q</div>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2 }}>QUANTEX <span style={{ color: "#3b82f6" }}>AI</span></span>
        </div>
        <div style={{ display: "flex", gap: 24, fontSize: 13 }}>
          {[["Dashboard","/"],["Portfolio","/portfolio"],["Screener","/screener"],["AI Lab","/ai-lab"],["Alerts","/alerts"]].map(([n, h]) => (
            <a key={n} href={h} style={{ cursor: "pointer", color: n === "Portfolio" ? "#3b82f6" : "#64748b", textDecoration: "none" }}>{n}</a>
          ))}
        </div>
        <div style={{ fontSize: 13, color: "#64748b" }}>Ashish Kumar</div>
      </header>

      <div style={{ padding: "24px 32px" }}>

        {/* Summary cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Total Invested",  value: "Rs "+fmt(totalInvested), color: "#e2e8f0" },
            { label: "Current Value",   value: "Rs "+fmt(totalCurrent),  color: "#3b82f6" },
            { label: "Total P&L",       value: (totalPnL >= 0 ? "+ " : "- ")+"Rs "+fmt(Math.abs(totalPnL)), color: totalPnL >= 0 ? "#22c55e" : "#ef4444" },
            { label: "P&L %",           value: (totalPnL >= 0 ? "+" : "")+pnlPct+"%", color: totalPnL >= 0 ? "#22c55e" : "#ef4444" },
          ].map(c => (
            <div key={c.label} style={{ background: "#0f1729", border: "1px solid #1e2d40", borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 11, color: "#64748b", marginBottom: 8 }}>{c.label}</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: c.color }}>{c.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
          {(["holdings","trades"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 24px", borderRadius: 8, border: "1px solid #1e2d40", background: tab === t ? "#3b82f6" : "transparent", color: tab === t ? "#fff" : "#64748b", cursor: "pointer", fontSize: 13, textTransform: "uppercase", letterSpacing: 1 }}>{t}</button>
          ))}
        </div>

        {/* Holdings table */}
        {tab === "holdings" && (
          <div style={{ background: "#0f1729", border: "1px solid #1e2d40", borderRadius: 12, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #1e2d40" }}>
                  {["Symbol","Qty","Avg Price","LTP","Current Value","P&L","P&L %","Action"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, color: "#64748b", fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {holdings.map((h, i) => {
                  const cur  = h.qty * h.ltp;
                  const inv  = h.qty * h.avg;
                  const pnl  = cur - inv;
                  const pct  = ((pnl / inv) * 100).toFixed(2);
                  const up   = pnl >= 0;
                  return (
                    <tr key={h.symbol} style={{ borderBottom: "1px solid #131c2e", background: i % 2 === 0 ? "transparent" : "#0a1020" }}>
                      <td style={{ padding: "12px 16px", fontWeight: 700, color: "#e2e8f0" }}>{h.symbol}</td>
                      <td style={{ padding: "12px 16px", color: "#94a3b8" }}>{h.qty}</td>
                      <td style={{ padding: "12px 16px", color: "#94a3b8" }}>Rs {fmt(h.avg)}</td>
                      <td style={{ padding: "12px 16px", color: "#3b82f6" }}>Rs {fmt(h.ltp)}</td>
                      <td style={{ padding: "12px 16px", color: "#e2e8f0" }}>Rs {fmt(cur)}</td>
                      <td style={{ padding: "12px 16px", color: up ? "#22c55e" : "#ef4444" }}>{up ? "+" : "-"}Rs {fmt(Math.abs(pnl))}</td>
                      <td style={{ padding: "12px 16px", color: up ? "#22c55e" : "#ef4444" }}>{up ? "+" : ""}{pct}%</td>
                      <td style={{ padding: "12px 16px" }}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button onClick={() => alert("BUY more "+h.symbol)} style={{ padding: "4px 12px", background: "#16423c", border: "1px solid #22c55e", borderRadius: 6, color: "#22c55e", cursor: "pointer", fontSize: 11 }}>BUY</button>
                          <button onClick={() => alert("SELL "+h.symbol)} style={{ padding: "4px 12px", background: "#3d1515", border: "1px solid #ef4444", borderRadius: 6, color: "#ef4444", cursor: "pointer", fontSize: 11 }}>SELL</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Trades table */}
        {tab === "trades" && (
          <div style={{ background: "#0f1729", border: "1px solid #1e2d40", borderRadius: 12, overflow: "hidden" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #1e2d40" }}>
                  {["Date","Symbol","Type","Qty","Price","Total"].map(h => (
                    <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, color: "#64748b", fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trades.map((t, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #131c2e", background: i % 2 === 0 ? "transparent" : "#0a1020" }}>
                    <td style={{ padding: "12px 16px", color: "#64748b" }}>{t.date}</td>
                    <td style={{ padding: "12px 16px", fontWeight: 700, color: "#e2e8f0" }}>{t.symbol}</td>
                    <td style={{ padding: "12px 16px" }}>
                      <span style={{ padding: "2px 10px", borderRadius: 4, background: t.type === "BUY" ? "#16423c" : "#3d1515", color: t.type === "BUY" ? "#22c55e" : "#ef4444", fontSize: 11, fontWeight: 700 }}>{t.type}</span>
                    </td>
                    <td style={{ padding: "12px 16px", color: "#94a3b8" }}>{t.qty}</td>
                    <td style={{ padding: "12px 16px", color: "#94a3b8" }}>Rs {fmt(t.price)}</td>
                    <td style={{ padding: "12px 16px", color: "#e2e8f0", fontWeight: 700 }}>Rs {fmt(t.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}