/* მანქანები და მოტო: ღილაკი, შესვლის ანიმაცია, ხმა, მარკებით ძებნა. იყენებს index.html-ის F, T, L ცვლადებს. */
(function(){
"use strict";
const HASH="#col-garage",KINDS=["Cars","CarKeys","Moto"],still=matchMedia("(prefers-reduced-motion:reduce)").matches;
const kind=f=>KINDS.find(k=>f[2]===k||(f.xc||[]).includes(k));
const BRANDS=[["Mercedes",/Mercedes/],["Porsche",/Porsche/],["BMW",/BMW/],["Ferrari",/Ferrari/],["Lamborghini",/Lamborghini|Hurac/],["Rolls-Royce",/Rolls/],["Koenigsegg",/Koenigsegg/],["Aston Martin",/Aston/],["Nissan",/Nissan/],["Chevrolet",/Chevrolet/],["Ford",/Ford/],["Ducati",/Ducati/],["Yamaha",/Yamaha/],["Kawasaki",/Kawasaki/]];
let brand="";

/* ძრავის ხმა: დაბალი, ღრმა, შორიდან */
function engine(ctx){
  const t=ctx.currentTime+.02,D=2.3,out=ctx.createGain();out.gain.value=.55;
  const lim=ctx.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=6;out.connect(lim).connect(ctx.destination);
  const sh=ctx.createWaveShaper(),c=new Float32Array(1024);for(let i=0;i<1024;i++)c[i]=Math.tanh(1.9*(i/512-1));sh.curve=c;
  const lp=ctx.createBiquadFilter();lp.type="lowpass";lp.Q.value=.9;const g=ctx.createGain();g.gain.value=0;sh.connect(lp).connect(g).connect(out);
  const env=(p,k)=>{p.setValueAtTime(44*k,t);p.exponentialRampToValueAtTime(118*k,t+.5);p.exponentialRampToValueAtTime(62*k,t+1.15);p.exponentialRampToValueAtTime(46*k,t+D)};
  [[1,"sawtooth",.45],[.5,"triangle",.5],[1.5,"triangle",.22],[2.005,"sine",.25]].forEach(([k,ty,v])=>{const o=ctx.createOscillator(),q=ctx.createGain();o.type=ty;q.gain.value=v;env(o.frequency,k);o.connect(q).connect(sh);o.start(t);o.stop(t+D+.1)});
  lp.frequency.setValueAtTime(180,t);lp.frequency.exponentialRampToValueAtTime(820,t+.5);lp.frequency.exponentialRampToValueAtTime(300,t+1.2);lp.frequency.exponentialRampToValueAtTime(140,t+D);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.7,t+.12);g.gain.linearRampToValueAtTime(.8,t+.5);g.gain.linearRampToValueAtTime(.45,t+1.2);g.gain.linearRampToValueAtTime(0,t+D);
}
window.__engine=engine;
let ac=null;
function sound(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const go=()=>engine(ac);ac.state==="suspended"?ac.resume().then(go):go()}catch(e){}}

/* შესვლა: ეკრანი ბნელდება, ოქროს ხაზი მანქანის კონტურს ხაზავს. სულ 2 წამი */
let busy=false;
function door(go,closed){
  if(still||!document.body.animate){go();return}
  if(busy)return;busy=true;
  const el=document.createElement("div");el.id="gdoor";el.setAttribute("aria-hidden","true");
  const car=document.querySelector(".eng .gcar").cloneNode(true),b=document.createElement("b");
  car.querySelector("linearGradient").id="ggold2";car.querySelectorAll("path").forEach(p=>{p.style.stroke="url(#ggold2)"});b.textContent=(document.querySelector(".eng b")||{}).textContent||"";el.append(car,b);document.body.append(el);
  let gone=false;const end=()=>{if(gone)return;gone=true;el.remove();busy=false},f={fill:"forwards"};
  el.animate([{opacity:closed?1:0},{opacity:1}],{duration:closed?1:260,...f});
  car.querySelectorAll("path").forEach((p,i)=>{p.setAttribute("pathLength","1");p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:900,delay:180+i*180,easing:"cubic-bezier(.45,0,.2,1)",...f})});
  b.animate([{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:500,delay:640,easing:"ease-out",...f});
  let went=false;const G=()=>{if(!went){went=true;go()}};
  setTimeout(G,300);setTimeout(()=>{if(gone)return;const a=el.animate([{opacity:1},{opacity:0}],{duration:480,easing:"ease-in",...f});a.onfinish=end;setTimeout(end,700)},1500);
  el.addEventListener("click",()=>{G();end()});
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
  const p=document.createElement("div");p.className="brands";p.setAttribute("role","group");p.setAttribute("aria-label",L==="en"?"Brands":"მარკები");
  const paint=()=>{p.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.b===brand)))};
  [["",/./],...BRANDS].forEach(([n,re])=>{if(!cs.some(c=>re.test(F[+c.dataset.f][0])))return;
    const b=document.createElement("button");b.type="button";b.dataset.b=n;b.textContent=n||(L==="en"?"All":"ყველა");
    b.addEventListener("click",()=>{brand=brand===n?"":n;paint();filter(g)});p.append(b)});
  paint();g.before(p);filter(g);
}
new MutationObserver(build).observe(document.body,{childList:true,subtree:true});build();

/* ღილაკი */
document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest(".eng");if(!a||e.metaKey||e.ctrlKey)return;
  e.preventDefault();if(busy)return;a.classList.add("on");sound();brand="";
  door(()=>{location.hash=HASH;a.classList.remove("on")})});
/* პირდაპირი ბმულით შემოსვლა (ინსტას ბიო) */
if(location.hash===HASH)door(()=>{},true);
})();
