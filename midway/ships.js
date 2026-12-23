'use strict';
/* 艦艇・航空機のプロシージャル造形。単位はメートル、+x=艦首、+y=上、+z=右舷 */
const Models=(()=>{
const cc={},C=h=>cc[h]||(cc[h]=new THREE.Color(h));
const GREY='#4d5861',GREY2='#434d55',LITE='#8f999d',RED='#7d2f27',BOOT='#17191b',TEAK='#93805f',STEEL='#474e54',DARK='#22272b',WHITE='#e6e4da',CANVAS='#d9d2bd',GLASS='#1b2a33';
class G{
  constructor(){this.p=[];this.n=[];this.c=[];this.k=[];this.l=[];this.lc=[]}
  v(a,n,c,k){this.p.push(a[0],a[1],a[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c.r,c.g,c.b);this.k.push(k)}
  tri(a,b,c,col,k=0,na,nb,nc){const q=C(col);if(!na){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;na=nb=nc=[x/l,y/l,z/l]}
    this.v(a,na,q,k);this.v(b,nb,q,k);this.v(c,nc,q,k)}
  quad(a,b,c,d,col,k=0){this.tri(a,b,c,col,k);this.tri(a,c,d,col,k)}
  // 中心(x,z)・底面y・長さl(x)・高さh・幅w(z)。tは上面の縮小率、sは上面の前後ずれ
  box(x,y,z,l,h,w,col,o={}){const t=o.t??1,tz=o.tz??t,s=o.s||0,r=o.r||0,co=Math.cos(r),si=Math.sin(r),P=(a,b,e)=>[x+a*co+e*si,y+b,z-a*si+e*co],L=l/2,W=w/2,top=o.top||col;
    const b=[P(-L,0,-W),P(L,0,-W),P(L,0,W),P(-L,0,W)],u=[P(-L*t+s,h,-W*tz),P(L*t+s,h,-W*tz),P(L*t+s,h,W*tz),P(-L*t+s,h,W*tz)];
    this.quad(u[0],u[3],u[2],u[1],top,o.k||0);if(o.under)this.quad(b[0],b[1],b[2],b[3],col);
    for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(b[i],u[i],u[j],b[j],col)}}
  cyl(x,y,z,r,h,col,o={}){const n=o.n??14,r2=o.r2??r,sx=o.sx||1,s=o.s||0,a=[],b=[];for(let i=0;i<=n;i++){const q=i/n*Math.PI*2,cx=Math.cos(q),sz=Math.sin(q);a.push([x+cx*r*sx,y,z+sz*r]);b.push([x+s+cx*r2*sx,y+h,z+sz*r2])}
    for(let i=0;i<n;i++){const q=i/n*6.2832,q2=(i+1)/n*6.2832,n1=[Math.cos(q),0,Math.sin(q)],n2=[Math.cos(q2),0,Math.sin(q2)];this.tri(a[i],b[i],b[i+1],col,0,n1,n1,n2);this.tri(a[i],b[i+1],a[i+1],col,0,n1,n2,n2);this.tri([x+s,y+h,z],b[i+1],b[i],o.top||col)}}
  tube(p,q,r,col,n=4,r2=r){const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],l=Math.hypot(...d)||1;d.forEach((e,i)=>d[i]=e/l);const h=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];
    let u=[d[1]*h[2]-d[2]*h[1],d[2]*h[0]-d[0]*h[2],d[0]*h[1]-d[1]*h[0]];const ul=Math.hypot(...u);u=u.map(e=>e/ul);const w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
    const R=i=>{const a=i/n*6.28318;return[0,1,2].map(k=>u[k]*Math.cos(a)+w[k]*Math.sin(a))};
    for(let i=0;i<n;i++){const a=R(i),b=R(i+1),P=(o,v,e)=>[o[0]+v[0]*e,o[1]+v[1]*e,o[2]+v[2]*e],a1=P(p,a,r),b1=P(p,b,r),a2=P(q,a,r2),b2=P(q,b,r2);
      this.tri(a1,b2,a2,col,0,a,b,a);this.tri(a1,b1,b2,col,0,a,b,b);if(n>4)this.tri(q,a2,b2,col)}}
  ext(P,y0,y1,col,o={}){const n=P.length,k=o.k||0,s=o.t??1;let cx=0,cz=0;P.forEach(q=>{cx+=q[0]/n;cz+=q[1]/n});const T=P.map(q=>[cx+(q[0]-cx)*s,y1,cz+(q[1]-cz)*s]);
    let ar=0;for(let i=0;i<n;i++){const j=(i+1)%n;ar+=P[i][0]*P[j][1]-P[j][0]*P[i][1]}
    for(let i=0;i<n;i++){const j=(i+1)%n,a=[P[i][0],y0,P[i][1]],b=[P[j][0],y0,P[j][1]];if(ar>0){this.quad(a,T[i],T[j],b,col);this.tri([cx,y1,cz],T[j],T[i],o.top||col,k)}else{this.quad(b,T[j],T[i],a,col);this.tri([cx,y1,cz],T[i],T[j],o.top||col,k)}
      if(o.under){const m=[cx,y0,cz];ar>0?this.tri(m,a,b,o.under):this.tri(m,b,a,o.under)}}}
  line(p,q,col='#c9d2d4'){const c=C(col);this.l.push(...p,...q);this.lc.push(c.r,c.g,c.b,c.r,c.g,c.b)}
  mir(f){f(1);f(-1)}
  geo(){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',F(this.p,3));g.setAttribute('normal',F(this.n,3));g.setAttribute('color',F(this.c,3));g.setAttribute('aK',F(this.k,1));g.computeBoundingSphere();
    let l=null;if(this.l.length){l=new THREE.BufferGeometry();l.setAttribute('position',F(this.l,3));l.setAttribute('color',F(this.lc,3))}return{g,l}}
}
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
/* 船体ロフト：断面を艦尾から艦首へつなぐ。o.step=[x,低い側の落差] で船首楼の段差 */
function hull(g,o){
  const {L,B,D,F}=o,Fb=o.Fb||F*1.3,Fs=o.Fs||F,e=o.e||.4,p=o.p||2.1,r=o.r||.26,s=o.s??.18,rake=o.rake??L*.02,col=o.col||GREY,x0=o.x0??-L/2,x1=o.x1??L/2;
  let xs=[];const N=o.N||34;for(let i=0;i<=N;i++){const a=i/N,t=.5-.5*Math.cos(a*Math.PI);xs.push(lerp(-L/2,L/2,lerp(a,t,.75)))}
  xs=xs.filter(x=>x>x0&&x<x1);xs.unshift(x0);xs.push(x1);
  const st=o.step||[];const steps=Array.isArray(st[0])?st:st.length?[st]:[];
  for(const q of steps)if(q[0]>x0&&q[0]<x1)xs.push(q[0]-.01,q[0]+.01);xs.sort((a,b)=>a-b);
  const pl=(t,e,p,r,s,q)=>t>1-e?1-Math.pow((t-1+e)/e,p):t<r?s+(1-s)*Math.sqrt(Math.max(0,1-Math.pow((r-t)/r,q))):1;
  const dk=x=>{const t=x/L+.5;let y=F+(Fb-F)*Math.pow(cl((t-.5)/.5),2)+(Fs-F)*Math.pow(cl((.35-t)/.35),1.5);for(const q of steps)if(x<q[0])y-=q[1];return y};
  const hbD=x=>B/2*pl(x/L+.5,e,p,r,s,2),hbW=x=>B/2*pl(x/L+.5,e*1.06,p*.78,r*1.1,s*.45,1.7),hbK=x=>B/2*pl(x/L+.5,e*1.15,p*.6,r*1.5,.02,1.3);
  const S=xs.map(x=>{const d=dk(x),t=x/L+.5,bw=cl((t-.86)/.14);const lv=[[-D,hbK(x)*.62],[-D*.86,hbK(x)*.93],[-D*.45,lerp(hbK(x),hbW(x),.7)],[-1.3,hbW(x)],[.8,hbW(x)],[lerp(.8,d,.55),lerp(hbW(x),hbD(x),.4)],[d,hbD(x)]];
    return lv.map(([y,h])=>[x+(y>0?rake*y/d*bw:rake*.9*y/D*bw*bw),y,Math.max(h,.12)])});
  const nl=S[0].length,nr=(i,j)=>{const a=S[Math.min(i+1,S.length-1)][j],b=S[Math.max(i-1,0)][j],c=S[i][Math.min(j+1,nl-1)],d=S[i][Math.max(j-1,0)];const u=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],v=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;return n.map(q=>q/l)};
  const nn=S.map((q,i)=>q.map((_,j)=>nr(i,j)));
  for(let i=0;i<S.length-1;i++){for(let j=0;j<nl-1;j++){const cX=j<3?RED:j<4?BOOT:col,k=j>=4?2:0;const a=S[i][j],b=S[i+1][j],c=S[i+1][j+1],d=S[i][j+1],A=nn[i][j],Bn=nn[i+1][j],Cn=nn[i+1][j+1],Dn=nn[i][j+1];
      g.tri(a,b,c,cX,k,A,Bn,Cn);g.tri(a,c,d,cX,k,A,Cn,Dn);const m=q=>[q[0],q[1],-q[2]];g.tri(m(a),m(c),m(b),cX,k,m(A),m(Cn),m(Bn));g.tri(m(a),m(d),m(c),cX,k,m(A),m(Dn),m(Cn))}
    const a=S[i][nl-1],b=S[i+1][nl-1],m=q=>[q[0],q[1],-q[2]];
    if(Math.abs(a[0]-b[0])>.1)g.quad(m(a),a,b,m(b),o.deck||TEAK,o.deck?0:1);else g.quad(m(a),a,b,m(b),col);
    const y0=S[i][0],y1=S[i+1][0];g.quad(m(y0),m(y1),y1,y0,RED);
    if(!o.norail&&Math.abs(a[0]-b[0])>.1)for(const f of[q=>q,m]){const u=f(a),w=f(b);for(const h of[.55,1.1])g.line([u[0],u[1]+h,u[2]*.985],[w[0],w[1]+h,w[2]*.985]);g.line([u[0],u[1],u[2]*.985],[u[0],u[1]+1.1,u[2]*.985])}}
  for(const E of[0,S.length-1])for(let j=0;j<nl-1;j++){const a=S[E][j],d=S[E][j+1],q=[[a[0],a[1],-a[2]],a,d,[d[0],d[1],-d[2]]];const cX=j<3?RED:j<4?BOOT:(o.cut?DARK:col);E?g.quad(q[0],q[3],q[2],q[1],cX):g.quad(q[0],q[1],q[2],q[3],cX)}
  // 舷窓
  if(!o.noport)for(const dy of o.ports||[2.1,4.3])for(let x=Math.max(x0,-L*.44);x<Math.min(x1,L*.44);x+=3.1){const d=dk(x);if(d-dy<1.6)continue;const f=cl((d-dy-.8)/(d-.8)),z=lerp(hbW(x),hbD(x),f>.55?.4+.6*(f-.55)/.45:.4*f/.55)+.07;g.mir(m=>{const a=[x-.24,d-dy-.24,z*m],b=[x+.24,d-dy-.24,z*m],c=[x+.24,d-dy+.24,z*m],e=[x-.24,d-dy+.24,z*m];m>0?g.quad(a,b,c,e,DARK):g.quad(b,a,e,c,DARK)})}
  // 舵と推進軸（転覆時に見える）
  if(x0<=-L/2+1){g.box(-L*.455,-D*.9,0,L*.022,D*.72,.6,RED);const w=B*.16;g.mir(m=>{g.tube([-L*.34,-D*.72,w*m],[-L*.435,-D*.66,w*m],.32,RED);for(let i=0;i<3;i++){const a=i*2.094;g.box(-L*.437,-D*.66+Math.sin(a)*1.1-.55,w*m+Math.cos(a)*1.1,.18,1.1,1.1,'#8a7440')}})}
  // 錨・錨鎖
  if(x1>L*.45){const x=L*.43,d=dk(x);g.mir(m=>{g.box(x,d-2.6,(hbD(x)*.82+.2)*m,1.5,1.9,.35,DARK);g.box(x-L*.025,d+.02,1.2*m,L*.06,.14,.35,DARK)});g.cyl(L*.4,dk(L*.4),0,1,1.1,STEEL,{n:8})}
  return{dk,hb:hbD,hw:hbW}
}
/* 主砲塔 */
function turret(g,x,y,dir,n,o={}){
  const l=o.l||12,w=o.w||9.6,h=o.h||3,bl=o.bl||13,br=o.br||.42,a=(dir<0?Math.PI:0)+(o.tr||0),co=Math.cos(a),si=Math.sin(a),R=(u,v)=>[x+u*co-v*si,u*si+v*co+(o.z||0)],col=o.col||GREY;
  if(o.bb)g.cyl(x,y-o.bb,o.z||0,w*.46,o.bb,o.bcol||col,{n:18});
  const P=[[l*.46,-w*.33],[l*.5,0],[l*.46,w*.33],[l*.2,w*.5],[-l*.32,w*.47],[-l*.5,w*.3],[-l*.5,-w*.3],[-l*.32,-w*.47],[l*.2,-w*.5]].map(q=>R(...q));
  g.ext(P,y+.15,y+h,col,{t:.93,top:o.top||GREY2});
  for(let i=0;i<n;i++){const v=(i-(n-1)/2)*(o.sp||w*.25),p=R(l*.42,v),q=R(l*.42+bl*.35,v),e=R(l*.42+bl,v),yb=y+h*.52,el=o.el??.02;
    g.tube([p[0],yb,p[1]],[q[0],yb+bl*.35*el,q[1]],br*1.7,col,7,br*1.25);g.tube([q[0],yb+bl*.35*el,q[1]],[e[0],yb+bl*el,e[1]],br*1.2,col,7,br)}
  if(!o.small){g.mir(m=>{const q=R(-l*.12,w*.52*m);g.box(q[0],y+h*.62,q[1],1.2,.8,.9,col,{r:-a})});const q=R(-l*.3,0);g.box(q[0],y+h,q[1],1.1,.5,w*.8,col,{r:-a})}
}
const gun=(g,x,y,z,ang,s=1)=>{g.cyl(x,y,z,1*s,.9*s,STEEL,{n:8});const c=Math.cos(ang),d=Math.sin(ang);g.tube([x-c*.8*s,y+1.2*s,z-d*.8*s],[x+c*3.8*s,y+2.4*s,z+d*3.8*s],.16*s,STEEL,5);g.box(x,y+.8*s,z,1.3*s,1.1*s,1.1*s,GREY,{r:-ang})};
function boat(g,x,y,z,l=9,w=2.5,col=GREY,r=0){const c=Math.cos(r),s=Math.sin(r),P=[[l/2,0],[l*.32,w*.42],[0,w/2],[-l*.42,w*.42],[-l*.5,w*.25],[-l*.5,-w*.25],[-l*.42,-w*.42],[0,-w/2],[l*.32,-w*.42]].map(([a,b])=>[x+(a*c-b*s)*.8,z+(a*s+b*c)*.7]);g.ext(P,y,y+1.2,col,{t:1.2,top:'#c2ad88'});g.box(x-l*.12*c,y+1.2,z-l*.12*s,l*.3,.8,w*.55,col,{r:-r})}
function funnel(g,x,y,r,h,o={}){const sx=o.sx||1.25,s=o.s||0;g.cyl(x,y,0,r,h,o.col||GREY,{sx,n:18,s,top:'#0c0d0e'});g.cyl(x+s,y+h-.3,0,r*1.09,.9,o.cap||'#2c3033',{sx,n:18,top:'#0a0a0a'});g.cyl(x+s*.8,y+h*.78,0,r*1.03,.35,GREY2,{sx,n:18});g.mir(m=>g.tube([x+r*sx*.7,y,m*r*.8],[x+s+r*sx*.7,y+h*1.06,m*r*.8],.22,GREY2,4));
  if(o.search)g.mir(m=>{g.box(x,y+h*.55,m*(r+1.6),4.5,.25,3.2,GREY2);for(const a of[-1.3,1.3]){g.cyl(x+a,y+h*.55+.25,m*(r+2.1),.85,1.5,LITE,{n:9})}})}
function win(g,x0,x1,w,y,h=.75){const l=x1-x0,c=(x0+x1)/2;g.box(c,y,0,l+.14,h,w+.14,GLASS)}
function house(g,x0,x1,w,y,h,o={}){const c=(x0+x1)/2,l=x1-x0,col=o.col||GREY;if(o.round){const P=[[x1,-w*.26],[x1+w*.12,0],[x1,w*.26],[x1-w*.3,w/2],[x0,w/2],[x0,-w/2],[x1-w*.3,-w/2]];g.ext(P,y,y+h,col,{top:o.top||GREY2});if(o.win)g.ext(P.map(([a,b])=>[a+(a>c?.09:-.05),b*1.015]),y+h*.52,y+h*.78,GLASS)}
  else{g.box(c,y,0,l,h,w,col,{top:o.top||GREY2});if(o.win)win(g,x0,x1,w,y+h*.52,h*.24)}
  if(o.lip)g.box(c,y+h,0,l+1.2,.18,w+1.4,GREY2,{under:1});return y+h}
