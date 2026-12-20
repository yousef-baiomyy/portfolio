/* Hero data-pipeline animation (canvas 2D). Source: portfolio-hero/anim.js, wrapped as a module.
   startHeroPipeline(hero, canvas) starts it and returns a stop function. Colours come from CSS vars on the hero. */
/* eslint-disable */
export function startHeroPipeline(hero,cv){
const ctx=cv.getContext('2d'),cap=null;
const chipEls=[],bars=[];
let stopped=false,rafId=0;
const offs=[];
const on=(t,ev,fn,o)=>{t.addEventListener(ev,fn,o);offs.push(()=>t.removeEventListener(ev,fn,o))};
const mode=cv.dataset.mode||'preview';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const eio=t=>t<.5?4*t*t*t:1-((-2*t+2)**3)/2;
const eout=t=>1-(1-t)**3;
const ein=t=>t*t*t;
const back=t=>{const c=1.9;return 1+(c+1)*((t-1)**3)+c*((t-1)**2)};
const bez=(a,c,b,t)=>{const u=1-t;return u*u*a+2*u*t*c+t*t*b};
const bezd=(a,c,b,t)=>2*(1-t)*(c-a)+2*t*(b-c);
const cub=(a,b,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d};

let vw=1,vh=1,dpr=1,base=1,fy=0,fx=0,fxs=0,L=12,qual=2,dark=false,time=0,vis=true,phone=false,POOL=800;
const C={},T={x:0,y:0,sc:1,roll:0,fx:0,fy:0},par={x:0,y:0};
let glow=null,glowHot=null,pat=null,punch=0;

function rgba(hex,a){const n=parseInt(hex.slice(1,7),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}
function sprite(col){
  const c=document.createElement('canvas');c.width=c.height=64;
  const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,rgba(col,1));gr.addColorStop(.3,rgba(col,.5));gr.addColorStop(1,rgba(col,0));
  g.fillStyle=gr;g.fillRect(0,0,64,64);return c;
}
function readCol(){
  const s=getComputedStyle(hero);
  for(const k of['bg','bg2','ink','mute','faint','panel','panel2','acc','hot','blue','r1','r2','r3','f1','f2','f3','d1','d2','d3','l1','l2','l3'])C[k]=s.getPropertyValue('--'+k).trim();
  dark=s.getPropertyValue('--dark').trim()==='1';
  glow=sprite(C.acc);glowHot=sprite(C.hot);
  const pc=document.createElement('canvas');pc.width=pc.height=28;
  const p=pc.getContext('2d');p.fillStyle=C.faint;p.fillRect(13,13,2,2);
  pat=ctx.createPattern(pc,'repeat');
  if(vw>1)buildEnv();
  if(reduce)draw();
}

/* ---------- camera ---------- */
const shots=[
  {x:-1820,y:0,z:1,d:'Keys leave the auth core one by one, then all at once. Each unlocks an API gateway, and every file that reaches an open gateway becomes a stream of rows.'},
  {x:-860,y:-190,z:.96,d:'A live lane runs beside the batch flow: app and IoT events stream through a Kafka topic in real time, while the batch files are still on their way.'},
  {x:0,y:-20,z:1.06,d:'The ETL works like a magnet: it pulls thousands of raw rows in, checks them, drops duplicates and casts every field to the right type.'},
  {x:720,y:-10,z:1.04,d:'Before anything is loaded, a data quality gate checks every row for nulls, duplicates, ranges and schema. Bad rows are rejected in red and kept in quarantine.'},
  {x:1550,y:-50,z:1,d:'Clean rows pour into the warehouse, and the star schema builds itself up batch by batch: one fact table and four dimensions.'},
  {x:2550,y:-40,z:1,d:'The warehouse serves dashboards that update live, so the data ends up as a decision, not just a table.'},
  {x:3330,y:-95,z:1,d:'Everything is collected into a lakehouse, refined from raw to clean to business-ready, and uploaded to the cloud: Azure, AWS or Google Cloud.'},
  {x:740,y:-70,z:.3,d:'The whole pipeline runs inside the cloud, and an Airflow DAG conducts it, starting each stage on time. Drag sideways to move along it, and tap to drop new data in.'}
];
const cam={x:shots[0].x,y:shots[0].y,z:1};
let si=0,pt=0,from={x:cam.x,y:cam.y,z:cam.z},manual=0,rollDir=1;
const HOLD=5,TR=2.1,WHOLE=7;
function setChip(){
  chipEls.forEach((b,i)=>{b.setAttribute('aria-pressed',i===si);if(i!==si&&bars[i])bars[i].style.transform='scaleX(0)'});
  if(cap)cap.textContent=shots[si].d;
}
function go(i){
  const prev=si;
  from={x:cam.x,y:cam.y,z:cam.z};si=(i+shots.length)%shots.length;pt=0;manual=0;rollDir=si>prev?1:-1;setChip();
  if(si===0)plan();
  if(reduce){const s=shots[si];cam.x=s.x;cam.y=s.y;cam.z=s.z;env=envTarget();dag.act=si===WHOLE?7:Math.min(si,6);dag.tr=1;srv.g=1;draw()}
}
function camStep(dt){
  if(manual>0){
    manual-=dt;
    if(manual<=0){let b=0,bd=1e9;for(let i=0;i<WHOLE;i++){const d=Math.abs(shots[i].x-cam.x);if(d<bd){bd=d;b=i}}
      from={x:cam.x,y:cam.y,z:cam.z};si=b;pt=-.6;setChip();if(b===0&&dir.c>12)plan()}
    T.roll*=.9;return;
  }
  pt+=dt;
  const s=shots[si],r=clamp(pt/TR,0,1),k=eio(r);
  cam.x=lerp(from.x,s.x,k);cam.y=lerp(from.y,s.y,k);
  cam.z=Math.exp(lerp(Math.log(from.z),Math.log(s.z),k));
  T.roll=Math.sin(r*Math.PI)*.022*rollDir;
  if(bars[si])bars[si].style.transform=`scaleX(${clamp(pt/(TR+HOLD),0,1)})`;
  if(pt>TR+HOLD)go(si+1);
}

function resize(){
  const r=hero.getBoundingClientRect();vw=r.width;vh=r.height;
  phone=vw<700;
  dpr=Math.min(devicePixelRatio||1,phone?1.75:2,qual);
  cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);
  const bg=mode==='bg';
  base=phone?vw/780:bg?Math.min(vw/1300,vh/700):Math.min(vw/1120,vh/680);
  fy=phone?vh*(bg?.3:.33):vh*(bg?.47:.44);
  L=Math.max(10,12.5/base);
  POOL=(phone?520:900)*(qual<2?.6:1);
  shots[WHOLE].z=Math.min(1,(vw*.94)/(5850*base));
  if(!fxs)fxs=phone?vw/2:vw*(mode==='bg'?.68:.6);
  buildPaths();buildEnv();
  bandY=mode==='bg'?(phone?96:116):(phone?72:80);
  if(reduce)draw();
}

/* ---------- world layout ---------- */
const PX=-1560,VX=-1760,VY=300;
const EX=-175,BX=175,MH=78,CH=46;
const OX=1550,OY=60,TW=80,TH=40,BH=36;
const MX0=3160,MX1=3450,LY=[205,115,25],CX=3350,CY=-215;
const SRC={x:-1250,y:-405},KX=-820,KY=-360,KW=330,KH=128,KROW=[-38,0,38];
const QX=720,QW=128,QH=248,BIN={x:QX+200,y:190};
const SX=2550,SY=-30,SW=540,SH=360;
let bandY=110;
const LAYERS=[['bronze','raw'],['silver','cleaned'],['gold','business-ready']];
const cloud={kick:0};
let bgGrad=null;
const gw=()=>Math.max(124,8*L),gh=()=>Math.max(60,3.7*L);
const ports=[-175,0,175].map((y,i)=>({y,ep:['/orders','/customers','/products'][i],open:0,u:0,pulse:0,flash:0,em:0,spin:0,keyOut:0}));
const lockPos=p=>({x:PX-gw()/2,y:p.y});

/* ---------- director: the rhythm ---------- */
const dir={c:0,i:0,ev:[],hot:0};
function plan(){
  dir.c=0;dir.i=0;dir.hot=0;uploaded=0;dq.bin=0;dq.pass=0;dq.rej=0;
  ports.forEach((p,n)=>{if(p.open){p.open=0;notes.push({x:PX,y:p.y-gh()/2-L*1.3,s:'token expired',t:-n*.15})}});
  const ev=[[.35,'key',0,1.75],[2.25,'key',1,.95],[3.35,'punch']];
  for(let n=0;n<12;n++)ev.push([3.2+n*.085,'key',n%3,.5+Math.random()*.12]);
  ev.push([3.9,'hot',1],[14,'hot',0]);
  dir.ev=ev.sort((a,b)=>a[0]-b[0]);
}
function dirStep(dt){
  dir.c+=dt;
  while(dir.i<dir.ev.length&&dir.ev[dir.i][0]<=dir.c){
    const e=dir.ev[dir.i++];
    if(e[1]==='key')sendKey(ports[e[2]],e[3]);
    else if(e[1]==='hot')dir.hot=e[2];
    else if(e[1]==='punch'){if(Math.abs(cam.x-shots[0].x)<500)punch=1;vault.spin=1}
    else if(e[1]==='close'){const p=ports[e[2]];if(p.open){p.open=0;say(PX,p.y-gh()/2-L*1.3,'token expired')}}
  }
  if(dir.c>120)plan();
}

/* ---------- keys ---------- */
const keyShape=new Path2D();
{const k=keyShape;k.arc(-12,0,8.5,0,6.283);k.moveTo(-8.6,0);k.arc(-12,0,3.8,0,6.283,true);
 k.rect(-4.5,-2.4,22,4.8);k.rect(9,2.4,3.2,4.8);k.rect(14.2,2.4,3.2,6.6);}
const keys=[],shocks=[],vault={pulse:0,spin:0,rot:0};
function sendKey(p,dur){
  const lp=lockPos(p);vault.pulse=1;
  keys.push({p,dur,t:0,ins:0,h:[],cx:(VX+lp.x)/2-rnd(120,240)*(dur>1?1:.6),cy:(VY+lp.y)/2+rnd(-60,80),fast:dur<.8});
}
function keyAt(k,t){
  const lp=lockPos(k.p),ex=lp.x-L*1.9,e=k.fast?eio(clamp(t,0,1)):eio(clamp(t,0,1));
  return{x:bez(VX,k.cx,ex,e),y:bez(VY,k.cy,lp.y,e),a:Math.atan2(bezd(VY,k.cy,lp.y,e),bezd(VX,k.cx,ex,e))};
}
function stepKeys(dt){
  for(let i=keys.length-1;i>=0;i--){
    const k=keys[i];
    if(k.t<1){k.t=Math.min(1,k.t+dt/k.dur);const q=keyAt(k,k.t);k.x=q.x;k.y=q.y;k.a=q.a;if(k.t>=1)k.a0=k.a}
    else{
      const was=k.ins;k.ins+=dt/(k.fast?.22:.38);
      const lp=lockPos(k.p),e=eout(clamp(k.ins/.5,0,1));
      k.x=lerp(lp.x-L*1.9,lp.x-L*1.05,e);k.y=lp.y;
      k.a=k.a0*(1-e)+(k.ins>.45?back(clamp((k.ins-.45)/.4,0,1))*Math.PI/2:0);
      if(was<.6&&k.ins>=.6){const p=k.p;if(!p.open){p.open=1}p.flash=1;p.spin=1;
        shocks.push({x:lp.x,y:lp.y,t:0,R:L*(k.fast?3.2:4.5)});burst(lp.x,lp.y,k.fast?8:16,k.fast?180:220,14)}
      if(k.ins>=1.25){keys.splice(i,1);continue}
    }
    k.h.push(k.x,k.y);if(k.h.length>(k.fast?28:36))k.h.splice(0,2);
  }
  vault.pulse=Math.max(0,vault.pulse-dt*2.5);vault.spin=Math.max(0,vault.spin-dt*.35);
  vault.rot+=dt*(.4+vault.spin*6+vault.pulse*1.5);
  for(let i=shocks.length-1;i>=0;i--){shocks[i].t+=dt/.6;if(shocks[i].t>=1)shocks.splice(i,1)}
}

