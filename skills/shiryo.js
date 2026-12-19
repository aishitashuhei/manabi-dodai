/* 単元：資料の整理・変わり方・数の感覚（学習指導要領とのすき間をうめる）（担当：skills/shiryo.js） */
(function(){'use strict';
/* ---------- このファイルだけで使う道具 ---------- */
const r1=v=>Math.round(v*10)/10;
const ln=(x1,y1,x2,y2,c='ln')=>`<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" class="${c}"/>`;
const pts=P=>P.map(p=>r1(p[0])+','+r1(p[1])).join(' ');
const pl=(P,c='br')=>`<polyline points="${pts(P)}" class="${c}"/>`;
const gcd=(a,b)=>b?gcd(b,a%b):a;
const fr=(n,d)=>{const k=gcd(n,d);return d/k===1?String(n/k):`${n/k}/${d/k}`};
const sum=a=>a.reduce((s,x)=>s+x,0);
const sj=a=>a.length>1?`${a.join(' + ')} ＝ ${sum(a)}`:String(a[0]);
const KANA=["ア","イ","ウ","エ"];
const pk=(g,right,wrongs)=>{const o=g.sh([right,...wrongs]);return{opts:o,a:o.indexOf(right)}};

/* 帯グラフ（5％ごとのめもりつき）。rows=[{name,items:[{n,p,lab}],hi}]。lab があれば帯の中の2行目に書く */
const bandS=rows=>{const L=rows.some(r=>r.name)?96:60,W=420;let y=10,s='';
  for(const r of rows){let x=L;if(r.name)s+=T(L-10,y+28,r.name,'','end');
   r.items.forEach((it,i)=>{const w=W*it.p/100;s+=`<rect x="${r1(x)}" y="${y}" width="${r1(w)}" height="44" class="${i===r.hi?'s2':'s1'}"/>`;
    s+=it.lab?T(r1(x+w/2),y+19,it.n)+T(r1(x+w/2),y+38,it.lab):T(r1(x+w/2),y+28,it.n);x+=w});y+=56}
  for(let i=0;i<=20;i++){const x=L+W*i/20;s+=ln(x,y-2,x,y+(i%2?4:9));if(i%2===0)s+=T(r1(x),y+28,i*5)}
  return svg(540,y+60,s+ln(L,y-2,L+W,y-2)+T(L+W+10,y+54,'（％）','','end'))};
/* 円グラフ（まわりに5％ごとのめもり）。上から右回り */
const pieS=(items,hi,labf)=>{const cx=270,cy=150,r=110,P=(d,rr)=>[r1(cx+rr*Math.sin(d*Math.PI/180)),r1(cy-rr*Math.cos(d*Math.PI/180))];let s='',t='',a=0;
  items.forEach((it,i)=>{const a2=a+it.p*3.6,p1=P(a,r),p2=P(a2,r),q=P((a+a2)/2,r*.6),lb=labf(it,i);
   s+=`<path d="M${cx} ${cy}L${p1[0]} ${p1[1]}A${r} ${r} 0 ${it.p>50?1:0} 1 ${p2[0]} ${p2[1]}Z" class="${i===hi?'s2':'s1'}"/>`;
   t+=lb?T(q[0],r1(q[1]-2),it.n)+T(q[0],r1(q[1]+18),lb):T(q[0],r1(q[1]+6),it.n);a=a2});
  for(let i=0;i<20;i++){const d=i*18,o=P(d,r),q=P(d,r+(i%2?5:10));s+=ln(o[0],o[1],q[0],q[1]);if(i%2===0){const u=P(d,r+25);t+=T(u[0],r1(u[1]+6),i*5)}}
  return svg(540,300,s+t)};
/* 100を n こに分ける（5の倍数・それぞれ min 以上）。さいごの1つは「その他」用。前の n−1 こは大きい順 */
const split=(g,n,min)=>{for(let tr=0;tr<300;tr++){const v=[];let rest=100,ok=true;
   for(let i=0;i<n-1;i++){const lo=min/5,hi=(rest-min*(n-1-i))/5;if(hi<lo){ok=false;break}const p=5*g.i(lo,Math.min(hi,lo+6));v.push(p);rest-=p}
   if(!ok||rest<min||rest>35)continue;const h=v.sort((a,b)=>b-a);if(h[0]===h[h.length-1]&&n>3)continue;return[...h,rest]}
  return n===4?[40,25,20,15]:[30,25,15,15,15]};
/* 表（rows の1列目は見出し） */
const tbl=(rows,w0,w)=>{const h=40,W=w0+w*(rows[0].length-1),x0=(540-W)/2;let s='';
  rows.forEach((r,i)=>r.forEach((c,j)=>{const x=j?x0+w0+(j-1)*w:x0,ww=j?w:w0;s+=`<rect x="${r1(x)}" y="${10+i*h}" width="${ww}" height="${h}" class="${j===0?'s1':'br'}"/>`+T(r1(x+ww/2),10+i*h+27,c)}));
  return svg(540,20+rows.length*h,s)};
/* ドットプロット */
const dotF=(vals,lo,hi,unit)=>{const n=hi-lo,sp=Math.min(40,440/n),L=(540-n*sp)/2,cnt={};let mx=0;vals.forEach(v=>{cnt[v]=(cnt[v]||0)+1;mx=Math.max(mx,cnt[v])});
  const y0=24+mx*18;let s=ln(L-12,y0,L+n*sp+12,y0);
  for(let v=lo;v<=hi;v++){const x=L+(v-lo)*sp;s+=ln(x,y0-5,x,y0+5)+T(r1(x),y0+26,v);for(let k=0;k<(cnt[v]||0);k++)s+=`<circle cx="${r1(x)}" cy="${y0-12-k*18}" r="7.5" class="s1"/>`}
  return svg(540,y0+52,s+T(r1(L+n*sp/2),y0+50,`（${unit}）`))};
/* 柱状グラフ。miss の柱は かかない（「？」） */
const histF=(cls,cnt,unit,miss=-1)=>{const mx=Math.max(...cnt.map((c,i)=>i===miss?0:c))+2,gh=Math.min(22,200/mx),L=80,W=430,y0=r1(30+mx*gh),bw=W/cls.length;let s='';
  for(let i=0;i<=mx;i++){const y=y0-i*gh;s+=ln(L,y,L+W,y,'tk')+T(L-8,r1(y+6),i,'','end')}
  cnt.forEach((c,i)=>{const x=L+i*bw;s+=i===miss?T(r1(x+bw/2),r1(y0-12),'？'):`<rect x="${r1(x)}" y="${r1(y0-c*gh)}" width="${r1(bw)}" height="${r1(c*gh)}" class="s1"/>`});
  cls.forEach((c,i)=>{s+=T(r1(L+i*bw),r1(y0+24),c[0])});s+=T(L+W,r1(y0+24),cls[cls.length-1][1]);
  return svg(540,r1(y0+52),s+ln(L,y0,L+W,y0)+ln(L,y0,L,y0-mx*gh)+T(L-8,r1(y0-mx*gh-10),'（人）','','end')+T(L+W/2,r1(y0+50),`（${unit}）`))};
/* 座標のグラフ（kiso.js の grf と同じ形。Wd でせまくして、右に extra の図を入れられる） */
const grf=o=>{const H=o.H||280,X0=70,Y0=H-50,Wd=o.Wd||400,Hd=Y0-40,sx=v=>X0+v/o.xm*Wd,sy=v=>Y0-v/o.ym*Hd;
  let s=ln(X0,Y0,X0+Wd+16,Y0)+ln(X0,Y0,X0,Y0-Hd-14)+T(X0-6,Y0+22,'0','','end')+T(X0+Wd+16,Y0+46,o.xl,'','end')+T(X0+6,18,o.yl,'','start');
  for(const[x,y]of o.gd||[])s+=ln(sx(x),sy(y),sx(x),Y0,'tk')+ln(X0,sy(y),sx(x),sy(y),'tk');
  for(const[v,t]of o.xt||[])s+=ln(sx(v),Y0,sx(v),Y0+6)+T(r1(sx(v)),Y0+24,t);
  for(const[v,t]of o.yt||[])s+=ln(X0-6,sy(v),X0,sy(v))+T(X0-10,r1(sy(v)+6),t,'','end');
  for(const L of o.ls)s+=pl(L.map(([x,y])=>[sx(x),sy(y)]));
  return svg(540,H,s+(o.extra||''))};
/* 正多角形（中心つき）。mode：'c' 中心の角、'i' 1つの角、'b' 二等辺三角形の底の角 */
const polyF=(n,mode,lab)=>{const cx=270,cy=128,R=105,A=i=>-Math.PI/2+2*Math.PI*i/n+Math.PI/n,V=[...Array(n)].map((_,i)=>[cx+R*Math.cos(A(i)),cy+R*Math.sin(A(i))]);
  let s=`<polygon points="${pts(V)}" class="sh"/>`;const C=[cx,cy],v0=V[0],v1=V[1];
  if(mode!=='i'){s+=ln(cx,cy,v0[0],v0[1],'hg')+ln(cx,cy,v1[0],v1[1],'hg');for(let i=2;i<n;i++)s+=ln(cx,cy,V[i][0],V[i][1],'tk')}
  const at=(P,Q,d)=>{const dx=Q[0]-P[0],dy=Q[1]-P[1],l=Math.hypot(dx,dy);return[P[0]+dx/l*d,P[1]+dy/l*d]};
  const arc=(P,X,Y,r)=>{const a=at(P,X,r),b=at(P,Y,r),cr=(a[0]-P[0])*(b[1]-P[1])-(a[1]-P[1])*(b[0]-P[0]);return`<path d="M${r1(a[0])} ${r1(a[1])}A${r} ${r} 0 0 ${cr>0?1:0} ${r1(b[0])} ${r1(b[1])}" class="br"/>`};
  let q;if(mode==='c'){q=at(C,[(v0[0]+v1[0])/2,(v0[1]+v1[1])/2],40);s+=arc(C,v0,v1,18)}else if(mode==='i'){q=at(v1,C,40);s+=arc(v1,v0,V[2],18)}else{q=at(v0,[(cx+v1[0]+v0[0])/3,(cy+v1[1]+v0[1])/3],40);s+=arc(v0,C,v1,18)}
  return svg(540,262,s+`<circle cx="${cx}" cy="${cy}" r="3" class="s2"/>`+T(r1(q[0]),r1(q[1]+6),lab))};
/* 「□cm進む → 左に a 度回る」を m 回。solid 本目までは実線、あとは点線。turn にラベルを書くと1つ目の角に印 */
const turtleF=(a,m,o={})=>{let x=0,y=0,h=0;const P=[[0,0]];for(let i=0;i<m;i++){x+=Math.cos(h*Math.PI/180);y+=Math.sin(h*Math.PI/180);P.push([x,y]);h+=a}
  const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),sc=Math.min(360/((x1-x0)||1),170/((y1-y0)||1)),ox=270-(x0+x1)/2*sc,oy=30+y1*sc;
  const S=P.map(p=>[ox+p[0]*sc,oy-p[1]*sc]),sol=o.solid??m;let s='';
  for(let i=0;i<m;i++)s+=ln(S[i][0],S[i][1],S[i+1][0],S[i+1][1],i<sol?'ln':'tk');
  s+=`<circle cx="${r1(S[0][0])}" cy="${r1(S[0][1])}" r="5" class="s2"/>`+T(r1(S[0][0]),r1(S[0][1]+26),'スタート');
  if(o.side)s+=T(r1((S[0][0]+S[1][0])/2),r1(S[0][1]-10),o.side);
  if(o.turn){const p=S[1],r=24,e=[p[0]+r,p[1]],f=[p[0]+r*Math.cos(a*Math.PI/180),p[1]-r*Math.sin(a*Math.PI/180)],mm=[p[0]+(r+22)*Math.cos(a*Math.PI/360),p[1]-(r+22)*Math.sin(a*Math.PI/360)];
   s+=ln(p[0],p[1],p[0]+48,p[1],'hg')+`<path d="M${r1(e[0])} ${r1(e[1])}A${r} ${r} 0 ${a>180?1:0} 0 ${r1(f[0])} ${r1(f[1])}" class="br"/>`+T(r1(mm[0]+8),r1(mm[1]+6),o.turn,'','start')}
  return svg(540,r1(oy-y0*sc+44),s)};
/* ミニグラフ（えらぶ問題用）：ox,oy の位置に、ラベル lab のグラフ */
const mini=(ox,oy,P,xm,ym,yt,lab)=>{const W=190,H=100,X0=ox+56,Y0=oy+H+30,sx=v=>X0+v/xm*W,sy=v=>Y0-v/ym*H;
  let s=T(ox+8,oy+22,lab,'','start')+ln(X0,Y0,X0+W+8,Y0)+ln(X0,Y0,X0,Y0-H-8);
  for(const[v,t]of yt)s+=ln(X0,sy(v),X0+W,sy(v),'tk')+T(X0-6,r1(sy(v)+6),t,'','end');
  return s+pl(P.map(([x,y])=>[sx(x),sy(y)]))};

/* ---------- データ（帯グラフ・円グラフ） ---------- */
const TH=[{t:'すきな給食',c:['カレー','パン','うどん','そば'],u:'人',w:N=>`${N}人に、すきな給食を1つずつ聞きました。`},
 {t:'すきな季節',c:['春','夏','秋','冬'],u:'人',w:N=>`${N}人に、すきな季節を1つずつ聞きました。`},
 {t:'すきな動物',c:['犬','ねこ','うさぎ','小鳥','金魚'],u:'人',w:N=>`${N}人に、すきな動物を1つずつ聞きました。`},
 {t:'すきな教科',c:['体育','算数','図工','音楽','国語'],u:'人',w:N=>`${N}人に、すきな教科を1つずつ聞きました。`},
 {t:'かりられた本の種類',c:['物語','図かん','伝記','科学','まんが'],u:'さつ',w:N=>`図書室で、ある月にかりられた本${N}さつを、種類ごとに分けました。`},
 {t:'集めたごみの種類',c:['紙','生ごみ','プラ','かん','びん'],u:'kg',w:N=>`ある町で1日に集めたごみ${N}kgを、種類ごとに分けました。`}];
const PAIRS=[['去年','今年'],['A小','B小'],['5年生','6年生'],['4月','10月']];

/* ---------- 変わり方（□と△） ---------- */
const V8=[
 g=>({w:'マッチぼうで、正方形を横1列に1こ、2こ、3こ、…とならべていきます。',X:'正方形の数',Y:'マッチぼうの数',xu:'こ',yu:'本',a:3,b:1,why:'正方形が1こふえるごとに、マッチぼうは3本ずつふえます（となりと1本を共有するから）。'}),
 g=>({w:'マッチぼうで、正三角形を上下交ごに1こ、2こ、3こ、…とならべていきます。',X:'三角形の数',Y:'マッチぼうの数',xu:'こ',yu:'本',a:2,b:1,why:'三角形が1こふえるごとに、マッチぼうは2本ずつふえます。'}),
 g=>({w:'マッチぼうで、正六角形を横1列に1こ、2こ、3こ、…とつなげていきます。',X:'六角形の数',Y:'マッチぼうの数',xu:'こ',yu:'本',a:5,b:1,why:'六角形が1こふえるごとに、マッチぼうは5本ずつふえます（となりと1本を共有するから）。'}),
 g=>({w:'正方形の机を横1列につなげ、机の1辺に1人ずつ、まわりにすわります。',X:'机の数',Y:'すわれる人数',xu:'台',yu:'人',a:2,b:2,why:'机が1台ふえると、上と下に1人ずつ、2人ふえます。左右のはしの2人はかわりません。'}),
 g=>({w:'正方形の1辺の長さと、まわりの長さの関係を調べます。',X:'1辺の長さ',Y:'まわりの長さ',xu:'cm',yu:'cm',a:4,b:0,why:'正方形は4つの辺の長さが同じなので、まわりは1辺の4つ分です。'}),
 g=>{const d=g.i(2,7);return{w:`姉は妹より${d}才年上です。`,X:'妹の年れい',Y:'姉の年れい',xu:'才',yu:'才',a:1,b:d,x0:g.i(2,6),why:`何年たっても、2人の年れいのちがいは${d}才のままです。`}},
 g=>{const a=g.i(2,6),b=g.i(3,15);return{w:`水そうに、はじめ${b}Lの水が入っています。そこへ毎分${a}Lずつ水を入れます。`,X:'水を入れた時間',Y:'水の量',xu:'分',yu:'L',a,b,x0:0,why:`1分ごとに${a}Lずつふえます。はじめの${b}Lはそのままです。`}},
 g=>{const a=g.p([2,3]),b=a*g.i(14,25);return{w:`長さ${b}cmのろうそくに火をつけると、1分に${a}cmずつ短くなります。`,X:'もやした時間',Y:'のこりの長さ',xu:'分',yu:'cm',a,b,dec:1,x0:0,z:'ろうそくがもえつきる',why:`1分ごとに${a}cmずつへります。`}},
 g=>{const a=g.p([10,12,15,20,25]),b=a*g.i(12,20);return{w:`${b}ページの本を、1日に${a}ページずつ読みます。`,X:'読んだ日数',Y:'のこりのページ数',xu:'日',yu:'ページ',a,b,dec:1,x0:0,z:'本を読み終わる',why:`1日ごとに${a}ページずつへります。`}},
 g=>{const b=g.i(14,30);return{w:`あめが${b}こあります。姉と妹で、のこさず全部分けます。`,X:'姉のこ数',Y:'妹のこ数',xu:'こ',yu:'こ',a:1,b,dec:1,why:`2人の合計はいつも${b}こなので、姉が1こふえると妹は1こへります。`}},
 g=>{const a=g.p([30,40,50,60,80,120]),b=g.p([100,120,150,200]);return{w:`1こ${a}円のおかしを何こかと、${b}円のジュースを1本買います。`,X:'おかしの数',Y:'代金',xu:'こ',yu:'円',a,b,why:`おかしが1こふえるごとに、代金は${a}円ずつふえます。ジュースの${b}円はかわりません。`}},
 g=>{const L=g.i(10,20),c=g.i(1,3);return{w:`長さ${L}cmのテープを、のりしろ${c}cmでつないでいきます。`,X:'テープのまい数',Y:'全体の長さ',xu:'まい',yu:'cm',a:L-c,b:c,why:`1まいふえるごとに、のりしろの分だけ短く、${L} − ${c} ＝ ${L-c}cmずつ長くなります。`}},
 g=>{const P=g.i(12,25);return{w:`まわりの長さが${2*P}cmの長方形を作ります。`,X:'たての長さ',Y:'横の長さ',xu:'cm',yu:'cm',a:1,b:P,dec:1,why:`たて ＋ 横 はいつも まわりの半分の${P}cmです。`}},
 g=>{const a=g.i(2,9),b=g.i(1,9);return{w:'あるきまりにしたがって、□がかわると△もかわります。',X:'□',Y:'△',xu:'',yu:'',a,b,why:`□が1ふえるごとに、△は${a}ずつふえます。`}}];
const vE=(o,x)=>o.dec?`${o.b} − ${o.a===1?'':o.a+' × '}${x}`:`${o.a===1?'':o.a+' × '}${x}${o.b?' + '+o.b:''}`;
const vF=(o,x)=>o.dec?o.b-o.a*x:o.a*x+o.b;
const vLab=(nm,u,s)=>nm===s?s:`${s} ${nm}${u?'（'+u+'）':''}`;

/* ---------- 何倍でくらべる ---------- */
const R0=[{t:'ゴム',ns:['白いゴム','黒いゴム','赤いゴム'],b:'もとの長さ',a:'いっぱいにのばした長さ',u:'cm',lo:5,hi:40,st:5,big:'よくのびる',v:'のびた'},
 {t:'ねだん',ns:['ガム','ノート','おべんとう'],b:'前のねだん',a:'今のねだん',u:'円',lo:50,hi:500,st:50,big:'ねあがりした',v:'ねあがりした'},
 {t:'高さ',ns:['ひまわり','あさがお','トマト'],b:'先月の高さ',a:'今月の高さ',u:'cm',lo:10,hi:60,st:10,big:'よくのびた',v:'のびた'},
 {t:'体重',ns:['ポチ','シロ','クロ'],b:'生まれたときの体重',a:'今の体重',u:'g',lo:200,hi:900,st:100,big:'大きく育った',v:'ふえた'},
 {t:'部員',ns:['科学部','合唱部','たっきゅう部'],b:'4月の部員',a:'今の部員',u:'人',lo:4,hi:20,st:2,big:'ふえた',v:'ふえた'}];

/* ---------- 正多角形 ---------- */
const NG=[3,4,5,6,8,9,10,12],NM={3:'正三角形',4:'正方形',5:'正五角形',6:'正六角形',8:'正八角形',9:'正九角形',10:'正十角形',12:'正十二角形'};
const STAR=[144,135,150,108,160,100,80,165,168,162];

/* ---------- 数の感覚 ---------- */
const DEC=[[0.125,1,8],[0.375,3,8],[0.625,5,8],[0.875,7,8],[0.25,1,4],[0.75,3,4],[0.2,1,5],[0.4,2,5],[0.6,3,5],[0.8,4,5]];
const FACT=[[37,3,111],[143,7,1001],[91,11,1001],[77,13,1001],[27,37,999],[125,8,1000],[25,4,100]];
const teleS=(ts)=>ts.length<=5?ts.join(' ＋ '):`${ts.slice(0,3).join(' ＋ ')} ＋ … ＋ ${ts[ts.length-1]}`;

SK.push(
/* ===== t5 帯グラフ・円グラフ ===== */
{id:'t5',u:'data',g:5,short:'帯・円グラフ',name:'帯グラフ・円グラフ（割合のグラフを読む）',pre:['t1','r2'],motto:'1めもりは何％？ 量は 全体 × 割合',
 lib:['帯グラフ・円グラフは、全体を<b>100％</b>として、それぞれが何％かを、帯の長さや円の角の大きさで表したグラフです。ふつう、割合の大きい順にならべ、「その他」はさいごにかきます。',
  'めもりを読むときは、区切りの線が何％のめもりにあるかを見て、<b>右のはし − 左のはし</b>で何％かを出します。円グラフは真上から右回りに読みます。',
  'それぞれの量は　<b>全体の量 × 割合</b>。逆に、ある部分の量と割合から全体を求めるときは　部分の量 ÷ 割合。',
  '<b>全体の量がちがう2つのグラフ</b>は、割合だけではくらべられません。割合がへっても、全体がふえていれば、量はふえていることがあります。'],
 gen(l,g){
  const th=l===3?g.p(TH.filter(x=>x.u==='人')):g.p(TH),n=g.i(4,5),ps=split(g,n,15),nm=g.sh(th.c).slice(0,n-1);
  const items=ps.map((p,i)=>({n:i===n-1?'その他':nm[i],p})),band=g.r()<.5,G=band?'帯グラフ':'円グラフ',st=i=>sum(ps.slice(0,i));
  const figL=(hi,lab)=>band?bandS([{items:items.map((x,i)=>({n:x.n,p:x.p,lab:lab(x,i)})),hi}]):pieS(items,hi,lab);
  const rd=(k)=>`「${items[k].n}」の${band?'帯':'部分'}は、めもりの${st(k)}％から${st(k+1)}％まで。${st(k+1)} − ${st(k)} ＝ ${ps[k]}％`;
  if(l===1){let t=g.p(['read','read','q','bai']);const k=g.i(0,n-2);
   let pr=null;if(t==='bai'){const c=[];for(let i=0;i<n-1;i++)for(let j=0;j<n-1;j++)if(i!==j&&ps[i]%ps[j]===0&&ps[i]>ps[j])c.push([i,j]);if(c.length)pr=g.p(c);else t='read'}
   if(t==='read')return{q:`下の図の${G}は、${th.t}を調べた結果です。「${items[k].n}」は全体の何％ですか。`,ans:ps[k],unit:'％',fig:figL(k,()=>''),showFig:1,hint:band?'区切りの線が、下のめもりの何％の所にあるかを見よう。':'円のまわりのめもりは、ひと回りで100％。',
    ex:[`${G}は、全体を100％として、それぞれの割合を${band?'帯の長さ':'円の角の大きさ'}で表しています。めもりは5％ごとです。`,rd(k),'左（上）から順にめもりを読んで、ひき算します。たし算でたしかめると、全部で100％になります。']};
   if(t==='q'){const o=ps.filter((_,i)=>i!==k);return{q:`下の図の${G}は、${th.t}を調べた結果です。「${items[k].n}」は全体の何％ですか。`,
    ...choose(g,`100 − (${o.join(' + ')})`,[`${o.join(' + ')}`,`100 − ${o[0]}`,`100 ÷ ${n}`]),ans:ps[k],unit:'％',fig:figL(k,(x,i)=>i===k?'？％':x.p+'％'),showFig:1,hint:'全部あわせると何％になる？',
    ex:['帯グラフ・円グラフでは、全部をあわせると<b>100％</b>になります。',`ほかの割合の合計は　${o.join(' + ')} ＝ ${sum(o)}％`,`100 − ${sum(o)} ＝ ${ps[k]}％`]}}
   const[i,j]=pr;return{q:`下の図の${G}は、${th.t}を調べた結果です。「${items[i].n}」の割合は、「${items[j].n}」の割合の何倍ですか。`,...ops(g,ps[i],ps[j],'/'),ans:ps[i]/ps[j],unit:'倍',fig:figL(i,x=>x.p+'％'),showFig:1,hint:`「${items[j].n}」をもとにして（1として）くらべます。`,
    ex:[`「${items[j].n}」の何倍か → 「${items[j].n}」がもとにする量です。`,`${ps[i]} ÷ ${ps[j]} ＝ ${ps[i]/ps[j]}倍`,`全体の量が同じグラフの中なら、割合が${ps[i]/ps[j]}倍なら量も${ps[i]/ps[j]}倍です。`]}}
  const N=20*g.i(2,15),u=th.u;
  if(l===2){const t=g.p(['amt','amt','two','diff','rev']),k=g.i(0,n-2),show=g.r()<.4,fig=figL(k,x=>show?x.p+'％':''),p=ps[k],c=N*p/100,head=th.w(N)+`下の図の${G}はその結果です。`;
   const rdx=show?`「${items[k].n}」は${p}％`:rd(k);
   if(t==='amt')return{q:head+`「${items[k].n}」は何${u}ですか。`,...choose(g,`${N} × ${fmt(p/100)}`,[`${N} ÷ ${fmt(p/100)}`,`${N} × ${p}`,`${N} ÷ ${p}`]),ans:c,unit:u,fig,showFig:1,hint:'まず割合を読んで、小数になおそう。',
    ex:[rdx+'。',`全体${N}${u}の${p}％は　${N} × ${fmt(p/100)} ＝ ${c}${u}`,`${N} × ${p} としないように。％は100でわって小数にしてからかけます。`]};
   if(t==='rev')return{q:th.w('何').replace('何人','何人か').replace('何さつ','何さつか').replace('何kg','何kgか')+`下の図の${G}はその結果です。「${items[k].n}」は${c}${u}でした。全体は何${u}ですか。`,...choose(g,`${c} ÷ ${fmt(p/100)}`,[`${c} × ${fmt(p/100)}`,`${c} ÷ ${p}`,`${c} × ${p}`]),ans:N,unit:u,fig,showFig:1,hint:'全体を□とすると、□ × 割合 ＝ '+c,
    ex:[rdx+'。',`全体を□${u}とすると　□ × ${fmt(p/100)} ＝ ${c}　→　□ ＝ ${c} ÷ ${fmt(p/100)} ＝ ${N}`,`たしかめ　${N} × ${fmt(p/100)} ＝ ${c}。全体は部分の${c}${u}より大きくなるはず。`]};
   let k2=g.i(0,n-1);if(k2===k)k2=(k+1)%n;const[i,j]=k<k2?[k,k2]:[k2,k],pi=ps[i],pj=ps[j];
   if(t==='diff'&&pi>pj){const d=N*(pi-pj)/100,f2=figL(i,x=>show?x.p+'％':'');return{q:head+`「${items[i].n}」は「${items[j].n}」より何${u}多いですか。`,...choose(g,`${N} × (${fmt(pi/100)} − ${fmt(pj/100)})`,[`${pi} − ${pj}`,`${N} × ${pi-pj}`,`${N} ÷ ${fmt((pi-pj)/100)}`]),ans:d,unit:u,fig:f2,showFig:1,hint:'割合のちがいを先に出してもよいし、それぞれの量を出してひいてもよい。',
    ex:[`「${items[i].n}」${pi}％、「${items[j].n}」${pj}％。割合のちがいは ${pi-pj}％。`,`${N} × ${fmt((pi-pj)/100)} ＝ ${d}${u}`,`それぞれ ${N*pi/100}${u} と ${N*pj/100}${u} を出して ${N*pi/100} − ${N*pj/100} ＝ ${d} としても同じです。${pi} − ${pj} ＝ ${pi-pj} は％のちがいで、量ではありません。`]}}
   const s2=N*(pi+pj)/100,f2=figL(i,x=>show?x.p+'％':'');
   return{q:head+`「${items[i].n}」と「${items[j].n}」をあわせると何${u}ですか。`,...choose(g,`${N} × (${fmt(pi/100)} + ${fmt(pj/100)})`,[`${N} × ${fmt(pi/100)} + ${fmt(pj/100)}`,`${N} × ${pi+pj}`,`${N} ÷ ${fmt((pi+pj)/100)}`]),ans:s2,unit:u,fig:f2,showFig:1,hint:'2つの割合をあわせると何％？',
    ex:[`「${items[i].n}」${pi}％と「${items[j].n}」${pj}％で、あわせて ${pi+pj}％。`,`${N} × ${fmt((pi+pj)/100)} ＝ ${s2}${u}`,`それぞれ ${N*pi/100}${u}、${N*pj/100}${u} を出してたしても同じです。`]}}
  /* ★3 全体の量がちがう2つのグラフ */
  const[A,B]=g.p(PAIRS),X=th.c[g.i(0,th.c.length-1)],Y=g.p(th.c.filter(x=>x!==X)),want=g.p(['trap','trap','eq','normal']);
  let N1,N2,p1,p2,c1,c2,tr=0;
  const okW=()=>want==='trap'?((p2<p1&&c2>c1)||(p2>p1&&c2<c1)):want==='eq'?(c1===c2&&p1!==p2):(Math.sign(p2-p1)===Math.sign(c2-c1)&&c1!==c2);
  do{N1=20*g.i(5,20);N2=20*g.i(5,20);p1=5*g.i(3,10);p2=5*g.i(3,10);c1=N1*p1/100;c2=N2*p2/100;tr++}while((N1===N2||!okW())&&tr<2000);
  if(tr>=2000){N1=200;N2=300;p1=30;p2=25;c1=60;c2=75}
  const row=(nm,p)=>{const r=100-p,o=5*g.i(3,Math.max(3,(r-15)/5-1));return{name:nm,items:[{n:X,p,lab:p+'％'},{n:Y,p:o,lab:o+'％'},{n:'その他',p:r-o,lab:(r-o)+'％'}],hi:0}};
  const fig=bandS([row(A,p1),row(B,p2)]),t=g.p(['cmp','cmp','diff','say']);
  if(t==='diff'&&c1!==c2){const[hi,lo]=c2>c1?[[N2,p2],[N1,p1]]:[[N1,p1],[N2,p2]];return{q:`${th.t}を、${A}は${N1}人、${B}は${N2}人に聞きました。下の図の帯グラフはその結果です。「${X}」と答えた人数のちがいは何人ですか。`,
   ...choose(g,`${hi[0]} × ${fmt(hi[1]/100)} − ${lo[0]} × ${fmt(lo[1]/100)}`,[`${N1+N2} × ${fmt(Math.abs(p1-p2)/100)}`,`${Math.max(p1,p2)} − ${Math.min(p1,p2)}`,`${Math.max(N1,N2)} − ${Math.min(N1,N2)}`]),ans:Math.abs(c2-c1),unit:'人',fig,showFig:1,hint:'全体の人数がちがうので、それぞれの人数を出してからくらべよう。',
   ex:['全体の人数がちがうので、割合のちがいだけでは人数のちがいは出せません。',`${A}　${N1} × ${fmt(p1/100)} ＝ ${c1}人、${B}　${N2} × ${fmt(p2/100)} ＝ ${c2}人`,`ちがいは　${Math.max(c1,c2)} − ${Math.min(c1,c2)} ＝ ${Math.abs(c2-c1)}人${(p2<p1)!==(c2<c1)?'（割合の大小と人数の大小が逆になっています）':''}`]}}
  if(t==='say'){const tot=g.r()<.6,sub=g.r()<.5?A:B,tru=tot&&(sub===A?c1>c2:c2>c1);
   return{q:`${th.t}を、${A}と${B}で調べました。${tot?`${A}は${N1}人、${B}は${N2}人に聞きました。`:'（聞いた人数は、わかっていません。）'}下の図の帯グラフはその結果です。このグラフから、「『${X}』と答えた人数は、${sub}のほうが多い」といえますか。`,
    pick:{opts:['いえる','いえない'],a:tru?0:1},fig,showFig:1,hint:'人数をくらべるには、割合のほかに何が必要？',
    ex:[tot?`人数は 全体 × 割合。${A}　${N1} × ${fmt(p1/100)} ＝ ${c1}人、${B}　${N2} × ${fmt(p2/100)} ＝ ${c2}人`:'人数は 全体 × 割合 で求めます。全体の人数がわからないと、人数は求められません。',
     tot?(c1===c2?'人数は同じなので、「多い」とはいえません。':`${c1>c2?A:B}のほうが多いので、${tru?'<b>いえる</b>':'<b>いえない</b>'}。`):'割合が大きくても、全体が少なければ人数は少ないかもしれません。だから<b>いえない</b>。',
     '割合のグラフで「人数（量）」をくらべるときは、いつも全体の量をたしかめます。']}}
  const w=c1>c2?0:c2>c1?1:2;
  return{q:`${th.t}を、${A}は${N1}人、${B}は${N2}人に聞きました。下の図の帯グラフはその結果です。「${X}」と答えた人数は、どちらが多いですか。`,
   ...choose(g,'それぞれ 全体の人数 × 割合 で人数を出してくらべる',['割合（％）が大きいほうが人数も多い','帯の長さが長いほうが人数も多い','割合どうしをひいてくらべる']),ask:'① どうやってくらべる？',kind:'くらべ方',
   pick:{opts:[`${A}のほうが多い`,`${B}のほうが多い`,'同じ','グラフだけでは決められない'],a:w},fig,showFig:1,hint:'全体の人数がちがうとき、割合だけでくらべられる？',
   ex:['全体の人数がちがうので、割合だけではくらべられません。それぞれの<b>人数</b>を出します。',`${A}　${N1} × ${fmt(p1/100)} ＝ ${c1}人、${B}　${N2} × ${fmt(p2/100)} ＝ ${c2}人`,w===2?'どちらも同じ人数です。割合はちがうのに、人数は同じになりました。':`${[A,B][w]}のほうが${Math.abs(c1-c2)}人多いです。${(p2<p1)!==(c2<c1)?'割合の大小とは逆になっています。':''}`]}}},

/* ===== t6 ドットプロット・度数分布表・柱状グラフ ===== */
{id:'t6',u:'data',g:6,short:'度数分布',name:'ドットプロット・度数分布表・柱状グラフ',pre:['t2'],motto:'以上は入る・未満は入らない。数えもれなく',
 lib:['<b>ドットプロット</b>は、数直線の上に、データ1つを1つの点（●）で積み上げた図です。いちばん高い所が最頻値。ちらばりのようすがひと目でわかります。',
  '<b>度数分布表</b>は、「10m以上15m未満」のような区切り（<b>階級</b>）ごとに人数（<b>度数</b>）を数えた表です。<b>以上</b>はその数をふくみ、<b>未満</b>はふくみません。15mちょうどの人は「15m以上20m未満」に入ります。',
  '<b>柱状グラフ（ヒストグラム）</b>は度数分布表をグラフにしたもの。柱の高さが人数です。柱と柱の間はあけません。',
  '中央値の入っている階級は、小さいほう（または大きいほう）から人数をたしていき、真ん中の順位の人がどこに入るかで決めます。'],
 gen(l,g){
  if(l===1){const C=g.p([{n:'10点満点の漢字テストの点数',u:'点',lo:0,hi:10},{n:'1週間に図書室で本をかりた回数',u:'回',lo:0,hi:8},{n:'けん玉で、玉が続けてのった回数',u:'回',lo:0,hi:12},{n:'家にある植木ばちの数',u:'こ',lo:0,hi:9},{n:'1か月に食べたみかんの数',u:'こ',lo:2,hi:14}]);
   let t=g.p(['cnt','ge','tot','mode','med','rng']);const N=g.i(13,24);let v,tr=0,md=null;
   do{v=Array.from({length:N},()=>Math.min(C.hi,Math.max(C.lo,Math.round(C.lo+(C.hi-C.lo)*(g.r()+g.r())/2))));const c={};v.forEach(x=>c[x]=(c[x]||0)+1);const mx=Math.max(...Object.values(c)),ks=Object.keys(c).filter(k=>c[k]===mx);md=ks.length===1?+ks[0]:null;tr++}while(t==='mode'&&md===null&&tr<200);
   if(md===null&&t==='mode')t='cnt';
   const fig=dotF(v,C.lo,C.hi,C.u),s=[...v].sort((a,b)=>a-b),head=`下の図のドットプロットは、${N}人の${C.n}を表したものです。`,cnt=x=>v.filter(y=>y===x).length;
   if(t==='cnt'){let x;do{x=g.i(C.lo,C.hi)}while(!cnt(x));return{q:head+`${x}${C.u}の人は何人ですか。`,ans:cnt(x),unit:'人',fig,showFig:1,hint:`${x}の上に、●がいくつ積んである？`,
    ex:['ドットプロットでは、●1つが1人を表しています。',`${x}${C.u}の上の●を数えると ${cnt(x)}こ。答えは${cnt(x)}人です。`]}}
   if(t==='ge'){const x=g.i(C.lo+2,C.hi-2),c=v.filter(y=>y>=x).length,gt=g.r()<.5;const cc=gt?v.filter(y=>y<x).length:c;
    return{q:head+`${x}${C.u}${gt?'未満':'以上'}の人は何人ですか。`,ans:cc,unit:'人',fig,showFig:1,hint:gt?`「未満」は${x}をふくまない。`:`「以上」は${x}もふくむ。`,
     ex:[gt?`${x}${C.u}未満は、${x}より小さい値です（${x}は入りません）。`:`${x}${C.u}以上は、${x}と、${x}より大きい値です（${x}も入ります）。`,`${gt?C.lo+'〜'+(x-1):x+'〜'+C.hi}の●を数えると ${cc}人`,`まちがえやすいところ：${x}${C.u}の${cnt(x)}人を${gt?'入れない':'入れる'}こと。`]}}
   if(t==='tot')return{q:head.replace(`${N}人の`,'何人かの')+'全部で何人分のデータがありますか。',ans:N,unit:'人',fig,showFig:1,hint:'●の数を全部数えよう。',
    ex:['●1つが1人分です。',`それぞれの値の●の数をたすと　${[...new Set(s)].map(x=>cnt(x)).join(' + ')} ＝ ${N}人`]};
   if(t==='mode')return{q:head+'最頻値はいくつですか。',ans:md,unit:C.u,fig,showFig:1,hint:'いちばん高く積み上がっている所はどこ？',
    ex:['最頻値は、データの中でいちばん多く出てくる値です。ドットプロットでは、●がいちばん高く積み上がった所です。',`${md}${C.u}が${cnt(md)}人でいちばん多いので、最頻値は${md}${C.u}`]};
   if(t==='med'){const m=N%2?s[(N-1)/2]:(s[N/2-1]+s[N/2])/2;return{q:head+'中央値はいくつですか。',ans:m,unit:C.u,fig,showFig:1,hint:`${N}人の真ん中は何番目？ 左から●を数えよう。`,
    ex:[N%2?`${N}人なので、小さいほうから${(N+1)/2}番目の人の値が中央値です。`:`${N}人（偶数）なので、小さいほうから${N/2}番目と${N/2+1}番目の人の値の平均が中央値です。`,`左の●から順に数えると、${N%2?`${(N+1)/2}番目は${m}`:`${N/2}番目は${s[N/2-1]}、${N/2+1}番目は${s[N/2]}。(${s[N/2-1]} ＋ ${s[N/2]}) ÷ 2 ＝ ${fmt(m)}`}`,`中央値は${fmt(m)}${C.u}。最頻値（いちばん高い所）とはちがうことがあります。`]}}
   const mx=s[N-1],mn=s[0];return{q:head+'いちばん大きい値といちばん小さい値のちがい（ちらばりのはんい）はいくつですか。',...ops(g,mx,mn,'-'),ans:mx-mn,unit:C.u,fig,showFig:1,hint:'いちばん右の●と、いちばん左の●は？',
    ex:[`いちばん大きい値は${mx}${C.u}、いちばん小さい値は${mn}${C.u}。`,`${mx} − ${mn} ＝ ${mx-mn}${C.u}。この差が大きいほど、データはちらばっています。`]}}
  if(l===2){const C=g.p([{n:'ソフトボール投げの記録',u:'m',lo:10,w:5},{n:'1日の読書時間',u:'分',lo:0,w:10},{n:'あく力の記録',u:'kg',lo:8,w:4},{n:'体重',u:'kg',lo:25,w:5},{n:'1分間のなわとびの回数',u:'回',lo:60,w:10}]);
   const k=5,N=g.i(15,20),t=g.p(['cnt','most','lt','med']);let cnt,tr=0;
   do{cnt=Array.from({length:k},()=>g.i(1,6));cnt[2]+=N-sum(cnt);tr++}while((cnt[2]<1||cnt[2]>8||(t==='most'&&cnt.filter(c=>c===Math.max(...cnt)).length>1))&&tr<500);
   const cls=cnt.map((_,i)=>[C.lo+i*C.w,C.lo+(i+1)*C.w]),j=g.i(1,k-2),vals=[];
   cnt.forEach((c,i)=>{for(let q=0;q<c;q++)vals.push(q===0&&(i===j||i===j+1||g.r()<.4)?cls[i][0]:g.i(cls[i][0],cls[i][1]-1))});
   const raw=g.sh(vals),lab=c=>`${c[0]}${C.u}以上${c[1]}${C.u}未満`,sh=c=>`${c[0]}〜${c[1]}${C.u}`,rawT=`（記録：${raw.join('、')}）`;
   const head=`${N}人の${C.n}を調べました。`;
   if(t==='cnt'){const inJ=vals.filter(x=>x>=cls[j][0]&&x<cls[j][1]).sort((a,b)=>a-b);
    return{q:head+`<br>${rawT}<br>下の度数分布表の「？」に入る数を求めましょう。`,ans:cnt[j],unit:'人',fig:tbl([[`階級（${C.u}）`,'人数（人）'],...cls.map((c,i)=>[lab(c),i===j?'？':cnt[i]])],230,110),showFig:1,hint:`${cls[j][1]}${C.u}ちょうどの記録は、この階級に入る？`,
     ex:[`「${lab(cls[j])}」には、${cls[j][0]}${C.u}ちょうどは入り、${cls[j][1]}${C.u}ちょうどは入りません（次の階級）。`,`入るのは ${inJ.join('、')} の${cnt[j]}人です。`,'数えたものに印をつけながら数えると、もれや重なりがなくなります。']}}
   if(t==='lt'){const X=cls[j+1][0],c=vals.filter(x=>x<X).length,eq=vals.filter(x=>x===X).length;
    return{q:head+`<br>${rawT}<br>${X}${C.u}未満の人は何人ですか。`,ans:c,unit:'人',hint:`${X}${C.u}ちょうどの人は入る？`,
     ex:[`「${X}${C.u}未満」は${X}より小さい記録で、${X}ちょうどは入りません。`,`小さい順にならべると ${[...vals].sort((a,b)=>a-b).join('、')}。${X}より小さいのは${c}人です。`,eq?`${X}${C.u}ちょうどの${eq}人を入れないように気をつけよう。`:'度数分布表を作ってから、はじめの階級からたしていってもよいです。']}}
   const tb=tbl([[`階級（${C.u}）`,'人数（人）'],...cls.map((c,i)=>[lab(c),cnt[i]]),['合計',N]],230,110);
   if(t==='most'){const m=cnt.indexOf(Math.max(...cnt));return{q:head+`<br>${rawT}<br>度数分布表に整理したとき、人数がいちばん多い階級はどれですか。`,pick:{opts:cls.map(sh),a:m},hint:'階級ごとに、正の字などで数えてみよう。',
    ex:[`${C.w}${C.u}ずつに区切って数えます（以上は入る・未満は入らない）。`,`${cls.map((c,i)=>`${sh(c)} ${cnt[i]}人`).join('、')}`,`いちばん多いのは ${sh(cls[m])} の${cnt[m]}人です。`]}}
   let acc=0,j1=-1,j2=-1;const m1=N%2?(N+1)/2:N/2,m2=N%2?m1:N/2+1;for(let i=0;i<k;i++){acc+=cnt[i];if(j1<0&&acc>=m1)j1=i;if(j2<0&&acc>=m2)j2=i}
   if(j1!==j2){const b=cnt.slice(0,j1+1);return{q:head+`下の度数分布表で、${C.w}${C.u}ずつに区切りました。小さいほうから数えて${m1}番目の人は、どの階級に入っていますか。`,pick:{opts:cls.map(sh),a:j1},fig:tb,showFig:1,hint:'上の階級から、人数をたしていこう。',
    ex:['小さいほうの階級から順に、人数をたしていきます。',`${b.map((c,i)=>`${sh(cls[i])}まで ${sum(b.slice(0,i+1))}人`).join('、')}`,`${m1}番目は ${sh(cls[j1])} に入ります。`]}}
   return{q:head+'下の度数分布表に整理しました。中央値は、どの階級に入っていますか。',pick:{opts:cls.map(sh),a:j1},fig:tb,showFig:1,hint:`${N}人の真ん中は何番目？`,
    ex:[N%2?`${N}人なので、中央値は小さいほうから${m1}番目の人の値です。`:`${N}人なので、中央値は小さいほうから${m1}番目と${m2}番目の人の値の平均です。`,`上から人数をたすと　${cnt.slice(0,j1+1).map((c,i)=>`${sh(cls[i])}まで ${sum(cnt.slice(0,i+1))}人`).join('、')}`,`${N%2?m1+'番目':m1+'番目も'+m2+'番目も'}「${lab(cls[j1])}」に入ります。人数がいちばん多い階級とはかぎりません。`]}}
  /* ★3 柱状グラフ */
  const C=g.p([{n:'ソフトボール投げの記録',u:'m',lo:10,w:5},{n:'1日の読書時間',u:'分',lo:0,w:10},{n:'50mを泳いだ記録',u:'秒',lo:40,w:5},{n:'あく力の記録',u:'kg',lo:8,w:4},{n:'1分間のなわとびの回数',u:'回',lo:60,w:10}]);
  const k=g.i(5,6),N=g.p([20,25]),t=g.p(['rank','miss','stmt']);let cnt,mo,md,tr=0;
  const medI=c=>{let a=0,x=-1,y=-1;const m1=N%2?(N+1)/2:N/2,m2=N%2?m1:N/2+1;for(let i=0;i<k;i++){a+=c[i];if(x<0&&a>=m1)x=i;if(y<0&&a>=m2)y=i}return x===y?x:-1};
  do{cnt=Array.from({length:k},()=>g.i(1,7));cnt[g.i(1,k-2)]+=N-sum(cnt);const mx=Math.max(...cnt);mo=cnt.filter(c=>c===mx).length===1?cnt.indexOf(mx):-1;md=medI(cnt);tr++}
  while((cnt.some(c=>c<1||c>10)||mo<0||md<0||(t==='stmt'&&mo===md))&&tr<800);
  if(tr>=800){cnt=k===5?(N===20?[2,5,7,4,2]:[3,5,9,5,3]):(N===20?[1,3,7,5,3,1]:[2,4,8,6,3,2]);mo=2;md=2}
  const cls=cnt.map((_,i)=>[C.lo+i*C.w,C.lo+(i+1)*C.w]),lab=c=>`${c[0]}${C.u}以上${c[1]}${C.u}未満`,sh=c=>`${c[0]}〜${c[1]}${C.u}`,head=`下の図の柱状グラフは、${N}人の${C.n}を表したものです。`;
  if(t==='rank'){let j;do{j=g.i(0,k-1)}while(cnt[j]<2&&cnt.some(c=>c>=2));const X=cls[j][0]+g.i(1,C.w-1),above=sum(cnt.slice(j+1)),big=C.u!=='秒';
   const fr0=big?above+1:sum(cnt.slice(0,j))+1,to=fr0+cnt[j]-1;
   return{q:head+`Aさんの記録は${X}${C.u}でした。Aさんは、記録の${big?'大きい':'小さい'}ほうから数えて、何番目から何番目の間にいると考えられますか。`,fields:[{u:'番目から',a:fr0},{u:'番目の間',a:to}],fig:histF(cls,cnt,C.u),showFig:1,hint:`${X}${C.u}はどの階級？ その${big?'右':'左'}がわに何人いる？`,
    ex:[`${X}${C.u}は「${lab(cls[j])}」の階級で、この階級には${cnt[j]}人います。`,big?`それより大きい階級の人は ${above}人なので、この階級の人は ${above} ＋ 1 ＝ ${fr0}番目から ${above} ＋ ${cnt[j]} ＝ ${to}番目。`:`それより小さい階級の人は ${fr0-1}人なので、この階級の人は ${fr0}番目から ${to}番目。`,'柱状グラフでは、同じ階級の中で だれが上かはわからないので「何番目から何番目」と答えます。']}}
  if(t==='miss'){const mi=g.i(0,k-1),bi=g.i(1,k-1),up=g.r()<.5,X=cls[bi][0],rg=up?[bi,k]:[0,bi],c=sum(cnt.slice(rg[0],rg[1])),known=sum(cnt)-cnt[mi],inR=mi>=rg[0]&&mi<rg[1];
   return{q:head+`ただし、「${lab(cls[mi])}」の柱がかけていません。${X}${C.u}${up?'以上':'未満'}の人は、全体の何％ですか。`,...choose(g,`${c} ÷ ${N} × 100`,[`${N} ÷ ${c} × 100`,`${c} × ${N} ÷ 100`,`${c} ÷ 100`]),ans:c/N*100,unit:'％',fig:histF(cls,cnt,C.u,mi),showFig:1,hint:inR?'まず、かけている柱の人数を、全体の人数から求めよう。':`${X}${C.u}${up?'以上':'未満'}の柱だけを見よう。`,
    ex:[inR?`かけている柱の人数は、全体から ほかの柱をひいて　${N} − ${known} ＝ ${cnt[mi]}人`:`かけている柱は「${lab(cls[mi])}」で、${X}${C.u}${up?'以上':'未満'}には入らないので使いません。`,`${X}${C.u}${up?'以上':'未満'}の人は　${sj(cnt.slice(rg[0],rg[1]))}人`,`${c} ÷ ${N} ＝ ${fmt(c/N)}　→　${fmt(c/N*100)}％`]}}
  const bi=g.i(1,k-1),X=cls[bi][0],ge=sum(cnt.slice(bi)),bj=g.i(1,k-1),Y=cls[bj][0],lt=sum(cnt.slice(0,bj)),pc=lt/N*100;
  const nb=i=>i===0?1:i===k-1?k-2:i+g.p([-1,1]);let moF=nb(mo),mdF=nb(md);if(mdF===md)mdF=md?md-1:md+1;
  const geF=ge+(cnt[bi-1]||2),pcF=sum(cnt.slice(0,bj+1))/N*100;
  const S={mo:[`人数がいちばん多いのは「${sh(cls[mo])}」の階級`,`人数がいちばん多いのは「${sh(cls[moF])}」の階級`],md:[`中央値は「${sh(cls[md])}」の階級に入っている`,`中央値は「${sh(cls[mdF])}」の階級に入っている`],
   ge:[`${X}${C.u}以上の人は${ge}人`,`${X}${C.u}以上の人は${geF}人`],lt:[`${Y}${C.u}未満の人は全体の${fmt(pc)}％`,`${Y}${C.u}未満の人は全体の${fmt(pcF)}％`]};
  const tt=g.p(['mo','md','ge','lt']),ord=g.sh(['mo','md','ge','lt']),opts=ord.map(x=>S[x][x===tt?0:1]);
  return{q:head+'このグラフからわかることとして、正しいものを1つえらびましょう。',pick:{opts,a:ord.indexOf(tt)},fig:histF(cls,cnt,C.u),showFig:1,hint:'1つずつ、グラフで たしかめよう。',
   ex:[`人数がいちばん多い階級は「${sh(cls[mo])}」。中央値（${N%2?(N+1)/2+'番目':N/2+'番目と'+(N/2+1)+'番目'}）は小さいほうからたして「${sh(cls[md])}」。`,`${X}${C.u}以上は ${sj(cnt.slice(bi))}人。${Y}${C.u}未満は ${lt}人で ${lt} ÷ ${N} × 100 ＝ ${fmt(pc)}％。`,`正しいのは「${S[tt][0]}」です。人数がいちばん多い階級と、中央値の入る階級はちがうことがあります。`]}}},

/* ===== v8 伴って変わる二つの数量 ===== */
{id:'v8',u:'hirei',g:4,short:'変わり方',name:'ともなって変わる2つの数量（□と△の式）',pre:['m1'],motto:'表をよこに見て、ふえ方を見つける',
 lib:['一方がかわると、それにともなってもう一方もかわる2つの数量は、<b>表</b>にして横にならべると、きまりが見つかります。',
  '「□が1ふえると△はいくつふえるか（へるか）」を見つけ、□が最初の数のときの△とくらべると、<b>△ ＝ 3 × □ ＋ 1</b> のような式にできます。',
  '式ができると、表をずっとのばさなくても、□が100のときの△がすぐに求められます。逆に、△から□を求めることもできます。',
  'まちがえやすいところ：□が1のときの△（たとえば4）を見て「△ ＝ 4 × □」としないこと。□が2・3のときにも合っているか、たしかめます。'],
 gen(l,g){
  const o=g.p(V8)(g),x0=o.x0??1,xs=[0,1,2,3,4].map(i=>x0+i),ys=xs.map(x=>vF(o,x)),dir=o.dec?'へり':'ふえ';
  const XL=vLab(o.X,o.xu,'□'),YL=vLab(o.Y,o.yu,'△'),def=o.X==='□'?'':`${o.X}を□${o.xu}、${o.Y}を△${o.yu}とします。`;
  const fig=(hide)=>tbl([[XL,...xs],[YL,...ys.map((y,i)=>i===hide?'？':y)]],Math.max(150,Math.min(250,17*XL.length+20,17*YL.length+20)),56);
  const exE=`△ ＝ ${vE(o,'□')}`;
  if(l===1){const t=g.p(['blank','step','ext']);
   if(t==='blank'){const h=g.i(2,4);return{q:o.w+def+'下の表の「？」に入る数を求めましょう。',ans:ys[h],unit:o.yu,fig:fig(h),showFig:1,hint:'□が1ふえると、△はいくつかわる？',
    ex:[`表を横に見ると、□が1ふえるごとに、△は${o.a}ずつ${dir}ます。${o.why}`,`${ys[h-1]} ${o.dec?'−':'＋'} ${o.a} ＝ ${ys[h]}`,`式にすると ${exE}。□に${xs[h]}を入れても ${vE(o,xs[h])} ＝ ${ys[h]} になります。`]}}
   if(t==='step')return{q:o.w+def+`下の表のように、□が1ずつふえると、△はいくつずつ${dir}ますか。`,...ops(g,o.dec?ys[0]:ys[1],o.dec?ys[1]:ys[0],'-'),ans:o.a,unit:o.yu,fig:fig(-1),showFig:1,hint:'となりどうしの△の差を見よう。',
    ex:[`となりどうしの△をくらべると　${o.dec?`${ys[0]} − ${ys[1]}`:`${ys[1]} − ${ys[0]}`} ＝ ${o.a}`,`どこをくらべても${o.a}ずつ${dir}ています。${o.why}`]};
   const x=xs[4]+g.i(2,4);return{q:o.w+def+`□が${x}のとき、△はいくつですか。`,ans:vF(o,x),unit:o.yu,fig:fig(-1),showFig:1,hint:'表を右にのばしてみよう。',
    ex:[`□が1ふえるごとに、△は${o.a}ずつ${dir}ます。`,`表をのばすと　${[...Array(x-xs[4]+1)].map((_,i)=>vF(o,xs[4]+i)).join(' → ')}`,`式 ${exE} を使うと　${vE(o,x)} ＝ ${vF(o,x)}`]}}
  const R=`△ ＝ ${vE(o,'□')}`,d0=ys[0]-xs[0],W=o.dec?[`△ ＝ ${o.b} + ${o.a} × □`,`△ ＝ ${o.a} × □ − ${o.b}`,o.a===1?`△ ＝ □ − ${o.b}`:`△ ＝ ${o.b} − □`,`△ ＝ ${ys[1]} − ${o.a} × □`]
   :[`△ ＝ □ + ${d0}`,o.b?`△ ＝ ${o.a+o.b} × □`:`△ ＝ □ + ${o.a}`,o.b&&o.a!==o.b?`△ ＝ ${vE({a:o.b,b:o.a},'□')}`:`△ ＝ ${o.a+1} × □`,o.b?`△ ＝ ${o.a} × □ − ${o.b}`:`△ ＝ □ × □`];
  const C=choose(g,R,W);
  if(l===2){const kmax=o.dec?Math.floor(o.b/o.a):60,k=o.dec?g.i(Math.min(xs[4]+1,kmax),kmax):g.i(12,40);
   return{q:o.w+def+`□と△の関係を式に表して、□が${k}のときの△を求めましょう。`,...C,noEval:1,ask:'① □と△の関係を表す式は？',ans:vF(o,k),unit:o.yu,fig:fig(-1),showFig:1,hint:'□が1ふえると△はいくつかわる？ □が0なら△はいくつ？',
    ex:[`□が1ふえるごとに、△は${o.a}ずつ${dir}ます。${o.why}`,`だから ${R}（□が${xs[0]}のとき ${vE(o,xs[0])} ＝ ${ys[0]} で、表と合っています）`,`□ ＝ ${k}のとき　${vE(o,k)} ＝ ${vF(o,k)}`]}}
  /* ★3 △から□を求める */
  if(o.z&&g.r()<.4){const T0=o.b/o.a;return{q:o.w+def+`${o.z}のは、何${o.xu}後ですか。`,...choose(g,`${o.b} ÷ ${o.a}`,[`${o.b} − ${o.a}`,`${o.b} × ${o.a}`,`(${o.b} − ${o.a}) ÷ ${o.a}`]),ans:T0,unit:o.xu+'後',fig:fig(-1),showFig:1,hint:'△が0になるのは、□がいくつのとき？',
   ex:[`式は ${R}。${o.z}のは△が0になるときです。`,`${o.b} − ${o.a} × □ ＝ 0 なので　${o.a} × □ ＝ ${o.b}　→　□ ＝ ${o.b} ÷ ${o.a} ＝ ${T0}`,`たしかめ　${vE(o,T0)} ＝ 0`]}}
  const kmax=o.dec?Math.floor(o.b/o.a)-1:80,k=o.dec?g.i(Math.min(xs[4]+1,kmax),kmax):g.i(15,80),Yv=vF(o,k);
  const A1=o.a===1,aX=A1?'':o.a+' × ',dv=s=>A1?s:`(${s}) ÷ ${o.a}`;
  const rt=o.dec?dv(`${o.b} − ${Yv}`):o.b?dv(`${Yv} − ${o.b}`):`${Yv} ÷ ${o.a}`;
  const wr=o.dec?[dv(`${o.b} + ${Yv}`),`${Yv} ÷ ${o.a+1}`,`${o.b} − ${Yv}`,`${Yv} + ${o.a}`]:o.b?[`${Yv} ÷ ${o.a}`,dv(`${Yv} + ${o.b}`),`${Yv} − ${o.b}`,`${Yv} ÷ ${o.a+o.b}`]:[`${Yv} × ${o.a}`,`${Yv} − ${o.a}`,`${Yv} + ${o.a}`];
  return{q:o.w+def+`△が${Yv}になるのは、□がいくつのときですか。`,...choose(g,rt,wr),ans:k,unit:o.xu,fig:fig(-1),showFig:1,hint:'まず□と△の関係を式にしよう。',
   ex:[`□が1ふえるごとに△は${o.a}ずつ${o.dec?'へる':'ふえる'}ので　${R}`,o.dec?`${o.b} − ${aX}□ ＝ ${Yv}　→　${aX}□ ＝ ${o.b} − ${Yv} ＝ ${o.b-Yv}${A1?'':`　→　□ ＝ ${o.b-Yv} ÷ ${o.a} ＝ ${k}`}`:o.b?`${vE(o,'□')} ＝ ${Yv}　→　${aX}□ ＝ ${Yv} − ${o.b} ＝ ${Yv-o.b}${A1?'':`　→　□ ＝ ${Yv-o.b} ÷ ${o.a} ＝ ${k}`}`:`${o.a} × □ ＝ ${Yv}　→　□ ＝ ${Yv} ÷ ${o.a} ＝ ${k}`,`たしかめ　${vE(o,k)} ＝ ${Yv}`]}}},

/* ===== r0 簡単な割合 ===== */
{id:'r0',u:'rit',g:4,short:'何倍でくらべる',name:'かんたんな割合（何倍かでくらべる）',pre:['m3'],motto:'ふえた分（ちがい）ではなく、何倍になったかでくらべる',
 lib:['2つのもののふえ方をくらべるとき、ふえた分（ひき算のちがい）でくらべる方法と、<b>何倍になったか</b>（わり算）でくらべる方法があります。',
  'もとの大きさがちがうときは、<b>何倍か</b>でくらべるほうが、のび方の「らしさ」をよく表します。10cmが30cmになったゴム（3倍）は、20cmが40cmになったゴム（2倍）より、よくのびるといえます。',
  '何倍か ＝ のびたあとの長さ ÷ もとの長さ。もとの大きさを<b>1</b>とみたとき、のびたあとがいくつにあたるかを考えています。これが5年で習う「割合」のもとになる考えです。',
  '同じのび方（同じ倍）のゴムなら、もとの長さが2倍になれば、のびたあとの長さも2倍になります。'],
 gen(l,g){
  const s=g.p(R0),bs=()=>s.st*g.i(s.lo/s.st,s.hi/s.st),nm=g.sh(s.ns);
  if(l===1){const x=bs(),k=g.i(2,6),y=x*k,t=g.r()<.6;
   if(t)return{q:`${nm[0]}の${s.b}は${x}${s.u}で、${s.a}は${y}${s.u}です。${s.a}は、${s.b}の何倍ですか。`,...ops(g,y,x,'/'),ans:k,unit:'倍',fig:dline([[0,'0','0'],[1,`${x}${s.u}`,'1'],[k,`${y}${s.u}`,'？倍']],{tn:s.t,bn:'倍'}),hint:`${s.b}を1とみると？`,
    ex:[`${s.b}（${x}${s.u}）を<b>1</b>とみます。`,`${y} ÷ ${x} ＝ ${k}　なので${k}倍です。`,`${y} − ${x} ＝ ${y-x} は「ふえた分」で、何倍かではありません。`]};
   return{q:`${nm[0]}の${s.a}は、${s.b}${x}${s.u}の${k}倍でした。${s.a}は何${s.u}ですか。`,...ops(g,x,k,'*'),ans:y,unit:s.u,fig:dline([[0,'0','0'],[1,`${x}${s.u}`,'1'],[k,`？${s.u}`,`${k}倍`]],{tn:s.t,bn:'倍'}),hint:'もとの大きさの何倍？',
    ex:[`${s.b}の${k}倍なので、${x}の${k}つ分です。`,`${x} × ${k} ＝ ${y}${s.u}`]}}
  const pair=()=>{let x1,x2,k1,k2,tr=0;do{x1=bs();x2=bs();k1=g.i(3,5);k2=g.i(2,k1-1);tr++}while((x1>=x2||x1*(k1-1)>x2*(k2-1))&&tr<500);if(tr>=500){x1=s.st*2;x2=s.st*4;k1=3;k2=2}return{x1,x2,k1,k2,y1:x1*k1,y2:x2*k2}};
  if(l===2){const p=pair(),sw=g.r()<.5,A=sw?{x:p.x2,y:p.y2,k:p.k2}:{x:p.x1,y:p.y1,k:p.k1},B=sw?{x:p.x1,y:p.y1,k:p.k1}:{x:p.x2,y:p.y2,k:p.k2},w=A.k>B.k?0:1,d1=A.y-A.x,d2=B.y-B.x;
   return{q:`${nm[0]}は${s.b}${A.x}${s.u}、${s.a}${A.y}${s.u}です。${nm[1]}は${s.b}${B.x}${s.u}、${s.a}${B.y}${s.u}です。何倍になったかでくらべると、どちらのほうが${s.big}といえますか。`,
    ...choose(g,`${s.a} ÷ ${s.b} でくらべる`,[`${s.a} − ${s.b} でくらべる`,`${s.a}の大きいほうでくらべる`,`${s.b}の小さいほうでくらべる`]),ask:'① どうやってくらべる？',kind:'くらべ方',pick:{opts:[nm[0],nm[1]],a:w},
    fig:tbl([['',s.b,s.a],[nm[0],`${A.x}${s.u}`,`${A.y}${s.u}`],[nm[1],`${B.x}${s.u}`,`${B.y}${s.u}`]],150,160),showFig:1,hint:'それぞれ、もとの何倍になった？',
    ex:[`${nm[0]}　${A.y} ÷ ${A.x} ＝ ${A.k}倍、${nm[1]}　${B.y} ÷ ${B.x} ＝ ${B.k}倍`,`何倍かでくらべると、<b>${nm[w]}</b>のほうが${s.big}といえます。`,d1===d2?`ふえた分は どちらも ${d1}${s.u}で同じなので、ちがいでくらべると決められません。`:`ふえた分（${nm[0]} ${d1}${s.u}、${nm[1]} ${d2}${s.u}）でくらべると、答えが逆になってしまいます。もとの大きさがちがうときは何倍かでくらべます。`]}}
  const t=g.p(['rev','three','bb','same']);
  if(t==='rev'){const x=bs(),k=g.i(2,6),y=x*k;return{q:`${nm[0]}の${s.a}は${y}${s.u}で、これは${s.b}の${k}倍です。${s.b}は何${s.u}ですか。`,...ops(g,y,k,'/'),ans:x,unit:s.u,fig:dline([[0,'0','0'],[1,`？${s.u}`,'1'],[k,`${y}${s.u}`,`${k}倍`]],{tn:s.t,bn:'倍'}),hint:`${s.b}を□とすると、□ × ${k} ＝ ${y}`,
   ex:[`${s.b}を□${s.u}とすると　□ × ${k} ＝ ${y}`,`□ ＝ ${y} ÷ ${k} ＝ ${x}${s.u}`,`たしかめ　${x} × ${k} ＝ ${y}`]}}
  if(t==='three'){let r,tr=0;do{r=[0,1,2].map(()=>({x:bs(),k:g.i(2,5)}));tr++}while((new Set(r.map(z=>z.k)).size<3||new Set(r.map(z=>z.x)).size<3||(()=>{const mk=r.reduce((a,b)=>a.k>b.k?a:b),md=r.reduce((a,b)=>a.x*(a.k-1)>b.x*(b.k-1)?a:b);return mk===md})())&&tr<800);
   r.forEach(z=>z.y=z.x*z.k);const w=r.indexOf(r.reduce((a,b)=>a.k>b.k?a:b));
   return{q:`3つの${s.t}を調べました。何倍になったかでくらべると、いちばん${s.big}といえるのはどれですか。`,pick:{opts:nm.slice(0,3),a:w},fig:tbl([['',s.b,s.a],...r.map((z,i)=>[nm[i],`${z.x}${s.u}`,`${z.y}${s.u}`])],150,160),showFig:1,hint:'それぞれ、もとの何倍？',
    ex:[r.map((z,i)=>`${nm[i]} ${z.y} ÷ ${z.x} ＝ ${z.k}倍`).join('、'),`いちばん大きいのは ${nm[w]}（${r[w].k}倍）。`,`ふえた分は ${r.map((z,i)=>`${nm[i]} ${z.y-z.x}${s.u}`).join('、')} で、ふえた分がいちばん大きいものとはちがいます。`]}}
  if(t==='bb'){let p,q;do{p=g.i(2,5);q=g.i(2,5)}while(p===2&&q===2);const inv=g.r()<.4,[a,b,c]=g.sh(['赤','青','白']);
   if(inv){const pq=p*q;return{q:`${a}いテープの長さは${c}いテープの${pq}倍、${b}いテープの長さは${c}いテープの${q}倍です。${a}いテープの長さは、${b}いテープの何倍ですか。`,...ops(g,pq,q,'/'),ans:p,unit:'倍',hint:`${c}いテープを1とすると、${a}は${pq}、${b}は${q}。`,
    ex:[`${c}いテープを<b>1</b>とすると、${a}いテープは${pq}、${b}いテープは${q}にあたります。`,`${b}いテープをもとにするので　${pq} ÷ ${q} ＝ ${p}倍`,`${pq} − ${q} ＝ ${pq-q} としないように。何倍かはわり算です。`]}}
   return{q:`${a}いテープの長さは${b}いテープの${p}倍、${b}いテープの長さは${c}いテープの${q}倍です。${a}いテープの長さは、${c}いテープの何倍ですか。`,...ops(g,p,q,'*'),ans:p*q,unit:'倍',hint:`${c}いテープを1とすると、${b}いテープは？`,
    ex:[`${c}いテープを<b>1</b>とすると、${b}いテープは${q}にあたります。`,`${a}いテープはその${p}倍なので　${q} × ${p} ＝ ${p*q}倍`,`${p} ＋ ${q} ＝ ${p+q}倍 ではありません。倍の倍は、かけ算です。`]}}
  const x1=bs(),k=g.i(2,5),y1=x1*k;let x3;do{x3=bs()}while(x3===x1);
  return{q:`${nm[0]}の${s.b}は${x1}${s.u}で、${s.a}は${y1}${s.u}でした。${nm[1]}も同じ倍だけ${s.v}とすると、${s.b}が${x3}${s.u}の${nm[1]}は、何${s.u}になりますか。`,...choose(g,`${y1} ÷ ${x1} × ${x3}`,[`${y1} − ${x1} + ${x3}`,`${y1} × ${x3}`,`${x3} ÷ ${x1} + ${y1}`]),ans:x3*k,unit:s.u,
   fig:dline([[0,'0','0'],[1,`${x1}${s.u} / ${x3}${s.u}`,'1'],[k,`${y1}${s.u} / ？`,'？倍']],{tn:s.t,bn:'倍'}),hint:`まず${nm[0]}が何倍になったかを求めよう。`,
   ex:[`${nm[0]}は　${y1} ÷ ${x1} ＝ ${k}倍 になりました。`,`${nm[1]}も${k}倍なので　${x3} × ${k} ＝ ${x3*k}${s.u}`,`ふえた分（${y1-x1}${s.u}）を同じにして ${x3} ＋ ${y1-x1} ＝ ${x3+y1-x1} とするのは「同じ倍」ではありません。`]}}},

/* ===== g10 正多角形と作図の手順 ===== */
{id:'g10',u:'kaku',g:5,max:4,short:'正多角形',name:'正多角形と作図の手順（プログラミング）',pre:['g2'],motto:'回る角は外側の角。ぐるっと一周で360°',
 lib:['正多角形は、円の中心のまわりの角（360°）を<b>等分</b>してかけます。正n角形なら、中心の角は 360 ÷ n。',
  '正n角形の1つの角は　180 ×（n − 2）÷ n。中心と2つの頂点でできる三角形は<b>二等辺三角形</b>なので、底の角は（180 − 中心の角）÷ 2。',
  '「まっすぐ進む → 左に□度回る」をくり返して正多角形をかくとき、<b>回る角は外側の角</b>です。1つの角（内側の角）ではありません。1周してもとの向きにもどるので、回る角の合計は360°。だから 回る角 ＝ 360 ÷ n、くり返す回数 ＝ 360 ÷ 回る角。',
  '回る角を144°のように大きくすると、2周・3周してもとにもどり、<b>星の形</b>になります。回る角の合計が360の倍数になったとき、もとの点・もとの向きにもどります。'],
 gen(l,g){const n=g.p(NG),c=360/n,I=180*(n-2)/n,s=g.i(3,9);
  if(l===1){const t=g.p(['c','i','b','n']);
   if(t==='c')return{q:`下の図のように、円の中心のまわりを等分して${NM[n]}をかきました。図の「？」の角（中心の角）は何度ですか。`,...ops(g,360,n,'/'),ans:c,unit:'度',fig:polyF(n,'c','？'),showFig:1,hint:'円の中心のまわりは何度？ それを何等分した？',
    ex:[`円の中心のまわりは<b>360°</b>。${NM[n]}は、これを${n}等分しています。`,`360 ÷ ${n} ＝ ${c}°`]};
   if(t==='i')return{q:`${NM[n]}の1つの角（図の「？」）は何度ですか。`,...choose(g,`180 × (${n} − 2) ÷ ${n}`,[`360 ÷ ${n}`,`180 × (${n} − 2)`,`180 ÷ ${n}`]),ans:I,unit:'度',fig:polyF(n,'i','？'),showFig:1,hint:`${n}角形の角の和は？`,
    ex:[`${n}角形は、1つの頂点から対角線をひくと三角形が${n} − 2 ＝ ${n-2}こできるので、角の和は 180 × ${n-2} ＝ ${180*(n-2)}°。`,`正多角形は角が全部等しいので　${180*(n-2)} ÷ ${n} ＝ ${I}°`,`中心の角（360 ÷ ${n} ＝ ${c}°）とまちがえないように。`]};
   if(t==='b')return{q:`下の図は、円の中心と${NM[n]}の2つの頂点を結んだものです。図の「？」の角は何度ですか。`,...choose(g,`(180 − 360 ÷ ${n}) ÷ 2`,[`180 − 360 ÷ ${n}`,`360 ÷ ${n} ÷ 2`,`(180 − ${n}) ÷ 2`]),ans:(180-c)/2,unit:'度',fig:polyF(n,'b','？'),showFig:1,hint:'中心から頂点までの長さは、どれも同じ（円の半径）。',
    ex:[`中心から頂点までは円の半径で同じ長さなので、この三角形は<b>二等辺三角形</b>。中心の角は 360 ÷ ${n} ＝ ${c}°。`,`のこりの2つの角は等しいので　(180 − ${c}) ÷ 2 ＝ ${fmt((180-c)/2)}°`,`この角を2つあわせると、${NM[n]}の1つの角（${I}°）になります。`]};
   return{q:`円の中心のまわりの角を${c}°ずつに等分し、円と交わる点を順に結ぶと、正多角形ができました。何角形ですか。`,...ops(g,360,c,'/'),ans:n,unit:'角形',fig:polyF(n,'c',c+'°'),hint:'360°を何こに分けた？',
    ex:[`中心のまわりの360°を${c}°ずつに分けると、360 ÷ ${c} ＝ ${n}こに分かれます。`,`点が${n}こできるので、${NM[n]}です。`]}}
  if(l===2){const t=g.p(['turn','rep','per','int']);
   const prog=x=>`「まっすぐ${s}cm進む → 左に${x}度回る」`;
   if(t==='turn')return{q:`${prog('□')}を何回かくり返して、${NM[n]}をかきます。□に入る数はいくつですか。`,...choose(g,`360 ÷ ${n}`,[`180 × (${n} − 2) ÷ ${n}`,`180 ÷ ${n}`,`360 ÷ (${n} − 2)`]),ans:c,unit:'度',fig:turtleF(c,n,{solid:2,turn:'？°',side:s+'cm'}),showFig:1,hint:'回るのは、図の点線（まっすぐのばした線）からの角です。',
    ex:['回る角は、進んできた向き（点線）からの角＝<b>外側の角</b>です。1つの角（内側の角）ではありません。',`${n}回回ると1周してもとの向きにもどるので、合計は360°。　360 ÷ ${n} ＝ ${c}°`,`${NM[n]}の1つの角 ${I}° とたすと ${c} ＋ ${I} ＝ 180° になります（一直線）。`]};
   if(t==='rep')return{q:`${prog(c)}を、はじめの点にもどるまでくり返します。何回くり返すと、もとの点にもどりますか。`,...ops(g,360,c,'/'),ans:n,unit:'回',fig:turtleF(c,n,{solid:2,turn:c+'°',side:s+'cm'}),showFig:1,hint:'1周すると、回った角の合計は何度？',
    ex:[`もとの点・もとの向きにもどるとき、回った角の合計は<b>360°</b>です。`,`360 ÷ ${c} ＝ ${n}回。できる形は${NM[n]}です。`]};
   if(t==='per')return{q:`${prog(c)}を、はじめの点にもどるまでくり返しました。かいた線の長さは全部で何cmですか。`,...choose(g,`360 ÷ ${c} × ${s}`,[`${c} × ${s}`,`180 ÷ ${c} × ${s}`,`360 × ${s}`]),ans:n*s,unit:'cm',fig:turtleF(c,n,{solid:2,turn:c+'°',side:s+'cm'}),showFig:1,hint:'まず、何回くり返すかを考えよう。',
    ex:[`回る角の合計が360°になるともどるので、くり返す回数は 360 ÷ ${c} ＝ ${n}回。`,`1回に${s}cm進むので　${s} × ${n} ＝ ${n*s}cm（${NM[n]}のまわりの長さ）`]};
   return{q:`1つの角が${I}°の正多角形を、${prog('□')}をくり返してかきます。□に入る数はいくつですか。`,...choose(g,`180 − ${I}`,[`360 − ${I}`,`${I}`,`${I} ÷ 2`]),ans:c,unit:'度',fig:turtleF(c,n,{solid:2,turn:'？°',side:s+'cm'}),showFig:1,hint:'まっすぐのばした線（点線）と、内側の角をあわせると何度？',
    ex:[`回る角は、点線（まっすぐのばした線）からの角。内側の角とあわせると一直線で<b>180°</b>。`,`180 − ${I} ＝ ${c}°`,`360 ÷ ${c} ＝ ${n}なので、${NM[n]}になります。`]}}
  if(l===3){const t=g.p(['f','shape','both']);
   if(t==='f')return{q:`「まっすぐ${s}cm進む → 左に${c}度回る」を、はじめの点にもどるまでくり返します。何回くり返しますか。また、かいた線の長さは全部で何cmですか。`,fields:[{u:'回',a:n},{u:'cm',a:n*s}],fig:turtleF(c,n,{solid:1,turn:c+'°',side:s+'cm'}),showFig:1,hint:'回る角の合計が360°になるまで。',
    ex:[`回る角の合計が360°になるともとにもどるので　360 ÷ ${c} ＝ ${n}回`,`線の長さは　${s} × ${n} ＝ ${n*s}cm`,`できる形は${NM[n]}です。`]};
   if(t==='shape'){const trap=NG.find(m=>180*(m-2)/m===c&&m!==n),others=g.sh(NG.filter(m=>m!==n&&m!==trap)).slice(0,trap?2:3),P=pk(g,NM[n],[...(trap?[NM[trap]]:[]),...others.map(m=>NM[m])]);
    return{q:`「まっすぐ${s}cm進む → 左に${c}度回る」をくり返すと、どんな形がかけますか。`,pick:P,fig:turtleF(c,n,{solid:2,turn:c+'°',side:s+'cm'}),showFig:1,hint:'回る角は外側の角。360°を回る角でわると？',
     ex:[`回る角（外側の角）が${c}°なので、360 ÷ ${c} ＝ ${n}回でもとにもどります。`,`辺が${n}本の<b>${NM[n]}</b>です。`,trap?`1つの角が${c}°の形（${NM[trap]}）とまちがえないように。回る角は内側の角ではありません。`:`${NM[n]}の1つの角は ${I}°で、回る角 ${c}° とあわせると180°です。`]}}
   return{q:`1つの角が${I}°の正多角形を、「まっすぐ${s}cm進む → 左に□度回る」をくり返してかきます。何度回って、何回くり返せばよいですか。`,fields:[{u:'度回って',a:c},{u:'回くり返す',a:n}],hint:'まっすぐのばした線と内側の角で180°。',
    ex:[`回る角は　180 − ${I} ＝ ${c}°`,`回る角の合計が360°でもとにもどるので　360 ÷ ${c} ＝ ${n}回`,`${NM[n]}です。たしかめ：${NM[n]}の1つの角は 180 × ${n-2} ÷ ${n} ＝ ${I}°`]}}
  /* ★4 星形 */
  const a=g.p(STAR),m=360/gcd(a,360),k=a*m/360,t=g.p(['rep','tip','tot']),fig=turtleF(a,m,{turn:a+'°'});
  const P=`「まっすぐ${s}cm進む → 左に${a}度回る」`;
  if(t==='rep')return{q:`${P}を、はじめの点にもどるまでくり返すと、下の図のような星の形になりました。何回くり返しましたか。`,ans:m,unit:'回',fig:turtleF(a,m,{turn:a+'°',solid:2}),showFig:1,hint:'回った角の合計が、360の倍数になるのはいつ？',
   ex:[`もとの点・もとの向きにもどるのは、回った角の合計が<b>360の倍数</b>になったときです。`,`${a} × □ が はじめて360の倍数になるのは □ ＝ ${m}（${a} × ${m} ＝ ${a*m} ＝ 360 × ${k}）。`,`${k}周してもどるので、星の形になります。答えは${m}回。`]};
  if(t==='tip')return{q:`${P}をくり返して、下の図のような星の形をかきました。星の先の1つの角は何度ですか。`,...choose(g,`180 − ${a}`,[`360 − ${a}`,`${a} − 90`,`360 ÷ ${m}`]),ans:180-a,unit:'度',fig,showFig:1,hint:'回る角と先の角をあわせると、何度になる？',
   ex:['先の角は、まっすぐのばした線と、回ったあとの線の間の角の<b>残り</b>です。',`一直線は180°なので　180 − ${a} ＝ ${180-a}°`,`どの先も同じ角度です。全部で${m}こあります。`]};
  return{q:`${P}を、はじめの点にもどるまでくり返して、下の図の星の形をかきました。回った角度の合計は何度ですか。また、それは何回転分ですか。`,fields:[{u:'度',a:a*m},{u:'回転',a:k}],fig,showFig:1,hint:'何回くり返したかを先に考えよう。',
   ex:[`回った角の合計が360の倍数になったとき、もとにもどります。${a} × ${m} ＝ ${a*m} ＝ 360 × ${k} なので、${m}回くり返します。`,`合計 ${a*m}°で、${a*m} ÷ 360 ＝ ${k}回転分。`,`正多角形は1回転（360°）でもどりますが、星の形は${k}回転してもどります。`]}}},

/* ===== n7 数の感覚 ===== */
{id:'n7',u:'keisan',g:'J',max:4,short:'数の感覚',name:'数の感覚（数の形を見ぬいて計算）',pre:['c9'],motto:'計算する前に、数の形を見る',
 lib:['入試では、そのまま計算するとたいへんな問題が、<b>数の形</b>を見ぬくと一瞬で解けることがよくあります。25 × 4 ＝ 100、125 × 8 ＝ 1000、37 × 3 ＝ 111、7 × 11 × 13 ＝ 1001 は覚えておきます。',
  '0.125 ＝ 1/8、0.375 ＝ 3/8、0.625 ＝ 5/8、0.875 ＝ 7/8。小数を分数になおすと、わり算で楽になります。11 × 11 ＝ 121 から 25 × 25 ＝ 625 までの<b>平方数</b>も覚えておくと、12 × 13 ＝ 156 のような積にも気づけます。',
  '<b>わりきれるかの見分け方</b>：3は各位の和が3の倍数、9は各位の和が9の倍数、4は下2けたが4の倍数、11は（千の位 ＋ 十の位）−（百の位 ＋ 一の位）が0か11の倍数。',
  '1/(2×3) ＝ 1/2 − 1/3 のように、分数を<b>ひき算に分ける</b>と、となりどうしが消えて、長いたし算が一気に計算できます。'],
 gen(l,g){
  if(l===1){const t=g.p(['25','dec','sq','frac']);
   if(t==='25'){const[b,m]=g.p([[25,4],[25,4],[125,8],[50,2]]),k=g.i(3,b===125?12:24),x=m*k;
    return{q:`くふうして計算しましょう。　${b} × ${x}`,...choose(g,`${b} × ${m} × ${k}`,[`${b} × ${m} + ${k}`,`${b} + ${m} × ${k}`,`${b} × ${k}`]),ask:'① どう考えると楽かな？',ans:b*x,unit:'',
     ex:[`${x} ＝ ${m} × ${k} と見ます。${b} × ${m} ＝ ${b*m} のように、きりのよい数ができるからです。`,`${b} × ${x} ＝ ${b} × ${m} × ${k} ＝ ${b*m} × ${k} ＝ ${b*x}`,`「${b}を見たら、${m}をさがす」とおぼえよう。`]}}
   if(t==='dec'){const[d,nu,de]=g.p(DEC),k=g.i(2,12),m=de*k;
    return{q:`くふうして計算しましょう。　${fmt(d)} × ${m}`,...(nu===1?choose(g,`${m} ÷ ${de}`,[`${m} × ${de}`,`${m} ÷ ${de} × 10`,`${m} ÷ ${de} ÷ 10`]):choose(g,`${m} ÷ ${de} × ${nu}`,[`${m} × ${de} ÷ ${nu}`,`${m} ÷ ${nu} × ${de}`,`${m} ÷ ${de}`])),ask:'① どう考えると楽かな？',ans:nu*k,unit:'',
     ex:[`${fmt(d)} ＝ ${nu}/${de}（1を${de}等分した${nu}こ分）です。`,nu===1?`${fmt(d)} × ${m} ＝ ${m} ÷ ${de} ＝ ${k}`:`${fmt(d)} × ${m} ＝ ${m} ÷ ${de} × ${nu} ＝ ${k} × ${nu} ＝ ${nu*k}`,`小数のかけ算の筆算をするより、分数になおすとずっと速いです。`]}}
   if(t==='sq'){const k=g.i(11,25);return{q:`□ × □ ＝ ${k*k}　（□には同じ数が入ります）。□に入る数はいくつですか。`,ans:k,unit:'',hint:`一の位が${(k*k)%10}になるのは、一の位がいくつの数？`,
    ex:[`${k-1} × ${k-1} ＝ ${(k-1)*(k-1)}、${k} × ${k} ＝ ${k*k}、${k+1} × ${k+1} ＝ ${(k+1)*(k+1)}`,`答えは${k}。11 × 11 から 25 × 25 までの平方数は、覚えておくと入試で役に立ちます。`]}}
   const[d,nu,de]=g.p(DEC);return{q:`${fmt(d)} を分数で表しましょう（いちばんかんたんな形で）。`,frac:1,ans:d,ansText:`${nu}/${de}`,unit:'',hint:'1/8 ＝ 0.125 をもとに考えよう。',
    ex:[`1/${de} ＝ 1 ÷ ${de} ＝ ${fmt(1/de)}。${nu>1?`${fmt(d)} はその${nu}こ分なので ${nu}/${de}。`:''}`,`${fmt(d)} ＝ ${nu}/${de}。0.125・0.375・0.625・0.875 は 1/8 の何こ分かで覚えます。`]}}
  if(l===2){const t=g.p(['cons','div','near','fact']);
   if(t==='cons'){const k=g.i(11,30);return{q:`となりあう2つの整数（${'例：5と6'}）をかけると ${k*(k+1)} になりました。小さいほうの整数はいくつですか。`,ans:k,unit:'',hint:'同じ数どうしをかけた数（平方数）で、近いものは？',
    ex:[`となりあう2つの数の積は、平方数に近くなります。${k} × ${k} ＝ ${k*k} が近い。`,`${k} × ${k+1} ＝ ${k*k} ＋ ${k} ＝ ${k*(k+1)}　なので、小さいほうは${k}。`,'156 ＝ 12 × 13、210 ＝ 14 × 15 などは、見たらすぐ気づけるようにしておこう。']}}
   if(t==='div'){const d=g.p([3,4,9,11]),r=d*g.i(Math.ceil(1000/d),Math.floor(9999/d)),OF={3:[1,2,4,-1,5],9:[3,6,-3,1,12],4:[2,6,10,-2,14],11:[1,10,-1,100,-10]}[d];
    const w=g.sh(OF.map(x=>r+x).filter(x=>x>=1000&&x<=9999&&x%d)).slice(0,3),P=pk(g,String(r),w.map(String));
    const dg=String(r).split('').map(Number),s1=dg[0]+dg[2],s2=dg[1]+dg[3],rule={3:`各位の数の和が ${dg.join(' + ')} ＝ ${sum(dg)} で、3の倍数`,9:`各位の数の和が ${dg.join(' + ')} ＝ ${sum(dg)} で、9の倍数`,4:`下2けたが ${r%100} で、4の倍数`,11:`千の位＋十の位が ${dg[0]} + ${dg[2]} ＝ ${s1}、百の位＋一の位が ${dg[1]} + ${dg[3]} ＝ ${s2} で、その差 ${Math.abs(s1-s2)} が0か11の倍数`}[d];
    return{q:`次の数のうち、${d}でわりきれるものはどれですか。（わり算をしないで見分けよう）`,pick:P,hint:{3:'各位の数をたしてみよう。',9:'各位の数をたしてみよう。',4:'下2けただけを見よう。',11:'千の位＋十の位 と 百の位＋一の位 をくらべよう。'}[d],
     ex:[{3:'3の倍数は、各位の数の和が3の倍数。',9:'9の倍数は、各位の数の和が9の倍数（3の倍数でも9の倍数とはかぎらない）。',4:'4の倍数は、下2けたが4の倍数（100は4でわりきれるから）。',11:'11の倍数は、（千の位 ＋ 十の位）−（百の位 ＋ 一の位）が0か11の倍数。'}[d],`${r} は ${rule}。`,`たしかめ　${r} ÷ ${d} ＝ ${r/d}`]}}
   if(t==='near'){const ty=g.p(['999','101','1001']);
    if(ty==='999'){const k=g.i(12,99);return{q:`くふうして計算しましょう。　999 × ${k}`,...choose(g,`1000 × ${k} − ${k}`,[`1000 × ${k} − 1`,`1000 × ${k} + ${k}`,`100 × ${k} − ${k}`]),ask:'① どう考えると楽かな？',ans:999*k,unit:'',
     ex:[`999 ＝ 1000 − 1 と見ます。`,`999 × ${k} ＝ 1000 × ${k} − 1 × ${k} ＝ ${1000*k} − ${k} ＝ ${999*k}`,`1だけでなく、<b>${k}をひく</b>ことに注意。`]}}
    if(ty==='101'){const k=g.i(12,99);return{q:`くふうして計算しましょう。　${k} × 101`,...choose(g,`${k} × 100 + ${k}`,[`${k} × 100 + 1`,`${k} × 100 − ${k}`,`${k} × 10 + ${k}`]),ask:'① どう考えると楽かな？',ans:101*k,unit:'',
     ex:['101 ＝ 100 ＋ 1 と見ます。',`${k} × 101 ＝ ${k} × 100 ＋ ${k} ＝ ${101*k}`,`2けたの数に101をかけると、「${k}${k}」のように同じ数が2回ならびます。`]}}
    const k=g.i(102,987);return{q:`くふうして計算しましょう。　${k} × 1001`,...choose(g,`${k} × 1000 + ${k}`,[`${k} × 1000 + 1`,`${k} × 100 + ${k}`,`${k} × 1000 − ${k}`]),ask:'① どう考えると楽かな？',ans:1001*k,unit:'',
     ex:['1001 ＝ 1000 ＋ 1 と見ます。',`${k} × 1001 ＝ ${k*1000} ＋ ${k} ＝ ${1001*k}`,`3けたの数に1001をかけると「${k}${k}」と同じ数が2回ならびます。`]}}
   const[a,b,p]=g.p(FACT),j=g.i(2,9);return{q:`${a} × ${b} ＝ ${p} を使って計算しましょう。　${a} × ${b*j}`,...choose(g,`${p} × ${j}`,[`${p} + ${j}`,`${p} × ${b*j}`,`${a} × ${b} + ${j}`]),ask:'① どう考えると楽かな？',ans:p*j,unit:'',
    ex:[`${b*j} ＝ ${b} × ${j} と見ます。`,`${a} × ${b*j} ＝ ${a} × ${b} × ${j} ＝ ${p} × ${j} ＝ ${p*j}`]}}
  if(l===3){const t=g.p(['tele','1001','cons']);
   if(t==='tele'){const a=g.i(1,4),m=a+g.i(3,8),ts=[];for(let i=a;i<=m;i++)ts.push(`1/${i*(i+1)}`);const nu=m+1-a,de=a*(m+1);
    return{q:`くふうして計算しましょう。<br>${teleS(ts)}`,...choose(g,`1 ÷ ${a} − 1 ÷ ${m+1}`,[`1 ÷ ${a} + 1 ÷ ${m+1}`,`1 ÷ ${a} − 1 ÷ ${m}`,`${m-a+1} ÷ ${m*(m+1)}`]),ask:'① どうまとめる？',frac:1,ans:nu/de,ansText:fr(nu,de),unit:'',hint:`1/${a*(a+1)} ＝ 1/${a} − 1/${a+1} のように分けてみよう。`,
     ex:[`1/${a*(a+1)} ＝ 1/${a} − 1/${a+1}、1/${(a+1)*(a+2)} ＝ 1/${a+1} − 1/${a+2}、… のように、それぞれをひき算に分けます（${a}×${a+1} の分母は、${a}と${a+1}に分ける）。`,`たすと、となりどうしが消えて、はじめの 1/${a} と さいごの 1/${m+1} だけがのこります。`,`1/${a} − 1/${m+1} ＝ ${fr(nu,de)}`]}}
   if(t==='1001'){const k=g.i(102,987),d=g.p([7,11,13,77,91,143]),q=1001/d,N=k*1001;
    return{q:`くふうして計算しましょう。　${N} ÷ ${d}`,...choose(g,`${k} × ${q}`,[7,11,13,77,91,143].filter(x=>x!==q).slice(0,3).map(x=>`${k} × ${x}`)),ask:'① どう考えると楽かな？',ans:k*q,unit:'',hint:'1001 ＝ 7 × 11 × 13',
     ex:[`${N} ＝ ${k} × 1001 で、1001 ＝ 7 × 11 × 13 です。`,`${N} ÷ ${d} ＝ ${k} × 1001 ÷ ${d} ＝ ${k} × ${q} ＝ ${k*q}`,'「abcabc」の形の6けたの数は、7でも11でも13でもわりきれます。']}}
   const n=g.p([3,5]),mid=g.i(12,80),N=n*mid,h=(n-1)/2;return{q:`となりあう${n}つの整数をたすと ${N} になりました。いちばん小さい数はいくつですか。`,...choose(g,`${N} ÷ ${n} − ${h}`,[`${N} ÷ ${n}`,`(${N} − ${n}) ÷ ${n}`,`${N} ÷ ${n} − ${n-1}`]),ans:mid-h,unit:'',hint:'真ん中の数は、平均と同じ。',
    ex:[`となりあう${n}つの数は、真ん中の数をはさんで左右に同じだけちがうので、<b>真ん中の数 ＝ 平均</b>です。`,`真ん中は ${N} ÷ ${n} ＝ ${mid}。いちばん小さい数は ${mid} − ${h} ＝ ${mid-h}`,`たしかめ　${[...Array(n)].map((_,i)=>mid-h+i).join(' + ')} ＝ ${N}`]}}
  /* ★4 */
  const t=g.p(['sqd','odd','tele2','d11']);
  if(t==='sqd'){const a=10*g.i(2,10),b=g.i(1,9);return{q:`くふうして計算しましょう。　${a+b} × ${a-b}`,...choose(g,`${a} × ${a} − ${b} × ${b}`,[`${a} × ${a} + ${b} × ${b}`,`${a} × ${a} − ${b}`,`${a} × ${a}`]),ask:'① どう考えると楽かな？',ans:(a+b)*(a-b),unit:'',hint:`${a+b} と ${a-b} の真ん中は？`,
   ex:[`${a+b} と ${a-b} は、どちらも ${a} から ${b} だけはなれています。`,`(${a} ＋ ${b}) × (${a} − ${b}) ＝ ${a} × ${a} − ${b} × ${b} ＝ ${a*a} − ${b*b} ＝ ${(a+b)*(a-b)}`,`たて${a+b}・横${a-b}の長方形は、1辺${a}の正方形から、1辺${b}の正方形を取ったのと同じ面積になります（はみ出た部分を動かすと分かる）。`]}}
  if(t==='odd'){const n=g.i(6,20);return{q:`くふうして計算しましょう。　1 ＋ 3 ＋ 5 ＋ … ＋ ${2*n-1}`,...choose(g,`${n} × ${n}`,[`${2*n-1} × ${n}`,`${n} × ${n+1}`,`(1 + ${2*n-1}) × ${2*n-1} ÷ 2`]),ask:'① どうまとめる？',ans:n*n,unit:'',hint:'1、1＋3、1＋3＋5、… はいくつ？',
   ex:[`1 ＝ 1×1、1＋3 ＝ 2×2、1＋3＋5 ＝ 3×3 …。1から順に奇数をたすと、平方数になります（L字の形を重ねると正方形になる）。`,`1 から ${2*n-1} までの奇数は (${2*n-1} ＋ 1) ÷ 2 ＝ ${n}こ。`,`だから ${n} × ${n} ＝ ${n*n}`]}}
  if(t==='tele2'){const m=g.i(4,12),ts=[];for(let i=1;i<=m;i++)ts.push(`1/${(2*i-1)*(2*i+1)}`);
   return{q:`くふうして計算しましょう。<br>${teleS(ts)}`,...choose(g,`(1 − 1 ÷ ${2*m+1}) ÷ 2`,[`1 − 1 ÷ ${2*m+1}`,`(1 − 1 ÷ ${2*m-1}) ÷ 2`,`(1 + 1 ÷ ${2*m+1}) ÷ 2`]),ask:'① どうまとめる？',frac:1,ans:m/(2*m+1),ansText:fr(m,2*m+1),unit:'',hint:'1/3 − 1/5 はいくつ？ 1/15 の何倍？',
    ex:[`1/3 − 1/5 ＝ 2/15 なので、1/15 ＝ (1/3 − 1/5) ÷ 2。分母が2ちがいのときは、ひき算に分けて÷2します。`,`全部分けてたすと、となりどうしが消えて (1 − 1/${2*m+1}) ÷ 2 がのこります。`,`(1 − 1/${2*m+1}) ÷ 2 ＝ ${2*m}/${2*m+1} ÷ 2 ＝ ${fr(m,2*m+1)}`]}}
  let a,b,c,x,tr=0;do{a=g.i(1,9);b=g.i(0,9);c=g.i(0,9);x=(((a+b-c)%11)+11)%11;tr++}while(x>9&&tr<100);if(x>9){a=3;b=5;c=2;x=6}
  return{q:`4けたの数「${a}□${b}${c}」が11でわりきれるとき、□に入る数字はいくつですか。`,ans:x,unit:'',hint:'（千の位＋十の位）−（百の位＋一の位）を考えよう。',
   ex:['11の倍数は、（千の位 ＋ 十の位）−（百の位 ＋ 一の位）が0か11の倍数になります（1000 ＝ 1001 − 1、100 ＝ 99 ＋ 1、10 ＝ 11 − 1 だから）。',`(${a} ＋ ${b}) と (□ ＋ ${c}) の差が0か11の倍数。□ ＝ ${x} のとき ${a+b} と ${x+c} で、差は ${Math.abs(a+b-x-c)}。`,`たしかめ　${a}${x}${b}${c} ÷ 11 ＝ ${(a*1000+x*100+b*10+c)/11}`]}}},

/* ===== j3 グラフをかき足す ===== */
{id:'j3',u:'ugoki',g:'J',short:'変わり目',name:'グラフをかき足す（変わり目の点を見つける）',pre:['j2'],motto:'変わり目は「何かが起きた時」。時間と量を両方そろえる',
 lib:['とちゅうまでかいてあるグラフを完成させる問題では、「次に何が起きるか（速さが変わる・止まる・いっぱいになる・しきりをこえる）」を文章から見つけ、その<b>変わり目の点（時間, 量）</b>を計算します。',
  '変わり目と変わり目の間は、まっすぐな線（一定の割合）です。区間ごとに　ふえた量 ＝ 1分あたりの量 × 時間。',
  '<b>しきりのある水そう</b>では、水を入れているがわの深さは、しきりの高さまで上がると、反対がわがしきりの高さになるまで<b>横ばい</b>になり、そのあと全体で上がる（上がり方はゆるやかになる）。',
  '<b>おもりのある水そう</b>は、おもりの高さまでは水の入る底面積が小さいので速く上がり、おもりの高さをこえるとゆっくりになります。'],
 gen(l,g){
  const tq=`グラフの次の変わり目（折れ目）の点を答えましょう。`;
  if(l===1){const t=g.p(['rate','rest','drain','fast']),nm=g.p(['ゆい','そうた','はるか','けんと']);
   if(t==='rate'){const p=g.i(2,6),t1=g.i(3,10),m=g.i(3,10);let q;do{q=g.i(1,8)}while(q===p);const V1=p*t1,V2=V1+q*m,TT=t1+m;
    return{q:`空の水そうに、はじめの${t1}分間は毎分${p}Lずつ水を入れ、そのあと毎分${q}Lにかえて${m}分間入れて、水を止めました。グラフは、とちゅうまでかいたものです。${tq}`,fields:[{u:'分後',a:TT},{u:'L',a:V2}],
     fig:grf({xm:TT*1.25,ym:Math.max(V2,V1)*1.25,xl:'時間（分）',yl:'水の量（L）',xt:[[t1,t1]],yt:[[V1,V1]],gd:[[t1,V1]],ls:[[[0,0],[t1,V1]]]}),showFig:1,hint:'次に起きることは何？ そのとき何分後で、何L？',
     ex:[`次の変わり目は、水を止めたときです。時間は ${t1} ＋ ${m} ＝ ${TT}分後。`,`${t1}分後の${V1}Lから、毎分${q}Lで${m}分ふえるので　${V1} ＋ ${q} × ${m} ＝ ${V2}L`,`点（${TT}分後、${V2}L）まで線をのばし、そのあとは横にまっすぐです。`]}}
   if(t==='rest'){const a=g.p([50,60,70,80]),t1=g.i(4,12),r=g.i(3,10),D=a*t1;return{q:`${nm}さんは家から分速${a}mで${t1}分歩いたところで、${r}分休みました。グラフは、とちゅうまでかいたものです。${tq}`,fields:[{u:'分後',a:t1+r},{u:'m',a:D}],
     fig:grf({xm:(t1+r)*1.6,ym:D*1.6,xl:'時間（分）',yl:'家からの道のり（m）',xt:[[t1,t1]],yt:[[D,D]],gd:[[t1,D]],ls:[[[0,0],[t1,D]]]}),showFig:1,hint:'休んでいる間、道のりはどうなる？',
     ex:[`休んでいる間は道のりがかわらないので、グラフは<b>横にまっすぐ</b>です。`,`休み終わるのは ${t1} ＋ ${r} ＝ ${t1+r}分後で、道のりは${D}mのまま。`,`だから次の変わり目は（${t1+r}分後、${D}m）です。`]}}
   if(t==='drain'){let V,p,q,t1,TT,tr=0;do{p=g.i(2,6);q=p+g.i(1,6);t1=g.i(3,10);V=p*t1+q*g.i(3,10);TT=t1+(V-p*t1)/q;tr++}while(!Number.isInteger(TT)&&tr<50);const V1=V-p*t1;
    return{q:`${V}Lの水が入った水そうから、はじめの${t1}分間は毎分${p}Lずつ水をぬき、そのあと毎分${q}Lにふやして、水がなくなるまでぬきました。グラフは、とちゅうまでかいたものです。${tq}`,fields:[{u:'分後',a:TT},{u:'L',a:0}],
     fig:grf({xm:TT*1.25,ym:V*1.2,xl:'時間（分）',yl:'水の量（L）',xt:[[t1,t1]],yt:[[V,V],[V1,V1]],gd:[[t1,V1]],ls:[[[0,V],[t1,V1]]]}),showFig:1,hint:`${t1}分後にのこっている水は？`,
     ex:[`${t1}分後にのこっているのは　${V} − ${p} × ${t1} ＝ ${V1}L`,`これを毎分${q}Lでぬくと　${V1} ÷ ${q} ＝ ${TT-t1}分。　${t1} ＋ ${TT-t1} ＝ ${TT}分後`,`次の変わり目は、水がなくなる（${TT}分後、0L）の点です。`]}}
   let a,b,t1,D,TT,tr=0;do{a=g.p([50,60,70,80]);b=a+g.p([40,60,80,100,120]);t1=g.i(4,12);D=a*t1+b*g.i(3,10);TT=t1+(D-a*t1)/b;tr++}while(!Number.isInteger(TT)&&tr<50);
   return{q:`${nm}さんは家から${D}mはなれた駅へ向かいます。はじめは分速${a}mで${t1}分歩き、そのあとは分速${b}mで走って駅に着きました。グラフは、とちゅうまでかいたものです。${tq}`,fields:[{u:'分後',a:TT},{u:'m',a:D}],
    fig:grf({xm:TT*1.25,ym:D*1.2,xl:'時間（分）',yl:'家からの道のり（m）',xt:[[t1,t1]],yt:[[a*t1,a*t1],[D,D]],gd:[[t1,a*t1]],ls:[[[0,0],[t1,a*t1]]]}),showFig:1,hint:'走った道のりは何m？',
    ex:[`歩いた道のりは ${a} × ${t1} ＝ ${a*t1}m。のこりは ${D} − ${a*t1} ＝ ${D-a*t1}m。`,`走った時間は ${D-a*t1} ÷ ${b} ＝ ${TT-t1}分なので、着くのは ${t1} ＋ ${TT-t1} ＝ ${TT}分後。`,`次の変わり目は（${TT}分後、${D}m）。かたむきは歩いたときより急になります。`]}}
  /* しきりのある水そう */
  const part=()=>{for(let tr=0;tr<3000;tr++){const A1=100*g.i(2,8),A2=100*g.i(2,10),hp=g.i(5,20),H=hp+g.i(5,20),q=g.p([100,200,250,300,400,500,600,800]);
    const t1=A1*hp/q,t2=(A1+A2)*hp/q,t3=(A1+A2)*H/q;if([t1,t2,t3].every(Number.isInteger)&&t1>=2&&t2-t1>=2&&t3-t2>=2&&t3<=60)return{A1,A2,hp,H,q,t1,t2,t3}}
    return{A1:200,A2:300,hp:12,H:30,q:300,t1:8,t2:20,t3:50}};
  const partFig=(o,X0,Y0)=>{const w=110,th=150,xp=X0+w*o.A1/(o.A1+o.A2),yh=Y0-th*o.hp/o.H;return pl([[X0,Y0-th],[X0,Y0],[X0+w,Y0],[X0+w,Y0-th]])+ln(xp,Y0,xp,yh)+T(r1((X0+xp)/2),Y0+24,'A')+T(r1((xp+X0+w)/2),Y0+24,'B')+T(r1((X0+xp)/2),Y0-th-8,'↓')};
  const partQ=o=>`下の図の右のような、しきりのある直方体の水そうがあります。しきりの左（A）の底面積は${o.A1}㎠、右（B）の底面積は${o.A2}㎠、しきりの高さは${o.hp}cm、水そうの高さは${o.H}cmです。Aに毎分${o.q}㎤ずつ水を入れます。グラフは、Aの水の深さをとちゅうまでかいたものです。`;
  if(l===2){const t=g.p(['p2','p3','blk','two']);
   if(t==='p2'||t==='p3'){const o=part(),fin=t==='p3';
    return{q:partQ(o)+(fin?'Aの水の深さが水そうの高さ（いっぱい）になるのは、何分後ですか。グラフのさいごの変わり目の点を答えましょう。':'グラフの次の変わり目の点を答えましょう。'),fields:fin?[{u:'分後',a:o.t3},{u:'cm',a:o.H}]:[{u:'分後',a:o.t2},{u:'cm',a:o.hp}],
     fig:grf({Wd:290,xm:o.t3*1.1,ym:o.H*1.15,xl:'時間（分）',yl:'Aの深さ（cm）',xt:[[o.t1,o.t1]],yt:[[o.hp,o.hp],[o.H,o.H]],gd:[[o.t1,o.hp]],ls:[[[0,0],[o.t1,o.hp]]],extra:partFig(o,410,230)}),showFig:1,hint:'Aがしきりの高さになったあと、水はどこへ入る？',
     ex:[`${o.t1}分後にAがしきりの高さ${o.hp}cmになると、水はBへ流れこみ、Bがしきりの高さになるまで<b>Aの深さはかわりません</b>（横ばい）。`,`Bをしきりの高さまで入れるには ${o.A2} × ${o.hp} ÷ ${o.q} ＝ ${o.t2-o.t1}分。だから横ばいが終わるのは ${o.t1} ＋ ${o.t2-o.t1} ＝ ${o.t2}分後（${o.hp}cm）。`,fin?`そのあとは全体（${o.A1+o.A2}㎠）で上がるので、のこり${o.H-o.hp}cmに ${o.A1+o.A2} × ${o.H-o.hp} ÷ ${o.q} ＝ ${o.t3-o.t2}分。いっぱいになるのは ${o.t3}分後（${o.H}cm）。`:`そのあとはAとBがいっしょに上がるので、上がり方は${o.t1}分までよりゆるやかになります。`]}}
   if(t==='blk'){let B,bb,hb,H,q,t1,t3,tr=0;do{B=100*g.i(4,12);bb=100*g.i(1,Math.floor(B/200));hb=g.i(4,12);H=hb+g.i(5,20);q=g.p([200,250,300,400,500,600]);t1=(B-bb)*hb/q;t3=t1+B*(H-hb)/q;tr++}while((!Number.isInteger(t1)||!Number.isInteger(t3)||t1<2||t3>60||t3-t1<3)&&tr<3000);
    if(tr>=3000){B=600;bb=200;hb=6;H=20;q=400;t1=6;t3=27}
    const X0=410,Y0=230,w=110,th=150,blk=`<rect x="${X0}" y="${r1(Y0-th*hb/H)}" width="${r1(w*bb/B)}" height="${r1(th*hb/H)}" class="s2"/>`+pl([[X0,Y0-th],[X0,Y0],[X0+w,Y0],[X0+w,Y0-th]]);
    return{q:`底面積${B}㎠、高さ${H}cmの直方体の水そうの底に、底面積${bb}㎠、高さ${hb}cmの直方体のおもりがおいてあります（下の図の右）。この水そうに毎分${q}㎤ずつ水を入れます。グラフは、水の深さをとちゅうまでかいたものです。グラフのさいごの変わり目（水そうがいっぱいになる点）を答えましょう。`,fields:[{u:'分後',a:t3},{u:'cm',a:H}],
     fig:grf({Wd:290,xm:t3*1.1,ym:H*1.15,xl:'時間（分）',yl:'深さ（cm）',xt:[[t1,t1]],yt:[[hb,hb],[H,H]],gd:[[t1,hb]],ls:[[[0,0],[t1,hb]]],extra:blk}),showFig:1,hint:'おもりより上は、底面積がいくつになる？',
     ex:[`おもりの高さ${hb}cmまでは、水の入る底面積が ${B} − ${bb} ＝ ${B-bb}㎠なので、${t1}分で${hb}cmになります（グラフのとおり）。`,`おもりより上は底面積${B}㎠全部。のこり${H-hb}cmには ${B} × ${H-hb} ÷ ${q} ＝ ${t3-t1}分。`,`いっぱいになるのは ${t1} ＋ ${t3-t1} ＝ ${t3}分後（${H}cm）。上がり方はゆるやかになります。`]}}
   let p,q,t1,m,V;do{p=g.p([4,5,6,8,10]);q=g.p([2,3,4,5,6,10]);t1=g.i(3,10);m=g.i(3,12);V=p*t1+(p+q)*m}while(p*t1/V<.15);const TT=t1+m;
   return{q:`${V}Lの水が入る空の水そうに、はじめはA管だけで毎分${p}Lずつ水を入れ、${t1}分後からはB管（毎分${q}L）もいっしょに使いました。グラフは、とちゅうまでかいたものです。グラフの次の変わり目（いっぱいになる点）を答えましょう。`,fields:[{u:'分後',a:TT},{u:'L',a:V}],
    fig:grf({xm:TT*1.2,ym:V*1.15,xl:'時間（分）',yl:'水の量（L）',xt:[[t1,t1]],yt:[[p*t1,p*t1],[V,V]],gd:[[t1,p*t1]],ls:[[[0,0],[t1,p*t1]]]}),showFig:1,hint:`${t1}分後からは、1分に何L入る？`,
    ex:[`${t1}分で ${p} × ${t1} ＝ ${p*t1}L 入り、のこりは ${V} − ${p*t1} ＝ ${V-p*t1}L。`,`そのあとは1分に ${p} ＋ ${q} ＝ ${p+q}L ずつ入るので　${V-p*t1} ÷ ${p+q} ＝ ${m}分`,`いっぱいになるのは ${t1} ＋ ${m} ＝ ${TT}分後（${V}L）。かたむきは急になります。`]}}
  /* ★3 */
  if(g.r()<.55){const o=part(),side=g.r()<.6?'A':'B',sl=o.q/(o.A1+o.A2);
   const Ga=[[0,0],[o.t1,o.hp],[o.t2,o.hp],[o.t3,o.H]],Gb=[[0,0],[o.t1,0],[o.t2,o.hp],[o.t3,o.H]];
   const fast=(P,x0,y0)=>[...P,[x0+(o.H-y0)/(o.hp/o.t1)*.6,o.H]];
   const cand=side==='A'?[Ga,[[0,0],[o.t1,o.hp],[o.t3-(o.t2-o.t1),o.H]],fast([[0,0],[o.t1,o.hp],[o.t2,o.hp]],o.t2,o.hp),Gb]
    :[Gb,Ga,[[0,0],[o.t2-o.t1,o.hp],[o.t3-o.t1,o.H]],fast([[0,0],[o.t1,0],[o.t2,o.hp]],o.t2,o.hp)];
   const pos=g.sh([0,1,2,3]),xm=o.t3*1.08,ym=o.H*1.15;let s='';
   pos.forEach((ci,i)=>{s+=mini(i%2*270,Math.floor(i/2)*150,cand[ci],xm,ym,[[o.hp,o.hp],[o.H,o.H]],KANA[i])});
   return{q:partQ(o).replace('グラフは、Aの水の深さをとちゅうまでかいたものです。','').replace('下の図の右のような、','')+`水を入れ始めてからの時間と、<b>${side}</b>の水の深さの関係を表すグラフは、下のア〜エのどれですか。（たてのめもりは、しきりの高さ${o.hp}cmと水そうの高さ${o.H}cm）`,
    pick:{opts:KANA.slice(),a:pos.indexOf(0)},fig:svg(540,300,s),showFig:1,hint:side==='A'?'Aがしきりの高さになったあと、Aの深さはどうなる？':'Bに水が入りはじめるのはいつ？',
    ex:[side==='A'?`Aは${o.t1}分後にしきりの高さ${o.hp}cmになり、そのあとBに水が流れこむ間（${o.t2}分後まで）は<b>横ばい</b>。`:`Bには、Aがしきりの高さになる${o.t1}分後まで水が入らないので、深さは0のまま。そのあと${o.t2}分後に${o.hp}cmになります。`,
     `${o.t2}分後からは、AとBがいっしょに上がり、底面積が ${o.A1+o.A2}㎠と大きいので上がり方は<b>ゆるやか</b>になり、${o.t3}分後に${o.H}cmでいっぱい。`,
     `だから正しいグラフは「${KANA[pos.indexOf(0)]}」。横ばい（または0のまま）の部分があるか、さいごの上がり方がゆるやかか、を見ます。`]}}
  let a,b,k,m,D,TT;do{a=g.p([60,70,80,90,100]);b=g.p([50,60,70,80,90]);k=g.i(2,8);m=g.i(3,15);D=a*k+(a+b)*m;TT=k+m}while(D/a>60);const nm=g.p(['ゆい','そうた','はるか']),nm2=g.p(['お兄さん','お姉さん','お父さん']),X=a*TT;
  return{q:`${nm}さんは家から駅へ分速${a}mで歩きます。${nm2}は、${nm}さんが家を出てから${k}分後に駅を出て、同じ道を分速${b}mで家へ向かいます。家から駅までは${D}mです。グラフは、${nm}さんのようすだけをかいたものです。${nm2}のグラフをかき足したとき、2本のグラフが交わる点（出会う点）は、何分後で、家から何mのところですか。`,fields:[{u:'分後',a:TT},{u:'m',a:X}],
   fig:grf({xm:Math.max(D/a,k+D/b)*1.08,ym:D*1.15,xl:'時間（分）',yl:'家からの道のり（m）',xt:[[k,k]],yt:[[D,D]],gd:[[k,D]],ls:[[[0,0],[D/a,D]]]}),showFig:1,hint:`${nm2}が出発するまでに、${nm}さんはどこまで進んでいる？`,
   ex:[`${nm2}のグラフは（${k}分、${D}m）から右下に下がる直線です。`,`${k}分後に${nm}さんは ${a} × ${k} ＝ ${a*k}m進み、2人の間は ${D-a*k}m。そのあとは1分に ${a} ＋ ${b} ＝ ${a+b}m ずつ近づくので　${D-a*k} ÷ ${a+b} ＝ ${m}分。`,`出会うのは ${k} ＋ ${m} ＝ ${TT}分後で、家から ${a} × ${TT} ＝ ${X}m のところ。`]}}}
);
})();
