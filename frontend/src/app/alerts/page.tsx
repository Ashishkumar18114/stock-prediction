"use client";
import { useState } from "react";

type Alert = { id:number; symbol:string; type:string; price:number; active:boolean; triggered:boolean };

const initAlerts: Alert[] = [
  { id:1, symbol:"NIFTY50",  type:"ABOVE", price:23000, active:true,  triggered:false },
  { id:2, symbol:"RELIANCE", type:"BELOW", price:2800,  active:true,  triggered:false },
  { id:3, symbol:"TCS",      type:"ABOVE", price:4000,  active:false, triggered:true  },
  { id:4, symbol:"INFY",     type:"BELOW", price:1700,  active:true,  triggered:false },
];

const SYMBOLS = ["NIFTY50","SENSEX","RELIANCE","TCS","INFY","HDFC","WIPRO","ICICI"];

export default function Alerts() {
  const [alerts, setAlerts]   = useState<Alert[]>(initAlerts);
  const [symbol, setSymbol]   = useState("NIFTY50");
  const [type,   setType]     = useState("ABOVE");
  const [price,  setPrice]    = useState("");

  function addAlert() {
    if (!price) return;
    setAlerts(a => [...a, { id: Date.now(), symbol, type, price: Number(price), active: true, triggered: false }]);
    setPrice("");
  }

  function toggleAlert(id: number) {
    setAlerts(a => a.map(al => al.id === id ? { ...al, active: !al.active } : al));
  }

  function deleteAlert(id: number) {
    setAlerts(a => a.filter(al => al.id !== id));
  }

  return (
    <main style={{ background:"#0a0e1a", minHeight:"100vh", color:"#e2e8f0", fontFamily:"monospace" }}>
      <header style={{ borderBottom:"1px solid #1e2d40", padding:"16px 32px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:36, height:36, background:"#3b82f6", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:16 }}>Q</div>
          <span style={{ fontSize:20, fontWeight:700, letterSpacing:2 }}>QUANTEX <span style={{ color:"#3b82f6" }}>AI</span></span>
        </div>
        <div style={{ display:"flex", gap:24, fontSize:13 }}>
          {[["Dashboard","/"],["Portfolio","/portfolio"],["Screener","/screener"],["AI Lab","/ai-lab"],["Alerts","/alerts"]].map(([n,h]) => (
            <a key={n} href={h} style={{ cursor:"pointer", color:n==="Alerts"?"#3b82f6":"#64748b", textDecoration:"none" }}>{n}</a>
          ))}
        </div>
        <div style={{ fontSize:13, color:"#64748b" }}>{alerts.filter(a=>a.active).length} active alerts</div>
      </header>

      <div style={{ padding:"24px 32px" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 2fr", gap:20 }}>

          {/* Create alert */}
          <div style={{ background:"#0f1729", border:"1px solid #1e2d40", borderRadius:12, padding:24 }}>
            <div style={{ fontSize:12, color:"#3b82f6", fontWeight:700, marginBottom:16, letterSpacing:1 }}>CREATE ALERT</div>
            <div style={{ marginBottom:12 }}>
              <div style={{ fontSize:11, color:"#64748b", marginBottom:6 }}>SYMBOL</div>
              <select value={symbol} onChange={e=>setSymbol(e.target.value)} style={{ width:"100%", background:"#0a0e1a", border:"1px solid #1e2d40", borderRadius:6, color:"#e2e8f0", padding:"8px 10px", fontSize:13 }}>
                {SYMBOLS.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:12 }}>
              <div style={{ fontSize:11, color:"#64748b", marginBottom:6 }}>CONDITION</div>
              <div style={{ display:"flex", gap:8 }}>
                {["ABOVE","BELOW"].map(t=>(
                  <button key={t} onClick={()=>setType(t)} style={{ flex:1, padding:"8px 0", borderRadius:6, border:`1px solid ${type===t?"#3b82f6":"#1e2d40"}`, background:type===t?"#1d4ed8":"transparent", color:type===t?"#fff":"#64748b", cursor:"pointer", fontSize:12 }}>{t}</button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:11, color:"#64748b", marginBottom:6 }}>TARGET PRICE</div>
              <input type="number" value={price} onChange={e=>setPrice(e.target.value)} placeholder="Enter price..." style={{ width:"100%", background:"#0a0e1a", border:"1px solid #1e2d40", borderRadius:6, color:"#e2e8f0", padding:"8px 10px", fontSize:13 }} />
            </div>
            <button onClick={addAlert} style={{ width:"100%", padding:"10px 0", background:"#1d4ed8", border:"none", borderRadius:8, color:"#fff", fontSize:13, cursor:"pointer", letterSpacing:1 }}>
              + CREATE ALERT
            </button>
          </div>

          {/* Alerts list */}
          <div style={{ background:"#0f1729", border:"1px solid #1e2d40", borderRadius:12, padding:24 }}>
            <div style={{ fontSize:12, color:"#64748b", fontWeight:700, marginBottom:16, letterSpacing:1 }}>ACTIVE ALERTS ({alerts.length})</div>
            {alerts.length === 0 && <div style={{ color:"#475569", fontSize:13 }}>No alerts set.</div>}
            {alerts.map(al => (
              <div key={al.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"14px 0", borderBottom:"1px solid #131c2e", opacity: al.active ? 1 : 0.4 }}>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <div style={{ width:10, height:10, borderRadius:"50%", background: al.triggered ? "#f59e0b" : al.active ? "#22c55e" : "#475569" }} />
                  <div>
                    <div style={{ fontWeight:700, color:"#e2e8f0", fontSize:14 }}>{al.symbol}</div>
                    <div style={{ fontSize:12, color:"#64748b" }}>
                      Price {al.type} Rs {al.price.toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  {al.triggered && <span style={{ fontSize:11, color:"#f59e0b", padding:"2px 8px", border:"1px solid #f59e0b", borderRadius:4 }}>TRIGGERED</span>}
                  <button onClick={()=>toggleAlert(al.id)} style={{ padding:"4px 12px", background:"transparent", border:`1px solid ${al.active?"#22c55e":"#475569"}`, borderRadius:6, color:al.active?"#22c55e":"#475569", cursor:"pointer", fontSize:11 }}>
                    {al.active ? "ON" : "OFF"}
                  </button>
                  <button onClick={()=>deleteAlert(al.id)} style={{ padding:"4px 12px", background:"#3d1515", border:"1px solid #ef4444", borderRadius:6, color:"#ef4444", cursor:"pointer", fontSize:11 }}>DEL</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}