/* ---------- files ---------- */
const KINDS=['CSV','XLSX','JSON','XML','LOG','SQL','CSV','JSON'];
const files=[],raws=[],blocks=[],sparks=[],notes=[];
let fileT=1.4;
function home(f){
  for(let n=0;n<24;n++){
    f.hx=rnd(-2160,-1900);f.hy=rnd(-235,235);
    if(files.every(o=>o===f||Math.hypot(o.hx-f.hx,o.hy-f.hy)>Math.max(70,4.4*L)))break;
  }
  f.ph=rnd(0,7);
}
for(let i=0;i<14;i++){const f={k:KINDS[i%KINDS.length],st:0,a:1,t:0,s:1,r:0,x:0,y:0};files.push(f);home(f);f.x=f.hx;f.y=f.hy}
function say(x,y,s,c){notes.push({x,y,s,t:0,c})}
function burst(x,y,n,sp,sz){for(let i=0;i<n&&sparks.length<240;i++){const a=rnd(0,6.283),v=rnd(.3,1)*sp;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,ml:rnd(.35,.8),s:sz*rnd(.6,1.2)})}}
function stepFiles(dt){
  fileT-=dt;
  const open=ports.filter(p=>p.open);
  if(fileT<=0&&open.length&&raws.length<70){
    fileT=dir.hot?rnd(.08,.16):rnd(.45,.8);
    const idle=files.filter(f=>f.st===0);
    if(idle.length){const f=idle[Math.random()*idle.length|0],p=open[Math.random()*open.length|0];
      f.st=1;f.t=0;f.p=p;f.d=dir.hot?rnd(.5,.7):rnd(.85,1.05);f.sx=f.x;f.sy=f.y;f.cx=(f.x+PX)/2;f.cy=Math.min(f.y,p.y)-rnd(80,180);f.r0=f.r}
  }
  for(const f of files){
    if(f.st===1){
      f.t+=dt/f.d;const e=eio(clamp(f.t,0,1));
      f.x=bez(f.sx,f.cx,PX-gw()*.1,e);f.y=bez(f.sy,f.cy,f.p.y,e);
      f.r=f.r0*(1-e)+Math.sin(e*Math.PI)*.9;f.s=1-.78*e;f.a=e>.85?(1-e)/.15:1;
      if(f.t>=1){
        const p=f.p;
        if(p.open){p.pulse=1;for(let i=0;i<2;i++)spawnRaw(PX+gw()/2+6,p.y+rnd(-8,8),rnd(90,160),rnd(-50,50))}
        else{burst(PX,p.y,8,120,10);say(PX,p.y-gh()/2-L*1.3,'401')}
        home(f);f.x=f.hx;f.y=f.hy;f.st=2;f.t=0;f.s=1;f.a=0;
      }
    }else{
      f.x=f.hx+Math.sin(time*.6+f.ph)*7;f.y=f.hy+Math.cos(time*.8+f.ph*1.3)*9;f.r=Math.sin(time*.5+f.ph)*.12;f.s=1;
      if(f.st===2){f.t+=dt/.6;f.a=clamp(f.t,0,1);if(f.t>=1)f.st=0}else f.a=1;
    }
  }
}

/* ---------- packets: thousands of rows ---------- */
const DIMS=[[0,-4,'dim_date'],[4,0,'dim_product'],[0,4,'dim_customer'],[-4,0,'dim_location']];
const gp=(i,j,k)=>({x:OX+(i-j)*TW/2,y:OY+(i+j)*TH/2-k*BH});
let paths=[],outs=[];
function buildPaths(){
  const w=gw();
  paths=ports.map(p=>[PX+w/2,p.y,PX+w/2+300,p.y*1.05,EX-300,p.y*.25,EX-4,p.y*.05]);
  const ends=[{x:OX,y:OY-3*BH-TH}].concat(DIMS.map(([i,j])=>{const g=gp(i,j,4);return{x:g.x,y:g.y-TH*.6}}));
  outs=ends.map((e,n)=>[QX+QW/2+6,0,QX+260,-60-n*12,e.x-160-n*30,e.y-240-n*20,e.x,e.y]);
  lakes=ends.map((e,n)=>[e.x,e.y,e.x+700,-720-n*10,MX0-60,-420+n*12,MX0-40,LY[0]]);
  serves=ends.map((e,n)=>[e.x,e.y,e.x+240,e.y-230-n*14,SX-SW/2-320,SY-120+(n%3)*50,SX-SW/2+4,SY-40+(n%3)*45]);
  sA=KROW.map(r=>[SRC.x+28,SRC.y,SRC.x+230,SRC.y,KX-KW/2-200,KY+r,KX-KW/2+10,KY+r]);
  sB=KROW.map((r,n)=>[KX+KW/2-10,KY+r,KX+KW/2+440,KY+r-60,QX-560,-450+n*10,QX-QW/2-4,-62+n*16]);
  zig=[[MX0,LY[0]],[MX1,LY[0]],[MX1,LY[1]],[MX0,LY[1]],[MX0,LY[2]],[MX1,LY[2]]];
  zl=[0];for(let i=1;i<zig.length;i++)zl.push(zl[i-1]+Math.hypot(zig[i][0]-zig[i-1][0],zig[i][1]-zig[i-1][1]));
  upP=[MX1,LY[2],MX1+150,LY[2]-80,CX+90,CY+190,CX+30,CY+40];
  bgGrad=ctx.createRadialGradient(vw*.6,vh*.42,0,vw*.6,vh*.42,Math.max(vw,vh)*.85);bgGrad.addColorStop(0,C.bg2);bgGrad.addColorStop(1,C.bg);
}
let lakes=[],zig=[],zl=[],upP=[],serves=[],sA=[],sB=[];
function zigAt(t,o,out){const d=t*zl[zl.length-1];let i=1;while(i<zl.length-1&&zl[i]<d)i++;
  const a=zig[i-1],b=zig[i],f=clamp((d-zl[i-1])/(zl[i]-zl[i-1]),0,1);out.x=lerp(a[0],b[0],f);out.y=lerp(a[1],b[1],f);
  if(a[1]===b[1])out.y+=o*9;else out.x+=o*9;return i-1}
const pk=[];
let tpCount=0,tpRate=0,rowsLoaded=0,uploaded=0;
const BAD='#ff4d6d';
function pull(out){if(P.on&&!P.pan&&!reduce){const dx=P.wx-out.x,dy=P.wy-out.y,d=Math.hypot(dx,dy),R=clamp(150/T.sc,120,480);
  if(d<R){const f=(1-d/R)**2*.55;out.x+=dx*f;out.y+=dy*f}}}
function spawnPk(path){if(pk.length>=POOL)return;pk.push({st:0,p:path,t:0,sp:rnd(.42,.62),o:rnd(-1,1),b:Math.random()<.22})}
/* states: 0 api>etl, 1 in etl, 2 etl>quality, 3 in quality gate, 4 gate>warehouse, 5 warehouse>lake, 6 lake layers, 7 up to cloud, 8 warehouse>dashboard, 9 rejected */
function pkPos(q,t,out){
  let a;
  if(q.st===0){a=paths[q.p];const w=(1-t)*26+3;
    out.x=cub(a[0],a[2],a[4],a[6],t);out.y=cub(a[1],a[3],a[5],a[7],t)+q.o*w;}
  else if(q.st===1){out.x=lerp(EX,BX+16,t);out.y=q.o*(CH-12)*(1-t*.7);}
  else if(q.st===2){out.x=lerp(BX+16,QX-QW/2-4,t);out.y=lerp(q.o*10,q.o*30,t)+Math.sin(t*Math.PI)*q.o*10;}
  else if(q.st===3){out.x=lerp(QX-QW/2-4,QX+QW/2+6,t);out.y=lerp(q.y0,q.o*14*(1-t),eout(t));}
  else if(q.st===4){a=outs[q.p];const w=Math.sin(t*Math.PI)*14;
    out.x=cub(a[0],a[2],a[4],a[6],t);out.y=cub(a[1],a[3],a[5],a[7],t)+q.o*w;}
  else if(q.st===5){a=lakes[q.p];const w=Math.sin(t*Math.PI)*16;
    out.x=cub(a[0],a[2],a[4],a[6],t);out.y=cub(a[1],a[3],a[5],a[7],t)+q.o*w;}
  else if(q.st===6){q.seg=zigAt(t,q.o,out)}
  else if(q.st===7){a=upP;const w=Math.sin(t*Math.PI)*12;out.x=cub(a[0],a[2],a[4],a[6],t)+q.o*w;out.y=cub(a[1],a[3],a[5],a[7],t);}
  else if(q.st===8){a=serves[q.p];const w=Math.sin(t*Math.PI)*12;out.x=cub(a[0],a[2],a[4],a[6],t);out.y=cub(a[1],a[3],a[5],a[7],t)+q.o*w;}
  else{a=q.rp;out.x=cub(a[0],a[2],a[4],a[6],t);out.y=cub(a[1],a[3],a[5],a[7],t);return}
  pull(out);
}
function toGate(o,y0,stream){
  if(pk.length>=POOL)return;
  pk.push({st:3,p:0,t:0,sp:3,o,y0,b:stream,s:stream,rej:Math.random()<(stream?.03:.05)});
}
function reject(q){
  const o={x:0,y:0};pkPos(q,q.t,o);
  q.st=9;q.t=0;q.sp=rnd(1.3,1.7);q.rp=[o.x,o.y,o.x+90,o.y+30,BIN.x-40,BIN.y-150,BIN.x+rnd(-40,40),BIN.y-8];
  dq.rej++;const r=Math.random()*4|0;dq.bad[r]=1;dq.red=1;
  if(time-dq.said>1.3){dq.said=time;say(QX,-QH/2-L*3.4,'rejected: '+REASONS[Math.random()*REASONS.length|0],BAD)}
}
function stepPackets(dt){
  for(const p of ports){if(p.open){p.em+=dt*(dir.hot?52:16);while(p.em>=1){p.em--;spawnPk(ports.indexOf(p))}}else p.em=0}
  for(let i=pk.length-1;i>=0;i--){
    const q=pk[i];
    if(q.st===0){q.t+=dt*q.sp*(1+3.2*q.t*q.t);if(q.t>=1){q.st=1;q.t=0}}
    else if(q.st===1){q.t+=dt*2.1;if(q.t>=1){q.st=2;q.t=0;tpCount++;
      if(Math.random()<.11){pk.splice(i,1);continue}}}
    else if(q.st===2){q.t+=dt*1.5;if(q.t>=1){q.st=3;q.t=0;q.y0=q.o*30;q.rej=Math.random()<.05}}
    else if(q.st===3){const was=q.t;q.t+=dt*3;
      if(q.rej&&was<.5&&q.t>=.5){reject(q);continue}
      if(q.t>=1){q.st=4;q.t=0;q.p=Math.random()<.45?0:1+(Math.random()*4|0);q.sp=rnd(.55,.8);dq.pass++;dq.ok[Math.random()*4|0]=1;dq.kick=Math.min(1,dq.kick+.25)}}
    else if(q.st===4){q.t+=dt*q.sp;if(q.t>=1){rowsLoaded+=173;const r=Math.random();
      if(r<(q.s?.55:.24)){q.st=8;q.t=0;q.sp=rnd(.55,.75)}
      else if(r<(q.s?.75:.62)){q.st=5;q.t=0;q.sp=rnd(.42,.6)}
      else pk.splice(i,1)}}
    else if(q.st===5){q.t+=dt*q.sp;if(q.t>=1){q.st=6;q.t=0;q.sp=rnd(.26,.36)}}
    else if(q.st===6){q.t+=dt*q.sp;if(q.t>=1){q.st=7;q.t=0;q.sp=rnd(.65,.9)}}
    else if(q.st===7){q.t+=dt*q.sp;if(q.t>=1){uploaded+=412;cloud.kick=Math.min(1,cloud.kick+.12);pk.splice(i,1)}}
    else if(q.st===8){q.t+=dt*q.sp;if(q.t>=1){srv.hit();pk.splice(i,1)}}
    else{q.t+=dt*q.sp;if(q.t>=1){dq.bin++;pk.splice(i,1)}}
  }
}

