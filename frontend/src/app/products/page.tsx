"use client";
const s = { bg:"#131722", surface:"#1e222d", border:"#2a2e39", text:"#d1d4dc", muted:"#787b86", blue:"#2962ff", green:"#26a69a", red:"#ef5350", white:"#ffffff" };
const PRODUCTS = [
  { icon:"📈", name:"Supercharts", desc:"Professional charting with 100+ indicators, real-time data, and multi-timeframe analysis", badge:"PRO" },
  { icon:"🔍", name:"Stock Screener", desc:"Filter thousands of stocks by fundamentals, technicals, and custom criteria", badge:"FREE" },
  { icon:"🤖", name:"AI Lab", desc:"ML-powered price predictions using LSTM and Transformer models with sentiment analysis", badge:"NEW" },
  { icon:"💼", name:"Portfolio Tracker", desc:"Track your holdings, P&L, and performance against market benchmarks in real-time", badge:"FREE" },
  { icon:"🔔", name:"Price Alerts", desc:"Get notified instantly when stocks hit your target prices via browser notifications", badge:"FREE" },
  { icon:"📰", name:"News Feed", desc:"Real-time financial news with AI-powered sentiment scoring for each story", badge:"PRO" },
  { icon:"⚡", name:"Trading Terminal", desc:"Place BUY/SELL orders with live market prices, order history, and portfolio management", badge:"FREE" },
  { icon:"🌍", name:"Global Markets", desc:"Monitor indices, forex, crypto, commodities from 50+ exchanges worldwide", badge:"FREE" },
  { icon:"🧠", name:"AI Predictions", desc:"7-day price forecasts using LSTM neural networks trained on historical NSE/BSE data", badge:"NEW" },
  { icon:"📊", name:"Heat Maps", desc:"Visual sector and market heatmaps showing relative performance at a glance", badge:"PRO" },
  { icon:"🔬", name:"Backtesting", desc:"Test your trading strategies against historical data with detailed performance metrics", badge:"PRO" },
  { icon:"💡", name:"Trade Ideas", desc:"Community-generated trade ideas with technical analysis and risk/reward setups", badge:"FREE" },
];
export default function Products() {
  return (
    <main style={{background:s.bg,minHeight:"100vh",color:s.text,fontFamily:"Trebuchet MS,sans-serif"}}>
      <nav style={{background:s.surface,borderBottom:`1px solid ${s.border}`,padding:"0 24px",display:"flex",justifyContent:"space-between",alignItems:"center",height:52,position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:24}}>
          <a href="/" style={{display:"flex",alignItems:"center",gap:8,textDecoration:"none"}}>
            <div style={{width:28,height:28,background:s.blue,borderRadius:5,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:13,color:"#fff"}}>Q</div>
            <span style={{fontSize:15,fontWeight:800,color:s.white}}>QUANTEX</span>
          </a>
          {[{n:"Products",h:"/products"},{n:"Community",h:"/community"},{n:"Markets",h:"/"},{n:"Brokers",h:"/"},{n:"More",h:"/"}].map(({n,h})=>(
            <a key={n} href={h} style={{fontSize:13,color:n==="Products"?s.white:s.muted,textDecoration:"none",fontWeight:n==="Products"?600:400}}>{n}</a>
          ))}
        </div>
        <div style={{display:"flex",gap:16,alignItems:"center"}}>
          {["Dashboard","Portfolio","Screener","AI Lab","Alerts"].map(n=>(
            <a key={n} href={n==="Dashboard"?"/":"/"+n.toLowerCase().replace(" ","-")} style={{fontSize:13,color:s.muted,textDecoration:"none"}}>{n}</a>
          ))}
          <a href="/auth" style={{padding:"6px 16px",background:s.blue,borderRadius:20,color:"#fff",fontSize:13,textDecoration:"none",fontWeight:600}}>Get started</a>
        </div>
      </nav>
      <div style={{background:"linear-gradient(135deg,#131722 0%,#1a1f2e 50%,#131722 100%)",padding:"64px 48px 48px",borderBottom:`1px solid ${s.border}`}}>
        <h1 style={{fontSize:42,fontWeight:800,color:s.white,marginBottom:12}}>Everything you need to <span style={{color:s.blue}}>trade smarter</span></h1>
        <p style={{fontSize:16,color:s.muted,marginBottom:32,maxWidth:600}}>Professional-grade tools for retail traders — from real-time data to AI-powered predictions, all in one platform.</p>
        <div style={{display:"flex",gap:12}}>
          <button style={{padding:"12px 28px",background:s.blue,border:"none",borderRadius:6,color:"#fff",fontSize:15,cursor:"pointer",fontWeight:700}}>Start for free</button>
          <a href="/ai-lab" style={{padding:"12px 28px",background:"transparent",border:`1px solid ${s.border}`,borderRadius:6,color:s.text,fontSize:15,cursor:"pointer",textDecoration:"none",display:"inline-flex",alignItems:"center"}}>Try AI Lab →</a>
        </div>
      </div>
      <div style={{padding:"48px"}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:20}}>
          {PRODUCTS.map(p=>(
            <div key={p.name} style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:12,padding:24,cursor:"pointer",transition:"border-color 0.2s",position:"relative"}}
              onMouseEnter={e=>(e.currentTarget.style.borderColor=s.blue)}
              onMouseLeave={e=>(e.currentTarget.style.borderColor=s.border)}>
              <div style={{position:"absolute",top:16,right:16}}>
                <span style={{padding:"2px 8px",background:p.badge==="NEW"?"rgba(38,166,154,0.2)":p.badge==="PRO"?"rgba(41,98,255,0.2)":"rgba(120,123,134,0.2)",borderRadius:4,fontSize:10,fontWeight:700,color:p.badge==="NEW"?s.green:p.badge==="PRO"?s.blue:s.muted}}>{p.badge}</span>
              </div>
              <div style={{fontSize:32,marginBottom:12}}>{p.icon}</div>
              <div style={{fontSize:16,fontWeight:700,color:s.white,marginBottom:8}}>{p.name}</div>
              <p style={{fontSize:13,color:s.muted,lineHeight:1.6,margin:0}}>{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}