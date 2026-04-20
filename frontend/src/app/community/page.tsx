"use client";
import { useState } from "react";
const s = { bg:"#131722", surface:"#1e222d", border:"#2a2e39", text:"#d1d4dc", muted:"#787b86", blue:"#2962ff", green:"#26a69a", red:"#ef5350", white:"#ffffff", orange:"#ff9800" };
const IDEAS = [
  { author:"TradingShot", avatar:"T", time:"2h ago", symbol:"NIFTY50", title:"Nifty50 at key resistance — breakout or rejection?", desc:"The index is testing the 24,400 level which has acted as strong resistance. RSI at 68 suggests overbought conditions. Watch for a pullback to 23,800 before the next leg up.", likes:47, comments:12, sentiment:"Bullish", change:"+1.2%", up:true },
  { author:"AlphaTrader", avatar:"A", time:"4h ago", symbol:"RELIANCE", title:"Reliance Industries — Cup & Handle formation complete", desc:"Classic cup and handle pattern on the weekly chart. Volume confirming the breakout. Target: Rs 3,200. Stop loss: Rs 2,780.", likes:83, comments:24, sentiment:"Bullish", change:"+0.5%", up:true },
  { author:"BearishBull", avatar:"B", time:"6h ago", symbol:"TCS", title:"TCS facing headwinds — earnings miss expected", desc:"Weak deal wins in Q3 and margin pressure from salary hikes. Technical picture shows double top at Rs 4,000. Bearish below Rs 3,800.", likes:31, comments:18, sentiment:"Bearish", change:"-1.6%", up:false },
  { author:"CryptoKing", avatar:"C", time:"8h ago", symbol:"BTC", title:"Bitcoin consolidating before major move", desc:"BTC forming a symmetrical triangle on the 4H chart. Volume declining. Expect breakout above $78,000 or breakdown below $72,000. Risk/reward favors bulls.", likes:124, comments:56, sentiment:"Neutral", change:"-0.9%", up:false },
  { author:"GoldHand", avatar:"G", time:"12h ago", symbol:"INFY", title:"Infosys — Strong buy after recent correction", desc:"After a 12% correction, INFY is trading at attractive valuations. P/E at 22x vs historical average of 28x. AI deals pipeline growing.", likes:62, comments:21, sentiment:"Bullish", change:"-0.2%", up:false },
  { author:"WaveRider", avatar:"W", time:"1d ago", symbol:"HDFC", title:"HDFC Bank — Golden cross forming on daily chart", desc:"50-day MA crossing above 200-day MA for the first time in 8 months. Credit growth at 15% YoY. Target Rs 1,900 by Q2 2026.", likes:95, comments:33, sentiment:"Bullish", change:"+0.8%", up:true },
];
const sentColor = (s2:string) => s2==="Bullish" ? "#26a69a" : s2==="Bearish" ? "#ef5350" : "#ff9800";
const COLORS = ["#2962ff","#26a69a","#ef5350","#ff9800","#9c27b0","#00bcd4"];

