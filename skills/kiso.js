/* 単元：1〜3年のきほん・図形のなかま・動く点とグラフ（担当：skills/kiso.js） */
(function(){'use strict';
/* ---------- このファイルだけで使う道具 ---------- */
const RD=Math.PI/180,r1=n=>Math.round(n*10)/10;
const ln=(x1,y1,x2,y2,c='ln')=>`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${c}"/>`;
const rc=(x,y,w,h,c='sh')=>`<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" class="${c}"/>`;
const cir=(x,y,r,c='sh')=>`<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" class="${c}"/>`;
const pts=P=>P.map(p=>r1(p[0])+','+r1(p[1])).join(' ');
const pg=(P,c='sh')=>`<polygon points="${pts(P)}" class="${c}"/>`;
const pl=(P,c='br')=>`<polyline points="${pts(P)}" class="${c}"/>`;
const brk=(a,b,y,d,t)=>`<path class="br" d="M${r1(a)} ${r1(y)}V${r1(y+d)}H${r1(b)}V${r1(y)}"/>`+T((a+b)/2,d<0?y+d-8:y+d+22,t);
const KANA=['ア','イ','ウ','エ','オ'];
const pk=(g,right,wrongs)=>{const o=g.sh([right,...wrongs]);return{opts:o,a:o.indexOf(right)}};
const NAMES=['ゆうな','はると','さくら','そうた','みお','けんと'];
const hm12=t=>{t=((t%720)+720)%720;const h=Math.floor(t/60);return[h===0?12:h,t%60]};
const cen=P=>[P.reduce((s,p)=>s+p[0],0)/P.length,P.reduce((s,p)=>s+p[1],0)/P.length];
const away=(Q,G,d)=>{const dx=Q[0]-G[0],dy=Q[1]-G[1],l=Math.hypot(dx,dy)||1;return[Q[0]+dx/l*d,Q[1]+dy/l*d]};
const vlab=(P,names,d=18)=>{const G=cen(P);return P.map((p,i)=>{const q=away(p,G,d);return T(r1(q[0]),r1(q[1]+6),names[i])}).join('')};
const par=s=>/[+−]/.test(s)?`(${s})`:s;

/* 10のまとまりの図（10のわく） list=[[こ数,クラス],...] */
const frames=(list,lab)=>{const cls=[];list.forEach(([n,c])=>{for(let i=0;i<n;i++)cls.push(c)});const nf=Math.max(1,Math.ceil(cls.length/10));let s='';
  for(let f=0;f<nf;f++){const x0=f?290:30;for(let r=0;r<2;r++)for(let c=0;c<5;c++){const i=f*10+r*5+c;s+=rc(x0+c*44,12+r*44,44,44,'br');if(i<cls.length)s+=cir(x0+c*44+22,34+r*44,16,cls[i])}}
  return svg(540,lab?140:112,s+(lab?T(270,132,lab):''))};
/* 1れつに ならんだ 子ども */
const rowFig=(N,me,brs)=>{const sp=Math.min(30,440/Math.max(N-1,1)),x0=270-(N-1)*sp/2,y=72;let s=T(x0-16,y+6,'前','','end');
  for(let i=0;i<N;i++)s+=cir(x0+i*sp,y,10,i===me?'s2':'s1');
  for(const [i,j,t,up] of brs)s+=up?brk(x0+i*sp-12,x0+j*sp+12,y-16,-10,t):brk(x0+i*sp-12,x0+j*sp+12,y+16,10,t);
  return svg(540,140,s)};
/* 位の表 */
const placeT=(vals,lab)=>{let s='';['百の位','十の位','一の位'].forEach((h,i)=>{const x=60+i*140;s+=rc(x,10,140,40,'s1')+rc(x,50,140,50,'br')+T(x+70,37,h)+T(x+70,82,vals[i])});
  return svg(540,lab?140:110,s+(lab?T(270,132,lab):''))};
/* 数の線 */
const numLine=(A,s,k)=>{const x0=50,dx=44,y=74;let d=ln(x0-10,y,x0+10*dx+20,y);
  for(let i=0;i<=10;i++){const L=i%5?8:14;d+=ln(x0+i*dx,y-L,x0+i*dx,y+L)}
  d+=T(x0,y+40,A)+T(x0+10*dx,y+40,A+10*s);
  if(k>0)d+=`<path class="br" d="M${x0+k*dx} ${y-44}V${y-18}M${x0+k*dx-6} ${y-26}L${x0+k*dx} ${y-18}L${x0+k*dx+6} ${y-26}"/>`+T(x0+k*dx,y-50,'？');
  else d+=brk(x0,x0+dx,y-20,-10,'1めもり ？');
  return svg(540,126,d)};
/* 時計 */
const clock=(h,m)=>{const cx=270,cy=136,R=112;let s=cir(cx,cy,R,'br');
  for(let i=0;i<60;i++){const a=i*6*RD,L=i%5?6:13;s+=ln(cx+Math.sin(a)*(R-L),cy-Math.cos(a)*(R-L),cx+Math.sin(a)*R,cy-Math.cos(a)*R)}
  for(let i=1;i<=12;i++){const a=i*30*RD;s+=T(r1(cx+Math.sin(a)*(R-32)),r1(cy-Math.cos(a)*(R-32)+6),i)}
  const hand=(deg,L,w,c)=>{const a=deg*RD,ux=Math.sin(a),uy=-Math.cos(a);return pg([[cx+ux*L,cy+uy*L],[cx-uy*w,cy+ux*w],[cx-ux*14,cy-uy*14],[cx+uy*w,cy-ux*w]],c)};
  s+=hand((h%12)*30+m/2,62,7,'s2')+hand(m*6,98,4,'sh')+cir(cx,cy,5,'s2');
  return svg(540,276,s)};
/* 分数の図（テープ・正方形・円） */
const fracFig=(kind,n,k)=>{let s='';
  if(kind==='tape'){const w=420/n;for(let i=0;i<n;i++)s+=rc(60+i*w,20,w,60,i===k?'s2':'s1');return svg(540,100,s)}
  if(kind==='sq'){const S=180,x0=180,y0=10,[c,r]=n===2?[2,1]:n===3?[3,1]:n===4?[2,2]:[4,2];for(let i=0;i<n;i++){const cc=i%c,rr=Math.floor(i/c);s+=rc(x0+cc*S/c,y0+rr*S/r,S/c,S/r,i===k?'s2':'s1')}return svg(540,200,s)}
  const cx=270,cy=100,R=88;for(let i=0;i<n;i++){const a1=i*360/n*RD,a2=(i+1)*360/n*RD;
    s+=`<path d="M${cx} ${cy}L${r1(cx+R*Math.sin(a1))} ${r1(cy-R*Math.cos(a1))}A${R} ${R} 0 0 1 ${r1(cx+R*Math.sin(a2))} ${r1(cy-R*Math.cos(a2))}Z" class="${i===k?'s2':'s1'}"/>`}
  return svg(540,200,s)};
/* そろばん（digs=各けたの数字、labs=位の名前） */
const soro=(digs,labs)=>{const n=digs.length,sp=440/n;let s=rc(40,20,460,200,'br');
  for(let i=0;i<n;i++){const x=50+sp*(i+.5),d=digs[i],c=d%5;s+=ln(x,22,x,218);
    const bead=y=>pg([[x-22,y],[x,y-10],[x+22,y],[x,y+10]],'sh');
    s+=bead(d>=5?64:34);for(let j=0;j<c;j++)s+=bead(94+20*j);for(let j=0;j<4-c;j++)s+=bead(208-20*j);
    s+=T(x,246,labs[i])}
  return svg(540,258,s+rc(40,74,460,8,'s2'))};
const beadTxt=d=>d===0?'たまなし → 0':(d>=5?'5だま1こ':'')+(d>=5&&d%5?'と':'')+(d%5?`1だま${d%5}こ`:'')+` → ${d}`;
/* 棒グラフ */
const barG=(cats,vals,u,un,title,hide)=>{const n=cats.length,nM=Math.ceil(Math.max(...vals)/u/5)*5,X0=80,Y0=226,Hd=180,per=Hd/nM,slot=430/n,bw=Math.min(54,slot*.55);
  let s=T(X0-8,24,`（${un}）`,'','end')+T(310,24,title);
  for(let i=1;i<=nM;i++)s+=ln(X0,Y0-i*per,X0+430,Y0-i*per,'tk');
  for(let i=0;i<=nM;i+=5)s+=T(X0-8,Y0-i*per+6,i*u,'','end');
  cats.forEach((c,i)=>{const x=X0+slot*(i+.5);s+=i===hide?T(x,Y0-16,'？'):rc(x-bw/2,Y0-vals[i]/u*per,bw,vals[i]/u*per,'s1');s+=T(x,Y0+24,c)});
  return svg(540,256,s+ln(X0,Y0,X0+430,Y0)+ln(X0,Y0,X0,Y0-Hd-6))};
/* 箱（直方体）の見取図 */
const boxF=(a,b,c,o={})=>{const k=Math.min(280/(a+b*.5),150/(c+b*.4),36),W=(a+b*.5)*k,ox=(540-W)/2,oy=30+(c+b*.4)*k;
  const P=(x,y,z)=>[ox+x*k+y*k*.5,oy-z*k-y*k*.4];
  const A=P(0,0,0),B=P(a,0,0),C=P(a,b,0),D=P(0,b,0),E=P(0,0,c),F=P(a,0,c),G=P(a,b,c),H=P(0,b,c);
  let s=pg([A,B,F,E],'sh')+pg([E,F,G,H],'s1')+pg([B,C,G,F],'s1')+ln(...D,...A,'tk')+ln(...D,...C,'tk')+ln(...D,...H,'tk');
  if(o.rib)s+=ln(...P(a/2,0,0),...P(a/2,0,c),'hg')+ln(...P(a/2,0,c),...P(a/2,b,c),'hg')+ln(...P(0,b/2,c),...P(a,b/2,c),'hg')+ln(...P(a,b/2,0),...P(a,b/2,c),'hg')+cir(...P(a/2,b/2,c),6,'s2');
  if(o.lab!==false)s+=T(r1((A[0]+B[0])/2),r1(A[1]+26),o.la??`${a}cm`)+T(r1((B[0]+C[0])/2+12),r1((B[1]+C[1])/2+18),o.lb??`${b}cm`,'','start')+T(r1(A[0]-10),r1((A[1]+E[1])/2+6),o.lc??`${c}cm`,'','end');
  if(o.v){const L=(p,t,dx,dy,an)=>T(r1(p[0]+dx),r1(p[1]+dy),t,'',an);
    s+=L(A,'A',-8,20,'end')+L(B,'B',8,20,'start')+L(C,'C',10,8,'start')+L(D,'D',-6,-6,'end')+L(E,'E',-8,-4,'end')+L(F,'F',-8,22,'end')+L(G,'G',8,-4,'start')+L(H,'H',-6,-8,'end')}
  return svg(540,r1(oy+44),s)};
/* 座標つきグラフ */
function grf(o){const H=o.H||280,X0=80,Y0=H-56,Wd=390,Hd=Y0-40;
  const sx=v=>X0+v/o.xm*Wd,sy=v=>Y0-v/o.ym*Hd;
  let s=ln(X0,Y0,X0+Wd+24,Y0)+ln(X0,Y0,X0,Y0-Hd-14)+T(X0-6,Y0+22,'0','','end')+T(536,Y0+48,o.xl,'','end')+T(X0+6,18,o.yl,'','start');
  for(const [x,y] of o.gd||[])s+=ln(sx(x),sy(y),sx(x),Y0,'tk')+ln(X0,sy(y),sx(x),sy(y),'tk');
  for(const [v,t] of o.xt||[]){const x=sx(v);s+=ln(x,Y0,x,Y0+6)+T(r1(x),Y0+24,t)}
  for(const [v,t] of o.yt||[]){const y=sy(v);s+=ln(X0-6,y,X0,y)+T(X0-10,r1(y+6),t,'','end')}
  for(const L of o.ls)s+=pl(L.map(([x,y])=>[sx(x),sy(y)]));
  for(const t of o.tx||[])s+=T(r1(sx(t[0])+(t[3]||0)),r1(sy(t[1])-10),t[2]);
  return svg(540,H,s)}

SK.push(
/* ================= 1〜3年のきほん ================= */
{id:'b1',u:'kiso',g:1,short:'20までの数',name:'いくつといくつ・20までの数・くり上がりのたし算',pre:[],motto:'10の まとまりを 作ると 計算が らくになる',
 lib:['数は「いくつと いくつ」に 分けられます。とくに 10を「1と9」「2と8」「3と7」「4と6」「5と5」に 分ける くみ合わせは、くり上がり・くり下がりの もとに なります。','11から 19までの 数は「10と いくつ」です。13は 10と 3。十の位の 1は「10の まとまりが 1つ」という いみです。','<b>くり上がりの たし算</b>（8 + 5）は、8に あと2で 10。5を 2と3に 分けて、8 + 2 = 10、10 + 3 = 13。<b>くり下がりの ひき算</b>（13 − 8）は、13を 10と3に 分けて、10 − 8 = 2、2 + 3 = 5。','ならんでいる 人数の 問題では、図を かいて「自分を 2回 数えていないか」「自分を 数えわすれていないか」を たしかめます。'],
 gen(l,g){const it=g.p(ITEMS);
  if(l===1){const t=g.i(0,2);
   if(t===0){const n=g.i(5,10),a=g.i(1,n-1);return{q:`${n}は ${a}と いくつですか。`,...ops(g,n,a,'-'),ans:n-a,unit:'',fig:frames([[a,'s1'],[n-a,'gh']],`${n}は ${a}と ？`),hint:`${a}から ${n}まで、あと いくつ？`,
     ex:[`${n}こを、${a}こと のこりに 分けて 考えます。`,`${a}の つぎから ${n}まで 数えると ${n-a}こ。式　${n} − ${a} = ${n-a}`,`たしかめ　${a} + ${n-a} = ${n}`]}}
   if(t===1){const a=g.i(1,9);return{q:`10と ${a}で いくつですか。`,...ops(g,10,a,'+'),ans:10+a,unit:'',fig:frames([[10,'s1'],[a,'s2']],`10と ${a}で ？`),hint:'10の まとまりが 1つと、ばらが いくつ？',
     ex:[`10の まとまりが 1つと、ばらが ${a}こ です。`,`十の位が 1、一の位が ${a}で ${10+a}`]}}
   const a=g.i(1,9),n=10+a;return{q:`${n}は 10と いくつですか。`,...ops(g,n,10,'-'),ans:a,unit:'',fig:frames([[10,'s1'],[a,'gh']],`${n}は 10と ？`),hint:'一の位の 数を 見よう。',
     ex:[`${n}の 十の位の 1は「10が 1つ」、一の位の ${a}は「ばらが ${a}こ」です。`,`だから ${n}は 10と ${a}。式　${n} − 10 = ${a}`]}}
  if(l===2){let a,b;do{a=g.i(3,9);b=g.i(2,9)}while(a+b<11);const c=10-a,s=a+b,st=g.i(0,2);
   const q=st===0?`${it.n}を ${a}${it.c} 持っています。${b}${it.c} もらうと、ぜんぶで 何${it.c}に なりますか。`:st===1?`はこに ${it.n}が ${a}${it.c}、ふくろに ${b}${it.c} 入っています。あわせて 何${it.c}ですか。`:`${a} + ${b} を、10の まとまりを 作って 計算しましょう。`;
   return{q,...(st<2?ops(g,a,b,'+'):{}),ans:s,unit:st<2?it.c:'',fig:frames([[a,'s1'],[b,'s2']]),hint:`${a}は あと いくつで 10に なるかな？`,
    ex:[`${a}は あと ${c}で 10に なります。そこで ${b}を ${c}と ${b-c}に 分けます。`,`${a} + ${c} = 10、10 + ${b-c} = ${s}`,'10の まとまりを 先に 作ると、くり上がりの 計算が かんたんに なります。']}}
  const t=g.i(0,2),nm=g.p(NAMES);
  if(t===0){const n=g.i(11,18),b=g.i(Math.max(n-9,2),9);return{q:`${it.n}が ${n}${it.c} あります。${b}${it.c} 使うと、のこりは 何${it.c}ですか。`,...ops(g,n,b,'-'),ans:n-b,unit:it.c,fig:frames([[n-b,'s1'],[b,'gh']],`のこり ？${it.c}`),hint:`${n}を 10と ${n-10}に 分けて、10から ${b}を ひいてみよう。`,
    ex:[`${n}を 10と ${n-10}に 分けます。${n-10}から ${b}は ひけないので、10から ひきます。`,`10 − ${b} = ${10-b}、${10-b} + ${n-10} = ${n-b}`,`たしかめ　${n-b} + ${b} = ${n}`]}}
  if(t===1){const a=g.i(3,10),b=g.i(3,10),N=a+b-1;return{q:`子どもが 1れつに ならんでいます。${nm}さんは 前から ${a}番目で、うしろから ${b}番目です。子どもは みんなで 何人ですか。`,
    ...choose(g,`${a} + ${b} − 1`,[`${a} + ${b}`,`${a} + ${b} + 1`,`${Math.max(a,b)} − ${Math.min(a,b)}`]),ans:N,unit:'人',fig:rowFig(N,a-1,[[0,a-1,`前から ${a}番目`,1],[a-1,N-1,`うしろから ${b}番目`,0]]),hint:`${nm}さんを 2回 数えていないかな？`,
    ex:[`図に かくと、${nm}さんは「前から」にも「うしろから」にも 入っています。`,`${a} + ${b} では ${nm}さんを 2回 数えているので、1を ひきます。`,`${a} + ${b} − 1 = ${N}（人）`]}}
  const a=g.i(2,9),b=g.i(2,9),N=a+b+1;return{q:`子どもが 1れつに ならんでいます。${nm}さんの 前に ${a}人、うしろに ${b}人 います。子どもは みんなで 何人ですか。`,
    ...choose(g,`${a} + ${b} + 1`,[`${a} + ${b}`,`${a} + ${b} − 1`,`${a} + ${b} + 2`]),ans:N,unit:'人',fig:rowFig(N,a,[[0,a-1,`${a}人`,1],[a+1,N-1,`${b}人`,0]]),hint:`${nm}さん じしんも 1人と 数えよう。`,
    ex:[`前の ${a}人と うしろの ${b}人には、${nm}さんが 入っていません。`,`${nm}さんの 1人を たして　${a} + ${b} + 1 = ${N}（人）`]}}},

{id:'b2',u:'kiso',g:2,short:'1000まで',name:'100・1000までの数（位・数の線）',pre:['b1'],motto:'100が いくつ、10が いくつ、1が いくつ',
 lib:['3けたの 数は、百の位・十の位・一の位で できています。365は「100が 3こ、10が 6こ、1が 5こ」。','位の へやに 何も ないときは <b>0</b>を 書きます。100が 4こと 1が 7こ → 407（十の位の 0を わすれない）。','数の線では、まず <b>1めもりが いくつか</b>を 読みます。0から 100までが 10めもりなら、1めもりは 10です。','10が 10こで 100、100が 10こで 1000。だから 350は 10が 35こ 集まった 数です。'],
 gen(l,g){
  if(l===1){if(g.r()<.5){const a=g.i(1,9),b=g.p([0,g.i(1,9),g.i(1,9)]),c=g.p([0,g.i(1,9),g.i(1,9)]),N=100*a+10*b+c;
    return{q:`100を ${a}こ、10を ${b}こ、1を ${c}こ あわせた 数は いくつですか。`,ans:N,unit:'',fig:placeT([a,b,c],'この数は ？'),hint:'位の へやに 数を 入れてみよう。',
     ex:[`100が ${a}こで ${a*100}、10が ${b}こで ${b*10}、1が ${c}こで ${c}。`,`位の へやに ${a}、${b}、${c}を 入れると ${N}`,b===0||c===0?'へやが 空っぽの 位には 0を 書きます。':`${a*100} + ${b*10} + ${c} = ${N}`]}}
   const N=g.i(101,999),d=[Math.floor(N/100),Math.floor(N/10)%10,N%10],p=g.i(0,2),pn=['百','十','一'][p];
   return{q:`${N}の ${pn}の位の 数字は 何ですか。`,ans:d[p],unit:'',fig:placeT(d.map((x,i)=>i===p?'？':x)),hint:'右から 一の位・十の位・百の位 です。',
    ex:[`${N}を 位の へやに 分けると、百の位 ${d[0]}、十の位 ${d[1]}、一の位 ${d[2]}。`,`${N}は 100が ${d[0]}こ、10が ${d[1]}こ、1が ${d[2]}こ 集まった 数です。`]}}
  if(l===2){const s=g.p([1,2,5,10,100]),A=10*s*g.i(0,Math.floor((1000-10*s)/(10*s))),ask=g.r()<.7;
   if(ask){const k=g.i(1,9);return{q:'下の 数の線で、矢じるしの ところの 数は いくつですか。',ans:A+k*s,unit:'',fig:numLine(A,s,k),showFig:1,hint:'まず 1めもりが いくつかを 考えよう。',
     ex:[`${A}から ${A+10*s}までの ${10*s}が 10めもりに 分かれているので、1めもりは ${s}。`,`矢じるしは ${A}から ${k}めもり 右。${s}ずつ ${k}回 ふえて ${A} + ${s*k} = ${A+s*k}`]}}
   return{q:'下の 数の線で、1めもりは いくつを あらわしていますか。',ans:s,unit:'',fig:numLine(A,s,0),showFig:1,hint:'あいだの 大きさを、めもりの 数で 分けよう。',
    ex:[`${A}から ${A+10*s}までは ${10*s}。それが 10めもりに 分かれています。`,`${s}を 10こ 集めると ${10*s}なので、1めもりは ${s}`]}}
  const t=g.i(0,3);
  if(t===0){let n;do{n=g.i(12,99)}while(n%10===0);return{q:`10を ${n}こ 集めた 数は いくつですか。`,...ops(g,10,n,'*'),ans:10*n,unit:'',hint:'10が 10こで 100 だったね。',
    ex:['10が 10こで 100です。',`${n}こは 10こが ${Math.floor(n/10)}組と ${n%10}こ → ${Math.floor(n/10)*100}と ${n%10*10}`,`あわせて ${10*n}`]}}
  if(t===1){let N;do{N=10*g.i(11,99)}while(N%100===0);const h=Math.floor(N/100);return{q:`${N}は 10を いくつ 集めた 数ですか。`,...ops(g,N,10,'/'),ans:N/10,unit:'',hint:'100は 10が 10こ です。',
    ex:[`${N}は ${h*100}と ${N%100}。`,`${h*100}は 10が ${h*10}こ、${N%100}は 10が ${N%100/10}こ。`,`あわせて ${h*10} + ${N%100/10} = ${N/10}こ`]}}
  if(t===2){const a=g.p([1,10,100,g.i(2,9),g.i(2,9)*10,g.i(2,9)*100]);return{q:`1000より ${a} 小さい 数は いくつですか。`,...ops(g,1000,a,'-'),ans:1000-a,unit:'',hint:'1000は 100が 10こ、10が 100こ です。',
    ex:['1000は 100が 10こ、10が 100こ、1が 1000こ と 考えられます。',`1000 − ${a} = ${1000-a}`]}}
  const up=g.r()<.5,N=up?g.i(1,8)*100+90+g.i(0,9):g.i(1,9)*100+g.i(0,9);
  return{q:`${N}より 10 ${up?'大きい':'小さい'} 数は いくつですか。`,...ops(g,N,10,up?'+':'-'),ans:up?N+10:N-10,unit:'',hint:'十の位を 見よう。',
   ex:up?['十の位が 9なので、10 ふえると 十の位が くり上がって 百の位が 1 ふえます。',`${N} + 10 = ${N+10}`]:['十の位が 0なので、百の位から 1（10が 10こ）を かりてきます。',`${N} − 10 = ${N-10}`]}}},

{id:'b3',u:'kiso',g:2,short:'九九',name:'九九（かけ算の きまり）',pre:['b1'],motto:'1つ分 × いくつ分。かける数が 1ふえると、かけられる数だけ ふえる',
 lib:['かけ算は「1つ分の 数 × いくつ分」です。3こずつ 4さら分は 3 × 4 = 12。','○の段では、かける数が 1 ふえると 答えは ○ ふえます。7 × 6 を わすれても、7 × 5 = 35 に 7を たして 42。','かける数と かけられる数を 入れかえても 答えは 同じです（3 × 8 = 8 × 3）。','九九の 表には、同じ 答えが 何回も 出てきます。12は 2 × 6、3 × 4、4 × 3、6 × 2 の 4回です。'],
 gen(l,g){
  const KK=[{f:(a,b)=>`1ふくろに ${a}こずつ あめが 入っています。${b}ふくろでは、あめは ぜんぶで 何こですか。`,u:'こ',one:'1ふくろ分'},
   {f:(a,b)=>`長いす 1きゃくに ${a}人ずつ すわります。長いす ${b}きゃくでは、何人 すわれますか。`,u:'人',one:'1きゃく分'},
   {f:(a,b)=>`1さらに いちごを ${a}こずつ のせます。${b}さら分では、いちごは 何こ いりますか。`,u:'こ',one:'1さら分'},
   {f:(a,b)=>`1はこに えんぴつが ${a}本ずつ 入っています。${b}はこでは、えんぴつは 何本ですか。`,u:'本',one:'1はこ分'},
   {f:(a,b)=>`${a}cmの テープの ${b}ばいの 長さは 何cmですか。`,u:'cm',one:'もとの 長さ'},
   {f:(a,b)=>`1まい ${a}円の 色紙を ${b}まい 買います。代金は 何円ですか。`,u:'円',one:'1まい分'}];
  if(l<3){const a=l===1?g.i(2,5):g.i(6,9),b=g.i(2,9),c=g.p(KK),P=a*b;
   return{q:c.f(a,b),...ops(g,a,b,'*'),ans:P,unit:c.u,fig:tape([{top:`ぜんぶで ？${c.u}`,segs:Array.from({length:b},()=>({v:a,t:a}))}]),hint:`${c.one}は いくつ？ それが いくつ分？`,
    ex:[`${c.one}が ${a}で、それが ${b}こ分 → かけ算 ${a} × ${b}`,`${a}の段：${a} × ${b-1} = ${a*(b-1)}。かける数が 1 ふえると 答えは ${a} ふえるので ${a*(b-1)} + ${a} = ${P}`,`答え　${P}${c.u}`]}}
  const t=g.i(0,4),a=g.i(2,9),b=g.i(2,9),P=a*b;
  if(t===0)return{q:`${a} × □ = ${P}　□に 入る 数は いくつですか。`,ans:b,unit:'',hint:`${a}の段を じゅんに 言ってみよう。`,
    ex:[`${a}の段を じゅんに 言っていき、答えが ${P}に なる ところを さがします。`,`${a} × ${b-1} = ${a*(b-1)}、${a} × ${b} = ${P} → □は ${b}`]};
  if(t===1)return{q:`□ × ${b} = ${P}　□に 入る 数は いくつですか。`,ans:a,unit:'',hint:'かける数と かけられる数を 入れかえても 答えは 同じ。',
    ex:[`かける数と かけられる数を 入れかえても 答えは 同じなので、${b} × □ = ${P} と 考えます。`,`${b}の段で 答えが ${P}に なるのは ${b} × ${a} → □は ${a}`]};
  if(t===2)return{q:`${a} × ${b} の 答えは、${a} × ${b-1} の 答えより いくつ 大きいですか。`,ans:a,unit:'',hint:`${a} × ${b}は ${a}が ${b}こ分です。`,
    ex:[`${a} × ${b}は ${a}が ${b}こ分、${a} × ${b-1}は ${a}が ${b-1}こ分。`,`ちがいは ${a}が 1こ分なので ${a}（${P} − ${a*(b-1)} = ${a}）`]};
  if(t===3){const K=a*(b+1);return{q:`${a} × ${b+1} = ${K} を つかって、${a} × ${b} の 答えを 求めましょう。`,...choose(g,`${K} − ${a}`,[`${K} − ${b}`,`${K} + ${a}`,`${K} − 1`]),ans:P,unit:'',hint:'かける数が 1 へると、答えは いくつ へる？',
    ex:[`かける数が 1 へると、答えは かけられる数の ${a}だけ へります。`,`${K} − ${a} = ${P}`,`たしかめ　${a} × ${b} = ${P}`]}}
  const Q=g.p([4,6,8,9,12,16,18,24,36]),L=[];for(let x=1;x<=9;x++)for(let y=1;y<=9;y++)if(x*y===Q)L.push(`${x} × ${y}`);
  return{q:`九九の 表で、答えが ${Q}に なる ところは いくつ ありますか。`,ans:L.length,unit:'',hint:'1の段から 9の段まで じゅんに さがそう。',
   ex:[`答えが ${Q}に なる 九九は　${L.join('、')}`,`ぜんぶで ${L.length}つ。かける数と かけられる数を 入れかえた ものが 組に なっています。`]}}},

{id:'b4',u:'kiso',g:1,short:'時計',name:'時計の 読み方（何時何分）',pre:[],motto:'みじかい はりは「時」、長い はりは「分」',
 lib:['みじかい はりは「何時」を、長い はりは「何分」を あらわします。','長い はりは、数字 1つ分で 5分 すすみます。数字の 3なら 15分、8なら 40分。小さい めもり 1つは 1分です。','みじかい はりが 2つの 数字の あいだに あるときは、<b>小さいほうの 数字</b>（すぎた ほう）を 読みます。7と 8の あいだなら 7時。','長い はりが ひと回り（60分）すると、みじかい はりは 数字 1つ分 すすみます（1時間 ＝ 60分）。'],
 gen(l,g){const h=g.i(1,12);
  if(l===1){const m=g.p([0,30]);return{q:'図の 時計は 何時何分を さしていますか。（ちょうど「何時」の ときは、分に 0を 書きましょう）',fields:[{u:'時',a:h},{u:'分',a:m}],fig:clock(h,m),showFig:1,hint:'みじかい はり（オレンジ）から 読もう。',
    ex:['みじかい はり（オレンジ）は「何時」、長い はりは「何分」を あらわします。',m===0?`長い はりが 12 → ちょうど。みじかい はりが ${h} → ${h}時0分`:`長い はりが 6 → 30分。みじかい はりは ${h}と ${h%12+1}の あいだ → ${h}時30分`]}}
  if(l===2){let m;do{m=g.r()<.5?5*g.i(1,11):g.i(1,59)}while(m===30);const k=Math.floor(m/5);
   return{q:'図の 時計は 何時何分を さしていますか。',fields:[{u:'時',a:h},{u:'分',a:m}],fig:clock(h,m),showFig:1,hint:'長い はりは 数字 1つで 5分 すすむよ。',
    ex:['長い はりは、数字 1つ分で 5分、小さい めもり 1つで 1分 すすみます。',m%5===0?`長い はりが ${k} → 5 × ${k} = ${m}分`:`長い はりは ${k||12}の ところから 小さい めもり ${m%5}こ 先 → ${k*5} + ${m%5} = ${m}分`,`みじかい はりは ${h}を すぎて、まだ ${h%12+1}に とどいていないので ${h}時。→ ${h}時${m}分`]}}
  const m=5*g.i(0,11),after=g.r()<.6,d=after?g.p([10,15,20,25,30,35,40,45,50,70,80,90]):g.p([5,10,15,20,25,30,35,40,45,50]);
  const dt=d<60?`${d}分`:`1時間${d-60}分`,[H2,M2]=hm12(h*60+m+(after?d:-d));
  let ex;
  if(after){const s=m+d;ex=[`今は ${h}時${m}分。分の ところに ${d}分を たすと ${m} + ${d} = ${s}分。`,s<60?`60分に ならないので、時は ${h}時の まま。`:`60分で 1時間 くり上がるので、${s}分 ＝ ${Math.floor(s/60)}時間${s%60}分 → 時が ${Math.floor(s/60)} すすむ。`,`答え　${H2}時${M2}分`]}
  else ex=m>=d?[`今は ${h}時${m}分。${m}分から ${d}分 もどると ${m} − ${d} = ${m-d}分。`,`答え　${H2}時${M2}分`]:[`今は ${h}時${m}分。${m}分から ${d}分は ひけないので、1時間（60分）もどして ${h===1?12:h-1}時${m+60}分 と 考えます。`,`${m+60} − ${d} = ${m+60-d}分 → 答え　${H2}時${M2}分`];
  return{q:`図の 時計の 時こくから ${dt}${after?'たった':'前の'} 時こくは 何時何分ですか。`,fields:[{u:'時',a:H2},{u:'分',a:M2}],fig:clock(h,m),showFig:1,hint:'まず 今の 時こくを 読もう。60分で 1時間です。',ex}}},

{id:'b5',u:'kiso',g:2,short:'かんたんな分数',name:'かんたんな 分数（1/2・1/4・1/8）',pre:[],motto:'同じ 大きさに 分けた 1つ分が「何分の一」',
 lib:['もとの 大きさを 同じ 大きさに 2つに 分けた 1つ分を「2分の1」と いい、1/2 と 書きます。4つに 分けた 1つ分は 1/4、8つに 分けた 1つ分は 1/8 です。','<b>同じ 大きさに</b> 分けて いなければ、1/2 とは いいません。','もとが 同じなら、分ける 数が 多いほど 1つ分は 小さく なります（1/8 は 1/4 より 小さい）。','1/4 を 4つ 集めると もとの 大きさに もどります。だから 1/4 が 3cmなら、もとは 3 × 4 = 12cm。'],
 gen(l,g){const n=g.p([2,3,4,8]);
  if(l===1){const o=g.p([{n:'テープ',k:'tape'},{n:'おりがみ',k:'sq'},{n:'ピザ',k:'pie'},{n:'ホットケーキ',k:'pie'}]),k=g.i(0,n-1);
   return{q:`図のように、${o.n}を 同じ 大きさに ${n}つに 分けました。色を ぬった ところの 大きさは、もとの 大きさの 何分の一ですか。（1/2 のように 書きましょう）`,frac:1,ans:1/n,ansText:`1/${n}`,fig:fracFig(o.k,n,k),showFig:1,hint:'いくつに 分けた 1つ分かな？',
    ex:[`もとの 大きさを 同じ 大きさに ${n}つに 分けた 1つ分を「${n}分の1」と いい、1/${n} と 書きます。`,`色の ところを ${n}つ 集めると、もとの 大きさに もどります。`]}}
  if(l===2){const o=g.p([{n:'テープ',u:'cm'},{n:'リボン',u:'cm'},{n:'ひも',u:'m'},{n:'あめ',u:'こ',c:1},{n:'おはじき',u:'こ',c:1}]),q=g.i(2,9),W=n*q;
   return{q:o.c?`${o.n}が ${W}こ あります。その 1/${n}は 何こですか。`:`${W}${o.u}の ${o.n}の 1/${n}の 長さは 何${o.u}ですか。`,...ops(g,W,n,'/'),ans:q,unit:o.u,fig:parts(n,{k:1,kt:'？',top:`${W}${o.u}`}),hint:`同じ 大きさに ${n}つに 分けた 1つ分です。`,
    ex:[`1/${n}は、${W}${o.u}を 同じ 大きさに ${n}つに 分けた 1つ分です。`,`${n} × □ = ${W} の □を 九九で さがすと ${q}。式　${W} ÷ ${n} = ${q}`,`たしかめ　${q}${o.u}を ${n}つ 集めると ${W}${o.u}`]}}
  if(g.r()<.6){const a=g.i(2,9);return{q:`ある テープの 1/${n}の 長さは ${a}cmです。もとの テープの 長さは 何cmですか。`,...ops(g,a,n,'*'),ans:a*n,unit:'cm',fig:parts(n,{k:1,kt:`${a}cm`,top:'もと ？cm'}),hint:`1/${n}を いくつ 集めると もとに なる？`,
    ex:[`1/${n}を ${n}つ 集めると、もとの 大きさに なります。`,`${a} × ${n} = ${a*n}（cm）`,`たしかめ　${a*n}cmの 1/${n}は ${a}cm`]}}
  let n2;do{n2=g.p([2,3,4,8])}while(n2===n);const W=g.p([24,48]);
  return{q:`同じ 長さ ${W}cmの テープが 2本 あります。1本は 1/${n}の 長さに、もう 1本は 1/${n2}の 長さに 切りとりました。長いのは どちらですか。`,pick:pk(g,`1/${Math.min(n,n2)}`,[`1/${Math.max(n,n2)}`]),fig:parts(Math.max(n,n2),{k:1,kt:'',top:`${W}cm`}),hint:'分ける 数が 多いと、1つ分は どうなる？',
   ex:['もとが 同じなら、分ける 数が 少ないほど 1つ分は 大きく なります。',`${W}cmの 1/${n}は ${W/n}cm、1/${n2}は ${W/n2}cm。長いのは 1/${Math.min(n,n2)}`]}}},

{id:'b6',u:'kiso',g:3,short:'そろばん',name:'そろばん（たまの 読み方・たし算ひき算）',pre:['b2'],motto:'5だまは 5、1だまは 1。はりに ついた たまだけ 数える',
 lib:['そろばんの 上の たま（5だま）は 1こで 5、下の たま（1だま）は 1こで 1を あらわします。','はり（まん中の よこぼう）に くっついている たまだけを 数えます。7は 5だま1こと 1だま2こ。','1つの けたが 1つの 位です。右へ 1けた うつると 10分の1、左へ うつると 10倍の 位に なります。一の位を きめれば、小数も あらわせます。','たし算・ひき算は、大きい 位から じゅんに たまを 動かします。'],
 gen(l,g){
  const read=(N,labs,nd)=>{const s=fmt(N).replace('.',''),digs=s.padStart(labs.length,'0').split('').map(Number);return digs};
  const exRead=(digs,labs)=>digs.map((d,i)=>d?`${labs[i]}の位 ${beadTxt(d)}`:'').filter(Boolean).join('、');
  if(l===1){const labs=['万','千','百','十','一'],N=g.i(100,9999),digs=read(N,labs);
   return{q:'図の そろばんが あらわしている 数を 読みましょう。（下の 字は 位です）',ans:N,unit:'',fig:soro(digs,labs),showFig:1,hint:'5だまは 5、1だまは 1。はりに ついている たまだけ 数えよう。',
    ex:['5だまは 1こで 5、1だまは 1こで 1。はりに くっついている たまだけ 数えます。',exRead(digs,labs),`→ ${N}`]}}
  if(l===2){if(g.r()<.5){const labs=['千','百','十','一','1/10'],N=g.i(1,999)+g.i(1,9)/10,digs=read(N,labs);
    return{q:'図の そろばんが あらわしている 数を 読みましょう。（いちばん 右の けたは 1/10の位、つまり 小数第一位です）',ans:N,unit:'',fig:soro(digs,labs),showFig:1,hint:'一の位の 右が 1/10の位。小数点を わすれずに。',
     ex:['一の位の 1つ 右の けたが 1/10の位（小数第一位）です。',exRead(digs,labs).replace('1/10の位','1/10の位'),`→ ${fmt(N)}`]}}
   const labs=['十万','万','千','百','十','一'],N=g.i(10000,999999),digs=read(N,labs);
   return{q:'図の そろばんが あらわしている 数を 読みましょう。（下の 字は 位です）',ans:N,unit:'',fig:soro(digs,labs),showFig:1,hint:'0の けたも わすれずに。',
    ex:['5だまは 1こで 5、1だまは 1こで 1。',exRead(digs,labs),`→ ${N}（たまが ない けたは 0）`]}}
  const labs=['千','百','十','一'];
  if(g.r()<.5){const add=g.r()<.5,A=g.i(25,899),B=add?g.i(5,99):g.i(5,Math.min(99,A-1)),R=add?A+B:A-B,digs=read(A,labs);
   return{q:`図の そろばんの 数に ${B}を ${add?'たす':'ひく'}と、いくつに なりますか。`,...ops(g,A,B,add?'+':'-'),ans:R,unit:'',fig:soro(digs,labs),showFig:1,hint:'まず 図の 数を 読もう。',
    ex:[`図の そろばんは ${A}を あらわしています（${exRead(digs,labs)}）。`,`${A} ${add?'+':'−'} ${B} = ${R}`,'そろばんでは、大きい 位から じゅんに たまを 動かします。']}}
  const R=g.i(60,999),B=g.i(5,Math.min(99,R-10)),digs=read(R,labs);
  return{q:`ある 数に ${B}を たしたら、答えが 図の そろばんのように なりました。はじめの 数は いくつですか。`,...ops(g,R,B,'-'),ans:R-B,unit:'',fig:soro(digs,labs),showFig:1,hint:'たした あとが 図の 数。もとに もどすには？',
   ex:[`図の 数は ${R}。これは「はじめの 数 + ${B}」です。`,`はじめの 数は ${R} − ${B} = ${R-B}`,`たしかめ　${R-B} + ${B} = ${R}`]}}},

{id:'b7',u:'kiso',g:3,short:'棒グラフ',name:'表と 棒グラフ（1めもり・いちばん多い・合計）',pre:[],motto:'まず 1めもりが いくつかを 読む',
 lib:['棒グラフを 読むときは、はじめに <b>1めもりが いくつか</b>を たしかめます。0と 10の あいだが 5めもりなら、1めもりは 2。','ぼうが 長いほど 数が 多い ことを あらわします。いちばん 多い ものは、いちばん 長い ぼうです。','ちがいは「大きい 数 − 小さい 数」、ぜんぶの 数は「みんな たす」。表の「合計」の らんは、このたし算の 答えです。','合計が わかっていれば、かくれている 1つの 数は「合計 − ほかの 数」で 求められます。'],
 gen(l,g){
  const DS=[{t:'すきな くだもの',c:['りんご','みかん','いちご','バナナ','ぶどう'],un:'人'},{t:'すきな あそび',c:['おにごっこ','なわとび','ドッジ','ぶらんこ'],un:'人'},
   {t:'かりた 本の 数',c:['1組','2組','3組','4組','5組'],un:'さつ'},{t:'見つけた 生きもの',c:['ちょう','とんぼ','せみ','ばった','あり'],un:'ひき'},{t:'すきな きゅうしょく',c:['カレー','あげパン','ラーメン','やきそば'],un:'人'}];
  const d=g.p(DS),cats=d.c,n=cats.length;
  const mkV=(u,lo=1)=>g.sh(Array.from({length:18-lo+1},(_,i)=>i+lo)).slice(0,n).map(x=>x*u);
  const intro=`下の 棒グラフは、「${d.t}」を しらべた ものです。`;
  if(l===1){const t=g.i(0,2);
   if(t===0){const u=g.p([2,5,10]),v=mkV(u);return{q:intro+`たての じくの 1めもりは 何${d.un}を あらわしていますか。`,ans:u,unit:d.un,fig:barG(cats,v,u,d.un,d.t),showFig:1,hint:'数が 書いてある めもりの あいだは、いくつに 分かれている？',
     ex:[`0から ${5*u}までの あいだに めもりが 5つ あります。`,`5めもりで ${5*u}なので、1めもりは ${5*u} ÷ 5 = ${u}（${d.un}）`]}}
   if(t===1){const u=g.p([1,2,5]),v=mkV(u),mx=v.indexOf(Math.max(...v));return{q:intro+`いちばん 多いのは どれですか。`,pick:{opts:cats.slice(),a:mx},fig:barG(cats,v,u,d.un,d.t),showFig:1,hint:'いちばん 長い ぼうを さがそう。',
     ex:['ぼうが 長いほど 数が 多い ことを あらわします。',`いちばん 長い ぼうは ${cats[mx]}（${v[mx]}${d.un}）です。`]}}
   const v=mkV(1,2),i=g.i(0,n-1);return{q:intro+`${cats[i]}は 何${d.un}ですか。`,ans:v[i],unit:d.un,fig:barG(cats,v,1,d.un,d.t),showFig:1,hint:'1めもりは いくつかな？',
    ex:['0と 5の あいだが 5めもりなので、1めもりは 1です。',`${cats[i]}の ぼうは ${v[i]}めもり → ${v[i]}${d.un}`]}}
  if(l===2){const t=g.i(0,2),u=g.p([2,5,10]),v=mkV(u);
   if(t===0){const i=g.i(0,n-1);return{q:intro+`${cats[i]}は 何${d.un}ですか。`,ans:v[i],unit:d.un,fig:barG(cats,v,u,d.un,d.t),showFig:1,hint:'まず 1めもりが いくつかを 読もう。',
     ex:[`0から ${5*u}までが 5めもりなので、1めもりは ${u}。`,`${cats[i]}の ぼうは ${v[i]/u}めもり → ${u} × ${v[i]/u} = ${v[i]}（${d.un}）`]}}
   let i,j;if(t===1){do{i=g.i(0,n-1);j=g.i(0,n-1)}while(v[i]<=v[j])}else{i=v.indexOf(Math.max(...v));j=v.indexOf(Math.min(...v))}
   return{q:intro+(t===1?`${cats[i]}は ${cats[j]}より 何${d.un} 多いですか。`:`いちばん 多い ものと、いちばん 少ない ものの ちがいは 何${d.un}ですか。`),...ops(g,v[i],v[j],'-'),ans:v[i]-v[j],unit:d.un,fig:barG(cats,v,u,d.un,d.t),showFig:1,hint:'それぞれの 数を 読んでから くらべよう。',
    ex:[`1めもりは ${u}。${cats[i]}は ${v[i]}${d.un}、${cats[j]}は ${v[j]}${d.un}。`,`ちがいは ${v[i]} − ${v[j]} = ${v[i]-v[j]}（${d.un}）`,`めもりの 数の ちがい（${(v[i]-v[j])/u}めもり）× ${u} でも 求められます。`]}}
  const t=g.i(0,2),u=g.p([1,2,5]);let v=mkV(u);
  if(t===0){const S=v.reduce((a,b)=>a+b,0);return{q:intro+`ぜんぶで 何${d.un}ですか。`,...choose(g,v.join(' + '),[`${Math.max(...v)} × ${n}`,v.slice(0,-1).join(' + '),`${v[0]} + ${v[n-1]}`]),ans:S,unit:d.un,fig:barG(cats,v,u,d.un,d.t),showFig:1,hint:'1つずつ 読んで、みんな たそう。',
    ex:[`1めもりは ${u}。${cats.map((c,i)=>c+' '+v[i]).join('、')}`,`${v.join(' + ')} = ${S}（${d.un}）`]}}
  if(t===1){const S=v.reduce((a,b)=>a+b,0),h=g.i(0,n-1),oth=v.filter((x,i)=>i!==h);return{q:intro+`ただし、${cats[h]}の ぼうは まだ かいていません。表で 合計は ${S}${d.un}でした。${cats[h]}は 何${d.un}ですか。`,
    ...choose(g,`${S} − (${oth.join(' + ')})`,[`${S} − ${oth[0]}`,`${S} + ${oth.join(' + ')}`,`${oth.join(' + ')}`]),ans:v[h],unit:d.un,fig:barG(cats,v,u,d.un,d.t,h),showFig:1,hint:'合計から、ほかの 数を ひこう。',
    ex:[`ほかの ${n-1}つは ${oth.join('、')}。あわせて ${oth.reduce((a,b)=>a+b,0)}${d.un}。`,`${cats[h]}は 合計から ひいて ${S} − ${oth.reduce((a,b)=>a+b,0)} = ${v[h]}（${d.un}）`]}}
  let i=-1,j=-1;for(let tr=0;tr<50&&i<0;tr++){v=mkV(u);for(let x=0;x<n&&i<0;x++)for(let y=0;y<n;y++)if(x!==y&&v[x]%v[y]===0&&v[x]/v[y]>=2&&v[x]/v[y]<=5){i=x;j=y;break}}
  if(i<0){v[0]=6*u;v[1]=2*u;i=0;j=1}
  return{q:intro+`${cats[i]}は ${cats[j]}の 何倍ですか。`,...ops(g,v[i],v[j],'/'),ans:v[i]/v[j],unit:'倍',fig:barG(cats,v,u,d.un,d.t),showFig:1,hint:'何倍は「くらべる 数 ÷ もとの 数」。',
   ex:[`${cats[i]}は ${v[i]}${d.un}、${cats[j]}は ${v[j]}${d.un}。`,`${cats[j]}を もとに するので ${v[i]} ÷ ${v[j]} = ${v[i]/v[j]}（倍）`,`ぼうの 長さでも、${cats[i]}は ${cats[j]}の ${v[i]/v[j]}こ分に なっています。`]}}},

/* ================= 図形のなかま ================= */
{id:'b8',u:'katachi',g:2,short:'三角・四角',name:'三角形と 四角形（直角・長方形・正方形・直角三角形）',pre:[],motto:'まっすぐな 線で かこまれているか、かどは 直角か',
 lib:['3本の まっすぐな 線で かこまれた 形が <b>三角形</b>、4本なら <b>四角形</b>。すきまが あったり、まがった 線が あったりすると 三角形・四角形とは いいません。','まわりの 線を <b>辺</b>、かどの 点を <b>頂点</b>と いいます。三角形は 辺3本・頂点3つ、四角形は 辺4本・頂点4つ。','三角じょうぎの かどのような かどを <b>直角</b>と いいます。4つの かどが みんな 直角の 四角形が <b>長方形</b>、そのうち 4つの 辺の 長さが みんな 同じものが <b>正方形</b>。直角の かどが ある 三角形が <b>直角三角形</b>。','長方形の まわりの 長さは、たて2本と 横2本の 長さを たしたもの。（たて + 横）× 2 で 求められます。'],
 gen(l,g){
  const jit=(P,j=8)=>P.map(([x,y])=>[x+g.i(-j,j),y+g.i(-j,j)]);
  const triP=(cx,cy)=>jit([[cx-48,cy+40],[cx+46,cy+36],[cx+g.i(-25,25),cy-44]]),quadP=(cx,cy)=>jit([[cx-44,cy-36],[cx+40,cy-44],[cx+48,cy+40],[cx-40,cy+42]]);
  const opn=P=>{const a=P[0],b=P[P.length-1],s=[a[0]+(b[0]-a[0])*.35,a[1]+(b[1]-a[1])*.35];return pl([s,b,...P.slice(1,-1).reverse(),a])};
  const crv=P=>{const a=P[0],b=P[P.length-1],G=cen(P),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],c=away(m,G,34);return`<path d="M${pts([a])}L${P.slice(1).map(p=>pts([p])).join('L')}Q${pts([c])} ${pts([a])}Z" class="sh"/>`};
  const cells=list=>svg(540,170,list.map((f,i)=>f(67+135*i,72)+T(67+135*i,160,KANA[i])).join(''));
  if(l===1){const t=g.i(0,2);
   if(t<2){const tri=t===0,right=tri?c=>pg(triP(...c)):c=>pg(quadP(...c)),wr=tri?[c=>opn(triP(...c)),c=>crv(triP(...c)),c=>pg(quadP(...c))]:[c=>opn(quadP(...c)),c=>crv(quadP(...c)),c=>pg(triP(...c))];
    const ord=g.sh([0,1,2,3]),fs=ord.map(i=>i===0?right:wr[i-1]),a=ord.indexOf(0);
    return{q:`次の ア〜エの 中で、${tri?'三角形':'四角形'}は どれですか。`,pick:{opts:KANA.slice(0,4),a},fig:cells(fs.map(f=>(x,y)=>f([x,y]))),showFig:1,hint:`${tri?3:4}本の まっすぐな 線で かこまれているかな？`,
     ex:[`${tri?3:4}本の まっすぐな 線で かこまれた 形を ${tri?'三角形':'四角形'}と いいます。`,`すきまが ある 形や、まがった 線が ある 形は ちがいます。答えは ${KANA[a]}`]}}
   const tri=g.r()<.5,n=tri?3:4,P=tri?triP(270,74):quadP(270,74).map(([x,y])=>[270+(x-270)*1.3,74+(y-74)*1.1]);
   return{q:`図の ${tri?'三角形':'四角形'}には、辺と 頂点が それぞれ いくつ ありますか。`,fields:[{u:'本（辺）',a:n},{u:'こ（頂点）',a:n}],fig:svg(540,150,pg(P)),showFig:1,hint:'まわりの 線が 辺、かどの 点が 頂点です。',
    ex:['まわりの まっすぐな 線を 辺、かどの 点を 頂点と いいます。',`${tri?'三角形':'四角形'}は 辺が ${n}本、頂点が ${n}こ です。`]}}
  if(l===2){
   const GS={rect:()=>{let w,h;do{w=g.i(2,5);h=g.i(1,4)}while(w===h);return[[0,0],[w,0],[w,h],[0,h]]},sq:()=>{const s=g.i(2,4);return[[0,0],[s,0],[s,s],[0,s]]},
    rt:()=>{const a=g.i(2,5),b=g.i(2,4);return g.p([[[0,0],[0,b],[a,b]],[[0,b],[a,b],[a,0]],[[0,0],[a,0],[0,b]],[[0,0],[a,0],[a,b]]])},
    para:()=>{const b=g.i(3,4),h=g.i(2,3),s=g.i(1,2);return[[s,0],[s+b,0],[b,h],[0,h]]},rh:()=>{let p,q;do{p=g.i(2,3);q=g.i(1,3)}while(p===q);return[[p,0],[2*p,q],[p,2*q],[0,q]]},
    trap:()=>{const b=g.i(4,5),a=g.i(1,b-3),h=g.i(2,3);return[[1,0],[1+a,0],[b,h],[0,h]]},
    gtri:()=>{let b,h,c;do{b=g.i(3,5);h=g.i(2,4);c=g.i(1,b-1)}while(h*h===c*(b-c));return[[c,0],[b,h],[0,h]]},
    itri:()=>{let a,h;do{a=g.i(1,3);h=g.i(2,4)}while(a===h);return[[a,0],[2*a,h],[0,h]]}};
   const cell=(P,cx)=>{const u=18,ox=cx-54,oy=14;let s='';for(let i=0;i<=6;i++)s+=ln(ox+i*u,oy,ox+i*u,oy+6*u,'tk')+ln(ox,oy+i*u,ox+6*u,oy+i*u,'tk');
     const W=Math.max(...P.map(p=>p[0])),H=Math.max(...P.map(p=>p[1])),dx=Math.floor((6-W)/2),dy=Math.floor((6-H)/2);return s+pg(P.map(([x,y])=>[ox+(x+dx)*u,oy+(y+dy)*u]))};
   const T8=g.p([{n:'長方形',r:'rect',w:['para','trap','rh'],d:'4つの かどが みんな 直角の 四角形'},{n:'正方形',r:'sq',w:['rect','rh','para'],d:'4つの かどが みんな 直角で、4つの 辺の 長さが みんな 同じ 四角形'},{n:'直角三角形',r:'rt',w:['gtri','itri','gtri'],d:'直角の かどが ある 三角形'}]);
   const ord=g.sh([0,1,2,3]),keys=ord.map(i=>i===0?T8.r:T8.w[i-1]),a=ord.indexOf(0);
   return{q:`方眼に かいた 次の ア〜エの 中で、${T8.n}は どれですか。`,pick:{opts:KANA.slice(0,4),a},fig:svg(540,150,keys.map((k,i)=>cell(GS[k](),67+135*i)+T(67+135*i,144,KANA[i])).join('')),showFig:1,hint:'方眼の 線を 使うと、直角や 辺の 長さが 分かります。',
    ex:[`${T8.n}は「${T8.d}」です。`,'方眼の 線に そった かどは 直角です。ななめの 線が つくる かどは 直角では ありません。',`答えは ${KANA[a]}`]}}
  const t=g.i(0,4);
  if(t===0){let a,b;do{a=g.i(3,15);b=g.i(3,18)}while(a===b);return{q:`たて ${a}cm、横 ${b}cmの 長方形の まわりの 長さは 何cmですか。`,...choose(g,`(${a} + ${b}) × 2`,[`${a} + ${b}`,`${a} × ${b}`,`${a} × 2 + ${b}`]),ans:2*(a+b),unit:'cm',fig:rectF(b,a,`${b}cm`,`${a}cm`),hint:'長方形には、たての 辺が 2本、横の 辺が 2本 あります。',
    ex:['長方形の 向かい合う 辺の 長さは 同じ。たて 2本と 横 2本を たします。',`${a} + ${b} + ${a} + ${b} = (${a} + ${b}) × 2 = ${2*(a+b)}（cm）`]}}
  if(t===1){const a=g.i(3,25);return{q:`1つの 辺が ${a}cmの 正方形の まわりの 長さは 何cmですか。`,...choose(g,`${a} × 4`,[`${a} + 4`,`${a} × 2`,`${a} × ${a}`]),ans:4*a,unit:'cm',fig:rectF(a,a,`${a}cm`,''),hint:'正方形の 4つの 辺の 長さは みんな 同じ。',
    ex:['正方形は 4つの 辺の 長さが みんな 同じです。',`${a}cmが 4本分　${a} × 4 = ${4*a}（cm）`]}}
  if(t===2){let a,b;do{a=g.i(3,12);b=g.i(3,15)}while(a===b);const N=2*(a+b);return{q:`まわりの 長さが ${N}cmの 長方形が あります。たての 長さが ${a}cmの とき、横の 長さは 何cmですか。`,...choose(g,`(${N} − ${a} × 2) ÷ 2`,[`${N} − ${a} × 2`,`${N} − ${a}`,`${N} ÷ 4`]),ans:b,unit:'cm',fig:rectF(b,a,'？cm',`${a}cm`),hint:'まわりには、たての 辺が 2本 入っています。',
    ex:[`まわり ${N}cmには、たて ${a}cmが 2本 入っています。のこりは ${N} − ${a*2} = ${N-2*a}cm。`,`これが 横 2本分なので　${N-2*a} ÷ 2 = ${b}（cm）`]}}
  if(t===3){const a=g.i(3,15);return{q:`1つの 辺が ${a}cmの 正方形を 2まい、図のように すきまなく ならべて 長方形を つくりました。できた 長方形の まわりの 長さは 何cmですか。`,...choose(g,`${a} × 6`,[`${a} × 8`,`${a} × 4`,`${a} × 2`]),ans:6*a,unit:'cm',
    fig:svg(540,170,rc(150,20,120,120,'sh')+rc(270,20,120,120,'sh')+T(210,166,`${a}cm`)+T(140,86,`${a}cm`,'','end')),showFig:1,hint:'くっついた 辺は、まわりに 入らないよ。',
    ex:['正方形 2まいの 辺は ぜんぶで 8本。でも、くっついた 2本は 内がわに 入るので、まわりは 6本分です。',`${a} × 6 = ${6*a}（cm）`]}}
  let a,b;do{a=g.i(3,12);b=g.i(3,15)}while(a===b);
  return{q:`たて ${a}cm、横 ${b}cmの 長方形の 紙を、向かい合う かどと かどを むすぶ 線で 切ります。できる 2つの 三角形は、何という 三角形ですか。`,pick:pk(g,'直角三角形',['正三角形','四角形']),fig:svg(540,180,rc(150,15,240,240*a/b>150?150:240*a/b,'sh')+ln(150,15,390,15+(240*a/b>150?150:240*a/b),'hg')),showFig:1,hint:'長方形の かどは どんな かど？',
   ex:['長方形の 4つの かどは みんな 直角です。','切っても、もとの 直角の かどが 1つずつ のこるので、2つとも 直角三角形に なります。']}}},

{id:'b9',u:'katachi',g:3,short:'円と球',name:'円と 球（中心・半径・直径）',pre:['b8'],motto:'直径 ＝ 半径 × 2',
 lib:['円の まん中の 点が <b>中心</b>、中心から 円の まわりまでの 直線が <b>半径</b>です。1つの 円の 半径は みんな 同じ 長さ。','中心を 通って、円の まわりから まわりまで ひいた 直線が <b>直径</b>。直径は 半径の 2つ分です。','ボールのような 形を <b>球</b>と いいます。球を どこで 切っても 切り口は 円。球の 直径も 半径の 2倍です。','箱に ボールが ぴったり 入っているときは、「箱の 長さ ＝ ボールの 直径 × こ数」と 考えます。'],
 gen(l,g){
  const cFig=(lab,dia,ball)=>{let s=cir(270,110,90,'s1')+(ball?`<ellipse cx="270" cy="110" rx="90" ry="24" class="br"/>`:'')+cir(270,110,4,'s2');
   s+=dia?ln(180,110,360,110,'hg')+T(270,98,lab):ln(270,110,360,110,'hg')+T(315,98,lab);return svg(540,214,s)};
  if(l===1){const ball=g.r()<.4,obj=ball?'ボール（球）':'円',r=g.i(2,25);
   if(g.r()<.5)return{q:`半径が ${r}cmの ${obj}の 直径は 何cmですか。`,...ops(g,r,2,'*'),ans:2*r,unit:'cm',fig:cFig(`${r}cm`,0,ball),hint:'直径は 半径の いくつ分？',
     ex:['直径は 中心を 通って はしから はしまでの 直線。半径の 2つ分です。',`${r} × 2 = ${2*r}（cm）`]};
   return{q:`直径が ${2*r}cmの ${obj}の 半径は 何cmですか。`,...ops(g,2*r,2,'/'),ans:r,unit:'cm',fig:cFig(`${2*r}cm`,1,ball),hint:'半径は 直径の 半分。',
    ex:['半径は 直径の 半分の 長さです。',`${2*r} ÷ 2 = ${r}（cm）`]}}
  const row=(n,labL,labR)=>{const D=Math.min(400/n,120),x0=270-n*D/2;let s=rc(x0,10,n*D,D,'br');for(let i=0;i<n;i++)s+=cir(x0+D*(i+.5),10+D/2,D/2-1,'s1');
   s+=cir(x0+D/2,10+D/2,3,'s2')+ln(x0+D/2,10+D/2,x0+D,10+D/2,'hg')+(labR?T(x0+D*.75,10+D/2-8,labR):'')+brk(x0,x0+n*D,D+16,10,labL);return svg(540,r1(D+62),s)};
  if(l===2){const n=g.i(2,6),r=g.i(2,9),L=2*r*n,t=g.i(0,2),box=g.p(['箱','つつ','ケース']);
   if(t===0)return{q:`半径 ${r}cmの ボールが ${n}こ、図のように ${box}に ぴったり 入っています。${box}の 横の 長さは 何cmですか。`,...choose(g,`${r} × 2 × ${n}`,[`${r} × ${n}`,`${r} × 2 + ${n}`,`${r} × ${n} + ${r}`]),ans:L,unit:'cm',fig:row(n,'？cm',`${r}cm`),showFig:1,hint:'ボール 1この 直径は？',
     ex:[`ボール 1この 直径は ${r} × 2 = ${2*r}cm。`,`直径が ${n}こ分で ${2*r} × ${n} = ${L}（cm）`]};
   if(t===1)return{q:`同じ 大きさの ボールが ${n}こ、図のように ${box}に ぴったり 入っています。${box}の 横の 長さは ${L}cmです。ボールの 半径は 何cmですか。`,...choose(g,`${L} ÷ ${n} ÷ 2`,[`${L} ÷ ${n}`,`${L} ÷ 2`,`${L} × ${n} ÷ 2`]),ans:r,unit:'cm',fig:row(n,`${L}cm`,'？'),showFig:1,hint:'まず ボール 1この 直径を 求めよう。',
     ex:[`${L}cmは ボールの 直径 ${n}こ分なので、直径は ${L} ÷ ${n} = ${2*r}cm。`,`半径は その 半分　${2*r} ÷ 2 = ${r}（cm）`]};
   return{q:`横の 長さが ${L}cmの ${box}に、半径 ${r}cmの ボールを 1れつに ならべます。ボールは ぴったり 何こ 入りますか。`,...choose(g,`${L} ÷ (${r} × 2)`,[`${L} ÷ ${r}`,`${L} ÷ ${r} × 2`,`${L} − ${r} × 2`]),ans:n,unit:'こ',fig:row(n,`${L}cm`,`${r}cm`),hint:'ボール 1こが しめる 長さは 直径です。',
    ex:[`ボール 1こが しめる 長さは 直径 ${r} × 2 = ${2*r}cm。`,`${L} ÷ ${2*r} = ${n}（こ）`]}}
  const t=g.i(0,2),r=g.i(2,8);
  if(t===0){const p=g.i(2,3),q=g.i(3,5),D=Math.min(360/q,150/p),x0=270-q*D/2;let s=rc(x0,10,q*D,p*D,'br');for(let i=0;i<p;i++)for(let j=0;j<q;j++)s+=cir(x0+D*(j+.5),10+D*(i+.5),D/2-1,'s1');
   s+=ln(x0+D/2,10+D/2,x0+D,10+D/2,'hg')+T(x0+D*.75,10+D/2-6,`${r}cm`)+brk(x0,x0+q*D,p*D+16,10,'横 ？cm')+T(x0-10,10+p*D/2+6,'たて ？cm','','end');
   return{q:`半径 ${r}cmの ボールが、図のように たて ${p}こ、横 ${q}こ ならんで 箱に ぴったり 入っています。箱の 横の 長さと たての 長さは 何cmですか。`,fields:[{u:'cm（横）',a:2*r*q},{u:'cm（たて）',a:2*r*p}],fig:svg(540,r1(p*D+62),s),showFig:1,hint:'横には 直径が いくつ、たてには いくつ ならんでいる？',
    ex:[`ボールの 直径は ${r} × 2 = ${2*r}cm。`,`横は 直径 ${q}こ分で ${2*r} × ${q} = ${2*r*q}cm、たては ${p}こ分で ${2*r} × ${p} = ${2*r*p}cm`]}}
  const n=g.i(3,6);
  if(t===1){const R=Math.min(70,440/(n+1)),x0=270-(n+1)*R/2;let s='';for(let i=0;i<n;i++)s+=cir(x0+R*(i+1),20+R,R,'br')+cir(x0+R*(i+1),20+R,3,'s2');
   s+=ln(x0+R,20+R,x0+2*R,20+R,'hg')+T(x0+1.5*R,12+R,`${r}cm`)+brk(x0,x0+(n+1)*R,2*R+28,10,'？cm');
   return{q:`半径 ${r}cmの 円を、図のように となりの 円の 中心を 通るように ${n}こ ならべました。はしから はしまでの 長さは 何cmですか。`,...choose(g,`${r} × (${n} + 1)`,[`${r} × 2 × ${n}`,`${r} × ${n}`,`${r} × (${n} − 1)`]),ans:r*(n+1),unit:'cm',fig:svg(540,r1(2*R+74),s),showFig:1,hint:'中心と 中心の あいだは 半径 1つ分です。',
    ex:['となりの 円の 中心を 通るので、中心と 中心の あいだは 半径 1つ分。',`はしから はしまでは 半径が ${n-1} + 2 = ${n+1}こ分　${r} × ${n+1} = ${r*(n+1)}（cm）`]}}
  const R=Math.min(55,440/(2*n)),x0=270-n*R;let s='';for(let i=0;i<n;i++)s+=cir(x0+R*(2*i+1),20+R,R,'s1')+cir(x0+R*(2*i+1),20+R,3,'s2');
  s+=ln(x0+R,20+R,x0+R*(2*n-1),20+R,'hg')+T(x0+R*1.5,10+R,`${r}cm`)+brk(x0+R,x0+R*(2*n-1),2*R+28,10,'？cm');
  return{q:`半径 ${r}cmの 円 ${n}こを、図のように すきまなく 1れつに ならべました。いちばん 左の 円の 中心から いちばん 右の 円の 中心までは 何cmですか。`,...choose(g,`${r} × 2 × (${n} − 1)`,[`${r} × 2 × ${n}`,`${r} × (${n} − 1)`,`${r} × ${n}`]),ans:2*r*(n-1),unit:'cm',fig:svg(540,r1(2*R+74),s),showFig:1,hint:'中心と 中心の あいだは、半径 いくつ分？',
   ex:[`となりの 中心と 中心の あいだは 半径 2つ分（直径）＝ ${2*r}cm。`,`あいだは ${n} − 1 = ${n-1}こ あるので　${2*r} × ${n-1} = ${2*r*(n-1)}（cm）`]}}},

{id:'b10',u:'katachi',g:3,short:'二等辺三角形',name:'二等辺三角形・正三角形（辺・角・コンパス）',pre:['b8'],motto:'2つの 辺が 同じ → 二等辺、3つとも 同じ → 正三角形',
 lib:['2つの 辺の 長さが 等しい 三角形を <b>二等辺三角形</b>、3つの 辺の 長さが みんな 等しい 三角形を <b>正三角形</b>と いいます。','二等辺三角形は 2つの 角の 大きさが 等しく、正三角形は 3つの 角の 大きさが みんな 等しい。','コンパスで かくとき：円の 半径は どこでも 同じ 長さなので、中心と 円の まわりの 点を むすぶと、同じ 長さの 辺が できます。','まわりの 長さの 問題では、「同じ 長さの 辺が 何本 あるか」を 先に 考えます。'],
 gen(l,g){
  const triFig=(lab,eq)=>{const A=[270,eq?20:44],B=[150,eq?228:200],C=[390,eq?228:200],G=cen([A,B,C]);let s=pg([A,B,C]);
   const e=(p,q,t)=>{if(!t)return'';const m=away([(p[0]+q[0])/2,(p[1]+q[1])/2],G,22);return T(r1(m[0]),r1(m[1]+6),t)};return svg(540,eq?256:232,s+e(A,B,lab[0])+e(A,C,lab[1])+e(B,C,lab[2]))};
  if(l===1){if(g.r()<.6){const t=g.i(0,2);let s3,ans;
    if(t===0){let a,b;do{a=g.i(3,12);b=g.i(2,2*a-1)}while(a===b);s3=[a,a,b];ans='二等辺三角形'}else if(t===1){const a=g.i(3,15);s3=[a,a,a];ans='正三角形'}else{let a,b,c;do{a=g.i(3,12);b=g.i(3,12);c=g.i(3,12)}while(a===b||b===c||a===c||a+b<=c||b+c<=a||a+c<=b);s3=[a,b,c];ans='どちらでもない'}
    s3=g.sh(s3);return{q:`3つの 辺の 長さが ${s3[0]}cm、${s3[1]}cm、${s3[2]}cmの 三角形は、何という 三角形ですか。`,pick:pk(g,ans,['二等辺三角形','正三角形','どちらでもない'].filter(x=>x!==ans)),hint:'同じ 長さの 辺は いくつ ある？',
     ex:['2つの 辺の 長さが 等しいと 二等辺三角形、3つとも 等しいと 正三角形です。',`${s3.join('cm、')}cm → ${t===0?'2つの 辺が 同じ なので 二等辺三角形':t===1?'3つとも 同じ なので 正三角形':'同じ 長さの 辺が ないので、どちらでもない'}`]}}
   const r=g.i(3,9),d=g.r()<.4?r:g.p([g.i(2,r-1),g.i(r+1,2*r-1)]),ans=d===r?'正三角形':'二等辺三角形';
   return{q:`コンパスで 半径 ${r}cmの 円を かき、円の 中心と、円の まわりの 2つの 点を むすんで 三角形を つくりました。2つの 点の あいだが ${d}cmの とき、何という 三角形ですか。`,pick:pk(g,ans,['二等辺三角形','正三角形','どちらでもない'].filter(x=>x!==ans)),hint:'中心から 円の まわりまでの 長さは どこも 同じ。',
    ex:[`中心と 円の まわりを むすんだ 2本の 辺は、どちらも 半径なので ${r}cm。`,d===r?`のこりの 辺も ${r}cmなので、3つの 辺が みんな 同じ → 正三角形`:`のこりの 辺は ${d}cmで ちがうので、2つの 辺だけ 同じ → 二等辺三角形`]}}
  if(l===2){const t=g.i(0,3);
   if(t===0){let a,b;do{a=g.i(4,15);b=g.i(2,2*a-1)}while(a===b);const N=2*a+b;return{q:`まわりの 長さが ${N}cmの 二等辺三角形が あります。等しい 2つの 辺は どちらも ${a}cmです。のこりの 辺は 何cmですか。`,...choose(g,`${N} − ${a} × 2`,[`${N} − ${a}`,`${N} ÷ 3`,`${N} − ${a} × 3`]),ans:b,unit:'cm',fig:triFig([`${a}cm`,`${a}cm`,'？cm']),hint:`${a}cmの 辺は 何本？`,
     ex:[`${a}cmの 辺が 2本 あるので、${a} × 2 = ${2*a}cm。`,`のこりの 辺は ${N} − ${2*a} = ${b}（cm）`]}}
   if(t===1){let a,b;do{a=g.i(4,15);b=g.i(2,2*a-1)}while(a===b);const N=2*a+b;return{q:`まわりの 長さが ${N}cmの 二等辺三角形が あります。1つの 辺は ${b}cmで、のこりの 2つの 辺は 長さが 等しいです。等しい 辺の 1つは 何cmですか。`,...choose(g,`(${N} − ${b}) ÷ 2`,[`${N} − ${b}`,`${N} ÷ 2 − ${b}`,`${N} ÷ 3`]),ans:a,unit:'cm',fig:triFig(['？cm','？cm',`${b}cm`]),hint:'まず 等しい 2本を あわせた 長さを 求めよう。',
     ex:[`等しい 2本を あわせると ${N} − ${b} = ${2*a}cm。`,`1本は その 半分　${2*a} ÷ 2 = ${a}（cm）`]}}
   if(t===2){const a=g.i(3,20),N=3*a;return{q:`まわりの 長さが ${N}cmの 正三角形の 1つの 辺は 何cmですか。`,...ops(g,N,3,'/'),ans:a,unit:'cm',fig:triFig(['？cm','',''],1),hint:'正三角形の 3つの 辺は みんな 同じ 長さ。',
     ex:['正三角形の 3つの 辺は みんな 同じ 長さです。',`${N} ÷ 3 = ${a}（cm）`]}}
   const a=4*g.i(1,6);return{q:`1つの 辺が ${a}cmの 正三角形と、まわりの 長さが 同じ 正方形を つくります。正方形の 1つの 辺は 何cmですか。`,...choose(g,`${a} × 3 ÷ 4`,[`${a} ÷ 4`,`${a} × 4 ÷ 3`,`${a} × 3`]),ans:3*a/4,unit:'cm',fig:triFig([`${a}cm`,'',''],1),hint:'まず 正三角形の まわりの 長さを 求めよう。',
    ex:[`正三角形の まわりは ${a} × 3 = ${3*a}cm。`,`正方形は 4つの 辺が 同じなので　${3*a} ÷ 4 = ${3*a/4}（cm）`]}}
  const t=g.i(0,3),r=g.i(3,10);
  if(t<2){const d=t===1?r:g.p([g.i(2,r-1),g.i(r+1,Math.min(2*r-1,r+6))]),k=Math.min(110/r,500/(d+2*r)),cy=r*k+20,A=[270-d*k/2,cy],B=[270+d*k/2,cy],C=[270,cy-Math.sqrt(r*r-d*d/4)*k];
   const s=cir(...A,r*k,'br')+cir(...B,r*k,'br')+pg([A,B,C])+cir(...A,3,'s2')+cir(...B,3,'s2')+T(A[0]-8,A[1]+22,'A','','end')+T(B[0]+8,B[1]+22,'B','','start')+T(C[0],C[1]-10,'C')+T(270,cy+22,`${d}cm`);
   const fig=svg(540,r1(cy+r*k+16),s);
   if(g.r()<.5)return{q:`図のように、点Aと 点Bを 中心に して、半径 ${r}cmの 円を 2つ かきました。AとBの あいだは ${d}cmです。2つの 円が 交わった 点を Cとします。三角形ABCの まわりの 長さは 何cmですか。`,...choose(g,`${r} × 2 + ${d}`,[`${r} × 3`,`${r} + ${d}`,`${d} × 3`]),ans:2*r+d,unit:'cm',fig,showFig:1,hint:'ACと BCは、どちらも 円の 何？',
     ex:[`ACは Aを 中心と する 円の 半径、BCは Bを 中心と する 円の 半径なので、どちらも ${r}cm。`,`まわりは ${r} + ${r} + ${d} = ${2*r+d}（cm）`]};
   const ans=d===r?'正三角形':'二等辺三角形';
   return{q:`図のように、点Aと 点Bを 中心に して、半径 ${r}cmの 円を 2つ かきました。AとBの あいだは ${d}cmです。2つの 円が 交わった 点を Cとすると、三角形ABCは 何という 三角形ですか。`,pick:pk(g,ans,['二等辺三角形','正三角形','直角三角形'].filter(x=>x!==ans)),fig,showFig:1,hint:'ACと BCは 半径です。',
    ex:[`ACも BCも 半径なので ${r}cm。`,d===r?`ABも ${r}cmなので、3つの 辺が みんな 同じ → 正三角形`:`ABは ${d}cmで ちがうので、2つの 辺だけが 同じ → 二等辺三角形`]}}
  if(t===2){const R=Math.min(60,r*8);let s='';const P=[[270-R,40+R*2.73],[270+R,40+R*2.73],[270,40+R*2.73-R*1.732]];P.forEach(p=>{s+=cir(...p,R,'br')+cir(...p,3,'s2')});s+=pg(P,'gh')+ln(P[0][0],P[0][1],P[0][0]-R,P[0][1],'hg')+T(P[0][0]-R/2,P[0][1]-8,`${r}cm`);
   return{q:`半径 ${r}cmの 同じ 大きさの 円を 3つ、図のように となりどうしが ふれあうように おきました。3つの 円の 中心を むすんで できる 三角形の まわりの 長さは 何cmですか。`,...choose(g,`${r} × 2 × 3`,[`${r} × 3`,`${r} × 2 × 2`,`${r} × 4 × 3`]),ans:6*r,unit:'cm',fig:svg(540,r1(40+R*3.73+30),s),showFig:1,hint:'中心と 中心の あいだは、半径 いくつ分？',
    ex:[`ふれあう 2つの 円の 中心の あいだは 半径 2つ分（${2*r}cm）。だから この 三角形は 1辺 ${2*r}cmの 正三角形です。`,`まわりは ${2*r} × 3 = ${6*r}（cm）`]}}
  const b=g.i(2,2*r-1),N=2*r+b;
  return{q:`点Oを 中心と する 半径 ${r}cmの 円の まわりに、2つの 点 A、Bを とって 三角形OABを つくりました。三角形OABの まわりの 長さは ${N}cmです。ABの 長さは 何cmですか。`,...choose(g,`${N} − ${r} × 2`,[`${N} − ${r}`,`${N} ÷ 3`,`${r} × 2`]),ans:b,unit:'cm',hint:'OAと OBは 何の 長さ？',
   ex:[`OAと OBは どちらも 半径なので ${r}cm。三角形OABは 二等辺三角形です。`,`ABは ${N} − ${r} × 2 = ${b}（cm）`]}}},

{id:'b11',u:'katachi',g:4,short:'平行と四角形',name:'垂直・平行と 四角形（台形・平行四辺形・ひし形・対角線）',pre:['b8'],motto:'平行な 辺が いくつ？ 辺の 長さは？ 対角線は？',
 lib:['2本の 直線が 直角に 交わるとき「<b>垂直</b>」、どこまで のばしても 交わらないとき「<b>平行</b>」と いいます。','向かい合った 1組の 辺が 平行な 四角形が <b>台形</b>、2組とも 平行なのが <b>平行四辺形</b>、4つの 辺の 長さが みんな 等しいのが <b>ひし形</b>です。','平行四辺形は、向かい合った 辺の 長さが 等しく、向かい合った 角の 大きさも 等しい。となりあう 2つの 角を たすと 180°に なります。','対角線：平行四辺形は「たがいに まん中で 交わる」、ひし形は さらに「垂直に 交わる」、長方形は さらに「長さが 等しい」、正方形は その ぜんぶ。'],
 gen(l,g){
  const NM=['台形','平行四辺形','ひし形','長方形','正方形'];
  const DEF={台形:'向かい合った 1組の 辺だけが 平行な 四角形',平行四辺形:'向かい合った 2組の 辺が どちらも 平行な 四角形',ひし形:'4つの 辺の 長さが みんな 等しい 四角形',長方形:'4つの 角が みんな 直角の 四角形',正方形:'4つの 角が みんな 直角で、4つの 辺の 長さが みんな 等しい 四角形'};
  if(l===1){
   if(g.r()<.75){const nm=g.p(NM);let P;
    if(nm==='台形'){const b=g.i(6,9),a=g.i(2,b-3),h=g.i(3,5),o=g.i(0,b-a);P=[[o,0],[o+a,0],[b,h],[0,h]]}
    else if(nm==='平行四辺形'){let b,h,s;do{b=g.i(4,8);h=g.i(2,4);s=g.i(1,3)}while(s*s+h*h===b*b);P=[[s,0],[s+b,0],[b,h],[0,h]]}
    else if(nm==='ひし形'){let p,q;do{p=g.i(2,5);q=g.i(2,3)}while(p===q);P=[[p,0],[2*p,q],[p,2*q],[0,q]]}
    else if(nm==='長方形'){let w,h;do{w=g.i(3,9);h=g.i(2,6)}while(w===h);P=[[0,0],[w,0],[w,h],[0,h]]}
    else{const s=g.i(3,6);P=[[0,0],[s,0],[s,s],[0,s]]}
    const u=28,X0=102,Y0=12,W=Math.max(...P.map(p=>p[0])),H=Math.max(...P.map(p=>p[1])),dx=Math.floor((12-W)/2),dy=Math.floor((7-H)/2);let s='';
    for(let i=0;i<=12;i++)s+=ln(X0+i*u,Y0,X0+i*u,Y0+7*u,'tk');for(let i=0;i<=7;i++)s+=ln(X0,Y0+i*u,X0+12*u,Y0+i*u,'tk');
    s+=pg(P.map(([x,y])=>[X0+(x+dx)*u,Y0+(y+dy)*u]));
    return{q:'方眼に かいた 図の 四角形の 名前を 答えましょう。',pick:pk(g,nm,NM.filter(x=>x!==nm)),fig:svg(540,222,s),showFig:1,hint:'平行な 辺は 何組？ 辺の 長さは 同じ？ 角は 直角？',
     ex:[`この 四角形は「${DEF[nm]}」なので ${nm}です。`,'方眼の ますを 数えると、辺が 平行か、長さが 同じかが 分かります。']}}
   const nm=g.p(NM);return{q:`${DEF[nm]}を 何と いいますか。`,pick:pk(g,nm,NM.filter(x=>x!==nm)),hint:'平行・辺の 長さ・直角 に 注目しよう。',
    ex:[`${nm}は「${DEF[nm]}」です。`,'正方形は 長方形でもあり ひし形でもある、とくべつな 四角形です。']}}
  const paraFig=(a,b,ang,lab,diag)=>{const tB=(180-ang)*RD,Ax=a*Math.cos(tB),Ay=a*Math.sin(tB),mn=Math.min(0,Ax),Wd=b+Math.abs(Ax),k=Math.min(300/Wd,160/Ay),ox=270-Wd*k/2-mn*k,oy=30+Ay*k;
   const M=(x,y)=>[ox+x*k,oy-y*k],A=M(Ax,Ay),B=M(0,0),C=M(b,0),D=M(b+Ax,Ay),Q=[A,B,C,D],G=cen(Q);let s=pg(Q)+vlab(Q,['A','B','C','D']);
   if(diag)s+=ln(...A,...C,'hg')+ln(...B,...D,'hg')+T(G[0]+14,G[1]+20,'O','','start');
   const e=(p,q,t)=>{if(!t)return'';const m=away([(p[0]+q[0])/2,(p[1]+q[1])/2],G,20);return T(r1(m[0]),r1(m[1]+6),t)};
   const an=(p,t)=>{if(!t)return'';const m=away(p,G,-34);return T(r1(m[0]),r1(m[1]+6),t)};
   s+=e(A,B,lab.AB)+e(B,C,lab.BC)+e(C,D,lab.CD)+e(D,A,lab.DA)+an(A,lab.A)+an(B,lab.B)+an(C,lab.C)+an(D,lab.D);
   if(diag&&lab.AO){const m=[(A[0]+G[0])/2,(A[1]+G[1])/2];s+=T(r1(m[0]),r1(m[1]-8),lab.AO)}
   if(diag&&lab.BO){const m=[(B[0]+G[0])/2,(B[1]+G[1])/2];s+=T(r1(m[0]),r1(m[1]+22),lab.BO)}
   return svg(540,r1(oy+44),s)};
  if(l===2){const rh=g.r()<.3,a=g.i(3,12),b=rh?a:g.i(4,15),x=5*g.i(10,26),ang=x===90?95:x,t=g.i(0,3),nm=rh?'ひし形':'平行四辺形';
   const base={AB:`${a}cm`,BC:rh?'':`${b}cm`,A:`${ang}°`};
   if(t===0){const asks=rh?[['辺CD',a]]:[['辺CD',a],['辺AD',b]],[tg,v]=g.p(asks);const lab={...base};lab[tg==='辺CD'?'CD':'DA']='？cm';
    return{q:`図の ${nm}ABCDで、${tg}の 長さは 何cmですか。`,ans:v,unit:'cm',fig:paraFig(a,b,ang,lab),showFig:1,hint:`${nm}の 向かい合った 辺の 長さは？`,
     ex:[`${nm}の 向かい合った 辺の 長さは 等しい。`,`${tg}は ${tg==='辺CD'?'辺AB':'辺BC'}と 向かい合っているので ${v}cm`]}}
   if(t===1)return{q:`図の ${nm}ABCDで、角Cの 大きさは 何度ですか。`,ans:ang,unit:'°',fig:paraFig(a,b,ang,{...base,C:'？'}),showFig:1,hint:'向かい合った 角の 大きさは？',
     ex:[`${nm}の 向かい合った 角の 大きさは 等しい。`,`角Cは 角Aと 向かい合っているので ${ang}°`]};
   if(t===2){const w=g.p(['B','D']),lab={...base};lab[w]='？';return{q:`図の ${nm}ABCDで、角${w}の 大きさは 何度ですか。`,...choose(g,`180 − ${ang}`,[`360 − ${ang}`,`${ang}`,`90 + ${ang}`]),ans:180-ang,unit:'°',fig:paraFig(a,b,ang,lab),showFig:1,hint:'となりあう 2つの 角を たすと 何度？',
     ex:[`平行な 辺に はさまれた となりあう 2つの 角を たすと 180°に なります（4つの 角の 和 360°の 半分）。`,`角${w} ＝ 180 − ${ang} = ${180-ang}°`]}}
   return{q:`図の ${nm}ABCDの まわりの 長さは 何cmですか。`,...(rh?choose(g,`${a} × 4`,[`${a} × 2`,`${a} + 4`,`${a} × ${a}`]):choose(g,`(${a} + ${b}) × 2`,[`${a} + ${b}`,`${a} × ${b}`,`${a} × 2 + ${b}`])),ans:rh?4*a:2*(a+b),unit:'cm',fig:paraFig(a,b,ang,base),showFig:1,hint:'向かい合った 辺の 長さは 同じ。',
    ex:[rh?'ひし形は 4つの 辺の 長さが みんな 等しい。':'平行四辺形は 向かい合った 辺の 長さが 等しいので、ABと CD、BCと ADが 同じ。',rh?`${a} × 4 = ${4*a}（cm）`:`(${a} + ${b}) × 2 = ${2*(a+b)}（cm）`]}}
  const t=g.i(0,2);
  if(t===0){const P=g.p([{p:'たがいに まん中の 点で 交わる',n:'平行四辺形'},{p:'たがいに まん中の 点で 交わり、垂直に 交わる',n:'ひし形'},{p:'たがいに まん中の 点で 交わり、長さが 等しい',n:'長方形'},{p:'たがいに まん中の 点で 交わり、長さが 等しく、垂直に 交わる',n:'正方形'}]);
   return{q:`2本の 対角線が「${P.p}」四角形の うち、もっとも 当てはまる ものは どれですか。`,pick:pk(g,P.n,NM.filter(x=>x!==P.n&&x!=='台形')),hint:'垂直か、長さが 等しいかに 注目しよう。',
    ex:['対角線が まん中で 交わる → 平行四辺形のなかま。それが 垂直 → ひし形、長さが 等しい → 長方形、両方 → 正方形。',`だから ${P.n}です。`]}}
  if(t===1){const a=g.i(3,12),b=g.i(2,9),bc=g.i(5,14),ang=5*g.i(12,24),ac=g.r()<.5;
   return{q:`図の 平行四辺形ABCDで、対角線の 交わる 点を Oと します。AOが ${a}cm、BOが ${b}cmの とき、対角線${ac?'AC':'BD'}の 長さは 何cmですか。`,...(ac?choose(g,`${a} × 2`,[`${a} + ${b}`,`${a}`,`${a} × 4`]):choose(g,`${b} × 2`,[`${a} + ${b}`,`${b}`,`${b} × 4`])),ans:ac?2*a:2*b,unit:'cm',
    fig:paraFig(g.i(4,9),bc,ang===90?100:ang,{AO:`${a}cm`,BO:`${b}cm`},1),showFig:1,hint:'平行四辺形の 対角線は、たがいの まん中で 交わります。',
    ex:['平行四辺形の 対角線は、たがいに まん中の 点で 交わります。',ac?`AOと OCは 同じ 長さなので AC ＝ ${a} × 2 = ${2*a}（cm）`:`BOと ODは 同じ 長さなので BD ＝ ${b} × 2 = ${2*b}（cm）`]}}
  const N=2*g.i(4,15),bo=g.r()<.5;
  return{q:`長方形ABCDの 対角線ACの 長さは ${N}cmです。対角線の 交わる 点を Oと すると、${bo?'BOの 長さ':'対角線BDの 長さ'}は 何cmですか。`,...(bo?choose(g,`${N} ÷ 2`,[`${N}`,`${N} × 2`,`${N} ÷ 4`]):{}),ans:bo?N/2:N,unit:'cm',hint:'長方形の 対角線の 長さと、交わり方は？',
   ex:['長方形の 2本の 対角線は 長さが 等しく、たがいに まん中の 点で 交わります。',bo?`BD ＝ AC ＝ ${N}cm、BOは その 半分で ${N} ÷ 2 = ${N/2}（cm）`:`BD ＝ AC ＝ ${N}（cm）`]}}},

{id:'b12',u:'katachi',g:4,short:'位置',name:'位置の 表し方（横・たて・高さ）',pre:[],motto:'もとに する 点から、横に いくつ・たてに いくつ・高さ いくつ',
 lib:['平らな ところの 点の 位置は、もとに する 点から「横に いくつ、たてに いくつ」の 2つの 数で 表せます。','横と たてを 入れかえると 別の 点に なります。（横 3、たて 1）と（横 1、たて 3）は ちがう 位置。<b>じゅん番を まもる</b>ことが 大切です。','空間の 点の 位置は、「横・たて・高さ」の 3つの 数で 表します。直方体の 頂点なら、もとの 頂点から 辺に そって 進んだ 長さを 読みます。','もとに する 点が かわると、同じ 点でも 表し方が かわります。'],
 gen(l,g){
  const grid=(P,nums)=>{const u=36,X0=80,Y0=240;let s='';for(let i=0;i<=10;i++)s+=ln(X0+i*u,Y0,X0+i*u,Y0-6*u,'tk');for(let j=0;j<=6;j++)s+=ln(X0,Y0-j*u,X0+10*u,Y0-j*u,'tk');
   s+=ln(X0,Y0,X0+10*u+10,Y0)+ln(X0,Y0,X0,Y0-6*u-10)+T(X0+10*u+16,Y0+6,'横','','start')+T(X0,14,'たて');
   if(nums){for(let i=0;i<=10;i++)s+=T(X0+i*u,Y0+22,i);for(let j=1;j<=6;j++)s+=T(X0-10,Y0-j*u+6,j,'','end')}
   for(const [x,y,t] of P)s+=cir(X0+x*u,Y0-y*u,6,'s2')+T(X0+x*u+8,Y0-y*u-8,t,'','start');return svg(540,nums?262:252,s)};
  if(l===1){const x=g.i(1,10),y=g.i(1,6);return{q:'図の 方眼の 1めもりは 1cmです。点Aを もとに すると、点Bの 位置は（横 何cm、たて 何cm）ですか。',fields:[{u:'cm（横）',a:x},{u:'cm（たて）',a:y}],fig:grid([[0,0,'A'],[x,y,'B']],1),showFig:1,hint:'Aから 横に いくつ 進んで、たてに いくつ 上がる？',
    ex:[`点Aから 横に ${x}めもり 進み、たてに ${y}めもり 上がると 点Bです。`,`（横 ${x}cm、たて ${y}cm）と 表します。横が 先、たてが あと です。`]}}
  if(l===2){if(g.r()<.5){let x,y;do{x=g.i(1,6);y=g.i(1,6)}while(x===y);const cand=[[x,y],[y,x]];const add=(p)=>{if(p[0]>=1&&p[0]<=10&&p[1]>=1&&p[1]<=6&&!cand.some(c=>c[0]===p[0]&&c[1]===p[1]))cand.push(p)};
    for(let tr=0;cand.length<4&&tr<40;tr++)add(g.p([[x+1,y],[x,y-1],[x-1,y+1],[y+1,x],[g.i(1,10),g.i(1,6)]]));
    const ord=g.sh([0,1,2,3]),L=['B','C','D','E'],P=ord.map((k,i)=>[...cand[k],L[i]]),a=ord.indexOf(0);
    return{q:`図の 方眼の 1めもりは 1cmです。点Aを もとに して、（横 ${x}cm、たて ${y}cm）の 位置に ある 点は どれですか。`,pick:{opts:L.slice(),a},fig:grid([[0,0,'A'],...P],0),showFig:1,hint:'横に 先に 進んで、それから たてに 上がろう。',
     ex:[`Aから 横に ${x}めもり、たてに ${y}めもり 進んだ 点を さがします。`,`横と たてを 入れかえた（横 ${y}、たて ${x}）の 点と まちがえないように。答えは ${L[a]}`]}}
   const bx=g.i(0,5),by=g.i(0,3),cx=g.i(bx+1,10),cy=g.i(by+1,6);
   return{q:'図の 方眼の 1めもりは 1cmです。点Bを もとに すると、点Cの 位置は（横 何cm、たて 何cm）ですか。',fields:[{u:'cm（横）',a:cx-bx},{u:'cm（たて）',a:cy-by}],fig:grid([[0,0,'A'],[bx,by,'B'],[cx,cy,'C']],0),showFig:1,hint:'こんどは Aでなく Bから 数えよう。',
    ex:[`もとに する 点は B。Bから 横に ${cx-bx}めもり、たてに ${cy-by}めもりで Cに つきます。`,`（横 ${cx-bx}cm、たて ${cy-by}cm）。Aを もとに すると（横 ${cx}、たて ${cy}）なので、もとの 点で かわります。`]}}
  const a=g.i(3,9),b=g.i(2,6),c=g.i(2,6),V={B:[a,0,0],C:[a,b,0],D:[0,b,0],E:[0,0,c],F:[a,0,c],G:[a,b,c],H:[0,b,c]},fig=boxF(a,b,c,{v:1,la:`横 ${a}cm`,lb:`たて ${b}cm`,lc:`高さ ${c}cm`});
  if(g.r()<.6){const k=g.p(['C','F','G','H','G','F']),p=V[k];return{q:`図の 直方体で、頂点Aを もとに すると、頂点${k}の 位置は（横 何cm、たて 何cm、高さ 何cm）ですか。`,fields:[{u:'cm（横）',a:p[0]},{u:'cm（たて）',a:p[1]},{u:'cm（高さ）',a:p[2]}],fig,showFig:1,hint:'Aから 辺に そって、横・たて・高さの じゅんに 進もう。',
    ex:[`Aから 横に ${p[0]}cm、たて（おくの 方）に ${p[1]}cm、高さ ${p[2]}cm 進むと 頂点${k}です。`,`（横 ${p[0]}cm、たて ${p[1]}cm、高さ ${p[2]}cm）。進まない ところは 0と 書きます。`]}}
  const ks=g.sh(Object.keys(V)).slice(0,4),k=ks[0],p=V[k],ord=g.sh(ks);
  return{q:`図の 直方体で、頂点Aを もとに すると、（横 ${p[0]}cm、たて ${p[1]}cm、高さ ${p[2]}cm）の 位置に ある 頂点は どれですか。`,pick:{opts:ord,a:ord.indexOf(k)},fig,showFig:1,hint:'0の ところは、その 向きには 進まない という いみ。',
   ex:[`横 ${p[0]}cm${p[0]?'（右へ 進む）':'（進まない）'}、たて ${p[1]}cm${p[1]?'（おくへ 進む）':'（進まない）'}、高さ ${p[2]}cm${p[2]?'（上へ 進む）':'（進まない）'}。`,`これに あう 頂点は ${k}です。`]}}},

{id:'b13',u:'katachi',g:6,short:'およその面積',name:'およその 面積・体積（形を 見て 近い 図形で）',pre:['ar2'],motto:'近い 形に 見立てて、公式を 使う',
 lib:['池や 島のように、まわりが でこぼこした 形の 面積は、<b>長方形・三角形・台形・円などの 近い 形</b>と みて、およその 面積を 求めます。','どの 形と みるかで 答えは 少し かわりますが、「だいたい いくつ」が 分かれば よいのです。','三角形は 底辺 × 高さ ÷ 2、台形は（上底 + 下底）× 高さ ÷ 2、円は 半径 × 半径 × 3.14。','体積も 同じです。ケーキや かばんは 直方体、バケツや 木の みきは 円柱と みて、底面積 × 高さ。'],
 gen(l,g){
  const blob=P=>{const Q=[],n=P.length,G=cen(P);for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],m=n>8?1:5;for(let j=0;j<m;j++){const t=j/m,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;Q.push(away([x,y],G,j===0&&m>1?g.i(-3,3):g.i(-10,10)))}}return pg(Q,'s1')};
  const fit=(w,h)=>{const k=Math.min(320/w,160/h);return[k,270-w*k/2,24]};
  const fRect=(a,b,u)=>{const[k,x,y]=fit(a,b),P=[[x,y],[x+a*k,y],[x+a*k,y+b*k],[x,y+b*k]];return svg(540,r1(y+b*k+44),blob(P)+pg(P,'gh')+T(x+a*k/2,y+b*k+32,`${a}${u}`)+T(x-12,y+b*k/2+6,`${b}${u}`,'','end'))};
  const fTri=(b,h,u)=>{const[k,x,y]=fit(b,h),A=[x+b*k*.35,y],P=[[x,y+h*k],[x+b*k,y+h*k],A];return svg(540,r1(y+h*k+44),blob(P)+pg(P,'gh')+ln(A[0],y,A[0],y+h*k,'hg')+T(x+b*k/2,y+h*k+32,`${b}${u}`)+T(A[0]+8,y+h*k/2+6,`${h}${u}`,'','start'))};
  const fPara=(b,h,u)=>{const[k,x,y]=fit(b*1.3,h),o=b*.3*k,P=[[x+o,y],[x+o+b*k,y],[x+b*k,y+h*k],[x,y+h*k]];return svg(540,r1(y+h*k+44),blob(P)+pg(P,'gh')+ln(x+o,y,x+o,y+h*k,'hg')+T(x+b*k/2,y+h*k+32,`${b}${u}`)+T(x+o+8,y+h*k/2+6,`${h}${u}`,'','start'))};
  const fTrap=(a,b,h,u)=>{const[k,x,y]=fit(b,h),o=(b-a)*k*.4,P=[[x+o,y+20],[x+o+a*k,y+20],[x+b*k,y+20+h*k],[x,y+20+h*k]];return svg(540,r1(y+h*k+64),blob(P)+pg(P,'gh')+ln(x+o+a*k*.3,y+20,x+o+a*k*.3,y+20+h*k,'hg')+T(x+o+a*k/2,y+12,`${a}${u}`)+T(x+b*k/2,y+h*k+52,`${b}${u}`)+T(x+o+a*k*.3+8,y+20+h*k/2+6,`${h}${u}`,'','start'))};
  const fCirc=(d,u)=>{const R=86,P=Array.from({length:24},(_,i)=>[270+R*Math.cos(i*15*RD),110+R*Math.sin(i*15*RD)]);return svg(540,214,blob(P)+cir(270,110,R,'gh')+ln(184,110,356,110,'hg')+T(270,100,`${d}${u}`))};
  const PL=[{n:'池',u:'m'},{n:'畑',u:'m'},{n:'公園',u:'m'},{n:'みずうみ',u:'km'},{n:'島',u:'km'},{n:'花だん',u:'m'}];
  const p=g.p(PL),U=p.u==='m'?'㎡':'k㎡',head=`図のような 形の ${p.n}が あります。`;
  if(l===1){const t=g.i(0,2);
   if(t===0){const a=g.i(6,40),b=g.i(4,30);return{q:head+`点線の 長方形と みて、およその 面積を 求めましょう。`,...choose(g,`${a} × ${b}`,[`(${a} + ${b}) × 2`,`${a} × ${b} ÷ 2`,`${a} + ${b}`]),ans:a*b,unit:U,fig:fRect(a,b,p.u),showFig:1,hint:'長方形の 面積は たて × 横。',
     ex:[`${p.n}を、たて ${b}${p.u}・横 ${a}${p.u}の 長方形と みます。`,`${a} × ${b} = ${a*b}（${U}）`,'まわりの 長さ（たて + 横）× 2 と まちがえないように。']}}
   if(t===1){let b,h;do{b=g.i(6,40);h=g.i(4,30)}while(b*h%2);return{q:head+`点線の 三角形と みて、およその 面積を 求めましょう。`,...choose(g,`${b} × ${h} ÷ 2`,[`${b} × ${h}`,`(${b} + ${h}) × 2`,`${b} + ${h} ÷ 2`]),ans:b*h/2,unit:U,fig:fTri(b,h,p.u),showFig:1,hint:'三角形は 長方形の 半分。',
     ex:[`底辺 ${b}${p.u}、高さ ${h}${p.u}の 三角形と みます。`,`${b} × ${h} ÷ 2 = ${b*h/2}（${U}）`]}}
   const b=g.i(6,40),h=g.i(4,30);return{q:head+`点線の 平行四辺形と みて、およその 面積を 求めましょう。`,...choose(g,`${b} × ${h}`,[`${b} × ${h} ÷ 2`,`(${b} + ${h}) × 2`,`${b} + ${h}`]),ans:b*h,unit:U,fig:fPara(b,h,p.u),showFig:1,hint:'平行四辺形は 底辺 × 高さ。',
    ex:[`底辺 ${b}${p.u}、高さ ${h}${p.u}の 平行四辺形と みます。`,`${b} × ${h} = ${b*h}（${U}）`]}}
  if(l===2){if(g.r()<.5){let a,b,h;do{a=g.i(4,20);b=a+g.i(4,20);h=g.i(4,24)}while((a+b)*h%2);return{q:head+`点線の 台形と みて、およその 面積を 求めましょう。`,...choose(g,`(${a} + ${b}) × ${h} ÷ 2`,[`(${a} + ${b}) × ${h}`,`${a} × ${b} × ${h} ÷ 2`,`${a} + ${b} × ${h} ÷ 2`]),ans:(a+b)*h/2,unit:U,fig:fTrap(a,b,h,p.u),showFig:1,hint:'同じ 台形を さかさに くっつけると？',
     ex:[`上底 ${a}${p.u}、下底 ${b}${p.u}、高さ ${h}${p.u}の 台形と みます。`,`(${a} + ${b}) × ${h} ÷ 2 = ${(a+b)*h/2}（${U}）`]}}
   const r=g.i(2,25),d=2*r;return{q:head+`点線の 円と みて、およその 面積を 求めましょう。（円周率は 3.14）`,...choose(g,`${r} × ${r} × 3.14`,[`${d} × ${d} × 3.14`,`${d} × 3.14`,`${r} × 2 × 3.14 ÷ 2`]),ans:+(r*r*3.14).toFixed(2),unit:U,fig:fCirc(d,p.u),showFig:1,hint:'円の 面積は 半径 × 半径 × 3.14。直径では ないよ。',
    ex:[`直径 ${d}${p.u}の 円と みるので、半径は ${r}${p.u}。`,`${r} × ${r} × 3.14 = ${fmt(r*r*3.14)}（${U}）`,'直径 × 直径 × 3.14 と しないように 気を つけます。']}}
  const t=g.i(0,2);
  if(t===0){const o=g.p(['ケーキ','かばん','つみ木の 箱','とうふ']),a=g.i(5,30),b=g.i(4,20),c=g.i(3,15);return{q:`ほぼ 直方体の 形を した ${o}が あります。図のように 直方体と みて、およその 体積を 求めましょう。`,...choose(g,`${a} × ${b} × ${c}`,[`(${a} + ${b} + ${c}) × 4`,`${a} × ${b} + ${c}`,`${a} × ${b} × ${c} ÷ 2`]),ans:a*b*c,unit:'㎤',fig:boxF(a,b,c),showFig:1,hint:'直方体の 体積は たて × 横 × 高さ。',
    ex:[`横 ${a}cm、たて ${b}cm、高さ ${c}cmの 直方体と みます。`,`${a} × ${b} × ${c} = ${a*b*c}（㎤）`]}}
  if(t===1){const o=g.p(['バケツ','木の みき','まるい ケーキ','つつ']),r=g.i(2,10),h=g.i(5,30),R=Math.min(110,r*18),H=Math.min(150,h*8),x=270-R;
   const fig=svg(540,r1(H+80),`<path d="M${x} 40V${40+H}A${R} 18 0 0 0 ${x+2*R} ${40+H}V40Z" class="sh"/><ellipse cx="270" cy="40" rx="${R}" ry="18" class="s1"/>`+ln(270-R,40,270+R,40,'hg')+T(270,30,`${2*r}cm`)+T(x+2*R+10,40+H/2+6,`${h}cm`,'','start'));
   return{q:`ほぼ 円柱の 形を した ${o}が あります。直径 ${2*r}cm、高さ ${h}cmの 円柱と みて、およその 体積を 求めましょう。（円周率は 3.14）`,...choose(g,`${r} × ${r} × 3.14 × ${h}`,[`${2*r} × ${2*r} × 3.14 × ${h}`,`${2*r} × 3.14 × ${h}`,`${r} × ${r} × 3.14`]),ans:+(r*r*3.14*h).toFixed(2),unit:'㎤',fig,showFig:1,hint:'円柱の 体積は 底面積 × 高さ。',
    ex:[`底面は 半径 ${r}cmの 円なので、底面積は ${r} × ${r} × 3.14 = ${fmt(r*r*3.14)}㎠。`,`体積は ${fmt(r*r*3.14)} × ${h} = ${fmt(r*r*3.14*h)}（㎤）`]}}
  let a,b,h;do{a=g.i(10,40);b=g.i(5,25);h=g.i(4,20)}while(a*h%2);const[k,x,y]=fit(a,b+h),P=[[x,y+h*k],[x+a*k*.5,y],[x+a*k,y+h*k],[x+a*k,y+(b+h)*k],[x,y+(b+h)*k]];
  const fig=svg(540,r1(y+(b+h)*k+44),blob(P)+pg(P,'gh')+ln(x,y+h*k,x+a*k,y+h*k,'tk')+ln(x+a*k*.5,y,x+a*k*.5,y+h*k,'hg')+T(x+a*k/2,y+(b+h)*k+32,`${a}${p.u}`)+T(x-12,y+(h+b/2)*k+6,`${b}${p.u}`,'','end')+T(x+a*k*.5+8,y+h*k/2+6,`${h}${p.u}`,'','start'));
  return{q:head+`点線のように、長方形と 三角形を あわせた 形と みて、およその 面積を 求めましょう。`,...choose(g,`${a} × ${b} + ${a} × ${h} ÷ 2`,[`${a} × ${b} + ${a} × ${h}`,`${a} × (${b} + ${h})`,`${a} × ${b} × ${h} ÷ 2`]),ans:a*b+a*h/2,unit:U,fig,showFig:1,hint:'長方形の 部分と 三角形の 部分に 分けよう。',
   ex:[`長方形の 部分：${a} × ${b} = ${a*b}${U}`,`三角形の 部分：底辺 ${a}${p.u}、高さ ${h}${p.u}で ${a} × ${h} ÷ 2 = ${a*h/2}${U}`,`あわせて ${a*b} + ${a*h/2} = ${a*b+a*h/2}（${U}）`]}}},

