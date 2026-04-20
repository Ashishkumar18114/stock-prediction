"use client";
import { useEffect, useState, useCallback } from "react";

const SYMBOLS = ["NIFTY50","SENSEX","RELIANCE","TCS","INFY","HDFC","WIPRO","ICICI"];
type PriceMap = Record<string, number>;
const INIT: PriceMap = { NIFTY50:22500,SENSEX:74000,RELIANCE:2850,TCS:3900,INFY:1750,HDFC:1680,WIPRO:480,ICICI:1120 };
const BARS = Array.from({length:60},(_,i)=>({ h:40+Math.abs(Math.sin(i*0.4))*180, up:Math.sin(i*0.7)>0, vol:10+Math.abs(Math.sin(i*0.5))*40 }));

const INDICES = [
  {name:"S&P 500",sym:"SPX",val:"7,126.05",cur:"USD",chg:"+1.20%",up:true},
  {name:"Nasdaq 100",sym:"NDX",val:"26,672.43",cur:"USD",chg:"+1.29%",up:true},
  {name:"Japan 225",sym:"NI225",val:"58,475.90",cur:"JPY",chg:"−1.75%",up:false},
  {name:"SSE Composite",sym:"000001",val:"4,051.43",cur:"CNY",chg:"−0.10%",up:false},
  {name:"FTSE 100",sym:"UKX",val:"10,667.63",cur:"GBP",chg:"+0.73%",up:true},
  {name:"DAX",sym:"DAX",val:"24,702.24",cur:"EUR",chg:"+2.27%",up:true},
  {name:"CAC 40",sym:"PX1",val:"8,425.13",cur:"EUR",chg:"+1.97%",up:true},
];

const GAINERS = [
  {sym:"EFOI",name:"Energy Focus, Inc.",price:"6.49",chg:"+210.53%"},
  {sym:"FRMM",name:"Forum Markets, Inc.",price:"4.29",chg:"+81.01%"},
  {sym:"BBGI",name:"Beasley Broadcast Group",price:"21.51",chg:"+53.64%"},
  {sym:"BZAI",name:"Blaize Holdings, Inc.",price:"2.52",chg:"+45.66%"},
  {sym:"CRML",name:"Critical Metals Corp.",price:"12.56",chg:"+35.49%"},
];

const LOSERS = [
  {sym:"LNZA",name:"LanzaTech Global",price:"22.57",chg:"−37.13%"},
  {sym:"JLHL",name:"Julong Holding Limited",price:"6.35",chg:"−34.67%"},
  {sym:"BMI",name:"Badger Meter, Inc.",price:"115.54",chg:"−24.13%"},
  {sym:"GLND",name:"Greenland Energy Co.",price:"6.10",chg:"−23.37%"},
  {sym:"SKYQ",name:"Sky Quarry Inc.",price:"8.01",chg:"−18.43%"},
];

const CRYPTO_GAINERS = [
  {sym:"BIANRENSHENGUSD",name:"Bi An Ren Sheng",price:"0.49631",chg:"+38.47%"},
  {sym:"RAVEDUSD",name:"RaveDAO",price:"23.637",chg:"+26.21%"},
  {sym:"SKYAI2USD",name:"SKYAI",price:"0.18763",chg:"+25.02%"},
  {sym:"MEMECOREUSD",name:"MemeCore",price:"4.4817",chg:"+19.88%"},
  {sym:"THETAUSD",name:"Theta Network",price:"0.24214",chg:"+19.45%"},
];

const CRYPTO_LOSERS = [
  {sym:"ORDIUSD",name:"ORDI",price:"5.6541",chg:"−22.10%"},
  {sym:"ENJUSD",name:"Enjin Coin",price:"0.057846",chg:"−15.01%"},
  {sym:"WLDWUSD",name:"Worldcoin",price:"0.27951",chg:"−11.40%"},
  {sym:"XPLUSD",name:"Plasma",price:"0.12273",chg:"−8.59%"},
  {sym:"IPUSD",name:"Story",price:"0.57636",chg:"−7.05%"},
];

const TRENDING = [
  {sym:"TSLA",name:"Tesla, Inc.",price:"400.62",chg:"+3.01%",up:true},
  {sym:"NVDA",name:"NVIDIA Corporation",price:"201.68",chg:"+1.68%",up:true},
  {sym:"AAPL",name:"Apple Inc.",price:"270.23",chg:"+2.59%",up:true},
  {sym:"META",name:"Meta Platforms",price:"688.55",chg:"+1.73%",up:true},
  {sym:"MSTR",name:"Strategy Inc",price:"166.52",chg:"+11.80%",up:true},
  {sym:"NFLX",name:"Netflix, Inc.",price:"97.31",chg:"−9.72%",up:false},
];

const NEWS = [
  {time:"2m ago",title:"Nifty50 hits fresh high amid FII buying spree",category:"Markets",sentiment:"Bullish"},
  {time:"8m ago",title:"RBI keeps repo rate unchanged at 6.5% for 7th time",category:"Economy",sentiment:"Neutral"},
  {time:"15m ago",title:"Reliance Industries Q4 profit surges 18% YoY",category:"Earnings",sentiment:"Bullish"},
  {time:"32m ago",title:"IT sector faces headwinds as US recession fears mount",category:"Technology",sentiment:"Bearish"},
  {time:"1h ago",title:"Gold hits all-time high at Rs 95,000 per 10g",category:"Commodities",sentiment:"Bullish"},
];

