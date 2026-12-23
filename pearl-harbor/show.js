'use strict';
/* 番組本体：T(秒)だけで全状態が決まる。史実の時刻は CLOCK で対応づける */
const TOTAL=276,D2R=Math.PI/180;
const CH=[[0,'機動部隊、発進','午前6時 オアフ島の北 約370km'],[30,'湾口の最初の砲火','午前6時45分 真珠湾の入口'],[40,'オアフ島へ','午前7時40分 二手に分かれる編隊'],[66,'真珠湾の艦隊','午前7時50分 停泊中の配置'],[98,'急降下爆撃','午前7時55分 フォード島'],[112,'西岸への雷撃','午前7時56分 ユタとヘレナ'],[125,'戦艦群への雷撃','午前7時57分 バトルシップ・ロウ'],[158,'アリゾナ爆発','午前8時5分〜10分 水平爆撃'],[186,'混乱の湾内','午前8時17分〜45分'],[200,'第二波とネバダ','午前8時50分〜9時10分'],[227,'乾ドックへの爆撃','午前9時6分〜30分'],[249,'残された港','午前10時すぎ']];
const CLOCK=[[0,360],[29.9,380],[30,403],[39.9,406],[40,460],[65.9,473],[66,470],[97.9,475],[98,475],[112,476],[125,477],[158,485],[172,490],[186,497],[199.9,525],[200,530],[226.9,550],[227,546],[241,570],[248.9,575],[249,602],[276,615]];
const CAP=[[1,9,'1941年12月7日、日曜日の早朝。オアフ島の北およそ370キロの海上に、日本海軍の空母6隻がいた。'],[9.5,17,'午前6時ごろ、荒れる海で第一波の発進が始まる。零戦、九九式艦爆、九七式艦攻、あわせて183機。'],[17.5,24,'九七式艦攻の一部は、浅い湾でも走るように改造した魚雷を積んでいた。'],[24.5,29.6,'およそ1時間後には、第二波167機が続く。'],
[30.5,39.5,'その頃、湾口では駆逐艦ウォードが特殊潜航艇を発見し、撃沈していた。だが、この報告は警報につながらなかった。'],
[41,49,'午前7時40分ごろ、第一波がオアフ島の北端に達する。'],[49.5,57,'急降下爆撃隊は島の中央を南下。雷撃隊と水平爆撃隊は西岸を回り込んだ。'],[57.5,65.5,'北端のレーダーは編隊を捉えていた。しかし、本土から来る味方機と判断された。'],
[67,75.5,'真珠湾には戦艦8隻を含む90隻あまりが停泊していた。狙っていた空母は、1隻もいない。'],[76,83,'フォード島の東岸に戦艦が並ぶ「バトルシップ・ロウ」。外側の艦は、魚雷に無防備な側面をさらしていた。'],[83.5,90,'内側の艦は、外側の艦が盾になる。この位置関係が、のちに艦の運命を分けた。'],[90.5,97.5,'対岸の海軍工廠では、太平洋艦隊旗艦ペンシルベニアが乾ドックに入っていた。'],
[98.5,105,'午前7時55分、急降下爆撃機がフォード島の格納庫を襲う。ヒッカム飛行場も同時に攻撃された。'],[105.5,111.7,'「真珠湾空襲。これは演習ではない」。7時58分、この電文が打たれた。'],
[112.5,118.5,'西側から入った雷撃機は、標的艦ユタと軽巡ローリーに魚雷を放った。'],[119,124.7,'工廠の岸壁では、1本の魚雷が機雷敷設艦オグララの下を抜け、軽巡ヘレナに命中した。'],
[125.5,132.5,'主力の雷撃機は、工廠と潜水艦基地に挟まれた水路から、戦艦の列へ正面から進入した。'],[133,140.5,'高度は約20メートル。投下された魚雷が、外側の戦艦へまっすぐ走る。'],[141,148.5,'ウェストバージニアに7本前後、オクラホマには最大9本が命中したとされる。'],[149,157.5,'オクラホマは十数分で転覆。乗員400人以上が艦とともに失われた。'],
[158.5,165.5,'入れ替わりに、高度約3,000メートルから水平爆撃隊が列をなぞるように進入する。'],[166,171,'投下したのは、戦艦の主砲弾を改造した徹甲爆弾だった。'],[173.5,179.5,'1発がアリゾナの前部を貫き、弾薬庫が誘爆した。'],[180,185.6,'アリゾナでは1,177人が死亡した。この日の米側の死者の、およそ半数にあたる。'],
[186.5,193,'火災の黒煙が湾を覆い、流れ出た重油が水面で燃え続けた。'],[193.5,199.7,'午前8時40分すぎ、湾内に入り込んだ特殊潜航艇に駆逐艦モナハンが体当たりし、沈めた。'],
[200.5,206,'午前8時50分すぎ、第二波が到着。今度は対空砲火が待ち構えていた。'],[206.5,214,'ただ1隻動き出した戦艦ネバダが、炎上する僚艦の横を抜けて外海をめざす。'],[214.5,220,'狭い水路で沈めば、港がふさがる。急降下爆撃機がネバダに殺到した。'],[220.5,226.7,'ネバダは5発以上の爆弾を受け、水路を空けるためホスピタル・ポイントに乗り上げた。'],
[227.5,234.5,'乾ドックでは、ペンシルベニアの前にいた駆逐艦カッシンとダウンズが炎に包まれた。'],[235,239.6,'浮きドックの駆逐艦ショーでも、火が前部弾薬庫に迫っていた。'],[242,248.6,'午前9時30分ごろ、ショーの艦首が吹き飛んだ。'],
[250,258,'攻撃は2時間足らずで終わった。米側の死者は2,403人、日本側は29機と特殊潜航艇5隻を失った。'],[258.5,267,'一方で、燃料タンク群、潜水艦基地、修理施設はほぼ無傷で残った。'],[267.5,275,'戦艦は8隻すべてが損傷したが、6隻は修理されて戦列に戻った。']];
const EV=[[103,'フォード島 格納庫炎上'],[115.2,'ユタ 魚雷命中'],[117,'ローリー 魚雷命中'],[121.6,'ヘレナ 魚雷命中'],[139.6,'オクラホマ 魚雷命中'],[140.8,'ウェストバージニア 魚雷命中'],[142.6,'カリフォルニア 魚雷命中'],[144.5,'ネバダ 魚雷命中'],[152,'オクラホマ 転覆'],[172,'アリゾナ 弾薬庫爆発'],[197.4,'特殊潜航艇 撃沈'],[215,'ネバダ 爆弾命中'],[223.6,'ネバダ 座礁'],[229.4,'ペンシルベニア 爆弾命中'],[231,'カッシン・ダウンズ 炎上'],[240,'ショー 弾薬庫爆発']];
/* ---- 舞台ごとのグループ ---- */
const scene=new THREE.Scene(),S={sea:new THREE.Group(),ward:new THREE.Group(),island:new THREE.Group(),harbor:new THREE.Group(),studio:new THREE.Group()};
const geoC={},getGeo=k=>geoC[k]||(geoC[k]=Models.geo[k]());
const ships=[],byId={};
function mk(k,cast=true){const r=getGeo(k),o=new THREE.Group(),m=new THREE.Mesh(r.g,shipMat);m.castShadow=cast;m.receiveShadow=true;o.add(m);if(r.l){const l=new THREE.LineSegments(r.l,lineMat);o.add(l);o.userData.l=l}return o}
function ship(set,id,k,x,y,ang,o={}){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const keys=Array.isArray(k)?k:[k];const parts=keys.map(q=>{const m=mk(q);b.add(m);return m});g.position.copy(M(x,y,0));g.rotation.y=ang*D2R;set.add(g);const s={id,g,b,parts,x,y,ang,home:M(x,y),set,k:keys[0],L:o.L||150,...o};if(o.path){s.curve=new THREE.CatmullRomCurve3(o.path.map(p=>M(p[0],p[1])),false,'centripetal')}s.ph=ships.length*2.4;ships.push(s);if(id)byId[id]=s;return s}
const keyv=(K,T)=>{if(T<=K[0][0])return K[0];for(let i=0;i<K.length-1;i++)if(T<K[i+1][0]){const a=K[i],b=K[i+1],t=sst(a[0],b[0],T);return a.map((v,j)=>mix(v,b[j],t))}return K[K.length-1]};
function shipState(s,T){let p=s.home,a=s.ang*D2R;if(s.curve){const k=sst(s.pt[0],s.pt[1],T),kk=s.lin?clamp((T-s.pt[0])/(s.pt[1]-s.pt[0])):k;p=s.curve.getPointAt(kk);if(kk>.002||s.lin){const t=s.curve.getTangentAt(Math.min(kk,.999));let b=Math.atan2(-t.z,t.x);const w=s.lin?1:sst(0,.12,kk);let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));a+=d*w}s.sp=kk>0&&kk<1?1:0}
  s.pos=p;s.a=a;const q=s.keys?keyv(s.keys,T):[0,0,0,0];s.g.position.set(p.x,-q[2],p.z);s.g.rotation.set(0,a,0);let r=q[1]*D2R,z=(q[3]||0)*D2R;if(s.set===S.sea||s.set===S.ward){r+=Math.sin(T*.55+s.ph)*.012;z+=Math.sin(T*.7+s.ph*1.7)*.009}else r+=Math.sin(U.uW.value*.5+s.ph)*.0016;s.b.rotation.set(r,0,z);s.b.position.y=s.lift||0;if(s.wake){s.wake.material.uniforms.k.value=s.curve?Math.sin(Math.PI*clamp((T-s.pt[0])/(s.pt[1]-s.pt[0])))**.6:1;s.wake.visible=s.wake.material.uniforms.k.value>.02}if(s.upd)s.upd(T)}