{id:'b14',u:'katachi',g:2,short:'はこの形',name:'はこの 形（面・辺・頂点）',pre:[],motto:'面は 6つ、辺は 12本、頂点は 8つ',
 lib:['はこの 形には、<b>面</b>が 6つ、<b>辺</b>が 12本、<b>頂点</b>が 8つ あります。','向かい合った 面は 同じ 形・同じ 大きさです。だから 同じ 形の 面が 2つずつ あります（さいころの 形なら 6つ とも 同じ 正方形）。','同じ 長さの 辺は 4本ずつ あります。ひごで はこを 作るとき、たて・横・高さの ひごが 4本ずつ いります。ねん土玉は 頂点の 数（8こ）。','リボンを かけるときは、リボンが どの 辺の 長さを 何回 通るかを 数えます。'],
 gen(l,g){
  const dims=()=>{let a,b,c;do{a=g.i(3,12);b=g.i(2,10);c=g.i(2,10)}while(a===b||b===c||a===c);return[a,b,c]};
  if(l===1){const[a,b,c]=dims(),fig=boxF(a,b,c,{la:`横 ${a}cm`,lb:`たて ${b}cm`,lc:`高さ ${c}cm`});
   if(g.r()<.5){const w=g.p([['面','つ',6],['辺','本',12],['頂点','こ',8]]);return{q:`図のような、たて ${b}cm、横 ${a}cm、高さ ${c}cmの はこの 形が あります。${w[0]}は いくつ ありますか。`,ans:w[2],unit:w[1],fig,showFig:1,hint:'見えない うらがわも 数えよう。',
     ex:['はこの 形には、面が 6つ、辺が 12本、頂点が 8つ あります。',w[0]==='面'?'上と 下、前と うしろ、右と 左で 6つ。':w[0]==='辺'?'たての 辺 4本、横の 辺 4本、高さの 辺 4本で 12本。':'上の 面に 4つ、下の 面に 4つで 8つ。']}}
   const w=g.p([[a,'横'],[b,'たて'],[c,'高さ']]);return{q:`図のような、たて ${b}cm、横 ${a}cm、高さ ${c}cmの はこの 形が あります。長さが ${w[0]}cmの 辺は 何本 ありますか。`,ans:4,unit:'本',fig,showFig:1,hint:'同じ 向きの 辺は いくつ ある？',
    ex:[`${w[0]}cmの 辺は ${w[1]}の 辺です。`,`${w[1]}の 辺は、前と うしろ、上と 下に 1本ずつ、ぜんぶで 4本 あります。`]}}
  if(l===2){const[a,b,c]=dims(),t=g.i(0,2),fig=boxF(a,b,c);
   if(t===0)return{q:`ひごと ねん土玉で、図のような 横 ${a}cm、たて ${b}cm、高さ ${c}cmの はこの 形を 作ります。ひごの 長さを ぜんぶ あわせると 何cmに なりますか。`,...choose(g,`(${a} + ${b} + ${c}) × 4`,[`${a} + ${b} + ${c}`,`(${a} + ${b} + ${c}) × 2`,`${a} × ${b} × ${c}`]),ans:4*(a+b+c),unit:'cm',fig,showFig:1,hint:'同じ 長さの ひごは 何本ずつ？',
     ex:[`${a}cm、${b}cm、${c}cmの ひごが 4本ずつ いります。`,`(${a} + ${b} + ${c}) × 4 = ${4*(a+b+c)}（cm）`]};
   if(t===1){const w=g.p([a,b,c]);return{q:`ひごと ねん土玉で、図のような 横 ${a}cm、たて ${b}cm、高さ ${c}cmの はこの 形を 作ります。${w}cmの ひごは 何本 いりますか。`,ans:4,unit:'本',fig,showFig:1,hint:'同じ 長さの 辺は 何本？',
     ex:['はこの 形の 辺は 12本で、同じ 長さの 辺が 4本ずつ あります。',`だから ${w}cmの ひごは 4本 いります。`]}}
   const s=g.i(3,10);return{q:`1つの 辺が ${s}cmの さいころの 形を、ひごと ねん土玉で 作ります。ひごは 何本、ねん土玉は 何こ いりますか。`,fields:[{u:'本（ひご）',a:12},{u:'こ（ねん土玉）',a:8}],fig:boxF(s,s,s),showFig:1,hint:'ひごは 辺、ねん土玉は 頂点に なります。',
    ex:['ひごは 辺に なるので 12本、ねん土玉は 頂点に なるので 8こ。',`さいころの 形は、${s}cmの ひごが 12本 ぜんぶ 同じ 長さです。`]}}
  const t=g.i(0,2);
  if(t===0){const s=g.i(3,15);return{q:`1つの 辺が ${s}cmの さいころの 形を、ひごで 作ります。ひごの 長さを ぜんぶ あわせると 何cmに なりますか。`,...choose(g,`${s} × 12`,[`${s} × 6`,`${s} × 8`,`${s} × 4`]),ans:12*s,unit:'cm',fig:boxF(s,s,s),showFig:1,hint:'辺は 何本？ みんな 同じ 長さ。',
    ex:['さいころの 形には 辺が 12本 あり、みんな 同じ 長さです。',`${s} × 12 = ${12*s}（cm）`]}}
  if(t===1){const[a,b,c]=dims(),k=g.i(10,30);return{q:`横 ${a}cm、たて ${b}cm、高さ ${c}cmの はこに、図のように リボンを 十字に かけます。むすび目に ${k}cm 使うと、リボンは ぜんぶで 何cm いりますか。`,...choose(g,`${a} × 2 + ${b} × 2 + ${c} × 4 + ${k}`,[`(${a} + ${b} + ${c}) × 4 + ${k}`,`(${a} + ${b} + ${c}) × 2 + ${k}`,`${a} × 2 + ${b} × 2 + ${c} × 2 + ${k}`]),ans:2*a+2*b+4*c+k,unit:'cm',fig:boxF(a,b,c,{rib:1}),showFig:1,hint:'リボンは 横・たて・高さの 長さを それぞれ 何回 通る？',
    ex:[`横まわりの 1周は ${a} + ${c} + ${a} + ${c}、たてまわりの 1周は ${b} + ${c} + ${b} + ${c}。`,`横 2回、たて 2回、高さ 4回 通るので ${a} × 2 + ${b} × 2 + ${c} × 4 = ${2*a+2*b+4*c}cm`,`むすび目を たして ${2*a+2*b+4*c} + ${k} = ${2*a+2*b+4*c+k}（cm）`]}}
  const a=g.i(3,10);let c;do{c=g.i(3,14)}while(c===a);const sq=g.r()<.5;
  return{q:`たて ${a}cm、横 ${a}cm、高さ ${c}cmの はこの 形が あります。${sq?`1つの 辺が ${a}cmの 正方形の 面`:`たて ${a}cm、横 ${c}cmの 長方形の 面`}は いくつ ありますか。`,ans:sq?2:4,unit:'つ',fig:boxF(a,a,c),showFig:1,hint:'上と 下、前と うしろ、右と 左に 分けて 考えよう。',
   ex:['上と 下の 面は たて・横が ともに '+a+'cmの 正方形、前・うしろ・右・左の 4つの 面は '+a+'cmと '+c+'cmの 長方形です。',sq?'正方形の 面は 上と 下の 2つ。':'長方形の 面は まわりの 4つ。']}}},

