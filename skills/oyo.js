/* 単元：入試の応用（立体の切断・推理と条件整理・約束記号）（担当：skills/oyo.js） */
(function(){'use strict';
const R1=v=>Math.round(v*10)/10;
const MARU='①②③④⑤⑥⑦⑧⑨⑩';

/* =====================================================================
   立体の切断
   頂点：上の面 ABCD、下の面 EFGH（A の真下が E）。x＝横、y＝高さ、z＝おくゆき。
   ===================================================================== */
const VN='ABCDEFGH';
const VC=[[0,1,0],[1,1,0],[1,1,1],[0,1,1],[0,0,0],[1,0,0],[1,0,1],[0,0,1]];
const EDG=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.sqrt(dot(a,a));
const vtx=(dim,i)=>VC[i].map((c,k)=>c*dim[k]);
const same=(p,q)=>len(sub(p,q))<1e-6;
/* 点がどこにあるか：{v:頂点番号} か {e:[a,b],t:aからの長さ,L:辺の長さ} */
const where=(dim,p)=>{for(let i=0;i<8;i++)if(same(p,vtx(dim,i)))return{v:i};
  for(const[a,b]of EDG){const A=vtx(dim,a),B=vtx(dim,b),AB=sub(B,A),AP=sub(p,A),L=len(AB);
    if(len(cross(AB,AP))<1e-6*L&&dot(AB,AP)>0&&dot(AB,AP)<L*L)return{e:[a,b],t:dot(AB,AP)/L,L}}
  return null};
/* 2点が同じ面の上にあるか */
const sameFace=(dim,p,q)=>[0,1,2].some(k=>(Math.abs(p[k])<1e-9&&Math.abs(q[k])<1e-9)||(Math.abs(p[k]-dim[k])<1e-9&&Math.abs(q[k]-dim[k])<1e-9));
/* 3点を通る平面の切り口（順にならべた頂点）。面と同じ平面・一直線なら null */
function section(dim,p1,p2,p3){
  if(sameFace(dim,p1,p2)&&sameFace(dim,p2,p3)&&sameFace(dim,p1,p3)&&[0,1,2].some(k=>[p1,p2,p3].every(p=>Math.abs(p[k])<1e-9)||[p1,p2,p3].every(p=>Math.abs(p[k]-dim[k])<1e-9)))return null;
  const n=cross(sub(p2,p1),sub(p3,p1));if(len(n)<1e-9)return null;const d=dot(n,p1);
  const V=VC.map((c,i)=>vtx(dim,i)),f=V.map(v=>dot(n,v)-d),eps=1e-9*len(n)*Math.max(...dim);
  const pts=[],add=p=>{if(!pts.some(q=>same(p,q)))pts.push(p)};
  V.forEach((v,i)=>{if(Math.abs(f[i])<eps)add(v)});
  for(const[a,b]of EDG){if(Math.abs(f[a])<eps||Math.abs(f[b])<eps)continue;
    if(f[a]*f[b]<0){const t=f[a]/(f[a]-f[b]);add(V[a].map((v,i)=>v+(V[b][i]-v)*t))}}
  if(pts.length<3)return null;
  const c=pts.reduce((s,p)=>s.map((v,i)=>v+p[i]/pts.length),[0,0,0]),e1=sub(pts[0],c),e2=cross(n,e1),ang=p=>Math.atan2(dot(sub(p,c),e2),dot(sub(p,c),e1));
  pts.sort((p,q)=>ang(p)-ang(q));
  return pts}
/* 切り口の形の名前 */
function shapeName(P){const n=P.length,S=P.map((p,i)=>sub(P[(i+1)%n],p)),L=S.map(len),eq=(a,b)=>Math.abs(a-b)<1e-6;
  const par=(u,v)=>len(cross(u,v))<1e-6*len(u)*len(v);
  if(n===3){const e=[eq(L[0],L[1]),eq(L[1],L[2]),eq(L[2],L[0])].filter(Boolean).length;return e===3?'正三角形':e?'二等辺三角形':'三角形'}
  if(n===4){const p1=par(S[0],S[2]),p2=par(S[1],S[3]),rt=Math.abs(dot(S[0],S[1]))<1e-6*L[0]*L[1],all=L.every(x=>eq(x,L[0]));
    if(p1&&p2)return rt?(all?'正方形':'長方形'):(all?'ひし形':'平行四辺形');return p1||p2?'台形':'四角形'}
  if(n===5)return'五角形';
  const ds=S.map((s,i)=>dot(s,S[(i+1)%n]));
  return L.every(x=>eq(x,L[0]))&&ds.every(x=>Math.abs(x-ds[0])<1e-6)?'正六角形':'六角形'}
const SUPER={正三角形:['二等辺三角形','三角形'],二等辺三角形:['三角形'],正方形:['長方形','ひし形','平行四辺形','台形','四角形'],長方形:['平行四辺形','台形','四角形'],
  ひし形:['平行四辺形','台形','四角形'],平行四辺形:['台形','四角形'],台形:['四角形'],正六角形:['六角形']};
const SHAPES=['正三角形','二等辺三角形','正方形','長方形','ひし形','平行四辺形','台形','五角形','六角形','正六角形'];
const shapeOpts=(g,a)=>{const w=g.sh(SHAPES.filter(s=>s!==a&&!(SUPER[a]||[]).includes(s))).slice(0,3);const o=g.sh([a,...w]);return{opts:o,a:o.indexOf(a)}};
const ZX=.5,ZY=.36;
/* 直方体の見取図。o.pts=[[座標,名前]]（名前''は点だけ）、o.poly＝切り口、o.lab＝辺の長さを書く */
function boxSvg(dim,o={}){const m=Math.max(...dim),u=dim.map(v=>Math.max(v,m*.5)/m*170);
  const Wd=u[0]+u[2]*ZX,Hd=u[1]+u[2]*ZY,ox=(540-Wd)/2,oy=30+Hd;
  const P=p=>[R1(ox+p[0]/dim[0]*u[0]+p[2]/dim[2]*u[2]*ZX),R1(oy-p[1]/dim[1]*u[1]-p[2]/dim[2]*u[2]*ZY)];
  const V=VC.map((c,i)=>P(vtx(dim,i))),C=P(dim.map(v=>v/2));
  const off=(q,r)=>{const dx=q[0]-C[0],dy=q[1]-C[1],d=Math.hypot(dx,dy)||1;return[R1(q[0]+dx/d*r),R1(q[1]+dy/d*r+6)]};
  let s='';
  if(o.poly)s+=`<polygon points="${o.poly.map(p=>P(p).join(',')).join(' ')}" class="s2"/>`;
  for(const[a,b]of EDG)s+=`<line x1="${V[a][0]}" y1="${V[a][1]}" x2="${V[b][0]}" y2="${V[b][1]}" class="${a===7||b===7?'tk':'ln'}"/>`;
  V.forEach((q,i)=>{const t=off(q,16);s+=T(t[0],t[1],VN[i])});
  for(const[p,nm]of o.pts||[]){const q=P(p);s+=`<circle cx="${q[0]}" cy="${q[1]}" r="4.5" class="ln"/>`;if(nm){const t=off(q,17);s+=T(t[0],t[1],nm)}}
  if(o.lab){const[a,b,c]=o.lab;
    s+=T(R1((V[4][0]+V[5][0])/2),R1(V[4][1]+42),a)+T(R1(V[4][0]-36),R1((V[0][1]+V[4][1])/2+6),b,'','end')+T(R1((V[5][0]+V[6][0])/2+24),R1((V[5][1]+V[6][1])/2+24),c,'','start')}
  return svg(540,R1(oy+(o.lab?54:30)),s)}
const pdesc=(dim,p,nm)=>{const w=where(dim,p);if(w.v!==undefined)return`頂点${VN[w.v]}`;
  const[a,b]=w.e,en=VN[a]+VN[b];
  return Math.abs(w.t*2-w.L)<1e-6?`辺${en}の真ん中の点${nm}`:`辺${en}上の点${nm}（${VN[a]}${nm}＝${fmt(w.t)}cm）`};
const segDesc=(a,b)=>{const d=sub(b,a).map(v=>Math.abs(v)).filter(v=>v>1e-9).map(v=>fmt(v));
  return d.length===1?`${d[0]}cm`:`${d[0]}cmと${d[1]}cmの直角三角形のななめの辺`};
/* 切り口の頂点に名前をつける（あたえた点はその名前、ほかは頂点の文字か S,T,U…） */
function nameSec(dim,sec,given){const extra='STUVW';let k=0;
  return sec.map(p=>{const gv=given.find(x=>same(x[0],p));if(gv)return{p,n:gv[1],given:1};
    const w=where(dim,p);if(w.v!==undefined)return{p,n:VN[w.v]};return{p,n:extra[k++]}})}
/* 直方体の頂点 v の3本の辺の方向（x,y,z の順）にある となりの頂点 */
const nbr=v=>[0,1,2].map(k=>VC.findIndex(c=>c.every((x,j)=>j===k?x!==VC[v][j]:x===VC[v][j])));
const boxName=dim=>dim[0]===dim[1]&&dim[1]===dim[2]?`1辺が${dim[0]}cmの立方体ABCD-EFGH`:`横${dim[0]}cm、高さ${dim[1]}cm、おくゆき${dim[2]}cmの直方体ABCD-EFGH`;
const boxLab=dim=>[dim[0]+'cm',dim[1]+'cm',dim[2]+'cm'];

/* 立方体の切り口の形の問題（頂点・辺の真ん中から3点）。kind: 'easy'（3〜4角形）/'hard'（5〜6角形） */
function shapeQ(g,kind){
  const s=g.p([4,6,8,10,12]),dim=[s,s,s],h=s/2,cand=[];
  for(let x=0;x<=2;x++)for(let y=0;y<=2;y++)for(let z=0;z<=2;z++){const c=[x,y,z].filter(v=>v===1).length;if(c<=1)cand.push([x*h,y*h,z*h])}
  for(let tr=0;tr<400;tr++){
    const pick=g.sh(cand).slice(0,3);
    if(kind==='hard'&&pick.every(p=>where(dim,p).v!==undefined))continue;
    const sec=section(dim,...pick);if(!sec)continue;
    if(!pick.every(p=>sec.some(q=>same(p,q))))continue;
    const n=sec.length;if(kind==='easy'?n>4:n<5)continue;
    const nm='PQR';let j=0;const given=pick.map(p=>[p,where(dim,p).v!==undefined?VN[where(dim,p).v]:nm[j++]]);
    const shp=shapeName(sec);if(shp==='長方形'&&g.r()<.45)continue;const nsec=nameSec(dim,sec,given),pk=shapeOpts(g,shp);
    const descs=given.map(([p,n])=>pdesc(dim,p,n));
    const extras=nsec.filter(x=>!x.given&&where(dim,x.p).v===undefined).map(x=>pdesc(dim,x.p,x.n));
    const exVs=nsec.filter(x=>!x.given&&where(dim,x.p).v!==undefined).map(x=>'頂点'+x.n);
    const route=nsec.map(x=>x.n).join('→');
    const sides=nsec.map((x,i)=>{const y=nsec[(i+1)%n];return`${x.n}${y.n}は ${segDesc(x.p,y.p)}`});
    const reason={正三角形:'3本の辺の長さがみんな等しい → 正三角形',二等辺三角形:'2本の辺の長さが等しい → 二等辺三角形',三角形:'3本の辺の長さがみんなちがう → ふつうの三角形',
      正方形:'4本の辺の長さが等しく、角が直角 → 正方形',長方形:'向かい合う辺が平行で、角が直角（となりの辺の長さはちがう） → 長方形',ひし形:'4本の辺の長さが等しいが、角は直角ではない → ひし形',
      平行四辺形:'向かい合う2組の辺が平行（となりの辺の長さはちがう） → 平行四辺形',台形:'向かい合う面の上の1組の辺だけが平行 → 台形',
      五角形:'頂点が5つ → 五角形',六角形:'頂点が6つ → 六角形',正六角形:'頂点が6つで、6本の辺の長さがみんな等しい（どれも同じ直角三角形のななめの辺） → 正六角形'}[shp];
    const far=given.flatMap((a,i)=>given.slice(i+1).filter(b=>!sameFace(dim,a[0],b[0])).map(b=>a[1]+'と'+b[1]))[0];
    const ex=[kind==='easy'?'きまり：① 同じ面の上にある2つの点は、そのまま直線で結ぶ。② 向かい合う面にできる切り口の線は、平行になる。'
      :'きまり：① 同じ面の上の2点を結ぶ。② 向かい合う面には、平行な線をひく。③ それでも足りないときは、切り口の線と辺をのばして、交わる点を見つける。',
      `切り口は ${route} を結んだ形になる${extras.length||exVs.length?'（'+[...exVs.map(v=>v+'も通る'),...extras.map(e=>e.replace(/^辺/,'辺')+'も通る')].join('、')+'）':''}。`,
      n<=4?`辺の長さ：${sides.join('、')}。${reason}。`:`${reason}。`,
      far?`まちがえやすい：${far}は同じ面の上にないので、そのまま直線で結んではいけない。`:'切り口の線は、かならず立方体の面の上にひかれる。'];
    return{q:`${boxName(dim)}を、${descs.join('、')}の3つの点を通る平面で切ります。切り口はどんな形になりますか。`,
      pick:pk,fig:boxSvg(dim,{pts:given.map(([p,n])=>[p,where(dim,p).v!==undefined?'':n])}),showFig:1,ex,hint:'同じ面の上にある2点を結び、向かい合う面には平行な線をひこう。'}
  }
  return shapeQ(g,kind)}

/* 角を三角すいに切り取る：頂点 v、x・y・z の方向に a[0],a[1],a[2] cm の点 */
function cornerPts(dim,v,a){const nb=nbr(v),V=vtx(dim,v);
  return nb.map((w,k)=>{const W=vtx(dim,w),p=V.map((x,j)=>x+(W[j]-x)*a[k]/dim[k]);return{p,w,full:a[k]===dim[k]}})}
const eName=(v,w)=>{const e=EDG.find(e=>e.includes(v)&&e.includes(w));return VN[e[0]]+VN[e[1]]};
const cornerTxt=(v,cp,nms,a)=>cp.map((c,k)=>c.full?`頂点${VN[c.w]}`:`辺${eName(v,c.w)}上の点${nms[k]}（${VN[v]}${nms[k]}＝${a[k]}cm）`).join('、');
const cornerNm=(v,cp,nms)=>cp.map((c,k)=>c.full?VN[c.w]:nms[k]);
/* 割り切れるように角の長さを選ぶ（積が3の倍数） */
const pickCorner=(g,dim,full,lt)=>{for(let t=0;t<200;t++){const a=dim.map(d=>full&&g.r()<.3?d:g.i(lt?2:1,lt?Math.max(2,Math.floor(d/2)):d));if(a[0]*a[1]*a[2]%3===0&&!(a.every((x,k)=>x===dim[k])&&!full))return a}return dim.map(d=>d===3?3:Math.min(d,3))};
const randDim=(g,cube)=>cube?(s=>[s,s,s])(g.p([6,9,12,6,8,10])):[g.i(5,12),g.i(4,10),g.i(4,10)];

/* 4本のたての辺 AE,BF,CG,DH を切る：上からの長さ a,b,c,d（a+c＝b+d） */
function fourCut(g,dim){const H=dim[1];for(let t=0;t<200;t++){const a=g.i(1,H-1),b=g.i(1,H-1),c=g.i(1,H-1),d=a+c-b;if(d>=1&&d<=H-1&&!(a===b&&b===c))return[a,b,c,d]}return[1,2,3,2]}
const vertPts=(dim,t)=>[0,1,2,3].map(i=>{const V=vtx(dim,i);return[V[0],dim[1]-t[i],V[2]]});

/* =====================================================================
   推理・条件整理
   ===================================================================== */
const perms=a=>a.length<=1?[a.slice()]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
const PPL=['A','B','C','D','E'];
const RACE=[{ev:'かけっこ'},{ev:'水泳の50m自由形のレース'},{ev:'計算テスト'},{ev:'なわとび大会'},{ev:'マラソン大会'}];
/* 順位の条件。o[x]＝xの順位（0始まり） */
function rankFacts(names,o,n,lvl){const F=[];const W=x=>x+'さん';
  for(const x of names){F.push({t:'fix',s:`${W(x)}は${o[x]+1}位でした。`,f:q=>q[x]===o[x],who:[x]});
    for(let k=0;k<n;k++)if(k!==o[x]&&lvl>=2)F.push({t:'not',s:`${W(x)}は${k+1}位ではありませんでした。`,f:q=>q[x]!==k,who:[x]})}
  for(const x of names)for(const y of names)if(x!==y){
    if(o[x]<o[y])F.push({t:'bef',s:`${W(x)}は${W(y)}より順位が上でした。`,f:q=>q[x]<q[y],who:[x,y]});
    if(o[x]===o[y]+1)F.push({t:'adj',s:`${W(x)}は${W(y)}のすぐ下の順位でした。`,f:q=>q[x]===q[y]+1,who:[x,y]});
    if(lvl>=2&&x<y&&Math.abs(o[x]-o[y])>=2)F.push({t:'gap',s:`${W(x)}と${W(y)}の間には${Math.abs(o[x]-o[y])-1}人いました。`,f:q=>Math.abs(q[x]-q[y])===Math.abs(o[x]-o[y]),who:[x,y]})}
  return F}
function rankQ(g,n,lvl){
  for(let tr=0;tr<100;tr++){
    const names=PPL.slice(0,n),ord=g.sh(names),o={};ord.forEach((x,i)=>o[x]=i);
    const all=perms(names).map(p=>{const q={};p.forEach((x,i)=>q[x]=i);return q});
    let F=g.sh(rankFacts(names,o,n,lvl));
    const fixMax=lvl>=3?0:1;let nFix=0;
    const use=[];let S=all;
    for(const f of F){if(S.length===1)break;if(f.t==='fix'&&nFix>=fixMax)continue;const S2=S.filter(f.f);if(S2.length<S.length){use.push(f);S=S2;if(f.t==='fix')nFix++}}
    if(S.length!==1)continue;
    /* いらない条件をはずす */
    for(let i=use.length-1;i>=0;i--){const u2=use.filter((_,j)=>j!==i);if(all.filter(q=>u2.every(f=>f.f(q))).length===1)use.splice(i,1)}
    if(use.length<2||use.length>(n+1))continue;
    const fixed=new Set(use.filter(f=>f.t==='fix').flatMap(f=>f.who));
    const askable=names.filter(x=>!fixed.has(x));if(!askable.length)continue;
    const ans=g.p(askable),k=o[ans];
    const R=g.p(RACE);
    /* 解説：決まりやすい条件から順に使う */
    const pri={fix:0,adj:1,gap:2,not:3,bef:4};
    const shown=use.slice();const solveOrd=shown.map((f,i)=>[f,i]).sort((a,b)=>pri[a[0].t]-pri[b[0].t]);
    let cur=all,dom=Object.fromEntries(names.map(x=>[x,new Set(names.map((_,i)=>i))]));const steps=[];
    for(const[f,i]of solveOrd){cur=cur.filter(f.f);const nd=Object.fromEntries(names.map(x=>[x,new Set(cur.map(q=>q[x]))]));
      const newly=names.filter(x=>nd[x].size===1&&dom[x].size>1).map(x=>`${x}は${[...nd[x]][0]+1}位`);
      const shr=f.who.filter(x=>nd[x].size>1&&nd[x].size<dom[x].size).map(x=>`${x}は${[...nd[x]].sort().map(v=>v+1).join('か')}位`);
      steps.push(`${MARU[i]}から → ${newly.length?newly.join('、')+'に決まる':shr.length?shr.join('、'):'まだ決まらない'}`);dom=nd}
    const res=ord.map((x,i)=>`${i+1}位 ${x}`).join('、');
    return{q:`A${n>=4?'〜'+names[n-1]:'・B・C'}の${n}人で${R.ev}をしました。順位について、次のことが分かっています（同じ順位の人はいません）。<br>${shown.map((f,i)=>MARU[i]+' '+f.s).join('<br>')}<br>${k+1}位はだれですか。`,
      pick:{opts:names.map(x=>x+'さん'),a:names.indexOf(ans)},
      ex:['考え方：「□位でした」「すぐ下」「間に□人」のように、場所がしぼれる条件から使い、表に書きこんでいく。',steps.join('。')+'。',`順位は ${res}。${k+1}位は${ans}さん。`,'たしかめ：この順位で、①〜'+MARU[shown.length-1]+'の条件がぜんぶ正しいか読み直そう。'],
      hint:'「□位」「すぐ下」の条件から順に、表に入れてみよう。'}}
  return rankQ(g,3,1)}

/* ある整数を当てる */
function numClues(x,lo,hi,g,lvl){const C=[];const ds=String(x).split('').map(Number),sum=ds.reduce((a,b)=>a+b,0);
  for(const k of[3,4,5,6,7,8,9]){const r=x%k;C.push({s:r?`${k}でわると${r}あまる。`:`${k}でわりきれる。`,f:y=>y%k===r})}
  C.push({s:`各位の数をたすと${sum}になる。`,f:y=>String(y).split('').map(Number).reduce((a,b)=>a+b,0)===sum});
  C.push({s:x%2?'奇数である。':'偶数である。',f:y=>y%2===x%2});
  const b1=g.i(lo,x-1),b2=g.i(x+1,hi);if(b1>lo)C.push({s:`${b1}より大きい。`,f:y=>y>b1});if(b2<hi)C.push({s:`${b2}より小さい。`,f:y=>y<b2});
  if(lo>=10&&hi<100&&ds[0]!==ds[1])C.push({s:`十の位の数は、一の位の数より${ds[0]>ds[1]?'大きい':'小さい'}。`,f:y=>{const t=Math.floor(y/10),o=y%10;return ds[0]>ds[1]?t>o:t<o}});
  if(lvl>=2)C.push({s:`一の位の数は${ds[ds.length-1]}である。`,f:y=>y%10===x%10});
  return C}
function guessQ(g,lo,hi,minC,lvl){
  for(let tr=0;tr<200;tr++){const x=g.i(lo,hi);const all=[];for(let y=lo;y<=hi;y++)all.push(y);
    const C=g.sh(numClues(x,lo,hi,g,lvl));let S=all;const use=[];
    for(const c of C){if(S.length===1)break;const S2=S.filter(c.f);if(S2.length<S.length&&S2.length>=1){use.push(c);S=S2}}
    if(S.length!==1)continue;
    for(let i=use.length-1;i>=0;i--){const u2=use.filter((_,j)=>j!==i);if(all.filter(y=>u2.every(c=>c.f(y))).length===1)use.splice(i,1)}
    if(use.length<minC||use.length>4)continue;
    /* 最初の条件で候補が多くなりすぎないように、しぼりやすい順にならべる */
    const ordd=use.slice().sort((a,b)=>all.filter(a.f).length-all.filter(b.f).length);
    let cur=all;const steps=[];
    ordd.forEach((c,i)=>{cur=cur.filter(c.f);const L=cur.length<=8?cur.join('、'):cur.slice(0,5).join('、')+'、…';steps.push(`${MARU[i]}「${c.s.replace(/。$/,'')}」${i?'も合わせる':''} → ${L}${cur.length>1?`（${cur.length}こ）`:''}`)});
    const rng=lo===10&&hi===99?'ある2けたの整数':lo===100?'ある3けたの整数':`${lo}から${hi}までの整数のうちの、ある数`;
    return{q:`${rng}について、次のことが分かっています。<br>${ordd.map((c,i)=>MARU[i]+' '+c.s).join('<br>')}<br>この整数はいくつですか。`,ans:x,unit:'',
      ex:['考え方：数が少なくなる条件から使って、当てはまる数を書き出していく。',...(steps.length>2?[steps.slice(0,-1).join('。')+'。',steps[steps.length-1]+'。']:[steps.join('。')+'。']),`たしかめ：${x}は①〜${MARU[ordd.length-1]}の条件にすべて合っている。`],
      hint:'当てはまる数を、小さい順に書き出してみよう。'}}
  return guessQ(g,lo,hi,2,lvl)}

/* うそつき */
const LIE_EV=[{ev:'花びんをわった',who:'花びんをわったの'},{ev:'クッキーをつまみ食いした',who:'つまみ食いをしたの'},{ev:'先生のつくえに花をかざった',who:'花をかざったの'},{ev:'くじで1等を当てた',who:'1等を当てたの'},{ev:'黒板にらくがきをした',who:'らくがきをしたの'}];
function liarQ(g,n,mode){
  const names=PPL.slice(0,n),E=g.p(LIE_EV);
  for(let tr=0;tr<500;tr++){
    const st=names.map(sp=>{const o=names.filter(x=>x!==sp),X=g.p(o),Y=g.p(o.filter(y=>y!==X)),r=g.i(0,mode==='one-true'?5:4);
      if(r===0)return{s:`${X}さんが${E.ev}よ。`,f:c=>c===X,sp};
      if(r===1)return{s:`${X}さんは${E.ev.replace(/た$/,'て')}いないよ。`,f:c=>c!==X,sp};
      if(r===2)return{s:`わたしは${E.ev.replace(/た$/,'て')}いないよ。`,f:c=>c!==sp,sp};
      if(r===3)return{s:`${X}さんか${Y}さんのどちらかが${E.ev}よ。`,f:c=>c===X||c===Y,sp};
      if(r===4)return{s:`${X}さんではないし、わたしでもないよ。`,f:c=>c!==X&&c!==sp,sp};
      return{s:`わたしが${E.ev}よ。`,f:c=>c===sp,sp}});
    const cnt=c=>st.filter(s=>!s.f(c)).length,target=mode==='one-true'?n-1:1;
    const ok=names.filter(c=>cnt(c)===target);if(ok.length!==1)continue;
    if(new Set(st.map(s=>s.s)).size<n)continue;
    const c=ok[0],liars=st.filter(s=>!s.f(c)).map(s=>s.sp),truth=st.filter(s=>s.f(c)).map(s=>s.sp);
    const askLiar=mode!=='one-true'&&g.r()<.35,askTrue=mode==='one-true'&&g.r()<.35;
    const head=mode==='one-true'?`${n}人のうち、本当のことを言っているのは1人だけで、ほかの${n-1}人はうそをついています。`:`${n}人のうち、1人だけがうそをついています。`;
    const ques=askLiar?'うそをついているのはだれですか。':askTrue?'本当のことを言っているのはだれですか。':`${E.who}はだれですか。`;
    const ansN=askLiar?liars[0]:askTrue?truth[0]:c;
    const tbl=names.map(x=>{const L=st.filter(s=>!s.f(x)).map(s=>s.sp);return`${x}さんだとすると うそは${L.length?L.join('・')+'の'+L.length+'人':'0人'}${L.length===target?'（○）':''}`});
    return{q:`${names.map(x=>x+'さん').join('・')}の${n}人のうち、1人が${E.ev}ことが分かっています。${n}人はこう言いました。<br>${st.map(s=>`${s.sp}「${s.s}」`).join('<br>')}<br>${head}${ques}`,
      pick:{opts:names.map(x=>x+'さん'),a:names.indexOf(ansN)},
      ex:[`考え方：1人ずつ「この人が${E.ev}」と決めてみて、そのとき うそをついている人が${target}人になるかを調べる。`,tbl.join('。')+'。',
        `うそが${target}人になるのは${c}さんのときだけ。だから${E.who}は${c}さん。${mode==='one-true'?`本当のことを言っているのは${truth[0]}さん`:`うそをついているのは${liars[0]}さん`}。`],
      hint:'「Aさんがやった」と決めて、それぞれの言ったことが本当かうそかを調べよう。'}}
  return liarQ(g,3,'one-lie')}

/* じゃんけんで階段 */
function jankenQ(g,tie){
  for(let tr=0;tr<200;tr++){
    const a=g.i(2,5),b=g.i(1,3);if(a===b||(tie&&a<b))continue;const n=g.i(10,25),t=tie?g.i(1,Math.floor(n/3)):0,w=g.i(1,n-t-1),l=n-t-w;if(tie&&w===l)continue;
    const x=a*w-b*l,y=a*l-b*w;if(tie&&(x<0||y<0))continue;
    const sols=[];for(let W=0;W<=n;W++)for(let L=0;L+W<=n;L++){if(!tie&&W+L!==n)continue;if(a*W-b*L===x&&a*L-b*W===y)sols.push([W,L])}
    if(sols.length!==1)continue;
    const pos=v=>v>=0?`最初より${v}段上`:`最初より${-v}段下`;
    const ask=tie?g.p(['aw','bw','tie']):g.p(['aw','bw']);
    const ans=ask==='aw'?w:ask==='bw'?l:t;
    const q=`AさんとBさんが階段でじゃんけんを${n}回しました。勝つと${a}段上がり、負けると${b}段下がります。${tie?'あいこのときは2人とも動きません。':'あいこは回数に入れません。'}<br>${n}回のあと、Aさんは${pos(x)}${tie?`、Bさんは${pos(y)}`:''}にいました。${ask==='aw'?'Aさんは何回勝ちましたか。':ask==='bw'?'Bさんは何回勝ちましたか。':'あいこは何回ありましたか。'}`;
    if(!tie){const all=a*n,dif=all-x,lost=`${a} × ${n} ${x>=0?'− '+x:'+ '+(-x)}`,lw=`(${lost}) ÷ (${a} + ${b})`;
      return{q,ans,unit:'回',...choose(g,ask==='aw'?`${n} − ${lw}`:lw,[ask==='aw'?lw:`${n} − ${lw}`,`(${lost}) ÷ (${a} − ${b})`,`${n} − (${lost}) ÷ ${a}`]),
        ex:['考え方：つるかめ算と同じ。Aさんが全部勝ったとして、負けた回数ぶんのずれを考える。',`${n}回全部Aさんが勝つと ${a} × ${n} ＝ ${all}段上。1回が「負け」にかわると、${a}段上がるかわりに${b}段下がるので ${a} ＋ ${b} ＝ ${a+b}段へる。`,
          `へった段数は ${lost} ＝ ${dif}段なので、Aさんの負け（＝Bさんの勝ち）は ${dif} ÷ ${a+b} ＝ ${l}回。Aさんの勝ちは ${n} − ${l} ＝ ${w}回。`,`たしかめ：${a} × ${w} − ${b} × ${l} ＝ ${x>=0?x:'−'+(-x)}（${pos(x)}）`],
        hint:`${n}回全部Aさんが勝ったら何段上？`}}
    const s=x+y,d=x-y;
    return{q,ans,unit:'回',
      ex:['考え方：Aさんの勝ち＝Bさんの負け、Aさんの負け＝Bさんの勝ち。2人の結果をたしたり、ひいたりして考える。',
        `2人の段数をたすと、勝ち負けのあった1回ごとに ${a} − ${b} ＝ ${a-b}段${a>b?'上がる':'下がる'}。${x}${y>=0?' ＋ '+y:' − '+(-y)} ＝ ${s} なので、勝ち負けがついた回数は ${Math.abs(s)} ÷ ${Math.abs(a-b)} ＝ ${w+l}回。あいこは ${n} − ${w+l} ＝ ${t}回。`,
        `2人の段数の差は、Aさんが1回多く勝つごとに ${a} ＋ ${b} ＝ ${a+b}段ひらく。差は ${Math.abs(d)}段なので、勝った回数の差は ${Math.abs(d)} ÷ ${a+b} ＝ ${Math.abs(w-l)}回。`,
        `和差算で、Aさんの勝ちは${w}回、Bさんの勝ちは${l}回。たしかめ：${a} × ${w} − ${b} × ${l} ＝ ${x}`],
      hint:'2人の段数を「たす」と「ひく」で考えよう。'}}
  return jankenQ(g,false)}

/* 試合の数 */
function gamesQ(g){const n=g.i(4,40),tour=g.r()<.5,third=tour&&g.r()<.4;
  if(tour)return{q:`${n}チームが${third?'トーナメント戦（勝ちぬき戦）で優勝を決め、さらに3位決定戦を1試合します':'トーナメント戦（勝ちぬき戦）で優勝を決めます'}。引き分けはありません。試合は全部で何試合ありますか。`,ans:n-1+(third?1:0),unit:'試合',
    ...choose(g,third?`${n} − 1 + 1`:`${n} − 1`,[third?`${n} − 1`:`${n} ÷ 2`,`${n} × (${n} − 1) ÷ 2`,`${n} − 2`,`${n} ÷ 2`]),
    ex:['考え方：1試合するごとに、負けるチームがちょうど1チーム出る。',`優勝チーム以外の ${n} − 1 ＝ ${n-1}チームは、どこかで1回だけ負ける。だから試合数は${n-1}試合。${third?'3位決定戦の1試合をたして '+n+'試合。':''}`,'トーナメントの図をかいて数えなくても、「負けるチームの数」で数えられる。'],hint:'1試合で、負けるチームは何チーム？'};
  const m=Math.min(n,12);
  return{q:`${m}チームが総当たり戦（リーグ戦：どのチームとも1回ずつ試合をする）をします。試合は全部で何試合ありますか。`,ans:m*(m-1)/2,unit:'試合',
    ...choose(g,`${m} × (${m} − 1) ÷ 2`,[`${m} × (${m} − 1)`,`${m} − 1`,`${m} × ${m} ÷ 2`]),
    ex:['考え方：1チームは、自分以外のチームと1回ずつ試合をする。',`1チームあたり ${m} − 1 ＝ ${m-1}試合。${m}チーム分で ${m} × ${m-1} ＝ ${m*(m-1)}。でも「AとB」「BとA」は同じ試合を2回数えているので ÷ 2 をして ${m*(m-1)/2}試合。`,'まちがえやすい：÷ 2 をわすれない。'],hint:'AとBの試合と、BとAの試合は同じ試合。'}}

/* 総当たり戦の結果：得点 */
const TEAMS=['A','B','C','D','E'];
function leaguePts(g,n,sc){const P=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)P.push([i,j]);
  for(let tr=0;tr<50;tr++){const res=P.map(()=>g.p([0,1,2]));/* 0:前が勝ち 1:後が勝ち 2:引き分け */
    const W=Array(n).fill(0),Lo=Array(n).fill(0),D=Array(n).fill(0);
    P.forEach(([i,j],k)=>{if(res[k]===0){W[i]++;Lo[j]++}else if(res[k]===1){W[j]++;Lo[i]++}else{D[i]++;D[j]++}});
    const dr=res.filter(r=>r===2).length;if(sc===3&&!dr)continue;
    const pt=W.map((w,i)=>w*sc+D[i]),k=g.i(0,n-1),games=P.length;
    const others=TEAMS.slice(0,n).filter((_,i)=>i!==k);
    const total=sc===2?2*games:3*(games-dr)+2*dr;
    const sumO=pt.reduce((a,b)=>a+b,0)-pt[k];
    return{q:`${TEAMS.slice(0,n).join('・')}の${n}チームで総当たり戦をしました。勝つと${sc}点、引き分けは1点、負けは0点です。${sc===3?`引き分けの試合は全部で${dr}試合ありました。`:''}<br>${others.map(t=>`${t}チームは${pt[TEAMS.indexOf(t)]}点`).join('、')}でした。${TEAMS[k]}チームは何点ですか。`,
      ans:pt[k],unit:'点',noEval:sc===3?undefined:undefined,
      ...choose(g,sc===2?`2 × ${games} − ${sumO}`:`${sc} × ${games-dr} + 2 × ${dr} − ${sumO}`,sc===2?[`${games} − ${sumO}`,`2 × ${n} − ${sumO}`,`${sumO} ÷ ${n-1}`]:[`${sc} × ${games} − ${sumO}`,`2 × ${games} − ${sumO}`,`${sc} × ${games-dr} − ${sumO}`]),
      ex:[`考え方：1チームずつの点ではなく、「全部の試合で出る点の合計」を考える。試合数は ${n} × ${n-1} ÷ 2 ＝ ${games}試合。`,
        sc===2?`勝ち負けの試合も引き分けの試合も、1試合で2チームに合わせて2点が入る。全体の合計は 2 × ${games} ＝ ${total}点。`
          :`勝ち負けがついた試合は1試合で3点、引き分けは1試合で 1 ＋ 1 ＝ 2点 入る。合計は 3 × ${games-dr} ＋ 2 × ${dr} ＝ ${total}点。`,
        `ほかの${n-1}チームの合計は ${sumO}点 なので、${TEAMS[k]}チームは ${total} − ${sumO} ＝ ${pt[k]}点。`],
      hint:'1試合で、2チーム合わせて何点入る？'}}
  return leaguePts(g,n,2)}

/* 総当たり戦：勝ち数から、ある試合の勝ち負けを決める */
function leagueWho(g){const n=4,P=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)P.push([i,j]);
  for(let tr=0;tr<300;tr++){const res=P.map(()=>g.i(0,1));const W=Array(n).fill(0);P.forEach(([i,j],k)=>W[res[k]?j:i]++);
    /* 分かっている試合を0〜1つ */
    const giv=g.r()<.6?[g.i(0,P.length-1)]:[];
    /* 1つずつ決めていく（勝ち数がうまったら残りは負け、のこりが全部勝ちでないと足りないなら全部勝ち） */
    const known=P.map((_,k)=>giv.includes(k)?res[k]:null);const steps=[];let ch=true;
    while(ch){ch=false;for(let t=0;t<n;t++){const my=P.map((p,k)=>[p,k]).filter(([p])=>p.includes(t));
      const kl=t=>P.filter((p,k)=>p.includes(t)&&known[k]!==null&&(known[k]?p[1]:p[0])!==t).length,kw=my.filter(([p,k])=>known[k]!==null&&(known[k]?p[1]:p[0])===t).length,un=my.filter(([p,k])=>known[k]===null);
      if(!un.length)continue;
      if(kw===W[t]){un.forEach(([p,k])=>known[k]=p[0]===t?1:0);steps.push(`${TEAMS[t]}は${W[t]}勝${kw?'で、もう'+kw+'勝しているので':W[t]?'':'（全敗）なので'}${kw||!W[t]?'':'なので'}、のこりの${un.map(([p])=>TEAMS[p[0]===t?p[1]:p[0]]).join('・')}との試合は負け`);ch=true}
      else if(kw+un.length===W[t]){un.forEach(([p,k])=>known[k]=p[0]===t?0:1);steps.push(`${TEAMS[t]}は${W[t]}勝${kl(t)?'で、もう'+kl(t)+'敗しているので':'（全勝）なので'}、のこりの${un.map(([p])=>TEAMS[p[0]===t?p[1]:p[0]]).join('・')}との試合は${un.length>1?'全部':''}勝ち`);ch=true}}}
    if(known.some(v=>v===null))continue;
    /* 総当たりで、ほかの結果がないか（答えが1つ）たしかめる */
    let cnt=0;for(let m=0;m<64;m++){const r=P.map((_,k)=>m>>k&1);if(giv.some(k=>r[k]!==res[k]))continue;const w=Array(n).fill(0);P.forEach(([i,j],k)=>w[r[k]?j:i]++);if(w.every((x,i)=>x===W[i]))cnt++}
    if(cnt!==1)continue;
    if(giv.length){let c0=0;for(let m=0;m<64;m++){const r=P.map((_,k)=>m>>k&1);const w=Array(n).fill(0);P.forEach(([i,j],k)=>w[r[k]?j:i]++);if(w.every((x,i)=>x===W[i]))c0++}if(c0===1)continue}
    const c1=P.map((_,k)=>k).filter(k=>!giv.includes(k)),c2=c1.filter(k=>P[k].every(t=>W[t]>0&&W[t]<3));const ask=g.p(c2.length?c2:c1),[i,j]=P[ask];
    if(steps.length<2)continue;
    return{q:`A・B・C・Dの4チームで総当たり戦をしました。引き分けはありませんでした。<br>勝った数は、Aが${W[0]}勝、Bが${W[1]}勝、Cが${W[2]}勝、Dが${W[3]}勝でした。${giv.length?`また、${TEAMS[res[giv[0]]?P[giv[0]][1]:P[giv[0]][0]]}は${TEAMS[res[giv[0]]?P[giv[0]][0]:P[giv[0]][1]]}に勝ちました。`:''}<br>${TEAMS[i]}と${TEAMS[j]}の試合は、どちらが勝ちましたか。`,
      pick:{opts:[TEAMS[i],TEAMS[j]],a:res[ask]},
      ex:['考え方：表（対戦表）をかいて、「勝ち数がもううまった」「全部勝たないと足りない」チームから○×を書きこむ。',steps.join('。')+'。',`だから ${TEAMS[i]}と${TEAMS[j]}の試合は${TEAMS[res[ask]?j:i]}の勝ち。`,`たしかめ：勝ち数の合計 ${W.join(' ＋ ')} ＝ ${W.reduce((a,b)=>a+b,0)} は試合数6と同じ。`],
      hint:'0勝のチームや、全勝のチームから考えよう。'}}
  return leagueWho(g)}

