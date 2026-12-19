/* 単元：入試の大問・図形（担当：skills/taimon-zukei.js）
   1つの大問は (1)(2)(3)… の小問に分かれていて、同じ図・同じ数を使う。
   seed % parts ＝ 何問目か、Math.floor(seed / parts) ＝ どの大問か（同じなら図も数も同じ）。 */
(function(){'use strict';
/* ---------- このファイルだけで使う道具 ---------- */
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const lcm=(a,b)=>a/gcd(a,b)*b;
const red=(...a)=>{const d=a.reduce((x,y)=>gcd(x,y));return a.map(x=>x/d)};
const R3=x=>Math.round(x*1000)/1000;
const r1=n=>Math.round(n*10)/10;
const P2=p=>`${r1(p[0])},${r1(p[1])}`;
const ln=(a,b,c='ln')=>`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" class="${c}"/>`;
const poly=(P,c='sh')=>`<polygon points="${P.map(P2).join(' ')}" class="${c}"/>`;
const mid=(a,b,t=.5)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const lab=(p,t,dx=0,dy=0,al)=>T(r1(p[0]+dx),r1(p[1]+dy+6),t,'',al);
const cn=n=>'①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳'[n-1]||`(${n})`;
const rt=a=>a.join(':');
const rf=a=>a.map((x,i)=>({u:i<a.length-1?':':'',a:x}));
const Q=(setup,part,sub)=>`${setup}<br><b>（${part+1}）</b> ${sub}`;
/* 点 a から b の向きと反対側に d だけはなれた所（頂点の名前を図形の外に書く） */
const away=(p,c,d=20)=>{const dx=p[0]-c[0],dy=p[1]-c[1],l=Math.hypot(dx,dy)||1;return[p[0]+dx/l*d,p[1]+dy/l*d]};

/* ---------- tz1 平行四辺形 ---------- */
function tz1Fig(p,q,r,s,ag,gh,T_,ef){
  const W=300,H=160,o=90,x0=70,y0=36;
  const A=[x0+o,y0],D=[x0+o+W,y0],B=[x0,y0+H],C=[x0+W,y0+H];
  const E=mid(A,D,p/(p+q)),F=mid(D,C,r/(r+s)),G=mid(A,C,ag/T_),Hh=mid(A,C,(ag+gh)/T_);
  let d=poly([A,D,C,B])+ln(A,C)+ln(B,E)+ln(B,F)+(ef?ln(E,F):'');
  d+=lab(A,'A',-4,-14)+lab(D,'D',6,-14)+lab(B,'B',-14,8)+lab(C,'C',14,8)+lab(E,'E',0,-14)+lab(F,'F',16,0,'start');
  d+=lab(G,'G',-16,2,'end')+lab(Hh,'H',4,-18);
  d+=T(r1(mid(A,E)[0]),y0-24,cn(p))+T(r1(mid(E,D)[0]),y0-24,cn(q));
  const m1=mid(D,F),m2=mid(F,C);d+=lab(m1,cn(r),22,0,'start')+lab(m2,cn(s),22,0,'start');
  return svg(540,y0+H+30,d)}

/* ---------- tz2 正六角形 ---------- */
function tz2Fig(a,b,c,d_){
  const O=[270,158],R=112,V=k=>[O[0]+R*Math.cos(k*Math.PI/180),O[1]-R*Math.sin(k*Math.PI/180)];
  const A=V(120),B=V(60),C=V(0),D=V(300),E=V(240),F=V(180);
  const P=mid(A,B,a/(a+b)),Qp=mid(B,C,c/(c+d_));
  let s=poly([A,B,C,D,E,F]);
  for(const X of [A,B,C,D,E,F])s+=ln(O,X,'tk');
  s+=ln(O,P)+ln(O,Qp)+ln(P,Qp);
  const nm=['A','B','C','D','E','F'];[A,B,C,D,E,F].forEach((X,i)=>{const w=away(X,O,18);s+=lab(w,nm[i])});
  s+=lab(O,'O',0,20)+lab(away(P,O,18),'P')+lab(away(Qp,O,20),'Q');
  s+=lab(away(mid(A,P),O,40),cn(a))+lab(away(mid(P,B),O,40),cn(b))+lab(away(mid(B,Qp),O,36),cn(c))+lab(away(mid(Qp,C),O,36),cn(d_));
  return svg(540,300,s)}

/* ---------- tz3 ならんだ・重なる正方形と長方形 ---------- */
const SQ=[];for(let a=3;a<=24;a++)for(let b=3;b<=24;b++)if(a!==b&&(a*b)%(a+b)===0)SQ.push([a,b]);
const OV=[];for(let a=4;a<=24;a++)for(let b=2;b<a;b++)if((b*(a-b))%a===0)OV.push([a,b]);
function tz3FigSide(w1,h1,w2,h2,CH,lv){
  const mh=Math.max(h1,h2),sc=Math.min(380/(w1+w2),190/mh),x0=(540-(w1+w2)*sc)/2,yb=30+mh*sc;
  const B=[x0,yb],C=[x0+w1*sc,yb],A=[x0,yb-h1*sc],D=[C[0],A[1]],E=[x0+(w1+w2)*sc,yb],F=[E[0],yb-h2*sc],G=[C[0],F[1]],H=[C[0],yb-CH*sc];
  let s=poly([A,B,C,D])+poly([C,E,F,G]);
  if(lv===1)s+=poly([H,C,E],'s2');else if(lv===2)s+=poly([H,G,F,E],'s2');else s+=poly([A,H,D],'s2')+poly([H,C,E],'s2');
  s+=ln(A,E);
  s+=lab(A,'A',-14,-8)+lab(B,'B',-14,8)+lab(C,'C',0,20)+lab(E,'E',14,8)+lab(F,'F',14,-8)+lab(H,'H',-14,-2);
  if(h1>=h2)s+=lab(D,'D',0,-14)+lab(G,'G',12,-12);else s+=lab(G,'G',0,-14)+lab(D,'D',-14,-12);
  s+=T(r1((B[0]+C[0])/2),r1(yb+40),w1+'cm')+T(r1((C[0]+E[0])/2),r1(yb+40),w2+'cm')+lab(mid(A,B),h1+'cm',-12,0,'end');
  if(lv===3)s+=lab(mid(F,E),h2+'cm',12,0,'start');
  return svg(540,yb+54,s)}
function tz3FigOver(a,b,GH){
  const sc=190/a,x0=180,y0=44;
  const A=[x0,y0],B=[x0,y0+a*sc],C=[x0+a*sc,y0+a*sc],D=[x0+a*sc,y0],G=[x0,B[1]-b*sc],E=[x0+b*sc,B[1]],F=[E[0],G[1]],H=[x0+GH*sc,G[1]];
  let s=poly([A,B,C,D])+poly([A,G,H],'s2')+poly([H,F,E],'s2')+poly([G,B,E,F],'br')+ln(A,E);
  s+=lab(A,'A',-14,-8)+lab(B,'B',-14,8)+lab(C,'C',14,8)+lab(D,'D',14,-8)+lab(G,'G',-14,0)+lab(E,'E',0,20)+lab(F,'F',12,-12)+lab(H,'H',0,-14);
  s+=lab(mid(A,D),a+'cm',0,-30)+lab(mid(G,B),b+'cm',-24,0,'end')+lab(mid(B,E),b+'cm',0,36);
  return svg(540,y0+a*sc+56,s)}

/* ---------- tz4 おうぎ形・円 ---------- */
function tz4Fig(l,v){
  let s='';
  if(l===1||l===2){const S=190,x0=175,y0=24,A=[x0,y0],B=[x0,y0+S],C=[x0+S,y0+S],D=[x0+S,y0];
    const arcB=`A${S} ${S} 0 0 1 ${P2(C).replace(',',' ')}`;
    s+=poly([A,B,C,D]);
    if(l===1)s+=`<path d="M${P2(A)} L${P2(D)} L${P2(C)} A${S} ${S} 0 0 0 ${P2(A).replace(',',' ')} Z" class="s2"/>`+`<path d="M${P2(A)} ${arcB}" class="br"/>`;
    else s+=`<path d="M${P2(A)} ${arcB} A${S} ${S} 0 0 1 ${P2(A).replace(',',' ')} Z" class="s2"/>`;
    s+=ln(B,A,'tk')+lab(A,'A',-14,-8)+lab(B,'B',-14,8)+lab(C,'C',14,8)+lab(D,'D',14,-8)+lab(mid(B,C),v+'cm',0,26)+lab(mid(A,B),v+'cm',-14,0,'end');
    return svg(540,y0+S+44,s)}
  const Rr=190,O=[175,214],A=[O[0],O[1]-Rr],B=[O[0]+Rr,O[1]];
  if(l===3){const M=[O[0]+Rr/2,O[1]];
    s+=`<path d="M${P2(O)} L${P2(A)} A${Rr} ${Rr} 0 0 1 ${P2(B).replace(',',' ')} Z" class="sh"/>`;
    s+=`<path d="M${P2(O)} L${P2(A)} A${Rr} ${Rr} 0 0 1 ${P2(B).replace(',',' ')} A${Rr/2} ${Rr/2} 0 0 0 ${P2(O).replace(',',' ')} Z" class="s2"/>`;
    s+=lab(O,'O',-14,8)+lab(A,'A',-14,-4)+lab(B,'B',14,8)+lab(mid(O,A),2*v+'cm',-14,0,'end')+lab(mid(O,B),2*v+'cm',0,26);
    return svg(540,O[1]+44,s)}
  const q=Rr/Math.SQRT2,Qp=[O[0]+q,O[1]-q],Pp=[O[0]+q,O[1]],Rp=[O[0],O[1]-q];
  s+=`<path d="M${P2(O)} L${P2(A)} A${Rr} ${Rr} 0 0 1 ${P2(B).replace(',',' ')} Z" class="s2"/>`+poly([O,Pp,Qp,Rp],'s1')+ln(O,Qp,'tk');
  s+=lab(O,'O',-14,8)+lab(A,'A',-14,-4)+lab(B,'B',14,8)+lab(Pp,'P',0,20)+lab(Qp,'Q',12,-12)+lab(Rp,'R',-14,0)+`<path d="M${O[0]-22} ${O[1]}h-8V${A[1]}h8" class="br"/>`+lab(mid(O,A),v+'cm',-36,0,'end');
  return svg(540,O[1]+44,s)}

/* ---------- tz5 くりぬいた立体 ---------- */
/* tun=[{d:'z'(前→後ろ)|'y'(上→下)|'x'(右→左), a, b, k}]  z：x∈[a,a+k) y∈[b,b+k)、y：x∈[a,a+k) z∈[b,b+k)、x：y∈[a,a+k) z∈[b,b+k) */
function solid(n,tun){
  const id=(x,y,z)=>x+n*(y+n*z),V=new Uint8Array(n*n*n);
  const inT=(t,x,y,z)=>{const[u,w]=t.d==='z'?[x,y]:t.d==='y'?[x,z]:[y,z];return u>=t.a&&u<t.a+t.k&&w>=t.b&&w<t.b+t.k};
  let vol=0;for(let x=0;x<n;x++)for(let y=0;y<n;y++)for(let z=0;z<n;z++){const f=tun.some(t=>inT(t,x,y,z))?0:1;V[id(x,y,z)]=f;vol+=f}
  const out={x:0,y:0,z:0},inn={x:0,y:0,z:0};const D=[[1,0,0,'x'],[-1,0,0,'x'],[0,1,0,'y'],[0,-1,0,'y'],[0,0,1,'z'],[0,0,-1,'z']];
  for(let x=0;x<n;x++)for(let y=0;y<n;y++)for(let z=0;z<n;z++){if(!V[id(x,y,z)])continue;
    for(const[dx,dy,dz,ax]of D){const X=x+dx,Y=y+dy,Z=z+dz;if(X<0||Y<0||Z<0||X>=n||Y>=n||Z>=n)out[ax]++;else if(!V[id(X,Y,Z)])inn[ax]++}}
  const O=out.x+out.y+out.z,I=inn.x+inn.y+inn.z;return{vol,rem:n*n*n-vol,out,inn,O,I,sa:O+I}}
function tz5Fig(n,tun,grid,kl){
  const u=160/n,X0=150,Y0=250,P=(x,y,z)=>[X0+x*u+z*u*.55,Y0-y*u-z*u*.42];
  let s=poly([P(0,0,0),P(n,0,0),P(n,n,0),P(0,n,0)])+poly([P(0,n,0),P(n,n,0),P(n,n,n),P(0,n,n)])+poly([P(n,0,0),P(n,0,n),P(n,n,n),P(n,n,0)]);
  if(grid)for(let i=1;i<n;i++){s+=ln(P(i,0,0),P(i,n,0),'tk')+ln(P(0,i,0),P(n,i,0),'tk')+ln(P(i,n,0),P(i,n,n),'tk')+ln(P(0,n,i),P(n,n,i),'tk')+ln(P(n,0,i),P(n,n,i),'tk')+ln(P(n,i,0),P(n,i,n),'tk')}
  const c=grid?'s2':'cut';
  for(const t of tun){const a=t.a,b=t.b,k=t.k;
    if(t.d==='z')s+=poly([P(a,b,0),P(a+k,b,0),P(a+k,b+k,0),P(a,b+k,0)],c);
    if(t.d==='y')s+=poly([P(a,n,b),P(a+k,n,b),P(a+k,n,b+k),P(a,n,b+k)],c);
    if(t.d==='x')s+=poly([P(n,a,b),P(n,a+k,b),P(n,a+k,b+k),P(n,a,b+k)],c)}
  s+=lab(mid(P(0,0,0),P(n,0,0)),n+'cm',0,24)+lab(mid(P(0,0,0),P(0,n,0)),n+'cm',-12,0,'end')+lab(mid(P(n,0,0),P(n,0,n)),n+'cm',14,12,'start');
  if(kl){const t=tun.find(t=>t.d==='z');s+=lab(mid(P(t.a,t.b,0),P(t.a+t.k,t.b,0)),t.k+'cm',0,-16)}
  return svg(540,Y0+40,s)}

SK.push(
/* ================= tz1 ================= */
{id:'tz1',u:'taimon',g:'J',short:'平行四辺形',name:'平行四辺形の中の連比と面積比',pre:['ar2'],motto:'平行な2本の線 → 砂時計形をさがす',
 lib:['平行四辺形の中に対角線と直線を引くと、平行な辺（ADとBC、ABとDC）のおかげで<b>砂時計形（ちょうちょ形）の相似</b>ができます。対角線がどんな比に分けられるかは、この相似比で決まります。',
  '1本の対角線が2つの点G・Hで3つに分けられるときは、AG:GC と AH:HC を<b>別々に</b>求めてから、ACの長さを<b>最小公倍数</b>にそろえて連比 AG:GH:HC にします。',
  '三角形の面積は、高さが同じなら<b>底辺の比</b>になります。三角形BGHと三角形BACは、Bからの高さが同じなので、面積の比は GH:AC です。三角形ABCは平行四辺形のちょうど半分です。',
  '入試では (1)(2) の比が (3)(4) の面積に使われます。前の小問の答えを、次の小問で必ず使う、と思って読みましょう。'],
 parts:4,max:4,
 gen(l,g){const P=4,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  let p,q,r,s,n1,n2,Lc,ag,gh,hc,TT,S0=0;
  for(let t=0;;t++){
   if(l===1){p=h.i(1,3);q=h.i(1,3);r=1;s=1}
   else if(l===2){p=h.i(1,3);q=h.i(1,3);r=h.i(1,3);s=h.i(1,3)}
   else{p=h.i(1,4);q=h.i(1,5);r=h.i(1,5);s=h.i(1,4)}
   [p,q]=red(p,q);[r,s]=red(r,s);
   n1=2*p+q;n2=r+2*s;Lc=lcm(n1,n2);
   [ag,gh,hc]=red(p*Lc/n1,(r+s)*Lc/n2-p*Lc/n1,Lc-(r+s)*Lc/n2);TT=ag+gh+hc;
   if(l<4)break;
   const b2=2*TT/gcd(gh,2*TT);S0=lcm(2*(p+q)*(r+s),b2);
   if(S0<=600||t>80)break}
  const AG=p*Lc/n1,AH=(r+s)*Lc/n2;
  const [b1,b2]=red(gh,2*TT);
  const fig=tz1Fig(p,q,r,s,ag,gh,TT,l===4);
  const fT=l===1?'点Fは辺CDのまん中の点':`点Fは辺CD上の点で DF:FC = ${r}:${s}`;
  const setup=`平行四辺形ABCDがあります。点Eは辺AD上の点で AE:ED = ${p}:${q}、${fT}です。対角線ACと、直線BE・BFが交わる点を、それぞれG・Hとします。${l===4?'また、EとFを直線で結びます。':''}`;
  const base0={showFig:1,fig};
  if(part===0)return{...base0,q:Q(setup,part,'AG:GC を、いちばん簡単な整数の比で答えましょう。'),fields:rf([p,p+q]),ansText:rt([p,p+q]),
   hint:'ADとBCは平行。三角形AGEと三角形CGBに注目しよう。',
   ex:[`ADとBCは平行なので、三角形AGEと三角形CGBは<b>砂時計形の相似</b>です。`,`相似比は AE:CB。BC＝AD なので、ADを ${cn(p+q)} とすると AE＝${cn(p)}、CB＝${cn(p+q)}`,`だから AG:GC ＝ AE:CB ＝ <b>${p}:${p+q}</b>`]};
  if(part===1){const raw=[AG,AH-AG,Lc-AH];return{...base0,q:Q(setup,part,'AG:GH:HC を、いちばん簡単な整数の比で答えましょう。'),fields:rf([ag,gh,hc]),ansText:rt([ag,gh,hc]),
   hint:'AH:HC も砂時計形で求めて、ACの長さを最小公倍数にそろえよう。',
   ex:[`(1)より AG:GC ＝ ${p}:${p+q}。ABとDCも平行なので、三角形ABHと三角形CFHも砂時計形の相似で、AH:HC ＝ AB:CF ＝ ${r+s}:${s}`,
    `ACを、${n1}（＝${p}＋${p+q}）と ${n2}（＝${r+s}＋${s}）の<b>最小公倍数 ${Lc}</b> にそろえると、AG＝${AG}、AH＝${AH}`,
    `GH ＝ ${AH} − ${AG} ＝ ${AH-AG}、HC ＝ ${Lc} − ${AH} ＝ ${Lc-AH}`,
    `AG:GH:HC ＝ ${rt(raw)}${gcd(gcd(raw[0],raw[1]),raw[2])>1?` ＝ <b>${rt([ag,gh,hc])}</b>`:''}（いちばん簡単な比）`]}}
  if(part===2)return{...base0,q:Q(setup,part,'三角形BGHの面積と、平行四辺形ABCDの面積の比を、いちばん簡単な整数の比で答えましょう。'),fields:rf([b1,b2]),ansText:rt([b1,b2]),
   hint:'三角形BGHと三角形BACは、Bからの高さが同じ。三角形ABCは平行四辺形の半分。',
   ex:[`三角形ABCは平行四辺形ABCDの<b>ちょうど半分</b>です。`,`三角形BGHと三角形BACは、Bからの高さが同じなので、面積の比は底辺の比 GH:AC ＝ ${gh}:${TT}（(2)より）`,
    `平行四辺形を ${cn(2)} とみると三角形ABCは ${cn(1)}。三角形BGH:平行四辺形 ＝ ${gh}:${TT}×2 ＝ ${gh}:${2*TT}${b1!==gh?` ＝ <b>${b1}:${b2}</b>`:''}`]};
  if(l<4){let k=h.i(2,5);while(b2*k>720&&k>1)k--;const X=b1*k;
   return{...base0,q:Q(setup,part,`三角形BGHの面積が ${X}㎠ のとき、平行四辺形ABCDの面積は何㎠ですか。`),ans:b2*k,unit:'㎠',
    hint:'(3)の比を使おう。比の1あたりは何㎠？',
    ex:[`(3)より 三角形BGH:平行四辺形ABCD ＝ ${b1}:${b2}`,`比の1あたりは　${X} ÷ ${b1} ＝ ${k}㎠`,`平行四辺形ABCDは　${k} × ${b2} ＝ <b>${b2*k}㎠</b>`]}}
  const S=S0<120?S0*2:S0,ABE=S*p/(2*(p+q)),BCF=S*s/(2*(r+s)),DEF=S*q*r/(2*(p+q)*(r+s)),BEF=S-ABE-BCF-DEF,BGH=S*b1/b2,ans=BEF-BGH;
  return{...base0,q:Q(setup,part,`平行四辺形ABCDの面積が ${S}㎠ のとき、四角形EGHFの面積は何㎠ですか。`),ans,unit:'㎠',
   hint:'四角形EGHF ＝ 三角形BEF − 三角形BGH。三角形BEFは、平行四辺形からまわりの3つの三角形をひく。',
   ex:[`四角形EGHF ＝ 三角形BEF − 三角形BGH。三角形BEF ＝ 平行四辺形 − 三角形ABE − 三角形BCF − 三角形DEF です。`,
    `三角形ABE ＝ ${S} × 1/2 × ${p}/${p+q} ＝ ${fmt(ABE)}、三角形BCF ＝ ${S} × 1/2 × ${s}/${r+s} ＝ ${fmt(BCF)}`,
    `三角形DEFは三角形DACの角Dの所：${S} × 1/2 × ${q}/${p+q} × ${r}/${r+s} ＝ ${fmt(DEF)} → 三角形BEF ＝ ${fmt(BEF)}㎠`,
    `(3)より 三角形BGH ＝ ${S} × ${b1}/${b2} ＝ ${fmt(BGH)}。四角形EGHF ＝ ${fmt(BEF)} − ${fmt(BGH)} ＝ <b>${fmt(ans)}㎠</b>`]}}},

/* ================= tz2 ================= */
{id:'tz2',u:'taimon',g:'J',short:'正六角形',name:'正六角形の中の辺の比と面積比',pre:['ar2'],motto:'正六角形は 正三角形6つ に分けて考える',
 lib:['正六角形は、3本の対角線で<b>6つの合同な正三角形</b>に分けられます。1つ分は正六角形の 1/6 です。また、となりあう2つの正三角形を合わせた四角形（たとえばOABC）は<b>ひし形</b>で、その半分の三角形ABCも 1/6 です。',
  '高さが同じ三角形の面積は<b>底辺の比</b>。三角形OAPと三角形OABはOからの高さが同じなので、面積の比は AP:AB です。',
  '角を共有する三角形は、2本の辺の比をかけます。三角形PBQは三角形ABCの「BQ/BC の、さらに PB/BA」です。',
  'まん中の三角形の面積は、まわりの図形（ひし形など）から<b>いらない三角形をひいて</b>求めると楽です。'],
 parts:4,max:4,
 gen(l,g){const P=4,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  let a,b,c,d;
  if(l===1){a=1;b=1;[c,d]=h.p([[1,1],[1,2],[2,1],[1,3],[3,1],[2,3],[3,2],[1,4],[3,4]])}
  else if(l===2){a=h.i(1,3);b=h.i(1,3);c=h.i(1,3);d=h.i(1,3)}
  else{do{a=h.i(1,4);b=h.i(1,4);c=h.i(1,5);d=h.i(1,5);[a,b]=red(a,b);[c,d]=red(c,d)}while(a===b&&c===d)}
  [a,b]=red(a,b);[c,d]=red(c,d);
  const ab=a+b,cd=c+d,m=lcm(lcm(ab,cd),ab*cd/gcd(b*c,ab*cd));
  let k=h.i(1,l===1?4:3);while(6*m*k>900&&k>1)k--;
  const U=m*k,S=6*U,OAP=U*a/ab,PBQ=U*b*c/(ab*cd),OCQ=U*d/cd,OPQ=2*U-OAP-OCQ-PBQ;
  const fig=tz2Fig(a,b,c,d);
  const pT=a===b?'点Pは辺ABのまん中の点':`点Pは辺AB上の点で AP:PB = ${a}:${b}`;
  const setup=(l<4?`面積が ${S}㎠ の正六角形ABCDEFがあります。`:'正六角形ABCDEFがあります。')+`Oは対角線AD・BE・CFの交わる点です。${pT}、点Qは辺BC上の点で BQ:QC = ${c}:${d} です。`+(l===4?`三角形OAPの面積は ${OAP}㎠ です。`:'');
  const b0={showFig:1,fig,unit:'㎠'};
  const ex3=[`四角形OABCはひし形なので、対角線ACで半分にした三角形ABCは三角形OABと同じ ${U}㎠`,`三角形ABQは三角形ABCと高さが同じで、底辺が BQ/BC ＝ ${c}/${cd}。三角形PBQは三角形ABQの PB/BA ＝ ${b}/${ab}`,`${U} × ${c}/${cd} × ${b}/${ab} ＝ <b>${PBQ}㎠</b>`];
  const ex4=[`まん中の三角形OPQは、ひし形OABC（${U} × 2 ＝ ${2*U}㎠）から、まわりの3つの三角形をひいて求めます。`,`三角形OAP ＝ ${OAP}㎠、三角形PBQ ＝ ${PBQ}㎠、三角形OCQ は三角形OBC（${U}㎠）の CQ/CB ＝ ${d}/${cd} で ${OCQ}㎠`,`${2*U} − ${OAP} − ${PBQ} − ${OCQ} ＝ <b>${OPQ}㎠</b>`];
  if(l<4){
   if(part===0)return{...b0,q:Q(setup,part,'三角形OABの面積は何㎠ですか。'),ans:U,hint:'正六角形は、対角線で何こ の正三角形に分けられる？',
    ex:[`正六角形は、3本の対角線で<b>6つの合同な正三角形</b>に分けられます。`,`三角形OABはその1つなので　${S} ÷ 6 ＝ <b>${U}㎠</b>`]};
   if(part===1)return{...b0,q:Q(setup,part,'三角形OAPの面積は何㎠ですか。'),ans:OAP,hint:'三角形OAPと三角形OABは、Oからの高さが同じ。',
    ex:[`三角形OAPと三角形OABは、Oからの高さが同じなので、面積の比は底辺の比 AP:AB ＝ ${a}:${ab}`,`(1)より　${U} × ${a}/${ab} ＝ <b>${OAP}㎠</b>`]}}
  else{
   if(part===0)return{...b0,q:Q(setup,part,'三角形OABの面積は何㎠ですか。'),ans:U,hint:'三角形OAPと三角形OABは、Oからの高さが同じ。',
    ex:[`三角形OAPと三角形OABは、Oからの高さが同じなので、面積の比は底辺の比 AP:AB ＝ ${a}:${ab}`,`比の1あたりは ${OAP} ÷ ${a} ＝ ${OAP/a}㎠ なので、三角形OAB ＝ ${OAP/a} × ${ab} ＝ <b>${U}㎠</b>`]};
   if(part===1)return{...b0,q:Q(setup,part,'正六角形ABCDEFの面積は何㎠ですか。'),ans:S,hint:'正六角形は、対角線で6つの正三角形に分けられる。',
    ex:[`正六角形は、3本の対角線で<b>6つの合同な正三角形</b>に分けられ、三角形OABはその1つです。`,`(1)より　${U} × 6 ＝ <b>${S}㎠</b>`]}}
  if(part===2)return{...b0,q:Q(setup,part,'三角形PBQの面積は何㎠ですか。'),ans:PBQ,hint:'三角形ABCの面積は三角形OABと同じ。そこから BQ/BC、PB/BA の順に考えよう。',ex:ex3};
  return{...b0,q:Q(setup,part,'三角形OPQの面積は何㎠ですか。'),ans:OPQ,hint:'ひし形OABCから、まわりの3つの三角形をひこう。',ex:ex4}}},

/* ================= tz3 ================= */
{id:'tz3',u:'taimon',g:'J',short:'正方形と相似',name:'ならぶ・重なる正方形と長方形の相似',pre:['ar2'],motto:'平行な2辺を見つけて、砂時計形かピラミッド形',
 lib:['2つの正方形（長方形）をならべて、はしの頂点どうしを直線で結ぶと、平行な辺にはさまれて<b>砂時計形の相似</b>ができます。相似比は、平行な2辺の長さの比です。',
  '比が分かったら、全体の長さを<b>比で分ける</b>と、ほしい長さが出ます（全体 × 部分の比/全体の比）。',
  '重なった正方形では、大きい三角形の中に小さい三角形が入った<b>ピラミッド形の相似</b>ができます。',
  '色をぬった部分の面積は、三角形に分けたり、大きい図形から<b>ひいたり</b>して求めます。(1)(2)で出した長さが底辺や高さになります。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  if(l===4){const[a,b]=h.p(OV),GH=b*(a-b)/a,HF=b-GH,[x,y]=red(a-b,b),AGH=R3((a-b)*GH/2),HFE=R3(HF*b/2),tr=R3((GH+b)*b/2);
   const setup=`1辺 ${a}cm の正方形ABCDの中に、1辺 ${b}cm の正方形GBEFが、頂点Bを共有して重なっています（Gは辺AB上、Eは辺BC上）。AとEを直線で結び、辺GFと交わる点をHとします。`;
   const b0={showFig:1,fig:tz3FigOver(a,b,GH)};
   if(part===0)return{...b0,q:Q(setup,part,'GHの長さは何cmですか。'),ans:GH,unit:'cm',hint:'GHとBEは平行。三角形AGHと三角形ABEはピラミッド形の相似。',
    ex:[`GH と BE は平行なので、三角形AGHと三角形ABEは<b>ピラミッド形の相似</b>です。`,`相似比は AG:AB ＝ ${a-b}:${a}（AG ＝ ${a} − ${b} ＝ ${a-b}cm）`,`GH ＝ BE × ${a-b}/${a} ＝ ${b} × ${a-b}/${a} ＝ <b>${GH}cm</b>`]};
   if(part===1)return{...b0,q:Q(setup,part,'四角形GBEHの面積は何㎠ですか。'),ans:tr,unit:'㎠',hint:'四角形GBEHは台形。上底GH・下底BE・高さGB。',
    ex:[`四角形GBEHは、GHとBEが平行な<b>台形</b>です。`,`(1)より GH ＝ ${GH}cm。（上底 ＋ 下底）× 高さ ÷ 2 ＝ (${GH} ＋ ${b}) × ${b} ÷ 2 ＝ <b>${fmt(tr)}㎠</b>`]};
   return{...b0,q:Q(setup,part,'色をぬった部分（三角形AGHと三角形HFE）の面積の和は何㎠ですか。'),ans:R3(AGH+HFE),unit:'㎠',hint:'HF ＝ GF − GH。2つの三角形はどちらも直角三角形。',
    ex:[`三角形AGHは直角三角形：AG ＝ ${a-b}cm、GH ＝ ${GH}cm なので　${a-b} × ${GH} ÷ 2 ＝ ${fmt(AGH)}㎠`,`HF ＝ ${b} − ${GH} ＝ ${HF}cm。三角形HFEは　${HF} × ${b} ÷ 2 ＝ ${fmt(HFE)}㎠`,`合わせて　${fmt(AGH)} ＋ ${fmt(HFE)} ＝ <b>${fmt(R3(AGH+HFE))}㎠</b>（GH:HF ＝ ${x}:${y} にもなっています）`]}}
  let w1,h1,w2,h2;
  if(l<3){const pr=h.p(l===1?SQ.filter(x=>x[0]>x[1]):SQ);w1=h1=pr[0];w2=h2=pr[1]}
  else{for(;;){w1=h.i(4,12);w2=h.i(2,10);const ss=w1+w2,need=ss/gcd(w2,ss);if(need>18)continue;h1=need*h.i(1,Math.floor(18/need));if(h1<4||h1===w1)continue;break}
   const ch=h1*w2/(w1+w2);h2=h.i(ch+1,ch+6);if(h2===w2)h2++}
  const CH=h1*w2/(w1+w2),DH=h1-CH,[x,y]=red(w1,w2);
  const fig=tz3FigSide(w1,h1,w2,h2,CH,l);
  const setup=l<3?`1辺 ${w1}cm の正方形ABCDと、1辺 ${w2}cm の正方形CEFGが、図のように辺BCとCEが一直線になるようにならんでいます。AとEを直線で結び、辺CDと交わる点をHとします。`
   :`たて ${h1}cm・横 ${w1}cm の長方形ABCDと、たて ${h2}cm・横 ${w2}cm の長方形CEFGが、図のように辺BCとCEが一直線になるようにならんでいます。AとEを直線で結び、辺CDと交わる点をHとします。`;
  const b0={showFig:1,fig};
  if(part===0)return{...b0,q:Q(setup,part,'DH:HC を、いちばん簡単な整数の比で答えましょう。'),fields:rf([x,y]),ansText:rt([x,y]),hint:'ADとCEは平行。HをはさんでできるAHDとEHCは砂時計形。',
   ex:[`ADとCEは平行なので、三角形AHDと三角形EHCは<b>砂時計形の相似</b>です。`,`相似比は AD:EC ＝ ${w1}:${w2}`,`だから DH:HC ＝ ${w1}:${w2}${x!==w1?` ＝ <b>${x}:${y}</b>`:''}`]};
  if(part===1)return{...b0,q:Q(setup,part,'HCの長さは何cmですか。'),ans:CH,unit:'cm',hint:'CD全体を(1)の比で分けよう。',
   ex:[`(1)より DH:HC ＝ ${x}:${y}。CD ＝ ${h1}cm を ${x}＋${y} ＝ ${x+y} に分けます。`,`HC ＝ ${h1} × ${y}/${x+y} ＝ <b>${CH}cm</b>（DH ＝ ${DH}cm）`]};
  if(l===1){const A3=R3(w2*CH/2);return{...b0,q:Q(setup,part,'色をぬった部分（三角形HCE）の面積は何㎠ですか。'),ans:A3,unit:'㎠',hint:'三角形HCEは直角三角形。底辺CE、高さHC。',
   ex:[`三角形HCEは、角Cが直角の直角三角形です。`,`(2)より HC ＝ ${CH}cm。${w2} × ${CH} ÷ 2 ＝ <b>${fmt(A3)}㎠</b>`]}}
  if(l===2){const t=R3(w2*CH/2),A3=R3(w2*w2-t);return{...b0,q:Q(setup,part,'色をぬった部分（四角形HGFE）の面積は何㎠ですか。'),ans:A3,unit:'㎠',hint:'正方形CEFGから、三角形HCEをひこう。',
   ex:[`色の部分 ＝ 正方形CEFG − 三角形HCE で求めます。`,`正方形CEFG ＝ ${w2} × ${w2} ＝ ${w2*w2}㎠、三角形HCE ＝ ${w2} × ${CH} ÷ 2 ＝ ${fmt(t)}㎠（(2)より HC ＝ ${CH}cm）`,`${w2*w2} − ${fmt(t)} ＝ <b>${fmt(A3)}㎠</b>`]}}
  const t1=R3(w1*DH/2),t2=R3(w2*CH/2),A3=R3(t1+t2);
  return{...b0,q:Q(setup,part,'色をぬった部分（三角形AHDと三角形HCE）の面積の和は何㎠ですか。'),ans:A3,unit:'㎠',hint:'DH ＝ CD − HC。どちらも直角三角形。',
   ex:[`(2)より HC ＝ ${CH}cm、DH ＝ ${h1} − ${CH} ＝ ${DH}cm`,`三角形AHD ＝ ${w1} × ${DH} ÷ 2 ＝ ${fmt(t1)}㎠、三角形HCE ＝ ${w2} × ${CH} ÷ 2 ＝ ${fmt(t2)}㎠`,`合わせて　<b>${fmt(A3)}㎠</b>`]}}},

/* ================= tz4 ================= */
{id:'tz4',u:'taimon',g:'J',short:'おうぎ形',name:'おうぎ形・円を組み合わせた図形の周と面積',pre:['ar1'],motto:'まわりは「曲線＋直線」、面積は「たす・ひく」',
 lib:['おうぎ形の弧の長さ ＝ 半径 × 2 × 3.14 × 中心角/360、面積 ＝ 半径 × 半径 × 3.14 × 中心角/360。中心角90°なら <b>4分の1</b> です。',
  '<b>まわりの長さ</b>は、曲線（弧）と直線を1本ずつ数え上げます。「どの線でかこまれているか」を指でなぞると、数えもれがなくなります。',
  '<b>面積</b>は、知っている形（正方形・三角形・おうぎ形・半円）を<b>たしたりひいたり</b>して求めます。葉っぱの形は「おうぎ形 − 直角二等辺三角形」の2つ分（1辺 × 1辺 × 0.57）。',
  '正方形の対角線の長さだけが分かるときは、<b>対角線 × 対角線 ÷ 2</b>（ひし形と同じ）で面積が出ます。おうぎ形の中の正方形でよく使います。',
  '3.14 の計算は最後にまとめると楽です（例：3.14 × 4 − 3.14 × 2 ＝ 3.14 × 2）。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const v=l===3?h.i(2,12):l===4?2*h.i(2,10):2*h.i(1,10);
  const fig=tz4Fig(l,v),b0={showFig:1,fig},pi='円周率は3.14とします。';
  if(l===1||l===2){const a=v,arc=R3(a*2*3.14/4),sq=a*a,fan=R3(a*a*3.14/4),tri=R3(a*a/2);
   const setup=l===1?`1辺 ${a}cm の正方形ABCDの中に、Bを中心とする半径 ${a}cm のおうぎ形BAC（中心角90°）がかいてあります。${pi}`
    :`1辺 ${a}cm の正方形ABCDの中に、Bを中心とする半径 ${a}cm のおうぎ形と、Dを中心とする半径 ${a}cm のおうぎ形がかいてあります。${pi}`;
   if(part===0)return{...b0,q:Q(setup,part,'Bを中心とする弧ACの長さは何cmですか。'),ans:arc,unit:'cm',hint:'中心角90°は円の4分の1。',
    ex:[`弧ACは、半径 ${a}cm の円周の<b>4分の1</b>です。`,`${a} × 2 × 3.14 ÷ 4 ＝ <b>${fmt(arc)}cm</b>`]};
   if(l===1){
    if(part===1)return{...b0,q:Q(setup,part,'色をぬった部分のまわりの長さは何cmですか。'),ans:R3(2*a+arc),unit:'cm',hint:'色の部分は、どの線でかこまれているかな？ 指でなぞってみよう。',
     ex:[`色の部分のまわりは、辺AD・辺DC（直線2本）と 弧AC（曲線1本）です。`,`(1)より弧ACは ${fmt(arc)}cm。${a} ＋ ${a} ＋ ${fmt(arc)} ＝ <b>${fmt(R3(2*a+arc))}cm</b>`]};
    return{...b0,q:Q(setup,part,'色をぬった部分の面積は何㎠ですか。'),ans:R3(sq-fan),unit:'㎠',hint:'正方形からおうぎ形をひこう。',
     ex:[`色の部分 ＝ 正方形ABCD − おうぎ形BAC`,`正方形 ${a} × ${a} ＝ ${sq}㎠、おうぎ形 ${a} × ${a} × 3.14 ÷ 4 ＝ ${fmt(fan)}㎠`,`${sq} − ${fmt(fan)} ＝ <b>${fmt(R3(sq-fan))}㎠</b>`]}}
   if(part===1)return{...b0,q:Q(setup,part,'色をぬった部分（葉っぱの形）のまわりの長さは何cmですか。'),ans:R3(2*arc),unit:'cm',hint:'葉っぱの形は、2本の弧でかこまれている。',
    ex:[`葉っぱの形のまわりは、Bを中心とする弧ACと、Dを中心とする弧ACの<b>2本</b>だけです。`,`どちらも(1)と同じ長さなので　${fmt(arc)} × 2 ＝ <b>${fmt(R3(2*arc))}cm</b>`]};
   return{...b0,q:Q(setup,part,'色をぬった部分（葉っぱの形）の面積は何㎠ですか。'),ans:R3(2*(fan-tri)),unit:'㎠',hint:'対角線ACで半分に分けると、おうぎ形 − 三角形 が2つ。',
    ex:[`対角線ACで葉っぱを半分に分けると、1つは「おうぎ形BAC − 三角形BAC」です。`,`おうぎ形 ${a} × ${a} × 3.14 ÷ 4 ＝ ${fmt(fan)}㎠、三角形 ${a} × ${a} ÷ 2 ＝ ${fmt(tri)}㎠ → ${fmt(R3(fan-tri))}㎠`,`葉っぱはその2つ分：${fmt(R3(fan-tri))} × 2 ＝ <b>${fmt(R3(2*(fan-tri)))}㎠</b>（${a} × ${a} × 0.57 でもOK）`]}}
  if(l===3){const r=v,R=2*r,arc=R3(R*2*3.14/4),semi=R3(r*2*3.14/2),fan=R3(R*R*3.14/4),sh=R3(r*r*3.14/2);
   const setup=`半径 ${R}cm、中心角90°のおうぎ形OABの中に、OBを直径とする半円がかいてあります。${pi}`;
   if(part===0)return{...b0,q:Q(setup,part,'弧ABの長さは何cmですか。'),ans:arc,unit:'cm',hint:'中心角90°は円の4分の1。',
    ex:[`弧ABは、半径 ${R}cm の円周の<b>4分の1</b>です。`,`${R} × 2 × 3.14 ÷ 4 ＝ <b>${fmt(arc)}cm</b>`]};
   if(part===1)return{...b0,q:Q(setup,part,'色をぬった部分のまわりの長さは何cmですか。'),ans:R3(arc+R+semi),unit:'cm',hint:'弧AB・半径OA・半円の弧 の3本。',
    ex:[`色の部分のまわりは、弧AB・半径OA・半円の弧 の3本です（OBは色の部分のまわりではありません）。`,`半円の弧は、直径 ${R}cm の円周の半分：${R} × 3.14 ÷ 2 ＝ ${fmt(semi)}cm`,`(1)より ${fmt(arc)} ＋ ${R} ＋ ${fmt(semi)} ＝ <b>${fmt(R3(arc+R+semi))}cm</b>`]};
   return{...b0,q:Q(setup,part,'色をぬった部分の面積は何㎠ですか。'),ans:R3(fan-sh),unit:'㎠',hint:'おうぎ形から半円をひこう。半円の半径は？',
    ex:[`色の部分 ＝ おうぎ形OAB − 半円。半円の半径は ${R} ÷ 2 ＝ ${r}cm`,`おうぎ形 ${R} × ${R} × 3.14 ÷ 4 ＝ ${fmt(fan)}㎠、半円 ${r} × ${r} × 3.14 ÷ 2 ＝ ${fmt(sh)}㎠`,`${fmt(fan)} − ${fmt(sh)} ＝ <b>${fmt(R3(fan-sh))}㎠</b>`]}}
  const r=v,fan=R3(r*r*3.14/4),sq=r*r/2;
  const setup=`半径 ${r}cm、中心角90°のおうぎ形OABの中に、正方形OPQRがかいてあります。Pは半径OB上、Rは半径OA上、Qは弧AB上の点です。${pi}`;
  if(part===0)return{...b0,q:Q(setup,part,'おうぎ形OABの面積は何㎠ですか。'),ans:fan,unit:'㎠',hint:'中心角90°は円の4分の1。',
   ex:[`おうぎ形OABは、半径 ${r}cm の円の<b>4分の1</b>です。`,`${r} × ${r} × 3.14 ÷ 4 ＝ <b>${fmt(fan)}㎠</b>`]};
  if(part===1)return{...b0,q:Q(setup,part,'正方形OPQRの面積は何㎠ですか。'),ans:sq,unit:'㎠',hint:'正方形の1辺は分からない。でも対角線OQの長さは分かる！',
   ex:[`正方形の1辺の長さは分かりませんが、<b>対角線OQ</b>は、Oから弧の上の点Qまでなので<b>半径と同じ ${r}cm</b>です。`,`正方形はひし形のなかまなので、面積 ＝ 対角線 × 対角線 ÷ 2`,`${r} × ${r} ÷ 2 ＝ <b>${sq}㎠</b>`]};
  return{...b0,q:Q(setup,part,'色をぬった部分の面積は何㎠ですか。'),ans:R3(fan-sq),unit:'㎠',hint:'おうぎ形から正方形をひこう。',
   ex:[`色の部分 ＝ おうぎ形OAB − 正方形OPQR`,`(1)(2)より　${fmt(fan)} − ${sq} ＝ <b>${fmt(R3(fan-sq))}㎠</b>`]}}},

/* ================= tz5 ================= */
{id:'tz5',u:'taimon',g:'J',short:'くりぬき',name:'くりぬいた立体の体積と表面積',pre:['ar1'],motto:'重なりは ひきすぎ・たしすぎ に注意。表面積は 6方向から',
 lib:['立方体に穴をあけるとき、<b>くりぬいた部分の体積</b>は「穴の底面積 × 長さ」。2本・3本の穴が交わると、まん中の立方体を2回・3回数えてしまうので、<b>重なった分をひきます</b>（2本なら1回分、3本なら2回分）。',
  '<b>表面積</b>は、外側の面から穴の入口をひき、そのかわりに<b>トンネルの中のかべ</b>をたします。穴が交わる所はかべがなくなるので注意。',
  '迷ったら「前後・上下・左右」の6つの方向から見える面を、1つずつ数えます。小さな立方体を積んだ立体なら、面の数 × 1㎠ です。',
  '入試では (1) くりぬいた体積 → (2) 残りの体積 → (3) 表面積 の順に聞かれることが多いです。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  let n,k,tun;
  if(l<4){do{n=h.i(l===1?3:4,10);k=h.i(1,n-2)}while((n-k)%2);const c=(n-k)/2;
   tun=[{d:'z',a:c,b:c,k}];if(l>=2)tun.push({d:'y',a:c,b:c,k});if(l===3)tun.push({d:'x',a:c,b:c,k})}
  else{n=h.p([4,5]);const ds=h.r()<.45?['z','y','x']:h.sh(['z','y','x']).slice(0,2);tun=ds.map(d=>({d,a:h.i(1,n-2),b:h.i(1,n-2),k:1}))}
  const S=solid(n,tun),cube=n*n*n,fig=tz5Fig(n,tun,l===4,l<4),b0={showFig:1,fig};
  const dirs=['前から後ろ','上から下','右から左'],dn={z:0,y:1,x:2};
  const setup=l<4?`1辺 ${n}cm の立方体があります。`+(l===1?`前の面のまん中から後ろの面まで、1辺 ${k}cm の正方形の形の穴を、まっすぐつきぬけるようにあけます。`
     :`${tun.map(t=>dirs[dn[t.d]]).join('、')}へ、それぞれの面のまん中から、1辺 ${k}cm の正方形の形の穴を、まっすぐつきぬけるようにあけます。`)
   :`1辺1cmの立方体を ${cube}こ すきまなく積んで、1辺 ${n}cm の立方体を作りました。図の色をつけた正方形の所から、反対側の面まで まっすぐくりぬきます（${tun.map(t=>dirs[dn[t.d]]).join('・')}）。`;
  const t1=k*k*n,cc=k*k*k,m=tun.length,dup=n*m-S.rem;
  if(part===0){
   if(l===1)return{...b0,q:Q(setup,part,'くりぬいた部分の体積は何㎤ですか。'),ans:S.rem,unit:'㎤',hint:'穴は、底面が正方形の四角柱。',
    ex:[`くりぬいた部分は、1辺 ${k}cm の正方形を底面とする、長さ ${n}cm の四角柱です。`,`${k} × ${k} × ${n} ＝ <b>${S.rem}㎤</b>`]};
   if(l===2)return{...b0,q:Q(setup,part,'くりぬいた部分の体積は何㎤ですか。'),ans:S.rem,unit:'㎤',hint:'2本の穴が交わるまん中を、2回数えていないかな？',
    ex:[`穴1本は　${k} × ${k} × ${n} ＝ ${t1}㎤`,`2本の穴が交わるまん中の立方体（${k} × ${k} × ${k} ＝ ${cc}㎤）を<b>2回数えている</b>ので、1回分ひきます。`,`${t1} × 2 − ${cc} ＝ <b>${S.rem}㎤</b>`]};
   if(l===3)return{...b0,q:Q(setup,part,'くりぬいた部分の体積は何㎤ですか。'),ans:S.rem,unit:'㎤',hint:'3本の穴が交わるまん中を、何回数えたかな？',
    ex:[`穴1本は　${k} × ${k} × ${n} ＝ ${t1}㎤`,`3本が交わるまん中の立方体（${k} × ${k} × ${k} ＝ ${cc}㎤）を<b>3回数えている</b>ので、2回分ひきます。`,`${t1} × 3 − ${cc} × 2 ＝ <b>${S.rem}㎤</b>`]};
   return{...b0,q:Q(setup,part,'くりぬいた小さな立方体は何こですか。'),ans:S.rem,unit:'こ',hint:'1本の穴で何こ？ 穴どうしが交わる所はないかな？',
    ex:[`1本の穴で、小さな立方体が ${n}こ ぬけます。${m}本で ${n} × ${m} ＝ ${n*m}こ。`,dup?`ただし、穴どうしが交わる所の立方体を<b>重ねて数えた分が ${dup}こ</b> あるのでひきます：${n*m} − ${dup} ＝ <b>${S.rem}こ</b>`:`穴どうしは交わらないので、そのまま <b>${S.rem}こ</b> です。`]}}
  if(part===1)return{...b0,q:Q(setup,part,'残った立体の体積は何㎤ですか。'),ans:S.vol,unit:'㎤',hint:'もとの立方体から、(1)をひこう。',
   ex:[`もとの立方体は　${n} × ${n} × ${n} ＝ ${cube}㎤`,`(1)をひいて　${cube} − ${S.rem} ＝ <b>${S.vol}㎤</b>`]};
  const op=6*n*n-S.O;
  const exS=[`前後・上下・左右の6つの方向から見える面を数えます。穴の中のかべも表面積にふくめます。`,
   `外側の面：${n} × ${n} × 6 ＝ ${6*n*n}㎠ から、穴の入口 ${op}㎠ をひいて ${S.O}㎠`,
   `穴の中のかべ：左右を向いた面 ${S.inn.x}㎠、上下を向いた面 ${S.inn.y}㎠、前後を向いた面 ${S.inn.z}㎠ で ${S.I}㎠${l===1?`（${k} × ${n} のかべが4まい）`:dup?'（穴が交わる所はかべがない）':''}`,
   `合計　${S.O} ＋ ${S.I} ＝ <b>${S.sa}㎠</b>`];
  return{...b0,q:Q(setup,part,'残った立体の表面積（穴の内側もふくむ）は何㎠ですか。'),ans:S.sa,unit:'㎠',hint:'外側の面 − 穴の入口 ＋ 穴の中のかべ。',ex:exS}}}
);
})();
