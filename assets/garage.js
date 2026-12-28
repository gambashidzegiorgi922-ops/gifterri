/* GIFT ERRI CARS: გარაჟის ღილაკი, კარი, ხმა, მარკებით ძებნა. იყენებს index.html-ის F, T, L ცვლადებს. */
(function(){
"use strict";
const HASH="#col-garage",KINDS=["Cars","CarKeys","Moto"],still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const kind=f=>KINDS.find(k=>f[2]===k||(f.xc||[]).includes(k));
const BRANDS=[["Mercedes",/Mercedes/],["Porsche",/Porsche/],["BMW",/BMW/],["Ferrari",/Ferrari/],["Lamborghini",/Lamborghini|Hurac/],["Rolls-Royce",/Rolls/],["Koenigsegg",/Koenigsegg/],["Aston Martin",/Aston/],["Nissan",/Nissan/],["Chevrolet",/Chevrolet/],["Ford",/Ford/],["Ducati",/Ducati/],["Yamaha",/Yamaha/],["Kawasaki",/Kawasaki/]];
let brand="";

/* ძრავის ხმა: სტარტერი, აფეთქება, გაზი, ჩაქრობა */
function engine(ctx){
  const t=ctx.currentTime+.02,out=ctx.createGain();out.gain.value=.5;
  const lim=ctx.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=8;out.connect(lim).connect(ctx.destination);
  const nb=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const noise=(type,freq,q)=>{const s=ctx.createBufferSource();s.buffer=nb;const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=ctx.createGain();g.gain.value=0;s.connect(f).connect(g).connect(out);s.start(t);s.stop(t+2.9);return{f,g:g.gain}};
  /* სტარტერი */
  const st=noise("bandpass",900,1.2),so=ctx.createOscillator(),sg=ctx.createGain();so.type="sawtooth";so.frequency.value=150;sg.gain.value=0;so.connect(sg).connect(out);so.start(t);so.stop(t+.6);
  for(let i=0;i<5;i++){const a=t+i*.1;st.g.setValueAtTime(.02,a);st.g.linearRampToValueAtTime(.5,a+.03);st.g.linearRampToValueAtTime(.04,a+.095);sg.gain.setValueAtTime(.02,a);sg.gain.linearRampToValueAtTime(.22,a+.03);sg.gain.linearRampToValueAtTime(.03,a+.095);so.frequency.setValueAtTime(130,a);so.frequency.linearRampToValueAtTime(190,a+.09)}
  st.g.linearRampToValueAtTime(0,t+.55);sg.gain.linearRampToValueAtTime(0,t+.55);
  /* ძრავი */
  const s0=t+.5,shp=ctx.createWaveShaper(),c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/512-1;c[i]=Math.tanh(3.2*x)}shp.curve=c;
  const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.Q.value=2.5;const eg=ctx.createGain();eg.gain.value=0;shp.connect(lp).connect(eg).connect(out);
  const env=(p,k)=>{p.setValueAtTime(48*k,s0);p.exponentialRampToValueAtTime(205*k,s0+.42);p.exponentialRampToValueAtTime(96*k,s0+.85);p.exponentialRampToValueAtTime(150*k,s0+1.08);p.exponentialRampToValueAtTime(52*k,s0+2.1)};
  [[1,"sawtooth",.5],[.5,"square",.34],[1.503,"sawtooth",.2],[2.01,"triangle",.2]].forEach(([k,ty,v])=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=ty;g.gain.value=v;env(o.frequency,k);o.connect(g).connect(shp);o.start(s0);o.stop(s0+2.3)});
  lp.frequency.setValueAtTime(260,s0);lp.frequency.exponentialRampToValueAtTime(2300,s0+.4);lp.frequency.exponentialRampToValueAtTime(700,s0+.9);lp.frequency.exponentialRampToValueAtTime(1300,s0+1.08);lp.frequency.exponentialRampToValueAtTime(220,s0+2.1);
  eg.gain.setValueAtTime(0,s0);eg.gain.linearRampToValueAtTime(.75,s0+.06);eg.gain.linearRampToValueAtTime(.85,s0+.45);eg.gain.linearRampToValueAtTime(.55,s0+1.1);eg.gain.linearRampToValueAtTime(0,s0+2.2);
  const ex=noise("lowpass",420,.7);ex.g.setValueAtTime(0,s0);ex.g.linearRampToValueAtTime(.7,s0+.05);ex.g.linearRampToValueAtTime(.35,s0+.5);ex.g.linearRampToValueAtTime(0,s0+1.9);
}
window.__engine=engine;
let ac=null;
function sound(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const go=()=>engine(ac);ac.state==="suspended"?ac.resume().then(go):go()}catch(e){}}

