/* 単元：入試の大問（速さ・動く点・水そう）（担当：skills/taimon-hayasa.js） th1〜th5
   1つの場面（数・グラフ）を共有して、（1）（2）（3）とだんだん進む大問。
   gen の中で、場面は h（base と l から作る乱数）だけで作り、part で小問を選ぶ。 */
(function(){'use strict';
/* ---------- このファイルだけで使う小道具 ---------- */
const r1=n=>Math.round(n*10)/10;
const cl=n=>Math.round(n*1e6)/1e6;
const isInt=x=>Math.abs(x-Math.round(x))<1e-7;
const ln=(x1,y1,x2,y2,c='ln')=>`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${c}"/>`;
const pts=P=>P.map(p=>r1(p[0])+','+r1(p[1])).join(' ');
const pl=(P,c='br')=>`<polyline points="${pts(P)}" class="${c}"/>`;
const pg=(P,c='sh')=>`<polygon points="${pts(P)}" class="${c}"/>`;
const cir=(x,y,r,c='sh')=>`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" class="${c}"/>`;
const KIDS=['ゆい','あおい','はな','さくら','みお','りく','そうた','けんと','めい','ひなた'];
const mmss=t=>{t=cl(t);const m=Math.floor(t+1e-9),s=Math.round((t-m)*60);return s?(m?`${m}分${s}秒`:`${s}秒`):`${m}分`};
const spaced=(a,d)=>{const s=[...a].sort((x,y)=>x-y);for(let i=1;i<s.length;i++)if(s[i]-s[i-1]<d)return false;return true};
const head=(setup,part,sub)=>setup+`<br><b>（${part+1}）</b> `+sub;

/* 座標つきグラフ（kiso.js の grf と同じ形）。ls=[{p:[[x,y],...],c:'br'|'hg'}]、tx=[[x,y,文字,dx,dy]] */
function grf(o){const H=o.H||280,X0=80,Y0=H-56,Wd=390,Hd=Y0-40;
  const sx=v=>X0+v/o.xm*Wd,sy=v=>Y0-v/o.ym*Hd;
  let s=ln(X0,Y0,X0+Wd+24,Y0)+ln(X0,Y0,X0,Y0-Hd-14)+T(X0-6,Y0+22,'0','','end')+T(536,Y0+48,o.xl,'','end')+T(X0+6,18,o.yl,'','start');
  for(const [x,y] of o.gd||[])s+=ln(sx(x),sy(y),sx(x),Y0,'tk')+ln(X0,sy(y),sx(x),sy(y),'tk');
  for(const [v,t] of o.xt||[]){const x=sx(v);s+=ln(x,Y0,x,Y0+6)+T(r1(x),Y0+24,t)}
  for(const [v,t] of o.yt||[]){const y=sy(v);s+=ln(X0-6,y,X0,y)+T(X0-10,r1(y+6),t,'','end')}
  for(const L of o.ls)s+=pl(L.p.map(([x,y])=>[sx(x),sy(y)]),L.c||'br');
  for(const t of o.tx||[])s+=T(r1(sx(t[0])+(t[3]||0)),r1(sy(t[1])+(t[4]||-10)),t[2]);
  return svg(540,H,s)}

/* 折れ線（[[時間,位置],...]）の位置・出会い */
const at=(P,t)=>{for(let i=0;i<P.length-1;i++){const[a0,x0]=P[i],[a1,x1]=P[i+1];if(t>=a0-1e-9&&t<=a1+1e-9)return a1-a0<1e-12?x1:x0+(x1-x0)*(t-a0)/(a1-a0)}return null};
function meets(P,Q){const R=[];
  for(let i=0;i<P.length-1;i++)for(let j=0;j<Q.length-1;j++){const[a0,x0]=P[i],[a1,x1]=P[i+1],[b0,y0]=Q[j],[b1,y1]=Q[j+1];
    if(a1-a0<1e-9||b1-b0<1e-9)continue;const lo=Math.max(a0,b0),hi=Math.min(a1,b1);if(hi<lo-1e-9)continue;
    const vp=(x1-x0)/(a1-a0),vq=(y1-y0)/(b1-b0);if(Math.abs(vp-vq)<1e-12)continue;
    const t=((y0-vq*b0)-(x0-vp*a0))/(vp-vq);if(t<lo-1e-9||t>hi+1e-9)continue;R.push({t:cl(t),x:cl(x0+vp*(t-a0)),i,j,vp:cl(vp),vq:cl(vq)})}
  R.sort((u,w)=>u.t-w.t);return R.filter((r,n)=>!n||r.t-R[n-1].t>1e-6)}
/* 出会い・追いつきの解説（区間の始まりの位置 → 間の道のり → ちぢまる速さ → 時間 → 場所） */
function meetEx(Pp,Qp,m,nP,nQ,ref,place){
  const t0=cl(Math.max(Pp[m.i][0],Qp[m.j][0])),xp=cl(at(Pp,t0)),xq=cl(at(Qp,t0)),gap=Math.abs(xp-xq),sp=Math.abs(m.vp),sq=Math.abs(m.vq),cs=Math.abs(m.vp-m.vq),dt=cl(gap/cs),opp=m.vp*m.vq<0;
  const L=[];
  L.push(t0?`${t0}分後、${nP}は${ref}から${xp}m、${nQ}は${ref}から${xq}mの所にいて、2人の間は ${gap}m です。`:`はじめ、2人の間は ${gap}m です。`);
  L.push(opp?`向かい合って進むので、間は1分に ${sp} + ${sq} = ${cs}m ずつちぢまります。`:(sp===0||sq===0)?`${sp?nP:nQ}だけが進むので、間は1分に ${cs}m ずつちぢまります。`:`同じ向きに進むので、間は1分に ${Math.max(sp,sq)} − ${Math.min(sp,sq)} = ${cs}m ずつちぢまります。`);
  L.push(`${gap} ÷ ${cs} = ${mmss(dt)}。${t0?`${t0}分 + ${mmss(dt)} = `:''}${mmss(m.t)}後です。`);
  if(place){const mv=sp?[xp,m.vp,sp,nP]:[xq,m.vq,sq,nQ],dd=cl(mv[2]*dt),how=isInt(dt)?`${mv[2]} × ${dt}`:`${mv[2]} × ${Math.round(dt*60)} ÷ 60`;
    L.push(`${mv[3]}は${mmss(dt)}で ${how} = ${dd}m 進むので、場所は ${ref}から ${mv[0]?`${mv[0]} ${mv[1]>0?'+':'−'} ${dd} = `:''}${m.x}m の所。`)}
  return L}

SK.push(
/* ================= th1 とちゅうで速さが変わる ================= */
{id:'th1',u:'taimon',g:'J',short:'速さの変化',name:'大問：とちゅうで速さが変わる（グラフ）',pre:['u2'],motto:'折れ目で区切って、区間ごとに 速さ＝道のり÷時間',
 lib:['グラフの<b>折れ目</b>は、速さが変わった所です。区間ごとに「速さ ＝ その区間の道のり ÷ その区間の時間」を求めます。',
  '「はじめは歩き、とちゅうから走って、ぜんぶで□分で□m」のように、折れ目の場所が分からないときは<b>つるかめ算</b>。「ぜんぶ走ったとしたら」と考えて、多すぎる道のりを「1分あたりの差」でわります。',
  '2人が出会う時間は、2人とも速さが変わらなくなった時こくからの「間の道のり ÷ 1分でちぢまる道のり」。向かい合うときは速さの和、追いかけるときは速さの差です。',
  'まちがえやすいところ：ぜんたいの道のり ÷ ぜんたいの時間 では、2つの速さがまざった「平均の速さ」になってしまいます。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const[A,B0]=h.sh(KIDS).slice(0,2).map(x=>x+'さん');
  const bike=l>=2&&h.r()<.45,mode=h.r()<.6?0:1,dest=h.p(bike?['図書館','おじいさんの家','市民プール','駅']:['駅','公園','図書館','スーパー']),B=bike?'お母さん':B0;
  let a1,a2,t1,t2,D,T,c,k,s,sis,oth,m,Ta,d1,xm;
  for(let tr=0;;tr++){if(tr>50000)throw new Error('th1: 数が見つからない');
   if(bike){a1=h.p([180,200,240,250,300]);a2=h.p([50,60,70,80]);c=h.p([100,120,150,160,180]);t1=h.i(4,10);t2=h.i(4,12);k=h.i(2,9)}
   else{a1=h.p([50,60,70,80]);a2=h.p([120,150,160,180,200,240]);c=h.p([50,60,70,75,80,90]);t1=h.i(5,14);t2=h.i(3,10);k=l===1?0:h.i(1,8)}
   s=h.i(2,t1-1);d1=a1*t1;D=d1+a2*t2;T=t1+t2;Ta=cl(k+D/c);
   if(D<1200||D>4000)continue;
   if(mode===1&&!isInt(Ta))continue;
   sis=[[0,0],[t1,d1],[T,D]];oth=bike?[[k,0],[Ta,D]]:[[k,D],[Ta,0]];
   const M=meets(sis,oth);if(!M.length)continue;m=M[0];
   if(m.t<=Math.max(t1,k)+1e-9||m.t>=T-1e-9||!isInt(m.x))continue;
   if(l<4?!isInt(m.t):(!isInt(m.t*60)||isInt(m.t)))continue;
   xm=Math.max(T,Ta)*1.08;
   if(!spaced([mode?null:s,k||null,T,mode?Ta:null].filter(v=>v!=null),xm*.08))continue;
   if(mode===0&&a1*s/D<.12)continue;
   break}
  const fig=grf({xm,ym:D*1.15,xl:'時間（分）',yl:'家からの道のり（m）',
   xt:[...(mode?[]:[[s,s]]),...(k?[[k,k]]:[]),[T,T],...(mode?[[Ta,Ta]]:[])],yt:[...(mode?[]:[[a1*s,a1*s]]),[D,D]],
   gd:[...(mode?[]:[[s,a1*s]]),[T,D],...(k&&!bike?[[k,D]]:[]),...(mode&&bike?[[Ta,D]]:[])],
   ls:[{p:sis,c:'br'},{p:oth,c:'hg'}],tx:[[T,D,A.replace('さん',''),40,6],[(k+Ta)/2,D/2,B.replace('さん',''),40,bike?22:-4]]});
  const setup=bike?`${A}は、家から${D}mはなれた${dest}へ自転車で向かいました。${mode?`はじめは分速${a1}mで進みましたが、`:''}とちゅうで自転車がパンクしたので、そこからは自転車をおして分速${a2}mで歩き、${dest}に着きました。お母さんは、${A}が家を出てから${k}分後に家を出て、自転車で${mode?'一定の速さで':`分速${c}mで`}同じ道を追いかけました。グラフは、${A}が家を出てからの時間と、2人の家からの道のりの関係を表したものです（太い線が${A}、点線がお母さん）。`
   :`${A}は、家から${D}mはなれた${dest}へ向かいました。はじめは${mode?`分速${a1}mで`:''}歩き、${l===1?`家から${d1}mの所からは`:'とちゅうからは'}分速${a2}mで走って、${dest}に着きました。${B}は、${k?`${A}が家を出てから${k}分後に`:`${A}が家を出るのと同時に`}${dest}を出て、${mode?'一定の速さで':`分速${c}mで`}同じ道を家へ向かって歩きました。グラフは、${A}が家を出てからの時間と、2人の家からの道のりの関係を表したものです（太い線が${A}、点線が${B}）。`;
  const base_={fig,showFig:1};
  if(part===0){
   if(mode===0)return{...base_,q:head(setup,part,`${A}の${bike?'自転車の':'歩く'}速さは分速何mですか。`),...ops(g,a1*s,s,'/'),ans:a1,unit:'m',hint:'はじめの区間で、目もりの分かる点を読もう。',
    ex:[`グラフのはじめの区間を見ると、${s}分で${a1*s}m 進んでいます。`,`${a1*s} ÷ ${s} = ${a1} で、分速${a1}m。`,'はじめの区間（折れ目まで）は同じ速さなので、どの点で読んでも同じ答えになります。']};
   const wr=k?[`${D} ÷ ${Ta}`,`${D} ÷ ${k}`,`${D} ÷ (${Ta} + ${k})`]:[`${Ta} ÷ ${D}`,`${D} × ${Ta}`,`${D} ÷ ${T}`];
   return{...base_,q:head(setup,part,`${B}の速さは分速何mですか。`),...choose(g,k?`${D} ÷ (${Ta} − ${k})`:`${D} ÷ ${Ta}`,wr),ans:c,unit:'m',hint:`${B}が出発した時間と、着いた時間をグラフで読もう。`,
    ex:[`グラフの点線を見ると、${B}は${k?`${k}分後に出発して`:'はじめ（0分）に出発して'}、${Ta}分後に${bike?dest:'家'}に着いています。`,`かかった時間は ${k?`${Ta} − ${k} = `:''}${Ta-k}分なので、${D} ÷ ${Ta-k} = 分速${c}m。`]}}
  if(part===1){const what=bike?'自転車がパンクした':`${A}が走り始めた`;
   if(l===1)return{...base_,q:head(setup,part,`${what}のは、家を出てから何分後ですか。`),...ops(g,d1,a1,'/'),ans:t1,unit:'分後',hint:'走り始めた場所までの道のりと、歩く速さを使おう。',
    ex:[`走り始めたのは、家から${d1}mの所です。そこまでは分速${a1}mで歩きました。`,`${d1} ÷ ${a1} = ${t1}分後。`,'グラフでも、この時間で線が折れて、かたむきが急になっています。']};
   if(!bike)return{...base_,q:head(setup,part,`${what}のは、家を出てから何分後ですか。`),...choose(g,`(${a2} × ${T} − ${D}) ÷ (${a2} − ${a1})`,[`(${D} − ${a1} × ${T}) ÷ (${a2} − ${a1})`,`${D} ÷ (${a1} + ${a2})`,`(${a2} × ${T} − ${D}) ÷ (${a2} + ${a1})`]),ans:t1,unit:'分後',hint:`グラフから、${dest}に着いた時間を読もう。「ずっと走った」と考えるつるかめ算。`,
    ex:[`グラフから、${T}分で${D}m 進んだことが分かります。`,`もし${T}分ずっと分速${a2}mで走ったら ${a2} × ${T} = ${a2*T}m で、本当より ${a2*T} − ${D} = ${a2*T-D}m 多い。`,`1分歩くと、走るより ${a2} − ${a1} = ${a2-a1}m 少ないので、歩いた時間は ${a2*T-D} ÷ ${a2-a1} = ${t1}分。`,`だから走り始めたのは ${t1}分後（たしかめ：${a1} × ${t1} + ${a2} × ${t2} = ${D}）。`]};
   return{...base_,q:head(setup,part,`${what}のは、家を出てから何分後ですか。`),...choose(g,`(${D} − ${a2} × ${T}) ÷ (${a1} − ${a2})`,[`(${a1} × ${T} − ${D}) ÷ (${a1} − ${a2})`,`${D} ÷ (${a1} + ${a2})`,`(${D} − ${a2} × ${T}) ÷ (${a1} + ${a2})`]),ans:t1,unit:'分後',hint:`グラフから、${dest}に着いた時間を読もう。「ずっと歩いた」と考えるつるかめ算。`,
    ex:[`グラフから、${T}分で${D}m 進んだことが分かります。`,`もし${T}分ずっと分速${a2}mで歩いたら ${a2} × ${T} = ${a2*T}m で、本当より ${D} − ${a2*T} = ${D-a2*T}m 少ない。`,`1分自転車に乗ると、歩くより ${a1} − ${a2} = ${a1-a2}m 多く進むので、自転車の時間は ${D-a2*T} ÷ ${a1-a2} = ${t1}分。`,`だからパンクしたのは ${t1}分後（たしかめ：${a1} × ${t1} + ${a2} × ${t2} = ${D}）。`]}}
  /* part 2：出会う・追いつく */
  const verb=bike?`お母さんが${A}に追いつく`:`${A}と${B}が出会う`;
  const ex=meetEx(sis,oth,m,A,B,'家',l>=3);
  if(l<=2){const t0=cl(Math.max(t1,k)),f0=cl(at(sis,t0)),o0=cl(at(oth,t0)),cs=bike?c-a2:a2+c;
   const right=bike?`(${f0} − ${o0}) ÷ (${c} − ${a2}) + ${t0}`:`(${o0} − ${f0}) ÷ (${a2} + ${c}) + ${t0}`;
   const wr=bike?[`(${f0} − ${o0}) ÷ (${c} + ${a2}) + ${t0}`,`(${f0} − ${o0}) ÷ (${c} − ${a2})`,`${D} ÷ (${c} − ${a2})`]:[`(${o0} − ${f0}) ÷ (${a2} − ${c}) + ${t0}`,`(${o0} − ${f0}) ÷ (${a2} + ${c})`,`${D} ÷ (${a2} + ${c})`];
   return{...base_,q:head(setup,part,`${verb}のは、${A}が家を出てから何分後ですか。`),...choose(g,right,wr),ans:m.t,unit:'分後',hint:`${t0}分後（2人とも速さが変わらなくなった時）に、2人がどこにいるかを考えよう。`,ex}}
  const f=l===3?[{u:'分後',a:m.t}]:[{u:'分',a:Math.floor(m.t)},{u:'秒後',a:Math.round((m.t-Math.floor(m.t))*60)}];
  return{...base_,q:head(setup,part,`${verb}のは、${A}が家を出てから${l===3?'何分後':'何分何秒後'}ですか。また、それは家から何mの所ですか。`),fields:[...f,{u:'m（家から）',a:m.x}],hint:`${cl(Math.max(t1,k))}分後に、2人がどこにいるかを考えよう。`,ex}}},

/* ================= th2 動く点と面積のグラフ ================= */
{id:'th2',u:'taimon',g:'J',short:'動く点大問',name:'大問：動く点と面積のグラフ',pre:['ar2','u2'],motto:'Pがどの辺にいるか → 底辺と高さ → 面積。折れ目は角を曲がった時',
 lib:['点Pが辺の上を動く問題は、まず「<b>何秒後にどの角を曲がるか</b>」を表にします（辺の長さ ÷ 速さ）。グラフの折れ目は、Pが角を曲がった時こくです。',
  '三角形の底辺を「動かない辺」にとると、高さ＝「Pから底辺までのきょり」だけが変わります。高さが一定の割合で変われば、面積も一定の割合で変わり、グラフはまっすぐな線になります。',
  'ななめの辺の上では、Pから底辺までのきょりは、辺の長さに<b>比例して</b>変わります。「□cm進むあいだに高さが○cm変わる」と考えて計算します。',
  '「面積が○㎠になるのは何秒後」は、ふえるとちゅうとへるとちゅうの2回あります。まず必要な高さ（面積 × 2 ÷ 底辺）を求めて、それが何cm動いた所かを考えます。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const TRI=[[3,4,5],[4,3,5],[6,8,10],[8,6,10],[9,12,15],[12,9,15],[5,12,13]];
  let Z,V,v,route,tri,segs,bs,baseLen,baseName,tq,Sq,sol,ta,dims;
  const area=(Pt)=>{const Q=tri.split('').map(c=>c==='P'?Pt:V[c]);return cl(Math.abs((Q[1][0]-Q[0][0])*(Q[2][1]-Q[0][1])-(Q[2][0]-Q[0][0])*(Q[1][1]-Q[0][1]))/2)};
  const posD=d=>{for(const sg of segs){if(d<=sg.len+1e-9){const a=V[sg.X],b=V[sg.Y];return[a[0]+(b[0]-a[0])*d/sg.len,a[1]+(b[1]-a[1])*d/sg.len]}d-=sg.len}return V[route[route.length-1]]};
  const segOf=t=>segs.findIndex(sg=>t>sg.t0-1e-9&&t<sg.t1+1e-9);
  for(let tr=0;;tr++){if(tr>50000)throw new Error('th2: 数が見つからない');
   Z=l===4?true:l===1?false:h.r()<(l===2?.35:.6);
   if(!Z){v=h.i(1,3);const w=v*h.i(3,8),hh=v*h.i(2,6);if(w===hh||w>24||hh>18||w<6||hh<4)continue;V={A:[0,hh],B:[0,0],C:[w,0],D:[w,hh]};dims={w,hh}}
   else{const[dx0,hh0,L0]=h.p(TRI),kk=h.p([1,1,2]);const dx=dx0*kk,hh=hh0*kk,L=L0*kk;v=h.p([1,2]);const a=v*h.i(2,6),b=a+dx;
    if(dx%v||hh%v||L%v||b>24||hh>18)continue;V={A:[0,hh],B:[0,0],C:[b,0],D:[a,hh]};dims={a,b,hh,L,dx}}
   route=h.p(['ABCD','BCDA']);tri=route==='ABCD'?'APD':'ABP';
   segs=[];let tc=0;for(let i=0;i<3;i++){const X=route[i],Y=route[i+1],len=cl(Math.hypot(V[Y][0]-V[X][0],V[Y][1]-V[X][1]));segs.push({X,Y,len,t0:tc,t1:cl(tc+len/v),d0:tc*v});tc=cl(tc+len/v)}
   for(const sg of segs){sg.A0=area(V[sg.X]);sg.A1=area(V[sg.Y])}
   baseName=tri==='ABP'?'AB':'AD';baseLen=tri==='ABP'?V.A[1]:V.D[0];
   for(const sg of segs){sg.H0=cl(sg.A0*2/baseLen);sg.H1=cl(sg.A1*2/baseLen)}
   /* （1）の時間 */
   const si=l===1?0:l===2?h.p([1,2]):l===3?h.i(0,2):route.indexOf('C');const sg=segs[si];
   if(sg.t1-sg.t0<2)continue;tq=h.i(Math.floor(sg.t0)+1,Math.ceil(sg.t1)-1);if(tq<=sg.t0||tq>=sg.t1)continue;
   const Aq=area(posD(v*tq));if(!isInt(Aq*2))continue;
   if(l>=2&&Aq===sg.A0&&Aq===sg.A1&&h.r()<.7)continue;
   /* （2）の面積 */
   if(segs[0].t1<2)continue;ta=h.i(1,Math.floor(segs[0].t1-1e-9));if(ta===tq)continue;Sq=area(posD(v*ta));
   if(segs.some(s2=>s2.A0===s2.A1&&s2.A0===Sq))continue;
   sol=[];for(const s2 of segs){if(s2.A0===s2.A1)continue;const t=cl(s2.t0+(Sq-s2.A0)*(s2.t1-s2.t0)/(s2.A1-s2.A0));if(t>=s2.t0-1e-9&&t<=s2.t1+1e-9&&!sol.some(u=>Math.abs(u.t-t)<1e-6))sol.push({t,s:s2})}
   if(sol.length!==2||!sol.every(u=>isInt(u.t)))continue;
   if(!isInt(Sq*2)||area(posD(v*tq))===Sq)continue;
   break}
  const Tt=segs[2].t1,R=route.split(''),kind=Z?'台形ABCD':'長方形ABCD';
  /* 図形の図 */
  const W0=Z?dims.b:dims.w,H0=dims.hh,k=Math.min(300/W0,160/H0),X=x=>270-W0*k/2+x*k,Y=y=>34+(H0-y)*k;
  const px=p=>[X(p[0]),Y(p[1])],keys=['A','B','C','D'],poly=keys.map(c=>px(V[c]));
  const Pd=segs[0].len*.45,Pp=posD(Pd),triP=tri.split('').map(c=>c==='P'?px(Pp):px(V[c]));
  let s=pg(poly,'sh')+pg(triP,'s2')+cir(...px(Pp),6,'s2')+T(r1(px(Pp)[0]+(route==='ABCD'?-16:0)),r1(px(Pp)[1]+(route==='ABCD'?6:-12)),'P');
  s+=T(X(0)-12,Y(H0)-4,'A','','end')+T(X(0)-12,Y(0)+18,'B','','end')+T(X(W0)+12,Y(0)+18,'C','','start')+T(X(V.D[0])+12,Y(H0)-4,'D','','start');
  s+=`<path d="M${r1(X(0)+14)} ${r1(Y(0))}V${r1(Y(0)-14)}H${r1(X(0))}" class="br"/><path d="M${r1(X(0)+14)} ${r1(Y(H0))}V${r1(Y(H0)+14)}H${r1(X(0))}" class="br"/>`;
  s+=T(X(0)-30,Y(H0/2)+6,`${H0}cm`,'','end')+T(X(W0/2),Y(0)+40,`${W0}cm`);
  if(Z)s+=T(X(dims.a/2),Y(H0)-12,`${dims.a}cm`)+T(r1((X(dims.a)+X(dims.b))/2+14),r1(Y(H0/2)+6),`${dims.L}cm`,'','start');
  const fig=svg(540,r1(Y(0)+56),s);
  const setup=`図のような${kind}があります${Z?`（ADとBCは平行で、角Aと角Bは直角です）`:''}。点Pは${R[0]}を出発して、辺の上を${R.join('→')}の順に毎秒${v}cmの速さで動き、${R[3]}で止まります。`;
  const base_={fig,showFig:1};
  const sgName=sg=>`辺${sg.X}${sg.Y}`;
  const htLine=(sg,e,ht)=>sg.H0===sg.H1?`辺${sg.X}${sg.Y}の上では、Pから${baseName}までのきょりは変わらず ${ht}cm です。`
   :`${sgName(sg)}（${sg.len}cm）を進むあいだに、Pから${baseName}までのきょり（高さ）は ${sg.H0}cm から ${sg.H1}cm へ同じ割合で変わります。${e}cm 進むと ${sg.H0} ${sg.H1>sg.H0?'+':'−'} ${Math.abs(cl(sg.H1-sg.H0))} × ${e} ÷ ${sg.len} = ${fmt(ht)}cm。`;
  if(part===0){const d=v*tq,si=segOf(tq),sg=segs[si],e=cl(d-sg.d0),Pt=posD(d),Aq=area(Pt),ht=cl(Aq*2/baseLen);
   return{...base_,q:head(setup,part,`出発してから${tq}秒後の三角形${tri}の面積は何㎠ですか。`),...choose(g,`${baseLen} × ${fmt(ht)} ÷ 2`,[`${baseLen} × ${fmt(ht)}`,`${baseLen} + ${fmt(ht)}`,`${baseLen} × ${d} ÷ 2`,`${baseLen} × ${tq} ÷ 2`]),ans:Aq,unit:'㎠',hint:`まず${tq}秒で何cm動いて、どの辺の上にいるかを考えよう。`,
    ex:[`${tq}秒で ${v} × ${tq} = ${d}cm 動くので、Pは${sgName(sg)}の上（${sg.X}から${e}cm）にいます。`,`三角形${tri}の底辺を${baseName}（${baseLen}cm）とみると、高さは「Pから${baseName}までのきょり」。`+htLine(sg,e,ht),`${baseLen} × ${fmt(ht)} ÷ 2 = ${fmt(Aq)}（㎠）`]}}
  if(part===1){const hreq=cl(Sq*2/baseLen);
   const ex=[`底辺${baseName}はいつも${baseLen}cmなので、面積が${fmt(Sq)}㎠のとき、高さは ${fmt(Sq)} × 2 ÷ ${baseLen} = ${fmt(hreq)}cm。`];
   sol.forEach((u,n)=>{const sg=u.s,e=cl(v*u.t-sg.d0);ex.push(`${n+1}回目：${sgName(sg)}の上で、高さが${sg.H0}cmから${fmt(hreq)}cmになる所。`+(sg.H0===0?`${e}cm 進んだ所`:`${sg.len} × ${Math.abs(cl(hreq-sg.H0))} ÷ ${Math.abs(cl(sg.H1-sg.H0))} = ${e}cm 進んだ所`)+`で、${R[0]}から ${v*u.t}cm。${v*u.t} ÷ ${v} = ${u.t}秒後。`)});
   return{...base_,q:head(setup,part,`三角形${tri}の面積が${fmt(Sq)}㎠になるのは、出発してから何秒後と何秒後ですか。（早い順に答えましょう）`),fields:[{u:'秒後',a:sol[0].t},{u:'秒後',a:sol[1].t}],hint:'面積はふえて、またへる。同じ面積に2回なるよ。まず高さを求めよう。',ex}}
  /* part 2：グラフをかく */
  const desc=segs.map(sg=>`${sg.t0}秒から${sg.t1}秒までは`+(sg.A0===sg.A1?`${fmt(sg.A0)}㎠のまま変わらない（横にまっすぐ）`:sg.A1>sg.A0?`${fmt(sg.A0)}㎠から${fmt(sg.A1)}㎠まで一定の割合でふえる`:`${fmt(sg.A0)}㎠から${fmt(sg.A1)}㎠まで一定の割合でへる`));
  const mx=Math.max(...segs.map(sg=>sg.A1)),ys=[...new Set(segs.map(sg=>sg.A1).filter(a=>a>0))];
  const gfig=grf({xm:Tt*1.12,ym:mx*1.25,xl:'時間（秒）',yl:'三角形'+tri+'の面積（㎠）',xt:segs.map(sg=>[sg.t1,sg.t1]),yt:ys.map(a=>[a,fmt(a)]),gd:segs.map(sg=>[sg.t1,sg.A1]),ls:[{p:[[0,0],...segs.map(sg=>[sg.t1,sg.A1])]}]});
  const reason=segs.map(sg=>`${sgName(sg)}（${sg.t0}〜${sg.t1}秒）：高さが${sg.H0===sg.H1?'変わらない':sg.H1>sg.H0?'のびる':'へる'}`).join('、');
  return{...base_,q:head(setup,part,`点Pが出発してから${R[3]}で止まるまでの、時間（秒）と三角形${tri}の面積（㎠）の関係を表すグラフを、紙にかきましょう。折れ目の時間と面積も書きこみましょう。かけたら「答えを見る」で、自分で答え合わせをしよう。`),
   self:{model:'グラフは、'+desc.join('、')+'。点と点をまっすぐな線でつなぎます。',points:[`折れ目の時間（${segs.map(sg=>sg.t1).join('秒・')}秒）が正しい`,`いちばん大きい面積（${fmt(mx)}㎠）が正しい`,'0秒の面積が0で、区間ごとにまっすぐな線でつないでいる'],paper:true},
   hint:'Pが角を曲がる時間を先に求めて、そのときの面積を計算しよう。',
   ex:[`角を曲がる時間：${segs.map(sg=>`${sg.Y}に着くのは ${cl(sg.d0+sg.len)} ÷ ${v} = ${sg.t1}秒後`).join('、')}。`,`${reason}。だから面積もそのとおりに変わり、区間の中はまっすぐな線です。`,`角での面積：${segs.map(sg=>`${sg.t1}秒後 ${fmt(sg.A1)}㎠`).join('、')}。正しいグラフ：`+gfig]}}},

/* ================= th3 池の周りの旅人算 ================= */
{id:'th3',u:'taimon',g:'J',short:'池の周り',name:'大問：池の周りの旅人算（くり返し出会う）',pre:['u2'],motto:'反対向きは「あわせて1周」ごと、同じ向きは「1周の差」ごとに出会う',
 lib:['池の周りを<b>反対向き</b>に進むと、2人あわせて1周するごとに出会います。1回目のあとは「1周 ÷ 速さの和」分ごとに出会います。',
  '<b>同じ向き</b>に進むと、速い人がおそい人より1周多く進むごとに追いこします。1回目のあとは「1周 ÷ 速さの差」分ごとです。',
  'あとから出発する人がいるときは、まず先に出た人が進んだ道のりを求めます。反対向きなら「1周 − 先に進んだ分」、同じ向きなら「先に進んだ分」が、はじめの2人の間です。',
  '出会った場所は、1人が進んだ道のりを1周の長さでわった「あまり」で分かります。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const[A,B]=h.sh(KIDS).slice(0,2).map(x=>x+'さん');const pl_=h.p([['池','池の周りの道'],['公園','公園の周りのジョギングコース'],['運動場','運動場のトラック'],['湖','湖の周りのサイクリングロード']]);
  const bikeB=pl_[0]==='湖'||h.r()<.3;
  let a,b,L,k,d0,n2,X4,ev0,ev1,n3;
  const ev=(dir)=>{const gap=dir==='opp'?L-a*k:(k?a*k:L),cs=dir==='opp'?a+b:b-a;return{gap,cs,first:cl(k+gap/cs),I:cl(L/cs),dir}};
  for(let tr=0;;tr++){if(tr>50000)throw new Error('th3: 数が見つからない');
   a=h.p([50,60,70,75,80]);b=bikeB?h.p([150,180,200,240,250]):h.p([90,100,120,140,150]);L=100*h.i(6,30);k=l===1?0:h.i(2,8);d0=h.r()<.5?'opp':'same';
   n2=l<=2?h.i(2,4):h.i(3,5);X4=h.i(20,60);n3=l<=2?1:l===3?2:3;
   if(a*k>=L*.8)continue;
   ev0=ev(d0);ev1=ev(d0==='opp'?'same':'opp');
   if(![ev0.first,ev0.I,ev1.first,ev1.I].every(isInt))continue;
   if(ev0.I<2||ev1.I<2||ev0.first<2||ev0.first>40||ev1.first>60)continue;
   const tn=ev0.first+ev0.I*(n2-1),t3=ev1.first+ev1.I*(n3-1);
   if(tn>75||t3>75)continue;
   if(l>=3&&(a*tn)%L===0)continue;
   if(l===4&&(a*t3)%L===0)continue;
   if(l===4){const c=Math.floor((X4-ev0.first)/ev0.I)+1;if(c<3||c>9||isInt((X4-ev0.first)/ev0.I))continue}
   break}
  const word=d=>d==='opp'?'出会う':`${B}が${A}を追いこす`;
  const dirTxt=d=>d==='opp'?'反対向き':'同じ向き';
  /* 図：池と2人の向き */
  const cx=270,cy=118,R0=84,pt=(r,th)=>[cx+r*Math.cos(th*Math.PI/180),cy+r*Math.sin(th*Math.PI/180)];
  const arc=(r,th0,th1)=>{const p0=pt(r,th0),p1=pt(r,th1),sw=th1>th0?1:0,tg=th1>th0?[-Math.sin(th1*Math.PI/180),Math.cos(th1*Math.PI/180)]:[Math.sin(th1*Math.PI/180),-Math.cos(th1*Math.PI/180)],nx=-tg[1],ny=tg[0];
   return`<path class="br" d="M${r1(p0[0])} ${r1(p0[1])}A${r} ${r} 0 0 ${sw} ${r1(p1[0])} ${r1(p1[1])}"/>`+pg([p1,[p1[0]-tg[0]*12+nx*6,p1[1]-tg[1]*12+ny*6],[p1[0]-tg[0]*12-nx*6,p1[1]-tg[1]*12-ny*6]],'s2')};
  let fs=cir(cx,cy,R0,'s1')+T(cx,cy+6,pl_[0])+ln(cx,cy+R0-10,cx,cy+R0+10)+T(cx,cy+R0+30,'スタート')+arc(R0+16,90,10)+T(r1(pt(R0+40,0)[0]),r1(pt(R0+40,0)[1]),`${A.replace('さん','')} 分速${a}m`,'','start')
   +arc(R0-18,90,d0==='opp'?170:10)+T(r1(pt(R0+40,d0==='opp'?180:10)[0]+(d0==='opp'?0:0)),r1(pt(R0+40,d0==='opp'?180:10)[1]+(d0==='opp'?0:26)),`${B.replace('さん','')} 分速${b}m`,'',d0==='opp'?'end':'start')+T(cx,22,`1周 ${L}m`);
  const fig=svg(540,236,fs);
  const setup=`1周${L}mの${pl_[1]}があります。${A}は分速${a}mで歩き、${B}は${bikeB?`自転車に乗って分速${b}mで`:`分速${b}mで走って`}進みます。2人は同じスタート地点から、${dirTxt(d0)}に${k?`出発します。ただし、${B}は${A}が出発してから${k}分後に出発します。`:'同時に出発します。'}`;
  const base_={fig,showFig:1};
  const ex1=e=>{const L1=k?(e.dir==='opp'?`${B}が出発するまでの${k}分で、${A}は ${a} × ${k} = ${a*k}m 進んでいます。反対向きなので、2人の間は ${L} − ${a*k} = ${e.gap}m。`:`${B}が出発するまでの${k}分で、${A}は ${a} × ${k} = ${a*k}m 先に進んでいます。これが2人の間です。`)
    :(e.dir==='opp'?`反対向きなので、2人あわせて1周（${L}m）進んだときに出会います。`:`同じ向きなので、${B}が${A}より1周（${L}m）多く進んだときに追いこします。`);
   const L2=e.dir==='opp'?`2人の間は1分に ${a} + ${b} = ${e.cs}m ずつちぢまるので、${e.gap} ÷ ${e.cs} = ${cl(e.gap/e.cs)}分${k?`。${k} + ${cl(e.gap/e.cs)} = ${e.first}分後`:'後'}。`:`2人の間は1分に ${b} − ${a} = ${e.cs}m ずつちぢまるので、${e.gap} ÷ ${e.cs} = ${cl(e.gap/e.cs)}分${k?`。${k} + ${cl(e.gap/e.cs)} = ${e.first}分後`:'後'}。`;
   return[L1,L2]};
  const nth=(e,n)=>[`そのあとは、${e.dir==='opp'?`2人あわせて1周（${L}m）進むごと`:`${B}が1周（${L}m）多く進むごと`}に${e.dir==='opp'?'出会う':'追いこす'}ので、${L} ÷ ${e.cs} = ${e.I}分ごと。`,`${n}回目は ${e.first} + ${e.I} × ${n-1} = ${cl(e.first+e.I*(n-1))}分後。`];
  const place=t=>{const d=a*t,q=Math.floor(d/L),r=d%L;return[`そのとき${A}は ${a} × ${t} = ${d}m 進んでいます。${d} ÷ ${L} = ${q} あまり ${r} なので、${q}周して、さらに${r}m 進んだ所。`,r]};
  const fw=e=>{const t=e.first,rv=k?(e.dir==='opp'?`(${L} − ${a} × ${k}) ÷ (${a} + ${b}) + ${k}`:`${a} × ${k} ÷ (${b} − ${a}) + ${k}`):(e.dir==='opp'?`${L} ÷ (${a} + ${b})`:`${L} ÷ (${b} − ${a})`);
   const wr=k?(e.dir==='opp'?[`(${L} − ${a} × ${k}) ÷ (${a} + ${b})`,`${L} ÷ (${a} + ${b}) + ${k}`,`(${L} − ${a} × ${k}) ÷ (${b} − ${a}) + ${k}`]:[`${a} × ${k} ÷ (${b} − ${a})`,`${a} × ${k} ÷ (${b} + ${a}) + ${k}`,`${L} ÷ (${b} − ${a}) + ${k}`]):(e.dir==='opp'?[`${L} ÷ (${b} − ${a})`,`${L} ÷ ${b}`,`${L} ÷ ${a} − ${L} ÷ ${b}`]:[`${L} ÷ (${a} + ${b})`,`${L} ÷ ${b}`,`${L} ÷ ${a} − ${L} ÷ ${b}`]);
   return{...choose(g,rv,wr),ans:t}};
  if(part===0)return{...base_,q:head(setup,part,`はじめて${word(d0)}のは、${A}が出発してから何分後ですか。`),...fw(ev0),unit:'分後',hint:d0==='opp'?'反対向きは「あわせて」、間は1分に速さの和ずつちぢまる。':'同じ向きは「差」。間は1分に速さの差ずつちぢまる。',ex:ex1(ev0)};
  if(part===1){const tn=cl(ev0.first+ev0.I*(n2-1));
   if(l<=2)return{...base_,q:head(setup,part,`${n2}回目に${word(d0)}のは、${A}が出発してから何分後ですか。`),...choose(g,`${ev0.first} + ${L} ÷ ${ev0.cs} × ${n2-1}`,[`${ev0.first} × ${n2}`,`${ev0.first} + ${L} ÷ ${ev0.cs} × ${n2}`,`${L} ÷ ${ev0.cs} × ${n2}`]),ans:tn,unit:'分後',hint:'1回目のあとは、何分ごとにくり返す？',ex:[`1回目は（1）で求めた${ev0.first}分後。`,...nth(ev0,n2)]};
   if(l===3){const[pl1,r]=place(tn);return{...base_,q:head(setup,part,`${n2}回目に${word(d0)}のは、${A}が出発してから何分後ですか。また、その場所は、スタート地点から${A}の進む向きに何mの所ですか。`),fields:[{u:'分後',a:tn},{u:'m',a:r}],hint:'1回目のあとは、何分ごとにくり返す？ 場所は、1周でわったあまり。',ex:[`1回目は（1）で求めた${ev0.first}分後。`,...nth(ev0,n2),pl1]}}
   const c=Math.floor((X4-ev0.first)/ev0.I)+1,last=cl(ev0.first+ev0.I*(c-1));
   return{...base_,q:head(setup,part,`${A}が出発してから${X4}分後までに、2人は何回${d0==='opp'?'出会い':'追いこし'}ますか。（${d0==='opp'?'出会う':'追いこす'}ことを「1回」と数えます）`),...choose(g,`(${X4} − ${ev0.first}) ÷ ${ev0.I} + 1`,[`${X4} ÷ ${ev0.I}`,`(${X4} − ${ev0.first}) ÷ ${ev0.I}`,`${X4} ÷ ${ev0.first}`]),noEval:1,ans:c,unit:'回',hint:'1回目の時間と、そのあと何分ごとかを使おう。',
    ex:[`1回目は${ev0.first}分後、そのあと ${L} ÷ ${ev0.cs} = ${ev0.I}分ごと。`,`${X4} − ${ev0.first} = ${cl(X4-ev0.first)}分のあいだに ${cl(X4-ev0.first)} ÷ ${ev0.I} = ${Math.floor((X4-ev0.first)/ev0.I)} あまり ${cl((X4-ev0.first)%ev0.I)} で、1回目のあとに${c-1}回。`,`1回目もふくめて ${c-1} + 1 = ${c}回（最後は${last}分後）。`]}}
  /* part 2：条件を変える */
  const chg=`もし${B}が${dirTxt(ev1.dir)}に進んでいたら`+(k?`（出発の時間は同じ）`:'');
  if(n3===1)return{...base_,q:head(setup,part,`${chg}、はじめて${word(ev1.dir)}のは、${A}が出発してから何分後ですか。`),...fw(ev1),unit:'分後',hint:ev1.dir==='opp'?'反対向きなら速さの和。':'同じ向きなら速さの差。',ex:ex1(ev1)};
  const t3=cl(ev1.first+ev1.I*(n3-1));
  if(l===3)return{...base_,q:head(setup,part,`${chg}、${n3}回目に${word(ev1.dir)}のは、${A}が出発してから何分後ですか。`),ans:t3,unit:'分後',hint:'1回目を求めてから、何分ごとにくり返すかを考えよう。',ex:[...ex1(ev1),...nth(ev1,n3)].slice(0,4)};
  const[pl3,r3]=place(t3);
  return{...base_,q:head(setup,part,`${chg}、${n3}回目に${word(ev1.dir)}のは、${A}が出発してから何分後ですか。また、その場所は、スタート地点から${A}の進む向きに何mの所ですか。`),fields:[{u:'分後',a:t3},{u:'m',a:r3}],hint:'1回目 → くり返す間かく → 場所（1周でわったあまり）の順に。',ex:[...ex1(ev1),nth(ev1,n3).join(''),pl3]}}},

/* ================= th4 水そうとグラフ ================= */
{id:'th4',u:'taimon',g:'J',short:'水そう大問',name:'大問：水そうとグラフ（しきり板・給水と排水）',pre:['u1'],motto:'入った水の体積 ＝ 底面積 × ふえた深さ。グラフの折れ目は「水の入り方」が変わった時',
 lib:['水を入れる問題では、<b>入った水の体積 ＝ 水が広がる部分の底面積 × ふえた深さ</b>。1分あたりの量は、体積 ÷ 時間です。',
  '<b>しきり板</b>があると、まず入れた側だけがしきりの高さまでたまります。そのあと水はしきりをこえて反対側に流れるので、入れた側の深さはしばらく<b>変わりません</b>（グラフが横にまっすぐ）。両側がしきりの高さになると、こんどは水そう全体で深さがふえます。',
  '<b>給水と排水</b>を同時にすると、1分あたり「入れる量 − 出す量」だけふえます。グラフのかたむきがゆるやかになった区間で、出す量が分かります。',
  '1L ＝ 1000㎤。深さ（cm）× 底面積（㎠）で㎤、それを1000でわるとLです。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const typ=l===1?'S':h.r()<.55?'S':'F';
  if(typ==='S'){let W,Dp,H,x,p,q,t1,t2,t3,q2,t4;
   for(let tr=0;;tr++){if(tr>50000)throw new Error('th4S: 数が見つからない');
    W=h.p([40,50,60,80]);Dp=h.p([20,25,30,40]);H=h.p([30,35,40,45,50]);x=5*h.i(2,W/5-2);p=5*h.i(2,(H-10)/5);q=h.p([500,600,750,800,1000,1200,1500,2000,2400,2500,3000,4000]);q2=h.p([1000,1200,1500,2000,2400,3000,4000,5000]);
    t1=x*Dp*p/q;t2=W*Dp*p/q;t3=W*Dp*H/q;t4=t2+W*Dp*(H-p)/q2;
    if(![t1,t2,t3].every(isInt)||t1<2||t3>50||t2-t1<2)continue;
    if(x*2===W||x<W*.25||x>W*.75)continue;
    if(l===4&&(q2<=q||!isInt(t4)||t4-t2<2))continue;
    if(!spaced([t1,t2,t3],t3*.08)||!spaced([p,H],H*.12))continue;
    break}
   const adv=l>=3;
   /* 正面の図 */
   const k=Math.min(260/W,170/H),X0=140,Y0=30+H*k,xs=v=>X0+v*k,ys=v=>Y0-v*k;
   let fs=`<polyline points="${r1(xs(0))},${r1(ys(H))} ${r1(xs(0))},${r1(Y0)} ${r1(xs(W))},${r1(Y0)} ${r1(xs(W))},${r1(ys(H))}" class="br"/>`+`<rect x="${r1(xs(x)-3)}" y="${r1(ys(p))}" width="6" height="${r1(p*k)}" class="s2"/>`;
   fs+=`<path class="br" d="M${r1(xs(0)-40)} ${r1(ys(H)-14)}H${r1(xs(x/2))}V${r1(ys(H)+6)}"/>`+pg([[xs(x/2),ys(H)+14],[xs(x/2)-6,ys(H)+4],[xs(x/2)+6,ys(H)+4]],'s2')+T(r1(xs(0)-44),r1(ys(H)-8),'じゃ口','','end');
   fs+=T(r1(xs(W/2)),r1(Y0+28),`${W}cm`)+T(r1(xs(W)+10),r1(ys(H/2)+6),`${H}cm`,'','start')+`<path class="br" d="M${r1(xs(0))} ${r1(Y0+34)}V${r1(Y0+42)}H${r1(xs(x))}V${r1(Y0+34)}"/>`+T(r1(xs(x/2)),r1(Y0+62),adv?'？cm':`${x}cm`)+T(r1(xs(x/2)),r1(ys(p/2)+6),'左側')+T(r1(xs((x+W)/2)),r1(ys(p/2)+6),'右側');
   const tfig=svg(540,r1(Y0+72),fs);
   const pts_=l===4?[[0,0],[t1,p],[t2,p]]:[[0,0],[t1,p],[t2,p],[t3,H]];
   const gfig=grf({xm:t3*1.12,ym:H*1.2,xl:'時間（分）',yl:'左側の水の深さ（cm）',xt:adv?[[t1,t1],[t2,t2],...(l===3?[[t3,'イ']]:[])]:[[t1,t1],[t2,'ア'],[t3,'イ']],yt:[[p,p],[H,H]],gd:l===4?[[t1,p],[t2,p]]:[[t1,p],[t2,p],[t3,H]],ls:[{p:pts_}],tx:l===4?[[t2,p,'…',22,-8]]:[]});
   const setup=`図は、横${W}cm、奥行き${Dp}cm、高さ${H}cmの直方体の水そうを正面から見たものです。水そうの中には、${adv?'':`左はしから${x}cmの所に、`}底に垂直にしきり板が立ててあります。左側の部分に、じゃ口から一定の割合で水を入れます。グラフは、水を入れ始めてからの時間と、左側の部分の水の深さの関係を表したものです${l===4?`（とちゅうまで）`:''}。しきり板の厚さは考えません。`;
   const fig=tfig+gfig,base_={fig,showFig:1};
   if(part===0){
    if(!adv)return{...base_,q:head(setup,part,'水は毎分何㎤の割合で入れていますか。'),...choose(g,`${x} × ${Dp} × ${p} ÷ ${t1}`,[`${W} × ${Dp} × ${p} ÷ ${t1}`,`${x} × ${Dp} × ${H} ÷ ${t1}`,`${x} × ${Dp} ÷ ${t1}`]),ans:q,unit:'㎤',hint:`はじめの${t1}分で、水はどこにたまった？`,
     ex:[`はじめの${t1}分は、左側の部分（底面は ${x} × ${Dp}）だけに水がたまり、深さが${p}cmになっています。`,`入った水は ${x} × ${Dp} × ${p} = ${x*Dp*p}㎤。`,`${x*Dp*p} ÷ ${t1} = 毎分${q}㎤。`]};
    return{...base_,q:head(setup,part,'水は毎分何㎤の割合で入れていますか。'),...choose(g,`${W} × ${Dp} × ${p} ÷ ${t2}`,[`${W} × ${Dp} × ${p} ÷ ${t1}`,`${W} × ${Dp} × ${p} ÷ (${t2} − ${t1})`,`${W} × ${Dp} × ${H} ÷ ${t2}`]),ans:q,unit:'㎤',hint:`${t2}分後には、左側も右側も深さはいくつ？`,
     ex:[`グラフが横にまっすぐなあいだは、水が右側に流れています。${t2}分後に右側も${p}cmになり、ふたたび深さがふえ始めます。`,`だから${t2}分で、水そう全体の深さ${p}cmまでの水 ${W} × ${Dp} × ${p} = ${W*Dp*p}㎤ が入りました。`,`${W*Dp*p} ÷ ${t2} = 毎分${q}㎤。`]}}
   if(part===1){
    if(!adv)return{...base_,q:head(setup,part,'グラフのアにあてはまる数を答えましょう。'),...choose(g,`${W} × ${Dp} × ${p} ÷ ${q}`,[`(${W} − ${x}) × ${Dp} × ${p} ÷ ${q}`,`${W} × ${Dp} × ${H} ÷ ${q}`,`${x} × ${Dp} × ${p} ÷ ${q} × 2`]),ans:t2,unit:'分',hint:'グラフが横にまっすぐなあいだ、水はどこに入っている？',
     ex:[`グラフが横にまっすぐなあいだ、水はしきりをこえて右側に流れ、右側の深さがふえています。`,`アは、右側も深さ${p}cmになった時。そこまでに入る水は ${W} × ${Dp} × ${p} = ${W*Dp*p}㎤。`,`${W*Dp*p} ÷ ${q} = ${t2}分。（右側だけなら ${(W-x)*Dp*p} ÷ ${q} = ${t2-t1}分で、${t1} + ${t2-t1} = ${t2} としても同じ）`]};
    return{...base_,q:head(setup,part,'しきり板は、水そうの左はしから何cmの所にありますか。'),...choose(g,`${q} × ${t1} ÷ (${Dp} × ${p})`,[`${q} × ${t1} ÷ ${p}`,`${q} × ${t1} ÷ (${W} × ${p})`,`${q} × (${t2} − ${t1}) ÷ (${Dp} × ${p})`]),ans:x,unit:'cm',hint:`はじめの${t1}分で入った水は、左側の部分にたまっている。`,
     ex:[`はじめの${t1}分で入った水は ${q} × ${t1} = ${q*t1}㎤。これが左側の部分に深さ${p}cmでたまっています。`,`左側の底面積は ${q*t1} ÷ ${p} = ${q*t1/p}㎠。`,`奥行きが${Dp}cmなので、横の長さは ${q*t1/p} ÷ ${Dp} = ${x}cm。`]}}
   if(l<4)return{...base_,q:head(setup,part,`水そうがいっぱいになるのは、水を入れ始めてから何分後ですか（グラフのイ）。`),...choose(g,`${W} × ${Dp} × ${H} ÷ ${q}`,[`${W} × ${Dp} × (${H} − ${p}) ÷ ${q}`,`${x} × ${Dp} × ${H} ÷ ${q}`,`${W} × ${Dp} × ${H} ÷ ${q} + ${t2}`]),ans:t3,unit:'分後',hint:'水そう全体の容積 ÷ 1分に入る量。',
    ex:[`水そう全体の容積は ${W} × ${Dp} × ${H} = ${W*Dp*H}㎤。`,`${W*Dp*H} ÷ ${q} = ${t3}分後。`,`（${t2}分後からは全体の深さがふえるので、${t2} + ${W} × ${Dp} × ${H-p} ÷ ${q} = ${t3} としても同じ）`]};
   return{...base_,q:head(setup,part,`${t2}分後から、入れる水の量を毎分${q2}㎤にふやしました。水そうがいっぱいになるのは、水を入れ始めてから何分後ですか。`),...choose(g,`${t2} + ${W} × ${Dp} × (${H} − ${p}) ÷ ${q2}`,[`${W} × ${Dp} × ${H} ÷ ${q2}`,`${t2} + ${W} × ${Dp} × ${H} ÷ ${q2}`,`${t2} + ${W} × ${Dp} × (${H} − ${p}) ÷ ${q}`]),ans:t4,unit:'分後',hint:`${t2}分後には、水そう全体の深さが${p}cmになっている。`,
    ex:[`${t2}分後には、左側も右側も深さ${p}cmです。のこりは深さ ${H} − ${p} = ${H-p}cm 分。`,`のこりの水は ${W} × ${Dp} × ${H-p} = ${W*Dp*(H-p)}㎤ で、毎分${q2}㎤で ${W*Dp*(H-p)} ÷ ${q2} = ${t4-t2}分。`,`${t2} + ${t4-t2} = ${t4}分後。`]}}
  /* ---- 給水と排水 ---- */
  let Bm,H,q,r,t1,d1,t2,d2,t3,fill;
  for(let tr=0;;tr++){if(tr>50000)throw new Error('th4F: 数が見つからない');
   Bm=h.p([1200,1500,1600,2000,2400,2500,3000,4000]);H=h.p([40,50,60]);q=h.p([2,3,4,5,6,8,10,12]);r=h.p([1,2,3,4,5,6,8]);t1=h.i(3,12);const dt=h.i(4,16);fill=l===4?false:l===2?true:h.r()<.5;
   if(r>=q)continue;d1=q*1000*t1/Bm;d2=d1+(q-r)*1000*dt/Bm;t2=t1+dt;
   if(!isInt(d1)||!isInt(d2)||d1<4||d2>H-6||d2-d1<4)continue;
   t3=fill?t2+Bm*(H-d2)/(q*1000):t2+Bm*d2/(r*1000);
   if(!isInt(t3)||t3-t2<3||t3>60)continue;
   if(!spaced([t1,t2,t3],t3*.08)||!spaced(fill?[d1,d2,H]:[d1,d2],(fill?H:d2)*.1))continue;
   break}
  const k=Math.min(220/40,140/H),X0=150,Y0=30+H*k,xs=v=>X0+v*k*1.6,ys=v=>Y0-v*k;
  let fs=`<polyline points="${r1(xs(0))},${r1(ys(H))} ${r1(xs(0))},${r1(Y0)} ${r1(xs(40))},${r1(Y0)} ${r1(xs(40))},${r1(ys(H))}" class="br"/>`;
  fs+=`<path class="br" d="M${r1(xs(0)-50)} ${r1(ys(H)-14)}H${r1(xs(6))}V${r1(ys(H)+6)}"/>`+pg([[xs(6),ys(H)+14],[xs(6)-6,ys(H)+4],[xs(6)+6,ys(H)+4]],'s2')+T(r1(xs(0)-54),r1(ys(H)-8),'給水管','','end');
  fs+=`<path class="br" d="M${r1(xs(40))} ${r1(Y0-8)}H${r1(xs(40)+60)}"/>`+pg([[xs(40)+72,Y0-8],[xs(40)+62,Y0-14],[xs(40)+62,Y0-2]],'s2')+T(r1(xs(40)+80),r1(Y0-2),'排水管','','start')+T(r1(xs(20)),r1(ys(H/2)+6),`底面積 ${Bm}㎠`)+T(r1(xs(40)+10),r1(ys(H*.75)+6),`${H}cm`,'','start');
  const tfig=svg(540,r1(Y0+20),fs);
  const end=fill?[t3,H]:[t3,0];
  const gfig=grf({xm:t3*1.1,ym:H*1.15,xl:'時間（分）',yl:'水の深さ（cm）',xt:[[t1,t1],[t2,t2],[t3,'ア']],yt:[[d1,d1],[d2,d2],...(fill?[[H,H]]:[])],gd:[[t1,d1],[t2,d2],...(fill?[end]:[])],ls:[{p:[[0,0],[t1,d1],[t2,d2],end]}]});
  const setup=`図のような、底面積${Bm}㎠、高さ${H}cmの直方体の水そうに、給水管と排水管がついています。はじめに給水管だけを開いて一定の割合で水を入れ、${t1}分後に排水管も開きました。${t2}分後に${fill?'排水管を閉じ、給水管だけで水を入れ続けました':'給水管を閉じ、排水管だけで水を出し続けました'}。グラフは、水を入れ始めてからの時間と水の深さの関係を表したものです。給水管・排水管を流れる水の量は、それぞれいつも同じです。`;
  const fig=tfig+gfig,base_={fig,showFig:1};
  if(part===0)return{...base_,q:head(setup,part,'給水管からは、毎分何Lの水が入りますか。'),...choose(g,`${Bm} × ${d1} ÷ ${t1} ÷ 1000`,[`${Bm} × ${d1} ÷ ${t1}`,`${Bm} × ${d2} ÷ ${t2} ÷ 1000`,`${Bm} × ${d1} × ${t1} ÷ 1000`]),ans:q,unit:'L',hint:`はじめの${t1}分は給水管だけ。何㎤入った？`,
   ex:[`はじめの${t1}分は給水管だけで、深さが${d1}cmになりました。入った水は ${Bm} × ${d1} = ${Bm*d1}㎤ ＝ ${Bm*d1/1000}L。`,`${Bm*d1/1000} ÷ ${t1} = 毎分${q}L。`,'1L ＝ 1000㎤ に気をつけよう。']};
  if(part===1){const net=q-r;return{...base_,q:head(setup,part,'排水管からは、毎分何Lの水が出ますか。'),...choose(g,`${q} − ${Bm} × (${d2} − ${d1}) ÷ (${t2} − ${t1}) ÷ 1000`,[`${Bm} × (${d2} − ${d1}) ÷ (${t2} − ${t1}) ÷ 1000`,`${q} − ${Bm} × ${d2} ÷ ${t2} ÷ 1000`,`${q} + ${Bm} × (${d2} − ${d1}) ÷ (${t2} − ${t1}) ÷ 1000`]),ans:r,unit:'L',hint:'両方開いているあいだは、1分に「入れる量 − 出す量」だけふえる。',
   ex:[`${t1}分後から${t2}分後までは両方開いています。${t2-t1}分で深さが ${d2} − ${d1} = ${d2-d1}cm ふえたので、ふえた水は ${Bm} × ${d2-d1} = ${Bm*(d2-d1)}㎤ ＝ ${Bm*(d2-d1)/1000}L。`,`1分に ${Bm*(d2-d1)/1000} ÷ ${t2-t1} = ${net}L ずつふえています。これは「入れる量 − 出す量」。`,`出す量は ${q} − ${net} = 毎分${r}L。`]}}
  if(fill)return{...base_,q:head(setup,part,'グラフのアにあてはまる数を答えましょう。（水そうがいっぱいになる時間です）'),...choose(g,`${t2} + ${Bm} × (${H} − ${d2}) ÷ 1000 ÷ ${q}`,[`${t2} + ${Bm} × (${H} − ${d2}) ÷ 1000 ÷ ${q-r}`,`${Bm} × ${H} ÷ 1000 ÷ ${q}`,`${t2} + ${Bm} × ${H} ÷ 1000 ÷ ${q}`]),ans:t3,unit:'分',hint:`${t2}分後からは給水管だけ。のこりは何L？`,
   ex:[`${t2}分後の深さは${d2}cm。のこりは ${H} − ${d2} = ${H-d2}cm 分で、${Bm} × ${H-d2} = ${Bm*(H-d2)}㎤ ＝ ${Bm*(H-d2)/1000}L。`,`給水管だけなので毎分${q}L。${Bm*(H-d2)/1000} ÷ ${q} = ${t3-t2}分。`,`${t2} + ${t3-t2} = ${t3}分。`]};
  return{...base_,q:head(setup,part,'グラフのアにあてはまる数を答えましょう。（水そうが空になる時間です）'),...choose(g,`${t2} + ${Bm} × ${d2} ÷ 1000 ÷ ${r}`,[`${t2} + ${Bm} × ${d2} ÷ 1000 ÷ ${q}`,`${Bm} × ${d2} ÷ 1000 ÷ ${r}`,`${t2} + ${Bm} × ${d2} ÷ 1000 ÷ ${q-r}`]),ans:t3,unit:'分',hint:`${t2}分後からは排水管だけ。そのとき水は何L？`,
   ex:[`${t2}分後の水は ${Bm} × ${d2} = ${Bm*d2}㎤ ＝ ${Bm*d2/1000}L。`,`排水管だけで毎分${r}L出るので、${Bm*d2/1000} ÷ ${r} = ${t3-t2}分で空になります。`,`${t2} + ${t3-t2} = ${t3}分。（毎分${r}Lは（2）で求めた量）`]}}},

/* ================= th5 2人の往復とダイヤグラム ================= */
{id:'th5',u:'taimon',g:'J',short:'往復ダイヤ',name:'大問：2人の往復とダイヤグラム',pre:['u2'],motto:'ダイヤグラムの交わる点が「出会い」。かたむきが同じ向きなら追いこし',
 lib:['<b>ダイヤグラム</b>は、横が時間、たてが場所（A地点からの道のり）のグラフです。線が上に向かえばBへ、下に向かえばAへ進んでいます。横にまっすぐな所は休けいです。',
  '2本の線が<b>交わる点</b>で、2人は同じ時間に同じ場所にいます。線が「X」の形に交われば出会い（向かい合う）、同じ向きにかたむいて交われば追いこしです。',
  '交わる時間は、その区間が始まった時の2人の間の道のり ÷ 1分でちぢまる道のり（向かい合えば速さの和、同じ向きなら速さの差）。',
  'はじめから同時に出て向かい合う2人は、2人あわせて「AB間」進むと1回目に出会い、「AB間の3つ分」進むと2回目に出会います（どちらも休まず、とちゅうで向きを変えたあとなら）。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const[A,B]=h.sh(KIDS).slice(0,2).map(x=>x+'さん'),bike=h.r()<.35;
  let D,p,q,k,rest,mode,Pp,Qp,M,tP,tQ,xm;
  for(let tr=0;;tr++){if(tr>50000)throw new Error('th5: 数が見つからない');
   p=bike?h.p([150,160,180,200,240]):h.p([60,70,75,80,90,100,120]);D=p*h.i(6,30);q=h.p([45,50,60,70,75,80,90]);if(D<1000||D>3600||D%100)continue;k=l===4?h.i(2,6):0;rest=l>=3&&h.r()<.6?h.i(2,6):0;mode=h.r()<.6?0:1;
   if(q>=p)continue;tP=D/p;tQ=D/q;if(!isInt(tP)||!isInt(tQ)||tP<4)continue;
   Pp=[[0,0],[tP,D],...(rest?[[tP+rest,D]]:[]),[2*tP+rest,0]];Qp=[[k,D],[k+tQ,0],[k+2*tQ,D]];
   M=meets(Pp,Qp).filter(m=>m.t>1e-9);
   if(M.length<2)continue;if(!M.slice(0,2).every(m=>isInt(m.t)&&isInt(m.x)&&m.x>0&&m.x<D))continue;
   if(M[1].t-M[0].t<2)continue;
   xm=Math.max(2*tP+rest,k+2*tQ)*1.06;if(xm>70)continue;
   const xs=[mode===0?tP:k+tQ,...(k?[k]:[]),...(rest&&mode===0?[tP+rest]:[])];if(!spaced(xs,xm*.08))continue;
   break}
  const m1=M[0],m2=M[1],same2=m2.vp*m2.vq>0;
  const fig=grf({xm,ym:D*1.15,xl:'時間（分）',yl:'A地点からの道のり（m）',xt:[...(mode===0?[[tP,tP]]:[[k+tQ,k+tQ]]),...(k?[[k,k]]:[]),...(rest&&mode===0?[[tP+rest,tP+rest]]:[])],yt:[[D,D]],
   gd:mode===0?[[tP,D],...(rest?[[tP+rest,D]]:[])]:[...(k?[[k,D]]:[])],ls:[{p:Pp,c:'br'},{p:Qp,c:'hg'}],tx:[[tP+rest/2,D,A.replace('さん',''),0,-10],[k+2*tQ,D,B.replace('さん',''),0,-10]]});
  const setup=`A地点とB地点は${D}mはなれています。${A}はA地点を出発して${bike?'自転車に乗って、':''}${mode===0?'一定の速さで':`分速${p}mで`}B地点へ行き、${rest?`B地点で${rest}分休んでから`:'すぐに'}同じ速さでA地点へもどりました。${B}は${k?`${A}が出発してから${k}分後に`:`${A}と同時に`}B地点を出発して${mode===1?'一定の速さで':`分速${q}mで`}A地点へ行き、すぐに同じ速さでB地点へもどりました。グラフは、${A}が出発してからの時間と、2人のA地点からの道のりの関係を表したものです（太い線が${A}、点線が${B}）。`;
  const base_={fig,showFig:1};
  if(part===0){
   if(mode===0)return{...base_,q:head(setup,part,`${A}の速さは分速何mですか。`),...ops(g,D,tP,'/'),ans:p,unit:'m',hint:`${A}がB地点に着いた時間をグラフで読もう。`,
    ex:[`グラフから、${A}は${tP}分でB地点（${D}m）に着いています。`,`${D} ÷ ${tP} = 分速${p}m。`]};
   return{...base_,q:head(setup,part,`${B}の速さは分速何mですか。`),...(k?choose(g,`${D} ÷ (${k+tQ} − ${k})`,[`${D} ÷ ${k+tQ}`,`${D} ÷ ${k}`,`${D} ÷ (${k+tQ} + ${k})`]):ops(g,D,tQ,'/')),ans:q,unit:'m',hint:`${B}がA地点に着いた時間をグラフで読もう。`,
    ex:[`グラフから、${B}は${k?`${k}分後にB地点を出て、`:''}${k+tQ}分後にA地点に着いています。`,`かかった時間は${tQ}分なので、${D} ÷ ${tQ} = 分速${q}m。`]}}
  if(part===1){const ex=meetEx(Pp,Qp,m1,A,B,'A地点',l>=2);
   if(l===1)return{...base_,q:head(setup,part,`2人がはじめて出会うのは、${A}が出発してから何分後ですか。`),...choose(g,`${D} ÷ (${p} + ${q})`,[`${D} ÷ (${p} − ${q})`,`${D} ÷ ${p} + ${D} ÷ ${q}`,`(${p} + ${q}) ÷ ${D}`]),ans:m1.t,unit:'分後',hint:'向かい合って進むと、間は1分に速さの和ずつちぢまる。',ex};
   return{...base_,q:head(setup,part,`2人がはじめて出会うのは、${A}が出発してから何分後ですか。また、それはA地点から何mの所ですか。`),fields:[{u:'分後',a:m1.t},{u:'m（A地点から）',a:m1.x}],hint:'向かい合って進むと、間は1分に速さの和ずつちぢまる。',ex}}
  const ex=meetEx(Pp,Qp,m2,A,B,'A地点',l>=3);
  const kind=same2?`${A}が${B}に追いつく（追いこす）`:'2人が2回目に出会う';
  const sub=same2?`2人が2回目に同じ場所にいる時、${A}が${B}に追いつきます。それは${A}が出発してから何分後ですか。`:`2人が2回目に出会うのは、${A}が出発してから何分後ですか。`;
  if(l<=2)return{...base_,q:head(setup,part,sub),ans:m2.t,unit:'分後',hint:`グラフで2本の線が2回目に交わる所。${same2?'同じ向きなら速さの差':'向かい合うなら速さの和'}。`,ex:[`グラフで、2本の線が2回目に交わる所を考えます。${same2?'2本とも同じ向きにかたむいているので、追いこしです。':'線が「X」の形に交わるので、向かい合って出会います。'}`,...ex].slice(0,4)};
  return{...base_,q:head(setup,part,sub+'また、それはA地点から何mの所ですか。'),fields:[{u:'分後',a:m2.t},{u:'m（A地点から）',a:m2.x}],hint:`グラフで2本の線が2回目に交わる所。その区間の始まりで、2人はどこにいる？`,ex:[`グラフで2本の線が2回目に交わる所が、${kind}所です。`,...ex].slice(0,5)}}}
);
})();
