import React, { useMemo, useState, useEffect, useRef } from "react";
/* helper: stable seeded percentage from id */
function seededRange(id, min=0, max=10){
  let h = 0;
  for (let i=0;i<id.length;i++){ h = (h*31 + id.charCodeAt(i)) >>> 0; }
  const r = (h % 1000) / 1000;
  const v = min + r * (max - min);
  return Number(v.toFixed(1));
}
/* Helpers */
const CHF=v=>`CHF ${Number(v).toLocaleString("de-CH",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const Risk=({l})=>{const m={Low:"bg-emerald-50 text-emerald-700 border-emerald-200",Medium:"bg-amber-50 text-amber-700 border-amber-200",High:"bg-rose-50 text-rose-700 border-rose-200"};return <span className={`px-2 py-0.5 rounded-full text-xs border ${m[l]||m.Medium}`}>{l} risk</span>};
const Badge=({c})=><span className="px-2 py-0.5 rounded-full bg-slate-100 text-xs">{c}</span>;
const Spark=({v=[100,101,103,102,105,109,108,112],w=160,h=42})=>{const M=Math.max(...v),m=Math.min(...v),d=v.map((x,i)=>`${i===0?"M":"L"}${i/(v.length-1)*w},${h-((x-m)/(M-m||1))*h}`).join(" ");return <svg width={w} height={h} className="text-pf-ink/70"><path d={d} fill="none" stroke="currentColor" strokeWidth="2"/></svg>};
const Icon={
  renewables:()=>(<svg viewBox="0 0 120 80" className="h-14 w-20">
    <rect x="0" y="0" width="120" height="80" rx="12" fill="#E8FFE4"/>
    <g stroke="#16A34A" fill="none">
      <line x1="18" y1="30" x2="18" y2="60" strokeWidth="3"/>
      <circle cx="18" cy="26" r="6" fill="#A7F3D0" stroke="none"/>
      <line x1="18" y1="26" x2="40" y2="18" strokeWidth="3"/>
      <line x1="18" y1="26" x2="36" y2="34" strokeWidth="3"/>
      <line x1="18" y1="26" x2="8" y2="42" strokeWidth="3"/>
    </g>
    <rect x="60" y="42" width="40" height="24" fill="#86EFAC" rx="3"/>
    <line x1="62" y1="48" x2="98" y2="48" stroke="#065F46"/>
    <line x1="62" y1="54" x2="98" y2="54" stroke="#065F46"/>
    <line x1="62" y1="60" x2="98" y2="60" stroke="#065F46"/>
  </svg>),
  equities:()=>(<svg viewBox="0 0 64 64" className="h-10 w-10"><rect x="4" y="4" width="56" height="56" rx="12" fill="#DBEAFE" stroke="#3B82F6"/><path d="M16 44l8-10 8 6 10-16 6 8" stroke="#1D4ED8" strokeWidth="3" fill="none"/></svg>),
  credit:()=>(<svg viewBox="0 0 64 64" className="h-10 w-10"><rect x="8" y="12" width="48" height="36" rx="6" fill="#F3E8FF" stroke="#8B5CF6"/><rect x="12" y="20" width="40" height="8" rx="3" fill="#DDD6FE"/><circle cx="20" cy="40" r="4" fill="#8B5CF6"/><circle cx="32" cy="40" r="4" fill="#8B5CF6"/><circle cx="44" cy="40" r="4" fill="#8B5CF6"/></svg>),
  ops:()=>(<svg viewBox="0 0 64 64" className="h-10 w-10"><rect x="6" y="10" width="52" height="44" rx="8" fill="#CFFAFE" stroke="#06B6D4"/><path d="M16 40h8M28 40h20M16 28h20" stroke="#0891B2" strokeWidth="3"/><circle cx="46" cy="28" r="6" fill="#22D3EE"/></svg>)
};

/* Illustration banners */
const Banner = ({kind}) => {
  if(kind==="renewables") return <RenewablesBanner/>;
  return <div className="h-28 bg-gradient-to-r from-slate-50 to-slate-200" />;
};

function RenewablesBanner(){
  return (
    <div className="h-28 relative overflow-hidden rounded-t-2xl bg-gradient-to-r from-emerald-100 via-emerald-50 to-sky-100">
      {/* soft grid */}
      <svg className="absolute inset-0 opacity-30" width="100%" height="100%">
        <defs><pattern id="g" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0H0V24" fill="none" stroke="#a7f3d0" strokeWidth="1"/>
        </pattern></defs>
        <rect width="100%" height="100%" fill="url(#g)"/>
      </svg>

      {/* sun */}
      <div className="absolute right-6 top-4">
        <div className="h-10 w-10 rounded-full bg-yellow-300/90 shadow" />
      </div>

      {/* turbine */}
      <svg className="absolute left-6 bottom-2" width="90" height="90" viewBox="0 0 90 90">
        <line x1="45" y1="30" x2="45" y2="80" stroke="#10b981" strokeWidth="4" />
        <circle cx="45" cy="28" r="5" fill="#10b981"/>
        <g className="origin-center animate-spin [animation-duration:6s]" transform="translate(45,28)">
          <polygon points="0,-2 0,-34 4,-30" fill="#059669"/>
          <polygon points="2,0 34,0 30,4" fill="#059669"/>
          <polygon points="-2,0 -30,4 -34,0" fill="#059669"/>
        </g>
      </svg>

      {/* solar panels */}
      <div className="absolute left-28 bottom-3 flex gap-2">
        <div className="h-4 w-10 bg-emerald-300/80 rounded-sm shadow-inner border border-emerald-400"></div>
        <div className="h-4 w-10 bg-emerald-300/80 rounded-sm shadow-inner border border-emerald-400"></div>
        <div className="h-4 w-10 bg-emerald-300/80 rounded-sm shadow-inner border border-emerald-400"></div>
      </div>
    </div>
  );
}

/* Data with richer KPIs */
let AG=[
  {id:"REN-GG",name:"GreenGrid Bidder",sector:"Renewables",icon:"renewables",chain:"Base",wallet:"PostFinance Custody (Fireblocks)",risk:"Medium",price:10.27,tvl:37.6,pnl12m: 9.8,sharpe:1.55,maxDD:-6.9,win:61,subtitle:"Intraday bidding for wind & solar parks across CH/DE",description:"Bids day-ahead and intraday auctions using weather deltas, imbalance fees and intraday spreads. Profit shares tokenized as GG-BID.",token:"GG-BID",avgFee:1.0,perf:[100,101,102,101,103,104,106,107,109,110,112,115],fees:{mgmt:1.0,perf:10,entry:0.5,exit:0}},
  {id:"EQ-AT",name:"AlphaTrade LLM",sector:"Equities",icon:"equities",chain:"Ethereum",wallet:"Metamask / Ledger",risk:"Medium",price:9.87,tvl:58.2,pnl12m: 9.8,sharpe:1.42,maxDD:-9.8,win:57,subtitle:"LLM news signals blended with momentum filters",description:"Parses headlines via LLMs for novelty/sentiment, blended with momentum. Universe: large/mid caps.",token:"AT-LLM",avgFee:0.8,perf:[100,101,101,103,104,105,106,107,108,108,110,112],fees:{mgmt:0.8,perf:8,entry:0.5,exit:0}},
  {id:"CR-SEN",name:"CreditRisk Sentinel",sector:"Credit",icon:"credit",chain:"Ethereum",wallet:"PostFinance Custody",risk:"Low",price:8.55,tvl:41.0,pnl12m: 9.8,sharpe:0.98,maxDD:-3.4,win:66,subtitle:"Tokenized SME loan fee streams using graph features",description:"Graph-based scoring on SMEs with macro signals; tokens receive fee participation.",token:"CR-SEN",avgFee:0.5,perf:[100,100,100,101,101,102,102,103,103,104,105,105],fees:{mgmt:0.5,perf:5,entry:0.3,exit:0}},
  {id:"OPS-SC",name:"SupplyChain Optimizer",sector:"Operations",icon:"ops",chain:"Solana",wallet:"Ledger / Custody",risk:"High",price:7.15,tvl:96.5,pnl12m: 9.8,sharpe:1.09,maxDD:-12.1,win:53,subtitle:"RL optimization for routing & inventory — tokens share fees",description:"Reinforcement learning for inventory & routing with carbon-aware objective; tokens share fee streams.",token:"SC-OPT",avgFee:0.9,perf:[100,101,101,102,103,103,104,105,106,106,107,108],fees:{mgmt:0.9,perf:9,entry:0.5,exit:0}}
];
// Enrich agents with extra fields for overview


/* AI Agent Funds (bundles of multiple agents) */
const FUNDS = [
  {
    id: "FND-BAL",
    type: "fund",
    name: "Balanced AI Agents Fund",
    subtitle: "Multi-agent basket with conservative drift (~10%)",
    sector: "Multi",
    chain: "Ethereum",
    token: "FND-BAL-T",
    tokenModel: "ERC-20 fund share",
    tokenSupply: "500,000",
    wallet: "PostFinance Custody",
    risk: "Low",
    fees: { mgmt: 0.6, perf: 5, entry: 0.3, exit: 0 },
    composition: [
      { id: "REN-GG", weight: 0.35 },
      { id: "EQ-AT",  weight: 0.35 },
      { id: "CR-SEN", weight: 0.20 },
      { id: "OPS-SC", weight: 0.10 }
    ],
    price: 100.00,
    tvl: 28.4,
    pnl12m: 9.2,
    sharpe: 1.0,
    description: "Diversified exposure to four core agents across renewables, equities, credit and operations with simple rebalancing rules.",
    useCases: ["Single-click diversified exposure", "Lower volatility vs. single agents", "Core holding with periodic rebalancing"]
  },
  {
    id: "FND-GR",
    type: "fund",
    name: "Growth AI Agents Fund",
    subtitle: "Equity-tilted basket with moderate drift (~11%)",
    sector: "Multi",
    chain: "Polygon",
    token: "FND-GR-T",
    tokenModel: "ERC-20 fund share",
    tokenSupply: "750,000",
    wallet: "PostFinance Custody",
    risk: "Medium",
    fees: { mgmt: 0.8, perf: 8, entry: 0.4, exit: 0 },
    composition: [
      { id: "EQ-AT",  weight: 0.5 },
      { id: "REN-GG", weight: 0.25 },
      { id: "OPS-SC", weight: 0.15 },
      { id: "CR-SEN", weight: 0.10 }
    ],
    price: 100.00,
    tvl: 37.9,
    pnl12m: 10.4,
    sharpe: 1.1,
    description: "Higher growth tilt via AlphaTrade LLM and GreenGrid Bidder while keeping a stabilizer allocation to CreditRisk Sentinel.",
    useCases: ["Higher return target", "Still diversified across agents", "Suitable as a satellite allocation"]
  }
];
AG = AG.map(a => ({
  ...a,
  chain: a.chain || (a.sector==='Renewables'?'Polygon':'Ethereum'),
  token: a.token || (a.id + '-T'),
  tokenModel: a.tokenModel || 'ERC-20 revenue-share',
  tokenSupply: a.tokenSupply || '1,000,000',
  wallet: a.wallet || 'PostFinance Custody',
  description: a.description || `Strategy: ${a.name} focuses on ${a.sector.toLowerCase()} signals with conservative risk controls.`,
  useCases: a.useCases || ['Retail exposure via tokens','Institutional API integration','Treasury diversification'],
  clientsCount: a.clientsCount || Math.floor(40+Math.random()*120),
  partnersCount: a.partnersCount || Math.floor(5+Math.random()*10),
  sharpe: a.sharpe || 1.1
}));

/* App */
export default function App(){
  const [route,setRoute]=useState("login");
  const [user,setUser]=useState(null);
  const [sel,setSel]=useState(AG[0]);
  const [order,setOrder]=useState(null);
  const [tracking,setTracking]=useState(null);

  const login=(u,p)=>{
    if(u.trim()==="Max Mustermann" && p==="1234"){
      setUser({name:u, iban:"CH80 0900 1245 5689 9", cash:23500, portfolio:12870, account:"Investment Account • 80-1234567"});
      setRoute("home");
    } else alert("Please use the demo login: Max Mustermann / 1234");
  };
  const logout=()=>{ setUser(null); setRoute("login"); };

  return (
    <div className="min-h-screen">
      <TopBar user={user} goto={setRoute} logout={logout} />
      <main className="max-w-6xl mx-auto px-4 py-6">
        {route==="login" && <Login onLogin={login}/>}
        {route==="home" && <Marketplace user={user} onSelect={(a,t)=>{ setSel(a); setRoute(t==="fund"?"fundDetail":"detail"); }} goto={setRoute}/>}
        {route==="agents" && <AgentsOverview agents={AG} goto={setRoute}/>}
        {route==="detail" && <AgentDetail a={sel} back={()=>setRoute("home")} buy={()=>setRoute("trade")}/>}
        {route==="fundDetail" && <FundDetail f={sel} back={()=>setRoute("home")} buy={()=>setRoute("trade")}/>}
        {route==="trade" && <Trade user={user} a={sel} cancel={()=>setRoute("detail")} confirm={(o)=>{setOrder(o); setTracking({agent:o.agent, series:genSeries()}); setRoute("tracking");}}/>}
        {route==="tracking" && <Tracking tracking={tracking} order={order} moreBuy={()=>setRoute("trade")} onSell={(sellOrder)=>{ setOrder(sellOrder); setTracking({agent:sellOrder.agent, series:genSeries(60, sellOrder.price)}); setRoute("tracking"); }} />}
        {route==="learn" && <Learn/>}
        {route==="portfolio" && <Portfolio user={user} o={order} more={()=>setRoute("trade")} />}
      </main>
      <Footer/>
    </div>
  );
}

/* Chrome */
function TopBar({user,goto,logout}){
  return (
    <header className="sticky top-0 z-10 bg-white/85 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <img src="/logo.png" alt="PostFinance" className="h-6 w-auto"/>
        <span className="text-xs text-slate-600">ATIP Pro</span>
        {user && (
          <nav className="ml-6 flex items-center gap-3 text-sm">
            <button onClick={()=>goto('home')} className="px-3 py-1.5 rounded-xl hover:bg-slate-100">Marketplace</button>
            <button onClick={()=>goto('agents')} className="px-3 py-1.5 rounded-xl hover:bg-slate-100">AI Agents</button>
            <button onClick={()=>goto('portfolio')} className="px-3 py-1.5 rounded-xl hover:bg-slate-100">Portfolio</button>
            <button onClick={()=>goto('learn')} className="px-3 py-1.5 rounded-xl hover:bg-slate-100">Learn</button>
          </nav>
        )}
        <div className="ml-auto flex items-center gap-6 text-sm">
          {user ? (<>
            <div><div className="text-xs text-slate-500">Cash</div><div className="font-semibold">{CHF(user.cash)}</div></div>
            <div><div className="text-xs text-slate-500">Portfolio</div><div className="font-semibold">{CHF(user.portfolio)}</div></div>
            <div><div className="text-xs text-slate-500">Total</div><div className="font-semibold">{CHF(user.cash+user.portfolio)}</div></div>
            <button onClick={logout} className="px-3 py-1.5 rounded-xl bg-pf-ink text-white">Logout</button>
          </>) : <span className="text-sm text-slate-600">Please sign in</span>}
        </div>
      </div>
    </header>
  );
}

/* Login with PF yellow background */
function Login({onLogin}){
  const [u,setU]=useState(""), [p,setP]=useState("");
  return (
    <div className="rounded-2xl overflow-hidden border shadow-card">
      <div className="bg-pf-yellow p-6 flex items-center gap-3">
        <img src="/logo.png" className="h-7"/>
        <div className="text-sm">Agentic Tokenization Investment Platform</div>
      </div>
      <div className="p-6 bg-white">
        <div className="text-lg font-semibold">Sign in</div>
        <div className="text-sm text-slate-600 mb-4">Demo: <span className="font-mono">Max Mustermann / 1234</span> (enter manually)</div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-sm text-slate-600">Username</label><input value={u} onChange={e=>setU(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2" placeholder="Max Mustermann"/></div>
          <div><label className="text-sm text-slate-600">Password</label><input type="password" value={p} onChange={e=>setP(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2" placeholder="1234"/></div>
        </div>
        <button onClick={()=>onLogin(u,p)} className="mt-4 w-full px-3 py-2 rounded-xl bg-pf-ink text-white">Enter</button>
      </div>
    </div>
  );
}

/* Marketplace with single recommended agent and reason */
function Marketplace({user,onSelect,goto}){
  const [q,setQ]=useState("");
  const stats=useMemo(()=>{
    const tvl=AG.reduce((s,a)=>s+a.tvl,0).toFixed(1);
    const avgFee=(AG.reduce((s,a)=>s+a.avgFee,0)/AG.length).toFixed(1);
    const vol=(AG.reduce((s,a)=>s+Math.max(0.2,a.tvl*0.01),0)).toFixed(2);
    return {count:AG.length,tvl,avgFee,vol};
  },[]);
  const rec=AG[0];
  const reason="Matches your profile: sustainability preference + medium risk, positive 12M P&L and stable Sharpe.";

  const filtered=useMemo(()=>AG.filter(a => (a.name+a.subtitle).toLowerCase().includes(q.toLowerCase())),[q]);

  const onSelectFund = (f)=>{ if(onSelect){ onSelect(f, 'fund'); } goto('fundDetail'); };
  return (
    <section>
      <div className="rounded-2xl p-6 border shadow-card bg-gradient-to-r from-[#FFF3B0] to-[#FFE56A] mb-6">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1">
            <div className="text-2xl font-semibold">Invest with confidence in AI Agents</div>
            <div className="text-slate-700">Personalized picks, audited smart contracts, PostFinance custody.</div>
            <div className="mt-3 grid grid-cols-4 gap-3">
              <Stat label="Agents live" value={stats.count}/>
              <Stat label="Total TVL" value={`${stats.tvl}m`}/>
              <Stat label="Avg fee" value={`${stats.avgFee}%`}/>
              <Stat label="24h volume" value={`${stats.vol}m`}/>
            </div>
          </div>
          <div className="min-w-[260px] bg-white/80 border rounded-2xl p-3">
            <div className="text-xs text-slate-600">Portfolio snapshot</div>
            <div className="text-lg font-semibold">{CHF((user?.portfolio||0)+(user?.cash||0))}</div>
            <button onClick={()=>goto('portfolio')} className="mt-2 w-full px-3 py-1.5 rounded-xl bg-pf-ink text-white text-sm">Open portfolio</button>
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <input className="border rounded-xl px-3 py-2 flex-1" placeholder="Search agents…" value={q} onChange={e=>setQ(e.target.value)}/>
        </div>
      </div>

      {/* Single recommended card */}
      <div className="mb-4">
        <div className="text-sm text-slate-600 mb-2">Recommended for you</div>
        <div className="bg-white border rounded-2xl shadow-card p-4 flex items-center gap-4">
          <div className="h-16 w-20 rounded-xl border bg-white grid place-items-center shadow relative">
            {React.createElement(Icon[rec.icon])}
            {rec.wallet.includes('PostFinance') && <img src="/logo.png" className="h-4 w-auto absolute -top-2 -right-2 border rounded bg-white"/>}
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-semibold">{rec.name}</div>
            <div className="text-xs text-slate-600 truncate">{rec.subtitle}</div>
            <div className="mt-1 flex items-center gap-2 flex-wrap"><Risk l={rec.risk}/><Badge c={rec.sector}/><Badge c={rec.chain}/></div>
            <div className="mt-2 text-xs text-slate-600">{reason}</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">Price</div><div className="font-semibold">{CHF(rec.price)}</div>
            <button onClick={()=>onSelect(rec)} className="mt-2 px-3 py-1.5 rounded-xl bg-pf-ink text-white text-sm">View</button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map(a=>(<AgentCard key={a.id} a={a} onSelect={()=>onSelect(a)}/>))}
      </div>
    
      <div className="mt-8">
        <div className="text-lg font-semibold mb-2">AI Agent Funds</div>
        <div className="text-sm text-slate-600 mb-4">Diversified baskets of multiple AI Agents with lower volatility profiles.</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FUNDS.map(f => (
            <div key={f.id} className="bg-white border rounded-2xl p-5 shadow-card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold flex items-center gap-2"><SectorIcon sector={"Equities"} className="text-slate-700"/>{f.name}</div>
                  <div className="text-sm text-slate-600">{f.subtitle}</div>
                  <div className="mt-1 flex items-center gap-2 flex-wrap">
                    <Badge c="Fund"/><Badge c={f.chain}/><Badge c={`Risk ${f.risk}`}/>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500">12M P&L</div>
                  <div className="text-lg font-semibold">{(f.pnl12m||0).toFixed(1)}%</div>
                  <div className="text-xs text-slate-500">Sharpe {f.sharpe}</div>
                </div>
              </div>
              <div className="mt-3 text-sm text-slate-700">{f.description}</div>
              <div className="mt-3 text-xs text-slate-500">Composition: {f.composition.map(c=>`${c.id} ${(c.weight*100).toFixed(0)}%`).join(' · ')}</div>
              <div className="mt-4 flex gap-2">
                <button onClick={()=>onSelectFund(f)} className="px-3 py-2 rounded-xl bg-pf-ink text-white">Open fund</button>
                <button onClick={()=>onSelectFund(f)||goto('trade')} className="px-3 py-2 rounded-xl border">Buy</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

  );
}
const Stat=({label,value})=>(<div className="bg-white/80 rounded-xl p-3 text-center border"><div className="text-xs text-slate-500">{label}</div><div className="text-xl font-semibold">{value}</div></div>);

function AgentCard({a,onSelect}){
  return (
    <div className="bg-white border rounded-2xl overflow-hidden shadow-card hover:shadow transition">
      <Banner kind={a.icon} />
      <div className="p-4 -mt-10 flex items-center gap-4">
        <div className="h-16 w-20 rounded-xl border bg-white grid place-items-center shadow relative">
          {React.createElement(Icon[a.icon])}
          {a.wallet.includes('PostFinance') && <img src="/logo.png" className="h-4 w-auto absolute -top-2 -right-2 border rounded bg-white"/>}
        </div>
        <div className="min-w-0">
          <div className="font-semibold flex items-center gap-2"><SectorIcon sector={a.sector} className="text-slate-700"/>{a.name}</div>
          <div className="text-sm text-slate-600 truncate">{a.subtitle}</div>
          <div className="mt-1 flex items-center gap-2 flex-wrap"><Risk l={a.risk}/><Badge c={a.sector}/><Badge c={a.chain}/><Badge c={a.wallet}/></div>
        </div>
      </div>
      <div className="px-4 pb-4 space-y-3">
        <div className="grid grid-cols-5 gap-3 text-sm">
          <K label="TVL" v={`${a.tvl}m`}/>
          <K label="12M P&L" v={`+${a.pnl12m}%`}/>
          <K label="Sharpe" v={a.sharpe}/>
          <K label="Max DD" v={`${a.maxDD}%`}/>
          <K label="Win rate" v={`${a.win}%`}/>
        </div>
        <div className="text-slate-500"><Spark v={a.perf}/></div>
        <button onClick={onSelect} className="w-full px-3 py-2 rounded-xl bg-pf-ink text-white">View Agent</button>
      </div>
    </div>
  );
}
const K=({label,v})=>(<div><div className="text-xs text-slate-500">{label}</div><div className="font-semibold">{v}</div></div>);

/* Agent detail (unchanged KPIs + fees) */
function AgentDetail({a,back,buy}){
  return (
    <div className="bg-white border rounded-2xl shadow-card overflow-hidden">
      <Banner kind={a.icon} />
      <div className="p-4 -mt-10 flex items-center gap-4">
        <div className="h-16 w-20 rounded-xl border bg-white grid place-items-center shadow relative">
          {React.createElement(Icon[a.icon])}
          {a.wallet.includes('PostFinance') && <img src="/logo.png" className="h-4 w-auto absolute -top-2 -right-2 border rounded bg-white"/>}
        </div>
        <div className="min-w-0">
          <div className="font-semibold flex items-center gap-2"><SectorIcon sector={a.sector} className="text-slate-700"/>{a.name}</div>
          <div className="text-sm text-slate-600">{a.subtitle}</div>
          <div className="mt-1 flex items-center gap-2 flex-wrap"><Risk l={a.risk}/><Badge c={a.sector}/><Badge c={`Chain: ${a.chain}`}/><Badge c={`Wallet: ${a.wallet}`}/><Badge c={`Token: ${a.token}`}/></div>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={back} className="px-3 py-1.5 rounded-xl border text-sm">Back</button>
          <button onClick={buy} className="px-3 py-1.5 rounded-xl bg-pf-yellow text-pf-ink text-sm">Buy / Sell</button>
        </div>
      </div>
      <div className="p-4 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="border rounded-2xl p-4">
            <div className="text-sm font-medium mb-2">Overview</div>
            <p className="text-slate-800 mb-2">{a.description}</p>
            <div className="grid grid-cols-5 gap-3">{/* more KPIs */}
              <K label="TVL" v={`${a.tvl}m`}/><K label="12M P&L" v={`+${a.pnl12m}%`}/><K label="Sharpe" v={a.sharpe}/><K label="Max DD" v={`${a.maxDD}%`}/><K label="Win rate" v={`${a.win}%`}/>
            </div>
          </div>
          <div className="border rounded-2xl p-4">
            <div className="text-sm font-medium mb-1">Performance</div>
            <div className="text-slate-500"><Spark v={a.perf} w={480} h={80}/></div>
          </div>
          <div className="border rounded-2xl p-4">
            <div className="text-sm font-medium mb-2">Fees</div>
            <table className="w-full text-sm"><tbody>
              <tr className="border-b"><td className="py-2 text-slate-600">Management fee</td><td className="py-2 text-right font-medium">{a.fees.mgmt}% p.a.</td></tr>
              <tr className="border-b"><td className="py-2 text-slate-600">Performance fee</td><td className="py-2 text-right font-medium">{a.fees.perf}% above hurdle</td></tr>
              <tr className="border-b"><td className="py-2 text-slate-600">Entry fee</td><td className="py-2 text-right font-medium">{a.fees.entry}%</td></tr>
              <tr><td className="py-2 text-slate-600">Exit fee</td><td className="py-2 text-right font-medium">{a.fees.exit}%</td></tr>
            </tbody></table>
          </div>
        </div>
        <div className="space-y-3">
          <div className="border rounded-2xl p-4"><div className="text-xs text-slate-600">Token price</div><div className="text-2xl font-semibold">{CHF(a.price)}</div></div>
          <button onClick={buy} className="w-full px-3 py-2 rounded-xl bg-pf-ink text-white">Buy / Sell</button>
          <div className="text-xs text-slate-500">Audit • Suitability • On‑chain reporting</div>
        </div>
      </div>
    </div>
  );
}

/* Trade (same as before) */
function Trade({user,a,cancel,confirm}){
  const [side,setSide]=useState("buy"), [amt,setAmt]=useState(5000), [src,setSrc]=useState("iban"), [iban,setI]=useState(user.iban);
  const qty=amt/a.price, fee=side==="buy"?Math.round(amt*0.005*100)/100:0, net=src==="wallet"?0.8:0, total=side==="buy"?amt+fee+net:amt-net;
  return (
    <div className="bg-white border rounded-2xl p-6 shadow-card">
      <div className="text-lg font-semibold mb-1">Trade {a.name}</div>
      <div className="text-sm text-slate-600 mb-4">{user.account}</div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm text-slate-600">Side</label><select value={side} onChange={e=>setSide(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2"><option value="buy">Buy</option><option value="sell">Sell</option></select></div>
            <div><label className="text-sm text-slate-600">Amount (CHF)</label><input type="number" value={amt} onChange={e=>setAmt(Number(e.target.value))} className="mt-1 w-full border rounded-xl px-3 py-2"/></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-sm text-slate-600">Funding source</label><select value={src} onChange={e=>setSrc(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2"><option value="iban">IBAN transfer</option><option value="wallet">Crypto wallet</option></select></div>
            <div><label className="text-sm text-slate-600">Token price</label><input disabled value={CHF(a.price)} className="mt-1 w-full border rounded-xl px-3 py-2 bg-slate-50"/></div>
          </div>
          {src==="iban"?<div><label className="text-sm text-slate-600">Your IBAN</label><input value={iban} onChange={e=>setI(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2"/><div className="text-xs text-slate-500 mt-1">Direct debit; settlement T+1.</div></div>:<div className="text-sm text-slate-600">Connect wallet (demo). Network fee shown below.</div>}
          <div className="grid grid-cols-3 gap-3">
            <K label="Qty (est.)" v={`${qty.toFixed(2)} tokens`}/>
            <K label="Entry fee" v={CHF(fee)}/>
            <K label="Network fee" v={CHF(net)}/>
          </div>
        </div>
        <div className="space-y-3">
          <div className="border rounded-2xl p-4 space-y-2">
            <div className="text-sm font-medium">Order summary</div>
            <div className="flex justify-between text-sm"><span>Side</span><span className="font-medium capitalize">{side}</span></div>
            <div className="flex justify-between text-sm"><span>Amount</span><span className="font-medium">{CHF(amt)}</span></div>
            <div className="flex justify-between text-sm"><span>Total {side==="buy"?"debit":"credit"}</span><span className="font-semibold">{CHF(total)}</span></div>
          </div>
          <div className="text-xs text-slate-500">By confirming, you accept suitability & risk disclosure.</div>
          <div className="flex gap-2"><button onClick={cancel} className="px-3 py-2 rounded-xl border w-1/2">Cancel</button><button onClick={()=>confirm({id:"ATIP-"+Math.floor(Math.random()*1e6).toString().padStart(6,"0"),agent:a,side,amount:amt,qty,fee,network:net,price:a.price,source:src,iban})} className="px-3 py-2 rounded-xl bg-pf-ink text-white w-1/2">Confirm</button></div>
        </div>
      </div>
    </div>
  );
}

/* Tracking page with live ticks and Buy/Sell actions */
function genSeries(len=60, start=100){ 
  const s=[]; 
  let x=start; 
  const target=start*1.10; 
  for(let i=0;i<len;i++){ 
    const drift=(target-x)*0.06; 
    const noise=(Math.random()-0.5)*(start*0.003); 
    x = x + drift + noise; 
    s.push(Number(x.toFixed(2))); 
  } 
  return s; }
function Tracking({tracking,order,moreBuy,onSell}){
  const [series,setSeries]=useState(tracking?.series || genSeries(60, order?.price||100));
  const [tick,setTick]=useState(0);
  useEffect(()=>{ const id=setInterval(()=>{ setSeries(s=>[...s.slice(1), Number((s[s.length-1]+(Math.random()-0.45)).toFixed(2))]); setTick(t=>t+1); }, 1200); return ()=>clearInterval(id); },[]);
  if(!order) return <div className="text-slate-600">No order.</div>;
  const price=series[series.length-1], qty=order.qty, avg=order.avg, curr=price*qty;
          const pnlRaw = curr - qty*avg;
          const pctRaw = (pnlRaw/(qty*avg))*100;
          const pnlPct = Math.max(-12, Math.min(12, pctRaw));
          const pnl = (qty*avg)*(pnlPct/100);
  return (
    <div className="bg-white border rounded-2xl p-6 shadow-card">
      <div className="flex items-center justify-between mb-3">
        <div><div className="text-2xl font-semibold">{order.agent.name} — Live tracking</div><div className="text-sm text-slate-600">Token {order.agent.token} · {order.side.toUpperCase()} {qty.toFixed(2)} @ {CHF(avg)}</div></div>
        <div className="text-right"><div className="text-xs text-slate-500">Last</div><div className="text-xl font-semibold">{CHF(price)}</div></div>
      </div>
      <div className="border rounded-2xl p-4">
        <Spark v={series} w={720} h={120}/>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mt-3">
        <K label="Qty" v={`${qty.toFixed(2)} tokens`}/>
        <K label="Avg price" v={CHF(avg)}/>
        <K label="Current value" v={CHF(curr)}/>
        <K label="PnL" v={`${CHF(pnl)} (${pnlPct.toFixed(2)}%)`}/>
        <div className="flex items-center gap-2 justify-end">
          <button onClick={moreBuy} className="px-3 py-2 rounded-xl bg-pf-ink text-white">Buy more</button>
          <button onClick={()=>{ const price=series[series.length-1]; const qty = order.qty; if(window.confirm(`Sell ${qty.toFixed(2)} tokens at ${CHF(price)}?`)){ onSell && onSell({ side:"sell", agent: order.agent, qty, price, amount: qty*price }); } }} className="px-3 py-2 rounded-xl border">Sell</button>
        </div>
      </div>
    </div>
  );
}

/* Portfolio (unchanged from prior version) */
function Portfolio({user,o,more}){
  const seeded=[{token:"AT-LLM",name:"AlphaTrade LLM",qty:820,avg:9.40,last:9.87},{token:"CR-SEN",name:"CreditRisk Sentinel",qty:1200,avg:8.20,last:8.55}];
  const ord=o?{token:o.agent.token,name:o.agent.name,qty:o.qty,avg:o.amount/o.qty,last:o.agent.price}:null;
  const rows=ord?[ord,...seeded]:seeded;
  const totals=rows.reduce((a,r)=>{const v=r.qty*r.last;const inv=r.qty*r.avg;const pnl=v-inv;a.value+=v;a.invested+=inv;a.pnl+=pnl;return a},{value:0,invested:0,pnl:0});
  return (
    <div className="bg-white border rounded-2xl p-6 shadow-card">
      <div className="flex items-center justify-between mb-3">
        <div><div className="text-2xl font-semibold">Portfolio</div><div className="text-sm text-slate-600">{user?.account}</div></div>
        <div className="text-right"><div className="text-xs text-slate-600">Total value</div><div className="text-xl font-semibold">{CHF(totals.value)}</div><div className={`text-sm ${totals.pnl>=0?'text-emerald-600':'text-rose-600'}`}>PnL: {CHF(totals.pnl)}</div></div>
      </div>
      <div className="overflow-auto">
        <table className="w-full border rounded-xl overflow-hidden">
          <thead className="bg-slate-50 text-left text-sm"><tr>
            <th className="px-3 py-2">Token</th><th className="px-3 py-2">Agent</th>
            <th className="px-3 py-2 text-right">Qty</th><th className="px-3 py-2 text-right">Avg price</th>
            <th className="px-3 py-2 text-right">Last</th><th className="px-3 py-2 text-right">Value</th>
            <th className="px-3 py-2 text-right">Unrealized PnL</th><th></th>
          </tr></thead>
          <tbody className="text-sm">
            {rows.map((r,i)=>{const val=r.qty*r.last;const pnl=val-r.qty*r.avg;return (
              <tr key={i} className="border-t">
                <td className="px-3 py-2 font-mono">{r.token}</td>
                <td className="px-3 py-2">{r.name}</td>
                <td className="px-3 py-2 text-right">{r.qty.toFixed(2)}</td>
                <td className="px-3 py-2 text-right">{CHF(r.avg)}</td>
                <td className="px-3 py-2 text-right">{CHF(r.last)}</td>
                <td className="px-3 py-2 text-right">{CHF(val)}</td>
                <td className={`px-3 py-2 text-right ${pnl>=0?'text-emerald-600':'text-rose-600'}`}>{CHF(pnl)}</td>
                <td className="px-3 py-2 text-right"><button onClick={more} className="px-3 py-1.5 rounded-xl bg-pf-ink text-white text-xs">Trade</button></td>
              </tr>
            )})}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* Learn with ask/feedback box */
function Learn(){
  const [supportTopic,setSupportTopic]=useState("General");
  const [supportEmail,setSupportEmail]=useState("");
  const [supportMessage,setSupportMessage]=useState("");
  const [supportConsent,setSupportConsent]=useState(true);
  const [supportSent,setSupportSent]=useState(false);
  const [supportTicket,setSupportTicket]=useState("");
const [msg,setMsg]=useState("");
  const [sent,setSent]=useState(false);
  const send=()=>{ if(!msg.trim()) return; setSent(true); };
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border p-6 shadow-card bg-white">
        <div className="text-2xl font-semibold">Learn the basics</div>
        <div className="text-slate-600">Short videos & a box to ask questions. (Demo doesn’t send real messages.)</div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {t:"What is a token?",u:"https://www.youtube.com/embed/SSo_EIwHSd4"},
          {t:"How do AI Agents trade?",u:"https://www.youtube.com/embed/2ePf9rue1Ao"},
          {t:"Tracking your agent",u:"https://www.youtube.com/embed/OGxgnH8y2NM"}
        ].map(v=>(
          <div key={v.t} className="border rounded-2xl overflow-hidden shadow-card">
            <div className="aspect-video"><iframe className="w-full h-full" src={v.u} title={v.t} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen></iframe></div>
            <div className="p-3 font-medium">{v.t}</div>
          </div>
        ))}
      </div>
      <div className="border rounded-2xl p-4 shadow-card">
        <div className="text-sm font-medium mb-1">Ask for more info</div>
        {!sent ? (
          <div className="flex gap-2">
            <input value={msg} onChange={e=>setMsg(e.target.value)} placeholder="Type your question…" className="flex-1 border rounded-xl px-3 py-2"/>
            <button onClick={send} className="px-3 py-2 rounded-xl bg-pf-ink text-white">Send</button>
          </div>
        ) : <div className="text-sm text-emerald-700">Thanks! We received your question. (Demo)</div>}
      </div>
    </div>
  );
}



/* AI Agents Overview (detailed) */

function AgentsOverview({agents, goto}){
  const [q,setQ] = useState("");
  const list = useMemo(
    () => agents.filter(a =>
      (`${a.name} ${a.subtitle||""} ${a.sector||""}`)
        .toLowerCase()
        .includes(q.toLowerCase())
    ),
    [q, agents]
  );

  const onePager = (a)=>{
    const w = window.open("", "_blank", "width=900,height=1200");
    const url = () => `${window.location.origin}/#/detail-${a.id}`;
    const qr = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url())}`;
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${a.name} — One‑Pager</title>
      <style>
        body{font-family:ui-sans-serif,system-ui,Segoe UI,Roboto,Helvetica,Arial,sans-serif;margin:32px;color:#0f172a}
        .h{font-size:22px;font-weight:700;margin:0}
        .s{font-size:12px;color:#475569;margin-top:2px}
        .card{border:1px solid #e2e8f0;border-radius:16px;padding:20px;margin-top:16px}
        .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
        .chip{display:inline-block;padding:4px 8px;border-radius:999px;background:#f1f5f9;font-size:12px;margin-right:6px}
        .btn{padding:8px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#0f172a;color:#fff;font-size:13px}
        @media print {.no-print{display:none}}
      </style></head><body>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <div class="h">${a.name}</div>
            <div class="s">${a.subtitle||""}</div>
            <div style="margin-top:8px">
              <span class="chip">${a.sector}</span>
              <span class="chip">Chain: ${a.chain||"—"}</span>
              <span class="chip">Token: ${a.token||"—"}</span>
              <span class="chip">Risk: ${a.risk||"—"}</span>
            </div>
          </div>
          <img src="${qr}" alt="QR"/>
        </div>
        <div class="grid">
          <div class="card"><div>Description</div><div>${a.description||"—"}</div></div>
          <div class="card"><div>Use cases</div><div>${(a.useCases||[]).map(u=>`• ${u}`).join("<br/>")||"—"}</div></div>
          <div class="card"><div>Tokenization</div><div>Model: ${a.tokenModel||"—"} · Supply: ${a.tokenSupply||"—"} · Custody: ${a.wallet||"—"}</div></div>
          <div class="card"><div>Adoption</div><div>Clients: ${a.clientsCount||"—"} · Partners: ${a.partnersCount||"—"} · TVL: CHF ${(a.tvl||0).toLocaleString("de-CH")}</div></div>
        </div>
        <button class="btn no-print" onclick="window.print()">Download PDF</button>
      </body></html>`);
    w.document.close();
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <div className="text-lg font-semibold">AI Agents overview</div>
        <div className="text-sm text-slate-600">Deep‑dive by chain, tokenization, use cases, adoption</div>
      </div>
      <div className="mb-4">
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search agents…" className="w-full md:w-80 border rounded-xl px-3 py-2"/>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {list.map(a => (
          <div key={a.id} className="bg-white border rounded-2xl p-5 shadow-card hover:shadow-md transition-shadow">
            <div className="font-semibold flex items-center gap-2"><SectorIcon sector={a.sector} className="text-slate-700"/>{a.name}</div>
            <div className="text-sm text-slate-600">{a.subtitle}</div>
            <div className="mt-1 flex items-center gap-2 flex-wrap">
              <Badge c={a.sector}/><Badge c={a.chain}/><Badge c={`Token ${a.token}`}/><Badge c={`Risk ${a.risk}`}/>
            </div>
            <div className="mt-3 text-sm text-slate-700">{a.description}</div>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div className="border rounded-xl p-3">
                <div className="text-xs text-slate-500 mb-1">Use cases</div>
                <ul className="list-disc pl-4">{(a.useCases||[]).map(u=><li key={u}>{u}</li>)}</ul>
              </div>
              <div className="border rounded-xl p-3">
                <div className="text-xs text-slate-500 mb-1">Tokenization</div>
                <div>Model: <span className="font-medium">{a.tokenModel||"—"}</span></div>
                <div>Supply: <span className="font-medium">{a.tokenSupply||"—"}</span></div>
                <div>Custody: <span className="font-medium">{a.wallet||"—"}</span></div>
              </div>
              <div className="border rounded-xl p-3">
                <div className="text-xs text-slate-500 mb-1">Adoption</div>
                <div>Clients: <span className="font-medium">{a.clientsCount||"—"}</span></div>
                <div>Partners: <span className="font-medium">{a.partnersCount||"—"}</span></div>
                <div>TVL: <span className="font-medium">{CHF((a.tvl||0)*1_000_000)}</span></div>
              </div>
              <div className="border rounded-xl p-3">
                <div className="text-xs text-slate-500 mb-1">Performance (12M)</div>
                <div className="flex items-center justify-between"><div>P&L: <span className="font-medium">{(a.pnl12m!=null?a.pnl12m.toFixed(1):"—")}%</span> · Sharpe: <span className="font-medium">{a.sharpe||"—"}</span></div><div className="w-24"><PctBar value={a.pnl12m}/></div></div>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button onClick={()=>onePager(a)} className="px-3 py-2 rounded-xl border">Download one‑pager (PDF)</button>
              <button onClick={()=>goto('detail')} className="px-3 py-2 rounded-xl bg-pf-ink text-white">Open detail</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* Visual polish: sector icons + animated P&L bars */