/* 三脚檣と射撃指揮所 */
function tripod(g,x,y,h,dir,o={}){const col=o.col||GREY,T=y+h;g.tube([x,y,0],[x,T,0],1.15,col,9,.95);g.mir(m=>g.tube([x-dir*h*.27,y,m*h*.17],[x-dir*.6,T-1,m*1],.72,col,7,.6));
  for(const f of o.pl||[.45]){g.cyl(x-dir*h*.13*(1-f),y+h*f,0,3.2,.3,GREY2,{n:12});}
  if(o.top!==0){const c2=o.tcol||LITE;g.cyl(x,T-3.4,0,4.6,.4,c2,{n:12});let yy=T-3;for(const[r,hh]of o.tiers||[[4.3,2.7],[3.9,2.6],[3.3,2.4]]){g.cyl(x,yy,0,r,hh,c2,{n:10,sx:1.05});g.cyl(x,yy+hh*.42,0,r+.05,hh*.3,GLASS,{n:10,sx:1.05,top:c2});g.cyl(x,yy+hh,0,r+.35,.2,GREY2,{n:10,sx:1.05});yy+=hh+.2}
    g.box(x,yy,0,1.1,1.2,6.4,c2);g.tube([x,yy,0],[x,yy+9,0],.16,LITE,4,.08);return yy+9}return T}
/* 籠マスト */
function cage(g,x,y,h,o={}){const r0=o.r0||4.7,r1=o.r1||3.3,T=y+h,n=18,col=LITE;for(let i=0;i<n;i++)for(const s of[1,-1]){const a=i/n*6.2832,b=a+s*2.05;g.tube([x+Math.cos(a)*r0,y,Math.sin(a)*r0],[x+Math.cos(b)*r1,T,Math.sin(b)*r1],.11,y>0?col:col,3)}
  for(let k=1;k<9;k++){const f=k/9,a=2.05*f,rr=Math.hypot(lerp(r0,r1*Math.cos(2.05),f),r1*Math.sin(2.05)*f);for(let i=0;i<12;i++){const q=i/12*6.2832,w=(i+1)/12*6.2832;g.tube([x+Math.cos(q)*rr,y+h*f,Math.sin(q)*rr],[x+Math.cos(w)*rr,y+h*f,Math.sin(w)*rr],.09,col,3)}}
  let yy=T;for(const[r,hh]of o.tiers||[[4.6,2.6],[4.2,2.6]]){g.cyl(x,yy,0,r+.5,.25,GREY2,{n:12});g.cyl(x,yy+.25,0,r,hh,LITE,{n:12});g.cyl(x,yy+.25+hh*.42,0,r+.05,hh*.3,GLASS,{n:12,top:LITE});yy+=hh+.25}g.cyl(x,yy,0,4.6,.2,GREY2,{n:12});g.box(x,yy+.2,0,1,1.1,5.6,LITE);g.tube([x,yy,0],[x,yy+11,0],.17,LITE,4,.08);g.tube([x,yy+7,-4.5],[x,yy+7,4.5],.1,LITE,3);return yy+11}
function crane(g,x,y,z,h,a,l){g.tube([x,y,z],[x,y+h,z],.5,GREY,6);const e=[x+Math.cos(a)*l,y+h*.95,z+Math.sin(a)*l];g.tube([x,y+h*.25,z],e,.3,GREY,4);g.line([x,y+h,z],e);g.line([x,y+h,z],[(x+e[0])/2,y+h*.6,(z+e[2])/2]);g.line(e,[e[0],y+h*.5,e[2]])}
const rot=(g,f,x,y,z,a,sc=1)=>{const t=new G();f(t);const c=Math.cos(a),s=Math.sin(a);for(let i=0;i<t.p.length;i+=3){const X=t.p[i]*sc,Z=t.p[i+2]*sc,nx=t.n[i],nz=t.n[i+2];g.p.push(x+X*c-Z*s,y+t.p[i+1]*sc,z+X*s+Z*c);g.n.push(nx*c-nz*s,t.n[i+1],nx*s+nz*c)}g.c.push(...t.c);g.k.push(...t.k)};
function catapult(g,x,y,z,a,pl=1){const c=Math.cos(a),s=Math.sin(a);g.cyl(x,y,z,1.6,1.1,STEEL,{n:10});g.box(x,y+1.1,z,19,1,1.6,STEEL,{r:-a});if(pl)rot(g,kingfisher,x+c*2,y+3.6,z+s*2,a)}
function kingfisher(g){const w='#8fa3b3',u='#c6cbc9';fus(g,[[-5,.12,.3],[-3,.32,.2],[0,.62,.1],[2.6,.7,0],[3.7,.58,0]],w);wing(g,.6,-.05,2.1,1.5,5.5,.35,w);wing(g,-4.4,.35,1.2,.8,1.9,.05,w);g.ext([[-5,-.05],[-3.7,-.05],[-3.7,.05],[-5,.05]],.4,1.7,w);g.box(-.5,.55,0,3.6,.65,.75,GLASS,{t:.7});fus(g,[[-3.4,.1,-1.5],[-1.5,.45,-1.6],[2.5,.5,-1.6],[4.4,.12,-1.3]],u);g.mir(m=>{g.tube([1.6,-.5,.3*m],[1.6,-1.3,.2*m],.08,u,3);g.box(1,-1,4.6*m,1.8,.4,.4,u)});star(g,.5,.24,3.9)}
function kingfisher2(g){const w='#4a5a42';fus(g,[[-4.4,.1,.25],[-2.6,.3,.16],[.4,.52,.05],[2.6,.55,0],[3.2,.42,0]],w);wing(g,.3,-.2,2,1.2,5.4,.3,w);wing(g,-3.8,.3,1,.6,1.7,.02,w);g.ext([[-4.4,-.05],[-3.2,-.05],[-3,.05],[-4.4,.05]],.3,1.4,w);g.box(-.4,.45,0,2.8,.6,.7,GLASS,{t:.75});g.mir(m=>fus(g,[[-3,.08,-1.5],[-1,.34,-1.5],[2,.36,-1.5],[3.4,.08,-1.3]].map(q=>q.slice()),'#8d9384'))}
function star(g,x,y,z,nr=1){g.mir(m=>{disc(g,x,y,z*m,.8,'#2b3c66',18);const P=[];for(let i=0;i<10;i++){const a=i/10*6.2832,r=i%2?.29:.76;P.push([x+Math.cos(a)*r,y+.025,z*m+Math.sin(a)*r])}for(let i=0;i<10;i++)g.tri([x,y+.025,z*m],P[(i+1)%10],P[i],'#ece9df');if(!nr)disc(g,x,y+.05,z*m,.2,'#b5342c',10)})}
function disc(g,x,y,z,r,col,n=12){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832;g.tri([x,y,z],[x+Math.cos(b)*r,y,z+Math.sin(b)*r],[x+Math.cos(a)*r,y,z+Math.sin(a)*r],col)}}
function fus(g,S,col,o={}){const n=10,R=S.map(([x,r,y,sy])=>{const a=[];for(let i=0;i<=n;i++){const q=i/n*6.2832;a.push([x,(y||0)+Math.sin(q)*r*(sy||1.12),Math.cos(q)*r])}return a});for(let k=0;k<R.length-1;k++)for(let i=0;i<n;i++){const N=j=>{const q=j/n*6.2832;return[0,Math.sin(q),Math.cos(q)]},up=Math.sin((i+.5)/n*6.2832)>(o.cut??-9),c=(o.cowl&&k>=R.length-2)?o.cowl:up?col:o.low||col;g.tri(R[k][i],R[k+1][i],R[k+1][i+1],c,0,N(i),N(i),N(i+1));g.tri(R[k][i],R[k+1][i+1],R[k][i+1],c,0,N(i),N(i+1),N(i+1))}
  const e=R[R.length-1],m=S[S.length-1];for(let i=0;i<n;i++)g.tri([m[0]+.02,m[2]||0,0],e[i+1],e[i],o.cowl||col)}
function wing(g,x,y,c0,c1,sp,dh,col,low){g.mir(m=>{const a=[x+c0*.5,y,0],b=[x-c0*.5,y,0],t1=x+c1*.42,t0=x-c1*.5,z1=sp*.86*m,z2=sp*m,y1=y+dh*.86,y2=y+dh;const T=[[a[0],y+.16,0],[t1+.05,y1+.08,z1],[t1-c1*.35,y2+.05,z2],[t0+c1*.2,y2+.05,z2],[t0,y1+.08,z1],[b[0],y+.12,0]],L=T.map(q=>[q[0],q[1]-.2,q[2]]);
  for(let i=1;i<5;i++){m>0?g.tri(T[0],T[i+1],T[i],col):g.tri(T[0],T[i],T[i+1],col);m>0?g.tri(L[0],L[i],L[i+1],low||col):g.tri(L[0],L[i+1],L[i],low||col)}for(let i=0;i<5;i++)m>0?g.quad(T[i],T[i+1],L[i+1],L[i],col):g.quad(L[i],L[i+1],T[i+1],T[i],col)})}
function flags(g,x,y,k='us'){g.tube([x,y,0],[x-1.2,y+7,0],.09,LITE,3);const Y=y+4.2;for(let s=0;s<6;s++){const a=[x-1.1-0,Y+s*.42,0],b=[x-5.2,Y-.4+s*.42,.5],c=k==='us'?(s%2?'#ece8dd':'#b23a35'):'#ece8dd';for(const f of[0,1]){const u=[a[0],a[1]+.42,0],v=[b[0],b[1]+.42,.5];f?g.quad(a,b,v,u,c):g.quad(b,a,u,v,c)}}if(k==='us')for(const z of[-.06,.12])g.box(x-2.1,Y+1.2,z,2,1.4,.05,'#2b3c66')}
/* ---- 米戦艦 ---- */
function battleship(o,part){
  const g=new G(),{L,B}=o,F=o.F||6.6,fwd=part==='fore',main=part!=='fore';
  let h;const tmp=main?g:new G();h=hull(tmp,{L,B,D:9.4,F:F,Fb:o.Fb||9.2,Fs:F+.2,step:[o.brk,2.5],e:.36,p:2.3,r:.3,s:.12,rake:o.rake||3,ports:[4.6,6.8]});
  const T=o.T,sup=h.dk(10),dk=h.dk;
  if(main){
    if(o.bulge)g.mir(m=>{const n=18,f=x=>Math.sqrt(Math.max(0,1-Math.pow(Math.abs(x)/(L*.33),4)))*1.5-.15,Q=(a,b,c,d,k)=>m>0?g.quad(d,c,b,a,k):g.quad(a,b,c,d,k);for(let i=0;i<n;i++){const p=[i,i+1].map(j=>{const x=lerp(-L*.33,L*.33,j/n),w=h.hw(x),e=f(x);return[[x,2.6,w*m],[x,1.1,(w+e)*m],[x,-1.2,(w+e+.1)*m],[x,-7,(w*.96+e*.5)*m]]});for(let k=0;k<3;k++)Q(p[0][k],p[1][k],p[1][k+1],p[0][k+1],k===0?GREY:k===1?BOOT:RED)}});
    // 主砲
    const tl=o.tl||12.4,tw=o.tw||10,H={h:3.1,l:tl,w:tw,bl:o.bl||14.5,br:o.br||.44};
    T.forEach(([x,n,up],i)=>{if(o.boom&&i<2&&0)return;const y=dk(x)+(up?6:1.6);turret(g,x,y,x>0?1:-1,n,{...H,bb:up?6:1.6,w:n===3?tw:tw*.88,sp:n===3?tw*.235:tw*.28})});
    // 上構
    const a0=o.sup[0],a1=o.sup[1];let y=sup;
    house(g,a0,a1,B*.52,y,2.7,{round:1});y+=2.7;g.box((a0+a1)/2,y,0,a1-a0+3,.2,B*.62,TEAK,{under:1,k:1});y+=.2;
    house(g,a0+6,a1-6,B*.3,y,2.6);
    // ケースメイト砲
    g.mir(m=>{for(let i=0;i<(o.cas??5);i++){const x=lerp(a0+3,a1+2,i/((o.cas??5)-1||1)),z=B*.27*m;g.cyl(x,sup,z,2.2,2.5,GREY,{n:10});g.tube([x+.5,sup+1.5,z],[x+4,sup+1.6,z+m*4.5],.17,STEEL,5)}
      for(let i=0;i<4;i++)gun(g,lerp(a0+7,a1-9,i/3),sup+2.9,B*.265*m,m*1.35,1.05)});
    // 短艇
    g.mir(m=>{for(let i=0;i<3;i++)boat(g,a0-3+i*1.2-(i%2)*2,sup+(a0-6<o.brk?0:0)+.4+i*0,m*(B*.12+i*3),13-i*2,3.2,i?GREY:WHITE)});
    crane(g,a0+3,sup,B*.36,15,2.6,13);crane(g,a0+3,sup,-B*.36,15,-2.6,13);
    for(const[x,r,hh]of o.fun)funnel(g,x,sup+2.5,r,hh,{search:o.fun.length<2,sx:o.fsx||1.3});
    // 後部マスト
    if(o.mast==='cage')cage(g,o.mx[1],sup+2.6,27);else tripod(g,o.mx[1],sup,o.mh?.[1]||28,-1,{tiers:o.at||[[3.7,2.4],[3.1,2.2]],pl:[.55]});
    house(g,a0-1,a0+7,8,sup+2.9,3,{win:1});
    // カタパルト・水偵
    catapult(g,-L*.455,dk(-L*.455),0,2.7);const s3=T[2];catapult(g,s3[0],dk(s3[0])+9.3,0,Math.PI,0);crane(g,-L*.487,dk(-L*.487),0,9,1.2,9);
    flags(g,-L*.492,dk(-L*.492));g.tube([L*.485,dk(L*.485),0],[L*.485,dk(L*.485)+5,0],.09,LITE,3);
    // 日曜朝の天幕
    if(o.awn){const x0=-L*.44,x1=-L*.345,yy=dk(-L*.4)+3.4;g.box((x0+x1)/2,yy,0,x1-x0,.35,B*.5,CANVAS,{t:.98,tz:.35,under:1});g.mir(m=>{for(let i=0;i<4;i++)g.line([lerp(x0,x1,i/3),yy-3.4,B*.24*m],[lerp(x0,x1,i/3),yy,B*.24*m])})}
    // 甲板の小物
    for(let i=0;i<14;i++){const x=lerp(-L*.4,L*.42,(i*.618)%1),z=((i*.37)%1-.5)*h.hb(x)*1.1;g.box(x,dk(x),z,1.3,.7,1.3,GREY2)}
    g.mir(m=>{for(let i=0;i<9;i++)g.box(L*(.02+.04*i),dk(L*(.02+.04*i)),m*h.hb(L*(.02+.04*i))*.94,.7,.75,.5,STEEL)});
    const mx=o.mx;if(o.part!=='split')g.line([mx[0],sup+40,3],[mx[1],sup+34,3]);g.line([mx[1],sup+36,0],[-L*.47,dk(-L*.47)+4,0]);
  }
  if(fwd||!o.split){
    const x=o.mx[0],y=sup;g.cyl(x+5.5,y,0,3.1,9.6,GREY,{n:14,sx:1.15});g.cyl(x+5.5,y+7.6,0,3.16,.5,GLASS,{n:14,sx:1.15,top:GREY});
    let yy=house(g,x-5,x+6,12.5,y+2.7,2.6,{round:1,win:1,lip:1});yy=house(g,x-4,x+5.4,11,yy+.2,2.6,{round:1,win:1,lip:1});yy=house(g,x-2.5,x+4.6,14.5,yy+.2,2.7,{round:1,win:1,lip:1});g.mir(m=>{g.cyl(x+2,yy,m*5.2,.9,1.8,LITE,{n:9})});g.box(x+1,yy,0,1.2,1.6,5,GREY);
    const t=o.mast==='cage'?cage(g,x-1.5,y+4,30):tripod(g,x,y,o.mh?.[0]||31,1);g.line([x,t-2,0],[L*.45,h.dk(L*.45)+1.5,0]);g.line([x,t-4,1.5],[L*.43,h.dk(L*.43)+1.5,1.5]);
    g.mir(m=>{g.tube([x,t-9,0],[x,t-9,m*6],.12,LITE,3);g.line([x,t-9,m*6],[x-6,y+8,m*6])});
  }
  return g.geo()
}
const nevada={L:178,B:32.6,F:6.3,brk:-34,T:[[50,3],[36,2,1],[-39,2,1],[-53,3]],sup:[-24,24],mx:[18,-19],mast:'tri',fun:[[1,3.6,17]],bulge:1,awn:1,mh:[30,27]};
const oklahoma={...nevada,mh:[31,28],awn:0,fun:[[0,3.4,16]],cas:4};
const arizona={L:185,B:32.4,F:6.5,brk:-26,T:[[53,3],[39,3,1],[-39,3,1],[-54,3]],sup:[-23,27],mx:[20,-18],mast:'tri',fun:[[3,3.5,16]],bulge:1,awn:1,mh:[32,29]};
const tennessee={L:190.4,B:29.8,F:7,Fb:10.4,rake:9,brk:-31,T:[[53,3],[39,3,1],[-40,3,1],[-55,3]],sup:[-25,27],mx:[20,-20],mast:'cage',fun:[[7,2.5,16.5],[-7,2.5,16.5]],fsx:1.15};
const colorado={...tennessee,T:[[53,2],[39,2,1],[-40,2,1],[-55,2]],br:.58,bl:15.6,tw:11,fun:[[7,2.7,16],[-7,2.7,16]]};
/* ---- 巡洋艦 ---- */
function brooklyn(){const g=new G(),L=185,B=18.9,h=hull(g,{L,B,D:6.6,F:6.6,Fb:9.6,Fs:6.8,e:.46,p:1.9,r:.12,s:.68,rake:7,deck:'#7d776b'}),dk=h.dk;
  [[62,0],[52,1],[41.5,0],[-48,1],[-58.5,0]].forEach(([x,u],i)=>turret(g,x,dk(x)+(u?3.6:.9),i===2?-1:x>0?1:-1,3,{l:7,w:7.4,h:2.3,bl:6.6,br:.2,bb:u?3.6:.9,small:1}));
  let y=dk(20);house(g,-36,34,10.5,y,2.6);let q=house(g,16,33,9.5,y+2.6,2.5,{round:1,win:1,lip:1});q=house(g,19,31,8,q,2.4,{round:1,win:1,lip:1});g.cyl(26,q,0,2,3,LITE,{n:10});g.box(26,q+3,0,1,1.3,4.6,LITE);tripod(g,21,y+4,24,1,{top:0});g.tube([21,y+26,0],[21,y+37,0],.2,LITE);g.tube([21,y+29,-5],[21,y+29,5],.12,LITE,3);
  funnel(g,9,y+2.4,2.3,12.5,{s:-1.2,sx:1.5});funnel(g,-6,y+2.4,2.3,12.5,{s:-1.2,sx:1.5});house(g,-37,-22,8,y+2.6,3,{win:1});tripod(g,-25,y+4,20,-1,{top:0});g.cyl(-31,y+5.6,0,1.9,2.6,LITE,{n:10});g.box(-31,y+8.2,0,1,1.2,4.4,LITE);
  g.mir(m=>{for(let i=0;i<4;i++)gun(g,-20+i*12.5,y+2.6,m*4.7,m*1.3,1);for(let i=0;i<2;i++)boat(g,2-i*13,y+2.7,m*6.9,8,2.3)});
  g.mir(m=>catapult(g,-80,dk(-80),m*5.2,Math.PI+m*-.12,m>0));crane(g,-90,dk(-90),0,9,.6,8);g.line([21,y+36,0],[-25,y+25,0]);g.line([21,y+34,0],[86,dk(86)+1,0]);flags(g,-91,dk(-91));return g.geo()}