const wake=(s,L,B)=>{s.wake=FX.wake(L,B);s.wake.position.x=L/2;s.g.add(s.wake);return s};
/* ---- 航空機 ---- */
const PL={},flights=[];
function initPlanes(){for(const k of['kateT','kateB','kateN','val','zero']){const m=new THREE.InstancedMesh(Models.air[k](),shipMat,110);m.castShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);PL[k]=m}
  const pg=new THREE.CircleGeometry(1.62,20).rotateY(Math.PI/2).translate(4.95,0,0),pm=new THREE.MeshBasicMaterial({color:'#aeb4b2',transparent:true,opacity:.17,side:THREE.DoubleSide,depthWrite:false});PL.prop=new THREE.InstancedMesh(pg,pm,330);PL.prop.frustumCulled=false;PL.prop.renderOrder=3;scene.add(PL.prop);
  const bg=new Models.G();bg.cyl(0,0,0,1,1,'#3b4145');const bomb=(()=>{const g=new Models.G();g.tube([-1.4,0,0],[1.1,0,0],.22,'#4a5156',10,.22);g.tube([1.1,0,0],[1.9,0,0],.22,'#4a5156',10,.02);g.box(-1.6,-.4,0,.6,.8,.05,'#6b7276');g.box(-1.6,-.03,0,.6,.06,.8,'#6b7276');return g.geo().g})();PL.bomb=new THREE.InstancedMesh(bomb,shipMat,40);PL.bomb.frustumCulled=false;scene.add(PL.bomb)}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
function flight(set,ty,pts,t0,t1,o={}){const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'),n=120,tb=[],X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3();const T=[];for(let i=0;i<=n;i++)T.push(c.getTangentAt(i/n));for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),a=T[Math.max(0,i-4)],b=T[Math.min(n,i+4)];X.copy(T[i]);const turn=Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);Z.set(-X.z,0,X.x);if(Z.lengthSq()<1e-4)Z.set(0,0,1);Z.normalize();Y.crossVectors(Z,X).normalize();const m=new THREE.Matrix4().makeBasis(X,Y,Z),q=new THREE.Quaternion().setFromRotationMatrix(m);q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),clamp(turn*1.7,-.8,.8)));tb.push([p,q])}
  const off=o.off||[[0,0,0]];const f={set,ty,tb,t0,t1,sc:o.sc||2.4,off,ease:o.ease||1,n,drop:o.drop,ty2:o.ty2};flights.push(f);return f}
function planeAt(f,T,k=0){const u=clamp((T-f.t0)/(f.t1-f.t0))**f.ease*f.n,i=Math.min(f.n-1,Math.floor(u)),a=f.tb[i],b=f.tb[i+1];_p.lerpVectors(a[0],b[0],u-i);_q.slerpQuaternions(a[1],b[1],u-i);const o=f.off[k];if(o[0]||o[1]||o[2])_p.add(_s.set(o[0],o[1],o[2]).applyQuaternion(_q));return{p:_p,q:_q}}
const Vf=(n,d,h=0)=>{const a=[[0,0,0]];for(let i=1;i<n;i++){const k=Math.ceil(i/2),s=i%2?1:-1;a.push([-k*d,-k*h,s*k*d*.95])}return a};
function updPlanes(T,cur){const c={kateT:0,kateB:0,kateN:0,val:0,zero:0};let pr=0;for(const f of flights){if(f.set!==cur||T<f.t0||T>f.t1)continue;const ty=f.drop&&T>f.drop?f.ty2||'kateT':f.ty;for(let k=0;k<f.off.length;k++){planeAt(f,T,k);_s.setScalar(f.sc);_m.compose(_p,_q,_s);const m=PL[ty];if(c[ty]<110){m.setMatrixAt(c[ty]++,_m)}if(pr<330)PL.prop.setMatrixAt(pr++,_m)}}
  for(const k in c){PL[k].count=c[k];PL[k].instanceMatrix.needsUpdate=true;PL[k].visible=c[k]>0}PL.prop.count=pr;PL.prop.instanceMatrix.needsUpdate=true;
  let b=0;for(const q of bombs){if(q.set!==cur||T<q.t0||T>q.t1)continue;bombAt(q,T);_m.compose(_p,_q,_s.setScalar(q.sc));PL.bomb.setMatrixAt(b++,_m)}PL.bomb.count=b;PL.bomb.instanceMatrix.needsUpdate=true}
