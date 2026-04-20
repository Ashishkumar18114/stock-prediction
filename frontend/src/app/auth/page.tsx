"use client";
import { useState } from "react";

export default function Auth() {
  const [mode,     setMode]     = useState<"login"|"register">("login");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [name,     setName]     = useState("");
  const [loading,  setLoading]  = useState(false);
  const [msg,      setMsg]      = useState("");

  async function handleSubmit() {
    if (!email || !password) { setMsg("Please fill all fields"); return; }
    setLoading(true); setMsg("");
    await new Promise(r => setTimeout(r, 1500));
    setLoading(false);
    setMsg(mode === "login" ? "Login successful! Redirecting..." : "Account created! Redirecting...");
    setTimeout(() => window.location.href = "/", 1500);
  }

  return (
    <main style={{ background:"#0a0e1a", minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"monospace" }}>
      <div style={{ width:400, background:"#0f1729", border:"1px solid #1e2d40", borderRadius:16, padding:40 }}>
        <div style={{ textAlign:"center", marginBottom:32 }}>
          <div style={{ width:48, height:48, background:"#3b82f6", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", fontWeight:700, fontSize:22, margin:"0 auto 12px" }}>Q</div>
          <div style={{ fontSize:22, fontWeight:700, letterSpacing:2, color:"#e2e8f0" }}>QUANTEX <span style={{ color:"#3b82f6" }}>AI</span></div>
          <div style={{ fontSize:12, color:"#64748b", marginTop:4 }}>Advanced Stock Intelligence</div>
        </div>

        <div style={{ display:"flex", gap:4, marginBottom:24, background:"#0a0e1a", borderRadius:8, padding:4 }}>
          {(["login","register"] as const).map(m => (
            <button key={m} onClick={()=>setMode(m)} style={{ flex:1, padding:"8px 0", borderRadius:6, border:"none", background:mode===m?"#1d4ed8":"transparent", color:mode===m?"#fff":"#64748b", cursor:"pointer", fontSize:13, textTransform:"uppercase", letterSpacing:1 }}>{m}</button>
          ))}
        </div>

        {mode === "register" && (
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:11, color:"#64748b", marginBottom:6 }}>FULL NAME</div>
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Your name" style={{ width:"100%", background:"#0a0e1a", border:"1px solid #1e2d40", borderRadius:8, color:"#e2e8f0", padding:"10px 12px", fontSize:13 }} />
          </div>
        )}

        <div style={{ marginBottom:16 }}>
          <div style={{ fontSize:11, color:"#64748b", marginBottom:6 }}>EMAIL</div>
          <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" type="email" style={{ width:"100%", background:"#0a0e1a", border:"1px solid #1e2d40", borderRadius:8, color:"#e2e8f0", padding:"10px 12px", fontSize:13 }} />
        </div>

        <div style={{ marginBottom:24 }}>
          <div style={{ fontSize:11, color:"#64748b", marginBottom:6 }}>PASSWORD</div>
          <input value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" type="password" style={{ width:"100%", background:"#0a0e1a", border:"1px solid #1e2d40", borderRadius:8, color:"#e2e8f0", padding:"10px 12px", fontSize:13 }} />
        </div>

        {msg && <div style={{ marginBottom:16, padding:"10px 12px", borderRadius:8, background: msg.includes("success") || msg.includes("created") ? "#16423c" : "#3d1515", color: msg.includes("success") || msg.includes("created") ? "#22c55e" : "#ef4444", fontSize:12 }}>{msg}</div>}

        <button onClick={handleSubmit} style={{ width:"100%", padding:"12px 0", background:"#1d4ed8", border:"none", borderRadius:8, color:"#fff", fontSize:14, cursor:"pointer", letterSpacing:1, fontFamily:"monospace" }}>
          {loading ? "PROCESSING..." : mode === "login" ? "LOGIN" : "CREATE ACCOUNT"}
        </button>

        <div style={{ textAlign:"center", marginTop:16, fontSize:12, color:"#475569" }}>
          {mode === "login" ? "No account? " : "Have an account? "}
          <span onClick={()=>setMode(mode==="login"?"register":"login")} style={{ color:"#3b82f6", cursor:"pointer" }}>
            {mode === "login" ? "Register here" : "Login here"}
          </span>
        </div>
      </div>
    </main>
  );
}