function neworleans(){const g=new G(),L=179,B=18.8,h=hull(g,{L,B,D:6.4,F:6.2,Fb:9.8,Fs:5.6,step:[-20,2.3],e:.46,p:1.9,r:.2,s:.4,rake:7,deck:'#8a806c'}),dk=h.dk;
  [[55,0],[45,1],[-49,0]].forEach(([x,u])=>turret(g,x,dk(x)+(u?3.6:1),x>0?1:-1,3,{l:8.4,w:7.4,h:2.3,bl:9.4,br:.26,bb:u?3.6:1,small:1}));let y=dk(20);
  house(g,-6,34,10,y,2.6);let q=house(g,22,34,9,y+2.6,2.5,{round:1,win:1,lip:1});q=house(g,24,33,7.6,q,2.4,{round:1,win:1,lip:1});g.cyl(28,q,0,1.9,3.2,LITE,{n:10});g.box(28,q+3.2,0,1,1.2,4.4,LITE);tripod(g,24,y+4,22,1,{top:0,pl:[.7]});g.tube([24,y+25,0],[24,y+36,0],.2,LITE);
  funnel(g,11,y+2.6,2.4,12.5,{sx:1.45});funnel(g,-3,y+2.6,2.1,12,{sx:1.35});house(g,-34,-17,13.5,dk(-30),6.4,{lip:1});tripod(g,-26,dk(-30)+6,16,-1,{top:0});g.mir(m=>{catapult(g,-12,y+1.2,m*5.3,m>0?.1:Math.PI-.1,1);for(let i=0;i<4;i++)gun(g,30-i*8,y+2.6,m*4.7,m*1.3);crane(g,-15,dk(-15),m*6,13,2,9)});flags(g,-88,dk(-88));return g.geo()}
function omaha(){const g=new G(),L=169,B=16.8,h=hull(g,{L,B,D:4.6,F:5.2,Fb:8.2,Fs:4.8,step:[-46,2.2],e:.5,p:1.7,r:.22,s:.2,rake:2,deck:'#7d776b'}),dk=h.dk,y=dk(20);
  turret(g,55,dk(55)+.9,1,2,{l:6.6,w:5.8,h:2.2,bl:6.8,br:.19,bb:.9,small:1});turret(g,-52,dk(-52)+3,-1,2,{l:6.6,w:5.8,h:2.2,bl:6.8,br:.19,bb:3,small:1});
  let q=house(g,34,46,9.6,y,5,{round:1});q=house(g,35,45,8,q,2.4,{round:1,win:1,lip:1});q=house(g,36,43,6.4,q,2.3,{round:1,win:1,lip:1});g.mir(m=>{for(const x of[47,-42])for(const k of[0,2.7]){g.cyl(x,y+k,m*4.4,1.9,2.5,GREY,{n:9});g.tube([x+(x>0?1:-1),y+k+1.3,m*4.4],[x+(x>0?7:-7),y+k+1.4,m*5.6],.18,STEEL,5)}});
  tripod(g,37,y+3,23,1,{top:0});g.cyl(37,y+24,0,2.6,2.4,LITE,{n:9});g.tube([37,y+26,0],[37,y+37,0],.18,LITE);[24,14,-3,-13].forEach(x=>funnel(g,x,y,1.75,14.5,{sx:1.15}));
  house(g,-46,-37,8,y,5);g.tube([-40,y+5,0],[-40,y+29,0],.4,LITE,6,.15);g.line([37,y+36,0],[-40,y+29,0]);g.line([-40,y+29,0],[-80,dk(-80)+2,0]);g.mir(m=>{catapult(g,-27,y,m*5.4,m*2.9,m>0);boat(g,6,y+.5,m*6.6,8,2.3);boat(g,31,y+.5,m*6.8,7,2.1);gun(g,-20,y,m*3,m*1.3,.8)});flags(g,-82,dk(-82));return g.geo()}
/* ---- 駆逐艦 ---- */
function destroyer(o={},part){const g=new G(),L=o.L||104,B=o.B||10.9,jp=o.jp,h=hull(g,{L,B,D:3.6,F:o.flush?4.9:4,Fb:o.flush?6.6:7,Fs:o.flush?3.9:3.6,step:o.flush?undefined:[L*.13,2.3],e:.5,p:1.75,r:.24,s:.3,rake:4.5,N:26,deck:jp?'#6a5a48':'#5a6167',ports:[2],col:o.col||GREY,x0:part==='aft'?undefined:part==='bow'?L*.23:undefined,x1:part==='aft'?L*.23:undefined,cut:!!part}),dk=h.dk,y=dk(0),f=dk(L*.2);
  const G5=(x,yy,d)=>{if(jp)turret(g,x,yy+.4,d,2,{l:4.6,w:4,h:2.1,bl:5.4,br:.15,bb:.4,small:1});else{g.cyl(x,yy,0,1.6,.6,STEEL,{n:10});turret(g,x,yy+.4,d,1,{l:3.6,w:3.4,h:2.3,bl:4.6,br:.15,small:1})}};
  if(part!=='aft'){G5(L*.355,dk(L*.355),1);if(!jp&&!o.de)G5(L*.29,dk(L*.29)+2.4,1),house(g,L*.255,L*.32,4.6,dk(L*.29),2.3)}
  if(part==='bow')return g.geo();
  let q=house(g,L*.17,L*.245,6.4,f,2.5,{round:1});q=house(g,L*.175,L*.24,6.8,q,2.3,{round:1,win:1,lip:1});g.cyl(L*.205,q,0,1.4,2,LITE,{n:9});g.box(L*.205,q+2,0,.8,.8,3,LITE);
  const mt=L*.16;g.tube([mt,f,0],[mt-1,f+20,0],.28,LITE,5,.1);g.tube([mt-.7,f+15,-3.4],[mt-.7,f+15,3.4],.1,LITE,3);
  house(g,-L*.1,L*.13,4.6,y,2.2);if(o.one)funnel(g,L*.06,y+2,2.6,9.5,{sx:1.45,s:-.8});else{funnel(g,L*.085,y+2,1.5,10,{sx:1.5,s:-.8});funnel(g,-L*.045,y+2,1.45,9,{sx:1.5,s:-.8})}
  // 魚雷発射管
  const tt=(x,z,yy,n,a)=>{g.cyl(x,yy,z,1,.7,STEEL,{n:8});for(let i=0;i<n;i++){const o2=(i-(n-1)/2)*.68,c=Math.cos(a),s=Math.sin(a);g.tube([x-c*3.6-s*o2,yy+1.1,z-s*3.6+c*o2],[x+c*3.6-s*o2,yy+1.1,z+s*3.6+c*o2],.31,STEEL,6)}};
  tt(L*.018,0,y+2.3,4,0);g.mir(m=>{tt(-L*.12,m*3,y,4,m*.06);boat(g,L*.11,y+.6,m*4.1,6.5,1.9);boat(g,-L*.02,y+.6,m*4.2,6.5,1.9)});
  house(g,-L*.27,-L*.17,4.8,y,2.3);if(!o.de)G5(-L*.24,y+2.3,-1);G5(-L*.355,dk(-L*.355),-1);if(!jp&&!o.four)G5(-L*.16,y+2.3,-1);g.tube([-L*.14,y+2,0],[-L*.14,y+13,0],.2,LITE,4,.1);g.line([mt-1,f+19,0],[-L*.14,y+13,0]);g.line([-L*.14,y+13,0],[-L*.45,dk(-L*.45)+1.5,0]);
  g.mir(m=>{for(let i=0;i<4;i++)g.cyl(-L*.46+i*1,dk(-L*.46),m*1.5,.38,.9,STEEL,{n:7})});flags(g,-L*.485,dk(-L*.485),jp?'jp':'us');return o.raw?g:g.geo()}
function fourstack(){const g=new G(),L=95.8,B=9.4,h=hull(g,{L,B,D:3,F:4,Fb:5.8,Fs:2.8,e:.52,p:1.7,r:.26,s:.12,rake:1.6,N:24,deck:'#5a6167',ports:[2]}),dk=h.dk;const y=dk(0);let q=house(g,24,32,5.6,dk(27),2.3,{round:1});house(g,24.5,31.5,6,q,2.3,{round:1,win:1,lip:1});g.tube([22,y,0],[21,y+20,0],.24,LITE,5,.1);house(g,-14,20,4.4,y,1.8);[15,8,1,-6].forEach(x=>funnel(g,x,y+1.6,1.15,8.6,{sx:1.1}));for(const[x,d]of[[37,1],[-40,-1]])gun(g,x,dk(x),0,d>0?0:Math.PI,1.1);g.mir(m=>{gun(g,10,y+1.9,m*2.6,m*1.1,1);for(const x of[-14,-22])for(let i=0;i<3;i++)g.tube([x-3.3,y+1+(i%2)*.6,m*(2.4+i*.45)],[x+3.3,y+1+(i%2)*.6,m*(2.4+i*.45)],.27,STEEL,5);boat(g,18,y+.5,m*3.8,6,1.7)});house(g,-34,-28,4,dk(-31),2.2);g.tube([-27,y,0],[-27,y+14,0],.2,LITE,4,.1);g.line([21,y+19,0],[-27,y+14,0]);flags(g,-46,dk(-46));return g.geo()}
/* ---- 標的艦ユタ ---- */
function utah(){const g=new G(),L=159,B=32,h=hull(g,{L,B,D:8.6,F:5.6,Fb:7.4,Fs:5.6,step:[-34,2.2],e:.36,p:2.3,r:.3,s:.12,rake:1.5,ports:[4]}),dk=h.dk,y=dk(0);
  [[49,0],[36,1],[-30,1],[-43,0],[-58,0]].forEach(([x,u])=>{g.cyl(x,dk(x),0,4.4,u?4.2:1.4,GREY,{n:16,top:GREY2});g.box(x,dk(x)+(u?4.2:1.4),0,8.4,2.3,7.6,GREY,{t:.95})});
  house(g,-20,23,14,y,2.6);let q=house(g,14,24,11,y+2.6,2.5,{round:1,win:1,lip:1});house(g,15,23,9,q,2.4,{round:1,win:1,lip:1});g.cyl(24,y,0,2.7,8,GREY,{n:12});g.tube([14,y,0],[13,y+33,0],.8,LITE,7,.35);g.cyl(13,y+24,0,2.4,2.2,LITE,{n:9});funnel(g,2,y+2.6,3.4,13,{sx:1.3});g.tube([-17,y,0],[-17,y+22,0],.6,LITE,6,.25);g.line([13,y+32,0],[-17,y+22,0]);
  // 爆撃標的用の角材敷き
  for(let i=0;i<26;i++){const x=-70+i*5.2;if(Math.abs(x-2)<25)continue;const w=h.hb(x)*1.5;if(w<4)continue;g.box(x,dk(x)+.02,0,3.6,.35,w,i%2?'#b79a6c':'#a78a5e')}
  g.mir(m=>{for(let i=0;i<4;i++){gun(g,-14+i*10,y+2.6,m*6.2,m*1.3);boat(g,-12+i*9,y+.4,m*10,8,2.4,i%2?WHITE:GREY)}});crane(g,-10,y,9,13,2.4,11);flags(g,-77,dk(-77));return g.geo()}
/* ---- 補助艦 ---- */
function aux(o){const g=new G(),{L,B}=o,col=o.col||GREY,F=o.F||6.5,h=hull(g,{L,B,D:o.D||6.5,F,Fb:F*1.45,Fs:F*1.15,step:o.step,e:.36,p:2,r:.24,s:.3,rake:o.rake??3,col,N:26,deck:o.deck}),dk=h.dk,y=dk(0);
  for(const[x0,x1,w,lv]of o.H){let q=dk((x0+x1)/2);for(let i=0;i<lv;i++)q=house(g,x0+i*1.2,x1-i*1.2,w*B-i*1.2,q,2.6,{win:1,lip:1,round:x0>0,col,top:o.top})}
  for(const[x,r,hh]of o.fun)funnel(g,x,y+(o.fy??5),r,hh,{col:o.fcol||col,sx:1.2});
  for(const[x,hh]of o.mast){g.tube([x,dk(x),0],[x,dk(x)+hh,0],.5,o.col||LITE,6,.2);if(o.boom)for(const s of[1,-1]){const e=[x+s*13,dk(x)+hh*.42,2.5*s];g.tube([x,dk(x)+3,0],e,.24,LITE,4);g.line([x,dk(x)+hh*.9,0],e)}}
  g.line([o.mast[0][0],dk(o.mast[0][0])+o.mast[0][1],0],[o.mast[1][0],dk(o.mast[1][0])+o.mast[1][1],0]);
  g.mir(m=>{for(let i=0;i<(o.boats??4);i++)boat(g,-L*.12+i*L*.085,y+(o.by??5.4),m*B*.4,8,2.4,o.bcol||GREY)});if(o.x)o.x(g,dk,h);
  if(o.guns!==0)for(const x of[L*.42,-L*.42])gun(g,x,dk(x),0,x>0?0:Math.PI,1.1);flags(g,-L*.485,dk(-L*.485),o.flag);return g.geo()}
