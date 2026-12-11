/* Calc tools: EMI, GST, units, currency, dates, split bill, themes, voice */
(() => {
"use strict";
/* ---------- pure helpers ---------- */
const W={zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,ek:1,do:2,teen:3,char:4,paanch:5,panch:5,chhe:6,saat:7,aath:8,nau:9,das:10};
const M={thousand:1e3,hazaar:1e3,hazar:1e3,lakh:1e5,lac:1e5,million:1e6,crore:1e7};
function speak2expr(s){
  s=s.toLowerCase().replace(/[०-९]/g,d=>"०१२३४५६७८९".indexOf(d)).replace(/(\d),(\d)/g,"$1$2")
   .replace(/square root of|square root|root of|\broot\b/g," √( ")
   .replace(/multiplied by|multiply by|\btimes\b|\binto\b|\bguna+\b/g," × ")
   .replace(/divided by|divide by|\bbhaa?g\b|\bby\b/g," ÷ ")
   .replace(/\bplus\b|\badd\b|\bjodo?\b|\baur\b/g," + ").replace(/\bminus\b|\bsubtract\b|\bghatao?\b/g," − ")
   .replace(/percentage|percent|pratishat|%/g," % ").replace(/\bx\b|\*/g," × ").replace(/\//g," ÷ ").replace(/-/g," − ").replace(/\bpoint\b/g," . ");
  const o=[];let cur=0,tot=0,run=false;
  const fl=()=>{if(run){o.push(tot+cur);cur=tot=0;run=false}};
  for(const w of s.split(/\s+/).filter(Boolean)){
    if(Object.hasOwn(W,w)){cur+=W[w];run=true}
    else if(w==="hundred"||w==="sau"){cur=(cur||1)*100;run=true}
    else if(Object.hasOwn(M,w)){tot+=(cur||1)*M[w];cur=0;run=true}
    else{fl();o.push(w)}
  }
  fl();
  return o.join("").replace(/[^0-9+−×÷%.√()]/g,"");
}
function ymd(a,b){let y=b.getFullYear()-a.getFullYear(),m=b.getMonth()-a.getMonth(),d=b.getDate()-a.getDate();
  if(d<0){m--;d+=new Date(b.getFullYear(),b.getMonth(),0).getDate()}if(m<0){y--;m+=12}return[y,m,d]}
const UNITS={
  Length:{m:1,km:1e3,cm:.01,mm:.001,mile:1609.344,yard:.9144,foot:.3048,inch:.0254},
  Weight:{kg:1,g:.001,mg:1e-6,quintal:100,tonne:1e3,pound:.45359237,ounce:.028349523},
  Area:{"sq m":1,"sq km":1e6,"sq ft":.09290304,"sq yard (gaj)":.83612736,acre:4046.8564224,hectare:1e4},
  Volume:{litre:1,mL:.001,"m³":1e3,"gallon (US)":3.785411784,"fl oz (US)":.0295735296},
  Speed:{"km/h":1,"m/s":3.6,mph:1.609344,knot:1.852},
  Temperature:{Celsius:1,Fahrenheit:1,Kelvin:1}
};
function convert(cat,v,f,t){
  if(cat==="Temperature"){
    const c=f==="Celsius"?v:f==="Fahrenheit"?(v-32)*5/9:v-273.15;
    return t==="Celsius"?c:t==="Fahrenheit"?c*9/5+32:c+273.15;
  }
  return v*UNITS[cat][f]/UNITS[cat][t];
}
const FB={USD:1,INR:88,EUR:.92,GBP:.79,AED:3.67,JPY:150,AUD:1.5,CAD:1.36,SGD:1.34,CNY:7.2,SAR:3.75,CHF:.88,PKR:280,BDT:120,NPR:140};
const THEMES={
  ocean:["Ocean","#0d1b2a","#14283d","#e6f0fa","#8aa4bd","#1d3a57","#e6f0fa","#2c5278","#e6f0fa","#e6f0fa","#0d1b2a","#33c3ff","#04121c","#183148"],
  forest:["Forest","#101a14","#17251c","#e8f2ea","#8ba396","#223629","#e8f2ea","#35503f","#e8f2ea","#e8f2ea","#101a14","#7ddc8a","#07140b","#1b2c21"],
  rose:["Rose","#f6e4e8","#fbeff2","#3a1620","#94606c","#ffffff","#3a1620","#ecc6cf","#3a1620","#5a2433","#ffffff","#d6336c","#ffffff","#f0d3da"],
  sand:["Sand","#e6dfcf","#f1ecdf","#2a261c","#7d7560","#faf7ef","#2a261c","#d4cab2","#2a261c","#3b3526","#ffffff","#c2571a","#ffffff","#dcd4be"],
  amoled:["Amoled","#000000","#0d0d0d","#ffffff","#888888","#161616","#ffffff","#2a2a2a","#ffffff","#ff9f0a","#000000","#ff9f0a","#000000","#111111"]
};
const VARS=["bg","panel","text","muted","num","num-t","fn","fn-t","op","op-t","eq","eq-t","sci"];
if(typeof document==="undefined"){globalThis.__t={speak2expr,ymd,convert};return}

/* ---------- DOM helpers ---------- */
const $=(s,r=document)=>r.querySelector(s);
const st={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const h=(t,a={},...c)=>{const e=document.createElement(t);for(const k in a){if(k==="class")e.className=a[k];else if(k.startsWith("on"))e.addEventListener(k.slice(2),a[k]);else e.setAttribute(k,a[k])}e.append(...c.flat().filter(x=>x!=null));return e};
const inr=n=>isFinite(n)?n.toLocaleString("en-IN",{maximumFractionDigits:2}):"–";
const num=v=>parseFloat(String(v).replace(/,/g,""))||0;
const F=(l,v,m="decimal",type="text")=>{const i=h("input",{type,inputmode:m,value:v,"aria-label":l});return{i,el:h("label",{class:"f"},h("span",{},l),i)}};
const S=(l,o,v)=>{const i=h("select",{"aria-label":l},o.map(x=>h("option",{value:x},x)));if(v)i.value=v;return{i,el:h("label",{class:"f"},h("span",{},l),i)}};
const R=(l,big)=>{const v=h("b",{},"–"),s=h("span",{},l);return{el:h("div",{class:"r"+(big?" big":"")},s,v),set:x=>v.textContent=x,lab:x=>s.textContent=x}};
const on=(els,fn)=>{els.forEach(e=>e.addEventListener("input",fn));fn()};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const D=v=>{const[a,b,c]=(v||today()).split("-").map(Number);return new Date(a,b-1,c)};
const days=(a,b)=>(Date.UTC(b.getFullYear(),b.getMonth(),b.getDate())-Date.UTC(a.getFullYear(),a.getMonth(),a.getDate()))/864e5;

const css=Object.entries(THEMES).map(([n,v])=>`:root[data-theme="${n}"]{${VARS.map((k,i)=>`--${k}:${v[i+1]}`).join(";")};--shadow:0 2px 0 rgba(0,0,0,.3)}`).join("")+`
.bar button{padding:8px}
.tp{position:fixed;inset:0;z-index:20;background:var(--bg);color:var(--text);display:flex;flex-direction:column;align-items:center;font-family:inherit;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0)}
.th{width:100%;max-width:440px;display:flex;align-items:center;gap:8px;padding:10px 12px;font-size:20px}
.th button{background:var(--panel);color:var(--text);border:0;border-radius:12px;padding:8px 12px;font:600 15px inherit;font-family:inherit;cursor:pointer}
.tb{width:100%;max-width:440px;overflow:auto;padding:4px 12px 24px;-webkit-overflow-scrolling:touch;flex:1}
.tb h3{margin:18px 0 6px;font-size:16px;color:var(--muted)}
.f{display:block;margin:10px 0}.f span{display:block;font-size:14px;color:var(--muted);margin-bottom:4px}
.f input,.f select{width:100%;font:500 19px inherit;font-family:inherit;padding:12px;border-radius:14px;border:2px solid transparent;background:var(--panel);color:var(--text);-webkit-user-select:text;user-select:text;appearance:none}
.f input:focus,.f select:focus{outline:none;border-color:var(--eq)}
.r{display:flex;justify-content:space-between;gap:12px;padding:12px 4px;border-bottom:1px solid rgba(128,128,128,.25)}
.r span{color:var(--muted)}.r b{font-variant-numeric:tabular-nums;text-align:right}
.r.big{font-size:22px}.r.big b{color:var(--eq)}
.row{display:block;width:100%;text-align:left;background:var(--panel);color:var(--text);border:0;border-radius:16px;padding:14px 16px;margin:8px 0;font-family:inherit;cursor:pointer}
.row b{display:block;font-size:18px}.row small{color:var(--muted);font-size:14px}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0}
.chips button,.sw{background:var(--panel);color:var(--text);border:2px solid transparent;border-radius:999px;padding:8px 14px;font:600 15px inherit;font-family:inherit;cursor:pointer}
.chips button[aria-pressed="true"],.sw[aria-pressed="true"]{border-color:var(--eq)}
.sg{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.sw{border-radius:16px;padding:18px 12px;text-align:center;font-size:17px}
.note{color:var(--muted);font-size:13px;margin-top:10px}
.toast{display:none;position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0));transform:translateX(-50%);max-width:90%;background:var(--op);color:var(--op-t);padding:12px 18px;border-radius:16px;z-index:30;font-size:16px;text-align:center}
.mic{animation:pulse 1s infinite alternate}@keyframes pulse{to{opacity:.4}}
@media (prefers-reduced-motion:reduce){.mic{animation:none}}`;
document.head.append(h("style",{},css));

/* ---------- panel framework ---------- */
let pan;
const close=()=>{pan&&pan.remove();pan=null};
function open(title,build,back){
  close();const body=h("div",{class:"tb"});
  pan=h("div",{class:"tp",role:"dialog","aria-label":title},h("div",{class:"th"},h("button",{onclick:back||close},back?"‹ Tools":"Close"),h("b",{},title)),body);
  document.body.append(pan);build(body);
}
let tt;const toast=(m,ms=0)=>{const e=$(".toast")||document.body.appendChild(h("div",{class:"toast",role:"status"}));e.textContent=m;e.style.display="block";clearTimeout(tt);if(ms)tt=setTimeout(()=>e.style.display="none",ms)};
const hide=()=>{const e=$(".toast");if(e)e.style.display="none"};

/* ---------- tools ---------- */
function emi(b){
  const P=F("Loan amount (₹)","500000"),Rt=F("Interest rate (% per year)","9"),N=F("Tenure","5"),U=S("Tenure unit",["Years","Months"]);
  const e=R("Monthly EMI",1),ti=R("Total interest"),tp=R("Total payment");
  b.append(P.el,Rt.el,N.el,U.el,e.el,ti.el,tp.el);
  on([P.i,Rt.i,N.i,U.i],()=>{
    const p=num(P.i.value),r=num(Rt.i.value)/1200,n=Math.round(num(N.i.value)*(U.i.value==="Years"?12:1));
    if(!p||!n){[e,ti,tp].forEach(x=>x.set("–"));return}
    const m=r?p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1):p/n;
    e.set("₹ "+inr(m));ti.set("₹ "+inr(m*n-p));tp.set("₹ "+inr(m*n));
  });
}
function gst(b){
  const A=F("Amount (₹)","1000"),Rt=S("GST rate (%)",["5","12","18","28"],"18"),Md=S("Mode",["Add GST","Remove GST (price includes GST)"]);
  const base=R("Amount before GST"),g=R("GST"),cg=R("CGST (half)"),sg=R("SGST (half)"),tot=R("Total",1);
  const P=F("Price (₹)","2000"),Dc=F("Discount (%)","25"),sv=R("You save"),fin=R("Final price",1);
  b.append(A.el,Rt.el,Md.el,base.el,g.el,cg.el,sg.el,tot.el,h("h3",{},"Discount"),P.el,Dc.el,sv.el,fin.el);
  on([A.i,Rt.i,Md.i],()=>{
    const a=num(A.i.value),r=num(Rt.i.value)/100,add=Md.i.value==="Add GST";
    const bs=add?a:a/(1+r),gs=add?a*r:a-bs;
    base.set("₹ "+inr(bs));g.set("₹ "+inr(gs));cg.set("₹ "+inr(gs/2));sg.set("₹ "+inr(gs/2));tot.set("₹ "+inr(bs+gs));
  });
  on([P.i,Dc.i],()=>{const p=num(P.i.value),s=p*num(Dc.i.value)/100;sv.set("₹ "+inr(s));fin.set("₹ "+inr(p-s))});
}
function units(b){
  const C=S("Category",Object.keys(UNITS),"Length"),V=F("Value","1"),A=S("From",[]),B=S("To",[]),o=R("Result",1);
  b.append(C.el,V.el,A.el,B.el,o.el);
  const fill=()=>{const k=Object.keys(UNITS[C.i.value]);[A.i,B.i].forEach((s,j)=>{s.replaceChildren(...k.map(x=>h("option",{value:x},x)));s.value=k[j]||k[0]});calc()};
  const calc=()=>{const r=convert(C.i.value,num(V.i.value),A.i.value,B.i.value);o.set(isFinite(r)?Number(r.toPrecision(10)).toLocaleString("en-IN",{maximumFractionDigits:8})+" "+B.i.value:"–")};
  C.i.addEventListener("change",fill);[V.i,A.i,B.i].forEach(e=>e.addEventListener("input",calc));fill();
}
async function getRates(){
  let c=st.get("calc.fx",null);
  if(!c||Date.now()-c.t>6*36e5){
    try{const r=await fetch("https://open.er-api.com/v6/latest/USD"),j=await r.json();if(j.rates){c={t:Date.now(),r:j.rates};st.set("calc.fx",c)}}catch{}
  }
  return c?{r:c.r,t:c.t,live:true}:{r:FB,live:false};
}
function currency(b){
  const L=Object.keys(FB),A=F("Amount","1000"),X=S("From",L,"USD"),Y=S("To",L,"INR"),o=R("Converted",1),n=h("p",{class:"note"},"Loading rates…");
  const sw=h("button",{class:"sw",onclick:()=>{const t=X.i.value;X.i.value=Y.i.value;Y.i.value=t;calc()}},"Swap currencies");
  b.append(A.el,X.el,Y.el,sw,o.el,n);
  let rt=FB;const calc=()=>{const v=num(A.i.value)/rt[X.i.value]*rt[Y.i.value];o.set(isFinite(v)?v.toLocaleString("en-IN",{maximumFractionDigits:2})+" "+Y.i.value:"–")};
  [A.i,X.i,Y.i].forEach(e=>e.addEventListener("input",calc));calc();
  getRates().then(x=>{rt=x.r;n.textContent=x.live?"Rates updated "+new Date(x.t).toLocaleString():"Offline estimate only, real rates will differ. Connect to the internet and reopen for live rates.";calc()});
}
function dates(b,age){
  const A=F(age?"Date of birth":"From date",age?"2000-01-01":today(),"none","date"),B=F(age?"Age on":"To date",today(),"none","date");
  const r1=R(age?"Age":"Difference",1),r2=R("Total days"),r3=R(age?"Next birthday in":"Total weeks");
  b.append(A.el,B.el,r1.el,r2.el,r3.el);
  on([A.i,B.i],()=>{
    let a=D(A.i.value),z=D(B.i.value);if(a>z&&!age)[a,z]=[z,a];
    if(a>z){[r1,r2,r3].forEach(x=>x.set("–"));r1.set("Birth date is after the chosen date");return}
    const[y,m,d]=ymd(a,z),dd=days(a,z);
    r1.set(`${y}y ${m}m ${d}d`);r2.set(dd.toLocaleString("en-IN"));
    if(age){let nb=new Date(z.getFullYear(),a.getMonth(),a.getDate());if(nb<z)nb.setFullYear(z.getFullYear()+1);const n=days(z,nb);r3.set(n===0?"Today!":n+" days")}
    else r3.set((dd/7).toFixed(1));
  });
}
function split(b){
  const A=F("Bill amount (₹)","1200"),T=F("Tip (%)","10"),N=F("People","3","numeric"),tip=R("Tip"),tot=R("Total bill"),per=R("Each person pays",1);
  const chips=h("div",{class:"chips"},[0,5,10,15,20].map(p=>h("button",{onclick:()=>{T.i.value=p;T.i.dispatchEvent(new Event("input"))}},p+"%")));
  b.append(A.el,T.el,chips,N.el,tip.el,tot.el,per.el);
  on([A.i,T.i,N.i],()=>{const a=num(A.i.value),t=a*num(T.i.value)/100,n=Math.max(1,Math.round(num(N.i.value)));tip.set("₹ "+inr(t));tot.set("₹ "+inr(a+t));per.set("₹ "+inr((a+t)/n))});
}
function themes(b){
  const cur=st.get("calc.theme","auto"),g=h("div",{class:"sg"});
  const all=[["auto","Auto"],["light","Light"],["dark","Dark"],...Object.entries(THEMES).map(([k,v])=>[k,v[0]])];
  all.forEach(([k,l])=>{const s=h("button",{class:"sw","aria-pressed":String(k===cur),onclick:()=>{window.__calc.applyTheme(k);g.querySelectorAll(".sw").forEach(x=>x.setAttribute("aria-pressed","false"));s.setAttribute("aria-pressed","true")}},l);
    if(THEMES[k]){s.style.background=THEMES[k][1];s.style.color=THEMES[k][3]}g.append(s)});
  b.append(g);
}

/* ---------- voice ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec,listening=false;
function voice(){
  if(!SR){toast("Voice input isn't supported in this browser. Try Chrome on Android or Safari on iPhone.",4000);return}
  if(listening){rec&&rec.stop();return}
  rec=new SR();rec.lang=st.get("calc.vlang","en-IN");rec.interimResults=true;rec.maxAlternatives=1;
  let text="",final=false;listening=true;$("#voiceBtn").classList.add("mic");toast("Listening… say “12 plus 5 percent”");
  rec.onresult=e=>{text=[...e.results].map(r=>r[0].transcript).join(" ");final=e.results[e.results.length-1].isFinal;toast("“"+text+"”")};
  rec.onerror=e=>{toast(e.error==="not-allowed"?"Microphone is blocked. Allow mic access for this site.":"Couldn't hear that. Try again.",3500);text=""};
  rec.onend=()=>{
    listening=false;$("#voiceBtn").classList.remove("mic");
    if(!text)return;
    const ex=speak2expr(text);
    if(!ex){toast("Didn't catch a calculation. Try “12 plus 5 percent”.",3500);return}
    hide();window.__calc.set(ex);window.__calc.press("=");
  };
  try{rec.start()}catch{listening=false;hide()}
}

/* ---------- menu ---------- */
const TOOLS=[
  ["EMI calculator","Monthly EMI, total interest, total payment",emi],
  ["GST & discount","Add or remove GST, CGST/SGST split, sale price",gst],
  ["Unit converter","Length, weight, area, volume, speed, temperature",units],
  ["Currency converter","Live rates when online",currency],
  ["Age calculator","Exact age and next birthday",b=>dates(b,true)],
  ["Date difference","Days, weeks, years between two dates",b=>dates(b,false)],
  ["Split bill & tip","Per-person amount with tip",split],
  ["Themes","Light, dark and colour themes",themes]
];
function menu(){
  open("Tools",b=>{
    TOOLS.forEach(([t,d,f])=>b.append(h("button",{class:"row",onclick:()=>open(t,x=>f(x),menu)},h("b",{},t),h("small",{},d))));
    const lg=()=>st.get("calc.vlang","en-IN")==="hi-IN"?"Hindi":"English";
    const vl=h("button",{class:"row"},h("b",{},"Voice language"),h("small",{},lg()+" (tap to change)"));
    vl.onclick=()=>{st.set("calc.vlang",lg()==="Hindi"?"en-IN":"hi-IN");vl.lastChild.textContent=lg()+" (tap to change)"};
    b.append(vl,h("p",{class:"note"},"Voice: say numbers and words like “plus”, “minus”, “into”, “divide”, “percent”, “square root of”. Hindi mode understands जोड़, घटाओ, गुना, भाग and digits."));
  });
}
$("#toolsBtn").onclick=menu;$("#voiceBtn").onclick=voice;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&pan)close()});
})();
