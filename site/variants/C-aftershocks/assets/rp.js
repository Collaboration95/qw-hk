/* Revisionpedia · variant C "Aftershocks" — shared helpers and the strip-chart trace. No dependencies. */
(function(){
  const NS = "http://www.w3.org/2000/svg";
  const CHECKED = "2026-11-19";
  const MON = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Plain names for the ten measures. Order = row order on the seismic map.
  const MEASURES = [
    ["sg-gdp-overall-yoy",       "Whole economy",  "vs a year earlier",     "Economy · yr"],
    ["sg-gdp-overall-qoq",       "Whole economy",  "vs previous quarter",   "Economy · qtr"],
    ["sg-gdp-manufacturing-yoy", "Manufacturing",  "vs a year earlier",     "Mfg · yr"],
    ["sg-gdp-manufacturing-qoq", "Manufacturing",  "vs previous quarter",   "Mfg · qtr"],
    ["sg-gdp-services-yoy",      "Services",       "vs a year earlier",     "Services · yr"],
    ["sg-gdp-services-qoq",      "Services",       "vs previous quarter",   "Services · qtr"],
    ["sg-gdp-construction-yoy",  "Construction",   "vs a year earlier",     "Constr · yr"],
    ["sg-gdp-construction-qoq",  "Construction",   "vs previous quarter",   "Constr · qtr"],
    ["sg-employment-change",     "Jobs added",     "vs previous quarter", "Jobs added"],
    ["sg-unemployment",          "Unemployment",   "overall rate",          "Unemployed"]
  ];
  const M = {}; MEASURES.forEach((m,i)=>M[m[0]]={id:m[0],name:m[1],kind:m[2],short:m[3],row:i});
  const QUARTERS = ["2025-Q1","2025-Q2","2025-Q3","2025-Q4","2026-Q1","2026-Q2"];

  function d2t(d){ const [y,m,dd]=d.split("-").map(Number); return Date.UTC(y,m-1,dd); }
  function dateLong(d){ const [y,m,dd]=d.split("-").map(Number); return dd+" "+MON[m-1]+" "+y; }
  function stamp(d){ const [y,m,dd]=d.split("-").map(Number); return String(dd).padStart(2,"0")+" "+MON[m-1].toUpperCase()+" "+String(y).slice(2); }
  function q(p){ return p.replace(/(\d{4})-Q(\d)/,"Q$2 $1"); }
  function qShort(p){ return p.replace(/(\d{4})-Q(\d)/,(a,y,n)=>"Q"+n+" ’"+y.slice(2)); }
  const MINUS = "−";
  function fmt(v,unit,signed){
    if(v==null) return "—";
    if(unit==="persons"){ const s=Math.abs(Math.round(v)).toLocaleString("en-GB"); return (v<0?MINUS:(signed&&v>0?"+":""))+s+" people"; }
    const s=Math.abs(v).toFixed(1); return (v<0?MINUS:(signed&&v>0?"+":""))+s+"%";
  }
  function fmtShort(v,unit){ // for tight cells
    if(unit==="persons"){ const k=v/1000; return (v<0?MINUS:"")+Math.abs(k).toFixed(1)+"k"; }
    return (v<0?MINUS:"")+Math.abs(v).toFixed(1)+"%";
  }
  function fmtDelta(d,unit){
    if(unit==="persons") return (d<0?MINUS:"+")+Math.abs(Math.round(d)).toLocaleString("en-GB")+" people";
    const s=Math.abs(d).toFixed(1); return (d<0?MINUS:"+")+s+(s==="1.0"?" pt":" pts");
  }
  const sign = v => v>0?1:v<0?-1:0;
  // A headline flips when the reading lands on the other side of zero, or of the round number a headline would use.
  const state = (e,v) => sign(v)+"|"+(v<e.th);
  const differs = (e,v) => state(e,v)!==state(e,e.first);
  function lineName(e){ return e.unit==="persons" ? Number(e.th).toLocaleString("en-GB")+" people" : Number(e.th).toFixed(1)+"%"; }
  function flipWhy(e,v){
    if(!differs(e,v)) return "";
    if(sign(v)!==sign(e.first)){
      const w = x => x>0?"growth":x<0?(e.unit==="persons"?"job losses":"a contraction"):"flat";
      return "Flipped from "+w(e.first)+" to "+w(v);
    }
    return (v>=e.th?"Crossed above ":"Dropped below ")+lineName(e)+", a line headlines use";
  }
  function asOf(e,date){ let k=-1; for(let i=0;i<e.v.length;i++){ if(e.v[i][1]<=date) k=i; } return k; }
  function changes(e){ let n=0; for(let i=1;i<e.v.length;i++) if(e.v[i][0]!==e.v[i-1][0]) n++; return n; }

  // The sentence someone would have written from the first reading. Built from data, not invented.
  function sentence(e, v){
    const m = M[e.sid]; v = (v==null?e.first:v);
    const when = " in "+q(e.period);
    if(e.sid==="sg-employment-change") return v>=0 ? "Employment rose by "+fmt(v,"persons")+when+"." : "Employment fell by "+fmt(-v,"persons")+when+".";
    if(e.sid==="sg-unemployment") return "Unemployment was "+fmt(v,"%")+when+".";
    const who = m.name==="Whole economy" ? "The economy" : m.name;
    const comp = m.kind==="vs a year earlier" ? " from a year earlier" : " from the previous quarter";
    if(v===0) return (m.name==="Whole economy"?"Growth":m.name+" output")+" stalled"+when+".";
    return who+(v>0?" grew ":" shrank ")+fmt(Math.abs(v),"%")+comp+when+".";
  }

  function el(tag,attrs,parent){ const n=document.createElementNS(NS,tag); for(const k in attrs) n.setAttribute(k,attrs[k]); if(parent) parent.appendChild(n); return n; }

  /**
   * Draw a figure's readings as a strip-chart trace. Holds are bone ink; each revision is a coloured jump
   * (amber = changed, red = the headline flipped). Returns helpers for animation.
   */
  function trace(svg, e, o){
    o = Object.assign({ W:600, H:240, m:{l:44,r:20,t:24,b:30}, x0:null, x1:CHECKED, end:CHECKED, axes:true, labels:true, dots:true, compact:false, yPad:.18, includeZero:true }, o||{});
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox","0 0 "+o.W+" "+o.H);
    const {W,H,m}=o;
    const vals=e.v.map(r=>r[0]);
    let lo=Math.min(...vals), hi=Math.max(...vals);
    if(o.includeZero && e.unit!=="persons"){ lo=Math.min(lo,0); hi=Math.max(hi,0); }
    if(o.y0!=null){ lo=o.y0; hi=o.y1; }
    else { const span=(hi-lo)||Math.max(Math.abs(hi)*.2,1); lo-=span*o.yPad; hi+=span*o.yPad; }
    const t0=d2t(o.x0||e.v[0][1]), t1=d2t(o.x1);
    const X=d=>m.l+(d2t(d)-t0)/(t1-t0)*(W-m.l-m.r);
    const Y=v=>m.t+(hi-v)/(hi-lo)*(H-m.t-m.b);
    const g={};
    g.axes=el("g",{},svg);
    if(o.axes){
      // horizontal grid + engraved y ticks
      const unitStep = e.unit==="persons" ? niceStep((hi-lo)/4) : niceStep((hi-lo)/5);
      for(let v=Math.ceil(lo/unitStep)*unitStep; v<=hi+1e-9; v+=unitStep){
        const y=Y(v); el("line",{x1:m.l,x2:W-m.r,y1:y,y2:y,class:Math.abs(v)<1e-9?"zero":"grid"},g.axes);
        el("line",{x1:m.l-6,x2:m.l,y1:y,y2:y,class:"tick"},g.axes);
        const t=el("text",{x:m.l-10,y:y+3.5,"text-anchor":"end"},g.axes);
        t.textContent = e.unit==="persons" ? (Math.round(v/1000)+"k") : (Math.abs(v)<1e-9?"0.0":(v<0?MINUS:"")+Math.abs(v).toFixed(unitStep<1?1:1));
      }
      // minor ticks along the baseline, one per week; month labels
      const base=H-m.b; el("line",{x1:m.l,x2:W-m.r,y1:base,y2:base,class:"tick"},g.axes);
      const start=new Date(t0), months=[];
      let d=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,1));
      while(d.getTime()<=t1){ months.push(new Date(d)); d=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,1)); }
      const pxPerMonth=(W-m.l-m.r)/((t1-t0)/(30.44*864e5));
      const every = pxPerMonth>50?1:pxPerMonth>26?2:3; const yrLab = pxPerMonth*every>64;
      for(let w=t0; w<=t1; w+=7*864e5){ const x=m.l+(w-t0)/(t1-t0)*(W-m.l-m.r); el("line",{x1:x,x2:x,y1:base,y2:base+3,class:"tick"},g.axes); }
      months.forEach((md,i)=>{
        const x=m.l+(md.getTime()-t0)/(t1-t0)*(W-m.l-m.r);
        el("line",{x1:x,x2:x,y1:base,y2:base+7,class:"tick"},g.axes);
        if(md.getUTCMonth()%every===0){
          const t=el("text",{x:x+4,y:base+18},g.axes);
          t.textContent = MON[md.getUTCMonth()].toUpperCase()+(md.getUTCMonth()===0&&yrLab?" ’"+String(md.getUTCFullYear()).slice(2):"");
        }
      });
    }
    // trace up to `end`
    const k=asOf(e,o.end);
    g.clip = el("clipPath",{id:"c"+Math.random().toString(36).slice(2)},svg);
    g.clipRect = el("rect",{x:0,y:0,width:W,height:H},g.clip);
    g.data=el("g",{"clip-path":"url(#"+g.clip.id+")"},svg);
    const pts=[], jumps=[];
    if(k>=0){
      let dPath="";
      for(let i=0;i<=k;i++){
        const x=X(e.v[i][1]), y=Y(e.v[i][0]);
        const xn = i<k ? X(e.v[i+1][1]) : X(o.end);
        dPath += (i===0?"M":"L")+x.toFixed(1)+" "+y.toFixed(1)+" H"+xn.toFixed(1)+" ";
        pts.push({x,y,xn,v:e.v[i][0],date:e.v[i][1],i});
        if(i>0 && e.v[i][0]!==e.v[i-1][0]){
          const a=e.v[i-1][0], b=e.v[i][0];
          jumps.push({x, ya:Y(a), yb:y, flip: differs(e,a)!==differs(e,b), i});
        }
      }
      el("path",{d:dPath,class:"hold"},g.data);
      jumps.forEach(j=>{ el("line",{x1:j.x,x2:j.x,y1:j.ya,y2:j.yb,class:"jump"+(j.flip?" flip":"")},g.data); });
      if(o.dots){
        pts.forEach((p,i)=>{
          const j=jumps.find(j=>j.i===p.i);
          el("circle",{cx:p.x,cy:p.y,r:o.compact?2.5:3.6,class:"dot"+(j?(j.flip?" flip":" chg"):"")},g.data);
        });
      }
      if(o.labels){
        // label the first reading and every change; skip if too close to the previous label
        let lastX=-1e9;
        pts.forEach((p,i)=>{
          const j=jumps.find(j=>j.i===p.i);
          if(i!==0 && !j) return;
          if(p.x-lastX<34) return;
          const up = !j || j.yb<j.ya;
          let ty = up ? p.y-12 : p.y+21;
          if(ty<m.t-6) ty=p.y+21; if(ty>H-m.b-4) ty=p.y-12;
          const tight = i===0 && pts[1] && pts[1].x-p.x<48 && p.x-m.l>40;
          const t=el("text",{x:tight?p.x-7:p.x+6,y:ty,"text-anchor":tight?"end":"start",class:"vlab"+(j?(j.flip?" flip":" chg"):"")},g.data);
          t.textContent=fmt(p.v,e.unit); lastX=p.x;
        });
      }
    }
    return { X, Y, pts, jumps, g, W, H, m, lo, hi, k,
      yAt(x){ let y=pts.length?pts[0].y:0; for(const p of pts){ if(p.x<=x) y=p.y; } return y; } };
  }
  function niceStep(raw){ const p=Math.pow(10,Math.floor(Math.log10(raw))); const n=raw/p; return (n<1.5?1:n<3?2:n<7?5:10)*p; }

  /** Animate a drawn trace like paper feeding under a pen. onPass(jump) fires as the pen crosses each revision. */
  function play(T, svg, opts){
    opts=opts||{}; const dur=opts.duration||2600;
    const {g,W,H,m}=T; const x0=m.l-2, x1=W-m.r+2;
    const glow=el("circle",{r:9,class:"penglow"},svg), pen=el("circle",{r:3.4,class:"pen"},svg);
    const passed=new Set();
    const ring=(j)=>{ for(let n=0;n<2;n++){ const r=el("circle",{cx:j.x,cy:j.yb,r:4,class:"ring"+(j.flip?" flip":"")},svg);
        r.animate([{r:4,opacity:.9},{r:26+n*10,opacity:0}],{duration:900+n*300,delay:n*140,easing:"cubic-bezier(.2,.7,.3,1)",fill:"forwards"}); } };
    const finish=()=>{ g.clipRect.setAttribute("width",W); const lx=T.pts.length?T.pts[T.pts.length-1].xn:x1; pen.setAttribute("cx",lx); pen.setAttribute("cy",T.yAt(lx)); glow.setAttribute("cx",lx); glow.setAttribute("cy",T.yAt(lx));
      opts.onFrame&&opts.onFrame(x1); T.jumps.forEach(j=>{ if(!passed.has(j)){ passed.add(j); opts.onPass&&opts.onPass(j,true);} }); opts.onDone&&opts.onDone(); };
    if(reduced()||opts.instant){ finish(); return; }
    const t0=performance.now();
    const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    function frame(now){
      const p=Math.min(1,(now-t0)/dur), x=x0+(x1-x0)*ease(p);
      g.clipRect.setAttribute("width",x); opts.onFrame&&opts.onFrame(x);
      const y=T.yAt(x); pen.setAttribute("cx",x); pen.setAttribute("cy",y); glow.setAttribute("cx",x); glow.setAttribute("cy",y);
      T.jumps.forEach(j=>{ if(x>=j.x && !passed.has(j)){ passed.add(j); ring(j); opts.onPass&&opts.onPass(j,false);} });
      if(p<1) requestAnimationFrame(frame); else finish();
    }
    g.clipRect.setAttribute("width",0);
    requestAnimationFrame(frame);
  }

  function bySlug(slug){ return (window.RP_DATA||[]).find(e=>e.slug===slug); }
  function figureHref(slug){ return "figure.html?f="+encodeURIComponent(slug); }
  function name(e){ const m=M[e.sid]; return m.name+", "+m.kind; }

  window.RP={CHECKED,MEASURES,M,QUARTERS,d2t,dateLong,stamp,q,qShort,fmt,fmtShort,fmtDelta,differs,flipWhy,asOf,changes,sentence,trace,play,bySlug,figureHref,name,reduced,el};
})();