const vestal=()=>aux({L:142,B:18.3,F:6.8,H:[[14,34,.6,3],[-34,8,.55,2]],fun:[[-4,2,13]],mast:[[42,32],[-42,32]],boom:1,x(g,dk){crane(g,-14,dk(0)+5,5,12,1,12);crane(g,10,dk(0)+3,-5,12,-1,12)}});
const tender=()=>aux({L:147,B:18.6,F:7.4,H:[[8,34,.7,3],[-46,6,.66,2]],fun:[[2,2.3,14]],mast:[[36,28],[-40,28]],boom:1});
const curtiss=()=>aux({L:161,B:21,F:8,rake:7,H:[[12,42,.62,4],[-30,12,.6,3]],fun:[[14,2.2,13],[-2,2.2,13]],fy:9,mast:[[24,34],[-30,30]],x(g,dk){g.box(-52,dk(-52),0,44,.3,17,STEEL);crane(g,-31,dk(-31),6,15,2.6,16);crane(g,-31,dk(-31),-6,15,-2.6,16);rot(g,pby,-56,dk(-56)+3.4,0,Math.PI,.95)}});
const cargo=()=>aux({L:150,B:21,F:8,H:[[-6,20,.75,4],[-68,-58,.6,2]],fun:[[2,2.4,11]],fy:10,mast:[[42,26],[-38,26]],boom:1});
const neosho=()=>aux({L:168.6,B:22.9,F:5.2,D:9,rake:6,step:[[56,-0],[-40,-2.6]],H:[[12,28,.8,4],[-70,-44,.7,2]],fun:[[-56,2.6,12]],fy:6,mast:[[38,24],[-22,24]],boom:1,boats:0,x(g,dk){g.box(-6,dk(-6)+2.4,0,96,.3,2,STEEL,{under:1});g.mir(m=>{for(let i=0;i<3;i++)g.tube([-38,dk(0)+1+(i%2)*.5,m*(2+i*.9)],[50,dk(0)+1+(i%2)*.5,m*(2+i*.9)],.26,'#6b4a3a',5)});for(let i=0;i<7;i++)g.mir(m=>g.cyl(-34+i*12,dk(0),m*7,1,1,STEEL,{n:8}))}});
const solace=()=>aux({L:125,B:18.9,F:7,col:WHITE,top:'#d8d6cc',deck:TEAK,H:[[-34,32,.8,3]],fun:[[2,2.6,11]],fcol:'#d9b65a',fy:8,mast:[[36,28],[-36,28]],by:8.5,bcol:WHITE,guns:0,x(g,dk,h){g.mir(m=>{for(const x of[34,-34]){const z=(h.hb(x)+.12)*m;g.box(x,3.1,z,5,1.5,.12,'#c23a30');g.box(x,1.4,z,1.5,5,.12,'#c23a30')}g.box(0,3.2,(9.5+.08)*m,110,.9,.1,'#2e7d4f')});g.box(2,18,0,1.4,3.6,6.7,'#c23a30')}});
const jpcargo=()=>aux({L:128,B:17.5,F:7,flag:'jp',col:'#5a5f5c',H:[[-6,16,.75,3],[-56,-48,.6,1]],fun:[[2,2.1,10]],fy:8,mast:[[36,24],[-34,24]],boom:1,guns:0}),jpmine=()=>aux({L:124,B:15.7,F:6.2,flag:'jp',col:'#535d63',H:[[14,34,.7,4],[-30,8,.55,2]],fun:[[2,2.2,12]],fy:6,mast:[[30,26],[-34,22]]});
const oglala=()=>aux({L:118,B:16,F:6.4,rake:1,H:[[10,30,.7,3],[-40,8,.62,2]],fun:[[10,1.7,14],[-4,1.7,14]],mast:[[34,28],[-34,28]]});
function submarine(L=93,fl=1){const g=new G(),h=hull(g,{L,B:8.2,D:4.4,F:1.6,Fb:3.2,Fs:1.3,e:.55,p:1.6,r:.45,s:.04,rake:3,N:22,col:'#2b2f33',deck:'#33383c',noport:1}),y=h.dk(2);g.ext([[9,0],[6,1.5],[-5,1.5],[-8,.5],[-8,-.5],[-5,-1.5],[6,-1.5]],y,y+4.4,'#2b2f33',{t:.95});g.tube([1,y+4,0],[1,y+11,0],.22,STEEL);g.tube([3,y+4,0],[3,y+9.5,0],.18,STEEL);gun(g,14,y,0,0,.8);if(fl)flags(g,-L*.47,h.dk(-L*.47));return g.geo()}
function midget(){const g=new G();fus(g,[[-12,.1,0,1],[-10,.6,0,1],[-6,.95,0,1],[7,.95,0,1],[10.5,.7,0,1],[11.8,.2,0,1]],'#23282b');g.ext([[1.4,0],[.8,.5],[-1,.5],[-1.5,0],[-1,-.5],[.8,-.5]],.8,2.7,'#23282b');g.tube([.2,2.6,0],[.2,5,0],.08,STEEL);return g.geo()}
/* ---- 浮きドック YFD-2 ---- */
function floatdock(){const g=new G();g.box(0,-3,0,122,4,37,'#6d6f6a',{top:'#84857d'});g.mir(m=>{g.box(0,1,m*16.4,122,11,4.2,'#7b7e79',{top:'#8d8f86'});for(let i=0;i<20;i++)g.box(-57+i*6,1,m*18.6,.5,10.5,.5,STEEL);crane(g,m*30,12,m*16.4,11,m*-1.8,12)});for(let i=0;i<20;i++)g.box(-48+i*5,1,0,1.5,1.3,4,'#6b5335');return g.geo()}
/* ---- 日本空母 ---- */
function carrier(o){const g=new G(),{L,B,dL,dW,H}=o,col='#5d686e',h=hull(g,{L,B,D:8.7,F:o.F||8,Fb:(o.F||8)*1.35,Fs:(o.F||8)*.9,e:.46,p:1.9,r:.24,s:.2,rake:10,col,deck:'#4f5658',ports:[2.4,5]}),y=h.dk(0),a=-dL*.5+(o.off||0),b=a+dL;
  g.box((a+b)/2-6,y,0,dL*.76,H-y-.7,B*.78,col);for(let i=0;i<26;i++)g.mir(m=>g.box(a+18+i*(dL*.8/26),y,m*(B*.39+.3),.6,H-y-1,.6,'#5d676c'));
  // 飛行甲板：木張り、白帯、艦首の日の丸
  const P=[[b,-dW*.32],[b,dW*.32],[b-dL*.2,dW*.5],[a+dL*.08,dW*.5],[a,dW*.38],[a,-dW*.38],[a+dL*.08,-dW*.5],[b-dL*.2,-dW*.5]];g.ext(P,H-.7,H,col,{k:1,top:o.dc||'#a98d62',under:'#4a5256'});
  if(o.camo)for(let i=0;i<14;i++)g.box(a+18+i*dL*.068,H+.005,((i*37)%11-5)*dW*.05,dL*.04+(i%4)*4,.03,dW*(.22+(i%3)*.14),i%2?'#4c5f3e':'#7a7f56',{r:(i%5-2)*.22});
  const S=(x,z,l,w,c='#e8e2d0')=>g.box(x,H,z,l,.05,w,c);for(let i=0;i<Math.floor(dL/11);i++)S(a+10+i*11,0,6.4,.55);g.mir(m=>{for(let i=0;i<9;i++)S(b-dL*.3-i*11,m*dW*.3,6,.35)});S(b-dL*.035,0,.6,dW*.6);disc(g,b-dL*.09,H+.09,0,dW*.23,'#ece6d6',24);disc(g,b-dL*.09,H+.12,0,dW*.19,'#b8352c',24);
  for(let i=0;i<5;i++)S(a+4+i*2.4,-dW*.18,1.2,dW*.2,i%2?'#b8352c':'#e8e2d0');for(const x of[a+dL*.2,a+dL*.47,a+dL*.72]){g.box(x,H,0,12.4,.04,12.6,'#7f6a4a');for(const z of[-6.3,6.3])S(x,z,12.6,.18)}for(let i=0;i<9;i++)g.box(a+16+i*9,H+.06,0,.12,.07,dW*.86,STEEL);
  g.mir(m=>{for(let i=0;i<5;i++)g.tube([b-3-i*7,h.dk(b-14)+0,m*4.5],[b-2-i*7,H-.7,m*(6+i*1.2)],.45,col,5);for(let i=0;i<4;i++)g.tube([a+3+i*6,h.dk(a+14),m*4],[a+2+i*6,H-.7,m*(7+i)],.4,col,5);
    for(let i=0;i<(o.g||4);i++){const x=(i<(o.g||4)/2?dL*.24:-dL*.18)+(i%2)*9+(o.off||0),z=m*(dW*.5+1.6);g.cyl(x,H-3.6,z,2.6,1.4,col,{n:10});g.tube([x,H-3,z-m*1.8],[x,H-9,z-m*6],.4,col,4);g.box(x,H-2.2,z,2.6,1.7,2.6,col);for(const q of[-.6,.6])g.tube([x+q,H-1.3,z],[x+q+1,H+.8,z+m*4.6],.15,STEEL,5)}
    for(let i=0;i<24;i++)g.line([a+8+i*dL/26,H-.4,m*dW*.5],[a+8+i*dL/26,H-.9,m*(dW*.5+1.7)])});
  // 艦橋
  const k=o.isl[1],ix=o.isl[0],iz=k*(dW*.5-1.2);let q=H;for(const[l,w,hh]of[[12,4.8,2.8],[10.5,5,2.5],[9.5,5.6,2.5],[7,4.2,2.1]]){g.box(ix,q,iz,l,hh,w,col,{top:'#5d676c'});g.box(ix,q+hh*.5,iz,l+.1,hh*.26,w+.1,GLASS);g.box(ix,q+hh,iz,l+.9,.15,w+1,'#5d676c',{under:1});q+=hh+.15}g.cyl(ix+1,q,iz,1,1.5,col,{n:8});g.box(ix+1,q+1.5,iz,.7,.7,3.8,LITE);g.tube([ix-3,q,iz],[ix-3.4,q+12,iz],.24,LITE,5,.1);g.tube([ix-3.2,q+8,iz-2.6],[ix-3.2,q+8,iz+2.6],.1,LITE,3);
  g.mir(m=>g.box(ix,H+2.8,iz+m*2.75,9,1.7,.5,'#c9bea2'));
  // 右舷に下向きに曲がる煙突
  for(const[x,r]of o.fun){const z=dW*.42;g.tube([x,H-5,z],[x-3,H-3.4,z+r*2.2],r,col,12,r);g.tube([x-3,H-3.4,z+r*2.2],[x-7,H-8.5,z+r*3.6],r,col,12,r*.95);g.tube([x-7,H-8.5,z+r*3.6],[x-7.2,H-8.8,z+r*3.7],r*.85,'#0c0d0e',12,r*.85)}
  for(const[x,z]of[[b-dL*.42,-dW*.5],[a+dL*.3,dW*.5]])g.tube([x,H,z],[x-2,H+13,z*1.12],.2,LITE,4,.1);
  // 甲板後部の待機機
  for(let i=0;i<(o.pk??10);i++){const x=a+17+i*9.5,z=(i%2?1:-1)*dW*.17+(i%3-1);rot(g,[kate,val,zero][i<4?0:i<8?1:2],x,H+1.75,z,0,.92)}
  flags(g,-L*.492,h.dk(-L*.492),'jp');return o.raw?g:g.geo()}
const JP={akagi:{L:260,B:31.3,dL:249,dW:30.5,H:21,F:9,isl:[4,-1],fun:[[8,4.4]],g:6},kaga:{L:247,B:32.5,dL:240,dW:30.5,H:21.4,F:9,isl:[52,1],fun:[[24,3.8]],g:8},soryu:{L:227,B:21.3,dL:216,dW:26,H:18,F:7,isl:[38,1],fun:[[20,2.3],[10,2.3]],g:6},hiryu:{L:227,B:22.3,dL:216,dW:27,H:18.4,F:7.4,isl:[2,-1],fun:[[20,2.3],[10,2.3]],g:6},shokaku:{L:257,B:26,dL:242,dW:29,H:19.4,F:8,isl:[44,1],fun:[[22,2.7],[9,2.7]],g:8}};
/* ---- 航空機 ---- */
function wheels(g,x,z,s=1){g.mir(m=>{g.tube([x,-.3,z*m],[x+.15,-1.35*s,z*m],.12,STEEL,4);g.ext([[x-.65,z*m-.24],[x+.75,z*m-.24],[x+.75,z*m+.24],[x-.65,z*m+.24]],-1.5*s,-.65,'#8d9384',{t:.8,under:'#8d9384'});g.cyl(x+.1,-1.72*s,z*m,.34,.3,DARK,{n:7})})}
const hino=(g,x,y,z,r,f)=>{g.mir(m=>{disc(g,x,y,z*m,r*1.12,'#e9e4d6',16);disc(g,x,y+.02,z*m,r,'#bd2f28',16);for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832,A=[x+Math.cos(a)*r,y-.3,z*m+Math.sin(a)*r],B=[x+Math.cos(b)*r,y-.3,z*m+Math.sin(b)*r];g.tri([x,y-.3,z*m],A,B,'#bd2f28')}
  const q=f[2]*m;for(let i=0;i<12;i++){const a=i/12*6.2832,b=(i+1)/12*6.2832,A=[f[0]+Math.cos(a)*.42,f[1]+Math.sin(a)*.42,q],B=[f[0]+Math.cos(b)*.42,f[1]+Math.sin(b)*.42,q];m>0?g.tri([f[0],f[1],q],A,B,'#bd2f28'):g.tri([f[0],f[1],q],B,A,'#bd2f28')}})};
function props(g,x,r){for(let i=0;i<3;i++){const a=i*2.094+.5;g.tube([x,0,0],[x,Math.sin(a)*r,Math.cos(a)*r],.09,'#7a3b2b',3,.05)}g.cyl(x-.2,-.1,0,.2,.2,'#7a3b2b',{n:6})}
function kate(g,o={}){const u='#4e6145',l='#b9bcae';fus(g,[[-5.1,.1,.25],[-3.6,.36,.18],[-1.2,.62,.05],[1.8,.72,0],[3.1,.76,0],[4.2,.72,0],[4.9,.55,0]],u,{cut:-.25,low:l,cowl:'#1c1f22'});wing(g,.9,-.42,2.7,1.5,7.75,.75,u,l);wing(g,-4.4,.32,1.5,.85,2.9,.04,u,l);g.ext([[-5.2,-.06],[-3.8,-.06],[-3.5,.06],[-5.2,.06]],.35,2.1,u,{t:.75});g.box(-.2,.62,0,5.4,.72,.86,GLASS,{t:.8,tz:.6});for(let i=0;i<5;i++)g.box(-2.4+i*1.1,.66,0,.08,.76,.9,u,{tz:.6});hino(g,.75,.33,5.3,.82,[-2.5,.12,.56]);props(g,4.95,1.6);if(o.load==='torp'){fus(g,[[-2.7,.06,-1.02,1],[-2.2,.22,-1.02,1],[1.8,.23,-1.02,1],[2.4,.14,-1.02,1]],'#9aa0a0');g.box(-2.5,-1.32,0,.8,.6,.08,'#8a6b42');g.box(-2.5,-1.06,0,.8,.08,1,'#8a6b42')}if(o.load==='bomb')fus(g,[[-1.7,.12,-.95,1],[-1,.2,-.95,1],[.7,.21,-.95,1],[1.2,.04,-.95,1]],'#5f6568')}
function val(g,o={}){const u='#959b88',l='#a9ad9c';fus(g,[[-5,.1,.25],[-3.4,.36,.18],[-1,.6,.05],[1.6,.7,0],[3,.74,0],[4,.72,0],[4.6,.55,0]],u,{low:l,cowl:'#1c1f22'});wing(g,.8,-.4,2.9,1.2,7.18,.7,u,l);wing(g,-4.3,.28,1.4,.7,2.4,.02,u,l);g.ext([[-5.1,-.06],[-3.4,-.06],[-3,.06],[-5.1,.06]],.35,2.05,'#b23a30',{t:.7});g.box(-.2,.6,0,4.4,.75,.84,GLASS,{t:.8,tz:.6});for(let i=0;i<4;i++)g.box(-2+i*1.15,.64,0,.08,.78,.88,u,{tz:.6});hino(g,.6,.27,4.9,.86,[-2.5,.1,.54]);props(g,4.65,1.5);wheels(g,1.3,1.9);if(!o.clean)fus(g,[[-1,.1,-.85,1],[-.4,.17,-.85,1],[.8,.17,-.85,1],[1.3,.03,-.85,1]],'#5f6568')}
function zero(g){const u='#b3b6a6';fus(g,[[-4.6,.08,.2],[-3.2,.3,.14],[-1,.52,.03],[1.2,.6,0],[2.4,.63,0],[3.3,.61,0],[3.9,.48,0]],u,{cowl:'#1c1f22'});wing(g,.55,-.32,2.5,1.2,6,.5,u);wing(g,-3.9,.26,1.3,.65,2.2,.02,u);g.ext([[-4.6,-.05],[-3.3,-.05],[-2.9,.05],[-4.6,.05]],.3,1.75,u,{t:.7});g.box(-.5,.5,0,2.9,.68,.74,GLASS,{t:.7,tz:.55});hino(g,.45,.23,4.1,.78,[-2.3,.1,.45]);props(g,3.95,1.45);fus(g,[[-.7,.1,-.78,1],[-.1,.28,-.78,1],[1.4,.28,-.78,1],[2,.06,-.78,1]],'#9ea292')}
function pby(g){const u='#5f7486',l='#b8bfc0';fus(g,[[-9.4,.1,1],[-6,.55,.6],[-2,1.25,0],[3,1.35,-.1],[6.2,1.1,.05],[8.2,.35,.3]],u,{cut:-.2,low:l});g.box(.6,1.2,0,2.4,1.7,.7,u);const w=(x,y,c0,c1,sp)=>wing(g,x,y,c0,c1,sp,.1,u,l);w(.8,2.9,4.3,3,15.8);g.mir(m=>{fus(g,[[0,.3,2.9],[1.5,.65,2.95],[3.6,.66,2.95]],u);});const E=new G();fus(E,[[0,.3,0],[1.5,.7,0],[3.6,.7,0]],u);g.mir(m=>{for(let i=0;i<E.p.length;i+=3){g.p.push(E.p[i],E.p[i+1]+2.95,E.p[i+2]+3.4*m);g.n.push(E.n[i],E.n[i+1],E.n[i+2])}g.c.push(...E.c);g.k.push(...E.k)});g.ext([[-9.3,-.1],[-6.4,-.1],[-6,.1],[-9.3,.1]],.9,4.2,u,{t:.7});w(-8,2.5,2.2,1.5,4.6);star(g,.8,3.12,11)}

