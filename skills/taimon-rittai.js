/* 単元：入試の大問（回転体・立体の切断・場合の数・数の性質・規則性）（担当：skills/taimon-rittai.js） tz6〜tz10
   大問の決まり：seed % parts が小問の番号、Math.floor(seed / parts) が「大問の設定」の番号。
   設定は h = mk(base*7+l) だけから作るので、同じ base の (1)(2)(3) は同じ設定になる。 */
(function(){'use strict';
/* ---------- このファイルだけで使う小道具 ---------- */
const R1=v=>Math.round(v*10)/10;
const F=v=>+fmt(v);
const gcd=(a,b)=>b?gcd(b,a%b):a;
const lcm=(a,b)=>a/gcd(a,b)*b;
const Q=(setup,part,sub)=>`${setup}<br><b>（${part+1}）</b> ${sub}`;
const pk=(g,opts,right)=>{const o=g.sh(opts);return{opts:o,a:o.indexOf(right)}};
const LN=(p,q,c='ln')=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="${c}"/>`;
const cnt=(lo,hi,f)=>{let n=0;for(let x=lo;x<=hi;x++)if(f(x))n++;return n};
const IRO=['赤','青','黄','緑','白'];
const KANA=['ア','イ','ウ','エ','オ','カ'];

/* ---------- 回転させる図形（軸アイの右がわ）：polys は [[x,y],...] の多角形、ext は点線 ---------- */
const rotF=(polys,labs,mw,mh,ext=[])=>{const s=Math.min(230/mw,190/mh,32),ax=200,by=R1(40+mh*s),X=x=>R1(ax+x*s),Y=y=>R1(by-y*s);
  let t=LN([ax,R1(Y(mh)-26)],[ax,R1(by+26)],'hg')+T(ax-10,R1(Y(mh)-12),'ア','','end')+T(ax-10,R1(by+24),'イ','','end');
  for(const p of polys)t+=`<polygon points="${p.map(([x,y])=>X(x)+','+Y(y)).join(' ')}" class="sh"/>`;
  for(const[a,b]of ext)t+=LN([X(a[0]),Y(a[1])],[X(b[0]),Y(b[1])],'tk');
  for(const[x,y,tx,an,dx,dy]of labs)t+=T(R1(X(x)+(dx||0)),R1(Y(y)+(dy||0)),tx,'',an||'middle');
  return svg(540,R1(by+44),t)};

/* ---------- 直方体（立方体）の見取図：ABCD が上、EFGH が下（A の真下が E）。H につながる辺は見えない ---------- */
const boxF=(X,Y,Z,cut,pts,labs)=>{const s=Math.min(250/(X+Z*.5),190/(Y+Z*.36)),ox=R1((540-(X+Z*.5)*s)/2),oy=R1(34+(Y+Z*.36)*s);
  const P=(x,y,z)=>[R1(ox+(x+z*.5)*s),R1(oy-(y+z*.36)*s)];
  const V={A:[0,Y,0],B:[X,Y,0],C:[X,Y,Z],D:[0,Y,Z],E:[0,0,0],F:[X,0,0],G:[X,0,Z],H:[0,0,Z]};
  const E=['AB','BC','CD','DA','EF','FG','GH','HE','AE','BF','CG','DH'];
  let t='';
  if(cut)t+=`<polygon points="${cut.map(p=>P(...p).join(',')).join(' ')}" class="s2"/>`;
  for(const e of E)t+=LN(P(...V[e[0]]),P(...V[e[1]]),e.includes('H')?'tk':'ln');
  const c=P(X/2,Y/2,Z/2),away=(p,d)=>{const vx=p[0]-c[0],vy=p[1]-c[1],L=Math.hypot(vx,vy)||1;return[R1(p[0]+vx/L*d),R1(p[1]+vy/L*d+6)]};
  for(const k in V){const p=P(...V[k]),q=k==='A'?[R1(p[0]-16),R1(p[1]+18)]:away(p,16);t+=T(q[0],q[1],k)}
  for(const[nm,p3,dx,dy]of pts){const p=P(...p3),q=dx===undefined?away(p,18):[R1(p[0]+dx),R1(p[1]+dy)];t+=`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" class="s2"/>`+T(q[0],q[1],nm)}
  for(const[p3,tx,an,dx,dy]of labs){const p=P(...p3);t+=T(R1(p[0]+(dx||0)),R1(p[1]+(dy||0)),tx,'',an||'middle')}
  return svg(540,R1(oy+42),t)};

/* ---------- 数字カード ---------- */
const cardsF=D=>{const w=58,gp=14,x0=R1((540-(D.length*w+(D.length-1)*gp))/2);let t='';
  D.forEach((d,i)=>{const x=x0+i*(w+gp);t+=`<rect x="${x}" y="10" width="${w}" height="74" rx="8" class="sh"/>`+T(x+w/2,58,d)});
  return svg(540,96,t)};
const perms=(arr,k)=>{const out=[];const rec=(cur,used)=>{if(cur.length===k){out.push(cur.slice());return}
  arr.forEach((d,i)=>{if(!used[i]){used[i]=1;cur.push(d);rec(cur,used);cur.pop();used[i]=0}})};rec([],[]);return out};

/* ---------- 道順（ご番の目）：右と上にだけ進む ---------- */
const paths=(x0,y0,x1,y1,ok)=>{let n=0;const rec=(x,y)=>{if(!ok(x,y))return;if(x===x1&&y===y1){n++;return}if(x<x1)rec(x+1,y);if(y<y1)rec(x,y+1)};
  if(x1<x0||y1<y0)return 0;rec(x0,y0);return n};
const gridF=(w,ht,P,X)=>{const s=Math.min(300/w,180/ht,60),x0=R1((540-w*s)/2),y0=R1(30+ht*s),Xp=x=>R1(x0+x*s),Yp=y=>R1(y0-y*s);let t='';
  for(let i=0;i<=w;i++)t+=LN([Xp(i),Yp(0)],[Xp(i),Yp(ht)]);
  for(let j=0;j<=ht;j++)t+=LN([Xp(0),Yp(j)],[Xp(w),Yp(j)]);
  t+=T(Xp(0)-16,Yp(0)+22,'A')+T(Xp(w)+16,Yp(ht)-8,'B');
  if(P)t+=`<circle cx="${Xp(P[0])}" cy="${Yp(P[1])}" r="7" class="s2"/>`+T(Xp(P[0])+14,Yp(P[1])-10,'P','','start');
  if(X)t+=`<circle cx="${Xp(X[0])}" cy="${Yp(X[1])}" r="11" class="sh"/>`+T(Xp(X[0]),Yp(X[1])+7,'×','q');
  return svg(540,R1(y0+36),t)};

/* ---------- ぬり分けの図 ---------- */
const LAY={
  row3:{n:3,adj:[[0,1],[1,2]]},
  row4:{n:4,adj:[[0,1],[1,2],[2,3]]},
  sq4:{n:4,adj:[[0,1],[0,2],[1,3],[2,3]]},
  cen5:{n:5,adj:[[0,1],[0,2],[0,3],[0,4],[1,2],[2,3],[3,4],[4,1]]},
  tri4:{n:4,adj:[[0,1],[0,2],[0,3]]},
  band5:{n:5,adj:[[0,1],[0,2],[0,3],[4,1],[4,2],[4,3],[1,2],[2,3]]}};
const colF=k=>{let t='';
  if(k==='row3'||k==='row4'){const n=LAY[k].n,w=80,x0=R1((540-n*w)/2);for(let i=0;i<n;i++)t+=`<rect x="${x0+i*w}" y="14" width="${w}" height="90" class="sh"/>`+T(x0+i*w+w/2,66,KANA[i]);return svg(540,118,t)}
  if(k==='tri4'){const A=[270,10],B=[130,230],C=[410,230],m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ab=m(A,B),bc=m(B,C),ca=m(C,A),pg=a=>`<polygon points="${a.map(p=>p.join(',')).join(' ')}" class="sh"/>`;
    t+=pg([A,ab,ca])+pg([ab,B,bc])+pg([ca,bc,C])+pg([ab,bc,ca]);const cen=a=>[R1((a[0][0]+a[1][0]+a[2][0])/3),R1((a[0][1]+a[1][1]+a[2][1])/3+7)];
    [[ab,bc,ca],[A,ab,ca],[ab,B,bc],[ca,bc,C]].forEach((a,i)=>{const c=cen(a);t+=T(c[0],c[1],KANA[i])});return svg(540,244,t)}
  if(k==='band5'){const x0=150,W=240;t+=`<rect x="${x0}" y="10" width="${W}" height="56" class="sh"/>`+T(x0+W/2,44,KANA[0]);
    for(let i=0;i<3;i++)t+=`<rect x="${x0+i*80}" y="66" width="80" height="70" class="sh"/>`+T(x0+i*80+40,107,KANA[i+1]);
    t+=`<rect x="${x0}" y="136" width="${W}" height="56" class="sh"/>`+T(x0+W/2,170,KANA[4]);return svg(540,204,t)}
  if(k==='sq4'){const w=90,x0=180,y0=10;[[0,0],[1,0],[0,1],[1,1]].forEach(([c,r],i)=>{t+=`<rect x="${x0+c*w}" y="${y0+r*w}" width="${w}" height="${w}" class="sh"/>`+T(x0+c*w+w/2,y0+r*w+w/2+7,KANA[i])});return svg(540,200,t)}
  const o=[170,10],S=200,i0=[230,70],I=80,O=[[o[0],o[1]],[o[0]+S,o[1]],[o[0]+S,o[1]+S],[o[0],o[1]+S]],In=[[i0[0],i0[1]],[i0[0]+I,i0[1]],[i0[0]+I,i0[1]+I],[i0[0],i0[1]+I]];
  for(let i=0;i<4;i++){const a=O[i],b=O[(i+1)%4],c=In[(i+1)%4],d=In[i];t+=`<polygon points="${[a,b,c,d].map(p=>p.join(',')).join(' ')}" class="sh"/>`;
    t+=T(R1((a[0]+b[0]+c[0]+d[0])/4),R1((a[1]+b[1]+c[1]+d[1])/4+7),KANA[i+1])}
  t+=`<rect x="${i0[0]}" y="${i0[1]}" width="${I}" height="${I}" class="sh"/>`+T(i0[0]+I/2,i0[1]+I/2+7,KANA[0]);
  return svg(540,222,t)};
/* すべてのぬり方（色の番号の配列）を作る */
const colorings=(lay,k)=>{const{n,adj}=LAY[lay],out=[],c=[];const rec=i=>{if(i===n){out.push(c.slice());return}
  for(let x=0;x<k;x++){c[i]=x;if(adj.every(([a,b])=>!(b===i&&a<i&&c[a]===x)&&!(a===i&&b<i&&c[b]===x)))rec(i+1)}};rec(0);return out};

/* ---------- 碁石の図 ---------- */
const GO={
  frame:{nm:'正方形のわくの形',f:n=>{const m=n+1,s=[];for(let x=0;x<m;x++)for(let y=0;y<m;y++)if(x===0||y===0||x===m-1||y===m-1)s.push([x,y]);return s}},
  cross:{nm:'十字の形',f:n=>{const s=[[0,0]];for(let i=1;i<=n;i++)s.push([i,0],[-i,0],[0,i],[0,-i]);return s}},
  Lsh:{nm:'Lの字の形',f:n=>{const s=[];for(let y=0;y<=n;y++)s.push([0,y]);for(let x=1;x<=n;x++)s.push([x,0]);return s}},
  rect:{nm:'長方形の形',f:n=>{const s=[];for(let x=0;x<n+1;x++)for(let y=0;y<n;y++)s.push([x,y]);return s}},
  tri:{nm:'三角形の形',f:n=>{const s=[];for(let r=0;r<=n;r++)for(let x=0;x<=r;x++)s.push([x,r]);return s}}};
const goF=type=>{let t='',x=40;const r=7,d=17;
  for(let n=1;n<=3;n++){const st=GO[type].f(n),xs=st.map(p=>p[0]),ys=st.map(p=>p[1]),mx=Math.min(...xs),my=Math.min(...ys),W=(Math.max(...xs)-mx)*d,H=(Math.max(...ys)-my)*d;
    for(const[a,b]of st)t+=`<circle cx="${R1(x+(a-mx)*d)}" cy="${R1(140-(b-my)*d)}" r="${r}" class="sh"/>`;
    t+=T(R1(x+W/2),168,n+'番目');x+=W+70;if(H>130)break}
  return svg(540,180,t)};

/* ---------- 数表 ---------- */
const tblF=(w,rows,cell)=>{const cw=Math.min(54,440/w),ch=30,x0=R1((540-(w+1)*cw)/2);let t='';
  for(let c=1;c<=w;c++)t+=T(R1(x0+(c+.5)*cw),22,c+'列');
  for(let r=1;r<=rows+1;r++){t+=T(R1(x0+cw*.5),22+r*ch,r<=rows?r+'行':'…');
    for(let c=1;c<=w;c++){if(r<=rows)t+=`<rect x="${R1(x0+c*cw)}" y="${4+r*ch}" width="${R1(cw)}" height="${ch}" class="s1"/>`+T(R1(x0+(c+.5)*cw),22+r*ch,cell(r,c));else t+=T(R1(x0+(c+.5)*cw),22+r*ch,'…')}}
  return svg(540,R1(16+(rows+2)*ch),t)};

SK.push(
/* ================= tz6 回転体 ================= */
{id:'tz6',u:'taimon',g:'J',short:'大問 回転体',name:'大問：回転体（円柱・円すい）',pre:['s2','s3'],motto:'軸からいちばん遠い所が半径、軸にそった長さが高さ',
 lib:['平面の図形を、ある直線（軸）のまわりに1回転させてできる立体を<b>回転体</b>といいます。長方形を回すと<b>円柱</b>、直角三角形を回すと<b>円すい</b>になります。軸からいちばんはなれた所までの長さが底面の<b>半径</b>、軸にそった長さが<b>高さ</b>です。',
  '円すいの体積は、同じ底面・同じ高さの円柱の<b>3分の1</b>です（底面積 × 高さ ÷ 3）。ななめの辺（母線）は高さではありません。',
  '円すいの側面を切り開くと<b>おうぎ形</b>になります。おうぎ形の弧の長さは底面の円周と同じなので、中心角 ＝ 360° × 底面の半径 ÷ 母線、側面積 ＝ 母線 × 底面の半径 × 3.14 です。',
  '大問では、(1)で求めた体積や面積を(2)(3)で使います。3.14 は最後にまとめてかけると計算が楽で、まちがいも減ります。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const pre='円周率は3.14とします。';
  if(l===1){const w=h.i(2,8);let hh=h.i(3,12);if(hh===w)hh++;
   const setup=`下の図の長方形を、直線アイを軸にして1回転させて立体を作ります。${pre}`;
   const fig=rotF([[[0,0],[w,0],[w,hh],[0,hh]]],[[w/2,0,w+'cm','middle',0,24],[w,hh/2,hh+'cm','start',8,6]],w,hh);
   const V=F(w*w*3.14*hh),C=F(w*2*3.14),Sd=F(w*2*3.14*hh),Sb=F(w*w*3.14),S=F((2*w*w+2*w*hh)*3.14);
   const o={fig,showFig:1};
   if(part===0)return{...o,q:Q(setup,0,'できる立体の体積は何㎤ですか。'),...choose(g,`${w} × ${w} × 3.14 × ${hh}`,[`${hh} × ${hh} × 3.14 × ${w}`,`${w} × 2 × 3.14 × ${hh}`,`${w} × ${hh} × 3.14`]),ans:V,unit:'㎤',hint:'回すとどんな立体になる？ 半径はどこ？',
    ex:[`長方形を回すと<b>円柱</b>ができます。軸からはなれた辺までの ${w}cm が<b>半径</b>、軸にそった ${hh}cm が<b>高さ</b>です。`,`体積 ＝ 底面積 × 高さ ＝ ${w} × ${w} × 3.14 × ${hh} ＝ ${V}㎤`,'半径と高さを逆にしないように。軸にそった辺が高さです。']};
   if(part===1)return{...o,q:Q(setup,1,'できる立体の側面（まわりの曲がった面）の面積は何㎠ですか。'),...choose(g,`${w} × 2 × 3.14 × ${hh}`,[`${w} × ${w} × 3.14 × ${hh}`,`${w} × 3.14 × ${hh}`,`${w} × ${w} × 3.14`]),ans:Sd,unit:'㎠',hint:'側面を切り開くと長方形。横の長さは何と同じ？',
    ex:['側面を切り開くと<b>長方形</b>になります。たては高さ、横は底面の<b>円周</b>と同じ長さです。',`底面の円周は ${w} × 2 × 3.14 ＝ ${C}cm`,`側面積 ＝ ${C} × ${hh} ＝ ${Sd}㎠`]};
   return{...o,q:Q(setup,2,'できる立体の表面積は何㎠ですか。'),...choose(g,`(${w} × ${w} × 2 + ${w} × 2 × ${hh}) × 3.14`,[`(${w} × ${w} + ${w} × 2 × ${hh}) × 3.14`,`(${w} × ${w} × 2 + ${w} × ${hh}) × 3.14`,`${w} × ${w} × 3.14 × ${hh}`]),ans:S,unit:'㎠',hint:'底面の円はいくつある？ 側面は(2)で求めたね。',
    ex:['表面積は、底面の円<b>2つ</b>と、(2)の側面の合計です。',`底面1つは ${w} × ${w} × 3.14 ＝ ${Sb}㎠ なので、2つで ${F(Sb*2)}㎠`,`${F(Sb*2)} + ${Sd} ＝ ${S}㎠（3.14 でまとめて (${w*w*2} + ${w*2*hh}) × 3.14 とすると楽です）`]}}
  if(l===2){const t=h.p([[3,4,5],[6,8,10],[9,12,15],[12,16,20],[15,20,25]]),sw=h.r()<.5,r=sw?t[1]:t[0],hh=sw?t[0]:t[1],L=t[2];
   const setup=`下の図の直角三角形を、直線アイを軸にして1回転させて立体を作ります。${pre}`;
   const fig=rotF([[[0,0],[r,0],[0,hh]]],[[r/2,0,r+'cm','middle',0,24],[0,hh/2,hh+'cm','end',-14,6],[r/2,hh/2,L+'cm','start',10,-4]],r,hh);
   const V=F(r*r*3.14*hh/3),ang=360*r/L,Sd=F(L*r*3.14),Sb=F(r*r*3.14),S=F((L*r+r*r)*3.14),o={fig,showFig:1};
   if(part===0)return{...o,q:Q(setup,0,'できる立体の体積は何㎤ですか。'),...choose(g,`${r} × ${r} × 3.14 × ${hh} ÷ 3`,[`${r} × ${r} × 3.14 × ${hh}`,`${r} × ${r} × 3.14 × ${L} ÷ 3`,`${hh} × ${hh} × 3.14 × ${r} ÷ 3`]),ans:V,unit:'㎤',hint:'できるのは円すい。円柱の何分の1？',
    ex:[`回すと<b>円すい</b>ができます。底面の半径は ${r}cm、高さは軸にそった ${hh}cm です。`,`円すいの体積 ＝ 底面積 × 高さ ÷ 3 ＝ ${r} × ${r} × 3.14 × ${hh} ÷ 3 ＝ ${V}㎤`,`ななめの ${L}cm は母線で、高さではありません。÷ 3 もわすれないように。`]};
   if(part===1)return{...o,q:Q(setup,1,'できる立体の側面を切り開くと、おうぎ形になります。このおうぎ形の中心角は何度ですか。'),...choose(g,`360 × ${r} ÷ ${L}`,[`360 × ${hh} ÷ ${L}`,`360 × ${L} ÷ ${r}`,`360 ÷ ${r}`]),ans:ang,unit:'度',hint:'おうぎ形の弧の長さは、底面の円周と同じ。',
    ex:[`おうぎ形の半径は母線の ${L}cm、弧の長さは底面の円周（${r} × 2 × 3.14）と同じです。`,`半径${L}cmの円の円周は ${L} × 2 × 3.14。弧はその ${r}/${L} なので、中心角も 360°の ${r}/${L} です。`,`360 × ${r} ÷ ${L} ＝ ${ang}°（中心角 ＝ 360 × 底面の半径 ÷ 母線）`]};
   return{...o,q:Q(setup,2,'できる立体の表面積は何㎠ですか。'),...choose(g,`(${L} × ${r} + ${r} × ${r}) × 3.14`,[`(${hh} × ${r} + ${r} × ${r}) × 3.14`,`${L} × ${r} × 3.14`,`(${L} × ${L} + ${r} × ${r}) × 3.14`]),ans:S,unit:'㎠',hint:'側面のおうぎ形は、半径 母線 の円の何分のいくつ？',
    ex:['表面積は 側面（おうぎ形）＋ 底面（円）です。',`側面は半径${L}cmの円の ${ang}/360 なので ${L} × ${L} × 3.14 × ${ang}/360 ＝ ${L} × ${r} × 3.14 ＝ ${Sd}㎠（側面積 ＝ 母線 × 底面の半径 × 3.14）`,`底面は ${r} × ${r} × 3.14 ＝ ${Sb}㎠ なので、合わせて ${S}㎠`]}}
  if(l===3){const t=h.p([[3,4,5],[4,3,5],[6,8,10],[8,6,10]]),w=t[0],h2=t[1],L=t[2],h1=h.i(2,8);
   const setup=`下の図のような、長方形と直角三角形を合わせた形を、直線アイを軸にして1回転させて立体を作ります。${pre}`;
   const fig=rotF([[[0,0],[w,0],[w,h1],[0,h1+h2]]],[[w/2,0,w+'cm','middle',0,24],[w,h1/2,h1+'cm','start',8,6],[0,h1+h2/2,h2+'cm','end',-14,6],[w/2,h1+h2/2,L+'cm','start',12,-4]],w,h1+h2,[[[0,h1],[w,h1]]]);
   const V1=F(w*w*3.14*h1),V2=F(w*w*3.14*h2/3),V=F(w*w*3.14*(h1*3+h2)/3),Sb=F(w*w*3.14),Ss=F(w*2*3.14*h1),Sc=F(L*w*3.14),S=F((w*w+w*2*h1+L*w)*3.14),o={fig,showFig:1};
   if(part===0)return{...o,q:Q(setup,0,'できる立体のうち、円柱の部分の体積は何㎤ですか。'),...choose(g,`${w} × ${w} × 3.14 × ${h1}`,[`${w} × ${w} × 3.14 × ${h1+h2}`,`${h1} × ${h1} × 3.14 × ${w}`,`${w} × 2 × 3.14 × ${h1}`]),ans:V1,unit:'㎤',hint:'長方形の部分を回すと円柱。半径と高さは？',
    ex:[`回すと、円柱（半径${w}cm・高さ${h1}cm）の上に、円すい（半径${w}cm・高さ${h2}cm）がのった形になります。`,`円柱の部分は ${w} × ${w} × 3.14 × ${h1} ＝ ${V1}㎤`]};
   if(part===1)return{...o,q:Q(setup,1,'できる立体全体の体積は何㎤ですか。'),...choose(g,`${w} × ${w} × 3.14 × ${h1} + ${w} × ${w} × 3.14 × ${h2} ÷ 3`,[`${w} × ${w} × 3.14 × ${h1} + ${w} × ${w} × 3.14 × ${h2}`,`${w} × ${w} × 3.14 × ${h1+h2}`,`${w} × ${w} × 3.14 × ${h1} + ${w} × ${w} × 3.14 × ${L} ÷ 3`]),ans:V,unit:'㎤',hint:'(1)の円柱に、上の円すいをたそう。円すいは ÷ 3。',
    ex:[`(1)の円柱 ${V1}㎤ に、上の円すいをたします。`,`円すいは ${w} × ${w} × 3.14 × ${h2} ÷ 3 ＝ ${V2}㎤（高さは軸にそった ${h2}cm。ななめの ${L}cm ではありません）`,`${V1} + ${V2} ＝ ${V}㎤`]};
   return{...o,q:Q(setup,2,'できる立体の表面積は何㎠ですか。'),...choose(g,`(${w} × ${w} + ${w} × 2 × ${h1} + ${L} × ${w}) × 3.14`,[`(${w} × ${w} × 2 + ${w} × 2 × ${h1} + ${L} × ${w}) × 3.14`,`(${w} × ${w} + ${w} × 2 × ${h1} + ${h2} × ${w}) × 3.14`,`(${w} × ${w} + ${w} × 2 × ${h1}) × 3.14`]),ans:S,unit:'㎠',hint:'表に出ている面は、下の円・円柱の側面・円すいの側面の3つ。',
    ex:['表に出ている面は「下の底面（円）」「円柱の側面」「円すいの側面」の3つです。円柱の上の円は円すいとくっついているので数えません。',`下の円 ${w} × ${w} × 3.14 ＝ ${Sb}㎠、円柱の側面 ${w} × 2 × 3.14 × ${h1} ＝ ${Ss}㎠、円すいの側面 ${L} × ${w} × 3.14 ＝ ${Sc}㎠（母線 × 半径 × 3.14）`,`合わせて (${w*w} + ${w*2*h1} + ${L*w}) × 3.14 ＝ ${S}㎠`]}}
  /* l===4：軸からはなれた長方形 → 穴のあいた円柱 */
  const d=h.i(1,4),w=h.i(2,5),hh=h.i(3,9),R=d+w;
  const setup=`下の図のように、軸アイから${d}cmはなれたところにある長方形を、直線アイを軸にして1回転させて立体を作ります。${pre}`;
  const fig=rotF([[[d,0],[R,0],[R,hh],[d,hh]]],[[d/2,hh/2,d+'cm','middle',0,-8],[d+w/2,0,w+'cm','middle',0,24],[R,hh/2,hh+'cm','start',8,6]],R,hh,[[[0,hh/2],[d,hh/2]]]);
  const V=F((R*R-d*d)*3.14*hh),Sr=F((R*R-d*d)*3.14),So=F(R*2*3.14*hh),Si=F(d*2*3.14*hh),S=F((2*(R*R-d*d)+2*R*hh+2*d*hh)*3.14),H2=F(S/2+2*w*hh),o={fig,showFig:1};
  if(part===0)return{...o,q:Q(setup,0,'できる立体の体積は何㎤ですか。'),...choose(g,`(${R} × ${R} − ${d} × ${d}) × 3.14 × ${hh}`,[`${w} × ${w} × 3.14 × ${hh}`,`${R} × ${R} × 3.14 × ${hh}`,`(${R} − ${d}) × 3.14 × ${hh}`]),ans:V,unit:'㎤',hint:'まん中に穴があいたつつの形。大きい円柱から穴をひこう。',
   ex:['まん中に<b>穴のあいた円柱</b>（つつの形）ができます。',`外の円柱は半径 ${d} + ${w} ＝ ${R}cm、穴は半径 ${d}cm。底面（ドーナツ形）は (${R} × ${R} − ${d} × ${d}) × 3.14 ＝ ${Sr}㎠`,`体積は ${Sr} × ${hh} ＝ ${V}㎤。半径${w}cmの円柱として計算しないように。`]};
  if(part===1)return{...o,q:Q(setup,1,'できる立体の表面積は何㎠ですか。'),...choose(g,`((${R} × ${R} − ${d} × ${d}) × 2 + ${R} × 2 × ${hh} + ${d} × 2 × ${hh}) × 3.14`,[`((${R} × ${R} − ${d} × ${d}) × 2 + ${R} × 2 × ${hh}) × 3.14`,`(${R} × ${R} × 2 + ${R} × 2 × ${hh} + ${d} × 2 × ${hh}) × 3.14`,`((${R} × ${R} − ${d} × ${d}) + ${R} × 2 × ${hh} + ${d} × 2 × ${hh}) × 3.14`]),ans:S,unit:'㎠',hint:'上と下のドーナツ形、外がわの側面、穴の内がわの側面。',
   ex:['表面は「上と下のドーナツ形2つ」「外がわの側面」「穴の内がわの側面」です。内がわをわすれやすいので注意。',`ドーナツ形2つ ${F(Sr*2)}㎠、外の側面 ${R} × 2 × 3.14 × ${hh} ＝ ${So}㎠、内の側面 ${d} × 2 × 3.14 × ${hh} ＝ ${Si}㎠`,`合わせて ${S}㎠`]};
  return{...o,q:Q(setup,2,'できた立体を、軸アイをふくむ平面で2つに切ります。切ってできた立体1つ分の表面積は何㎠ですか。'),...choose(g,`${fmt(S)} ÷ 2 + ${w} × ${hh} × 2`,[`${fmt(S)} ÷ 2`,`${fmt(S)} ÷ 2 + ${w} × ${hh}`,`${fmt(S)} ÷ 2 + ${R} × ${hh} × 2`]),ans:H2,unit:'㎠',hint:'半分にすると、切り口の面がふえるよ。切り口はどんな形？いくつ？',
   ex:[`もとの表面積(2)の半分 ${fmt(S)} ÷ 2 ＝ ${F(S/2)}㎠ に、<b>切り口</b>の面をたします。`,`軸をふくむ平面で切ると、切り口は もとの長方形（${w}cm × ${hh}cm）と同じ形が<b>2つ</b>できます（軸の両がわ）。`,`${F(S/2)} + ${w} × ${hh} × 2 ＝ ${H2}㎠`]}}},

/* ================= tz7 立体の切断 ================= */
{id:'tz7',u:'taimon',g:'J',short:'大問 切断',name:'大問：立体の切断（立方体・直方体）',pre:['s1','s5'],motto:'同じ面の上の2点は結ぶ、向かい合う面の切り口は平行',
 lib:['立方体を平面で切るときは、①同じ面の上にある2点は直線で結ぶ、②向かい合う面にできる切り口の線は<b>平行</b>、の2つのきまりで切り口をかきます。',
  '切り口の形は、三角形・四角形（長方形・台形など）・五角形・六角形になります。長さが等しい辺や、平行な辺があるかどうかで形の名前を決めます。',
  '頂点のまわりを切り取った立体は<b>三角すい</b>で、体積は 底面積 × 高さ ÷ 3。切り口がななめに広がるときは、辺をのばして大きな三角すいを作り、そこから小さい三角すいをひきます（<b>三角すい台</b>）。のばした長さは相似（ピラミッド形）で求めます。',
  '切ってできた2つの立体の体積をたすと、もとの立方体の体積になります。片方が分かれば、もう片方は ひき算 で求められます。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const cube=a=>`1辺${a}cmの立方体ABCD-EFGHがあります。`;
  if(l===1){let a,p;do{a=h.i(4,12);p=h.i(2,a)}while((a*a*p)%6);
   const corner=p===a,Pp=[0,a-p,0];
   const setup=cube(a)+(corner?'3つの頂点B、D、Eを通る平面で、この立方体を2つに切ります。':`辺AE上に、APが${p}cmとなる点Pをとります。3つの点B、D、Pを通る平面で、この立方体を2つに切ります。`);
   const fig=boxF(a,a,a,[[a,a,0],[0,a,a],Pp],corner?[]:[['P',Pp]],[[[a/2,0,0],a+'cm','middle',0,26]].concat(corner?[]:[[[0,a-p/2,0],p+'cm','end',-14,4]]));
   const v1=a*a*p/6,v2=a**3-v1,sh=corner?'正三角形':'二等辺三角形',o={fig,showFig:1};
   if(part===0)return{...o,q:Q(setup,0,'切り口はどんな形ですか。いちばんくわしい名前を選びましょう。'),pick:pk(g,['正三角形','二等辺三角形','直角三角形','長方形'],sh),
    ex:corner?['切り口の3つの辺 BD・DE・EB は、どれも立方体の<b>面の対角線</b>です。',`立方体の面はすべて同じ正方形なので、対角線の長さも同じ。3つの辺が等しいので<b>正三角形</b>です。`]
     :['切り口は三角形BDPです。三角形ABPと三角形ADPは、AB ＝ AD、APが共通、角Aが直角で<b>合同</b>です。',`だから BP ＝ DP となり、切り口は<b>二等辺三角形</b>です（BDの長さはBPとちがうので正三角形ではありません）。`]};
   if(part===1)return{...o,q:Q(setup,1,'頂点Aをふくむ方の立体の体積は何㎤ですか。'),...choose(g,`${a} × ${a} ÷ 2 × ${p} ÷ 3`,[`${a} × ${a} × ${p} ÷ 3`,`${a} × ${a} ÷ 2 × ${p}`,`${a} × ${a} × ${p}`]),ans:v1,unit:'㎤',hint:'Aのまわりを切り取った形は三角すい。底面と高さは？',
    ex:[`頂点Aをふくむ方は、三角形ABDを底面、A${corner?'E':'P'}（${p}cm）を高さとする<b>三角すい</b>です。`,`底面積は ${a} × ${a} ÷ 2 ＝ ${a*a/2}㎠`,`体積 ＝ ${a*a/2} × ${p} ÷ 3 ＝ ${v1}㎤（すいの体積は ÷ 3 をわすれずに）`]};
   return{...o,q:Q(setup,2,'もう一方の立体（頂点Aをふくまない方）の体積は何㎤ですか。'),...choose(g,`${a} × ${a} × ${a} − ${v1}`,[`${a} × ${a} × ${a} ÷ 2`,`${a} × ${a} × ${a} − ${v1} × 2`,`${a} × ${a} × ${a} + ${v1}`]),ans:v2,unit:'㎤',hint:'もとの立方体から、(2)の三角すいをひこう。',
    ex:['2つの立体を合わせると、もとの立方体です。',`立方体は ${a} × ${a} × ${a} ＝ ${a**3}㎤`,`${a**3} − ${v1}（(2)の三角すい）＝ ${v2}㎤`]}}
  if(l===2){let a,x,y;do{a=h.i(5,12);x=h.i(2,a-1);y=h.i(2,a-1)}while(x===y||((x+y)*a)%2);
   const Pp=[x,a,0],Qp=[x,a,a],Rp=[y,0,0],Sp=[y,0,a];
   const setup=cube(a)+`辺AB上にAPが${x}cm、辺DC上にDQが${x}cm、辺EF上にERが${y}cm、辺HG上にHSが${y}cmとなる点P、Q、R、Sをとり、4つの点P、Q、S、Rを通る平面で立方体を2つに切ります。`;
   const fig=boxF(a,a,a,[Pp,Qp,Sp,Rp],[['P',Pp,0,-12],['Q',Qp,0,-12],['R',Rp,0,24],['S',Sp,10,-10]],[[[x/2,a,0],x+'cm','middle',0,22],[[y/2,0,0],y+'cm','middle',0,-10],[[0,a/2,0],a+'cm','end',-16,4]]);
   const V=(x+y)*a/2*a,S=2*a*(x+y)+a*a,o={fig,showFig:1};
   if(part===0)return{...o,q:Q(setup,0,'切り口PQSRはどんな形ですか。いちばんくわしい名前を選びましょう。'),pick:pk(g,['長方形','正方形','台形','ひし形'],'長方形'),
    ex:[`PQ と RS は、どちらも辺AD と平行で、長さは ${a}cm です。`,`PQ は上の面、PR は前の面にあり、この2つの線は直角に交わります。だから切り口は<b>長方形</b>です。`,`PR は ななめなので ${a}cm より長く、正方形ではありません。`]};
   if(part===1)return{...o,q:Q(setup,1,'頂点Aをふくむ方の立体の体積は何㎤ですか。'),...choose(g,`(${x} + ${y}) × ${a} ÷ 2 × ${a}`,[`${x} × ${y} × ${a}`,`(${x} + ${y}) × ${a} × ${a}`,`${x} × ${a} × ${a}`]),ans:V,unit:'㎤',hint:'前から見ると台形。台形を底面にした四角柱だよ。',
    ex:[`頂点Aをふくむ方は、前の面の台形APRE（上底${x}cm・下底${y}cm・高さ${a}cm）を底面とする<b>四角柱</b>です。`,`底面積は (${x} + ${y}) × ${a} ÷ 2 ＝ ${(x+y)*a/2}㎠`,`体積は ${(x+y)*a/2} × ${a} ＝ ${V}㎤`]};
   return{...o,q:Q(setup,2,'頂点Aをふくむ方の立体の表面積のうち、切り口をのぞいた部分の面積は何㎠ですか。'),...choose(g,`${a} × ${x} + ${a} × ${y} + (${x} + ${y}) × ${a} ÷ 2 × 2 + ${a} × ${a}`,[`${a} × ${x} + ${a} × ${y} + (${x} + ${y}) × ${a} ÷ 2 × 2`,`${a} × ${x} + ${a} × ${y} + (${x} + ${y}) × ${a} ÷ 2 + ${a} × ${a}`,`${a} × ${a} × 6 ÷ 2`]),ans:S,unit:'㎠',hint:'上・下・前・後ろ・左の5つの面を1つずつ数えよう。',
    ex:[`切り口のほかに、上の長方形（${a} × ${x}）、下の長方形（${a} × ${y}）、前と後ろの台形2つ、左の正方形（${a} × ${a}）の<b>5つの面</b>があります。`,`${a*x} + ${a*y} + ${(x+y)*a/2} × 2 + ${a*a} ＝ ${S}㎠`,'左の面（正方形ADHE）をわすれやすいので注意します。']}}
  /* l=3：立方体、l=4：直方体。AP:AB ＝ AQ:AD の点P・Qと、F・Hを通る平面（三角すい台） */
  let X,Y,Z,p,q,OA;
  if(l===3){const C=[];for(let a=4;a<=12;a++)for(let pp=1;pp<a;pp++){const oa=a*pp/(a-pp);if(pp*3<a||oa%1||(a*a*(a+oa))%6||(pp*pp*oa)%6)continue;C.push([a,pp,oa])}
   [X,p,OA]=h.p(C);Y=Z=X;q=p}
  else{const C=[];for(const[k,m]of[[1,2],[1,3],[2,3],[1,4],[3,4]])for(let x=4;x<=12;x++)for(let z=4;z<=12;z++)for(let y=3;y<=12;y++){
     if(x===z&&x===y)continue;const pp=x*k/m,qq=z*k/m,oa=y*k/(m-k);if(pp%1||qq%1||oa%1)continue;if((x*z*(y+oa))%6||(pp*qq*oa)%6)continue;C.push([x,y,z,pp,qq,oa])}
   [X,Y,Z,p,q,OA]=h.p(C)}
  const OE=Y+OA,Vb=X*Z*OE/6,Vs=p*q*OA/6,V=Vb-Vs,W=X*Y*Z-V;
  const Pp=[p,Y,0],Qp=[0,Y,q];
  const setup=(l===3?cube(X):`たて（AD）${Z}cm、横（AB）${X}cm、高さ（AE）${Y}cmの直方体ABCD-EFGHがあります。`)+`辺AB上にAPが${p}cm、辺AD上にAQが${q}cmとなる点P、Qをとり、4つの点P、Q、H、Fを通る平面で${l===3?'立方体':'直方体'}を2つに切ります。`;
  const fig=boxF(X,Y,Z,[Pp,Qp,[0,0,Z],[X,0,0]],[['P',Pp,0,-12],['Q',Qp,0,-12]],[[[p/2,Y,0],p+'cm','middle',0,22],[[0,Y,q/2],q+'cm','end',-10,2],[[X/2,0,0],X+'cm','middle',0,26],[[0,Y/2,0],Y+'cm','end',-16,4]].concat(l===4?[[[X,0,Z/2],Z+'cm','start',12,16]]:[]));
  const o={fig,showFig:1};
  if(part===0)return{...o,q:Q(setup,0,'切り口PQHFはどんな形ですか。いちばんくわしい名前を選びましょう。'),pick:pk(g,['三角形','長方形','台形','五角形'],'台形'),
   ex:[`AP：AB ＝ ${p}：${X}、AQ：AD ＝ ${q}：${Z} で、${l===3?'AP ＝ AQ なので':'比が等しいので'} PQ は対角線BDと<b>平行</b>です。`,'BD と FH も平行なので、PQ と FH は平行。平行な辺が1組あり、長さがちがうので切り口は<b>台形</b>です。'],
   hint:'PQ と FH は平行かな？'};
  if(part===1)return{...o,q:Q(setup,1,'辺EAをAの方へのばした直線と、直線FP・直線HQは1つの点Oで交わります。OAの長さは何cmですか。'),...choose(g,`${Y} × ${p} ÷ (${X} − ${p})`,[`${Y} × ${p} ÷ ${X}`,`${Y} × (${X} − ${p}) ÷ ${p}`,`${Y} × ${X} ÷ ${p}`]),ans:OA,unit:'cm',hint:'三角形OAPと三角形OEFは相似（ピラミッド形）。',
   ex:[`前の面で、三角形OAP と 三角形OEF は相似（ピラミッド形）です。相似比は AP：EF ＝ ${p}：${X}。`,`だから OA：OE ＝ ${p}：${X}。OE − OA ＝ AE ＝ ${Y}cm で、これが比の ${X} − ${p} ＝ ${X-p} にあたります。`,`比の1は ${Y} ÷ ${X-p}、OA は ${Y} ÷ ${X-p} × ${p} ＝ ${OA}cm`]};
  if(l===3)return{...o,q:Q(setup,2,'頂点Aをふくむ方の立体の体積は何㎤ですか。'),...choose(g,`${X} × ${X} ÷ 2 × ${OE} ÷ 3 − ${p} × ${p} ÷ 2 × ${OA} ÷ 3`,[`${X} × ${X} ÷ 2 × ${X} ÷ 3`,`${X} × ${X} ÷ 2 × ${OE} ÷ 3`,`${X} × ${X} ÷ 2 × ${OE} − ${p} × ${p} ÷ 2 × ${OA}`]),ans:V,unit:'㎤',hint:'大きい三角すい O-EFH から、小さい三角すい O-APQ をひこう。',
   ex:[`頂点Aをふくむ方は、大きい三角すい O-EFH から 小さい三角すい O-APQ を取りのぞいた形（三角すい台）です。OE ＝ ${OA} + ${Y} ＝ ${OE}cm。`,`大きい三角すい ${X} × ${X} ÷ 2 × ${OE} ÷ 3 ＝ ${Vb}㎤、小さい三角すい ${p} × ${p} ÷ 2 × ${OA} ÷ 3 ＝ ${Vs}㎤`,`${Vb} − ${Vs} ＝ ${V}㎤`]};
  return{...o,q:Q(setup,2,'頂点Aをふくまない方の立体の体積は何㎤ですか。'),...choose(g,`${X} × ${Y} × ${Z} − (${X} × ${Z} ÷ 2 × ${OE} ÷ 3 − ${p} × ${q} ÷ 2 × ${OA} ÷ 3)`,[`${X} × ${Y} × ${Z} − ${X} × ${Z} ÷ 2 × ${OE} ÷ 3`,`${X} × ${Z} ÷ 2 × ${OE} ÷ 3 − ${p} × ${q} ÷ 2 × ${OA} ÷ 3`,`${X} × ${Y} × ${Z} ÷ 2`]),ans:W,unit:'㎤',hint:'まずAをふくむ方（三角すい台）を求めて、直方体からひこう。',
   ex:[`まず頂点Aをふくむ方（三角すい台）を求めます。OE ＝ ${OA} + ${Y} ＝ ${OE}cm。大きい三角すい O-EFH は ${X} × ${Z} ÷ 2 × ${OE} ÷ 3 ＝ ${Vb}㎤、小さい三角すい O-APQ は ${p} × ${q} ÷ 2 × ${OA} ÷ 3 ＝ ${Vs}㎤。`,`Aをふくむ方は ${Vb} − ${Vs} ＝ ${V}㎤`,`直方体 ${X} × ${Y} × ${Z} ＝ ${X*Y*Z}㎤ からひいて ${X*Y*Z} − ${V} ＝ ${W}㎤`]}}},

/* ================= tz8 場合の数 ================= */
{id:'tz8',u:'taimon',g:'J',short:'大問 場合数',name:'大問：場合の数（カード・道順・ぬり分け・硬貨）',pre:['t3','t4'],motto:'順に決めて、かけ算。重なり・0・同じ金額に注意',
 lib:['場合の数は「1つめを決める → 2つめを決める…」と順に考え、それぞれの通りの数を<b>かけ算</b>します。書き出して（樹形図）たしかめるのも大切です。',
  '数字カードに0があるときは、いちばん上の位に0を置けません。偶数・5の倍数などは<b>一の位</b>で、3の倍数は<b>数字の和</b>で場合分けします。',
  '道順は、交差点ごとに「そこまでの行き方」を書きこみ、左と下の数をたしていきます。通れない点は0にします。○を通る道順は（Aから○）×（○からB）です。',
  'ぬり分けは、となり合う所が多い所から色を決めます。硬貨の問題は「同じ金額が2回できないか」に注意します（10円玉5枚 ＝ 50円玉1枚）。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const fam=h.p(['card','card','path','path','color','coin']);
  if(fam==='card'){const n=l===1?4:l===4?6:5;let D,cond,list3;
   const C3=l===1?['even']:l===2?['even','odd','five']:l===3?['three','four','even']:['three','four','kth'];
   do{D=[0,...h.sh([1,2,3,4,5,6,7,8,9]).slice(0,n-1)].sort((a,b)=>a-b);cond=h.p(C3);list3=perms(D,3).filter(x=>x[0]!==0)}
   while(cond==='three'&&!list3.some(x=>(x[0]+x[1]+x[2])%3===0)||cond==='four'&&!list3.some(x=>(x[1]*10+x[2])%4===0)||cond==='odd'&&!D.some(d=>d%2));
   const two=perms(D,2).filter(x=>x[0]!==0).length,thr=list3.length,num=x=>+x.join('');
   const setup=`${D.join('、')} の${n}まいの数字カードがあります。このうち何まいかをならべて整数を作ります（同じカードは1回しか使えません）。`;
   const o={fig:cardsF(D),showFig:1};
   if(part===0)return{...o,q:Q(setup,0,'2けたの整数は、何こ作れますか。'),...choose(g,`${n-1} × ${n-1}`,[`${n} × ${n-1}`,`${n-1} × ${n-2}`,`${n} × ${n}`]),ans:two,unit:'こ',hint:'十の位に 0 は置けるかな？',
    ex:[`十の位には 0 を置けないので、0以外の${n-1}通り。`,`一の位には、十の位で使ったカード以外の${n-1}まい（0もふくむ）から選べるので${n-1}通り。`,`${n-1} × ${n-1} ＝ ${two}こ`]};
   if(part===1)return{...o,q:Q(setup,1,'3けたの整数は、何こ作れますか。'),...choose(g,`${n-1} × ${n-1} × ${n-2}`,[`${n} × ${n-1} × ${n-2}`,`${n-1} × ${n-2} × ${n-3}`,`${n-1} × ${n-1} × ${n-1}`]),ans:thr,unit:'こ',hint:'(1)と同じように、百の位から順に決めよう。',
    ex:[`百の位は 0 以外の${n-1}通り、十の位は残りの${n-1}通り（0もよい）、一の位はさらに残りの${n-2}通り。`,`${n-1} × ${n-1} × ${n-2} ＝ ${thr}こ`]};
   if(cond==='kth'){const s=list3.map(num).sort((a,b)=>a-b),k=h.i(Math.floor(thr*.3),Math.floor(thr*.7)),v=s[k-1],hd=Math.floor(v/100),per=(n-1)*(n-2),before=s.filter(x=>x<hd*100).length;
    return{...o,q:Q(setup,2,`3けたの整数を小さい順にならべたとき、${k}番目の数は何ですか。`),ans:v,unit:'',hint:'百の位が同じ数は、何こずつある？',
     ex:[`百の位を1つ決めると、十の位・一の位のならべ方は ${n-1} × ${n-2} ＝ ${per}こずつあります。`,`百の位が${hd}より小さい数は${before}こなので、${k}番目は「百の位が${hd}の数」の中で ${k-before}番目です。`,`百の位が${hd}の数を小さい順に数えると、${k-before}番目は ${v} です。`]}}
   const nm={even:'偶数',odd:'奇数',five:'5の倍数',three:'3の倍数',four:'4の倍数'}[cond];
   const f={even:x=>x[2]%2===0,odd:x=>x[2]%2===1,five:x=>x[2]%5===0,three:x=>(x[0]+x[1]+x[2])%3===0,four:x=>(x[1]*10+x[2])%4===0}[cond];
   const ok=list3.filter(f),ans=ok.length;let ex;
   if(cond==='three'){const grp={};for(const x of ok){const k=[...x].sort((a,b)=>a-b).join('・');grp[k]=(grp[k]||0)+1}
    ex=['3の倍数は、<b>各位の数字の和が3の倍数</b>になる数です。和が3の倍数になる3まいの組を探します。',Object.keys(grp).map(k=>`{${k}}→${grp[k]}こ`).join('、'),`0 をふくむ組は、0 が百の位に来られないので 4こ、ふくまない組は 6こ です。合わせて ${ans}こ`]}
   else if(cond==='four'){const grp={};for(const x of ok){const k=''+x[1]+x[2];grp[k]=(grp[k]||0)+1}
    ex=['4の倍数は、<b>下2けたが4の倍数</b>になる数です。下2けたの組を探します。',Object.keys(grp).map(k=>`下2けた${k}→${grp[k]}こ`).join('、'),`合わせて ${ans}こ（下2けたに 0 があるときは、百の位に使えるカードの数が変わるので注意）`]}
   else{const grp={};for(const x of ok)grp[x[2]]=(grp[x[2]]||0)+1;
    ex=[`${nm}かどうかは<b>一の位</b>で決まります。一の位で場合分けします。`,Object.keys(grp).map(k=>`一の位が${k}→${grp[k]}こ`).join('、'),`一の位が0のときは百の位に${n-1}通り、0以外のときは百の位に0を使えないので${n-2}通りになります。合わせて ${ans}こ`]}
   return{...o,q:Q(setup,2,`3けたの${nm}は、何こ作れますか。`),ans,unit:'こ',hint:cond==='three'?'各位の数字の和が3の倍数になる組を探そう。':'一の位で場合分けしよう。0 があるときに注意。',ex}}
  if(fam==='path'){const[w,ht]=h.p(l===1?[[3,3],[4,2],[4,3],[3,2]]:l===2?[[4,3],[4,4],[5,3]]:l===3?[[5,4],[5,3],[6,3],[4,4]]:[[6,4],[5,5],[6,5]]);
   let Pp,Xp,c1,c2,c3,need;
   for(let t=0;t<200;t++){Pp=[h.i(1,w-1),h.i(1,ht-1)];Xp=[h.i(1,w-1),h.i(0,ht)];if(Xp[0]===Pp[0]&&Xp[1]===Pp[1])continue;
    c1=paths(0,0,Pp[0],Pp[1],()=>1);c2=paths(0,0,w,ht,()=>1);const nx=(x,y)=>!(x===Xp[0]&&y===Xp[1]);
    need=l>=3;c3=need?paths(0,0,Pp[0],Pp[1],nx)*paths(Pp[0],Pp[1],w,ht,nx):paths(0,0,w,ht,nx);
    const thr=need?paths(0,0,Pp[0],Pp[1],()=>1)*paths(Pp[0],Pp[1],w,ht,()=>1):c2;
    const nice=need?paths(0,0,Pp[0],Pp[1],nx)>=2&&paths(Pp[0],Pp[1],w,ht,nx)>=2:paths(0,0,Xp[0],Xp[1],()=>1)*paths(Xp[0],Xp[1],w,ht,()=>1)>=3;if(c3>0&&c3<thr&&nice)break}
   const setup=`下の図のような ご番の目の道があります。AからBまで、右か上にだけ進んで、遠回りしないで行きます。×の交差点は工事中で通れません（(1)(2)では×を気にしなくてよい）。`;
   const o={fig:gridF(w,ht,Pp,Xp),showFig:1};
   const ax=paths(0,0,Xp[0],Xp[1],()=>1),xb=paths(Xp[0],Xp[1],w,ht,()=>1);
   if(part===0)return{...o,q:Q(setup,0,'AからPまでの行き方は何通りですか。'),ans:c1,unit:'通り',hint:'交差点ごとに、そこまでの行き方の数を書きこもう。',
    ex:['交差点ごとに「そこまでの行き方の数」を書きこみます。左から来る数と下から来る数をたします。',`Aから右へ${Pp[0]}区画、上へ${Pp[1]}区画進むと Pです。書きこんでいくと、Pは <b>${c1}通り</b>。`]};
   if(part===1)return{...o,q:Q(setup,1,'AからBまでの行き方は何通りですか。'),ans:c2,unit:'通り',hint:'(1)と同じように、Bまで数を書きこもう。',
    ex:['(1)と同じように、Bまで すべての交差点に行き方の数を書きこみます（右と上だけ、遠回りしない）。',`Bは右へ${w}区画・上へ${ht}区画。書きこんでいくと <b>${c2}通り</b> です。`,'いちばん下の行と、いちばん左の列は、どこも1通りです。']};
   if(!need)return{...o,q:Q(setup,2,'×の交差点を通らずに、AからBまで行く行き方は何通りですか。'),...choose(g,`${c2} − ${ax} × ${xb}`,[`${c2} − ${ax}`,`${c2} − ${ax} − ${xb}`,`${ax} × ${xb}`]),ans:c3,unit:'通り',hint:'(2)の全部から、×を通る道順をひこう。',
    ex:[`×を<b>通る</b>道順は、（Aから×）×（×からB）＝ ${ax} × ${xb} ＝ ${ax*xb}通り。`,`(2)の全部から ひいて ${c2} − ${ax*xb} ＝ ${c3}通り`,'交差点に数を書きこむ方法でも、×の所を0にして計算すると同じ答えになります。']};
   const nx=(x,y)=>!(x===Xp[0]&&y===Xp[1]),a1=paths(0,0,Pp[0],Pp[1],nx),a2=paths(Pp[0],Pp[1],w,ht,nx);
   return{...o,q:Q(setup,2,'Pを必ず通り、×の交差点は通らないで、AからBまで行く行き方は何通りですか。'),...choose(g,`${a1} × ${a2}`,[`${a1} + ${a2}`,`${c1} × ${paths(Pp[0],Pp[1],w,ht,()=>1)}`,`${c2} − ${a1} × ${a2}`]),ans:c3,unit:'通り',hint:'AからP、PからB に分けて、それぞれ×をさけた数を出そう。',
    ex:['Pを通る道順は（AからP）×（PからB）です。それぞれ×の交差点を0にして数を書きこみます。',`×をさけて AからP は ${a1}通り、PからB は ${a2}通り。`,`${a1} × ${a2} ＝ ${c3}通り`]}}
  if(fam==='color'){const[lay,k]=h.p(l===1?[['row3',3],['row4',3],['row3',4],['tri4',3]]:l===2?[['row4',4],['sq4',3],['tri4',4],['band5',3]]:l===3?[['sq4',4],['cen5',4],['band5',4],['tri4',4]]:[['cen5',4],['cen5',5],['band5',4],['sq4',5]]);
   const nR=LAY[lay].n,mU=Math.min(k,nR),all=colorings(lay,k),c1=all.filter(c=>c[0]===0).length,c2=all.length,c3=all.filter(c=>new Set(c).size===mU).length;
   const nIro=IRO.slice(0,k).join('・');
   const setup=`下の図の${LAY[lay].n}つの部分を、${nIro}の${k}色のうちの何色かを使ってぬり分けます。となり合う部分は、ちがう色でぬります（同じ色を何回使ってもよい）。`;
   const o={fig:colF(lay),showFig:1};
   if(part===0){const nb=LAY[lay].adj.filter(([a,b])=>a===0||b===0).length;
    return{...o,q:Q(setup,0,'アを赤でぬるとき、ぬり方は何通りですか。'),ans:c1,unit:'通り',hint:'アのとなりは何色の中から選べる？ 順に決めていこう。',
     ex:[`アを赤にすると、アととなり合う${nb}つの部分は赤以外の${k-1}色から選びます。`,lay==='tri4'?`イ・ウ・エはアとだけとなり合い、おたがいはとなり合わないので、それぞれ赤以外の${k-1}色から選べます。${k-1} × ${k-1} × ${k-1} ＝ ${c1}通り。`:lay==='band5'?`イ・ウ・エはアのとなりなので赤以外。ウはイとエのとなり、オはイ・ウ・エのとなりです。ウ→イ→エ→オ の順に決めて数えると ${c1}通り。`:lay==='cen5'?`まわりの4つ（イ・ウ・エ・オ）は、赤以外の${k-1}色で、となりどうしがちがう色になるようにぬります。順に書き出して数えると ${c1}通り。`:lay==='sq4'?`イとウはどちらもアのとなり、エはイとウのとなりです。イとウが同じ色か、ちがう色かで場合分けして数えると ${c1}通り。`:`となりの部分は、すぐ左の色以外の${k-1}色から選べるので、${Array(LAY[lay].n-1).fill(k-1).join(' × ')} ＝ ${c1}通り。`]}}
   if(part===1)return{...o,q:Q(setup,1,'ぬり方は全部で何通りですか。'),...choose(g,`${c1} × ${k}`,[`${c1} + ${k}`,`${c1} × ${k-1}`,`${k} × ${k} × ${k}`]),ans:c2,unit:'通り',hint:'(1)はアが赤のとき。アの色は何通りある？',
    ex:[`(1)はアが赤のときです。アの色は${nIro}の${k}通りあり、どの色でも同じ数だけぬり方があります。`,`${c1} × ${k} ＝ ${c2}通り`]};
   if(mU<k)return{...o,q:Q(setup,2,`${nR}つの部分を、すべてちがう色でぬるぬり方は何通りですか。`),...choose(g,[...Array(nR)].map((_,i)=>k-i).join(' × '),[[...Array(nR)].map(()=>k).join(' × '),`${c1} × ${k}`,[...Array(nR)].map((_,i)=>nR-i).join(' × ')]),ans:c3,unit:'通り',hint:'アから順に、まだ使っていない色を選んでいこう。',
    ex:['すべてちがう色なら、となり合う所が同じ色になることはありません。',`アは${k}通り、イはアで使った色以外の${k-1}通り、…と順に1つずつへっていきます。`,`${[...Array(nR)].map((_,i)=>k-i).join(' × ')} ＝ ${c3}通り`]};
   return{...o,q:Q(setup,2,`${k}色すべてを使うぬり方は何通りですか。`),ans:c3,unit:'通り',hint:`(2)の全部から、${k-1}色以下でぬったものをひこう。`,
    ex:[`(2)の${c2}通りの中には、${k}色のうち使わない色があるぬり方もふくまれています。`,`使う色が${k-1}色以下になるぬり方は ${c2-c3}通り（使わない色を決めて数えます）。`,`${c2} − ${c2-c3} ＝ ${c3}通り`]}}
  /* coin */
  let a,b,c,cand;const ways=X=>{let n=0;for(let i=0;i<=a;i++)for(let j=0;j<=b;j++)for(let k=0;k<=c;k++)if(10*i+50*j+100*k===X)n++;return n};
  do{a=l===1?h.i(2,4):l===2?h.i(3,6):h.i(4,9);b=l===1?h.i(1,2):h.i(2,3);c=l<=2?h.i(1,2):h.i(1,3);
   cand=[];for(let X=50;X<=10*a+50*b+100*c;X+=10)if(ways(X)>=2)cand.push(X)}while(!cand.length);
  const am2=new Set(),am3=new Set();for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){am2.add(10*i+50*j);for(let k=0;k<=c;k++)am3.add(10*i+50*j+100*k)}
  am2.delete(0);am3.delete(0);
  const X=h.p(cand),w1=ways(X);
  const setup=`10円玉が${a}まい、50円玉が${b}まい、100円玉が${c}まいあります。`;
  const miss=(set,top)=>{const m=[];for(let x=10;x<=top;x+=10)if(!set.has(x))m.push(x+'円');return m};
  const mtxt=m=>m.length?m.slice(0,6).join('、')+(m.length>6?' など':''):'ありません';
  if(part===0){const L=[];for(let k=c;k>=0;k--)for(let j=b;j>=0;j--){const i=(X-50*j-100*k)/10;if(i>=0&&i<=a&&i%1===0)L.push(`100円玉${k}まい・50円玉${j}まい・10円玉${i}まい`)}
   return{q:Q(setup,0,`この中から何まいかを使って、ちょうど${X}円をはらいます。はらい方は何通りですか（使わない種類の硬貨があってもよい）。`),ans:w1,unit:'通り',hint:'大きい硬貨の枚数から順に決めて、表にして書き出そう。',
    ex:['大きい硬貨（100円玉）の枚数から順に決めて、のこりを50円玉、10円玉で作れるか調べます。',L.join('／'),`全部で ${w1}通り`]}}
  if(part===1){const top=10*a+50*b,m=miss(am2,top);
   return{q:Q(setup,1,'10円玉と50円玉だけを使ってはらえる金額は、何通りありますか（0円はのぞく）。'),ans:am2.size,unit:'通り',hint:a>=5?'10円玉5まいで50円が作れる。同じ金額を2回数えないように。':'10円玉の使い方と50円玉の使い方をかけ算。0円をのぞく。',
    ex:a>=4?[`10円玉が${a}まいあるので、10円・20円・30円・40円も作れ、50円玉と組み合わせると10円から${top}円まで<b>10円ごとにすべて</b>作れます。`,`${top} ÷ 10 ＝ ${am2.size}通り`,a>=5?'10円玉5まいと50円玉1まいは同じ金額。かけ算で数えると同じ金額を2回数えてしまうので注意。':'10円玉4まいでは50円は作れないので、かけ算で数えても同じ答えになります。']
     :[`10円玉${a}まいでは50円を作れないので、同じ金額は2回できません。`,`10円玉は0〜${a}まいの${a+1}通り、50円玉は0〜${b}まいの${b+1}通り。${a+1} × ${b+1} ＝ ${(a+1)*(b+1)}通り`,`0円（どちらも0まい）をのぞいて ${am2.size}通り。作れない金額は ${mtxt(m)}`]}}
  const top=10*a+50*b+100*c,m=miss(am3,top),dup=[b>=2?'50円玉2まいと100円玉1まい':'',a>=5?'10円玉5まいと50円玉1まい':''].filter(Boolean);
  return{q:Q(setup,2,'3種類の硬貨を使ってはらえる金額は、何通りありますか（使わない種類があってもよい。0円はのぞく）。'),ans:am3.size,unit:'通り',hint:b>=2?'50円玉2まい＝100円玉1まい。作れる金額を小さい順に調べよう。':'作れる金額を小さい順に調べよう。',
   ex:dup.length?[`${dup.join('、')}のように、<b>同じ金額</b>ができる組み合わせがあるので、かけ算だけでは数えられません。`,`全部使うと ${top}円。10円から${top}円まで10円ごとに調べると、作れない金額は ${mtxt(m)}。`,`${top} ÷ 10${m.length?` − ${m.length}`:''} ＝ ${am3.size}通り`]
    :[`10円玉は${a}まい、50円玉は1まいなので、同じ金額ができる組み合わせはありません。`,`使い方は (${a} + 1) × (${b} + 1) × (${c} + 1) ＝ ${(a+1)*(b+1)*(c+1)}通り。0円をのぞいて ${am3.size}通り`]}}},

/* ================= tz9 数の性質 ================= */
{id:'tz9',u:'taimon',g:'J',short:'大問 数性質',name:'大問：数の性質（倍数・あまり・歯車）',pre:['n3','n4'],motto:'あまりがそろえば 公倍数 ＋ あまり、不足がそろえば 公倍数 − 不足',
 lib:['1からNまでに ○の倍数 は N ÷ ○ の商の数だけあります。○でも△でもわりきれる数は、○と△の<b>最小公倍数</b>の倍数です。',
  '「どちらでもわりきれない数」は、全体から「○か△でわりきれる数」をひきます。○の倍数と△の倍数をたすと、両方の倍数（公倍数）を2回数えてしまうので、1回ひきます（ベン図で考えます）。',
  '○でわっても△でわっても r あまる数は（○と△の公倍数）＋ r。○でわると○−d、△でわると△−d あまる数（どちらも d だけ足りない）は（公倍数）− d です。',
  'かみ合った歯車は、動いた<b>歯の数</b>が同じです。両方がはじめの位置にもどるのは、動いた歯の数が両方の歯の数の公倍数になったときです。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const fam=h.p(l===1?['mult','gear']:l===2?['mult','rem','gear']:l===3?['rem','short','gear3','mult']:['short','rem3','gear3','mult']);
  if(fam==='mult'){let a,b;do{a=h.i(2,9);b=h.i(2,12)}while(a===b||b%a===0||a%b===0);
   const lo=l<=2?1:h.p([50,100,200]),N=l===1?h.i(5,20)*10:l===2?h.i(15,40)*10:lo+h.i(20,60)*10-1,L=lcm(a,b);
   const A=cnt(lo,N,x=>x%a===0),B=cnt(lo,N,x=>x%b===0),AB=cnt(lo,N,x=>x%L===0),tot=N-lo+1;
   const rg=lo===1?`1から${N}まで`:`${lo}から${N}まで`,setup=`${rg}の整数について考えます。`;
   const cntEx=(m)=>lo===1?`${N} ÷ ${m} ＝ ${Math.floor(N/m)}あまり${N%m} なので ${Math.floor(N/m)}こ`:`1から${N}までに ${Math.floor(N/m)}こ、1から${lo-1}までに ${Math.floor((lo-1)/m)}こ なので ${Math.floor(N/m)} − ${Math.floor((lo-1)/m)} ＝ ${Math.floor(N/m)-Math.floor((lo-1)/m)}こ`;
   if(part===0)return{q:Q(setup,0,`${a}の倍数は何こありますか。`),ans:A,unit:'こ',hint:`${N} ÷ ${a} の商を考えよう。`,ex:[`${a}の倍数は ${a}、${a*2}、${a*3}、… と ${a} おきにあります。`,cntEx(a)]};
   if(part===1)return{q:Q(setup,1,`${a}でも${b}でもわりきれる数は何こありますか。`),ans:AB,unit:'こ',hint:`${a}と${b}の最小公倍数の倍数だよ。`,ex:[`${a}でも${b}でもわりきれる数は、${a}と${b}の<b>最小公倍数 ${L}</b> の倍数です。`,cntEx(L),L!==a*b?`${a} × ${b} ＝ ${a*b} の倍数で数えると、数えもれが出ます。かならず最小公倍数 ${L} を使います。`:`${a}と${b}は1以外に共通の約数がないので、最小公倍数は ${a} × ${b} ＝ ${L} です。`]};
   if(l===1||l===2||h.r()<.5)return{q:Q(setup,2,`${a}でも${b}でもわりきれない数は何こありますか。`),...choose(g,`${tot} − (${A} + ${B} − ${AB})`,[`${tot} − (${A} + ${B})`,`${tot} − ${A} − ${B} − ${AB}`,`${tot} − ${AB}`]),ans:tot-(A+B-AB),unit:'こ',hint:'全体から「どちらかでわりきれる数」をひこう。',
    ex:[`${a}の倍数は${A}こ、${b}の倍数は${B}こ。両方の倍数（${L}の倍数）${AB}こは2回数えているので、「${a}か${b}でわりきれる数」は ${A} + ${B} − ${AB} ＝ ${A+B-AB}こ。`,`全部で${tot}こなので、${tot} − ${A+B-AB} ＝ ${tot-(A+B-AB)}こ`,'ベン図をかくと、重なりの部分がよく分かります。']};
   return{q:Q(setup,2,`${a}でわりきれるが、${b}ではわりきれない数は何こありますか。`),...choose(g,`${A} − ${AB}`,[`${A} − ${B}`,`${A} + ${B} − ${AB}`,`${tot} − ${B}`]),ans:A-AB,unit:'こ',hint:`${a}の倍数から、${b}でもわりきれるもの（公倍数）をのぞこう。`,
    ex:[`${a}の倍数${A}このうち、${b}でもわりきれるもの（${L}の倍数）${AB}こをのぞきます。`,`${A} − ${AB} ＝ ${A-AB}こ`]}}
  if(fam==='rem'||fam==='rem3'||fam==='short'){
   let ds,r,L;do{ds=fam==='rem3'?[h.i(3,8),h.i(4,9),h.i(5,12)]:[h.i(3,9),h.i(4,12)];L=ds.reduce(lcm);r=h.i(1,Math.min(...ds)-1)}while(new Set(ds).size<ds.length||ds.some(x=>ds.some(y=>x!==y&&y%x===0))||L>(fam==='rem3'?400:150)||L<12);
   const sh=fam==='short',lo=100,hi=999;
   const okN=x=>sh?ds.every(d=>x%d===d-r):ds.every(d=>x%d===r);
   const setup=sh?`${ds.map(d=>`${d}でわると${d-r}あまり`).join('、')}ます。このような整数について考えます。`:`${ds.join('でわっても')}でわっても${r}あまる整数について考えます。`;
   const first=(()=>{for(let x=1;;x++)if(okN(x))return x})();
   const f3=(()=>{for(let x=lo;;x++)if(okN(x))return x})(),n3=cnt(lo,hi,okN);
   if(part===0){if(sh)return{q:Q(setup,0,'このような整数のうち、いちばん小さい数は何ですか。'),...choose(g,`${L} − ${r}`,[`${L} + ${r}`,`${ds.reduce((x,y)=>x*y)} − ${r}`,`${L} + ${ds.map(d=>d-r).join(' + ')}`]),ans:first,unit:'',hint:`あと${r}あれば、どれでもわりきれるね。`,
     ex:[`どの数でわっても、あと<b>${r}</b>あればわりきれます（${ds.map(d=>`${d} − ${d-r} ＝ ${r}`).join('、')}）。`,`だから この数に${r}をたすと、${ds.join('と')}の公倍数になります。最小公倍数は${L}。`,`いちばん小さい数は ${L} − ${r} ＝ ${first}`]};
    return{q:Q(setup,0,`${ds.join('でも')}でもわりきれる整数のうち、いちばん小さい数は何ですか。`),ans:L,unit:'',hint:'最小公倍数を求めよう。',
     ex:[`${ds.join('でも')}でもわりきれる数は、${ds.join('と')}の<b>公倍数</b>です。いちばん小さいのは最小公倍数。`,ds.length===3?`${ds[0]}と${ds[1]}の最小公倍数は ${lcm(ds[0],ds[1])}、${lcm(ds[0],ds[1])}と${ds[2]}の最小公倍数は ${L}`:`${ds[1]}の倍数（${ds[1]}、${ds[1]*2}、${ds[1]*3}、…）の中で、${ds[0]}でわりきれる最初の数を探すと ${L}`]}}
   if(part===1)return{q:Q(setup,1,'このような整数のうち、3けたでいちばん小さい数は何ですか。'),...choose(g,`${L} × ${(f3+(sh?r:-r))/L} ${sh?'−':'+'} ${r}`,[`${L} × ${(f3+(sh?r:-r))/L}`,`${L} × ${(f3+(sh?r:-r))/L-1} ${sh?'−':'+'} ${r}`,`${lo} ${sh?'−':'+'} ${r}`]),ans:f3,unit:'',hint:sh?`(1)に${L}ずつたしていこう。`:`${L}の倍数に${r}をたした数だよ。`,
    ex:[sh?`このような数は、(1)の${first}から <b>${L}ごと</b>にあらわれます（${L}の倍数 − ${r}）。`:`このような数は、${ds.join('と')}の最小公倍数${L}の倍数に${r}をたした数です（${r}、${L+r}、${L*2+r}、…）。`,`100以上でいちばん小さいのは ${L} × ${(f3+(sh?r:-r))/L} ${sh?'−':'+'} ${r} ＝ ${f3}`]};
   const last=(()=>{for(let x=hi;;x--)if(okN(x))return x})();
   return{q:Q(setup,2,'このような整数のうち、3けたの数は全部で何こありますか。'),...choose(g,`(${last} − ${f3}) ÷ ${L} + 1`,[`(${last} − ${f3}) ÷ ${L}`,`${hi} ÷ ${L}`,`(${last} − ${f3}) ÷ ${L} − 1`]),ans:n3,unit:'こ',hint:'いちばん大きい3けたの数も求めて、植木算で数えよう。',
    ex:[`(2)の${f3}から${L}ずつふえていきます。999以下でいちばん大きいのは ${last}。`,`${f3}から${last}までに、${L}の間が (${last} − ${f3}) ÷ ${L} ＝ ${(last-f3)/L}こ。`,`数は間より1こ多いので ${(last-f3)/L} + 1 ＝ ${n3}こ（植木算）`]}}
  /* gear / gear3 */
  const three=fam==='gear3';let p,q,s,L2,L3,x;
  do{p=h.i(10,60);q=h.i(10,60);s=h.i(10,60);L2=lcm(p,q);L3=lcm(L2,s)}while(p===q||L2===p||L2===q||L2/p>7||L2/q>7||L2>360||three&&(s===p||s===q||L3===L2||L3/p>15));
  {const st=q/gcd(p,q);x=st*h.i(1,3);if(x===L2/p)x=st*(L2/p===st?2:1)}
  const setup=three?`歯の数が${p}の歯車A、${q}の歯車B、${s}の歯車Cがあり、AとB、BとCがかみ合っています。はじめに、3つの歯車には印がつけてあります。`
   :`歯の数が${p}の歯車Aと、${q}の歯車Bがかみ合っています。はじめに、2つの歯車には印がつけてあります。`;
  if(part===0)return{q:Q(setup,0,`Aが${x}回転すると、Bは何回転しますか。`),...choose(g,`${p} × ${x} ÷ ${q}`,[`${q} × ${x} ÷ ${p}`,`${p} × ${x}`,`${x} × ${q} ÷ ${p}`]),ans:p*x/q,unit:'回転',hint:'かみ合った歯車は、動いた歯の数が同じ。',
   ex:[`Aが${x}回転すると、Aの歯は ${p} × ${x} ＝ ${p*x}こ 動きます。かみ合っているBの歯も同じ${p*x}こ動きます。`,`Bは1回転で${q}こなので ${p*x} ÷ ${q} ＝ ${p*x/q}回転`]};
  if(part===1)return{q:Q(setup,1,'AとBがはじめて同時に、両方とも印がはじめの位置にもどるのは、Aが何回転したときですか。'),...choose(g,`${L2} ÷ ${p}`,[`${L2} ÷ ${q}`,`${p} × ${q} ÷ ${p}`,`${q} ÷ ${p}`]),ans:L2/p,unit:'回転',hint:'動いた歯の数が、何と何の公倍数になればよい？',
   ex:[`Aがもとにもどるのは 動いた歯が${p}の倍数、Bがもどるのは ${q}の倍数 のときです。`,`両方そろうのは、${p}と${q}の最小公倍数 ${L2}こ 動いたとき。`,`Aは ${L2} ÷ ${p} ＝ ${L2/p}回転（このときBは ${L2/q}回転）`]};
  if(!three){const y=(L2/p)*h.i(3,8)+h.i(0,L2/p-1);
   return{q:Q(setup,2,`Aを${y}回転させる間に、AとBの印が同時にはじめの位置にもどることは何回ありますか（はじめの位置はふくめない）。`),...choose(g,`${y} ÷ ${L2/p}`,[`${y} ÷ ${L2/q}`,`${y} ÷ ${q}`,`${y} × ${L2/p}`]),noEval:1,ans:Math.floor(y/(L2/p)),unit:'回',hint:'(2)より、Aが何回転するごとにそろう？',
    ex:[`(2)より、Aが<b>${L2/p}回転するごと</b>に、両方の印がそろいます。`,`${y} ÷ ${L2/p} ＝ ${Math.floor(y/(L2/p))}あまり${y%(L2/p)} なので ${Math.floor(y/(L2/p))}回`]}}
  return{q:Q(setup,2,'3つの歯車の印が、はじめて同時にはじめの位置にもどるのは、Aが何回転したときですか。'),...choose(g,`${L3} ÷ ${p}`,[`${L2} ÷ ${p}`,`${L3} ÷ ${s}`,`${p} × ${q} × ${s} ÷ ${p}`]),ans:L3/p,unit:'回転',hint:'BとCもかみ合っているので、動く歯の数は3つとも同じ。',
   ex:['A・B・Cはつながってかみ合っているので、3つとも<b>動いた歯の数が同じ</b>です。',`動いた歯の数が ${p}・${q}・${s} の最小公倍数 ${L3} になったとき、はじめてそろいます。`,`Aは ${L3} ÷ ${p} ＝ ${L3/p}回転`]}}},

/* ================= tz10 規則性 ================= */
{id:'tz10',u:'taimon',g:'J',short:'大問 規則性',name:'大問：規則性（碁石・群数列・数表）',pre:['k1','k3'],motto:'1番目・2番目・3番目を書いて、ふえ方を見つける',
 lib:['規則性の問題は、まず<b>1番目・2番目・3番目</b>を数えて表にし、いくつずつふえるかを調べます。同じ数ずつふえるなら 1番目 ＋ ふえる数 ×（番目 − 1）。',
  '形が正方形や長方形・三角形のときは、ふえ方が一定ではありません。たて × 横 や 1 + 2 + 3 + … のように「形のまま」計算します。',
  '群数列は、区切り（グループ）を入れると決まりが見えます。○番目のグループには何こ入っているか、そこまでに全部で何こか（1 + 2 + 3 + …）を考えます。',
  '数表は、1行に何こならぶかが大事です。○行目の右はしは（1行の数）×○。行と列の位置は、わり算の商とあまりで求めます。'],
 parts:3,max:4,
 gen(l,g){const P=3,part=g.seed%P,base=Math.floor(g.seed/P);const h=mk(base*7+l);
  const fam=h.p(['go','go','gun','tbl']);
  if(fam==='go'){const type=h.p(l===1?['frame','cross','Lsh']:l===2?['frame','cross','rect','tri']:l===3?['rect','tri','frame']:['tri','rect']);
   const f=n=>GO[type].f(n).length;
   const n1=l===1?h.i(5,9):l===2?h.i(8,15):l===3?h.i(10,20):h.i(15,30);
   let m=l===1?h.i(10,16):l===2?h.i(12,25):l===3?h.i(14,24):h.i(16,30);if(m===n1)m++;
   const c=f(m),setup=`下の図のように、碁石を${GO[type].nm}にならべていきます。`,o={fig:goF(type),showFig:1};
   const s3=n=>{let t=0;for(let i=1;i<=n;i++)t+=f(i);return t},v=[1,2,3].map(f);
   const rule={frame:'1辺に（番目 + 1）こ。かどを2回数えないように 4 ×（番目）こ',cross:'まん中1こ ＋ 4 ×（番目）こ',Lsh:'2 ×（番目）＋ 1 こ',rect:'たて（番目）こ × 横（番目 + 1）こ',tri:'1 + 2 + … +（番目 + 1）こ'}[type];
   const ff={frame:n=>`4 × ${n}`,cross:n=>`4 × ${n} + 1`,Lsh:n=>`2 × ${n} + 1`,rect:n=>`${n} × ${n+1}`,tri:n=>`(1 + ${n+1}) × ${n+1} ÷ 2`}[type];
   if(part===0)return{...o,q:Q(setup,0,`${n1}番目の図形の碁石は何こですか。`),...choose(g,ff(n1),[type==='rect'?`${n1} × ${n1}`:type==='tri'?`${n1} × ${n1+1} ÷ 2`:`${v[0]} × ${n1}`,`${v[0]} + ${v[1]-v[0]} × ${n1}`,type==='frame'?`${n1+1} × 4`:`${n1} × ${n1}`]),ans:f(n1),unit:'こ',hint:'1番目・2番目・3番目の数を表にして、決まりを見つけよう。',
    ex:[`1番目${v[0]}こ、2番目${v[1]}こ、3番目${v[2]}こ。`,`決まりは ${rule}。`,`${n1}番目は ${ff(n1)} ＝ ${f(n1)}こ`]};
   if(part===1)return{...o,q:Q(setup,1,`碁石を${c}こ使う図形は、何番目ですか。`),ans:m,unit:'番目',hint:'(1)の決まりを逆にたどろう。',
    ex:[`(1)の決まり（${rule}）が ${c}こ になる番目を探します。`,type==='rect'?`□ × (□ + 1) ＝ ${c} → となり合う2つの数のかけ算。${m} × ${m+1} ＝ ${c}`:type==='tri'?`1 + 2 + … ＋ □ ＝ ${c} になる □ を探すと ${m+1}。番目は □ − 1 なので ${m}`:`${ff('□')} ＝ ${c} → □ ＝ ${m}`,`答え ${m}番目`]};
   if(l<=2){const k=l===1?h.i(4,7):h.i(6,10),S=s3(k);
    return{...o,q:Q(setup,2,`1番目から${k}番目までの図形を、それぞれ別々に作ります。碁石は全部で何こいりますか。`),ans:S,unit:'こ',hint:'1番目から順に表にしてたそう。',
     ex:[`1番目から${k}番目まで、(1)の決まりで1つずつ数を出してたします。`,[...Array(k)].map((_,i)=>f(i+1)).join(' + ')+` ＝ ${S}こ`,'同じ数ずつふえるときは、（最初 + 最後）× 個数 ÷ 2 でも求められます。']}}
   const k3=l===3?h.i(5,9):h.i(7,12),N=s3(k3)+h.i(0,f(k3+1)-1);
   return{...o,q:Q(setup,2,`碁石が${N}こあります。1番目の図形から順に、別々に作っていきます。何番目の図形まで完全に作れますか。`),ans:k3,unit:'番目',hint:'1番目からの合計を順に出して、こえないところを探そう。',
    ex:[`1番目からの合計を順に出していきます：${[...Array(k3+1)].map((_,i)=>s3(i+1)).join('こ、')}こ`,`${k3}番目まで作ると合計 ${s3(k3)}こ、${k3+1}番目まで作ると ${s3(k3+1)}こ。`,`${N}こでは ${k3+1}番目は作れないので、${k3}番目まで`]}}
  if(fam==='gun'){const type=h.p(l<=2?['A','B','D']:['A','B','C','D']);
   const grp=k=>type==='A'?[...Array(k)].map((_,i)=>i+1):type==='B'?Array(k).fill(k):type==='C'?[...Array(k)].map((_,i)=>2*i+1):[...Array(k)].map((_,i)=>k-i);
   const seq=[];for(let k=1;seq.length<3000;k++)seq.push(...grp(k));
   const show=seq.slice(0,type==='B'?10:12).join('，');
   const setup=`次のように、ある決まりにしたがって数がならんでいます。<br><span style="font-size:1.1em">${show}，…</span>`;
   const N1=l===1?h.i(15,30):l===2?h.i(30,60):h.i(50,120);
   const vk=type==='C'?2*h.i(5,l<=2?9:15)-1:h.i(6,l<=2?12:20),pos=seq.indexOf(vk)+1,gk=type==='C'?(vk+1)/2:vk;
   const N3=l===1?h.i(15,25):l===2?h.i(25,45):h.i(40,90),S3=seq.slice(0,N3).reduce((x,y)=>x+y,0);
   const tri=k=>k*(k+1)/2;let gN=1;while(tri(gN)<N1)gN++;
   const kexp={A:'1から□まで',B:'□が□こ',C:'1から□番目の奇数まで',D:'□から1まで'}[type];
   if(part===0)return{q:Q(setup,0,`はじめから数えて${N1}番目の数は何ですか。`),ans:seq[N1-1],unit:'',hint:'区切りを入れて、グループに分けてみよう。',
    ex:[`｜で区切ると、${[1,2,3,4].map(k=>grp(k).join('，')).join('｜')}｜… と、□番目のグループは「${kexp}」の□こ の数です。`,`${gN-1}番目のグループまでで 1 + 2 + … + ${gN-1} ＝ ${tri(gN-1)}こ。${N1}番目は ${gN}番目のグループの ${N1-tri(gN-1)}番目です。`,`答え ${seq[N1-1]}`]};
   if(part===1)return{q:Q(setup,1,`${vk}がはじめて出てくるのは、はじめから数えて何番目ですか。`),ans:pos,unit:'番目',hint:`${vk}は何番目のグループではじめて出てくる？`,
    ex:[`${vk}がはじめて出てくるのは ${gk}番目のグループです。`,`${gk-1}番目のグループまでに 1 + 2 + … + ${gk-1} ＝ ${tri(gk-1)}こ。${vk}は${gk}番目のグループの ${pos-tri(gk-1)}番目にあります。`,`${tri(gk-1)} + ${pos-tri(gk-1)} ＝ ${pos}番目`]};
   let gg=1;while(tri(gg)<N3)gg++;const full=seq.slice(0,tri(gg-1)).reduce((x,y)=>x+y,0);
   return{q:Q(setup,2,`はじめから${N3}番目までの数を、全部たすといくつですか。`),ans:S3,unit:'',hint:'グループごとの和を出して、表にしよう。',
    ex:[`グループごとの和は ${[1,2,3,4].map(k=>grp(k).reduce((x,y)=>x+y,0)).join('、')}、… です。`,`${N3}番目は ${gg}番目のグループの ${N3-tri(gg-1)}番目。${gg-1}番目のグループまでの和は ${full}。`,`のこり ${grp(gg).slice(0,N3-tri(gg-1)).join(' + ')} をたして ${S3}`]}}
  /* 数表 */
  const w=h.i(l<=2?5:4,l<=2?8:9),snake=l>=3&&h.r()<.6;
  const at=(r,c)=>(r-1)*w+(snake&&r%2===0?w+1-c:c);
  const setup=`下の表のように、1から順に整数を1行に${w}こずつ${snake?'、1行目は左から右、2行目は右から左、とおりかえしながら':''}ならべていきます。`;
  const o={fig:tblF(w,3,at),showFig:1};
  const r1=l===1?h.i(6,12):h.i(10,30),c1=h.i(1,w);
  const X=h.i(l===1?40:100,l===1?120:400),rX=Math.ceil(X/w),cX=[...Array(w)].map((_,i)=>i+1).find(c=>at(rX,c)===X);
  if(part===0)return{...o,q:Q(setup,0,`${r1}行目の${c1}列目の数は何ですか。`),ans:at(r1,c1),unit:'',hint:`${r1-1}行目の右はし（${snake?'または左はし':''}）の数は？`,
   ex:[`1行に${w}こずつなので、${r1-1}行目までに ${w} × ${r1-1} ＝ ${w*(r1-1)}こ ならんでいます。`,snake&&r1%2===0?`${r1}行目は偶数の行なので<b>右から左</b>。${c1}列目は右から${w+1-c1}番目で ${w*(r1-1)} + ${w+1-c1} ＝ ${at(r1,c1)}`:`${r1}行目の${c1}列目は ${w*(r1-1)} + ${c1} ＝ ${at(r1,c1)}`]};
  if(part===1)return{...o,q:Q(setup,1,`${X}は何行目の何列目にありますか。`),fields:[{u:'行目の',a:rX},{u:'列目',a:cX}],hint:`${X} ÷ ${w} の商とあまりを考えよう。`,
   ex:[`${X} ÷ ${w} ＝ ${Math.floor(X/w)}あまり${X%w}。${X%w===0?`わりきれるので、${rX}行目のさいごの数です。`:`${Math.floor(X/w)}行目までで${Math.floor(X/w)*w}こ、${X}はその次の${rX}行目の${X%w}番目です。`}`,snake&&rX%2===0?`${rX}行目は右から左にならぶので、${X%w||w}番目は${cX}列目。答え ${rX}行目の${cX}列目`:`答え ${rX}行目の${cX}列目`]};
  const R=l<=2?h.i(5,12):h.i(8,20);
  if(l<=2||h.r()<.5){const cc=h.i(1,w),S=[...Array(R)].reduce((s,_,i)=>s+at(i+1,cc),0);
   return{...o,q:Q(setup,2,`${cc}列目の数を、1行目から${R}行目まで全部たすといくつですか。`),ans:S,unit:'',hint:'1つの列の数は、いくつずつふえている？',
    ex:snake?[`${cc}列目の数は、奇数の行では ${at(1,cc)}、${at(3,cc)}、…、偶数の行では ${at(2,cc)}、${at(4,cc)}、… と、それぞれ ${w*2}ずつふえます。`,`奇数の行と偶数の行に分けて、それぞれ（最初 + 最後）× 個数 ÷ 2 でたします。`,`答え ${S}`]
     :[`${cc}列目の数は ${at(1,cc)}、${at(2,cc)}、${at(3,cc)}、… と <b>${w}ずつ</b>ふえます。${R}行目は ${at(R,cc)}。`,`（最初 + 最後）× 個数 ÷ 2 ＝ (${at(1,cc)} + ${at(R,cc)}) × ${R} ÷ 2 ＝ ${S}`]}}
  const S=[...Array(w)].reduce((s,_,i)=>s+at(R,i+1),0),lo=(R-1)*w+1,hi=R*w;
  return{...o,q:Q(setup,2,`${R}行目にならぶ${w}この数を、全部たすといくつですか。`),ans:S,unit:'',hint:`${R}行目の左はしと右はしの数は？`,
   ex:[`${R}行目には ${lo} から ${hi} までの${w}こが ならびます（ならぶ向きは関係ありません）。`,`（最初 + 最後）× 個数 ÷ 2 ＝ (${lo} + ${hi}) × ${w} ÷ 2 ＝ ${S}`]}}}
);
})();