const s = {
  bg:"#131722", surface:"#1e222d", border:"#2a2e39",
  text:"#d1d4dc", muted:"#787b86", blue:"#2962ff",
  green:"#26a69a", red:"#ef5350", white:"#ffffff", orange:"#ff9800"
};

function Badge({chg,up}:{chg:string,up:boolean}) {
  return <span style={{padding:"3px 8px",background:up?"rgba(38,166,154,0.15)":"rgba(239,83,80,0.15)",borderRadius:4,fontSize:12,color:up?s.green:s.red,fontWeight:700}}>{chg}</span>;
}

function SectionCard({title,children,link}:{title:string,children:any,link?:string}) {
  return (
    <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20,marginBottom:20}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
        <h2 style={{fontSize:18,fontWeight:700,color:s.white,margin:0}}>{title}</h2>
        {link && <a href="#" style={{fontSize:13,color:s.blue,textDecoration:"none"}}>{link} →</a>}
      </div>
      {children}
    </div>
  );
}

export default function Dashboard() {
  const [prices,setPrices] = useState<PriceMap>(INIT);
  const [prev,setPrev] = useState<PriceMap>(INIT);
  const [connected,setConn] = useState(false);
  const [time,setTime] = useState("");
  const [mounted,setMounted] = useState(false);
  const [activeTab,setTab] = useState("Market summary");
  const [selectedSym,setSym] = useState("NIFTY50");
  const [qty,setQty] = useState("10");
  const [orderMsg,setMsg] = useState("");
  const [stockTab,setStockTab] = useState("Regular hours");
  const [priceSource,setSource] = useState("Simulated");
  const [searchQuery,setSearch] = useState("");
  const [showSearch,setShowSearch] = useState(false);
  const [watchlist,setWatchlist] = useState<string[]>(["RELIANCE","TCS","INFY","HDFC"]);
  const [alerts,setAlerts] = useState<{sym:string,price:number,type:string}[]>([]);
  const [showAlertModal,setShowAlertModal] = useState(false);
  const [alertPrice,setAlertPrice] = useState("");

  const fetchRealPrices = useCallback(async () => {
    try {
      const r = await fetch("http://localhost:8001/live-prices");
      const data = await r.json();
      if (data.prices && Object.keys(data.prices).length > 0) {
        setPrev(p=>({...p}));
        setPrices(data.prices);
        setTime(new Date().toLocaleTimeString());
        setConn(true);
        setSource("Yahoo Finance ✓");
      }
    } catch {
      // fallback to websocket
    }
  },[]);

  useEffect(()=>{
    setMounted(true);
    fetchRealPrices();
    const realInterval = setInterval(fetchRealPrices, 30000);
    const ws = new WebSocket("ws://localhost:5000");
    ws.onopen=()=>{ setConn(true); };
    ws.onclose=()=>setConn(false);
    ws.onmessage=(e)=>{
      const msg=JSON.parse(e.data);
      if(msg.type==="PRICE_UPDATE"){
        if(priceSource==="Simulated"){
          setPrev(p=>({...p}));
          setPrices(msg.data);
        }
        setTime(new Date(msg.timestamp).toLocaleTimeString());
        setConn(true);
      }
    };
    return ()=>{ ws.close(); clearInterval(realInterval); };
  },[]);

  const fmt=(n:number)=>n?n.toLocaleString("en-IN",{maximumFractionDigits:2}):"0";
  const tabs=["Market summary","US stocks","Crypto","Futures","Forex","Economy"];

  const placeOrder = async (type:"BUY"|"SELL") => {
    const price = prices[selectedSym]||0;
    try {
      const r = await fetch("http://localhost:5000/api/trades",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({symbol:selectedSym,type,quantity:Number(qty),price})});
      const d = await r.json();
      setMsg(d.success?`✓ ${type} saved: ${qty} x ${selectedSym} @ Rs ${price}`:"Error saving order");
    } catch { setMsg("Backend offline — start with npm run dev"); }
    setTimeout(()=>setMsg(""),5000);
  };

  const addToWatchlist = (sym:string) => {
    if(!watchlist.includes(sym)) setWatchlist(w=>[...w,sym]);
  };

  const removeFromWatchlist = (sym:string) => {
    setWatchlist(w=>w.filter(s=>s!==sym));
  };

  const addAlert = () => {
    if(!alertPrice) return;
    setAlerts(a=>[...a,{sym:selectedSym,price:Number(alertPrice),type:"ABOVE"}]);
    setAlertPrice("");
    setShowAlertModal(false);
    setMsg(`Alert set: ${selectedSym} above Rs ${alertPrice}`);
    setTimeout(()=>setMsg(""),3000);
  };

  const filteredSymbols = SYMBOLS.filter(s=>s.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <main style={{background:s.bg,minHeight:"100vh",color:s.text,fontFamily:"Trebuchet MS,sans-serif"}}>

      {/* Alert Modal */}
      {showAlertModal && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:12,padding:32,width:360}}>
            <div style={{fontSize:16,fontWeight:700,color:s.white,marginBottom:20}}>Set Price Alert — {selectedSym}</div>
            <div style={{fontSize:11,color:s.muted,marginBottom:6}}>ALERT WHEN PRICE GOES ABOVE</div>
            <input type="number" value={alertPrice} onChange={e=>setAlertPrice(e.target.value)} placeholder={`Current: Rs ${fmt(prices[selectedSym]||0)}`} style={{width:"100%",background:s.bg,border:`1px solid ${s.border}`,borderRadius:6,color:s.white,padding:"10px 12px",fontSize:14,marginBottom:16,boxSizing:"border-box"}}/>
            <div style={{display:"flex",gap:8}}>
              <button onClick={addAlert} style={{flex:1,padding:"10px 0",background:s.blue,border:"none",borderRadius:6,color:"#fff",fontSize:14,cursor:"pointer",fontWeight:700}}>Set Alert</button>
              <button onClick={()=>setShowAlertModal(false)} style={{flex:1,padding:"10px 0",background:"transparent",border:`1px solid ${s.border}`,borderRadius:6,color:s.muted,fontSize:14,cursor:"pointer"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav style={{background:s.surface,borderBottom:`1px solid ${s.border}`,padding:"0 24px",display:"flex",justifyContent:"space-between",alignItems:"center",height:52,position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:24}}>
          <a href="/" style={{display:"flex",alignItems:"center",gap:8,textDecoration:"none"}}>
            <div style={{width:28,height:28,background:s.blue,borderRadius:5,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:13,color:"#fff"}}>Q</div>
            <span style={{fontSize:15,fontWeight:800,color:s.white,letterSpacing:0.5}}>QUANTEX</span>
          </a>
          {[{n:"Products",h:"/products"},{n:"Community",h:"/community"},{n:"Markets",h:"/"},{n:"Brokers",h:"/"},{n:"More",h:"/"}].map(({n,h})=>(
            <a key={n} href={h} style={{fontSize:13,color:s.muted,cursor:"pointer",textDecoration:"none"}}>{n}</a>
          ))}
        </div>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          {/* Search */}
          <div style={{position:"relative"}}>
            <input
              value={searchQuery}
              onChange={e=>{setSearch(e.target.value);setShowSearch(true);}}
              onFocus={()=>setShowSearch(true)}
              onBlur={()=>setTimeout(()=>setShowSearch(false),200)}
              placeholder="Search symbol..."
              style={{background:s.bg,border:`1px solid ${s.border}`,borderRadius:20,color:s.text,padding:"6px 16px",fontSize:13,width:160,outline:"none"}}
            />
            {showSearch && searchQuery && (
              <div style={{position:"absolute",top:36,left:0,background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:8,zIndex:200,minWidth:200}}>
                {filteredSymbols.map(sym=>(
                  <div key={sym} onClick={()=>{setSym(sym);setSearch("");setShowSearch(false);}} style={{padding:"8px 12px",cursor:"pointer",borderRadius:4,color:s.text,fontSize:13}} onMouseEnter={e=>(e.currentTarget.style.background=s.bg)} onMouseLeave={e=>(e.currentTarget.style.background="transparent")}>
                    <span style={{fontWeight:700,color:s.white}}>{sym}</span>
                    <span style={{color:s.green,marginLeft:8}}>{fmt(prices[sym]||0)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {["Dashboard","Portfolio","Screener","AI Lab","Alerts"].map(n=>(
            <a key={n} href={n==="Dashboard"?"/":"/"+n.toLowerCase().replace(" ","-")} style={{fontSize:13,color:n==="Dashboard"?s.white:s.muted,textDecoration:"none"}}>{n}</a>
          ))}
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:connected?s.green:s.red,padding:"4px 10px",background:connected?"rgba(38,166,154,0.1)":"rgba(239,83,80,0.1)",borderRadius:20}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:connected?s.green:s.red}}/>
            {connected?"LIVE":"OFFLINE"} {time}
          </div>
          <a href="/auth" style={{padding:"6px 16px",background:s.blue,border:"none",borderRadius:20,color:"#fff",fontSize:13,cursor:"pointer",fontWeight:600,textDecoration:"none"}}>Get started</a>
        </div>
      </nav>

      {/* Data source banner */}
      <div style={{background:priceSource.includes("Yahoo")?"rgba(38,166,154,0.08)":"rgba(41,98,255,0.08)",borderBottom:`1px solid ${priceSource.includes("Yahoo")?s.green:s.border}`,padding:"4px 24px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <span style={{fontSize:11,color:priceSource.includes("Yahoo")?s.green:s.muted}}>
          {priceSource.includes("Yahoo")?"✓ Live data from Yahoo Finance — refreshes every 30s":"⚡ Simulated live data — start ML engine for real prices: uvicorn api.main:app --port 8001"}
        </span>
        <button onClick={fetchRealPrices} style={{background:"transparent",border:`1px solid ${s.border}`,borderRadius:4,color:s.muted,fontSize:11,padding:"2px 8px",cursor:"pointer"}}>↻ Refresh</button>
      </div>

      {/* Live ticker strip */}
      <div style={{background:"#0f1217",borderBottom:`1px solid ${s.border}`,padding:"6px 24px",display:"flex",gap:24,overflowX:"auto"}}>
        {SYMBOLS.map(sym=>{
          const price=prices[sym]||0, old=prev[sym]||price;
          const up=price>=old;
          return (
            <div key={sym} onClick={()=>setSym(sym)} style={{display:"flex",alignItems:"center",gap:8,flexShrink:0,cursor:"pointer",opacity:selectedSym===sym?1:0.7}}>
              <span style={{fontSize:12,color:s.muted}}>{sym}</span>
              <span style={{fontSize:13,fontWeight:700,color:up?s.green:s.red}}>{fmt(price)}</span>
              <span style={{fontSize:11,color:up?s.green:s.red}}>{up?"+":""}{old?((price-old)/old*100).toFixed(2):0}%</span>
            </div>
          );
        })}
      </div>

      {/* Section tabs */}
      <div style={{background:s.surface,borderBottom:`1px solid ${s.border}`,padding:"0 24px",display:"flex",gap:0}}>
        {tabs.map(t=>(
          <button key={t} onClick={()=>setTab(t)} style={{padding:"12px 18px",background:"transparent",border:"none",borderBottom:activeTab===t?`2px solid ${s.blue}`:"2px solid transparent",color:activeTab===t?s.white:s.muted,fontSize:13,cursor:"pointer",fontWeight:activeTab===t?600:400}}>{t}</button>
        ))}
      </div>

      <div style={{padding:"24px",maxWidth:1600,margin:"0 auto"}}>

        {/* Market summary */}
        {activeTab==="Market summary" && (
          <>
            <SectionCard title="Market summary ›">
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
                <div>
                  <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                    <div style={{width:40,height:40,background:"#ef5350",borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:13,color:"#fff"}}>500</div>
                    <div>
                      <div style={{fontSize:13,color:s.muted}}>S&P 500 <span style={{fontSize:11,color:s.muted}}>SPX</span></div>
                      <div style={{fontSize:28,fontWeight:800,color:s.white}}>7,126.05 <span style={{fontSize:13}}>USD</span> <span style={{fontSize:14,color:s.green}}>+1.20%</span></div>
                    </div>
                  </div>
                  {mounted && (
                    <div style={{height:140,display:"flex",alignItems:"flex-end",gap:1,background:"rgba(38,166,154,0.03)",borderRadius:4,padding:"8px 4px"}}>
                      {BARS.slice(0,40).map((b,i)=>(
                        <div key={i} style={{flex:1,height:b.h*0.6,background:`rgba(38,166,154,${0.3+i/80})`,borderRadius:1}}/>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <div style={{fontSize:14,fontWeight:700,color:s.white,marginBottom:12}}>Major indices</div>
                  {INDICES.slice(1).map(idx=>(
                    <div key={idx.sym} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${s.border}`}}>
                      <div>
                        <div style={{fontSize:13,color:s.white,fontWeight:600}}>{idx.name}</div>
                        <div style={{fontSize:11,color:s.muted}}>{idx.sym}</div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:13,color:s.white}}>{idx.val} <span style={{fontSize:11,color:s.muted}}>{idx.cur}</span></div>
                        <div style={{fontSize:12,color:idx.up?s.green:s.red}}>{idx.chg}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>

            {/* Commodities + Crypto + Yield */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:20,marginBottom:20}}>
              <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4}}>
                  <div style={{width:28,height:28,background:"rgba(41,98,255,0.2)",borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>₿</div>
                  <span style={{fontSize:13,color:s.muted}}>Crypto market cap <span style={{background:s.border,padding:"2px 6px",borderRadius:3,fontSize:11}}>TOTAL</span></span>
                </div>
                <div style={{fontSize:24,fontWeight:800,color:s.white}}>2.55 <span style={{fontSize:14}}>T USD</span></div>
                <div style={{fontSize:13,color:s.green}}>+5.53%</div>
                {mounted && <div style={{height:60,display:"flex",alignItems:"flex-end",gap:1,marginTop:12}}>{BARS.slice(0,30).map((b,i)=><div key={i} style={{flex:1,height:b.h*0.3,background:`rgba(38,166,154,${0.4+i/60})`,borderRadius:1}}/>)}</div>}
                <div style={{fontSize:11,color:s.muted,marginTop:8}}>1 month</div>
                <div style={{marginTop:12}}>
                  <div style={{fontSize:13,color:s.white,marginBottom:8}}>Bitcoin dominance</div>
                  <div style={{display:"flex",gap:16,fontSize:12,marginBottom:6}}>
                    <span style={{color:"#2962ff"}}>● Bitcoin 59.81%</span>
                    <span style={{color:"#26a69a"}}>● Ethereum 11.15%</span>
                    <span style={{color:"#ef5350"}}>● Others 29.04%</span>
                  </div>
                  <div style={{height:8,background:s.border,borderRadius:4,overflow:"hidden",display:"flex"}}>
                    <div style={{width:"59.81%",background:"#2962ff"}}/>
                    <div style={{width:"11.15%",background:"#26a69a"}}/>
                    <div style={{width:"29.04%",background:"#ef5350"}}/>
                  </div>
                </div>
              </div>

              <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20}}>
                <div style={{fontSize:13,color:s.muted,marginBottom:4}}>US Dollar index <span style={{background:s.border,padding:"2px 6px",borderRadius:3,fontSize:11}}>DXY</span></div>
                <div style={{fontSize:24,fontWeight:800,color:s.white}}>98.226 USD</div>
                <div style={{fontSize:13,color:s.red}}>−2.00%</div>
                {mounted && <div style={{height:60,display:"flex",alignItems:"flex-end",gap:1,marginTop:12}}>{BARS.slice(0,30).map((b,i)=><div key={i} style={{flex:1,height:b.h*0.3,background:`rgba(239,83,80,${0.4+i/60})`,borderRadius:1}}/>)}</div>}
                <div style={{fontSize:11,color:s.muted,marginTop:8}}>1 month</div>
                <div style={{marginTop:12}}>
                  {[{label:"Light crude oil",sym:"CL1!",val:"82.59 USD/bbl",chg:"−12.78%",up:false},{label:"Natural gas",sym:"NG1!",val:"2.674 USD/MMBTU",chg:"+1.02%",up:true},{label:"Gold",sym:"GC1!",val:"4,879.6 USD/oz",chg:"+1.48%",up:true}].map(c=>(
                    <div key={c.sym} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${s.border}`}}>
                      <div><div style={{fontSize:12,color:s.white}}>{c.label}</div><div style={{fontSize:10,color:s.muted}}>{c.sym}</div></div>
                      <div style={{textAlign:"right"}}><div style={{fontSize:12,color:s.text}}>{c.val}</div><div style={{fontSize:12,color:c.up?s.green:s.red}}>{c.chg}</div></div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20}}>
                <div style={{fontSize:13,color:s.muted,marginBottom:4}}>US 10-year yield</div>
                <div style={{fontSize:24,fontWeight:800,color:s.white}}>4.235%</div>
                <div style={{fontSize:13,color:s.red}}>−1.55%</div>
                {mounted && <div style={{height:60,display:"flex",alignItems:"flex-end",gap:1,marginTop:12}}>{BARS.slice(20,50).map((b,i)=><div key={i} style={{flex:1,height:b.h*0.3,background:`rgba(38,166,154,${0.3+i/60})`,borderRadius:1}}/>)}</div>}
                <div style={{fontSize:11,color:s.muted,marginTop:8,marginBottom:12}}>1 month</div>
                <div style={{fontSize:13,color:s.white,marginBottom:8}}>US annual inflation rate</div>
                <div style={{height:60,display:"flex",alignItems:"flex-end",gap:3}}>
                  {[2,2.5,3,3.5,3,2.5,3,3.2,3.5,3.8,4,3.9].map((v,i)=>(
                    <div key={i} style={{flex:1,height:v*12,background:"#2962ff",borderRadius:2,opacity:0.7+i/30}}/>
                  ))}
                </div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:s.muted,marginTop:4}}>
                  <span>Mar</span><span>Jun</span><span>Sep</span><span>2026</span>
                </div>
              </div>
            </div>

            {/* Live chart + watchlist + news */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 280px 280px",gap:20,marginBottom:20}}>
              <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                  <div>
                    <div style={{fontSize:11,color:s.muted}}>{selectedSym} • NSE • Indian Rupee • {priceSource}</div>
                    <div style={{fontSize:32,fontWeight:800,color:prices[selectedSym]>=(prev[selectedSym]||prices[selectedSym])?s.green:s.red}}>{fmt(prices[selectedSym]||0)}</div>
                  </div>
                  <div style={{display:"flex",gap:4,alignItems:"center"}}>
                    <button onClick={()=>setShowAlertModal(true)} style={{padding:"4px 10px",borderRadius:4,border:`1px solid ${s.border}`,background:"transparent",color:s.orange,cursor:"pointer",fontSize:11,marginRight:8}}>🔔 Alert</button>
                    <button onClick={()=>addToWatchlist(selectedSym)} style={{padding:"4px 10px",borderRadius:4,border:`1px solid ${s.border}`,background:"transparent",color:s.blue,cursor:"pointer",fontSize:11,marginRight:8}}>+ Watch</button>
                    {["1D","1W","1M","3M","1Y"].map(t=>(
                      <button key={t} style={{padding:"4px 10px",borderRadius:4,border:`1px solid ${s.border}`,background:t==="1D"?s.blue:"transparent",color:t==="1D"?"#fff":s.muted,cursor:"pointer",fontSize:11}}>{t}</button>
                    ))}
                  </div>
                </div>
                {mounted && <>
                  <div style={{height:200,display:"flex",alignItems:"flex-end",gap:2}}>
                    {BARS.map((b,i)=><div key={i} style={{flex:1,height:b.h,background:b.up?"rgba(38,166,154,0.5)":"rgba(239,83,80,0.5)",border:`1px solid ${b.up?s.green:s.red}`,borderRadius:1}}/>)}
                  </div>
                  <div style={{height:40,display:"flex",alignItems:"flex-end",gap:2,marginTop:6,borderTop:`1px solid ${s.border}`,paddingTop:4}}>
                    {BARS.map((b,i)=><div key={i} style={{flex:1,height:b.vol,background:"rgba(41,98,255,0.4)",borderRadius:1}}/>)}
                  </div>
                  <div style={{fontSize:10,color:s.muted,marginTop:2}}>Volume</div>
                </>}
                <div style={{display:"flex",gap:20,marginTop:12,padding:"12px 0",borderTop:`1px solid ${s.border}`}}>
                  {[["Open","22,400"],["High","22,950"],["Low","22,380"],["Volume","1.2B"]].map(([l,v])=>(
                    <div key={l}><div style={{fontSize:10,color:s.muted}}>{l}</div><div style={{fontSize:13,color:s.white,fontWeight:600}}>{v}</div></div>
                  ))}
                </div>
              </div>

              {/* Watchlist */}
              <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:16}}>
                <div style={{fontSize:12,color:s.muted,fontWeight:700,marginBottom:12,letterSpacing:1}}>MY WATCHLIST</div>
                {watchlist.map(sym=>{
                  const price=prices[sym]||0, old=prev[sym]||price, up=price>=old;
                  return (
                    <div key={sym} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${s.border}`,cursor:"pointer"}} onClick={()=>setSym(sym)}>
                      <div>
                        <div style={{fontSize:12,color:sym===selectedSym?s.blue:s.white,fontWeight:600}}>{sym}</div>
                        <button onClick={e=>{e.stopPropagation();removeFromWatchlist(sym);}} style={{background:"transparent",border:"none",color:s.muted,fontSize:10,cursor:"pointer",padding:0}}>remove</button>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:12,color:up?s.green:s.red,fontWeight:700}}>{fmt(price)}</div>
                        <div style={{fontSize:10,color:up?s.green:s.red}}>{up?"+":""}{old?((price-old)/old*100).toFixed(2):0}%</div>
                      </div>
                    </div>
                  );
                })}
                <div style={{marginTop:12,fontSize:11,color:s.muted}}>Click any ticker to add →</div>
                {alerts.length > 0 && (
                  <div style={{marginTop:12,padding:8,background:s.bg,borderRadius:6}}>
                    <div style={{fontSize:11,color:s.orange,marginBottom:4}}>🔔 ALERTS ({alerts.length})</div>
                    {alerts.map((a,i)=>(
                      <div key={i} style={{fontSize:11,color:s.text}}>{a.sym} above Rs {a.price}</div>
                    ))}
                  </div>
                )}
              </div>

              {/* Live News */}
              <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:16}}>
                <div style={{fontSize:12,color:s.muted,fontWeight:700,marginBottom:12,letterSpacing:1}}>LATEST NEWS</div>
                {NEWS.map((n,i)=>(
                  <div key={i} style={{padding:"10px 0",borderBottom:`1px solid ${s.border}`,cursor:"pointer"}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                      <span style={{fontSize:10,color:s.muted}}>{n.time}</span>
                      <span style={{fontSize:10,padding:"1px 6px",borderRadius:3,background:n.sentiment==="Bullish"?"rgba(38,166,154,0.15)":n.sentiment==="Bearish"?"rgba(239,83,80,0.15)":"rgba(255,152,0,0.15)",color:n.sentiment==="Bullish"?s.green:n.sentiment==="Bearish"?s.red:s.orange}}>{n.sentiment}</span>
                    </div>
                    <div style={{fontSize:12,color:s.text,lineHeight:1.4}}>{n.title}</div>
                    <div style={{fontSize:10,color:s.blue,marginTop:4}}>{n.category}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* US Stocks tab */}
        {activeTab==="US stocks" && (
          <>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
              <h2 style={{fontSize:22,fontWeight:800,color:s.white,margin:0}}>US stocks</h2>
              <div style={{display:"flex",gap:4}}>
                {["Regular hours","Pre-market","After-hours"].map(t=>(
                  <button key={t} onClick={()=>setStockTab(t)} style={{padding:"6px 14px",borderRadius:20,border:`1px solid ${s.border}`,background:stockTab===t?s.white:"transparent",color:stockTab===t?"#000":s.muted,fontSize:12,cursor:"pointer",fontWeight:stockTab===t?700:400}}>{t}</button>
                ))}
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
              <SectionCard title="Stock gainers ›">
                {GAINERS.map((s2,i)=>(
                  <div key={s2.sym} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<GAINERS.length-1?`1px solid ${s.border}`:"none"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:32,height:32,background:`hsl(${i*60},60%,35%)`,borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff"}}>{s2.sym.slice(0,2)}</div>
                      <div><div style={{fontSize:13,color:s.white,fontWeight:600}}>{s2.name}</div><div style={{fontSize:11,color:s.muted}}>{s2.sym}</div></div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:13,color:s.text}}>{s2.price} USD</div>
                      <Badge chg={s2.chg} up={true}/>
                    </div>
                  </div>
                ))}
              </SectionCard>
              <SectionCard title="Stock losers ›">
                {LOSERS.map((s2,i)=>(
                  <div key={s2.sym} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<LOSERS.length-1?`1px solid ${s.border}`:"none"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:32,height:32,background:`hsl(${i*40+200},50%,30%)`,borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff"}}>{s2.sym.slice(0,2)}</div>
                      <div><div style={{fontSize:13,color:s.white,fontWeight:600}}>{s2.name}</div><div style={{fontSize:11,color:s.muted}}>{s2.sym}</div></div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:13,color:s.text}}>{s2.price} USD</div>
                      <Badge chg={s2.chg} up={false}/>
                    </div>
                  </div>
                ))}
              </SectionCard>
            </div>
            <SectionCard title="Community trends ›">
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
                {TRENDING.map(t=>(
                  <div key={t.sym} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 12px",background:s.bg,borderRadius:6,border:`1px solid ${s.border}`}}>
                    <div><div style={{fontSize:13,color:s.white,fontWeight:600}}>{t.sym}</div><div style={{fontSize:11,color:s.muted}}>{t.name}</div></div>
                    <div style={{textAlign:"right"}}><div style={{fontSize:13,color:s.text}}>{t.price} USD</div><Badge chg={t.chg} up={t.up}/></div>
                  </div>
                ))}
              </div>
            </SectionCard>
          </>
        )}

        {/* Crypto tab */}
        {activeTab==="Crypto" && (
          <>
            <h2 style={{fontSize:22,fontWeight:800,color:s.white,marginBottom:20}}>Crypto</h2>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
              <SectionCard title="Crypto gainers ›">
                {CRYPTO_GAINERS.map((c,i)=>(
                  <div key={c.sym} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<CRYPTO_GAINERS.length-1?`1px solid ${s.border}`:"none"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:32,height:32,background:`hsl(${i*50},60%,35%)`,borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff"}}>{c.name.slice(0,2)}</div>
                      <div><div style={{fontSize:13,color:s.white,fontWeight:600}}>{c.name}</div><div style={{fontSize:11,color:s.muted}}>{c.sym}</div></div>
                    </div>
                    <div style={{textAlign:"right"}}><div style={{fontSize:13,color:s.text}}>{c.price} USD</div><Badge chg={c.chg} up={true}/></div>
                  </div>
                ))}
              </SectionCard>
              <SectionCard title="Crypto losers ›">
                {CRYPTO_LOSERS.map((c,i)=>(
                  <div key={c.sym} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:i<CRYPTO_LOSERS.length-1?`1px solid ${s.border}`:"none"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:32,height:32,background:`hsl(${i*40+180},50%,30%)`,borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff"}}>{c.name.slice(0,2)}</div>
                      <div><div style={{fontSize:13,color:s.white,fontWeight:600}}>{c.name}</div><div style={{fontSize:11,color:s.muted}}>{c.sym}</div></div>
                    </div>
                    <div style={{textAlign:"right"}}><div style={{fontSize:13,color:s.text}}>{c.price} USD</div><Badge chg={c.chg} up={false}/></div>
                  </div>
                ))}
              </SectionCard>
            </div>
          </>
        )}

        {/* Futures tab */}
        {activeTab==="Futures" && (
          <div>
            <h2 style={{fontSize:22,fontWeight:800,color:s.white,marginBottom:20}}>Futures & Commodities</h2>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
              {[
                {name:"Light Crude Oil",sym:"CL1!",price:"82.59",chg:"−12.78%",up:false,unit:"USD/barrel"},
                {name:"Natural Gas",sym:"NG1!",price:"2.674",chg:"+1.02%",up:true,unit:"USD/MMBTU"},
                {name:"Gold",sym:"GC1!",price:"4,879.6",chg:"+1.48%",up:true,unit:"USD/troy oz"},
                {name:"Silver",sym:"SI1!",price:"81.840",chg:"+3.98%",up:true,unit:"USD/troy oz"},
                {name:"Copper",sym:"HG1!",price:"6.1145",chg:"+0.63%",up:true,unit:"USD/lb"},
                {name:"Brent Crude",sym:"BRN1!",price:"90.38",chg:"−9.07%",up:false,unit:"USD/barrel"},
              ].map(f=>(
                <div key={f.sym} style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20}}>
                  <div style={{fontSize:11,color:s.muted,marginBottom:4}}>{f.sym}</div>
                  <div style={{fontSize:16,fontWeight:700,color:s.white,marginBottom:4}}>{f.name}</div>
                  <div style={{fontSize:24,fontWeight:800,color:f.up?s.green:s.red}}>{f.price}</div>
                  <div style={{fontSize:12,color:s.muted,marginBottom:8}}>{f.unit}</div>
                  <Badge chg={f.chg} up={f.up}/>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Forex tab */}
        {activeTab==="Forex" && (
          <div>
            <h2 style={{fontSize:22,fontWeight:800,color:s.white,marginBottom:20}}>Forex & Currencies</h2>
            <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16}}>
              {[
                {pair:"EUR/USD",val:"1.1791",chg:"−0.14%",up:false},
                {pair:"GBP/USD",val:"1.3516",chg:"−0.05%",up:false},
                {pair:"USD/JPY",val:"142.35",chg:"+0.30%",up:true},
                {pair:"USD/INR",val:"83.42",chg:"+0.12%",up:true},
                {pair:"AUD/USD",val:"0.6412",chg:"+0.11%",up:true},
                {pair:"USD/CAD",val:"1.3821",chg:"−0.11%",up:false},
                {pair:"USD/CHF",val:"0.8823",chg:"+0.16%",up:true},
                {pair:"NZD/USD",val:"0.5921",chg:"−0.12%",up:false},
              ].map(f=>(
                <div key={f.pair} style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20}}>
                  <div style={{fontSize:16,fontWeight:700,color:s.white,marginBottom:8}}>{f.pair}</div>
                  <div style={{fontSize:24,fontWeight:800,color:f.up?s.green:s.red}}>{f.val}</div>
                  <Badge chg={f.chg} up={f.up}/>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Economy tab */}
        {activeTab==="Economy" && (
          <div>
            <h2 style={{fontSize:22,fontWeight:800,color:s.white,marginBottom:20}}>Economic Indicators</h2>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
              <SectionCard title="US Economic Calendar">
                {[
                  {event:"Fed Interest Rate Decision",date:"Apr 29, 2026",actual:"3.75%",forecast:"3.75%",prev:"4.00%",impact:"High"},
                  {event:"US CPI Inflation YoY",date:"Apr 22, 2026",actual:"3.2%",forecast:"3.1%",prev:"3.5%",impact:"High"},
                  {event:"US GDP Growth Rate",date:"Apr 25, 2026",actual:"2.1%",forecast:"2.0%",prev:"1.8%",impact:"High"},
                  {event:"Nonfarm Payrolls",date:"May 2, 2026",actual:"—",forecast:"180K",prev:"175K",impact:"High"},
                ].map((e,i)=>(
                  <div key={i} style={{padding:"12px 0",borderBottom:`1px solid ${s.border}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                      <div style={{fontSize:13,color:s.white,fontWeight:600}}>{e.event}</div>
                      <span style={{fontSize:11,padding:"2px 6px",background:"rgba(239,83,80,0.15)",borderRadius:3,color:s.red}}>{e.impact}</span>
                    </div>
                    <div style={{fontSize:11,color:s.muted,marginBottom:6}}>{e.date}</div>
                    <div style={{display:"flex",gap:16,fontSize:12}}>
                      <span style={{color:s.green}}>Actual: {e.actual}</span>
                      <span style={{color:s.muted}}>Forecast: {e.forecast}</span>
                      <span style={{color:s.muted}}>Prev: {e.prev}</span>
                    </div>
                  </div>
                ))}
              </SectionCard>
              <SectionCard title="India Economic Indicators">
                {[
                  {event:"RBI Repo Rate",date:"Apr 18, 2026",actual:"6.50%",forecast:"6.50%",prev:"6.75%",impact:"High"},
                  {event:"India GDP Growth",date:"Mar 31, 2026",actual:"7.2%",forecast:"7.0%",prev:"6.8%",impact:"High"},
                  {event:"India CPI Inflation",date:"Apr 15, 2026",actual:"4.85%",forecast:"4.90%",prev:"5.09%",impact:"Medium"},
                  {event:"India Trade Balance",date:"Apr 17, 2026",actual:"−$14.1B",forecast:"−$15B",prev:"−$16.1B",impact:"Medium"},
                ].map((e,i)=>(
                  <div key={i} style={{padding:"12px 0",borderBottom:`1px solid ${s.border}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                      <div style={{fontSize:13,color:s.white,fontWeight:600}}>{e.event}</div>
                      <span style={{fontSize:11,padding:"2px 6px",background:e.impact==="High"?"rgba(239,83,80,0.15)":"rgba(255,152,0,0.15)",borderRadius:3,color:e.impact==="High"?s.red:s.orange}}>{e.impact}</span>
                    </div>
                    <div style={{fontSize:11,color:s.muted,marginBottom:6}}>{e.date}</div>
                    <div style={{display:"flex",gap:16,fontSize:12}}>
                      <span style={{color:s.green}}>Actual: {e.actual}</span>
                      <span style={{color:s.muted}}>Forecast: {e.forecast}</span>
                      <span style={{color:s.muted}}>Prev: {e.prev}</span>
                    </div>
                  </div>
                ))}
              </SectionCard>
            </div>
          </div>
        )}

        {/* Order panel */}
        <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20,marginTop:20}}>
          <div style={{fontSize:12,color:s.muted,fontWeight:700,marginBottom:16,letterSpacing:1}}>PLACE ORDER — {priceSource}</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr auto",gap:12,alignItems:"flex-end"}}>
            <div>
              <div style={{fontSize:11,color:s.muted,marginBottom:6}}>SYMBOL</div>
              <select value={selectedSym} onChange={e=>setSym(e.target.value)} style={{width:"100%",background:s.bg,border:`1px solid ${s.border}`,borderRadius:6,color:s.text,padding:"8px 10px",fontSize:13}}>
                {SYMBOLS.map(sym=><option key={sym}>{sym}</option>)}
              </select>
            </div>
            <div>
              <div style={{fontSize:11,color:s.muted,marginBottom:6}}>QTY</div>
              <input type="number" value={qty} onChange={e=>setQty(e.target.value)} style={{width:"100%",background:s.bg,border:`1px solid ${s.border}`,borderRadius:6,color:s.text,padding:"8px 10px",fontSize:13}}/>
            </div>
            <div>
              <div style={{fontSize:11,color:s.muted,marginBottom:6}}>LIVE PRICE (Rs)</div>
              <input readOnly value={fmt(prices[selectedSym]||0)} style={{width:"100%",background:s.bg,border:`1px solid ${s.border}`,borderRadius:6,color:s.blue,padding:"8px 10px",fontSize:13}}/>
            </div>
            <div>
              <div style={{fontSize:11,color:s.muted,marginBottom:6}}>TOTAL (Rs)</div>
              <input readOnly value={fmt((prices[selectedSym]||0)*Number(qty))} style={{width:"100%",background:s.bg,border:`1px solid ${s.border}`,borderRadius:6,color:s.text,padding:"8px 10px",fontSize:13}}/>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={()=>placeOrder("BUY")} style={{padding:"8px 24px",background:s.green,border:"none",borderRadius:6,color:"#fff",fontWeight:700,cursor:"pointer",fontSize:14}}>BUY</button>
              <button onClick={()=>placeOrder("SELL")} style={{padding:"8px 24px",background:s.red,border:"none",borderRadius:6,color:"#fff",fontWeight:700,cursor:"pointer",fontSize:14}}>SELL</button>
            </div>
          </div>
          {orderMsg && <div style={{marginTop:12,padding:"10px 16px",background:orderMsg.includes("BUY")?"rgba(38,166,154,0.1)":orderMsg.includes("Alert")?"rgba(255,152,0,0.1)":"rgba(239,83,80,0.1)",border:`1px solid ${orderMsg.includes("BUY")||orderMsg.includes("Alert")?orderMsg.includes("Alert")?s.orange:s.green:s.red}`,borderRadius:6,color:orderMsg.includes("BUY")||orderMsg.includes("Alert")?orderMsg.includes("Alert")?s.orange:s.green:s.red,fontSize:13}}>{orderMsg}</div>}
        </div>

      </div>
    </main>
  );
}