/* ==== 珊瑚海海戦で追加した艦と航空機 ==== */
const SEA='#4a5f6e',SEA2='#3d505d',DKB='#4b5d69',PALE='#8b9a9f';
/* 船体を縦に二分する（破断面はギザギザになる） */
function splitGeo(g,xc,B,F,D){const out=[new G(),new G()];for(let i=0;i<g.p.length;i+=9){const m=(g.p[i]+g.p[i+3]+g.p[i+6])/3,o=out[m<xc?0:1];for(let k=0;k<9;k++){o.p.push(g.p[i+k]);o.n.push(g.n[i+k]);o.c.push(g.c[i+k])}for(let k=0;k<3;k++)o.k.push(g.k[i/3+k])}
  for(let i=0;i<g.l.length;i+=6){const o=out[(g.l[i]+g.l[i+3])/2<xc?0:1];o.l.push(...g.l.slice(i,i+6));o.lc.push(...g.lc.slice(i,i+6))}
  out.forEach((o,q)=>{const s=q?1:-1,x=xc+s*1.6;o.box(x,-D*.8,0,.4,F+D*.8-.5,B*.86,'#15110f');for(let i=0;i<7;i++)o.tube([x,-D*.6+i*1.6,(i%3-1)*B*.28],[xc-s*(1+i%3*1.3),-D*.6+i*1.5,(i%3-1)*B*.3],.16,'#3a2f29',4)});return out.map(o=>o.geo())}
/* 米空母の共通部品：飛行甲板 */
function usDeck(g,P,H,a,b,W,o={}){g.ext(P,H-.8,H,SEA,{k:1,top:DKB,under:'#39474f'});const S=(x,z,l,w,c='#9fb0b6')=>g.box(x,H,z,l,.05,w,c);
  for(let x=a+10;x<b-6;x+=9.5)S(x,0,4.6,.4);g.mir(m=>{for(let x=a+16;x<b-22;x+=14)S(x,m*W*.33,5,.28,'#8597a0')});for(const x of o.lifts||[]){g.box(x,H,0,14,.045,14.4,'#44545f');for(const z of[-7.2,7.2])S(x,z,14.2,.16,'#8597a0');for(const e of[-7,7])g.box(x+e,H,0,.16,.05,14.4,'#8597a0')}
  for(let i=0;i<9;i++)g.box(a+16+i*8,H+.05,0,.12,.07,W*.84,STEEL);
  g.mir(m=>{for(let x=a+10;x<b-16;x+=8.4){if(o.skip&&m>0&&x>o.skip[0]&&x<o.skip[1])continue;g.box(x+4.2,H-1.9,m*(W*.5+.9),8.2,.25,1.7,SEA2,{under:1});g.line([x,H-1,m*(W*.5+1.7)],[x+8.2,H-1,m*(W*.5+1.7)])}
    for(const x of o.guns||[]){gun(g,x,H-1.8,m*(W*.5+1),m*1.25,.95)}});}
const usPlanes=(g,a,H,W,n,T3)=>{for(let i=0;i<n;i++){const x=a+14+i*8.4,z=(i%2?1:-1)*W*.18+(i%3-1)*.8;rot(g,(T3||[tbd,sbd,f4f])[i<4?0:i<11?1:2],x,H+1.8,z,(i%2?-.12:.1),.9)}};
/* レキシントン：巡洋戦艦の船体と巨大な煙突 */
function lexington(){const g=new G(),L=270.7,B=32,H=19.6,h=hull(g,{L,B,D:9.6,F:12.4,Fb:16.6,Fs:12.4,e:.44,p:1.8,r:.24,s:.3,rake:9,col:SEA,deck:'#46555f',N:40,ports:[2.6,5.2,7.8]}),W=32.2,a=-133,b=131;
  g.box(-4,12.2,0,232,H-13,B*.92,SEA);g.ext([[131,-7],[131,7],[104,14.5],[88,14.5],[88,-14.5],[104,-14.5]],12,H-.8,SEA);g.mir(m=>{for(let i=0;i<30;i++){const x=-116+i*7.6;g.box(x,13.6,m*(B*.46+.25),.5,5,.5,SEA2)}for(let i=0;i<7;i++)g.box(-84+i*28,13.4,m*(B*.46+.12),10,3.6,.3,i%2?'#2a353c':'#33414a')});
  usDeck(g,[[b,-9],[b,9],[b-26,W*.47],[a+16,W*.5],[a,W*.34],[a,-W*.34],[a+16,-W*.5],[b-26,-W*.47]],H,a,b,W,{lifts:[62,-18],skip:[-12,56],guns:[92,84,-88,-96]});
  const z=W*.5-3.4;/* 煙突 */const P=(l,w,x)=>[[x+l/2,z-w*.3],[x+l/2,z+w*.3],[x+l*.36,z+w/2],[x-l*.36,z+w/2],[x-l/2,z+w*.3],[x-l/2,z-w*.3],[x-l*.36,z-w/2],[x+l*.36,z-w/2]];
  g.ext(P(33,8.4,5),H,H+22,SEA,{t:.97,top:'#0c0e0f'});g.ext(P(33,8.7,5),H+20.2,H+22.6,'#262c30',{top:'#08090a'});for(const y of[7,14])g.ext(P(34.4,9.8,5),H+y,H+y+.25,SEA2,{under:SEA2});g.mir(m=>{for(let i=0;i<5;i++)g.box(-7+i*6,H+14.2,z+m*4.9,1.3,1.3,1.1,STEEL)});g.box(-13.4,H+15,z,3.4,.3,7,SEA2,{under:1});g.cyl(-13.4,H+15.3,z,1.6,2,PALE,{n:10});
  // 艦橋
  let y=H;for(const[l,w,hh,x]of[[17,7,2.8,37],[15,7.4,2.6,37],[13,7.8,2.6,37.5],[10,6.6,2.5,37.5]]){g.box(x,y,z,l,hh,w,SEA,{top:SEA2});g.box(x+.2,y+hh*.5,z,l+.1,hh*.28,w+.1,GLASS);g.box(x,y+hh,z,l+1.2,.16,w+1.4,SEA2,{under:1});y+=hh+.16}
  g.tube([36,y,z],[36,y+13,z],.8,PALE,8,.6);for(const m of[1,-1])g.tube([30.5,y,z+m*2.6],[35.6,y+12,z+m*.4],.45,PALE,6);g.cyl(36,y+12.6,z,3,2.2,PALE,{n:10});g.cyl(36,y+13.6,z,3.05,.6,GLASS,{n:10,top:PALE});g.tube([36,y+14.8,z],[36,y+24,z],.16,PALE,4,.08);g.tube([36,y+19,z-3.6],[36,y+19,z+3.6],.1,PALE,3);
  g.box(-13,H+22.4,z,.3,3.4,4.6,'#6d7a80');g.tube([-13,H+17,z],[-13,H+22.6,z],.3,PALE,5);// CXAMレーダー
  for(const x of[58,64.5,-20,-27]){g.cyl(x,H,z+.6,2.1,1.1,SEA,{n:10});for(const q of[-.5,.5])g.tube([x+q*.8,H+1.4,z+.6+q],[x+q*.8+.6,H+2.8,z+3.8+q],.13,STEEL,5)}
  usPlanes(g,a,H,W,15);g.line([36,y+23,z],[-13,H+26,z]);flags(g,-134,12.6);return g}
/* ヨークタウン */
function yorktown(o={}){const g=new G(),L=246.7,B=25.4,H=17.4,h=hull(g,{L,B,D:7.9,F:9,Fb:12.4,Fs:9,e:.47,p:1.85,r:.24,s:.25,rake:8,col:SEA,deck:'#46555f',N:38,ports:[2.4,4.8]}),W=26.4,a=-121,b=123;
  g.box(-2,h.dk(0),0,206,H-h.dk(0)-.8,B*.86,'#26323a');g.mir(m=>{for(let i=0;i<14;i++){const x=-98+i*15;if(i%4===2)continue;g.box(x,h.dk(0),m*(B*.43+.12),12.4,H-h.dk(0)-.9,.35,i%3?SEA:'#54697a')}for(let i=0;i<28;i++)g.box(-104+i*7.5,h.dk(0),m*(B*.44+.35),.5,H-h.dk(0)-.9,.6,SEA2);for(let i=0;i<5;i++)g.tube([b-4-i*7,h.dk(112-i*4),m*3.6],[b-3-i*7,H-.8,m*(6+i*1.1)],.42,SEA,5);for(let i=0;i<4;i++)g.tube([a+4+i*5,h.dk(-112),m*4],[a+3+i*5,H-.8,m*(6.5+i)],.4,SEA,5)});
  usDeck(g,[[b,-8.4],[b,8.4],[b-14,W*.46],[a+12,W*.5],[a,W*.36],[a,-W*.36],[a+12,-W*.5],[b-14,-W*.46]],H,a,b,W,{lifts:[72,6,-52],skip:[-8,46],guns:[96,89,-92,-99]});
  const z=W*.5+.6;let y=H;g.ext([[41,z-2.6],[43,z],[41,z+2.6],[8,z+3],[-6,z+2.2],[-6,z-2.2],[8,z-3]],H-3,H+3,SEA,{top:SEA2});y=H+3;for(const[l,w,hh,x]of[[17,6.4,2.6,30],[14,7,2.5,31],[11,6.2,2.4,31]]){g.box(x,y,z,l,hh,w,SEA,{top:SEA2});g.box(x+.2,y+hh*.5,z,l+.1,hh*.28,w+.1,GLASS);g.box(x,y+hh,z,l+1.2,.16,w+1.2,SEA2,{under:1});y+=hh+.16}
  g.ext([[17,z-2.5],[19,z],[17,z+2.5],[1,z+2.5],[-1.4,z],[1,z-2.5]],H+3,H+16.4,SEA,{t:.94,top:'#0c0e0f'});g.ext([[17,z-2.5],[19,z],[17,z+2.5],[1,z+2.5],[-1.4,z],[1,z-2.5]].map(q=>[9+(q[0]-9)*.96,z+(q[1]-z)*.98]),H+15.2,H+17,'#262c30',{top:'#08090a'});
  g.tube([26,y-2,z],[26,y+16,z],.7,PALE,8,.5);for(const m of[1,-1])g.tube([20.5,H+10,z+m*2],[25.6,y+13,z+m*.3],.4,PALE,6);g.cyl(26,y+11,z,2.7,2,PALE,{n:10});g.cyl(26,y+11.9,z,2.75,.55,GLASS,{n:10,top:PALE});g.box(26,y+16,z,.3,3.4,4.8,'#6d7a80');g.tube([26,y+16,z],[26,y+25,z],.14,PALE,4,.08);for(const x of[48,-10,-16]){g.cyl(x,H,z,1.9,1,SEA,{n:9});for(const q of[-.5,.5])g.tube([x+q*.8,H+1.2,z+q],[x+q*.8+.5,H+2.6,z+3.4+q],.13,STEEL,5)}
  usPlanes(g,a,H,W,o.n??14,o.pl);flags(g,-121,9);return g}
/* 祥鳳：艦橋のない平らな甲板 */
function shoho(o={}){const g=new G(),L=205.5,B=18.2,H=15.4,col=o.col||'#5d686e',h=hull(g,{L,B,D:6.6,F:6.6,Fb:9.4,Fs:6.4,e:.48,p:1.8,r:.24,s:.2,rake:8,col,deck:'#4f5658',ports:[2.2,4.4]}),dL=180,dW=23,a=-97,b=83;
  g.box(-10,h.dk(0),0,146,H-h.dk(0)-.7,B*.84,col);g.box(66,h.dk(60),0,12,H-h.dk(60)-1.4,B*.6,col,{t:.95});win(g,60,72.2,B*.6,H-2.6,1);for(let i=0;i<20;i++)g.mir(m=>g.box(-80+i*7.4,h.dk(0),m*(B*.42+.3),.55,H-h.dk(0)-1,.55,'#4d585d'));
  const P=[[b,-dW*.3],[b,dW*.3],[b-30,dW*.5],[a+12,dW*.5],[a,dW*.38],[a,-dW*.38],[a+12,-dW*.5],[b-30,-dW*.5]];g.ext(P,H-.7,H,col,{k:1,top:o.camo?'#5f6d47':'#a98d62',under:'#4a5256'});if(o.camo)for(let i=0;i<12;i++)g.box(a+16+i*13.4,H+.005,((i*37)%11-5)*dW*.05,9+(i%4)*3,.03,dW*(.22+(i%3)*.14),i%2?'#4c5f3e':'#7a7f56',{r:(i%5-2)*.22});const S=(x,z,l,w,c='#e8e2d0')=>g.box(x,H,z,l,.05,w,c);for(let i=0;i<16;i++)S(a+9+i*10.6,0,6,.5);g.mir(m=>{for(let i=0;i<8;i++)S(b-54-i*10,m*dW*.3,5.6,.32)});disc(g,b-16,H+.09,0,5.4,'#ece6d6',24);disc(g,b-16,H+.12,0,4.4,'#b8352c',24);for(let i=0;i<5;i++)S(a+4+i*2.2,-dW*.18,1.1,dW*.2,i%2?'#b8352c':'#e8e2d0');for(const x of[-56,34]){g.box(x,H,0,12,.04,12,'#7f6a4a');for(const z of[-6,6])S(x,z,12,.16)}for(let i=0;i<8;i++)g.box(a+15+i*8,H+.06,0,.12,.07,dW*.86,STEEL);
  g.mir(m=>{for(let i=0;i<4;i++){g.tube([b-3-i*5,h.dk(80),m*3.6],[b-2-i*5,H-.7,m*(5+i)],.4,col,5);g.tube([a+3+i*5,h.dk(-90),m*3],[a+2+i*5,H-.7,m*(6+i*.7)],.36,col,5)}for(const x of[44,-42]){const z=m*(dW*.5+1.3);g.cyl(x,H-3.2,z,2.4,1.3,col,{n:10});g.box(x,H-1.9,z,2.4,1.5,2.4,col);for(const q of[-.5,.5])g.tube([x+q,H-1.1,z],[x+q+1,H+.9,z+m*4.2],.14,STEEL,5)}for(let i=0;i<20;i++)g.line([a+8+i*8,H-.4,m*dW*.5],[a+8+i*8,H-.9,m*(dW*.5+1.6)])});
  const z=dW*.42;g.tube([8,H-4.4,z],[5,H-3,z+4],1.9,col,12);g.tube([5,H-3,z+4],[1,H-7.4,z+6.4],1.9,col,12,1.8);g.tube([1,H-7.4,z+6.4],[.8,H-7.7,z+6.6],1.6,'#0c0d0e',12);for(const[x,zz]of[[b-70,-dW*.5],[a+46,dW*.5]])g.tube([x,H,zz],[x-2,H+11,zz*1.12],.18,LITE,4,.1);
  if(!o.camo)for(let i=0;i<6;i++)rot(g,[kate,zero][i%2],a+16+i*9,H+1.7,(i%2?1:-1)*dW*.17,0,.9);flags(g,-101,h.dk(-100),'jp');return g}