/* ================= 動く点とグラフ ================= */
{id:'j1',max:4,u:'ugoki',g:'J',short:'動く点',name:'動く点と 面積の 変化（グラフ）',pre:['ar2','u2'],motto:'点Pが どの 辺に いるかで 場合分け。底辺と 高さの どちらが かわる？',
 lib:['点Pが 辺の 上を 動く 問題では、まず「Pが どの 辺の 上に いるか」で 時間を 区切ります。辺の 長さ ÷ 速さ で、その 辺を 動く 時間が 分かります。','三角形の 面積 ＝ 底辺 × 高さ ÷ 2。Pが 動くと <b>底辺か 高さの どちらかが 一定の 割合で かわる</b>ので、面積も 一定の 割合で ふえたり へったりします（グラフは まっすぐな 線）。','Pが 動いても 底辺と 高さが かわらない 辺では、面積は 一定（グラフは 横に まっすぐ）。','「面積が ○㎠に なるのは 何秒後と 何秒後」は、ふえる とちゅうと へる とちゅうの 2回 あります。それぞれ 高さ（底辺）を 求めてから 時間に なおします。'],
 gen(l,g){
  /* 場面：rect（長方形ABCD：Aが 左上、Bが 左下、Cが 右下、Dが 右上）、tri（直角三角形ABC：Bが 直角） */
  const SC={
   S1:{kind:'rect',route:'ABCD',tri:'APD',shape:'UFD',segs:(w,h)=>[h,w,h],
    sg:(i,w,h,v,t)=>[['AD',`${w}`,w],i===0?['AP',`${v} × ${t}`,v*t]:i===1?['AB',`${h}`,h]:['PD',`${2*h+w} − ${v} × ${t}`,2*h+w-v*t]],
    gx:['辺ABを 動く あいだは、底辺ADは そのまま、高さAPが のびるので 面積は ふえる。','辺BCを 動く あいだは、高さが ABの まま かわらないので 面積は 一定。','辺CDを 動く あいだは、高さPDが へるので 面積は へる。']},
   S4:{kind:'rect',route:'BCDA',tri:'ABP',shape:'UFD',segs:(w,h)=>[w,h,w],
    sg:(i,w,h,v,t)=>[['AB',`${h}`,h],i===0?['BP',`${v} × ${t}`,v*t]:i===1?['BC',`${w}`,w]:['AP',`${2*w+h} − ${v} × ${t}`,2*w+h-v*t]],
    gx:['辺BCを 動く あいだは、底辺ABは そのまま、高さBPが のびるので 面積は ふえる。','辺CDを 動く あいだは、高さが BCの まま かわらないので 面積は 一定。','辺DAを 動く あいだは、高さAPが へるので 面積は へる。']},
   S2:{kind:'tri',route:'ABC',tri:'APC',shape:'UD',segs:(w,h)=>[h,w],
    sg:(i,w,h,v,t)=>i===0?[['AP',`${v} × ${t}`,v*t],['BC',`${w}`,w]]:[['PC',`${h+w} − ${v} × ${t}`,h+w-v*t],['AB',`${h}`,h]],
    gx:['辺ABを 動く あいだは、高さBCは そのまま、底辺APが のびるので 面積は ふえる。','辺BCを 動く あいだは、高さABは そのまま、底辺PCが へるので 面積は へる。']},
   S3:{kind:'rect',route:'BCD',tri:'ABP',shape:'UF',segs:(w,h)=>[w,h],
    sg:(i,w,h,v,t)=>[['AB',`${h}`,h],i===0?['BP',`${v} × ${t}`,v*t]:['BC',`${w}`,w]],
    gx:['辺BCを 動く あいだは、底辺ABは そのまま、高さBPが のびるので 面積は ふえる。','辺CDを 動く あいだは、高さが BCの まま かわらないので 面積は 一定。']},
   S6:{kind:'rect',route:'ABC',tri:'PCD',shape:'FD',segs:(w,h)=>[h,w],
    sg:(i,w,h,v,t)=>i===0?[['CD',`${h}`,h],['BC',`${w}`,w]]:[['CD',`${h}`,h],['PC',`${h+w} − ${v} × ${t}`,h+w-v*t]],
    gx:['辺ABを 動く あいだは、底辺CDも 高さ（BCの 長さ）も かわらないので 面積は 一定。','辺BCを 動く あいだは、高さPCが へるので 面積は へる。']}};
  const shapeFig=(sc,w,h,Pd)=>{const k=Math.min(300/w,170/h),X=x=>270-w*k/2+x*k,Y=y=>30+(h-y)*k;
   const V=sc.kind==='rect'?{A:[0,h],B:[0,0],C:[w,0],D:[w,h]}:{A:[0,h],B:[0,0],C:[w,0]};
   const keys=Object.keys(V),R=sc.route.split('');let d=Pd,P=V[R[0]];for(let i=0;i<R.length-1;i++){const a=V[R[i]],b=V[R[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=L){P=[a[0]+(b[0]-a[0])*d/L,a[1]+(b[1]-a[1])*d/L];break}d-=L}
   const px=p=>[X(p[0]),Y(p[1])],poly=keys.map(c=>px(V[c])),G=cen(poly),tri=sc.tri.split('').map(c=>c==='P'?px(P):px(V[c]));
   let s=pg(poly,'sh')+pg(tri,'s2')+vlab(poly,keys)+cir(...px(P),6,'s2');const pp=away(px(P),G,22);s+=T(r1(pp[0]),r1(pp[1]+6),'P');
   s+=T(X(0)-30,Y(h/2)+6,`${h}cm`,'','end')+T(X(w/2),Y(0)+44,`${w}cm`);if(sc.kind==='rect')s+=rc(X(0),Y(h),6,6,'br');
   s+=`<path d="M${r1(X(0)+14)} ${r1(Y(0))}V${r1(Y(0)-14)}H${r1(X(0))}" class="br"/>`;
   return svg(540,r1(Y(0)+58),s)};
  const desc=(sc,v)=>{const R=sc.route.split(''),nm=sc.kind==='rect'?'長方形ABCD':'直角三角形ABC（角Bが 直角）';
   return`図のような ${nm}が あります。点Pは ${R[0]}を 出発して、辺の 上を ${R.join('→')}の じゅんに 毎秒 ${v}cmの 速さで 動き、${R[R.length-1]}で 止まります。`};
  const pickDims=v=>{let w,h;do{w=v*g.i(2,6);h=v*g.i(2,5)}while(w===h||w>18||h>15);return[w,h]};
  if(l===4){/* ★4：グラフの 折れ目から 辺の 長さを 読み、とちゅうの 面積・時間・速さを 求める */
   let k=g.i(0,2);const id=g.p(['S1','S4']),sc=SC[id],v=k===2?g.i(2,3):g.i(1,3),[w,h]=pickDims(v),sg=sc.segs(w,h),R=sg[0],M=sg[1],t1=R/v,t2=(R+M)/v,t3=(2*R+M)/v,Sm=M*R/2,Rt=sc.route.split('');
   const s1=Rt[0]+Rt[1],s2=Rt[1]+Rt[2],s3=Rt[2]+Rt[3],bn=id==='S1'?'AD':'AB';
   const ny=[3,4,5,6,8].filter(n=>(2*R)%n===0&&(2*R/n)%v===0&&2*R/n<R);if(k===1&&!ny.length)k=0;
   const gf=grf({xm:t3*1.15,ym:Sm*1.3,xl:'時間（秒）',yl:'面積（㎠）',xt:[[t1,t1],[t2,t2],[t3,t3]],yt:k===2?[[Sm,fmt(Sm)]]:[],gd:[[t1,Sm],[t2,Sm]],ls:[[[0,0],[t1,Sm],[t2,Sm],[t3,0]]]});
   const fig=shapeFig(sc,w,h,R*.35).replace(`>${h}cm<`,'>？cm<').replace(`>${w}cm<`,'>？cm<')+gf;
   const gtxt=`グラフは、点Pが 出発してからの 時間と 三角形${sc.tri}の 面積の 関係を 表しています。`;
   const e0=`グラフの 折れ目から、Pは ${t1}秒で ${Rt[1]}、${t2}秒で ${Rt[2]}、${t3}秒で ${Rt[3]}に 着きます。${s1} ＝ ${v} × ${t1} = ${R}cm、${s2} ＝ ${v} × (${t2} − ${t1}) = ${M}cm。`;
   if(k===0){const x=g.i(t2+1,t3-1),ht=v*(t3-x),S=M*ht/2;
    return{q:desc(sc,v)+gtxt+`出発してから ${x}秒後の 三角形${sc.tri}の 面積は 何㎠ですか。`,ans:S,unit:'㎠',fig,showFig:1,hint:'まず グラフの 折れ目の 時間から、辺の 長さを 求めよう。',
     ex:[e0,`${x}秒後、Pは 辺${s3}の 上に いて、${Rt[3]}まで あと ${v} × (${t3} − ${x}) = ${ht}cm。`,`三角形${sc.tri}は 底辺${bn} ＝ ${M}cm、高さ ${ht}cm なので　${M} × ${ht} ÷ 2 = ${fmt(S)}（㎠）`]}}
   if(k===1){const n=g.p(ny),y=2*R/n,ta=y/v,tb=(2*R+M-y)/v,S=M*R/n;
    return{q:desc(sc,v)+gtxt+`三角形${sc.tri}の 面積が 長方形ABCDの 面積の 1/${n}に なるのは、出発してから 何秒後と 何秒後ですか。（早い じゅんに 答えましょう）`,fields:[{u:'秒後',a:ta},{u:'秒後',a:tb}],fig,showFig:1,hint:'辺の 長さを 求めてから、面積が 1/'+n+'に なるときの 高さを 考えよう。',
     ex:[e0+`長方形の 面積は ${M} × ${R} = ${M*R}㎠で、その 1/${n}は ${fmt(S)}㎠。`,`底辺${bn}は ${M}cmなので、高さが ${fmt(S)} × 2 ÷ ${M} = ${y}cmの とき。`,
      `1回目：辺${s1}の 上で ${Rt[0]}から ${y}cm → ${y} ÷ ${v} = ${ta}秒後。2回目：辺${s3}の 上で ${Rt[3]}まで あと ${y}cm → (${2*R+M} − ${y}) ÷ ${v} = ${tb}秒後`]}}
   return{q:`図のような 長方形ABCDが あります。点Pは ${Rt[0]}を 出発して、辺の 上を ${Rt.join('→')}の じゅんに 一定の 速さで 動き、${Rt[3]}で 止まります。`+gtxt+'点Pの 速さは 毎秒 何cmですか。',ans:v,unit:'cm',fig,showFig:1,hint:'速さを □cmと して、辺の 長さを □で 表そう。',
    ex:[`速さを 毎秒 □cmと すると、${s1} ＝ □ × ${t1}、${s2} ＝ □ × ${t2-t1}（グラフの 折れ目の 時間から）。`,`面積が いちばん 大きい とき（${t1}秒〜${t2}秒）は、底辺${bn}（${s2}と 同じ 長さ）、高さ ${s1} なので　(□ × ${t2-t1}) × (□ × ${t1}) ÷ 2 = ${fmt(Sm)}`,
     `□ × □ × ${t1*(t2-t1)} = ${fmt(Sm)} × 2 = ${2*Sm}、□ × □ = ${2*Sm} ÷ ${t1*(t2-t1)} = ${v*v} なので □ ＝ ${v}。毎秒 ${v}cm`]}}
  if(l===1){const id=g.p(['S1','S4','S2','S3','S6']),sc=SC[id],v=g.i(1,3),[w,h]=pickDims(v),sg=sc.segs(w,h),cum=[0];sg.forEach(x=>cum.push(cum[cum.length-1]+x));
   const Tt=cum[cum.length-1]/v;let t,i;do{t=g.i(1,Tt-1);i=cum.findIndex((c,j)=>j>0&&v*t<c)-1}while(cum.includes(v*t)||i<0);
   const [X,Y]=sc.sg(i,w,h,v,t),S=X[2]*Y[2]/2,R=sc.route.split(''),Xt=par(X[1]),Yt=par(Y[1]);
   const wr=[`${Xt} × ${Yt}`,`${Xt} + ${Yt}`];if(v>1){const rp=s=>s.replace(`${v} × ${t}`,`${t}`);wr.push(`${par(rp(X[1]))} × ${par(rp(Y[1]))} ÷ 2`)}if(i>0){const [X0,Y0]=sc.sg(0,w,h,v,t);wr.push(`${par(X0[1])} × ${par(Y0[1])} ÷ 2`)}
   return{q:desc(sc,v)+`出発してから ${t}秒後の 三角形${sc.tri}の 面積は 何㎠ですか。`,...choose(g,`${Xt} × ${Yt} ÷ 2`,wr),ans:S,unit:'㎠',fig:shapeFig(sc,w,h,sg[0]*.35),showFig:1,hint:`まず ${t}秒で 何cm 動いて、どの 辺に いるかを 考えよう。`,
    ex:[`${t}秒で ${v} × ${t} = ${v*t}cm 動くので、点Pは 辺${R[i]}${R[i+1]}の 上（${R[i]}から ${v*t-cum[i]}cm）に います。`,`三角形${sc.tri}の 底辺を ${X[0]}（${X[2]}cm）、高さを ${Y[0]}（${Y[2]}cm）と みます。`,`${X[2]} × ${Y[2]} ÷ 2 = ${fmt(S)}（㎠）`]}}
  if(l===2){let id=g.p(['S1','S4','S1','S4','S2']),v,w,h,t1,t2,S,ex;
   if(id==='S2'){let ok=false;for(let tr=0;tr<60&&!ok;tr++){v=g.i(1,3);[w,h]=pickDims(v);t1=g.i(1,h/v-1);S=w*v*t1/2;const PC=2*S/h;t2=(h+w-PC)/v;
     if(PC>0&&PC<w&&Number.isInteger(t2)&&t2>h/v)ok=true}
    if(!ok)id='S1';else{const PC=2*S/h;ex=[`はじめは 辺AB上：AP × ${w} ÷ 2 = ${fmt(S)} → AP ＝ ${fmt(S)} × 2 ÷ ${w} = ${v*t1}cm → ${v*t1} ÷ ${v} = ${t1}秒後`,`つぎは 辺BC上：PC × ${h} ÷ 2 = ${fmt(S)} → PC ＝ ${fmt(S)} × 2 ÷ ${h} = ${fmt(PC)}cm`,`Aから ${h} + ${w} − ${fmt(PC)} = ${fmt(h+w-PC)}cm 動いたときなので ${fmt(h+w-PC)} ÷ ${v} = ${t2}秒後`]}}
   if(id!=='S2'){v=g.i(1,3);[w,h]=pickDims(v);const sc=SC[id],Bs=id==='S1'?w:h,R=id==='S1'?h:w,[bn,h1,h2]=id==='S1'?['AD','AP','PD']:['AB','BP','AP'];
    t1=g.i(1,R/v-1);const hg=v*t1;S=Bs*hg/2;t2=(2*R+Bs-hg)/v;
    ex=[`底辺${bn}は いつも ${Bs}cmなので、面積が ${fmt(S)}㎠の とき 高さは ${fmt(S)} × 2 ÷ ${Bs} = ${hg}cm。`,`1回目：${h1}が ${hg}cmの とき → ${hg} ÷ ${v} = ${t1}秒後`,`2回目：${h2}が ${hg}cmの とき。動いた 長さは ${2*R+Bs} − ${hg} = ${2*R+Bs-hg}cm → ${2*R+Bs-hg} ÷ ${v} = ${t2}秒後`]}
   const sc=SC[id];return{q:desc(sc,v)+`三角形${sc.tri}の 面積が ${fmt(S)}㎠に なるのは、点Pが 出発してから 何秒後と 何秒後ですか。（早い じゅんに 答えましょう）`,fields:[{u:'秒後',a:t1},{u:'秒後',a:t2}],fig:shapeFig(sc,w,h,sc.segs(w,h)[0]*.35),showFig:1,hint:'面積は ふえて、また へる。同じ 面積に 2回 なるよ。',ex}}
  if(g.r()<.6){const id=g.p(['S1','S4','S2','S3','S6']),sc=SC[id],v=g.i(1,3),[w,h]=pickDims(v),sg=sc.segs(w,h),Tt=sg.reduce((a,b)=>a+b,0),c1=sg[0]/Tt,c2=sg.length>2?(sg[0]+sg[1])/Tt:0;
   const SH={UFD:s=>[[0,0],[s[0],1],[s[1],1],[1,0]],UD:s=>[[0,0],[s[0],1],[1,0]],UF:s=>[[0,0],[s[0],1],[1,1]],FD:s=>[[0,.8],[s[0],.8],[1,0]],
    CUF:()=>[...Array.from({length:11},(_,i)=>[i*.05,(i/10)**2]),[1,1]],CUD:()=>Array.from({length:21},(_,i)=>{const u=i/20;return[u,u<=.5?(u*2)**2:((1-u)*2)**2]}),DU:()=>[[0,1],[.5,0],[1,1]]};
   const DEF={UFD:[.33,.67],UD:[.5],UF:[.5],FD:[.5]};
   const POOL={UFD:['UD',g.p(['UF','CUF','FD'])],UD:['CUD',g.p(['UFD','FD','DU'])],UF:['CUF',g.p(['UFD','UD','FD'])],FD:['UD',g.p(['UFD','DU','UF'])]};
   const wr=[...POOL[sc.shape]];const rest=Object.keys(SH).filter(k=>k!==sc.shape&&!wr.includes(k));wr.push(g.p(rest));
   const ord=g.sh([0,1,2,3]),list=ord.map(i=>i===0?SH[sc.shape]([c1,c2]):SH[wr[i-1]](DEF[wr[i-1]]||[])),a=ord.indexOf(0);
   const pos=[[10,10],[280,10],[10,145],[280,145]];let s='';list.forEach((P,i)=>{const[px,py]=pos[i],X=u=>px+40+u*200,Y=v=>py+110-v*90;s+=ln(px+40,py+110,px+252,py+110)+ln(px+40,py+110,px+40,py+8)+T(px+18,py+26,KANA[i])+pl(P.map(([u,v])=>[X(u),Y(v)]))});
   const gfig=svg(540,270,s);
   return{q:desc(sc,v)+`点Pが 出発してからの 時間と、三角形${sc.tri}の 面積の 関係を 表す グラフは、ア〜エの どれですか。（たての じくは 面積、横の じくは 時間です）`,pick:{opts:KANA.slice(0,4),a},fig:shapeFig(sc,w,h,sg[0]*.35)+gfig,showFig:1,hint:'Pが いる 辺ごとに、面積が ふえるか・かわらないか・へるかを 考えよう。',
    ex:[...sc.gx,`だから グラフは ${KANA[a]}。面積が 一定の 割合で かわるので、グラフは まっすぐな 線に なります。`].slice(-4)}}
  const v=g.i(1,3),t1=g.i(2,8),w=v*t1;let h;do{h=v*g.i(2,6)}while(h===w||h>16);const t2=t1+h/v,S=w*h/2,askV=g.r()<.4;
  const fig=grf({xm:t2*1.25,ym:S*1.3,xl:'時間（秒）',yl:'面積（㎠）',xt:[[t1,t1],[t2,t2]],yt:[[S,fmt(S)]],gd:[[t1,S],[t2,S]],ls:[[[0,0],[t1,S],[t2,S]]]});
  if(askV)return{q:`長方形ABCDの 辺の 上を、点Pが Bを 出発して B→C→Dの じゅんに 一定の 速さで 動き、Dで 止まります。グラフは、点Pが 出発してからの 時間と 三角形ABPの 面積の 関係を 表しています。辺ABの 長さが ${h}cmの とき、点Pの 速さは 毎秒 何cmですか。`,
    ...choose(g,`${h} ÷ (${t2} − ${t1})`,[`${h} ÷ ${t2}`,`${fmt(S)} ÷ ${t1}`,`${h} ÷ ${t1}`]),ans:v,unit:'cm',fig,showFig:1,hint:'面積が 一定の あいだ、Pは どの 辺を 動いている？',
    ex:['面積が ふえる あいだは 辺BC、一定の あいだは 辺CDを 動いています。',`辺CD（長さは ABと 同じ ${h}cm）を ${t2} − ${t1} = ${t2-t1}秒で 動くので、速さは ${h} ÷ ${t2-t1} = 毎秒 ${v}cm`]};
  return{q:`長方形ABCDの 辺の 上を、点Pが Bを 出発して B→C→Dの じゅんに 毎秒 ${v}cmの 速さで 動き、Dで 止まります。グラフは、点Pが 出発してからの 時間と 三角形ABPの 面積の 関係を 表しています。辺ABの 長さは 何cmですか。`,
   ...choose(g,`${fmt(S)} × 2 ÷ (${v} × ${t1})`,[`${fmt(S)} ÷ (${v} × ${t1})`,`${fmt(S)} × 2 ÷ ${t1}`,`${v} × ${t2}`]),ans:h,unit:'cm',fig,showFig:1,hint:'面積が いちばん 大きく なったとき、Pは どこ？',
   ex:[`${t1}秒後に 面積が 止まるので、そのとき Pは Cに 着いた。BC ＝ ${v} × ${t1} = ${w}cm。`,`そのときの 三角形ABPは 底辺AB、高さBC。AB × ${w} ÷ 2 = ${fmt(S)}`,`AB ＝ ${fmt(S)} × 2 ÷ ${w} = ${h}（cm）`]}}},

{id:'j2',max:4,u:'ugoki',g:'J',short:'グラフ読み',name:'グラフの 読み取り（とちゅうで 速さが かわる・水そう）',pre:['u2'],motto:'グラフの 折れ目で 区切って、区間ごとに 速さ ＝ 道のり ÷ 時間',
 lib:['道のりの グラフで、線の かたむきが 急なほど 速い。<b>折れ目</b>は 速さが かわった ところ、横に まっすぐな ところは 止まっている（休けい・修理）ところです。','区間ごとに「速さ ＝ その区間の 道のり ÷ その区間の 時間」。グラフの 目もりの 数を ひき算して 区間の 長さを 求めます。','2人が 向かい合って 進むと、1分に「速さの 和」ずつ 近づきます。出会う 時間 ＝ のこりの 道のり ÷ 速さの 和。','水そうの グラフ：深さの ふえ方が かわるのは、入れる 水の 量が かわったときか、水の 入る ところの 底面積が かわった（おもり・しきりの 上に 出た）とき。<b>入る 水の 体積 ＝ 底面積 × ふえた 深さ</b>。'],
 gen(l,g){const nm=g.p(NAMES);
  const tank=()=>{let B,H,hb,q,dT,bb,t1;for(let tr=0;tr<200;tr++){B=g.p([400,500,600,800,1000,1200]);H=g.i(20,40);hb=g.i(6,H-8);q=g.p([200,250,300,400,500,600,800,1000,1200,1500]);dT=B*(H-hb)/q;
     if(!Number.isInteger(dT)||dT<3||dT>40)continue;bb=50*g.i(Math.ceil(B*.2/50),Math.floor(B*.6/50));t1=(B-bb)*hb/q;if(Number.isInteger(t1)&&t1>=2&&t1<=40)return{B,H,hb,q,dT,bb,t1}}
    return{B:600,H:30,hb:10,q:600,dT:20,bb:300,t1:5}};
  const tankQ=o=>`底面積が ${o.B}㎠の 直方体の 水そうの 底に、高さ ${o.hb}cmの 直方体の おもりが おいて あります。この 水そうに 一定の 割合で 水を 入れたところ、水を 入れ始めてからの 時間と 水の 深さの 関係は グラフのように なりました。`;
  const tankFig=o=>grf({xm:(o.t1+o.dT)*1.15,ym:o.H*1.2,xl:'時間（分）',yl:'深さ（cm）',xt:[[o.t1,o.t1],[o.t1+o.dT,o.t1+o.dT]],yt:[[o.hb,o.hb],[o.H,o.H]],gd:[[o.t1,o.hb],[o.t1+o.dT,o.H]],ls:[[[0,0],[o.t1,o.hb],[o.t1+o.dT,o.H]]]});
  const punc=()=>{const a=g.p([180,200,240,250,300]),x1=g.i(4,15),r=g.i(5,15),b=g.p([50,60,75,80]),w=g.i(5,20);return{a,x1,r,b,w,x:a*x1,D:a*x1+b*w,tot:x1+r+w}};
  if(l===4){/* ★4：2本の グラフから 速さを 読み、出会う（追いつく）時こくを 求める */
   const B2=g.p(NAMES.filter(x=>x!==nm)),askX=g.r()<.4;let opp=g.r()<.55,o=null;
   for(let tr=0;tr<4000&&!o;tr++){const a1=g.p([50,60,70,80]),t1=g.i(4,12),r=g.i(3,10),a2=g.p([40,50,60,70,80,90,100]),d1=a1*t1,t2=t1+r,D=d1+a2*g.i(4,15),t3=t2+(D-d1)/a2,b=opp?g.p([50,60,70,75,80,90,100]):g.p([150,180,200,240,250,300]);
    if(D%b)continue;const dur=D/b,k=opp?g.i(1,t2):g.i(2,t2+2),kE=k+dur;if(!opp&&kE>=t3)continue;
    const P=[[0,0],[t1,d1],[t2,d1],[t3,D]],sB=opp?-b:b,xB=t=>opp?D-b*(t-k):b*(t-k);let hit=null;
    for(let i=0;i<3&&!hit;i++){const ts=Math.max(P[i][0],k),te=Math.min(P[i+1][0],kE);if(ts>=te)continue;const sA=(P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]),xA=t=>P[i][1]+sA*(t-P[i][0]),f0=xB(ts)-xA(ts);
     if(Math.abs(f0)<1e-9){hit={bad:1};break}const T=ts-f0/(sB-sA);if(T>ts&&T<te)hit={i,ts,T,sA,xa:xA(ts),xb:xB(ts),X:xA(T)}}
    if(!hit||hit.bad||hit.i<1||!Number.isInteger(hit.T)||!Number.isInteger(hit.X))continue;
    const xm=Math.max(t3,kE)*1.1,xs=[t1,t2,t3,k,kE].sort((p,q)=>p-q);let okS=true;for(let j=1;j<xs.length;j++)if(xs[j]-xs[j-1]<Math.max(2,xm*.07))okS=false;if(!okS)continue;
    o={a1,t1,r,a2,d1,t2,D,t3,b,dur,k,kE,P,hit,xm}}
   if(!o){opp=true;o={a1:60,t1:10,r:5,a2:50,d1:600,t2:15,D:1200,t3:27,b:60,dur:20,k:3,kE:23,P:[[0,0],[10,600],[15,600],[27,1200]],hit:{i:1,ts:10,T:13,sA:0,xa:600,xb:780,X:600},xm:29.7}}
   const{a1,t1,a2,d1,t2,D,t3,b,dur,k,kE,P,hit,xm}=o,{ts,T,sA,xa,xb,X}=hit,gap=Math.abs(xb-xa),m=T-ts,cl=gap/m;
   const fig=grf({xm,ym:D*1.15,xl:'時間（分）',yl:'家からの 道のり（m）',xt:[[t1,t1],[t2,t2],[t3,t3],[k,k],[kE,kE]],yt:[[d1,d1],[D,D]],gd:[[t1,d1],[t2,d1],[t3,D],[kE,opp?0:D]],
    ls:[P,opp?[[k,D],[kE,0]]:[[k,0],[kE,D]]],tx:[[t1/2,d1/2,nm,-30],[(k+kE)/2,D/2,B2,30]]});
   const head=opp?`${nm}さんは 家から ${D}m はなれた 駅へ 向かって 歩き、とちゅうで 休けいを しました。${B2}さんは、${nm}さんが 家を 出てから ${k}分後に 駅を 出て、同じ 道を 家へ 向かって 一定の 速さで 歩きました。`
    :`${nm}さんは 家から ${D}m はなれた 図書館へ 向かって 歩き、とちゅうで 休けいを しました。${B2}さんは、${nm}さんが 家を 出てから ${k}分後に 家を 出て、自転車で 同じ 道を 一定の 速さで 図書館へ 向かいました。`;
   const ask=opp?`2人が 出会うのは、${askX?'家から 何mの ところ':`${nm}さんが 家を 出てから 何分後`}ですか。`:`${B2}さんが ${nm}さんに 追いつくのは、${askX?'家から 何mの ところ':`${nm}さんが 家を 出てから 何分後`}ですか。`;
   const close=sA===0?`${nm}さんは 休けい中なので、${B2}さんだけが 1分に ${b}m ずつ 近づきます。`:opp?`向かい合って 進むので、1分に ${a2} + ${b} = ${a2+b}m ずつ 近づきます。`:`同じ 向きに 進むので、1分に ${b} − ${a2} = ${b-a2}m ずつ ちぢまります。`;
   return{q:head+`グラフは、${nm}さんが 家を 出てからの 時間と、2人の 家からの 道のりの 関係を 表しています。`+ask,ans:askX?X:T,unit:askX?'m':'分後',fig,showFig:1,hint:'まず グラフから 2人の 速さを 読もう。',
    ex:[`グラフから 速さを 読みます。${nm}さん：はじめ ${t1}分で ${d1}m → 分速 ${a1}m、休けいの あと ${t3-t2}分で ${D-d1}m → 分速 ${a2}m。${B2}さん：${dur}分で ${D}m → 分速 ${b}m。`,
     `${ts}分の とき、${nm}さんは 家から ${xa}m、${B2}さんは 家から ${xb}m の ところに いて、間は ${gap}m。`,
     close+`${gap} ÷ ${cl} = ${m}分`,`${ts} + ${m} = ${T}分後`+(askX?`。家から ${X}m の ところ`:'')]}}
  if(l===1){
   if(g.r()<.6){let a1,a2,t1,t2,d1,d2;do{a1=g.p([50,60,70,80]);a2=g.p([100,120,150,200,240,40]);t1=g.i(3,12);t2=t1+g.i(3,10);d1=a1*t1;d2=d1+a2*(t2-t1)}while((d2-d1)/d2<.18||d1/d2<.18);
    const dest=g.p(['駅','図書館','公園','おばあさんの 家']),first=g.r()<.5;
    const fig=grf({xm:t2*1.15,ym:d2*1.15,xl:'時間（分）',yl:'道のり（m）',xt:[[t1,t1],[t2,t2]],yt:[[d1,d1],[d2,d2]],gd:[[t1,d1],[t2,d2]],ls:[[[0,0],[t1,d1],[t2,d2]]]});
    return{q:`グラフは、${nm}さんが 家を 出てから ${dest}に 着くまでの 時間と 道のりの 関係を 表しています。${nm}さんは とちゅうで 速さを かえました。${first?'はじめの':'速さを かえた あとの'} 速さは 分速 何mですか。`,...(first?ops(g,d1,t1,'/'):choose(g,`(${d2} − ${d1}) ÷ (${t2} − ${t1})`,[`${d2} ÷ ${t2}`,`${d2} ÷ (${t2} − ${t1})`,`(${d2} − ${d1}) ÷ ${t2}`])),ans:first?a1:a2,unit:'m',fig,showFig:1,hint:'折れ目で 区切って、その 区間の 道のりと 時間を 読もう。',
     ex:first?[`はじめの 区間は ${t1}分で ${d1}m 進んでいます。`,`${d1} ÷ ${t1} = 分速 ${a1}m`]:[`速さを かえた あとは ${t2} − ${t1} = ${t2-t1}分で ${d2} − ${d1} = ${d2-d1}m 進んでいます。`,`${d2-d1} ÷ ${t2-t1} = 分速 ${a2}m`,`${d2} ÷ ${t2} のように ぜんたいで わると、2つの 速さが まざって しまいます。`]}}
   const r=g.p([1,2,3,4,5,1.5,2.5]),t=2*g.i(2,8),H=r*t,x=g.i(1,t-1),askR=g.r()<.5;
   const fig=grf({xm:t*1.2,ym:H*1.2,xl:'時間（分）',yl:'深さ（cm）',xt:[[t,t]],yt:[[H,fmt(H)]],gd:[[t,H]],ls:[[[0,0],[t,H]]]});
   if(askR)return{q:'水そうに 一定の 割合で 水を 入れました。グラフは、水を 入れ始めてからの 時間と 水の 深さの 関係です。水の 深さは 毎分 何cmずつ ふえていますか。',...ops(g,H,t,'/'),ans:r,unit:'cm',fig,showFig:1,hint:'何分で 何cm ふえた？',
     ex:[`${t}分で ${fmt(H)}cm ふえています。`,`1分あたり ${fmt(H)} ÷ ${t} = ${fmt(r)}（cm）`]};
   return{q:`水そうに 一定の 割合で 水を 入れました。グラフは、水を 入れ始めてからの 時間と 水の 深さの 関係です。水を 入れ始めてから ${x}分後の 水の 深さは 何cmですか。`,...choose(g,`${fmt(H)} ÷ ${t} × ${x}`,[`${fmt(H)} × ${x} ÷ 2`,`${fmt(H)} ÷ ${x}`,`${fmt(H)} − ${x}`]),ans:+(r*x).toFixed(1),unit:'cm',fig,showFig:1,hint:'まず 1分で 何cm ふえるかを 求めよう。',
    ex:[`1分で ${fmt(H)} ÷ ${t} = ${fmt(r)}cm ずつ ふえます。`,`${x}分後は ${fmt(r)} × ${x} = ${fmt(r*x)}（cm）`]}}
  if(l===2){const t=g.i(0,3);
   if(t===0){const p=punc(),h0=g.p([7,8]),m0=5*g.i(0,11),[H2,M2]=hm12(h0*60+m0+p.tot);
    const fig=grf({xm:p.tot*1.12,ym:p.D*1.15,xl:'時間（分）',yl:'道のり（m）',xt:[[p.x1,p.x1],[p.x1+p.r,p.x1+p.r],[p.tot,'？']],yt:[[p.x,p.x],[p.D,p.D]],gd:[[p.x1,p.x],[p.x1+p.r,p.x],[p.tot,p.D]],ls:[[[0,0],[p.x1,p.x],[p.x1+p.r,p.x],[p.tot,p.D]]]});
    return{q:`${nm}さんは ${h0}時${m0}分に 家を 出て、自転車で 分速 ${p.a}mで 学校へ 向かいました。家から ${p.x}mの ところで 自転車が パンクしたので、${p.r}分 かけて 修理を しました。そのあとは タイヤを いためないように、分速 ${p.b}mで ゆっくり 進みました。家から 学校までは ${p.D}mです。学校に 着いた 時こくは 何時何分ですか。（グラフは そのようすです）`,
     ...choose(g,`${p.x} ÷ ${p.a} + ${p.r} + (${p.D} − ${p.x}) ÷ ${p.b}`,[`${p.D} ÷ ${p.a} + ${p.r}`,`${p.x} ÷ ${p.a} + (${p.D} − ${p.x}) ÷ ${p.b}`,`${p.D} ÷ ${p.b} + ${p.r}`]),noEval:1,ask:'① かかった 時間（分）を 求める 式は？',
     fields:[{u:'時',a:H2},{u:'分',a:M2}],fig,showFig:1,hint:'パンクまで・修理・そのあと の 3つに 分けて 時間を 求めよう。',
     ex:[`パンクするまで：${p.x} ÷ ${p.a} = ${p.x1}分。修理 ${p.r}分。`,`のこり ${p.D} − ${p.x} = ${p.D-p.x}m を 分速${p.b}mで ${p.D-p.x} ÷ ${p.b} = ${p.w}分。`,`ぜんぶで ${p.x1} + ${p.r} + ${p.w} = ${p.tot}分。${h0}時${m0}分の ${p.tot}分後で ${H2}時${M2}分`]}}
   if(t===1){let a,b,k,m,D;a=g.p([60,70,80,90,100]);b=g.p([50,60,70,80,90]);k=g.i(2,8);m=g.i(3,15);D=a*k+(a+b)*m;const A=nm,B=g.p(NAMES.filter(x=>x!==nm)),T=k+m;
    const xm=Math.max(D/a,k+D/b)*1.08,fig=grf({xm,ym:D*1.15,xl:'時間（分）',yl:'家からの 道のり（m）',xt:[[k,k]],yt:[[D,D]],gd:[[k,D]],ls:[[[0,0],[D/a,D]],[[0,D],[k,D],[k+D/b,0]]],tx:[[T,a*T,'？',0]]});
    return{q:`${A}さんは 家から 駅へ 分速 ${a}mで、${B}さんは 駅から 家へ 分速 ${b}mで、同じ 道を 歩きます。${A}さんが 家を 出てから ${k}分後に、${B}さんが 駅を 出ました。家から 駅までは ${D}mです。2人が 出会うのは、${A}さんが 家を 出てから 何分後ですか。`,
     ...choose(g,`(${D} − ${a} × ${k}) ÷ (${a} + ${b}) + ${k}`,[`${D} ÷ (${a} + ${b})`,`(${D} − ${a} × ${k}) ÷ (${a} + ${b})`,`(${D} − ${a} × ${k}) ÷ (${a} − ${b}) + ${k}`]),ans:T,unit:'分後',fig,showFig:1,hint:`${B}さんが 出るまでに、${A}さんは どれだけ 進んでいる？`,
     ex:[`${B}さんが 出るまでの ${k}分で、${A}さんは ${a} × ${k} = ${a*k}m 進み、のこりは ${D} − ${a*k} = ${D-a*k}m。`,`そのあとは 1分に ${a} + ${b} = ${a+b}m ずつ 近づくので、${D-a*k} ÷ ${a+b} = ${m}分。`,`${k} + ${m} = ${T}分後`]}}
   if(t===2){let p,q,t1,m,V;do{p=g.p([4,5,6,8,10]);q=g.p([3,4,5,6,10]);t1=g.i(3,10);m=g.i(3,12);V=p*t1+(p+q)*m}while(p*t1/V<.15||(V-p*t1)/V<.2);const T=t1+m;
    const fig=grf({xm:T*1.15,ym:V*1.15,xl:'時間（分）',yl:'水の 量（L）',xt:[[t1,t1],[T,'？']],yt:[[p*t1,p*t1],[V,V]],gd:[[t1,p*t1],[T,V]],ls:[[[0,0],[t1,p*t1],[T,V]]]});
    return{q:`${V}Lの 水が 入る 水そうに、はじめは A管だけで 毎分 ${p}Lずつ 水を 入れました。${t1}分後からは B管も ひらいて、A管と B管の 両方で 入れました。B管からは 毎分 ${q}Lの 水が 出ます。水そうが いっぱいに なるのは、水を 入れ始めてから 何分後ですか。（グラフは そのようすです）`,
     ...choose(g,`(${V} − ${p} × ${t1}) ÷ (${p} + ${q}) + ${t1}`,[`${V} ÷ (${p} + ${q})`,`(${V} − ${p} × ${t1}) ÷ ${q} + ${t1}`,`(${V} − ${p} × ${t1}) ÷ (${p} + ${q})`]),ans:T,unit:'分後',fig,showFig:1,hint:'A管だけの あいだに 何L 入った？ のこりは？',
     ex:[`はじめの ${t1}分で ${p} × ${t1} = ${p*t1}L 入り、のこりは ${V} − ${p*t1} = ${V-p*t1}L。`,`そのあとは 1分に ${p} + ${q} = ${p+q}L ずつ 入るので ${V-p*t1} ÷ ${p+q} = ${m}分。`,`${t1} + ${m} = ${T}分後`]}}
   const o=tank();return{q:tankQ(o)+'水は 毎分 何㎤ 入れていますか。',...choose(g,`${o.B} × (${o.H} − ${o.hb}) ÷ (${o.t1+o.dT} − ${o.t1})`,[`${o.B} × ${o.H} ÷ ${o.t1+o.dT}`,`${o.B} × ${o.hb} ÷ ${o.t1}`,`${o.B} × (${o.H} − ${o.hb}) ÷ ${o.t1+o.dT}`]),ans:o.q,unit:'㎤',fig:tankFig(o),showFig:1,hint:'おもりより 上の 部分は、底面積が 水そうの 底面積の まま。',
    ex:[`${o.hb}cmより 上は おもりが ないので、水の 入る ところの 底面積は ${o.B}㎠。`,`${o.t1+o.dT} − ${o.t1} = ${o.dT}分で ${o.H} − ${o.hb} = ${o.H-o.hb}cm ふえたので、入った 水は ${o.B} × ${o.H-o.hb} = ${o.B*(o.H-o.hb)}㎤。`,`1分あたり ${o.B*(o.H-o.hb)} ÷ ${o.dT} = ${o.q}（㎤）`]}}
  if(g.r()<.55){const p=punc(),askM=g.r()<.4;
   const fig=grf({xm:p.tot*1.12,ym:p.D*1.15,xl:'時間（分）',yl:'道のり（m）',xt:[[p.tot,p.tot]],yt:[[p.D,p.D],[p.x,'？']],gd:[[p.x1,p.x],[p.x1+p.r,p.x],[p.tot,p.D]],ls:[[[0,0],[p.x1,p.x],[p.x1+p.r,p.x],[p.tot,p.D]]]});
   const head=`${nm}さんは 家から ${p.D}mはなれた 学校へ、自転車で 分速 ${p.a}mで 出発しました。とちゅうで 自転車が パンクし、${p.r}分 かけて 修理しましたが、そのあとは 分速 ${p.b}mで ゆっくり 進み、家を 出てから ${p.tot}分後に 学校に 着きました。グラフは そのようすです。`;
   const ex=[`修理の ${p.r}分を のぞくと、動いていたのは ${p.tot} − ${p.r} = ${p.tot-p.r}分。`,`もし ${p.tot-p.r}分 ずっと 分速${p.b}mなら ${p.b*(p.tot-p.r)}m。じっさいは ${p.D}mなので ${p.D-p.b*(p.tot-p.r)}m 多い。`,`自転車で 1分 走ると ${p.a} − ${p.b} = ${p.a-p.b}m 多く 進むので、自転車は ${p.D-p.b*(p.tot-p.r)} ÷ ${p.a-p.b} = ${p.x1}分`+(askM?'。':`。パンクしたのは ${p.a} × ${p.x1} = ${p.x}m の ところ`)];
   if(askM)return{q:head+'パンクしたのは、家を 出てから 何分後ですか。',...choose(g,`(${p.D} − ${p.b} × (${p.tot} − ${p.r})) ÷ (${p.a} − ${p.b})`,[`(${p.D} − ${p.b} × ${p.tot}) ÷ (${p.a} − ${p.b})`,`${p.D} ÷ (${p.a} + ${p.b})`,`(${p.D} − ${p.b} × (${p.tot} − ${p.r})) ÷ ${p.a}`]),ans:p.x1,unit:'分後',fig,showFig:1,hint:'ずっと ゆっくり 進んだと したら？（つるかめ算の 考え）',ex};
   return{q:head+'パンクしたのは、家から 何mの ところですか。',...choose(g,`(${p.D} − ${p.b} × (${p.tot} − ${p.r})) ÷ (${p.a} − ${p.b}) × ${p.a}`,[`(${p.D} − ${p.b} × ${p.tot}) ÷ (${p.a} − ${p.b}) × ${p.a}`,`(${p.D} − ${p.b} × (${p.tot} − ${p.r})) ÷ (${p.a} − ${p.b})`,`${p.D} ÷ (${p.a} + ${p.b}) × ${p.a}`]),ans:p.x,unit:'m',fig,showFig:1,hint:'ずっと ゆっくり 進んだと したら？（つるかめ算の 考え）',ex}}
  const o=tank(),wa=o.q*o.t1/o.hb;
  return{q:tankQ(o)+'おもりの 底面積は 何㎠ですか。',...choose(g,`${o.B} − ${o.q} × ${o.t1} ÷ ${o.hb}`,[`${o.q} × ${o.t1} ÷ ${o.hb}`,`${o.B} − ${o.q} × ${o.t1}`,`${o.B} − ${o.B} × ${o.hb} ÷ ${o.H}`]),ans:o.bb,unit:'㎠',fig:tankFig(o),showFig:1,hint:'まず、1分に 入れる 水の 量を、おもりより 上の 部分から 求めよう。',
   ex:[`おもりより 上：${o.dT}分で ${o.B} × ${o.H-o.hb} = ${o.B*(o.H-o.hb)}㎤ 入るので、毎分 ${o.B*(o.H-o.hb)} ÷ ${o.dT} = ${o.q}㎤。`,`はじめの ${o.t1}分で 入った ${o.q} × ${o.t1} = ${o.q*o.t1}㎤で 深さ ${o.hb}cm。水の 入る 部分の 底面積は ${o.q*o.t1} ÷ ${o.hb} = ${wa}㎠。`,`おもりの 底面積は ${o.B} − ${wa} = ${o.bb}（㎠）`]}}}
);
})();