/* ---------- streaming lane (Kafka) ---------- */
const evs=[],kafka={off:[18442,17903,18120],kick:[0,0,0],src:0};
let evT=0,evCount=0,evRate=0;
function spawnEv(){if(evs.length>=170)return;evs.push({st:0,t:0,r:Math.random()*3|0,sp:rnd(1.9,2.3),o:rnd(-1,1)});kafka.src=1;evCount++}
function evPos(e,t,out){
  let a;
  if(e.st===0){a=sA[e.r];out.x=cub(a[0],a[2],a[4],a[6],t);out.y=cub(a[1],a[3],a[5],a[7],t)+e.o*(1-t)*12}
  else if(e.st===1){out.x=lerp(KX-KW/2+10,KX+KW/2-10,t);out.y=KY+KROW[e.r]}
  else{a=sB[e.r];out.x=cub(a[0],a[2],a[4],a[6],t);out.y=cub(a[1],a[3],a[5],a[7],t)}
  pull(out);
}
function stepStream(dt){
  evT-=dt;while(evT<=0){evT+=1/(24+Math.sin(time*.9)*7);spawnEv()}
  for(let i=evs.length-1;i>=0;i--){const e=evs[i];
    if(e.st===0){e.t+=dt*e.sp;if(e.t>=1){e.st=1;e.t=0;kafka.kick[e.r]=1;kafka.off[e.r]++}}
    else if(e.st===1){e.t+=dt*3.4;if(e.t>=1){e.st=2;e.t=0;e.sp=rnd(.95,1.15)}}
    else{e.t+=dt*e.sp;if(e.t>=1){evs.splice(i,1);toGate(rnd(-1,1),-62+e.r*16,true)}}
  }
  for(let r=0;r<3;r++)kafka.kick[r]=Math.max(0,kafka.kick[r]-dt*4);
  kafka.src=Math.max(0,kafka.src-dt*5);
  evRate+=(evCount/Math.max(dt,1e-3)-evRate)*Math.min(1,dt*1.2);evCount=0;
}

/* ---------- data quality gate ---------- */
const RULES=['not null','unique','in range','schema'];
const REASONS=['null id','duplicate key','bad date','out of range','schema mismatch'];
const dq={pass:0,rej:0,bin:0,kick:0,red:0,ok:[0,0,0,0],bad:[0,0,0,0],said:-9};
function stepDQ(dt){
  dq.kick=Math.max(0,dq.kick-dt*2.5);dq.red=Math.max(0,dq.red-dt*2.2);
  for(let r=0;r<4;r++){dq.ok[r]=Math.max(0,dq.ok[r]-dt*3);dq.bad[r]=Math.max(0,dq.bad[r]-dt*2.8)}
}

/* ---------- serving: live dashboard ---------- */
const srv={g:0,pulse:0,n:0,bars:[.42,.66,.5,.82,.6,.9],cur:[0,0,0,0,0,0],line:[],
  hit(){this.pulse=1;this.n++;const i=Math.random()*6|0;this.bars[i]=clamp(this.bars[i]+rnd(-.16,.2),.25,.97);
    if(this.n%3===0){this.line.shift();this.line.push(clamp(this.line[this.line.length-1]*.75+.14+rnd(-.14,.15),.12,.92))}}};
for(let i=0;i<22;i++)srv.line.push(clamp(.3+i*.022+Math.sin(i*.7)*.12+rnd(-.05,.05),.1,.95));
function stepServe(dt){
  const tg=reduce||si===WHOLE||Math.abs(cam.x-SX)<1050?1:0;
  srv.g=clamp(srv.g+(tg?dt*.55:-dt*1.5),0,1);
  for(let i=0;i<6;i++)srv.cur[i]+=(srv.bars[i]-srv.cur[i])*Math.min(1,dt*4);
  srv.pulse=Math.max(0,srv.pulse-dt*2.5);
}

/* ---------- orchestration (Airflow DAG) ---------- */
const DAG=[['extract',-1700,-245],['stream',KX,KY-KH/2-48],['transform',0,-150],['quality_check',QX,-QH/2-46],['load_warehouse',OX,-250],['serve',SX,SY-SH/2-46],['publish_cloud',CX,CY-150]];
const dag={act:0,prev:0,tr:1,pulse:0,sweep:0};
function stepDag(dt){
  let a;
  if(manual>0){let b=0,bd=1e9;DAG.forEach((d,i)=>{const v=Math.abs(d[1]-cam.x);if(v<bd){bd=v;b=i}});a=b}
  else if(si===WHOLE){dag.sweep+=dt;a=Math.floor(dag.sweep/.75)%9;if(a>7)a=7}
  else{a=si;dag.sweep=0}
  if(a!==dag.act){dag.prev=dag.act;dag.act=a;dag.tr=0;dag.pulse=1}
  dag.tr=Math.min(1,dag.tr+dt*2.4);dag.pulse=Math.max(0,dag.pulse-dt*1.6);
}

/* ---------- the cloud around everything ---------- */
let envS=null,env=0,envB={w:1,h:1,cy:0};
function envTarget(){if(manual>0)return cam.x>CX-700?.7:0;return si===WHOLE?1:si===6?.7:0}

/* ---------- batches (become warehouse cubes) ---------- */
const stages=[{x:-120,n:'check',h:0},{x:-40,n:'dedupe',h:0},{x:40,n:'cast',h:0},{x:120,n:'join',h:0}];
const mag={kick:0,lastIn:0};
const P={on:0,sx:0,sy:0,wx:0,wy:0,down:0,x0:0,y0:0,lx:0,pan:0,mouse:0};
function spawnRaw(x,y,vx,vy,dup){
  if(raws.length>=110)return;
  const n=5+(Math.random()*3|0),r=rnd(5,9)*Math.max(1,L/12),pts=[];
  for(let i=0;i<n;i++){const a=i/n*6.283+rnd(-.35,.35),rr=r*rnd(.55,1.25);pts.push(Math.cos(a)*rr,Math.sin(a)*rr)}
  raws.push({x,y,vx,vy,pts,r,c:'r'+(1+(Math.random()*3|0)),rot:rnd(0,6),vr:rnd(-2.5,2.5),st:0,m:0,slot:-1,dup:dup??Math.random()<.12,ph:rnd(0,7)});
}
function stepRaws(dt){
  const accept=dw.free()>0;
  const R=clamp(150/T.sc,120,480);
  for(let i=raws.length-1;i>=0;i--){
    const q=raws[i];
    if(q.st===0){
      let ax=0,ay=0;const dx=EX-q.x,dy=-q.y,d=Math.hypot(dx,dy)+1e-3;
      if(accept||d>300){const k=Math.min(1100,190+6e6/(d*d+9000));ax+=dx/d*k;ay+=dy/d*k*1.15}
      else{let a=Math.atan2(q.y,q.x-EX);if(Math.abs(a)<1.8)a=a<0?-1.8:1.8;
        ax+=(EX+Math.cos(a)*150-q.x)*5;ay+=(Math.sin(a)*150-q.y)*5;ax+=Math.sin(time*2.3+q.ph)*70;ay+=Math.cos(time*1.9+q.ph)*70}
      if(P.on&&!P.pan&&!reduce){const px=P.wx-q.x,py=P.wy-q.y,pd=Math.hypot(px,py)+1e-3;
        if(pd<R){const f=1-pd/R;ax+=px/pd*1900*f-py/pd*950*f;ay+=py/pd*1900*f+px/pd*950*f;const dm=Math.exp(-dt*3.2*f);q.vx*=dm;q.vy*=dm}}
      q.vx+=ax*dt;q.vy+=ay*dt;const dm=Math.exp(-dt*1.3);q.vx*=dm;q.vy*=dm;
      q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=q.vr*dt;
      if(q.x>EX-8&&q.x<BX+6&&Math.abs(q.y)<MH+4){
        let entered=false;
        if(q.x<EX+30&&Math.abs(q.y)<CH-4&&accept&&time-mag.lastIn>(q.dup?.05:.42)){
          const s=q.dup?-1:dw.reserve();
          if(q.dup||s>=0){q.st=1;q.slot=s;q.x=Math.max(q.x,EX);mag.kick=1;mag.lastIn=time;entered=true}
        }
        if(!entered){
          const pl=q.x-(EX-8),pt_=MH+4-Math.abs(q.y),pr=BX+6-q.x;
          if(pl<=pt_&&pl<=pr){q.x=EX-8;q.vx=-Math.abs(q.vx)*.4}
          else if(pr<=pt_){q.x=BX+6;q.vx=Math.abs(q.vx)*.4}
          else{q.y=Math.sign(q.y||1)*(MH+4);q.vy=Math.sign(q.y)*Math.abs(q.vy)*.4}
        }
      }
    }else{
      q.x+=(380+q.m*220)*dt;q.y*=Math.exp(-dt*9);q.rot*=Math.exp(-dt*7);
      q.m=clamp((q.x-EX)/(BX-EX),0,1);
      for(const s of stages)if(Math.abs(q.x-s.x)<12)s.h=1;
      if(q.dup&&q.x>-40){burst(q.x,q.y,10,140,12);say(-40,-CH-L*.9,'duplicate');raws.splice(i,1);continue}
      if(q.x>=BX+10){blocks.push({s:q.slot,t:0,ph:0,sx:q.x,sy:q.y});raws.splice(i,1)}
    }
  }
  for(const s of stages)s.h=Math.max(0,s.h-dt*2.2);
  mag.kick=Math.max(0,mag.kick-dt*3);
}

/* ---------- warehouse ---------- */
const slots=[];
for(let k=0;k<4;k++){
  if(k<3)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)slots.push({i,j,k,f:1,st:0,lt:-9});
  for(const[i,j]of DIMS)slots.push({i,j,k,f:0,st:0,lt:-9});
}
slots.forEach((s,n)=>s.n=n);
const drawOrder=[...slots].sort((A,B)=>(A.i+A.j)-(B.i+B.j)||A.k-B.k||A.i-B.i);
const dw={n:0,done:0,un:0,hold:0,
  free(){if(this.done)return 0;let c=0;for(const s of slots)if(!s.st)c++;return c},
  reserve(){if(this.done)return -1;for(const s of slots)if(!s.st){s.st=1;return s.n}return -1},
  top(n){const s=slots[n];return gp(s.i,s.j,s.k)},
  land(n){const s=slots[n];s.st=2;s.lt=time;const g=gp(s.i,s.j,s.k);burst(g.x,g.y-BH,6,90,10);
    this.n++;if(this.n===slots.length){this.done=time;say(OX,OY-300,'star schema loaded')}},
  step(){if(!this.done||this.hold)return;const a=time-this.done;
    const ok=manual>0?Math.abs(cam.x-OX)>1400:si===1;
    if(a>4.6&&!this.un&&ok)this.un=time;
    if(this.un&&time-this.un>2){for(const s of slots){s.st=0;s.lt=-9}this.n=0;this.done=0;this.un=0;rowsLoaded=0;srv.n=0}}
};
function stepBlocks(dt){
  for(let i=blocks.length-1;i>=0;i--){const b=blocks[i];
    if(!b.ph){b.t+=dt/.75;if(b.t>=1){const t=dw.top(b.s);b.ph=1;b.t=0;b.sx=QX+QW/2+6;b.sy=0;b.tx=t.x;b.ty=t.y-40;b.cx=(b.sx+t.x)/2;b.cy=Math.min(0,t.y)-300;dq.kick=1;dq.ok[Math.random()*4|0]=1}}
    else{b.t+=dt/1.25;if(b.t>=1){dw.land(b.s);blocks.splice(i,1)}}}
}

