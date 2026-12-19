/* 単元：単位・角・円・相似（担当：skills/zukei.js） */
(function(){'use strict';
/* ---------- このファイルだけで使う図の道具 ---------- */
const RD=Math.PI/180,r1=n=>Math.round(n*10)/10;
const A5=(lo,hi,st=5)=>{const r=[];for(let x=lo;x<=hi;x+=st)r.push(x);return r};
const dec=v=>(String(+fmt(v)).split('.')[1]||'').length;
const tm=(h,m)=>m?`${h}時${m}分`:`${h}時`;
const hm=(t)=>{const h=Math.floor(t/60),m=t%60;return h&&m?`${h}時間${m}分`:h?`${h}時間`:`${m}分`};
/* 点 P から 角度 d（右が0°、左回りが＋）の向きに r すすんだ点 */
const pt=(P,d,r)=>[r1(P[0]+r*Math.cos(d*RD)),r1(P[1]-r*Math.sin(d*RD))];
const dir=(a,b)=>(Math.atan2(-(b[1]-a[1]),b[0]-a[0])/RD+360)%360;
const arcP=(P,r,a1,a2,c)=>{const p=pt(P,a1,r),q=pt(P,a2,r);return`<path d="M${p[0]} ${p[1]}A${r} ${r} 0 ${a2-a1>180?1:0} 0 ${q[0]} ${q[1]}" class="${c}"/>`};
const rmk=(P,a1,a2,s=14)=>{const a=pt(P,a1,s),b=pt(P,a2,s);return`<path d="M${a[0]} ${a[1]}L${r1(a[0]+b[0]-P[0])} ${r1(a[1]+b[1]-P[1])}L${b[0]} ${b[1]}" class="br"/>`};
/* 角の印：向き a1 から左回りに a2 まで。文字は角の内側 */
function ang(P,a1,a2,t,o={}){a1=(a1%360+360)%360;a2=(a2%360+360)%360;if(a2<=a1)a2+=360;if(o.right)return rmk(P,a1,a2);
  const sp=a2-a1,r=o.r??(sp<35?42:sp<70?30:24),L=pt(P,(a1+a2)/2,r+(o.d??(sp<35?24:20)));
  return arcP(P,r,a1,a2,String(t).includes('？')?'hg':'br')+(t===''?'':T(L[0],L[1]+6,t))}
/* 点 P で、Q1・Q2 へ向かう2本の線がつくる（180°より小さい）角 */
const angAt=(P,Q1,Q2,t,o)=>{let d1=dir(P,Q1),d2=dir(P,Q2);if((d2-d1+360)%360>180)[d1,d2]=[d2,d1];return ang(P,d1,d2,t,o)};
const polyS=(P,c='sh')=>`<polygon points="${P.map(p=>p.join(',')).join(' ')}" class="${c}"/>`;
const ln=(a,b,c='ln')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="${c}"/>`;
const cen=P=>[P.reduce((s,p)=>s+p[0],0)/P.length,P.reduce((s,p)=>s+p[1],0)/P.length];
const away=(Q,G,d)=>{const dx=Q[0]-G[0],dy=Q[1]-G[1],l=Math.hypot(dx,dy)||1;return[r1(Q[0]+dx/l*d),r1(Q[1]+dy/l*d)]};
const vlab=(P,names)=>{const G=cen(P);return P.map((p,i)=>{if(!names[i])return'';const q=away(p,G,20);return T(q[0],q[1]+6,names[i])}).join('')};
const elab=(P,labs,d=18)=>{const G=cen(P),n=P.length;let s='';for(let i=0;i<n;i++){if(!labs[i])continue;const a=P[i],b=P[(i+1)%n],q=away([(a[0]+b[0])/2,(a[1]+b[1])/2],G,d);s+=T(q[0],q[1]+6,labs[i])}return s};
const angsP=(P,labs)=>P.map((p,i)=>labs[i]==null?'':angAt(p,P[(i+1)%P.length],P[(i+P.length-1)%P.length],labs[i].t??labs[i],labs[i].o)).join('');
const tick=(a,b,n=1)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;let s='';
  for(let i=0;i<n;i++){const o=(i-(n-1)/2)*6,c=[m[0]+ux*o,m[1]+uy*o];s+=ln([r1(c[0]-uy*8),r1(c[1]+ux*8)],[r1(c[0]+uy*8),r1(c[1]-ux*8)])}return s};
const pmk=(a,b)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;
  return`<path d="M${r1(m[0]-ux*9-uy*6)} ${r1(m[1]-uy*9+ux*6)}L${r1(m[0])} ${r1(m[1])}L${r1(m[0]-ux*9+uy*6)} ${r1(m[1]-uy*9-ux*6)}" class="br"/>`};
/* 内角を決めて多角形を作る（数学の向き：y が上）。辺の長さは乱数で決め、最後の2辺で閉じる */
function build(A,g){const n=A.length,th=[0];for(let k=1;k<n;k++)th.push(th[k-1]+180-A[k]);
  const u=th.map(t=>[Math.cos(t*RD),Math.sin(t*RD)]);let L=null;
  for(let t=0;t<80&&!L;t++){const l=[];for(let k=0;k<n-2;k++)l.push(t<79?0.75+g.r()*0.5:1);
    let Sx=0,Sy=0;l.forEach((x,k)=>{Sx+=x*u[k][0];Sy+=x*u[k][1]});
    const U=u[n-2],V=u[n-1],det=U[0]*V[1]-U[1]*V[0];if(Math.abs(det)<1e-9)continue;
    const a=(-Sx*V[1]+Sy*V[0])/det,b=(-U[0]*Sy+U[1]*Sx)/det;
    if((a>0.45&&b>0.45&&a<2.2&&b<2.2)||t===79){l.push(a,b);L=l}}
  const P=[[0,0]];for(let k=0;k<n-1;k++)P.push([P[k][0]+L[k]*u[k][0],P[k][1]+L[k]*u[k][1]]);return P}
/* 数学の座標の点を、図の中におさめる（y を下向きに） */
function fit(M,o={}){const W=540,mh=o.mh??190,pl=o.pl??70,pr=o.pr??70,pt0=o.pt??40,pb=o.pb??40;
  const xs=M.map(p=>p[0]),ys=M.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const s=Math.min((W-pl-pr)/((x1-x0)||1),mh/((y1-y0)||1),o.ms??1e9),ox=pl+((W-pl-pr)-(x1-x0)*s)/2;
  return{P:M.map(p=>[r1(ox+(p[0]-x0)*s),r1(pt0+(y1-p[1])*s)]),H:r1((y1-y0)*s+pt0+pb),s}}
/* 3辺の長さから三角形（数学の座標） */
const triM=(a,b,c)=>{const x=(b*b+c*c-a*a)/(2*c);return[[0,0],[c,0],[x,Math.sqrt(Math.max(b*b-x*x,0.01))]]};
/* 2つの三角形を左右にならべる（k はあとの三角形の倍率） */
function twoTri(M1,k,rho,mir,L1,L2){const M2=M1.map(([x,y])=>{let X=x*k,Y=y*k;if(mir)X=-X;return[X*Math.cos(rho*RD)-Y*Math.sin(rho*RD),X*Math.sin(rho*RD)+Y*Math.cos(rho*RD)]});
  const bb=M=>{const xs=M.map(p=>p[0]),ys=M.map(p=>p[1]);return[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]};
  const b1=bb(M1),b2=bb(M2),s=Math.min(190/(b1[1]-b1[0]),160/(b1[3]-b1[2]),190/(b2[1]-b2[0]),160/(b2[3]-b2[2]));
  const hh=Math.max(b1[3]-b1[2],b2[3]-b2[2])*s;
  const pl=(M,b,cx)=>M.map(([x,y])=>[r1(cx-(b[1]-b[0])*s/2+(x-b[0])*s),r1(40+hh-(b[3]-b[2])*s+(b[3]-y)*s)]);
  const P1=pl(M1,b1,145),P2=pl(M2,b2,400);
  const one=(P,L,c)=>polyS(P,c)+vlab(P,L.v)+elab(P,L.e||[])+angsP(P,L.a||[]);
  return svg(540,r1(hh+86),one(P1,L1,'sh')+one(P2,L2,'s1'))}
/* 時こくの数直線：P=[[位置(分),上の文字]]、S=[[i,j,下の文字]] */
function tfig(P,S){const L=80,R=460,max=Math.max(...P.map(p=>p[0])),sc=(R-L)/max;let s=`<line x1="${L-20}" y1="66" x2="${R+20}" y2="66" class="ln"/>`,lx=-999,alt=0;
  for(const[p,t]of P){const x=r1(L+p*sc);alt=x-lx<90?(alt?0:1):0;lx=x;s+=`<line x1="${x}" y1="56" x2="${x}" y2="76" class="ln"/>`+T(x,44-alt*22,t)}
  lx=-999;alt=0;for(const[i,j,t]of S){const a=r1(L+P[i][0]*sc),b=r1(L+P[j][0]*sc),m=(a+b)/2;alt=m-lx<80?(alt?0:1):0;lx=m;s+=`<path class="br" d="M${a} 82V90H${b}V82"/>`+T(m,114+alt*22,t)}
  return svg(540,146,s)}
/* 円・おうぎ形 */
const circF=(R,mode,lab,top)=>{const O=[270,130];let s=`<circle cx="270" cy="130" r="${R}" class="sh"/><circle cx="270" cy="130" r="3" class="br"/>`;
  s+=mode==='d'?ln([270-R,130],[270+R,130])+T(270,120,lab):ln(O,[270+R,130])+T(270+R/2,120,lab);
  if(top)s+=T(270,130-R-12,top);return svg(540,130+R+30,s)};
function secF(th,rl,tl,al){const big=th>180,R=big?100:th>=150?140:150,O=[270,R+34],s0=90-th/2,p1=pt(O,s0,R),p2=pt(O,s0+th,R);
  const H=big?2*R+70:R+40+(th>90?Math.max(0,-R*Math.sin(s0*RD))+20:20);
  let s=`<path d="M${O[0]} ${O[1]}L${p1[0]} ${p1[1]}A${R} ${R} 0 ${th>180?1:0} 0 ${p2[0]} ${p2[1]}Z" class="sh"/>`;
  const m=pt(O,s0,R/2),lp=pt(m,s0-90,18);s+=T(lp[0],lp[1]+6,rl)+ang(O,s0,s0+th,tl,{r:26});
  if(al){const q=pt(O,90,R+16);s+=T(q[0],q[1],al)}
  return svg(540,r1(H),s)}
/* 正方形とおうぎ形（★3 色をぬった部分） */
function sqF(kind,a){const S=180,x=180,y=24,TL=[x,y],TR=[x+S,y],BR=[x+S,y+S],BL=[x,y+S];let s='';
  const A=(p)=>`A${S} ${S} 0 0 0 ${p[0]} ${p[1]}`;
  if(kind==='corner')s=`<path d="M${TL} L${TR} L${BR} ${A(TL)}Z" class="sh"/><rect x="${x}" y="${y}" width="${S}" height="${S}" class="br"/>`;
  else if(kind==='leaf'||kind==='leafL')s=`<path d="M${BR} ${A(TL)} ${A(BR)}Z" class="sh"/><rect x="${x}" y="${y}" width="${S}" height="${S}" class="br"/>`;
  else s=`<path d="M${BR} ${A(TL)}Z" class="sh"/><path d="M${BL} L${BR} L${TL} Z" class="br"/><rect x="${x}" y="${y}" width="${S}" height="${S}" class="br"/>`;
  s+=`<circle cx="${BL[0]}" cy="${BL[1]}" r="3" class="br"/>`+T(x+S/2,y+S+28,a+'cm')+T(x-12,y+S/2+6,a+'cm','','end');
  return svg(540,y+S+44,s.replace(/M(\d+\.?\d*),(\d+\.?\d*)/g,'M$1 $2').replace(/L(\d+\.?\d*),(\d+\.?\d*)/g,'L$1 $2'))}
/* 長方形のまわりを転がる円 */
const rrect=(x,y,w,h,d)=>`M${r1(x)} ${r1(y-d)}H${r1(x+w)}A${d} ${d} 0 0 1 ${r1(x+w+d)} ${r1(y)}V${r1(y+h)}A${d} ${d} 0 0 1 ${r1(x+w)} ${r1(y+h+d)}H${r1(x)}A${d} ${d} 0 0 1 ${r1(x-d)} ${r1(y+h)}V${r1(y)}A${d} ${d} 0 0 1 ${r1(x)} ${r1(y-d)}Z`;
function rollRect(a,b,r,mode){const s=mode==='in'?Math.min(300/a,170/b):Math.min(300/(a+4*r),170/(b+4*r)),w=a*s,h=b*s,d=r*s,x=(540-w)/2,y=mode==='in'?20:2*d+24;let t='';
  if(mode==='area')t+=`<path d="${rrect(x,y,w,h,2*d)}M${r1(x)} ${r1(y)}V${r1(y+h)}H${r1(x+w)}V${r1(y)}Z" class="s2" fill-rule="evenodd"/>`;
  t+=`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" class="sh"/>`;
  if(mode==='in'){t+=`<rect x="${r1(x+d)}" y="${r1(y+d)}" width="${r1(w-2*d)}" height="${r1(h-2*d)}" class="hg"/><circle cx="${r1(x+d)}" cy="${r1(y+d)}" r="${r1(d)}" class="br"/>`+T(r1(x+d),r1(y+d+6),'')}
  else{t+=`<path d="${rrect(x,y,w,h,d)}" class="hg"/><circle cx="${r1(x-d)}" cy="${r1(y+h/2)}" r="${r1(d)}" class="br"/><circle cx="${r1(x-d)}" cy="${r1(y+h/2)}" r="2.5" class="br"/>`}
  const ex=mode==='in'?0:2*d;t+=T(x+w/2,y+h+ex+26,a+'cm')+T(x+w+ex+12,y+h/2+6,b+'cm','','start');
  return svg(540,r1(y+h+ex+40),t)}
function rollTri(sd,r,mode){const M=triM(sd[0],sd[1],sd[2]),xs=M.map(p=>p[0]),ys=M.map(p=>p[1]),bw=Math.max(...xs)-Math.min(...xs),bh=Math.max(...ys)-Math.min(...ys),sc=Math.min(320/(bw+4*r),200/(bh+4*r)),m=2*r*sc+20;
  const F=fit(M,{ms:sc,pl:m,pr:m,pt:m,pb:m,mh:1e9});const P=F.P,d=r*sc;let n=[];
  for(let k=0;k<3;k++){const dd=dir(P[k],P[(k+1)%3]);n.push(dd-90)}
  const off=(D)=>{let s='';for(let k=0;k<3;k++){const a=pt(P[k],n[k],D),b=pt(P[(k+1)%3],n[k],D),c=pt(P[(k+1)%3],n[(k+1)%3],D);s+=(k?'L':'M')+`${a[0]} ${a[1]}L${b[0]} ${b[1]}A${r1(D)} ${r1(D)} 0 0 0 ${c[0]} ${c[1]}`}return s+'Z'};
  let t='';if(mode==='area')t+=`<path d="${off(2*d)}M${P[0][0]} ${P[0][1]}L${P[2][0]} ${P[2][1]}L${P[1][0]} ${P[1][1]}Z" class="s2" fill-rule="evenodd"/>`;
  t+=polyS(P)+`<path d="${off(d)}" class="hg"/>`;const c=pt([(P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2],n[0],d);
  t+=`<circle cx="${c[0]}" cy="${c[1]}" r="${r1(d)}" class="br"/>`+T(r1(cen(P)[0]),r1(cen(P)[1]+6),'');
  return svg(540,F.H,t)}

SK.push(
/* ================= はかる（単位・時こく） ================= */
{id:'q1',u:'ryo',g:3,short:'単位',name:'長さ・重さ・かさの単位',pre:[],motto:'大きい単位1つ分が、小さい単位でいくつ分か',
 lib:['単位をかえるときは「大きい単位1つ分が、小さい単位でいくつ分か」を思い出します。1km ＝ 1000m、1m ＝ 100cm、1cm ＝ 10mm、1kg ＝ 1000g、1t ＝ 1000kg、1L ＝ 10dL ＝ 1000mL、1dL ＝ 100mL。','「k（キロ）」は1000倍、「m（ミリ）」は1000分の1、「c（センチ）」は100分の1、「d（デシ）」は10分の1という意味です。だから km・kg・kL はどれも1000倍です。','計算するときは、<b>単位をそろえてから</b>たしたりひいたりします。2m30cm − 80cm は、230cm − 80cm と考えます。','まちがえやすいところ：1m ＝ 1000cm、1L ＝ 100mL のように、いくつ分かを取りちがえること。'],
 gen(l,g){
  const U=[{b:'km',s:'m',k:1000},{b:'m',s:'cm',k:100},{b:'cm',s:'mm',k:10},{b:'kg',s:'g',k:1000},{b:'t',s:'kg',k:1000},{b:'L',s:'dL',k:10},{b:'L',s:'mL',k:1000},{b:'dL',s:'mL',k:100}];
  const KS=[10,100,1000,10000];
  if(l===1){const u=g.p(U),a=g.i(1,9),c=g.r()<.3?0:(u.k===10?g.i(1,9):u.k===100?g.i(1,99):g.i(1,99)*10),N=a*u.k+c;
   const w=KS.filter(x=>x!==u.k);
   return{q:`${a}${u.b}${c?` ${c}${u.s}`:''} は 何${u.s}ですか。`,...choose(g,c?`${a} × ${u.k} + ${c}`:`${a} × ${u.k}`,[...w.map(x=>c?`${a} × ${x} + ${c}`:`${a} × ${x}`),c?`${a} + ${c}`:`${a} + ${u.k}`]),ans:N,unit:u.s,
    fig:dline([[0,`0${u.b}`,`0${u.s}`],[1,`1${u.b}`,`${u.k}${u.s}`],[a+c/u.k,`${a}${u.b}${c?c+u.s:''}`,`？${u.s}`]],{tn:'大きい単位',bn:u.s}),hint:`1${u.b}は何${u.s}だったかな？`,
    ex:[`1${u.b} ＝ <b>${u.k}${u.s}</b> です。${a}${u.b}は、${u.k}${u.s}の${a}こ分です。`,`${a} × ${u.k} = ${a*u.k}${c?`、それに${c}${u.s}をたして ${a*u.k} + ${c} = ${N}`:''}`,`答えは ${N}${u.s}。1${u.b}を${u.k===10?100:10}${u.s}とまちがえないように。`]}}
  if(l===2){
   if(g.r()<.45){const u=g.p(U),q=g.i(1,9),r=u.k===10?g.i(1,9):u.k===100?g.i(1,99):g.i(1,999),N=q*u.k+r;const w=KS.filter(x=>x!==u.k);
    return{q:`${N}${u.s} は 何${u.b}何${u.s}ですか。`,...choose(g,`${u.k}${u.s}で1${u.b}。${N}の中に${u.k}がいくつ分あるか考える`,[...w.map(x=>`${x}${u.s}で1${u.b}。${N}の中に${x}がいくつ分あるか考える`),`${N}${u.s}をそのまま${N}${u.b}にする`]),ask:'① どう考える？',kind:'考え方',noEval:1,
     fields:[{u:u.b,a:q},{u:u.s,a:r}],fig:dline([[0,`0${u.b}`,`0${u.s}`],[1,`1${u.b}`,`${u.k}${u.s}`],[N/u.k,`？${u.b}？${u.s}`,`${N}${u.s}`]],{tn:'大きい単位',bn:u.s}),hint:`1${u.b}は何${u.s}？`,
     ex:[`1${u.b} ＝ ${u.k}${u.s} なので、${N}${u.s}の中に${u.k}${u.s}が<b>いくつ分</b>あるかを考えます。`,`${N} ÷ ${u.k} = ${q} あまり ${r}　→　${q}${u.b}と${r}${u.s}`,`たしかめ　${q} × ${u.k} + ${r} = ${N}`]}}
   const S=g.p([{b:'m',s:'cm',k:100,it:'リボン',v:'使いました',r:'残り'},{b:'kg',s:'g',k:1000,it:'さとう',v:'使いました',r:'残り'},{b:'L',s:'mL',k:1000,it:'お茶',v:'飲みました',r:'残り'},{b:'L',s:'dL',k:10,it:'牛にゅう',v:'飲みました',r:'残り'}]);
   const nb=()=>S.k===10?g.i(1,9):S.k===100?g.i(5,95):g.i(1,19)*50;
   const A=g.i(2,6),B=nb(),C=g.i(1,A-1),D=nb(),X=A*S.k+B,Y=C*S.k+D;
   if(g.r()<.6&&X>Y)return{q:`${S.it}が${A}${S.b}${B}${S.s}あります。そのうち${C}${S.b}${D}${S.s}を${S.v}。${S.r}は何${S.s}ですか。`,...choose(g,`${X} − ${Y}`,[`${X} + ${Y}`,`${X} − ${C*S.k}`,`${A} − ${C}`]),ans:X-Y,unit:S.s,
     fig:tape([{top:`はじめ ${A}${S.b}${B}${S.s}`,under:[1,1,`${S.r} ？${S.s}`],segs:[{v:Y,t:`${C}${S.b}${D}${S.s}`,c:2},{v:X-Y,t:'',gh:1}]}]),hint:`まず、どちらも${S.s}にそろえよう。`,
     ex:[`単位をそろえます。${A}${S.b}${B}${S.s} ＝ ${X}${S.s}、${C}${S.b}${D}${S.s} ＝ ${Y}${S.s}（1${S.b} ＝ ${S.k}${S.s}）`,`${S.r}は ひき算　${X} − ${Y} = ${X-Y}`,`答えは ${X-Y}${S.s}${X-Y>=S.k?`（＝ ${Math.floor((X-Y)/S.k)}${S.b}${(X-Y)%S.k?(X-Y)%S.k+S.s:''}）`:''}`]};
   return{q:`${S.it}が、大きいいれものに${A}${S.b}${B}${S.s}、小さいいれものに${C}${S.b}${D}${S.s}あります。あわせて何${S.s}ですか。`,...choose(g,`${X} + ${Y}`,[`${X} − ${Y}`,`${X} + ${C*S.k}`,`${A} + ${C}`]),ans:X+Y,unit:S.s,
     fig:tape([{top:`あわせて ？${S.s}`,segs:[{v:X,t:`${A}${S.b}${B}${S.s}`},{v:Y,t:`${C}${S.b}${D}${S.s}`,c:2}]}]),hint:`まず、どちらも${S.s}にそろえよう。`,
     ex:[`単位をそろえます。${A}${S.b}${B}${S.s} ＝ ${X}${S.s}、${C}${S.b}${D}${S.s} ＝ ${Y}${S.s}`,`あわせるので たし算　${X} + ${Y} = ${X+Y}`,`${A+C}${S.b}${B+D}${S.s} のように、ちがう単位の数をそのままならべないように。`]}}
  const k=g.p(['box','share','road']);
  if(k==='box'){const x=g.p([0.2,0.3,0.4,0.5,0.6,0.8,1.2]),w=g.p([150,180,200,220,250,280,300]),n=g.i(3,8),ans=x*1000+w*n;
   return{q:`${x}kgの箱に、1こ${w}gのりんごを${n}こ入れました。全体の重さは何gですか。`,...choose(g,`${fmt(x)} × 1000 + ${w} × ${n}`,[`${fmt(x)} + ${w} × ${n}`,`${fmt(x)} × 100 + ${w} × ${n}`,`(${fmt(x)} × 1000 + ${w}) × ${n}`]),ans,unit:'g',
    fig:tape([{top:'全体 ？g',segs:[{v:x*1000,t:`箱 ${x}kg`,c:2},{v:w*n,t:`りんご ${w}g × ${n}`}]}]),hint:'kg と g がまざっています。まず g にそろえよう。',
    ex:[`単位を g にそろえます。1kg ＝ 1000g なので、${x}kg ＝ ${fmt(x)} × 1000 ＝ ${fmt(x*1000)}g`,`りんごは ${w} × ${n} = ${w*n}g`,`全体は ${fmt(x*1000)} + ${w*n} = ${fmt(ans)}g。（${fmt(x)} + ${w*n} のように、単位をそろえずにたさないこと）`]}}
  if(k==='share'){let V,d,q,r;do{V=g.p([1,1.2,1.5,1.8,2,2.5,3]);d=g.p([2,3,4]);q=Math.floor(V*1000/(d*100));r=Math.round(V*1000-q*d*100)}while(r===0);
   return{q:`${V}Lのジュースを、1人に${d}dLずつ配ります。何人に配れて、何mLあまりますか。`,...choose(g,`単位を mL にそろえて　${fmt(V*1000)} ÷ ${d*100}`,[`そのまま　${V} ÷ ${d}`,`単位を dL にそろえて　${fmt(V*10)} ÷ ${d*100}`,`${V} × ${d}`]),ask:'① どう考える？',kind:'考え方',noEval:1,
    fields:[{u:'人に配れて',a:q},{u:'mLあまる',a:r}],fig:tape([{top:`${V}L ＝ ${fmt(V*1000)}mL`,segs:[...Array.from({length:q},()=>({v:d*100,t:`${d}dL`})),{v:r,t:'',c:2}]}]),hint:'L・dL・mL がまざっています。いちばん小さい mL にそろえよう。',
    ex:[`単位を mL にそろえます。${V}L ＝ ${fmt(V*1000)}mL、${d}dL ＝ ${d*100}mL（1dL ＝ 100mL）`,`${fmt(V*1000)} ÷ ${d*100} = ${q} あまり ${r}`,`${q}人に配れて、${r}mL あまります。たしかめ　${d*100} × ${q} + ${r} = ${fmt(V*1000)}`]}}
  const L=g.p([1.2,1.5,1.8,2.4,2.5,3.2]),p=g.i(3,9)*100+g.p([0,50]),ans=L*1000-p;
  return{q:`家から図書館までの道のりは${L}kmです。${p}m歩いたところで休みました。図書館まであと何mですか。`,...choose(g,`${fmt(L)} × 1000 − ${p}`,[`${fmt(L)} − ${p}`,`${p} − ${fmt(L)} × 100`,`${fmt(L)} × 100 − ${p}`]),ans,unit:'m',
   fig:tape([{top:`${L}km`,under:[1,1,'あと ？m'],segs:[{v:p,t:`${p}m`,c:2},{v:ans,t:'',gh:1}]}]),hint:'km を m になおしてから ひこう。',
   ex:[`1km ＝ 1000m なので、${L}km ＝ ${fmt(L*1000)}m`,`のこりは ひき算　${fmt(L*1000)} − ${p} = ${fmt(ans)}`,`答えは ${fmt(ans)}m（${fmt(ans/1000)}km）。km と m をそろえずにひかないこと。`]}}},

{id:'q2',u:'ryo',g:3,short:'時こく',name:'時こくと時間',pre:[],motto:'60分で1時間。ちょうどの時こくで区切る',
 lib:['「時こく」は時計がさす点（8時40分）、「時間」は2つの時こくのあいだの長さ（35分間）です。','1時間 ＝ 60分、1分 ＝ 60秒。<b>100分で1時間ではありません</b>。だから、時こくをふつうの数のようにひき算するとまちがえます（9時20分 − 7時45分 を 920 − 745 としない）。','くり上がり・くり下がりがあるときは、<b>ちょうどの時こく</b>（9時、10時…）で区切って考えると、まちがえません。','午前と午後をまたぐときは、正午（午後0時）で区切ります。'],
 gen(l,g){const F=(h,m)=>[{u:'時',a:h},{u:'分',a:m}];
  if(l===1){const after=g.r()<.55;
   if(after){const h=g.i(1,10),m=g.i(1,11)*5;let d;do{d=g.i(2,11)*5}while(m+d===60);const cr=m+d>=60,H=cr?h+1:h,M=(m+d)%60;
    const ch=cr?choose(g,`${m}分 + ${d}分 = ${m+d}分 → 60分で1時間くり上げる`,[`${m}分 + ${d}分 = ${m+d}分 → くり上げずに${h}時${m+d}分`,`${m}分 − ${d}分 で考える`,`${m}分 + ${d}分 = ${m+d}分 → 100分で1時間くり上げる`]):choose(g,`${m}分 + ${d}分 = ${m+d}分`,[`${m}分 − ${d}分`,`${h}時 + ${d}分`,`${m}分 + ${d}分 → 1時間くり上げる`]);
    return{q:`${tm(h,m)}の${d}分後の時こくは、何時何分ですか。`,...ch,ask:'① どう考える？',kind:'考え方',noEval:1,fields:F(H,M),
     fig:cr?tfig([[0,tm(h,m)],[60-m,`${h+1}時`],[d,'？']],[[0,1,`${60-m}分`],[1,2,`${d-(60-m)}分`]]):tfig([[0,tm(h,m)],[d,'？']],[[0,1,`${d}分`]]),hint:cr?`${h+1}時ちょうどまで、あと何分？`:'分のところに たすと？',
     ex:cr?[`ちょうどの時こく（${h+1}時）で区切って考えます。`,`${tm(h,m)}から${h+1}時までは ${60-m}分。${d}分のうち、のこりは ${d} − ${60-m} = ${d-(60-m)}分`,`だから ${h+1}時${M?M+'分':''}。（${m} + ${d} = ${m+d}分 を、60分 ＝ 1時間 でくり上げても同じ）`]
      :[`${d}分後は、分のところに${d}分を たします。`,`${m} + ${d} = ${m+d}（分）。60分より少ないので、くり上がりはありません。`,`答えは ${h}時${M}分`]}}
   const h=g.i(2,11),m=g.i(1,11)*5;let d;do{d=g.i(2,11)*5}while(d===m);const cr=d>m,H=cr?h-1:h,M=(m-d+60)%60;
   const ch=cr?choose(g,`${h}時まで ${m}分もどり、さらに ${d-m}分もどる`,[`${m}分 − ${d}分 はできないので ${d}分 − ${m}分 = ${d-m}分 → ${h}時${d-m}分`,`${m}分 + ${d}分 で考える`,`${h}時${m}分から ${d}分もどるので、100分からひく`]):choose(g,`${m}分 − ${d}分 = ${m-d}分`,[`${m}分 + ${d}分`,`${d}分 − ${m}分`,`${h}時 − ${d}分`]);
   return{q:`${tm(h,m)}の${d}分前の時こくは、何時何分ですか。`,...ch,ask:'① どう考える？',kind:'考え方',noEval:1,fields:F(H,M),
    fig:cr?tfig([[0,'？'],[d-m,`${h}時`],[d,tm(h,m)]],[[0,1,`${d-m}分`],[1,2,`${m}分`]]):tfig([[0,'？'],[d,tm(h,m)]],[[0,1,`${d}分`]]),hint:cr?`${h}時ちょうどまでもどると、あと何分もどる？`:'分のところから ひくと？',
    ex:cr?[`ちょうどの時こく（${h}時）で区切って考えます。`,`${tm(h,m)}から${h}時まで ${m}分もどります。あと ${d} − ${m} = ${d-m}分 もどります。`,`${h}時の${d-m}分前は ${h-1}時${M}分（60 − ${d-m} = ${M}）`]
     :[`${d}分前は、分のところから${d}分を ひきます。`,`${m} − ${d} = ${m-d}（分）`,`答えは ${h}時${M}分`]}}
  if(l===2){const k=g.p(['dur','dur','sec','min']);
   if(k==='dur'){const h1=g.i(6,9),m1=g.i(1,11)*5,dur=g.i(13,34)*5,e=h1*60+m1+dur,h2=Math.floor(e/60),m2=e%60;
    const P=[[0,tm(h1,m1)],[60-m1,`${h1+1}時`]];if(h2>h1+1)P.push([dur-m2,`${h2}時`]);if(m2)P.push([dur,tm(h2,m2)]);
    const S=[[0,1,`${60-m1}分`]];if(h2>h1+1)S.push([1,2,`${h2-h1-1}時間`]);if(m2)S.push([P.length-2,P.length-1,`${m2}分`]);
    const pts=[`${60-m1}分`];if(h2>h1+1)pts.push(`${h2-h1-1}時間`);if(m2)pts.push(`${m2}分`);
    return{q:`${tm(h1,m1)}に家を出て、${tm(h2,m2)}に おばあちゃんの家に着きました。かかった時間は何時間何分ですか。`,
     ...choose(g,`ちょうどの時こくで区切って、${pts.join(' + ')} をたす`,[`時こくをふつうの数のように　${h2}${pad(m2)} − ${h1}${pad(m1)} とひく`,`${h2} − ${h1} = ${h2-h1}時間、${m2} − ${m1} の分だけ考える`,`${h2}時${m2}分 + ${h1}時${m1}分 をたす`]),ask:'① どう考える？',kind:'考え方',noEval:1,
     fields:[{u:'時間',a:Math.floor(dur/60)},{u:'分',a:dur%60}],fig:tfig(P,S),hint:`${h1+1}時ちょうどまでに何分？`,
     ex:[`ちょうどの時こく（${h1+1}時${h2>h1+1?`・${h2}時`:''}）で区切って考えます。`,`${tm(h1,m1)} → ${h1+1}時 は ${60-m1}分${h2>h1+1?`、${h1+1}時 → ${h2}時 は ${h2-h1-1}時間`:''}${m2?`、${h2}時 → ${tm(h2,m2)} は ${m2}分`:''}`,`あわせて ${pts.join(' + ')} = ${hm(dur)}${dur%60>=0&&60-m1+m2>=60?`（${60-m1+m2}分 ＝ 1時間${60-m1+m2-60}分 とくり上げる）`:''}`,`${h2}${pad(m2)} − ${h1}${pad(m1)} = ${h2*100+m2-h1*100-m1} のようにひくのはまちがい。1時間は100分ではなく60分です。`]}}
   if(k==='sec'){const q=g.i(1,9),r=g.i(1,11)*5,t=q*60+r;
    return{q:`${t}秒は、何分何秒ですか。`,...choose(g,`${t} ÷ 60 = ${q} あまり ${r}`,[`${t} ÷ 100`,`${t} × 60`,`${t} − 60 = ${t-60}`]),ask:'① どう考える？',kind:'考え方',noEval:1,
     fields:[{u:'分',a:q},{u:'秒',a:r}],fig:tape([{top:`${t}秒`,segs:[...Array.from({length:q},()=>({v:60,t:'60秒'})),{v:r,t:`${r}`,c:2}]}]),hint:'1分は何秒？',
     ex:['1分 ＝ <b>60秒</b> です。',`${t}秒の中に60秒が何こ分あるか　${t} ÷ 60 = ${q} あまり ${r}`,`${q}分${r}秒。たしかめ　60 × ${q} + ${r} = ${t}`]}}
   const h=g.i(1,4),m=g.i(1,11)*5;
   return{q:`${h}時間${m}分は、何分ですか。`,...choose(g,`${h} × 60 + ${m}`,[`${h} × 100 + ${m}`,`${h} + ${m}`,`${h} × 60 − ${m}`]),ans:h*60+m,unit:'分',
    fig:tape([{top:'？分',segs:[...Array.from({length:h},()=>({v:60,t:'60分'})),{v:m,t:`${m}`,c:2}]}]),hint:'1時間は何分？',
    ex:['1時間 ＝ <b>60分</b> です。',`${h}時間は 60 × ${h} = ${h*60}分`,`${h*60} + ${m} = ${h*60+m}分。（${h} × 100 + ${m} としないこと）`]}}
  const k=g.p(['chain','noon','movie']);
  if(k==='chain'){let h,m,w,x,y,e;do{h=g.i(7,9);m=g.i(0,11)*5;w=g.i(2,8)*5;x=g.i(1,3)*5;y=g.i(1,10)*5;e=h*60+m+w+x+60+y}while(e>=12*60||(w+x+y)<60&&g.r()<.5);
   const sm=w+x+y,dur=60+sm;
   return{q:`午前${tm(h,m)}に家を出て、駅まで${w}分歩き、駅で${x}分待ってから、電車に1時間${y}分乗りました。電車をおりたのは午前何時何分ですか。`,
    ...choose(g,`${w}分 + ${x}分 + 1時間${y}分 をあわせて、60分で1時間くり上げる`,[`${w}分 + ${x}分 + ${y}分 だけをたす`,`${w}分 + ${x}分 + 1時間${y}分 をあわせて、100分で1時間くり上げる`,`${w}分 + ${x}分 + 1時間${y}分 を、家を出た時こくからひく`]),ask:'① どう考える？',kind:'考え方',noEval:1,
    fields:F(Math.floor(e/60),e%60),fig:tfig([[0,tm(h,m)],[w,'駅'],[w+x,'電車'],[dur,'？']],[[0,1,`${w}分`],[1,2,`${x}分`],[2,3,`1時間${y}分`]]),hint:'かかった時間を全部あわせてから、時こくにたそう。',
    ex:[`かかった時間を全部あわせます。${w} + ${x} + ${y} = ${sm}分 と 1時間 で、1時間${sm}分${sm>=60?` ＝ ${hm(dur)}`:''}`,`午前${tm(h,m)}の${hm(dur)}後を考えます。`,`答えは 午前${tm(Math.floor(e/60),e%60)}。60分ごとに1時間くり上げます。`]}}
  if(k==='noon'){const h1=g.i(8,11),m1=g.i(1,11)*5,h2=g.i(1,4),m2=g.i(0,11)*5,a=(12-h1)*60-m1,dur=a+h2*60+m2;
   return{q:`図書館は午前${tm(h1,m1)}から午後${tm(h2,m2)}まで あいていました。あいていた時間は何時間何分ですか。`,
    ...choose(g,`正午（午後0時）で区切って、午前の分と午後の分をたす`,[`${h2}時${m2}分 − ${h1}時${m1}分 で計算する`,`${h1} + ${h2} = ${h1+h2}時間 とする`,`午後${tm(h2,m2)}を、そのまま答えにする`]),ask:'① どう考える？',kind:'考え方',noEval:1,
    fields:[{u:'時間',a:Math.floor(dur/60)},{u:'分',a:dur%60}],fig:tfig([[0,`午前${tm(h1,m1)}`],[a,'正午'],[dur,`午後${tm(h2,m2)}`]],[[0,1,hm(a)],[1,2,'？']]),hint:'正午（午後0時）で区切ってみよう。',
    ex:['午前と午後をまたぐので、<b>正午（午後0時）</b>で区切ります。',`午前${tm(h1,m1)} → 正午 は ${hm(a)}、正午 → 午後${tm(h2,m2)} は ${hm(h2*60+m2)}`,`あわせて ${hm(a)} + ${hm(h2*60+m2)} = ${hm(dur)}`]}}
  let eh,em,L;do{eh=g.i(2,6);em=g.i(0,11)*5;L=g.i(13,34)*5}while(eh*60+em-L<60);const s=eh*60+em-L;
  return{q:`上映時間が${hm(L)}の映画が、午後${tm(eh,em)}に終わりました。映画が始まったのは午後何時何分ですか。`,
   ...choose(g,`午後${tm(eh,em)}から ${hm(L)} もどる`,[`午後${tm(eh,em)}に ${hm(L)} をたす`,`${eh}${pad(em)} − ${Math.floor(L/60)}${pad(L%60)} とふつうの数でひく`,`${hm(L)} から ${tm(eh,em)} をひく`]),ask:'① どう考える？',kind:'考え方',noEval:1,
   fields:F(Math.floor(s/60),s%60),fig:tfig([[0,'？'],[L,`午後${tm(eh,em)}`]],[[0,1,hm(L)]]),hint:'終わった時こくから、上映時間の分だけ もどろう。',
   ex:['始まった時こくは、終わった時こくから上映時間の分だけ<b>もどった</b>時こくです。',`午後${tm(eh,em)}から ${Math.floor(L/60)}時間もどると 午後${tm(eh-Math.floor(L/60),em)}${L%60?`、さらに${L%60}分もどると 午後${tm(Math.floor(s/60),s%60)}`:''}`,`答えは 午後${tm(Math.floor(s/60),s%60)}。分がたりないときは、1時間を60分にしてからひきます。`]}}},

{id:'q3',u:'ryo',g:5,short:'面積の単位',name:'面積・体積の単位',pre:['ar1'],motto:'1辺の長さから考える。面積は2回、体積は3回かける',
 lib:['面積の単位は「1辺が○の正方形」です。1㎡ は1辺1m（100cm）の正方形なので 100 × 100 ＝ 10000㎠。1a は1辺10m で 100㎡、1ha は1辺100m で 10000㎡、1㎢ は1辺1km で 1000000㎡。','体積の単位は「1辺が○の立方体」です。1㎥ は1辺100cm なので 100 × 100 × 100 ＝ 1000000㎤。1L は1辺10cm の立方体で 1000㎤、1mL ＝ 1㎤、1dL ＝ 100㎤、1㎥ ＝ 1000L。','長さが10倍になると、面積は 10 × 10 ＝ 100倍、体積は 10 × 10 × 10 ＝ 1000倍になります。','まちがえやすいところ：1m ＝ 100cm だから 1㎡ ＝ 100㎠、としてしまうこと。'],
 gen(l,g){
  const U=[{b:'㎡',s:'㎠',k:10000,w:'1㎡は1辺100cmの正方形なので、100 × 100 = 10000㎠'},{b:'a',s:'㎡',k:100,w:'1aは1辺10mの正方形なので、10 × 10 = 100㎡'},{b:'ha',s:'a',k:100,w:'1haは10000㎡、1aは100㎡なので、10000 ÷ 100 = 100a'},{b:'ha',s:'㎡',k:10000,w:'1haは1辺100mの正方形なので、100 × 100 = 10000㎡'},
   {b:'㎢',s:'ha',k:100,w:'1㎢は1000000㎡、1haは10000㎡なので、1000000 ÷ 10000 = 100ha'},{b:'㎥',s:'㎤',k:1000000,w:'1㎥は1辺100cmの立方体なので、100 × 100 × 100 = 1000000㎤'},{b:'L',s:'㎤',k:1000,w:'1Lは1辺10cmの立方体なので、10 × 10 × 10 = 1000㎤'},
   {b:'㎥',s:'L',k:1000,w:'1㎥（1辺100cm）には、1L（1辺10cm）の立方体が たて・横・高さに10こずつ、10 × 10 × 10 = 1000こ入ります'},{b:'dL',s:'㎤',k:100,w:'1Lは1000㎤、1dLは1Lの10分の1なので、1000 ÷ 10 = 100㎤'}];
  const KS=[10,100,1000,10000,1000000];
  if(l===1){const u=g.p(U),a=g.i(2,9),w=g.sh(KS.filter(x=>x!==u.k));
   return{q:`${a}${u.b} は 何${u.s}ですか。`,...choose(g,`${a} × ${u.k}`,w.map(x=>`${a} × ${x}`)),ans:a*u.k,unit:u.s,
    fig:dline([[0,`0${u.b}`,`0${u.s}`],[1,`1${u.b}`,`${u.k}${u.s}`],[a,`${a}${u.b}`,`？${u.s}`]],{tn:u.b,bn:u.s}),hint:`1${u.b}は、1辺がどれだけの正方形（立方体）かな？`,
    ex:[u.w+'。',`${a}${u.b}は その${a}こ分なので　${a} × ${u.k} = ${a*u.k}`,`答えは ${a*u.k}${u.s}`]}}
  if(l===2){
   if(g.r()<.5){const u=g.p(U.filter(x=>x.k>=100)),x=g.p([0.5,1.5,2.5,0.8,3.2,0.25,1.2,4.5]),N=+fmt(x*u.k),w=KS.filter(y=>y!==u.k);
    return{q:`${N}${u.s} は 何${u.b}ですか。`,...choose(g,`${N} ÷ ${u.k}`,[`${N} × ${u.k}`,...w.map(y=>`${N} ÷ ${y}`)]),ans:x,unit:u.b,
     fig:dline([[0,`0${u.b}`,`0${u.s}`],[1,`1${u.b}`,`${u.k}${u.s}`],[x,`？${u.b}`,`${N}${u.s}`]],{tn:u.b,bn:u.s}),hint:`1${u.b}は何${u.s}かな？ ${N}${u.s}は その何こ分？`,
     ex:[u.w+'。',`${N}${u.s}の中に ${u.k}${u.s}が いくつ分あるか　→　${N} ÷ ${u.k} = ${fmt(x)}`,`答えは ${fmt(x)}${u.b}。小さい単位から大きい単位にするときは わり算です。`]}}
   const ha=g.r()<.4;let h,w;
   if(ha){h=g.p([200,250,300,400,500]);w=g.p([100,200,300,400,600,800])}else{h=g.p([20,25,30,40,50]);w=g.p([10,20,30,40,60,80])}
   const S=h*w,ans=ha?S/10000:S/100,uu=ha?'ha':'a',kk=ha?10000:100;
   return{q:`たて${h}m、横${w}mの長方形の${ha?'土地':'畑'}があります。面積は何${uu}ですか。`,...choose(g,`${h} × ${w} ÷ ${kk}`,[`${h} × ${w} ÷ ${ha?100:10000}`,`${h} × ${w}`,`(${h} + ${w}) × 2 ÷ ${kk}`,`${h} × ${w} ÷ 10`]),ans,unit:uu,
    fig:rectF(w,h,w+'m',h+'m'),hint:`まず㎡で面積を出して、1${uu}が何㎡かを考えよう。`,
    ex:[`まず㎡で求めます。${h} × ${w} = ${S}㎡`,`1${uu} ＝ ${kk}㎡（1辺${ha?100:10}mの正方形）なので　${S} ÷ ${kk} = ${fmt(ans)}`,`答えは ${fmt(ans)}${uu}`]}}
  const k=g.p(['tank','tank','km','depth']);
  if(k==='tank'){const a=g.p([1.2,1.5,0.8,0.6,2]),b=g.p([30,40,50,60]),c=g.p([20,30,40,50]),A=a*100,V=A*b*c,ans=V/1000;
   return{q:`内側の長さが、たて${a}m、横${b}cm、深さ${c}cmの水そうがあります。この水そうには、水が何L入りますか。`,...choose(g,`${fmt(A)} × ${b} × ${c} ÷ 1000`,[`${fmt(a)} × ${b} × ${c} ÷ 1000`,`${fmt(A)} × ${b} × ${c} ÷ 100`,`${fmt(A)} × ${b} × ${c}`]),ans,unit:'L',
    fig:dline([[0,'0㎤','0L'],[1000,'1000㎤','1L'],[V,`${fmt(V)}㎤`,'？L']],{tn:'体積',bn:'かさ'}),hint:'m と cm がまざっています。まず cm にそろえよう。',
    ex:[`長さを cm にそろえます。${a}m ＝ ${fmt(A)}cm`,`体積は ${fmt(A)} × ${b} × ${c} = ${fmt(V)}㎤`,`1L ＝ 1000㎤ なので　${fmt(V)} ÷ 1000 = ${fmt(ans)}L`]}}
  if(k==='km'){const x=g.p([2,3,4,5,1.5,2.5]),S=x*x,ans=S*100;
   return{q:`1辺が${x}kmの正方形の形をした土地があります。この土地の面積は何haですか。`,...choose(g,`${fmt(x)} × ${fmt(x)} × 100`,[`${fmt(x)} × ${fmt(x)} × 10`,`${fmt(x)} × 4 × 100`,`${fmt(x)} × ${fmt(x)} × 10000`]),ans,unit:'ha',
    fig:rectF(1,1,x+'km',x+'km'),hint:'まず㎢で面積を出そう。1㎢は何ha？',
    ex:[`まず㎢で求めます。${fmt(x)} × ${fmt(x)} = ${fmt(S)}㎢`,'1㎢ は1辺1000mの正方形で 1000000㎡、1ha は 10000㎡ なので、1㎢ ＝ 100ha',`${fmt(S)} × 100 = ${fmt(ans)}ha`]}}
  const a=g.p([20,30,40,50]),b=g.p([20,25,30,40,60]),d=g.i(3,15),V=a*b*d/1000;if(!Number.isInteger(V*10))return this.gen(3,g);
  return{q:`内側の長さが、たて${a}cm、横${b}cmの水そうに、${fmt(V)}Lの水を入れました。水の深さは何cmになりますか。`,...choose(g,`${fmt(V)} × 1000 ÷ (${a} × ${b})`,[`${fmt(V)} ÷ (${a} × ${b})`,`${fmt(V)} × 1000 × ${a} × ${b}`,`${fmt(V)} × 100 ÷ (${a} × ${b})`]),ans:d,unit:'cm',
   fig:rectF(b,a,b+'cm',a+'cm'),hint:'L を ㎤ になおして、底の面積でわろう。',
   ex:[`1L ＝ 1000㎤ なので、${fmt(V)}L ＝ ${fmt(V*1000)}㎤`,`底の面積は ${a} × ${b} = ${a*b}㎠。体積 ＝ 底の面積 × 深さ なので、深さ ＝ 体積 ÷ 底の面積`,`${fmt(V*1000)} ÷ ${a*b} = ${d}cm`]}}},

/* ================= 角と図形 ================= */
{id:'g1',u:'kaku',g:4,short:'角度',name:'角度の基本（一直線・一回り・三角形）',pre:[],motto:'一直線は180°、一回りは360°、三角形の角の和は180°',
 lib:['角の大きさは、辺の長さではなく<b>開きぐあい</b>です。辺を長くかいても、角の大きさは変わりません。','一直線の角は 180°、一回りの角は 360°。だから「一直線の上で、となりの角は 180°からひく」「一回りは 360°からひく」で求められます。','三角形の3つの角を切ってならべると、ぴったり一直線になります。だから三角形の角の和は <b>180°</b>。','2本の直線が交わってできる、向かい合った角（対頂角）は等しい。三角定規の角は 30°・60°・90° と 45°・45°・90°。'],
 gen(l,g){
  if(l===1){const k=g.p(['line','round','tri']);
   if(k==='line'){const a=g.p(A5(25,155).filter(x=>x!==90)),O=[270,180],R=g.r()<.5,kv=R?a:180-a;
    const fig=svg(540,210,ln([50,180],[490,180])+ln(O,pt(O,a,150))+ang(O,0,a,R?`${a}°`:'？')+ang(O,a,180,R?'？':`${180-a}°`));
    return{q:'下の図で、？の角は何度ですか。',...choose(g,`180 − ${kv}`,[`360 − ${kv}`,kv>90?`${kv} − 90`:`90 − ${kv}`,`180 + ${kv}`]),ans:180-kv,unit:'°',fig,showFig:1,hint:'まっすぐな線（一直線）の角は何度？',
     ex:['一直線の角は<b>180°</b>です。図の2つの角をあわせると、一直線になります。',`？ ＝ 180° − ${kv}° ＝ ${180-kv}°`,`たしかめ　${kv} + ${180-kv} = 180`]}}
   if(k==='round'){const a=g.p(A5(40,160)),r0=g.i(-6,12)*5,O=[270,135];
    const fig=svg(540,270,ln(O,pt(O,r0,120))+ln(O,pt(O,r0+a,120))+ang(O,r0,r0+a,`${a}°`)+ang(O,r0+a,r0+360,'？',{r:20,d:24}));
    return{q:'下の図で、？の角は何度ですか。',...choose(g,`360 − ${a}`,[`180 − ${a}`,`${a} + 180`,`360 + ${a}`]),ans:360-a,unit:'°',fig,showFig:1,hint:'一回りの角は何度？',
     ex:['一回りの角は<b>360°</b>です。？の角と${a}°の角をあわせると一回りです。'.replace('${a}',a),`？ ＝ 360° − ${a}° ＝ ${360-a}°`,'180°より大きい角も、一回りの360°からひけば求められます。']}}
   let x,y;do{x=g.i(6,20)*5;y=g.i(6,20)*5}while(180-x-y<30);const A=[x,y,180-x-y],u=g.i(0,2),kn=A.filter((_,i)=>i!==u);
   const F=fit(build(A,g),{mh:190});
   return{q:'下の図の三角形で、？の角は何度ですか。',...choose(g,`180 − ${kn[0]} − ${kn[1]}`,[`180 − ${kn[0]} + ${kn[1]}`,`360 − ${kn[0]} − ${kn[1]}`,`${kn[0]} + ${kn[1]}`]),ans:A[u],unit:'°',
    fig:svg(540,F.H,polyS(F.P)+angsP(F.P,A.map((v,i)=>i===u?'？':`${v}°`))),showFig:1,hint:'三角形の3つの角をあわせると何度？',
    ex:['三角形の3つの角の大きさの和は<b>180°</b>です（3つの角を切ってならべると一直線になる）。',`？ ＝ 180° − ${kn[0]}° − ${kn[1]}° ＝ ${A[u]}°`,`たしかめ　${A.join(' + ')} = 180`]}}
  if(l===2){
   if(g.r()<.5){const a=g.p(A5(35,145).filter(x=>x!==90)),r0=g.i(-4,4)*5,O=[270,140],S=[a,180-a,a,180-a],ray=[r0,r0+a,r0+180,r0+180+a];
    const pk=g.i(0,3);let pu;do{pu=g.i(0,3)}while(pu===pk);const kv=S[pk],same=(pu-pk)%2===0,ans=same?kv:180-kv;
    let s=ln(pt(O,r0,200),pt(O,r0+180,200))+ln(pt(O,r0+a,120),pt(O,r0+a+180,120));
    s+=ang(O,ray[pk],ray[(pk+1)%4],`${kv}°`)+ang(O,ray[pu],ray[(pu+1)%4],'？');
    return{q:'下の図のように、2本の直線が交わっています。？の角は何度ですか。',...choose(g,same?`${kv}`:`180 − ${kv}`,same?[`180 − ${kv}`,`360 − ${kv}`,`${kv} × 2`]:[`${kv}`,`360 − ${kv}`,`90 + ${kv}`]),ans,unit:'°',
     fig:svg(540,280,s),showFig:1,hint:same?'向かい合った角は、どんな関係？':'？の角と'+kv+'°の角をあわせると、一直線になっていない？',
     ex:same?['2本の直線が交わってできる<b>向かい合った角（対頂角）は等しい</b>です。',`どちらも、一直線180°から となりの角（${180-kv}°）をひいた角だからです。180 − ${180-kv} = ${kv}`,`？ ＝ ${kv}°`]
      :['？の角と${kv}°の角は、ならんで<b>一直線</b>になっています。'.replace('${kv}',kv),`？ ＝ 180° − ${kv}° ＝ ${ans}°`,'交わった直線のまわりの4つの角は、2種類の大きさしかありません。']}}
   const sum=g.r()<.5;let al,be,pair;
   const P=sum?[[45,30],[45,60],[45,90],[90,30],[90,60]]:[[45,30],[45,60],[45,90],[90,30],[90,60]];pair=g.p(P);
   const O=sum?[190,225]:[150,225],s0=g.i(0,3)*5;
   const rul=(st,an,kind,cls)=>{let X,Y;if(an===90){X=pt(O,st,kind===45?130:100);Y=pt(O,st+90,kind===45?130:173)}else{const L=an===60?80:an===30?140:130;X=pt(O,st,L);Y=pt(O,st+an,L/Math.cos(an*RD))}
     return polyS([O,X,Y],cls)+(an===90?rmk(O,st,st+90):rmk(X,dir(X,O),dir(X,Y)))};
   let s,ans,ex,ch;
   if(sum){const first=g.r()<.5;const [c1,k1,c2,k2]=first?[pair[0],45,pair[1],30]:[pair[1],30,pair[0],45];
    s=rul(s0,c1,k1,'sh')+rul(s0+c1,c2,k2,'s1')+ang(O,s0,s0+c1+c2,'？',{r:56,d:22});ans=c1+c2;
    ch=choose(g,`${c1} + ${c2}`,[`${c1} − ${c2}`.replace(`${c1} − ${c2}`,c1>c2?`${c1} − ${c2}`:`${c2} − ${c1}`),`180 − ${c1} − ${c2}`,`${c1} + ${c2} + 90`]);
    ex=['三角定規の角は <b>30°・60°・90°</b> と <b>45°・45°・90°</b> です。',`図で、ならんでいる2つの角は ${c1}° と ${c2}° です。`,`？ ＝ ${c1}° + ${c2}° ＝ ${ans}°`]}
   else{const big=Math.max(...pair),small=Math.min(...pair),kb=pair[0]===big?45:30,ks=kb===45?30:45;
    s=rul(s0,big,kb,'sh')+rul(s0,small,ks,'s1')+ang(O,s0+small,s0+big,'？',{r:big-small<35?110:70,d:26});ans=big-small;
    ch=choose(g,`${big} − ${small}`,[`${big} + ${small}`,`180 − ${big} − ${small}`,`90 − ${big-small}`]);
    ex=['三角定規の角は <b>30°・60°・90°</b> と <b>45°・45°・90°</b> です。',`2まいの三角定規は同じ点から重なっています。大きい角 ${big}° から、重なった小さい角 ${small}° をひいた分が？です。`,`？ ＝ ${big}° − ${small}° ＝ ${ans}°`]}
   return{q:`2まいの三角定規を、下の図のように${sum?'ならべました':'重ねました'}。？の角は何度ですか。`,...ch,ans,unit:'°',fig:svg(540,250,s),showFig:1,hint:'三角定規の角は 30°・60°・90° と 45°・45°・90°。どの角が使われている？',ex}}
  let x,y;do{x=g.i(7,16)*5;y=g.i(7,16)*5}while(180-x-y<35);const A=[x,180-x-y,y],v=g.i(0,2);
  const F=fit(build(A,g),{mh:180,pr:150,pl:60});const P=F.P,E=pt(P[1],dir(P[0],P[1]),110);const ext=A[0]+A[2];
  let labs,ans,ch,ex,extL;
  if(v===0){labs=[`${A[0]}°`,null,`${A[2]}°`];extL='？';ans=ext;ch=choose(g,`${A[0]} + ${A[2]}`,[`180 − ${A[0]} − ${A[2]}`,`180 − ${A[0]}`,`360 − ${A[0]} − ${A[2]}`]);
   ex=['三角形の1つの外側の角（外角）は、<b>となりにない2つの内側の角の和</b>に等しくなります。',`？ ＝ ${A[0]}° + ${A[2]}° ＝ ${ext}°`,`たしかめ　内側の角は 180 − ${A[0]} − ${A[2]} = ${A[1]}°、外側は 180 − ${A[1]} = ${ext}°（一直線）`]}
  else{const kn=v===1?A[2]:A[0],un=v===1?A[0]:A[2];labs=v===1?['？',null,`${A[2]}°`]:[`${A[0]}°`,null,'？'];extL=`${ext}°`;ans=un;
   ch=choose(g,`${ext} − ${kn}`,[`${ext} + ${kn}`,`180 − ${ext} − ${kn}`,`180 − ${kn}`]);
   ex=['三角形の外角は、<b>となりにない2つの内側の角の和</b>です。',`だから ${ext}° ＝ ？ + ${kn}°　→　？ ＝ ${ext}° − ${kn}° ＝ ${ans}°`,`たしかめ　となりの内側の角は 180 − ${ext} = ${A[1]}°、${A[0]} + ${A[1]} + ${A[2]} = 180`]}
  const fig=svg(540,F.H,polyS(P)+ln(P[1],E)+angsP(P,labs)+ang(P[1],dir(P[1],E),dir(P[1],P[2]),extL));
  return{q:'下の図は、三角形の1つの辺をのばしたものです。？の角は何度ですか。',...ch,ans,unit:'°',fig,showFig:1,hint:'のばした線の外側の角は、三角形のどの角とどの角の和？',ex}}},

{id:'g2',u:'kaku',g:5,short:'多角形の角',name:'四角形・多角形の角',pre:['g1'],motto:'三角形に分ければ、角の和がわかる',
 lib:['四角形は、1本の対角線で三角形2つに分けられます。だから四角形の角の和は 180 × 2 ＝ <b>360°</b>。','n角形は、1つの頂点から対角線をひくと、三角形が（n − 2）こできます。だから角の和は <b>180 × (n − 2)</b>。五角形 540°、六角形 720°。','正多角形はすべての角が等しいので、1つの角 ＝ 角の和 ÷ n。','外側の角（外角）の和は、何角形でも <b>360°</b>。1つの頂点で 内角 ＋ 外角 ＝ 180°。正多角形なら 1つの外角 ＝ 360 ÷ n。'],
 gen(l,g){
  const NM={3:'三角形',4:'四角形',5:'五角形',6:'六角形',7:'七角形',8:'八角形',9:'九角形',10:'十角形',11:'十一角形',12:'十二角形',15:'十五角形',18:'十八角形',20:'二十角形'};
  const reg=(n,diag,mark)=>{const R=105,O=[270,135],P=[];for(let i=0;i<n;i++)P.push(pt(O,-90-180/n+360*i/n,R));let s=polyS(P);
   if(diag)for(let i=2;i<n-1;i++)s+=ln(P[0],P[i],'tk');if(mark)s+=angAt(P[1],P[2],P[0],mark);return svg(540,260,s)};
  if(l===1){let A;do{A=[0,0,0].map(()=>g.i(12,26)*5);A.push(360-A[0]-A[1]-A[2])}while(A[3]<60||A[3]>135||A.includes(90)&&g.r()<.5);
   const u=g.i(0,3),kn=A.filter((_,i)=>i!==u),F=fit(build(A,g),{mh:180});
   return{q:'下の図の四角形で、？の角は何度ですか。',...choose(g,`360 − ${kn[0]} − ${kn[1]} − ${kn[2]}`,[`180 − ${kn[0]} − ${kn[1]} − ${kn[2]}`,`360 − ${kn[0]} − ${kn[1]}`,`${kn[0]} + ${kn[1]} + ${kn[2]} − 180`]),ans:A[u],unit:'°',
    fig:svg(540,F.H,polyS(F.P)+ln(F.P[0],F.P[2],'tk')+angsP(F.P,A.map((v,i)=>i===u?'？':v===90?{t:'',o:{right:1}}:`${v}°`))),showFig:1,hint:'点線の対角線で、四角形は三角形いくつに分かれる？',
    ex:['四角形は対角線で<b>三角形2つ</b>に分けられるので、角の和は 180 × 2 ＝ 360°。',`？ ＝ 360° − ${kn[0]}° − ${kn[1]}° − ${kn[2]}° ＝ ${A[u]}°`,`たしかめ　${A.join(' + ')} = 360${A.includes(90)?'（直角の印は90°）':''}`]}}
  if(l===2){
   if(g.r()<.55){const n=g.p([5,6,7,8,9,10,11,12,15,18,20]);
    return{q:`下の図のような${NM[n]}の、${n}つの角の大きさの和は何度ですか。`,...choose(g,`180 × (${n} − 2)`,[`180 × ${n}`,`360 × (${n} − 2)`,`180 × (${n} − 3)`,`360 × ${n}`]),ans:180*(n-2),unit:'°',
     fig:reg(n,1),showFig:1,hint:'1つの頂点から対角線をひくと、三角形はいくつできる？',
     ex:[`1つの頂点から対角線をひくと、${NM[n]}は三角形 <b>${n} − 2 ＝ ${n-2}こ</b> に分かれます。`,`三角形1つの角の和は180°なので　180 × ${n-2} = ${180*(n-2)}°`,`${n}こではなく${n-2}こ。対角線をひいた頂点のとなりの2辺は、三角形を作らないからです。`]}}
   const n=g.p([5,6,8,9,10,12]),S=180*(n-2);
   return{q:`下の図は正${NM[n]}です。？の角（1つの角）は何度ですか。`,...choose(g,`180 × (${n} − 2) ÷ ${n}`,[`180 × ${n} ÷ (${n} − 2)`,`360 ÷ ${n}`,`180 ÷ ${n}`]),ans:S/n,unit:'°',
    fig:reg(n,1,'？'),showFig:1,hint:'まず角の和を求めよう。正多角形は角が全部同じ大きさ。',
    ex:[`正${NM[n]}の角の和は　180 × (${n} − 2) = ${S}°`,`正多角形は${n}つの角が全部等しいので　${S} ÷ ${n} = ${S/n}°`,`360 ÷ ${n} = ${fmt(360/n)}° は「外側の角（外角）」です。内側の角は 180 − ${fmt(360/n)} = ${S/n}° と出してもよい。`]}}
  const k=g.p(['ext','int','penta','penta']);
  if(k==='penta'){let A;do{A=[0,0,0,0].map(()=>g.i(17,27)*5);A.push(540-A.reduce((s,x)=>s+x,0))}while(A[4]<85||A[4]>150);
   const u=g.i(0,4),kn=A.filter((_,i)=>i!==u),F=fit(build(A,g),{mh:190});
   return{q:'下の図の五角形で、？の角は何度ですか。',...choose(g,`540 − ${kn.join(' − ')}`,[`360 − ${kn.join(' − ')}`,`720 − ${kn.join(' − ')}`,`${kn.join(' + ')} − 180`]),ans:A[u],unit:'°',
    fig:svg(540,F.H,polyS(F.P)+ln(F.P[0],F.P[2],'tk')+ln(F.P[0],F.P[3],'tk')+angsP(F.P,A.map((v,i)=>i===u?'？':`${v}°`))),showFig:1,hint:'五角形の角の和は何度？ 点線の対角線で三角形に分けてみよう。',
    ex:['五角形は、1つの頂点からの対角線で<b>三角形3つ</b>に分けられるので、角の和は 180 × 3 ＝ 540°。',`？ ＝ 540° − ${kn.join('° − ')}° ＝ ${A[u]}°`,`たしかめ　${A.join(' + ')} = 540`]}}
  const n=g.p([5,6,8,9,10,12,15,18,20,24,30,36]),ex1=360/n,in1=180-ex1;
  const O=[250,170],Pn=pt(O,ex1,200),E=pt(O,0,200),B=[40,170],q=k==='ext';
  const fig=svg(540,230,ln(B,O)+ln(O,Pn)+ln(O,E,'tk')+ang(O,0,ex1,q?`${fmt(ex1)}°`:'',{r:70,d:16})+ang(O,ex1,180,q?'':`${fmt(in1)}°`,{r:30})+T(140,214,'正多角形の1つの頂点'));
  if(q)return{q:`1つの外側の角（外角）が${fmt(ex1)}°の正多角形があります。図はその1つの頂点のところです。この正多角形は何角形ですか。`,...choose(g,`360 ÷ ${fmt(ex1)}`,[`180 ÷ ${fmt(ex1)}`,`540 ÷ ${fmt(ex1)}`,`(180 − ${fmt(ex1)}) ÷ ${fmt(ex1)}`]),ans:n,unit:'角形',fig,showFig:1,hint:'外角を全部あわせると何度？',
   ex:['どんな多角形でも、<b>外角の和は360°</b>です（まわりを1周すると、向きが1回転するから）。',`正多角形は外角が全部同じなので、外角の数は　360 ÷ ${fmt(ex1)} = ${n}`,`外角の数 ＝ 頂点の数なので、正${n}角形です。`]};
  return{q:`1つの内側の角が${fmt(in1)}°の正多角形があります。図はその1つの頂点のところです。この正多角形は何角形ですか。`,...choose(g,`360 ÷ (180 − ${fmt(in1)})`,[`360 ÷ ${fmt(in1)}`,`180 × ${fmt(in1)} ÷ 360`,`(180 − ${fmt(in1)}) ÷ 2`]),ans:n,unit:'角形',fig,showFig:1,hint:'内角がわかれば外角もわかる。外角の和は何度？',
   ex:[`1つの頂点で 内角 ＋ 外角 ＝ 180° なので、外角は　180 − ${fmt(in1)} = ${fmt(ex1)}°`,`外角の和は何角形でも<b>360°</b>。だから外角の数は　360 ÷ ${fmt(ex1)} = ${n}`,`正${n}角形です。180 × (n − 2) ÷ n = ${fmt(in1)} から考えるより、外角を使うほうがずっと楽です。`]}}},

{id:'g8',max:4,u:'kaku',g:'J',short:'入試の角度',name:'入試の角度（平行線・二等辺三角形・折り返し）',pre:['g2'],motto:'等しい角をさがして、180°と360°で考える',
 lib:['平行な2本の直線に1本の直線が交わるとき、<b>同位角</b>（同じ位置の角）と<b>錯角</b>（Zの形の角）は等しくなります。平行線の内側で同じ側にある2つの角は、あわせて180°。','二等辺三角形は、2つの底角（等しい辺にはさまれていない2つの角）が等しい。頂角がわかれば 底角 ＝ (180 − 頂角) ÷ 2。','平行線の間の「くの字」の角は、平行線を1本たしてかくと、上と下の角の和になります。','折り返した図形は、もとの形と<b>合同</b>。折り返す前と後で、同じ角が2つできます。星形の先の5つの角の和は180°、へこんだ四角形（ブーメラン形）は へこんだ角 ＝ ほかの3つの角の和。'],
 gen(l,g){
  if(l===4){/* ★4 正多角形の対角線・正多角形と正三角形・正三角形の折り返し */const k=g.p(['diag','tri','tri','fold','fold']);
   const isect=(p1,p2,p3,p4)=>{const d=(p1[0]-p2[0])*(p3[1]-p4[1])-(p1[1]-p2[1])*(p3[0]-p4[0]),a=p1[0]*p2[1]-p1[1]*p2[0],b=p3[0]*p4[1]-p3[1]*p4[0];return[(a*(p3[0]-p4[0])-(p1[0]-p2[0])*b)/d,(a*(p3[1]-p4[1])-(p1[1]-p2[1])*b)/d]};
   const NM={4:'正方形',5:'正五角形',6:'正六角形',8:'正八角形',9:'正九角形',10:'正十角形',12:'正十二角形'};
   const reg=n=>{const V=[];for(let i=0;i<n;i++){const th=(270+540/n-360/n*i)*RD;V.push([Math.cos(th),Math.sin(th)])}return V};
   if(k==='diag'){const n=g.p([5,6]),I=180*(n-2)/n,b=(180-I)/2,askB=g.r()<.5,ans=askB?180-2*b:2*b;
    const V=reg(n),Pm=isect(V[0],V[2],V[1],V[3]),F=fit([...V,Pm],{mh:220}),Q=F.P,[A,B,C,D]=Q,P=Q[n];
    let s=polyS(Q.slice(0,n))+ln(A,C)+ln(B,D)+vlab(Q.slice(0,n),['A','B','C','D'])+T(P[0],P[1]-12,'P')+(askB?angAt(P,B,C,'？',{r:22}):angAt(P,A,B,'？',{r:22}));
    return{q:`下の図は${NM[n]}です。対角線 AC と BD が点Pで交わっています。角${askB?'BPC':'APB'}は何度ですか。`,ans,unit:'°',fig:svg(540,F.H,s),showFig:1,
     hint:'三角形ABCと三角形BCDは、どちらも二等辺三角形だね。',
     ex:[`${NM[n]}の1つの角は　180 × (${n} − 2) ÷ ${n} ＝ ${I}°`,`三角形ABCは AB＝BC の二等辺三角形なので、角BCA ＝ (180 − ${I}) ÷ 2 ＝ ${b}°。三角形BCDも同じで、角CBD ＝ ${b}°`,
      askB?`三角形PBCで　角BPC ＝ 180 − ${b} × 2 ＝ ${ans}°`:`角APB は三角形PBCの外角なので、となりにない2つの角の和　${b} ＋ ${b} ＝ ${ans}°`]}}
   if(k==='tri'){const out=g.r()<.25,n=out?4:g.p([4,4,5,5,9,10,12]),I=180*(n-2)/n,ABE=out?I+60:I-60,base=(180-ABE)/2,aed=!out&&n<=5&&g.r()<.45,ans=aed?60+I:base,askE=!aed&&g.r()<.5;
    const V=reg(n),sd=Math.hypot(V[1][0]-V[2][0],V[1][1]-V[2][1]),Em=[0,V[1][1]+(out?-1:1)*sd*Math.sqrt(3)/2],F=fit([...V,Em],{mh:220}),Q=F.P,[A,B,C,D]=Q,E=Q[n];
    let s=polyS(Q.slice(0,n))+polyS([B,C,E],'s1')+ln(A,E)+(aed?ln(D,E):'')+vlab(Q.slice(0,n),['A','B','C','D'])+T(E[0],E[1]+24,'E');
    s+=aed?angAt(E,A,D,'？',{r:20}):askE?angAt(E,A,B,'？',{r:26}):angAt(A,B,E,'？',{r:30});
    const nm=aed?'AED':askE?'AEB':'BAE';
    return{q:`下の図のように、${NM[n]}ABCD${n>4?'…':''}の辺BCを1辺とする正三角形EBCを、${NM[n]}の${out?'外':'内'}がわにかきました。角${nm}は何度ですか。`,ans,unit:'°',fig:svg(540,F.H,s),showFig:1,
     hint:'AB と BE の長さをくらべてみよう。どちらも同じ1辺の長さだね。',
     ex:[`${NM[n]}の1つの角は ${I}°、正三角形の1つの角は 60°。だから 角ABE ＝ ${I} ${out?'＋':'−'} 60 ＝ ${ABE}°`,`AB も BE も1辺の長さで等しいので、三角形ABEは<b>二等辺三角形</b>。角BAE ＝ 角BEA ＝ (180 − ${ABE}) ÷ 2 ＝ ${base}°`,
      aed?`同じように 角CED ＝ ${base}°。Eのまわりは360°なので　角AED ＝ 360 − ${base} − 60 − ${base} ＝ ${ans}°`:`角${nm} ＝ ${ans}°（二等辺三角形を見つけるのがコツ）`]}}
   const v=2*g.i(12,52),w=120-v,kind=g.i(0,2),r3=Math.sqrt(3),sn=x=>Math.sin(x*RD),s60=sn(60);
   const sB=sn(120-v)/(s60+sn(120-v)),cC=sn(v)/(s60+sn(v)),Bm=[0,0],Cm=[1,0],Am=[0.5,r3/2],Dm=[Am[0]*sB,Am[1]*sB],Em=[1-0.5*cC,r3/2*cC],BA=(1-sB)*sn(v)/s60,Apm=[BA,0];
   const F=fit([Am,Bm,Cm,Dm,Em,Apm],{mh:220}),[A,B,C,D,E,Ap]=F.P;
   let s=polyS([A,D,E],'gh')+polyS([D,B,C,E])+polyS([D,Ap,E],'s2')+T(A[0],A[1]-10,'A')+T(B[0]-12,B[1]+6,'B','','end')+T(C[0]+12,C[1]+6,'C','','start')+T(D[0]-12,D[1]+6,'D','','end')+T(E[0]+12,E[1]+6,'E','','start')+T(Ap[0],Ap[1]+24,'A′');
   let ans,q,ex;
   if(kind===0){ans=30+v/2;s+=angAt(D,B,Ap,`${v}°`,{r:26})+angAt(E,A,D,'？',{r:24});q=`角BDA′ が ${v}° のとき、角AED は何度ですか。`;
    ex=[`一直線なので 角ADA′ ＝ 180 − ${v} ＝ ${180-v}°。折り返しなので、DE はこの角を<b>半分</b>に分けます：角ADE ＝ ${180-v} ÷ 2 ＝ ${90-v/2}°`,`角A は正三角形の角で 60°`,`三角形ADEで　角AED ＝ 180 − 60 − ${90-v/2} ＝ ${ans}°`]}
   else if(kind===1){ans=30+w/2;s+=angAt(E,C,Ap,`${w}°`,{r:26})+angAt(D,A,E,'？',{r:24});q=`角CEA′ が ${w}° のとき、角ADE は何度ですか。`;
    ex=[`一直線なので 角AEA′ ＝ 180 − ${w} ＝ ${180-w}°。折り返しなので、ED はこの角を<b>半分</b>に分けます：角AED ＝ ${180-w} ÷ 2 ＝ ${90-w/2}°`,`角A は正三角形の角で 60°`,`三角形ADEで　角ADE ＝ 180 − 60 − ${90-w/2} ＝ ${ans}°`]}
   else{ans=w;s+=angAt(D,B,Ap,`${v}°`,{r:26})+angAt(E,C,Ap,'？',{r:26});q=`角BDA′ が ${v}° のとき、角CEA′ は何度ですか。`;
    ex=[`三角形DBA′で、角B ＝ 60° なので　角BA′D ＝ 180 − 60 − ${v} ＝ ${120-v}°`,`角DA′E は、折り返す前の角A と同じで 60°。A′のところは一直線なので　角CA′E ＝ 180 − ${120-v} − 60 ＝ ${v}°`,`三角形EA′Cで　角CEA′ ＝ 180 − 60 − ${v} ＝ ${ans}°`]}
   return{q:`正三角形ABCの紙を、図のように DE を折り目にして折り返したところ、頂点Aが辺BC上の点A′に重なりました。${q}`,ans,unit:'°',fig:svg(540,F.H,s),showFig:1,
    hint:'折り返すと、もとの形と合同になる。角A′ は角A と同じ 60° だよ。',ex}}
  if(l===1){const t=g.p(A5(40,140).filter(x=>Math.abs(x-90)>10)),yA=70,yB=210,ct=Math.cos(t*RD)/Math.sin(t*RD),A=[r1(270+70*ct),yA],B=[r1(270-70*ct),yB];
   const val=p=>p%2?180-t:t,rays=[0,t,180,180+t];
   const rel=g.p(['doi','sakkaku','dosoku']);let pa,pb;
   if(rel==='doi'){pa=g.i(0,3);pb=pa}else if(rel==='sakkaku'){[pa,pb]=g.p([[2,0],[3,1]])}else{[pa,pb]=g.p([[3,0],[2,1]])}
   const topK=g.r()<.5,kP=topK?A:B,uP=topK?B:A,kp=topK?pa:pb,up=topK?pb:pa,kv=val(kp),ans=val(up);
   let s=ln([40,yA],[500,yA])+ln([40,yB],[500,yB])+pmk([420,yA],[460,yA])+pmk([420,yB],[460,yB])+ln(pt(A,t,55),pt(B,180+t,55));
   s+=ang(kP,rays[kp],rays[(kp+1)%4],`${kv}°`,{r:26})+ang(uP,rays[up],rays[(up+1)%4],'？',{r:26});
   const nm={doi:'同位角',sakkaku:'錯角',dosoku:'同じ側の内側の角'}[rel];
   return{q:'下の図で、2本の直線（＞の印）は平行です。？の角は何度ですか。',...choose(g,rel==='dosoku'?`180 − ${kv}`:`${kv}`,rel==='dosoku'?[`${kv}`,`360 − ${kv}`,`90 + ${kv}`]:[`180 − ${kv}`,`360 − ${kv}`,`${kv} × 2`]),ans,unit:'°',fig:svg(540,280,s),showFig:1,
    hint:'平行線では、同じ位置の角（同位角）や Z の形の角（錯角）が等しい。',
    ex:rel==='doi'?['平行線に交わる直線の、<b>同じ位置にある角（同位角）</b>は等しくなります。',`？の角は${kv}°の角と同じ位置にあるので、？ ＝ ${ans}°`,'平行な線は、同じかたむきで交わるので、上と下の交わり方は同じです。']
     :rel==='sakkaku'?['平行線の内側で、<b>Zの形</b>になる2つの角（錯角）は等しくなります。',`？の角は${kv}°の角と錯角なので、？ ＝ ${ans}°`,'同位角と、向かい合った角（対頂角）が等しいことから、錯角も等しいとわかります。']
     :['平行線の内側で、<b>同じ側にある2つの角</b>は、あわせて180°になります。',`？ ＝ 180° − ${kv}° ＝ ${ans}°`,`${kv}°の角の同位角が？のとなりにあり、2つで一直線になるからです。`]}}
  if(l===2){
   if(g.r()<.5){const a=g.i(5,14)*5,b=g.i(5,14)*5,P=[340,140],yA=40,yB=240,A=pt(P,180-a,(P[1]-yA)/Math.sin(a*RD)),B=pt(P,180+b,(yB-P[1])/Math.sin(b*RD)),rv=g.r()<.6;
    let s=ln([30,yA],[510,yA])+ln([30,yB],[510,yB])+pmk([450,yA],[490,yA])+pmk([450,yB],[490,yB])+ln(A,P)+ln(P,B)+ln([P[0]-150,P[1]],[P[0],P[1]],'tk');
    s+=ang(A,360-a,360,rv?'？':`${a}°`,{r:30})+ang(B,0,b,`${b}°`,{r:30})+ang(P,180-a,180+b,rv?`${a+b}°`:'？',{r:30});
    return{q:'下の図で、上と下の2本の直線は平行です。？の角は何度ですか。',...(rv?choose(g,`${a+b} − ${b}`,[`${a+b} + ${b}`,`180 − ${a+b} − ${b}`,`180 − ${b}`]):choose(g,`${a} + ${b}`,[`180 − ${a} − ${b}`,`360 − ${a} − ${b}`,`${a} × ${b}`.replace(/.*/,`180 − ${Math.max(a,b)} + ${Math.min(a,b)}`)])),ans:rv?a:a+b,unit:'°',fig:svg(540,280,s),showFig:1,
     hint:'折れ曲がった点を通る、平行な線（点線）をかいて考えよう。',
     ex:['折れ曲がった点を通って、2本の直線に<b>平行な線（点線）</b>をかきます。',`点線の上は錯角で ${a}°、点線の下も錯角で ${b}°。だから折れ曲がった角は ${a}° + ${b}° = ${a+b}°`,rv?`？ ＝ ${a+b}° − ${b}° ＝ ${a}°`:`？ ＝ ${a+b}°（くの字の角は、上と下の角の和）`]}}
   const v=g.p(['apex','base','ext']);let b,apex;
   if(v==='apex'){apex=g.i(10,32)*2;b=(180-apex)/2}else{b=g.i(30,75);apex=180-2*b}
   const A=[b,b,apex],F=fit(build(A,g),{mh:180,pr:140}),P=F.P;let s=polyS(P)+tick(P[1],P[2])+tick(P[2],P[0]);let ch,ans,ex;
   if(v==='apex'){s+=angsP(P,['？',null,`${apex}°`]);ans=b;ch=choose(g,`(180 − ${apex}) ÷ 2`,[`180 − ${apex}`,`180 − ${apex} ÷ 2`,`(180 − ${apex}) × 2`]);
    ex:ex=['印のついた2つの辺が等しいので、<b>二等辺三角形</b>です。2つの底角は等しくなります。',`2つの底角の和は 180 − ${apex} = ${180-apex}°`,`1つ分は ${180-apex} ÷ 2 = ${b}°`]}
   else if(v==='base'){s+=angsP(P,[`${b}°`,null,'？']);ans=apex;ch=choose(g,`180 − ${b} × 2`,[`180 − ${b}`,`(180 − ${b}) ÷ 2`,`${b} × 2`]);
    ex=['印のついた2つの辺が等しいので<b>二等辺三角形</b>。底角は2つとも'+b+'°です。',`？ ＝ 180° − ${b}° × 2 ＝ ${apex}°`,`180 − ${b} とすると、底角を1つしかひいていません。`]}
   else{const E=pt(P[1],dir(P[0],P[1]),100),ext=180-b;s+=ln(P[1],E)+ang(P[1],dir(P[1],E),dir(P[1],P[2]),`${ext}°`)+angsP(P,[null,null,'？']);ans=apex;
    ch=choose(g,`180 − (180 − ${ext}) × 2`,[`180 − ${ext}`,`${ext} − 90`,`(180 − ${ext}) × 2`]);
    ex=[`一直線なので、右の底角は 180 − ${ext} = ${b}°。二等辺三角形なので、左の底角も${b}°です。`,`？ ＝ 180° − ${b}° × 2 ＝ ${apex}°`,`外角を使って ${ext} − ${b} = ${apex} と出してもよい。`]}
   return{q:`下の図は、印のついた2つの辺が等しい三角形です。？の角は何度ですか。`,...ch,ans,unit:'°',fig:svg(540,F.H,s),showFig:1,hint:'等しい辺にはさまれていない2つの角（底角）は等しい。',ex}}
  const k=g.p(['star','fold','boom']);
  if(k==='star'){let a;do{a=[0,0,0,0].map(()=>g.i(26,44));a.push(180-a.reduce((s,x)=>s+x,0))}while(a[4]<24||a[4]>48);
   const O=[270,150],V=[];for(let i=0;i<5;i++)V.push(pt(O,90+72*i,128));const u=g.i(0,4),kn=a.filter((_,i)=>i!==u);
   let s=polyS([0,2,4,1,3].map(i=>V[i]));for(let i=0;i<5;i++)s+=angAt(V[i],V[(i+2)%5],V[(i+3)%5],i===u?'？':`${a[i]}°`,{r:30,d:20});
   return{q:'下の図のような星形で、？の角は何度ですか。（図の角の大きさは正確ではありません）',...choose(g,`180 − ${kn.join(' − ')}`,[`360 − ${kn.join(' − ')}`,`540 − ${kn.join(' − ')}`,`${kn.join(' + ')} − 90`]),ans:a[u],unit:'°',fig:svg(540,290,s),showFig:1,
    hint:'星形の先の5つの角をあわせると、何度になるかな？',
    ex:['星形の先の5つの角をあわせると<b>180°</b>になります。三角形の外角（となりにない2つの角の和）を2回使うと、5つの角が1つの三角形に集まるからです。',`？ ＝ 180° − ${kn.join('° − ')}° ＝ ${a[u]}°`,`たしかめ　${a.join(' + ')} = 180`]}}
  if(k==='fold'){const a=g.i(5,10)*5,X0=90,Y0=36,w=360,h=190,e=150,f=e*Math.tan(a*RD),c=2*e*f/(e*e+f*f);
   const A=[X0,Y0],B=[X0+w,Y0],C=[X0+w,Y0+h],D=[X0,Y0+h],E=[X0+e,Y0],Fp=[X0,r1(Y0+f)],Ap=[r1(X0+c*f),r1(Y0+c*e)],rv=g.r()<.5,x=180-2*a;
   let s=polyS([E,B,C,D,Fp])+polyS([A,E,Fp],'gh')+polyS([E,Fp,Ap],'s2')+T(A[0]-12,A[1]+4,'A','','end')+T(E[0],E[1]-8,'E')+T(Fp[0]-10,Fp[1]+6,'F','','end')+T(Ap[0]+4,Ap[1]+22,'A′')+T(B[0]+10,B[1]+4,'B','','start');
   s+=ang(E,180,180+a,rv?'？':`${a}°`,{r:44,d:18})+ang(E,180+2*a,360,rv?`${x}°`:'？',{r:30});
   return{q:`長方形の紙を、図のように EF を折り目にして折り返し、頂点Aが A′ に重なりました。？の角は何度ですか。`,...(rv?choose(g,`(180 − ${x}) ÷ 2`,[`180 − ${x}`,`(180 − ${x}) × 2`,`${x} ÷ 2`]):choose(g,`180 − ${a} × 2`,[`180 − ${a}`,`90 − ${a}`,`${a} × 2`])),ans:rv?a:x,unit:'°',fig:svg(540,270,s),showFig:1,
    hint:'折り返すと、角AEF と同じ大きさの角が もう1つできる。',
    ex:['折り返した部分（三角形EA′F）は、もとの三角形EAFと<b>合同</b>です。だから 角AEF ＝ 角A′EF。',rv?`角AEF と 角A′EF の2つ分は 180 − ${x} = ${180-x}°（Eのところは一直線）`:`角AEF ＝ 角A′EF ＝ ${a}° なので、その2つ分は ${a} × 2 = ${2*a}°`,rv?`？ ＝ ${180-x} ÷ 2 ＝ ${a}°`:`Eのところは一直線（180°）なので　？ ＝ 180° − ${2*a}° ＝ ${x}°`]}}
  let a,B0,C0,b,c;do{a=g.i(8,16)*5;B0=g.i(9,16)*5;C0=180-a-B0;b=g.i(3,Math.floor((B0-15)/5))*5;c=g.i(3,Math.floor((C0-15)/5))*5}while(C0<45||b>=B0-10||c>=C0-10);
  const Bm=[0,0],Cm=[1,0],tA=Math.tan(B0*RD),tC=Math.tan(C0*RD),xA=tC/(tA+tC),Am=[xA,xA*tA];
  const u1=[Math.cos((B0-b)*RD),Math.sin((B0-b)*RD)],v1=[Math.cos((180-C0+c)*RD),Math.sin((180-C0+c)*RD)],det=u1[0]*(-v1[1])-u1[1]*(-v1[0]),tt=((Cm[0])*(-v1[1])-0*(-v1[0]))/det,Pm=[u1[0]*tt,u1[1]*tt];
  const F=fit([Am,Bm,Pm,Cm],{mh:200}),[A,B,P,C]=F.P,rv=g.r()<.4,tot=a+b+c;
  let s=polyS([A,B,P,C])+ang(A,dir(A,B),dir(A,C),`${a}°`,{r:34})+ang(B,dir(B,P),dir(B,A),rv?'？':`${b}°`,{r:40,d:22})+ang(C,dir(C,A),dir(C,P),`${c}°`,{r:40,d:22})+ang(P,dir(P,B),dir(P,C),rv?`${tot}°`:'？',{r:24});
  return{q:'下の図のような、へこんだ四角形があります。？の角は何度ですか。',...(rv?choose(g,`${tot} − ${a} − ${c}`,[`${tot} + ${a} + ${c}`,`180 − ${tot} + ${a} − ${c}`.replace(/.*/,`360 − ${tot} − ${a} − ${c}`),`180 − ${a} − ${c}`]):choose(g,`${a} + ${b} + ${c}`,[`360 − ${a} − ${b} − ${c}`,`180 − ${a} − ${b} − ${c}`,`${a} + ${b} + ${c} − 90`])),ans:rv?b:tot,unit:'°',fig:svg(540,F.H,s),showFig:1,
   hint:'へこんだ所を通る補助線（上の頂点からの線）をひいて、三角形の外角を2回使おう。',
   ex:['上の頂点と へこんだ点を結ぶ線をひいて、2つの三角形に分けます。それぞれの三角形の<b>外角</b>を考えると…',`へこんだ所の角 ＝ （左の三角形の2つの角）＋（右の三角形の2つの角）＝ ${a}° + ${b}° + ${c}°（上の角はまとめて${a}°）`,rv?`${tot}° ＝ ${a}° + ？ + ${c}°　→　？ ＝ ${tot} − ${a} − ${c} ＝ ${b}°`:`？ ＝ ${a} + ${b} + ${c} ＝ ${tot}°（ブーメラン形は「へこんだ角 ＝ ほかの3つの角の和」）`]}}},

/* ================= 円・おうぎ形・図形の移動 ================= */
{id:'g3',u:'en',g:5,short:'円周・円',name:'円周と円の面積',pre:['m1'],motto:'円周 ＝ 直径 × 3.14、円の面積 ＝ 半径 × 半径 × 3.14',
 lib:['どんな大きさの円でも、円周は直径の約3.14倍です。この 3.14 を<b>円周率</b>といいます。だから 円周 ＝ 直径 × 3.14（半径なら 半径 × 2 × 3.14）。','円を細かいおうぎ形に切ってならべかえると、長方形に近づきます。たては半径、横は円周の半分（半径 × 3.14）。だから 円の面積 ＝ 半径 × 半径 × 3.14。','半円や4分の1の円の「まわりの長さ」は、曲がった線だけでなく、<b>まっすぐな線（直径や半径）もたす</b>のをわすれないように。','まちがえやすいところ：面積を 直径 × 直径 × 3.14 としないこと。'],
 gen(l,g){
  if(l===1){const k=g.p(['d','r','rd','rr']);
   if(k==='d'){const d=g.i(2,30),ans=d*3.14;return{q:`下の図のような、直径${d}cmの円の円周は何cmですか。`,...choose(g,`${d} × 3.14`,[`${d} × 2 × 3.14`,`${d} × ${d} × 3.14`,`${d} ÷ 3.14`]),ans,unit:'cm',fig:circF(100,'d',d+'cm','円周 ？cm'),showFig:1,hint:'円周は直径の何倍？',
    ex:['円周は、直径の<b>3.14倍</b>です（円周率）。',`${d} × 3.14 = ${fmt(ans)}`,`答えは ${fmt(ans)}cm。直径 × 3.14 です。`]}}
   if(k==='r'){const r=g.i(1,15),ans=r*2*3.14;return{q:`下の図のような、半径${r}cmの円の円周は何cmですか。`,...choose(g,`${r} × 2 × 3.14`,[`${r} × 3.14`,`${r} × ${r} × 3.14`,`${r} × 2 ÷ 3.14`]),ans,unit:'cm',fig:circF(100,'r',r+'cm','円周 ？cm'),showFig:1,hint:'半径から、まず直径を出そう。',
    ex:[`円周 ＝ 直径 × 3.14。直径は半径の2倍で ${r} × 2 = ${r*2}cm`,`${r*2} × 3.14 = ${fmt(ans)}`,`半径 × 3.14 としないこと。半径のときは × 2 をわすれずに。`]}}
   if(k==='rd'){const d=g.i(2,30),C=+fmt(d*3.14);return{q:`下の図のような円の円周は${C}cmです。この円の直径は何cmですか。`,...choose(g,`${C} ÷ 3.14`,[`${C} × 3.14`,`${C} ÷ 3.14 ÷ 2`,`${C} − 3.14`]),ans:d,unit:'cm',fig:circF(100,'d','？cm',`円周 ${C}cm`),showFig:1,hint:'直径 × 3.14 ＝ 円周。直径を□にしてみよう。',
    ex:[`直径を□cmとすると　□ × 3.14 = ${C}`,`□ = ${C} ÷ 3.14 = ${d}`,`たしかめ　${d} × 3.14 = ${C}`]}}
   const r=g.i(1,15),C=+fmt(r*6.28);return{q:`下の図のような円の円周は${C}cmです。この円の半径は何cmですか。`,...choose(g,`${C} ÷ 3.14 ÷ 2`,[`${C} ÷ 3.14`,`${C} × 3.14 ÷ 2`,`${C} ÷ 2`]),ans:r,unit:'cm',fig:circF(100,'r','？cm',`円周 ${C}cm`),showFig:1,hint:'まず直径を求めよう。',
    ex:[`まず直径を求めます。${C} ÷ 3.14 = ${r*2}cm`,`半径は直径の半分なので ${r*2} ÷ 2 = ${r}`,`答えは ${r}cm。${C} ÷ 3.14 で止めると直径になってしまいます。`]}}
  if(l===2){const k=g.p(['r','d','c']);
   if(k==='r'){const r=g.i(2,12),ans=r*r*3.14;return{q:`下の図のような、半径${r}cmの円の面積は何㎠ですか。`,...choose(g,`${r} × ${r} × 3.14`,[`${r} × 2 × 3.14`,`${r} × 3.14`,`${r} × ${r} × 2 × 3.14`]),ans,unit:'㎠',fig:circF(100,'r',r+'cm'),showFig:1,hint:'円の面積 ＝ 半径 × 半径 × 3.14',
    ex:['円を細かく切ってならべかえると、たて ＝ 半径、横 ＝ 円周の半分（半径 × 3.14）の長方形に近づきます。',`だから 半径 × 半径 × 3.14　→　${r} × ${r} × 3.14 = ${fmt(ans)}`,`答えは ${fmt(ans)}㎠。${r} × 2 × 3.14 は円周（長さ）です。`]}}
   if(k==='d'){const r=g.i(1,10),d=2*r,ans=r*r*3.14;return{q:`下の図のような、直径${d}cmの円の面積は何㎠ですか。`,...choose(g,`${r} × ${r} × 3.14`,[`${d} × ${d} × 3.14`,`${d} × 3.14`,`${d} × ${d} × 3.14 ÷ 2`]),ans,unit:'㎠',fig:circF(100,'d',d+'cm'),showFig:1,hint:'面積の公式に使うのは、直径？ 半径？',
    ex:[`面積は<b>半径</b>を使います。半径は ${d} ÷ 2 = ${r}cm`,`${r} × ${r} × 3.14 = ${fmt(ans)}`,`${d} × ${d} × 3.14 = ${fmt(d*d*3.14)} とすると、4倍の大きさになってしまいます。`]}}
   const r=g.i(2,10),C=+fmt(r*6.28),ans=r*r*3.14;return{q:`円周が${C}cmの円があります。この円の面積は何㎠ですか。`,...choose(g,`(${C} ÷ 3.14 ÷ 2) × (${C} ÷ 3.14 ÷ 2) × 3.14`,[`${C} × ${C} × 3.14`,`(${C} ÷ 3.14) × (${C} ÷ 3.14) × 3.14`,`${C} ÷ 3.14 × 3.14`]),ans,unit:'㎠',fig:circF(100,'r','？cm',`円周 ${C}cm`),showFig:1,hint:'まず円周から半径を求めよう。',
    ex:[`円周から直径を出します。${C} ÷ 3.14 = ${2*r}cm、半径は ${r}cm`,`面積は ${r} × ${r} × 3.14 = ${fmt(ans)}`,`答えは ${fmt(ans)}㎠`]}}
  const sh=g.p(['half','quarter']),ar=g.r()<.5,useD=sh==='half'&&g.r()<.5;const r=g.i(2,12),d=2*r;
  let fig,ans,ch,ex;
  if(sh==='half'){fig=svg(540,200,`<path d="M130 170A140 140 0 0 1 410 170Z" class="sh"/>`+T(270,194,useD?d+'cm':'')+(useD?'':ln([270,170],[410,170],'tk')+T(340,160,r+'cm'))+`<circle cx="270" cy="170" r="3" class="br"/>`);
   if(ar){ans=r*r*3.14/2;ch=choose(g,`${r} × ${r} × 3.14 ÷ 2`,[`${d} × ${d} × 3.14 ÷ 2`,`${r} × ${r} × 3.14`,`${r} × 2 × 3.14 ÷ 2`]);
    ex:ex=['半円は、円の<b>半分</b>です。',`円の面積は ${r} × ${r} × 3.14 = ${fmt(r*r*3.14)}`,`その半分で ${fmt(r*r*3.14)} ÷ 2 = ${fmt(ans)}㎠`]}
   else{ans=d*3.14/2+d;ch=choose(g,`${d} × 3.14 ÷ 2 + ${d}`,[`${d} × 3.14 ÷ 2`,`${d} × 3.14 + ${d}`,`${r} × 3.14 ÷ 2 + ${d}`]);
    ex=['まわりの長さは、<b>曲がった線</b>（円周の半分）と<b>まっすぐな線</b>（直径）でできています。',`曲がった線は ${d} × 3.14 ÷ 2 = ${fmt(d*3.14/2)}cm、直径は ${d}cm`,`あわせて ${fmt(d*3.14/2)} + ${d} = ${fmt(ans)}cm。直径をたしわすれないように。`]}}
  else{fig=svg(540,220,`<path d="M190 190L370 190A180 180 0 0 0 190 10Z" class="sh"/>`+rmk([190,190],0,90)+T(280,214,r+'cm')+T(178,106,r+'cm','','end'));
   if(ar){ans=r*r*3.14/4;ch=choose(g,`${r} × ${r} × 3.14 ÷ 4`,[`${r} × ${r} × 3.14 ÷ 2`,`${r} × ${r} × 3.14`,`${r} × 2 × 3.14 ÷ 4`]);
    ex=['この形は、円を4等分した1つ分（4分の1の円）です。',`円の面積は ${r} × ${r} × 3.14 = ${fmt(r*r*3.14)}`,`その4分の1で ${fmt(r*r*3.14)} ÷ 4 = ${fmt(ans)}㎠`]}
   else{ans=r*2*3.14/4+r*2;ch=choose(g,`${r} × 2 × 3.14 ÷ 4 + ${r} × 2`,[`${r} × 2 × 3.14 ÷ 4`,`${r} × 2 × 3.14 ÷ 4 + ${r}`,`${r} × ${r} × 3.14 ÷ 4 + ${r} × 2`]);
    ex=['まわりの長さは、曲がった線（円周の4分の1）と、まっすぐな線（半径2本）です。',`曲がった線は ${r} × 2 × 3.14 ÷ 4 = ${fmt(r*6.28/4)}cm、半径2本で ${r*2}cm`,`あわせて ${fmt(r*6.28/4)} + ${r*2} = ${fmt(ans)}cm`]}}
  return{q:`下の図のような${sh==='half'?'半円':'円を4等分した形（4分の1の円）'}の、${ar?'面積は何㎠':'まわりの長さは何cm'}ですか。`,...ch,ans,unit:ar?'㎠':'cm',fig,showFig:1,hint:ar?'もとの円の何分の1？':'まわりは、曲がった線とまっすぐな線でできています。',ex}}},

{id:'g4',max:4,u:'en',g:'J',short:'おうぎ形',name:'おうぎ形（弧の長さ・面積・色をぬった部分）',pre:['g3'],motto:'おうぎ形は 円の（中心角 ÷ 360）こ分',
 lib:['おうぎ形は、円を中心から切り分けた形です。中心角が 90° なら 円の 90/360 ＝ 1/4、60° なら 1/6。','弧の長さ ＝ 半径 × 2 × 3.14 × 中心角 ÷ 360、面積 ＝ 半径 × 半径 × 3.14 × 中心角 ÷ 360。どちらも「円全体の何分の1か」を考えているだけです。','おうぎ形の<b>まわりの長さ</b>は、弧の長さに半径2本分をたします。','色をぬった部分の面積は「大きい形から小さい形をひく」「同じ形を動かしてくっつける」で考えます。葉っぱの形は おうぎ形2つ − 正方形。'],
 gen(l,g){
  if(l===4){/* ★4 重なったおうぎ形・回転した半円・ア＝イから長さ */const k=g.p(['lens','rot','rot','eq']);
   if(k==='lens'){const a=g.p([4,6,8,10,12,14,16,20]),h=a/2,Q=+fmt(a*a*3.14/4),Hs=+fmt(h*h*3.14/2),q4=+fmt(h*h*3.14/4),ans=+fmt((q4-h*h/2)*2);
    const S=180,x=180,y=24,TL=[x,y],BR=[x+S,y+S],BL=[x,y+S],h2=S/2;
    let s=`<path d="M${BL[0]} ${BL[1]}L${BR[0]} ${BR[1]}A${S} ${S} 0 0 0 ${TL[0]} ${TL[1]}Z" class="s2"/>`+`<path d="M${BL[0]} ${BL[1]}A${h2} ${h2} 0 0 1 ${BR[0]} ${BR[1]}Z" class="sh"/>`+`<path d="M${TL[0]} ${TL[1]}A${h2} ${h2} 0 0 1 ${BL[0]} ${BL[1]}Z" class="sh"/>`;
    s+=`<rect x="${x}" y="${y}" width="${S}" height="${S}" class="br"/>`+T(x+S/2,y+S+28,a+'cm')+T(x-12,y+S/2+6,a+'cm','','end');
    return{q:`下の図は、1辺${a}cmの正方形の中に、半径${a}cmのおうぎ形（中心角90°）と、直径${a}cmの半円を2つかいたものです。色をぬった部分（おうぎ形の中で、どちらの半円にも入らない部分）の面積は何㎠ですか。`,ans,unit:'㎠',fig:svg(540,y+S+44,s),showFig:1,
     hint:'おうぎ形の面積と、半円2つの面積をくらべてみよう。',
     ex:[`おうぎ形は ${a} × ${a} × 3.14 ÷ 4 ＝ ${Q}㎠。半円2つは ${h} × ${h} × 3.14 ÷ 2 × 2 ＝ ${fmt(Hs*2)}㎠。<b>同じ面積</b>です。`,`おうぎ形 ＝ 色の部分 ＋ 半円2つ − 2つの半円が重なった部分（重なりは2回数えるので1回ひく）。おうぎ形と半円2つが同じなので、<b>色の部分 ＝ 重なった部分</b>。`,`重なった部分は、半径${h}cmの4分の1の円から直角二等辺三角形をひいたもの2つ分：(${h} × ${h} × 3.14 ÷ 4 − ${h} × ${h} ÷ 2) × 2 ＝ (${q4} − ${fmt(h*h/2)}) × 2 ＝ ${ans}㎠`]}}
   if(k==='rot'){let d,th,ar,ans,t=0;do{d=g.p([4,6,8,10,12,15,20]);th=g.p([30,40,45,60,72,90,120]);ar=g.r()<.6;ans=ar?d*d*3.14*th/360:d*2*3.14*th/360+d*3.14;t++}while(dec(ans)>2&&t<200);if(dec(ans)>2){d=6;th=60;ar=true;ans=d*d*3.14*th/360}
    const R=th>90?150:200,A=[th>90?250:150,250],B=[A[0]+R,A[1]],Bp=pt(A,th,R),Bm=pt(A,th/2,R);
    let s=`<path d="M${A[0]} ${A[1]}L${B[0]} ${B[1]}A${R} ${R} 0 0 0 ${Bp[0]} ${Bp[1]}Z" class="s2"/><path d="M${A[0]} ${A[1]}A${R/2} ${R/2} 0 0 1 ${Bp[0]} ${Bp[1]}Z" class="s2"/><path d="M${A[0]} ${A[1]}A${R/2} ${R/2} 0 0 1 ${B[0]} ${B[1]}Z" class="sh"/>`;
    s+=ln(A,Bp,'tk')+T(A[0]-10,A[1]+6,'A','','end')+T(B[0]+10,B[1]+6,'B','','start')+T(Bp[0]+(th>=90?-10:10),Bp[1]-6,'B′',''+'',th>=90?'end':'start')+T((A[0]+B[0])/2,A[1]+26,d+'cm')+ang(A,0,th,th+'°',{r:28});
    const top=Math.min(...[Bp[1],A[1]-R/2-10,Bm[1]]);s=`<g transform="translate(0,${r1(Math.max(0,30-top))})">${s}</g>`;
    const sec=fmt(d*d*3.14*th/360),arc=fmt(d*2*3.14*th/360);
    return{q:`下の図のように、直径AB が${d}cmの半円を、点Aを中心に${th}°回転させました。色をぬった部分の${ar?'面積は何㎠':'まわりの長さは何cm'}ですか。`,ans:+fmt(ans),unit:ar?'㎠':'cm',fig:svg(540,r1(290+Math.max(0,30-top)),s),showFig:1,
     hint:'回転したあとの半円と、もとの半円は同じ大きさ。図を「たして、ひく」で考えよう。',
     ex:ar?[`色の部分 ＝ 回転したあとの半円 ＋ おうぎ形ABB′ − もとの半円`,`2つの半円は同じ面積なので打ち消し合い、<b>色の部分 ＝ おうぎ形ABB′</b>（半径${d}cm、中心角${th}°）になります。`,`${d} × ${d} × 3.14 × ${th} ÷ 360 ＝ ${sec}㎠`]
      :[`まわりは、弧BB′（半径${d}cm・中心角${th}°）と、2つの半円の弧でできています（まっすぐな線はありません）。`,`弧BB′ ＝ ${d} × 2 × 3.14 × ${th} ÷ 360 ＝ ${arc}cm、半円の弧2つ ＝ ${d} × 3.14 ÷ 2 × 2 ＝ ${fmt(d*3.14)}cm`,`${arc} ＋ ${fmt(d*3.14)} ＝ ${fmt(ans)}cm`]}}
   if(g.r()<.5){const r=g.p([4,6,8,10,12,16,20]),w=+fmt(r*3.14/4),Q=+fmt(r*r*3.14/4);
    const O=[150,250],R=200,W=r1(R*0.785),s=`<path d="M${O[0]} ${O[1]}L${O[0]+R} ${O[1]}A${R} ${R} 0 0 0 ${O[0]} ${O[1]-R}ZM${O[0]} ${O[1]}H${O[0]+W}V${O[1]-R}H${O[0]}Z" class="s2" fill-rule="evenodd"/>`
     +`<path d="M${O[0]} ${O[1]}L${O[0]+R} ${O[1]}A${R} ${R} 0 0 0 ${O[0]} ${O[1]-R}Z" class="br"/><rect x="${O[0]}" y="${O[1]-R}" width="${W}" height="${R}" class="br"/>`+T(O[0]+W+(R-W)/2-4,O[1]-14,'ア')+T(O[0]+W-16,O[1]-R+28,'イ')+T(O[0]-10,O[1]-R/2+6,r+'cm','','end')+T(O[0]+W/2,O[1]+26,'？cm')+T(O[0]-10,O[1]+6,'O','','end');
    return{q:`下の図は、半径${r}cmで中心角90°のおうぎ形と、たて${r}cmの長方形を、点Oで重ねたものです。アとイの面積が等しいとき、長方形の横の長さは何cmですか。`,ans:w,unit:'cm',fig:svg(540,280,s),showFig:1,hint:'アにもイにも、重なった部分をたしてみよう。',
     ex:[`アとイのそれぞれに、重なった部分（色のない所）をたすと、ア ＋ 重なり ＝ おうぎ形、イ ＋ 重なり ＝ 長方形。アとイが等しいので、<b>おうぎ形と長方形の面積は等しい</b>。`,`おうぎ形の面積は　${r} × ${r} × 3.14 ÷ 4 ＝ ${Q}㎠`,`長方形のたては${r}cmなので、横 ＝ ${Q} ÷ ${r} ＝ ${w}cm`]}}
   const d=g.p([4,8,10,12,16,20]),h=+fmt(d*3.14/8),Hs=+fmt(d*d*3.14/8);
   const cx=270,by=240,R=150,Hh=r1(R*2*0.3925),s=`<path d="M${cx-R} ${by}A${R} ${R} 0 0 1 ${cx+R} ${by}ZM${cx-R} ${by}V${r1(by-Hh)}H${cx+R}V${by}Z" class="s2" fill-rule="evenodd"/>`
    +`<path d="M${cx-R} ${by}A${R} ${R} 0 0 1 ${cx+R} ${by}Z" class="br"/><rect x="${cx-R}" y="${r1(by-Hh)}" width="${2*R}" height="${Hh}" class="br"/>`+T(cx,r1(by-Hh-30),'ア')+T(cx-R+18,r1(by-Hh+28),'イ')+T(cx+R-18,r1(by-Hh+28),'イ')+T(cx,by+26,d+'cm')+T(cx+R+10,r1(by-Hh/2+6),'？cm','','start');
   return{q:`下の図は、直径${d}cmの半円と、横${d}cmの長方形を重ねたものです。アの面積と、イ2つの面積の和が等しいとき、長方形のたての長さは何cmですか。`,ans:h,unit:'cm',fig:svg(540,280,s),showFig:1,hint:'アにもイにも、重なった部分をたしてみよう。',
    ex:[`アとイ2つに、それぞれ重なった部分（色のない所）をたすと、ア ＋ 重なり ＝ 半円、イ2つ ＋ 重なり ＝ 長方形。だから<b>半円と長方形の面積は等しい</b>。`,`半円の面積は　${d/2} × ${d/2} × 3.14 ÷ 2 ＝ ${Hs}㎠`,`長方形の横は${d}cmなので、たて ＝ ${Hs} ÷ ${d} ＝ ${h}cm`]}}
  const TH=[30,45,60,90,120,135,150,210,240,270,300];
  const pick=(f)=>{let r,th,t=0;do{r=g.i(2,12);th=g.p(TH);t++}while(dec(f(r,th))>2&&t<200);if(dec(f(r,th))>2){r=4;th=90}return[r,th]};
  const fr=th=>{const gc=(a,b)=>b?gc(b,a%b):a,d=gc(th,360);return`${th/d}/${360/d}`};
  if(l===1){const ar=g.r()<.5,[r,th]=pick(ar?(r,t)=>r*r*3.14*t/360:(r,t)=>r*2*3.14*t/360),ans=ar?r*r*3.14*th/360:r*2*3.14*th/360;
   return{q:`下の図のような、半径${r}cm・中心角${th}°のおうぎ形の、${ar?'面積は何㎠':'弧の長さは何cm'}ですか。`,
    ...choose(g,ar?`${r} × ${r} × 3.14 × ${th} ÷ 360`:`${r} × 2 × 3.14 × ${th} ÷ 360`,ar?[`${r} × 2 × 3.14 × ${th} ÷ 360`,`${r} × ${r} × 3.14 × 360 ÷ ${th}`,`${r} × ${r} × 3.14 ÷ ${th}`]:[`${r} × ${r} × 3.14 × ${th} ÷ 360`,`${r} × 2 × 3.14 × 360 ÷ ${th}`,`${r} × 2 × 3.14 ÷ ${th}`]),ans,unit:ar?'㎠':'cm',
    fig:secF(th,r+'cm',th+'°',ar?'':'弧 ？cm'),showFig:1,hint:`中心角${th}°は、円全体（360°）の何分の1？`,
    ex:[`中心角が${th}°なので、このおうぎ形は円全体の <b>${th}/360 ＝ ${fr(th)}</b> です。`,ar?`円の面積 ${r} × ${r} × 3.14 = ${fmt(r*r*3.14)} の ${fr(th)} で　${fmt(r*r*3.14)} × ${th} ÷ 360 = ${fmt(ans)}`:`円周 ${r} × 2 × 3.14 = ${fmt(r*6.28)} の ${fr(th)} で　${fmt(r*6.28)} × ${th} ÷ 360 = ${fmt(ans)}`,`答えは ${fmt(ans)}${ar?'㎠':'cm'}`]}}
  if(l===2){const k=g.p(['peri','peri','angA','angL']);
   if(k==='peri'){const[r,th]=pick((r,t)=>r*2*3.14*t/360),arc=r*2*3.14*th/360,ans=arc+2*r;
    return{q:`下の図のような、半径${r}cm・中心角${th}°のおうぎ形の、まわりの長さは何cmですか。`,...choose(g,`${r} × 2 × 3.14 × ${th} ÷ 360 + ${r} × 2`,[`${r} × 2 × 3.14 × ${th} ÷ 360`,`${r} × 2 × 3.14 × ${th} ÷ 360 + ${r}`,`${r} × ${r} × 3.14 × ${th} ÷ 360 + ${r} × 2`]),ans,unit:'cm',
     fig:secF(th,r+'cm',th+'°'),showFig:1,hint:'まわりは、弧（曲がった線）と半径2本でできています。',
     ex:[`弧の長さは　${r} × 2 × 3.14 × ${th} ÷ 360 = ${fmt(arc)}cm（円周の${fr(th)}）`,`まわりの長さは、弧に<b>半径2本分</b>（${r} × 2 = ${r*2}cm）をたします。`,`${fmt(arc)} + ${r*2} = ${fmt(ans)}cm`]}}
   let r,th;do{r=g.i(2,12);th=g.p(TH)}while(false);
   if(k==='angA'){const S=+fmt(r*r*3.14*th/360);if(dec(S)>2)return this.gen(2,g);
    return{q:`下の図のような、半径${r}cmのおうぎ形の面積は${S}㎠です。中心角は何度ですか。`,...choose(g,`${S} ÷ (${r} × ${r} × 3.14) × 360`,[`${S} ÷ (${r} × 2 × 3.14) × 360`,`${S} × 360 × ${r} × ${r} × 3.14`,`${S} ÷ 360`]),ans:th,unit:'°',
     fig:secF(th,r+'cm','？',`面積 ${S}㎠`),showFig:1,hint:'このおうぎ形は、円全体の面積の何分の1？',
     ex:[`円全体の面積は ${r} × ${r} × 3.14 = ${fmt(r*r*3.14)}㎠`,`おうぎ形は円の　${S} ÷ ${fmt(r*r*3.14)} = ${fr(th)}`,`中心角は 360° の ${fr(th)} なので　360 ÷ ${fr(th).split('/')[1]} × ${fr(th).split('/')[0]} = ${th}°`]}}
   const Lc=+fmt(r*6.28*th/360);if(dec(Lc)>2)return this.gen(2,g);
   return{q:`下の図のような、半径${r}cmのおうぎ形の弧の長さは${Lc}cmです。中心角は何度ですか。`,...choose(g,`${Lc} ÷ (${r} × 2 × 3.14) × 360`,[`${Lc} ÷ (${r} × ${r} × 3.14) × 360`,`${Lc} × 360`,`${Lc} ÷ 3.14 × 360`]),ans:th,unit:'°',
    fig:secF(th,r+'cm','？',`弧 ${Lc}cm`),showFig:1,hint:'弧の長さは、円周の何分の1？',
    ex:[`円周は ${r} × 2 × 3.14 = ${fmt(r*6.28)}cm`,`弧は円周の　${Lc} ÷ ${fmt(r*6.28)} = ${fr(th)}`,`中心角は 360° の ${fr(th)} なので　360 ÷ ${fr(th).split('/')[1]} × ${fr(th).split('/')[0]} = ${th}°`]}}
  const kind=g.p(['corner','leaf','seg','leafL']),a=g.p([2,4,6,8,10,12,20]);let ans,ch,ex,q;
  const Q=+fmt(a*a*3.14/4);
  if(kind==='corner'){ans=a*a-a*a*3.14/4;q='面積は何㎠';ch=choose(g,`${a} × ${a} − ${a} × ${a} × 3.14 ÷ 4`,[`${a} × ${a} − ${a} × 2 × 3.14 ÷ 4`,`${a} × ${a} × 3.14 ÷ 4`,`${a} × ${a} − ${a} × ${a} × 3.14`]);
   ex=['色をぬった部分 ＝ <b>正方形 − おうぎ形</b>（半径'+a+'cm・中心角90°）です。',`正方形 ${a} × ${a} = ${a*a}、おうぎ形 ${a} × ${a} × 3.14 ÷ 4 = ${Q}`,`${a*a} − ${Q} = ${fmt(ans)}㎠`]}
  else if(kind==='leaf'){ans=a*a*3.14/4*2-a*a;q='面積は何㎠';ch=choose(g,`${a} × ${a} × 3.14 ÷ 4 × 2 − ${a} × ${a}`,[`${a} × ${a} × 3.14 ÷ 4 × 2`,`${a} × ${a} − ${a} × ${a} × 3.14 ÷ 4`,`${a} × ${a} × 3.14 ÷ 2`]);
   ex:ex=['正方形の中に、おうぎ形（4分の1の円）を<b>2つ</b>かくと、葉っぱの部分は2回重なっています。',`おうぎ形2つ分 ${Q} × 2 = ${fmt(Q*2)} は、正方形 ${a*a} より葉っぱ1つ分だけ大きい。`,`葉っぱ ＝ おうぎ形2つ − 正方形 ＝ ${fmt(Q*2)} − ${a*a} = ${fmt(ans)}㎠`]}
  else if(kind==='seg'){ans=a*a*3.14/4-a*a/2;q='面積は何㎠';ch=choose(g,`${a} × ${a} × 3.14 ÷ 4 − ${a} × ${a} ÷ 2`,[`${a} × ${a} × 3.14 ÷ 4 − ${a} × ${a}`,`${a} × ${a} − ${a} × ${a} × 3.14 ÷ 4`,`${a} × ${a} × 3.14 ÷ 4`]);
   ex=['色をぬった部分 ＝ <b>おうぎ形 − 直角二等辺三角形</b>です。',`おうぎ形 ${a} × ${a} × 3.14 ÷ 4 = ${Q}、三角形 ${a} × ${a} ÷ 2 = ${a*a/2}`,`${Q} − ${a*a/2} = ${fmt(ans)}㎠`]}
  else{ans=a*2*3.14/4*2;q='まわりの長さは何cm';ch=choose(g,`${a} × 2 × 3.14 ÷ 4 × 2`,[`${a} × 2 × 3.14 ÷ 4 × 2 + ${a} × 4`,`${a} × 2 × 3.14 ÷ 4`,`${a} × ${a} × 3.14 ÷ 4 × 2`]);
   ex=['葉っぱの形のまわりは、おうぎ形の<b>弧2本</b>だけでできています（まっすぐな線はない）。',`弧1本は ${a} × 2 × 3.14 ÷ 4 = ${fmt(a*6.28/4)}cm`,`2本で ${fmt(a*6.28/4)} × 2 = ${fmt(ans)}cm`]}
  return{q:`下の図は、1辺${a}cmの正方形と、半径${a}cmのおうぎ形を組み合わせたものです。色をぬった部分の${q}ですか。`,...ch,ans,unit:kind==='leafL'?'cm':'㎠',fig:sqF(kind,a),showFig:1,hint:kind==='leafL'?'まわりにあるのは曲がった線だけ？':'大きい形から、いらない形をひこう。',ex}}},

{id:'g9',max:4,u:'en',g:'J',short:'図形の移動',name:'図形の移動（転がる円の中心）',pre:['g3'],motto:'円の中心は、辺からいつも半径だけはなれて動く',
 lib:['円が辺にそって転がるとき、<b>円の中心はいつも辺から半径だけはなれた所</b>を動きます。','長方形や三角形の外側を1周するとき、中心の線は「辺と同じ長さのまっすぐな線」と「かどのところのおうぎ形の弧」でできます。かどのおうぎ形を全部あわせると、ちょうど<b>円1つ分</b>（360°）になります。','内側を1周するときは、かどで円が回りこまないので、中心は小さな長方形をえがきます。','円が通った部分の面積は、まっすぐな部分の長方形と、かどのおうぎ形（半径は円の直径）に分けて考えます。'],
 gen(l,g){
  if(l===4){/* ★4 内側を転がる円が通った面積・へこんだかどのあるL字形のまわり */
   if(g.r()<.5){const r=g.i(1,3),a=g.i(4*r+2,Math.max(4*r+6,16)),b=g.i(4*r+1,Math.max(4*r+4,12)),ia=a-4*r,ib=b-4*r,cor=+fmt(r*r-r*r*3.14/4),ans=+fmt(a*b-ia*ib-cor*4);
    const s=Math.min(300/a,170/b),w=r1(a*s),h=r1(b*s),d=r1(r*s),x=r1((540-w)/2),y=20;
    let t=`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="sh"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${d}" ry="${d}" class="s2"/><rect x="${r1(x+2*d)}" y="${r1(y+2*d)}" width="${r1(w-4*d)}" height="${r1(h-4*d)}" class="sh"/>`;
    t+=`<circle cx="${r1(x+d)}" cy="${r1(y+d)}" r="${d}" class="br"/><circle cx="${r1(x+w-d)}" cy="${r1(y+h/2)}" r="${d}" class="br"/>`+T(x+w/2,y+h+26,a+'cm')+T(x+w+12,y+h/2+6,b+'cm','','start');
    return{q:`下の図のように、半径${r}cmの円が、たて${b}cm・横${a}cmの長方形の<b>内側</b>を、辺からはなれずに1周しました。円が通った部分（色をぬった部分）の面積は何㎠ですか。`,ans,unit:'㎠',fig:svg(540,r1(y+h+40),t),showFig:1,
     hint:'円が通らない所は、まん中の長方形と、4つのかどの小さな所。',
     ex:[`円が通らない所は、まん中の長方形と、4つのかどです。まん中の長方形は、両がわから直径（${2*r}cm）ずつ短くなって　たて ${b} − ${4*r} ＝ ${ib}cm、横 ${a} − ${4*r} ＝ ${ia}cm`,`かどでは円が角までとどかず、1辺${r}cmの正方形から半径${r}cmの4分の1の円をひいた形がのこります。${r} × ${r} − ${r} × ${r} × 3.14 ÷ 4 ＝ ${cor}㎠ が4つで ${fmt(cor*4)}㎠`,
      `通った部分 ＝ ${a} × ${b} − ${ia} × ${ib} − ${fmt(cor*4)} ＝ ${a*b} − ${ia*ib} − ${fmt(cor*4)} ＝ ${ans}㎠`]}}
   const r=g.i(1,2),W=g.i(9,16),H=g.i(7,12),w=g.i(2*r+1,W-4),h=g.i(2*r+1,H-3),st=2*(W+H)-2*r,arc=+fmt(r*2*3.14*5/4),ans=+fmt(st+arc);
   const s=Math.min(340/(W+4*r),230/(H+4*r)),m=2*r*s+16,x0=r1((540-W*s)/2),y0=r1(m),Pp=[[x0,y0],[x0+(W-w)*s,y0],[x0+(W-w)*s,y0+h*s],[x0+W*s,y0+h*s],[x0+W*s,y0+H*s],[x0,y0+H*s]].map(p=>p.map(r1)),d=r1(r*s);
   let path='';const n=Pp.length;for(let i=0;i<n;i++){const P0=Pp[(i+n-1)%n],P1=Pp[i],P2=Pp[(i+1)%n],e1=[P1[0]-P0[0],P1[1]-P0[1]],e2=[P2[0]-P1[0],P2[1]-P1[1]],l1=Math.hypot(...e1),l2=Math.hypot(...e2),n1=[e1[1]/l1,-e1[0]/l1],n2=[e2[1]/l2,-e2[0]/l2],cr=e1[0]*e2[1]-e1[1]*e2[0];
    if(cr>0){const a=[r1(P1[0]+n1[0]*d),r1(P1[1]+n1[1]*d)],b=[r1(P1[0]+n2[0]*d),r1(P1[1]+n2[1]*d)];path+=`${path?'L':'M'}${a[0]} ${a[1]}A${d} ${d} 0 0 1 ${b[0]} ${b[1]}`}
    else{const c=[r1(P1[0]+(n1[0]+n2[0])*d),r1(P1[1]+(n1[1]+n2[1])*d)];path+=`${path?'L':'M'}${c[0]} ${c[1]}`}}
   let t=polyS(Pp)+`<path d="${path}Z" class="hg"/><circle cx="${r1(x0-d)}" cy="${r1(y0+H*s/2)}" r="${d}" class="br"/>`+T(x0+W*s/2,r1(y0+H*s+2*d+24),W+'cm')+T(r1(x0-2*d-12),r1(y0+H*s/2+6),H+'cm','','end')
    +T(r1(x0+(W-w/2)*s),r1(y0+h*s+24),w+'cm')+T(r1(x0+(W-w)*s-10),r1(y0+h*s/2+6),h+'cm','','end');
   return{q:`下の図のような、かどがすべて直角の図形（横${W}cm・たて${H}cmの長方形から、横${w}cm・たて${h}cmの長方形を切りとった形）があります。半径${r}cmの円が、この図形の外側を、辺からはなれずに1周しました。円の中心が動いた長さ（点線）は何cmですか。`,ans,unit:'cm',fig:svg(540,r1(y0+H*s+2*d+40),t),showFig:1,
    hint:'へこんだかどでは、円は回りこまない。中心の線は、辺より短くなるよ。',
    ex:[`図形のまわりの長さは、長方形と同じで (${W} ＋ ${H}) × 2 ＝ ${2*(W+H)}cm。中心のまっすぐな部分はこれと同じ長さですが、<b>へこんだかど</b>では、円がかどにはまって、となりの2本の辺の所でそれぞれ${r}cmずつ短くなります。${2*(W+H)} − ${r} × 2 ＝ ${st}cm`,
     `出っぱったかどは5つあり、そこでは中心が半径${r}cm・中心角90°の弧をえがきます。5つで円周の5/4　→　${r} × 2 × 3.14 × 5 ÷ 4 ＝ ${arc}cm`,`${st} ＋ ${arc} ＝ ${ans}cm（長方形なら弧は4つで円1つ分。へこみがあると、出っぱったかどが1つふえます）`]}}
  if(l===1){const k=g.p(['turn','line','count']);const r=g.i(1,6),C=+fmt(r*6.28);
   const base=(L,lab,top)=>svg(540,200,ln([30,160],[510,160])+`<circle cx="110" cy="110" r="50" class="sh"/><circle cx="110" cy="110" r="3" class="br"/>`+ln([110,110],[110,60],'ln')+T(118,92,r+'cm','','start')+`<circle cx="430" cy="110" r="50" class="gh"/>`+ln([110,110],[430,110],'hg')+T(270,100,top)+T(270,190,lab));
   if(k==='turn')return{q:`下の図のように、半径${r}cmの円が、まっすぐな線の上を すべらずに ちょうど1回転しました。円の中心は何cm動きましたか。`,...choose(g,`${r} × 2 × 3.14`,[`${r} × 3.14`,`${r} × ${r} × 3.14`,`${r} × 2`]),ans:C,unit:'cm',fig:base(0,'','中心の動き ？cm'),showFig:1,hint:'1回転すると、円周の長さだけ線の上を進みます。',
    ex:['すべらずに1回転すると、円は<b>円周の長さ</b>だけ進みます。中心も同じ長さだけ動きます。',`円周は ${r} × 2 × 3.14 = ${C}`,`答えは ${C}cm`]};
   if(k==='line'){const L=g.i(8,30)*5;return{q:`下の図のように、半径${r}cmの円が、長さ${L}cmのまっすぐな線の上を、線のはしからはしまで転がりました（円が線にふれる点が${L}cm動きました）。円の中心は何cm動きましたか。`,...choose(g,`${L}`,[`${L} + ${r} × 2`,`${L} − ${r} × 2`,`${L} + ${r} × 2 × 3.14`]),ans:L,unit:'cm',fig:base(L,`${L}cm`,'中心の動き ？cm'),showFig:1,hint:'中心は、線と平行に動きます。',
    ex:[`円の中心は、いつも線から${r}cm（半径）上を、線と<b>平行</b>に動きます。`,`円が線にふれる点と中心は、いつも同じだけ動くので、中心が動く長さも ${L}cm`,`半径の長さをたしたりひいたりする必要はありません。`]}}
   const n=g.i(2,6),L=+fmt(C*n);return{q:`下の図のように、半径${r}cmの円が、まっすぐな線の上を すべらずに転がり、中心が${L}cm動きました。円は何回転しましたか。`,...choose(g,`${L} ÷ (${r} × 2 × 3.14)`,[`${L} ÷ (${r} × ${r} × 3.14)`,`${L} ÷ ${r}`,`${L} × ${r} × 2 × 3.14`]),ans:n,unit:'回転',fig:base(L,`中心の動き ${L}cm`,'？回転'),showFig:1,hint:'1回転で、中心は何cm動く？',
    ex:[`1回転で、中心は円周の長さ（${r} × 2 × 3.14 = ${C}cm）動きます。`,`${L}cm の中に ${C}cm がいくつ分あるか　${L} ÷ ${C} = ${n}`,`${n}回転です。`]}}
  if(l===2){
   if(g.r()<.6){const a=g.i(4,16),b=g.i(3,12),r=g.i(1,3),ans=(a+b)*2+r*2*3.14;
    return{q:`下の図のように、半径${r}cmの円が、たて${b}cm・横${a}cmの長方形の外側を、辺からはなれずに1周しました。円の中心が動いた長さ（点線）は何cmですか。`,...choose(g,`(${a} + ${b}) × 2 + ${r} × 2 × 3.14`,[`(${a} + ${b}) × 2`,`(${a} + ${r} × 2 + ${b} + ${r} × 2) × 2`,`(${a} + ${b}) × 2 + ${r} × 2 × 3.14 × 4`]),ans,unit:'cm',fig:rollRect(a,b,r,'out'),showFig:1,
     hint:'点線を、まっすぐな部分と、かどの曲がった部分に分けよう。',
     ex:[`まっすぐな部分は、長方形の辺と同じ長さで　(${a} + ${b}) × 2 = ${(a+b)*2}cm`,`かどの曲がった部分は、半径${r}cm・中心角90°の弧が4つ。あわせると<b>円1つ分</b>の円周 ${r} × 2 × 3.14 = ${fmt(r*6.28)}cm`,`${(a+b)*2} + ${fmt(r*6.28)} = ${fmt(ans)}cm`]}}
   const sd=g.p([[6,8,10],[5,5,6],[7,8,9],[5,12,13],[6,6,6],[4,5,6],[8,10,12],[9,12,15]]),r=g.i(1,3),per=sd[0]+sd[1]+sd[2],ans=per+r*6.28;
   return{q:`下の図のように、半径${r}cmの円が、3つの辺が${sd.join('cm・')}cmの三角形の外側を、辺からはなれずに1周しました。円の中心が動いた長さ（点線）は何cmですか。`,...choose(g,`${sd.join(' + ')} + ${r} × 2 × 3.14`,[`${sd.join(' + ')}`,`${sd.join(' + ')} + ${r} × 2 × 3.14 × 3`,`${sd.join(' + ')} + ${r} × 3.14`]),ans,unit:'cm',fig:rollTri(sd,r,'out'),showFig:1,
    hint:'かどの曲がった部分の弧を、全部あわせると？',
    ex:[`まっすぐな部分は、三角形の辺と同じ長さで　${sd.join(' + ')} = ${per}cm`,`3つのかどの弧の中心角をあわせると、<b>360°</b>（円1つ分）になります。${r} × 2 × 3.14 = ${fmt(r*6.28)}cm`,`${per} + ${fmt(r*6.28)} = ${fmt(ans)}cm`]}}
  const k=g.p(['area','in','tarea']);
  if(k==='area'){const a=g.i(4,15),b=g.i(3,10),r=g.i(1,2),ans=(a+b)*2*2*r+2*r*2*r*3.14;
   return{q:`下の図のように、半径${r}cmの円が、たて${b}cm・横${a}cmの長方形の外側を、辺からはなれずに1周しました。円が通った部分（色をぬった部分）の面積は何㎠ですか。`,...choose(g,`(${a} + ${b}) × 2 × ${2*r} + ${2*r} × ${2*r} × 3.14`,[`(${a} + ${b}) × 2 × ${2*r} + ${r} × ${r} × 3.14`,`(${a} + ${b}) × 2 × ${r} + ${2*r} × ${2*r} × 3.14`,`(${a} + ${b}) × 2 × ${2*r}`]),ans,unit:'㎠',fig:rollRect(a,b,r,'area'),showFig:1,
    hint:'通った部分の はばは、円の直径。まっすぐな部分と、かどの部分に分けよう。',
    ex:[`円が通った部分の<b>はばは直径</b>（${2*r}cm）です。まっすぐな部分は、長さが辺と同じで はば${2*r}cmの長方形4つ。(${a} + ${b}) × 2 × ${2*r} = ${(a+b)*4*r}㎠`,`かどの部分は、半径${2*r}cm（直径）のおうぎ形4つで、あわせて円1つ分。${2*r} × ${2*r} × 3.14 = ${fmt(4*r*r*3.14)}㎠`,`${(a+b)*4*r} + ${fmt(4*r*r*3.14)} = ${fmt(ans)}㎠`]}}
  if(k==='in'){const r=g.i(1,3),a=g.i(2*r+3,18),b=g.i(2*r+2,12),ans=(a-2*r+b-2*r)*2;
   return{q:`下の図のように、半径${r}cmの円が、たて${b}cm・横${a}cmの長方形の<b>内側</b>を、辺からはなれずに1周しました。円の中心が動いた長さ（点線）は何cmですか。`,...choose(g,`(${a} − ${r} × 2 + ${b} − ${r} × 2) × 2`,[`(${a} + ${b}) × 2`,`(${a} − ${r} + ${b} − ${r}) × 2`,`(${a} + ${b}) × 2 − ${r} × 2 × 3.14`]),ans,unit:'cm',fig:rollRect(a,b,r,'in'),showFig:1,
    hint:'内側では、円の中心はかどまで行けません。辺からどれだけはなれている？',
    ex:[`内側を転がるとき、中心はいつも辺から${r}cm内側にあり、かどでは曲がらずに<b>小さな長方形</b>をえがきます。`,`小さな長方形の横は ${a} − ${r} × 2 = ${a-2*r}cm、たては ${b} − ${r} × 2 = ${b-2*r}cm（両がわから${r}cmずつ）`,`(${a-2*r} + ${b-2*r}) × 2 = ${ans}cm`]}}
  const sd=g.p([[6,8,10],[5,5,6],[5,12,13],[6,6,6],[4,5,6],[8,10,12],[9,12,15],[7,8,9]]),r=1,per=sd[0]+sd[1]+sd[2],ans=per*2+4*3.14;
  return{q:`下の図のように、半径1cmの円が、3つの辺が${sd.join('cm・')}cmの三角形の外側を、辺からはなれずに1周しました。円が通った部分（色をぬった部分）の面積は何㎠ですか。`,...choose(g,`${per} × 2 + 2 × 2 × 3.14`,[`${per} × 2 + 1 × 1 × 3.14`,`${per} × 1 + 2 × 2 × 3.14`,`${per} × 2`]),ans,unit:'㎠',fig:rollTri(sd,1,'area'),showFig:1,
   hint:'通った部分の はばは、円の直径（2cm）。かどのおうぎ形をあわせると？',
   ex:[`まっすぐな部分は、長さが辺と同じで はば2cm（直径）の長方形3つ。(${sd.join(' + ')}) × 2 = ${per*2}㎠`,'かどの部分は、半径2cmのおうぎ形3つで、中心角をあわせると360°（円1つ分）。2 × 2 × 3.14 = 12.56㎠',`${per*2} + 12.56 = ${fmt(ans)}㎠`]}}},

/* ================= 合同・対称・拡大と相似 ================= */
{id:'g5',u:'soji',g:5,short:'合同・対称',name:'合同な図形と対称な図形',pre:[],motto:'ぴったり重なる所が「対応する」所',
 lib:['ぴったり重ね合わせることができる2つの図形を<b>合同</b>といいます。重なり合う頂点・辺・角を「対応する」といい、対応する辺の長さ、対応する角の大きさは等しくなります。','うら返したり回したりしてある図形は、頂点の名前の順番で対応を見つけます。三角形ABCと三角形DEFが合同なら、AとD、BとE、CとFが対応します。','1本の直線で2つに折ると ぴったり重なる図形が<b>線対称</b>（その直線が対称の軸）。ある点のまわりに180°回すと もとの形にぴったり重なる図形が<b>点対称</b>（その点が対称の中心）。','点対称な図形では、対応する2つの点を結ぶ直線は対称の中心を通り、中心で2等分されます。線対称な図形では、対応する点を結ぶ直線は対称の軸と垂直に交わります。'],
 gen(l,g){
  if(l===1){const mir=g.r()<.5,rho=g.p([0,40,90,150,180,220,270]),side=g.r()<.55;
   if(side){let a,b,c;do{a=g.i(4,9);b=g.i(4,9);c=g.i(4,9)}while(a+b<=c+1||b+c<=a+1||a+c<=b+1||a===b&&b===c);
    const M=triM(a,b,c),L=[c,a,b],nm=['AB','BC','CA'],nm2=['DE','EF','FD'],ask=g.i(0,2),ch=g.sh(['辺AB','辺BC','辺CA']);
    return{q:`下の図で、三角形ABCと三角形DEFは合同です。辺${nm2[ask]}の長さは何cmですか。`,choices:ch,ci:ch.indexOf('辺'+nm[ask]),ask:`① 辺${nm2[ask]}に対応する辺はどれ？`,kind:'辺',noEval:1,ans:L[ask],unit:'cm',
     fig:twoTri(M,1,rho,mir,{v:['A','B','C'],e:L.map(x=>x+'cm')},{v:['D','E','F'],e:[0,1,2].map(i=>i===ask?'？':'')}),showFig:1,hint:'頂点の名前の順番（AとD、BとE、CとF）で対応を考えよう。',
     ex:[`合同な図形では、<b>対応する辺の長さは等しい</b>です。頂点の順番から、AとD、BとE、CとFが対応します。`,`だから 辺${nm2[ask]}は 辺${nm[ask]}に対応します。`,`辺${nm2[ask]} ＝ 辺${nm[ask]} ＝ ${L[ask]}cm（${mir?'うら返して':'回して'}あっても長さは同じ）`]}}
   let x,y;do{x=g.i(7,20)*5;y=g.i(7,20)*5}while(180-x-y<30);const A=[x,y,180-x-y],M=build(A,g),ask=g.i(0,2),N=['A','B','C'],N2=['D','E','F'],third=ask===2&&g.r()<.5;
   const lab=third?[`${x}°`,`${y}°`,'']:A.map(v=>`${v}°`),ch=g.sh(['角A','角B','角C']);
   return{q:`下の図で、三角形ABCと三角形DEFは合同です。角${N2[ask]}は何度ですか。`,choices:ch,ci:ch.indexOf('角'+N[ask]),ask:`① 角${N2[ask]}に対応する角はどれ？`,kind:'角',noEval:1,ans:A[ask],unit:'°',
    fig:twoTri(M,1,rho,mir,{v:N,a:lab},{v:N2,a:[0,1,2].map(i=>i===ask?'？':null)}),showFig:1,hint:'頂点の名前の順番で、対応する角を見つけよう。',
    ex:['合同な図形では、<b>対応する角の大きさは等しい</b>です。AとD、BとE、CとFが対応します。',`角${N2[ask]}は 角${N[ask]}に対応します。${third?`角Cは 180 − ${x} − ${y} = ${A[2]}°`:''}`,`角${N2[ask]} ＝ 角${N[ask]} ＝ ${A[ask]}°`]}}
  const SH=[{n:'正方形',L:1,P:1,ax:4,M:[[0,0],[1,0],[1,1],[0,1]]},{n:'長方形',L:1,P:1,ax:2,M:[[0,0],[1.7,0],[1.7,1],[0,1]]},{n:'ひし形',L:1,P:1,ax:2,M:[[0,0],[1,-0.65],[2,0],[1,0.65]]},{n:'平行四辺形',L:0,P:1,M:[[0,0],[1.6,0],[2.2,1],[0.6,1]]},
   {n:'正三角形',L:1,P:0,ax:3,M:[[0,0],[1,0],[0.5,0.866]]},{n:'二等辺三角形',L:1,P:0,ax:1,M:[[0,0],[1,0],[0.5,1.3]]},{n:'台形（左右の辺が同じ長さ）',L:1,P:0,ax:1,M:[[0,0],[2,0],[1.5,0.9],[0.5,0.9]]},{n:'台形（左右の辺の長さがちがう）',L:0,P:0,M:[[0,0],[2,0],[1.4,0.9],[0.2,0.9]]},
   {n:'直角三角形（3つの辺の長さがちがう）',L:0,P:0,M:[[0,0],[1.6,0],[0,1]]},{n:'正五角形',L:1,P:0,ax:5,reg:5},{n:'正六角形',L:1,P:1,ax:6,reg:6},{n:'正八角形',L:1,P:1,ax:8,reg:8},{n:'円',L:1,P:1}];
  const shp=g.p(SH),mh=g.p([130,150,170,190]);let M=shp.M;if(shp.reg){M=[];for(let i=0;i<shp.reg;i++)M.push([Math.cos((-90-180/shp.reg+360*i/shp.reg)*RD),Math.sin((-90-180/shp.reg+360*i/shp.reg)*RD)])}
  const fig=shp.n==='円'?svg(540,mh+40,`<circle cx="270" cy="${20+mh/2}" r="${mh/2}" class="sh"/>`):(F=>svg(540,F.H,polyS(F.P)))(fit(M,{mh}));
  if(l===2){if(shp.ax&&g.r()<.45){
    const ch=choose(g,'2つに折ってぴったり重なる折り目を、全部さがす',['対角線の数を数える','180°回して重なるかを調べる','辺の長さを全部たす']);
    return{q:`下の図の${shp.n}には、対称の軸が何本ありますか。`,...ch,ask:'① どうやって数える？',kind:'考え方',noEval:1,ans:shp.ax,unit:'本',fig,showFig:1,hint:'2つに折ってぴったり重なる折り目が、対称の軸です。',
     ex:['2つに折ってぴったり重なる折り目の直線が<b>対称の軸</b>です。',shp.reg?`${shp.n}は、頂点と向かいの辺（または頂点）を結ぶ直線で折れるので、軸は ${shp.ax}本（正多角形の軸の数は、頂点の数と同じ）。`:shp.n==='正方形'?'たて・横の真ん中の線2本と、対角線2本で、4本。':shp.n==='正三角形'?'3つの頂点から、向かいの辺の真ん中にひいた線で、3本。':shp.n==='長方形'||shp.n==='ひし形'?(shp.n==='長方形'?'たて・横の真ん中の線で2本。対角線で折っても重なりません。':'2本の対角線で2本。'):'真ん中のたての線1本です。',`答えは ${shp.ax}本`]}}
   const right=shp.L&&shp.P?'線対称でも点対称でもある':shp.L?'線対称だけ':shp.P?'点対称だけ':'線対称でも点対称でもない',ch=g.sh(['線対称だけ','点対称だけ','線対称でも点対称でもある','線対称でも点対称でもない']);
   return{q:`下の図の${shp.n}は、線対称な図形ですか、点対称な図形ですか。`,choices:ch,ci:ch.indexOf(right),ask:'① どれかな？',kind:'答え',fig,showFig:1,hint:'2つに折って重なる？ 180°回して重なる？ の2つを調べよう。',
    ex:[`2つに折って重なるか（線対称）、180°回して重なるか（点対称）を、別々に調べます。`,`${shp.n}は、折って${shp.L?'重なる':'重ならない'}、180°回して${shp.P?'重なる':'重ならない'}。`,`だから「${right}」です。${shp.n==='平行四辺形'?'平行四辺形は、対角線で折っても重なりません（ひし形とのちがい）。':''}`]}}
  if(g.r()<.5){const a=g.i(4,9),b=g.i(5,10),c=g.i(6,12),an=g.i(20,26)*5,ask=g.p(['side','ang','peri']);
   const X=270,Tp=[X,30],Bp=[X+120,95],Cp=[X+95,240],Dp=[X-95,240],Ep=[X-120,95],P=[Tp,Bp,Cp,Dp,Ep];
   let s=polyS(P)+ln([X,14],[X,258],'hg')+vlab(P,['A','B','C','D','E'])+elab(P,[`${a}cm`,`${b}cm`,`${c}cm`,ask==='side'?'？':'',''])+angAt(Bp,Cp,Tp,`${an}°`,{r:26})+(ask==='ang'?angAt(Ep,Tp,Dp,'？',{r:26}):'');
   const Q={side:{q:'辺DEの長さは何cmですか',ans:b,u:'cm',ch:choose(g,'辺DE と 辺BC が対応するので、同じ長さ',['辺DE と 辺CD が対応するので、同じ長さ','辺DE と 辺AB が対応するので、同じ長さ','辺DE は 辺BC の半分']),ex:['線対称な図形では、<b>対応する辺の長さは等しい</b>です。軸で折ると、DはC、EはBに重なります。',`だから 辺DE ＝ 辺CB ＝ ${b}cm`]},
    ang:{q:'角Eは何度ですか',ans:an,u:'°',ch:choose(g,'角E と 角B が対応するので、同じ大きさ',['角E と 角A が対応するので、同じ大きさ','角E と 角C が対応するので、同じ大きさ','角E は 180° − 角B']),ex:['線対称な図形では、<b>対応する角の大きさは等しい</b>です。軸で折ると、EはBに重なります。',`だから 角E ＝ 角B ＝ ${an}°`]},
    peri:{q:'まわりの長さは何cmですか',ans:2*a+2*b+c,u:'cm',ch:choose(g,`${a} × 2 + ${b} × 2 + ${c}`,[`${a} + ${b} + ${c}`,`(${a} + ${b} + ${c}) × 2`,`${a} + ${b} × 2 + ${c}`]),ex:[`軸で折ると重なるので、辺AE ＝ 辺AB ＝ ${a}cm、辺DE ＝ 辺BC ＝ ${b}cm です。`,`まわりは ${a} × 2 + ${b} × 2 + ${c} = ${2*a+2*b+c}cm（辺CDは軸と交わる辺なので1本だけ）`]}}[ask];
   return{q:`下の図の五角形ABCDEは、オレンジの点線を対称の軸とする線対称な図形です。${Q.q}。`,...Q.ch,ask:'① どう考える？',kind:'考え方',noEval:ask!=='peri'?1:undefined,ans:Q.ans,unit:Q.u,fig:svg(540,272,s),showFig:1,hint:'軸で折ると、どの頂点とどの頂点が重なる？',ex:Q.ex}}
  const O=[270,140],an=[200,250,320].map(x=>x+g.i(-8,8)),rr=[g.i(95,125),g.i(70,100),g.i(85,115)].map(x=>x);const H=an.map((d,i)=>pt(O,d,rr[i])),Opp=H.map(p=>[r1(2*O[0]-p[0]),r1(2*O[1]-p[1])]);
  const P=[Opp[0],Opp[1],Opp[2],H[0],H[1],H[2]],nm=['D','E','F','A','B','C'],k=g.p(['AD','OE','side']);
  const oa=g.i(3,9),be=g.i(3,9)*2,ab=g.i(4,10);
  let s=polyS(P)+ln(H[0],Opp[0],'tk')+ln(H[1],Opp[1],'tk')+ln(H[2],Opp[2],'tk')+`<circle cx="${O[0]}" cy="${O[1]}" r="3" class="br"/>`+T(O[0]+8,O[1]-8,'O','','start')+vlab(P,nm);
  let q,ans,ch,ex;
  if(k==='AD'){s+=T(r1((H[0][0]+O[0])/2),r1((H[0][1]+O[1])/2)+22,`${oa}cm`);q=`AO の長さが${oa}cmのとき、AD の長さは何cmですか`;ans=2*oa;ch=choose(g,`${oa} × 2`,[`${oa} ÷ 2`,`${oa}`,`${oa} + 2`]);
   ex=['点対称な図形では、対応する点（AとD）を結ぶ直線は<b>対称の中心Oを通り</b>、Oで<b>2等分</b>されます。',`だから AO ＝ OD ＝ ${oa}cm、AD ＝ ${oa} × 2 = ${2*oa}cm`]}
  else if(k==='OE'){q=`BE の長さが${be}cmのとき、OE の長さは何cmですか`;ans=be/2;ch=choose(g,`${be} ÷ 2`,[`${be} × 2`,`${be}`,`${be} − 2`]);
   ex=['点対称な図形では、対応する点（BとE）を結ぶ直線は、対称の中心Oで<b>2等分</b>されます。',`だから OE ＝ ${be} ÷ 2 = ${be/2}cm`]}
  else{s+=elab(P,['','','',`${ab}cm`,'',''],16);q=`辺AB が${ab}cmのとき、辺DE の長さは何cmですか`;ans=ab;ch=choose(g,`${ab}`,[`${ab} × 2`,`${ab} ÷ 2`,`${ab} + 2`]);
   ex=['点Oのまわりに180°回すと、AはD、BはEに重なります。だから辺ABと辺DEが対応します。',`対応する辺の長さは等しいので、辺DE ＝ ${ab}cm`]}
  return{q:`下の図の六角形ABCDEFは、点Oを対称の中心とする点対称な図形です。${q}。`,...ch,ans,unit:'cm',fig:svg(540,285,s),showFig:1,hint:'点Oのまわりに180°回すと、どの点とどの点が重なる？',ex}}},

{id:'g6',u:'soji',g:6,short:'拡大・縮尺',name:'拡大図・縮図と縮尺',pre:['m2'],motto:'辺の長さは何倍にも、角の大きさはそのまま',
 lib:['形を変えずに、すべての辺の長さを同じ割合でのばした図を<b>拡大図</b>、ちぢめた図を<b>縮図</b>といいます。','拡大図・縮図では、対応する<b>角の大きさは変わりません</b>。2倍の拡大図でも、角は2倍になりません。','実際の長さをちぢめた割合を<b>縮尺</b>といいます。1/25000 の地図では、地図上の1cm が実際の 25000cm（＝250m）です。','面積は、たてと横の両方がのびるので、2倍の拡大図なら面積は 2 × 2 ＝ 4倍になります。縮尺 1/1000 の地図で 1㎠ は、実際は 1000 × 1000 ㎠。'],
 gen(l,g){
  if(l===1){const k=g.p([2,3,'1/2','1/3']),kv=typeof k==='number'?k:1/(+k.slice(2)),dv=typeof k==='number'?0:+k.slice(2);let a,b,c,t=0;
   do{a=g.i(3,9);b=g.i(3,9);c=g.i(3,9);if(dv){a*=dv;b*=dv;c*=dv}t++}while((a+b<=c+1||b+c<=a+1||a+c<=b+1)&&t<200);
   const M=triM(a,b,c),L=[c,a,b],nm=['AB','BC','CA'],nm2=['DE','EF','FD'],ask=g.i(0,2),isAng=g.r()<.3;
   const nmK=dv?`${k}の縮図`:`${k}倍の拡大図`;
   if(isAng){const xs=[0,1,2].map(i=>{const p=M[i],q=M[(i+1)%3],r=M[(i+2)%3];const d1=Math.atan2(q[1]-p[1],q[0]-p[0]),d2=Math.atan2(r[1]-p[1],r[0]-p[0]);let d=Math.abs(d1-d2)/RD;if(d>180)d=360-d;return Math.round(d)});
    const Aa=[xs[0],xs[1],180-xs[0]-xs[1]],N=['A','B','C'],N2=['D','E','F'];
    return{q:`下の図で、三角形DEFは三角形ABCの${nmK}です。角${N2[ask]}は何度ですか。`,...choose(g,`${Aa[ask]}`,dv?[`${Aa[ask]} ÷ ${dv}`,`${Aa[ask]} × ${dv}`,`180 − ${Aa[ask]}`]:[`${Aa[ask]} × ${k}`,`${Aa[ask]} ÷ ${k}`,`180 − ${Aa[ask]}`]),ans:Aa[ask],unit:'°',
     fig:twoTri(M,kv,0,false,{v:N,a:Aa.map(v=>`${v}°`)},{v:N2,a:[0,1,2].map(i=>i===ask?'？':null)}),showFig:1,hint:'拡大図・縮図で、角の大きさは変わる？',
     ex:['拡大図・縮図は、<b>形が同じ</b>で大きさだけがちがう図形です。形が同じなので、対応する角の大きさは<b>変わりません</b>。',`角${N2[ask]}は角${N[ask]}に対応するので ${Aa[ask]}°`,`${dv?`÷ ${dv}`:`× ${k}`} するのは、辺の長さだけです。`]}}
   const ans=L[ask]*kv;
   return{q:`下の図で、三角形DEFは三角形ABCの${nmK}です。辺${nm2[ask]}の長さは何cmですか。`,...choose(g,dv?`${L[ask]} ÷ ${dv}`:`${L[ask]} × ${k}`,dv?[`${L[ask]} × ${dv}`,`${L[ask]} − ${dv}`,`${L[ask]} + ${dv}`]:[`${L[ask]} ÷ ${k}`,`${L[ask]} + ${k}`,`${L[ask]} × ${k} × ${k}`]),ans,unit:'cm',
    fig:twoTri(M,kv,0,false,{v:['A','B','C'],e:L.map(x=>x+'cm')},{v:['D','E','F'],e:[0,1,2].map(i=>i===ask?'？':'')}),showFig:1,hint:`辺${nm2[ask]}に対応するのは、三角形ABCのどの辺？`,
    ex:[`辺${nm2[ask]}に対応するのは 辺${nm[ask]}（${L[ask]}cm）です。`,`${nmK}なので、辺の長さは ${dv?`1/${dv}`:`${k}倍`}　→　${L[ask]} ${dv?'÷ '+dv:'× '+k} = ${fmt(ans)}`,`答えは ${fmt(ans)}cm`]}}
  const N=g.p([1000,2000,5000,10000,20000,25000,50000]);
  if(l===2){const rv=g.r()<.45,km=N>=10000&&g.r()<.6;
   if(!rv){let d;do{d=g.p([2,3,4,5,6,8,10,12,1.5,2.5,3.5])}while(dec(d*N/(km?100000:100))>2);const real=d*N/(km?100000:100);
    return{q:`縮尺${'1/'+N}の地図で、${d}cmの長さは、実際には何${km?'km':'m'}ですか。`,...choose(g,`${d} × ${N} ÷ ${km?100000:100}`,[`${d} ÷ ${N} × ${km?100000:100}`,`${d} × ${N} ÷ ${km?1000:1000}`,`${d} × ${N}`]),ans:real,unit:km?'km':'m',
     fig:dline([[0,'0cm','0'],[1,'1cm',`${fmt(N/100)}m`],[d,`${d}cm`,`？${km?'km':'m'}`]],{tn:'地図',bn:'実際'}),hint:`地図の1cmは、実際には${N}cmです。`,
     ex:[`縮尺1/${N}は、実際の長さを ${N}分の1 にちぢめたということ。地図の1cmは実際の <b>${N}cm</b> です。`,`${d} × ${N} = ${fmt(d*N)}cm`,`1${km?'km ＝ 100000cm':'m ＝ 100cm'} なので　${fmt(d*N)} ÷ ${km?100000:100} = ${fmt(real)}${km?'km':'m'}`]}}
   let r;do{r=g.p(km?[1,1.5,2,2.5,3,4,5]:[100,200,300,400,500,600,800,1000,1200])}while(dec(r*(km?100000:100)/N)>2);const d=r*(km?100000:100)/N;
   return{q:`実際の長さが${r}${km?'km':'m'}の道は、縮尺${'1/'+N}の地図では何cmになりますか。`,...choose(g,`${r} × ${km?100000:100} ÷ ${N}`,[`${r} × ${N} ÷ ${km?100000:100}`,`${r} ÷ ${N}`,`${r} × ${km?1000:10} ÷ ${N}`]),ans:d,unit:'cm',
    fig:dline([[0,'0cm','0'],[1,'1cm',`${fmt(N/100)}m`],[d,'？cm',`${r}${km?'km':'m'}`]],{tn:'地図',bn:'実際'}),hint:'まず実際の長さを cm になおそう。',
    ex:[`実際の長さを cm にします。${r}${km?'km':'m'} ＝ ${fmt(r*(km?100000:100))}cm`,`地図では ${N}分の1 なので　${fmt(r*(km?100000:100))} ÷ ${N} = ${fmt(d)}cm`,`答えは ${fmt(d)}cm`]}}
  const M2=g.p([1000,2000,5000,10000]),w=g.i(2,8),h=g.i(2,6),W=w*M2/100,Hh=h*M2/100,S=W*Hh,ha=M2>=5000,ans=ha?S/10000:S;
  if(g.r()<.6)return{q:`縮尺${'1/'+M2}の地図で、たて${h}cm・横${w}cmの長方形の土地があります。実際の面積は何${ha?'ha':'㎡'}ですか。`,...choose(g,ha?`${w} × ${M2/100} × ${h} × ${M2/100} ÷ 10000`:`${w} × ${M2/100} × ${h} × ${M2/100}`,ha?[`${w} × ${h} × ${M2/100} ÷ 10000`,`${w} × ${M2/100} × ${h} × ${M2/100} ÷ 100`,`${w} × ${h} × ${M2}`]:[`${w} × ${h} × ${M2/100}`,`${w} × ${h} × ${M2}`,`(${w} + ${h}) × 2 × ${M2/100}`]),ans,unit:ha?'ha':'㎡',
   fig:rectF(w,h,`地図 ${w}cm`,`${h}cm`),hint:'先に、たてと横の実際の長さを求めよう。',
   ex:[`地図の1cmは実際の ${M2}cm ＝ ${M2/100}m。横は ${w} × ${M2/100} = ${W}m、たては ${h} × ${M2/100} = ${Hh}m`,`面積は ${W} × ${Hh} = ${S}㎡${ha?`。1ha ＝ 10000㎡ なので ${S} ÷ 10000 = ${fmt(ans)}ha`:''}`,`面積は たて・横の両方がのびるので、地図の面積の ${M2} × ${M2} 倍。${M2}倍だけにしないこと。`]};
  const Sm=g.i(2,12),M3=g.p([100,200,500,1000]),real=Sm*M3*M3/10000;
  return{q:`縮尺${'1/'+M3}の図で、面積が${Sm}㎠の土地があります。実際の面積は何㎡ですか。`,...choose(g,`${Sm} × ${M3} × ${M3} ÷ 10000`,[`${Sm} × ${M3} ÷ 10000`,`${Sm} × ${M3} ÷ 100`,`${Sm} × ${M3} × ${M3} ÷ 100`]),ans:real,unit:'㎡',
   fig:rectF(3,2,`図の上の面積 ${Sm}㎠`,''),hint:'縮尺は長さの割合。面積では、たても横もそれだけのびる。',
   ex:[`長さは${M3}倍なので、面積は たて・横で <b>${M3} × ${M3} = ${M3*M3}倍</b>。`,`${Sm} × ${M3*M3} = ${Sm*M3*M3}㎠`,`1㎡ ＝ 10000㎠ なので　${Sm*M3*M3} ÷ 10000 = ${fmt(real)}㎡`]}}},

{id:'g7',max:4,u:'soji',g:'J',short:'相似',name:'相似（ピラミッド形・砂時計形・面積の比）',pre:['g6'],motto:'形が同じなら、辺の比は同じ。面積の比は 比 × 比',
 lib:['形が同じで大きさがちがう2つの図形を<b>相似</b>といいます（拡大図・縮図の関係）。対応する辺の長さの比（相似比）は、どの辺でも同じです。','三角形の中に、1つの辺と平行な線をひくと、上に小さな相似の三角形ができます（ピラミッド形）。AD：AB ＝ DE：BC。DB ではなく AB とくらべるのがポイント。','平行な2本の線を、交わる2本の線で結ぶと、向かい合った相似の三角形ができます（砂時計形）。','相似比が a：b のとき、面積の比は <b>(a × a)：(b × b)</b>。たて・横の両方が b/a 倍になるからです。'],
 gen(l,g){
  if(l===4){/* ★4 相似を2回つかう面積・連比 */const k=g.p(['trap','para','renpi']);
   if(k==='trap'){const[p,q]=g.p([[1,2],[1,3],[2,3],[2,5],[3,4],[3,5],[1,4],[3,7],[4,5]]),u=g.i(1,6),SA=p*p*u,SB=q*q*u,SS=p*q*u,TT=(p+q)*(p+q)*u,w=g.i(1,3),AD=p*w,BC=q*w,ty=g.i(0,2);
    const A=[r1(270-160*p/q-20),40],D=[r1(270+160*p/q-20),40],B=[110,230],C=[430,230],O=[r1(A[0]+(C[0]-A[0])*p/(p+q)),r1(40+190*p/(p+q))];
    let s=polyS([A,B,C,D])+ln(A,C)+ln(B,D)+polyS([A,O,D],ty===2?'s1':'s2')+(ty>=1?polyS([A,B,O],ty===2?'s2':'s1'):'')+T(A[0]-8,A[1]-6,'A','','end')+T(D[0]+8,D[1]-6,'D','','start')+T(B[0]-10,B[1]+6,'B','','end')+T(C[0]+10,C[1]+6,'C','','start')+T(O[0],O[1]+26,'O')
     +T((A[0]+D[0])/2,26,AD+'cm')+T(270,256,BC+'cm')+T(r1((A[0]+D[0]+O[0])/3),r1((80+O[1])/3+6),ty===2?'':`${SA}㎠`)+(ty>=1?T(r1((A[0]+B[0]+O[0])/3),r1((A[1]+B[1]+O[1])/3+6),'？'):'');
    const qs=[`三角形OADの面積が${SA}㎠のとき、台形ABCDの面積は何㎠ですか。`,`三角形OADの面積が${SA}㎠のとき、三角形OABの面積は何㎠ですか。`,`台形ABCDの面積が${TT}㎠のとき、三角形OABの面積は何㎠ですか。`][ty],ans=[TT,SS,SS][ty];
    return{q:`下の図の四角形ABCDは、ADとBCが平行な台形で、AD＝${AD}cm、BC＝${BC}cm です。対角線ACとBDの交点をOとします。${qs}`,ans,unit:'㎠',fig:svg(540,270,s),showFig:1,
     hint:'砂時計形の相似で、AO：OC と DO：OB が分かる。高さが同じ三角形は、底辺の比が面積の比。',
     ex:[`三角形OADと三角形OCBは砂時計形の相似で、相似比は AD：CB ＝ ${AD}：${BC}${AD!==p?` ＝ ${p}：${q}`:''}。だから AO：OC ＝ DO：OB ＝ ${p}：${q}、面積の比は ${p*p}：${q*q}`,
      `三角形OADと三角形OABは、底辺を OD・OB とみると高さが同じ（頂点A）なので、面積の比は ${p}：${q}。三角形OAD を ${p*p} とすると、三角形OAB と三角形OCD は ${p*q}、三角形OCB は ${q*q}`,
      ty===2?`台形全体は ${p*p} ＋ ${p*q} × 2 ＋ ${q*q} ＝ ${(p+q)*(p+q)}。1あたり ${TT} ÷ ${(p+q)*(p+q)} ＝ ${u}㎠ なので、三角形OAB ＝ ${u} × ${p*q} ＝ ${ans}㎠`
       :`1あたり ${SA} ÷ ${p*p} ＝ ${u}㎠。${ty===0?`台形全体は ${p*p} ＋ ${p*q} × 2 ＋ ${q*q} ＝ ${(p+q)*(p+q)} なので　${u} × ${(p+q)*(p+q)} ＝ ${ans}㎠`:`三角形OAB ＝ ${u} × ${p*q} ＝ ${ans}㎠`}`]}}
   if(k==='para'){const m=g.i(1,3),n=g.i(1,3),u=g.i(1,4),P=2*(m+n)*(2*m+n)*u,ACE=P/2*m/(m+n),ans=m*m*u;
    const A=[170,40],D=[450,40],B=[90,230],C=[370,230],E=[r1(A[0]+(D[0]-A[0])*m/(m+n)),40],F=[r1(A[0]+(C[0]-A[0])*m/(2*m+n)),r1(40+190*m/(2*m+n))];
    let s=polyS([A,B,C,D])+ln(A,C)+ln(B,E)+polyS([A,F,E],'s2')+T(A[0]-8,A[1]-6,'A','','end')+T(D[0]+8,D[1]-6,'D','','start')+T(B[0]-10,B[1]+6,'B','','end')+T(C[0]+10,C[1]+6,'C','','start')+T(E[0],26,'E')+T(F[0]-14,F[1]+12,'F','','end');
    return{q:`下の図の平行四辺形ABCDの面積は${P}㎠です。辺AD上に点Eを、AE：ED ＝ ${m}：${n} となるようにとり、BEと対角線ACの交点をFとします。三角形AEF（色をぬった部分）の面積は何㎠ですか。`,ans,unit:'㎠',fig:svg(540,262,s),showFig:1,
     hint:'三角形AEFと三角形CBFは砂時計形。まず AF：FC を求めよう。',
     ex:[`AD ＝ BC なので、BC は ${m} ＋ ${n} ＝ ${m+n} こ分。三角形AEFと三角形CBFは砂時計形の相似で、AF：FC ＝ AE：CB ＝ ${m}：${m+n}。だから AF は AC の ${m}/${2*m+n}`,
      `三角形ACD は平行四辺形の半分で ${P/2}㎠。三角形ACE は、底辺 AE が AD の ${m}/${m+n} なので　${P/2} × ${m} ÷ ${m+n} ＝ ${fmt(ACE)}㎠`,
      `三角形AEF は三角形ACE と高さが同じ（頂点E）で、底辺 AF が AC の ${m}/${2*m+n} なので　${fmt(ACE)} × ${m} ÷ ${2*m+n} ＝ ${ans}㎠`]}}
   let a,b,c;do{a=g.i(1,3);b=g.i(1,3);c=g.i(1,3)}while(a===b&&b===c);const u=g.i(1,5),SA=a*a*u,s2=(a+b)*(a+b),s3=(a+b+c)*(a+b+c),mid=g.r()<.5,ans=mid?(s2-a*a)*u:(s3-s2)*u,T3=a+b+c,AD=a*g.i(1,2),sc=AD/a;
   const A=[270,24],B=[90,250],C=[450,250],at=f=>[[r1(A[0]+(B[0]-A[0])*f),r1(A[1]+(B[1]-A[1])*f)],[r1(A[0]+(C[0]-A[0])*f),r1(A[1]+(C[1]-A[1])*f)]],[D,E]=at(a/T3),[Fp,G]=at((a+b)/T3);
   let s=polyS([A,B,C])+(mid?polyS([D,Fp,G,E],'s2'):polyS([Fp,B,C,G],'s2'))+polyS([A,D,E],'s1')+ln(D,E)+ln(Fp,G)+T(A[0],A[1]-6,'A')+T(B[0]-10,B[1]+20,'B','','end')+T(C[0]+10,C[1]+6,'C','','start')+T(D[0]-10,D[1]+6,'D','','end')+T(E[0]+10,E[1]+6,'E','','start')+T(Fp[0]-10,Fp[1]+6,'F','','end')+T(G[0]+10,G[1]+6,'G','','start')
    +T(r1((A[0]+D[0])/2-12),r1((A[1]+D[1])/2+6),AD+'cm','','end')+T(r1((D[0]+Fp[0])/2-12),r1((D[1]+Fp[1])/2+6),b*sc+'cm','','end')+T(r1((Fp[0]+B[0])/2-12),r1((Fp[1]+B[1])/2+6),c*sc+'cm','','end')+T(A[0],r1((A[1]+2*D[1])/3+6),`${SA}㎠`);
   return{q:`下の図の三角形ABCで、DE・FG・BC は平行です。AD＝${AD}cm、DF＝${b*sc}cm、FB＝${c*sc}cm で、三角形ADEの面積は${SA}㎠です。${mid?'四角形DFGE':'四角形FBCG'}（色をぬった部分）の面積は何㎠ですか。`,ans,unit:'㎠',fig:svg(540,272,s),showFig:1,
    hint:'三角形ADE・AFG・ABC は、みんな相似（ピラミッド形）。辺の比を A からの長さでそろえよう。',
    ex:[`三角形ADE・三角形AFG・三角形ABC は相似です。Aからの長さで比べると AD：AF：AB ＝ ${AD}：${(a+b)*sc}：${T3*sc}${sc>1?` ＝ ${a}：${a+b}：${T3}`:''}`,
     `面積の比は「比 × 比」で ${a*a}：${s2}：${s3}。三角形ADE の ${SA}㎠ が ${a*a} にあたるので、1あたり ${SA} ÷ ${a*a} ＝ ${u}㎠`,
     mid?`四角形DFGE ＝ 三角形AFG − 三角形ADE で ${s2} − ${a*a} ＝ ${s2-a*a}。${u} × ${s2-a*a} ＝ ${ans}㎠`:`四角形FBCG ＝ 三角形ABC − 三角形AFG で ${s3} − ${s2} ＝ ${s3-s2}。${u} × ${s3-s2} ＝ ${ans}㎠`]}}
  const pyr=(p,q,lab)=>{const A=[270,30],B=[90,250],C=[440,250],D=[r1(A[0]+(B[0]-A[0])*p/q),r1(A[1]+(B[1]-A[1])*p/q)],E=[r1(A[0]+(C[0]-A[0])*p/q),r1(A[1]+(C[1]-A[1])*p/q)];
   let s=polyS([A,B,C])+(lab.sh?polyS([A,D,E],'s2'):'')+ln(D,E)+pmk([D[0]+40,D[1]],[D[0]+70,D[1]])+pmk([B[0]+150,B[1]],[B[0]+180,B[1]])+T(A[0],A[1]-8,'A')+T(B[0]-10,B[1]+6,'B','','end')+T(C[0]+10,C[1]+6,'C','','start')+T(D[0]-10,D[1]+6,'D','','end')+T(E[0]+10,E[1]+6,'E','','start');
   if(lab.ad)s+=T(r1((A[0]+D[0])/2-12),r1((A[1]+D[1])/2+6),lab.ad,'','end');if(lab.db)s+=T(r1((D[0]+B[0])/2-12),r1((D[1]+B[1])/2+6),lab.db,'','end');
   if(lab.de)s+=T((D[0]+E[0])/2,D[1]-8,lab.de);if(lab.bc)s+=T((B[0]+C[0])/2,B[1]+28,lab.bc);if(lab.in)s+=T(A[0],r1(A[1]+(D[1]-A[1])*0.68),lab.in);if(lab.in2)s+=T(A[0],r1((D[1]+B[1])/2+10),lab.in2);
   return svg(540,284,s)};
  const hour=(p,q,lab)=>{const h=200/(p+q),O=[260,40+p*h],k1=22,k2=26,A=[r1(O[0]-p*k1*1.1),40],B=[r1(O[0]+p*k2),40],C=[r1(O[0]+q*k1*1.1),240],D=[r1(O[0]-q*k2),240];
   let s=polyS([A,B,O],lab.sh?'s2':'sh')+polyS([O,C,D])+pmk([A[0]+(B[0]-A[0])/2-10,40],[A[0]+(B[0]-A[0])/2+10,40])+pmk([D[0]+(C[0]-D[0])/2-10,240],[D[0]+(C[0]-D[0])/2+10,240])+T(A[0]-8,44,'A','','end')+T(B[0]+8,44,'B','','start')+T(C[0]+8,252,'C','','start')+T(D[0]-8,252,'D','','end')+T(O[0]+14,O[1]+6,'O','','start');
   if(lab.ab)s+=T((A[0]+B[0])/2,30,lab.ab);if(lab.dc)s+=T((D[0]+C[0])/2,266,lab.dc);if(lab.ao)s+=T(r1((A[0]+O[0])/2-10),r1((A[1]+O[1])/2+6),lab.ao,'','end');if(lab.oc)s+=T(r1((O[0]+C[0])/2+12),r1((O[1]+C[1])/2+6),lab.oc,'','start');
   if(lab.in)s+=T(O[0],r1(40+(O[1]-40)*0.6),lab.in);if(lab.in2)s+=T(O[0],r1(O[1]+(240-O[1])*0.65),lab.in2);
   return svg(540,276,s)};
  const PQ=[[1,2],[1,3],[2,3],[2,5],[3,4],[3,5],[1,4],[3,7]];
  if(l===1){const[p,q]=g.p(PQ),t=g.i(1,4),w=g.i(1,4)*(g.r()<.5?1:2),AD=p*t,DB=(q-p)*t,DE=p*w,BC=q*w,rv=g.r()<.35;
   if(!rv)return{q:`下の図で、DE と BC は平行です。AD＝${AD}cm、DB＝${DB}cm、DE＝${DE}cm のとき、BC の長さは何cmですか。`,...choose(g,`${DE} × (${AD} + ${DB}) ÷ ${AD}`,[`${DE} × ${DB} ÷ ${AD}`,`${DE} + ${DB}`,`${DE} × ${AD} ÷ (${AD} + ${DB})`]),ans:BC,unit:'cm',
    fig:pyr(p,q,{ad:`${AD}cm`,db:`${DB}cm`,de:`${DE}cm`,bc:'？cm'}),showFig:1,hint:'三角形ADEと三角形ABCは相似。AD と くらべるのは DB？ AB？',
    ex:[`DE と BC が平行なので、三角形ADEと三角形ABCは<b>相似</b>（ピラミッド形）です。`,`相似比は AD：AB ＝ ${AD}：${AD+DB}（AB ＝ ${AD} + ${DB} = ${AD+DB}cm）。DB ではなく <b>AB</b> とくらべます。`,`BC ＝ ${DE} × ${AD+DB} ÷ ${AD} = ${BC}cm`]};
   return{q:`下の図で、DE と BC は平行です。AD＝${AD}cm、DB＝${DB}cm、BC＝${BC}cm のとき、DE の長さは何cmですか。`,...choose(g,`${BC} × ${AD} ÷ (${AD} + ${DB})`,[`${BC} × ${AD} ÷ ${DB}`,`${BC} − ${DB}`,`${BC} × (${AD} + ${DB}) ÷ ${AD}`]),ans:DE,unit:'cm',
    fig:pyr(p,q,{ad:`${AD}cm`,db:`${DB}cm`,de:'？cm',bc:`${BC}cm`}),showFig:1,hint:'小さい三角形ADEと大きい三角形ABCをくらべよう。',
    ex:[`DE と BC が平行なので、三角形ADEと三角形ABCは<b>相似</b>です。`,`相似比は AD：AB ＝ ${AD}：${AD+DB}`,`DE ＝ ${BC} × ${AD} ÷ ${AD+DB} = ${DE}cm`]}}
  if(l===2){const k=g.p(['hg','hg2','shadow']);
   if(k==='shadow'){let h,H;do{h=g.p([1,1.2,1.5,2]);H=g.i(3,15)}while(dec(H/h)>1);const c=g.p([0.5,0.8,1.5,2,1.2,2.5]),s=+fmt(h*c),Ts=+fmt(H*c);
    const fig=svg(540,230,ln([20,200],[520,200])+ln([90,200],[90,150])+ln([90,150],[r1(90+50*c),200],'tk')+ln([300,200],[300,50])+ln([300,50],[r1(300+150*c),200],'tk')+T(80,180,`${h}m`,'','end')+T(r1(90+25*c),222,`${s}m`)+T(290,130,'？m','','end')+T(r1(300+75*c),222,`${Ts}m`)+rmk([90,200],0,90)+rmk([300,200],0,90)+T(90,140,'ぼう')+T(300,40,'木'));
    return{q:`同じ時こくに、長さ${h}mのぼうをまっすぐ立てると、かげの長さは${s}mでした。木のかげの長さは${Ts}mでした。木の高さは何mですか。`,...choose(g,`${Ts} ÷ ${s} × ${h}`,[`${Ts} × ${s} ÷ ${h}`,`${Ts} − ${s} + ${h}`,`${Ts} ÷ ${h} × ${s}`]),ans:H,unit:'m',fig,showFig:1,
     hint:'ぼうとかげ、木とかげは、相似な三角形になっています。',
     ex:['同じ時こくなら、日光の向きは同じなので、ぼうとかげ・木とかげは<b>相似な直角三角形</b>です。',`木のかげは ぼうのかげの ${Ts} ÷ ${s} = ${fmt(Ts/s)}倍。だから木の高さも ぼうの${fmt(Ts/s)}倍。`,`${h} × ${fmt(Ts/s)} = ${H}m`]}}
   const[p,q]=g.p(PQ),t=g.i(1,4),w=g.i(1,3),AO=p*t,OC=q*t,AB=p*w,DC=q*w;
   if(k==='hg')return{q:`下の図で、AB と DC は平行です。AO＝${AO}cm、OC＝${OC}cm、AB＝${AB}cm のとき、DC の長さは何cmですか。`,...choose(g,`${AB} × ${OC} ÷ ${AO}`,[`${AB} × ${AO} ÷ ${OC}`,`${AB} + ${OC} − ${AO}`,`${AB} × (${AO} + ${OC}) ÷ ${AO}`]),ans:DC,unit:'cm',
    fig:hour(p,q,{ab:`${AB}cm`,dc:'？cm',ao:`${AO}cm`,oc:`${OC}cm`}),showFig:1,hint:'上と下の三角形は、向きがさかさまの相似な三角形です。',
    ex:[`AB と DC が平行なので、三角形OABと三角形OCDは<b>相似</b>（砂時計形）です。`,`相似比は AO：OC ＝ ${AO}：${OC}。AB：DC も同じ比になります。`,`DC ＝ ${AB} × ${OC} ÷ ${AO} = ${DC}cm`]};
   const AC=AO+OC;
   return{q:`下の図で、AB と DC は平行です。AB＝${AB}cm、DC＝${DC}cm、AC＝${AC}cm のとき、AO の長さは何cmですか。`,...choose(g,`${AC} × ${AB} ÷ (${AB} + ${DC})`,[`${AC} × ${AB} ÷ ${DC}`,`${AC} ÷ 2`,`${AC} × ${DC} ÷ (${AB} + ${DC})`]),ans:AO,unit:'cm',
    fig:hour(p,q,{ab:`${AB}cm`,dc:`${DC}cm`,ao:'？cm',oc:''}),showFig:1,hint:'AO：OC は AB：DC と同じ比。AC を その比で分けよう。',
    ex:[`三角形OABと三角形OCDは相似で、AO：OC ＝ AB：DC ＝ ${AB}：${DC}${p!==AB?`（＝ ${p}：${q}）`:''}`,`AC（${AC}cm）を ${p}：${q} に分けると、1つ分は ${AC} ÷ ${p+q} = ${t}cm`,`AO ＝ ${t} × ${p} = ${AO}cm`]}}
  const k=g.p(['big','trap','hg','side']);const[p,q]=g.p(PQ.filter(x=>x[1]<=5));
  if(k==='big'||k==='trap'){const u=g.i(1,5),S=p*p*u,Big=q*q*u,Tr=Big-S,AD=p*g.i(1,2),DB=AD/p*(q-p);
   return{q:`下の図で、DE と BC は平行で、AD＝${AD}cm、DB＝${DB}cm です。三角形ADEの面積が${S}㎠のとき、${k==='big'?'三角形ABC':'台形DBCE'}の面積は何㎠ですか。`,
    ...(k==='big'?choose(g,`${S} × ${q} × ${q} ÷ (${p} × ${p})`,[`${S} × ${q} ÷ ${p}`,`${S} × ${q} × ${q}`,`${S} × (${q} − ${p}) ÷ ${p}`]):choose(g,`${S} × ${q} × ${q} ÷ (${p} × ${p}) − ${S}`,[`${S} × ${q} ÷ ${p} − ${S}`,`${S} × ${q} × ${q} ÷ (${p} × ${p})`,`${S} × (${q} − ${p}) ÷ ${p}`])),ans:k==='big'?Big:Tr,unit:'㎠',
    fig:pyr(p,q,{ad:`${AD}cm`,db:`${DB}cm`,in:`${S}㎠`,in2:k==='trap'?'？':'',sh:1}),showFig:1,hint:'相似比が分かったら、面積の比は「比 × 比」。',
    ex:[`三角形ADEと三角形ABCは相似で、相似比は AD：AB ＝ ${AD}：${AD+DB}${AD!==p?` ＝ ${p}：${q}`:''}`,`面積の比は (${p} × ${p})：(${q} × ${q}) ＝ ${p*p}：${q*q}。三角形ABCは ${S} ÷ ${p*p} × ${q*q} = ${Big}㎠`,k==='big'?`${S} × ${q} ÷ ${p} としないように。面積は たて・横の両方がのびます。`:`台形DBCE ＝ 三角形ABC − 三角形ADE ＝ ${Big} − ${S} = ${Tr}㎠`]}}
  const u=g.i(1,5),S=p*p*u,AB=p*g.i(1,2),DC=AB/p*q;
  if(k==='hg')return{q:`下の図で、AB と DC は平行で、AB＝${AB}cm、DC＝${DC}cm です。三角形OABの面積が${S}㎠のとき、三角形OCDの面積は何㎠ですか。`,...choose(g,`${S} × ${q} × ${q} ÷ (${p} × ${p})`,[`${S} × ${q} ÷ ${p}`,`${S} × ${p} × ${p} ÷ (${q} × ${q})`,`${S} + ${q} − ${p}`]),ans:q*q*u,unit:'㎠',
   fig:hour(p,q,{ab:`${AB}cm`,dc:`${DC}cm`,in:`${S}㎠`,in2:'？',sh:1}),showFig:1,hint:'三角形OABと三角形OCDの相似比は？ 面積の比は？',
   ex:[`三角形OABと三角形OCDは相似で、相似比は AB：DC ＝ ${AB}：${DC}${AB!==p?` ＝ ${p}：${q}`:''}`,`面積の比は ${p*p}：${q*q}（比 × 比）`,`三角形OCD ＝ ${S} ÷ ${p*p} × ${q*q} = ${q*q*u}㎠`]};
  const v=p*q*u;
  return{q:`下の図で、AB と DC は平行で、AB＝${AB}cm、DC＝${DC}cm です。三角形OABの面積が${p*u*p}㎠のとき、三角形OBC（BとCを結んだ三角形）の面積は何㎠ですか。`,...choose(g,`${S} × ${q} ÷ ${p}`,[`${S} × ${q} × ${q} ÷ (${p} × ${p})`,`${S} × ${p} ÷ ${q}`,`${S} + ${q}`]),ans:v,unit:'㎠',
   fig:(f=>f.replace('</svg>',''))(hour(p,q,{ab:`${AB}cm`,dc:`${DC}cm`,in:`${S}㎠`,sh:1}))+(()=>{const h=200/(p+q),O=[260,40+p*h],B=[r1(O[0]+p*26),40],C=[r1(O[0]+q*22*1.1),240];return ln(B,C,'hg')+T(r1((O[0]+B[0]+C[0])/3+16),r1((O[1]+B[1]+C[1])/3+6),'？','','start')+'</svg>'})(),showFig:1,
   hint:'三角形OABと三角形OBCは、Bから引いた高さが同じ。底辺 AO と OC の比は？',
   ex:[`三角形OABと三角形OCDは相似なので、AO：OC ＝ AB：DC ＝ ${p}：${q}`,`三角形OABと三角形OBCは、AO・OC を底辺とみると<b>高さが同じ</b>（頂点B）。だから面積の比は 底辺の比 ${p}：${q}（相似ではないので「比 × 比」にはしない）`,`三角形OBC ＝ ${S} ÷ ${p} × ${q} = ${v}㎠`]}}}
);
})();
