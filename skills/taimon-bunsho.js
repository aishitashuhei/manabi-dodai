/* 単元：入試の大問（文章題）th6〜th10
   1つの設定（問題文）を共有して、（1）（2）（3）…と順に聞く大問。
   gen(l,g) では part = g.seed % P、base = floor(g.seed / P) とし、共通の設定は h = mk(base*7+l) だけから作る。
   こうすると同じ base の (1)(2)(3) は同じ設定になる。 */
(function(){'use strict';
const gcd=(a,b)=>b?gcd(b,a%b):a;
const lcm=(a,b)=>a/gcd(a,b)*b;
const red=(a,b)=>{const d=gcd(a,b);return[a/d,b/d]};
const red3=(a,b,c)=>{const d=gcd(gcd(a,b),c);return[a/d,b/d,c/d]};
const Q=(setup,part,sub)=>`${setup}<br><b>（${part+1}）</b> ${sub}`;
/* テープ図（せまい所の文字は消す） */
const tW=t=>[...String(t)].reduce((w,c)=>w+(c.charCodeAt(0)<128?10:17),0);
const tp=rows=>{const L=rows.some(r=>r.name)?70:6,max=Math.max(...rows.map(r=>r.segs.reduce((a,x)=>a+x.v,0))),sc=(540-L-10)/max;
  return tape(rows.map(r=>({...r,segs:r.segs.map(x=>x.t!==undefined&&x.t!==''&&x.v*sc<tW(x.t)+8?{...x,t:''}:x)})))};
/* 順列（n人のならび方）と、カードの配り方を作る（結果は覚えておく） */
const PERM={};
const perms=n=>PERM[n]||(PERM[n]=(function f(a){if(a.length<=1)return[a];const o=[];a.forEach((x,i)=>{for(const r of f([...a.slice(0,i),...a.slice(i+1)]))o.push([x,...r])});return o})([...Array(n)].map((_,i)=>i)));
const DEAL={};
/* 1〜2n のカードを n人に2まいずつ。結果は [[小,大],[小,大],…]（人の順） */
const deals=n=>DEAL[n]||(DEAL[n]=(function f(rest,k){if(!k)return[[]];const o=[];for(let i=0;i<rest.length;i++)for(let j=i+1;j<rest.length;j++){const r=rest.filter((_,t)=>t!==i&&t!==j);for(const s of f(r,k-1))o.push([[rest[i],rest[j]],...s])}return o})([...Array(2*n)].map((_,i)=>i+1),n));

/* ---------- th6 割合と比（やりとり・倍数算・相当算） ---------- */
const PAIRS=[{A:'姉',B:'妹'},{A:'兄',B:'弟'},{A:'ゆいさん',B:'まなさん'},{A:'さきさん',B:'りこさん'},{A:'はるなさん',B:'みおさん'}];
const app6=(st,A,B,x)=>st.ty==='sum'?(st.who?[A+x,B-x]:[A-x,B+x]):st.ty==='diff'?[A+st.dir*x,B+st.dir*x]:(st.who?[A,B+st.dir*x]:[A+st.dir*x,B]);
function desc6(st,known,nm){const W=st.who?nm.B:nm.A,O=st.who?nm.A:nm.B,X=st.yen;
  if(st.ty==='sum')return known?`${W}が${O}に${X}円あげた`:`${W}が${O}にいくらかお金をあげた`;
  if(st.ty==='diff')return st.dir>0?(known?`2人とも${X}円ずつおこづかいをもらった`:`2人とも同じ金額のおこづかいをもらった`):(known?`2人とも${X}円ずつ使った`:`2人とも同じねだんの本を1さつずつ買った`);
  return st.dir>0?(known?`${W}だけが${X}円もらった`:`${W}だけがおこづかいをもらった`):(known?`${W}だけが${X}円の買い物をした`:`${W}だけが買い物をした`)}
function ask6(st,nm){const W=st.who?nm.B:nm.A,O=st.who?nm.A:nm.B;
  if(st.ty==='sum')return`${W}が${O}にあげたお金は何円ですか。`;
  if(st.ty==='diff')return st.dir>0?'2人がそれぞれもらったおこづかいは何円ですか。':'本1さつのねだんは何円ですか。';
  return st.dir>0?`${W}がもらったおこづかいは何円ですか。`:`${W}が買い物で使ったお金は何円ですか。`}
/* 前の金額 A,B（円）が分かっていて、あとの比 r:s から、動いた金額を求める */
function solveU6(st,A,B,r,s,nm){const W=st.who?nm.B:nm.A;
  if(st.ty==='sum'){const S=A+B,u=S/(r+s),G=st.who?B:A,rg=st.who?s:r,ro=st.who?r:s,nG=rg*u,ans=G-nG;
    return{ans,right:`${G} − (${A} + ${B}) ÷ (${r} + ${s}) × ${rg}`,wr:[`(${A} + ${B}) ÷ (${r} + ${s}) × ${rg}`,`${G} − (${A} + ${B}) ÷ (${r} + ${s}) × ${ro}`,`${G} − ${G} ÷ ${r+s} × ${rg}`],
      hint:'お金をあげたりもらったりしても、2人の合計は変わらないよ。',
      ex:[`お金をあげたりもらったりしても、<b>2人の合計</b>は変わりません。合計は ${A} + ${B} = ${S}円です。`,
        `あとの比 ${r}:${s} では、合計の ${r+s}こ分が${S}円なので、1こ分は ${S} ÷ ${r+s} = ${u}円。あとの${W}は ${u} × ${rg} = ${nG}円です。`,
        `${W}があげたのは　${G} − ${nG} = ${ans}円（たしかめ：あとの2人は ${r*u}円と${s*u}円で、${r}:${s}）`]}}
  if(st.ty==='diff'){const hiA=A>B,hi=hiA?A:B,lo=hiA?B:A,rh=hiA?r:s,rl=hiA?s:r,D=hi-lo,dd=rh-rl,u=D/dd,nA=r*u,ans=Math.abs(nA-A);
    const base=`(${hi} − ${lo}) ÷ (${rh} − ${rl}) × ${r}`;
    return{ans,right:st.dir>0?`${base} − ${A}`:`${A} − ${base}`,wr:[base,st.dir>0?`(${A} + ${B}) ÷ (${r} + ${s}) × ${r} − ${A}`:`${A} − (${A} + ${B}) ÷ (${r} + ${s}) × ${r}`,`(${hi} − ${lo}) ÷ (${rh} − ${rl})`],
      hint:'2人とも同じ金額だけ変わるとき、2人の差は変わらないよ。',
      ex:[`2人とも同じ金額だけ${st.dir>0?'ふえても':'へっても'}、<b>2人の差</b>は変わりません。差は ${hi} − ${lo} = ${D}円です。`,
        `あとの比 ${r}:${s} の差 ${dd}こ分が${D}円なので、1こ分は ${D} ÷ ${dd} = ${u}円。あとの${nm.A}は ${u} × ${r} = ${nA}円です。`,
        st.dir>0?`もらったおこづかいは　${nA} − ${A} = ${ans}円`:`本のねだんは　${A} − ${nA} = ${ans}円`]}}
  const Wv=st.who?B:A,Ov=st.who?A:B,rw=st.who?s:r,ro=st.who?r:s,O=st.who?nm.A:nm.B,u=Ov/ro,nW=rw*u,ans=Math.abs(nW-Wv);
  return{ans,right:st.dir>0?`${Ov} ÷ ${ro} × ${rw} − ${Wv}`:`${Wv} − ${Ov} ÷ ${ro} × ${rw}`,wr:[`${Ov} ÷ ${ro} × ${rw}`,st.dir>0?`(${A} + ${B}) ÷ (${r} + ${s}) × ${rw} − ${Wv}`:`${Wv} − (${A} + ${B}) ÷ (${r} + ${s}) × ${rw}`,st.dir>0?`${Ov} ÷ ${rw} × ${ro} − ${Wv}`:`${Wv} − ${Ov} ÷ ${rw} × ${ro}`],
    hint:`${W}だけのお金が変わったとき、${O}のお金は変わらないよ。`,
    ex:[`${W}だけのお金が変わったので、<b>${O}の所持金（${Ov}円）</b>は変わりません。`,
      `あとの比で${O}は${ro}こ分なので、1こ分は ${Ov} ÷ ${ro} = ${u}円。あとの${W}は ${u} × ${rw} = ${nW}円です。`,
      st.dir>0?`もらったおこづかいは　${nW} − ${Wv} = ${ans}円`:`買い物で使ったのは　${Wv} − ${nW} = ${ans}円`]}}
/* 動いた金額 x（円）が分かっていて、はじめの比 p:q・あとの比 r:s から、はじめのAを求める（変わらないものの比をそろえる） */
function align6(st,p,q,r,s){let L,k0,k1;
  if(st.ty==='sum'){L=lcm(p+q,r+s);k0=L/(p+q);k1=L/(r+s)}
  else if(st.ty==='diff'){const d0=Math.abs(p-q),d1=Math.abs(r-s);L=lcm(d0,d1);k0=L/d0;k1=L/d1}
  else if(st.who===0){L=lcm(q,s);k0=L/q;k1=L/s}else{L=lcm(p,r);k0=L/p;k1=L/r}
  const a0=p*k0,b0=q*k0,a1=r*k1,b1=s*k1,useB=st.ty==='one'&&st.who===1,dp=useB?Math.abs(b0-b1):Math.abs(a0-a1);return{a0,b0,a1,b1,dp,useB,L}}
function solveI6(st,p,q,r,s,x,nm){const al=align6(st,p,q,r,s),{a0,b0,a1,b1,dp,useB}=al,u=x/dp,ans=a0*u;
  const c0=useB?b0:a0,c1=useB?b1:a1,hi=Math.max(c0,c1),lo=Math.min(c0,c1),rc0=useB?q:p,rc1=useB?s:r,cp=useB?nm.B:nm.A;
  const inv=st.ty==='sum'?['お金をあげたりもらったりしても、<b>2人の合計</b>は変わりません',`比の<b>合計</b>を${al.L}にそろえます`]:
    st.ty==='diff'?['2人とも同じ金額だけ変わるので、<b>2人の差</b>は変わりません',`比の<b>差</b>を${al.L}にそろえます`]:
    [`${st.who?nm.B:nm.A}だけが変わるので、<b>${st.who?nm.A:nm.B}の所持金</b>は変わりません`,`${st.who?nm.A:nm.B}の比の数を${al.L}にそろえます`];
  const wr=[`${x} ÷ (${hi} − ${lo}) × ${a1}`,`${x} ÷ (${p} + ${q}) × ${p}`];if(rc0!==rc1)wr.unshift(`${x} ÷ (${Math.max(rc0,rc1)} − ${Math.min(rc0,rc1)}) × ${p}`);
  return{ans,right:`${x} ÷ (${hi} − ${lo}) × ${a0}`,wr,hint:'何が変わらないかを見つけて、その比の数をそろえよう。',
    ex:[`${inv[0]}。${inv[1]}：はじめ ${p}:${q} = ${a0}:${b0}、あと ${r}:${s} = ${a1}:${b1}`,
      `${cp}は ${c0}こ分 → ${c1}こ分 で、${hi} − ${lo} = ${dp}こ分 変わりました。これが ${x}円なので、1こ分は ${x} ÷ ${dp} = ${u}円`,
      `はじめの${nm.A}は ${a0}こ分なので　${u} × ${a0} = ${ans}円（比をそろえないで ${p} や ${r} のまま使うのはまちがい）`]}}
function th6A(l,h,g,part){
  const nm=h.p(PAIRS),m=l===1?h.p([10,50,100]):h.p([10,20,50,100]),lim=[0,8,10,12,13][l];
  const types=l===1?['sum','diff']:l===2?['sum','diff','one']:h.sh(['sum','diff','one']);
  const okR=(a,b)=>{if(a<=0||b<=0||a===b)return false;const[x,y]=red(a,b);return x<=lim&&y<=lim};
  let st0,steps,S;
  for(let t=0;t<400;t++){
    let p,q;do{p=h.i(1,lim);q=h.i(1,lim)}while(p===q||gcd(p,q)!==1);
    const k=h.i(2,l===1?6:9);let A=p*k,B=q*k;S=[[A,B]];steps=[];let fail=false;
    for(let i=0;i<types.length;i++){const st={ty:types[i],who:h.i(0,1),dir:h.r()<.55?1:-1};if(st.ty==='one'&&h.r()<.6)st.dir=-1;
      const cand=[];
      for(let x=1;x<=30;x++){const[A2,B2]=app6(st,A,B,x);if(!okR(A2,B2))continue;
        const[r0,s0]=red(A,B),[r1,s1]=red(A2,B2);if(r0===r1&&s0===s1)continue;
        if(st.ty==='diff'&&(A-B)*(A2-B2)<=0)continue;
        if(i===0&&l>1){const al=align6(st,r0,s0,r1,s1);const k0=al.a0/r0,k1=al.a1/r1;if(Math.max(al.a0,al.b0,al.a1,al.b1)>60||(A*m)%al.a0||(l===2?k0===1&&k1===1:(k0===1||k1===1)))continue}
        cand.push(x)}
      if(!cand.length){fail=true;break}
      st.x=h.p(cand);st.yen=st.x*m;[A,B]=app6(st,A,B,st.x);S.push([A,B]);steps.push(st)}
    if(!fail)break}
  const Y=S.map(([a,b])=>[a*m,b*m]),R=S.map(([a,b])=>red(a,b));
  const rt=i=>`${R[i][0]}:${R[i][1]}`;
  let setup;
  if(l===1)setup=`${nm.A}と${nm.B}は、2人合わせて${Y[0][0]+Y[0][1]}円持っていて、${nm.A}と${nm.B}の所持金の比は ${rt(0)} です。このあと、${desc6(steps[0],false,nm)}ところ、2人の所持金の比は ${rt(1)} になりました。さらに、${desc6(steps[1],false,nm)}ところ、2人の所持金の比は ${rt(2)} になりました。`;
  else setup=`はじめ、${nm.A}と${nm.B}の所持金の比は ${rt(0)} でした。まず、${desc6(steps[0],true,nm)}ところ、2人の所持金の比は ${rt(1)} になりました。次に、${desc6(steps[1],false,nm)}ところ、比は ${rt(2)} になりました。最後に、${desc6(steps[2],false,nm)}ところ、比は ${rt(3)} になりました。`;
  let sol,ask;
  if(part===0){ask=`はじめに${nm.A}が持っていたお金は何円ですか。`;
    if(l===1){const T=Y[0][0]+Y[0][1],[p,q]=R[0],u=T/(p+q);
      sol={ans:Y[0][0],right:`${T} ÷ (${p} + ${q}) × ${p}`,wr:[`${T} ÷ ${p}`,`${T} ÷ (${p} + ${q}) × ${q}`,`${T} × ${p} ÷ ${q}`],hint:`合わせて${T}円を ${p}:${q} に分けるよ。`,
        ex:[`${p}:${q} に分けると、全体は <b>${p} + ${q} = ${p+q}こ分</b>です。`,`1こ分は ${T} ÷ ${p+q} = ${u}円なので、${nm.A}は ${u} × ${p} = ${Y[0][0]}円`]}}
    else sol=solveI6(steps[0],R[0][0],R[0][1],R[1][0],R[1][1],steps[0].yen,nm)}
  else{const i=l===1?part-1:part,st=steps[i];ask=ask6(st,nm);
    sol=solveU6(st,Y[i][0],Y[i][1],R[i+1][0],R[i+1][1],nm);
    sol.ex=[`${part===1&&l>1?`（1）から、はじめは ${nm.A} ${Y[0][0]}円、${nm.B} ${Y[0][1]}円。そのあとは ${nm.A} ${Y[i][0]}円、${nm.B} ${Y[i][1]}円です。`:`（${part}）までで、このときの所持金は ${nm.A} ${Y[i][0]}円、${nm.B} ${Y[i][1]}円です。`}`,...sol.ex].slice(0,4)}
  return{q:Q(setup,part,ask),...choose(g,sol.right,sol.wr),ans:sol.ans,unit:'円',hint:sol.hint,ex:sol.ex}}
function th6B(l,h,g,part){
  const book=h.r()<.5,m1=l===4&&h.r()<.6,m2=l===4&&(!m1||h.r()<.5);
  let a,b,d,e,K,c,M,f,N,D1,R1,D2,R;
  for(let t=0;t<5000;t++){
    b=h.p([3,4,5,6]);a=h.i(1,b-1);e=h.p([3,4,5]);d=h.i(1,e-1);if(gcd(a,b)!==1||gcd(d,e)!==1)continue;
    K=h.i(6,l===4?30:20);c=h.i(2,l===4?30:18);N=b*K;D1=a*K+(m1?-c:c);R1=N-D1;if(D1<=0||R1<=0||R1%e)continue;
    M=R1/e;f=h.i(1,Math.max(1,M));D2=d*M+(m2?-f:f);R=R1-D2;
    if(D2<=0||R<=0)continue;
    /* 3つの量がかたよりすぎないように */
    if(Math.min(D1,D2,R)*12<N||(m1&&c>=a*K)||(m2&&f>=d*M))continue;
    break}
  const sc=book?h.p([1,2]):h.p([10,50,100]),U=book?'ページ':'円',nm=h.p(['ゆい','あおい','りこ','さき','はるな','みお']);
  const v=x=>x*sc;
  const L=book?{d1:'1日目に読んだ分',d2:'2日目に読んだ分',bef:'2日目に読む前の残り',st:'1日目のあとの残り',all:'本のページ数'}:{d1:'くつの代金',d2:'本の代金',bef:'本を買う前の残り',st:'くつを買ったあとの残り',all:'はじめの所持金'};
  const p1=m1?`全体の${a}/${b}より${v(c)}${U}少なく`:`全体の${a}/${b}より${v(c)}${U}多く`,p2=m2?`残りの${d}/${e}より${v(f)}${U}少なく`:`残りの${d}/${e}より${v(f)}${U}多く`;
  const setup=book?`${nm}さんは、ある本を3日間で読み終えました。1日目は${p1}読み、2日目は${p2}読んだところ、残りは${v(R)}ページになったので、3日目に残りを全部読みました。`
    :`${nm}さんは、持っていたお金で買い物をしました。まず${p1.replace('全体','所持金')}使ってくつを買い、次に${p2.replace('残り','残ったお金')}使って本を買ったところ、${v(R)}円残りました。`;
  const fig=!m1&&!m2?tp([{name:'全体',top:`全体 ？${U}`,under:[0,1,book?'1日目':'くつ'],segs:[{v:a*K,t:`${a}/${b}`,c:2},{v:c,t:`${v(c)}`,c:2},{v:R1,t:'残り'}]},
    {name:'残り',under:[0,1,book?'2日目':'本'],segs:[{v:d*M,t:`${d}/${e}`,c:2},{v:f,t:`${v(f)}`,c:2},{v:R,t:`${v(R)}`}]}]):undefined;
  const sg2=m2?'−':'+',sg1=m1?'−':'+';
  if(part===0){const X=v(m2?R-f:R+f);
    return{q:Q(setup,part,book?'2日目に読む前に残っていたのは何ページですか。':'本を買う前に残っていたお金は何円ですか。'),fig,
      ...choose(g,`(${v(R)} ${sg2} ${v(f)}) ÷ (${e} − ${d}) × ${e}`,[`(${v(R)} ${m2?'+':'−'} ${v(f)}) ÷ (${e} − ${d}) × ${e}`,`(${v(R)} ${sg2} ${v(f)}) ÷ ${e} × ${d}`,`(${v(R)} ${sg2} ${v(f)}) ÷ ${d} × ${e}`]),ans:v(R1),unit:U,
      hint:'後ろから考えよう。残りの何分のいくつにあたるかな？',
      ex:[`線分図で<b>後ろから</b>考えます。${L.d2}は「残りの${d}/${e}」より${v(f)}${U}${m2?'少ない':'多い'}ので、${v(R)} ${sg2} ${v(f)} = ${X}${U}が、残りの <b>${e-d}/${e}</b>（${e}こ分のうち${e-d}こ分）にあたります。`,
        `${L.bef}は　${X} ÷ ${e-d} × ${e} = ${v(R1)}${U}`,`たしかめ：${v(R1)}の${d}/${e}は${v(d*M)}、${m2?'それより':'それに'}${v(f)}${m2?'少ない':'多い'}${v(D2)}${U}を使うと、残りは${v(R)}${U}。`]}}
  if(part===1){const X=v(m1?R1-c:R1+c);
    return{q:Q(setup,part,book?'この本は全部で何ページですか。':`${nm}さんがはじめに持っていたお金は何円ですか。`),fig,
      ...choose(g,`(${v(R1)} ${sg1} ${v(c)}) ÷ (${b} − ${a}) × ${b}`,[`(${v(R1)} ${m1?'+':'−'} ${v(c)}) ÷ (${b} − ${a}) × ${b}`,`(${v(R1)} ${sg1} ${v(c)}) ÷ ${b} × ${a}`,`(${v(R1)} ${sg1} ${v(c)}) ÷ ${a} × ${b}`]),ans:v(N),unit:U,
      hint:'（1）の答えを使って、もう1つ前にもどろう。',
      ex:[`（1）から、${L.st}は${v(R1)}${U}です。`,`${L.d1}は全体の${a}/${b}より${v(c)}${U}${m1?'少ない':'多い'}ので、${v(R1)} ${sg1} ${v(c)} = ${X}${U}が全体の <b>${b-a}/${b}</b> にあたります。`,`${L.all}は　${X} ÷ ${b-a} × ${b} = ${v(N)}${U}`]}}
  const[x,y,z]=red3(D1,D2,R);
  return{q:Q(setup,part,book?'1日目・2日目・3日目に読んだページ数の比を、いちばん簡単な整数の比で答えなさい。':'くつの代金・本の代金・残ったお金の比を、いちばん簡単な整数の比で答えなさい。'),fig,
    fields:[{u:':',a:x},{u:':',a:y},{u:'',a:z}],ansText:`${x}:${y}:${z}`,hint:'（1）（2）から、それぞれの量を出してから比にしよう。',
    ex:[`（2）から全体は${v(N)}${U}。${L.d1}は ${v(N)} − ${v(R1)} = ${v(D1)}${U}、${L.d2}は ${v(R1)} − ${v(R)} = ${v(D2)}${U}、${book?'3日目':'残り'}は${v(R)}${U}です。`,
      `${v(D1)}:${v(D2)}:${v(R)} の3つの数を、同じ数（${v(gcd(gcd(D1,D2),R))}）でわって　${x}:${y}:${z}`]}}

/* ---------- th7 会話文（数のきまり） ---------- */
const ME='<b>めぐみ</b>',IZ='<b>いずみ</b>';
const dotFig=()=>{let s='';const n=5,x0=190,y0=20,d=32;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const k=Math.max(i,j);s+=`<circle cx="${x0+j*d}" cy="${y0+(n-1-i)*d}" r="11" class="${k%2?'s2':'s1'}"/>`}
  for(let k=0;k<n;k++)s+=T(x0+k*d,y0+(n-1)*d+38,`${2*k+1}こ`);
  s+=T(x0-24,y0+(n-1)*d+38,'L字の数','','end');
  return svg(540,y0+n*d+30,s)};
const calFig=(mo,s0,D,box,kind)=>{const cw=72,x0=18,rh=34,top=40;let s='';const W='日月火水木金土';
  for(let c=0;c<7;c++)s+=T(x0+cw*c+cw/2,26,W[c]);
  if(box){const pos=dd=>[(s0+dd-1)%7,Math.floor((s0+dd-1)/7)],[cc,rr]=pos(box);
    s+=`<rect x="${x0+(cc-1)*cw+3}" y="${top+(rr-1)*rh+3}" width="${3*cw-6}" height="${3*rh-6}" class="gh"/>`}
  for(let dd=1;dd<=D;dd++){const c=(s0+dd-1)%7,r=Math.floor((s0+dd-1)/7);s+=T(x0+cw*c+cw/2,top+r*rh+23,dd)}
  const rows=Math.ceil((s0+D)/7);return svg(540,top+rows*rh+8,s)};
const digs=n=>String(n).split('').map(Number);
function th7(l,h,g,part){
  const topics=l<=2?['odd','d9','cal']:['odd','d9','d11','cal'],tp7=h.p(topics);
  if(tp7==='odd'){
    const R=[0,[6,12],[10,20],[14,30],[20,45]][l],n1=h.i(...R);let n2;do{n2=h.i(R[0]+2,R[1]+6)}while(n2===n1);const K=2*n2-1;
    const setup=`${ME}「1 + 3 = 4、1 + 3 + 5 = 9、1 + 3 + 5 + 7 = 16 になったよ。」<br>${IZ}「4 = 2 × 2、9 = 3 × 3、16 = 4 × 4 だね。1から順に奇数をたすと、たした奇数のこ数を2回かけた数になるのかな。」<br>${ME}「図のように、ご石を正方形にならべて、L字の形に分けてみると分かりやすいよ。」<br>${IZ}「それなら、1から順に奇数を${n1}こたすと、和は【ア】になるね。」<br>${ME}「1 + 3 + 5 + … + ${K} なら、たした奇数は【イ】こだから、和は【ウ】だね。」`;
    const fig=dotFig(),base={fig,showFig:1};
    if(part===0)return{...base,q:Q(setup,part,'【ア】にあてはまる数を答えなさい。'),ans:n1*n1,unit:'',
      ex:[`1から順に奇数を${n1}こたすと、ご石は たて${n1}こ・横${n1}この正方形にならびます。`,`和は　${n1} × ${n1} = ${n1*n1}`]};
    if(part===1)return{...base,q:Q(setup,part,'【イ】【ウ】にあてはまる数を答えなさい。'),fields:[{u:'（イ）',a:n2},{u:'（ウ）',a:n2*n2}],ansText:`イ ${n2}、ウ ${n2*n2}`,
      ex:[`${K}は何番目の奇数かを考えます。奇数は「2 × □ − 1」なので、□ = (${K} + 1) ÷ 2 = ${n2}。たした奇数は${n2}こです。`,`和は　${n2} × ${n2} = ${n2*n2}`,'たした数の「こ数」を、最後の数（'+K+'）とまちがえないこと。']};
    if(part===2){const kind=l===1?'over':l===2?'range':l===3?h.p(['range','consec']):h.p(['even','consec']);
      if(kind==='over'){let S;do{S=h.i(30,220)}while(Number.isInteger(Math.sqrt(S)));const n=Math.floor(Math.sqrt(S))+1;
        return{...base,q:Q(setup,part,`1から順に奇数をたしていくとき、和がはじめて${S}より大きくなるのは、どの奇数までたしたときですか。`),ans:2*n-1,unit:'',
          ex:[`和は「こ数 × こ数」です。${n-1} × ${n-1} = ${(n-1)*(n-1)}は${S}以下、${n} × ${n} = ${n*n}ではじめて${S}をこえます。`,`${n}こ目の奇数は　2 × ${n} − 1 = ${2*n-1}`]}}
      if(kind==='range'){const i=h.i(2,l===2?8:12),j=i+h.i(4,l===2?12:20),a=2*i+1,b=2*j-1;
        return{...base,q:Q(setup,part,`${a} + ${a+2} + ${a+4} + … + ${b} を計算しなさい。`),ans:j*j-i*i,unit:'',
          ex:[`1から${b}までの奇数の和から、1から${a-2}までの奇数の和をひきます。`,`${b}は${j}番目の奇数なので、1から${b}までの和は ${j} × ${j} = ${j*j}。${a-2}は${i}番目なので、1から${a-2}までの和は ${i} × ${i} = ${i*i}。`,`${j*j} − ${i*i} = ${j*j-i*i}`]}}
      if(kind==='consec'){const m=h.i(4,l===4?12:9),s=2*h.i(3,l===4?40:20)+1,X=m*(s+m-1);
        return{...base,q:Q(setup,part,`となり合う奇数を${m}こたすと${X}になりました。いちばん小さい奇数はいくつですか。`),ans:s,unit:'',
          ex:[`となり合う奇数は2ずつ大きくなるので、${m}この平均は「まん中」の大きさです。平均は ${X} ÷ ${m} = ${X/m}。`,`いちばん小さい数は、平均より ${m} − 1 = ${m-1} 小さいので　${X/m} − ${m-1} = ${s}`,`たしかめ：${s} + ${s+2} + … + ${s+2*(m-1)}（${m}こ）の和は ${X}`]}}
      const n=h.i(10,40),E=2*n;
      return{...base,q:Q(setup,part,`この考えを使って、2 + 4 + 6 + … + ${E} を計算しなさい。`),ans:n*n+n,unit:'',
        ex:[`2 + 4 + … + ${E} は、1 + 3 + … + ${E-1} の${n}この数に、それぞれ1ずつたしたものです。`,`1 + 3 + … + ${E-1} = ${n} × ${n} = ${n*n}。1を${n}こたして　${n*n} + ${n} = ${n*n+n}`]}}
    return{...base,q:Q(setup,part,'1から順に奇数をたすと、和がいつも「たした奇数のこ数」を2回かけた数になります。その理由を、図のご石のならべ方を使って説明しなさい。'),
      self:{model:'1から順に奇数をたすことは、図のように、ご石を1こ、3こ、5こ…とL字の形に足して、正方形を1まわりずつ大きくしていくことと同じです。たて・横□この正方形のまわりにL字の形で足すご石は（□ + □ + 1）こで、これはつぎの奇数になっています。だから奇数を□こたすと、ご石はたて□こ・横□この正方形にならび、和（ご石の数）は □ × □ になります。',
        points:['奇数を1つたすことが、正方形をL字の形で1まわり大きくすることだと書けている','□こたすと、1辺が□この正方形になると書けている','だから和は □ × □（たした奇数のこ数を2回かけた数）になる、と結論まで書けている']},
      ex:['ご石の図で、L字の形の部分が 1こ、3こ、5こ、7こ…と、つぎつぎの奇数になっていることに注目します。','L字を足すたびに正方形の1辺が1こずつ長くなるので、□こ足すと □ × □ の正方形になります。']}}
  if(tp7==='d9'||tp7==='d11'){const dv=tp7==='d9'?9:11,big=l>=3;
    const N=(()=>{for(;;){const x=dv*h.i(Math.ceil((big?10000:1000)/dv),Math.floor((big?99999:9999)/dv));const s=digs(x);if(dv===11&&!big)return x;if(dv===11){const e=s.filter((_,i)=>(s.length-1-i)%2===0).reduce((a,b)=>a+b,0),o=s.filter((_,i)=>(s.length-1-i)%2===1).reduce((a,b)=>a+b,0);if(e!==o||h.r()<.3)return x}else return x}})();
    const ok=x=>x%dv===0;
    let pat,bl;
    for(;;){const ds=[h.i(1,9),h.i(0,9),h.i(0,9),h.i(0,9)],pos=h.i(0,3),sols=[];
      for(let x=pos===0?1:0;x<=9;x++){const t=[...ds];t[pos]=x;if(ok(+t.join('')))sols.push(x)}
      if(sols.length===1){pat=ds.map((v,i)=>i===pos?'□':v).join('');bl=sols[0];break}}
    const five=[h.i(1,9),h.i(0,9),h.i(0,9)],fivePat=`${five[0]}□${five[1]}□${five[2]}`;let best=-1,cnt=0;
    for(let x=0;x<=9;x++)for(let y=0;y<=9;y++){const v=+`${five[0]}${x}${five[1]}${y}${five[2]}`;if(ok(v)){cnt++;if(v>best)best=v}}
    const sD=digs(N),dsum=sD.reduce((a,b)=>a+b,0),L=sD.length;
    const odd=sD.filter((_,i)=>(L-1-i)%2===0).reduce((a,b)=>a+b,0),even=sD.filter((_,i)=>(L-1-i)%2===1).reduce((a,b)=>a+b,0);
    const setup=dv===9?`${ME}「9の倍数には『各位の数をすべてたした和が、9の倍数になる』というきまりがあるんだって。」<br>${IZ}「本当かな。${N} は 9 × ${N/9} だから9の倍数だね。各位の数をたすと【ア】で、たしかに9の倍数になっているよ。」<br>${ME}「このきまりを使うと、4けたの数 ${pat} が9の倍数になるとき、□に入る数字は【イ】だと分かるね。」`
      :`${ME}「11の倍数には『一の位から1つおきにとった位（一の位・百の位・万の位…）の数の和と、残りの位の数の和の差が、0か11の倍数になる』というきまりがあるんだって。」<br>${IZ}「${N} は 11 × ${N/11} だね。一の位・百の位${L>=5?'・万の位':''}の数の和は【ア】、十の位・千の位の数の和は【イ】。差を計算すると、たしかに0か11の倍数になっているね。」<br>${ME}「じゃあ、4けたの数 ${pat} が11の倍数になるとき、□に入る数字は【ウ】だね。」`;
    if(part===0){if(dv===9)return{q:Q(setup,part,'【ア】にあてはまる数を答えなさい。'),ans:dsum,unit:'',ex:[`${sD.join(' + ')} = ${dsum}`,`${dsum} = 9 × ${dsum/9} なので、たしかに9の倍数です。`]};
      return{q:Q(setup,part,'【ア】【イ】にあてはまる数を答えなさい。'),fields:[{u:'（ア）',a:odd},{u:'（イ）',a:even}],ansText:`ア ${odd}、イ ${even}`,
        ex:[`一の位から数えて1つおき（一の位・百の位${L>=5?'・万の位':''}）は ${sD.filter((_,i)=>(L-1-i)%2===0).join(' + ')} = ${odd}`,`残り（十の位・千の位）は ${sD.filter((_,i)=>(L-1-i)%2===1).join(' + ')} = ${even}。差は ${Math.abs(odd-even)} です。`]}}
    if(part===1){const known=pat.replace('□','').split('').map(Number);
      if(dv===9){const s=known.reduce((a,b)=>a+b,0);return{q:Q(setup,part,'【イ】にあてはまる数字を答えなさい。'),ans:bl,unit:'',
        ex:[`□以外の数の和は ${known.join(' + ')} = ${s}。□をたして9の倍数（9、18、27…）になればよいです。`,`${s} + ${bl} = ${s+bl} になる □ = ${bl} だけが、0〜9 の中であてはまります。`]}}
      const pd=pat.split(''),o2=[1,3].map(i=>pd[i]).join(' + '),e2=[0,2].map(i=>pd[i]).join(' + ');
      return{q:Q(setup,part,'【ウ】にあてはまる数字を答えなさい。'),ans:bl,unit:'',
        ex:[`4けたの数では、一の位と百の位の和（${o2}）と、十の位と千の位の和（${e2}）の差が、0か11の倍数になればよいです。`,`□ = ${bl} のとき ${pat.replace('□',bl)} = 11 × ${+pat.replace('□',bl)/11} で、0〜9 の中ではこれだけがあてはまります。`]}}
    if(part===2){if(l<=2)return{q:Q(setup,part,`5けたの数 ${fivePat} の2つの□に数字を1つずつ入れて、${dv}の倍数をつくります（同じ数字を入れてもかまいません）。できる数のうち、いちばん大きい数を答えなさい。`),ans:best,unit:'',
        ex:[dv===9?`□以外の和は ${five.join(' + ')} = ${five[0]+five[1]+five[2]}。2つの□の和を、全体が9の倍数になるように決めます。`:`11の倍数のきまり（1つおきの位の和の差）を使って、2つの□を決めます。`,`大きい数にするには、上の位（左の□）をできるだけ大きくします。すると ${best} になります。`]};
      return{q:Q(setup,part,`5けたの数 ${fivePat} の2つの□に数字を1つずつ入れて、${dv}の倍数をつくります（同じ数字を入れてもかまいません）。${dv}の倍数は全部で何こできますか。`),ans:cnt,unit:'こ',
        ex:[dv===9?`□以外の和は ${five[0]+five[1]+five[2]}。2つの□の和が、全体を9の倍数にする数（${[...new Set(Array.from({length:19},(_,s)=>s).filter(s=>(five[0]+five[1]+five[2]+s)%9===0))].join('か')}）になればよいです。`:`□は十の位と千の位で、どちらも「残りの位」のほうです。一の位・百の位・万の位の和は ${five[2]+five[1]+five[0]} なので、2つの□の和との差が0か11の倍数になればよいです。`,
          `左の□を0から9まで順に決めて、右の□が何通りあるか数えると、全部で${cnt}こです。`]}}
    const w=sD,tens=w.map((_,i)=>10**(L-1-i));
    if(dv===9)return{q:Q(setup,part,`9の倍数かどうかを、各位の数の和で調べられるのはなぜですか。${N} を例にして説明しなさい。`),
      self:{model:`${N} = ${w.map((x,i)=>`${x} × ${tens[i]}`).join(' + ')} です。${tens.slice(0,-1).map(t=>`${t} = ${t-1} + 1`).join('、')} なので、${N} = ${w.slice(0,-1).map((x,i)=>`${x} × ${tens[i]-1}`).join(' + ')} + (${w.join(' + ')}) と書けます。${tens.slice(0,-1).map(t=>t-1).join('、')} はどれも9の倍数なので、前の部分は9の倍数です。だから、残りの「各位の数の和」が9の倍数なら、${N} も9の倍数になります。`,
        points:['数を「各位の数 × 1000、100、10…」の和に分けている','1000 = 999 + 1 のように、999・99・9（9の倍数）と1に分けている','9の倍数の部分をのぞくと各位の数の和が残るので、それが9の倍数ならよい、と結論まで書けている']},
      ex:['10 = 9 + 1、100 = 99 + 1、1000 = 999 + 1 のように、位の大きさは「9の倍数 + 1」になっています。','だから各位の数 × 位の大きさ は「9の倍数 + 各位の数」となり、9の倍数の部分をのぞくと各位の数の和だけが残ります。']};
    const sgn=i=>(L-1-i)%2===0?'+':'−';
    return{q:Q(setup,part,`11の倍数かどうかを、1つおきの位の数の和の差で調べられるのはなぜですか。${N} を例にして説明しなさい。`),
      self:{model:`${N} = ${w.map((x,i)=>`${x} × ${tens[i]}`).join(' + ')} です。${tens.slice(0,-1).map(t=>{const k=Math.round(Math.log10(t));return k%2?`${t} = ${t+1} − 1`:`${t} = ${t-1} + 1`}).join('、')} で、${tens.slice(0,-1).map(t=>Math.round(Math.log10(t))%2?t+1:t-1).join('、')} はどれも11の倍数です。だから ${N} は「11の倍数」と「${w.map((x,i)=>`${sgn(i)} ${x}`).join(' ').replace(/^\+ /,'')}」に分けられます。後ろの部分は（一の位・百の位${L>=5?'・万の位':''}の和）−（十の位・千の位の和）なので、これが0か11の倍数なら、${N} も11の倍数になります。`,
        points:['数を「各位の数 × 位の大きさ」の和に分けている','10 = 11 − 1、100 = 99 + 1、1000 = 1001 − 1 のように、11の倍数と ±1 に分けている','11の倍数の部分をのぞくと「1つおきの位の和の差」が残るので、それが0か11の倍数ならよい、と書けている']},
      ex:['10 = 11 − 1、100 = 99 + 1、1000 = 1001 − 1、10000 = 9999 + 1 で、11、99、1001、9999 はどれも11の倍数です。','だから位の大きさは「11の倍数 − 1」と「11の倍数 + 1」が交互になり、11の倍数の部分をのぞくと、1つおきの位の和の差が残ります。']}}
  /* カレンダー */
  const mo=h.i(1,12),D=[4,6,9,11].includes(mo)?30:mo===2?28:31,s0=h.i(0,6);
  const col=d=>(s0+d-1)%7,okC=d=>col(d)>0&&col(d)<6&&d-8>=1&&d+8<=D;
  const cs=[];for(let d=1;d<=D;d++)if(okC(d))cs.push(d);
  const c0=h.p(cs);let c2;do{c2=h.p(cs)}while(c2===c0);const S2=9*c2;
  const setup=`${ME}「${mo}月のカレンダーで、図のように 3 × 3 の正方形で9この数をかこんでみたよ。」<br>${IZ}「まん中の数は${c0}だね。9この数をぜんぶたすと【ア】になるよ。」<br>${ME}「あれ、まん中の数の9倍になってる！ それなら、別の場所を 3 × 3 でかこんで合計が${S2}になったとき、かこんだ中でいちばん左上の数は【イ】だね。」`;
  const fig=calFig(mo,s0,D,c0),base={fig,showFig:1};
  if(part===0)return{...base,q:Q(setup,part,'【ア】にあてはまる数を答えなさい。'),ans:9*c0,unit:'',
    ex:[`まん中が${c0}のとき、上下は ${c0-7} と ${c0+7}、左右は ${c0-1} と ${c0+1}、ななめは ${c0-8}・${c0+8}・${c0-6}・${c0+6} です。`,`向かい合う2つをたすとどれも ${c0*2} なので、合計は ${c0*2} × 4 + ${c0} = ${9*c0}`]};
  if(part===1)return{...base,q:Q(setup,part,'【イ】にあてはまる数を答えなさい。'),ans:c2-8,unit:'',
    ex:[`合計はまん中の数の9倍なので、まん中は　${S2} ÷ 9 = ${c2}`,`左上はまん中より1週間と1日前（7 + 1 = 8 小さい）なので　${c2} − 8 = ${c2-8}`]};
  if(part===2){
    if(l<=2){const mx=Math.max(...cs);return{...base,q:Q(setup,part,`このカレンダーで、3 × 3 の正方形で9この数をかこみます。合計がいちばん大きくなるときの合計を答えなさい。`),ans:9*mx,unit:'',
      ex:['合計はまん中の数の9倍なので、まん中の数ができるだけ大きくなるかこみ方をさがします。',`まん中は日曜・土曜の列ではいけません。また、まん中より8大きい数（右下）がカレンダーにないといけません。条件に合うまん中の最大は${mx}なので、合計は ${mx} × 9 = ${9*mx}`]}}
    const two=l===3||h.r()<.5;
    if(two){const as=[];for(let d=1;d+8<=D;d++)if(col(d)<6)as.push(d);const a=h.p(as),X=4*a+16;
      return{...base,q:Q(setup,part,`今度は 2 × 2 の正方形で4この数をかこんだところ、合計は${X}になりました。かこんだ4この数のうち、いちばん大きい数を答えなさい。`),ans:a+8,unit:'',
        ex:[`左上の数を□とすると、4この数は □、□ + 1、□ + 7、□ + 8 で、合計は □ × 4 + 16 です。`,`□ × 4 = ${X} − 16 = ${X-16} より □ = ${a}。いちばん大きいのは右下の　${a} + 8 = ${a+8}`]}}
    const cr=[];for(let d=8;d+7<=D;d++)if(col(d)>0&&col(d)<6)cr.push(d);const c=h.p(cr),X=5*c;
    return{...base,q:Q(setup,part,`今度は、ある数とその上下左右の数の5こを十字の形でかこんだところ、合計は${X}になりました。かこんだ5この数のうち、いちばん大きい数を答えなさい。`),ans:c+7,unit:'',
      ex:[`まん中を□とすると、上下は □ − 7 と □ + 7、左右は □ − 1 と □ + 1 なので、合計は □ × 5 です。`,`□ = ${X} ÷ 5 = ${c}。いちばん大きいのは真下の　${c} + 7 = ${c+7}`]}}
  return{...base,q:Q(setup,part,'3 × 3 の正方形でかこんだ9この数の合計が、いつもまん中の数の9倍になる理由を説明しなさい。'),
    self:{model:'まん中の数を□とすると、真上は □ − 7、真下は □ + 7、左は □ − 1、右は □ + 1、ななめは □ − 8 と □ + 8、□ − 6 と □ + 6 です。向かい合う2つの数をたすと、どの組も □ × 2 になります。そういう組が4組あるので □ × 8、それにまん中の□をたすと、合計は □ × 9 になります。',
      points:['まん中を□として、まわりの数を □ − 7、□ + 1 などで表している（1週間で7大きくなることが書けている）','向かい合う2つの数の和が □ × 2 になることに気づいている','4組で □ × 8、まん中をたして □ × 9 と、結論まで書けている']},
    ex:['カレンダーは、右へ1つで1大きく、下へ1つで7（1週間）大きくなります。','まん中から見て反対がわにある2つの数は、ふえる分とへる分が同じなので、たすと「まん中 × 2」になります。']}}

/* ---------- th8 推理・条件整理 ---------- */
const LET='ABCDEF';
const ordStr=pm=>pm.map(i=>LET[i]).join(' → ');
function th8(l,h,g,part){
  const kind=l===1?'jan':l===2?h.p(['jan','rank']):l===3?h.p(['rank','card']):h.p(['rank','card']);
  if(kind==='jan'){
    const SC=l===1?[[3,0,1]]:[[5,1,2],[4,1,2],[5,0,2],[3,1,1],[4,0,1]],[pw,pl,pt]=h.p(SC);let N,wA,wB,t,X,Y;
    for(;;){N=h.i(l===1?10:15,l===1?20:30);t=h.i(1,Math.floor(N/3));wA=h.i(1,N-t-1);wB=N-t-wA;if(wA===wB)continue;X=pw*wA+pl*wB+pt*t;Y=pw*wB+pl*wA+pt*t;
      let c=0;for(let a=0;a<=N;a++)for(let b=0;a+b<=N;b++){const tt=N-a-b;if(pw*a+pl*b+pt*tt===X&&pw*b+pl*a+pt*tt===Y)c++}if(c===1)break}
    const setup=`AさんとBさんが、じゃんけんを${N}回しました。1回ごとに、勝った人は${pw}点、負けた人は${pl}点、あいこのときは2人とも${pt}点もらえます。${N}回終わったとき、Aさんの得点は${X}点、Bさんの得点は${Y}点でした。`;
    const k1=pw+pl,k2=2*pt;
    if(part===0)return{q:Q(setup,part,'あいこは何回ありましたか。'),...choose(g,`(${k1} × ${N} − (${X} + ${Y})) ÷ (${k1} − ${k2})`,[`(${X} + ${Y}) ÷ ${k1}`,`${N} − (${X} + ${Y}) ÷ ${k1}`,`(${k1} × ${N} − (${X} + ${Y})) ÷ ${k2}`]),ans:t,unit:'回',
      hint:'2人の得点の合計に注目しよう。1回ごとに2人で合わせて何点ふえる？',
      ex:[`1回ごとに2人の得点の合計がいくつふえるかを考えます。勝ち負けがつくと ${pw} + ${pl} = ${k1}点、あいこだと ${pt} × 2 = ${k2}点です。`,`全部勝ち負けがついたとすると合計は ${k1} × ${N} = ${k1*N}点。実際は ${X} + ${Y} = ${X+Y}点で、${k1*N-X-Y}点少ないです。`,`あいこ1回で ${k1} − ${k2} = ${k1-k2}点ずつ少なくなるので　${k1*N-X-Y} ÷ ${k1-k2} = ${t}回（つるかめ算と同じ考え方）`]};
    const hi=X>Y?'A':'B',lo=X>Y?'B':'A',dW=Math.abs(wA-wB),dS=Math.abs(X-Y);
    if(part===1)return{q:Q(setup,part,'AさんとBさんの勝った回数のちがいは何回ですか。'),...choose(g,`(${Math.max(X,Y)} − ${Math.min(X,Y)}) ÷ (${pw} − ${pl})`,[`${Math.max(X,Y)} − ${Math.min(X,Y)}`,`(${Math.max(X,Y)} − ${Math.min(X,Y)}) ÷ ${pw}`,`(${Math.max(X,Y)} − ${Math.min(X,Y)}) ÷ (${pw} + ${pl})`]),ans:dW,unit:'回',
      hint:'あいこでは点数の差はつかないよ。勝ち負け1回で、差はいくつつく？',
      ex:[`あいこのときは2人とも同じ点なので、点数の差はつきません。勝ち負けが1回つくと、2人の差は ${pw} − ${pl} = ${pw-pl}点つきます。`,`点数の差は ${Math.max(X,Y)} − ${Math.min(X,Y)} = ${dS}点なので、勝った回数のちがいは　${dS} ÷ ${pw-pl} = ${dW}回（${hi}さんのほうが多い）`]};
    const nw=N-t;
    return{q:Q(setup,part,'Aさんが勝った回数と負けた回数を、それぞれ答えなさい。'),fields:[{u:'回勝ち',a:wA},{u:'回負け',a:wB}],ansText:`${wA}回勝ち、${wB}回負け`,
      hint:'（1）（2）を使って和差算で考えよう。',
      ex:[`勝ち負けがついたのは ${N} − ${t} = ${nw}回。その中で、Aさんの勝ちとBさんの勝ちの差が${dW}回です。`,`和差算で、多いほうは (${nw} + ${dW}) ÷ 2 = ${(nw+dW)/2}回、少ないほうは (${nw} − ${dW}) ÷ 2 = ${(nw-dW)/2}回。`,`得点の多い${hi}さんのほうが多く勝っているので、Aさんは${wA}回勝ち、${wB}回負け（Bさんの勝ち＝Aさんの負け）。たしかめ：${pw} × ${wA} + ${pl} × ${wB} + ${pt} × ${t} = ${X}点`]}}
  if(kind==='rank'){
    const n=l===2?4:l===3?5:h.p([5,6]),P=perms(n),truth=h.p(P),rk=pm=>{const r=[];pm.forEach((p,i)=>{r[p]=i+1});return r},R0=rk(truth);
    const pool=[];
    for(let x=0;x<n;x++){for(let y=0;y<n;y++){if(x===y)continue;
      if(R0[x]<R0[y])pool.push(h.r()<.5?{f:r=>r[x]<r[y],t:`${LET[x]}さん「わたしは${LET[y]}さんより先にゴールしました。」`,k:'b'}:{f:r=>r[x]<r[y],t:`${LET[y]}さん「わたしは${LET[x]}さんよりあとにゴールしました。」`,k:'b'});
      if(R0[y]===R0[x]+1)pool.push({f:r=>r[y]===r[x]+1,t:h.r()<.5?`${LET[x]}さん「わたしのすぐあとに${LET[y]}さんがゴールしました。」`:`${LET[y]}さん「わたしは${LET[x]}さんのすぐあとにゴールしました。」`,k:'n'});
      if(x<y&&Math.abs(R0[x]-R0[y])>=2){const k=Math.abs(R0[x]-R0[y])-1;pool.push({f:r=>Math.abs(r[x]-r[y])-1===k,t:`${LET[x]}さん「わたしと${LET[y]}さんの間には${k}人いました。」`,k:'g'})}}
      if(R0[x]>1&&R0[x]<n)pool.push({f:r=>r[x]>1&&r[x]<n,t:`${LET[x]}さん「わたしは1位でも${n}位でもありませんでした。」`,k:'m'});
      const nk=h.i(1,n);if(nk!==R0[x])pool.push({f:r=>r[x]!==nk,t:`${LET[x]}さん「わたしは${nk}位ではありませんでした。」`,k:'x'})}
    const Rs=P.map(rk);let cand=Rs.map((_,i)=>i),ch=[];
    for(const s of h.sh(pool)){const nc=cand.filter(i=>s.f(Rs[i]));if(nc.length<cand.length){ch.push(s);cand=nc}if(cand.length===1)break}
    for(let i=ch.length-1;i>=0;i--){const t=ch.filter((_,j)=>j!==i);if(Rs.filter(r=>t.every(s=>s.f(r))).length===1)ch=t}
    ch=ch.sort((a,b)=>a.t.localeCompare(b.t));
    const setup=`${LET.slice(0,n).split('').map(c=>c+'さん').join('、')}の${n}人で、かけっこをしました。同じ順位の人はいません。ゴールしたあと、何人かが次のように話しました。全員、本当のことを言っています。<br>${ch.map(s=>s.t).join('<br>')}`;
    /* だれの順位が、少ない発言から決まるか */
    const combos=(a,k)=>k===0?[[]]:a.flatMap((s,i)=>combos(a.slice(i+1),k-1).map(c=>[s,...c]));
    const need=x=>{for(let k=1;k<=Math.min(3,ch.length);k++)for(const sub of combos(ch,k)){const v=new Set(Rs.filter(r=>sub.every(s=>s.f(r))).map(r=>r[x]));if(v.size===1)return{k,sub}}return{k:99,sub:ch}};
    const nd=[...Array(n)].map((_,x)=>({x,...need(x)})).sort((a,b)=>a.k-b.k||a.x-b.x);
    if(part<2){const it=nd[part===0?0:1+h.i(0,Math.max(0,n-3))],x=it.x;
      const said=it.sub.map(s=>s.t.replace(/^(.)さん「(.*)」$/,'$1さんの「$2」'));
      return{q:Q(setup,part,`${LET[x]}さんは何位でしたか。`),ans:R0[x],unit:'位',hint:'表をかいて、ありえない順位に×をつけていこう。',
        ex:[it.k<=3?`${said.join('と')}${it.k===1?'だけで':'を組み合わせると'}、${LET[x]}さんの順位が決まります（ほかの発言は使わなくてよい）。`:'発言を1つずつ表に書きこみ、ありえない順位に×をつけていきます。',
          `${LET[x]}さんをほかの順位にすると、どれかの発言に合わなくなります。だから${LET[x]}さんは${R0[x]}位です。`]}}
    const viol=Rs.map((r,i)=>({i,v:ch.filter(s=>!s.f(r)).length})).filter(o=>o.v===1);const ds=h.sh(viol).slice(0,3).map(o=>P[o.i]);
    while(ds.length<3){const c=h.p(P);if(c.join()!==truth.join()&&!ds.some(d=>d.join()===c.join()))ds.push(c)}
    const opts=g.sh([ordStr(truth),...ds.map(ordStr)]);
    return{q:Q(setup,part,`${n}人のゴールした順番（1位から順）として正しいものを選びなさい。`),pick:{opts,a:opts.indexOf(ordStr(truth))},hint:'えらぶ前に、それぞれの発言に合っているか1つずつたしかめよう。',
      ex:[`（1）（2）で決まった順位をもとに、残りの人を発言に合うように入れていきます。`,`すべての発言に合うのは ${ordStr(truth)} の1通りだけです。ほかのならび方は、どれかの発言に合いません。`]}}
  /* 数のカード */
  const n=l===4?4:3,TOT=n*(2*n+1),DL=deals(n),sum=c=>c[0]+c[1];
  const nmS=x=>LET[x]+'さん';
  let tr,clues,cand;
  for(let rt=0;rt<200;rt++){tr=h.p(DL);clues=[];for(let x=0;x<n-1;x++)clues.push({f:d=>sum(d[x])===sum(tr[x]),t:`${nmS(x)}の2まいの数の和は${sum(tr[x])}です。`,own:x});
  const extra=[];
  for(let x=0;x<n;x++){const c=tr[x];
    extra.push({f:d=>d[x][0]*d[x][1]===c[0]*c[1],t:`${nmS(x)}の2まいの数をかけると${c[0]*c[1]}になります。`,own:x});
    extra.push({f:d=>d[x][1]-d[x][0]===c[1]-c[0],t:`${nmS(x)}の2まいの数の差は${c[1]-c[0]}です。`,own:x});
    if(c[0]%2===c[1]%2)extra.push({f:d=>d[x][0]%2===c[0]%2&&d[x][1]%2===c[0]%2,t:`${nmS(x)}のカードは2まいとも${c[0]%2?'奇数':'偶数'}です。`,own:x});
    if(c[1]===2*n)extra.push({f:d=>d[x][1]===2*n,t:`いちばん大きい数のカード（${2*n}）を持っているのは${nmS(x)}です。`,own:x});
    for(let y=0;y<n;y++)if(y!==x&&Math.max(...c)>Math.max(...tr[y]))extra.push({f:d=>d[x][1]>d[y][1],t:`${nmS(x)}の大きいほうのカードは、${nmS(y)}の大きいほうのカードより大きいです。`,own:-1})}
  cand=DL.filter(d=>clues.every(s=>s.f(d)));
  for(const s of h.sh(extra)){if(cand.length===1&&clues.length>=n)break;const nc=cand.filter(d=>s.f(d));if(nc.length<cand.length||clues.length<n){clues.push(s);cand=nc}}
  if(cand.length===1&&clues.length<=n+4)break}
  const sums=clues.slice(0,n-1),others=clues.slice(n-1);
  const setup=`1から${2*n}までの数が1つずつ書かれた${2*n}まいのカードがあります。これを${[...Array(n)].map((_,x)=>nmS(x)).join('、')}の${n}人に2まいずつ配りました。次のことが分かっています。<br>${[...sums,...others].map(s=>'・'+s.t).join('<br>')}`;
  const L2=nmS(n-1);
  if(part===0){const ss=sums.map(s=>s.t.match(/和は(\d+)/)[1]);
    return{q:Q(setup,part,`${L2}の2まいの数の和はいくつですか。`),...choose(g,`${TOT} − ${ss.join(' − ')}`,[`${TOT} − ${ss.join(' + ')}`,`${ss.join(' + ')}`,`${TOT} − ${ss[0]}`]),ans:sum(tr[n-1]),unit:'',hint:`${2*n}まい全部の和を考えよう。`,
      ex:[`カード全部の和は 1 + 2 + … + ${2*n} = ${TOT} です。`,`${L2}の和は　${TOT} − ${ss.join(' − ')} = ${sum(tr[n-1])}`]}}
  const own=x=>DL.map(d=>d[x]).filter((c,i,a)=>a.findIndex(z=>z[0]===c[0]&&z[1]===c[1])===i).filter(c=>clues.filter(s=>s.own===x).every(s=>{const d=[...tr];d[x]=c;return s.f(d)})).length;
  const ownT=x=>clues.filter(s=>s.own===x).map(s=>s.t);
  const sc=[...Array(n)].map((_,x)=>({x,c:own(x)})).sort((a,b)=>a.c-b.c||a.x-b.x),X0=sc[0].x;
  const pairs=s=>{const o=[];for(let a=1;a<=2*n;a++)for(let b=a+1;b<=2*n;b++)if(a+b===s)o.push(`${a}と${b}`);return o.join('、')};
  if(part===1){const c=tr[X0];
    return{q:Q(setup,part,`${nmS(X0)}が持っている2まいのカードの数を、小さい順に答えなさい。`),fields:[{u:'と',a:c[0]},{u:'',a:c[1]}],ansText:`${c[0]}と${c[1]}`,hint:`${nmS(X0)}についての話をぜんぶ使おう。`,
      ex:[pairs(sum(c)).includes('、')?`${nmS(X0)}の和は${sum(c)}なので、2まいの組は ${pairs(sum(c))} のどれかです。`:`和が${sum(c)}になる2まいの組は、${pairs(sum(c))} だけです。`,!pairs(sum(c)).includes('、')?`だから${nmS(X0)}のカードは ${c[0]}と${c[1]} です。`:`${[...ownT(X0).filter(t=>!/和は/.test(t)).map(t=>'「'+t.replace(/。$/,'')+'」'),...(sc[0].c>1?['ほかの人の条件']:[])].join('と')||'ほかの人の条件'}から考えると、あてはまるのは ${c[0]}と${c[1]} です。`]}}
  const rest=[...Array(n)].map((_,x)=>x).filter(x=>x!==X0);
  return{q:Q(setup,part,`${rest.map(nmS).join('と')}が持っているカードの数を、それぞれ小さい順に答えなさい。`),fields:rest.flatMap(x=>[{u:`と`,a:tr[x][0]},{u:`（${LET[x]}）`,a:tr[x][1]}]),ansText:rest.map(x=>`${LET[x]}：${tr[x][0]}と${tr[x][1]}`).join('、'),
    hint:'（2）で決まったカードをのぞいて、残りのカードで考えよう。',
    ex:[`（2）より${nmS(X0)}は${tr[X0][0]}と${tr[X0][1]}。残りのカードは ${[...Array(2*n)].map((_,i)=>i+1).filter(v=>!tr[X0].includes(v)).join('、')} です。`,
      `和やほかの話に合うように分けると、${rest.map(x=>`${nmS(x)}は${tr[x][0]}と${tr[x][1]}`).join('、')}。`,`すべての話に合う配り方は、これ1通りだけです。`]}}

/* ---------- th9 ニュートン算 ---------- */
const CTX9=[
  {s:N=>`コンサート会場の入口に、開場の時こくに${N}の行列ができていました。その後も、行列には毎分同じ人数ずつ人がならびます。`,b:b=>`改札口は1か所で1分間に${b}人ずつ通すことができます。`,
   g:'改札口',c:'か所',open:'開ける',end:'行列がなくなります',endQ:'行列がなくなりますか',goal:'行列をなくす',u:'人',inc:'1分間に行列にならぶ人数',Ns:'はじめの行列',one:'通す人数',unk:'何人か'},
  {s:N=>`水そうに${N}の水が入っています。この水そうには、じゃ口から毎分同じ量の水が流れこみ続けています。`,b:b=>`ポンプは1台で1分間に${b}Lの水をくみ出すことができます。`,
   g:'ポンプ',c:'台',open:'使う',end:'水そうは空になります',endQ:'水そうは空になりますか',goal:'水そうを空にする',u:'L',inc:'1分間に流れこむ水の量',Ns:'はじめの水',one:'くみ出す量',unk:'何Lか'},
  {s:N=>`遊園地のチケット売り場に、売り出しの時こくに${N}の行列ができていました。その後も、行列には毎分同じ人数ずつ人がならびます。`,b:b=>`窓口は1つで1分間に${b}人にチケットを売ることができます。`,
   g:'窓口',c:'つ',open:'開く',end:'行列がなくなります',endQ:'行列がなくなりますか',goal:'行列をなくす',u:'人',inc:'1分間に行列にならぶ人数',Ns:'はじめの行列',one:'売る人数',unk:'何人か'}];
function th9(l,h,g,part){
  const C=h.p(CTX9),U=C.u,gc=C.g;let a,b,k1,t1,N,k2,t2,n3,t3,x,need;
  for(let tr=0;tr<5000;tr++){
    b=h.i(2,l===1?8:12);a=l===4?b*h.i(1,4):h.i(2,l===1?15:30);k1=h.i(2,6);t1=h.i(5,l===1?30:50);if(k1*b<=a)continue;N=(k1*b-a)*t1;if(N>4000)continue;
    k2=undefined;
    if(l>1){const ks=[];for(let k=1;k<=12;k++)if(k!==k1&&k*b>a&&N%(k*b-a)===0&&N/(k*b-a)>=3&&N/(k*b-a)!==t1)ks.push(k);if(!ks.length)continue;k2=h.p(ks);t2=N/(k2*b-a)}
    const ns=[];for(let k=1;k<=12;k++)if(k!==k1&&k!==k2&&k*b>a&&N%(k*b-a)===0)ns.push(k);if(!ns.length)continue;n3=h.p(ns);t3=N/(n3*b-a);
    const xs=[];for(let xx=3;xx<Math.min(t1,t3,k2?t2:99);xx++){const ng=Math.ceil((N+a*xx)/(b*xx));if(ng>=2&&ng<=15&&(N+a*xx)%(b*xx)!==0)xs.push(xx)}if(!xs.length)continue;
    x=h.p(xs);need=Math.ceil((N+a*x)/(b*x));break}
  const Nt=N+U;
  let setup;
  if(l===1)setup=C.s(Nt)+C.b(b)+`${gc}を${k1}${C.c}${C.open}と、${t1}分で${C.end}。`;
  else if(l<4)setup=C.s(C.unk)+C.b(b)+`${gc}を${k1}${C.c}${C.open}と${t1}分で${C.end}。また、${gc}を${k2}${C.c}${C.open}と${t2}分で${C.end}。`;
  else setup=C.s(Nt)+`${gc}を${k1}${C.c}${C.open}と${t1}分で${C.end}。また、${gc}を${k2}${C.c}${C.open}と${t2}分で${C.end}。ただし、${gc}1${C.c}が1分間に${C.one}は、どれも同じです。`;
  /* 長い時間のほう（へらした量が多い）を L、短いほうを S とする */
  const [kL,tL,kS,tS]=t1>t2?[k1,t1,k2,t2]:[k2,t2,k1,t1];
  if(part===0){
    if(l===1)return{q:Q(setup,part,`${C.inc}は何${U}ですか。`),...choose(g,`(${b} × ${k1} × ${t1} − ${N}) ÷ ${t1}`,[`${N} ÷ ${t1}`,`(${b} × ${k1} × ${t1} + ${N}) ÷ ${t1}`,`${b} × ${k1} − ${N} ÷ ${k1}`]),ans:a,unit:U,hint:`${t1}分間に、${gc}全部で何${U}へらした？`,
      ex:[`${gc}${k1}${C.c}で${t1}分間に　${b} × ${k1} × ${t1} = ${b*k1*t1}${U}をへらしました。`,`これは「${C.Ns}${N}${U}」と「${t1}分間にふえた分」の合計なので、ふえた分は ${b*k1*t1} − ${N} = ${a*t1}${U}。`,`1分間では　${a*t1} ÷ ${t1} = ${a}${U}`]};
    if(l<4){const dL=b*kL*tL,dS=b*kS*tS;
      return{q:Q(setup,part,`${C.inc}は何${U}ですか。`),...choose(g,`(${b} × ${kL} × ${tL} − ${b} × ${kS} × ${tS}) ÷ (${tL} − ${tS})`,[`(${b} × ${kL} × ${tL} − ${b} × ${kS} × ${tS}) ÷ ${tL}`,`${b} × ${kL} × ${tL} − ${b} × ${kS} × ${tS}`,`(${b} × ${kL} × ${tL} + ${b} × ${kS} × ${tS}) ÷ (${tL} + ${tS})`]),ans:a,unit:U,
        hint:'2つの場合で、へらした量のちがいはどこから生まれた？',
        ex:[`${gc}${kL}${C.c}のとき：${tL}分で ${b} × ${kL} × ${tL} = ${dL}${U}へらしました。${gc}${kS}${C.c}のとき：${tS}分で ${b} × ${kS} × ${tS} = ${dS}${U}へらしました。`,
          `どちらも「${C.Ns} ＋ その間にふえた分」です。${C.Ns}は同じなので、ちがいの ${dL-dS}${U}は、${tL} − ${tS} = ${tL-tS}分間にふえた分にあたります。`,`1分間では　${dL-dS} ÷ ${tL-tS} = ${a}${U}`]}}
    const dL=kL*tL,dS=kS*tS,r=a/b;
    return{q:Q(setup,part,`${gc}1${C.c}が1分間に${C.one}を①とします。${C.inc}は、①の何倍ですか。`),...choose(g,`(${kL} × ${tL} − ${kS} × ${tS}) ÷ (${tL} − ${tS})`,[`(${kL} × ${tL} − ${kS} × ${tS}) ÷ ${tL}`,`${kL} × ${tL} − ${kS} × ${tS}`,`(${kL} − ${kS}) ÷ (${tL} − ${tS})`]),ans:r,unit:'倍',
      hint:'①をつかって、2つの場合のへらした量を表してみよう。',
      ex:[`${kL}${C.c}で${tL}分 → ① × ${kL} × ${tL} = ①の${dL}こ分、${kS}${C.c}で${tS}分 → ①の${dS}こ分 へらしました。`,
        `${C.Ns}は同じなので、ちがいの ${dL-dS}こ分 は、${tL-tS}分間にふえた分です。`,`1分間にふえるのは　${dL-dS} ÷ ${tL-tS} = ${r}こ分。つまり①の${r}倍です。`]}}
  if(l===4&&part===1){const r=a/b,rem=k1-r;
    return{q:Q(setup,part,`${gc}1${C.c}が1分間に${C.one}は何${U}ですか。`),...choose(g,`${N} ÷ ((${k1} − ${r}) × ${t1})`,[`${N} ÷ (${k1} × ${t1})`,`${N} ÷ ((${k1} + ${r}) × ${t1})`,`${N} ÷ (${k1} − ${r})`]),ans:b,unit:U,
      hint:'（1）を使うと、1分間に①の何こ分ずつへるかな？',
      ex:[`（1）より、1分間にふえる量は①の${r}こ分。${gc}${k1}${C.c}だと、1分間に ${k1} − ${r} = ${rem}こ分ずつへります。`,`${t1}分でなくなるので、${C.Ns}${N}${U}は ${rem} × ${t1} = ${rem*t1}こ分です。`,`①は　${N} ÷ ${rem*t1} = ${b}${U}（1分間にふえる量は ${b} × ${r} = ${a}${U}）`]}}
  if(part===1){
    const pre=l===1?[]:[`${C.Ns}：${k1}${C.c}だと1分間に ${b} × ${k1} − ${a} = ${b*k1-a}${U}ずつへり、${t1}分でなくなるので ${b*k1-a} × ${t1} = ${N}${U}。`];
    return{q:Q(setup,part,`${gc}を${n3}${C.c}${C.open}と、何分で${C.endQ}。`),
      ...choose(g,l===1?`${N} ÷ (${b} × ${n3} − ${a})`:`(${b} × ${k1} − ${a}) × ${t1} ÷ (${b} × ${n3} − ${a})`,l===1?[`${N} ÷ (${b} × ${n3})`,`${N} ÷ (${b} × ${n3} + ${a})`,`${N} ÷ ${n3}`]:[`(${b} × ${k1} − ${a}) × ${t1} ÷ (${b} × ${n3})`,`${b} × ${k1} × ${t1} ÷ (${b} × ${n3} − ${a})`,`(${b} × ${k1} − ${a}) × ${t1} ÷ (${b} × ${n3} + ${a})`]),ans:t3,unit:'分',
      hint:l===1?'1分間に、差し引き何へるかな？':`まず${C.Ns}の量を求めよう。`,
      ex:[...pre,`${n3}${C.c}だと、1分間に ${b} × ${n3} = ${b*n3}${U}へり、${a}${U}ふえるので、差し引き ${b*n3-a}${U}ずつへります。`,`${N} ÷ ${b*n3-a} = ${t3}分`]}}
  return{q:Q(setup,part,`${x}分以内に${C.goal}には、${gc}を少なくとも何${C.c}${C.open}必要がありますか。`),
    ...choose(g,`(${N} + ${a} × ${x}) ÷ (${b} × ${x})`,[`${N} ÷ (${b} × ${x})`,`(${N} − ${a} × ${x}) ÷ (${b} × ${x})`,`${N} ÷ ${x} − ${a}`]),noEval:1,ans:need,unit:C.c,ask:'① どう考えて求める？',kind:'考え方',
    hint:`${x}分間にへらさないといけない量は、${C.Ns}だけではないよ。`,
    ex:[`${x}分間でへらす量は、${C.Ns}${N}${U}と、${x}分間にふえる ${a} × ${x} = ${a*x}${U}の合計 ${N+a*x}${U}です。`,`${gc}1${C.c}は${x}分で ${b} × ${x} = ${b*x}${U}へらせるので、${N+a*x} ÷ ${b*x} = ${Math.floor((N+a*x)/(b*x))}あまり${(N+a*x)%(b*x)}。`,`${Math.floor((N+a*x)/(b*x))}${C.c}では足りないので、少なくとも${need}${C.c}です（切り上げ）。`]}}

/* ---------- th10 売買損益・食塩水 ---------- */
const GOODS=[{n:'ケーキ',c:'こ'},{n:'Tシャツ',c:'まい'},{n:'ノート',c:'さつ'},{n:'花のなえ',c:'本'},{n:'おべんとう',c:'こ'}];
const dec=x=>Math.round(x*1e6)/1e6;
const nice=(x,k)=>Math.abs(x*10**k-Math.round(x*10**k))<1e-9;
const beakers=(A,B,a,b)=>svg(540,170,`<path d="M80 40V150H220V40" class="ln" fill="none"/><rect x="82" y="70" width="136" height="78" class="s1"/><path d="M320 40V150H460V40" class="ln" fill="none"/><rect x="322" y="${b===0?'80':'70'}" width="136" height="${b===0?'68':'78'}" class="s1"/>`+
  T(150,28,'容器A')+T(390,28,'容器B')+T(150,104,`${a}%`)+T(150,128,`${A}g`)+T(390,104,b===0?'水':`${b}%`)+T(390,128,`${B}g`));
function th10(l,h,g,part){
  if(h.r()<.5){/* 売買 */
    const G=h.p(GOODS);let C,p,q,N,M,K,F,D,P,useP=l>=2;
    for(let t=0;t<3000;t++){
      C=h.i(2,l===4?40:20)*(l===1?100:10);p=useP?h.p([10,15,20,25,30,35,40,50]):h.i(2,5)*10;q=useP&&h.r()<.5?h.p([10,15,20,25,30]):h.i(1,4)*10;
      F=C*(100+p)/100;D=F*(100-q)/100;if(!Number.isInteger(F)||!Number.isInteger(D)||(l<4&&F%10)||D<=0)continue;
      N=h.i(4,l===1?12:40)*5;M=Math.round(N*h.i(4,8)/10);K=l===1?N-M:h.i(1,N-M);if(M<=0||K<=0||M>=N)continue;
      P=M*F+K*D-N*C;if(P<=0)continue;
      if(l===4&&(!nice((100+p)/100,2)||!nice((100+p)/100*(100-q)/100,3)))continue;
      break}
    const ws=x=>x%10===0?`${x/10}割`:`${x}%`,U=N-M-K;
    if(l<4){const setup=`ある店で、${G.n}を1${G.c}${C}円で${N}${G.c}仕入れ、仕入れねの${ws(p)}の利益を見こんで定価をつけました。定価で${M}${G.c}売れたので、残りを定価の${ws(q)}引きで売ったところ、${U?`${K}${G.c}売れて、${U}${G.c}は売れ残りました。`:'全部売れました。'}`;
      if(part===0)return{q:Q(setup,part,`${G.n}1${G.c}の定価は何円ですか。`),...choose(g,`${C} × (1 + ${dec(p/100)})`,[`${C} × ${dec(p/100)}`,`${C} + ${p}`,`${C} × (1 − ${dec(p/100)})`]),ans:F,unit:'円',hint:`${ws(p)}の利益を見こむ → 仕入れねの (1 + ${dec(p/100)}) 倍`,
        ex:[`${ws(p)}は小数で${dec(p/100)}。仕入れねに${ws(p)}の利益をのせると、仕入れねの 1 + ${dec(p/100)} = ${dec(1+p/100)}倍 です。`,`${C} × ${dec(1+p/100)} = ${F}円`]};
      if(part===1&&l<=2)return{q:Q(setup,part,`値引きしたときの売りねは、1${G.c}何円ですか。`),...choose(g,`${F} × (1 − ${dec(q/100)})`,[`${F} × ${dec(q/100)}`,`${C} × (1 − ${dec(q/100)})`,`${F} − ${q}`]),ans:D,unit:'円',hint:'（1）の定価をもとにするよ（仕入れねではない）。',
        ex:[`${ws(q)}引きは、定価の 1 − ${dec(q/100)} = ${dec(1-q/100)}倍 です。もとにするのは<b>定価</b>（（1）の${F}円）です。`,`${F} × ${dec(1-q/100)} = ${D}円`]};
      if(part===1){const S=M*F+K*D;return{q:Q(setup,part,`売り上げの合計は何円ですか。`),...choose(g,`${F} × ${M} + ${D} × ${K}`,[`${F} × ${N}`,`${F} × ${M} + ${D} × ${N-M}`,`${F} × ${M} + ${F} × ${K}`]),ans:S,unit:'円',hint:'定価で売れた分と、値引きして売れた分をたすよ。',
        ex:[`値引きしたときの売りねは ${F} × ${dec(1-q/100)} = ${D}円です。`,`売り上げは　${F} × ${M} + ${D} × ${K} = ${M*F} + ${K*D} = ${S}円${U?`（売れ残った${U}${G.c}は売り上げに入らない）`:''}`]}}
      if(l<=2)return{q:Q(setup,part,`全体の利益は何円ですか。`),...choose(g,`${F} × ${M} + ${D} × ${K} − ${C} × ${N}`,[`${F} × ${M} + ${D} × ${K} − ${C} × ${M+K}`,`(${F} − ${C}) × ${M} + (${D} − ${C}) × ${N-M}`,`${F} × ${M} + ${D} × ${K}`]),ans:P,unit:'円',hint:'利益 ＝ 売り上げ − 仕入れにかかったお金（売れ残った分も仕入れている）',
        ex:[`売り上げは ${F} × ${M} + ${D} × ${K} = ${M*F+K*D}円。`,`仕入れにかかったお金は、売れ残った分もふくめて ${C} × ${N} = ${C*N}円。`,`利益は　${M*F+K*D} − ${C*N} = ${P}円`]};
      /* l3：利益を P2 円にするには定価で何こ売ればよいか（残りは値引きで全部売れたとする） */
      let M2=N-1;for(let t=0;t<200;t++){const m2=h.i(1,N-1);if(m2!==M&&m2*F+(N-m2)*D-N*C>0){M2=m2;break}}const P2=M2*F+(N-M2)*D-N*C;
      return{q:Q(setup,part,`もし、定価で売れた${G.c}数がちがっていて、残りが値引きで全部売れたとすると、全体の利益は${P2}円になります。このとき、定価で売れたのは何${G.c}ですか。`),
        ...choose(g,`(${P2} + ${C} × ${N} − ${D} × ${N}) ÷ (${F} − ${D})`,[`(${P2} + ${C} × ${N}) ÷ ${F}`,`${P2} ÷ (${F} − ${C})`,`(${P2} + ${C} × ${N} − ${D} × ${N}) ÷ ${F}`]),ans:M2,unit:G.c,hint:'全部を値引きで売ったと考えて、つるかめ算にしよう。',
        ex:[`仕入れは ${C} × ${N} = ${C*N}円なので、売り上げは ${P2} + ${C*N} = ${P2+C*N}円です。`,`全部を値引きの${D}円で売ったとすると ${D} × ${N} = ${D*N}円。実際との差 ${P2+C*N-D*N}円は、定価で売った分だけ 1${G.c}につき ${F} − ${D} = ${F-D}円 多いからです。`,`${P2+C*N-D*N} ÷ ${F-D} = ${M2}${G.c}（つるかめ算）`]}}
    const r1=dec((100+p)/100),r2=dec(r1*(100-q)/100),setup=`ある店で、${G.n}を${N}${G.c}仕入れ、仕入れねの${ws(p)}の利益を見こんで定価をつけました。定価で${M}${G.c}売れたので、残りを定価の${ws(q)}引きで売ったところ、${U?`${K}${G.c}売れて、${U}${G.c}は売れ残りました。`:'全部売れました。'}全体の利益は${P}円でした。`;
    if(part===0)return{q:Q(setup,part,'定価は、仕入れねの何倍ですか。'),ans:r1,unit:'倍',ex:[`仕入れねを1とすると、${ws(p)}の利益をのせた定価は 1 + ${dec(p/100)} = ${r1}倍です。`,'仕入れねが分からなくても、「仕入れねを1とする」と考えると割合で計算を進められます。']};
    if(part===1)return{q:Q(setup,part,'値引きしたときの売りねは、仕入れねの何倍ですか。'),ans:r2,unit:'倍',...choose(g,`${r1} × (1 − ${dec(q/100)})`,[`${r1} − ${dec(q/100)}`,`1 − ${dec(q/100)}`,`${r1} × ${dec(q/100)}`]),
      ex:[`もとにするのは定価（仕入れねの${r1}倍）です。${ws(q)}引きは定価の ${dec(1-q/100)}倍。`,`${r1} × ${dec(1-q/100)} = ${r2}倍（${r1} − ${dec(q/100)} としないこと）`]};
    const tot=dec(r1*M+r2*K-N);
    return{q:Q(setup,part,`${G.n}1${G.c}の仕入れねは何円ですか。`),...choose(g,`${P} ÷ (${r1} × ${M} + ${r2} × ${K} − ${N})`,[`${P} ÷ (${r1} × ${M} + ${r2} × ${K})`,`${P} ÷ (${r1} × ${M} + ${r2} × ${K} − ${M+K})`,`${P} ÷ ${N}`]),ans:C,unit:'円',hint:'仕入れねを1として、利益は仕入れねの何こ分か考えよう。',
      ex:[`仕入れねを1とすると、売り上げは ${r1} × ${M} + ${r2} × ${K} = ${dec(r1*M+r2*K)}、仕入れは ${N}（売れ残りもふくむ）です。`,`利益は ${dec(r1*M+r2*K)} − ${N} = ${tot} にあたり、これが${P}円です。`,`仕入れねは　${P} ÷ ${tot} = ${C}円`]}}
  /* 食塩水のやりとり */
  let A,B,a,b,z,w,cB,cA,sA,wA,third;
  for(let t=0;t<5000;t++){
    A=h.p([200,300,400,500,600]);B=h.p([100,200,300,400]);a=h.i(4,l===1?12:18);b=l===1?0:h.i(1,l<=2?10:15);if(a===b)continue;
    z=h.p([50,100,150,200]);if(z>=A)continue;w=l===1?z:h.p([50,100,150,200]);if(w>=B+z)continue;
    const sB1=B*b/100+z*a/100;cB=sB1/(B+z)*100;if(!nice(cB,1))continue;
    sA=(A-z)*a/100+w*cB/100;wA=A-z+w;cA=sA/wA*100;if(!nice(cA,1)||Math.abs(cA-a)<1e-9)continue;
    if(l>=3){const opts=[];for(let c=1;c<=30;c++){if(c<cA&&nice(sA*100/c-wA,0)&&sA*100/c-wA>0)opts.push({k:'water',c,v:dec(sA*100/c-wA)});
        if(c>cA&&nice(wA-sA*100/c,0)&&wA-sA*100/c>0)opts.push({k:'evap',c,v:dec(wA-sA*100/c)});
        if(l===4&&c>cA&&nice((c*wA-100*sA)/(100-c),0))opts.push({k:'salt',c,v:dec((c*wA-100*sA)/(100-c))})}
      const o4=l===4?opts.filter(o=>o.k==='salt'):opts;if(!o4.length)continue;third=h.p(o4)}
    break}
  const sB0=dec(B*b/100),sA0=dec(A*a/100),sz=dec(z*a/100),sB1=dec(sB0+sz),sw=dec(w*cB/100);
  const setup=`容器Aには${a}%の食塩水が${A}g、容器Bには${b===0?`水が${B}g`:`${b}%の食塩水が${B}g`}入っています。まず、Aから${z}gを取り出してBに入れ、よくかきまぜました。次に、Bから${w}gを取り出してAに入れ、よくかきまぜました。`;
  const fig=beakers(A,B,a,b);
  if(part===0)return{q:Q(setup,part,'1回目にAからBへ入れたあと、Bの食塩水のこさは何%ですか。'),fig,...(b===0?choose(g,`${z} × ${dec(a/100)} ÷ (${B} + ${z}) × 100`,[`${z} × ${dec(a/100)} ÷ ${B} × 100`,`${a} ÷ 2`,`${z} × ${dec(a/100)} ÷ (${A} + ${B}) × 100`]):choose(g,`(${B} × ${dec(b/100)} + ${z} × ${dec(a/100)}) ÷ (${B} + ${z}) × 100`,[`(${B} × ${dec(b/100)} + ${z} × ${dec(a/100)}) ÷ ${B} × 100`,`(${a} + ${b}) ÷ 2`,`(${B} × ${dec(b/100)} + ${z} × ${dec(a/100)}) ÷ (${A} + ${B}) × 100`])),ans:dec(cB),unit:'%',
    hint:'こさ ＝ 食塩の重さ ÷ 食塩水の重さ。食塩の重さをたしてから考えよう。',
    ex:[`Aから取り出した${z}gにふくまれる食塩は ${z} × ${dec(a/100)} = ${sz}g。${b===0?'Bは水なので食塩は0g。':`Bの食塩は ${B} × ${dec(b/100)} = ${sB0}g。`}`,`入れたあとのBは、食塩 ${sB1}g、食塩水 ${B} + ${z} = ${B+z}g。`,`こさは　${sB1} ÷ ${B+z} × 100 = ${dec(cB)}%（こさどうしをたしたり平均したりしない）`]};
  if(part===1)return{q:Q(setup,part,'2回目にBからAへ入れたあと、Aの食塩水のこさは何%ですか。'),fig,...choose(g,`(${A-z} × ${dec(a/100)} + ${w} × ${dec(cB/100)}) ÷ (${A-z} + ${w}) × 100`,[`(${A} × ${dec(a/100)} + ${w} × ${dec(cB/100)}) ÷ (${A} + ${w}) × 100`,`(${A-z} × ${dec(a/100)} + ${w} × ${dec(cB/100)}) ÷ ${A} × 100`,`(${a} + ${dec(cB)}) ÷ 2`]),ans:dec(cA),unit:'%',
    hint:'Aは、はじめに取り出した分だけへっているよ。',
    ex:[`1回目のあと、Aには${a}%の食塩水が ${A} − ${z} = ${A-z}g（食塩 ${dec((A-z)*a/100)}g）残っています。`,`Bから入れる${w}gは（1）の${dec(cB)}%なので、食塩は ${w} × ${dec(cB/100)} = ${sw}g。`,`Aは食塩 ${dec(sA)}g、食塩水 ${wA}g になるので　${dec(sA)} ÷ ${wA} × 100 = ${dec(cA)}%`]};
  if(l<=2){const tot=A+B,ts=dec(sA0+sB0),c=dec(ts/tot*100);
    if(!nice(c,3)){const sB2=dec(sB1-sw),wB=B+z-w;return{q:Q(setup,part,'2回目のあと、Bに残っている食塩水にふくまれる食塩は何gですか。'),fig,...choose(g,`${sB1} − ${w} × ${dec(cB/100)}`,[`${sB1} − ${w} × ${dec(a/100)}`,`${sB1}`,`${B} × ${dec(b/100)}`]),ans:sB2,unit:'g',
      ex:[`（1）のあと、Bの食塩は${sB1}g。そこから${dec(cB)}%の食塩水を${w}g取り出すので、出ていく食塩は ${w} × ${dec(cB/100)} = ${sw}g。`,`残りは　${sB1} − ${sw} = ${sB2}g（食塩水は${wB}g）`]}}
    return{q:Q(setup,part,'このあと、AとBの食塩水を全部1つの容器に入れてまぜると、こさは何%になりますか。'),fig,...choose(g,`(${A} × ${dec(a/100)} + ${B} × ${dec(b/100)}) ÷ (${A} + ${B}) × 100`,[`(${a} + ${b}) ÷ 2`,`(${dec(sA)} + ${sB1}) ÷ (${A} + ${B}) × 100`,`(${A} × ${dec(a/100)} + ${B} × ${dec(b/100)}) ÷ ${A} × 100`]),ans:c,unit:'%',
      hint:'やりとりをしても、AとBを合わせた食塩と食塩水の重さは変わらないよ。',
      ex:['AとBの間でやりとりをしても、<b>2つを合わせた食塩の重さと食塩水の重さは、はじめと変わりません</b>。',`食塩は ${sA0} + ${sB0} = ${ts}g、食塩水は ${A} + ${B} = ${tot}g。`,`こさは　${ts} ÷ ${tot} × 100 = ${c}%（とちゅうのやりとりを計算しなくてよい）`]}}
  const T3=third;
  if(T3.k==='water')return{q:Q(setup,part,`このあと、Aに水を加えて、こさを${T3.c}%にしたいと思います。水を何g加えればよいですか。`),fig,...choose(g,`${dec(sA)} ÷ ${dec(T3.c/100)} − ${wA}`,[`${dec(sA)} ÷ ${dec(T3.c/100)}`,`${wA} − ${dec(sA)} ÷ ${dec(T3.c/100)}`,`${wA} × ${dec(T3.c/100)}`]),ans:T3.v,unit:'g',
    hint:'水を加えても、食塩の重さは変わらないよ。',
    ex:[`水を加えても食塩の重さ（${dec(sA)}g）は変わりません。`,`${T3.c}%で食塩が${dec(sA)}gになる食塩水は　${dec(sA)} ÷ ${dec(T3.c/100)} = ${dec(sA*100/T3.c)}g`,`加える水は　${dec(sA*100/T3.c)} − ${wA} = ${T3.v}g`]};
  if(T3.k==='evap')return{q:Q(setup,part,`このあと、Aから水を蒸発させて、こさを${T3.c}%にしたいと思います。水を何g蒸発させればよいですか。`),fig,...choose(g,`${wA} − ${dec(sA)} ÷ ${dec(T3.c/100)}`,[`${dec(sA)} ÷ ${dec(T3.c/100)}`,`${dec(sA)} ÷ ${dec(T3.c/100)} − ${wA}`,`${wA} × ${dec(T3.c/100)}`]),ans:T3.v,unit:'g',
    hint:'水を蒸発させても、食塩の重さは変わらないよ。',
    ex:[`蒸発させても食塩の重さ（${dec(sA)}g）は変わりません。`,`${T3.c}%で食塩が${dec(sA)}gになる食塩水は　${dec(sA)} ÷ ${dec(T3.c/100)} = ${dec(sA*100/T3.c)}g`,`蒸発させる水は　${wA} − ${dec(sA*100/T3.c)} = ${T3.v}g`]};
  return{q:Q(setup,part,`このあと、Aに食塩を加えて、こさを${T3.c}%にしたいと思います。食塩を何g加えればよいですか。`),fig,...choose(g,`(${wA} × ${dec(T3.c/100)} − ${dec(sA)}) ÷ (1 − ${dec(T3.c/100)})`,[`${wA} × ${dec(T3.c/100)} − ${dec(sA)}`,`(${wA} × ${dec(T3.c/100)} − ${dec(sA)}) ÷ ${dec(T3.c/100)}`,`${dec(sA)} ÷ ${dec(T3.c/100)} − ${wA}`]),ans:T3.v,unit:'g',
    hint:'食塩を加えると、食塩水の重さもふえるよ。水の重さは変わらないことに注目しよう。',
    ex:[`食塩を加えても<b>水の重さ</b>は変わりません。今のAの水は ${wA} − ${dec(sA)} = ${dec(wA-sA)}g。`,`${T3.c}%の食塩水では、水が全体の ${100-T3.c}%。全体は ${dec(wA-sA)} ÷ ${dec((100-T3.c)/100)} = ${dec((wA-sA)*100/(100-T3.c))}g になればよいです。`,`加える食塩は　${dec((wA-sA)*100/(100-T3.c))} − ${wA} = ${T3.v}g`]}}

const mkGen=(P,fn)=>function(l,g){const part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);return fn(l,h,g,part)};
SK.push(
{id:'th6',u:'taimon',g:'J',short:'比の大問',name:'割合と比の大問（やりとり・倍数算・相当算）',pre:['r3'],motto:'何が変わらないかを見つけて、比の数をそろえる',
 lib:['お金の<b>やりとり</b>では2人の合計、2人とも同じだけふえる・へるときは2人の<b>差</b>、1人だけが変わるときは<b>もう1人の量</b>が変わりません。',
  '変わらないものの比の数を、最小公倍数でそろえてから「1こ分」を求めます。そろえないまま ひき算すると、1こ分の大きさがちがうのでまちがいます。',
  '「全体の2/5より30ページ多く読み、次に残りの1/3より…」のような<b>相当算</b>は、線分図をかいて<b>後ろから</b>もどしていきます。',
  '大問では（1）の答えを（2）で、（2）の答えを（3）で使います。前の答えを問題用紙に書きこんでおきましょう。'],
 parts:3,max:4,gen:mkGen(3,(l,h,g,part)=>l>=3&&h.r()<.5?th6B(l,h,g,part):th6A(l,h,g,part))},
{id:'th7',u:'taimon',g:'J',short:'会話文',name:'会話文で考える問題（数のきまりの発見）',pre:[],motto:'会話の流れにのって、例 → きまり → 使う → 理由',
 lib:['会話文の問題は、2人の会話が<b>答えへの道すじ</b>になっています。前の会話で見つけたきまりを、次の問いで使います。',
  '【ア】【イ】などの空らんは、会話の直前・直後にヒントがあります。小さい数で実際にためしてみると、きまりが見えてきます。',
  '「理由を説明しなさい」は、①何を□とおくか、②式や図でどう考えたか、③だから何が言えるか、の順に書くと伝わります。'],
 parts:4,max:4,gen:mkGen(4,th7)},
{id:'th8',u:'taimon',g:'J',short:'推理',name:'推理・条件整理の大問（じゃんけん・順位・カード）',pre:[],motto:'分かることから順に、表に書きこんで決めていく',
 lib:['推理の問題は、条件を<b>表</b>にして、ありえないところに×をつけていきます。すぐ決まる条件から使うのがコツです。',
  'じゃんけんの得点の問題は、<b>2人の得点の合計</b>（あいこの回数が分かる）と<b>2人の得点の差</b>（勝った回数のちがいが分かる）に注目します。',
  'カードの問題は、<b>全部のカードの和</b>から分かっていない人の和が出せます。和が同じになる組を書き出して、ほかの条件でしぼります。'],
 parts:3,max:4,gen:mkGen(3,th8)},
{id:'th9',u:'taimon',g:'J',short:'行列の大問',name:'ニュートン算の大問（行列・ポンプ）',pre:['u1'],motto:'へらした量 ＝ はじめの量 ＋ ふえた量',
 lib:['行列やポンプの問題では、へらした量は「はじめの量」と「その間にふえた量」の合計です。',
  '2つの場合をくらべると、はじめの量は同じなので、へらした量のちがいは「時間のちがいの分だけふえた量」です。これで1分間にふえる量が分かります。',
  '「○分以内に」「少なくとも何か所」は、わり算の答えを<b>切り上げ</b>ます。1か所あたりの量が分からないときは①とおきます。'],
 parts:3,max:4,gen:mkGen(3,th9)},
{id:'th10',u:'taimon',g:'J',short:'損益食塩水',name:'売買損益・食塩水の大問',pre:['r3'],motto:'もとにする量はどれ？ 変わらないものはどれ？',
 lib:['売買では、<b>定価は仕入れね</b>をもとに、<b>値引きは定価</b>をもとにします。売れ残りも仕入れにはお金がかかっていることに注意します。',
  '食塩水は、こさをたしたり平均したりせず、<b>食塩の重さ</b>と<b>食塩水の重さ</b>を出してから、食塩 ÷ 食塩水 × 100 でこさを求めます。',
  'やりとりをしても、2つの容器を合わせた食塩と食塩水の重さは変わりません。水を加える・蒸発させるときは食塩の重さが、食塩を加えるときは水の重さが変わりません。'],
 parts:3,max:4,gen:mkGen(3,th10)}
);
})();
