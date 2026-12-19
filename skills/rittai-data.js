/* 単元：立体・データ・場合の数（担当：skills/rittai-data.js） */
(function(){'use strict';
/* ---------- 立体の見取図（ななめの奥行き・見えない辺は点線） ---------- */
const ZX=.5,ZY=.36,R1=v=>Math.round(v*10)/10;
const RC=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const L2=(a,b,c='tk')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="${c}"/>`;
const view=(pts,mw,mh,top)=>{const X=p=>p[0]+p[2]*ZX,Y=p=>p[1]+p[2]*ZY,xs=pts.map(X),ys=pts.map(Y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const s=Math.min(mw/((x1-x0)||1),mh/((y1-y0)||1)),ox=(540-(x1-x0)*s)/2-x0*s,oy=top+y1*s;
  return{P:(x,y,z)=>[R1(ox+(x+z*ZX)*s),R1(oy-(y+z*ZY)*s)],B:top+(y1-y0)*s}};
/* 手前の面 poly（左回り）を奥へ D だけのばした柱 */
const prism=(poly,D,P,cls='sh',z0=0)=>{const n=poly.length,pt=(q,z)=>P(q[0],q[1],z0+z).join(','),vis=[];
  for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];vis.push((b[1]-a[1])*ZX-(b[0]-a[0])*ZY>1e-9)}
  let s='';
  for(let i=0;i<n;i++)if(vis[i]){const a=poly[i],b=poly[(i+1)%n];s+=`<polygon points="${pt(a,0)} ${pt(b,0)} ${pt(b,D)} ${pt(a,D)}" class="${cls}"/>`}
  s+=`<polygon points="${poly.map(q=>pt(q,0)).join(' ')}" class="${cls}"/>`;
  for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n];if(!vis[i])s+=L2(P(a[0],a[1],z0+D),P(b[0],b[1],z0+D));if(!vis[i]&&!vis[(i+n-1)%n])s+=L2(P(a[0],a[1],z0),P(a[0],a[1],z0+D))}
  return s};
const fig3=(pts,draw,labs,o={})=>{const V=view(pts,o.mw||300,o.mh||170,o.top||28);let s=draw(V.P);
  for(const[x,y,z,t,an,dx,dy]of labs){const p=V.P(x,y,z);s+=T(R1(p[0]+(dx||0)),R1(p[1]+(dy||0)),t,'',an||'middle')}
  return svg(540,R1(V.B+(o.bot||42)),s)};
const dd=(...v)=>{const m=Math.max(...v);return v.map(x=>Math.max(x,m*.35))};
/* 直方体：横 L・高さ H・おくゆき（たて）D */
const boxFig=(L,H,D,lx,ly,lz,cls='sh')=>{const[a,h,z]=dd(L,H,D);
  return fig3([[0,0,0],[a,h,z]],P=>prism(RC(0,0,a,h),z,P,cls),[[a/2,0,0,lx,'middle',0,26],[0,h/2,0,ly,'end',-10,6],[a,0,z/2,lz,'start',12,16]])};
/* 三角柱（手前の三角形が底面） */
const triPrism=(p,qh,h,lp,lq,lh)=>{const[a,b,z]=dd(p,qh,h),ax=a*.35;
  return fig3([[0,0,0],[a,b,z]],P=>prism([[0,0],[a,0],[ax,b]],z,P)+L2(P(ax,b,0),P(ax,0,0),'hg'),[[a/2,0,0,lp,'middle',0,26],[ax,b/2,0,lq,'start',8,6],[a,0,z/2,lh,'start',12,16]])};
/* 直角三角形の三角柱：直角をはさむ辺 横 b・たて a、ななめ c */
const rtPrism=(a,b,c,h)=>{const[A,B,z]=dd(a,b,h);
  return fig3([[0,0,0],[B,A,z]],P=>prism([[0,0],[B,0],[0,A]],z,P),[[B/2,0,0,b+'cm','middle',0,26],[0,A/2,0,a+'cm','end',-10,6],[B/2,A/2,0,c+'cm','start',4,-8],[B,0,z/2,h+'cm','start',12,16]])};
/* 円柱 */
const cylFig=(r,h,lr,lh,dia)=>{const dh=Math.max(.6*r,Math.min(h,5*r)),s=Math.min(110/r,170/dh),rx=R1(r*s),ry=R1(rx*.3),H=R1(dh*s),cx=270,t=R1(22+ry),b=R1(t+H);
  let o=`<path d="M${R1(cx-rx)} ${t}V${b}A${rx} ${ry} 0 0 0 ${R1(cx+rx)} ${b}V${t}Z" class="sh"/><path d="M${R1(cx-rx)} ${b}A${rx} ${ry} 0 0 1 ${R1(cx+rx)} ${b}" class="tk" fill="none"/><ellipse cx="${cx}" cy="${t}" rx="${rx}" ry="${ry}" class="sh"/>`;
  o+=dia?L2([R1(cx-rx),t],[R1(cx+rx),t],'hg'):L2([cx,t],[R1(cx+rx),t],'hg');
  o+=T(dia?cx:R1(cx+rx/2),R1(t-8),lr)+T(R1(cx+rx+10),R1((t+b)/2+6),lh,'','start');
  return svg(540,R1(b+ry+16),o)};
/* 円柱の展開図 */
const netCyl=(r,h)=>{const c=2*3.14*r,s=Math.min(380/c,230/(h+4*r)),W=R1(c*s),H=R1(h*s),rr=R1(r*s),x0=R1((540-W)/2),y0=R1(10+2*rr),cx=R1(x0+W*.3);
  return svg(540,R1(y0+H+2*rr+16),`<rect x="${x0}" y="${y0}" width="${W}" height="${H}" class="sh"/><circle cx="${cx}" cy="${R1(y0-rr)}" r="${rr}" class="s1"/><circle cx="${cx}" cy="${R1(y0+H+rr)}" r="${rr}" class="s1"/>`+L2([cx,R1(y0-rr)],[R1(cx+rr),R1(y0-rr)],'hg')
   +T(R1(cx+rr+8),R1(y0-rr+6),r+'cm','','start')+T(R1(x0-10),R1(y0+H/2+6),h+'cm','','end')+T(R1(x0+W*.72),R1(y0+H+26),'横の長さ ＝ 円周'))};
/* 回転させる図形（軸アイの右がわ） */
const rotFig=(rs,labs,gap)=>{const mw=Math.max(...rs.map(r=>r.x+r.w)),mh=Math.max(...rs.map(r=>r.y+r.h)),s=Math.min(240/mw,180/mh,36),ax=180,by=R1(34+mh*s);
  const X=x=>R1(ax+x*s),Y=y=>R1(by-y*s);
  let t=L2([ax,R1(Y(mh)-24)],[ax,R1(by+24)],'hg')+T(ax-10,R1(Y(mh)-10),'ア','','end')+T(ax-10,R1(by+22),'イ','','end');
  for(const r of rs)t+=`<rect x="${X(r.x)}" y="${Y(r.y+r.h)}" width="${R1(r.w*s)}" height="${R1(r.h*s)}" class="sh"/>`;
  if(gap)t+=L2([ax,Y(gap[1])],[X(gap[0]),Y(gap[1])],'tk');
  for(const[x,y,tx,an,dx,dy]of labs)t+=T(R1(X(x)+(dx||0)),R1(Y(y)+(dy||0)),tx,'',an||'middle');
  return svg(540,R1(by+40),t)};
/* 水そう（水・棒つき） */
const tankFig=(a,b,c,w,labs,rod)=>fig3([[0,0,0],[a,c,b]],P=>(w?prism(RC(0,0,a,w),b,P,'s1'):'')+(rod?prism(RC(rod[0],0,rod[1],rod[2]),rod[1],P,'s2',rod[3]):'')+prism(RC(0,0,a,c),b,P,'br'),labs);
/* かたむけた容器（正面から見た図） */
const tiltFig=(Lc,H,x)=>{const al=Math.atan2(x,Lc),co=Math.cos(al),si=Math.sin(al),rot=([u,v])=>[u*co-v*si,u*si+v*co];
  const pts=[[0,0],[Lc,0],[Lc,H],[0,H],[0,x]].map(rot),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mxy=Math.max(...ys);
  const s=Math.min(300/(mxx-mnx),190/mxy),ox=(540-(mxx-mnx)*s)/2-mnx*s,oy=24+mxy*s,S=p=>[R1(ox+p[0]*s),R1(oy-p[1]*s)];
  const[A,B,Cc,D,C]=pts.map(S),mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],pp=a=>a.map(p=>p.join(',')).join(' ');
  let o=L2([R1(A[0]-70),A[1]],[R1(B[0]+70),A[1]],'tk')+`<polygon points="${pp([A,B,C])}" class="s1"/><polygon points="${pp([A,B,Cc,D])}" class="br"/>`;
  const m1=mid(A,B),m2=mid(A,C),m3=mid(B,Cc);
  o+=T(R1(m1[0]+16),R1(m1[1]+26),Lc+'cm')+T(R1(m2[0]-12),R1(m2[1]+6),x+'cm','','end')+T(R1(m3[0]+12),R1(m3[1]+6),H+'cm','','start')+T(R1((B[0]+C[0])/2),R1(B[1]-8),'水面');
  return svg(540,R1(oy+46),o)};
/* 立方体の展開図：たおして向きを調べる */
const NETS=[[[0,1],[1,1],[2,1],[3,1],[0,0],[0,2]],[[0,1],[1,1],[2,1],[3,1],[0,0],[1,2]],[[0,1],[1,1],[2,1],[3,1],[0,0],[2,2]],[[0,1],[1,1],[2,1],[3,1],[0,0],[3,2]],
  [[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]],[[0,1],[1,1],[2,1],[3,1],[1,0],[2,2]],[[0,0],[1,0],[1,1],[2,1],[3,1],[1,2]],[[0,0],[1,0],[1,1],[2,1],[3,1],[2,2]],
  [[0,0],[1,0],[1,1],[2,1],[3,1],[3,2]],[[0,0],[1,0],[1,1],[2,1],[2,2],[3,2]],[[0,0],[1,0],[2,0],[2,1],[3,1],[4,1]]];
const fold=cells=>{const idx=new Map(cells.map((p,i)=>[p.join(','),i])),neg=v=>v.map(x=>-x),res=[[0,0,-1]],st=[[0,[0,0,-1],[1,0,0],[0,1,0]]];
  while(st.length){const[i,n,r,d]=st.pop(),[c,w]=cells[i];
   for(const[dc,dr,nn,nr,nd]of[[1,0,r,neg(n),d],[-1,0,neg(r),n,d],[0,1,d,r,neg(n)],[0,-1,neg(d),r,n]]){const j=idx.get((c+dc)+','+(w+dr));if(j!==undefined&&!res[j]){res[j]=nn;st.push([j,nn,nr,nd])}}}
  const k=res.map(v=>v.join(','));return k.map(v=>k.indexOf(v.split(',').map(x=>String(-x)).join(',').replace(/-0/g,'0')))};
const netPick=g=>{let cells=g.p(NETS);const mx=Math.max(...cells.map(c=>c[0])),my=Math.max(...cells.map(c=>c[1]));
  if(g.r()<.5)cells=cells.map(([c,r])=>[mx-c,r]);if(g.r()<.5)cells=cells.map(([c,r])=>[c,my-r]);return cells};
const netFig=(cells,labs,hi)=>{const cs=58,mx=Math.max(...cells.map(c=>c[0]))+1,my=Math.max(...cells.map(c=>c[1]))+1,x0=(540-mx*cs)/2,y0=14;
  return svg(540,y0+my*cs+16,cells.map(([c,r],i)=>`<rect x="${x0+c*cs}" y="${y0+r*cs}" width="${cs}" height="${cs}" class="${i===hi?'s2':'s1'}"/>`+T(x0+c*cs+cs/2,y0+r*cs+cs/2+7,labs[i])).join(''))};
/* ---------- グラフ ---------- */
const barFig=(cats,vals,step,unit)=>{const lines=Math.ceil(Math.max(...vals)/step)+1,gh=Math.min(22,200/lines),L=80,y0=R1(30+lines*gh),W=430,bw=W/cats.length;let s='';
  for(let i=0;i<=lines;i++){const y=R1(y0-i*gh);s+=L2([L,y],[L+W,y]);if(i%5===0)s+=T(L-8,R1(y+6),i*step,'','end')}
  cats.forEach((c,i)=>{const h=R1(vals[i]/step*gh);s+=`<rect x="${R1(L+i*bw+bw*.2)}" y="${R1(y0-h)}" width="${R1(bw*.6)}" height="${h}" class="s1"/>`+T(R1(L+i*bw+bw/2),R1(y0+24),c)});
  return svg(540,R1(y0+40),s+L2([L,y0],[L+W,y0],'ln')+L2([L,y0],[L,R1(y0-lines*gh)],'ln')+T(L-8,R1(y0-lines*gh-10),`（${unit}）`,'','end'))};
const lineFig=(cats,vals,step,unit)=>{const lines=Math.ceil(Math.max(...vals)/step)+1,gh=Math.min(16,210/lines),L=80,y0=R1(30+lines*gh),W=430,bw=W/cats.length;let s='';
  for(let i=0;i<=lines;i++){const y=R1(y0-i*gh);s+=L2([L,y],[L+W,y]);if(i%5===0)s+=T(L-8,R1(y+6),i*step,'','end')}
  const P=vals.map((v,i)=>[R1(L+i*bw+bw/2),R1(y0-v/step*gh)]);
  for(let i=1;i<P.length;i++)s+=L2(P[i-1],P[i],'ln');
  P.forEach((p,i)=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" class="s2"/>`+T(p[0],R1(y0+24),cats[i])});
  return svg(540,R1(y0+40),s+L2([L,y0],[L+W,y0],'ln')+L2([L,y0],[L,R1(y0-lines*gh)],'ln')+T(L-8,R1(y0-lines*gh-10),`（${unit}）`,'','end'))};
const pieFig=(items,hi,lab)=>{const cx=270,cy=130,r=110;let a=0,s='',t='';
  items.forEach((it,i)=>{const a2=a+it.p*3.6,f=d=>[R1(cx+r*Math.sin(d*Math.PI/180)),R1(cy-r*Math.cos(d*Math.PI/180))],p1=f(a),p2=f(a2),m=(a+a2)/2,mx=R1(cx+r*.62*Math.sin(m*Math.PI/180)),my=R1(cy-r*.62*Math.cos(m*Math.PI/180));
   s+=`<path d="M${cx} ${cy}L${p1[0]} ${p1[1]}A${r} ${r} 0 ${it.p>50?1:0} 1 ${p2[0]} ${p2[1]}Z" class="${i===hi?'s2':'s1'}"/>`;t+=T(mx,R1(my-2),it.n)+T(mx,R1(my+18),lab(it,i));a=a2});
  return svg(540,262,s+t)};
const bandFig=rows=>{const L=90,W=380;let y=10,s='';
  for(const r of rows){let x=L;if(r.name)s+=T(L-10,y+28,r.name,'','end');
   r.items.forEach((it,i)=>{const w=R1(W*it.p/100);s+=`<rect x="${R1(x)}" y="${y}" width="${w}" height="44" class="${i===r.hi?'s2':'s1'}"/>`+T(R1(x+w/2),y+19,it.n)+T(R1(x+w/2),y+38,it.p+'％');x+=w});y+=56}
  for(let i=0;i<=10;i++){const x=R1(L+W*i/10);s+=L2([x,y-6],[x,y+2],'ln');if(i%5===0)s+=T(x,y+22,i*10)}
  return svg(540,y+32,s+L2([L,y-2],[L+W,y-2],'ln')+T(L+W+6,y+22,'（％）','','start'))};
const histFig=(cls,cnt,unit)=>{const mx=Math.max(...cnt)+1,gh=Math.min(22,200/mx),L=80,y0=R1(30+mx*gh),bw=430/cls.length;let s='';
  for(let i=0;i<=mx;i++){const y=R1(y0-i*gh);s+=L2([L,y],[L+430,y]);s+=T(L-8,R1(y+6),i,'','end')}
  cnt.forEach((c,i)=>{s+=`<rect x="${R1(L+i*bw)}" y="${R1(y0-c*gh)}" width="${R1(bw)}" height="${R1(c*gh)}" class="s1"/>`});
  cls.forEach((c,i)=>{s+=T(R1(L+i*bw),R1(y0+24),c[0])});s+=T(L+430,R1(y0+24),cls[cls.length-1][1]);
  return svg(540,R1(y0+46),s+L2([L,y0],[L+430,y0],'ln')+L2([L,y0],[L,R1(y0-mx*gh)],'ln')+T(L-8,R1(y0-mx*gh-10),'（人）','','end')+T(L+215,R1(y0+44),`（${unit}）`))};
const dotFig=(vals,lo,hi)=>{const n=hi-lo,sp=Math.min(44,440/n),L=R1((540-n*sp)/2),cnt={};let mxc=0;vals.forEach(v=>{cnt[v]=(cnt[v]||0)+1;mxc=Math.max(mxc,cnt[v])});
  const y0=20+mxc*20;let s=L2([L-10,y0],[R1(L+n*sp+10),y0],'ln');
  for(let v=lo;v<=hi;v++){const x=R1(L+(v-lo)*sp);s+=L2([x,y0-5],[x,y0+5],'ln')+T(x,y0+26,v);for(let k=0;k<(cnt[v]||0);k++)s+=`<circle cx="${x}" cy="${y0-12-k*20}" r="8" class="s1"/>`}
  return svg(540,y0+36,s)};
/* ---------- 場合の数の図 ---------- */
const cardFig=ds=>{const w=56,gp=14,x0=(540-ds.length*(w+gp)+gp)/2;return svg(540,90,ds.map((d,i)=>`<rect x="${x0+i*(w+gp)}" y="10" width="${w}" height="70" rx="8" class="s1"/>`+T(x0+i*(w+gp)+w/2,54,d)).join(''))};
const treeFig=(names,len)=>{const rows=[];const rec=(path,rest)=>{if(path.length===len){rows.push(path);return}for(const x of rest)rec([...path,x],rest.filter(y=>y!==x))};
  rec([names[0]],names.slice(1));const sy=Math.min(30,200/rows.length),H=rows.length*sy+30,X=k=>90+k*Math.min(130,380/(len-1||1));let s='';const done=new Set();
  const yOf=(k,pref)=>{const ix=rows.map((r,i)=>[r,i]).filter(([r])=>r.slice(0,k+1).join()===pref.join()).map(([,i])=>i);return 20+((ix[0]+ix[ix.length-1])/2)*sy+sy/2};
  for(const r of rows)for(let k=0;k<len;k++){const pref=r.slice(0,k+1),key=pref.join();if(done.has(key))continue;done.add(key);const y=R1(yOf(k,pref)),x=R1(X(k));
   if(k)s+=L2([R1(X(k-1)+16),R1(yOf(k-1,r.slice(0,k)))],[R1(x-16),y],'ln');s+=T(x,R1(y+6),r[k])}
  return svg(540,R1(H),s)};
