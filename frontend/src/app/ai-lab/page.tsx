"use client";
import { useState, useEffect, useRef, useCallback } from "react";

const SYMBOLS = ["NIFTY50","SENSEX","RELIANCE","TCS","INFY","HDFC","WIPRO","ICICI","AAPL","NVDA","TSLA","MSFT","META","GOOGL","BTC","ETH"];
const TIMEFRAMES = ["1MIN","5MIN","15MIN","1H","2H","4H","1D","1W","1M"];

const s = {
  bg:"#0b0e1a", surface:"#111827", card:"#1a2235", border:"#1e2d40",
  text:"#c9d1d9", muted:"#6e7681", blue:"#6366f1", purple:"#8b5cf6",
  green:"#10b981", red:"#ef4444", white:"#f0f6fc", orange:"#f59e0b",
  cyan:"#06b6d4", pink:"#ec4899"
};

type Candle = { t:number; o:number; h:number; l:number; c:number; v:number; };
type Prediction = { date:string; price:number; lower:number; upper:number; };

function generateCandles(base:number, count:number): Candle[] {
  const candles:Candle[] = [];
  let price = base;
  const now = Date.now();
  for(let i = count; i >= 0; i--) {
    const open = price;
    const change = price * (Math.random() * 0.04 - 0.018);
    const close = price + change;
    const high = Math.max(open, close) + Math.random() * price * 0.008;
    const low  = Math.min(open, close) - Math.random() * price * 0.008;
    const vol  = Math.floor(50000 + Math.random() * 500000);
    candles.push({ t: now - i * 5 * 60000, o: +open.toFixed(2), h: +high.toFixed(2), l: +low.toFixed(2), c: +close.toFixed(2), v: vol });
    price = close;
  }
  return candles;
}

const BASE_PRICES: Record<string,number> = {
  NIFTY50:24400, SENSEX:80000, RELIANCE:2850, TCS:3900, INFY:1750,
  HDFC:1680, WIPRO:480, ICICI:1120, AAPL:270, NVDA:202, TSLA:400,
  MSFT:422, META:688, GOOGL:165, BTC:76345, ETH:2361
};

function calcSMA(data: number[], period: number): (number|null)[] {
  return data.map((_, i) => i < period - 1 ? null : data.slice(i - period + 1, i + 1).reduce((a,b)=>a+b,0)/period);
}

function calcEMA(data: number[], period: number): (number|null)[] {
  const k = 2 / (period + 1);
  const result: (number|null)[] = [];
  let ema: number|null = null;
  data.forEach((v, i) => {
    if(i < period - 1) { result.push(null); return; }
    if(ema === null) ema = data.slice(0, period).reduce((a,b)=>a+b,0)/period;
    else ema = v * k + ema * (1 - k);
    result.push(+ema.toFixed(2));
  });
  return result;
}

function calcRSI(data: number[], period: number = 14): number {
  if(data.length < period + 1) return 50;
  const changes = data.slice(1).map((v,i) => v - data[i]);
  const recent = changes.slice(-period);
  const gains = recent.filter(c=>c>0).reduce((a,b)=>a+b,0)/period;
  const losses = Math.abs(recent.filter(c=>c<0).reduce((a,b)=>a+b,0))/period;
  if(losses === 0) return 100;
  return +(100 - 100/(1 + gains/losses)).toFixed(2);
}

function calcMACD(data: number[]): {macd:number, signal:number, hist:number} {
  const ema12 = calcEMA(data, 12);
  const ema26 = calcEMA(data, 26);
  const macdLine = ema12.map((v,i) => v && ema26[i] ? +(v - ema26[i]!).toFixed(3) : null).filter(v=>v!==null) as number[];
  const signalLine = calcEMA(macdLine, 9);
  const last = macdLine.length - 1;
  const macd = macdLine[last] ?? 0;
  const signal = (signalLine[signalLine.length-1] ?? 0);
  return { macd, signal, hist: +(macd - signal).toFixed(3) };
}

