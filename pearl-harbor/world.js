'use strict';
/* 地形・海面・空・エフェクト。座標は 1=1m、x=東、-z=北、y=高さ。M(東,北,高さ) で地図座標から変換 */
const M=(x,y,h=0)=>new THREE.Vector3(x,h,-y);
const UV=(u,v)=>[.742*u-.670*v,.670*u+.742*v];           // フォード島の長軸(u=北東)と直交軸(v=北西)
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const U={uT:{value:0},uW:{value:0},sunV:{value:new THREE.Vector3()},sunW:{value:new THREE.Vector3(.80,.40,.45).normalize()},fogC:{value:new THREE.Color('#b9cdd2')},fogD:{value:.00005},uSea:{value:0},uDrift:{value:0},exp:{value:1}};
const World={};
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}
`;
const loadImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
const pixels=im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data,o=new Float32Array(c.width*c.height);for(let i=0;i<o.length;i++)o[i]=d[i*4];return{d:o,n:c.width}};
World.init=async(renderer,progress)=>{
  const I={};const ks=['islandH','islandS','islandC','coreC','farC','coreS','farS'];for(const k of ks){I[k]=await loadImg(A[k]);progress()}
  const tex=(im,srgb)=>{const t=new THREE.Texture(im);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(!srgb){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter}t.needsUpdate=true;return t};
  const T={};for(const k of ks)if(k!=='islandH')T[k]=tex(I[k],k.endsWith('C'));
  const W={core:[-2048,1648,4096],far:[-5120,4520,10240],isl:[-41000,45000,76800]};
  const pc=pixels(I.coreS),pf=pixels(I.farS),pi=pixels(I.islandS),ph=pixels(I.islandH);
  {const s=ph.d.slice(),n=ph.n;for(let k=0;k<2;k++){const q=s.slice();for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;s[i]=(q[i]*4+q[i-1]*2+q[i+1]*2+q[i-n]*2+q[i+n]*2+q[i-n-1]+q[i-n+1]+q[i+n-1]+q[i+n+1])/16}}ph.d=s}
  const samp=(p,w,x,y)=>{const u=clamp((x-w[0])/w[2]*p.n-.5,0,p.n-1.001),v=clamp((w[1]-y)/w[2]*p.n-.5,0,p.n-1.001),i=u|0,j=v|0,f=u-i,g=v-j,o=j*p.n+i;return mix(mix(p.d[o],p.d[o+1],f),mix(p.d[o+p.n],p.d[o+p.n+1],f),g)};
  const inW=(w,x,y,m=0)=>x>w[0]+m&&x<w[0]+w[2]-m&&y<w[1]-m&&y>w[1]-w[2]+m;
  const sdf=World.sdf=(x,y)=>inW(W.core,x,y,6)?samp(pc,W.core,x,y)-127.5:inW(W.far,x,y,20)?(samp(pf,W.far,x,y)-127.5)*2:(samp(pi,W.isl,x,y)-127.5)*12;
  const isQuay=(x,y)=>(x>-300&&x<1290&&y<-985&&y>-1520)||(x>1330&&x<1790&&y<-740&&y>-960);
  const ground=World.ground=(x,y)=>{const s=sdf(x,y),b=samp(ph,W.isl,x,y)/255*1300;if(isQuay(x,y))return 3.2;return (s>0?Math.min(3.2,s*.13)+clamp(s*.02-.4,0,6):Math.max(-6,s*.13))+(s>0?b*Math.min(1,s/200):0)};
  // ---------- 地表 ----------
  const grp=World.harbor=new THREE.Group(),land=World.land=new THREE.Group();
  const DK=[A.geo.DD1,A.geo.DD2].map(r=>{const a=r[0],b=r[1],d=r[3];const L=Math.hypot(b[0]-a[0],b[1]-a[1]),w=Math.hypot(d[0]-a[0],d[1]-a[1]);return{c:[(a[0]+r[2][0])/2,(a[1]+r[2][1])/2],d:[(b[0]-a[0])/L,(b[1]-a[1])/L],L,w}});
  const dockU={value:DK.map(k=>new THREE.Vector4(k.c[0],k.c[1],k.L/2,k.w/2))},dirU={value:new THREE.Vector2(...DK[0].d)};
  function landMat(map,S,scale,win,cut,rep){const m=new THREE.MeshStandardMaterial({map,roughness:1,metalness:0,envMapIntensity:.55});m.alphaToCoverage=true;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{sd:{value:S},scl:{value:scale},win:{value:new THREE.Vector3(...win)},cut:{value:new THREE.Vector4(...cut)},dock:dockU,dkd:dirU});
      s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=position;');
      s.fragmentShader='varying vec3 vWp;uniform sampler2D sd;uniform float scl;uniform vec3 win;uniform vec4 cut,dock[2];uniform vec2 dkd;\n'+NOISE+s.fragmentShader.replace('#include <map_fragment>',`vec2 mp=vec2(vWp.x,-vWp.z);if(mp.x>cut.x&&mp.x<cut.y&&mp.y>cut.z&&mp.y<cut.w)discard;
        for(int i=0;i<2;i++){vec2 q=mp-dock[i].xy;if(abs(dot(q,dkd))<dock[i].z&&abs(dot(q,vec2(-dkd.y,dkd.x)))<dock[i].w)discard;}
        vec2 uvw=vec2((mp.x-win.x)/win.z,1.-(win.y-mp.y)/win.z);float s0=(texture2D(sd,uvw).r*255.-127.5)*scl;float cov=clamp(s0/max(fwidth(s0),.001)+.5,0.,1.);if(cov<.02)discard;
        vec4 tc=texture2D(map,uvw);float dst=length(vViewPosition);float nz=mix(fbm(mp*.35)*.5+vn(mp*1.7)*.22+.14,.5,smoothstep(150.,1800.,dst));float n2=fbm(mp*.012);
        tc.rgb*=(.55+.9*nz)*(.82+.36*n2);diffuseColor=vec4(tc.rgb,cov);`)};m.customProgramCacheKey=()=>'land';return m}
  function gridMesh(w,n,mat,yf){const g=new THREE.PlaneGeometry(w[2],w[2],n,n),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=w[0]+w[2]/2+p.getX(i),y=w[1]-w[2]/2+p.getY(i);p.setXYZ(i,x,yf(x,y),-y)}g.computeVertexNormals();g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;return m}
  const none=[1,-1,1,-1];
  const core=gridMesh(W.core,250,landMat(T.coreC,T.coreS,1,W.core,none),ground);
  const far=gridMesh(W.far,200,landMat(T.farC,T.farS,2,W.far,[-2042,2042,-2442,1642]),ground);
  const isl=gridMesh(W.isl,330,landMat(T.islandC,T.islandS,12,W.isl,[-5060,5060,-5660,4460]),(x,y)=>{const s=sdf(x,y);return s>0?ground(x,y):Math.max(-40,s*.1)});
  land.add(core,far,isl);
  // ---------- 岸壁・乾ドック ----------
  const g=new Models.G(),CON='#a39f92',CON2='#8a877c';
  const wall=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/12));for(let i=0;i<n;i++){const p=[mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)],q=[mix(a[0],b[0],(i+1)/n),mix(a[1],b[1],(i+1)/n)],m=[(p[0]+q[0])/2,(p[1]+q[1])/2],nx=(b[1]-a[1])/L,ny=-(b[0]-a[0])/L,s1=sdf(m[0]+nx*7,m[1]+ny*7),s2=sdf(m[0]-nx*7,m[1]-ny*7);if(s1*s2>0)continue;const o=s1<0?1:-1,P=(k,d,h)=>[k[0]+nx*o*d,h,-(k[1]+ny*o*d)];
      g.quad(P(p,1,-5),P(q,1,-5),P(q,1,3.6),P(p,1,3.6),CON2);g.quad(P(q,1,-5),P(p,1,-5),P(p,1,3.6),P(q,1,3.6),CON2);g.quad(P(p,1,3.6),P(q,1,3.6),P(q,-3,3.6),P(p,-3,3.6),CON);g.quad(P(q,1,3.6),P(p,1,3.6),P(p,-3,3.6),P(q,-3,3.6),CON);if(i%2)g.box(p[0]-nx*o*.6,3.6,-(p[1]-ny*o*.6),.8,.8,.8,'#2c2f31')}};
  const Y=A.geo.YARD;for(let i=3;i<19;i++)wall(Y[i],Y[i+1]);for(const r of[...A.geo.SL,...A.geo.SUB,A.geo.YFD])for(let i=0;i<4;i++)wall(r[i],r[(i+1)%4]);
  for(const k of DK){const d=k.d,n=[-d[1],d[0]],P=(a,b,h)=>[k.c[0]+d[0]*a+n[0]*b,h,-(k.c[1]+d[1]*a+n[1]*b)],h2=k.L/2,w=k.w/2,bt=-12.5;const Q=(a,b,c,e,col)=>{g.quad(a,b,c,e,col);g.quad(e,c,b,a,col)};
    Q(P(-h2,-w+7,bt),P(h2,-w+7,bt),P(h2,w-7,bt),P(-h2,w-7,bt),'#8f8b7e');const st=[[0,3.2],[0,0],[2.4,0],[2.4,-4],[4.8,-4],[4.8,-8],[7,-8],[7,bt]];for(const s of[-1,1])for(let i=0;i<st.length-1;i++)Q(P(-h2,s*(w-st[i][0]),st[i][1]),P(h2,s*(w-st[i][0]),st[i][1]),P(h2,s*(w-st[i+1][0]),st[i+1][1]),P(-h2,s*(w-st[i+1][0]),st[i+1][1]),i%2?'#a5a193':'#8a867a');
    Q(P(h2,-w,3.2),P(h2,w,3.2),P(h2,w,bt),P(h2,-w,bt),CON2);const c=P(-h2+3,0,-13);g.box(c[0],c[1],c[2],6,17,k.w,'#6d5a4c',{r:Math.atan2(d[1],d[0])});for(let i=-2;i<=2;i++)Q(P(-h2+8,i*3-1,bt+.1),P(h2-6,i*3-1,bt+.1),P(h2-6,i*3+1,bt+.1),P(-h2+8,i*3+1,bt+.1),'#7a7568')}
  // 繋留用コンクリート・キー（F-3〜F-8、西側F-10〜F-13）
  const QY='#e4e0d2',ang=Math.atan2(.670,.742);for(const[u,v]of[[-100,-576],[140,-578],[381,-574],[612,-574],[842,-574],[1090,-566],[-60,541],[172,541],[400,543],[610,543]])for(const k of[-38,38]){const p=UV(u+k,v);g.box(p[0],-3,-p[1],14,8.2,9,QY,{r:ang});g.box(p[0],5.2,-p[1],1,1.2,1,'#33383a',{r:ang});const q=UV(u+k,v+(v<0?1:-1)*30);const e=UV(u+k,v+(v<0?1:-1)*62);g.box((q[0]+p[0])/2,2.6,-(q[1]+p[1])/2,1.6,.5,46,'#a08d6e',{r:ang});}
  // 工廠のハンマーヘッド・クレーン
  {const cx=492,cz=1084,cl2='#4c545a';for(const a of[-6,6])for(const b of[-6,6])g.tube([cx+a,3,cz+b],[cx+a*.55,50,cz+b*.55],.7,cl2,5);for(let i=0;i<7;i++){const y=3+i*6.7,s=6-i*.39,t=6-(i+1)*.39;for(const k of[[1,1],[1,-1],[-1,-1],[-1,1]]){const l=[k[1],-k[0]];g.tube([cx+k[0]*s,y,cz+k[1]*s],[cx+l[0]*t,y+6.7,cz+l[1]*t],.28,cl2,3);g.tube([cx+k[0]*t,y+6.7,cz+k[1]*t],[cx+l[0]*t,y+6.7,cz+l[1]*t],.28,cl2,3)}}
    g.box(cx,50,cz,9,3,9,cl2);const r=.5,co=Math.cos(r),si=Math.sin(r);for(const b of[-2.6,2.6])for(const h of[54,59]){g.tube([cx-34*co-b*si,h,cz+34*si-b*co],[cx+58*co-b*si,h-(h>55?1.5:0),cz-58*si-b*co],.45,cl2,4)}for(let i=0;i<23;i++)for(const b of[-2.6,2.6]){const x0=-34+i*4,x1=x0+4;g.tube([cx+x0*co-b*si,54,cz-x0*si-b*co],[cx+x1*co-b*si,58.6,cz-x1*si-b*co],.2,cl2,3)}g.box(cx-29*co,55,cz+29*si,9,6,7,'#6a5f52',{r});g.line([cx+44*co,54,cz-44*si],[cx+44*co,20,cz-44*si])}
  const gg=g.geo(),sm=World.stdMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});const qm=new THREE.Mesh(gg.g,sm);qm.castShadow=qm.receiveShadow=true;grp.add(qm);
  // ---------- 建物・タンク・樹木 ----------
  const inst=(geo,list,col,mat)=>{const m=new THREE.InstancedMesh(geo,mat||new THREE.MeshStandardMaterial({roughness:.92}),list.length);const o=new THREE.Object3D(),c=new THREE.Color();list.forEach((b,i)=>{o.position.set(b[0],b[6]||0,-b[1]);o.rotation.set(0,b[5]||0,0);o.scale.set(b[2],b[4],b[3]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(col(b,i)))});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;grp.add(m);return m};
  const box=new THREE.BoxGeometry(1,1,1).translate(0,.5,0);
  const roof=(()=>{const v=[-.52,0,-.53,.52,0,-.53,.52,0,.53,-.52,0,.53,-.52,1,0,.52,1,0],i=[3,2,5,3,5,4,1,0,4,1,4,5,0,3,4,2,1,5];const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(v,3));q.setIndex(i);const n=q.toNonIndexed();n.computeVertexNormals();return n})();
  const B=A.bld.map(b=>{const long=b[3]>b[2];return{x:b[0],y:b[1],w:long?b[3]:b[2],l:long?b[2]:b[3],h:b[4],r:b[5]+(long?Math.PI/2:0),t:b[6],z:ground(b[0],b[1])}}).filter(b=>sdf(b.x,b.y)>4);
  const pick=(a,i)=>a[(i*7919)%a.length];const wc={hangar:['#b9b7a8','#c5c1ae'],shop:['#a7a496','#b7a98f','#9c8f80','#c1bba8'],house:['#d9d3c0','#cfc7ae','#c9cdb8'],barrack:['#d6cfb8','#c8c2ad'],hospital:['#d8d2bf'],shed:['#8f8d84'],mill:['#a98f77'],tower:['#d9d4c4'],stack:['#c4bca8'],escape:['#dcd8c9']},rc={hangar:['#7f8a88','#73807c'],shop:['#6f6c66','#7b6a5c','#5e6b66','#85807a'],house:['#7a4a3a','#4f6353','#6c6a62','#86543f'],barrack:['#6d7a6a','#7d5243'],hospital:['#8a5140'],shed:['#5d6466'],mill:['#7a5a48']};
  inst(box,B.map(b=>[b.x,b.y,b.w,b.l,b.h+3,b.r,b.z-3,b.t]),(b,i)=>pick(wc[b[7]],i));
  const R2=B.filter(b=>rc[b.t]);inst(roof,R2.map(b=>[b.x,b.y,b.w,b.l,b.t==='hangar'?6:b.l*.24,b.r,b.z+b.h,b.t]),(b,i)=>pick(rc[b[7]],i));
  inst(new THREE.CylinderGeometry(1,1,1,22).translate(0,.5,0),A.tanks.filter(t=>sdf(t[0],t[1])>10).map(t=>[t[0],t[1],t[2],t[2],t[3]+3,0,ground(t[0],t[1])-3]),(b,i)=>pick(['#cfcbbb','#c3c4b4','#8c9a7a'],i));
  inst(new THREE.IcosahedronGeometry(1,Math.min(innerWidth,innerHeight)<560?0:1),A.trees.map((t,i)=>[t[0],t[1],6*t[2],5.6*t[2],4.8*t[2],i,ground(t[0],t[1])+3.6]),(b,i)=>pick(['#2f4327','#394d2b','#2b3c24','#465630'],i));
  // 駐機中のPBY飛行艇（フォード島南端のエプロン）
  const pb=[];for(let i=0;i<20;i++){const[u,v]=[[-1130,-60],[-1080,-110],[-1030,-160],[-960,-205],[-880,-245]][i%5];const p=UV(u+((i/5)|0)*52,v-((i/5)|0)*24+60);pb.push([p[0],p[1],1.3,1.3,1.3,ang+1.9+(i%3)*.1,6.6])}inst(Models.air.pby(),pb,()=>'#ffffff',sm);
  // ---------- 海面 ----------
  const wm=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.16,metalness:0,envMapIntensity:1.0});wm.polygonOffset=true;wm.polygonOffsetFactor=1;wm.polygonOffsetUnits=2;
  wm.onBeforeCompile=s=>{Object.assign(s.uniforms,{uW:U.uW,uSea:U.uSea,uDrift:U.uDrift,sC:{value:T.coreS},sF:{value:T.farS},sI:{value:T.islandS}});s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader='varying vec3 vWp;uniform float uW,uSea,uDrift;uniform sampler2D sC,sF,sI;\n'+NOISE+`vec2 wg(vec2 p,float t,float d){vec2 g=vec2(0);float a=.055,f=.021;vec2 w=vec2(-.8,-.6);for(int i=0;i<6;i++){float L=6.2832/f;float fade=1.-smoothstep(L*18.,L*75.,d);vec2 q=p*f+w*t*sqrt(f)*2.2+float(i)*13.7;float e=.08;float n=vn(q);g+=vec2(vn(q+vec2(e,0))-n,vn(q+vec2(0,e))-n)/e*a*fade;f*=2.35;a*=.92;w=vec2(w.x*.76-w.y*.65,w.x*.65+w.y*.76);}return g;}\n`+s.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 mp=vec2(vWp.x,-vWp.z);if(uSea>.5)mp.x+=uDrift;float dst=length(vViewPosition);float sd=-1500.;float isl=-1500.;
      if(uSea<.5){vec2 c=vec2((mp.x+2048.)/4096.,1.-(1648.-mp.y)/4096.),f=vec2((mp.x+5120.)/10240.,1.-(4520.-mp.y)/10240.),i=vec2((mp.x+41000.)/76800.,1.-(45000.-mp.y)/76800.);
        if(all(greaterThan(i,vec2(.002)))&&all(lessThan(i,vec2(.998)))){isl=(texture2D(sI,i).r*255.-127.5)*12.;sd=isl;}
        if(all(greaterThan(f,vec2(.004)))&&all(lessThan(f,vec2(.996))))sd=(texture2D(sF,f).r*255.-127.5)*2.;
        if(all(greaterThan(c,vec2(.003)))&&all(lessThan(c,vec2(.997)))){float q=texture2D(sC,c).r*255.-127.5;sd=q;if(q>7.)discard;}}
      float inh=(uSea<.5&&abs(mp.x)<5200.&&mp.y>-4700.&&mp.y<4600.)?1.:0.;inh*=smoothstep(-4900.,-4000.,mp.y);
      float n0=fbm(mp*.0035+uW*.004),n1=fbm(mp*.018);
      vec3 deep=mix(vec3(.010,.060,.115),vec3(.020,.085,.088),inh),shal=mix(vec3(.055,.30,.30),vec3(.085,.17,.125),inh);
      float k=mix(smoothstep(-900.,-60.,sd+(n0-.5)*700.),smoothstep(-95.,2.,sd+(n1-.5)*55.),inh)*(1.-uSea);
      vec3 wc=mix(deep,shal,k*k)*(.75+.5*n0);
      float foam=smoothstep(-9.,-1.,sd+vn(mp*.25+uW*.3)*5.)*mix(.75,.16,inh)*step(sd,3.);
      if(uSea>.5){vec2 fq=vec2(mp.x*.8-mp.y*.6,mp.x*.6+mp.y*.8);float gust=smoothstep(.42,.72,fbm(mp*.004+uW*.01));float cap=smoothstep(.66,.80,vn(fq*vec2(.055,.16)+uW*vec2(.35,.1))*.6+vn(fq*vec2(.21,.55)+uW*.3)*.4)*(.25+.75*vn(fq*1.1))*(.3+.7*gust);foam=cap*.62*(1.-smoothstep(900.,4200.,dst));}
      diffuseColor.rgb=mix(wc,vec3(.62,.68,.68),clamp(foam,0.,1.));`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.24,.46,smoothstep(200.,6000.,dst))+foam*.5;')
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=.30;')
    .replace('#include <normal_fragment_maps>','{vec2 gw=wg(mp,uW,dst)*mix(1.,2.2,uSea);normal=normalize((viewMatrix*vec4(normalize(vec3(-gw.x,1.,gw.y)),0.)).xyz);}')};
  const wg=new THREE.PlaneGeometry(400000,400000).rotateX(-Math.PI/2);const water=World.water=new THREE.Mesh(wg,wm);water.receiveShadow=true;water.renderOrder=-1;
  // ---------- 空 ----------
  const skyF=`uniform vec3 sunW,fogC;varying vec3 vD;${NOISE}void main(){vec3 d=normalize(vD);float h=max(d.y,0.),s=max(dot(d,sunW),0.);vec3 c=mix(fogC,vec3(.17,.36,.60),pow(smoothstep(0.,.62,h),.55));c=mix(c,vec3(.085,.20,.40),smoothstep(.35,1.,h));c+=vec3(1.,.72,.42)*(pow(s,7.)*.20+pow(s,60.)*.35)+vec3(1.,.9,.7)*pow(s,1800.)*14.;
    if(d.y>.012){vec2 q=d.xz/(d.y+.09)*1.5;float n=fbm(q*1.6+3.)*.65+fbm(q*4.7)*.35;float cl=smoothstep(.50,.74,n)*smoothstep(.012,.12,d.y)*.62;c=mix(c,vec3(.93,.90,.86)*(.86+.35*pow(s,4.)),cl);}
    if(d.y<0.)c=mix(fogC,vec3(.06,.13,.15),smoothstep(0.,-.12,d.y));gl_FragColor=vec4(c,1.);}`;
  const sky=World.sky=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),new THREE.ShaderMaterial({uniforms:{sunW:U.sunW,fogC:U.fogC},vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:skyF,side:THREE.BackSide,depthWrite:false}));sky.frustumCulled=false;sky.renderOrder=-10;
  {const es=new THREE.Scene(),m=new THREE.Mesh(sky.geometry,new THREE.ShaderMaterial({uniforms:sky.material.uniforms,vertexShader:'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyF.replace('*14.','*2.'),side:THREE.BackSide}));m.scale.setScalar(50);es.add(m);const pm=new THREE.PMREMGenerator(renderer);World.env=pm.fromScene(es,0,.1,100).texture}
  World.img=I;
};
/* ---------- エフェクト：T だけで決まるGPUパーティクル（巻き戻し可能） ---------- */
const FX={list:[],mats:0};
(()=>{
  const N=256,cv=new Uint8Array(N*N*4);let seed=5;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;const lat=[];for(let o=0;o<5;o++){const s=4<<o,a=new Float32Array(s*s);for(let i=0;i<a.length;i++)a[i]=R();lat.push([s,a])}
  const ns=(x,y)=>{let v=0,am=.5;for(const[s,a]of lat){const u=x*s,w=y*s,i=Math.floor(u),j=Math.floor(w);let f=u-i,g=w-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const q=(p,r)=>a[((r%s+s)%s)*s+((p%s+s)%s)];v+=am*mix(mix(q(i,j),q(i+1,j),f),mix(q(i,j+1),q(i+1,j+1),f),g);am*=.55}return v};
  const H=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=128,cx=(x%q)/q*2-1,cy=(y%q)/q*2-1,ox=(x/q|0),oy=(y/q|0),r=Math.hypot(cx,cy),n=ns(x/N*1.0+ox*.37,y/N+oy*.61);H[y*N+x]=clamp((1-r*r*1.12)*1.15+(n-.52)*1.9*(1-r*.3)-.12*r)*(r<.97?1:0)}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,q=128,cx=(x%q)/q*2-1,cy=(y%q)/q*2-1,h=H[i],a=H[y*N+Math.min(N-1,x+2)]-H[y*N+Math.max(0,x-2)],b=H[Math.min(N-1,y+2)*N+x]-H[Math.max(0,y-2)*N+x];cv[i*4]=clamp(.5+cx*.33-a*1.2)*255;cv[i*4+1]=clamp(.5+cy*.33-b*1.2)*255;cv[i*4+2]=clamp(h*.8+.1)*255;cv[i*4+3]=clamp((h-.06)*1.5)*255}
  const tex=new THREE.DataTexture(cv,N,N,THREE.RGBAFormat);tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  const MAX=420,base=new THREE.PlaneGeometry(1,1),rn=new Float32Array(MAX*4),id=new Float32Array(MAX);for(let i=0;i<MAX;i++){for(let k=0;k<4;k++)rn[i*4+k]=R();id[i]=i}
  const aR=new THREE.InstancedBufferAttribute(rn,4),aI=new THREE.InstancedBufferAttribute(id,1);
  const vs=`attribute vec4 aR;attribute float aI;uniform float uT,t0,t1,life,rise,s0,s1,cnt,spread,dur,grow,uW;uniform int mode;uniform vec3 area,wind,pth[8];uniform vec2 ptt;uniform vec3 dirv;varying vec2 vU;varying float vA,vH;varying vec3 vV;varying vec4 vRot;varying float vD;
  float hs(float n){return fract(sin(n)*43758.5453);}
  void main(){float ph=aI/cnt,birth,a,k=0.;vec4 r=aR;
    if(mode==0||mode==6){k=floor((uT-t0)/life-ph);birth=t0+(k+ph)*life;r=fract(aR+k*vec4(.618,.382,.731,.137));}
    else if(mode==3)birth=mix(t0,t1,ph);else if(mode==5)birth=uT;else birth=t0+r.w*dur;
    a=mode==5?.5:(uT-birth)/life;bool dead=a<0.||a>1.||birth<t0-1e-3||birth>t1+dur+1e-3;if(mode==5)dead=false;if(aI>=cnt)dead=true;
    float pk=clamp((birth-ptt.x)/max(ptt.y-ptt.x,.001),0.,1.)*7.;int i0=int(floor(min(pk,6.999)));vec3 o=mix(pth[i0],pth[i0+1],fract(min(pk,6.999)));
    vec3 q=(r.xyz-.5)*2.;vec3 p=o;float size=mix(s0,s1,pow(a,grow));float al=1.;float t=a*life;
    if(mode==0){p+=q*area*sqrt(r.w);p.y+=rise*pow(a,.72);p+=wind*pow(a,1.45)*life;float sw=a*spread;p.x+=sin(t*.9+r.x*40.)*sw+q.x*sw*1.3;p.z+=cos(t*.8+r.y*40.)*sw+q.z*sw*1.3;p.y+=q.y*sw*.7;p.x+=(sin(birth*1.9)+sin(birth*.83+2.))*sw*.7;p.z+=cos(birth*1.37)*sw*.7;al=smoothstep(0.,.05,a)*pow(1.-a,1.35);size*=.55+.8*r.x;}
    else if(mode==6){p+=q*area*sqrt(r.w);p.y+=rise*a*(.4+r.x);p+=wind*a*life*.5;al=smoothstep(0.,.1,a)*(1.-a);size*=.5+r.y;}
    else if(mode==1){vec3 d=normalize(q+vec3(0,.35,0))*(.35+.65*r.w);d.y=abs(d.y)*1.15;float e=1.-exp(-5.*a);p+=d*spread*e;p.y+=rise*a;p+=wind*life*a*a*.8;al=pow(1.-a,.9)*smoothstep(0.,.015,a);size*=.6+.8*r.z;}
    else if(mode==2){float h=pow(r.x,.55);vec2 d=q.xz*(1.-h*.72);float e=1.-pow(1.-min(a*1.9,1.),2.);float fall=max(a-.42,0.);p.xz+=d*spread*(.25+.75*e)+wind.xz*a*life*.25;p.y+=rise*h*e-rise*2.1*fall*fall*(.5+h);p.y=max(p.y,s0*.12);al=smoothstep(0.,.03,a)*pow(1.-a,.65);size*=.6+.7*r.z;}
    else if(mode==3){p+=q*area;p+=wind*a*life;al=smoothstep(0.,.012,a)*pow(1.-a,1.1);size*=.6+.8*r.z;}
    else if(mode==4){vec3 d=normalize(vec3(q.x,.35+r.y*1.2,q.z)+dirv);float v=spread*(.35+.9*r.w);p+=d*v*(1.-exp(-1.1*t))/1.1*life*.5;p.y-=9.8*.5*t*t*1.4;al=(1.-a);size*=.5+r.z;}
    else if(mode==5){p+=q*area;p.y=o.y+q.y*area.y;size=mix(s0,s1,r.w);al=.8;}
    vH=a;vA=al;vec4 mv=modelViewMatrix*vec4(p,1.);float ang=r.x*6.283+(r.y-.5)*a*2.2;if(mode==5)ang=(r.x-.5)*.5;vec2 c=position.xy;float cs=cos(ang),sn=sin(ang);vec2 cr=vec2(c.x*cs-c.y*sn,c.x*sn+c.y*cs);
    if(mode==5)cr.y*=.62;mv.xy+=cr*size;vV=mv.xyz;vD=length(mv.xyz);vA*=smoothstep(size*.25,size*1.1+2.,vD);float cell=floor(r.y*3.999);vU=(position.xy+.5)*.5+vec2(mod(cell,2.),floor(cell/2.))*.5;vRot=vec4(cs,sn,r.zw);
    gl_Position=dead||vA<.002?vec4(3.,3.,3.,1.):projectionMatrix*mv;}`;
  const fs=`uniform sampler2D tx;uniform vec3 colA,colB,sunV,fogC;uniform float heat,op,fogD,glow;uniform int mode;varying vec2 vU;varying float vA,vH;varying vec3 vV;varying vec4 vRot;varying float vD;
  void main(){vec4 t=texture2D(tx,vU);vec2 n2=(t.rg-.5)*2.;n2=vec2(n2.x*vRot.x-n2.y*vRot.y,n2.x*vRot.y+n2.y*vRot.x);vec3 n=normalize(vec3(n2,.55));float a=t.a*vA*op;if(a<.003)discard;
    float dif=clamp(dot(n,sunV)*.62+.42,0.,1.);vec3 c=mix(colB,colA,clamp(vH*1.6,0.,1.));vec3 lit=c*(vec3(.30,.36,.42)*.75+vec3(1.35,1.16,.92)*dif)*(.55+.6*t.b);
    float fg=1.-exp(-fogD*fogD*vD*vD);vec3 fc=fogC;lit=mix(lit,fc,fg);vec3 o=lit*a;
    float ht=heat*(mode==1?.15+1.5*vRot.z*t.b:1.)*(mode==3?exp(-vH*70.):mode==1?exp(-vH*7.5):mode==0?exp(-vH*21.):mode==4?exp(-vH*3.5):(1.-vH));if(ht>.004){float core=t.b*t.a*vA;vec3 f=mix(vec3(1.,.13,.012),vec3(1.,.62,.20),clamp(ht*core*1.25,0.,1.));o+=f*core*ht*glow;a*=1.-clamp(ht*.5,0.,.75);}
    gl_FragColor=vec4(o,a);}`;
  const DEF={t0:0,t1:0,life:6,rise:60,s0:10,s1:60,n:100,spread:10,dur:0,grow:.6,mode:0,area:[2,1,2],wind:[-9,0,6],colA:'#2a2927',colB:'#141210',heat:0,glow:5,op:.8,dirv:[0,0,0]};
  FX.add=(set,pos,o)=>{o={...DEF,...o};const g=new THREE.InstancedBufferGeometry();g.index=base.index;g.setAttribute('position',base.attributes.position);g.setAttribute('aR',aR);g.setAttribute('aI',aI);g.instanceCount=Math.min(MAX,o.n);
    const P=Array.isArray(pos)?pos:Array(8).fill(pos),V=a=>new THREE.Vector3(...a),v=x=>({value:x});
    const m=new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uT:U.uT,uW:U.uW,sunV:U.sunV,fogC:U.fogC,fogD:U.fogD,tx:v(tex),t0:v(o.t0),t1:v(o.t1),life:v(o.life),rise:v(o.rise),s0:v(o.s0),s1:v(o.s1),cnt:v(g.instanceCount),spread:v(o.spread),dur:v(o.dur),grow:v(o.grow),mode:v(o.mode),area:v(V(o.area)),wind:v(V(o.wind)),pth:v(P),ptt:v(new THREE.Vector2(...(o.ptt||[0,1]))),colA:v(new THREE.Color(o.colA)),colB:v(new THREE.Color(o.colB)),heat:v(o.heat),glow:v(o.glow),op:v(o.op),dirv:v(V(o.dirv))}});
    const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.userData={a:o.t0,b:o.mode===5?1e9:Math.max(o.t1,o.t0+o.dur)+o.life};const mid=P[4];me.renderOrder=2;me.onBeforeRender=()=>{};me.userData.pos=mid;set.add(me);FX.list.push(me);return me};
  FX.update=(T,cam)=>{for(const m of FX.list){const d=m.userData;m.visible=T>=d.a&&T<=d.b;if(m.visible)m.renderOrder=2+1/(1+cam.position.distanceTo(d.pos))}};
  /* 定番の組み合わせ */
  FX.splash=(set,p,t,h=70,w=1)=>{FX.add(set,p,{mode:2,t0:t,t1:t,dur:.5,life:4.6,rise:h,spread:17*w,s0:6*w,s1:24*w,n:170,colA:'#aebbbe',colB:'#8b9ba0',op:.6,wind:[-5,0,3]});FX.add(set,p,{mode:4,t0:t,t1:t,dur:.35,life:3.6,spread:h*.62,s0:3*w,s1:11*w,n:120,heat:0,op:.5,colA:'#b4c0c3',colB:'#9babaf',dirv:[0,1.1,0]});FX.ring(set,p,t,1.3*h)};
  FX.boom=(set,p,t,s=1,o={})=>{FX.add(set,p,{mode:1,t0:t,t1:t,dur:.25*s**.3,life:2.6+1.6*s,rise:26*s,spread:24*s,s0:12*s,s1:42*s,n:Math.min(300,60+50*s),heat:2.6,glow:3.6,op:.88,colA:'#39342f',colB:'#1c1815',...o});FX.add(set,p,{mode:4,t0:t,t1:t,dur:.12,life:2.6,spread:46*s**.8,s0:1.6*s**.7,s1:.7,n:50,heat:1.6,glow:4,op:.9,colA:'#1a1816'})};
  FX.smoke=(set,p,t0,t1,s=1,o={})=>FX.add(set,p,{t0,t1,life:13,rise:120*s,area:[5*s,1,5*s],s0:11*s,s1:104*s,spread:26*s,n:190,heat:1,glow:2.1,op:.78,...o});
  FX.fire=(set,p,t0,t1,s=1,o={})=>FX.add(set,p,{mode:6,t0,t1,life:1.3,rise:15*s,area:[6*s,.5,6*s],s0:9*s,s1:4*s,n:46,heat:1,glow:2.1,op:.35,wind:[-5,0,3],...o});
  /* 水面デカール：波紋・油膜 */
  const dg=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),dv='varying vec2 vQ;varying float vD;void main(){vQ=position.xz;vec4 m=modelViewMatrix*vec4(position,1.);vD=length(m.xyz);gl_Position=projectionMatrix*m;}';
  FX.decal=(set,p,R2,t0,t1,frag,un={})=>{const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,uniforms:{uT:U.uT,uW:U.uW,t0:{value:t0},R:{value:R2},...un},vertexShader:dv,fragmentShader:'uniform float uT,uW,t0,R;varying vec2 vQ;varying float vD;'+NOISE+frag}),me=new THREE.Mesh(dg,m);me.position.copy(p);me.position.y=.35;me.scale.setScalar(R2);me.userData={a:t0,b:t1,pos:p};me.frustumCulled=false;set.add(me);FX.list.push(me);return me};
  FX.ring=(set,p,t,R2=90)=>FX.decal(set,p,R2,t,t+5,'void main(){float t=(uT-t0)/5.,r=length(vQ),f=1.-pow(1.-t,2.2);float n=fbm(vQ*9.);float a=smoothstep(.10,0.,abs(r-f*.95)-.01)*(1.-t)*.55+smoothstep(f*.55+.05,0.,r+n*.18)*(1.-t)*.85;gl_FragColor=vec4(vec3(.70,.76,.76),a*(.5+n));}');
  FX.oil=(set,p,R2,t0,t1,gr=20)=>FX.decal(set,p,R2,t0,t1,`void main(){float g=clamp((uT-t0)/${gr.toFixed(1)},0.,1.);float n=fbm(vQ*2.6+3.),r=length(vQ*vec2(1.,1.25));float a=smoothstep(.12,-.12,r-(.18+.8*g)*(.42+n));vec3 c=mix(vec3(.010,.009,.008),vec3(.05,.035,.025),fbm(vQ*11.+uW*.02));gl_FragColor=vec4(c,a*.84*min(g*6.,1.));}`);
  /* 航跡（魚雷・艦艇） */
  FX.track=(set,a,b,t0,t1,w=7,fade=9)=>{const d=b.clone().sub(a),L=d.length(),g=new THREE.PlaneGeometry(L,w,Math.ceil(L/40),1).rotateX(-Math.PI/2),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{uT:U.uT,uW:U.uW,t0:{value:t0},t1:{value:t1},L:{value:L},fd:{value:fade}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uT,uW,t0,t1,L,fd;varying vec2 v;'+NOISE+'void main(){float k=(uT-t0)/(t1-t0);if(v.x>k)discard;float age=(uT-t0)-v.x*(t1-t0);float n=fbm(vec2(v.x*L*.16,v.y*3.));float w=.20+age*.035;float a=smoothstep(w,w*.3,abs(v.y-.5))*(.45+n)*exp(-age/fd)*smoothstep(0.,.02,v.x);gl_FragColor=vec4(vec3(.80,.86,.85),a);}'}),me=new THREE.Mesh(g,m);me.position.copy(a).lerp(b,.5);me.position.y=.4;me.rotation.y=Math.atan2(-d.z,d.x);me.userData={a:t0,b:t1+fade*2.4,pos:me.position.clone()};set.add(me);FX.list.push(me);return me};
  FX.wake=(L,B)=>{const g=new THREE.PlaneGeometry(L*4,L*1.5).rotateX(-Math.PI/2).translate(-L*2,.3,0),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,uniforms:{uW:U.uW,k:{value:1},A:{value:new THREE.Vector4(L*4,L*1.5,L,B)}},vertexShader:'varying vec2 v;uniform vec4 A;void main(){v=vec2((1.-uv.x)*A.x,(uv.y-.5)*A.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float uW,k;uniform vec4 A;varying vec2 v;'+NOISE+`void main(){float x=v.x-A.x*.0,z=abs(v.y),b=A.w*.5;float n=fbm(vec2(x*.05+uW*1.2,v.y*.16)),n2=vn(vec2(x*.13+uW*3.,v.y*.4));float bx=x-A.z*.0;float edge=b*.55+bx*.19;float arm=smoothstep(5.+bx*.03,0.,abs(z-edge))*exp(-bx/(A.z*1.5))*smoothstep(0.,14.,bx);float side=smoothstep(b+5.+bx*.012,b*.75,z)*exp(-bx/(A.z*3.2))*smoothstep(A.z*.02,A.z*.5,bx)*.62;float st=smoothstep(b*.95+max(bx-A.z,0.)*.03,0.,z)*step(A.z*.93,bx)*exp(-(bx-A.z)/(A.z*1.5));float a=(arm*.45+side*(.35+n)+st*(.5+n2*.7))*(.35+n*1.1)*k;a*=smoothstep(A.x,A.x*.6,x);gl_FragColor=vec4(vec3(.84,.89,.89),clamp(a,0.,.95));}`}),me=new THREE.Mesh(g,m);me.renderOrder=1;return me};
  /* 部隊の動きを示す帯状の矢印 */
  FX.arrow=(set,pts,o)=>{const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'),n=90,w=o.w,P=[],uvs=[],ix=[],L=c.getLength(),hl=w*2.6;for(let i=0;i<=n;i++){const u=i/n,p=c.getPointAt(u),t=c.getTangentAt(u),s=new THREE.Vector3(-t.z,0,t.x).normalize(),q=mix(.55,1,u)*w*1.6;P.push(p.x+s.x*q,p.y,p.z+s.z*q,p.x-s.x*q,p.y,p.z-s.z*q);uvs.push(u,1,u,-1);if(i<n){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(ix);
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:o.dt!==false,side:THREE.DoubleSide,uniforms:{uT:U.uT,uW:U.uW,a:{value:o.t0},b:{value:o.t1},e:{value:o.end},hl:{value:hl/L},L:{value:L/w},c:{value:new THREE.Color(o.c||'#d8261c')}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float uT,uW,a,b,e,hl,L;uniform vec3 c;varying vec2 v;void main(){float k=clamp((uT-a)/(b-a),0.,1.);k=1.-pow(1.-k,1.6);float tip=mix(hl,1.,k),x=v.x;if(x>tip)discard;float y=abs(v.y)*1.6,h=(tip-x)/hl;float w=h<1.?h*1.6:.62;float fw=fwidth(y)*1.2;float in_=smoothstep(w,w-fw,y);if(in_<.01)discard;float ch=smoothstep(.42,.5,abs(fract((x*L-y*.55)*.42-uW*.55)-.5));float ed=smoothstep(w-.17,w-.09,y);vec3 q=mix(c,vec3(1.,.96,.9),ed*.85+ch*.22*(1.-ed));float al=in_*mix(.12,.88,smoothstep(0.,.18,x))*smoothstep(e,e-1.,uT);gl_FragColor=vec4(q*1.05,al);}`});
    const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.userData={a:o.t0,b:o.end,pos:pts[pts.length-1]};set.add(me);FX.list.push(me);return me};
  /* 対空砲火の曳光弾 */
  FX.tracers=(set,guns)=>{const P=[],D=[],E=[],K=[];for(const q of guns)for(let i=0;i<q.n;i++){const a=(q.a??0)+(R()-.5)*(q.sp??5),el=.35+R()*.8,d=[Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)],ph=R();for(const e of[0,1]){P.push(q.p.x,q.p.y,q.p.z);D.push(...d);E.push(e,ph);K.push(q.t0,q.t1)}}
    const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',F(P,3));g.setAttribute('d',F(D,3));g.setAttribute('e',F(E,2));g.setAttribute('k',F(K,2));const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:U.uT},vertexShader:`attribute vec3 d;attribute vec2 e,k;uniform float uT;varying float a;void main(){float L=2.6,c=(uT-k.x)/L-e.y,f=fract(c);float burst=step(.45,fract(sin(floor(c)*12.9+e.y*78.)*437.));float t=f*L;vec3 p=position+d*(t*430.+e.x*26.);p.y-=t*t*9.;a=(1.-f)*burst*step(k.x,uT)*step(uT,k.y);gl_Position=a<.01?vec4(3.,3.,3.,1.):projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:'varying float a;void main(){gl_FragColor=vec4(vec3(3.2,1.5,.5)*a,a);}'});const l=new THREE.LineSegments(g,m);l.frustumCulled=false;l.renderOrder=3;set.add(l)};
})();
/* 艦船用マテリアル：外板継ぎ目・錆・甲板の板目 */
const shipMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.08});
shipMat.onBeforeCompile=s=>{s.vertexShader='attribute float aK;varying float vK;varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK;vO=position;');s.fragmentShader='varying float vK;varying vec3 vO;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {float px=length(fwidth(vO));float n=fbm(vO.xz*.22+vO.y*.31);diffuseColor.rgb*=.86+.30*n;
  if(vK>.5&&vK<1.5){float f=clamp(1.-px*2.2,0.,1.);float z=vO.z/.34;float g=smoothstep(.06,.14,abs(fract(z)-.5)*2.*.5);float b=h21(vec2(floor(z),floor(vO.x/6.+h21(vec2(floor(z),1.))*6.)));diffuseColor.rgb*=mix(1.,(.80+.24*b)*mix(.62,1.,g),f);}
  if(vK>1.5){float f=clamp(1.-px*1.1,0.,1.);float v=smoothstep(.0,.05,abs(fract(vO.x/7.4+floor(vO.y/2.3)*.5)-.5)),h=smoothstep(.0,.05,abs(fract(vO.y/2.3)-.5));diffuseColor.rgb*=mix(1.,.86+.14*min(v,h),f);float st=vn(vec2(vO.x*.75,vO.y*.10));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.105,.065),smoothstep(.70,.95,st)*.34);diffuseColor.rgb*=1.-.22*smoothstep(3.2,.8,vO.y);}}`)};
const lineMat=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.55});