/* 日本重巡：妙高型・青葉型 */
function jpca(o){const g=new G(),{L,B}=o,col='#525d64',h=hull(g,{L,B,D:6.3,F:6,Fb:9.4,Fs:5.2,step:[-L*.12,1.8],e:.48,p:1.8,r:.24,s:.22,rake:9,col,deck:'#6b5446',N:32,ports:[2.2,4.2]}),dk=h.dk,y=dk(0);
  for(const[x,u,d]of o.T)turret(g,x,dk(x)+(u?3.4:.8),d,2,{l:7.6,w:6.6,h:2.3,bl:8.6,br:.26,bb:u?3.4:.8,small:1,col,top:'#47525a'});
  const bx=o.bx;let q=y;for(const[l,w,hh]of[[17,9.6,2.6],[15,9,2.4],[13.5,8.6,2.4],[12,8.8,2.3],[10,7.6,2.2],[7.4,6.4,2]].slice(0,o.lv))q=house(g,bx-l*.55*(o.bw||1),bx+l*.45*(o.bw||1),w*(o.bw?1.2:1),q,hh*(o.bw?1.08:1),{round:1,win:1,lip:1,col});g.box(bx-1,q,0,1.1,1.5,6.2,LITE);g.cyl(bx-3,q,0,1.4,2.6,LITE,{n:9});tripod(g,bx-10,y+4,21,1,{top:0,col});g.tube([bx-10,y+24,0],[bx-10,y+34,0],.2,LITE);g.tube([bx-10,y+27,-4.4],[bx-10,y+27,4.4],.12,LITE,3);
  const[f1,f2]=o.fun;funnel(g,f1,y+2.6,2.7,12.5,{sx:1.7,s:-3.4,col});g.tube([f1+5,y+3,0],[f1-1,y+11,0],1.9,col,10,1.7);funnel(g,f2,y+2.6,2,11.5,{sx:1.3,s:-2.6,col});house(g,f2-24,f1+5,9,y,2.6,{col});tripod(g,f2-13,y+2.6,19,-1,{top:0,col});g.tube([f2-13,y+20,0],[f2-13,y+29,0],.18,LITE);
  g.mir(m=>{for(let i=0;i<2;i++){gun(g,f1-3-i*9,y+2.6,m*5.4,m*1.3,1)}for(let i=0;i<2;i++)boat(g,f2-3-i*10,y+.6,m*(B*.38),8,2.2,col);catapult(g,f2-22,dk(f2-22)+1,m*6,Math.PI+m*-.2,0)});for(let i=0;i<4;i++)g.mir(m=>g.tube([f2-8+i*1,y+1.2,m*3],[f2-8+i*1+.3,y+1.2,m*(B*.5+1)],.3,STEEL,6));
  g.line([bx-10,y+33,0],[f2-13,y+28,0]);g.line([bx-10,y+31,0],[L*.46,dk(L*.46)+1.5,0]);g.line([f2-13,y+28,0],[-L*.46,dk(-L*.46)+2,0]);if(o.fly){g.box(-L*.33,dk(-L*.33)+.05,0,L*.26,.3,B*.74,'#565c58');for(let i=0;i<4;i++)rot(g,kingfisher2,-L*.24-i*11,dk(-L*.33)+2.6,(i%2?1:-1)*4,.3,.9)}flags(g,-L*.485,dk(-L*.485),'jp');return o.raw?g:g.geo()}
const myoko=()=>jpca({L:203.8,B:19.5,T:[[70,0,1],[59,1,1],[48,0,-1],[-52,1,-1],[-63,0,-1]],bx:33,lv:6,fun:[12,-8]});
const aoba=()=>jpca({L:185,B:17.6,T:[[62,0,1],[51,1,1],[-52,0,-1]],bx:36,lv:5,fun:[14,-4]});
/* 豪重巡オーストラリア：3本煙突 */
function australia(){const g=new G(),L=192,B=20.8,col='#6f7c80',h=hull(g,{L,B,D:6.3,F:8.6,Fb:11,Fs:8.4,step:[-52,2.4],e:.42,p:2,r:.24,s:.3,rake:6,col,deck:TEAK,ports:[2.4,4.6,6.6]}),dk=h.dk,y=dk(0);[[62,0,1],[50,1,1],[-48,1,-1],[-60,0,-1]].forEach(([x,u,d])=>turret(g,x,dk(x)+(u?3.2:.8),d,2,{l:8.4,w:7,h:2.6,bl:8.6,br:.26,bb:u?3.2:.8,small:1,col,top:'#626e72'}));
  house(g,-34,38,10,y,2.6,{col});let q=house(g,25,38,10,y+2.6,2.6,{round:1,win:1,lip:1,col});q=house(g,26,37,9,q,2.5,{round:1,win:1,lip:1,col});q=house(g,27,36,8,q,2.4,{round:1,win:1,lip:1,col});g.cyl(31,q,0,1.8,2.4,LITE,{n:10});for(const x of[13,1,-10])funnel(g,x,y+2.6,2.1,15,{sx:1.4,col,cap:col});tripod(g,20,y+3,25,1,{top:0,col});g.tube([20,y+27,0],[20,y+37,0],.2,LITE);tripod(g,-20,y+3,23,-1,{top:0,col});g.tube([-20,y+25,0],[-20,y+34,0],.18,LITE);g.line([20,y+36,0],[-20,y+33,0]);g.line([20,y+34,0],[88,dk(88)+1,0]);g.mir(m=>{for(let i=0;i<2;i++)gun(g,8-i*8,y+2.6,m*5.6,m*1.3);for(let i=0;i<3;i++)boat(g,2-i*10,y+2.8,m*7.4,9,2.4,WHITE);gun(g,-26,y+2.6,m*4.5,m*1.3)});flags(g,-93,dk(-93),'jp');return g.geo()}
/* 米軍機 */
const NB='#4d6477',NL='#b4bcbc';
function sbd(g,o={}){fus(g,[[-4.9,.1,.25],[-3.3,.36,.18],[-1,.62,.05],[1.6,.72,0],[2.8,.76,0],[3.8,.74,0],[4.4,.56,0]],NB,{cut:-.25,low:NL,cowl:'#46596a'});wing(g,.6,-.45,2.9,1.3,6.33,.62,NB,NL);wing(g,-4.1,.3,1.5,.8,2.9,.03,NB,NL);g.ext([[-5,-.06],[-3.5,-.06],[-3,.06],[-5,.06]],.35,2.05,NB,{t:.72});g.box(-.4,.6,0,4.8,.74,.86,GLASS,{t:.8,tz:.6});for(let i=0;i<5;i++)g.box(-2.4+i*1,.64,0,.07,.77,.9,NB,{tz:.6});star(g,.5,.18,4.3);g.mir(m=>{for(let i=0;i<4;i++)g.box(-.75,-.33+i*.03,m*(1.4+i*.75),.5,.14,.45,'#8d3a34')});props(g,4.5,1.55);if(o.load)fus(g,[[-1.1,.14,-.98,1],[-.5,.24,-.98,1],[.8,.24,-.98,1],[1.4,.04,-.98,1]],'#5a5f55')}
function tbd(g,o={}){fus(g,[[-5.2,.12,.3],[-3.6,.42,.2],[-1.2,.7,.08],[2,.8,0],[3.4,.82,0],[4.3,.8,0],[4.9,.6,0]],NB,{cut:-.25,low:NL,cowl:'#46596a'});wing(g,.9,-.5,3.5,1.7,7.62,.5,NB,NL);wing(g,-4.4,.35,1.7,1,3.2,.03,NB,NL);g.ext([[-5.3,-.06],[-3.6,-.06],[-3.1,.06],[-5.3,.06]],.4,2.3,NB,{t:.72});g.box(-.2,.72,0,6.2,.8,.92,GLASS,{t:.86,tz:.6});for(let i=0;i<7;i++)g.box(-2.9+i*.95,.76,0,.07,.83,.96,NB,{tz:.6});star(g,.7,.18,5.4);props(g,5,1.6);if(o.load)fus(g,[[-2,.1,-1.2,1],[-1.5,.28,-1.2,1],[2.2,.28,-1.2,1],[2.7,.1,-1.2,1]],'#8f8a80')}
function f4f(g){fus(g,[[-4.3,.12,.22],[-2.8,.44,.12],[-.8,.74,0],[1.2,.84,0],[2.4,.82,0],[3.3,.78,0],[3.8,.55,0]],NB,{cut:-.25,low:NL,cowl:'#46596a'});wing(g,.8,.05,2.4,1.7,5.8,.12,NB,NL);wing(g,-3.7,.35,1.3,.8,2.1,.02,NB,NL);g.ext([[-4.4,-.06],[-3,-.06],[-2.5,.06],[-4.4,.06]],.35,1.9,NB,{t:.75});g.box(-.2,.72,0,2.1,.7,.8,GLASS,{t:.7,tz:.6});star(g,.7,.3,3.9);props(g,3.9,1.5)}
function betty(g){const u='#4e6145',l='#a9ad9c';fus(g,[[-10,.25,.5],[-7,.8,.35],[-2,1.2,.1],[4,1.25,0],[7.6,1.05,-.1],[9.6,.5,-.2]],u,{cut:-.25,low:l});wing(g,1.4,-.2,5,2,12.5,1,u,l);wing(g,-8.6,.6,2.5,1.2,4.5,.1,u,l);g.ext([[-10.2,-.1],[-7,-.1],[-6.2,.1],[-10.2,.1]],.8,4.3,u,{t:.66});g.box(5.6,.95,0,2.6,.8,1.5,GLASS,{t:.7});const e=new G();fus(e,[[-1.4,.3,0],[1,.75,0],[3.2,.8,0],[4.2,.65,0]],u,{cowl:'#1c1f22'});props(e,4.3,1.7);g.mir(m=>{for(let i=0;i<e.p.length;i+=3){g.p.push(e.p[i]+1.6,e.p[i+1]+.1,e.p[i+2]+3.6*m);g.n.push(e.n[i],e.n[i+1],e.n[i+2])}g.c.push(...e.c);g.k.push(...e.k)});hino(g,1.4,.7,9.3,1.15,[-4.4,.35,1.1]);fus(g,[[-3,.1,-1.4,1],[-2.4,.24,-1.4,1],[2.2,.24,-1.4,1],[2.8,.1,-1.4,1]],'#9aa0a0')}

/* ==== レイテ沖海戦で追加した艦と航空機 ==== */
const JG='#4c565c',JG2='#414a50',NAVY='#33424f',NAVY2='#2a3742',HAZE='#6d7b83';
/* 日本戦艦：砲塔・煙突・檣楼を艦型ごとに指定 */
function jpbb(o){const g=new G(),{L,B}=o,h=hull(g,{L,B,D:o.D||9.6,F:o.F||7.4,Fb:o.Fb||11.4,Fs:o.Fs||6.6,step:o.step,e:o.e||.42,p:o.p||2.1,r:o.r||.28,s:o.s??.14,rake:o.rake||7,col:JG,N:42,ports:o.yam?[]:[3.4,5.8],noport:o.yam,deck:TEAK}),dk=h.dk,y=dk(0),tw=o.tw||10,tl=o.tl||12.6;
  for(const[x,u,d]of o.T){const bb=u*(o.bbh||5)+1.5;turret(g,x,dk(x)+bb,d,o.n||2,{l:tl,w:tw,h:o.th||3.5,bl:o.bl||14.6,br:o.br||.5,bb,col:JG,top:JG2,sp:o.sp||tw*.27})}
  const[s0,s1]=o.sup;house(g,s0,s1,B*.46,y,3,{col:JG});house(g,s0+7,s1-4,B*.36,y+3,2.8,{col:JG});if(!o.yam)g.mir(m=>{for(let i=0;i<7;i++){const x=mix2(s0+2,s1+10,i/6);g.cyl(x,y-2.6,h.hb(x)*.93*m,2,2.4,JG,{n:9});g.tube([x+.4,y-1.4,h.hb(x)*.95*m],[x+3.6,y-1.3,(h.hb(x)*.95+4)*m],.17,STEEL,5)}});
  // 高角砲・機銃
  g.mir(m=>{for(let i=0;i<(o.aa||4);i++){const x=mix2(s0+5,s1-8,i/((o.aa||4)-1)),z=m*(o.yam?B*.30:B*.25);g.cyl(x,y+3,z,2.2,1.6,JG,{n:10});g.box(x,y+4.6,z,3.4,1.7,3.2,JG,{t:.85});for(const q of[-.55,.55])g.tube([x+q,y+5.4,z+m*1],[x+q+.6,y+7.8,z+m*4.6],.16,STEEL,5);if(o.yam){g.cyl(x+3.6,y+3,m*B*.4,1.5,1,JG,{n:9});g.box(x+3.6,y+4,m*B*.4,2,1.2,2,JG)}}
    for(let i=0;i<12;i++){const x=mix2(-L*.36,L*.36,i/11),z=h.hb(x)*.82*m;g.cyl(x,dk(x),z,.9,.9,STEEL,{n:7});g.tube([x,dk(x)+1,z],[x+.3,dk(x)+2.2,z+m*1.6],.12,STEEL,4)}});
  // 檣楼（パゴダ・マスト）
  const bx=o.bx;let q=y+2;if(o.yam){g.cyl(bx,y,0,5.6,26,JG,{n:16,sx:1.15,r2:4.4});for(const[hh,w,l]of[[6,15,16],[11,13,13],[15.5,11,11.5],[20,10,10.5],[24,9.4,9.6]]){g.ext(rnd(bx+.6,l,w),y+hh,y+hh+1.9,JG,{top:JG2,under:JG2});g.ext(rnd(bx+.7,l+.12,w+.1),y+hh+.9,y+hh+1.5,GLASS)}g.cyl(bx,y+27,0,3.2,2.2,JG,{n:12});g.tube([bx,y+29.8,-7.6],[bx,y+29.8,7.6],.9,JG2,8);g.box(bx,y+30.6,0,2.4,2.4,3,JG);g.tube([bx-3,y+29,0],[bx-4,y+38,0],.18,LITE,4)}
  else{const lv=o.lv||8;for(let i=0;i<lv;i++){const f=i/lv,w=mix2(13,6.4,f)+((i%3)===1?1.6:0),l=mix2(15,7,f)+((i%2)?1.4:0),x=bx+((i*7)%3-1)*.8;g.ext(rnd(x,l,w),q,q+3.1,JG,{top:JG2,under:JG2});g.ext(rnd(x+.06,l+.12,w+.1),q+1.4,q+2.3,GLASS);g.ext(rnd(x,l+1.6,w+1.8),q+3.1,q+3.3,JG2,{under:JG2});q+=3.5}g.mir(m=>g.tube([bx-9,y+2,m*4.4],[bx-2,q-4,m*2],.75,JG,7,.5));g.cyl(bx,q,0,2.6,2,JG,{n:12});g.tube([bx,q+2.6,-5],[bx,q+2.6,5],.62,JG2,8);g.tube([bx-2,q,0],[bx-2.6,q+11,0],.17,LITE,4)}
  for(const[x,r,hh,s]of o.fun)funnel(g,x,y+3,r,hh,{sx:1.5,s:s??-1.6,col:JG,search:!o.yam&&o.fun.length<2});
  const mx=o.mx;g.tube([mx,y+4,0],[mx-(o.yam?9:2),y+(o.yam?30:28),0],.85,JG,8,.35);g.mir(m=>g.tube([mx+(o.yam?3:5),y+4,m*3.4],[mx-(o.yam?6.5:1.4),y+(o.yam?23:20),m*.4],.5,JG,6));house(g,mx-6,mx+3,8,y+5.6,3,{col:JG});g.line([bx-3,y+(o.yam?37:35),0],[mx-(o.yam?9:2),y+28,0]);g.line([mx-(o.yam?9:2),y+28,0],[-L*.47,dk(-L*.47)+3,0]);g.line([bx,y+33,0],[L*.46,dk(L*.46)+1.5,0]);
  if(o.yam){for(const[x,d]of[[33,1],[-34,-1]])turret(g,x,y+(d>0?9.4:8),d,3,{l:8.4,w:8,h:2.8,bl:9,br:.22,bb:d>0?4:3,col:JG,small:1});g.mir(m=>{catapult(g,-L*.44,dk(-L*.44),m*9.5,Math.PI+m*.12,m>0)});crane(g,-L*.49,dk(-L*.49),0,9,1.2,9);g.box(-L*.4,dk(-L*.4)+.04,0,34,.05,18,'#6d6a62')}
  else if(!o.fly)g.mir(m=>{if(m>0)catapult(g,-L*.42,dk(-L*.42),6,Math.PI-.3,1)});
  if(o.fly){const f0=-L*.5+1,f1=o.fly;g.ext([[f1,-B*.36],[f1,B*.36],[f0+14,B*.42],[f0,B*.3],[f0,-B*.3],[f0+14,-B*.42]],dk(f1-10)+6.4,dk(f1-10)+7.2,JG,{top:'#5b5f5c',under:JG2});g.box((f0+f1)/2,dk(f1-10)-2,0,f1-f0-14,8.4,B*.6,JG);g.mir(m=>{for(let i=0;i<4;i++)g.box(f0+8+i*12,dk(f1-10)+7.2,m*B*.3,1.8,1.1,1.8,STEEL);catapult(g,f1+9,y+2,m*B*.4,.06*m,0)});g.box(f0+24,dk(f1-10)+7.22,0,13,.05,10,'#4c504e')}
  if(o.X)o.X(g,dk,h);flags(g,-L*.485,dk(-L*.485)+(o.fly?7:0),'jp');return g.geo()}