export default function AILab() {
  const [symbol, setSymbol] = useState("AAPL");
  const [tf, setTf] = useState("5MIN");
  const [chartType, setChartType] = useState<"CANDLE"|"LINE">("CANDLE");
  const [candles, setCandles] = useState<Candle[]>([]);
  const [hovered, setHovered] = useState<Candle|null>(null);
  const [hovX, setHovX] = useState(0);
  const [hovY, setHovY] = useState(0);
  const [showVol, setShowVol] = useState(true);
  const [showSMA, setShowSMA] = useState(true);
  const [showEMA, setShowEMA] = useState(true);
  const [showBB, setShowBB] = useState(false);
  const [smaPeriod, setSmaPeriod] = useState(20);
  const [emaPeriod, setEmaPeriod] = useState(20);
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<{predictions:Prediction[],confidence:number,sentiment:string}|null>(null);
  const [showPred, setShowPred] = useState(false);
  const [activePanel, setActivePanel] = useState<"RSI"|"MACD"|"VOL"|null>("RSI");
  const [searchQ, setSearchQ] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const volCanvasRef = useRef<HTMLCanvasElement>(null);
  const rsiCanvasRef = useRef<HTMLCanvasElement>(null);
  const macdCanvasRef = useRef<HTMLCanvasElement>(null);

  const loadCandles = useCallback((sym:string) => {
    const base = BASE_PRICES[sym] ?? 1000;
    setCandles(generateCandles(base, 120));
  }, []);

  useEffect(() => { loadCandles(symbol); }, [symbol, tf]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCandles(prev => {
        if(!prev.length) return prev;
        const last = prev[prev.length-1];
        const change = last.c * (Math.random()*0.004 - 0.002);
        const newClose = +(last.c + change).toFixed(2);
        const updated = { ...last, c: newClose, h: Math.max(last.h, newClose), l: Math.min(last.l, newClose), v: last.v + Math.floor(Math.random()*1000) };
        return [...prev.slice(0,-1), updated];
      });
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const closes = candles.map(c=>c.c);
  const smaData = calcSMA(closes, smaPeriod);
  const emaData = calcEMA(closes, emaPeriod);
  const rsi = calcRSI(closes);
  const macdData = calcMACD(closes);
  const last = candles[candles.length-1];
  const first = candles[0];
  const priceChange = last && first ? +(last.c - first.o).toFixed(2) : 0;
  const pricePct = first ? +((priceChange/first.o)*100).toFixed(2) : 0;
  const high = candles.length ? Math.max(...candles.map(c=>c.h)) : 0;
  const low  = candles.length ? Math.min(...candles.map(c=>c.l)) : 0;
  const avg  = candles.length ? +(candles.reduce((a,c)=>a+c.c,0)/candles.length).toFixed(2) : 0;
  const range = +(high - low).toFixed(2);

  useEffect(() => {
    const canvas = canvasRef.current;
    if(!canvas || !candles.length) return;
    const ctx = canvas.getContext("2d")!;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = s.bg;
    ctx.fillRect(0,0,W,H);

    const PAD = 60, RPAD = 70;
    const chartW = W - PAD - RPAD, chartH = H - 20;
    const visible = candles.slice(-80);
    const priceMin = Math.min(...visible.map(c=>c.l)) * 0.999;
    const priceMax = Math.max(...visible.map(c=>c.h)) * 1.001;
    const priceRange = priceMax - priceMin;
    const toY = (p:number) => chartH - ((p - priceMin)/priceRange)*chartH + 0;
    const candleW = Math.floor(chartW / visible.length) - 2;
    const toX = (i:number) => PAD + i*(chartW/visible.length) + candleW/2;

    // Grid
    ctx.strokeStyle = "#1a2235"; ctx.lineWidth = 1;
    for(let i=0;i<=5;i++){
      const y = (chartH/5)*i;
      ctx.beginPath(); ctx.moveTo(PAD,y); ctx.lineTo(W-RPAD,y); ctx.stroke();
      const price = priceMax - (priceRange/5)*i;
      ctx.fillStyle = s.muted; ctx.font="11px monospace"; ctx.textAlign="right";
      ctx.fillText(price.toFixed(2), W-RPAD+65, y+4);
    }

    // Bollinger Bands
    if(showBB) {
      const bbPeriod = 20;
      ctx.lineWidth = 1;
      const upperPts:number[] = [], lowerPts:number[] = [];
      const startIdx = candles.length - 80;
      for(let i=0;i<visible.length;i++){
        const absI = startIdx + i;
        if(absI < bbPeriod-1){upperPts.push(0);lowerPts.push(0);continue;}
        const slice = closes.slice(absI-bbPeriod+1,absI+1);
        const mean = slice.reduce((a,b)=>a+b,0)/bbPeriod;
        const std = Math.sqrt(slice.map(v=>(v-mean)**2).reduce((a,b)=>a+b,0)/bbPeriod);
        upperPts.push(mean+2*std);
        lowerPts.push(mean-2*std);
      }
      ctx.strokeStyle = "rgba(99,102,241,0.5)";
      ctx.beginPath();
      upperPts.forEach((v,i)=>{if(!v)return;i===0?ctx.moveTo(toX(i),toY(v)):ctx.lineTo(toX(i),toY(v));});
      ctx.stroke();
      ctx.beginPath();
      lowerPts.forEach((v,i)=>{if(!v)return;i===0?ctx.moveTo(toX(i),toY(v)):ctx.lineTo(toX(i),toY(v));});
      ctx.stroke();
    }

    // SMA
    if(showSMA) {
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      let started = false;
      smaData.slice(-80).forEach((v,i)=>{
        if(!v){return;}
        if(!started){ctx.moveTo(toX(i),toY(v));started=true;}
        else ctx.lineTo(toX(i),toY(v));
      });
      ctx.stroke();
    }

    // EMA
    if(showEMA) {
      ctx.strokeStyle = "#ec4899"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      let started = false;
      emaData.slice(-80).forEach((v,i)=>{
        if(!v){return;}
        if(!started){ctx.moveTo(toX(i),toY(v));started=true;}
        else ctx.lineTo(toX(i),toY(v));
      });
      ctx.stroke();
    }

    // Prediction overlay
    if(showPred && prediction) {
      ctx.strokeStyle = "rgba(99,102,241,0.7)"; ctx.lineWidth = 2; ctx.setLineDash([6,4]);
      const lastX = toX(visible.length-1);
      const lastY = toY(visible[visible.length-1].c);
      ctx.beginPath(); ctx.moveTo(lastX, lastY);
      prediction.predictions.forEach((p,i)=>{
        const x = lastX + (i+1)*(chartW/10);
        const y = toY(p.price);
        ctx.lineTo(x,y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Candles or Line
    if(chartType==="LINE") {
      const grad = ctx.createLinearGradient(0,0,0,chartH);
      grad.addColorStop(0,"rgba(99,102,241,0.3)"); grad.addColorStop(1,"rgba(99,102,241,0)");
      ctx.beginPath();
      visible.forEach((c,i)=>{ i===0?ctx.moveTo(toX(i),toY(c.c)):ctx.lineTo(toX(i),toY(c.c)); });
      ctx.lineTo(toX(visible.length-1), chartH); ctx.lineTo(PAD, chartH); ctx.closePath();
      ctx.fillStyle = grad; ctx.fill();
      ctx.beginPath();
      visible.forEach((c,i)=>{ i===0?ctx.moveTo(toX(i),toY(c.c)):ctx.lineTo(toX(i),toY(c.c)); });
      ctx.strokeStyle = s.blue; ctx.lineWidth = 2; ctx.stroke();
    } else {
      visible.forEach((c,i) => {
        const up = c.c >= c.o;
        const color = up ? s.green : s.red;
        const x = toX(i);
        ctx.strokeStyle = color; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, toY(c.h)); ctx.lineTo(x, toY(c.l)); ctx.stroke();
        ctx.fillStyle = up ? s.green : s.red;
        const bodyH = Math.max(1, Math.abs(toY(c.o)-toY(c.c)));
        ctx.fillRect(x - candleW/2, Math.min(toY(c.o),toY(c.c)), candleW, bodyH);
      });
    }

    // Current price line
    if(last) {
      const py = toY(last.c);
      ctx.strokeStyle = pricePct>=0?s.green:s.red; ctx.lineWidth=1; ctx.setLineDash([4,4]);
      ctx.beginPath(); ctx.moveTo(PAD,py); ctx.lineTo(W-RPAD,py); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = pricePct>=0?s.green:s.red;
      ctx.fillRect(W-RPAD, py-10, RPAD, 20);
      ctx.fillStyle="#fff"; ctx.font="bold 11px monospace"; ctx.textAlign="center";
      ctx.fillText(last.c.toFixed(2), W-RPAD+RPAD/2, py+4);
    }

    // Time labels
    ctx.fillStyle = s.muted; ctx.font="10px monospace"; ctx.textAlign="center";
    visible.forEach((c,i)=>{
      if(i%15===0){
        const d = new Date(c.t);
        ctx.fillText(`${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}`, toX(i), H-4);
      }
    });
  }, [candles, chartType, showSMA, showEMA, showBB, showPred, prediction, smaPeriod, emaPeriod]);

  // RSI Canvas
  useEffect(() => {
    const canvas = rsiCanvasRef.current;
    if(!canvas || !candles.length || activePanel!=="RSI") return;
    const ctx = canvas.getContext("2d")!;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = s.bg; ctx.fillRect(0,0,W,H);
    const PAD=60,RPAD=70,chartW=W-PAD-RPAD;
    const visible = candles.slice(-80);
    const rsiValues: number[] = [];
    for(let i=candles.length-80; i<candles.length; i++){
      rsiValues.push(calcRSI(closes.slice(0,i+1)));
    }
    // Overbought/Oversold lines
    [30,50,70].forEach(level=>{
      ctx.strokeStyle = level===50?"#333":"rgba(239,68,68,0.3)"; ctx.lineWidth=1; ctx.setLineDash([4,4]);
      const y = H - (level/100)*H;
      ctx.beginPath(); ctx.moveTo(PAD,y); ctx.lineTo(W-RPAD,y); ctx.stroke();
      ctx.fillStyle=s.muted; ctx.font="10px monospace"; ctx.textAlign="right";
      ctx.fillText(String(level), W-RPAD+65, y+4);
    });
    ctx.setLineDash([]);
    ctx.beginPath();
    rsiValues.forEach((v,i)=>{
      const x=PAD+i*(chartW/visible.length)+chartW/(visible.length*2);
      const y=H-(v/100)*H;
      i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
    });
    ctx.strokeStyle=s.cyan; ctx.lineWidth=1.5; ctx.stroke();
    ctx.fillStyle=s.muted; ctx.font="11px monospace"; ctx.textAlign="left";
    ctx.fillText(`RSI(14): ${rsi}`, PAD+4, 14);
  }, [candles, activePanel]);

  // MACD Canvas
  useEffect(() => {
    const canvas = macdCanvasRef.current;
    if(!canvas || !candles.length || activePanel!=="MACD") return;
    const ctx = canvas.getContext("2d")!;
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle = s.bg; ctx.fillRect(0,0,W,H);
    const PAD=60,RPAD=70,chartW=W-PAD-RPAD;
    const visible = candles.slice(-80);
    const macdArr: number[] = [], sigArr: number[] = [], histArr: number[] = [];
    for(let i=candles.length-80;i<candles.length;i++){
      const d=calcMACD(closes.slice(0,i+1));
      macdArr.push(d.macd); sigArr.push(d.signal); histArr.push(d.hist);
    }
    const allVals=[...macdArr,...sigArr,...histArr];
    const mn=Math.min(...allVals), mx=Math.max(...allVals), rng=mx-mn||1;
    const toY=(v:number)=>H-((v-mn)/rng)*H*0.9 - H*0.05;
    // Zero line
    ctx.strokeStyle="#333"; ctx.lineWidth=1; ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(PAD,toY(0)); ctx.lineTo(W-RPAD,toY(0)); ctx.stroke(); ctx.setLineDash([]);
    // Histogram
    histArr.forEach((v,i)=>{
      const x=PAD+i*(chartW/visible.length);
      const bw=chartW/visible.length-2;
      ctx.fillStyle=v>=0?"rgba(16,185,129,0.5)":"rgba(239,68,68,0.5)";
      const y0=toY(0), y1=toY(v);
      ctx.fillRect(x,Math.min(y0,y1),bw,Math.abs(y1-y0)||1);
    });
    // MACD line
    ctx.beginPath();
    macdArr.forEach((v,i)=>{ const x=PAD+i*(chartW/visible.length)+chartW/(visible.length*2); i===0?ctx.moveTo(x,toY(v)):ctx.lineTo(x,toY(v)); });
    ctx.strokeStyle=s.blue; ctx.lineWidth=1.5; ctx.stroke();
    // Signal line
    ctx.beginPath();
    sigArr.forEach((v,i)=>{ const x=PAD+i*(chartW/visible.length)+chartW/(visible.length*2); i===0?ctx.moveTo(x,toY(v)):ctx.lineTo(x,toY(v)); });
    ctx.strokeStyle=s.orange; ctx.lineWidth=1.5; ctx.stroke();
    ctx.fillStyle=s.muted; ctx.font="11px monospace"; ctx.textAlign="left";
    ctx.fillText(`MACD: ${macdData.macd}  Signal: ${macdData.signal}  Hist: ${macdData.hist}`, PAD+4, 14);
  }, [candles, activePanel]);

  // Vol Canvas
  useEffect(() => {
    const canvas = volCanvasRef.current;
    if(!canvas || !candles.length || activePanel!=="VOL") return;
    const ctx = canvas.getContext("2d")!;
    const W=canvas.width, H=canvas.height;
    ctx.clearRect(0,0,W,H);
    ctx.fillStyle=s.bg; ctx.fillRect(0,0,W,H);
    const PAD=60,RPAD=70,chartW=W-PAD-RPAD;
    const visible=candles.slice(-80);
    const maxV=Math.max(...visible.map(c=>c.v));
    visible.forEach((c,i)=>{
      const x=PAD+i*(chartW/visible.length);
      const bw=chartW/visible.length-2;
      const h=(c.v/maxV)*(H-20);
      ctx.fillStyle=c.c>=c.o?"rgba(16,185,129,0.6)":"rgba(239,68,68,0.6)";
      ctx.fillRect(x,H-h-10,bw,h);
    });
    ctx.fillStyle=s.muted; ctx.font="11px monospace"; ctx.textAlign="left";
    ctx.fillText(`Volume: ${last?.v?.toLocaleString()}`, PAD+4, 14);
  }, [candles, activePanel]);

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if(!canvas || !candles.length) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const scaleX = canvas.width / rect.width;
    const mx = x * scaleX;
    const PAD=60, RPAD=70, W=canvas.width;
    const chartW = W - PAD - RPAD;
    const visible = candles.slice(-80);
    const idx = Math.floor((mx - PAD) / (chartW / visible.length));
    if(idx >= 0 && idx < visible.length) {
      setHovered(visible[idx]);
      setHovX(e.clientX);
      setHovY(e.clientY);
    }
  };

  const runAI = async () => {
    setLoading(true);
    try {
      const r = await fetch("http://localhost:8001/predict",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({symbol,days:7})});
      const d = await r.json();
      setPrediction(d);
      setShowPred(true);
    } catch { alert("ML engine offline — start with: uvicorn api.main:app --port 8001"); }
    setLoading(false);
  };

  const fmt = (n:number) => n?.toLocaleString("en-IN",{maximumFractionDigits:2}) ?? "0";

  return (
    <main style={{background:s.bg,minHeight:"100vh",color:s.text,fontFamily:"'Inter',sans-serif",display:"flex",flexDirection:"column"}}>

      {/* Topbar */}
      <nav style={{background:s.surface,borderBottom:`1px solid ${s.border}`,padding:"0 20px",display:"flex",justifyContent:"space-between",alignItems:"center",height:52,flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:20}}>
          <a href="/" style={{display:"flex",alignItems:"center",gap:8,textDecoration:"none"}}>
            <div style={{width:28,height:28,background:`linear-gradient(135deg,${s.blue},${s.purple})`,borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:13,color:"#fff"}}>Q</div>
            <span style={{fontSize:15,fontWeight:800,color:s.white}}>QUANTEX</span>
          </a>
          {/* Symbol search */}
          <div style={{position:"relative"}}>
            <input value={searchQ} onChange={e=>{setSearchQ(e.target.value);setShowSearch(true);}} onFocus={()=>setShowSearch(true)} onBlur={()=>setTimeout(()=>setShowSearch(false),200)}
              placeholder="Search any stock for instant AI insights..."
              style={{background:"rgba(255,255,255,0.05)",border:`1px solid ${s.border}`,borderRadius:24,color:s.text,padding:"7px 20px",fontSize:13,width:320,outline:"none"}}/>
            {showSearch && (
              <div style={{position:"absolute",top:38,left:0,background:s.card,border:`1px solid ${s.border}`,borderRadius:8,zIndex:200,minWidth:320,maxHeight:300,overflowY:"auto"}}>
                {SYMBOLS.filter(sym=>sym.toLowerCase().includes(searchQ.toLowerCase())).map(sym=>(
                  <div key={sym} onClick={()=>{setSymbol(sym);setSearchQ("");setShowSearch(false);}}
                    style={{padding:"10px 16px",cursor:"pointer",display:"flex",justifyContent:"space-between",borderBottom:`1px solid ${s.border}`}}
                    onMouseEnter={e=>(e.currentTarget.style.background=s.surface)} onMouseLeave={e=>(e.currentTarget.style.background="transparent")}>
                    <span style={{fontWeight:700,color:s.white}}>{sym}</span>
                    <span style={{color:s.green}}>{fmt(BASE_PRICES[sym]??0)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div style={{display:"flex",gap:16,alignItems:"center"}}>
          {["Dashboard","Portfolio","Screener","AI Lab","Alerts"].map(n=>(
            <a key={n} href={n==="Dashboard"?"/":"/"+n.toLowerCase().replace(" ","-")} style={{fontSize:13,color:n==="AI Lab"?s.white:s.muted,textDecoration:"none",fontWeight:n==="AI Lab"?600:400}}>{n}</a>
          ))}
          <button onClick={runAI} disabled={loading} style={{padding:"7px 20px",background:`linear-gradient(135deg,${s.blue},${s.purple})`,border:"none",borderRadius:20,color:"#fff",fontSize:13,cursor:"pointer",fontWeight:700}}>
            {loading?"Analyzing...":"✦ AI Insights"}
          </button>
        </div>
      </nav>

      <div style={{display:"flex",flex:1,overflow:"hidden"}}>

        {/* Left sidebar */}
        <div style={{width:220,background:s.surface,borderRight:`1px solid ${s.border}`,padding:"16px 0",flexShrink:0,overflowY:"auto"}}>
          <div style={{padding:"0 16px",marginBottom:20}}>
            <div style={{fontSize:10,color:s.muted,letterSpacing:2,marginBottom:8}}>DISCOVER</div>
            {[{icon:"✦",label:"Copilot",href:"/ai-lab"},{icon:"⊞",label:"Dashboard",href:"/"},{icon:"⊟",label:"Screener",href:"/screener"},{icon:"⊛",label:"Technical Analysis",href:"/ai-lab"},{icon:"◎",label:"Watchlist",href:"/portfolio"}].map(item=>(
              <a key={item.label} href={item.href} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:8,marginBottom:2,textDecoration:"none",background:item.label==="Technical Analysis"?"rgba(99,102,241,0.15)":"transparent",color:item.label==="Technical Analysis"?s.blue:s.muted,fontSize:13}}>
                <span>{item.icon}</span><span>{item.label}</span>
              </a>
            ))}
          </div>
          <div style={{padding:"0 16px",marginBottom:20}}>
            <div style={{fontSize:10,color:s.muted,letterSpacing:2,marginBottom:8}}>ANALYZE</div>
            <div style={{fontSize:10,color:s.muted,marginBottom:8,marginTop:16,letterSpacing:2}}>REPORTS</div>
            {["Research Reports","My AI Reports","Team Reports","Team Workspace"].map(label=>(
              <a key={label} href="#" style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:8,marginBottom:2,textDecoration:"none",color:s.muted,fontSize:13}}>
                <span>☰</span><span>{label}</span>
              </a>
            ))}
          </div>
          <div style={{padding:"0 16px"}}>
            <div style={{fontSize:10,color:s.muted,letterSpacing:2,marginBottom:8}}>ACCOUNT</div>
            {["Plans & Pricing","Account Settings"].map(label=>(
              <a key={label} href="#" style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:8,marginBottom:2,textDecoration:"none",color:s.muted,fontSize:13}}>
                <span>{label==="Plans & Pricing"?"💳":"⚙"}</span><span>{label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Main chart area */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>

          {/* Symbol header */}
          <div style={{background:s.surface,borderBottom:`1px solid ${s.border}`,padding:"10px 20px",display:"flex",alignItems:"center",gap:24,flexShrink:0}}>
            <div>
              <span style={{fontSize:22,fontWeight:800,color:s.white}}>{symbol}</span>
              <span style={{fontSize:13,color:s.muted,marginLeft:8}}>NASDAQ</span>
            </div>
            <div>
              <span style={{fontSize:28,fontWeight:800,color:pricePct>=0?s.green:s.red}}>{last?fmt(last.c):"—"}</span>
              <span style={{fontSize:14,color:pricePct>=0?s.green:s.red,marginLeft:8}}>{pricePct>=0?"+":""}{priceChange} ({pricePct>=0?"+":""}{pricePct}%)</span>
            </div>
            <div style={{marginLeft:"auto",display:"flex",gap:8,alignItems:"center"}}>
              {/* Timeframes */}
              {TIMEFRAMES.map(t=>(
                <button key={t} onClick={()=>setTf(t)} style={{padding:"5px 10px",borderRadius:6,border:`1px solid ${tf===t?s.purple:s.border}`,background:tf===t?`linear-gradient(135deg,${s.blue},${s.purple})`:"transparent",color:tf===t?"#fff":s.muted,fontSize:12,cursor:"pointer",fontWeight:tf===t?700:400}}>{t}</button>
              ))}
              <div style={{width:1,height:24,background:s.border,marginLeft:4}}/>
              {(["LINE","CANDLE"] as const).map(ct=>(
                <button key={ct} onClick={()=>setChartType(ct)} style={{padding:"5px 12px",borderRadius:6,border:`1px solid ${chartType===ct?s.purple:s.border}`,background:chartType===ct?`linear-gradient(135deg,${s.blue},${s.purple})`:"transparent",color:chartType===ct?"#fff":s.muted,fontSize:12,cursor:"pointer",fontWeight:chartType===ct?700:400}}>{ct}</button>
              ))}
            </div>
          </div>

          {/* OHLCV summary */}
          <div style={{background:s.bg,borderBottom:`1px solid ${s.border}`,padding:"8px 20px",display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:1,flexShrink:0}}>
            {[
              {label:"HIGH",val:`${last?fmt(high):"—"}`,color:s.green,icon:"↑"},
              {label:"LOW",val:`${last?fmt(low):"—"}`,color:s.red,icon:"↓"},
              {label:"AVG",val:`${last?fmt(avg):"—"}`,color:s.blue,icon:"≈"},
              {label:"RANGE",val:`${last?fmt(range):"—"}`,color:s.purple,icon:"↔"},
            ].map(item=>(
              <div key={item.label} style={{background:s.card,padding:"12px 20px",borderRadius:4,textAlign:"center",border:`1px solid ${s.border}`}}>
                <div style={{fontSize:10,color:s.muted,marginBottom:4,letterSpacing:1}}>{item.icon} {item.label}</div>
                <div style={{fontSize:20,fontWeight:700,color:item.color}}>${item.val}</div>
              </div>
            ))}
          </div>

          {/* Indicators bar */}
          <div style={{background:s.surface,borderBottom:`1px solid ${s.border}`,padding:"8px 20px",display:"flex",gap:16,alignItems:"center",flexShrink:0}}>
            <span style={{fontSize:12,color:s.muted}}>Indicators:</span>
            {[
              {key:"showVol",label:"Vol",val:showVol,set:setShowVol,color:s.cyan},
              {key:"showSMA",label:"SMA",val:showSMA,set:setShowSMA,color:s.orange},
              {key:"showEMA",label:"EMA",val:showEMA,set:setShowEMA,color:s.pink},
              {key:"showBB",label:"BB",val:showBB,set:setShowBB,color:s.purple},
            ].map(ind=>(
              <label key={ind.key} style={{display:"flex",alignItems:"center",gap:6,cursor:"pointer",fontSize:13}}>
                <div onClick={()=>ind.set(!ind.val)} style={{width:16,height:16,borderRadius:3,border:`2px solid ${ind.val?ind.color:s.border}`,background:ind.val?ind.color:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
                  {ind.val && <span style={{color:"#fff",fontSize:10}}>✓</span>}
                </div>
                <span style={{color:ind.val?ind.color:s.muted}}>{ind.label}</span>
              </label>
            ))}
            <div style={{marginLeft:8,display:"flex",gap:4,alignItems:"center"}}>
              <span style={{fontSize:11,color:s.muted}}>SMA</span>
              <input type="number" value={smaPeriod} onChange={e=>setSmaPeriod(+e.target.value)} style={{width:40,background:s.bg,border:`1px solid ${s.border}`,borderRadius:4,color:s.orange,padding:"2px 6px",fontSize:11,textAlign:"center"}}/>
              <span style={{fontSize:11,color:s.muted}}>EMA</span>
              <input type="number" value={emaPeriod} onChange={e=>setEmaPeriod(+e.target.value)} style={{width:40,background:s.bg,border:`1px solid ${s.border}`,borderRadius:4,color:s.pink,padding:"2px 6px",fontSize:11,textAlign:"center"}}/>
            </div>
            <div style={{marginLeft:"auto",display:"flex",gap:8}}>
              <button onClick={runAI} disabled={loading} style={{padding:"5px 16px",background:loading?"#333":`linear-gradient(135deg,${s.blue},${s.purple})`,border:"none",borderRadius:20,color:"#fff",fontSize:12,cursor:"pointer",fontWeight:700}}>
                {loading?"Running AI...":"✦ Run AI Prediction"}
              </button>
              {prediction && (
                <button onClick={()=>setShowPred(!showPred)} style={{padding:"5px 12px",border:`1px solid ${s.purple}`,background:showPred?"rgba(139,92,246,0.2)":"transparent",borderRadius:20,color:s.purple,fontSize:12,cursor:"pointer"}}>
                  {showPred?"Hide Forecast":"Show Forecast"}
                </button>
              )}
            </div>
          </div>

          {/* Main Canvas */}
          <div style={{flex:1,position:"relative",overflow:"hidden"}} onMouseLeave={()=>setHovered(null)}>
            <canvas ref={canvasRef} width={1200} height={400} onMouseMove={handleCanvasMouseMove}
              style={{width:"100%",height:"100%",cursor:"crosshair",display:"block"}}/>

            {/* OHLCV Tooltip */}
            {hovered && (
              <div style={{position:"fixed",left:Math.min(hovX+16, window.innerWidth-200),top:Math.min(hovY+16, window.innerHeight-180),background:"rgba(10,14,28,0.95)",border:`1px solid ${s.border}`,borderRadius:8,padding:"12px 16px",zIndex:300,minWidth:170,pointerEvents:"none",boxShadow:"0 8px 32px rgba(0,0,0,0.5)"}}>
                <div style={{fontSize:12,color:s.muted,marginBottom:8}}>{new Date(hovered.t).toLocaleTimeString()}</div>
                {[["O:",hovered.o,s.text],["H:",hovered.h,s.green],["L:",hovered.l,s.red],["C:",hovered.c,hovered.c>=hovered.o?s.green:s.red],["Chg:",+((hovered.c-hovered.o)/hovered.o*100).toFixed(2)+"%",hovered.c>=hovered.o?s.green:s.red],["Vol:",hovered.v.toLocaleString(),s.muted]].map(([label,val,col])=>(
                  <div key={label as string} style={{display:"flex",justifyContent:"space-between",gap:24,marginBottom:4}}>
                    <span style={{fontSize:12,color:s.muted}}>{label}</span>
                    <span style={{fontSize:12,color:col as string,fontWeight:600}}>{val}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sub-panel tabs */}
          <div style={{background:s.surface,borderTop:`1px solid ${s.border}`,display:"flex",gap:0,flexShrink:0}}>
            {(["RSI","MACD","VOL"] as const).map(p=>(
              <button key={p} onClick={()=>setActivePanel(activePanel===p?null:p)} style={{padding:"6px 20px",background:"transparent",border:"none",borderTop:activePanel===p?`2px solid ${s.blue}`:"2px solid transparent",color:activePanel===p?s.white:s.muted,fontSize:12,cursor:"pointer",fontWeight:activePanel===p?700:400}}>{p}</button>
            ))}
          </div>

          {/* Sub-panel canvas */}
          {activePanel && (
            <div style={{height:120,background:s.bg,borderTop:`1px solid ${s.border}`,flexShrink:0}}>
              {activePanel==="RSI" && <canvas ref={rsiCanvasRef} width={1200} height={120} style={{width:"100%",height:"100%"}}/>}
              {activePanel==="MACD" && <canvas ref={macdCanvasRef} width={1200} height={120} style={{width:"100%",height:"100%"}}/>}
              {activePanel==="VOL" && <canvas ref={volCanvasRef} width={1200} height={120} style={{width:"100%",height:"100%"}}/>}
            </div>
          )}
        </div>

        {/* Right panel */}
        <div style={{width:280,background:s.surface,borderLeft:`1px solid ${s.border}`,overflowY:"auto",flexShrink:0}}>
          <div style={{padding:16}}>

            {/* AI Signal */}
            <div style={{background:`linear-gradient(135deg,${s.card},rgba(99,102,241,0.15))`,border:`1px solid ${s.border}`,borderRadius:10,padding:16,marginBottom:16}}>
              <div style={{fontSize:10,color:s.blue,letterSpacing:2,marginBottom:8}}>✦ AI SIGNAL</div>
              {prediction ? (
                <>
                  <div style={{fontSize:24,fontWeight:800,color:prediction.sentiment==="Bullish"?s.green:prediction.sentiment==="Bearish"?s.red:s.orange,marginBottom:4}}>{prediction.sentiment}</div>
                  <div style={{fontSize:13,color:s.muted,marginBottom:12}}>{Math.round(prediction.confidence*100)}% confidence</div>
                  <div style={{fontSize:12,color:s.text,marginBottom:4}}>7-day target:</div>
                  <div style={{fontSize:20,fontWeight:700,color:s.white}}>{prediction.predictions[6]?fmt(prediction.predictions[6].price):"—"}</div>
                  <button onClick={()=>setShowPred(!showPred)} style={{marginTop:10,width:"100%",padding:"7px 0",background:`linear-gradient(135deg,${s.blue},${s.purple})`,border:"none",borderRadius:6,color:"#fff",fontSize:12,cursor:"pointer",fontWeight:700}}>
                    {showPred?"Hide on chart":"Show on chart"}
                  </button>
                </>
              ) : (
                <>
                  <div style={{fontSize:14,color:s.muted,marginBottom:12}}>Click AI Insights to analyze {symbol}</div>
                  <button onClick={runAI} disabled={loading} style={{width:"100%",padding:"9px 0",background:`linear-gradient(135deg,${s.blue},${s.purple})`,border:"none",borderRadius:6,color:"#fff",fontSize:13,cursor:"pointer",fontWeight:700}}>
                    {loading?"Analyzing...":"Run AI Analysis"}
                  </button>
                </>
              )}
            </div>

            {/* Technical summary */}
            <div style={{background:s.card,border:`1px solid ${s.border}`,borderRadius:10,padding:16,marginBottom:16}}>
              <div style={{fontSize:10,color:s.muted,letterSpacing:2,marginBottom:12}}>TECHNICAL SUMMARY</div>
              {[
                {label:"RSI (14)",val:rsi,color:rsi>70?s.red:rsi<30?s.green:s.orange,signal:rsi>70?"Overbought":rsi<30?"Oversold":"Neutral"},
                {label:"MACD",val:macdData.macd,color:macdData.macd>0?s.green:s.red,signal:macdData.macd>0?"Bullish":"Bearish"},
                {label:"Signal",val:macdData.signal,color:macdData.signal>0?s.green:s.red,signal:macdData.hist>0?"Buy":"Sell"},
              ].map(item=>(
                <div key={item.label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${s.border}`}}>
                  <div>
                    <div style={{fontSize:12,color:s.text}}>{item.label}</div>
                    <div style={{fontSize:10,color:item.color}}>{item.signal}</div>
                  </div>
                  <div style={{fontSize:14,fontWeight:700,color:item.color}}>{typeof item.val==="number"?item.val.toFixed(2):item.val}</div>
                </div>
              ))}
            </div>

            {/* 7-day forecast */}
            {prediction && (
              <div style={{background:s.card,border:`1px solid ${s.border}`,borderRadius:10,padding:16,marginBottom:16}}>
                <div style={{fontSize:10,color:s.muted,letterSpacing:2,marginBottom:12}}>7-DAY FORECAST</div>
                {prediction.predictions.map((p,i)=>{
                  const prev2 = i===0?p.price:prediction.predictions[i-1].price;
                  const up = p.price>=prev2;
                  return (
                    <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:`1px solid ${s.border}`}}>
                      <span style={{fontSize:11,color:s.muted}}>Day {i+1}</span>
                      <span style={{fontSize:11,fontWeight:700,color:up?s.green:s.red}}>{fmt(p.price)}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Symbol switcher */}
            <div style={{background:s.card,border:`1px solid ${s.border}`,borderRadius:10,padding:16}}>
              <div style={{fontSize:10,color:s.muted,letterSpacing:2,marginBottom:12}}>QUICK SWITCH</div>
              {SYMBOLS.slice(0,8).map(sym=>(
                <div key={sym} onClick={()=>setSymbol(sym)} style={{display:"flex",justifyContent:"space-between",padding:"7px 8px",cursor:"pointer",borderRadius:6,background:sym===symbol?"rgba(99,102,241,0.15)":"transparent",marginBottom:2}}
                  onMouseEnter={e=>(e.currentTarget.style.background=sym===symbol?"rgba(99,102,241,0.15)":"rgba(255,255,255,0.03)")} onMouseLeave={e=>(e.currentTarget.style.background=sym===symbol?"rgba(99,102,241,0.15)":"transparent")}>
                  <span style={{fontSize:12,color:sym===symbol?s.blue:s.text,fontWeight:sym===symbol?700:400}}>{sym}</span>
                  <span style={{fontSize:12,color:s.muted}}>{fmt(BASE_PRICES[sym]??0)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}