/* =====================================================================
   約束記号
   ===================================================================== */
const BIN=[
 {s:'◎',def:'a◎b ＝ a × b − a − b',f:(a,b)=>a*b-a-b,e:(a,b)=>`${a} × ${b} − ${a} − ${b}`,w:(a,b)=>[`${a} × ${b} − ${a} + ${b}`,`${a} × ${b} + ${a} + ${b}`,`(${a} − ${b}) × ${b}`],
   lin:{L:b=>[b-1,-b],R:a=>[a-1,-a]},mean:'「aとbをかけた数から、aとbをひく」',ok:(a,b)=>a*b-a-b>=0},
 {s:'☆',def:'a☆b ＝ a × 2 + b',f:(a,b)=>a*2+b,e:(a,b)=>`${a} × 2 + ${b}`,w:(a,b)=>[`${b} × 2 + ${a}`,`(${a} + ${b}) × 2`,`${a} + 2 + ${b}`],
   lin:{L:b=>[2,b],R:a=>[1,2*a]},mean:'「aを2倍して、bをたす」',ok:()=>1},
 {s:'▲',def:'a▲b ＝ a × b + a + b',f:(a,b)=>a*b+a+b,e:(a,b)=>`${a} × ${b} + ${a} + ${b}`,w:(a,b)=>[`${a} × ${b} − ${a} − ${b}`,`(${a} + ${b}) × ${b}`,`${a} × ${b} + ${a}`],
   lin:{L:b=>[b+1,b],R:a=>[a+1,a]},mean:'「aとbをかけた数に、aとbをたす」',ok:()=>1},
 {s:'◇',def:'a◇b ＝ a × 3 − b',f:(a,b)=>a*3-b,e:(a,b)=>`${a} × 3 − ${b}`,w:(a,b)=>[`${b} × 3 − ${a}`,`(${a} − ${b}) × 3`,`${a} × 3 + ${b}`],
   lin:{L:b=>[3,-b]},mean:'「aを3倍して、bをひく」',ok:(a,b)=>a*3-b>=0},
 {s:'♢',def:'a♢b ＝ (a + b) × (a − b)',f:(a,b)=>(a+b)*(a-b),e:(a,b)=>`(${a} + ${b}) × (${a} − ${b})`,w:(a,b)=>[`${a} + ${b} × ${a} − ${b}`,`(${a} + ${b}) × ${a} − ${b}`,`(${a} × ${b}) − (${a} + ${b})`],
   mean:'「aとbの和と、aとbの差をかける」',ok:(a,b)=>a>b},
];
const dsum=n=>String(n).split('').reduce((s,c)=>s+ +c,0);
const ndiv=n=>{let c=0;for(let d=1;d<=n;d++)if(n%d===0)c++;return c};
const UNA=[
 {s:'〈 〉',def:'〈n〉は、整数 n の各位の数をたした数（例：〈347〉＝ 3 ＋ 4 ＋ 7 ＝ 14）',f:dsum,show:n=>`〈${n}〉`,mean:'「各位の数をたす」'},
 {s:'《 》',def:'《n》は、整数 n の約数の個数（例：《6》＝4。1・2・3・6 の4こ）',f:ndiv,show:n=>`《${n}》`,mean:'「約数が何こあるか」'},
 {s:'［ ］',def:'［x］は、x をこえない いちばん大きい整数（小数の部分を切りすてた数。例：［3.7］＝3、［5］＝5）',f:x=>Math.floor(x+1e-9),show:x=>`［${x}］`,mean:'「小数の部分を切りすてる」'},
];
const fracShow=(a,b)=>`${a} ÷ ${b}`;
/* □の1次式 m×□＋c ＝ R を解く説明 */
const linTxt=(m,c,R)=>{const rhs=R-c;return[`${m===1?'□':'□ × '+m}${c>0?' ＋ '+c:c<0?' − '+(-c):''} ＝ ${R}`,c?`${m===1?'□':'□ × '+m} ＝ ${R} ${c>0?'−':'＋'} ${Math.abs(c)} ＝ ${rhs}`:'',m>1?`□ ＝ ${rhs} ÷ ${m} ＝ ${rhs/m}`:'']};
const linExpr=(m,c,R)=>{const a=c>0?`${R} − ${c}`:c<0?`${R} + ${-c}`:`${R}`;return m===1?a:c?`(${a}) ÷ ${m}`:`${a} ÷ ${m}`};
const linWrong=(m,c,R)=>{const A=Math.abs(c)||1;if(m===1)return[c>0?`${R} + ${A}`:`${R} − ${A}`,`${R} − ${A} × 2`,`${R} × 2 − ${A}`];return[c>0?`(${R} + ${A}) ÷ ${m}`:`(${R} − ${A}) ÷ ${m}`,`${R} ÷ ${m}`,`(${R} ${c>0?'−':'+'} ${A}) × ${m}`]};