/* ---------- dust for depth ---------- */
const dust=[];for(let i=0;i<96;i++)dust.push({x:rnd(-2700,4100),y:rnd(-560,560),z:rnd(.25,.75),s:rnd(6,22),ph:rnd(0,7)});

function step(dt){
  if(!reduce)camStep(dt);
  dirStep(dt);stepPorts(dt);stepKeys(dt);stepFiles(dt);stepStream(dt);stepPackets(dt);stepRaws(dt);stepBlocks(dt);dw.step();stepDQ(dt);stepServe(dt);stepDag(dt);
  const et=envTarget();env+=(et-env)*Math.min(1,dt*(et>env?.9:1.6));
  for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.l+=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vx*=.94;s.vy*=.94;if(s.l>s.ml)sparks.splice(i,1)}
  for(let i=notes.length-1;i>=0;i--){notes[i].t+=dt;if(notes[i].t>1.6)notes.splice(i,1)}
  tpRate+=(tpCount/Math.max(dt,1e-3)-tpRate)*Math.min(1,dt*1.5);tpCount=0;
  punch=Math.max(0,punch-dt*1.8);cloud.kick=Math.max(0,cloud.kick-dt*1.5);
  const tx=P.mouse&&P.on?(P.sx/vw-.5)*-22:0,ty=P.mouse&&P.on?(P.sy/vh-.5)*-12:0;
  par.x+=(tx-par.x)*Math.min(1,dt*3);par.y+=(ty-par.y)*Math.min(1,dt*3);
  const want=(phone||si===WHOLE)?vw/2:vw*(mode==='bg'?.68:.6);fxs+=(want-fxs)*Math.min(1,dt*1.6);
}
function stepPorts(dt){
  for(const p of ports){
    p.pulse=Math.max(0,p.pulse-dt*3);p.flash=Math.max(0,p.flash-dt*2.2);p.spin=Math.max(0,p.spin-dt*.8);
    p.u=clamp(p.u+(p.open?dt*4:-dt*6),0,1);
  }
}

/* ---------- drawing helpers ---------- */
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function txt(s,x,y,size,w,col,al,font){ctx.font=`${w} ${size}px ${font||'"Inter",system-ui,sans-serif'}`;ctx.fillStyle=col;ctx.textAlign=al||'center';ctx.textBaseline='middle';ctx.fillText(s,x,y)}
function gl(x,y,s,a,hot){ctx.globalAlpha=a*(dark?.82:.55);ctx.drawImage(hot?glowHot:glow,x-s/2,y-s/2,s,s)}
function seen(a,b){const pad=120/T.sc,l=-T.x/T.sc-pad,r=(vw-T.x)/T.sc+pad;return b>l&&a<r}
function add(on){ctx.globalCompositeOperation=on&&dark?'lighter':'source-over'}

function cube(x,y,t,l,r,s){
  const w=TW/2*s*.97,h=TH/2*s*.97,b=BH*s;
  ctx.beginPath();ctx.moveTo(x,y-b-h);ctx.lineTo(x+w,y-b);ctx.lineTo(x,y-b+h);ctx.lineTo(x-w,y-b);ctx.closePath();ctx.fillStyle=t;ctx.fill();
  ctx.beginPath();ctx.moveTo(x-w,y-b);ctx.lineTo(x,y-b+h);ctx.lineTo(x,y+h);ctx.lineTo(x-w,y);ctx.closePath();ctx.fillStyle=l;ctx.fill();
  ctx.beginPath();ctx.moveTo(x+w,y-b);ctx.lineTo(x,y-b+h);ctx.lineTo(x,y+h);ctx.lineTo(x+w,y);ctx.closePath();ctx.fillStyle=r;ctx.fill();
}
function ghost(x,y){
  const w=TW/2*.97,h=TH/2*.97,b=BH;
  ctx.moveTo(x,y-b-h);ctx.lineTo(x+w,y-b);ctx.lineTo(x+w,y);ctx.lineTo(x,y+h);ctx.lineTo(x-w,y);ctx.lineTo(x-w,y-b);ctx.closePath();
  ctx.moveTo(x-w,y-b);ctx.lineTo(x,y-b+h);ctx.lineTo(x+w,y-b);ctx.moveTo(x,y-b+h);ctx.lineTo(x,y+h);
}
const fmt=n=>Math.round(n).toLocaleString('en-US');

function drawWarehouse(){
  ctx.lineWidth=1.2;ctx.strokeStyle=C.faint;ctx.beginPath();
  for(let a=-5.5;a<=5.5;a++){let p=gp(a,-5.5,0),q=gp(a,5.5,0);ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);p=gp(-5.5,a,0);q=gp(5.5,a,0);ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y)}
  ctx.stroke();
  ctx.setLineDash([10,8]);ctx.lineDashOffset=-time*30;ctx.lineWidth=2.5;
  for(const[i,j]of DIMS){const has=slots.some(s=>!s.f&&s.i===i&&s.j===j&&s.st===2),g=gp(i,j,0);
    ctx.strokeStyle=has?C.acc:C.faint;ctx.globalAlpha=has?.9:1;ctx.beginPath();ctx.moveTo(OX,OY);ctx.lineTo(g.x,g.y);ctx.stroke()}
  ctx.setLineDash([]);ctx.globalAlpha=1;
  ctx.lineWidth=1.3;ctx.strokeStyle=C.faint;ctx.beginPath();
  for(const s of drawOrder)if(s.st===0){const g=gp(s.i,s.j,s.k);ghost(g.x,g.y)}
  ctx.stroke();
  ctx.strokeStyle=C.acc;ctx.globalAlpha=.55;ctx.beginPath();
  for(const s of drawOrder)if(s.st===1){const g=gp(s.i,s.j,s.k);ghost(g.x,g.y)}
  ctx.stroke();ctx.globalAlpha=1;
  const sweep=dw.done&&!dw.un?time-dw.done:-1;
  for(const s of drawOrder){
    if(s.st!==2)continue;
    const g=gp(s.i,s.j,s.k);let y=g.y,a=1;
    const lp=(time-s.lt)/.42;if(lp<1)y-=40*(1-back(clamp(lp,0,1)));
    if(dw.un){const p=clamp((time-dw.un-(slots.length-1-s.n)*.028)/.5,0,1);y-=eout(p)*70;a=1-p}
    if(a<=0)continue;ctx.globalAlpha=a;
    if(s.f)cube(g.x,y,C.f1,C.f3,C.f2,1);else cube(g.x,y,C.d1,C.d2,C.d3,1);
    if(lp<1){ctx.globalAlpha=(1-lp)*.7;ctx.fillStyle=C.hot;const w=TW/2*.97,h=TH/2*.97;ctx.beginPath();ctx.moveTo(g.x,y-BH-h);ctx.lineTo(g.x+w,y-BH);ctx.lineTo(g.x,y-BH+h);ctx.lineTo(g.x-w,y-BH);ctx.fill()}
    if(sweep>=0&&sweep<1.6){const f=1-Math.abs(sweep*1.4-(s.i-s.j+6)/12*1.4-(3-s.k)*.05)*5;
      if(f>0){ctx.globalAlpha=f*.8*a;ctx.fillStyle=dark?'#fff':C.acc;ctx.beginPath();const w=TW/2*.97,h=TH/2*.97;
        ctx.moveTo(g.x,y-BH-h);ctx.lineTo(g.x+w,y-BH);ctx.lineTo(g.x,y-BH+h);ctx.lineTo(g.x-w,y-BH);ctx.fill()}}
  }
  ctx.globalAlpha=1;
  txt('fact_table',OX,OY+TH*1.5+L*1.5,L*.95,700,C.acc);
  for(const[i,j,n]of DIMS){const g=gp(i,j,0);txt(n,g.x,g.y+TH/2+L*1.2,L*.85,600,C.mute)}
  txt(fmt(rowsLoaded),OX-230,OY-250,L*2.1,700,C.ink,'left','"Space Grotesk",sans-serif');
  txt('rows loaded',OX-230,OY-250+L*1.55,L*.8,600,C.mute,'left');
}

function drawMagnet(){
  const kick=mag.kick,flow=clamp(tpRate/60,0,1),pulse=1+Math.sin(time*3)*.04+kick*.06+flow*.05;
  ctx.lineWidth=2;ctx.setLineDash([5,11]);ctx.lineDashOffset=-time*(70+flow*120);ctx.strokeStyle=C.mute;
  for(let i=-3;i<=3;i++){ctx.globalAlpha=.5-Math.abs(i)*.1;ctx.beginPath();ctx.moveTo(EX-470,i*72);ctx.quadraticCurveTo(EX-170,i*36,EX-6,i*11);ctx.stroke()}
  ctx.strokeStyle=C.acc;ctx.lineWidth=2.2;ctx.setLineDash([12,10]);ctx.lineDashOffset=-time*(45+flow*90);
  for(const sg of[-1,1])for(let j=1;j<=4;j++){
    const cy=sg*(MH+60+j*40)*pulse;ctx.globalAlpha=(.62-j*.12)*(1+kick*.4+flow*.4);
    ctx.beginPath();ctx.moveTo(BX,sg*CH);ctx.bezierCurveTo(BX+80+j*30,cy,EX-80-j*30,cy,EX,sg*CH);ctx.stroke()}
  ctx.setLineDash([]);ctx.globalAlpha=1;
  const g=ctx.createLinearGradient(0,-MH,0,MH);g.addColorStop(0,C.panel2);g.addColorStop(1,C.panel);
  ctx.fillStyle=g;rr(EX,-MH,BX-EX,MH*2,16);ctx.fill();ctx.strokeStyle=C.mute;ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle=C.bg;ctx.fillRect(EX,-CH,BX-EX,CH*2);
  add(1);gl(EX,0,170*(1+kick*.3+flow*.4),.45+flow*.4);gl(BX,0,130,.3+flow*.4);add(0);
  ctx.globalAlpha=1;
}
function drawMagnetFront(){
  const kick=mag.kick,flow=clamp(tpRate/60,0,1);
  for(const q of raws)if(q.st===1){
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);
    if(q.m<1){ctx.globalAlpha=1-q.m;ctx.fillStyle=C[q.c];poly(q.pts)}
    ctx.globalAlpha=q.m;ctx.fillStyle=C.acc;const z=q.r*1.5;ctx.fillRect(-z/2,-z/2,z,z);ctx.restore()}
  ctx.globalAlpha=1;
  ctx.lineWidth=3.2;ctx.strokeStyle=C.acc;
  for(let x=EX+14;x<BX-6;x+=13){ctx.globalAlpha=.16+.6*(.5+.5*Math.sin(x*.05-time*(7+flow*8)))*(.55+kick*.25+flow*.3);
    ctx.beginPath();ctx.moveTo(x-7,-MH+3);ctx.lineTo(x+7,MH-3);ctx.stroke()}
  ctx.globalAlpha=1;
  ctx.fillStyle=C.acc;rr(EX-18,-MH-10,24,MH*2+20,7);ctx.fill();
  ctx.fillStyle=C.ink;rr(BX-6,-MH-10,24,MH*2+20,7);ctx.fill();
  ctx.font=`700 ${2.7*L}px "Space Grotesk",sans-serif`;ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText('ETL',0,-MH-14);
  for(const s of stages){const c=s.h>.05?C.acc:C.mute;
    ctx.globalAlpha=1;txt(s.n,s.x,MH+L*1.5,L*.82,s.h>.05?700:600,c);
    if(s.h>.05){add(1);gl(s.x,MH+L*.5,40,s.h);add(0)}}
  ctx.globalAlpha=1;
  const y=MH+L*4;
  txt(fmt(tpRate*173),0,y,L*2.1,700,C.ink,'center','"Space Grotesk",sans-serif');
  txt('rows per second',0,y+L*1.55,L*.8,600,C.mute);
}
function drawLake(){
  const w=MX1-MX0+80,x=MX0-40;
  for(let l=0;l<3;l++){
    const y=LY[l],c=[C.l1,C.l2,C.l3][l];
    ctx.globalAlpha=1;ctx.fillStyle=C.panel;rr(x,y-26,w,52,12);ctx.fill();
    ctx.strokeStyle=c;ctx.globalAlpha=.35+l*.2;ctx.lineWidth=1.8;ctx.stroke();
    ctx.globalAlpha=.25;ctx.strokeStyle=c;ctx.lineWidth=1.4;rr(x+8,y-34,w,52,12);ctx.stroke();
    ctx.globalAlpha=1;
    txt(LAYERS[l][0],x+w+L*.8,y-L*.45,L*.95,700,c,'left');
    txt(LAYERS[l][1],x+w+L*.8,y+L*.6,L*.78,600,C.mute,'left');
  }
  ctx.globalAlpha=1;
  txt('lakehouse',x,LY[0]+26+L*1.3,L*.85,600,C.mute,'left');
}
const PUFFS=[[-160,22,40,0],[-110,4,62,0],[-40,-30,82,0],[10,-62,52,0],[52,-22,78,0],[122,2,58,0],[175,28,40,0],
  [-150,44,48,1],[-88,48,58,1],[-18,50,62,1],[56,48,60,1],[126,44,52,1],[178,42,38,1]];