export default function Community() {
  const [filter, setFilter] = useState("All");
  const [liked, setLiked] = useState<number[]>([]);
  const [newIdea, setNewIdea] = useState(false);
  const [postTitle, setPostTitle] = useState("");
  const [postDesc, setPostDesc] = useState("");
  const [postSym, setPostSym] = useState("NIFTY50");
  const [ideas, setIdeas] = useState(IDEAS);
  const filtered = filter==="All" ? ideas : ideas.filter(i=>i.sentiment===filter);

  const submitIdea = () => {
    if(!postTitle) return;
    setIdeas(prev=>[{author:"You",avatar:"Y",time:"just now",symbol:postSym,title:postTitle,desc:postDesc,likes:0,comments:0,sentiment:"Neutral",change:"0%",up:true},...prev]);
    setNewIdea(false); setPostTitle(""); setPostDesc("");
  };

  return (
    <main style={{background:s.bg,minHeight:"100vh",color:s.text,fontFamily:"Trebuchet MS,sans-serif"}}>
      {newIdea && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:12,padding:32,width:500}}>
            <div style={{fontSize:18,fontWeight:700,color:s.white,marginBottom:20}}>Post a Trade Idea</div>
            <div style={{marginBottom:12}}>
              <div style={{fontSize:11,color:s.muted,marginBottom:6}}>SYMBOL</div>
              <select value={postSym} onChange={e=>setPostSym(e.target.value)} style={{width:"100%",background:s.bg,border:`1px solid ${s.border}`,borderRadius:6,color:s.white,padding:"8px 10px",fontSize:13}}>
                {["NIFTY50","SENSEX","RELIANCE","TCS","INFY","HDFC","WIPRO","ICICI","BTC","ETH"].map(sym=><option key={sym}>{sym}</option>)}
              </select>
            </div>
            <div style={{marginBottom:12}}>
              <div style={{fontSize:11,color:s.muted,marginBottom:6}}>TITLE</div>
              <input value={postTitle} onChange={e=>setPostTitle(e.target.value)} placeholder="e.g. NIFTY50 breakout incoming..." style={{width:"100%",background:s.bg,border:`1px solid ${s.border}`,borderRadius:6,color:s.white,padding:"8px 10px",fontSize:13,boxSizing:"border-box"}}/>
            </div>
            <div style={{marginBottom:20}}>
              <div style={{fontSize:11,color:s.muted,marginBottom:6}}>ANALYSIS</div>
              <textarea value={postDesc} onChange={e=>setPostDesc(e.target.value)} placeholder="Describe your trade idea, entry/exit levels, technical setup..." rows={4} style={{width:"100%",background:s.bg,border:`1px solid ${s.border}`,borderRadius:6,color:s.white,padding:"8px 10px",fontSize:13,resize:"vertical",boxSizing:"border-box"}}/>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button onClick={submitIdea} style={{flex:1,padding:"10px 0",background:s.blue,border:"none",borderRadius:6,color:"#fff",fontSize:14,cursor:"pointer",fontWeight:700}}>Post Idea</button>
              <button onClick={()=>setNewIdea(false)} style={{flex:1,padding:"10px 0",background:"transparent",border:`1px solid ${s.border}`,borderRadius:6,color:s.muted,fontSize:14,cursor:"pointer"}}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      <nav style={{background:s.surface,borderBottom:`1px solid ${s.border}`,padding:"0 24px",display:"flex",justifyContent:"space-between",alignItems:"center",height:52,position:"sticky",top:0,zIndex:100}}>
        <div style={{display:"flex",alignItems:"center",gap:24}}>
          <a href="/" style={{display:"flex",alignItems:"center",gap:8,textDecoration:"none"}}>
            <div style={{width:28,height:28,background:s.blue,borderRadius:5,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:13,color:"#fff"}}>Q</div>
            <span style={{fontSize:15,fontWeight:800,color:s.white}}>QUANTEX</span>
          </a>
          {[{n:"Products",h:"/products"},{n:"Community",h:"/community"},{n:"Markets",h:"/"},{n:"Brokers",h:"/"},{n:"More",h:"/"}].map(({n,h})=>(
            <a key={n} href={h} style={{fontSize:13,color:n==="Community"?s.white:s.muted,textDecoration:"none",fontWeight:n==="Community"?600:400}}>{n}</a>
          ))}
        </div>
        <div style={{display:"flex",gap:16,alignItems:"center"}}>
          {["Dashboard","Portfolio","Screener","AI Lab","Alerts"].map(n=>(
            <a key={n} href={n==="Dashboard"?"/":"/"+n.toLowerCase().replace(" ","-")} style={{fontSize:13,color:s.muted,textDecoration:"none"}}>{n}</a>
          ))}
          <a href="/auth" style={{padding:"6px 16px",background:s.blue,borderRadius:20,color:"#fff",fontSize:13,textDecoration:"none",fontWeight:600}}>Get started</a>
        </div>
      </nav>
      <div style={{padding:"32px 48px"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
          <h1 style={{fontSize:28,fontWeight:800,color:s.white,margin:0}}>Community Ideas</h1>
          <button onClick={()=>setNewIdea(true)} style={{padding:"10px 24px",background:s.blue,border:"none",borderRadius:6,color:"#fff",fontSize:13,cursor:"pointer",fontWeight:700}}>+ Post Idea</button>
        </div>
        <p style={{fontSize:14,color:s.muted,margin:"0 0 24px"}}>Trade ideas and analysis from our community of 100M+ traders</p>
        <div style={{display:"flex",gap:8,marginBottom:24}}>
          {["All","Bullish","Bearish","Neutral"].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} style={{padding:"6px 16px",borderRadius:20,border:`1px solid ${filter===f?s.blue:s.border}`,background:filter===f?"rgba(41,98,255,0.15)":"transparent",color:filter===f?s.blue:s.muted,fontSize:13,cursor:"pointer",fontWeight:filter===f?700:400}}>{f}</button>
          ))}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:20}}>
          <div>
            {filtered.map((idea,i)=>(
              <div key={i} style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20,marginBottom:16}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:36,height:36,background:COLORS[i%6],borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,color:"#fff",fontSize:14}}>{idea.avatar}</div>
                    <div>
                      <div style={{fontSize:13,color:s.white,fontWeight:600}}>{idea.author}</div>
                      <div style={{fontSize:11,color:s.muted}}>{idea.time}</div>
                    </div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <span style={{padding:"3px 10px",background:`rgba(${idea.sentiment==="Bullish"?"38,166,154":idea.sentiment==="Bearish"?"239,83,80":"255,152,0"},0.15)`,borderRadius:4,fontSize:11,fontWeight:700,color:sentColor(idea.sentiment)}}>{idea.sentiment}</span>
                    <span style={{padding:"3px 10px",background:s.bg,borderRadius:4,fontSize:12,fontWeight:700,color:idea.up?s.green:s.red}}>{idea.symbol} {idea.change}</span>
                  </div>
                </div>
                <div style={{fontSize:16,fontWeight:700,color:s.white,marginBottom:8}}>{idea.title}</div>
                <div style={{fontSize:13,color:s.muted,lineHeight:1.6,marginBottom:16}}>{idea.desc}</div>
                <div style={{display:"flex",gap:16,alignItems:"center"}}>
                  <button onClick={()=>setLiked(l=>l.includes(i)?l.filter(x=>x!==i):[...l,i])} style={{display:"flex",alignItems:"center",gap:6,background:"transparent",border:"none",color:liked.includes(i)?s.green:s.muted,cursor:"pointer",fontSize:13,padding:0}}>
                    {liked.includes(i)?"♥":"♡"} {idea.likes+(liked.includes(i)?1:0)}
                  </button>
                  <span style={{fontSize:13,color:s.muted,cursor:"pointer"}}>💬 {idea.comments}</span>
                  <span style={{fontSize:13,color:s.muted,cursor:"pointer"}}>↗ Share</span>
                </div>
              </div>
            ))}
          </div>
          <div>
            <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20,marginBottom:16}}>
              <div style={{fontSize:14,fontWeight:700,color:s.white,marginBottom:16}}>Top Contributors</div>
              {["TradingShot","AlphaTrader","CryptoKing","GoldHand","WaveRider"].map((name,i)=>(
                <div key={name} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:`1px solid ${s.border}`}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:28,height:28,background:COLORS[i%6],borderRadius:50,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"#fff"}}>{name[0]}</div>
                    <span style={{fontSize:13,color:s.text}}>{name}</span>
                  </div>
                  <span style={{fontSize:11,color:s.muted}}>{[324,218,195,167,143][i]} ideas</span>
                </div>
              ))}
            </div>
            <div style={{background:s.surface,border:`1px solid ${s.border}`,borderRadius:8,padding:20}}>
              <div style={{fontSize:14,fontWeight:700,color:s.white,marginBottom:16}}>Trending Symbols</div>
              {[["NIFTY50","+1.2%",true],["BTC","-0.9%",false],["RELIANCE","+0.5%",true],["TSLA","+3.0%",true],["GOLD","+1.5%",true]].map(([sym,chg,up])=>(
                <div key={sym as string} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${s.border}`}}>
                  <span style={{fontSize:13,color:s.white,fontWeight:600}}>{sym}</span>
                  <span style={{fontSize:13,color:(up as boolean)?s.green:s.red,fontWeight:700}}>{chg}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}