const bombs=[],_x=new THREE.Vector3(1,0,0),_d=new THREE.Vector3();
const bomb=(set,a,b,t0,t1,sc=3)=>{const q={set,a,b,t0,t1,sc};bombs.push(q);return q};
function bombAt(q,T){const k=clamp((T-q.t0)/(q.t1-q.t0));_p.lerpVectors(q.a,q.b,k);_p.y=mix(q.a.y,q.b.y,Math.pow(k,1.7));_d.subVectors(q.b,q.a);_d.y*=1.7*Math.pow(k,.7)+.02;_q.setFromUnitVectors(_x,_d.normalize());return _p}
let FXchase,TF,AB;const LB=[],FORM=[];
const booms=[]; // [T,位置,強さ,光]
const bang=(set,p,t,s,o={})=>{if(!o.nofx)FX.boom(set,p,t,s,o);booms.push([t,p.clone(),s,set])};
const hit=(set,p,t,h=95)=>{FX.splash(set,p,t,h,1.25);FX.boom(set,p.clone().setY(3),t,.55,{op:.6});booms.push([t,p.clone(),1.1,set,1])};
/* ---------- 配置 ---------- */
let NV;
function build(){
  // ■ 機動部隊（隊形は模式）
  const cv=[['akagi','赤城',0,0],['kaga','加賀',-760,-60],['soryu','蒼龍',120,-900],['hiryu','飛龍',-620,-980],['shokaku','翔鶴',-1500,-420],['shokaku','瑞鶴',-2150,-900]];
  cv.forEach(([k,n,x,y],i)=>{const s=ship(S.sea,'cv'+i,k,x,y,0,{name:n,side:'jp',L:250,top:34});wake(s,250,31)});
  for(const[x,y]of[[700,260],[720,-1300],[-300,600],[-2700,-300]])wake(ship(S.sea,null,'jpdd',x,y,0,{}),118,11);
  const dk=(i,t0)=>{const c=cv[i],H={akagi:21,kaga:21.4,soryu:18,hiryu:18.4,shokaku:19.4}[c[0]];const ty=['zero','zero','val','kateT'][Math.floor(Math.max(0,t0)/4.5)%4]||'zero';flight(S.sea,ty,[M(c[2]-45,c[3],H+1.9),M(c[2]+30,c[3],H+1.9),M(c[2]+118,c[3],H+2.6),M(c[2]+230,c[3],H+12),M(c[2]+520,c[3]+30,70),M(c[2]+1100,c[3]+260,190),M(c[2]+1500,c[3]+900,330)],t0,t0+11,{sc:1.05,ease:1.75})};
  for(let i=0;i<6;i++)for(let k=0;k<(i===0?8:4);k++)dk(i,-7+i*.7+k*(i===0?3.1:6));
  FXchase=flight(S.sea,'kateT',[M(-120,-30,140),M(300,-20,170),M(900,60,215),M(1700,300,300)],16.5,24.5,{sc:1.2,off:Vf(3,26,2)});
  for(let r=0;r<9;r++)FORM[r]=flight(S.sea,['kateT','kateB','val','kateT','zero'][r%5],[M(-2600-r*70,-1500+r*330-(r%2)*150,560+(r%3)*70),M(0-r*70,-900+r*230,640+(r%3)*70),M(3400-r*70,-500+r*200,760+(r%3)*70)],21,38,{sc:1.7,off:Vf(5,34,3)});
  // ■ ウォード
  const wd=wake(ship(S.ward,'ward','fourstack',-260,-30,8,{name:'駆逐艦ウォード',side:'us',L:96,top:26,curve:0,path:[[-260,-60],[-60,-30],[160,10],[420,20]],pt:[29,42],lin:1}),96,9.4);const md=ship(S.ward,'midget1','midget',210,85,14,{name:'特殊潜航艇',side:'jp',L:24,top:9,keys:[[34.4,0,.6,0],[36.4,16,6,-14]],lift:.6});
  bang(S.ward,M(-70,-14,8),33.2,.16);bang(S.ward,M(-20,-10,8),34.2,.16);FX.splash(S.ward,M(236,104,0),33.7,26,.45);FX.boom(S.ward,M(211,86,3),34.5,.22);FX.splash(S.ward,M(206,82,0),34.5,18,.4);for(const[i,t]of[[0,36.4],[1,37],[2,37.7]]){FX.splash(S.ward,M(190+i*22,70+(i%2)*26,0),t,46,.8);booms.push([t,M(200,80),.7,S.ward,1])}
  // ■ オアフ島：進路
  const AR=(p,o)=>FX.arrow(S.island,p.map(q=>M(...q)),{w:900,dt:false,...o});
  const pA=[[6000,80000,6500],[-1500,50000,6000],[-9000,33000,5200],[-8600,17000,4600],[-4200,6200,3600],[-900,1200,2600]],pB=[[6000,80000,6500],[-9000,46500,6000],[-24000,35000,5200],[-35500,21000,4600],[-33000,3500,4000],[-19000,-1500,3600],[-3400,700,2200]],pC=[[-35500,21000,4600],[-35500,3000,4600],[-25000,-13500,4600],[-9000,-12500,4200],[-900,-4000,3200]];
  AR(pA,{t0:42,t1:57,end:66});AR(pB,{t0:43,t1:60,end:66,w:800});AR(pC,{t0:51,t1:62,end:66,w:700,c:'#e0641f'});
  [[pA,'val',42,57],[pB,'kateT',43,60],[pC,'kateB',51,62]].forEach(([p,ty,a,b])=>flight(S.island,ty,p.map(q=>M(q[0],q[1],q[2]+1500)),a,b+3,{sc:105,off:Vf(5,2100,60),ease:.8}));
  AR([[30000,62000,6000],[27000,40000,5600],[23500,22000,5000],[16000,7000,4300],[3500,900,2800]],{t0:200,t1:205.5,end:207});AR([[27000,40000,5600],[33000,14000,5000],[27000,-11000,4600],[9000,-12500,4000],[1500,-4600,2800]],{t0:200.6,t1:206,end:207,w:800,c:'#e0641f'});
  for(const[x,y,s]of[[-7980,13180,1],[900,-3150,1],[19700,9525,1],[-8290,-4320,.8],[300,-200,1.6]])FX.smoke(S.island,M(x,y,60),190,300,20*s,{n:70,rise:2600*s,life:12,wind:[-420,0,260],heat:.4,op:.8});
  // ■ 港：米艦隊
  const H=S.harbor,row=222.1,ne=42.1,P=(u,v)=>UV(u,v),sh=(id,k,p,a,o)=>ship(H,id,k,p[0],p[1],a,o);
  const usb=(o)=>({side:'us',L:180,top:48,...o});
  sh('CA','tennessee',P(-100,-600),row,usb({name:'カリフォルニア',fate:'浸水し着底',kind:'x',keys:[[142.6,0,0,0],[144,-3,.2,0],[165,-5,1.6,-.4],[250,-5.5,5.2,-.5]]}));
  sh('NEO','neosho',P(140,-603),row,usb({name:'給油艦ネオショー',fate:'無傷で退避',kind:'o',L:168,top:30,path:[P(140,-603),P(90,-690),[520,-660],[800,-820],[1030,-920],[1290,-1085]],pt:[188,206]}));
  sh('MD','colorado',P(381,-597),row,usb({name:'メリーランド',fate:'爆弾2発・軽微',kind:'d',keys:[[250,0,.5,-.4],[251,0,.6,-.5]]}));
  sh('OK','oklahoma',P(381,-634),row,usb({name:'オクラホマ',fate:'転覆・全損',kind:'x',keys:[[139.6,0,0,0],[141,-5,.4,0],[144,-14,1.2,0],[148.5,-38,2.6,0],[152,-82,3.4,0],[155,-128,3.6,0],[158,-149,4.2,0]]}));
  sh('TN','tennessee',P(612,-597),row,usb({name:'テネシー',fate:'爆弾2発',kind:'d'}));
  sh('WV','colorado',P(612,-633),row,usb({name:'ウェストバージニア',fate:'着底',kind:'x',keys:[[140.8,0,0,0],[143,-8,.6,0],[148,-17,2,0],[156,-11,4,0],[166,-4,5.4,0],[250,-3,5.6,0]]}));
  sh('AZ',['arizonaMain','arizonaFore'],P(842,-600),row,usb({name:'アリゾナ',fate:'爆沈・全損',kind:'x',keys:[[172,0,0,0],[172.5,1,-1.2,.6],[175,-1.5,2.6,-.8],[180,-1,5.6,-1.3],[186,-.6,6.9,-1.2]],upd(T){const f=this.parts[1],k=sst(172.6,177,T);f.rotation.z=0;f.position.set(20*0+k*8,-k*7,0);f.rotation.z=-.62*k;f.position.x+=k*-1;f.position.y+=k*9}}));
  sh('VES','vestal',P(842,-631),ne,usb({name:'工作艦ヴェスタル',fate:'損傷・自力で離脱',kind:'d',L:142,top:36,keys:[[172,0,0,0],[190,2,.8,0]],path:[P(842,-631),P(930,-700),P(1120,-740),[1690,420],[1830,640]],pt:[187,205]}));
  NV=wake(sh('NV','nevada',P(1090,-588),row,usb({name:'ネバダ',fate:'座礁・大破',kind:'x',keys:[[144.5,0,0,0],[147,3,.4,-.3],[215,2,.8,-.4],[222,2.5,1.6,-.9],[226,3,2.6,-1.1]],path:[P(1090,-588),P(1010,-668),P(842,-752),P(612,-770),P(381,-768),P(-100,-765),[130,-890],[-170,-1115],[-420,-1330],[-612,-1470]],pt:[201,224]})),178,32);
  sh('PA','pennsylvania',[-15+.36*101,-1258-.933*101],-68.9,usb({name:'ペンシルベニア',fate:'爆弾1発・旗艦',kind:'d',lift:-2.4}));
  const dd=(a,l)=>[-15+.36*a+.933*l,-1258-.933*a+.36*l];
  sh('DOW','destroyer',dd(251,-8),-68.9,{side:'us',name:'ダウンズ',fate:'大破',kind:'x',L:104,top:24,lift:-7.6});sh('CAS','destroyer',dd(251,8),-68.9,{side:'us',name:'カッシン',fate:'大破',kind:'x',L:104,top:24,lift:-7.6,keys:[[233,0,0,0],[238,17,.4,0]]});
  sh(null,'floatdock',[-345,-1439],-68.9,{lift:-.4});sh('SHAW',['shawAft','shawBow'],[-345,-1439],-68.9,{side:'us',name:'ショー',fate:'艦首切断',kind:'x',L:104,top:26,lift:4.4,keys:[[240,0,0,0],[242,-3,1.6,-1],[250,-6,3.4,-2]],upd(T){const b=this.parts[1],k=T-240;b.visible=k<.12;}});
  const n10=(t,o)=>[150+.938*t-.346*o,-1130+.346*t+.938*o];
  sh('HEL','brooklyn',n10(240,12.5),200.2,usb({name:'ヘレナ',fate:'雷撃で損傷',kind:'d',top:40,keys:[[121.6,0,0,0],[124,3,.8,0]]}));sh('OGL','oglala',n10(235,31),200.2,{side:'us',name:'オグララ',fate:'転覆',kind:'x',L:118,top:32,keys:[[121.8,0,0,0],[130,-4,.5,0],[215,-11,1.6,0],[250,-32,2.6,0],[262,-84,4.4,0]],path:[n10(235,31),n10(160,40),n10(76,32),n10(66,16)],pt:[205,240]});byId.OGL.upd=function(T){this.g.rotation.y=200.2*D2R};
  // 西岸
  sh('UT','utah',P(172,565),ne,usb({name:'標的艦ユタ',fate:'転覆・全損',kind:'x',L:159,top:36,keys:[[115.2,0,0,0],[117,-9,.5,0],[120.5,-34,2,0],[124.5,-96,3.2,0],[128,-163,3.4,0]]}));sh('TAN','cargo',P(-60,563),ne,usb({name:'水上機母艦タンジール',L:150,top:34}));sh('RAL','omaha',P(400,560),ne,usb({name:'ローリー',fate:'雷撃で損傷',kind:'d',L:169,top:40,keys:[[117,0,0,0],[121,-6,1.2,0],[250,-4,1.5,0]]}));sh('DET','omaha',P(610,560),ne,usb({name:'デトロイト',L:169,top:40}));
  // 工廠の桟橋
  const sl=(i,a,l)=>{const c=[[590,-1000],[775,-1000],[955,-1010]][i];return[c[0]+.18*a+.984*l,c[1]-.984*a+.18*l]},sa=-79.6;
  sh('HON','brooklyn',sl(0,110,-36),sa,usb({name:'ホノルル',top:38}));sh('STL','brooklyn',sl(0,112,-15),sa+180,usb({name:'セントルイス',top:38}));sh(null,'destroyer1',sl(0,90,40),sa+180);sh('NOR','neworleans',sl(1,115,-36),sa,usb({name:'ニューオーリンズ',top:38}));sh('SFR','neworleans',sl(1,120,36),sa+180,usb({name:'サンフランシスコ',top:38}));sh(null,'fourstack',sl(2,60,-41),sa);sh(null,'fourstack',sl(2,62,-31),sa);sh(null,'destroyer',sl(2,64,-20),sa);sh(null,'tender',sl(2,100,36),sa+180);
  for(let i=0;i<4;i++)sh(null,'submarine',[1420+i*95-.1*14+.995*(i%2?13:-13),-835-i*22-.995*14],84.3);sh(null,'tender',[1640,-968],171);sh(null,'cargo',[1520,-1196],176);
  // 東入江の駆逐艦隊
  const nest=(x,y,a,k,n)=>{const c=Math.cos(a*D2R),s=Math.sin(a*D2R);for(let i=0;i<n;i++)sh(null,k,[x-s*(i*12.4),y+c*(i*12.4)],a)};
  sh('DOB','tender',[930,1090],48,{});nest(920,1102,48,'destroyer',5);sh('WHI','tender',[330,1430],52,{});nest(318,1441,52,'destroyer',4);nest(-60,1235,60,'destroyer',3);nest(720,1500,45,'destroyer1',3);nest(1400,960,50,'fourstack',2);sh(null,'destroyer1',[1120,1390],48);sh('PHO','brooklyn',[1690,840],52,usb({name:'フェニックス',top:38}));sh('SOL','solace',[1440,600],50,usb({name:'病院船ソレース',L:125,top:36}));nest(200,1180,58,'destroyer',1);
  // 中央入江
  sh('CUR','curtiss',[-1450,400],100,usb({name:'カーティス',fate:'爆弾と体当たりで損傷',kind:'d',L:161,top:40}));sh(null,'tender',[-1640,650],70);nest(-1800,1010,72,'fourstack',4);nest(-1900,1420,72,'fourstack',4);
  wake(sh('HLM','destroyer1',[-1220,330],-100,{side:'us',name:'ヘルム',L:104,top:22,path:[[-1300,400],[-1180,0],[-1130,-600],[-1040,-1250],[-920,-1900],[-900,-2400],[-1110,-3000]],pt:[176,200],lin:1}),104,10.9);
  wake(sh('MON','destroyer',[-90,1165],200,{side:'us',name:'モナハン',L:104,top:24,path:[[-90,1165],[-150,940],[-260,735],[-469,519],[-692,330],[-900,322],[-1130,330],[-1230,100],[-1190,-300],[-1120,-900]],pt:[185.5,207.5]}),104,10.9);ship(H,'midget2','midget',-1130,330,200,{side:'jp',name:'特殊潜航艇',L:24,top:9,lift:.4,keys:[[186,0,9,0],[191,0,.4,0],[196.8,0,.4,0],[198.5,30,9,-20]]});
  FX.splash(H,M(-1130,328,0),197.4,34,.6);bang(H,M(-1130,328,0),197.4,.3);FX.splash(H,M(-1175,262,0),198.5,75,1);booms.push([198.5,M(-1175,262),1,H,1]);
  /* ---------- 攻撃 ---------- */
  const HA=(p,o)=>FX.arrow(H,p.map(q=>M(...q)),{w:46,...o});
  // フォード島：急降下爆撃
  for(let i=0;i<9;i++){const tg=P(-1010+(i%5)*125,-290-(i%5)*42),t=98.6+i*1.05;flight(H,'val',[M(-2600+i*60,4300,2700),M(-1500+i*40,2100,1900),M(-900,600,1000),M(tg[0]-120,tg[1]+260,420),M(tg[0]+30,tg[1]-120,190),M(tg[0]+300,tg[1]-900,120),M(tg[0]+700,tg[1]-2600,420)],t-5.6,t+4.6,{sc:2.3});const h=t+.55;bomb(H,M(tg[0]-105,tg[1]+230,390),M(tg[0],tg[1],14),h-1,h,3);bang(H,M(tg[0],tg[1],10),h,.95);if(i%2===0){FX.smoke(H,M(tg[0],tg[1],14),h,300,1.05);FX.fire(H,M(tg[0],tg[1],12),h,300,1.5)}}
  for(let i=0;i<4;i++){const p=[620+i*190,-3180+i*150];FX.smoke(H,M(p[0],p[1],10),100+i*2,300,2,{n:110,life:15});bang(H,M(p[0],p[1],8),100+i*2.2,1.2)}
  for(let i=0;i<4;i++){const p=P(-1120+i*62,-90-i*36);FX.smoke(H,M(p[0],p[1],8),104+i,300,.55,{n:90});FX.fire(H,M(p[0],p[1],8),104+i,300,.8)}
  // 雷撃：dは進入方向、tは命中時刻
  const torp=(id,off,from,t,o={})=>{const s=byId[id],a=s.ang*D2R,x=s.x+Math.cos(a)*off,y=s.y+Math.sin(a)*off;let dx=from[0]-x,dy=from[1]-y;const l=Math.hypot(dx,dy);dx/=l;dy/=l;const hw=o.hw||17,D=o.D||470,run=o.run||5.2,td=t-run-.7,dp=[x+dx*D,y+dy*D];
    const pre=o.via?[[3700,-1950,480],[2600,-1290,140],[1780,-1080,42],[1250,-900,26]].map((q,i)=>M(q[0]+(o.bx||0)*[1,.4,.05,0][i],q[1]+(o.by||0)*[1,.4,.1,0][i],q[2])):[M(x+dx*3400+(o.bx||0),y+dy*3400+(o.by||0),520),M(x+dx*1900+(o.bx||0)*.3,y+dy*1900+(o.by||0)*.3,130),M(x+dx*1000,y+dy*1000,30)];const f=flight(H,'kateT',[...pre,M(dp[0],dp[1],20),M(x+dx*170,y+dy*170,42),M(x-dx*190,y-dy*190,110),M(x-dx*1100+(o.ex||0),y-dy*1100,330),M(x-dx*2600+(o.ex||0)*2,y-dy*2600,620)],td-8.2,td+7.6,{sc:2.3,drop:td,ty2:'kateN'});
    bomb(H,M(dp[0],dp[1],15),M(x+dx*(D-75),y+dy*(D-75),0),td,td+.7,2.6);FX.splash(H,M(x+dx*(D-75),y+dy*(D-75),0),td+.65,13,.32);FX.track(H,M(x+dx*(D-75),y+dy*(D-75)),M(x+dx*hw,y+dy*hw),td+.7,t,8,o.miss?6:10);if(!o.miss)hit(H,M(x+dx*(hw+3),y+dy*(hw+3),0),t,o.h||105);return f};
  torp('UT',12,[-2600,1500],115.2);torp('UT',-34,[-2700,1300],116.1,{bx:-200});torp('RAL',4,[-2300,1750],117,{hw:10,h:85});torp('TAN',-20,[-2700,1100],119.4,{miss:1,hw:34});torp('HEL',-8,[-2300,-860],121.6,{hw:36,D:760,run:6,h:90});
  const lo=[1180,-900],tq=torp,V={via:1};const T2=(a,b,c,t,o)=>tq(a,b,c,t,{...V,...o});TF=T2('OK',30,lo,139.6);T2('OK',-6,lo,140.3,{by:-160});T2('WV',22,lo,140.8,{by:160});T2('OK',-36,lo,141.6,{by:-80});T2('WV',-14,lo,142);T2('CA',42,[1150,-930],142.6,{ex:-200});T2('WV',-46,lo,143,{by:120});T2('OK',12,lo,143.6,{bx:200});T2('CA',-30,[1150,-930],143.9,{ex:-300});T2('NV',48,[1140,-760],144.5,{ex:300});T2('WV',46,lo,145.2);T2('OK',50,lo,146.4,{bx:140});T2('WV',4,lo,147.6);
  HA([[3700,-1950,300],[2600,-1290,130],[1780,-1080,60],[1250,-880,48],[880,-400,48]],{t0:125.3,t1:128.6,end:130.2,w:42});HA([[-4200,2100,300],[-2600,1400,130],[-1300,1000,70],[-330,680,50]],{t0:111.5,t1:115,end:119.5,w:30});HA([[-4200,-700,300],[-2400,-860,110],[-900,-930,60],[210,-1010,50]],{t0:114,t1:118.5,end:122,w:36});
  // 雷撃後の火災
  const wv=P(622,-640),ca=P(-90,-622),az=P(797,-600);FX.smoke(H,M(wv[0],wv[1],10),146,300,1.25);FX.fire(H,M(wv[0],wv[1],8),148,300,1.4);FX.oil(H,M(P(500,-690)[0],P(500,-690)[1]),330,142,900,40);
  // 上空の零戦
  for(let i=0;i<4;i++)flight(H,'zero',[M(-3200+i*300,-2600,900),M(-900,-600+i*200,520),M(900,900,480),M(2600,1900-i*300,700),M(1900,3000,900)],104+i*13,120+i*13,{sc:2.2,off:Vf(3,42,4)});
  // 水平爆撃：列に沿って南西→北東
  for(let g=0;g<6;g++){const v=-612+[0,34,-22,14,-40,20][g],d=g*1.5;LB[g]=flight(H,'kateB',[-7200,-3400,0,3600,7200].map(u=>{const p=P(u,v);return M(p[0],p[1],3000)}),155.5+d,180.5+d,{sc:4.2,off:Vf(5,74,0),drop:165.2+d*.86,ty2:'kateN'})}
  HA([-5200,-2600,0,1600].map(u=>[...P(u,-612),900]),{t0:161.5,t1:164.4,end:166.6,w:80,c:'#e0641f'});
  const rel=(tg,t,sc)=>{const a=P(tg[0]-1900,tg[1]);return bomb(H,M(a[0],a[1],2990),M(...P(tg[0],tg[1]),6),t-6.4,t,sc||5)};
  [[640,-598,168.6],[352,-600,169.5],[610,-634,170.2],[905,-596,170.9],[842,-660,171.2]].forEach(([u,v,t])=>{rel([u,v],t);const p=P(u,v);v<-650?FX.splash(H,M(p[0],p[1]),t,120,1.3):bang(H,M(p[0],p[1],10),t,.8)});AB=rel([800,-600],172,5);
  // アリゾナ爆発
  const A0=M(az[0],az[1],6);bang(H,A0,172,1.3);FX.add(H,A0,{mode:1,t0:172.35,t1:172.35,dur:.5,life:9,rise:330,spread:125,s0:58,s1:225,n:380,heat:3.4,glow:3.6,op:.95,colA:'#2b2622',colB:'#120e0c',grow:.5});FX.add(H,A0,{mode:4,t0:172.4,t1:172.4,dur:.3,life:5.5,spread:150,s0:5,s1:2,n:220,heat:2,glow:5,op:1,colA:'#161311'});FX.add(H,A0,{mode:4,t0:172.4,t1:172.4,dur:.4,life:6,spread:120,s0:6,s1:26,n:140,heat:0,glow:4,op:.8,colA:'#3a342e',colB:'#1c1815'});FX.ring(H,A0,172.4,420);booms.push([172.4,A0.clone(),6,H]);
  FX.smoke(H,A0,173.4,300,2.7,{n:420,life:24,rise:760,s0:30,s1:430,spread:105,heat:1.5,glow:2.6,op:.9,area:[24,2,24],wind:[-17,0,10]});FX.fire(H,A0,173,300,2.5,{n:90,area:[30,1,24]});FX.fire(H,M(...P(880,-600),6),175,300,1.8,{n:60,area:[26,1,14]});FX.smoke(H,M(...P(720,-655),2),177,300,1.5,{n:150,area:[60,1,26],wind:[-14,0,8]});FX.fire(H,M(...P(710,-658),1),177,300,1.6,{n:110,area:[80,.5,26]});FX.oil(H,M(...P(760,-660)),420,174,900,60);
  FX.smoke(H,M(ca[0],ca[1],8),166,300,1.2,{wind:[-13,0,8]});FX.fire(H,M(...P(-60,-634),1),168,300,1.4,{area:[50,.5,12],n:70});FX.oil(H,M(...P(-40,-680)),240,150,900,50);
  // 対空砲火
  const bx=(t0,t1,n,c,a)=>FX.add(H,M(...c),{mode:3,t0,t1,life:7,n,area:a,s0:9,s1:44,heat:1.6,glow:6,op:.82,colA:'#2b2b2c',colB:'#19191a',wind:[-5,0,3]});bx(132,158,70,[500,-200,520],[1500,260,1300]);bx(158,199,150,[600,-300,900],[1700,520,1500]);bx(200,248,400,[100,-700,700],[1700,430,1500]);bx(200,248,220,[-200,-1150,430],[900,230,700]);
  const gun=(id,n,t0,t1)=>({p:byId[id].home.clone().setY(18),n,t0,t1});FX.tracers(H,[gun('MD',10,128,250),gun('TN',10,130,250),gun('AZ',6,130,171),gun('CA',8,130,250),gun('HEL',10,126,250),gun('PA',14,130,250),gun('HON',10,132,250),gun('NOR',10,132,250),gun('DOB',12,134,250),gun('WHI',12,134,250),gun('CUR',12,132,250),gun('RAL',8,126,250),gun('SFR',8,133,250),gun('TAN',8,120,250),{p:M(-400,-900,10),n:14,t0:201,t1:250},{p:M(300,-1200,10),n:14,t0:201,t1:250}]);
  // ネバダ：移動する煙
  const at=t=>{const c=NV.curve.getPointAt(sst(NV.pt[0],NV.pt[1],t)),q=NV.curve.getTangentAt(Math.min(.999,sst(NV.pt[0],NV.pt[1],t)));return[c,q]},pth=(t0,t1,f,h)=>Array.from({length:8},(_,i)=>{const[c,q]=at(mix(t0,t1,i/7));return c.clone().addScaledVector(q,f).setY(h)});
  FX.smoke(H,pth(214.6,226,52,12),214.6,300,1.35,{ptt:[214.6,226],n:240,op:.75});FX.fire(H,pth(214.6,226,50,11),214.6,300,1.7,{ptt:[214.6,226],n:60});FX.smoke(H,pth(217,226,0,20),217,300,.8,{ptt:[217,226]});FX.fire(H,pth(217,226,6,14),217,300,1.1,{ptt:[217,226]});
  const nb=[[213.8,30,36],[214.6,54,0],[215.6,-70,-44],[216.6,10,0],[217.6,44,-3],[218.5,-30,48],[219.4,60,4],[220.6,-10,-40]];nb.forEach(([t,f,l],i)=>{const[c,q]=at(t),p=c.clone().addScaledVector(q,f).add(new THREE.Vector3(-q.z*l,0,q.x*l));Math.abs(l)>12?(FX.splash(H,p.clone().setY(0),t,115,1.3),booms.push([t,p,1,H,1])):bang(H,p.clone().setY(11),t,1);
    const g=i*.7,X=p.x,Y=-p.z;flight(H,'val',[M(X+2600+i*120,Y+1500,2500),M(X+1300,Y+900+i*40,2350),M(X+620,Y+420,1450),M(X+110,Y+80,330),M(X-160,Y-90,120),M(X-900,Y-500,140),M(X-2600,Y-1100-i*90,520)],t-7.2,t+5.2,{sc:2.3});bomb(H,M(X+104,Y+76,320),p.clone().setY(8),t-1.1,t,3)});
  HA([P(1010,-690),P(612,-772),P(381,-768),P(-100,-765),[130,-890],[-170,-1115],[-420,-1330],[-560,-1430]].map(q=>[q[0],q[1],14]),{t0:203,t1:208.5,end:213.5,w:30,c:'#2f78b8'});
  // 撃墜される艦爆
  {const p=[[1500,900,1500],[900,300,1050],[300,-250,560],[-60,-560,170],[-170,-690,0]].map(q=>M(...q));flight(H,'val',p,208.5,216.4,{sc:2.4});const c=new THREE.CatmullRomCurve3(p,false,'centripetal');FX.add(H,Array.from({length:8},(_,i)=>c.getPointAt(i/7)),{mode:0,t0:210,t1:216.4,ptt:[208.5,216.4],life:7,rise:8,s0:9,s1:44,spread:5,n:260,heat:2.4,glow:5,op:.7,area:[1,1,1]});FX.splash(H,p[4],216.4,60,.9);bang(H,p[4],216.4,.7)}
  FX.smoke(H,M(-1450,400,14),212,300,.7);FX.fire(H,M(-1452,410,12),212,300,1);
  // 乾ドック
  const d=(t,a,l,s,fx=1)=>{const p=dd(a,l),X=p[0],Y=p[1];bang(H,M(X,Y,4),t,s);flight(H,'val',[M(X+2500,Y+2300,2600),M(X+1200,Y+1300,2400),M(X+560,Y+640,1450),M(X+100,Y+120,340),M(X-150,Y-170,130),M(X-800,Y-1000,160),M(X-2100,Y-2500,560)],t-7.2,t+5.2,{sc:2.3});bomb(H,M(X+94,Y+112,320),M(X,Y,4),t-1.1,t,3)};
  d(229.4,60,9,.8);d(230.6,240,-3,1);d(231.6,270,6,1);d(233,230,30,1);d(236.4,300,-40,1.1);
  const cd=dd(255,0);FX.smoke(H,M(cd[0],cd[1],0),230.6,300,1.35,{n:220,heat:1.3});FX.fire(H,M(cd[0],cd[1],-1),230.6,300,1.7,{n:90,area:[30,2,30]});for(let i=0;i<3;i++)bang(H,M(cd[0]+i*8-8,cd[1]+i*9-9,2),234.4+i*1.7,.8+.2*i);
  const SB=[-345+.36*38,-1439-.933*38];d(232.4,-330,30,.1);bang(H,M(SB[0]-6,SB[1]+30,12),232.4,.9);FX.smoke(H,M(SB[0]-6,SB[1]+20,12),232.4,300,1.1,{n:190,heat:1.2});FX.fire(H,M(SB[0]-6,SB[1]+20,12),232.4,300,1.9,{n:80,area:[14,1,26]});
  const S0=M(SB[0],SB[1],12);FX.add(H,S0,{mode:1,t0:240,t1:240,dur:.3,life:6.5,rise:170,spread:92,s0:42,s1:140,n:340,heat:3.6,glow:4,op:.92,colA:'#4a433b',colB:'#1e1916',grow:.5});FX.add(H,S0,{mode:4,t0:240,t1:240,dur:.15,life:5.5,spread:175,s0:4.5,s1:2,n:200,heat:2.6,glow:7,op:1});FX.add(H,S0,{mode:4,t0:240,t1:240,dur:.5,life:5.5,spread:135,s0:4,s1:15,n:220,heat:0,glow:4,op:.8,colA:'#d8d2c4',colB:'#a49c8e'});FX.ring(H,S0,240.1,260);booms.push([240,S0,4.5,H]);
  // 残骸の帰投
  for(let i=0;i<4;i++)flight(H,i%2?'val':'zero',[M(-1500+i*400,-3000,700),M(-600+i*200,-200,1000),M(800,2400,1400),M(2600,6000,1900)],243+i*2.4,262+i*2.4,{sc:2.3,off:Vf(3,46,5)});
}