function drawCloud(){
  const k=cloud.kick,bot=CY+82,br=(i)=>1+Math.sin(time*.8+i*1.7)*.025;
  add(1);gl(CX,CY,460*(1+k*.12),.22+k*.3);gl(CX+20,CY+60,220,.25+k*.35,1);add(0);ctx.globalAlpha=1;
  ctx.save();ctx.beginPath();ctx.rect(CX-320,CY-260,640,bot-(CY-260));ctx.clip();
  ctx.globalAlpha=.3+k*.3;ctx.fillStyle=C.acc;ctx.beginPath();
  PUFFS.forEach(([a,b,r],i)=>{const R=r*br(i)+7;ctx.moveTo(CX+a+R,CY+b);ctx.arc(CX+a,CY+b,R,0,6.283)});ctx.fill();
  ctx.globalAlpha=1;ctx.fillStyle='#16355a';ctx.beginPath();
  PUFFS.forEach(([a,b,r],i)=>{const R=r*br(i);ctx.moveTo(CX+a+R,CY+b+9);ctx.arc(CX+a,CY+b+9,R,0,6.283)});ctx.fill();
  PUFFS.forEach(([a,b,r,f],i)=>{
    const R=r*br(i),x=CX+a+Math.sin(time*.5+i)*1.5,y=CY+b;
    const g=ctx.createRadialGradient(x-R*.35,y-R*.45,R*.08,x,y,R*1.15);
    if(f){g.addColorStop(0,'#f2fbff');g.addColorStop(.5,'#b9dcf3');g.addColorStop(.85,'#7aa9d2');g.addColorStop(1,'#4f7fae')}
    else{g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#e1f3ff');g.addColorStop(.8,'#a4cdea');g.addColorStop(1,'#6d9cc8')}
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,R,0,6.283);ctx.fill();
  });
  ctx.restore();
  ctx.strokeStyle=C.acc;ctx.globalAlpha=.55+k*.4;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(CX-200,bot);ctx.lineTo(CX+215,bot);ctx.stroke();ctx.globalAlpha=1;
  ctx.font=`700 ${Math.max(44,3.2*L)}px "Space Grotesk",sans-serif`;ctx.fillStyle='#06213d';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('Cloud',CX+4,CY-6);
  txt('Azure  ·  AWS  ·  Google Cloud',CX+4,CY+Math.max(34,2.3*L),Math.max(13,L*.95),700,'#1d4a75');
  const bw=210,by=bot+18;ctx.fillStyle=C.faint;rr(CX-bw/2,by,bw,6,3);ctx.fill();
  const f=(time*.35)%1;ctx.fillStyle=C.acc;rr(CX-bw/2,by,bw*eio(f),6,3);ctx.fill();
  txt(fmt(uploaded)+' rows uploaded',CX,by+L*1.4,L*.82,700,C.l2);
  for(let n=0;n<3;n++){const t=(time*.8+n/3)%1,y=CY+170-t*130;ctx.globalAlpha=Math.sin(t*Math.PI)*.8;ctx.strokeStyle=C.acc;ctx.lineWidth=2.4;
    ctx.beginPath();ctx.moveTo(CX+260-9,y+8);ctx.lineTo(CX+260,y);ctx.lineTo(CX+260+9,y+8);ctx.stroke()}
  ctx.globalAlpha=1;
}
function poly(p){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fill()}

function drawPackets(){
  const o={x:0,y:0},o2={x:0,y:0};
  ctx.lineCap='round';
  ctx.lineWidth=2;ctx.strokeStyle=C.r2;ctx.globalAlpha=dark?.55:.5;ctx.beginPath();
  for(const q of pk)if(q.st===0&&!q.b){pkPos(q,q.t,o);pkPos(q,Math.max(0,q.t-.025-q.t*q.t*.05),o2);ctx.moveTo(o2.x,o2.y);ctx.lineTo(o.x,o.y)}
  ctx.stroke();
  add(1);ctx.globalAlpha=1;
  ctx.lineWidth=2.4;ctx.strokeStyle=C.acc;ctx.beginPath();
  for(const q of pk){
    if((q.st===0&&!q.b)||q.st===6||q.st===9)continue;
    if(q.st===7&&q.t>.9)continue;
    pkPos(q,q.t,o);
    if(q.st===1){o2.x=o.x-26;o2.y=o.y}
    else if(q.st===3){o2.x=o.x-18;o2.y=o.y}
    else pkPos(q,Math.max(0,q.t-(q.st===0?.035+q.t*q.t*.07:q.st===2?.07:.045)),o2);
    ctx.moveTo(o2.x,o2.y);ctx.lineTo(o.x,o.y);
  }
  ctx.stroke();
  ctx.lineWidth=1;ctx.strokeStyle=C.hot;ctx.globalAlpha=.8;ctx.beginPath();
  for(const q of pk)if((q.st===4||q.st===7||q.st===8)&&q.b&&q.t<.9){pkPos(q,q.t,o);ctx.moveTo(o.x-3,o.y);ctx.lineTo(o.x+3,o.y)}
  ctx.stroke();
  add(0);ctx.globalAlpha=1;ctx.lineWidth=2.8;ctx.strokeStyle=BAD;ctx.beginPath();
  for(const q of pk)if(q.st===9){pkPos(q,q.t,o);pkPos(q,Math.max(0,q.t-.06),o2);ctx.moveTo(o2.x,o2.y);ctx.lineTo(o.x,o.y)}
  ctx.stroke();add(1);
  if(seen(MX0-60,MX1+60)){
    const lc=[C.l1,C.l2,C.l3];
    for(let l=0;l<3;l++){ctx.lineWidth=2.2+l*.4;ctx.strokeStyle=lc[l];ctx.globalAlpha=.75+l*.1;ctx.beginPath();
      for(const q of pk)if(q.st===6){const sg=q.seg??0,ly=sg<1?0:sg<3?1:2;if(ly!==l)continue;pkPos(q,q.t,o);pkPos(q,Math.max(0,q.t-.018),o2);ctx.moveTo(o2.x,o2.y);ctx.lineTo(o.x,o.y)}
      ctx.stroke()}
  }
  add(0);ctx.globalAlpha=1;ctx.lineCap='butt';
}