const chordFig=names=>{const n=names.length,cx=270,cy=120,r=90,P=names.map((_,i)=>[R1(cx+r*Math.sin(i*2*Math.PI/n)),R1(cy-r*Math.cos(i*2*Math.PI/n))]);let s='';
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)s+=L2(P[i],P[j],'ln');
  P.forEach((p,i)=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="6" class="s2"/>`+T(R1(cx+(r+24)*Math.sin(i*2*Math.PI/n)),R1(cy-(r+24)*Math.cos(i*2*Math.PI/n)+6),names[i])});
  return svg(540,250,s)};
const gridFig=(m,n,o={})=>{const cs=Math.min(64,380/m,200/n),x0=R1((540-m*cs)/2),yb=R1(34+n*cs),X=i=>R1(x0+i*cs),Y=j=>R1(yb-j*cs);let s='';
  for(let i=0;i<=m;i++)s+=L2([X(i),Y(0)],[X(i),Y(n)],'ln');for(let j=0;j<=n;j++)s+=L2([X(0),Y(j)],[X(m),Y(j)],'ln');
  s+=`<circle cx="${X(0)}" cy="${Y(0)}" r="7" class="s2"/><circle cx="${X(m)}" cy="${Y(n)}" r="7" class="s2"/>`+T(X(0)-14,Y(0)+22,'A','','end')+T(X(m)+14,Y(n)-8,'B','','start');
  if(o.p)s+=`<circle cx="${X(o.p[0])}" cy="${Y(o.p[1])}" r="7" class="s2"/>`+T(X(o.p[0])+10,Y(o.p[1])-10,'P','','start');
  if(o.x)s+=`<circle cx="${X(o.x[0])}" cy="${Y(o.x[1])}" r="11" class="s2"/>`+T(X(o.x[0]),R1(Y(o.x[1])+7),'×','q');
  return svg(540,R1(yb+40),s)};
const comb=(a,b)=>{let r=1;for(let i=1;i<=b;i++)r=r*(a-b+i)/i;return Math.round(r)};
const pathDP=(m,n,blk)=>{const c=[];for(let i=0;i<=m;i++){c[i]=[];for(let j=0;j<=n;j++)c[i][j]=(blk&&blk[0]===i&&blk[1]===j)?0:(i||j)?(i?c[i-1][j]:0)+(j?c[i][j-1]:0):1}return c};
const dpRows=(c,m,n)=>{const r=[];for(let j=n;j>=0;j--){const a=[];for(let i=0;i<=m;i++)a.push(c[i][j]);r.push(a.join(' '))}return r.join(' ／ ')};
const NAMES=['A','B','C','D','E','F','G','H'];
const PEOPLE=['あいさん','ゆなさん','みおさん','りこさん','さくらさん'];

SK.push(
/* ---- 体積 ---- */
{id:'s1',u:'rittai',g:5,short:'体積',name:'直方体・立方体の体積',pre:['m1'],motto:'体積は 1㎤ の立方体が何こ分か',
 lib:['体積は、1辺1cmの立方体（1㎤）が何こ分あるかで表します。','たて3cm・横4cmなら、1だんに 3 × 4 ＝ 12こ ならびます。高さが5cmなら、それが5だん分なので 12 × 5 ＝ 60こ。これが「たて × 横 × 高さ」の意味です。立方体は 1辺 × 1辺 × 1辺。','たて＋横＋高さ ではありません。また、面の面積を全部たした「表面積」とまちがえないように。','1L ＝ 1000㎤、1㎥ ＝ 1000000㎤（100 × 100 × 100）。単位をそろえてから計算します。へこんだ形は、大きい直方体からひくか、2つに分けて考えます。'],
 gen(l,g){
  if(l===1){
   if(g.r()<.3){const a=g.i(2,12);return{q:`1辺が${a}cmの立方体の体積は何㎤ですか。`,...choose(g,`${a} × ${a} × ${a}`,[`${a} × ${a}`,`${a} × 6`,`${a} × ${a} × 6`,`${a} × 3`]),ans:a**3,unit:'㎤',
    fig:boxFig(a,a,a,a+'cm',a+'cm',a+'cm'),hint:'1だんに1㎤の立方体が何こならぶ？ それが何だん？',
    ex:[`1㎤の立方体が、1だんに ${a} × ${a} ＝ ${a*a}こ ならびます。`,`それが${a}だん分なので　${a} × ${a} × ${a} ＝ ${a**3}㎤`,`${a} × ${a} × 6 ＝ ${a*a*6} は、6つの面の面積の合計（表面積）です。体積とまちがえないように。`]}}
   const a=g.i(3,15),b=g.i(2,12),c=g.i(2,10);return{q:`たて${b}cm、横${a}cm、高さ${c}cmの直方体の体積は何㎤ですか。`,...choose(g,`${b} × ${a} × ${c}`,[`${b} + ${a} + ${c}`,`${b} × ${a}`,`(${b} × ${a} + ${a} × ${c} + ${b} × ${c}) × 2`,`(${b} + ${a} + ${c}) × 4`]),ans:a*b*c,unit:'㎤',
    fig:boxFig(a,c,b,a+'cm',c+'cm',b+'cm'),hint:'1だんに1㎤の立方体が何こならぶ？ それが何だん？',
    ex:[`1㎤の立方体が、1だんに たて${b}こ × 横${a}こ ＝ ${a*b}こ ならびます。`,`高さが${c}cmなので、それが${c}だん分。　${b} × ${a} × ${c} ＝ ${a*b*c}㎤`,`${b} + ${a} + ${c} のように<b>たす</b>のではありません。「1だん分 × だんの数」と考えます。`]}}
  if(l===2){
   if(g.r()<.5){let a,b;do{a=g.i(3,12);b=g.i(2,10)}while(a===b);const c=g.i(2,12),V=a*b*c;return{q:`体積が${V}㎤で、たて${b}cm、横${a}cmの直方体があります。高さは何cmですか。`,
    ...choose(g,`${V} ÷ (${b} × ${a})`,[`${V} ÷ ${b} × ${a}`,`${V} − ${b} × ${a}`,`${V} ÷ (${b} + ${a})`,`${V} × ${b} × ${a}`]),ans:c,unit:'cm',
    fig:boxFig(a,c,b,a+'cm','？cm',b+'cm'),hint:'1だんに何こならぶ？ '+V+'こは何だん分？',
    ex:[`高さを□cmとすると　${b} × ${a} × □ ＝ ${V}`,`1だんに ${b} × ${a} ＝ ${a*b}こ ならぶので、□は「${V}こが何だん分か」です。`,`□ ＝ ${V} ÷ ${a*b} ＝ ${c}cm。${V} ÷ ${b} × ${a} とすると、かっこがないので順番がくずれてしまいます。`]}}
   const a=g.p([20,25,30,40,50,60]),b=g.p([10,15,20,25,30]),c=g.p([10,12,15,20,25,30]),V=a*b*c;return{q:`内のりが たて${b}cm、横${a}cm、深さ${c}cmの水そうがあります。この水そうには、水が何L入りますか。`,
    ...choose(g,`${b} × ${a} × ${c} ÷ 1000`,[`${b} × ${a} × ${c}`,`${b} × ${a} × ${c} ÷ 100`,`${b} × ${a} × ${c} × 1000`,`(${b} + ${a} + ${c}) ÷ 1000`]),ans:V/1000,unit:'L',
    fig:boxFig(a,c,b,a+'cm',c+'cm',b+'cm','br'),hint:'まず何㎤入るかを出して、Lになおそう。1L＝1000㎤。',
    ex:['「内のり」は入れ物の内がわの長さです。入る水の体積（容積）は、内のりの たて × 横 × 深さ。',`${b} × ${a} × ${c} ＝ ${V}㎤`,`1L ＝ 1000㎤ なので　${V} ÷ 1000 ＝ ${fmt(V/1000)}L`]}}
  if(g.r()<.6){const W=g.i(8,14),H=g.i(6,12),D=g.i(4,10),cw=g.i(3,W-3),ch=g.i(2,H-3),V=W*H*D-cw*ch*D;
   return{q:'下の図は、大きな直方体から、角の小さな直方体（点線の部分）を切りとった形です。この立体の体積は何㎤ですか。',
    ...choose(g,`${W} × ${H} × ${D} − ${cw} × ${ch} × ${D}`,[`${W} × ${H} × ${D} + ${cw} × ${ch} × ${D}`,`${W} × ${H} × ${D}`,`(${W} − ${cw}) × (${H} − ${ch}) × ${D}`,`${W} × ${H} × ${D} − ${cw} × ${ch}`]),ans:V,unit:'㎤',showFig:1,
    fig:fig3([[0,0,0],[W,H,D]],P=>prism(RC(W-cw,H-ch,cw,ch),D,P,'cut')+prism([[0,0],[W,0],[W,H-ch],[W-cw,H-ch],[W-cw,H],[0,H]],D,P),
     [[W/2,0,0,W+'cm','middle',0,26],[0,H/2,0,H+'cm','end',-10,6],[W,0,D/2,D+'cm','start',12,16],[W-cw/2,H-ch,0,cw+'cm','middle',0,24],[W-cw,H-ch/2,0,ch+'cm','end',-8,6]]),
    hint:'点線の部分もふくめた大きな直方体を考えてみよう。',
    ex:[`点線の部分までふくめた<b>大きな直方体</b>は　${W} × ${H} × ${D} ＝ ${W*H*D}㎤`,`切りとった直方体は　${cw} × ${ch} × ${D} ＝ ${cw*ch*D}㎤`,`大きな直方体からひいて　${W*H*D} − ${cw*ch*D} ＝ ${V}㎤`,`（上下2つの直方体に分けて　${W} × ${H-ch} × ${D} ＋ ${W-cw} × ${ch} × ${D} としても同じ答えです）`]}}
  const a=g.p([0.8,1.2,1.5,2,2.5]),A=Math.round(a*100),b=g.p([40,50,60,80]),c=g.p([20,30,40,50]),V=A*b*c;
  return{q:`横${a}m、たて${b}cm、高さ${c}cmの直方体の体積は何㎤ですか。`,...choose(g,`${A} × ${b} × ${c}`,[`${a} × ${b} × ${c}`,`${fmt(a*10)} × ${b} × ${c}`,`${a} × ${b} × ${c} × 1000`]),ans:V,unit:'㎤',
   fig:boxFig(A,c,b,a+'m',c+'cm',b+'cm'),hint:'単位がそろっていないよ。mをcmになおそう。',
   ex:[`単位がちがうので、まず cm にそろえます。${a}m ＝ ${A}cm`,`${A} × ${b} × ${c} ＝ ${V}㎤`,`㎥で表すと ${fmt(V/1e6)}㎥ です（1㎥ ＝ 100 × 100 × 100 ＝ 1000000㎤）。`]}}},
{id:'s2',u:'rittai',g:6,short:'角柱・円柱',name:'角柱・円柱の体積',pre:['s1','g3'],motto:'柱の体積 ＝ 底面積 × 高さ',
 lib:['角柱・円柱の体積は「底面積 × 高さ」です。底面と同じ形をした厚さ1cmの板を、高さの分だけ重ねたものと考えます（1cmの板の体積は 底面積 × 1）。','直方体の「たて × 横 × 高さ」も、たて × 横 が底面積なので、同じ考え方です。','円柱の底面積は 半径 × 半径 × 3.14。直径が書いてあるときは、まず2でわって半径にします。','三角柱は横にたおれた図が多いです。合同で平行な2つの面が「底面」、その間の長さが「高さ」です。長方形を軸のまわりに1回転させると円柱ができます。'],
 gen(l,g){
  if(l===1){
   if(g.r()<.55){let p,qh;do{p=g.i(4,14);qh=g.i(3,10)}while((p*qh)%2);const h=g.i(3,15),S=p*qh/2;
    return{q:`下の図の三角柱の体積は何㎤ですか。底面は、底辺${p}cm・高さ${qh}cmの三角形（図の手前の面）で、三角柱の高さは${h}cmです。`,
     ...choose(g,`${p} × ${qh} ÷ 2 × ${h}`,[`${p} × ${qh} × ${h}`,`${p} × ${qh} ÷ 2 + ${h}`,`(${p} + ${qh}) × ${h}`,`${p} × ${qh} × ${h} ÷ 3`]),ans:S*h,unit:'㎤',showFig:1,
     fig:triPrism(p,qh,h,p+'cm',qh+'cm',h+'cm'),hint:'まず底面（三角形）の面積を出そう。',
     ex:['角柱の体積は「<b>底面積 × 高さ</b>」。底面の形をした厚さ1cmの板を、高さの分だけ重ねたものと考えます。',`底面積（三角形）は　${p} × ${qh} ÷ 2 ＝ ${S}㎠`,`体積は　${S} × ${h} ＝ ${S*h}㎤。三角柱はたおれた図が多いので、合同な2つの三角形の面が底面だと見ぬきます。`]}}
   const S=g.i(6,40),h=g.i(3,15),kind=g.p(['四角柱','五角柱','六角柱','三角柱']);return{q:`底面積が${S}㎠で、高さが${h}cmの${kind}の体積は何㎤ですか。`,
    ...choose(g,`${S} × ${h}`,[`${S} + ${h}`,`${S} × ${h} ÷ 2`,`${S} ÷ ${h}`,`${S} × ${h} × 2`]),ans:S*h,unit:'㎤',
    fig:kind==='四角柱'?boxFig(6,h,4,'底面積',h+'cm',S+'㎠'):triPrism(6,4,h,'','',h+'cm'),hint:'1cmの厚さの板（体積は底面積と同じ）が何まい重なっている？',
    ex:[`厚さ1cmの板1まいの体積は ${S} × 1 ＝ ${S}㎤。それが<b>${h}まい</b>重なっています。`,`柱の体積 ＝ 底面積 × 高さ　→　${S} × ${h} ＝ ${S*h}㎤`,'底面がどんな形でも、柱の形なら同じ考え方で求められます。']}}
  if(l===2){const r=g.i(1,6),h=g.i(2,12),B=+fmt(r*r*3.14),V=+fmt(B*h);
   if(g.r()<.25)return{q:`底面の半径が${r}cmで、体積が${V}㎤の円柱があります。この円柱の高さは何cmですか。`,
    ...choose(g,`${V} ÷ (${r} × ${r} × 3.14)`,[`${V} ÷ (${r} × 2 × 3.14)`,`${V} − ${r} × ${r} × 3.14`,`${V} ÷ ${r} ÷ 3.14`]),ans:h,unit:'cm',
    fig:cylFig(r,h,r+'cm','？cm'),hint:'底面積 × 高さ ＝ 体積。高さを□にしよう。',
    ex:[`高さを□cmとすると　底面積 × □ ＝ ${V}`,`底面積は　${r} × ${r} × 3.14 ＝ ${fmt(B)}㎠`,`□ ＝ ${V} ÷ ${fmt(B)} ＝ ${h}cm`]};
   const dia=g.r()<.45;return{q:dia?`底面の直径が${r*2}cm、高さが${h}cmの円柱の体積は何㎤ですか。`:`底面の半径が${r}cm、高さが${h}cmの円柱の体積は何㎤ですか。`,
    ...choose(g,`${r} × ${r} × 3.14 × ${h}`,[`${r} × 2 × 3.14 × ${h}`,`${r} × ${r} × ${h}`,`${r*2} × ${r*2} × 3.14 × ${h}`,`${r} × ${r} × 3.14 + ${h}`]),ans:V,unit:'㎤',
    fig:cylFig(r,h,dia?r*2+'cm':r+'cm',h+'cm',dia),hint:dia?'直径を半径になおしてから、底面積を出そう。':'まず底面（円）の面積を出そう。',
    ex:[dia?`底面の半径は　${r*2} ÷ 2 ＝ ${r}cm。円の面積は 半径 × 半径 × 3.14 なので、底面積は ${r} × ${r} × 3.14 ＝ ${fmt(B)}㎠`:`底面は円なので、底面積は　${r} × ${r} × 3.14 ＝ ${fmt(B)}㎠`,`柱の体積 ＝ 底面積 × 高さ　→　${fmt(B)} × ${h} ＝ ${fmt(V)}㎤`,`${r} × 2 × 3.14 は円周の長さです。面積ではないので注意。`]}}
  const t=g.p(['a','a','b','c']);
  if(t==='a'){const w=g.i(2,6),h=g.i(3,10);if(w===h)return this.gen(3,g);const V=+fmt(w*w*3.14*h);
   return{q:'下の図の長方形を、直線アイを軸にして1回転させてできる立体の体積は何㎤ですか。',...choose(g,`${w} × ${w} × 3.14 × ${h}`,[`${h} × ${h} × 3.14 × ${w}`,`${w} × ${h} × 3.14`,`${w} × 2 × 3.14 × ${h}`]),ans:V,unit:'㎤',showFig:1,
    fig:rotFig([{x:0,y:0,w,h}],[[w/2,0,w+'cm','middle',0,24],[w,h/2,h+'cm','start',8,6]]),hint:'回すと、どんな立体になる？ 半径はどこ？',
    ex:[`軸のまわりに1回転させると<b>円柱</b>ができます。軸からいちばんはなれた辺までの長さ ${w}cm が<b>半径</b>、軸にそった ${h}cm が高さです。`,`底面積は　${w} × ${w} × 3.14 ＝ ${fmt(w*w*3.14)}㎠`,`体積は　${fmt(w*w*3.14)} × ${h} ＝ ${fmt(V)}㎤`]}}
  if(t==='b'){const d=g.i(1,4),w=g.i(2,5),h=g.i(3,9),R=d+w,V=+fmt((R*R-d*d)*3.14*h);
   return{q:`下の図のように、軸アイから${d}cmはなれたところにある長方形を、直線アイを軸にして1回転させます。できる立体の体積は何㎤ですか。`,
    ...choose(g,`(${R} × ${R} − ${d} × ${d}) × 3.14 × ${h}`,[`${w} × ${w} × 3.14 × ${h}`,`${R} × ${R} × 3.14 × ${h}`,`(${R} − ${d}) × 3.14 × ${h}`]),ans:V,unit:'㎤',showFig:1,
    fig:rotFig([{x:d,y:0,w,h}],[[d/2,h/2,d+'cm','middle',0,-6],[d+w/2,0,w+'cm','middle',0,24],[R,h/2,h+'cm','start',8,6]],[d,h/2]),hint:'まん中に穴があいた形になるよ。',
    ex:['軸からはなれた長方形を回すと、まん中に<b>穴のあいた円柱</b>（つつの形）ができます。',`外がわの円柱は半径 ${d} + ${w} ＝ ${R}cm、穴の円柱は半径 ${d}cm です。`,`(${R} × ${R} − ${d} × ${d}) × 3.14 × ${h} ＝ ${R*R-d*d} × 3.14 × ${h} ＝ ${fmt(V)}㎤`,`半径${w}cmの円柱として計算しないように注意します。`]}}
  const w1=g.i(4,7),w2=g.i(2,w1-1),h1=g.i(2,6),h2=g.i(2,6),V=+fmt((w1*w1*h1+w2*w2*h2)*3.14);
  return{q:'下の図のような、2つの長方形を合わせた形を、直線アイを軸にして1回転させてできる立体の体積は何㎤ですか。',
   ...choose(g,`(${w1} × ${w1} × ${h1} + ${w2} × ${w2} × ${h2}) × 3.14`,[`${w1} × ${w1} × 3.14 × ${h1+h2}`,`(${w1} × ${h1} + ${w2} × ${h2}) × 3.14`,`(${w1} + ${w2}) × (${w1} + ${w2}) × 3.14 × ${h1+h2}`]),ans:V,unit:'㎤',showFig:1,
   fig:rotFig([{x:0,y:0,w:w1,h:h1},{x:0,y:h1,w:w2,h:h2}],[[w1/2,0,w1+'cm','middle',0,24],[w1,h1/2,h1+'cm','start',8,6],[w2/2,h1+h2,w2+'cm','middle',0,-8],[w2,h1+h2/2,h2+'cm','start',8,6]]),hint:'回すと、2つの円柱が重なった形になるよ。',
   ex:[`回すと、大きい円柱（半径${w1}cm・高さ${h1}cm）の上に、小さい円柱（半径${w2}cm・高さ${h2}cm）がのった形になります。`,`大きい円柱 ${w1} × ${w1} × 3.14 × ${h1} ＝ ${fmt(w1*w1*3.14*h1)}㎤、小さい円柱 ${w2} × ${w2} × 3.14 × ${h2} ＝ ${fmt(w2*w2*3.14*h2)}㎤`,`合わせて ${fmt(V)}㎤。3.14 でまとめて (${w1*w1*h1} + ${w2*w2*h2}) × 3.14 と計算すると楽です。`]}}},
{id:'s3',max:4,u:'rittai',g:'J',short:'表面積',name:'表面積（直方体・円柱・くっつけた立体）',pre:['s1'],motto:'表面積は 展開図の面積の合計',
 lib:['表面積は、立体のすべての面の面積の合計です。展開図にして、面を1つずつ数えるとまちがえません。','直方体は、同じ形の面が<b>2まいずつ3組</b>あります。（たて × 横 ＋ 横 × 高さ ＋ たて × 高さ）× 2。立方体は 1辺 × 1辺 × 6。','円柱の展開図は、底面の円2つと側面の長方形1つ。側面の長方形の横の長さは、底面の<b>円周</b>と同じです。','立体をくっつけると、くっついた面は見えなくなるので、その分をひきます。切り分けると、切り口の面が2つふえます。'],
 gen(l,g){
  if(l===4){/* ★4 階段・ピラミッド形に積んだ立方体、穴をあけた立方体 */const t=g.p(['stair','pyr','hole']);
   if(t==='stair'){const a=g.i(1,4),n=g.i(3,6),N=n*(n+1)/2,fb=n*(n+1),ans=a*a*(fb+4*n),poly=[[0,0],[n*a,0]];for(let k=n;k>=1;k--){poly.push([k*a,(n-k+1)*a]);if(k>1)poly.push([(k-1)*a,(n-k+1)*a])}poly.push([0,n*a]);
    return{q:`1辺${a}cmの立方体${N}こを、図のように階段の形に積み上げて、すきまなくくっつけました（おくゆきは立方体1こ分）。この立体の表面積は何㎠ですか。`,ans,unit:'㎠',showFig:1,
     fig:fig3([[0,0,0],[n*a,n*a,a]],P=>{let s=prism(poly,a,P);for(let i=1;i<n;i++){s+=L2(P(i*a,0,0),P(i*a,(n-i)*a,0),'ln')+L2(P(0,i*a,0),P((n-i)*a,i*a,0),'ln')}return s},[[a/2,0,0,a+'cm','middle',0,26]],{mh:170}),
     hint:'前・後ろ・上・下・左・右の6つの方向から見て、見える正方形を数えよう。',
     ex:[`6つの方向から見た正方形の数を数えます。<b>前と後ろ</b>からは、立方体の数と同じ ${N}こずつ見えるので ${N} × 2 ＝ ${fb}こ`,`<b>上と下・左と右</b>からは、それぞれ ${n}こずつ見えます（上から見ると、階段の段の面がちょうど${n}こならぶ）。${n} × 4 ＝ ${4*n}こ`,`正方形は全部で ${fb} ＋ ${4*n} ＝ ${fb+4*n}こ。1こは ${a} × ${a} ＝ ${a*a}㎠ なので　${a*a} × ${fb+4*n} ＝ ${ans}㎠`]}}
   if(t==='pyr'){const a=g.i(1,3),n=g.i(2,4),N=n*(n+1)*(2*n+1)/6,tb=2*n*n,sd=4*n*(n+1)/2,ans=a*a*(tb+sd);
    const fig=fig3([[0,0,0],[n*a,n*a,n*a]],P=>{let s='';for(let k=n;k>=1;k--){const o=(n-k)*a/2,y0=(n-k)*a;s+=prism(RC(o,y0,k*a,a),k*a,P,'sh',o);for(let i=1;i<k;i++)s+=L2(P(o+i*a,y0,o),P(o+i*a,y0+a,o),'ln')}return s},[[n*a/2,0,0,`${a}cmの立方体`,'middle',0,26]],{mh:180});
    return{q:`1辺${a}cmの立方体を、上から1こ、${[...Array(n-1)].map((_,i)=>`${(i+2)*(i+2)}こ`).join('、')}と、図のように${n}だんに積み上げて、すきまなくくっつけました（どの段も正方形の形で、まん中にそろえて積む）。この立体の表面積は何㎠ですか。`,ans,unit:'㎠',showFig:1,fig,
     hint:'上と下から見える広さ、前・後ろ・左・右から見える広さに分けて考えよう。',
     ex:[`<b>上と下</b>から見ると、どちらもいちばん下の段と同じ ${n} × ${n} ＝ ${n*n}こ分の正方形に見えます（上から見える段の面をつなぐと、下の段の正方形になる）。${n*n} × 2 ＝ ${tb}こ`,`<b>前・後ろ・左・右</b>からは、どれも ${[...Array(n)].map((_,i)=>i+1).join(' ＋ ')} ＝ ${n*(n+1)/2}こずつ見えます。${n*(n+1)/2} × 4 ＝ ${sd}こ`,`全部で ${tb} ＋ ${sd} ＝ ${tb+sd}こ。${a} × ${a} × ${tb+sd} ＝ ${ans}㎠（立方体は全部で${N}こですが、1こずつ数えるより、方向ごとに数えるほうが速い）`]}}
   const A=g.i(5,10);let b,c;do{b=g.i(1,A-3);c=g.i(1,A-3)}while(b*c<2);const sq=b===c,ans=6*A*A-2*b*c+2*(b+c)*A;
   const fig=fig3([[0,0,0],[A,A,A]],P=>{const hx=(A-b)/2,hy=(A-c)/2,pp=[[hx,hy],[hx+b,hy],[hx+b,hy+c],[hx,hy+c]].map(([x,y])=>P(x,y,0).join(','));return prism(RC(0,0,A,A),A,P)+`<polygon points="${pp.join(' ')}" class="gh"/>`+L2(P(hx,hy+c,0),P(hx,hy+c,A*.35))+L2(P(hx,hy,0),P(hx,hy,A*.35))},
    [[A/2,0,0,A+'cm','middle',0,26],[(A+b)/2,A/2,0,'','start',6,6]],{mh:180});
   const hs=sq?`1辺${b}cmの正方形`:`たて${c}cm・横${b}cmの長方形`;
   return{q:`1辺${A}cmの立方体に、前の面のまん中から後ろの面まで、${hs}の形の穴を、まっすぐにくりぬきました。のこった立体の表面積は何㎠ですか（穴の内がわの面もふくめます）。`,ans,unit:'㎠',showFig:1,fig,
    hint:'へった面と、新しくできた面（穴の内がわ）の両方を考えよう。',
    ex:[`もとの立方体の表面積は ${A} × ${A} × 6 ＝ ${6*A*A}㎠。前と後ろの面からは、穴の分 ${b} × ${c} ＝ ${b*c}㎠ ずつへります（${b*c*2}㎠）。`,`穴の内がわには、長さ${A}cm（立方体のおくゆき）の長方形が4まいできます。${sq?`${b} × ${A} × 4`:`(${b} ＋ ${c}) × 2 × ${A}`} ＝ ${2*(b+c)*A}㎠（穴のまわりの長さ × ${A}）`,`${6*A*A} − ${b*c*2} ＋ ${2*(b+c)*A} ＝ ${ans}㎠。くりぬくと体積はへりますが、表面積は<b>ふえる</b>ことが多いです。`]}}
  if(l===1){
   if(g.r()<.3){const a=g.i(2,12);return{q:`1辺が${a}cmの立方体の表面積は何㎠ですか。`,...choose(g,`${a} × ${a} × 6`,[`${a} × ${a} × ${a}`,`${a} × 6`,`${a} × ${a} × 4`,`${a} × 12`]),ans:a*a*6,unit:'㎠',
    fig:boxFig(a,a,a,a+'cm',a+'cm',a+'cm'),hint:'立方体には、同じ正方形の面がいくつある？',
    ex:[`立方体には、1辺${a}cmの正方形の面が<b>6つ</b>あります。`,`1つの面は ${a} × ${a} ＝ ${a*a}㎠ なので　${a*a} × 6 ＝ ${a*a*6}㎠`,`${a} × ${a} × ${a} は体積（㎤）です。表面積は面積なので㎠です。`]}}
   let a,b,c;do{a=g.i(3,12);b=g.i(2,10);c=g.i(2,10)}while(a===b||b===c||a===c);
   return{q:`たて${b}cm、横${a}cm、高さ${c}cmの直方体の表面積は何㎠ですか。`,...choose(g,`(${b} × ${a} + ${a} × ${c} + ${b} × ${c}) × 2`,[`${b} × ${a} × ${c}`,`${b} × ${a} + ${a} × ${c} + ${b} × ${c}`,`${b} × ${a} × 6`,`(${b} + ${a} + ${c}) × 4`]),ans:(a*b+a*c+b*c)*2,unit:'㎠',
    fig:boxFig(a,c,b,a+'cm',c+'cm',b+'cm'),hint:'同じ形の面が2まいずつあるよ。何組ある？',
    ex:[`直方体には、同じ形の面が<b>2まいずつ3組</b>あります（上と下・前と後ろ・左と右）。`,`上と下 ${b} × ${a} ＝ ${a*b}、前と後ろ ${a} × ${c} ＝ ${a*c}、左と右 ${b} × ${c} ＝ ${b*c}`,`(${a*b} + ${a*c} + ${b*c}) × 2 ＝ ${(a*b+a*c+b*c)*2}㎠。× 2 をわすれやすいので注意。`]}}
  if(l===2){
   if(g.r()<.55){const r=g.i(1,6),h=g.i(2,12),B=r*r*3.14,C=r*2*3.14,S=+fmt(B*2+C*h);
    return{q:`底面の半径が${r}cm、高さが${h}cmの円柱の表面積は何㎠ですか。`,...choose(g,`${r} × ${r} × 3.14 × 2 + ${r*2} × 3.14 × ${h}`,[`${r} × ${r} × 3.14 × 2 + ${r} × 3.14 × ${h}`,`${r} × ${r} × 3.14 + ${r*2} × 3.14 × ${h}`,`${r} × ${r} × 3.14 × ${h}`]),ans:S,unit:'㎠',
     fig:netCyl(r,h),hint:'展開図の側面は長方形。その横の長さは、底面のどこの長さと同じ？',
     ex:[`円柱の展開図は、底面の円2つと、側面の<b>長方形</b>1つです。側面の横の長さは底面の<b>円周</b>（${r*2} × 3.14 ＝ ${fmt(C)}cm）と同じです。`,`底面2つ　${r} × ${r} × 3.14 × 2 ＝ ${fmt(B*2)}㎠、側面　${fmt(C)} × ${h} ＝ ${fmt(C*h)}㎠`,`合わせて　${fmt(B*2)} + ${fmt(C*h)} ＝ ${fmt(S)}㎠`]}}
   const[t0,t1,t2]=g.p([[3,4,5],[6,8,10],[5,12,13],[9,12,15]]),sw=g.r()<.5,a=sw?t1:t0,b=sw?t0:t1,c=t2,h=g.i(3,12),S=a*b+(a+b+c)*h;
   return{q:`下の図は、底面が直角三角形の三角柱です。この三角柱の表面積は何㎠ですか。`,...choose(g,`${a} × ${b} ÷ 2 × 2 + (${a} + ${b} + ${c}) × ${h}`,[`${a} × ${b} ÷ 2 × ${h}`,`${a} × ${b} ÷ 2 + (${a} + ${b} + ${c}) × ${h}`,`${a} × ${b} ÷ 2 × 2 + (${a} + ${b}) × ${h}`]),ans:S,unit:'㎠',showFig:1,
    fig:rtPrism(a,b,c,h),hint:'側面の長方形3つをならべると、1つの大きな長方形になるよ。',
    ex:[`底面の三角形2つ　${a} × ${b} ÷ 2 × 2 ＝ ${a*b}㎠`,`側面は長方形3つ。ならべると、横が底面のまわりの長さ（${a} + ${b} + ${c} ＝ ${a+b+c}cm）、たてが高さ${h}cmの長方形になります。　${a+b+c} × ${h} ＝ ${(a+b+c)*h}㎠`,`合わせて　${a*b} + ${(a+b+c)*h} ＝ ${S}㎠`]}}
  const t=g.p(['row','row','top','cut']);
  if(t==='row'){const a=g.i(1,6),n=g.i(2,5),S=a*a*(4*n+2);
   return{q:`1辺${a}cmの立方体を${n}こ、図のように一列にくっつけてならべました。できた立体の表面積は何㎠ですか。`,
    ...choose(g,`${a} × ${a} × 6 × ${n} − ${a} × ${a} × ${2*(n-1)}`,[`${a} × ${a} × 6 × ${n}`,`${a} × ${a} × 6 × ${n} − ${a} × ${a} × ${n-1}`,`${a} × ${a} × ${a} × ${n}`]),ans:S,unit:'㎠',showFig:1,
    fig:fig3([[0,0,0],[n*a,a,a]],P=>{let s=prism(RC(0,0,n*a,a),a,P);for(let k=1;k<n;k++)s+=L2(P(k*a,0,0),P(k*a,a,0),'ln')+L2(P(k*a,a,0),P(k*a,a,a),'ln');return s},[[a/2,0,0,a+'cm','middle',0,26],[0,a/2,0,a+'cm','end',-10,6]],{mh:120}),hint:'くっついた所の面は、外から見える？',
    ex:['くっついた面は外から見えなくなるので、表面積から<b>ひきます</b>。',`くっついている所は${n-1}か所。1か所で面が<b>2まい</b>（両がわの立方体の1面ずつ）かくれます。`,`${a*a*6} × ${n} − ${a*a} × ${2*(n-1)} ＝ ${S}㎠`,`（前・後・上・下の長方形 ${a} × ${a*n} が4まい と、左右の正方形2まい、と数えても　${a*a*n*4} + ${a*a*2} ＝ ${S}㎠）`]}}
  if(t==='top'){const A=g.i(4,9),a=g.i(2,A-2),S=6*A*A+4*a*a;
   return{q:`1辺${A}cmの立方体の上の面のまん中に、1辺${a}cmの立方体をのせて、くっつけました（図）。できた立体の表面積は何㎠ですか。`,
    ...choose(g,`${A} × ${A} × 6 + ${a} × ${a} × 4`,[`${A} × ${A} × 6 + ${a} × ${a} × 6`,`${A} × ${A} × 6 + ${a} × ${a} × 5`,`${A} × ${A} × 5 + ${a} × ${a} × 5`]),ans:S,unit:'㎠',showFig:1,
    fig:fig3([[0,0,0],[A,A+a,A]],P=>prism(RC(0,0,A,A),A,P)+prism(RC((A-a)/2,A,a,a),a,P,'sh',(A-a)/2),[[A/2,0,0,A+'cm','middle',0,26],[A/2,A+a/2,(A-a)/2,a+'cm','middle',0,6]],{mh:190}),hint:'真上から見ると、上の面の見える広さはどうなっている？',
    ex:[`真上から見ると、小さい立方体の上の面が、かくれた部分をちょうどうめています。だから上から見える広さは、大きい立方体の上の面（${A} × ${A}）のままです。`,`つまり、大きい立方体の表面積 ${A} × ${A} × 6 ＝ ${6*A*A}㎠ に、小さい立方体の<b>側面4つ</b> ${a} × ${a} × 4 ＝ ${4*a*a}㎠ をたすだけ。`,`${6*A*A} + ${4*a*a} ＝ ${S}㎠`]}}
  let a,b,c;do{a=g.i(4,12);b=g.i(3,10);c=g.i(3,10)}while(a===b||b===c);
  return{q:`たて${b}cm、横${a}cm、高さ${c}cmの直方体を、横の辺に垂直な平面で2つに切り分けました。2つの立体の表面積の合計は、もとの直方体の表面積より何㎠ふえましたか。`,
   ...choose(g,`${b} × ${c} × 2`,[`${b} × ${c}`,`${a} × ${b} × 2`,`${a} × ${c} × 2`]),ans:b*c*2,unit:'㎠',
   fig:boxFig(a,c,b,a+'cm',c+'cm',b+'cm'),hint:'切ると、新しい面（切り口）がいくつできる？',
   ex:[`切ると、切り口の面が<b>2つ</b>（切った両がわに1つずつ）新しくできます。ほかの面の合計は変わりません。`,`切り口は、たて${b}cm・高さ${c}cmの長方形です。　${b} × ${c} ＝ ${b*c}㎠`,`ふえた分は　${b*c} × 2 ＝ ${b*c*2}㎠`]}}},
{id:'s4',max:4,u:'rittai',g:'J',short:'水の深さ',name:'水の深さ・容積',pre:['s1'],motto:'水の体積は形が変わっても同じ。深さ ＝ 体積 ÷ 底面積',
 lib:['入れ物に入る水の体積を「容積」といいます。内のり（内がわの長さ）で計算します。1L ＝ 1000㎤。','水の体積 ＝ 底面積 × 深さ なので、<b>深さ ＝ 水の体積 ÷ 底面積</b>。','石を全部しずめると、石の体積の分だけ水面が上がります。上がった高さ ＝ 石の体積 ÷ 水そうの底面積。','入れ物をかたむけたり、ほかの入れ物にうつしたりしても、<b>水の体積は変わりません</b>。まず水の体積を出してから考えます。棒を立てたときは、水が入れる底面積がへります。'],
 gen(l,g){
  if(l===4){/* ★4 水がこぼれるまでかたむける・しきりのある水そう */
   const dec=v=>(String(+fmt(v)).split('.')[1]||'').length;
   if(g.r()<.55){/* かたむける（正面から見た図。左のふちから水がこぼれる） */
    const Lc=g.p([20,24,30,40]),H=g.p([16,20,24,30]),D=g.p([10,12,15,20]),k=g.i(0,2);
    const tilt=(poly,yR,labs)=>{const al=Math.atan2(H-yR,Lc),co=Math.cos(al),si=Math.sin(al),rot=([u,v])=>[u*co-v*si,u*si+v*co];
     const box=[[0,0],[Lc,0],[Lc,H],[0,H]].map(rot),xs=box.map(p=>p[0]),ys=box.map(p=>p[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
     const s=Math.min(300/(mxx-mnx),190/(mxy-mny)),ox=(540-(mxx-mnx)*s)/2-mnx*s,oy=24+mxy*s,S=p=>{const q=rot(p);return[R1(ox+q[0]*s),R1(oy-q[1]*s)]};
     const pp=a=>a.map(p=>S(p).join(',')).join(' ');let o=L2([R1(ox+mnx*s-30),R1(oy-mny*s)],[R1(ox+mxx*s+30),R1(oy-mny*s)],'tk')+`<polygon points="${pp(poly)}" class="s1"/><polygon points="${pp([[0,0],[Lc,0],[Lc,H],[0,H]])}" class="br"/>`;
     for(const[p,t,dx,dy,an]of labs){const q=S(p);o+=T(R1(q[0]+dx),R1(q[1]+dy),t,'',an||'middle')}
     return svg(540,R1(oy-mny*s+40),o)};
    if(k<2){let d;do{d=g.i(Math.floor(H/2)+2,H-2)}while(2*d-H<=1);const y=2*d-H,V=Lc*d*D;
     const labs=[[[Lc/2,0],Lc+'cm',14,24],[[0,H/2],H+'cm',-12,6,'end'],[[Lc,y/2],k===0?'？cm':y+'cm',12,6,'start'],[[0,H],'こぼれる所',-8,-8,'end']];
     if(k===0)return{q:`横${Lc}cm・高さ${H}cm・おくゆき${D}cmの直方体の入れ物に、深さ${d}cmまで水が入っています。底の左がわの辺を床につけたまま、右がわを持ち上げて入れ物をかたむけていくと、図のように、水面が左のふちにとどいて、水がこぼれる直前になりました（正面から見た図）。このとき、右がわの辺のところの水の深さ（図の？）は何cmですか。`,
      ans:y,unit:'cm',showFig:1,fig:tilt([[0,0],[Lc,0],[Lc,y],[0,H]],y,labs),hint:'水の体積は変わらない。正面から見た水の形は台形だね。',
      ex:[`水の体積は　${Lc} × ${d} × ${D} ＝ ${V}㎤（かたむけても変わらない）`,`かたむけたとき、正面から見た水の形は、上底${H}cm・下底？cm・高さ${Lc}cmの<b>台形</b>（左の辺が${H}cm、右の辺が？cm）。おくゆきは${D}cmなので　(${H} ＋ ？) × ${Lc} ÷ 2 × ${D} ＝ ${V}`,`(${H} ＋ ？) ＝ ${V} ÷ ${D} × 2 ÷ ${Lc} ＝ ${2*d} なので　？ ＝ ${2*d} − ${H} ＝ ${y}cm（「深さの2倍 − 高さ」と覚えてもよい）`]};
     const y2=g.i(0,y-1),out=(y-y2)*Lc/2*D;
     return{q:`横${Lc}cm・高さ${H}cm・おくゆき${D}cmの直方体の入れ物に、深さ${d}cmまで水が入っています。底の左がわの辺を床につけたまま、右がわを持ち上げてかたむけると、図のように右がわの辺のところの水の深さが${y}cmになり、水がこぼれる直前になりました。さらにかたむけて、右がわの辺のところの水の深さを${y2}cmにしました。こぼれた水は何㎤ですか。`,
      ans:out,unit:'㎤',showFig:1,fig:tilt([[0,0],[Lc,0],[Lc,y],[0,H]],y,labs),hint:'こぼれる直前からさらにかたむけると、左のふちはいつも水面。へった部分の形を考えよう。',
      ex:[`さらにかたむけても、水面は左のふち（こぼれる所）を通ります。だから、へった水は、正面から見ると、右がわの辺の${y}cmと${y2}cmの差 ${y-y2}cmを底辺、横${Lc}cmを高さとする<b>三角形</b>の部分です。`,`三角形の面積は　${y-y2} × ${Lc} ÷ 2 ＝ ${(y-y2)*Lc/2}㎠`,`おくゆきをかけて　${(y-y2)*Lc/2} × ${D} ＝ ${out}㎤（はじめの水 ${V}㎤ から計算しなくても、へった部分だけで求められる）`]}}
    let d,z,t=0;do{d=g.i(2,Math.floor(H/2)-1);z=2*d*Lc/H;t++}while(!Number.isInteger(z*2)&&t<100);if(!Number.isInteger(z*2)){d=H/4;z=Lc/2}
    const V=Lc*d*D,al=Math.atan2(H,z);
    const labs=[[[Lc/2,0],Lc+'cm',14,24],[[0,H/2],H+'cm',-12,6,'end'],[[z/2,0],'？cm',0,-10]];
    return{q:`横${Lc}cm・高さ${H}cm・おくゆき${D}cmの直方体の入れ物に、深さ${d}cmまで水が入っています。底の左がわの辺を床につけたまま、右がわを持ち上げてかたむけて、水面が左のふちにとどいたとき、水は図のように、底面の一部だけにふれていました（正面から見た図）。底面のうち、水にふれている部分の横の長さ（図の？）は何cmですか。`,
     ans:+fmt(z),unit:'cm',showFig:1,fig:(()=>{const co=Math.cos(Math.atan2(H,z)),si=Math.sin(Math.atan2(H,z));const rot=([u,v])=>[u*co-v*si,u*si+v*co];const box=[[0,0],[Lc,0],[Lc,H],[0,H]].map(rot),xs=box.map(p=>p[0]),ys=box.map(p=>p[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mny=Math.min(...ys),mxy=Math.max(...ys);
      const s=Math.min(300/(mxx-mnx),200/(mxy-mny)),ox=(540-(mxx-mnx)*s)/2-mnx*s,oy=24+mxy*s,S=p=>{const q=rot(p);return[R1(ox+q[0]*s),R1(oy-q[1]*s)]},pp=a=>a.map(p=>S(p).join(',')).join(' ');
      let o=`<polygon points="${pp([[0,0],[z,0],[0,H]])}" class="s1"/><polygon points="${pp([[0,0],[Lc,0],[Lc,H],[0,H]])}" class="br"/>`;for(const[p,tx,dx,dy,an]of labs){const q=S(p);o+=T(R1(q[0]+dx),R1(q[1]+dy),tx,'',an||'middle')}return svg(540,R1(oy-mny*s+40),o)})(),
     hint:`深さ${d}cmは、高さ${H}cmの半分より少ない。水の形は台形？ 三角形？`,
     ex:[`水の体積は　${Lc} × ${d} × ${D} ＝ ${V}㎤。深さ${d}cmは高さの半分（${H/2}cm）より少ないので、水面が左のふちにとどいたとき、水は右の辺までとどかず、正面から見た形は<b>直角三角形</b>になります。`,`三角形の、たての辺は${H}cm（左の辺全体）、横の辺が？cm。　${H} × ？ ÷ 2 × ${D} ＝ ${V}`,`？ ＝ ${V} ÷ ${D} × 2 ÷ ${H} ＝ ${fmt(z)}cm`]}}
   /* しきりのある水そう */
   let a1,a2,D,p,H,Q,t=0;do{a1=g.p([20,30,40,50]);a2=g.p([20,30,40,50]);D=g.p([10,20,25,30]);p=g.p([10,12,15,20]);H=p+g.p([10,15,20]);Q=g.p([400,500,600,800,1000,1200,1500,2000]);t++}while((a1*D*p%Q||a2*D*p%Q)&&t<300);
   const t1=a1*D*p/Q,t2=t1+a2*D*p/Q,k=g.i(0,2);
   const fig=(()=>{const s=Math.min(320/(a1+a2),190/H),x0=R1((540-(a1+a2)*s)/2),y0=30,W=R1((a1+a2)*s),Hh=R1(H*s),px=R1(x0+a1*s),ph=R1(p*s);
    return svg(540,R1(y0+Hh+40),`<rect x="${x0}" y="${y0}" width="${W}" height="${Hh}" class="br"/><line x1="${px}" y1="${R1(y0+Hh)}" x2="${px}" y2="${R1(y0+Hh-ph)}" class="ln"/><path d="M${R1(x0+a1*s/2)} 4V${y0+18}" class="hg"/>`
     +T(R1(x0+a1*s/2),R1(y0+Hh+24),'A '+a1+'cm')+T(R1(px+a2*s/2),R1(y0+Hh+24),'B '+a2+'cm')+T(R1(px+6),R1(y0+Hh-ph/2+6),p+'cm','','start')+T(R1(x0-10),R1(y0+Hh/2+6),H+'cm','','end')+T(R1(x0+a1*s/2+10),20,'水','','start'))})();
   const intro=`図のように、おくゆき${D}cm・高さ${H}cmの水そうが、高さ${p}cmのしきりで、横${a1}cmのAと横${a2}cmのBに分けられています。Aの上から、毎分${Q}㎤の水を入れます（しきりのあつさは考えません）。`;
   if(k===0){let tm;do{tm=g.i(Math.floor(t1)+1,Math.ceil(t2)-1)}while(false);if(!(tm>t1&&tm<t2))return this.gen(4,g);const dep=+fmt((Q*tm-a1*D*p)/(a2*D));if(dec(dep)>2)return this.gen(4,g);
    return{q:intro+`水を入れ始めてから${tm}分後に、Bの水の深さは何cmになっていますか。`,ans:dep,unit:'cm',showFig:1,fig,hint:'Aがしきりの高さまでいっぱいになってから、Bに水が流れこむよ。',
     ex:[`まずAだけに水がたまります。Aがしきりの高さ${p}cmになるのは　${a1} × ${D} × ${p} ÷ ${Q} ＝ ${fmt(t1)}分後`,`そのあとはBに流れこみます（Aの深さは${p}cmのまま）。${tm}分後までにBに入った水は　${Q} × (${tm} − ${fmt(t1)}) ＝ ${fmt(Q*(tm-t1))}㎤`,`Bの底面積は ${a2} × ${D} ＝ ${a2*D}㎠ なので　${fmt(Q*(tm-t1))} ÷ ${a2*D} ＝ ${dep}cm`]}}
   if(k===1){const h=g.i(p+1,H),tm=+fmt((a1+a2)*D*h/Q);if(dec(tm)>0)return this.gen(4,g);
    return{q:intro+`水そう全体の水の深さが${h}cmになるのは、水を入れ始めてから何分後ですか。`,ans:tm,unit:'分後',showFig:1,fig,hint:'しきりより上まで水が来たら、入っている水の量はどうなっている？',
     ex:[`深さ${h}cmはしきり（${p}cm）より高いので、そのときはAもBも水でうまって、水そう全体に<b>深さ${h}cmの水</b>が入っています。`,`その水の量は　(${a1} ＋ ${a2}) × ${D} × ${h} ＝ ${(a1+a2)*D*h}㎤。入れる順番（Aが先、Bがあと）は、合計の量には関係ありません。`,`${(a1+a2)*D*h} ÷ ${Q} ＝ ${tm}分後`]}}
   return{q:intro+`Aの水の深さが${p}cmになってから、Bの水の深さが${p}cmになるまでの間、Aの水の深さは変わりません。この間は何分ですか。`,ans:+fmt(t2-t1),unit:'分',showFig:1,fig,hint:'この間に入った水は、全部Bにたまっていくね。',
    ex:[`Aがしきりの高さまでいっぱいになると、あふれた水は全部Bに流れこみます。だからこの間、Aの深さは${p}cmのまま。`,`この間にBにたまる水は、Bをしきりの高さまでうめる量で　${a2} × ${D} × ${p} ＝ ${a2*D*p}㎤`,`${a2*D*p} ÷ ${Q} ＝ ${fmt(t2-t1)}分`]}}
  if(l===1){const a=g.p([20,25,30,40,50,60]),b=g.p([10,15,20,25,30]),c=g.p([20,25,30,40]),d=g.i(5,c-3),x=+fmt(a*b*d/1000),labs=[[a/2,0,0,a+'cm','middle',0,26],[0,c/2,0,c+'cm','end',-10,6],[a,c,b/2,b+'cm','start',10,4]];
   if(g.r()<.55)return{q:`内のりが たて${b}cm、横${a}cm、深さ${c}cmの水そうに、水を${x}L入れました。水の深さは何cmになりますか。`,
    ...choose(g,`${x} × 1000 ÷ (${b} × ${a})`,[`${x} ÷ (${b} × ${a})`,`${x} × 1000 ÷ (${b} + ${a})`,`${x} × 1000 ÷ (${b} × ${a} × ${c})`]),ans:d,unit:'cm',
    fig:tankFig(a,b,c,d,[...labs,[a,d/2,0,'？cm','start',8,6]]),hint:'Lを㎤になおそう。水の体積 ＝ 底面積 × 深さ。',
    ex:[`水の体積をcm³にそろえます。${x}L ＝ ${fmt(x*1000)}㎤（1L ＝ 1000㎤）`,`水そうの底面積は ${b} × ${a} ＝ ${a*b}㎠。水の体積 ＝ 底面積 × 深さ なので、深さ ＝ 水の体積 ÷ 底面積`,`${fmt(x*1000)} ÷ ${a*b} ＝ ${d}cm`]};
   return{q:`内のりが たて${b}cm、横${a}cm、深さ${c}cmの水そうに、深さ${d}cmまで水を入れました。水は何L入っていますか。`,
    ...choose(g,`${b} × ${a} × ${d} ÷ 1000`,[`${b} × ${a} × ${d}`,`${b} × ${a} × ${c} ÷ 1000`,`${b} × ${a} × ${d} ÷ 100`]),ans:x,unit:'L',
    fig:tankFig(a,b,c,d,[...labs,[a,d/2,0,d+'cm','start',8,6]]),hint:'水の部分だけの直方体を考えよう。高さは水の深さ。',
    ex:[`水の部分は、たて${b}cm・横${a}cm・高さ${d}cmの直方体です（水そうの深さ${c}cmではありません）。`,`${b} × ${a} × ${d} ＝ ${a*b*d}㎤`,`1L ＝ 1000㎤ なので　${a*b*d} ÷ 1000 ＝ ${x}L`]}}
  if(l===2){
   if(g.r()<.7){let a,b,c,d,rise,V;do{a=g.p([20,25,30,40,50]);b=g.p([10,15,20,25,30]);c=g.p([25,30,40]);d=g.i(8,c-10);rise=g.p([0.5,1,1.5,2,2.5,3,4]);V=a*b*rise}while(!Number.isInteger(V));
    const labs=[[a/2,0,0,a+'cm','middle',0,26],[a,c,b/2,b+'cm','start',10,4]],k=g.i(0,2);
    const ex0=`石を全部しずめると、<b>石の体積の分だけ</b>水面がおし上げられます。上がった部分の水は、底面積${b} × ${a} ＝ ${a*b}㎠の直方体の形です。`;
    if(k===0)return{q:`内のりが たて${b}cm、横${a}cmの水そうに、深さ${d}cmまで水が入っています。体積${V}㎤の石を入れて全部しずめると、水の深さは何cmになりますか。`,
     ...choose(g,`${d} + ${V} ÷ (${b} × ${a})`,[`${V} ÷ (${b} × ${a})`,`${d} + ${V} ÷ (${b} + ${a})`,`(${d} + ${V}) ÷ (${b} × ${a})`]),ans:d+rise,unit:'cm',
     fig:tankFig(a,b,c,d,[...labs,[a,d/2,0,d+'cm','start',8,6]]),hint:'石を入れると、水面はどれだけ上がる？',
     ex:[ex0,`上がった高さ　${V} ÷ ${a*b} ＝ ${fmt(rise)}cm`,`水の深さは　${d} + ${fmt(rise)} ＝ ${fmt(d+rise)}cm。上がった高さだけを答えにしないように。`]};
    if(k===1)return{q:`内のりが たて${b}cm、横${a}cmの水そうに、深さ${d}cmまで水が入っています。体積${V}㎤の石を入れて全部しずめると、水面は何cm上がりますか。`,
     ...choose(g,`${V} ÷ (${b} × ${a})`,[`${V} ÷ (${b} + ${a})`,`${V} ÷ (${b} × ${a} × ${d})`,`${V} ÷ ${b} ÷ ${a} + ${d}`]),ans:rise,unit:'cm',
     fig:tankFig(a,b,c,d,[...labs,[a,d/2,0,d+'cm','start',8,6]]),hint:'上がった部分の水は、どんな形？',
     ex:[ex0,`上がった部分の体積 ＝ 石の体積 ＝ ${V}㎤。高さ ＝ 体積 ÷ 底面積`,`${V} ÷ ${a*b} ＝ ${fmt(rise)}cm`]};
    return{q:`内のりが たて${b}cm、横${a}cmの水そうに水が入っています。石を入れて全部しずめると、水面が${fmt(rise)}cm上がりました。石の体積は何㎤ですか。`,
     ...choose(g,`${b} × ${a} × ${fmt(rise)}`,[`(${b} + ${a}) × ${fmt(rise)}`,`${b} × ${a} ÷ ${fmt(rise)}`,`${b} × ${a} × ${fmt(rise)} ÷ 1000`]),ans:V,unit:'㎤',
     fig:tankFig(a,b,c,d,labs),hint:'上がった部分の水の体積は、何の体積と同じ？',
     ex:[ex0,`上がった部分の体積が石の体積です。たて${b}cm・横${a}cm・高さ${fmt(rise)}cmの直方体と考えます。`,`${b} × ${a} × ${fmt(rise)} ＝ ${V}㎤`]}}
   const t=g.p([1,2]),A=g.p([20,24,30,32,40]),B=g.p([14,16,20,24]),C=g.p([12,15,18,21,24]),V=(A-2*t)*(B-2*t)*(C-t);
   return{q:`厚さ${t}cmの板で作った、ふたのない直方体の入れ物があります。外のりは、たて${B}cm、横${A}cm、高さ${C}cmです。この入れ物の容積は何㎤ですか。`,
    ...choose(g,`(${B} − ${2*t}) × (${A} − ${2*t}) × (${C} − ${t})`,[`(${B} − ${t}) × (${A} − ${t}) × (${C} − ${t})`,`(${B} − ${2*t}) × (${A} − ${2*t}) × (${C} − ${2*t})`,`${B} × ${A} × ${C}`]),ans:V,unit:'㎤',
    fig:boxFig(A,C,B,A+'cm',C+'cm',B+'cm','br'),hint:'板の厚さは、両がわにある？ 深さは、上にふたがないよ。',
    ex:['容積は<b>内のり</b>で計算します。外のりから板の厚さをひいて内のりを出します。',`たてと横は、両がわに板があるので ${t} × 2 ＝ ${2*t}cm ひきます：たて ${B-2*t}cm、横 ${A-2*t}cm。深さは底の板1まい分だけひきます：${C-t}cm（ふたがないので上はひかない）。`,`${B-2*t} × ${A-2*t} × ${C-t} ＝ ${V}㎤`]}}
  const t=g.p(['tilt','tilt','rod','two']);
  if(t==='tilt'){const Lc=g.p([20,24,30,36,40]),H=g.p([20,24,30]),x=2*g.i(4,Math.floor((H-4)/2)),D=g.p([10,12,15,20]),V=Lc*x/2*D;
   if(g.r()<.5)return{q:`おくゆき${D}cm、横${Lc}cm、高さ${H}cmの直方体の入れ物に水を入れ、底の辺を床につけたまま、図のようにかたむけました（正面から見た図）。水の部分は、直角をはさむ2辺が${Lc}cmと${x}cmの直角三角形になっています。入れ物をもとにもどすと、水の深さは何cmになりますか。`,
    ...choose(g,`${Lc} × ${x} ÷ 2 × ${D} ÷ (${Lc} × ${D})`,[`${Lc} × ${x} × ${D} ÷ (${Lc} × ${D})`,`${Lc} × ${x} ÷ 2 × ${D} ÷ (${H} × ${D})`,`${Lc} × ${x} ÷ 2 ÷ ${H}`]),ans:x/2,unit:'cm',showFig:1,
    fig:tiltFig(Lc,H,x),hint:'まず水の体積を出そう。かたむけても、もどしても水の体積は同じ。',
    ex:[`正面から見た水の形は直角三角形です。水の体積は　${Lc} × ${x} ÷ 2 × ${D} ＝ ${V}㎤`,`もとにもどすと底面は たて${D}cm・横${Lc}cm（${Lc*D}㎠）なので、深さは　${V} ÷ ${Lc*D} ＝ ${fmt(x/2)}cm`,`三角形を同じ底辺の長方形にならすと、高さは ${x}cm の<b>半分</b>になる、と考えてもよいです。`]};
   return{q:`おくゆき${D}cm、横${Lc}cm、高さ${H}cmの直方体の入れ物に水を入れ、底の辺を床につけたまま、図のようにかたむけました（正面から見た図）。水の部分は、直角をはさむ2辺が${Lc}cmと${x}cmの直角三角形になっています。入っている水は何㎤ですか。`,
    ...choose(g,`${Lc} × ${x} ÷ 2 × ${D}`,[`${Lc} × ${x} × ${D}`,`${Lc} × ${H} × ${D} ÷ 2`,`${Lc} × ${x} ÷ 2`]),ans:V,unit:'㎤',showFig:1,
    fig:tiltFig(Lc,H,x),hint:'水の形は、三角形を底面とした「たおれた三角柱」だよ。',
    ex:[`水の形は、正面の直角三角形を底面とする<b>三角柱</b>で、その高さはおくゆきの${D}cmです。`,`底面積　${Lc} × ${x} ÷ 2 ＝ ${Lc*x/2}㎠`,`体積　${Lc*x/2} × ${D} ＝ ${V}㎤。入れ物全体の半分（${Lc} × ${H} × ${D} ÷ 2）ではありません。`]}}
  if(t==='rod'){let a,b,e,d,S,h,c,tr=0;do{a=g.p([20,25,30,40]);b=g.p([10,15,20,25,30]);e=g.p([5,10]);d=g.i(6,20);S=a*b;h=S*d/(S-e*e);c=g.p([30,40]);tr++}while((S-e*e<S/3||Math.abs(h*10-Math.round(h*10))>1e-9||h>c-4)&&tr<300);
   if(Math.abs(h*10-Math.round(h*10))>1e-9){a=20;b=25;e=10;d=12;c=30;S=500;h=15}
   return{q:`内のりが たて${b}cm、横${a}cm、深さ${c}cmの水そうに、深さ${d}cmまで水が入っています。この中に、底面が1辺${e}cmの正方形で、長さが${c}cmの四角柱の棒を、底までまっすぐ立てました。水の深さは何cmになりますか。`,
    ...choose(g,`${a} × ${b} × ${d} ÷ (${a} × ${b} − ${e} × ${e})`,[`${d} + ${e} × ${e} × ${d} ÷ (${a} × ${b})`,`${a} × ${b} × ${d} ÷ (${a} × ${b} + ${e} × ${e})`,`${d} + ${e} × ${e} ÷ (${a} × ${b})`]),ans:h,unit:'cm',
    fig:tankFig(a,b,c,h,[[a/2,0,0,a+'cm','middle',0,26],[a,c,b/2,b+'cm','start',10,4],[a,h/2,0,'？cm','start',8,6]],[a*.55,e,c,b*.3]),hint:'棒のある所には水が入れない。水が入れる底面積はいくつ？',
    ex:[`水の体積は変わりません。　${b} × ${a} × ${d} ＝ ${S*d}㎤`,`棒を立てると、水が入れる部分の底面積は　${a} × ${b} − ${e} × ${e} ＝ ${S-e*e}㎠ にへります。`,`深さ ＝ 水の体積 ÷ 底面積　→　${S*d} ÷ ${S-e*e} ＝ ${fmt(h)}cm`,`石のように「棒の${d}cm分の体積だけ上がる」と考えると、上がった分の棒がさらに水につかることを見落とします。`]}}
  let SA,SB,dA,h,tr=0;do{SA=g.p([200,300,400,500,600]);SB=g.p([100,200,300,400,600]);dA=g.i(10,30);h=SA*dA/(SA+SB);tr++}while((SA===SB||Math.abs(h*10-Math.round(h*10))>1e-9)&&tr<300);
  if(Math.abs(h*10-Math.round(h*10))>1e-9){SA=300;SB=200;dA=20;h=12}
  return{q:`底面積が${SA}㎠の水そうAに、深さ${dA}cmまで水が入っています。底面積が${SB}㎠の空の水そうBに、Aの水の一部をうつして、AとBの水の深さを同じにします。水の深さは何cmになりますか。`,
   ...choose(g,`${SA} × ${dA} ÷ (${SA} + ${SB})`,[`${dA} ÷ 2`,`${SA} × ${dA} ÷ ${SB}`,`${SA} × ${dA} ÷ (${SA} × ${SB})`]),ans:h,unit:'cm',
   fig:(()=>{const a1=SA/10,a2=SB/10,gx=a1+Math.max(a1,a2)*.5;return fig3([[0,0,0],[gx+a2,dA+6,10]],P=>prism(RC(0,0,a1,dA),10,P,'s1')+prism(RC(0,0,a1,dA+6),10,P,'br')+prism(RC(gx,0,a2,dA+6),10,P,'br'),
    [[a1/2,0,0,`A（${SA}㎠）`,'middle',0,26],[gx+a2/2,0,0,`B（${SB}㎠）`,'middle',0,26],[0,dA/2,0,dA+'cm','end',-10,6]],{mw:360})})(),hint:'2つの水そうをくっつけて、1つの大きな水そうと考えてみよう。',
   ex:[`水の体積は　${SA} × ${dA} ＝ ${SA*dA}㎤。うつしても全体の水の量は変わりません。`,`深さが同じになるなら、AとBを<b>くっつけた1つの水そう</b>（底面積 ${SA} + ${SB} ＝ ${SA+SB}㎠）に入れたのと同じです。`,`${SA*dA} ÷ ${SA+SB} ＝ ${fmt(h)}cm。半分（${dA} ÷ 2）にはなりません（底面積がちがうから）。`]}}},
{id:'s5',u:'rittai',g:4,short:'展開図',name:'立体の面・辺・頂点と展開図',pre:[],motto:'組み立てたところを頭の中でたしかめる',
 lib:['直方体・立方体には、面が6つ、辺が12本、頂点が8つあります。直方体は、同じ長さの辺が4本ずつ3組です。','角柱の底面が□角形なら、面は □＋2、辺は □×3、頂点は □×2 です（上の□本・下の□本・たての□本）。','立方体の展開図では、<b>一列にならんだ3つの面の両はし</b>が向かい合います（1つとばし）。さいころは、向かい合う面の目の和が7です。','色をぬった立方体を切り分ける問題では、頂点・辺・面のまん中・内がわ、と場所ごとに分けて数えます。'],
 gen(l,g){
  if(l===1){const t=g.p(['cnt','cnt','sum','par']);
   if(t==='cnt'){const sh=g.p(['直方体','立方体','三角柱']),ask=g.p(['面','辺','頂点']),A={直方体:{面:6,辺:12,頂点:8},立方体:{面:6,辺:12,頂点:8},三角柱:{面:5,辺:9,頂点:6}}[sh][ask];
    const a=g.i(3,9),b=g.i(2,7),c=g.i(2,8),fg=sh==='三角柱'?triPrism(a,b,c,'','',''):sh==='立方体'?boxFig(a,a,a,'','',''):boxFig(a,c,b,'','','');
    const why={直方体:{面:'上下・前後・左右の3組で、2つずつあるので 2 × 3 ＝ 6',辺:'同じ方向の辺（たて・横・高さ）が4本ずつ3組なので 4 × 3 ＝ 12',頂点:'上の面に4つ、下の面に4つで 4 + 4 ＝ 8'},
     三角柱:{面:'底面（三角形）が2つ、側面（長方形）が3つで 2 + 3 ＝ 5',辺:'上の三角形に3本、下の三角形に3本、たての辺が3本で 3 × 3 ＝ 9',頂点:'上の三角形に3つ、下の三角形に3つで 3 + 3 ＝ 6'}};why.立方体=why.直方体;
    return{q:`下の図の${sh}の${ask}の数はいくつですか。`,ans:A,unit:ask==='辺'?'本':ask==='面'?'つ':'こ',fig:fg,hint:'見えない所（点線）もわすれずに数えよう。',
     ex:[`見えない所（点線）もふくめて数えます。`,`${sh}の${ask}は、${why[sh][ask]}。`,`答えは ${A}${ask==='辺'?'本':ask==='面'?'つ':'こ'}。決まった順番で数えると、2回数えたり数えわすれたりしません。`]}}
   if(t==='sum'){if(g.r()<.35){const a=g.i(2,15);return{q:`1辺が${a}cmの立方体の、すべての辺の長さの合計は何cmですか。`,...choose(g,`${a} × 12`,[`${a} × 6`,`${a} × 8`,`${a} × ${a} × ${a}`]),ans:a*12,unit:'cm',
     fig:boxFig(a,a,a,a+'cm','',''),hint:'立方体の辺は何本ある？',ex:['立方体の辺は<b>12本</b>で、全部同じ長さです。',`${a} × 12 ＝ ${a*12}cm`,`6は面の数、8は頂点の数です。辺の数とまちがえないように。`]}}
    let a,b,c;do{a=g.i(3,15);b=g.i(2,12);c=g.i(2,12)}while(a===b||b===c||a===c);
    return{q:`たて${b}cm、横${a}cm、高さ${c}cmの直方体の、すべての辺の長さの合計は何cmですか。`,...choose(g,`(${b} + ${a} + ${c}) × 4`,[`${b} × ${a} × ${c}`,`(${b} + ${a} + ${c}) × 2`,`${b} + ${a} + ${c}`]),ans:(a+b+c)*4,unit:'cm',
     fig:boxFig(a,c,b,a+'cm',c+'cm',b+'cm'),hint:'たての辺・横の辺・高さの辺は、それぞれ何本ずつある？',
     ex:[`直方体には、たて${b}cmの辺・横${a}cmの辺・高さ${c}cmの辺が<b>4本ずつ</b>あります。`,`1組（たて＋横＋高さ）は ${b} + ${a} + ${c} ＝ ${a+b+c}cm。それが4組分で　${a+b+c} × 4 ＝ ${(a+b+c)*4}cm`,`× 2 ではなく × 4。4本ずつあることを図でたしかめよう。`]}}
   const ask=g.p([['1つの面に平行な面はいくつですか。',1,'つ','向かい合う面だけが平行です。'],['1つの面に垂直な面はいくつですか。',4,'つ','向かい合う面（平行）以外の4つの面が垂直です。'],['1つの辺に平行な辺は、その辺のほかに何本ありますか。',3,'本','同じ向きの辺は4本ずつあるので、自分をのぞいて3本です。'],['1つの面に垂直な辺は何本ありますか。',4,'本','その面から、まっすぐ立ち上がる辺が4本あります。']]);
   const sh=g.p(['直方体','立方体']),a=g.i(3,9),b=g.i(2,7),c=g.i(2,8);
   return{q:`${sh}で、${ask[0]}`,ans:ask[1],unit:ask[2],fig:sh==='立方体'?boxFig(a,a,a,'','',''):boxFig(a,c,b,'','',''),hint:'図の1つの面（辺）に指をおいて、たしかめてみよう。',
    ex:['図の中で1つの面（辺）を決めて、まわりを順に見ていきます。',ask[3],`答えは ${ask[1]}${ask[2]}`]}}
  if(l===2){const cells=netPick(g),op=fold(cells);
   if(g.r()<.6){const L=g.sh(['あ','い','う','え','お','か']),k=g.i(0,5),j=op[k],opts=L.filter((_,i)=>i!==k).sort();
    const pairs=[];for(let i=0;i<6;i++)if(i<op[i])pairs.push(L[i]+'と'+L[op[i]]);
    return{q:`下の図は立方体の展開図です。組み立てたとき、面${L[k]}と向かい合う面はどれですか。`,pick:{opts,a:opts.indexOf(L[j])},showFig:1,
     fig:netFig(cells,L,k),hint:'一列にならんだ3つの面の両はしは、向かい合うよ。',
     ex:['展開図では、<b>一列にならんだ3つの面の両はし</b>（1つとばしの面）が向かい合います。となり合う面は向かい合いません。',`面${L[k]}と向かい合うのは 面${L[j]} です。`,`向かい合う面の組は　${pairs.join('、')}`]}}
   const pr=g.sh([[1,6],[2,5],[3,4]]),num=[];const done=new Set();let p=0;for(let i=0;i<6;i++){if(done.has(i))continue;const sw=g.r()<.5;num[i]=pr[p][sw?1:0];num[op[i]]=pr[p][sw?0:1];done.add(i);done.add(op[i]);p++}
   const k=g.i(0,5),labs=num.map((v,i)=>i===k?'？':String(v));
   return{q:'下の図はさいころの展開図です。さいころは、向かい合う面の目の数をたすと7になります。？の面の目の数はいくつですか。',ans:7-num[op[k]],unit:'',showFig:1,
    fig:netFig(cells,labs,k),hint:'？の面と向かい合う面はどれ？',
    ex:['展開図では、一列にならんだ3つの面の両はし（1つとばし）が向かい合います。',`？の面と向かい合うのは「${num[op[k]]}」の面です。`,`向かい合う面の和は7なので　7 − ${num[op[k]]} ＝ ${7-num[op[k]]}`]}}
  if(g.r()<.6){const n=g.i(3,6),k=g.p([3,2,2,1,1,0]),m=n-2;
   const A={3:8,2:12*m,1:6*m*m,0:m*m*m}[k];
   const ch={3:null,2:choose(g,`(${n} − 2) × 12`,[`${n} × 12`,`(${n} − 2) × 8`,`(${n} − 2) × (${n} − 2) × 6`]),1:choose(g,`(${n} − 2) × (${n} − 2) × 6`,[`${n} × ${n} × 6`,`(${n} − 2) × 6`,`(${n} − 1) × (${n} − 1) × 6`]),0:choose(g,`(${n} − 2) × (${n} − 2) × (${n} − 2)`,[`(${n} − 1) × (${n} − 1) × (${n} − 1)`,`${n} × ${n} × ${n} − ${n} × ${n} × 6`,`(${n} − 2) × 6`])}[k];
   const where={3:'立方体の<b>頂点</b>の所にある小さい立方体だけが3つの面に色がついています。頂点は8つ。',2:`<b>辺</b>の上で、両はし（頂点）をのぞいた所です。1本の辺に ${n} − 2 ＝ ${m}こ、辺は12本。`,1:`<b>面のまん中</b>（まわりをのぞいた所）です。1つの面に ${m} × ${m} ＝ ${m*m}こ、面は6つ。`,0:`外から見えない<b>内がわ</b>です。外の1だんをはがすと、1辺 ${n} − 2 ＝ ${m}こ の立方体が残ります。`}[k];
   return{q:`1辺${n}cmの立方体の表面全体に色をぬってから、1辺1cmの立方体に切り分けました。${k?k+'つの面に色がぬられた':'どの面にも色がぬられていない'}小さい立方体は何こありますか。`,...(ch||{}),ans:A,unit:'こ',
    fig:fig3([[0,0,0],[n,n,n]],P=>{let s=prism(RC(0,0,n,n),n,P);for(let i=1;i<n;i++)s+=L2(P(i,0,0),P(i,n,0),'br')+L2(P(0,i,0),P(n,i,0),'br')+L2(P(i,n,0),P(i,n,n),'br')+L2(P(0,n,i),P(n,n,i),'br')+L2(P(n,0,i),P(n,n,i),'br')+L2(P(n,i,0),P(n,i,n),'br');return s},[[n/2,0,0,n+'cm','middle',0,26]],{mh:180}),
    hint:'頂点・辺・面のまん中・内がわ、どこにある立方体？',
    ex:[`全部で ${n} × ${n} × ${n} ＝ ${n*n*n}こ の小さい立方体に分かれます。`,where,`答えは ${A}こ。（3面 8こ、2面 ${12*m}こ、1面 ${6*m*m}こ、0面 ${m*m*m}こ で、合計 ${8+12*m+6*m*m+m*m*m}こ になることでたしかめられます）`]}}
  const n=g.i(3,8),t=g.p(['e2v','e2f','v2e','f2e']),nm=['','','','三角柱','四角柱','五角柱','六角柱','七角柱','八角柱'][n];
  const S={e2v:[`辺の数が${3*n}本の角柱があります。この角柱の頂点の数はいくつですか。`,`${3*n} ÷ 3 × 2`,[`${3*n} ÷ 2`,`${3*n} − 2`,`${3*n} ÷ 3 + 2`],2*n,'こ'],
   e2f:[`辺の数が${3*n}本の角柱があります。この角柱の面の数はいくつですか。`,`${3*n} ÷ 3 + 2`,[`${3*n} ÷ 3 × 2`,`${3*n} ÷ 3`,`${3*n} + 2`],n+2,'つ'],
   v2e:[`頂点の数が${2*n}この角柱があります。この角柱の辺の数は何本ですか。`,`${2*n} ÷ 2 × 3`,[`${2*n} + 2`,`${2*n} × 3`,`${2*n} ÷ 2 + 2`],3*n,'本'],
   f2e:[`面の数が${n+2}この角柱があります。この角柱の辺の数は何本ですか。`,`(${n+2} − 2) × 3`,[`${n+2} × 3`,`${n+2} × 2`,`(${n+2} − 2) × 2`],3*n,'本']}[t];
  return{q:S[0],...choose(g,S[1],S[2]),ans:S[3],unit:S[4],hint:'まず「何角柱か」を考えよう。',
   ex:['□角柱の辺は、上の底面に□本・下の底面に□本・たてに□本で <b>□ × 3</b>本。頂点は上と下に□こずつで <b>□ × 2</b>こ。面は底面2つと側面□つで <b>□ + 2</b>。',t==='e2v'||t==='e2f'?`辺が${3*n}本なので、${3*n} ÷ 3 ＝ ${n} → <b>${nm}</b>です。`:t==='v2e'?`頂点が${2*n}こなので、${2*n} ÷ 2 ＝ ${n} → <b>${nm}</b>です。`:`面が${n+2}こなので、${n+2} − 2 ＝ ${n} → <b>${nm}</b>です。`,`${nm}の${t==='e2v'?'頂点は '+n+' × 2 ＝ '+2*n+'こ':t==='e2f'?'面は '+n+' + 2 ＝ '+(n+2)+'つ':'辺は '+n+' × 3 ＝ '+3*n+'本'}`]}}},
/* ---- データ ---- */
{id:'t1',u:'data',g:4,short:'グラフ',name:'表とグラフの読み取り',pre:['r1'],motto:'まず1めもりの大きさを読む',
 lib:['グラフを読むときは、まず<b>1めもりがいくつか</b>をたしかめます。数が書いてあるめもりの間が何こに分かれているかを数えます。','棒グラフは数の大小をくらべるのに、折れ線グラフは変わり方を見るのに使います。折れ線の<b>かたむきが急なほど</b>、変わり方が大きいです。','帯グラフ・円グラフは、全体を100％とした割合を表します。人数 ＝ 全体の人数 × 割合。円グラフの中心の角は 360° × 割合。','割合が大きくても、全体の人数がちがうと人数が多いとはかぎりません。人数でくらべるときは、それぞれ 全体 × 割合 を計算します。'],
 gen(l,g){
  if(l===1){
   if(g.r()<.55){const cats=g.sh(['サッカー','野球','水泳','バスケ','テニス','なわとび','たっきゅう']).slice(0,5),step=g.p([1,2,5]);let v;do{v=cats.map(()=>step*g.i(1,12))}while(new Set(v).size<5);
    const mx=Math.max(...v),mn=Math.min(...v),A=cats[v.indexOf(mx)],B=cats[v.indexOf(mn)],fig=barFig(cats,v,step,'人');
    if(g.r()<.3)return{q:'下の図の棒グラフは、クラスで好きなスポーツを調べたものです。このグラフの1めもりは何人を表していますか。',ans:step,unit:'人',fig,showFig:1,hint:'数が書いてあるめもりの間は、何めもりに分かれている？',
     ex:['数が書いてあるめもりの間が、何めもりに分かれているかを数えます。',`0から${5*step}までが5めもりに分かれているので、1めもりは　${5*step} ÷ 5 ＝ ${step}人`,'グラフを読むときは、まず1めもりの大きさをたしかめるくせをつけよう。']};
    return{q:`下の図の棒グラフは、クラスで好きなスポーツを調べたものです。いちばん多い「${A}」は、いちばん少ない「${B}」より何人多いですか。`,...ops(g,mx,mn,'-'),ans:mx-mn,unit:'人',fig,showFig:1,hint:`1めもりは${step}人。それぞれ何人か読もう。`,
     ex:[`1めもりは${step}人です（0から${5*step}までが5めもり）。`,`${A}は${mx}人、${B}は${mn}人。`,`ちがいはひき算で　${mx} − ${mn} ＝ ${mx-mn}人。棒の長さのちがいのめもりを数えて ${(mx-mn)/step} × ${step} としてもよいです。`]}}
   const hrs=[9,10,11,12,13,14,15];let v,d,best,tr=0;const down=g.r()<.3;
   do{v=[2*g.i(6,9)];for(let i=1;i<7;i++){const dv=i<4?2*g.i(0,3):2*g.i(-3,1);v.push(Math.max(2,Math.min(32,v[i-1]+dv)))}d=v.slice(1).map((x,i)=>x-v[i]);best=down?Math.min(...d):Math.max(...d);tr++}
   while((d.filter(x=>x===best).length!==1||(down?best>=0:best<=0))&&tr<500);
   const k=d.indexOf(best),opts=hrs.slice(0,6).map(h=>`${h}時〜${h+1}時`);
   return{q:`下の図の折れ線グラフは、ある日の気温の変わり方を表したものです。気温の${down?'下がり方':'上がり方'}がいちばん大きいのは、何時から何時の間ですか。`,pick:{opts,a:k},fig:lineFig(hrs.map(h=>h+'時'),v,2,'度'),showFig:1,hint:`線のかたむきが、いちばん急に${down?'下がって':'上がって'}いる所はどこ？`,
    ex:[`折れ線グラフでは、線の<b>かたむきが急な所ほど</b>変わり方が大きいです。1めもりは2度です。`,`1時間ごとの変わり方：${d.map((x,i)=>`${hrs[i]}〜${hrs[i+1]}時 ${x>0?'+'+x:x}度`).join('、')}`,`いちばん${down?'下がった':'上がった'}のは ${opts[k]}（${Math.abs(best)}度）です。気温がいちばん高い時こくとはちがいます。`]}}
  if(l===2){let ps,tr=0;do{const n=g.i(4,5);ps=[];let rest=100;for(let i=0;i<n-1;i++){const p=5*g.i(2,Math.min(9,(rest-10*(n-1-i))/5));ps.push(p);rest-=p}ps.push(rest);tr++}while((ps.some(p=>p<10)||new Set(ps).size<ps.length)&&tr<300);
   if(ps.some(p=>p<10))ps=[40,25,20,15];ps.sort((a,b)=>b-a);
   const nm=g.sh(['犬','ねこ','うさぎ','小鳥','金魚','かめ']),items=ps.map((p,i)=>({n:i===ps.length-1?'その他':nm[i],p})),k=g.i(0,ps.length-2),it=items[k];
   const kind=g.p(['pie','pie','band','ang']);
   if(kind==='ang')return{q:`下の図の円グラフは、すきな動物を調べた結果です。「${it.n}」の部分の中心の角は何度ですか。`,...choose(g,`360 × ${fmt(it.p/100)}`,[`360 ÷ ${it.p}`,`360 × ${it.p}`,`100 × ${fmt(it.p/100)}`]),ans:3.6*it.p,unit:'度',fig:pieFig(items,k,x=>x.p+'％'),showFig:1,hint:'円全体（360°）が100％。',
    ex:['円グラフでは、円全体の<b>360°</b>が100％（割合1）にあたります。',`「${it.n}」は${it.p}％ ＝ ${fmt(it.p/100)} なので　360 × ${fmt(it.p/100)} ＝ ${fmt(3.6*it.p)}度`,`たしかめ：${fmt(3.6*it.p)} ÷ 360 ＝ ${fmt(it.p/100)}`]};
   let N;do{N=g.p([40,60,80,120,160,200,240,300,400,500])}while((N*it.p)%100);const c=N*it.p/100;
   return{q:`${N}人に、すきな動物を聞きました。下の図の${kind==='band'?'帯':'円'}グラフはその結果です。「${it.n}」と答えた人は何人ですか。`,...choose(g,`${N} × ${fmt(it.p/100)}`,[`${N} ÷ ${fmt(it.p/100)}`,`${N} × ${it.p}`,`${N} ÷ ${it.p}`]),ans:c,unit:'人',
    fig:kind==='band'?bandFig([{items,hi:k}]):pieFig(items,k,x=>x.p+'％'),showFig:1,hint:it.p+'％を小数になおして、全体の人数にかけよう。',
    ex:[`全体（${N}人）を1とみると、「${it.n}」は${it.p}％ ＝ <b>${fmt(it.p/100)}</b> にあたります。`,`くらべる量 ＝ もとにする量 × 割合　→　${N} × ${fmt(it.p/100)} ＝ ${c}人`,`${N} × ${it.p} としないように。％は100でわって小数にしてから使います。`]}}
  if(g.r()<.55){let N1,N2,p1,p2,c1,c2,tr=0;do{N1=g.p([200,250,300,400,500]);N2=g.p([300,400,500,600,800]);p1=5*g.i(4,9);p2=5*g.i(3,8);c1=N1*p1/100;c2=N2*p2/100;tr++}
    while((N2<=N1||p2>=p1||c2===c1||!Number.isInteger(c1)||!Number.isInteger(c2))&&tr<500);
   if(!Number.isInteger(c1)||!Number.isInteger(c2)||c1===c2||N2<=N1||p2>=p1){N1=200;N2=400;p1=40;p2=30;c1=80;c2=120}
   const it=g.p(['図書館','公園','プール','科学館']),w=c2>c1?1:0;
   return{q:`ある町で、休みの日に行く場所を調べました。去年は${N1}人、今年は${N2}人に聞きました。下の図の帯グラフで「${it}」の割合は、去年${p1}％、今年${p2}％です。「${it}」と答えた人の数は、去年と今年でどちらが多いですか。`,
    ...choose(g,'それぞれ 全体の人数 × 割合 で人数を出してくらべる',['割合（％）が大きいほうが人数も多い','全体の人数が多いほうが多い','割合どうしをひいてくらべる']),pick:{opts:['去年','今年'],a:w},ask:'① どうやってくらべる？',kind:'くらべ方',showFig:1,
    fig:bandFig([{name:'去年',items:[{n:it,p:p1},{n:'その他',p:100-p1}],hi:0},{name:'今年',items:[{n:it,p:p2},{n:'その他',p:100-p2}],hi:0}]),hint:'全体の人数がちがうとき、割合だけでくらべられる？',
    ex:['全体の人数がちがうので、割合だけではくらべられません。それぞれの<b>人数</b>を出します。',`去年　${N1} × ${fmt(p1/100)} ＝ ${c1}人、今年　${N2} × ${fmt(p2/100)} ＝ ${c2}人`,`<b>${w?'今年':'去年'}</b>のほうが${Math.abs(c2-c1)}人多いです。${w?'割合はへったのに、人数はふえています。':''}`]}}
  let N,a,tr=0;do{N=g.p([30,36,40,45,60,72,90,120]);a=g.p([36,48,60,72,80,90,108,120,144]);tr++}while((N*a)%360&&tr<300);if((N*a)%360){N=40;a=72}
  const c=N*a/360,rest=360-a,b2=Math.round(rest*.55/6)*6,items=[{n:'A',p:a/3.6},{n:'B',p:b2/3.6},{n:'C',p:(rest-b2)/3.6}];
  return{q:`${N}人に3つの中からすきな色をえらんでもらい、円グラフにしました。Aをえらんだ人の部分の中心の角は${a}°でした。Aをえらんだ人は何人ですか。`,
   ...choose(g,`${N} × ${a} ÷ 360`,[`${N} × ${a} ÷ 100`,`${N} ÷ ${a}`,`${a} ÷ 360`]),ans:c,unit:'人',fig:pieFig(items,0,(x,i)=>i?'':a+'°'),hint:'中心の角が360°のとき、全体の人数。',
   ex:[`円全体の360°が全体の${N}人にあたります。Aの割合は　${a} ÷ 360 ＝ ${(()=>{const gc=(x,y)=>y?gc(y,x%y):x,d=gc(a,360);return`${a/d}/${360/d}`})()}（360°の何分のいくつか）`,`人数 ＝ 全体 × 割合　→　${N} × ${a} ÷ 360 ＝ ${c}人`,`100でわるのは％のとき。角度のときは360でわります。`]}}},
{id:'t2',u:'data',g:6,short:'代表値',name:'平均値・中央値・最頻値とちらばり',pre:['av1'],motto:'ならべてみる・数えてみる',
 lib:['<b>平均値</b>は 合計 ÷ 個数。<b>中央値</b>は、小さい順にならべたときの真ん中の値（個数が偶数なら、真ん中2つの平均）。<b>最頻値</b>は、いちばん多く出てくる値です。','中央値は「真ん中の順位の人の値」で、とびぬけて大きい値があっても動きにくいです。平均値は、とびぬけた値に引っぱられます。','度数分布表や柱状グラフ（ヒストグラム）は、「10m以上15m未満」のように区切り（階級）ごとに人数を数えたものです。「以上」はその数を入れる、「未満」は入れない。','わからない値がある問題は、平均 × 個数 で合計をもどして考えます。'],
 gen(l,g){
  const ctx=g.p([{n:'10点満点の小テストの点数',u:'点',lo:0,hi:10},{n:'1か月に読んだ本のさっ数',u:'さつ',lo:0,hi:10},{n:'シュートが入った回数',u:'回',lo:0,hi:10}]);
  if(l===1){const t=g.p(['med','mode','mean']);
   if(t==='med'){const n=g.p([7,9,8,10]);let v;do{v=Array.from({length:n},()=>g.i(1,10))}while(new Set(v).size<5);const s=[...v].sort((a,b)=>a-b),med=n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2;
    return{q:`${n}人の${ctx.n}は、${v.join('、')}（${ctx.u}）でした。中央値はいくつですか。`,...choose(g,'小さい順にならべて、真ん中の値を見る',['いちばん大きい値と小さい値の真ん中','合計を人数でわる','いちばん多く出てくる値を見る']),noEval:1,ask:'① 中央値はどうやって求める？',kind:'考え方',ans:med,unit:ctx.u,
     fig:dotFig(v,0,10),hint:'まず小さい順にならべよう。',
     ex:[`小さい順にならべると　${s.join('、')}`,n%2?`${n}人なので、真ん中は小さい方から${(n+1)/2}番目。中央値は ${med}${ctx.u}`:`${n}人（偶数）なので、真ん中の2つ（${n/2}番目と${n/2+1}番目）の平均。(${s[n/2-1]} + ${s[n/2]}) ÷ 2 ＝ ${fmt(med)}${ctx.u}`,'ならべる前の順番のまま真ん中を見たり、最大と最小の真ん中にしたりしないように。']}}
   if(t==='mode'){const n=g.i(8,12);let v,md;do{v=Array.from({length:n},()=>g.i(1,10));const c={};v.forEach(x=>c[x]=(c[x]||0)+1);const mx=Math.max(...Object.values(c));const ks=Object.keys(c).filter(k=>c[k]===mx);md=ks.length===1&&mx>=3?+ks[0]:null}while(md===null);
    return{q:`${n}人の${ctx.n}は、${v.join('、')}（${ctx.u}）でした。最頻値はいくつですか。`,...choose(g,'いちばん多く出てくる値を見る',['いちばん大きい値を見る','小さい順にならべて真ん中の値を見る','合計を人数でわる']),noEval:1,ask:'① 最頻値はどうやって求める？',kind:'考え方',ans:md,unit:ctx.u,
     fig:dotFig(v,0,10),hint:'それぞれの値が何回出てくるか数えよう。ドットプロットにするとすぐわかるよ。',
     ex:['最頻値は、データの中で<b>いちばん多く出てくる値</b>です。',`数えると、${md}が${v.filter(x=>x===md).length}回でいちばん多いです。`,`最頻値は ${md}${ctx.u}。ドットプロットでは、いちばん高く積み上がった所です。`]}}
   const n=g.p([4,5,8,10]);const v=Array.from({length:n},()=>g.i(1,10)),sum=v.reduce((a,b)=>a+b,0);
   return{q:`${n}人の${ctx.n}は、${v.join('、')}（${ctx.u}）でした。平均値はいくつですか。`,...choose(g,`(${v.join(' + ')}) ÷ ${n}`,[`(${Math.max(...v)} + ${Math.min(...v)}) ÷ 2`,`${v.join(' + ')}`,`(${v.join(' + ')}) × ${n}`]),ans:sum/n,unit:ctx.u,
    fig:dotFig(v,0,10),hint:'合計 ÷ 人数',
    ex:[`合計は　${v.join(' + ')} ＝ ${sum}`,`人数（${n}人）で等分します。　${sum} ÷ ${n} ＝ ${fmt(sum/n)}${ctx.u}`,'いちばん大きい値と小さい値の真ん中ではありません。全部の値を使います。']}}
  if(l===2){const c2=g.p([{n:'ソフトボール投げの記録',u:'m',b:10,w:5},{n:'50m走の記録',u:'秒',b:7,w:1},{n:'通学にかかる時間',u:'分',b:0,w:5}]);const k=g.i(5,6),N=g.p([20,25]);let cnt;
   do{cnt=Array.from({length:k},()=>g.i(1,8));const s=cnt.reduce((a,b)=>a+b,0);cnt[g.i(1,k-2)]+=N-s}while(cnt.some(c=>c<1||c>10));
   const cls=cnt.map((_,i)=>[c2.b+i*c2.w,c2.b+(i+1)*c2.w]),lab=c=>`${c[0]}${c2.u}以上${c[1]}${c2.u}未満`,fig=histFig(cls,cnt,c2.u),t=g.p(['read','per','rank','med']);
   if(t==='read'){const i=g.i(0,k-1);return{q:`下の図の柱状グラフは、${N}人の${c2.n}を表したものです。${lab(cls[i])}の人は何人ですか。`,ans:cnt[i],unit:'人',fig,showFig:1,hint:'「以上」はその数をふくむ、「未満」はふくまない。',
    ex:[`柱状グラフでは、横のじくの区切り（階級）ごとに、その中に入る人数を柱の高さで表しています。`,`${cls[i][0]}${c2.u}から${cls[i][1]}${c2.u}の間の柱の高さを読みます。`,`答えは ${cnt[i]}人。${cls[i][1]}${c2.u}ちょうどの人は、この階級には入りません（「未満」なので次の階級）。`]}}
   if(t==='per'){const i=g.i(1,k-2),up=g.r()<.5,c=up?cnt.slice(i).reduce((a,b)=>a+b,0):cnt.slice(0,i).reduce((a,b)=>a+b,0),bd=cls[i][0];
    return{q:`下の図の柱状グラフは、${N}人の${c2.n}を表したものです。${bd}${c2.u}${up?'以上':'未満'}の人は、全体の何％ですか。`,...choose(g,`${c} ÷ ${N} × 100`,[`${N} ÷ ${c} × 100`,`${c} × ${N} ÷ 100`,`${c} ÷ 100`]),ans:c/N*100,unit:'％',fig,showFig:1,hint:`まず${bd}${c2.u}${up?'以上':'未満'}の人数を合計しよう。`,
     ex:[`${bd}${c2.u}${up?'以上':'未満'}の柱の人数をたします。${(up?cnt.slice(i):cnt.slice(0,i)).join(' + ')} ＝ ${c}人`,`割合は　${c} ÷ ${N} ＝ ${fmt(c/N)}`,`百分率は100倍して　${fmt(c/N*100)}％`]}}
   const opts=cls.map(c=>`${c[0]}〜${c[1]}${c2.u}`);
   if(t==='rank'){const r=g.i(2,N-2),fromTop=c2.u!=='秒';let acc=0,j=-1;const ord=fromTop?[...cnt.keys()].reverse():[...cnt.keys()];for(const i of ord){acc+=cnt[i];if(acc>=r){j=i;break}}
    return{q:`下の図の柱状グラフは、${N}人の${c2.n}を表したものです。${fromTop?'値の大きいほう':'値の小さいほう'}から数えて${r}番目の人は、どの階級に入っていますか。`,pick:{opts,a:j},fig,showFig:1,hint:`${fromTop?'右':'左'}はしの柱から、人数をたしていこう。`,
     ex:[`${fromTop?'右':'左'}はし（${fromTop?'大きい':'小さい'}ほう）の階級から、人数を順にたしていきます。`,`${ord.slice(0,ord.indexOf(j)+1).map(i=>`${opts[i]} ${cnt[i]}人`).join(' → ')}（合計${ord.slice(0,ord.indexOf(j)+1).reduce((a,i)=>a+cnt[i],0)}人）`,`${r}番目の人は ${opts[j]} の階級に入ります。`]}}
   let acc=0,j1=-1,j2=-1;const m1=N%2?(N+1)/2:N/2,m2=N%2?m1:N/2+1;for(let i=0;i<k;i++){const a0=acc;acc+=cnt[i];if(j1<0&&acc>=m1)j1=i;if(j2<0&&acc>=m2)j2=i}
   if(j1!==j2)return this.gen(2,g);
   return{q:`下の図の柱状グラフは、${N}人の${c2.n}を表したものです。中央値は、どの階級に入っていますか。`,pick:{opts,a:j1},fig,showFig:1,hint:`${N}人の真ん中は何番目？`,
    ex:[N%2?`${N}人なので、中央値は小さいほうから${m1}番目の人の値です。`:`${N}人なので、中央値は小さいほうから${m1}番目と${m2}番目の人の値の平均です。`,`左の柱から人数をたしていくと　${cnt.slice(0,j1+1).map((c,i)=>`${opts[i]}まで ${cnt.slice(0,i+1).reduce((a,b)=>a+b,0)}人`).join('、')}`,`${N%2?m1+'番目':m1+'番目と'+m2+'番目'}は ${opts[j1]} の階級に入ります。`]}}
  if(g.r()<.5){const n=g.p([4,5,6]),m=g.i(5,8);let v,x;do{v=Array.from({length:n-1},()=>g.i(2,10));x=m*n-v.reduce((a,b)=>a+b,0)}while(x<0||x>10);const s=v.reduce((a,b)=>a+b,0);
   return{q:`${n}人の${ctx.n}の平均値は${m}${ctx.u}でした。そのうち${n-1}人は、${v.join('、')}（${ctx.u}）です。のこりの1人は何${ctx.u}ですか。`,
    ...choose(g,`${m} × ${n} − (${v.join(' + ')})`,[`${m} × ${n-1} − (${v.join(' + ')})`,`(${v.join(' + ')}) ÷ ${n-1}`,`${m} × ${n} − ${m} × ${n-1}`]),ans:x,unit:ctx.u,
    fig:tape([{top:`${n}人の合計 ${m}×${n} ＝ ${m*n}`,segs:[...v.map(y=>({v:Math.max(y,.4),t:y})),{v:Math.max(x,.4),t:'？',c:2}]}]),hint:'平均 × 人数 で、合計をもどしてみよう。',
    ex:[`平均 × 人数 ＝ 合計。${n}人の合計は　${m} × ${n} ＝ ${m*n}${ctx.u}`,`わかっている${n-1}人の合計は　${v.join(' + ')} ＝ ${s}${ctx.u}`,`のこりの1人は　${m*n} − ${s} ＝ ${x}${ctx.u}`]}}
  let v,mean,med,mode,tr=0;do{const n=g.p([8,10]);v=Array.from({length:n},()=>g.i(0,10));const s=[...v].sort((a,b)=>a-b);mean=v.reduce((a,b)=>a+b,0)/n;med=(s[n/2-1]+s[n/2])/2;const c={};v.forEach(x=>c[x]=(c[x]||0)+1);const mx=Math.max(...Object.values(c)),ks=Object.keys(c).filter(k=>c[k]===mx);mode=ks.length===1&&mx>=2?+ks[0]:null;tr++}
  while((mode===null||new Set([mean,med,mode]).size<3||Math.min(Math.abs(mean-med),Math.abs(mean-mode),Math.abs(med-mode))<.5)&&tr<500);
  if(mode===null){v=[1,2,2,2,3,5,8,9,9,10];mean=5.1;med=4;mode=2}
  const big=g.r()<.5,arr=[mean,med,mode],w=arr.indexOf(big?Math.max(...arr):Math.min(...arr)),s=[...v].sort((a,b)=>a-b),n=v.length;
  return{q:`下の図のドットプロットは、${n}人の${ctx.n}を表したものです。平均値・中央値・最頻値のうち、いちばん${big?'大きい':'小さい'}のはどれですか。`,pick:{opts:['平均値','中央値','最頻値'],a:w},fig:dotFig(v,0,10),showFig:1,hint:'3つとも計算してくらべよう。',
   ex:[`平均値　合計 ${v.reduce((a,b)=>a+b,0)} ÷ ${n} ＝ ${fmt(mean)}`,`中央値　小さい順に ${s.join('、')} の ${n/2}番目と${n/2+1}番目の平均で ${fmt(med)}。最頻値は いちばん多い ${mode}`,`いちばん${big?'大きい':'小さい'}のは <b>${['平均値','中央値','最頻値'][w]}</b>。3つの代表値は、データの形によって大小が入れかわります。`]}}},
/* ---- 場合の数 ---- */
{id:'t3',u:'data',g:6,short:'場合の数',name:'ならべ方と組み合わせ',pre:[],motto:'もれなく・重ならずに（樹形図・表）',
 lib:['場合の数は、<b>もれなく・重ならずに</b>数えることが大切です。樹形図（木の枝のような図）や表をかいて数えます。','<b>ならべ方</b>（順番がある）：4人を1列にならべるとき、1番目は4通り、そのそれぞれに2番目が3通り…なので 4 × 3 × 2 × 1。','<b>組み合わせ</b>（順番がない）：AとBの試合と、BとAの試合は同じ。ならべ方の数を、重なっている数でわります。','数字カードで整数を作るとき、0は一番上の位に使えません。'],
 gen(l,g){
  if(l===1){const ctx=g.p([{t:'リレーの走る順番',w:'人'},{t:'写真をとるときの横1列のならび方',w:'人'},{t:'発表する順番',w:'人'}]);
   if(g.r()<.55){const n=g.i(3,4),nm=g.sh(PEOPLE).slice(0,n),f=n===3?6:24,arr=Array.from({length:n},(_,i)=>n-i);
    return{q:`${nm.join('・')}の${n}人で、${ctx.t}を決めます。順番は全部で何通りありますか。`,...choose(g,arr.join(' × '),[arr.join(' + '),`${n} × ${n}`,Array(n).fill(n).join(' × '),`${n} × ${n-1}`]),ans:f,unit:'通り',
     fig:treeFig(nm.map(x=>x.replace('さん','')),n),hint:`1番目が${nm[0]}のときに何通りあるか、樹形図でたしかめよう。`,
     ex:[`1番目は${n}人のだれでもよいので${n}通り。そのそれぞれに、2番目はのこりの${n-1}人から${n-1}通り…と決まっていきます。`,`図は1番目が${nm[0].replace('さん','')}のときの樹形図で${f/n}通り。1番目がほかの人でも同じなので、${arr.join(' × ')} ＝ ${f}通り`,`${arr.join(' + ')} のように<b>たす</b>のではありません。「それぞれに」枝が分かれるので<b>かける</b>のです。`]}}
   const n=g.i(3,6),nm=g.sh(PEOPLE.concat(['ひなさん'])).slice(0,n),job=g.p([['委員長','副委員長'],['1番目','2番目'],['キャプテン','副キャプテン']]);
   return{q:`${n}人（${nm.join('・')}）の中から、${job[0]}と${job[1]}を1人ずつえらびます。えらび方は何通りありますか。`,...choose(g,`${n} × ${n-1}`,[`${n} × ${n-1} ÷ 2`,`${n} + ${n-1}`,`${n} × ${n}`]),ans:n*(n-1),unit:'通り',
    fig:treeFig(nm.map(x=>x.replace('さん','')),2),hint:`${job[0]}が${nm[0]}のとき、${job[1]}は何通り？`,
    ex:[`${job[0]}は${n}人から${n}通り。そのそれぞれに、${job[1]}はのこりの${n-1}人から${n-1}通り。`,`図は${job[0]}が${nm[0].replace('さん','')}のとき（${n-1}通り）。全部で　${n} × ${n-1} ＝ ${n*(n-1)}通り`,`「AさんがB委員長・Bさんが副」と「Bさんが委員長・Aさんが副」はちがうので、2でわりません。`]}}
  if(l===2){const t=g.p(['match','hand','pick2','pick3']);
   if(t==='pick3'){const n=g.i(4,6),nm=NAMES.slice(0,n),c=n*(n-1)*(n-2)/6;return{q:`${nm.join('・')}の${n}人の中から、そうじ当番を3人えらびます。えらび方は何通りありますか。`,
    ...choose(g,`${n} × ${n-1} × ${n-2} ÷ 6`,[`${n} × ${n-1} × ${n-2}`,`${n} × ${n-1} × ${n-2} ÷ 3`,`${n} × 3`]),ans:c,unit:'通り',hint:'えらぶ順番はかんけいないよ。',
    ex:[`もし順番をつけてえらぶと　${n} × ${n-1} × ${n-2} ＝ ${n*(n-1)*(n-2)}通り。`,`でも当番は順番がないので、同じ3人（たとえばA・B・C）が、ならべ方の 3 × 2 × 1 ＝ 6通り分 重なって数えられています。`,`${n*(n-1)*(n-2)} ÷ 6 ＝ ${c}通り${n===5?'（えらばない2人を決める、と考えて 5 × 4 ÷ 2 ＝ 10 でもよい）':''}`]}}
   const n=t==='pick2'?g.i(4,7):g.i(4,8),c=n*(n-1)/2,S={match:[`${n}チームが、どのチームとも1回ずつ試合をします（総当たり）。試合は全部で何試合ですか。`,'試合','AとB、BとAの試合は同じ'],
    hand:[`${n}人が、どの人とも1回ずつあく手をします。あく手は全部で何回ですか。`,'回','AさんとBさん、BさんとAさんのあく手は同じ'],
    pick2:[`${n}種類のアイスクリームの中から、ちがう2種類をえらんで買います。えらび方は何通りありますか。`,'通り','「バニラとチョコ」と「チョコとバニラ」は同じ']}[t];
   return{q:S[0],...choose(g,`${n} × ${n-1} ÷ 2`,[`${n} × ${n-1}`,`${n} × ${n}`,`${n} + ${n-1}`]),ans:c,unit:S[1],fig:chordFig(NAMES.slice(0,n)),hint:'点と点を結ぶ線の数と同じだよ。',
    ex:[`1つから出る線は、自分以外の${n-1}本。${n}こ分で ${n} × ${n-1} ＝ ${n*(n-1)}本…と数えると、1本の線を両はしから<b>2回</b>数えています。`,`${S[2]}なので、2でわります。　${n} × ${n-1} ÷ 2 ＝ ${c}${S[1]}`,`図のように点を結ぶ線を数えても、${c}本になります。`]}}
  const t=g.p(['zero3','zero3','even','zero2','zeroEven']);
  if(t==='zero2'||t==='zero3'||t==='zeroEven'){const n=g.i(4,5);let ds;do{ds=[0,...g.sh([1,2,3,4,5,6,7,8,9]).slice(0,n-1)].sort((a,b)=>a-b)}while(t==='zeroEven'&&!ds.some(d=>d&&d%2===0));
   const ep=ds.filter(d=>d&&d%2===0).length;
   if(t==='zero2')return{q:`${ds.join('、')}の${n}まいのカードがあります。このうち2まいをならべて、2けたの整数をつくります。整数は何こできますか。`,...choose(g,`${n-1} × ${n-1}`,[`${n} × ${n-1}`,`${n-1} × ${n-2}`,`${n} × ${n}`]),ans:(n-1)*(n-1),unit:'こ',fig:cardFig(ds),hint:'0は十の位に使える？',
    ex:['十の位に<b>0は使えません</b>（05は2けたではありません）。',`十の位は0以外の${n-1}通り。一の位は、十の位で使ったカード以外の${n-1}通り（0も使える）。`,`${n-1} × ${n-1} ＝ ${(n-1)*(n-1)}こ`]};
   if(t==='zero3')return{q:`${ds.join('、')}の${n}まいのカードがあります。このうち3まいをならべて、3けたの整数をつくります。整数は何こできますか。`,...choose(g,`${n-1} × ${n-1} × ${n-2}`,[`${n} × ${n-1} × ${n-2}`,`${n-1} × ${n-2} × ${n-3}`,`${n} × ${n} × ${n}`]),ans:(n-1)*(n-1)*(n-2),unit:'こ',fig:cardFig(ds),hint:'0は百の位に使える？',
    ex:['百の位に<b>0は使えません</b>。',`百の位は0以外の${n-1}通り。十の位は、のこりの${n-1}まい（0もふくむ）から${n-1}通り。一の位はのこりの${n-2}通り。`,`${n-1} × ${n-1} × ${n-2} ＝ ${(n-1)*(n-1)*(n-2)}こ`]};
   const a=(n-1)*(n-2),b=ep*(n-2)*(n-2);
   return{q:`${ds.join('、')}の${n}まいのカードがあります。このうち3まいをならべて3けたの整数をつくるとき、<b>偶数</b>は何こできますか。`,...choose(g,`${n-1} × ${n-2} + ${ep} × ${n-2} × ${n-2}`,[`${ep+1} × ${n-1} × ${n-2}`,`${ep+1} × ${n-2} × ${n-2}`,`${n-1} × ${n-1} × ${n-2} ÷ 2`]),ans:a+b,unit:'こ',fig:cardFig(ds),hint:'一の位が0のときと、0でないときに分けよう。',
    ex:['偶数は一の位が偶数（0もふくむ）。一の位が<b>0のとき</b>と<b>0以外の偶数のとき</b>で、百の位に使えるカードの数が変わるので分けて数えます。',`一の位が0：百の位は${n-1}通り、十の位は${n-2}通りで　${n-1} × ${n-2} ＝ ${a}こ`,`一の位が${ds.filter(d=>d&&d%2===0).join('か')}（${ep}通り）：百の位は0と一の位のカード以外の${n-2}通り、十の位は${n-2}通りで　${ep} × ${n-2} × ${n-2} ＝ ${b}こ`,`合わせて　${a} + ${b} ＝ ${a+b}こ`]}}
  const n=g.i(4,5);let ds;do{ds=g.sh([1,2,3,4,5,6,7,8,9]).slice(0,n).sort((a,b)=>a-b)}while(!ds.some(d=>d%2===0));const e=ds.filter(d=>d%2===0).length;
  return{q:`${ds.join('、')}の${n}まいのカードがあります。このうち3まいをならべて3けたの整数をつくるとき、偶数は何こできますか。`,...choose(g,`${e} × ${n-1} × ${n-2}`,[`${n} × ${n-1} × ${n-2} ÷ 2`,`${n} × ${n-1} × ${n-2}`,`${e} × ${n} × ${n}`]),ans:e*(n-1)*(n-2),unit:'こ',fig:cardFig(ds),hint:'偶数かどうかは、どの位で決まる？ その位から決めよう。',
   ex:[`偶数かどうかは<b>一の位</b>で決まるので、一の位から決めます。一の位は偶数のカード（${ds.filter(d=>d%2===0).join('、')}）の${e}通り。`,`百の位はのこりの${n-1}通り、十の位はさらにのこりの${n-2}通り。`,`${e} × ${n-1} × ${n-2} ＝ ${e*(n-1)*(n-2)}こ`]}}},
{id:'t4',max:4,u:'data',g:'J',short:'入試場合',name:'入試の場合の数（道順・硬貨・ぬり分け）',pre:['t3'],motto:'書きこんで数える・場合分けして数える',
 lib:['<b>最短の道順</b>：A からの行き方の数を、交差点ごとに書きこみます。それぞれの交差点は「左から来る数 ＋ 下から来る数」。通れない所は0にします。','Pを通る道順は、（AからPまで）×（PからBまで）。それぞれの行き方に、それぞれの行き方がつながるのでかけ算です。','<b>硬貨の出し方</b>：大きい硬貨から、何まい使うかを決めて表にします。','<b>ぬり分け</b>：となり合う所の多い所から先にぬります。同じ色を使ってよいかどうかで場合分けします。'],
 gen(l,g){
  if(l===4){/* ★4 0をふくむカードと3の倍数・となり合う ならび方・□番目の数 */const t=g.p(['mul3','adj','rank']),fa=n=>n<=1?1:n*fa(n-1);
   if(t==='mul3'){let ds,sets;do{ds=[0,...g.sh([1,2,3,4,5,6,7,8,9]).slice(0,4)].sort((a,b)=>a-b);sets=[];for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)for(let k=j+1;k<5;k++){const s=[ds[i],ds[j],ds[k]];if((s[0]+s[1]+s[2])%3===0)sets.push(s)}}while(sets.length<2||!sets.some(s=>s[0]===0)||!sets.some(s=>s[0]!==0));
    const w0=sets.filter(s=>s[0]===0),w1=sets.filter(s=>s[0]!==0),ans=w0.length*4+w1.length*6,J=s=>`{${s.join(',')}}`;
    return{q:`${ds.join('、')}の5まいのカードから3まいをえらんでならべ、3けたの整数をつくります。3の倍数は何こできますか。`,ans,unit:'こ',fig:cardFig(ds),hint:'3の倍数は、各位の数の和が3の倍数。まず、和が3の倍数になる3まいの組をさがそう。',
     ex:[`3の倍数は、<b>各位の数の和が3の倍数</b>になる数です。和が3の倍数になる3まいの組は　${sets.map(J).join('、')}`,`0をふくまない組（${w1.map(J).join('、')}）は、ならべ方が 3 × 2 × 1 ＝ 6こずつ → ${w1.length} × 6 ＝ ${w1.length*6}こ`,`0をふくむ組（${w0.map(J).join('、')}）は、百の位に0を使えないので 2 × 2 × 1 ＝ 4こずつ → ${w0.length} × 4 ＝ ${w0.length*4}こ`,`合わせて ${w1.length*6} ＋ ${w0.length*4} ＝ ${ans}こ`]}}
   if(t==='adj'){const n=g.i(4,6),ty=g.p(['next','not','ends','three']),nm=NAMES.slice(0,n),all=fa(n);let q,ans,ex;
    if(ty==='next'){ans=2*fa(n-1);q='AとBがとなり合うならび方';ex=[`AとBを<b>ひもでつないで1人</b>とみると、${n-1}人のならび方で　${[...Array(n-1)].map((_,i)=>n-1-i).join(' × ')} ＝ ${fa(n-1)}通り`,`それぞれについて、ひもの中が「AB」と「BA」の2通りあります。`,`${fa(n-1)} × 2 ＝ ${ans}通り`]}
    else if(ty==='not'){ans=all-2*fa(n-1);q='AとBがとなり合わないならび方';ex=[`全部のならび方は　${[...Array(n)].map((_,i)=>n-i).join(' × ')} ＝ ${all}通り`,`AとBがとなり合うならび方は、AとBを1人とみて ${fa(n-1)}通り、AB・BAの2通りで　${fa(n-1)} × 2 ＝ ${2*fa(n-1)}通り`,`となり合わないのは、全部からひいて　${all} − ${2*fa(n-1)} ＝ ${ans}通り`]}
    else if(ty==='ends'){ans=2*fa(n-2);q='AとBが両はしにくるならび方';ex=[`両はしは、左がA・右がB か、左がB・右がA の2通り。`,`まん中の${n-2}人のならび方は　${n-2>1?[...Array(n-2)].map((_,i)=>n-2-i).join(' × ')+' ＝ ':''}${fa(n-2)}通り`,`${fa(n-2)} × 2 ＝ ${ans}通り`]}
    else{ans=6*fa(n-2);q='A・B・Cの3人が続けてならぶならび方';ex=[`A・B・Cの3人を<b>1つのかたまり</b>とみると、${n-2}つのならび方で ${fa(n-2)}通り`,`かたまりの中の3人のならび方は　3 × 2 × 1 ＝ 6通り`,`${fa(n-2)} × 6 ＝ ${ans}通り`]}
    return{q:`${nm.join('、')}の${n}人が、横1列にならびます。${q}は何通りありますか。`,ans,unit:'通り',hint:ty==='not'?'となり合うほうが数えやすい。全体からひこう。':'くっついている人たちを、ひとまとまりにして考えよう。',ex}}
   const ds=[0,...g.sh([1,2,3,4,5,6,7,8,9]).slice(0,4)].sort((a,b)=>a-b),big=g.r()<.4,N=g.i(5,44),cmp=(a,b)=>big?b-a:a-b;
   const nums=[];for(const h of ds)for(const u of ds)for(const o of ds)if(h&&h!==u&&h!==o&&u!==o)nums.push(h*100+u*10+o);nums.sort(cmp);const ans=nums[N-1];
   const H=ds.filter(x=>x).sort(cmp),idx=N-1,hb=Math.floor(idx/12),r1=idx%12,h=H[hb],rest=ds.filter(x=>x!==h).sort(cmp),tn=rest[Math.floor(r1/3)],r2=r1%3,rest2=rest.filter(x=>x!==tn);
   const w=big?'大きい':'小さい';
   return{q:`${ds.join('、')}の5まいのカードから3まいをえらんでならべ、3けたの整数をつくります。できる整数を${w}ほうから順にならべたとき、${N}番目の数は何ですか。`,ans,unit:'',fig:cardFig(ds),hint:'百の位を1つ決めると、何こずつできるかな？',
    ex:[`百の位を決めると、十の位はのこり4まい、一の位はのこり3まいから選ぶので、百の位が同じ数は 4 × 3 ＝ <b>12こずつ</b>。（百の位に0は使えません）`,`${w}ほうから、百の位が ${H.join('、')} の順に12こずつ。${N}番目は ${12*hb+1}〜${12*hb+12}番目の組で、百の位が <b>${h}</b> の数の中の ${r1+1}番目。`,`百の位が${h}のとき、十の位は ${rest.join('、')} の順に3こずつなので、${r1+1}番目は十の位が <b>${tn}</b> の数の中の ${r2+1}番目。一の位は ${rest2.join('、')} の順。`,`答えは ${ans}`]}}
  if(l===1){let m,n;do{m=g.i(2,5);n=g.i(2,4)}while(m+n<5);const c=pathDP(m,n),toP=g.r()<.5;let p=[m,n];if(toP)do{p=[g.i(1,m),g.i(1,n)]}while(p[0]+p[1]<3||(p[0]===m&&p[1]===n));
   const ans=c[p[0]][p[1]],to=toP?'P':'B';
   return{q:`下の図のような道があります。Aから${to}まで、遠回りしないで（右か上にだけ進んで）行く道順は何通りありますか。`,ans,unit:'通り',fig:gridFig(m,n,toP?{p}:{}),showFig:1,hint:'交差点ごとに、そこまでの行き方の数を書きこんでいこう。',
    ex:['それぞれの交差点に「Aからそこまでの行き方の数」を書きこみます。下の行と左の列は、まっすぐ行くしかないので全部<b>1</b>。',`ほかの交差点は「<b>左の数 ＋ 下の数</b>」（左から来る道と下から来る道があるから）。`,`${toP?'Pまでの':''}書きこんだ数（上の行から）：${dpRows(c,p[0],p[1])}`,`${to}は ${ans}通り`]}}
  if(l===2){const t=g.p(['pass','coin','dice']);
   if(t==='pass'){const m=g.i(3,5),n=g.i(2,4),p=[g.i(1,m-1),g.i(1,n-1)],c1=comb(p[0]+p[1],p[0]),c2=comb(m-p[0]+n-p[1],m-p[0]),tot=comb(m+n,m);
    return{q:`下の図のような道があります。AからBまで、遠回りしないで行くとき、Pを通る道順は何通りありますか。`,...choose(g,`${c1} × ${c2}`,[`${c1} + ${c2}`,`${tot} − ${c1} × ${c2}`,`${c1} × ${c2} × 2`]),ans:c1*c2,unit:'通り',fig:gridFig(m,n,{p}),showFig:1,hint:'AからPまでと、PからBまでに分けて考えよう。',
     ex:[`AからPまでの道順は${c1}通り、PからBまでの道順は${c2}通り（それぞれ書きこんで数えます）。`,`AからPへの<b>それぞれ</b>の行き方に、PからBへの${c2}通りがつながるので、かけ算です。`,`${c1} × ${c2} ＝ ${c1*c2}通り。（ちなみにPを通らない道順は ${tot} − ${c1*c2} ＝ ${tot-c1*c2}通り）`]}}
   if(t==='coin'){let a,b,c,X,ways,tr=0;do{a=g.i(3,7);b=g.i(1,3);c=g.i(1,3);X=10*g.i(10,Math.floor((10*a+50*b+100*c)/10));ways=[];for(let z=c;z>=0;z--)for(let y=b;y>=0;y--){const r=X-100*z-50*y;if(r>=0&&r%10===0&&r/10<=a)ways.push([z,y,r/10])}tr++}while((ways.length<2||ways.length>6)&&tr<500);
    if(ways.length<2){a=5;b=2;c=1;X=150;ways=[[1,1,0],[1,0,5],[0,2,5]]}
    return{q:`10円玉が${a}まい、50円玉が${b}まい、100円玉が${c}まいあります。これらを使って、おつりのないように${X}円をはらう方法は何通りありますか。`,ans:ways.length,unit:'通り',hint:'100円玉を何まい使うかから決めて、表にしよう。',
     ex:['大きい硬貨から順に、何まい使うかを決めていきます（100円玉 → 50円玉 → のこりを10円玉）。',`（100円玉, 50円玉, 10円玉）のまい数：${ways.map(w=>`（${w.join(', ')}）`).join('、')}`,`10円玉は${a}まいまでしか使えないことに注意して、全部で ${ways.length}通り`]}}
   const k=g.i(3,11),pr=[];for(let x=1;x<=6;x++){const y=k-x;if(y>=1&&y<=6)pr.push([x,y])}
   return{q:`大小2つのさいころを同時にふります。出た目の数の和が${k}になるのは何通りありますか。`,ans:pr.length,unit:'通り',hint:'大きいさいころの目を1から順に決めて、小さいさいころの目を考えよう。',
    ex:['大きいさいころの目を1から6まで順に決めて、和が'+k+'になる小さいさいころの目をさがします（表にしてもよい）。',`（大, 小）＝ ${pr.map(p=>`（${p.join(', ')}）`).join('、')}`,`全部で ${pr.length}通り。（大2・小3）と（大3・小2）は<b>別の出方</b>として数えます。`]}}
  if(g.r()<.4){let m,n,x;do{m=g.i(3,5);n=g.i(2,4);x=[g.i(1,m-1),g.i(1,n-1)]}while(m+n<5);const c=pathDP(m,n,x),ans=c[m][n];
   return{q:`下の図のような道があります。×の交差点は工事中で通れません。AからBまで、遠回りしないで行く道順は何通りありますか。`,ans,unit:'通り',fig:gridFig(m,n,{x}),showFig:1,hint:'×の交差点には「0」を書きこもう。',
    ex:['交差点ごとに「左の数 ＋ 下の数」を書きこんでいきます。<b>×の交差点は0</b>にします（そこからは先に進めないから）。',`書きこんだ数（上の行から）：${dpRows(c,m,n)}`,`Bは ${ans}通り。（全部の道順 ${comb(m+n,m)}通りから、×を通る道順 ${comb(m+n,m)-ans}通りをひいても求められます）`]}}
  const lay=g.p(['line','ring','grid','side']),k=lay==='ring'?g.i(4,5):g.i(3,5);
  const adj={line:[[0,1],[1,2],[2,3]],ring:[[0,1],[0,2],[0,3],[1,2],[2,3],[1,3]],grid:[[0,1],[0,2],[1,3],[2,3]],side:[[0,1],[0,2],[0,3],[1,2],[2,3]]}[lay];
  let cnt=0;for(let a=0;a<k**4;a++){const c=[a%k,Math.floor(a/k)%k,Math.floor(a/k/k)%k,Math.floor(a/k/k/k)];if(adj.every(([i,j])=>c[i]!==c[j]))cnt++}
  const fig=lay==='line'?svg(540,130,[0,1,2,3].map(i=>`<rect x="${90+i*90}" y="20" width="90" height="90" class="s1"/>`+T(135+i*90,72,'ABCD'[i])).join('')):
   lay==='grid'?svg(540,200,[0,1,2,3].map(i=>`<rect x="${180+(i%2)*90}" y="${10+Math.floor(i/2)*90}" width="90" height="90" class="s1"/>`+T(225+(i%2)*90,62+Math.floor(i/2)*90,'ABCD'[i])).join('')):
   lay==='side'?svg(540,200,`<rect x="160" y="10" width="110" height="180" class="s1"/>`+T(215,106,'A')+[1,2,3].map(i=>`<rect x="270" y="${10+(i-1)*60}" width="110" height="60" class="s1"/>`+T(325,46+(i-1)*60,'ABCD'[i])).join('')):
   svg(540,250,[1,2,3].map(i=>{const a0=(i-1)*120,a1=i*120,f=d=>[R1(270+110*Math.sin(d*Math.PI/180)),R1(125-110*Math.cos(d*Math.PI/180))],p=f(a0),q=f(a1),m=f((a0+a1)/2);return`<path d="M270 125L${p[0]} ${p[1]}A110 110 0 0 1 ${q[0]} ${q[1]}Z" class="s1"/>`+T(R1(270+(m[0]-270)*.75),R1(125+(m[1]-125)*.75+6),'ABCD'[i])}).join('')+`<circle cx="270" cy="125" r="42" class="s1"/>`+T(270,131,'A'));
  const S={line:[`${k} × ${k-1} × ${k-1} × ${k-1}`,[`${k} × ${k-1} × ${k-2} × ${k-3}`,`${k} × ${k} × ${k} × ${k}`,`${k} × ${k-1} × ${k-2} × ${k-2}`],[`Aは${k}通り。BはAとちがう色で${k-1}通り。`,`CはBとちがえばよい（Aと同じ色でもよい）ので${k-1}通り、DもCとちがえばよいので${k-1}通り。`,`${k} × ${k-1} × ${k-1} × ${k-1} ＝ ${cnt}通り`]],
   ring:[`${k} × ${k-1} × ${k-2} × ${k-3}`,[`${k} × ${k-1} × ${k-1} × ${k-1}`,`${k} × ${k} × ${k} × ${k}`,`${k} × ${k-1} × ${k-2} × ${k-2}`],['4つの部分は、どの2つもとなり合っています。だから4つとも<b>全部ちがう色</b>です。',`まん中のAは${k}通り、Bは${k-1}通り、Cは${k-2}通り、Dは${k-3}通り。`,`${k} × ${k-1} × ${k-2} × ${k-3} ＝ ${cnt}通り`]],
   side:[`${k} × ${k-1} × ${k-2} × ${k-2}`,[`${k} × ${k-1} × ${k-1} × ${k-1}`,`${k} × ${k-1} × ${k-2} × ${k-3}`,`${k} × ${k} × ${k} × ${k}`],['となり合う所がいちばん多いのは A と C。そこから先にぬります。',`Aは${k}通り、CはAとちがう${k-1}通り。BはAともCともちがう${k-2}通り、DもAともCともちがう${k-2}通り（BとDははなれているので同じ色でもよい）。`,`${k} × ${k-1} × ${k-2} × ${k-2} ＝ ${cnt}通り`]],
   grid:[`${k} × ${k-1} × (${k-1} + ${k-2} × ${k-2})`,[`${k} × ${k-1} × ${k-1} × ${k-1}`,`${k} × ${k-1} × ${k-2} × ${k-3}`,`${k} × ${k} × ${k} × ${k}`],[`Aは${k}通り、BはAとちがう${k-1}通り。CもAとちがう色ですが、<b>Bと同じ色か、ちがう色か</b>で、Dのぬり方が変わるので分けて考えます。`,`CがBと同じ色（1通り）のとき、DはBとちがえばよいので${k-1}通り → ${k} × ${k-1} × 1 × ${k-1} ＝ ${k*(k-1)*(k-1)}通り`,`CがBとちがう色（${k-2}通り）のとき、DはBともCともちがう${k-2}通り → ${k} × ${k-1} × ${k-2} × ${k-2} ＝ ${k*(k-1)*(k-2)*(k-2)}通り`,`合わせて ${cnt}通り`]]}[lay];
  return{q:`下の図のA・B・C・Dの4つの部分を、${k}色の色えんぴつでぬり分けます。同じ色を何回使ってもよいですが、となり合う部分は必ずちがう色にします。ぬり方は全部で何通りありますか。`,...choose(g,S[0],S[1]),ans:cnt,unit:'通り',fig,showFig:1,hint:'となり合う所がいちばん多い部分からぬろう。',ex:S[2]}}}
);
})();