function SectorIcon({sector, className=""}){
  const size = 18;
  const s = sector||"";
  const color = (c)=>({fill:c});
  if(s==="Renewables"){
    return (<svg width={size} height={size} viewBox="0 0 24 24" className={className}><path d="M12 2v6l4-2-4-4ZM4 8l5.5 2-2 5.5L2 12l2-4Zm16 0-2 4 2 4-5.5-2 2-5.5L20 8ZM12 22v-6l-4 2 4 4Z" stroke="currentColor" fill="none"/></svg>);
  }
  if(s==="Equities"){
    return (<svg width={size} height={size} viewBox="0 0 24 24" className={className}><path d="M3 17h3V7H3v10Zm5 0h3V4H8v13Zm5 0h3V10h-3v7Zm5 0h3V6h-3v11Z" fill="currentColor"/></svg>);
  }
  if(s==="Credit"){
    return (<svg width={size} height={size} viewBox="0 0 24 24" className={className}><rect x="3" y="5" width="18" height="14" rx="2" ry="2" stroke="currentColor" fill="none"/><rect x="3" y="8" width="18" height="3" fill="currentColor"/><circle cx="8" cy="15" r="1.5" fill="currentColor"/></svg>);
  }
  if(s==="Operations" || s==="Ops"){
    return (<svg width={size} height={size} viewBox="0 0 24 24" className={className}><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v3m0 14v3M2 12h3m14 0h3M5 5l2.1 2.1M16.9 16.9 19 19M5 19l2.1-2.1M16.9 7.1 19 5" stroke="currentColor" fill="none"/></svg>);
  }
  return <span className={className}>◻︎</span>;
}

function PctBar({value=0,label=null}){
  const [w,setW]=React.useState(0);
  React.useEffect(()=>{ const clamped = Math.max(-10, Math.min(10, value)); setTimeout(()=>setW(clamped), 40); }, [value]);
  const pos = w>=0;
  const abs = Math.abs(w);
  return (
    <div className="w-full">
      {label && <div className="text-xs text-slate-500 mb-1">{label}</div>}
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className={`h-full ${pos?'bg-emerald-500':'bg-rose-500'}`} style={{width: `${abs*10}%`, transition: "width .8s ease"}}/>
      </div>
      <div className="text-xs mt-1">{value?.toFixed ? value.toFixed(1) : Number(value).toFixed(1)}%</div>
    </div>
  );
}

/* Fund detail (minimal) */
function FundDetail({f, back, buy}){
  if(!f) return <section><button onClick={back} className="underline text-sm">Back</button></section>;
  const comp = f.composition || [];
  const getA = (id)=> (typeof AG.find==="function" ? AG.find(x=>x.id===id) : null);
  return (
    <section>
      <button onClick={back} className="mb-4 text-sm underline">Back to Marketplace</button>
      <div className="bg-white border rounded-2xl p-6 shadow-card">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-2xl font-semibold flex items-center gap-2"><SectorIcon sector={"Equities"} className="text-slate-700"/>{f.name}</div>
            <div className="text-sm text-slate-600">{f.subtitle}</div>
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              <Badge c="Fund"/><Badge c={f.chain}/><Badge c={`Token ${f.token}`}/><Badge c={`Risk ${f.risk}`}/>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-500">12M P&L</div>
            <div className="text-xl font-semibold">{(f.pnl12m||0).toFixed(1)}%</div>
            <div className="text-xs text-slate-500">Sharpe {f.sharpe||"—"}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="border rounded-xl p-4">
            <div className="text-xs text-slate-500 mb-1">Description</div>
            <div className="text-sm">{f.description}</div>
          </div>
          <div className="border rounded-xl p-4">
            <div className="text-xs text-slate-500 mb-1">Tokenization</div>
            <div className="text-sm">Model: <span className="font-medium">{f.tokenModel}</span></div>
            <div className="text-sm">Supply: <span className="font-medium">{f.tokenSupply}</span></div>
            <div className="text-sm">Custody: <span className="font-medium">{f.wallet}</span></div>
            <div className="text-sm">Fees: Mgmt {f.fees?.mgmt}% · Perf {f.fees?.perf}% · Entry {f.fees?.entry}% · Exit {f.fees?.exit}%</div>
          </div>
          <div className="border rounded-xl p-4">
            <div className="text-xs text-slate-500 mb-1">Adoption</div>
            <div className="text-sm">TVL: <span className="font-medium">{CHF((f.tvl||0)*1_000_000)}</span></div>
          </div>
        </div>

        <div className="mt-4">
          <div className="text-sm font-medium mb-2">Composition</div>
          <table className="w-full text-sm border rounded-xl overflow-hidden">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-3 py-2">Agent</th>
                <th className="text-right px-3 py-2">Weight</th>
                <th className="text-right px-3 py-2">Agent 12M P&L</th>
              </tr>
            </thead>
            <tbody>
              {comp.map(c=>{
                const a = getA(c.id);
                return (
                  <tr key={c.id} className="border-t">
                    <td className="px-3 py-2">{a?.name || c.id}</td>
                    <td className="px-3 py-2 text-right">{(c.weight*100).toFixed(0)}%</td>
                    <td className="px-3 py-2 text-right">{(a?.pnl12m||0).toFixed(1)}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex gap-3">
          <button onClick={buy} className="px-4 py-2 rounded-xl bg-pf-ink text-white">Buy fund</button>
          <button onClick={back} className="px-4 py-2 rounded-xl border">Back</button>
        </div>
      </div>
    </section>
  );
}
function Footer(){ return <footer className="text-xs text-center text-slate-500 py-8">© 2025 PostFinance · Demo only · Not investment advice</footer>; }

/* diversify pnl12m */
AG = AG.map(a=>{
  const ranges = {
    Renewables:[4,8],
    Equities:[6,10],
    Credit:[2,6],
    Operations:[3,7]
  };
  const r = ranges[a.sector] || [3,9];
  return { ...a, pnl12m: seededRange(a.id, r[0], r[1]) };
});