function drawVault(){
  const vs=Math.max(46,2.9*L),r=vs*.62,act=Math.min(1,vault.spin+vault.pulse*.6);
  add(1);gl(VX,VY,vs*3*(1+act*.6),.25+act*.55);add(0);ctx.globalAlpha=1;
  ctx.beginPath();for(let i=0;i<6;i++){const a=i/6*6.283+Math.PI/6;ctx.lineTo(VX+Math.cos(a)*r,VY+Math.sin(a)*r)}ctx.closePath();
  ctx.fillStyle=C.panel;ctx.fill();ctx.lineWidth=2;ctx.strokeStyle=act>.15?C.acc:C.mute;ctx.stroke();
  ctx.lineWidth=2.4;ctx.strokeStyle=C.acc;
  for(let n=0;n<3;n++){const rad=r*(1.25+n*.28),a0=vault.rot*(n%2?-1:1)*(1+n*.4)+n;ctx.globalAlpha=.75-n*.2;
    for(let s=0;s<3;s++){ctx.beginPath();ctx.arc(VX,VY,rad,a0+s*2.094,a0+s*2.094+.7+act*.6);ctx.stroke()}}
  ctx.globalAlpha=1;
  ctx.save();ctx.translate(VX,VY);ctx.rotate(-.5);const s=vs/48;ctx.scale(s,s);ctx.fillStyle=act>.15?C.acc:C.ink;ctx.fill(keyShape,'evenodd');ctx.restore();
  txt('auth',VX,VY+r*1.25+vs*.3+L*1.1,L*.85,600,C.mute);
}
function drawGate(p){
  const w=gw(),h=gh(),x=PX-w/2,y=p.y-h/2,u=p.u;
  for(let n=2;n>=1;n--){ctx.globalAlpha=(.28+u*.25)/n;ctx.strokeStyle=u>.5?C.acc:C.mute;ctx.lineWidth=1.4;rr(x+n*7,y-n*7,w,h,14);ctx.stroke()}
  ctx.globalAlpha=1;
  const ax=x+w-L*1.05,ay=y+h*.18,ah=h*.64,aw=L*.5;
  add(1);gl(ax+aw/2,p.y,h*2.2*(1+p.pulse*.5),u*(.4+p.pulse*.4));add(0);ctx.globalAlpha=1;
  const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,C.panel2);g.addColorStop(1,C.panel);
  ctx.fillStyle=g;rr(x,y,w,h,14);ctx.fill();
  ctx.lineWidth=1.6;ctx.strokeStyle=C.mute;ctx.stroke();
  if(u>0){ctx.globalAlpha=u;ctx.strokeStyle=C.acc;ctx.lineWidth=2.4;ctx.stroke();ctx.globalAlpha=1}
  if(p.flash>0){ctx.globalAlpha=p.flash*.35;ctx.fillStyle=C.acc;ctx.fill();ctx.globalAlpha=1}
  // aperture
  rr(ax,ay,aw,ah,aw/2);ctx.fillStyle=C.bg;ctx.fill();
  if(u>0){ctx.save();ctx.clip();ctx.globalAlpha=u*.55;ctx.fillStyle=C.acc;ctx.fillRect(ax,ay,aw,ah);
    ctx.globalAlpha=u;ctx.fillStyle=C.hot;for(let n=0;n<3;n++){const sy=ay+(((time*1.8+n/3+p.y*.01)%1+1)%1)*ah;ctx.fillRect(ax,sy-1.5,aw,3)}ctx.restore()}
  else{ctx.strokeStyle=C.mute;ctx.lineWidth=1.5;rr(ax,ay,aw,ah,aw/2);ctx.stroke();ctx.fillStyle=C.mute;ctx.fillRect(ax-2,p.y-1,aw+4,2)}
  ctx.globalAlpha=1;
  txt(p.ep,x+L*1.45,p.y-L*.55,L*.88,700,C.ink,'left');
  ctx.fillStyle=u>.5?C.acc:C.mute;ctx.beginPath();ctx.arc(x+L*1.62,p.y+L*.62,L*.2,0,6.283);ctx.fill();
  txt(u>.5?'200 live':'401 locked',x+L*2.0,p.y+L*.62,L*.72,600,u>.5?C.acc:C.mute,'left');
  // lock badge
  const lp=lockPos(p),br=L*1.02;
  ctx.lineWidth=2;ctx.strokeStyle=C.acc;
  const sp=time*(.6+p.spin*7)+p.y;ctx.globalAlpha=.35+u*.5;
  for(let s=0;s<2;s++){ctx.beginPath();ctx.arc(lp.x,lp.y,br*1.4,sp+s*Math.PI,sp+s*Math.PI+1.1);ctx.stroke()}
  ctx.globalAlpha=1;
  ctx.beginPath();ctx.arc(lp.x,lp.y,br,0,6.283);ctx.fillStyle=u>.5?C.acc:C.panel;ctx.fill();ctx.strokeStyle=u>.5?C.acc:C.mute;ctx.lineWidth=2;ctx.stroke();
  const ic=u>.5?C.bg:C.ink,bw=br*.92,bh=br*.68,lift=u*br*.32;
  ctx.fillStyle=ic;rr(lp.x-bw/2,lp.y-bh*.15,bw,bh,br*.14);ctx.fill();
  ctx.strokeStyle=ic;ctx.lineWidth=Math.max(2,br*.17);ctx.beginPath();
  const sy=lp.y-bh*.15-lift,rad=bw*.3;
  ctx.moveTo(lp.x+rad,lp.y-bh*.15);ctx.lineTo(lp.x+rad,sy-rad*.4);ctx.arc(lp.x,sy-rad*.4,rad,0,Math.PI,true);ctx.lineTo(lp.x-rad,sy-rad*.4+(u>.5?rad*.2:rad*.9));ctx.stroke();
}
function drawKeys(){
  const s=Math.max(1,L/10)*1.15;
  add(1);ctx.lineCap='round';ctx.strokeStyle=C.acc;
  for(const k of keys){
    const h=k.h,n=h.length/2;
    for(let i=1;i<n;i++){const f=i/n;ctx.globalAlpha=f*(k.fast?.75:.55);ctx.lineWidth=s*(k.fast?6:8)*f;
      ctx.beginPath();ctx.moveTo(h[i*2-2],h[i*2-1]);ctx.lineTo(h[i*2],h[i*2+1]);ctx.stroke()}
    gl(k.x,k.y,s*(k.fast?46:60),.7,1);gl(k.x,k.y,s*80,.35);
  }
  add(0);ctx.lineCap='butt';ctx.globalAlpha=1;
  for(const k of keys){
    ctx.save();ctx.translate(k.x,k.y);ctx.rotate(k.a);
    const st=k.t<1?1+Math.sin(k.t*Math.PI)*(k.fast?.5:.2):1;ctx.scale(s*st,s);
    ctx.globalAlpha=k.ins>1?clamp((1.25-k.ins)/.25,0,1):1;
    ctx.fillStyle=C.acc;ctx.fill(keyShape,'evenodd');
    ctx.fillStyle=C.hot;ctx.fillRect(-3,-2.4,19,1.6);
    ctx.restore();
  }
  ctx.globalAlpha=1;
  for(const w of shocks){const e=eout(w.t);ctx.globalAlpha=1-w.t;ctx.strokeStyle=C.acc;ctx.lineWidth=3*(1-w.t)+.5;ctx.beginPath();ctx.arc(w.x,w.y,w.R*e,0,6.283);ctx.stroke()}
  ctx.globalAlpha=1;
}
function drawFiles(){
  const cw=Math.max(36,3.3*L),ch=cw*1.25,c=cw*.28,w=gw();
  add(1);
  for(const f of files)if(f.st===1){for(let n=1;n<5;n++){const e=eio(clamp(f.t-n*.045,0,1));gl(bez(f.sx,f.cx,PX-w*.1,e),bez(f.sy,f.cy,f.p.y,e),46-n*8,(.4-n*.08)*f.a)}}
  add(0);ctx.globalAlpha=1;
  for(const f of files){
    ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.r);ctx.scale(f.s,f.s);ctx.globalAlpha=f.a;
    ctx.beginPath();ctx.moveTo(-cw/2,-ch/2);ctx.lineTo(cw/2-c,-ch/2);ctx.lineTo(cw/2,-ch/2+c);ctx.lineTo(cw/2,ch/2);ctx.lineTo(-cw/2,ch/2);ctx.closePath();
    ctx.fillStyle=C.panel;ctx.fill();ctx.lineWidth=1.8;ctx.strokeStyle=f.st===1?C.acc:C.mute;ctx.stroke();
    ctx.beginPath();ctx.moveTo(cw/2-c,-ch/2);ctx.lineTo(cw/2-c,-ch/2+c);ctx.lineTo(cw/2,-ch/2+c);ctx.stroke();
    ctx.fillStyle=C.faint;ctx.fillRect(-cw*.32,-ch*.22,cw*.42,ch*.06);ctx.fillRect(-cw*.32,-ch*.08,cw*.3,ch*.06);
    txt(f.k,0,ch*.24,L*.82,700,f.st===1?C.acc:C.ink);
    ctx.restore();
  }
  ctx.globalAlpha=1;
}