/* ---------- 地名などのラベル ---------- */
const LBL=[];
const PLACE=[['真珠湾',-300,0,900,'isl','b'],['ホイラー飛行場',-7980,13180,900,'isl'],['ヒッカム飛行場',900,-3150,300,'isl'],['カネオヘ基地',19700,9525,500,'isl'],['エヴァ飛行場',-8290,-4320,400,'isl'],['オパナ・レーダー',-5180,35550,700,'isl'],['ホノルル',10570,-6530,400,'isl'],['フォード島',...UV(-150,60),20,'geo','b'],['海軍工廠',420,-1330,40,'geo'],['1010ドック',310,-1085,25,'dock'],['潜水艦基地',1480,-640,30,'geo'],['燃料タンク群',1860,-520,30,'geo'],['ヒッカム飛行場',900,-3150,30,'geo'],['ホスピタル・ポイント',-640,-1610,20,'geo'],['東入江',900,1500,5,'geo'],['中央入江',-1650,900,5,'geo'],['湾口へ',-1050,-2900,5,'geo'],['格納庫',...UV(-800,-400),30,'fi'],['第1乾ドック',30,-1330,30,'dock'],['浮きドック',-345,-1439,30,'dock']];
const G_ROW=['CA','NEO','MD','OK','TN','WV','AZ','VES','NV'],G_WEST=['TAN','UT','RAL','DET'],G_DOCK=['PA','HEL','OGL','HON','NOR','SFR','SHAW','CAS'],G_ALL=[...G_ROW,'UT','RAL','PA','HEL','OGL','SHAW','CUR','CAS'];
/* ---------- カメラ割り ---------- */
const v3=a=>M(a[0],a[1],a[2]),es=k=>k*k*(3-2*k);
const dolly=(p0,p1,t0,t1,e=1)=>k=>{const q=e?mix(k,es(k),.6):k;return[v3(p0).lerp(v3(p1),q),v3(t0).lerp(v3(t1),q)]};
const orb=(c,r0,r1,a0,a1,h0,h1,c2)=>k=>{const q=mix(k,es(k),.5),a=mix(a0,a1,q)*D2R,r=mix(r0,r1,q),h=mix(h0,h1,q),cc=c2?c.map((x,i)=>mix(x,c2[i],q)):c;return[M(cc[0]+Math.cos(a)*r,cc[1]+Math.sin(a)*r,h),v3(cc)]};
const u3=(u,v,h)=>[...UV(u,v),h];
const SHOTS=[
[0,9,'sea',36,dolly([-1500,-2100,820],[-700,-1500,430],[-500,-350,0],[-200,-350,0]),['cv']],
[9,17,'sea',42,dolly([228,-66,40],[176,-84,29],[20,-4,25],[-10,0,27])],
[17,24,'sea',40,(k,T)=>{const p=planeAt(FXchase,T).p.clone();return[p.clone().add(M(mix(30,46,k),mix(-34,-52,k),mix(5,12,k))),p.add(M(4,8,-2))]}],
[24,30,'sea',44,(k,T)=>{const p=planeAt(FORM[1],T).p.clone();return[p.clone().add(M(mix(150,210,k),mix(-170,-110,k),mix(34,58,k))),p.add(M(-60,120,-14))]}],
[30,35.6,'ward',34,dolly([330,-90,34],[290,-80,24],[40,20,6],[90,40,4])],
[35.6,40,'ward',36,dolly([20,330,60],[80,300,80],[180,50,8],[190,60,8])],
[40,53,'island',40,dolly([22000,92000,36000],[2000,76000,38000],[-4000,34000,0],[-9000,20000,0]),['isl']],
[53,66,'island',40,dolly([-52000,-26000,40000],[-31000,-31000,26000],[-9000,12000,0],[-3000,1500,0]),['isl']],
[66,76,'harbor',40,orb([350,-250,0],5200,3500,-118,-78,2600,1750),['geo']],
[76,90,'harbor',38,dolly(u3(-620,-1120,190),u3(1180,-1060,150),u3(-60,-600,10),u3(840,-600,10),0),G_ROW],
[90,98,'harbor',38,dolly([-760,-820,300],[-330,-700,260],[-120,-1330,0],[250,-1230,0]),['dock',...G_DOCK]],
[98,104.5,'harbor',46,dolly([-1330,-980,210],[-1160,-1010,120],u3(-800,-200,190),u3(-800,-300,70)),['fi']],
[104.5,112,'harbor',40,dolly([60,-1080,120],[-220,-1140,170],u3(-820,-330,60),u3(-700,-300,60)),['fi']],
[112,118,'harbor',38,dolly([-1050,1650,420],[-820,1330,260],[-330,520,10],[-180,560,10]),G_WEST],
[118,121,'harbor',38,dolly([-640,820,70],[-560,850,60],[-230,540,8],[-220,560,8]),['UT','RAL']],
[121,125,'harbor',38,dolly([40,-740,130],[90,-790,90],[330,-1040,6],[340,-1050,8]),['HEL','OGL']],
[125,129.6,'harbor',42,dolly([2900,-2300,900],[2350,-1750,560],[1000,-420,0],[900,-330,0]),['OK','WV','CA','NV','AZ']],
[129.6,134.3,'harbor',50,(k,T)=>{const a=planeAt(TF,T),p=a.p.clone(),f=new THREE.Vector3(1,0,0).applyQuaternion(a.q);f.y=0;f.normalize();return[p.clone().addScaledVector(f,-mix(84,62,k)).add(new THREE.Vector3(f.z*20,mix(24,15,k),-f.x*20)),p.clone().addScaledVector(f,240).setY(p.y*.55)]}],
[134.3,139.2,'harbor',42,dolly([1130,-820,210],[960,-560,120],[880,-440,0],[740,-250,0]),['OK','WV']],
[139.2,148.6,'harbor',38,orb(u3(480,-630,14),430,520,-84,-40,60,110),['OK','WV','MD','TN']],
[148.6,158,'harbor',36,orb(u3(381,-630,4),300,250,-78,-100,95,60),['OK','MD']],
[158,161.5,'harbor',44,(k,T)=>{const p=planeAt(LB[0],T).p.clone(),b=UV(mix(300,150,k),-190);return[p.clone().add(M(b[0],b[1],mix(46,96,k))),p.add(M(...UV(-150,30),-14))]}],
[161.5,165.8,'harbor',46,(k,T)=>{const p=planeAt(LB[0],T).p.clone();const b=UV(-310,-190);return[p.clone().add(M(b[0]*mix(1,.8,k),b[1]*mix(1,.8,k),mix(210,170,k))),p.add(M(...UV(330,30),-190))]}],
[165.8,171.3,'harbor',50,(k,T)=>{const p=bombAt(AB,T).clone(),b=UV(-30,-9),d=_d.clone();return[p.clone().addScaledVector(d,-46).add(M(b[0]*.3,b[1]*.3,15)),p.clone().addScaledVector(d,260)]}],
[171.3,179.5,'harbor',40,dolly(u3(560,-1370,95),u3(500,-1520,170),u3(790,-600,50),u3(770,-600,200)),['AZ']],
[179.5,186,'harbor',36,orb(u3(815,-600,10),330,290,118,84,120,95),['AZ','VES']],
[186,193,'harbor',42,orb([600,-200,40],2300,2050,-55,-25,620,760),['OK','WV','CA','AZ','UT','HLM']],
[193,200,'harbor',38,dolly([-1120,-60,120],[-1160,20,72],[-1000,330,4],[-1130,325,6]),['MON','CUR','midget2']],
[200,206,'island',40,dolly([46000,54000,33000],[33000,38000,25000],[9000,9000,0],[5000,3000,0]),['isl']],
[206,214,'harbor',38,(k,T)=>{const s=NV.pos||NV.home,a=mix(-52,-88,k)*D2R;return[s.clone().add(M(Math.cos(a)*mix(560,430,k),Math.sin(a)*mix(560,430,k),mix(190,100,k))),s.clone().add(M(...UV(-20,40),22))]},['NV','AZ','WV']],
[214,220.4,'harbor',42,(k,T)=>{const s=NV.pos||NV.home,a=mix(-78,-48,k)*D2R;return[s.clone().add(M(Math.cos(a)*430,Math.sin(a)*430,mix(125,170,k))),s.clone().setY(40)]},['NV']],
[220.4,227,'harbor',38,orb([-600,-1450,14],420,520,150,118,90,190),['NV','SHAW']],
[227,234.6,'harbor',40,dolly([-330,-1040,260],[-250,-1130,170],[40,-1400,0],[60,-1460,0]),['PA','CAS','SHAW']],
[234.6,239.4,'harbor',38,dolly([210,-1700,90],[180,-1660,70],[70,-1480,0],[60,-1470,4]),['CAS','DOW','PA']],
[239.4,249,'harbor',40,dolly([-640,-985,46],[-700,-930,70],[-335,-1470,50],[-330,-1470,75]),['SHAW']],
[249,276,'harbor',40,orb([350,-420,0],2700,3300,-150,-60,1000,1500),G_ALL,1]];