const mix2=(a,b,t)=>a+(b-a)*t,rnd=(x,l,w)=>[[x+l*.5,-w*.22],[x+l*.56,0],[x+l*.5,w*.22],[x+l*.24,w*.5],[x-l*.4,w*.46],[x-l*.5,w*.28],[x-l*.5,-w*.28],[x-l*.4,-w*.46],[x+l*.24,-w*.5]];
const yamato=()=>jpbb({yam:1,L:263,B:38.9,D:10.4,F:7.6,Fb:13.6,Fs:7,e:.40,p:1.9,rake:12,r:.24,s:.3,T:[[72,0,1],[48,1,1],[-60,0,-1]],n:3,tw:15.4,tl:17,th:4.4,bl:20,br:.78,bbh:4.2,sp:3.6,sup:[-46,38],bx:20,fun:[[-3,3.7,19,-6]],mx:-19,aa:6});
const nagato=()=>jpbb({L:224.9,B:34.6,T:[[66,0,1],[52,1,1],[-46,1,-1],[-62,0,-1]],br:.6,bl:16.4,tw:11,sup:[-34,40],bx:32,lv:9,fun:[[4,3.4,17]],mx:-20});
const kongo=()=>jpbb({L:222,B:31,F:7.8,Fb:11.6,e:.46,p:1.9,T:[[64,0,1],[50,1,1],[-30,0,-1],[-64,0,-1]],sup:[-22,40],bx:30,lv:9,fun:[[13,3,16],[-6,2.8,15]],mx:-17});
const fuso=()=>jpbb({L:212.8,B:33.1,T:[[66,0,1],[53,1,1],[8,1.1,-1],[-24,1.1,-1],[-50,1,-1],[-64,0,-1]],sup:[-18,42],bx:33,lv:11,fun:[[-8,3,17]],mx:-36,aa:3});
const ise=()=>jpbb({L:219.6,B:33.8,T:[[68,0,1],[54,1,1],[-8,1.1,-1],[-22,0,-1]],sup:[-32,44],bx:35,lv:9,fun:[[10,3.2,17]],mx:-34,fly:-38});
const atago=()=>jpca({L:203.8,B:20.7,T:[[71,0,1],[60,1,1],[49,0,-1],[-52,1,-1],[-63,0,-1]],bx:31,lv:6,bw:1.32,fun:[11,-9]}),tone=()=>jpca({L:201.6,B:19.4,T:[[72,0,1],[61,1,1],[50,0,-1],[39,0,-1]],bx:24,lv:5,fun:[5,-10],fly:1}),mogami=()=>jpca({L:200.6,B:20.2,T:[[70,0,1],[59,1,1],[48,0,1]],bx:30,lv:5,fun:[12,1],fly:1});
/* 米空母：エセックス級・軽空母・護衛空母 */
function essex(){const y0=yorktown({pl:[tbf,sb2c,f6f],n:16,L:260}),g=new G();rot(g,q=>{q.p=y0.p.slice();q.n=y0.n.slice();q.c=y0.c.map(v=>v*.62);q.k=y0.k.slice()},0,0,0,0,1.055);const d=new G();rot(d,q=>{q.p=y0.l.slice();q.n=y0.l.slice();q.c=[];q.k=[]},0,0,0,0,1.055);g.l=d.p;g.lc=y0.lc.slice();for(const x of[60,66.5,-12,-18.5])turret(g,x,18,x>0?1:-1,2,{l:4.8,w:4.4,h:2.6,bl:4.6,br:.12,bb:x===60||x===-12?2.4:.3,small:1,col:NAVY,z:13.2});return g.geo()}
function cvl(){const g=new G(),L=189.7,B=21.8,H=15.6,h=hull(g,{L,B,D:7.4,F:7.4,Fb:10.6,Fs:7,e:.48,p:1.8,r:.22,s:.24,rake:8,col:NAVY,deck:'#3c4a55',ports:[2.4,4.6]}),a=-86,b=80,W=21.8;g.box(-8,h.dk(0),0,132,H-h.dk(0)-.8,B*.82,NAVY);g.mir(m=>{for(let i=0;i<12;i++)g.box(-66+i*11,h.dk(0),m*(B*.41+.15),8.6,H-h.dk(0)-1,.3,i%3?NAVY2:'#1f2a33');g.tube([b-6,h.dk(74),m*3],[b-4,H-.8,m*6],.5,NAVY,5)});
  usDeck(g,[[b,-7],[b,7],[b-10,W*.47],[a+8,W*.5],[a,W*.4],[a,-W*.4],[a+8,-W*.5],[b-10,-W*.47]],H,a,b,W,{lifts:[48,-28],skip:[-34,44],guns:[62,-70]});const z=W*.5+2.2;g.box(38,H-1,z,8,6.4,3.4,NAVY,{top:NAVY2});g.box(38.2,H+3.4,z,8.1,1,3.5,GLASS);g.tube([35,H+5,z],[35,H+18,z],.34,PALE,6);g.box(35,H+15,z,.3,2.4,3.6,HAZE);for(const x of[16,5,-8,-19]){g.tube([x,H-3,z-1.4],[x,H-1.4,z+1.6],1,NAVY,9);g.tube([x,H-1.4,z+1.6],[x,H+5.6,z+1.6],1,NAVY,9);g.cyl(x,H+5.4,z+1.6,1.1,.4,'#14181b',{n:10})}usPlanes(g,a,H,W,9,[tbf,f6f,f6f]);flags(g,-93,h.dk(-93));return g.geo()}
function cve(){const g=new G(),L=156,B=19.9,H=17.2,h=hull(g,{L,B,D:6.3,F:9.4,Fb:12.4,Fs:9,e:.36,p:2.1,r:.22,s:.42,rake:6,col:NAVY,deck:'#3c4a55',ports:[2.4,4.8,7]}),a=-74,b=71,W=24.4;g.box(-4,h.dk(0),0,122,H-h.dk(0)-.8,B*.92,NAVY);g.mir(m=>{for(let i=0;i<10;i++)g.box(-58+i*12,h.dk(0),m*(B*.46+.1),7,H-h.dk(0)-1.2,.3,i%2?'#1d2830':NAVY2);for(let i=0;i<3;i++)g.tube([b-3-i*5,h.dk(66),m*3.4],[b-2-i*5,H-.8,m*(5.5+i)],.4,NAVY,5);for(const x of[6,-4])g.tube([x,H-3,m*11],[x,H+1.6,m*14],.85,NAVY,8)});
  usDeck(g,[[b,-10],[b,10],[b-6,W*.48],[a+5,W*.5],[a,W*.44],[a,-W*.44],[a+5,-W*.5],[b-6,-W*.48]],H,a,b,W,{lifts:[42,-44],skip:[16,42],guns:[54,-60]});const z=W*.5+.8;g.box(29,H-1,z,11,6,4,NAVY,{top:NAVY2});g.box(29.2,H+3,z,11.1,1,4.1,GLASS);g.box(28,H+5,z,6,2,3.4,NAVY,{top:NAVY2});g.tube([25,H+5,z],[25,H+21,z],.34,PALE,6);g.box(25,H+17,z,.3,2.6,4,HAZE);g.tube([25,H+13,z-3],[25,H+13,z+3],.1,PALE,3);usPlanes(g,a,H,W,9,[tbf,f6f,f6f]);flags(g,-76,h.dk(-76));return g.geo()}
/* 改装後の米旧式戦艦（ウェストバージニア、テネシー、カリフォルニア） */
function bb44(o){const g=new G(),L=190.4,B=34.7,h=hull(g,{L,B,D:9.8,F:7.2,Fb:10.4,Fs:6.6,step:[-34,2.4],e:.36,p:2.3,r:.3,s:.12,rake:9,col:NAVY,N:36,deck:'#46525b',ports:[5]}),dk=h.dk,y=dk(0);for(const[x,u]of[[53,0],[39,1],[-40,1],[-55,0]]){const n=o.n;turret(g,x,dk(x)+(u?6:1.6),x>0?1:-1,n,{l:12.6,w:n===3?10.4:10,h:3.2,bl:o.bl,br:o.br,bb:u?6:1.6,col:NAVY,top:NAVY2,sp:n===3?2.4:2.9})}
  house(g,-27,28,B*.5,y,3,{col:NAVY});house(g,-22,24,B*.38,y+3,3,{col:NAVY});let q=y+6;for(const[l,w,hh]of[[17,12,3],[15,11,3],[13,10,3],[10.5,8.6,3],[8.6,7.4,2.8]])q=house(g,17-l*.5,17+l*.5,w,q,hh,{round:1,win:1,lip:1,col:NAVY});g.cyl(17,q,0,3,3,NAVY,{n:12});g.box(17,q+3,0,2,1.8,5.4,HAZE);g.tube([15,q+4,0],[15,q+16,0],.3,PALE,5);g.box(15,q+12,0,.4,3.6,6,HAZE);funnel(g,3,y+6,3.5,15,{sx:1.5,col:NAVY,cap:'#171c20'});g.cyl(-12,y+6,0,3.4,12,NAVY,{n:12,r2:2.6});g.cyl(-12,y+18,0,3,2.6,NAVY,{n:12});g.box(-12,y+20.6,0,1.8,1.6,5,HAZE);g.tube([-12,y+21,0],[-12,y+31,0],.24,PALE,5);
  g.mir(m=>{for(let i=0;i<4;i++)turret(g,-17+i*10,y+3.4,1,2,{l:4.6,w:4.4,h:2.6,bl:4.6,br:.12,bb:.4,small:1,col:NAVY,tr:m*1.35,z:m*12.4});for(let i=0;i<6;i++){const x=-40+i*17,z=m*h.hb(x)*.8;g.cyl(x,dk(x),z,1.9,1.1,NAVY,{n:9});for(const e of[-.5,.5])g.tube([x+e,dk(x)+1.4,z],[x+e+.3,dk(x)+3,z+m*3],.12,STEEL,5)}});catapult(g,-L*.45,dk(-L*.45),0,2.8,1);crane(g,-L*.487,dk(-L*.487),0,9,1.2,9);g.line([15,q+15,0],[-12,y+30,0]);flags(g,-L*.492,dk(-L*.492));return g.geo()}