/* ---------- new scenes: drawing ---------- */
function buildEnv(){
  envB=phone?{w:vw*1.08,h:vw*.82,cy:fy+vw*.13}:{w:vw*.98,h:vh*.95,cy:vh*.5};
  const W=Math.max(8,Math.round(envB.w*.5)),H=Math.max(8,Math.round(envB.h*.5));
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  // a cumulus: tall uneven dome, lumpy base, built from many overlapping puffs
  const cx=W*.5,base=H*.84,half=W*.45,top=H*.78,pf=[];
  for(let i=0;i<=22;i++){const u=i/22*2-1,x=cx+u*half*(1+(R()-.5)*.04),hh=top*Math.pow(Math.max(0,1-u*u),.55)*(.78+R()*.3);
    const r=Math.max(H*.075,hh*(.3+R()*.16));pf.push([x,base-Math.max(r*.85,hh-r*.9),r])}
  for(let i=0;i<9;i++){const u=(R()*2-1)*.7;pf.push([cx+u*half,base-top*(.42+R()*.25)*(1-u*u*.5),H*(.13+R()*.09)])}
  for(let i=0;i<=18;i++){const u=i/18*2-1;pf.push([cx+u*half*.92,base-H*(.035+R()*.02),H*(.04+R()*.02)])}
  const sil=(e)=>{g.beginPath();for(const[x,y,r]of pf){g.moveTo(x+r+e,y);g.arc(x,y,r+e,0,6.283)}
    g.moveTo(cx-half*.9,base-H*.05);g.rect(cx-half*.9,base-top*.35,half*1.8,top*.35-H*.02);g.fill()};
  // soft rim light, no hard outline
  g.shadowColor=C.acc;g.shadowBlur=Math.max(10,H*.03);g.fillStyle=C.acc;sil(0);
  g.shadowBlur=0;g.globalCompositeOperation='destination-out';sil(0);
  g.globalCompositeOperation='source-over';
  // body: faint, darker at the base
  const gr=g.createLinearGradient(0,base-top,0,base);gr.addColorStop(0,rgba(C.l2,.075));gr.addColorStop(.7,rgba(C.l2,.035));gr.addColorStop(1,rgba(C.l2,.01));
  g.fillStyle=gr;sil(0);
  // volume: each puff lit from the top left
  for(const[x,y,r]of pf){const q=g.createRadialGradient(x-r*.3,y-r*.4,r*.05,x,y,r);
    q.addColorStop(0,rgba(C.hot,.07));q.addColorStop(.6,rgba(C.l2,.025));q.addColorStop(1,rgba(C.l2,0));g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,6.283);g.fill()}
  // a thin lit edge only where a puff is on the outside of the cloud
  g.strokeStyle=rgba(C.hot,.22);g.lineWidth=1;g.beginPath();
  for(const[x,y,r]of pf){let on=false;for(let a=3.2;a<=6.25;a+=.05){const px=x+Math.cos(a)*(r-1),py=y+Math.sin(a)*(r-1);
    const inRect=px>cx-half*.9&&px<cx+half*.9&&py>base-top*.35&&py<base;
    const out=!inRect&&py<base-H*.12&&pf.every(o=>o[2]===r&&o[0]===x||Math.hypot(px-o[0],py-o[1])>o[2]-.5);
    if(out){on?g.lineTo(px,py):g.moveTo(px,py);on=true}else on=false}}
  g.stroke();
  // fade the base so it has no ruler-straight bottom
  g.globalCompositeOperation='destination-out';const fd=g.createLinearGradient(0,base-H*.2,0,base+H*.02);
  fd.addColorStop(0,'rgba(0,0,0,0)');fd.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=fd;g.fillRect(0,base-H*.2,W,H);
  g.globalCompositeOperation='source-over';
  envS=c;
}
function drawEnv(){
  if(!envS)return;
  const k=eio(clamp(env,0,1)),s=lerp(1.3,1.0,k),w=envB.w*s,h=envB.h*s;
  const px=reduce?0:-clamp((cam.x-740)*base*cam.z*.02,-60,60);
  ctx.globalAlpha=lerp(.3,.95,k)*(dark?1:.7);
  ctx.drawImage(envS,vw*.5-w/2+px,envB.cy-h*.5,w,h);
  if(k>.02){add(1);ctx.globalAlpha=k*.09;ctx.drawImage(glow,vw*.5-vw*.6,vh*.45-vh*.6,vw*1.2,vh*1.2);add(0)}
  ctx.globalAlpha=1;
}
function drawStreamBack(){
  // rails
  ctx.lineWidth=1.6;ctx.strokeStyle=C.blue;ctx.globalAlpha=.32;ctx.beginPath();
  for(const a of sA.concat(sB)){ctx.moveTo(a[0],a[1]);ctx.bezierCurveTo(a[2],a[3],a[4],a[5],a[6],a[7])}
  ctx.stroke();
  ctx.setLineDash([3,14]);ctx.lineDashOffset=-time*260;ctx.strokeStyle=C.acc;ctx.globalAlpha=.45;ctx.lineWidth=2;ctx.beginPath();
  for(const a of sB){ctx.moveTo(a[0],a[1]);ctx.bezierCurveTo(a[2],a[3],a[4],a[5],a[6],a[7])}
  ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
  if(!seen(SRC.x-120,KX+KW/2+120))return;
  // source
  const k=kafka.src;
  add(1);gl(SRC.x,SRC.y,120,.35+k*.3);add(0);ctx.globalAlpha=1;
  for(let n=0;n<3;n++){const t=((time*.9+n/3)%1);ctx.globalAlpha=(1-t)*.7;ctx.strokeStyle=C.acc;ctx.lineWidth=2;ctx.beginPath();ctx.arc(SRC.x,SRC.y,24+t*46,0,6.283);ctx.stroke()}
  ctx.globalAlpha=1;ctx.beginPath();ctx.arc(SRC.x,SRC.y,24,0,6.283);ctx.fillStyle=C.panel;ctx.fill();ctx.strokeStyle=C.acc;ctx.lineWidth=2.2;ctx.stroke();
  ctx.beginPath();ctx.arc(SRC.x,SRC.y,7+k*3,0,6.283);ctx.fillStyle=C.hot;ctx.fill();
  txt('live events',SRC.x,SRC.y+44+L*.6,L*.9,700,C.ink);
  txt('apps · IoT · payments',SRC.x,SRC.y+44+L*1.9,L*.74,600,C.mute);
  // kafka box
  const x=KX-KW/2,y=KY-KH/2;
  add(1);gl(KX,KY,KW*1.2,.18);add(0);ctx.globalAlpha=1;
  const gr=ctx.createLinearGradient(x,y,x,y+KH);gr.addColorStop(0,C.panel2);gr.addColorStop(1,C.panel);
  ctx.fillStyle=gr;rr(x,y,KW,KH,16);ctx.fill();ctx.strokeStyle=C.mute;ctx.lineWidth=2;ctx.stroke();
  const tx=x+58,tw=KW-74;
  for(let r=0;r<3;r++){
    const ry=KY+KROW[r];
    ctx.fillStyle=C.bg;rr(tx,ry-11,tw,22,6);ctx.fill();
    ctx.save();rr(tx,ry-11,tw,22,6);ctx.clip();
    const sh=(time*90+r*7)%18;ctx.fillStyle=C.blue;ctx.globalAlpha=.42;
    for(let cx=tx-18+sh;cx<tx+tw;cx+=18)ctx.fillRect(cx,ry-7,13,14);
    ctx.globalAlpha=.25+kafka.kick[r]*.75;ctx.fillStyle=C.hot;ctx.fillRect(tx+tw-24,ry-7,13,14);
    ctx.restore();ctx.globalAlpha=1;
    txt('P'+r,x+30,ry,L*.8,700,kafka.kick[r]>.3?C.acc:C.mute);
  }
  ctx.font=`700 ${2.4*L}px "Space Grotesk",sans-serif`;ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText('Kafka',KX,y-14);
  txt('topic: events  ·  3 partitions',KX,y+KH+L*1.2,L*.8,600,C.mute);
  txt(fmt(evRate*97),KX+KW/2+30,y+KH+L*3.4,L*1.9,700,C.ink,'right','"Space Grotesk",sans-serif');
  txt('events per second, ~120 ms latency',KX+KW/2+30,y+KH+L*4.9,L*.76,600,C.mute,'right');
  // lane labels
  txt('stream · real-time',KX+KW/2+150,KY-74,L*.82,700,C.acc,'left');
  txt('batch · scheduled',KX-40,190,L*.82,700,C.mute,'left');
}
function drawStreamEvents(){
  const o={x:0,y:0},o2={x:0,y:0};
  add(1);ctx.lineCap='round';ctx.strokeStyle=C.hot;ctx.lineWidth=2.6;ctx.globalAlpha=.9;ctx.beginPath();
  for(const e of evs){if(e.st===1)continue;evPos(e,e.t,o);evPos(e,Math.max(0,e.t-(e.st===0?.09:.05)),o2);ctx.moveTo(o2.x,o2.y);ctx.lineTo(o.x,o.y)}
  ctx.stroke();
  for(const e of evs){if(e.st===1)continue;evPos(e,e.t,o);if(seen(o.x-20,o.x+20))gl(o.x,o.y,26,.55,1)}
  ctx.lineCap='butt';add(0);ctx.globalAlpha=1;
}
function drawDQ(){
  const x=QX-QW/2,y=-QH/2,k=dq.kick,rd=dq.red;
  add(1);gl(QX,0,QH*1.3,.2+k*.25);add(0);ctx.globalAlpha=1;
  const gr=ctx.createLinearGradient(x,y,x,y+QH);gr.addColorStop(0,C.panel2);gr.addColorStop(1,C.panel);
  ctx.fillStyle=gr;rr(x,y,QW,QH,18);ctx.fill();ctx.strokeStyle=C.mute;ctx.lineWidth=2;ctx.stroke();
  if(k>0){ctx.globalAlpha=k*.8;ctx.strokeStyle=C.acc;ctx.lineWidth=2.4;ctx.stroke()}
  if(rd>0){ctx.globalAlpha=rd*.8;ctx.strokeStyle=BAD;ctx.lineWidth=2.4;ctx.stroke()}
  ctx.globalAlpha=1;
  const ix=QX-38,iy=y+22,iw=76,ih=QH-44;
  ctx.fillStyle=C.bg;rr(ix,iy,iw,ih,12);ctx.fill();
  ctx.save();rr(ix,iy,iw,ih,12);ctx.clip();
  for(let n=0;n<3;n++){const sy=iy+(((time*.7+n/3)%1))*ih;ctx.globalAlpha=.55;ctx.fillStyle=rd>.4&&n===0?BAD:C.acc;ctx.fillRect(ix,sy-1,iw,2);
    ctx.globalAlpha=.12;ctx.fillRect(ix,sy-14,iw,14)}
  ctx.restore();
  ctx.globalAlpha=.35+k*.5;ctx.strokeStyle=C.acc;ctx.lineWidth=1.5;ctx.setLineDash([4,6]);ctx.beginPath();ctx.moveTo(QX,iy+6);ctx.lineTo(QX,iy+ih-6);ctx.stroke();ctx.setLineDash([]);
  ctx.globalAlpha=1;
  // quarantine
  const bw=128,bh=44,bx=BIN.x-bw/2,by=BIN.y-bh/2;
  ctx.fillStyle=C.panel;rr(bx,by,bw,bh,10);ctx.fill();ctx.strokeStyle=BAD;ctx.globalAlpha=.55+rd*.4;ctx.lineWidth=1.8;ctx.stroke();ctx.globalAlpha=1;
  const nb=Math.min(16,dq.bin);ctx.fillStyle=BAD;
  for(let i=0;i<nb;i++){const c=i%8,r=i/8|0;ctx.globalAlpha=.85;ctx.fillRect(bx+12+c*13.5,by+bh-14-r*13,9,9)}
  ctx.globalAlpha=1;
  txt('quarantine',BIN.x,by+bh+L*1.1,L*.82,700,BAD);
  txt(fmt(dq.rej*173)+' rows rejected',BIN.x,by+bh+L*2.3,L*.74,600,C.mute);
}
function drawDQFront(){
  const x=QX-QW/2,y=-QH/2;
  ctx.fillStyle=C.panel2;rr(x,y,26,QH,14);ctx.fill();rr(x+QW-26,y,26,QH,14);ctx.fill();
  ctx.strokeStyle=C.mute;ctx.lineWidth=1.6;rr(x,y,26,QH,14);ctx.stroke();rr(x+QW-26,y,26,QH,14);ctx.stroke();
  for(let n=0;n<5;n++){const ly=y+30+n*(QH-60)/4,on=.3+.7*(.5+.5*Math.sin(time*6-n*.9));
    ctx.fillStyle=dq.red>.3?BAD:C.acc;ctx.globalAlpha=on*(.5+dq.kick*.5);ctx.fillRect(x+10,ly-3,6,6);ctx.fillRect(x+QW-16,ly-3,6,6)}
  ctx.globalAlpha=1;
  ctx.font=`700 ${2.2*L}px "Space Grotesk",sans-serif`;ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText('Data Quality',QX,y-14);
  for(let r=0;r<4;r++){
    const cx=QX+(r%2?58:-58),cy=QH/2+L*1.8+(r>1?L*2.2:0),w=106,h=L*1.6;
    const bad=dq.bad[r]>.05,ok=dq.ok[r]>.05,col=bad?BAD:ok?C.acc:C.mute;
    ctx.fillStyle=C.panel;rr(cx-w/2,cy-h/2,w,h,h/2);ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.globalAlpha=bad||ok?1:.6;ctx.stroke();ctx.globalAlpha=1;
    txt((bad?'✗ ':'✓ ')+RULES[r],cx,cy,L*.74,bad||ok?700:600,col);
  }
  const tot=dq.pass+dq.rej,pct=tot?100*dq.pass/tot:100;
  txt(pct.toFixed(1)+'%',QX,QH/2+L*6.5,L*1.9,700,C.ink,'center','"Space Grotesk",sans-serif');
  txt('rows passed every check',QX,QH/2+L*8,L*.76,600,C.mute);
}
function drawServing(){
  const g=srv.g,x=SX-SW/2,y=SY-SH/2,p=srv.pulse;
  add(1);gl(SX,SY,SW*1.25,.13+p*.12+g*.08);add(0);ctx.globalAlpha=1;
  ctx.font=`700 ${2.4*L}px "Space Grotesk",sans-serif`;ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.fillText('Serving',SX,y-14);
  const gr=ctx.createLinearGradient(x,y,x,y+SH);gr.addColorStop(0,C.panel2);gr.addColorStop(1,C.panel);
  ctx.fillStyle=gr;rr(x,y,SW,SH,18);ctx.fill();ctx.strokeStyle=C.mute;ctx.lineWidth=2;ctx.stroke();
  if(p>0){ctx.globalAlpha=p*.7;ctx.strokeStyle=C.acc;ctx.stroke();ctx.globalAlpha=1}
  // header
  for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x+22+i*14,y+22,4,0,6.283);ctx.fillStyle=C.faint;ctx.fill()}
  txt('dashboard',x+74,y+22,L*.85,700,C.ink,'left');
  ctx.beginPath();ctx.arc(x+SW-62,y+22,4+p*2,0,6.283);ctx.fillStyle=C.acc;ctx.globalAlpha=.6+.4*Math.sin(time*5);ctx.fill();ctx.globalAlpha=1;
  txt('live',x+SW-52,y+22,L*.8,700,C.acc,'left');
  ctx.fillStyle=C.faint;ctx.fillRect(x+14,y+40,SW-28,1.5);
  // kpis
  const kw=(SW-28-24)/3,ky=y+54,kh=68;
  const kv=[fmt(srv.n*173*g),'+'+(12.4*eout(g)).toFixed(1)+'%',g>.6?'1 min':'…'],kl=['rows served','growth','freshness'];
  for(let i=0;i<3;i++){const kx=x+14+i*(kw+12);ctx.fillStyle=C.bg;ctx.globalAlpha=.75;rr(kx,ky,kw,kh,10);ctx.fill();ctx.globalAlpha=1;
    txt(kl[i],kx+12,ky+18,L*.72,600,C.mute,'left');txt(kv[i],kx+12,ky+45,L*1.55,700,i===1?C.acc:C.ink,'left','"Space Grotesk",sans-serif')}
  // bars
  const bx=x+22,bby=y+SH-24,bw=258,bh=SH-170;
  ctx.fillStyle=C.faint;ctx.fillRect(bx,bby,bw,1.5);
  for(let i=0;i<6;i++){const gi=eout(clamp(g*1.5-i*.09,0,1)),h=srv.cur[i]*bh*gi,w=bw/6*.58,xx=bx+i*bw/6+bw/12-w/2;
    if(h<1)continue;const bg_=ctx.createLinearGradient(0,bby-h,0,bby);bg_.addColorStop(0,C.acc);bg_.addColorStop(1,C.blue);
    ctx.fillStyle=bg_;rr(xx,bby-h,w,h,4);ctx.fill()}
  // line chart
  const lx=x+300,ly=y+138,lw=SW-322,lh=96,n=srv.line.length,show=Math.max(2,Math.round(n*eio(g)));
  ctx.fillStyle=C.bg;ctx.globalAlpha=.6;rr(lx-8,ly-10,lw+16,lh+20,10);ctx.fill();ctx.globalAlpha=1;
  ctx.beginPath();for(let i=0;i<show;i++){const px=lx+i/(n-1)*lw,py=ly+lh-srv.line[i]*lh;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}
  const ex=lx+(show-1)/(n-1)*lw,ey=ly+lh-srv.line[show-1]*lh;
  ctx.strokeStyle=C.acc;ctx.lineWidth=2.4;ctx.stroke();
  ctx.lineTo(ex,ly+lh);ctx.lineTo(lx,ly+lh);ctx.closePath();ctx.fillStyle=rgba(C.acc,.1);ctx.fill();
  add(1);gl(ex,ey,30,.8,1);add(0);ctx.globalAlpha=1;
  // donut
  const dx=lx+44,dy=y+SH-62,R=34,parts=[[.48,C.acc],[.3,C.blue],[.22,C.d2]];let a0=-Math.PI/2;
  ctx.lineWidth=11;for(const[v,c]of parts){const a1=a0+v*6.283*eio(g);ctx.strokeStyle=c;ctx.beginPath();ctx.arc(dx,dy,R,a0,a1);ctx.stroke();a0=a1}
  txt(Math.round(72*eio(g))+'%',dx,dy,L*.95,700,C.ink);
  txt('decision-ready',dx+R+18,dy-L*.6,L*.8,700,C.ink,'left');
  txt('BI · reports · APIs',dx+R+18,dy+L*.7,L*.72,600,C.mute,'left');
}
function w2s(x,y,o){const px=T.x+x*T.sc,py=T.y+y*T.sc,c=Math.cos(T.roll),s=Math.sin(T.roll),ux=px-T.fx,uy=py-T.fy;o.x=T.fx+ux*c-uy*s;o.y=T.fy+ux*s+uy*c;return o}
function drawDag(){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const by=bandY,act=dag.act,pts=DAG.map(d=>w2s(d[1],d[2],{x:0,y:0}));
  let gap=1e9;for(let i=1;i<pts.length;i++)gap=Math.min(gap,pts[i].x-pts[i-1].x);
  const full=gap>(phone?118:132);
  ctx.globalAlpha=.75;ctx.font='700 10px "Inter",system-ui,sans-serif';ctx.fillStyle=C.mute;ctx.textAlign='center';ctx.textBaseline='middle';
  const vis=pts.filter(q=>q.x>-60&&q.x<vw+60);
  if(vis.length){const cx=clamp(fx,90,vw-90);ctx.fillText('AIRFLOW DAG  ·  pipeline  ·  @hourly',cx,by-24)}
  // edges
  ctx.lineWidth=1.6;
  for(let i=0;i<pts.length-1;i++){const a=pts[i].x,b=pts[i+1].x;if(b<-80||a>vw+80)continue;const done=i<act;
    ctx.strokeStyle=done?C.acc:C.mute;ctx.globalAlpha=done?.6:.3;ctx.setLineDash(done?[]:[4,6]);
    ctx.beginPath();ctx.moveTo(a,by);ctx.lineTo(b,by);ctx.stroke()}
  ctx.setLineDash([]);
  if(dag.tr<1&&act<7&&dag.prev<7){const x=lerp(pts[dag.prev].x,pts[act].x,eio(dag.tr));add(1);gl(x,by,40,.9,1);add(0)}
  // drop line from running node to its stage
  if(act<7){const q=pts[act],ay=q.y;if(ay>by+40&&q.x>-40&&q.x<vw+40){
    ctx.strokeStyle=C.acc;ctx.globalAlpha=.45+dag.pulse*.4;ctx.lineWidth=1.5;ctx.setLineDash([3,7]);ctx.lineDashOffset=-time*40;
    ctx.beginPath();ctx.moveTo(q.x,by+14);ctx.lineTo(q.x,ay);ctx.stroke();ctx.setLineDash([]);
    add(1);gl(q.x,ay,46,.5+dag.pulse*.4,1);add(0)}}
  // nodes
  ctx.font='600 11px "Inter",system-ui,sans-serif';
  for(let i=0;i<pts.length;i++){
    const x=pts[i].x;if(x<-90||x>vw+90)continue;
    const st=i<act?2:i===act?1:0,col=st?C.acc:C.mute;
    if(full){
      const w=ctx.measureText(DAG[i][0]).width+34,h=24;
      ctx.globalAlpha=.9;ctx.fillStyle=C.panel;rr(x-w/2,by-h/2,w,h,12);ctx.fill();
      ctx.globalAlpha=st===1?1:st?.75:.5;ctx.strokeStyle=col;ctx.lineWidth=st===1?1.8:1.2;ctx.stroke();
      if(st===1){add(1);gl(x,by,w*1.3,.25+dag.pulse*.4);add(0)}
      const ix=x-w/2+12;ctx.globalAlpha=1;
      if(st===2){ctx.beginPath();ctx.arc(ix,by,5,0,6.283);ctx.fillStyle=C.acc;ctx.fill();ctx.strokeStyle=C.bg;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(ix-2.5,by);ctx.lineTo(ix-.5,by+2);ctx.lineTo(ix+2.8,by-2);ctx.stroke()}
      else if(st===1){ctx.strokeStyle=C.acc;ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(ix,by,4.6,time*6,time*6+4.2);ctx.stroke()}
      else{ctx.strokeStyle=C.mute;ctx.lineWidth=1.3;ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(ix,by,4.4,0,6.283);ctx.stroke()}
      ctx.globalAlpha=st?1:.6;ctx.fillStyle=st===1?C.ink:col;ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(DAG[i][0],ix+10,by+.5);
    }else{
      ctx.globalAlpha=st?1:.6;ctx.beginPath();ctx.arc(x,by,st===1?5.5:4,0,6.283);ctx.fillStyle=st?C.acc:C.panel;ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.4;ctx.stroke();
      if(st===1){add(1);gl(x,by,34,.6+dag.pulse*.4,1);add(0)}
    }
  }
  ctx.globalAlpha=1;
}