function unaPick(g,lvl){const u=g.p(UNA);
  if(u.s==='〈 〉'){const n=g.i(lvl>=2?100:10,lvl>=2?9999:999);return{u,x:n,show:u.show(n),v:u.f(n),t:`${String(n).split('').join(' ＋ ')} ＝ ${u.f(n)}`}}
  if(u.s==='《 》'){const n=g.p([6,8,10,12,15,16,18,20,24,28,30,36,40,45,48,60,64,72,100]);const ds=[];for(let d=1;d<=n;d++)if(n%d===0)ds.push(d);return{u,x:n,show:u.show(n),v:ds.length,t:`${n}の約数は ${ds.join('・')} の${ds.length}こ`}}
  if(g.r()<.5){const a=g.i(1,30),b=g.i(1,9);const x=a+b/10;return{u,x,show:u.show(fmt(x)),v:a,t:`${fmt(x)} の小数の部分を切りすてて ${a}`}}
  const d=g.i(3,9),n=g.i(d+1,d*9);if(n%d===0)return unaPick(g,lvl);return{u,x:n/d,show:`［${n} ÷ ${d}］`,v:Math.floor(n/d),t:`${n} ÷ ${d} ＝ ${Math.floor(n/d)} あまり ${n%d} なので、${n} ÷ ${d} は ${Math.floor(n/d)} と ${Math.floor(n/d)+1} の間 → ${Math.floor(n/d)}`}}