const wv44=()=>bb44({n:2,bl:15.8,br:.58}),tn44=()=>bb44({n:3,bl:14.6,br:.44});
/* 魚雷艇・上陸用舟艇・戦車揚陸艦 */
function ptboat(){const g=new G(),h=hull(g,{L:24.4,B:6.3,D:1.4,F:1.7,Fb:2.7,Fs:1.4,e:.5,p:1.9,r:.1,s:.86,rake:1.6,N:14,col:'#3d4b44',deck:'#48564d',noport:1,norail:1}),y=h.dk(0);g.box(1.6,y,0,7.4,1.5,2.9,'#3d4b44',{t:.92,top:'#48564d'});g.box(3.2,y+1.5,0,2.8,1.1,2.4,'#3d4b44',{t:.86});g.box(4.4,y+1.7,0,.5,.6,2.2,GLASS);g.tube([.6,y+1.4,0],[0,y+7,0],.1,PALE,4);g.box(0,y+6.4,0,.7,.7,1.2,HAZE);g.mir(m=>{for(const x of[4.6,-3.6])g.tube([x-3,y+.5,m*2.3],[x+3,y+.8,m*2.9],.33,'#2e3a35',7);g.cyl(-1.6,y,m*1.3,.7,1,STEEL,{n:8});g.tube([-1.6,y+1.2,m*1.3],[-.2,y+1.7,m*1.8],.08,STEEL,4)});g.cyl(-8.6,y-.2,0,.9,.8,STEEL,{n:8});g.tube([-8.6,y+1,0],[-11.6,y+1.7,0],.12,STEEL,5);return g.geo()}
function lcvp(){const g=new G();g.ext([[5.4,-1.5],[5.4,1.5],[-5.2,1.6],[-5.2,-1.6]],-.6,.4,'#4b5a50',{t:1.04});g.mir(m=>g.box(0,.4,m*1.55,10.6,1.3,.2,'#53635a'));g.box(5.3,.3,0,.25,1.9,3,'#5d6d63');g.box(-4.4,.4,0,1.8,1.2,3,'#53635a');for(let i=0;i<10;i++)g.box(3.6-(i>>1)*1.35,.5,(i%2?.65:-.65),.55,1.25,.6,'#6b6a4a');return g.geo()}
function lst(){const g=new G(),col='#51616a',h=hull(g,{L:100,B:15.2,D:2.6,F:6.6,Fb:8.6,Fs:6.6,e:.18,p:2.6,r:.16,s:.7,rake:2.4,N:22,col,deck:'#4a565d',ports:[2.4]}),y=h.dk(0);house(g,-40,-26,11,y,2.8,{col});house(g,-38,-29,9,y+2.8,2.8,{win:1,lip:1,col});g.tube([-34,y+5,0],[-34,y+17,0],.3,PALE,5);for(let i=0;i<14;i++)g.box(-18+(i%7)*8.4,y,(i<7?-1:1)*3.2,5.4,2.1,2.4,i%3?'#5b6247':'#4d5a49');for(const x of[44,-46])g.mir(m=>gun(g,x,h.dk(x),m*3.6,m*1.2,.8));g.mir(m=>boat(g,-16,y+2,m*7.4,10,2.8,col));flags(g,-49,h.dk(-49));return g.geo()}
/* 1944年の航空機 */
const BL='#2c3f55',BM='#47607a',NW='#c9cdca';
function bars(g,x,y,z){star(g,x,y,z,1);g.mir(m=>{for(const d of[-1,1])g.box(x,y+.03,z*m+d*1.25,.52,.03,.9,'#ece9df')})}
function f6f(g,o={}){fus(g,[[-4.9,.14,.25],[-3.2,.5,.16],[-.9,.82,0],[1.4,.94,0],[2.8,.92,0],[3.8,.88,0],[4.3,.62,0]],BL,{cut:-.1,low:NW,cowl:'#26374a'});wing(g,.7,-.5,3.1,1.8,6.53,.62,BL,BM);wing(g,-4.1,.35,1.6,1,2.8,.03,BL,BM);g.ext([[-5,-.06],[-3.4,-.06],[-2.8,.06],[-5,.06]],.4,2.15,BL,{t:.75});g.box(-.3,.82,0,2.3,.8,.86,GLASS,{t:.7,tz:.6});bars(g,.6,.2,4.2);props(g,4.4,2)}
function sb2c(g,o={}){fus(g,[[-5.4,.16,.25],[-3.4,.5,.16],[-1,.78,0],[1.8,.86,0],[3.2,.86,0],[4.4,.84,0],[5.1,.6,0]],BL,{cut:-.1,low:NW,cowl:'#26374a'});wing(g,.8,-.5,3.3,1.8,7.58,.7,BL,BM);wing(g,-4.5,.35,1.9,1.2,3.3,.03,BL,BM);g.ext([[-5.6,-.06],[-3.6,-.06],[-2.9,.06],[-5.6,.06]],.4,2.7,BL,{t:.78});g.box(-.4,.76,0,5.4,.82,.92,GLASS,{t:.84,tz:.6});for(let i=0;i<5;i++)g.box(-2.6+i*1.1,.8,0,.07,.85,.96,BL,{tz:.6});bars(g,.7,.22,5.2);props(g,5.2,1.9);if(o.load)fus(g,[[-1.2,.14,-1.05,1],[-.5,.26,-1.05,1],[.9,.26,-1.05,1],[1.6,.04,-1.05,1]],'#5a5f55')}
function tbf(g,o={}){fus(g,[[-5.9,.2,.3],[-3.8,.62,.2],[-1.2,1,0],[2,1.08,0],[3.6,1,.05],[4.6,.92,.05],[5.2,.62,.05]],BL,{cut:-.1,low:NW,cowl:'#26374a'});wing(g,.9,-.2,3.7,1.9,8.25,.7,BL,BM);wing(g,-4.9,.5,2,1.3,3.3,.03,BL,BM);g.ext([[-6.1,-.07],[-4,-.07],[-3.2,.07],[-6.1,.07]],.55,2.9,BL,{t:.76});g.box(.2,1,0,5.6,.85,1,GLASS,{t:.84,tz:.6});for(let i=0;i<5;i++)g.box(-2+i*1.1,1.04,0,.07,.88,1.04,BL,{tz:.6});g.cyl(-3,.95,0,.62,.75,GLASS,{n:9,r2:.35});bars(g,.8,.42,5.6);props(g,5.3,2);if(o.load)fus(g,[[-2.2,.1,-1.35,1],[-1.6,.29,-1.35,1],[2.2,.29,-1.35,1],[2.8,.12,-1.35,1]],'#8f8a80')}
function judy(g){const u='#45563c',l='#a9ad9c';fus(g,[[-5,.1,.25],[-3.4,.36,.18],[-1,.58,.05],[1.8,.62,0],[3.4,.6,0],[4.6,.44,-.05]],u,{cut:-.25,low:l,cowl:'#3a4832'});wing(g,.6,-.35,2.7,1.2,5.75,.5,u,l);wing(g,-4.1,.28,1.4,.7,2.1,.02,u,l);g.ext([[-5.1,-.06],[-3.5,-.06],[-3,.06],[-5.1,.06]],.35,1.95,u,{t:.7});g.box(-.3,.58,0,4.4,.7,.78,GLASS,{t:.8,tz:.6});hino(g,.5,.2,4,.78,[-2.4,.1,.5]);props(g,4.7,1.5);fus(g,[[-1,.1,-.75,1],[-.4,.17,-.75,1],[.8,.17,-.75,1],[1.3,.03,-.75,1]],'#5f6568')}
function zeroB(g){const u='#3f5138',l='#a9ad9c';fus(g,[[-4.6,.08,.2],[-3.2,.3,.14],[-1,.52,.03],[1.2,.6,0],[2.4,.63,0],[3.3,.61,0],[3.9,.48,0]],u,{cut:-.25,low:l,cowl:'#1c1f22'});wing(g,.55,-.32,2.5,1.2,5.5,.45,u,l);wing(g,-3.9,.26,1.3,.65,2.2,.02,u,l);g.ext([[-4.6,-.05],[-3.3,-.05],[-2.9,.05],[-4.6,.05]],.3,1.75,u,{t:.7});g.box(-.5,.5,0,2.9,.68,.74,GLASS,{t:.7,tz:.55});hino(g,.45,.2,3.8,.78,[-2.3,.1,.45]);props(g,3.95,1.45);fus(g,[[-1,.1,-.85,1],[-.4,.19,-.85,1],[.8,.19,-.85,1],[1.3,.03,-.85,1]],'#4d5357')}
/* ==== ミッドウェー海戦で追加した艦と航空機 ==== */
function tbf42(g,o={}){fus(g,[[-5.9,.2,.3],[-3.8,.62,.2],[-1.2,1,0],[2,1.08,0],[3.6,1,.05],[4.6,.92,.05],[5.2,.62,.05]],NB,{cut:-.1,low:NL,cowl:'#46596a'});wing(g,.9,-.2,3.7,1.9,8.25,.7,NB,NB);wing(g,-4.9,.5,2,1.3,3.3,.03,NB,NB);g.ext([[-6.1,-.07],[-4,-.07],[-3.2,.07],[-6.1,.07]],.55,2.9,NB,{t:.76});g.box(.2,1,0,5.6,.85,1,GLASS,{t:.84,tz:.6});for(let i=0;i<5;i++)g.box(-2+i*1.1,1.04,0,.07,.88,1.04,NB,{tz:.6});g.cyl(-3,.95,0,.62,.75,GLASS,{n:9,r2:.35});star(g,.8,.42,5.6);props(g,5.3,2);if(o.load)fus(g,[[-2.2,.1,-1.35,1],[-1.6,.29,-1.35,1],[2.2,.29,-1.35,1],[2.8,.12,-1.35,1]],'#8f8a80')}
/* 4発・双発の陸上機：エンジンを翼に並べる */
function multi(g,o){const{S,u,l,w}=o;fus(g,S,u,{cut:-.2,low:l});wing(g,...w,u,l);wing(g,...o.t,u,l);for(const[x,y,z]of o.e)g.mir(m=>{const e=new G();fus(e,[[-1.9,.2,0],[-.4,.62,0],[1.2,.72,0],[1.9,.6,0]],u,{cowl:'#3a4038'});props(e,2,1.7);rot(g,q=>{Object.assign(q,{p:e.p,n:e.n,c:e.c,k:e.k})},x,y,z*m,0)});for(const f of o.fin)g.ext(f[0],f[1],f[2],u,{t:.62});o.x&&o.x(g)}
const OD='#585b41',ODL='#8d928c';
function b17(g){multi(g,{u:OD,l:ODL,S:[[-10.6,.3,.7],[-8,.75,.45],[-3,1.15,.1],[3,1.25,0],[7,1.15,-.05],[9.4,.75,-.15],[10.4,.35,-.2]],w:[2,-.35,5.4,2.2,15.8,1.5],t:[-8,.55,3,1.4,6.6,.1],e:[[4.7,-.1,4.6],[4,.35,8.8]],fin:[[[[-10.8,-.12],[-5.4,-.12],[-3,.12],[-10.8,.12]],1,5.4]],x:g=>{g.box(5.6,1,0,2.6,.9,1.6,GLASS,{t:.7});g.cyl(2.6,1.05,0,.7,.7,GLASS,{n:10});fus(g,[[9.6,.7,-.18],[10.9,.3,-.24]],GLASS);star(g,1,.62,8.6)}})}
function b26(g){multi(g,{u:OD,l:ODL,S:[[-8.6,.2,.4],[-6,.7,.25],[-2,1.05,.05],[3,1.1,0],[6.4,.95,0],[8.2,.4,-.05]],w:[1.2,.6,3.6,1.6,9.9,.1],t:[-7,.55,2.2,1.2,4.6,.5],e:[[3,.1,3.3]],fin:[[[[-8.8,-.1],[-5.6,-.1],[-4.2,.1],[-8.8,.1]],.7,3.9]],x:g=>{g.box(4.4,.85,0,2.4,.75,1.4,GLASS,{t:.7});star(g,.9,.86,6.4);g.tube([-2,-1.25,0],[3.4,-1.25,0],.27,'#3a4146',8)}})}
/* 軽巡 長良：3本煙突、単装砲7門 */
function nagara(){const g=new G(),L=162.2,B=14.2,col='#525d64',h=hull(g,{L,B,D:4.8,F:4.6,Fb:7.4,Fs:4,step:[L*.19,2.2],e:.5,p:1.8,r:.24,s:.2,rake:7,col,deck:'#6b5446',N:30,ports:[2]}),dk=h.dk,y=dk(0);const T=(x,yy,d,z=0)=>turret(g,x,yy+.4,d,1,{l:4.4,w:3.8,h:2.2,bl:6,br:.16,bb:.4,small:1,col,z});T(66,dk(66),1);T(56,dk(56)+2.2,1);house(g,51,58,6,dk(54),2.2,{col});T(20,y+2.4,1,4.6);T(20,y+2.4,1,-4.6);T(-34,y+2.4,-1);T(-54,y+2.4,-1);T(-66,dk(-66),-1);
  house(g,-58,46,6.4,y,2.4,{col});let q=dk(42);for(const[l,w,hh]of[[11,8.4,2.6],[10,7.6,2.5],[8.6,7,2.4],[6.4,5.4,2.1]])q=house(g,40-l*.45,40+l*.5,w,q,hh,{round:1,win:1,lip:1,col});g.cyl(40,q,0,1.6,1.8,col,{n:10});g.tube([34,y+4,0],[31,y+31,0],.42,LITE,6,.16);g.mir(m=>g.tube([29,y+4,m*2.6],[32,y+22,m*.3],.3,LITE,5));g.box(32,y+22,0,2.4,2,3,col);for(const x of[21,10,-1])funnel(g,x,y+2.2,1.75,12.4,{sx:1.25,s:-.8,col});
  g.tube([-26,y+4,0],[-29,y+24,0],.36,LITE,6,.15);g.line([31,y+30,0],[-29,y+24,0]);g.line([-29,y+24,0],[-77,dk(-77)+2,0]);g.line([31,y+28,0],[74,dk(74)+1.5,0]);catapult(g,-42,y+2.4,0,Math.PI+.2,1);g.mir(m=>{for(const x of[30,-14])g.box(x,y+.2,m*5.4,7.4,1.3,2.2,STEEL);boat(g,8,y+2.6,m*4.6,8,2.1);boat(g,-10,y+2.6,m*4.6,8,2.1)});flags(g,-L*.485,dk(-L*.485),'jp');return g.geo()}
/* 被弾後の飛龍：前部飛行甲板が崩れ、昇降機が艦橋の前に突き立つ */
function wreck(o,x0,x1){const g=carrier({...o,pk:0,raw:1}),H=o.H,keep=new G(),b=o.dL*.5;for(let i=0;i<g.p.length;i+=9){const m=(g.p[i]+g.p[i+3]+g.p[i+6])/3,y=Math.min(g.p[i+1],g.p[i+4],g.p[i+7]),zz=Math.max(Math.abs(g.p[i+2]),Math.abs(g.p[i+5]),Math.abs(g.p[i+8]));const lo=Math.min(g.p[i],g.p[i+3],g.p[i+6]),hi=Math.max(g.p[i],g.p[i+3],g.p[i+6]);if(y>H-1.4&&m>x0-4&&m<x1+4)continue;if(y>H-1.4&&hi>x0&&lo<x1)continue;for(let k=0;k<9;k++){keep.p.push(g.p[i+k]);keep.n.push(g.n[i+k]);keep.c.push(g.c[i+k])}for(let k=0;k<3;k++)keep.k.push(g.k[i/3+k])}
  for(let i=0;i<g.l.length;i+=6){if(g.l[i+1]>H-2&&g.l[i]>x0-30)continue;keep.l.push(...g.l.slice(i,i+6));keep.lc.push(...g.lc.slice(i,i+6))}const W=o.dW;let q=9;const r=()=>(q=(q*16807)%2147483647)/2147483647,BK=['#17130f','#241c16','#30251c','#3b3029'];
  // 失われた甲板を張り直す（無事な後部）と焼けた格納庫
  const a=-o.dL/2-2;keep.ext([[x0,-W*.5],[x0,W*.5],[a+o.dL*.08,W*.5],[a,W*.38],[a,-W*.38],[a+o.dL*.08,-W*.5]],H-.7,H+.01,'#5d686e',{k:1,top:'#8f7a56',under:'#4a5256'});for(let i=0;i<Math.floor((x0-a)/11);i++)keep.box(a+10+i*11,H+.01,0,6.4,.05,.55,'#d8d2c2');
  keep.box((x0+x1)/2,H-8.6,0,x1-x0,2.4,W*.7,'#1b1612',{top:'#0f0c0a'});for(let i=0;i<150;i++){const x=x0+r()*(x1-x0),z=(r()-.5)*W*.92;keep.box(x,H-6.4+r()*3.4*(Math.abs(z)/W+.35),z,1.5+r()*6,.25+r()*1.3,.7+r()*4,BK[i%4],{r:r()*3})}for(let i=0;i<46;i++){const x=x0+r()*(x1-x0),m=i%2?1:-1;keep.tube([x,H-7,m*W*.4],[x+(r()-.5)*5,H-1.5+r()*2.8,m*W*(.34+r()*.2)],.18+r()*.16,BK[1+i%3],4)}for(let i=0;i<26;i++){const z=(i/25-.5)*W*.96;keep.box(x0+r()*2.4,H-.9-r()*.7,z,3+r()*4,.5,1.4,i%3?'#5a4a35':BK[2],{r:(r()-.5)*.6})}
  const E=[[12.4,-6.6],[12.4,6.6]],sx=x0+3;for(let i=0;i<8;i++){const z0=-6.4+i*1.6;keep.quad([sx+4,H-3,z0],[sx+1.2,H+9.4,z0],[sx+1.2,H+9.4,z0+1.6],[sx+4,H-3,z0+1.6],i%2?'#51432f':'#463a29');keep.quad([sx+4.4,H-3,z0+1.6],[sx+1.6,H+9.4,z0+1.6],[sx+1.6,H+9.4,z0],[sx+4.4,H-3,z0],i%2?'#2f2820':'#3a3126')}
  return keep.geo()}
const mik=raw=>jpca({L:200.6,B:20.2,T:[[70,0,1],[59,1,1],[48,0,-1],[-51,1,-1],[-62,0,-1]],bx:30,lv:4,fun:[12,-7],raw});
/* 艦首を失った最上 */
const mogBow=()=>splitGeo(mik(1),82,20.2,7,6.3)[0];
const pk0=k=>()=>carrier({...JP[k],pk:0}),pk4=k=>()=>carrier({...JP[k],pk:3});
const air=(f,o)=>{const g=new G();f(g,o);return g.geo().g};
const two2=i=>(two2.c||(two2.c=splitGeo(jpca({L:203.8,B:20.7,T:[[71,0,1],[60,1,1],[49,0,-1],[-52,1,-1],[-63,0,-1]],bx:31,lv:6,bw:1.32,fun:[11,-9],raw:1}),46,20.7,8,6.3)))[i];const C2={},two=(k,f)=>i=>(C2[k]||(C2[k]=f()))[i];const sims2=two('s',()=>splitGeo(destroyer({one:1,raw:1,L:106,col:SEA}),8,10.9,5,3.6));
return{G,rot,geo:{nagara,i168:()=>submarine(104,0),hiryuD:()=>wreck(JP.hiryu,46,97),mikuma:()=>mik(),mogB:mogBow,akagi0:pk0('akagi'),kaga0:pk0('kaga'),soryu0:pk0('soryu'),hiryu0:pk0('hiryu'),akagi3:pk4('akagi'),kaga3:pk4('kaga'),soryu3:pk4('soryu'),hiryu3:pk4('hiryu'),york0:()=>yorktown({n:0}).geo(),yamato,nagato,kongo,fuso,ise,atago,tone,mogami,essex,cvl,cve,wv44,tn44,ptboat,lcvp,lst,zuiho44:()=>shoho({camo:1,col:'#5c6a58'}).geo(),zuikaku44:()=>carrier({...JP.shokaku,camo:1,dc:'#5f6d47',pk:0}),fletcher:()=>destroyer({flush:1,L:114.7,B:12,col:NAVY}),de:()=>destroyer({flush:1,one:1,de:1,L:93.3,B:11.2,col:NAVY}),usca:()=>neworleans(),mayaA:()=>two2(0),mayaB:()=>two2(1),jpcargo,jpmine,lexington:()=>lexington().geo(),yorktown:()=>yorktown().geo(),shoho:()=>shoho().geo(),myoko,aoba,australia,simsA:()=>sims2(0),simsB:()=>sims2(1),ddus:()=>destroyer({one:1,col:SEA}),ddus2:()=>destroyer({col:SEA}),nevada:()=>battleship(nevada),oklahoma:()=>battleship(oklahoma),pennsylvania:()=>battleship({...arizona,awn:0}),arizonaMain:()=>battleship({...arizona,split:1},'main'),arizonaFore:()=>battleship({...arizona,split:1},'fore'),tennessee:()=>battleship(tennessee),colorado:()=>battleship(colorado),
  brooklyn,neworleans,omaha,destroyer:()=>destroyer(),destroyer1:()=>destroyer({one:1}),shawAft:()=>destroyer({},'aft'),shawBow:()=>destroyer({},'bow'),jpdd:()=>destroyer({jp:1,L:118,B:10.8,col:'#67727a'}),fourstack,utah,vestal,tender,curtiss,cargo,neosho,solace,oglala,submarine:()=>submarine(),midget,floatdock,...Object.fromEntries(Object.entries(JP).map(([k,o])=>[k,()=>carrier(o)]))},
  air:{tbf42:()=>air(tbf42,{load:1}),tbf42N:()=>air(tbf42),b17:()=>air(b17),b26:()=>air(b26),kateT:()=>air(kate,{load:'torp'}),kateB:()=>air(kate,{load:'bomb'}),kateN:()=>air(kate),val:()=>air(val),valN:()=>air(val,{clean:1}),zero:()=>air(zero),pby:()=>air(pby),sbd:()=>air(sbd,{load:1}),sbdN:()=>air(sbd),tbd:()=>air(tbd,{load:1}),tbdN:()=>air(tbd),f4f:()=>air(f4f),betty:()=>air(betty),f6f:()=>air(f6f),sb2c:()=>air(sb2c,{load:1}),sb2cN:()=>air(sb2c),tbf:()=>air(tbf,{load:1}),tbfN:()=>air(tbf),judy:()=>air(judy),zeroB:()=>air(zeroB)}}
})();