function draw(){
  const z=cam.z*(1+punch*.045),sc=base*z;
  const sh=punch>0?punch*punch*4:0;
  const dx=(reduce?0:Math.sin(time*.21)*12)+Math.sin(time*53)*sh,dy=(reduce?0:Math.cos(time*.17)*7)+Math.cos(time*47)*sh;
  fx=reduce?((phone||si===WHOLE)?vw/2:vw*(mode==='bg'?.68:.6)):fxs;
  T.sc=sc;T.fx=fx;T.fy=fy;T.x=fx+par.x-(cam.x+dx)*sc;T.y=fy+par.y-(cam.y+dy)*sc;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  ctx.fillStyle=bgGrad||C.bg;ctx.fillRect(0,0,vw,vh);
  if(pat){pat.setTransform(new DOMMatrix().translateSelf((T.x*.45)%28,(T.y*.45)%28));ctx.fillStyle=pat;ctx.fillRect(0,0,vw,vh)}
  drawEnv();
  add(1);
  for(const d of dust){const x=fx+(d.x-cam.x*d.z)*sc*d.z*1.6,y=fy+(d.y-cam.y*d.z)*sc*d.z*1.6+Math.sin(time*.4+d.ph)*6;
    if(x<-40||x>vw+40||y<-40||y>vh+40)continue;gl(x,y,d.s*(1+d.z),dark?.09:.08)}
  add(0);ctx.globalAlpha=1;
  const r=T.roll;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.translate(fx,fy);ctx.rotate(r);ctx.translate(-fx,-fy);ctx.translate(T.x,T.y);ctx.scale(sc,sc);
  if(seen(OX-560,OX+560))drawWarehouse();
  const lakeV=seen(MX0-80,CX+300);
  if(lakeV)drawLake();
  const magV=seen(EX-520,BX+330),dqV=seen(QX-260,BIN.x+120),svV=seen(SX-SW/2-60,SX+SW/2+60);
  drawStreamBack();
  if(magV)drawMagnet();
  if(dqV)drawDQ();
  if(svV)drawServing();
  drawPackets();
  for(const b of blocks)if(!b.ph){const e=eio(clamp(b.t,0,1)),s=slots[b.s],x=lerp(b.sx,QX+QW/2+6,e),y=lerp(b.sy,0,eout(clamp(b.t,0,1)));
    if(s.f)cube(x,y+BH*.2,C.f1,C.f3,C.f2,.45);else cube(x,y+BH*.2,C.d1,C.d2,C.d3,.45)}
  drawStreamEvents();
  if(magV)drawMagnetFront();
  if(dqV)drawDQFront();
  if(lakeV)drawCloud();
  if(seen(-2300,-1400)){drawVault();for(const p of ports)drawGate(p);drawFiles();drawKeys()}
  ctx.globalAlpha=1;
  for(const q of raws)if(q.st===0){ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.fillStyle=C[q.c];poly(q.pts);ctx.restore()}
  for(const b of blocks){if(!b.ph)continue;const e=eio(clamp(b.t,0,1)),x=bez(b.sx,b.cx,b.tx,e),y=bez(b.sy,b.cy,b.ty,e),s=slots[b.s];
    add(1);gl(x,y-BH/2,80,.5);add(0);ctx.globalAlpha=1;
    if(s.f)cube(x,y,C.f1,C.f3,C.f2,lerp(.45,1,e));else cube(x,y,C.d1,C.d2,C.d3,lerp(.45,1,e))}
  add(1);
  for(const s of sparks)gl(s.x,s.y,s.s*2*(1-s.l/s.ml)+2,1-s.l/s.ml,s.s<12);
  add(0);
  for(const n of notes){ctx.globalAlpha=clamp(1.6-n.t,0,1)*clamp(n.t*5,0,1);txt(n.s,n.x,n.y-n.t*26,L*.9,700,n.c||C.acc)}
  ctx.globalAlpha=1;
  if(P.on&&!P.pan&&!reduce){const R=clamp(150/sc,120,480);ctx.strokeStyle=C.acc;ctx.globalAlpha=.28;ctx.lineWidth=1.5/sc;ctx.setLineDash([4/sc,8/sc]);ctx.lineDashOffset=time*20/sc;
    ctx.beginPath();ctx.arc(P.wx,P.wy,R*.55+Math.sin(time*4)*4/sc,0,6.283);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1}
  drawDag();
}

/* ---------- input ---------- */
function pos(e){
  const r=cv.getBoundingClientRect();P.sx=e.clientX-r.left;P.sy=e.clientY-r.top;
  const c=Math.cos(-T.roll),s=Math.sin(-T.roll),ux=P.sx-T.fx,uy=P.sy-T.fy,qx=T.fx+ux*c-uy*s,qy=T.fy+ux*s+uy*c;
  P.wx=(qx-T.x)/T.sc;P.wy=(qy-T.y)/T.sc;
}
on(cv,'pointerdown',e=>{pos(e);P.down=1;P.pan=0;P.x0=P.lx=P.sx;P.y0=P.sy;P.mouse=e.pointerType==='mouse';P.on=1;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
on(cv,'pointermove',e=>{
  pos(e);if(e.pointerType==='mouse'){P.mouse=1;P.on=1}
  if(P.down){
    if(!P.pan&&Math.abs(P.sx-P.x0)>12&&Math.abs(P.sx-P.x0)>Math.abs(P.sy-P.y0))P.pan=1;
    if(P.pan){cam.x=clamp(cam.x-(P.sx-P.lx)/T.sc,-2200,3700);manual=4.5;if(bars[si])bars[si].style.transform='scaleX(0)';if(reduce)draw()}
  }
  P.lx=P.sx;
});
function up(e){
  if(P.down&&!P.pan&&Math.hypot(P.sx-P.x0,P.sy-P.y0)<12&&!reduce){
    for(let i=0;i<6;i++){const a=rnd(0,6.283),v=rnd(120,260);spawnRaw(P.wx,P.wy,Math.cos(a)*v,Math.sin(a)*v,false)}
    burst(P.wx,P.wy,16,240,16);shocks.push({x:P.wx,y:P.wy,t:0,R:60/T.sc});
  }
  P.down=0;P.pan=0;if(e.pointerType!=='mouse')P.on=0;
}
on(cv,'pointerup',up);
on(cv,'pointercancel',()=>{P.down=0;P.pan=0;P.on=0});
on(cv,'pointerleave',e=>{if(e.pointerType==='mouse'){P.on=0;P.mouse=0}});
on(window,'resize',resize);
let io=null;if('IntersectionObserver'in window){io=new IntersectionObserver(es=>{vis=es[0].isIntersecting});io.observe(hero)}

/* ---------- loop ---------- */
let last=performance.now(),acc=0,cnt=0;
function frame(now){
  if(stopped)return;
  rafId=requestAnimationFrame(frame);
  const raw=(now-last)/1000;last=now;
  if(!vis||document.hidden)return;
  const dt=Math.min(raw,1/30);time+=dt;step(dt);draw();
  acc+=raw;cnt++;
  if(cnt===90){if(acc/cnt>.026&&qual>1.2){qual=1.2;resize()}acc=0;cnt=0}
}
readCol();resize();plan();setChip();
if(reduce){
  for(let n=0;n<480;n++){time+=1/60;step(1/60)}
  for(const s of slots){s.st=2;s.lt=-9}dw.n=slots.length;dw.done=1;dw.hold=1;blocks.length=0;sparks.length=0;notes.length=0;keys.length=0;shocks.length=0;
  rowsLoaded=1284000;srv.g=1;
  go(WHOLE);
  document.fonts?.ready.then(draw);
}else rafId=requestAnimationFrame(frame);
return ()=>{stopped=true;cancelAnimationFrame(rafId);offs.forEach(f=>f());if(io)io.disconnect()};

}