/* ===================================================================== */
SK.push(
{id:'s6',u:'rittai',g:'J',short:'立体の切断',name:'立体の切断（切り口の形と体積）',pre:['s1'],max:4,motto:'同じ面の2点は結ぶ、向かい合う面の切り口は平行',
 lib:['立方体や直方体を平面で切ったときの切り口は、<b>同じ面の上にある2点を直線で結ぶ</b>ことから始めます。切り口の線は、かならず立体の面の上にできます。',
  '<b>向かい合う面にできる切り口の線は平行</b>になります。だから、1つの面に線がひけたら、向かい合う面には平行な線をひきます。それでも足りないときは、切り口の線と辺をのばして交わる点を見つけます（五角形・六角形になるとき）。',
  '角を切り取ると、<b>三角すい</b>（とがった立体）ができます。すい体の体積 ＝ 底面積 × 高さ ÷ 3。同じ底面・同じ高さの柱の <b>3分の1</b> です。',
  '直方体を、4本のたての辺を通る平面で切ると、切り口は平行四辺形になり、<b>向かい合う辺の長さの和が等しく</b>なります（AP ＋ CR ＝ BQ ＋ DS）。下の立体の体積は、同じ形をさかさにのせると直方体になることから「底面積 ×（向かい合う2本の高さの和）÷ 2」で求められます。'],
 gen(l,g){
  if(l===1)return shapeQ(g,'easy');
  if(l===2){/* 角を三角すいに切り取る */
    const cube=g.r()<.45,dim=randDim(g,cube),v=g.p([0,1,2,3,4,5,6]),a=pickCorner(g,dim,true,false),cp=cornerPts(dim,v,a),nm=cornerNm(v,cp,['P','R','Q']);
    const base=a[0]*a[2]/2,vol=base*a[1]/3,V=VN[v];
    return{q:`${boxName(dim)}があります。${cornerTxt(v,cp,['P','R','Q'],a)}を通る平面で切りました。頂点${V}をふくむほうの立体の体積は何㎤ですか。`,
      ...choose(g,`${a[0]} × ${a[2]} ÷ 2 × ${a[1]} ÷ 3`,[`${a[0]} × ${a[2]} ÷ 2 × ${a[1]}`,`${a[0]} × ${a[2]} × ${a[1]} ÷ 3`,`${a[0]} × ${a[2]} × ${a[1]} ÷ 2`,`${a[0]} × ${a[2]} × ${a[1]}`]),
      ans:vol,unit:'㎤',fig:boxSvg(dim,{pts:cp.map((c,k)=>[c.p,c.full?'':nm[k]]),poly:cp.map(c=>c.p),lab:boxLab(dim)}),showFig:1,
      ex:[`切り取られた立体は、三角形${V}${nm[0]}${nm[2]}を底面、${V}${nm[1]}を高さとする三角すい（とがった立体）。`,
        'すい体の体積 ＝ 底面積 × 高さ ÷ 3（同じ底面・高さの柱の 3分の1）。',
        `底面積は ${a[0]} × ${a[2]} ÷ 2 ＝ ${fmt(base)}㎠、体積は ${fmt(base)} × ${a[1]} ÷ 3 ＝ ${fmt(vol)}㎤。`,
        'まちがえやすい：底面の三角形の「÷ 2」と、すい体の「÷ 3」の両方をわすれないこと。'],hint:'切り取った立体は、底面が直角三角形の「すい体」。'}}
  if(l===3){const t=g.i(0,2);
    if(t===0){/* のこりの体積 */
      const cube=g.r()<.45,dim=randDim(g,cube),v=g.p([0,1,2,3,4,5,6]),a=pickCorner(g,dim,true,false),cp=cornerPts(dim,v,a),nm=cornerNm(v,cp,['P','R','Q']);
      const all=dim[0]*dim[1]*dim[2],cut=a[0]*a[2]/2*a[1]/3,V=VN[v];
      return{q:`${boxName(dim)}を、${cornerTxt(v,cp,['P','R','Q'],a)}を通る平面で切り、頂点${V}をふくむほうを取りのぞきました。のこった立体の体積は何㎤ですか。`,
        ...choose(g,`${dim[0]} × ${dim[1]} × ${dim[2]} − ${a[0]} × ${a[2]} ÷ 2 × ${a[1]} ÷ 3`,[`${dim[0]} × ${dim[1]} × ${dim[2]} − ${a[0]} × ${a[2]} ÷ 2 × ${a[1]}`,`${dim[0]} × ${dim[1]} × ${dim[2]} − ${a[0]} × ${a[2]} × ${a[1]} ÷ 3`,`${a[0]} × ${a[2]} ÷ 2 × ${a[1]} ÷ 3`]),
        ans:all-cut,unit:'㎤',fig:boxSvg(dim,{pts:cp.map((c,k)=>[c.p,c.full?'':nm[k]]),poly:cp.map(c=>c.p),lab:boxLab(dim)}),showFig:1,
        ex:['考え方：のこった立体はふくざつな形。もとの直方体から、切り取った三角すいをひく。',`もとの体積 ${dim[0]} × ${dim[1]} × ${dim[2]} ＝ ${all}㎤。三角すいは ${a[0]} × ${a[2]} ÷ 2 × ${a[1]} ÷ 3 ＝ ${fmt(cut)}㎤。`,
          `のこりは ${all} − ${fmt(cut)} ＝ ${fmt(all-cut)}㎤。`,'まちがえやすい：三角すいの「÷ 3」をわすれると、ひきすぎてしまう。'],hint:'全体 − 切り取った部分'}}
    const dim=randDim(g,g.r()<.3),tp=fourCut(g,dim),P4=vertPts(dim,tp),nm=['P','Q','R','S'];
    if(t===1){/* DS の長さ */
      const miss=g.i(0,3),[a,b,c,d]=tp,lab=i=>`${VN[i]}${nm[i]}`;
      const giv=[0,1,2,3].filter(i=>i!==miss),opp=(miss+2)%4,sides=[(miss+1)%4,(miss+3)%4];
      const ans=tp[sides[0]]+tp[sides[1]]-tp[opp];
      return{q:`${boxName(dim)}を平面で切ったら、切り口が4本の辺AE・BF・CG・DHと、点P・Q・R・Sで交わりました（PはAE上、QはBF上、RはCG上、SはDH上）。<br>${giv.map(i=>`${lab(i)}＝${tp[i]}cm`).join('、')}のとき、${lab(miss)}は何cmですか。`,
        ...choose(g,`${tp[sides[0]]} + ${tp[sides[1]]} − ${tp[opp]}`,[`${tp[opp]} + ${tp[sides[0]]} − ${tp[sides[1]]}`,`${tp[opp]} + ${tp[sides[1]]} − ${tp[sides[0]]}`,`(${tp[0]===tp[miss]?tp[1]:tp[giv[0]]} + ${tp[giv[1]]} + ${tp[giv[2]]}) ÷ 3`]),
        ans,unit:'cm',fig:boxSvg(dim,{pts:P4.map((p,i)=>[p,nm[i]]),poly:P4,lab:boxLab(dim)}),showFig:1,
        ex:['考え方：向かい合う面の切り口は平行なので、切り口PQRSは平行四辺形。向かい合う角の点の「上からの長さ」の和が等しくなる（AP ＋ CR ＝ BQ ＋ DS）。',
          `${lab(miss)}と向かい合うのは${lab(opp)}。${lab(miss)} ＋ ${lab(opp)} ＝ ${lab(sides[0])} ＋ ${lab(sides[1])} なので、${lab(miss)} ＝ ${tp[sides[0]]} ＋ ${tp[sides[1]]} − ${tp[opp]} ＝ ${ans}cm。`,
          `たしかめ：AP ＋ CR ＝ ${a} ＋ ${c} ＝ ${a+c}、BQ ＋ DS ＝ ${b} ＋ ${d} ＝ ${b+d}（同じ）。`],hint:'平行四辺形の、向かい合う頂点どうしの長さをたしてみよう。'}}
    /* 下の部分の体積 */
    const H=dim[1],h=tp.map(x=>H-x),base=dim[0]*dim[2],vol=base*(h[0]+h[2])/2;
    return{q:`${boxName(dim)}を平面で切ったら、切り口が4本の辺AE・BF・CG・DHと、点P・Q・R・Sで交わりました。AP＝${tp[0]}cm、BQ＝${tp[1]}cm、CR＝${tp[2]}cm、DS＝${tp[3]}cmです。<br>頂点Eをふくむ（下の）ほうの立体の体積は何㎤ですか。`,
      ...choose(g,`${dim[0]} × ${dim[2]} × (${h[0]} + ${h[2]}) ÷ 2`,[`${dim[0]} × ${dim[2]} × (${h[0]} + ${h[1]} + ${h[2]} + ${h[3]}) ÷ 2`,`${dim[0]} × ${dim[2]} × (${tp[0]} + ${tp[2]}) ÷ 2`,`${dim[0]} × ${dim[2]} × ${H} ÷ 2`]),
      ans:vol,unit:'㎤',fig:boxSvg(dim,{pts:P4.map((p,i)=>[p,nm[i]]),poly:P4,lab:boxLab(dim)}),showFig:1,
      ex:[`下の立体のたての辺は EP＝${H} − ${tp[0]}＝${h[0]}cm、FQ＝${h[1]}cm、GR＝${h[2]}cm、HS＝${h[3]}cm。向かい合う辺の和は ${h[0]} ＋ ${h[2]} ＝ ${h[1]} ＋ ${h[3]} ＝ ${h[0]+h[2]}cm で等しい。`,
        `同じ立体をもう1つ、さかさにしてのせると、高さ${h[0]+h[2]}cmの直方体になる。`,
        `だから体積は ${dim[0]} × ${dim[2]} × ${h[0]+h[2]} ÷ 2 ＝ ${fmt(vol)}㎤。`,'まちがえやすい：AP などは「上から」の長さ。下の立体の高さは ' +H+' からひいて求める。'],hint:'同じ形をさかさにかさねると、どんな立体になる？'}}
  /* ★4 */
  const t=g.i(0,3);
  if(t===0)return shapeQ(g,'hard');
  if(t===1){/* 2つの角を切り取る */
    const cube=g.r()<.5,dim=randDim(g,cube),v=g.p([0,2,3,4,5,6]),w=[6,7,4,5,2,3,0,1][v];
    const full=cube&&dim[0]%3===0&&g.r()<.4;
    const a1=full?dim.slice():pickCorner(g,dim,false,true),a2=full?dim.slice():pickCorner(g,dim,false,true);
    const c1=cornerPts(dim,v,a1),c2=cornerPts(dim,w,a2),n1=cornerNm(v,c1,['P','R','Q']),n2=cornerNm(w,c2,['S','U','T']);
    const all=dim[0]*dim[1]*dim[2],t1=a1[0]*a1[1]*a1[2]/6,t2=a2[0]*a2[1]*a2[2]/6;
    return{q:`${boxName(dim)}から、2つの角を切り取ります。1回目は ${cornerTxt(v,c1,['P','R','Q'],a1)} を通る平面で切って頂点${VN[v]}をふくむほうを、2回目は ${cornerTxt(w,c2,['S','U','T'],a2)} を通る平面で切って頂点${VN[w]}をふくむほうを取りのぞきます。のこった立体の体積は何㎤ですか。`,
      ...choose(g,`${all} − ${a1[0]} × ${a1[2]} ÷ 2 × ${a1[1]} ÷ 3 − ${a2[0]} × ${a2[2]} ÷ 2 × ${a2[1]} ÷ 3`,[`${all} − ${a1[0]} × ${a1[2]} ÷ 2 × ${a1[1]} − ${a2[0]} × ${a2[2]} ÷ 2 × ${a2[1]}`,`${all} − ${a1[0]} × ${a1[2]} ÷ 2 × ${a1[1]} ÷ 3`,`${all} − ${a1[0]} × ${a1[2]} × ${a1[1]} ÷ 3 − ${a2[0]} × ${a2[2]} × ${a2[1]} ÷ 3`]),
      ans:all-t1-t2,unit:'㎤',fig:boxSvg(dim,{pts:[...c1.map((c,k)=>[c.p,c.full?'':n1[k]]),...c2.map((c,k)=>[c.p,c.full?'':n2[k]])],lab:boxLab(dim)}),showFig:1,
      ex:['考え方：切り取った2つの立体は、どちらも直角の角をもつ三角すい。もとの直方体から2つともひく。',
        `もとの体積は ${dim[0]} × ${dim[1]} × ${dim[2]} ＝ ${all}㎤。頂点${VN[v]}の三角すいは ${a1[0]} × ${a1[2]} ÷ 2 × ${a1[1]} ÷ 3 ＝ ${fmt(t1)}㎤、頂点${VN[w]}の三角すいは ${a2[0]} × ${a2[2]} ÷ 2 × ${a2[1]} ÷ 3 ＝ ${fmt(t2)}㎤。`,
        `のこりは ${all} − ${fmt(t1)} − ${fmt(t2)} ＝ ${fmt(all-t1-t2)}㎤。`,full?'立方体のときは、1つの三角すいが立方体の 6分の1 になることも覚えておくと便利。':'2つの角ははなれているので、切り取る部分は重ならない。'],
      hint:'切り取った2つの三角すいの体積をそれぞれ出そう。'}}
  if(t===2){/* 面・辺・頂点の数 */
    const k=g.i(1,8),ask=g.i(0,2),cube=g.r()<.5,nm=['面','辺','頂点'][ask],ans=[6+k,12+3*k,8+2*k][ask];
    return{q:`${cube?'立方体':'直方体'}の${k===8?'8つの角を全部、それぞれ':k===1?'1つの角を、':k+'つの角を、それぞれ'}角の近くの3本の辺の上の点を通る平面で切り取りました${k>1?'（切り口どうしは重なりません）':''}。のこった立体の${nm}の数はいくつですか。`,
      ans,unit:ask===1?'本':'こ',
      ex:['考え方：角を1つ切り取ると、切り口の三角形が1つふえる。',
        '角1つにつき、面は1つふえ（切り口）、頂点は1つ消えて3つふえる（＋2）、辺は三角形の3本がふえる（＋3）。',
        `${nm}の数は ${['6 ＋ 1 × '+k,'12 ＋ 3 × '+k,'8 ＋ 2 × '+k][ask]} ＝ ${ans}${ask===1?'本':'こ'}。`,`たしかめ：面 ＋ 頂点 − 辺 ＝ ${6+k} ＋ ${8+2*k} − ${12+3*k} ＝ 2（どんな立体でも2になる）。`],
      hint:'角を1つ切ると、面・辺・頂点はそれぞれいくつふえる？'}}
  /* 3つの点から4つ目を出して体積 */
  const dim=randDim(g,g.r()<.3),tp=fourCut(g,dim),P4=vertPts(dim,tp),nm=['P','Q','R','S'],H=dim[1],h=tp.map(x=>H-x),vol=dim[0]*dim[2]*(h[0]+h[2])/2;
  return{q:`${boxName(dim)}を、辺AE上の点P、辺BF上の点Q、辺CG上の点Rを通る平面で切ります。AP＝${tp[0]}cm、BQ＝${tp[1]}cm、CR＝${tp[2]}cmです。<br>頂点Eをふくむ（下の）ほうの立体の体積は何㎤ですか。`,
    ans:vol,unit:'㎤',fig:boxSvg(dim,{pts:P4.slice(0,3).map((p,i)=>[p,nm[i]]),lab:boxLab(dim)}),showFig:1,
    ...choose(g,`${dim[0]} × ${dim[2]} × (${h[0]} + ${h[2]}) ÷ 2`,[`${dim[0]} × ${dim[2]} × (${h[0]} + ${h[1]} + ${h[2]}) ÷ 3`,`${dim[0]} × ${dim[2]} × (${tp[0]} + ${tp[2]}) ÷ 2`,`${dim[0]} × ${dim[2]} × ${H} ÷ 2`]),
    ex:[`切り口は辺DHとも交わる（点S）。切り口は平行四辺形なので AP ＋ CR ＝ BQ ＋ DS、DS ＝ ${tp[0]} ＋ ${tp[2]} − ${tp[1]} ＝ ${tp[3]}cm。`,
      `下の立体のたての辺は ${h.join('cm・')}cm（${H}cmからひく）。同じ立体をさかさにのせると、高さ ${h[0]} ＋ ${h[2]} ＝ ${h[0]+h[2]}cm の直方体になる。`,
      `体積は ${dim[0]} × ${dim[2]} × ${h[0]+h[2]} ÷ 2 ＝ ${fmt(vol)}㎤。`,`べつの見方：「底面積 × 4本の高さの平均」でも同じ（(${h.join(' ＋ ')}) ÷ 4 ＝ ${fmt((h[0]+h[2])/2)}）。3本だけの平均にするとまちがえる。`],
    hint:'まず4つ目の点Sの位置を出そう。'}
 }},

{id:'x10',u:'tokushu',g:'J',short:'推理',name:'推理・条件整理（順位・うそつき・試合）',pre:[],max:4,motto:'表に書いて、決まる所から。迷ったら1つずつ「仮に」決めてみる',
 lib:['推理の問題は、頭の中だけで考えず、<b>表や図に書きこむ</b>のがコツです。順位なら1位〜5位のわくをかき、「□位でした」「すぐ下」「間に□人」のように場所がしぼれる条件から入れていきます。',
  '<b>うそつきの問題</b>は、「Aさんがやった」と<b>仮に決めて</b>、それぞれの言ったことが本当かうそかを調べます。うその人数が問題の条件と合うのは1つだけです。',
  '<b>試合の数</b>：トーナメントは「1試合で1チームが負ける」ので、試合数 ＝ チーム数 − 1。総当たり戦は チーム数 ×（チーム数 − 1）÷ 2。総当たりの得点は、1試合で入る点の合計から考えます。',
  '整数を当てる問題は、数が少なくなる条件から使い、当てはまる数を<b>書き出して</b>しぼっていきます。最後に全部の条件に合うか、たしかめます。'],
 gen(l,g){
  if(l===1){const t=g.i(0,2);if(t===0)return gamesQ(g);if(t===1)return rankQ(g,g.p([3,4]),1);return guessQ(g,1,50,2,1)}
  if(l===2){const t=g.i(0,3);if(t===0)return rankQ(g,4,2);if(t===1)return jankenQ(g,false);if(t===2)return liarQ(g,3,'one-lie');return guessQ(g,10,99,2,2)}
  if(l===3){const t=g.i(0,4);if(t===0)return rankQ(g,5,2);if(t===1)return jankenQ(g,true);if(t===2)return liarQ(g,4,'one-lie');if(t===3)return leaguePts(g,g.p([4,5]),2);return guessQ(g,100,999,3,2)}
  const t=g.i(0,3);if(t===0)return leagueWho(g);if(t===1)return liarQ(g,4,'one-true');if(t===2)return rankQ(g,5,3);return leaguePts(g,g.p([4,5]),3)
 }},

{id:'n6',u:'kazu',g:'J',short:'約束記号',name:'約束記号（きまりにしたがって計算）',pre:['c4'],max:4,motto:'記号のきまりに、数をそのままあてはめる',
 lib:['約束記号は、問題の中で<b>新しく決めた計算のきまり</b>です。たとえば「a◎b ＝ a × b − a − b」なら、a のところに左の数、b のところに右の数を入れて計算します。',
  'かっこがあるときは、<b>内側の記号から</b>計算します。（3◎4）◎2 なら、まず 3◎4 を出してから、その答えと2で ◎ の計算をします。',
  '<b>□を求める</b>ときは、きまりに□を入れた式を書き、逆算します。たとえば □◎4 ＝ 41 なら、□ × 4 − □ − 4 ＝ 41 → □ × 3 ＝ 45 → □ ＝ 15。',
  'まちがえやすいところ：a と b を入れかえると答えが変わる記号が多いので、<b>左右の順番</b>に注意します。答えが出たら、きまりにもどして計算し、たしかめます。'],
 gen(l,g){
  const binPick=()=>{for(let t=0;t<100;t++){const o=g.p(BIN),a=g.i(2,15),b=g.i(2,12);if(o.ok(a,b)&&o.f(a,b)<=300)return{o,a,b}}return{o:BIN[1],a:3,b:4}};
  if(l===1){
    if(g.r()<.6){const{o,a,b}=binPick(),v=o.f(a,b);
      return{q:`${o.def} と約束します。<br>${a}${o.s}${b} はいくつですか。`,...choose(g,o.e(a,b),o.w(a,b)),ans:v,unit:'',
        ex:[`${o.s} は ${o.mean} という計算。aに${a}、bに${b}を入れる。`,`${a}${o.s}${b} ＝ ${o.e(a,b)} ＝ ${v}`,'まちがえやすい：aとbを反対に入れないこと。'],hint:'aのところに左の数、bのところに右の数を入れよう。'}}
    const x=unaPick(g,1);
    return{q:`${x.u.def}と約束します。<br>${x.show} はいくつですか。`,ans:x.v,unit:'',ex:[`${x.u.s} は ${x.u.mean} という記号。`,`${x.show}：${x.t}。答えは ${x.v}。`],hint:'例を見て、同じように計算しよう。'}}
  if(l===2){const t=g.i(0,2);
    if(t===0){/* （a○b）○c */
      for(let tr=0;tr<200;tr++){const o=g.p(BIN),a=g.i(2,9),b=g.i(2,8),c=g.i(2,6),in1=g.r()<.6;
        if(in1){if(!o.ok(a,b))continue;const y=o.f(a,b);if(!o.ok(y,c))continue;const v=o.f(y,c);if(v>500)continue;
          return{q:`${o.def} と約束します。<br>（${a}${o.s}${b}）${o.s}${c} はいくつですか。`,ans:v,unit:'',
            ex:['かっこの中から先に計算する。',`${a}${o.s}${b} ＝ ${o.e(a,b)} ＝ ${y}`,`${y}${o.s}${c} ＝ ${o.e(y,c)} ＝ ${v}`],hint:'まず かっこの中を計算しよう。'}}
        if(!o.ok(b,c))continue;const y=o.f(b,c);if(!o.ok(a,y))continue;const v=o.f(a,y);if(v>500)continue;
        return{q:`${o.def} と約束します。<br>${a}${o.s}（${b}${o.s}${c}）はいくつですか。`,ans:v,unit:'',
          ex:['かっこの中から先に計算する。',`${b}${o.s}${c} ＝ ${o.e(b,c)} ＝ ${y}`,`${a}${o.s}${y} ＝ ${o.e(a,y)} ＝ ${v}`,'まちがえやすい：かっこの答えは、右側（b のところ）に入る。'],hint:'まず かっこの中を計算しよう。'}}}
    if(t===1){/* 1つの記号を2回 */
      const x=unaPick(g,2),y=unaPick(g,2);if(x.u!==y.u||x.show===y.show)return this.gen(2,g);
      const op=g.p(['＋','×']),v=op==='＋'?x.v+y.v:x.v*y.v;
      return{q:`${x.u.def}と約束します。<br>${x.show} ${op} ${y.show} はいくつですか。`,ans:v,unit:'',
        ex:[`${x.u.s} は ${x.u.mean} という記号。1つずつ計算してから${op==='＋'?'たす':'かける'}。`,`${x.show}：${x.t}。${y.show}：${y.t}。`,`${x.v} ${op} ${y.v} ＝ ${v}`],hint:'記号を1つずつ計算しよう。'}}
    /* 〈 〉 の答えを2回 */
    const n=g.i(1000,99999),a=dsum(n),b=dsum(a);
    return{q:`〈n〉は、整数 n の各位の数をたした数とします（例：〈347〉＝14）。<br>〈〈${n}〉〉はいくつですか。`,ans:b,unit:'',
      ex:['内側の〈 〉から計算する。',`〈${n}〉＝ ${String(n).split('').join(' ＋ ')} ＝ ${a}`,`〈${a}〉＝ ${String(a).split('').join(' ＋ ')} ＝ ${b}`],hint:'内側の〈 〉から計算しよう。'}}
  if(l===3){const t=g.i(0,2);
    if(t<=1){/* □○b ＝ R か a○□ ＝ R */
      for(let tr=0;tr<200;tr++){const o=g.p(BIN.filter(o=>o.lin)),side=o.lin.R&&g.r()<.4?'R':'L',x=g.i(2,25),k=g.i(2,9);
        const [m,c]=o.lin[side](k);if(m<1)continue;const a=side==='L'?x:k,b=side==='L'?k:x;if(!o.ok(a,b))continue;const R=o.f(a,b);if(R<1||R>400)continue;
        const sols=[];for(let y=0;y<=500;y++){const A=side==='L'?y:k,B=side==='L'?k:y;if(o.f(A,B)===R)sols.push(y)}if(sols.length!==1)continue;
        const lhs=side==='L'?`□${o.s}${k}`:`${k}${o.s}□`,expr=side==='L'?o.e('□',k):o.e(k,'□');
        const lt=linTxt(m,c,R);
        return{q:`${o.def} と約束します。<br>${lhs} ＝ ${R} のとき、□にあてはまる数はいくつですか。`,ans:x,unit:'',...choose(g,linExpr(m,c,R),linWrong(m,c,R)),
          ex:[`きまりに□を入れると、${expr} ＝ ${R}。`,`この式をまとめると ${lt[0]}。${expr.includes('□ × '+k+' − □')||expr.includes('□ × '+k+' + □')||expr.includes(k+' × □')?'（□がいくつ分あるかを数えてまとめる）':''}`,
            [lt[1],lt[2]].filter(Boolean).join('、')+'。',`たしかめ：${side==='L'?x+o.s+k:k+o.s+x} ＝ ${side==='L'?o.e(x,k):o.e(k,x)} ＝ ${R}`],hint:'きまりの式に□を入れて、逆算しよう。'}}}
    /* ［□÷k］＝ m となる一番大きい／小さい整数 */
    const k=g.i(3,9),m=g.i(2,15),big=g.r()<.5,sol=[];for(let n=1;n<=200;n++)if(Math.floor(n/k)===m)sol.push(n);
    const ans=big?sol[sol.length-1]:sol[0];
    return{q:`［x］は、x をこえない いちばん大きい整数とします（例：［3.7］＝3、［5］＝5）。<br>［□ ÷ ${k}］＝ ${m} となる整数□のうち、いちばん${big?'大きい':'小さい'}数はいくつですか。`,ans,unit:'',
      ...choose(g,big?`${k} × ${m} + ${k-1}`:`${k} × ${m}`,big?[`${k} × ${m}`,`${k} × (${m} + 1)`,`${k} × ${m} + ${k}`]:[`${k} × ${m} + 1`,`${k} × (${m} − 1)`,`${k} × ${m} + ${k-1}`]),
      ex:[`［□ ÷ ${k}］＝ ${m} は、「□ ÷ ${k} の答えが ${m} 以上で、${m+1} より小さい」ということ。`,`□ ÷ ${k} ＝ ${m} あまり 0 〜 ${m} あまり ${k-1} なので、□は ${k*m} 〜 ${k*m+k-1}（${sol.join('・')}）。`,`いちばん${big?'大きい':'小さい'}のは ${ans}。`,`まちがえやすい：${k*(m+1)} にすると ÷${k} が ${m+1} になってしまう。`],hint:`□ ÷ ${k} が「${m} あまり いくつ」になればいい？`}}
  /* ★4 */
  const t=g.i(0,2);
  if(t===0){/* （□○b）○c ＝ R */
    for(let tr=0;tr<300;tr++){const o=g.p(BIN.filter(o=>o.lin)),x=g.i(2,12),b=g.i(2,6),c=g.i(2,5);
      if(!o.ok(x,b))continue;const y=o.f(x,b);if(!o.ok(y,c))continue;const R=o.f(y,c);if(R>600||R<1)continue;
      const sols=[];for(let z=0;z<=300;z++){if(!o.ok(z,b))continue;const yy=o.f(z,b);if(o.ok(yy,c)&&o.f(yy,c)===R)sols.push(z)}if(sols.length!==1)continue;
      const[m2,c2]=o.lin.L(c),[m1,c1]=o.lin.L(b),l2=linTxt(m2,c2,R),l1=linTxt(m1,c1,y);
      return{q:`${o.def} と約束します。<br>（□${o.s}${b}）${o.s}${c} ＝ ${R} のとき、□にあてはまる数はいくつですか。`,ans:x,unit:'',
        ex:[`かっこの中（□${o.s}${b}）を ○ とおくと、○${o.s}${c} ＝ ${R}。外側から逆算する。`,`${o.e('○',c)} ＝ ${R} → ${l2.filter(Boolean).join('、').replace(/□/g,'○')}。`,
          `つぎに □${o.s}${b} ＝ ${y}：${o.e('□',b)} ＝ ${y} → ${l1.filter(Boolean).join('、')}。`,`たしかめ：${x}${o.s}${b} ＝ ${y}、${y}${o.s}${c} ＝ ${R}`],hint:'かっこの中をひとまとまり（○）と考えて、外側から逆算しよう。'}}}
  if(t===1){/* 〈n〉＝ s となる数の個数 */
    const two=g.r()<.6,lo=two?10:100,hi=two?99:g.p([199,299,999]),s=two?g.i(4,15):g.i(3,8),L=[];for(let n=lo;n<=hi;n++)if(dsum(n)===s)L.push(n);
    if(L.length<2)return this.gen(4,g);
    const rng=two?'2けたの整数':hi===999?'3けたの整数':`${lo}から${hi}までの整数`;
    const show=L.length<=14?L.join('、'):L.slice(0,8).join('、')+'、…、'+L[L.length-1];
    const by=[];if(!two)for(let h=1;h<=9;h++){const c=L.filter(n=>Math.floor(n/100)===h).length;if(c)by.push(`百の位が${h}：${c}こ`)}
    return{q:`〈n〉は、整数 n の各位の数をたした数とします（例：〈347〉＝14）。<br>${rng}で、〈n〉＝ ${s} となる n は何こありますか。`,ans:L.length,unit:'こ',
      ex:['考え方：上の位から順に決めて、もれなく書き出す。',two?`十の位を1から順に決めると、一の位は ${s} − 十の位（0〜9 のときだけ）。`:`百の位を決めると、のこり2けたの和が決まる。${by.join('、')}。`,`あてはまる数：${show}。全部で ${L.length}こ。`,'まちがえやすい：一の位が0の数や、同じ数字が2回出る数をわすれないこと。'],hint:'上の位から順に、書き出してみよう。'}}
  /* 《n》＝ k となる数の個数（範囲） */
  const k=g.p([2,2,3,4,6]),lo=g.i(1,30),hi=lo+g.i(20,40),L=[];for(let n=lo;n<=hi;n++)if(ndiv(n)===k)L.push(n);
  if(L.length<2||L.length>14)return this.gen(4,g);
  const why={2:'約数が2こ（1とその数だけ）の数は「素数」。',3:'約数が3こになるのは、素数を2回かけた数（4・9・25・49…）だけ。',4:'約数が4こになるのは、「素数×ちがう素数」か「素数を3回かけた数」。',6:'約数が6こになる数を、1つずつ約数を数えて調べる。'}[k];
  return{q:`《n》は、整数 n の約数の個数とします（例：《6》＝4）。<br>${lo}から${hi}までの整数で、《n》＝ ${k} となる n は何こありますか。`,ans:L.length,unit:'こ',
    ex:[why,`${lo}から${hi}までで調べると：${L.map(n=>{const d=[];for(let i=1;i<=n;i++)if(n%i===0)d.push(i);return`${n}（${d.join('・')}）`}).join('、')}。`,`全部で ${L.length}こ。`],hint:k===2?'1とその数しか約数がない数をさがそう。':'約数を、小さい順にペアで書き出そう。'}
 }}
);
})();