/* რკინის კარი: ჩამოდის, გვერდი იცვლება, ადის. სულ 2 წამი */
let busy=false;
function door(go,closed){
  if(still||!document.body.animate){go();return}
  if(busy)return;busy=true;
  const el=document.createElement("div");el.id="gdoor";el.setAttribute("aria-hidden","true");
  el.innerHTML='<div class="hl"></div><div class="dr"><div class="lg"><img alt="" src="assets/b/ad7af97d32e1d6cd.png"><b>CARS</b></div></div>';
  document.body.append(el);
  const dr=el.querySelector(".dr"),hl=el.querySelector(".hl"),shut=closed?0:260;let gone=false;
  const end=()=>{if(gone)return;gone=true;el.remove();busy=false};
  dr.animate([{transform:closed?"none":"translateY(-101%)"},{transform:"none"}],{duration:shut||1,easing:"cubic-bezier(.5,0,.9,.6)",fill:"forwards"});
  setTimeout(()=>{go();
    dr.animate([{transform:"none",offset:0},{transform:"translateY(1.2%)",offset:.05},{transform:"none",offset:.1},{transform:"none",offset:.34},{transform:"translateY(-9%)",offset:.46},{transform:"translateY(-9%)",offset:.52},{transform:"translateY(-101%)",offset:1}],{duration:1260,easing:"ease-in-out",fill:"forwards"});
    hl.animate([{opacity:0,offset:0},{opacity:0,offset:.42},{opacity:.95,offset:.46},{opacity:.1,offset:.52},{opacity:1,offset:.58},{opacity:.85,offset:.75},{opacity:0,offset:1}],{duration:1480,fill:"forwards"});
    setTimeout(end,1480)},shut+30);
  el.addEventListener("click",end);
}

/* თემა: გარაჟი და გარაჟიდან გახსნილი ნამუშევრები */
let inG=false;
function theme(){const h=location.hash;inG=h===HASH||(inG&&/^#frame-/.test(h));document.documentElement.classList.toggle("gar",inG)}
theme();addEventListener("hashchange",()=>{theme();setTimeout(build,30)});

/* ნაწილები + მარკები */
function filter(g){
  const re=(BRANDS.find(b=>b[0]===brand)||[])[1];
  g.querySelectorAll(".card[data-f]").forEach(c=>{c.hidden=!!re&&!re.test(F[+c.dataset.f][0])});
  g.querySelectorAll(".gsub").forEach(h=>{let n=h.nextElementSibling,any=false;while(n&&!n.matches(".gsub")){if(!n.hidden)any=true;n=n.nextElementSibling}h.hidden=!any});
}
function build(){
  if(location.hash!==HASH)return;
  const g=document.querySelector("#gcp .gg");if(!g||g.querySelector(".gsub"))return;
  const cs=[...g.querySelectorAll(".card[data-f]")];if(!cs.length)return;
  const t=T[L==="en"?"en":"ka"].cats,out=c=>[...(window.OOS||[]),...(window.SOLD||[])].includes(F[+c.dataset.f][0])?1:0;
  KINDS.forEach(k=>{const r=cs.filter(c=>kind(F[+c.dataset.f])===k).sort((a,b)=>out(a)-out(b));if(!r.length)return;
    const h=document.createElement("h2");h.className="gsub";h.textContent=t[k];g.append(h,...r)});
  const p=document.createElement("div");p.className="plates";p.setAttribute("role","group");p.setAttribute("aria-label",L==="en"?"Brands":"მარკები");
  const paint=()=>{p.classList.toggle("sel",!!brand);p.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.b===brand)))};
  [["",/./],...BRANDS].forEach(([n,re])=>{if(!cs.some(c=>re.test(F[+c.dataset.f][0])))return;
    const b=document.createElement("button");b.type="button";b.dataset.b=n;const s=document.createElement("span");s.textContent=n||(L==="en"?"All":"ყველა");b.append(s);
    b.addEventListener("click",()=>{brand=brand===n?"":n;paint();filter(g)});p.append(b)});
  paint();g.before(p);filter(g);
}
new MutationObserver(build).observe(document.body,{childList:true,subtree:true});build();

/* ღილაკი */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest(".eng");if(!a||e.metaKey||e.ctrlKey)return;
  e.preventDefault();if(busy)return;a.classList.add("on");sound();brand="";
  setTimeout(()=>door(()=>{location.hash=HASH;a.classList.remove("on")}),still?0:230)});
/* პირდაპირი ბმულით შემოსვლა (ინსტას ბიო) */
if(location.hash===HASH)door(()=>{},true);
})();
