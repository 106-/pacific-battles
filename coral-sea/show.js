'use strict';
/* 珊瑚海海戦：T(秒)だけで全状態が決まる。CLOCK は [T, 5月の日付, 時, 分] */
const TOTAL=306,D2R=Math.PI/180;
const CH=[[0,'ポートモレスビーへ','5月1日〜4日 MO作戦の始まり'],[28,'ツラギ空襲','5月4日 ヨークタウン隊の攻撃'],[54,'すれ違う空母','5月5日〜6日 約130kmまで接近'],[78,'誤認された給油艦','5月7日午前 ネオショーとシムス'],[106,'祥鳳、沈む','5月7日 午前11時10分〜35分'],[138,'連合軍の巡洋艦部隊','5月7日午後 陸上攻撃機の空襲'],[148,'夕闇の攻撃隊','5月7日 日没前後'],[166,'互いに発見','5月8日 午前8時20分'],[186,'翔鶴への攻撃','5月8日 午前10時57分〜11時30分'],[216,'レキシントンとヨークタウン','5月8日 午前11時13分〜27分'],[250,'見えない火','5月8日 午後0時47分〜3時25分'],[264,'レキシントンの最期','5月8日 午後5時7分〜7時52分'],[284,'海戦のあと','5月9日以降']];
const CLOCK=[[0,1,12,0],[27.9,4,6,0],[28,4,8,15],[53.9,4,15,0],[54,4,20,0],[69,6,19,0],[74,6,21,0],[77.9,7,6,0],[78,7,9,10],[88,7,11,15],[105.9,7,11,50],[106,7,11,8],[116,7,11,18],[128,7,11,30],[137.9,7,11,37],[138,7,14,28],[147.9,7,14,45],[148,7,17,47],[165.9,7,19,5],[166,8,6,30],[173,8,8,20],[185.9,8,10,30],[186,8,10,50],[195,8,10,57],[207,8,11,30],[215.9,8,12,5],[216,8,11,8],[226,8,11,20],[234,8,11,27],[249.9,8,12,40],[250,8,12,46],[254,8,12,47],[254.9,8,12,49],[256.6,8,14,41],[257.5,8,14,42],[258.4,8,14,44],[259.8,8,15,24],[260.6,8,15,25],[263.9,8,15,40],[264,8,17,7],[273,8,19,10],[276,8,19,16],[282,8,19,50],[283.9,8,19,54],[284,9,0,0],[306,11,12,0]].map(q=>[q[0],(q[1]-1)*1440+q[2]*60+q[3]]);
const CAP=[[.8,8.6,'1942年5月。日本軍は、オーストラリアの目の前にあるポートモレスビーを海から攻略しようとしていた。'],[9,17.8,'ラバウルから攻略船団、護衛に軽空母・祥鳳。東からは、空母・翔鶴と瑞鶴の機動部隊が回り込む。'],[18.2,27.4,'暗号解読で計画をつかんだ米軍は、空母ヨークタウンとレキシントンを珊瑚海に送っていた。'],
[28.8,34,'5月3日、日本軍がソロモン諸島のツラギに上陸。その翌朝、ヨークタウンの攻撃隊が現れた。'],[34.4,40.6,'延べ60機が3回にわたって泊地を襲う。日本側に、上空を守る戦闘機はいなかった。'],[41,47,'駆逐艦・菊月は致命傷を負い、浅瀬に乗り上げた。掃海艇など3隻も沈んだ。'],[47.4,53.6,'この空襲で、日本側は米空母が珊瑚海にいることを知る。'],
[54.6,61.6,'翔鶴と瑞鶴は、ソロモン諸島の東を回って珊瑚海に入った。米空母2隻は南で合流し、給油を続けていた。'],[62,69,'5月6日、日本の飛行艇が米艦隊を発見。機動部隊は南へ急ぐ。'],[69.4,77.4,'その夜、両軍は約130キロまで近づいた。だが互いに気づかないまま、日本側が針路を変えて離れていった。'],
[78.8,85,'5月7日朝、日本の索敵機が「空母1、巡洋艦1」と報告する。実際は、給油艦ネオショーと駆逐艦シムスだった。'],[85.4,89.6,'攻撃隊78機のうち、急降下爆撃機36機が2隻に向かう。'],[90,95,'シムスは爆弾3発を受けて折れ、沈没。192人の乗員のうち、救助されたのは14人だった。'],[95.4,105.4,'ネオショーは爆弾7発と体当たりを受けながら4日間漂流し、5月11日に味方の手で処分された。'],
[106.8,112.6,'同じ頃、米軍も誤報に動かされていた。「空母2隻」を追った93機が見つけたのは、軽空母・祥鳳だった。'],[113,118.6,'午前11時10分、攻撃開始。上空を守る日本の戦闘機は、わずか6機。'],[119,126.4,'レキシントン隊の爆弾2発と魚雷5本が命中し、祥鳳は動けなくなる。'],[126.8,131.4,'続くヨークタウン隊も、爆弾11発前後と魚雷2本以上を命中させた。'],[131.8,137.6,'午前11時35分、祥鳳は沈没。834人のうち、救助されたのは203人だった。'],
[138.6,143,'午後、ポートモレスビーへの道をふさぐ米豪の巡洋艦部隊を、ラバウルの陸上攻撃機が襲う。'],[143.4,147.6,'豪重巡オーストラリアなど全艦が、魚雷と爆弾をかわしきった。'],
[148.8,154.6,'夕方、日本の機動部隊は27機を送り出す。だが厚い雲の中で敵を見失い、逆にワイルドキャットに襲われた。'],[155,158.6,'雷撃機を中心に8機前後が撃墜される。'],[159,165.6,'日没後、一部の機は米空母を味方と取り違えて近づき、対空砲火で追い払われた。'],
[166.8,172.8,'5月8日、夜明けとともに両軍が索敵機を放つ。'],[173.2,178.8,'午前8時20分、米機が翔鶴と瑞鶴を発見。その2分後、日本機も米空母を見つけた。'],[179.2,185.4,'距離およそ390キロ。双方の攻撃隊が、ほぼ同時に発進した。'],
[186.8,191.6,'日本の空母の上には厚い雲。瑞鶴はスコールの中へ逃げ込み、翔鶴だけが残された。'],[192,197.6,'午前10時57分、ヨークタウン隊の急降下爆撃。450キロ爆弾2発が翔鶴に命中する。'],[198,203.4,'飛行甲板は壊れ、発着艦ができなくなった。一方、雷撃機の魚雷はすべて外れた。'],[203.8,209,'午前11時30分、レキシントン隊がさらに1発を命中させた。'],[209.4,215.6,'翔鶴の死傷者は223人。火災を消し止め、戦場を離れた。'],
[216.8,221.6,'その頃、日本の攻撃隊69機が米空母に迫っていた。こちらの空は、よく晴れている。'],[222,227.4,'午前11時20分、左右からの挟み撃ちで、魚雷2本がレキシントンの左舷に命中。'],[227.8,232.8,'爆弾も2発。火災が起きたが、艦はまだ走ることができた。'],[233.2,239.6,'ヨークタウンには爆弾1発。飛行甲板を貫いて艦内で爆発し、66人が死傷した。'],[240,249.4,'11時40分ごろ攻撃は終わる。傾きを直したレキシントンは、帰ってきた艦載機の収容を始めた。'],
[250.6,256.4,'しかし艦内では、魚雷で傷んだタンクからガソリンの気化ガスが漏れていた。午後0時47分、爆発。'],[256.8,263.6,'午後2時42分、3時25分と爆発が続き、火災は手に負えなくなる。'],
[264.8,271.6,'午後5時7分、総員退艦。2,735人が周囲の艦に救助され、216人が命を落とした。'],[272,277.6,'日没後、駆逐艦フェルプスが魚雷を撃ち込む。'],[278,283.6,'午後7時52分、レキシントンは珊瑚海に沈んだ。'],
[284.8,292.6,'空母の援護を失った日本軍は、ポートモレスビーへの上陸を延期した。開戦以来、初めて止まった進攻だった。'],[293,299.6,'沈めた艦の大きさでは日本が上回った。だが、作戦の目的を果たせなかったのも日本だった。'],[300,305.4,'損傷した翔鶴と、搭乗員を失った瑞鶴は、1か月後のミッドウェー海戦に加われなかった。']];
const EV=[[41.4,'駆逐艦 菊月 大破'],[90.4,'シムス 爆弾命中'],[96.6,'ネオショー 爆弾命中'],[117.4,'祥鳳 爆弾命中'],[121,'祥鳳 魚雷命中'],[134,'祥鳳 沈没'],[195.4,'翔鶴 爆弾命中'],[207,'翔鶴 3発目の命中'],[226.2,'レキシントン 魚雷命中'],[229.4,'レキシントン 爆弾命中'],[234.2,'ヨークタウン 爆弾命中'],[254,'レキシントン 艦内爆発'],[276,'フェルプスの魚雷命中'],[282,'レキシントン 沈没']];
/* ---- 舞台ごとの設定：k=海面の種類 mood=天候 fd=霞 c=戦術図の中心 R=その範囲 ---- */
const SETC={map:{k:2,mood:'day',fd:.0000042},tul:{k:1,mood:'day',fd:.00004,c:'KIK',R:2600},gas:{k:0,mood:'day',fd:.00006,c:'NEO',R:1500},shoho:{k:0,mood:'day',fd:.00007,c:'SHO',R:2300},crace:{k:0,mood:'day',fd:.00007,c:'AUS',R:2000},dusk:{k:0,mood:'dusk',fd:.00009,c:'LX1',R:2600},jp:{k:0,mood:'over',fd:.00019,c:'SK',R:2600},us:{k:0,mood:'day',fd:.00005,c:'LX',R:2500},lex:{k:0,mood:'day',fd:.00006,c:'LX2',R:1800},sink:{k:0,mood:'dusk',fd:.00010,c:'LX3',R:1500},studio:{k:0,mood:'day',fd:.00007}};
const scene=new THREE.Scene(),S={};for(const k of ['map','tul','gas','shoho','crace','dusk','jp','us','lex','sink','studio'])S[k]=new THREE.Group();
const geoC={},getGeo=k=>geoC[k]||(geoC[k]=Models.geo[k]());
const ships=[],byId={};
function mk(k,cast=true){const r=getGeo(k),o=new THREE.Group(),m=new THREE.Mesh(r.g,shipMat);m.castShadow=cast;m.receiveShadow=true;o.add(m);if(r.l){const l=new THREE.LineSegments(r.l,lineMat);o.add(l);o.userData.l=l}return o}
function ship(set,id,k,x,y,ang,o={}){const g=new THREE.Group(),b=new THREE.Group();g.add(b);const keys=Array.isArray(k)?k:[k];const parts=keys.map(q=>{const m=mk(q);b.add(m);return m});g.position.copy(M(x,y,0));g.rotation.y=ang*D2R;set.add(g);const s={id,g,b,parts,x,y,ang,home:M(x,y),set,k:keys[0],L:o.L||150,...o};if(o.path){s.curve=new THREE.CatmullRomCurve3(o.path.map(p=>M(p[0],p[1])),false,'centripetal')}s.ph=ships.length*2.4;ships.push(s);if(id)byId[id]=s;return s}
const keyv=(K,T)=>{if(T<=K[0][0])return K[0];for(let i=0;i<K.length-1;i++)if(T<K[i+1][0]){const a=K[i],b=K[i+1],t=sst(a[0],b[0],T);return a.map((v,j)=>mix(v,b[j],t))}return K[K.length-1]};
/* 位置と向き（描画せずに任意時刻を計算できる） */
function poseAt(s,T){let p=s.home,a=s.ang*D2R;if(s.curve){const k=clamp((T-s.pt[0])/(s.pt[1]-s.pt[0])),kk=s.lin===0?sst(0,1,k):k;p=s.curve.getPointAt(kk);const t=s.curve.getTangentAt(clamp(kk,.001,.999));a=Math.atan2(-t.z,t.x)}return{p,a}}
const loc=(q,f,l,h=0)=>new THREE.Vector3(q.p.x+Math.cos(q.a)*f+Math.sin(q.a)*l,h,q.p.z-Math.sin(q.a)*f+Math.cos(q.a)*l); // f=前後 l=右舷側
function shipState(s,T){if(s.hr){tokenState(s);return}const o=poseAt(s,T);s.pos=o.p;s.a=o.a;const q=s.keys?keyv(s.keys,T):[0,0,0,0];s.g.position.set(o.p.x,-q[2],o.p.z);s.g.rotation.set(0,o.a,0);let r=q[1]*D2R,z=(q[3]||0)*D2R;const sea=s.set!==S.tul,L=s.L||150,w=U.uW.value;r+=Math.sin(w*.5+s.ph)*(sea?.9/L:.0016);z+=Math.sin(w*.62+s.ph*1.7)*(sea?.75/L:0);
  if(s.curve&&sea&&s.turn!==0){const A=poseAt(s,T-.5).a,B=poseAt(s,T+.5).a;let d=B-A;d=Math.atan2(Math.sin(d),Math.cos(d));r+=clamp(d*.55,-.09,.09)}
  s.b.rotation.set(r,0,z);s.b.position.y=s.lift||0;if(s.wake){const k=s.wk?s.wk(T):1;s.wake.material.uniforms.k.value=k;s.wake.visible=k>.02}if(s.upd)s.upd(T)}
const wake=(s,L,B,ln)=>{s.wake=FX.wake(L,B,ln);s.wake.position.x=L/2;s.g.add(s.wake);return s};
/* ---- 航空機 ---- */
const PL={},flights=[];
const TY=['kateT','kateN','val','valN','zero','sbd','sbdN','tbd','tbdN','f4f','betty'],JPT=/kate|val|zero|betty/;
function initPlanes(){for(const k of TY){const m=new THREE.InstancedMesh(Models.air[k](),shipMat,90);m.castShadow=true;m.frustumCulled=false;m.count=0;scene.add(m);PL[k]=m}
  const pg=new THREE.CircleGeometry(1.62,20).rotateY(Math.PI/2).translate(4.95,0,0),pm=new THREE.MeshBasicMaterial({color:'#aeb4b2',transparent:true,opacity:.17,side:THREE.DoubleSide,depthWrite:false});PL.prop=new THREE.InstancedMesh(pg,pm,330);PL.prop.frustumCulled=false;PL.prop.renderOrder=3;scene.add(PL.prop);
  const bomb=(()=>{const g=new Models.G();g.tube([-1.4,0,0],[1.1,0,0],.22,'#4a5156',10,.22);g.tube([1.1,0,0],[1.9,0,0],.22,'#4a5156',10,.02);g.box(-1.6,-.4,0,.6,.8,.05,'#6b7276');g.box(-1.6,-.03,0,.6,.06,.8,'#6b7276');return g.geo().g})();PL.bomb=new THREE.InstancedMesh(bomb,shipMat,40);PL.bomb.frustumCulled=false;scene.add(PL.bomb);const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(new Float32Array(27),3));PL.nav=new THREE.Points(ng,new THREE.PointsMaterial({color:new THREE.Color(5,3.4,1.8),size:3.2,sizeAttenuation:false,transparent:true,depthWrite:false}));PL.nav.frustumCulled=false;PL.nav.renderOrder=3;scene.add(PL.nav)}
/* 日没後に近づく艦爆の航法灯 */
function updNav(T,on){PL.nav.visible=on&&DV&&T>=DV.t0&&T<=DV.t1;if(!PL.nav.visible)return;const p=PL.nav.geometry.attributes.position;let i=0;for(let k=0;k<3;k++){for(const z of[-14,0,14]){planeAt(DV,T,k);_s.set(z?0:-9,2,z).applyQuaternion(_q).add(_p);p.setXYZ(i++,_s.x,_s.y,_s.z)}}p.needsUpdate=true}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
function flight(set,ty,pts,t0,t1,o={}){const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'),n=120,tb=[],X=new THREE.Vector3(),Y=new THREE.Vector3(),Z=new THREE.Vector3();const T=[];for(let i=0;i<=n;i++)T.push(c.getTangentAt(i/n));for(let i=0;i<=n;i++){const p=c.getPointAt(i/n),a=T[Math.max(0,i-4)],b=T[Math.min(n,i+4)];X.copy(T[i]);const turn=Math.atan2(a.x*b.z-a.z*b.x,a.x*b.x+a.z*b.z);Z.set(-X.z,0,X.x);if(Z.lengthSq()<1e-4)Z.set(0,0,1);Z.normalize();Y.crossVectors(Z,X).normalize();const m=new THREE.Matrix4().makeBasis(X,Y,Z),q=new THREE.Quaternion().setFromRotationMatrix(m);q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),clamp(turn*(o.bank||1.7),-1,1)));tb.push([p,q])}
  const off=o.off||[[0,0,0]];const f={set,ty,tb,t0,t1,sc:o.sc||2.4,off,ease:o.ease||1,n,drop:o.drop,ty2:o.ty2};flights.push(f);return f}
function planeAt(f,T,k=0){const u=clamp((T-f.t0)/(f.t1-f.t0))**f.ease*f.n,i=Math.min(f.n-1,Math.floor(u)),a=f.tb[i],b=f.tb[i+1];_p.lerpVectors(a[0],b[0],u-i);_q.slerpQuaternions(a[1],b[1],u-i);const o=f.off[k];if(o[0]||o[1]||o[2])_p.add(_s.set(o[0],o[1],o[2]).applyQuaternion(_q));return{p:_p,q:_q}}
const Vf=(n,d,h=0)=>{const a=[[0,0,0]];for(let i=1;i<n;i++){const k=Math.ceil(i/2),s=i%2?1:-1;a.push([-k*d,-k*h,s*k*d*.95])}return a};
function updPlanes(T,cur){const c={};TY.forEach(k=>c[k]=0);let pr=0;for(const f of flights){if(f.set!==cur||T<f.t0||T>f.t1)continue;const ty=f.drop&&T>f.drop?f.ty2||f.ty.replace('T','')+'N':f.ty;for(let k=0;k<f.off.length;k++){planeAt(f,T,k);_s.setScalar(f.sc);_m.compose(_p,_q,_s);const m=PL[ty];if(c[ty]<90){m.setMatrixAt(c[ty]++,_m)}if(pr<330&&ty!=='betty')PL.prop.setMatrixAt(pr++,_m)}}
  for(const k in c){PL[k].count=c[k];PL[k].instanceMatrix.needsUpdate=true;PL[k].visible=c[k]>0}PL.prop.count=pr;PL.prop.instanceMatrix.needsUpdate=true;
  let b=0;for(const q of bombs){if(q.set!==cur||T<q.t0||T>q.t1)continue;bombAt(q,T);_m.compose(_p,_q,_s.setScalar(q.sc));PL.bomb.setMatrixAt(b++,_m)}PL.bomb.count=b;PL.bomb.instanceMatrix.needsUpdate=true}
const bombs=[],_x=new THREE.Vector3(1,0,0),_d=new THREE.Vector3();
const bomb=(set,a,b,t0,t1,sc=3)=>{const q={set,a,b,t0,t1,sc};bombs.push(q);return q};
function bombAt(q,T){const k=clamp((T-q.t0)/(q.t1-q.t0));_p.lerpVectors(q.a,q.b,k);_p.y=mix(q.a.y,q.b.y,Math.pow(k,1.7));_d.subVectors(q.b,q.a);_d.y*=1.7*Math.pow(k,.7)+.02;_q.setFromUnitVectors(_x,_d.normalize());return _p}
let TF,DK,DV,DV2,YV,LX1,LX2,LX3,BOATS;const NAV=[],GV=[];
const booms=[]; // [T,位置,強さ,光]
const bang=(set,p,t,s,o={})=>{if(!o.nofx)FX.boom(set,p,t,s,o);booms.push([t,p.clone(),s,set])};
const hit=(set,p,t,h=95)=>{FX.splash(set,p,t,h,1.25);FX.boom(set,p.clone().setY(3),t,.55,{op:.6});booms.push([t,p.clone(),1.1,set,1])};

/* ---------- 立体地図の部隊：[5月1日0時からの時間, 東経, 緯度] ---------- */
const TK=[
{id:'t17',n:'米 第17任務部隊（ヨークタウン）',k:'yorktown',side:'us',c:'#4f9ed8',tr:[[0,162.2,-16.3],[60,160.6,-14.6],[80,158.8,-11.2],[92,158.9,-12.2],[104.3,160,-15],[120,159.4,-15.4],[138,158.6,-14.9],[150.4,154.35,-13.33],[158,154.0,-13.6],[168,153.9,-14.2],[176,154.5,-14.42],[180,154.9,-14.6],[186,155.45,-15.15],[196,156.2,-16.4],[214,159,-18.6],[252,163.5,-20.4]]},
{id:'t11',n:'第11任務部隊（レキシントン）',k:'lexington',side:'us',c:'#4f9ed8',end:187.9,fate:'沈没',tr:[[0,162.9,-15.9],[60,161.6,-15.4],[104.3,160.4,-14.7],[120,159.8,-15],[138,159,-14.5],[150.4,154.8,-13],[158,154.45,-13.25],[168,154.35,-13.85],[176,154.95,-14.1],[180,155.3,-14.7],[186,155.55,-15.2],[187.9,155.58,-15.25],[252,155.58,-15.25]]},
{id:'mo5',n:'機動部隊（翔鶴・瑞鶴）',k:'shokaku',pair:1,side:'jp',c:'#e04a34',tr:[[0,153.4,-1.2],[40,157.6,-2.6],[80,160.4,-4],[92,162.6,-7],[102,163.2,-10.2],[110,162.6,-11.4],[122,160.1,-10.9],[132,157.2,-9.8],[137,157.2,-11.4],[140.5,157.4,-12.9],[145,157.7,-12.6],[150,157.67,-13.3],[156,157.8,-12.9],[164,156.4,-12.2],[170,155.6,-11.1],[176.3,156.07,-11.85],[180,156,-11.5],[188,157.2,-9.9],[200,156.6,-8.2],[230,154,-5.6],[252,153,-3]]},
{id:'shh',n:'軽空母 祥鳳',k:'shoho',side:'jp',c:'#e04a34',end:155.6,fate:'沈没',tr:[[0,152.6,-1.3],[40,156,-5.4],[56,157.6,-8.4],[70,156,-7.4],[90,155.2,-7.3],[120,154.3,-8.6],[144,153.4,-9.7],[152.2,152.5,-10.05],[155.6,152.92,-10.48],[252,152.92,-10.48]]},
{id:'inv',n:'ポートモレスビー攻略船団',k:'jpcargo',side:'jp',c:'#e0843c',tr:[[0,152.2,-4.35],[86,152.25,-4.4],[98,152.75,-5.3],[120,153.1,-7.4],[140,152.9,-9.3],[152.5,152.35,-10.4],[158,152.5,-10],[176,152.9,-8.4],[210,152.6,-5.6],[252,152.25,-4.4]]},
{id:'tlg',n:'ツラギ攻略部隊',k:'jpmine',side:'jp',c:'#e0843c',tr:[[0,154.2,-5],[20,156.6,-6.6],[44,158.9,-8.6],[54,160.05,-9.2],[252,160.05,-9.2]]},
{id:'nsh',n:'ネオショー・シムス',k:'neosho',side:'us',c:'#8fc4e6',from:138,end:252,tr:[[138,158.7,-15],[152,158,-16.05],[156,158.05,-16.15],[200,157,-15.9],[252,155.6,-15.58]]},
{id:'crc',n:'米豪 巡洋艦部隊',k:'australia',side:'us',c:'#8fc4e6',from:150.4,tr:[[150.4,154.3,-13.3],[158.5,151.7,-12],[168,150.6,-12.5],[190,149.6,-13.4],[252,148.4,-15.6]]}];
const tokAt=(t,h)=>{const r=t.tr;if(h<=r[0][0])return[r[0][1],r[0][2],0];for(let i=0;i<r.length-1;i++)if(h<r[i+1][0]){const k=(h-r[i][0])/(r[i+1][0]-r[i][0]);return[mix(r[i][1],r[i+1][1],k),mix(r[i][2],r[i+1][2],k),i]}const e=r[r.length-1];return[e[1],e[2],r.length-1]};
const hrs=T=>{for(let i=CLOCK.length-1;i>=0;i--)if(T>=CLOCK[i][0]){const a=CLOCK[i],b=CLOCK[i+1]||a;return(b===a?a[1]:mix(a[1],b[1],clamp((T-a[0])/(b[0]-a[0]))))/60}return 12};
function tokenState(s){const h=U.uH.value,t=s.hr,p=tokAt(t,h),q=tokAt(t,h+1.5),b=tokAt(t,h-1.5),v=LL(p[0],p[1]);s.pos=v;s.g.visible=h>=(t.from??-1);const dx=(q[0]-b[0]),dy=(q[1]-b[1]);if(Math.hypot(dx,dy)>.004){s.a=Math.atan2(dy,dx)}s.g.rotation.y=s.a||0;const sunk=t.end&&h>t.end;s.g.position.set(v.x,sunk?-60:0,v.z);s.b.rotation.set(sunk?.5:0,0,sunk?-.16:Math.sin(U.uW.value*.7+s.ph)*.02);s.fate=sunk?t.fate:'';s.sunk=!!sunk}
/* ---------- 攻撃の部品 ---------- */
const at=(s,t,f=0,l=0,h=0)=>loc(poseAt(s,t),f,l,h);
function dive(set,ty,tg,t,az,o={}){const c=Math.cos(az*D2R),s=Math.sin(az*D2R),X=tg.x,Y=-tg.z,P=(d,l,h)=>M(X+c*d-s*l,Y+s*d+c*l,h),j=o.j||0,top=o.top||2500;
  const f=flight(set,ty,[P(2700,j*160+300,top),P(1350,j*70+120,top*.93),P(600,j*20,top*.56),P(108,0,330),P(-150,j*-12,115),P(-880,j*-60-80,125),P(-2500,j*-140-240,480)],t-7.1,t+5.4,{sc:o.sc||2.2,drop:t-1.05,bank:1.4});bomb(set,P(103,0,318),tg.clone(),t-1.05,t,3);
  if(o.miss)FX.splash(set,tg.clone().setY(0),t,o.h||105,1.2),booms.push([t,tg.clone(),1,set,1]);else if(!o.quiet)bang(set,tg,t,o.s||1);return f}
function torp(set,ty,s,off,az,t,o={}){const q=poseAt(s,t),a=at(s,t,off,0),c=Math.cos(az*D2R),n=Math.sin(az*D2R),x=a.x,y=-a.z,hw=o.hw||17,D=o.D||620,run=o.run||5.6,td=t-run-.7,P=(d,l,h)=>M(x+c*d-n*l,y+n*d+c*l,h),j=o.j||0;
  const f=flight(set,ty,[P(3600,j*300,460),P(2100,j*130,130),P(1250,j*30,32),P(D,0,18),P(210,j*8-20,36),P(-240,-60-j*20,95),P(-1300,-260-j*60,300),P(-2800,-520-j*120,560)],td-8,td+8,{sc:2.2,drop:td,bank:1.5});bomb(set,P(D,0,14),P(D-80,0,0),td,td+.7,2.5);FX.splash(set,P(D-80,0,0),td+.65,13,.3);FX.track(set,P(D-80,0),P(o.miss?-700:hw,0),td+.7,o.miss?t+6:t,7,9);if(!o.miss)hit(set,P(hw+3,0,0),t,o.h||110);return f}
const shipFire=(s,t0,t1,f,l,h,sm,fr,o={},t2=9e3)=>{const pth=Array.from({length:8},(_,i)=>at(s,mix(t0,t1,i/7),f,l,h));if(sm)FX.smoke(s.set,pth,t0,t2,sm,{ptt:[t0,t1],n:200,heat:.6,...o});if(fr)FX.fire(s.set,pth.map(p=>p.clone().setY(h-1)),t0,t2,fr,{ptt:[t0,t1],n:56,glow:1.7})};
/* 撃墜され、炎を引いて落ちる機 */
function crash(set,ty,pts,t0,t1,o={}){flight(set,ty,pts,t0,t1,{sc:o.sc||2.2,bank:.4});const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'),b=o.b??.25;FX.add(set,Array.from({length:8},(_,i)=>c.getPointAt(mix(b,1,i/7))),{mode:0,t0:mix(t0,t1,b),t1,ptt:[mix(t0,t1,b),t1],life:6,rise:8,s0:7,s1:36,spread:5,n:260,heat:2.2,glow:4,op:.72,area:[1,1,1]});const e=pts[pts.length-1];FX.splash(set,e,t1,52,.8);bang(set,e,t1,.55)}
const sq=(s,L,B,t0,t1,w=B*.62)=>{FX.trail(s.set,t=>poseAt(s,t),t0,t1,w,L);wake(s,L,B,1.25);return s};
const flak=(set,t0,t1,n,c,a,o={})=>FX.add(set,M(...c),{mode:3,t0,t1,life:7,n,area:a,s0:8,s1:40,heat:1.6,glow:5,op:.82,colA:'#2b2b2c',colB:'#19191a',wind:[-5,0,3],...o});
const guns=(set,L)=>FX.tracers(set,L.map(([s,t0,t1,n])=>({p:at(s,(t0+t1)/2,0,0,20),n,t0,t1})));
const clouds=(set,c,a,n,s0,s1,o={})=>FX.add(set,M(...c),{mode:5,n,area:a,s0,s1,op:.8,colA:'#cfd4d4',colB:'#cfd4d4',...o});
let SK,SH,LX,YK,NEO;const CHS={};
/* ---------- 組み立て ---------- */
function build(){
  const us=o=>({side:'us',top:50,...o}),jp=o=>({side:'jp',top:44,...o});
  // ■ 立体地図
  for(const t of TK){const sc=t.k==='jpcargo'||t.k==='jpmine'||t.k==='neosho'||t.k==='australia'?17:15,s=ship(S.map,'m_'+t.id,t.k,0,0,0,{name:t.n,side:t.side,top:900,L:250,hr:t});s.g.scale.setScalar(sc);s.g.traverse(o=>{if(o.isMesh)o.castShadow=false});if(t.pair){const m=mk(t.k,false);m.position.set(-120,0,95);s.b.add(m)}if(t.id==='inv')for(const[x,z]of[[-160,60],[-40,130],[-230,-50]]){const m=mk('jpcargo',false);m.position.set(x,0,z);s.b.add(m)}
    const P=[],r=t.tr;for(let h=r[0][0];h<=(t.end??252);h+=1.5){const p=tokAt(t,h);P.push([h,LL(p[0],p[1])])}FX.path(S.map,P,t.c)}
  const AR=(p,o)=>FX.arrow(S.map,p.map(q=>LL(q[0],q[1],q[2]||900)),{w:520,dt:false,...o});
  AR([[152.5,-5],[153.2,-7.5],[152.7,-10],[151.9,-11.4],[149.5,-11.3],[147.35,-9.9]],{t0:9.5,t1:16,end:27.5,c:'#e0843c'});AR([[153.6,-1.4],[158.5,-3.2],[162.8,-7],[163.1,-11],[159.5,-11.6],[156.5,-12.4]],{t0:11,t1:17.5,end:27.5});AR([[162.6,-16.8],[160,-15.6],[157.6,-13.8]],{t0:18.6,t1:23,end:27.5,c:'#2f78b8'});AR([[162.9,-15.6],[161,-14.4],[158.6,-12.8]],{t0:19.4,t1:23.6,end:27.5,c:'#2f78b8',w:420});
  AR([[154.75,-14.1,1200],[155.1,-13.3,2600],[155.6,-12.5,2400],[155.98,-12,1000]],{t0:179,t1:184.6,end:186,c:'#2f78b8',w:330});AR([[156.3,-12,1200],[156.05,-12.8,2600],[155.4,-13.7,2400],[154.95,-14.2,1000]],{t0:179.4,t1:184.8,end:186,w:330});
  flight(S.map,'sbd',[LL(154.75,-14.1,2600),LL(155.1,-13.3,3700),LL(155.6,-12.5,3500),LL(156,-12,2200)],179.5,186,{sc:38,off:Vf(7,900,40)});flight(S.map,'val',[LL(156.3,-12,2600),LL(156.05,-12.8,3700),LL(155.4,-13.7,3500),LL(154.95,-14.2,2200)],179.9,186.4,{sc:38,off:Vf(7,900,40)});
  AR([[156.2,-11.2],[157.2,-9.4],[156.4,-7.6],[154.4,-5.4]],{t0:285.4,t1:290,end:305});AR([[152.6,-9.6],[153,-7.4],[152.6,-5.2]],{t0:286,t1:290.4,end:305,c:'#e0843c',w:460});AR([[155.6,-15.8],[157.4,-17.4],[160.4,-18.9]],{t0:286.4,t1:291,end:305,c:'#2f78b8'});
  FX.smoke(S.map,LL(155.58,-15.25,60),284,400,9,{n:80,rise:2200,life:14,wind:[-190,0,120],heat:.5});FX.smoke(S.map,LL(152.92,-10.48,60),284,400,8,{n:70,rise:1900,life:14,wind:[-190,0,120],heat:.5});
  // ■ ツラギ泊地
  {const T=S.tul,k=ship(T,'KIK','jpdd',-650,1880,150,jp({name:'駆逐艦 菊月',L:118,top:28,fate:'座礁・全損',ft:47,path:[[-650,1880],[-560,1930],[-440,1945]],pt:[41,50],turn:0,keys:[[41.2,0,0,0],[43.5,-9,1.4,-1],[50,-13,2.2,-1.4]]}));k.ang=150;
    const o=ship(T,'OKI','jpmine',-1000,2200,200,jp({name:'敷設艦 沖島',L:124,top:34})),kk=ship(T,'KOE','jpcargo',-150,2350,215,jp({name:'輸送船 高栄丸',L:128,top:34}));ship(T,'YUZ','jpdd',-820,2000,152,jp({name:'駆逐艦 夕月',L:118,top:28}));const w1=ship(T,'WA1','jpmine',620,1650,250,jp({name:'特設掃海艇',L:50,top:24,fate:'沈没',ft:47,keys:[[44.2,0,0,0],[46,16,3,3],[51,38,9,7]]}));w1.b.scale.setScalar(.5);const w2=ship(T,'WA2','jpmine',1050,1240,270,jp({L:50,keys:[[46.4,0,0,0],[48,-20,3,-3],[53,-44,10,-7]]}));w2.b.scale.setScalar(.5);
    const G=[-560,1930];[[37.2,M(-150+60,2350+70,0),1],[38.4,at(kk,0,-20,34),1],[39.6,M(-1010,2290,0),1],[40.4,M(-700,1830,0),1],[41.4,at(k,41.4,-20,0,8),0],[42.6,at(k,42.6,46,30),1],[43.4,M(-880,2060,0),1],[44.2,at(w1,0,0,0,5),0],[46.4,at(w2,0,0,0,5),0]].forEach(([t,p,m],i)=>dive(T,'sbd',p,t,205+(i%4)*14,{miss:m,j:(i%3)-1,s:.8,top:2300}));
    flight(T,'sbd',[M(-5200,-3800,2500),M(-3400,-1900,2400),M(-1900,300,2350),M(200,2600,2300),M(2600,4200,2300)],28,44,{sc:2.4,off:Vf(9,46,3)});
    for(let i=0;i<4;i++)torp(T,'tbd',[o,kk,o,kk][i],[-10,20,-30,-25][i],-62+i*7,48.4+i*.8,{miss:i!==3,j:i-1.5,hw:9,h:80,D:560});shipFire(k,41.5,50,-20,0,8,.95,1.1,{wind:[-9,0,-5]});FX.smoke(T,M(620,1650,4),44.3,56,.6,{wind:[-9,0,-5]});FX.smoke(T,M(1050,1240,4),46.5,58,.6,{wind:[-9,0,-5]});FX.oil(T,M(620,1650),130,45,900,12);guns(T,[[k,34,41,8],[o,34,54,14],[kk,35,54,8]]);flak(T,35,54,90,[-500,2100,500],[1300,220,900]);clouds(T,[1500,6000,2200],[16000,260,9000],70,900,2200,{op:.55})}
  // ■ ネオショーとシムス
  {const G=S.gas;NEO=sq(ship(G,'NEO','neosho',0,0,0,us({name:'給油艦 ネオショー',L:168,top:34,path:[[-260,-40],[0,-10],[200,30],[330,90]],pt:[76,102],keys:[[96.6,0,0,0],[101,9,.8,-.4],[106,15,1.6,-.6]],wk:T=>clamp((101-T)/8)})),168,22.9,76,102);
    const P=[[150,520],[380,430],[560,330],[660,260]],mkS=(id,k,o)=>ship(G,id,k,0,0,0,us({L:106,top:26,path:P,pt:[76,94],...o}));const a=sq(mkS('SIM','simsA',{name:'駆逐艦 シムス',fate:'沈没',ft:93.4,keys:[[90.6,0,0,0],[92,3,.5,6],[94,8,6,20],[97,14,26,38]],wk:T=>clamp((91-T)/2)}),106,10.9,76,91);mkS('SIMB','simsB',{keys:[[90.6,0,0,0],[92,-5,.6,-7],[94.4,-12,7,-24],[98.5,-26,34,-46]]});
    [[89.6,36,34,1],[90.4,0,0],[90.9,-14,2],[91.4,18,-2]].forEach(([t,f,l,m],i)=>dive(G,'val',at(a,t,f,l,m?0:7),t,118+i*13,{miss:m,j:i-1.5,s:1}));FX.smoke(G,at(a,92,6,0,3),90.6,99,1.1,{n:170});FX.fire(G,at(a,92,6,0,3),90.6,96,1.5);FX.oil(G,at(a,94,0,0),190,92,900,12);
    [[95.2,-30,-40,1],[96.6,-52,2],[97.3,20,-3],[97.9,44,34,1],[98.5,-20,4],[99.2,58,0],[99.9,-66,-32,1],[100.4,8,0],[101.2,-40,-3]].forEach(([t,f,l,m],i)=>dive(G,'val',at(NEO,t,f,l,m?0:11),t,60+(i*47)%130,{miss:m,j:(i%5)-2,s:.95}));
    {const e=at(NEO,99.4,-14,-12,8);flight(G,'val',[M(e.x-900,-e.z+700,520),M(e.x-420,-e.z+330,250),e],96.2,99.4,{sc:2.2});FX.add(G,[0,1,2,3,4,5,6,7].map(i=>new THREE.CatmullRomCurve3([M(e.x-900,-e.z+700,520),M(e.x-420,-e.z+330,250),e]).getPointAt(i/7)),{mode:0,t0:96.8,t1:99.4,ptt:[96.2,99.4],life:5,rise:6,s0:6,s1:30,spread:4,n:180,heat:2.2,glow:4,op:.7,area:[1,1,1]});bang(G,e,99.4,1.5)}
    shipFire(NEO,96.7,102,-52,0,14,1.25,1.5);shipFire(NEO,97.4,102,22,0,10,.8,1.1);shipFire(NEO,99.5,102,-14,-6,11,1,1.5);
    for(let i=0;i<3;i++)GV[i]=flight(G,'val',[M(-3800,2600+i*170,2250+i*30),M(-1700,1900+i*150,2300),M(600,1500+i*120,2300),M(3200,1700+i*90,2350)],80.5+i*.5,93+i*.5,{sc:2.3,off:Vf(7,46,3)});flight(G,'kateN',[M(-900,-900,1250),M(-400,-300,1230),M(300,200,1210),M(1300,500,1220)],76,88,{sc:1.5});guns(G,[[NEO,87,101,26],[a,87,91,20]]);flak(G,87.5,102,110,[150,250,620],[800,260,700]);clouds(G,[0,900,1700],[9000,160,7000],60,500,1300,{op:.6})}
  // ■ 祥鳳
  {const H=S.shoho,pt=[104,134];const s=SH=sq(ship(H,'SHO','shoho',0,0,0,jp({name:'軽空母 祥鳳',L:205,top:34,fate:'沈没',ft:133.4,path:[[-560,220],[-200,130],[90,-60],[210,-340],[160,-590],[10,-740]],pt,keys:[[117.4,0,0,0],[121,4,.3,0],[125,9,1.6,-.6],[129,13,4,-1.2],[132,19,7.5,-3],[134.6,26,16,-7],[137.6,34,48,-15]],wk:T=>clamp((131-T)/8)})),205,18.2,104,128);
    [['aoba','重巡 青葉',-900,900,-300,-700],['aoba','重巡 衣笠',500,900,1200,200],['aoba','重巡 加古',-1300,-600,-700,-1700],['aoba','重巡 古鷹',900,-600,900,-1700],['jpdd','駆逐艦 漣',300,1500,900,900]].forEach(([k,n,x,y,x2,y2],i)=>sq(ship(H,'E'+i,k,0,0,0,jp({name:n,L:k==='aoba'?185:118,path:[[x,y],[(x+x2)/2+120,(y+y2)/2],[x2,y2]],pt:[102,142]})),k==='aoba'?185:118,k==='aoba'?17.6:10.8,102,138));
    [[113.6,60,40,1],[114.6,-70,-34,1],[115.6,20,44,1],[117.4,-30,0],[118.1,34,3]].forEach(([t,f,l,m],i)=>dive(H,'sbd',at(s,t,f,l,m?0:16),t,70+i*16,{miss:m,j:i-2,s:1.3}));
    [[120.4,-40,38],[121,10,52],[121.5,50,30],[122.4,-70,-140],[123.2,24,-128]].forEach(([t,f,az],i)=>torp(H,'tbd',s,f,az,t,{hw:10,j:(i%3)-1,h:120,run:5}));torp(H,'tbd',s,-10,64,121.8,{miss:1,j:2});torp(H,'tbd',s,60,-150,124.4,{miss:1,j:-2});
    for(let i=0;i<13;i++){const t=125.2+i*.42,m=i%5===3;dive(H,'sbd',at(s,t,-75+(i*53)%150,m?36:((i*7)%9)-4,m?0:15),t,100+i*9,{miss:m,j:(i%5)-2,s:1.1+.2*(i%3)})}torp(H,'tbd',s,-50,-70,129.4,{hw:10,run:5});torp(H,'tbd',s,30,-84,130,{hw:10,run:5});
    shipFire(s,117.5,134,-30,0,17,1.3,1.5,{},135);shipFire(s,118.2,134,34,0,17,1,1.3,{},134.4);shipFire(s,125.6,134,0,0,14,2.6,2.6,{n:380,life:19,rise:520,s1:300,spread:80,heat:.8},135.4);shipFire(s,127,134,-64,0,15,1.6,2,{},134);FX.oil(H,at(s,133),260,124,900,16);FX.add(H,at(s,134),{mode:1,t0:133.6,t1:133.6,dur:1.6,life:6,rise:60,spread:60,s0:26,s1:90,n:200,heat:0,op:.7,colA:'#c9cfcf',colB:'#9aa5a6'});FX.ring(H,at(s,134),134,260);
    for(let i=0;i<3;i++)flight(H,'sbd',[M(-4200,2700+i*160,2700),M(-2000,1900+i*150,2700),M(300,1700+i*130,2750),M(3000,2200,2800)],105+i*.6,121+i*.6,{sc:2.2,off:Vf(6,46,3)});flight(H,'zero',[M(-1500,-900,700),M(-300,200,620),M(700,700,900),M(1500,-300,1400),M(300,-1500,1100)],107,121,{sc:2.2,off:Vf(2,60,4)});flight(H,'zero',[M(1300,1500,1700),M(500,900,1300),M(-300,300,800),M(-1200,-700,600)],111,120,{sc:2.2});
    crash(H,'sbd',[M(1000,1300,1300),M(620,800,900),M(330,380,420),M(180,120,0)],113.5,119.6);guns(H,[[s,109,126,26],[byId.E0,109,133,12],[byId.E1,109,133,12],[byId.E2,109,133,12],[byId.E3,109,133,12]]);flak(H,109,132,240,[50,-200,760],[1300,380,1200]);clouds(H,[0,1500,1900],[11000,220,8000],70,600,1600,{op:.6})}
  // ■ 連合軍巡洋艦部隊
  {const C=S.crace,pt=[135,151];const A1=sq(ship(C,'AUS','australia',0,0,0,us({name:'豪重巡 オーストラリア',L:192,path:[[-420,0],[-60,40],[260,-40],[480,-240]],pt})),192,20.8,135,151),B1=sq(ship(C,'CHI','neworleans',0,0,0,us({name:'米重巡 シカゴ',L:180,path:[[-600,-480],[-240,-440],[90,-520],[330,-740]],pt})),179,18.8,135,151),H1=sq(ship(C,'HOB','brooklyn',0,0,0,us({name:'豪軽巡 ホバート',L:170,path:[[-560,500],[-200,520],[140,420],[400,230]],pt})),170,17,135,151);
    [[-60,820,320,640],[260,300,620,40],[60,-900,420,-1120]].forEach(([x,y,x2,y2],i)=>sq(ship(C,null,'ddus',0,0,0,{L:106,path:[[x,y],[(x+x2)/2,(y+y2)/2+30],[x2,y2]],pt}),106,10.9,135,151));
    [[A1,30,58,141.6],[A1,-60,66,142.4],[B1,20,40,142.9],[A1,70,74,143.4],[H1,0,80,143.9],[B1,-50,52,144.6]].forEach(([s,f,az,t],i)=>torp(C,'betty',s,f+(i%2?130:-150),az,t,{miss:1,j:(i%3)-1,D:760,run:6}));crash(C,'betty',[M(1500,1500,120),M(900,900,60),M(420,520,46),M(120,300,0)],138.6,142.2,{b:.35});
    [[145.2,-120,-60],[145.6,-40,90],[146,90,-70],[146.3,160,60],[146.6,220,-30]].forEach(([t,f,l])=>FX.splash(C,at(A1,t,f,l),t,130,1.3));flight(C,'betty',[M(3200,3000,1900),M(900,700,1900),M(-2200,-2300,1900)],140,151,{sc:2.4,off:Vf(9,70,0)});guns(C,[[A1,138,149,34],[B1,138,149,30],[H1,138,149,30]]);flak(C,138,149,170,[250,350,300],[1200,240,1000]);clouds(C,[0,1500,1900],[11000,200,8000],60,600,1500,{op:.6})}
  // ■ 夕闇
  {const D=S.dusk,pt=[144,170];LX1=sq(ship(D,'LX1','lexington',0,0,0,us({name:'レキシントン',L:270,top:60,path:[[-300,0],[0,10],[300,0]],pt})),270,32,144,170);const y1=sq(ship(D,'YK1','yorktown',0,0,0,us({name:'ヨークタウン',L:247,top:56,path:[[-700,900],[-400,910],[-100,900]],pt})),247,25.4,144,170);
    [[500,-350,'neworleans'],[-600,-500,'ddus'],[350,520,'ddus'],[-1100,350,'neworleans'],[200,1500,'ddus2']].forEach(([x,y,k])=>sq(ship(D,null,k,0,0,0,{L:k==='neworleans'?179:105,path:[[x-300,y],[x,y+6],[x+300,y]],pt}),k==='neworleans'?179:105,k==='neworleans'?18.8:10.9,144,170));
    DK=flight(D,'kateT',[M(3600,3400,760),M(1500,2500,700),M(-900,1900,720),M(-3400,1700,820)],146.4,161,{sc:2.1,off:Vf(5,40,3)});flight(D,'f4f',[M(3000,4300,1700),M(1750,3000,1050),M(500,2250,740),M(-900,1650,900),M(-2300,2400,1500)],147.6,158.6,{sc:2.1,off:Vf(3,46,5)});
    crash(D,'kateT',[M(1450,2560,700),M(700,2280,620),M(-100,2050,330),M(-700,1900,0)],150.6,157.4,{b:.12});crash(D,'kateT',[M(1100,2300,690),M(300,2150,640),M(-700,1800,420),M(-1500,1650,0)],152.4,160,{b:.1});
    const L0=[M(-3600,-2300,420),M(-1900,-1100,240),M(-760,-160,130),M(-240,120,95),M(500,520,170),M(1900,1300,420),M(3600,2200,700)];DV=flight(D,'val',L0,156.4,171,{sc:2,off:[[0,0,0],[-90,8,34],[-180,14,-20]]});for(const o of[[0,0,0],[-90,8,34],[-180,14,-20]])NAV.push([DV,o]);
    guns(D,[[LX1,161.6,166,50],[y1,162,166,40]]);flak(D,161.8,166,90,[0,200,260],[700,130,600]);clouds(D,[0,2500,1250],[12000,240,8000],90,700,1700,{op:.85,colA:'#a98a84',colB:'#a98a84'})}
  // ■ 翔鶴と瑞鶴
  {const J=S.jp,pt=[183,217];SK=sq(ship(J,'SK','shokaku',0,0,0,jp({name:'翔鶴',L:257,top:50,fate:'発着艦不能',ft:199,path:[[-620,-160],[-260,-80],[80,-120],[330,-330],[400,-620],[260,-880],[-20,-1040],[-320,-1180]],pt,keys:[[195,0,0,0],[198,1.2,.4,-.4],[216,1.5,.6,-.6]]})),257,26,183,217);sq(ship(J,'ZK','shokaku',0,0,0,jp({name:'瑞鶴',L:257,top:50,path:[[380,1150],[900,1240],[1500,1330],[2300,1420]],pt:[183,207]})),257,26,183,207);
    [['myoko','重巡 妙高',-300,560,520,320],['myoko','重巡 羽黒',-900,-900,-350,-1700],['jpdd',null,520,-160,1050,-700],['jpdd',null,-500,300,150,-60+300],['jpdd',null,1000,900,1700,980]].forEach(([k,n,x,y,x2,y2],i)=>sq(ship(J,'J'+i,k,0,0,0,jp({name:n,L:k==='myoko'?204:118,top:k==='myoko'?46:28,path:[[x,y],[(x+x2)/2+60,(y+y2)/2],[x2,y2]],pt})),k==='myoko'?204:118,k==='myoko'?19.5:10.8,183,217));
    FX.squall(J,M(1750,1350),950,1000);clouds(J,[1750,1350,980],[900,70,900],46,500,1100,{op:.95,colA:'#6d777c',colB:'#6d777c'});clouds(J,[0,0,1020],[7000,90,6000],190,700,1700,{op:.9,colA:'#98a2a6',colB:'#98a2a6'});
    [[192.6,40,-60,1],[193.6,-80,44,1],[195.2,112,-4],[196.2,0,66,1],[197,-46,3],[197.9,60,48,1],[198.8,-120,-40,1]].forEach(([t,f,l,m],i)=>{const q=dive(J,'sbd',at(SK,t,f,l,m?0:20),t,70+i*13,{miss:m,j:(i%3)-1,s:1.6,h:125});if(i===2)DV2=q});
    for(let i=0;i<5;i++)torp(J,'tbd',SK,[190,-210,230,-180,260][i],[-38,-30,-22,-46,-14][i],199.6+i*.7,{miss:1,j:i-2,D:780,run:6});
    [[205.8,-60,-70,1],[207,-104,2],[208,20,58,1]].forEach(([t,f,l,m],i)=>dive(J,'sbd',at(SK,t,f,l,m?0:20),t,150+i*14,{miss:m,j:i-1,s:1.6,h:125}));
    shipFire(SK,195.3,216,112,0,17,1.7,2,{n:260,rise:240},212.5);shipFire(SK,197.1,216,-46,0,20,1.1,1.4,{},210);shipFire(SK,207.1,216,-104,0,20,1.4,1.7,{},211.5);
    flight(J,'zero',[M(-1400,900,850),M(-300,200,700),M(500,-700,760),M(1300,-300,900)],188,200,{sc:2.1,off:Vf(3,50,4)});flight(J,'zero',[M(900,-1500,500),M(300,-700,380),M(-500,-200,520),M(-1500,500,800)],197,209,{sc:2.1,off:Vf(2,50,4)});crash(J,'sbd',[M(700,300,900),M(480,-60,560),M(300,-380,240),M(210,-520,0)],197.6,202.4);guns(J,[[SK,190,209,34],[byId.J0,190,209,18],[byId.J1,190,209,18]]);flak(J,190,209.5,200,[100,-450,560],[1100,260,1000])}
  // ■ レキシントンとヨークタウン
  {const A=S.us,pt=[212,252];LX=sq(ship(A,'LX','lexington',0,0,0,us({name:'レキシントン',L:270,top:60,path:[[-520,-120],[-160,-60],[180,-150],[400,-400],[430,-720],[250,-980],[-60,-1120]],pt,keys:[[226.2,0,0,0],[229,-4,.5,0],[233,-6.5,1,-.3],[242,-3,1.2,-.4],[249,-.5,1.2,-.5]]})),270,32,212,252);YK=sq(ship(A,'YK','yorktown',0,0,0,us({name:'ヨークタウン',L:247,top:56,path:[[-700,1250],[-300,1330],[80,1500],[300,1800],[260,2150],[0,2380]],pt})),247,25.4,212,252);
    [['neworleans','重巡 ミネアポリス',-300,-520,60,-640],['neworleans','重巡 ニューオーリンズ',-120,420,760,-20],['ddus','駆逐艦 フェルプス',220,220,900,-420],['ddus',null,-900,-350,-420,-900],['ddus2',null,-820,240,-160,360],['neworleans','重巡 アストリア',-200,1850,520,2500],['ddus',null,-900,1650,-300,2350],['ddus2',null,500,1250,960,1900]].forEach(([k,n,x,y,x2,y2],i)=>{const L=k==='neworleans'?179:105,B=k==='neworleans'?18.8:10.9;sq(ship(A,'U'+i,k,0,0,0,us({name:n,L,top:L>150?44:26,path:[[x,y],[(x+x2)/2+70,(y+y2)/2+40],[x2,y2]],pt})),L,B,212,252)});
    // 挟撃：左舷に2本命中
    const T1=(f,az,t,o)=>torp(A,'kateT',LX,f,az,t,{D:640,run:5.4,...o});const q=poseAt(LX,226.2).a/D2R;TF=T1(62,q+96,226.2,{h:125});T1(6,q+84,226.9,{j:1,h:130});T1(190,q+104,225.4,{miss:1,j:-1});T1(-190,q+74,227.8,{miss:1,j:2});T1(210,q-62,224.9,{miss:1});T1(-200,q-78,226.5,{miss:1,j:1});T1(230,q-50,228.2,{miss:1,j:-2});
    for(let i=0;i<4;i++)torp(A,'kateT',YK,[200,-190,220,-220][i],[-60,-72,-50,-84][i]+poseAt(YK,228).a/D2R,227.6+i*.8,{miss:1,j:i-1.5,D:700});
    [[228,130,-46,1],[229.4,86,-13],[229.9,-70,40,1],[230.4,10,13],[231.2,-110,-44,1],[231.9,60,50,1]].forEach(([t,f,l,m],i)=>dive(A,'val',at(LX,t,f,l,m?0:(l>9?40:20)),t,20+i*21,{miss:m,j:(i%3)-1,s:1.25,h:120}));
    [[232.4,70,-48,1],[233.3,-60,50,1],[234.2,6,2],[235,100,40,1],[235.8,-100,-42,1],[236.6,30,54,1]].forEach(([t,f,l,m],i)=>{const d=dive(A,'val',at(YK,t,f,l,m?0:18),t,60+i*17,{miss:m,j:(i%3)-1,s:1.25,h:130});if(i===2)YV=d});
    shipFire(LX,229.5,252,86,-10,17,.85,1.2);shipFire(LX,230.5,252,10,13,38,.8,.8);shipFire(YK,234.3,252,6,0,18,1.15,1.1,{},247);
    // 直掩機と零戦
    flight(A,'f4f',[M(-1700,600,900),M(-600,300,760),M(500,500,900),M(1300,-200,1300),M(400,-1200,1100),M(-900,-900,800)],219,238,{sc:2.1,off:Vf(2,54,5)});flight(A,'zero',[M(-1500,700,860),M(-420,330,730),M(660,470,900),M(1380,-330,1330),M(300,-1230,1080),M(-1000,-800,760)],218.5,237.5,{sc:2.1});flight(A,'zero',[M(1800,2300,1200),M(700,1700,900),M(-500,1300,800),M(-1700,1700,1100)],224,238,{sc:2.1,off:Vf(3,50,4)});
    crash(A,'kateT',[M(1700,1100,90),M(1300,880,60),M(1000,720,46),M(760,600,0)],220.4,224.8,{b:.3});crash(A,'val',[M(-900,900,1100),M(-420,420,760),M(60,0,360),M(330,-220,0)],229.6,235.2,{b:.2});crash(A,'sbd',[M(1300,-900,420),M(860,-620,300),M(430,-300,140),M(120,-120,0)],223.2,227.6);
    FX.oil(A,at(LX,234),210,227,900,20);guns(A,[[LX,221,238,46],[YK,222,239,40],[byId.U0,221,238,18],[byId.U1,221,238,18],[byId.U5,222,239,18],[byId.U2,221,238,12]]);flak(A,221,239,300,[100,-200,560],[1400,320,1200]);flak(A,222,239,180,[0,1800,520],[1000,280,900]);
    for(let i=0;i<4;i++){const e=at(LX,248,-60+i*0,0,22);flight(A,i%2?'f4f':'sbdN',[M(-2300-i*500,1500,420),M(-1500-i*300,700,300),M(-500,60,170),M(300,-260,110),M(560,-560,70),M(430,-880,48)],238+i*3.2,250+i*3.2,{sc:1.7})}clouds(A,[0,4000,2400],[14000,200,6000],50,700,1700,{op:.5})}
  // ■ 艦内爆発
  {const L=S.lex,pt=[246,268];const s=sq(ship(L,'LX2','lexington',0,0,0,us({name:'レキシントン',L:270,top:60,path:[[-260,0],[0,20],[190,40],[300,50]],pt,lin:0,keys:[[250,-.5,1.2,-.5],[256,-2,1.6,-.6],[264,-4.5,2.6,-.8]],wk:T=>clamp((262-T)/8,.05,1)})),270,32,246,262);LX2=s;
    [['neworleans',-300,430],['ddus',240,-420],['ddus',-520,-360],['ddus2',480,340],['yorktown',-1300,1500]].forEach(([k,x,y])=>{const B=k==='yorktown'?25.4:k==='neworleans'?18.8:10.9,W=k==='yorktown'?247:k==='neworleans'?179:105;sq(ship(L,k==='yorktown'?'YK2':null,k,0,0,0,us({name:k==='yorktown'?'ヨークタウン':null,L:W,top:54,path:[[x-300,y],[x,y+15],[x+280,y+20]],pt})),W,B,246,266)});
    shipFire(s,246,268,86,-10,17,.4,.4);const e1=at(s,254,40,-14,8);bang(L,e1,254,1.7);bang(L,at(s,254.2,60,8,20),254.25,1);shipFire(s,254.2,268,44,-6,18,1.5,1.4);bang(L,at(s,257.5,-10,-15,8),257.5,1.8);shipFire(s,257.6,268,-14,-4,18,1.9,2,{n:260});bang(L,at(s,260.6,14,0,20),260.6,2.6);bang(L,at(s,260.8,-30,-14,10),260.9,1.6);shipFire(s,260.7,268,16,0,19,2.6,2.6,{n:340,life:18,rise:360,s1:240,spread:70});clouds(L,[0,4000,2400],[14000,200,6000],50,700,1700,{op:.5})}
  // ■ 最期
  {const K=S.sink;const s=ship(K,'LX3','lexington',0,0,8,us({name:'レキシントン',L:270,top:58,keys:[[264,-5,2.6,-.9],[276,-6,4,-1.1],[279.2,-8,10,-1.9],[281.4,-10,20,-3.2],[284,-14,70,-8]]}));LX3=s;
    [['ddus2','駆逐艦 モリス',10,-95,8,0],['neworleans','重巡 ミネアポリス',-260,330,-20,0],['ddus','駆逐艦 アンダーソン',290,190,60,0],['ddus',null,-420,-260,30,0]].forEach(([k,n,x,y,a])=>{const o=ship(K,null,k,x,y,a,us({name:null,L:105,path:[[x,y],[x-60,y+(y>0?160:-190)],[x-200,y+(y>0?500:-560)]],pt:[270,284],lin:0}));o.ang=a;o.curve=null;const c=new THREE.CatmullRomCurve3([[x,y],[x+(y>0?90:120),y*1.35],[x+260,y*1.9+(y>0?60:-60)]].map(p=>M(p[0],p[1])),false,'centripetal');o.upd=T=>{const k=sst(269,283,T);const p=c.getPointAt(k);o.g.position.x=p.x;o.g.position.z=p.z}});
    const ph=ship(K,'PHE','ddus',820,-1150,140,us({name:'駆逐艦 フェルプス',L:105,top:26}));
    const bg=new Models.G(),R=(()=>{let q=77;return()=>(q=(q*16807)%2147483647)/2147483647})();for(let i=0;i<26;i++){const x=-150+R()*330,y=(i%3?-1:1)*(34+R()*150);Models.rot(bg,g=>{g.ext([[4.5,0],[3,1.2],[-3.6,1.2],[-4.2,0],[-3.6,-1.2],[3,-1.2]],-.2,1,'#8a949a',{t:1.15,top:'#4a4438'});for(let k=0;k<4;k++)g.box(-2+k*1.3,1,0,.5,.8,.6,'#c9c2b0')},x,.1,y,R()*6)}const bo=new THREE.Mesh(bg.geo().g,shipMat);bo.userData.boats=1;K.add(bo);BOATS=bo;
    FX.smoke(K,at(s,0,20,0,19),240,280.6,2.9,{n:400,life:22,rise:520,s1:320,spread:90,heat:1,glow:2.2,wind:[-13,0,8]});FX.fire(K,at(s,0,20,0,18),240,281,3,{n:110,glow:1.5,area:[34,2,9]});FX.fire(K,at(s,0,-70,0,18),240,280.8,2.4,{n:80,glow:1.5,area:[34,2,10]});FX.smoke(K,at(s,0,-70,0,19),240,280.2,1.7,{n:220,life:16,rise:300});bang(K,at(s,0,-40,0,20),268.4,2.6);
    for(const[f,t]of[[40,276],[-30,276.8]]){const a=at(s,0,f,16),b=at(ph,0,20,0);FX.track(K,b,a,272.6+(t-276),t,6,7);hit(K,at(s,0,f,20),t,120)}
    for(const f of[-60,0,55])FX.splash(K,at(s,0,f,0),281.8+Math.abs(f)*.006,46,1.5);FX.ring(K,at(s,0),281.6,420);booms.push([281.8,at(s,0),4,K,1]);FX.oil(K,at(s,0),320,262,900,16);clouds(K,[-3000,1500,1700],[9000,260,8000],70,700,1800,{op:.8,colA:'#a5807a',colB:'#a5807a'})}
}
/* ---------- 地名ラベル ---------- */
const PLACE=[['珊瑚海',152.2,-15.6,200,'map','b'],['オーストラリア',144.4,-17.4,1200,'map','b'],['ニューギニア',145.2,-6.6,3200,'map','b'],['ポートモレスビー',147.15,-9.45,500,'map'],['ラバウル',152.17,-4.2,900,'map'],['ツラギ',160.15,-9.1,900,'map'],['ガダルカナル島',160.1,-9.75,1500,'map'],['ソロモン諸島',157.2,-7.4,1300,'map'],['ジョマード水道',152.1,-11.25,200,'map'],['タウンズビル',146.8,-19.25,600,'map']];
const TPL=[['ツラギ島',-2500,1500,130,'tul','b'],['ガブツ島',2060,-90,60,'tul'],['フロリダ島',-1500,4600,360,'tul','b'],['ツラギ泊地',250,2100,5,'tul']];
/* ---------- カメラ割り ---------- */
const v3=a=>M(a[0],a[1],a[2]),es=k=>k*k*(3-2*k);
const dolly=(p0,p1,t0,t1,e=1)=>k=>{const q=e?mix(k,es(k),.6):k;return[v3(p0).lerp(v3(p1),q),v3(t0).lerp(v3(t1),q)]};
const orb=(c,r0,r1,a0,a1,h0,h1,c2)=>k=>{const q=mix(k,es(k),.5),a=mix(a0,a1,q)*D2R,r=mix(r0,r1,q),h=mix(h0,h1,q),cc=c2?c.map((x,i)=>mix(x,c2[i],q)):c;return[M(cc[0]+Math.cos(a)*r,cc[1]+Math.sin(a)*r,h),v3(cc)]};
const ll=(lo,la,h=0)=>[(lo-153)*5454,(la+11.5)*5530,h];
/* 艦を追う：a=艦首からの角度, r=距離, h=高さ */
const chs=(id,a0,a1,r0,r1,h0,h1,th=22,lead=0)=>(k,T)=>{const s=byId[id],q=poseAt(s,T),e=mix(k,es(k),.5),a=q.a+mix(a0,a1,e)*D2R,r=mix(r0,r1,e),p=loc(q,lead,0);return[new THREE.Vector3(p.x+Math.cos(a)*r,mix(h0,h1,e),p.z-Math.sin(a)*r),p.clone().setY(th)]};
/* 機を後ろから追う */
const tail=(f,b0,b1,u0,u1,s0,look,ty)=>(k,T)=>{const F=f(),a=planeAt(F,T),p=a.p.clone(),d=new THREE.Vector3(1,0,0).applyQuaternion(a.q);const dh=d.clone().setY(d.y*.5).normalize();return[p.clone().addScaledVector(dh,-mix(b0,b1,k)).add(new THREE.Vector3(dh.z*s0,mix(u0,u1,k),-dh.x*s0)),ty===undefined?p.clone().addScaledVector(d,look):p.clone().addScaledVector(d,look).setY(ty)]};
const MT=['m_t17','m_t11','m_mo5','m_shh','m_inv','m_tlg','m_nsh','m_crc'];
const SHOTS=[
[0,9,'map',38,dolly(ll(158,-25,52000),ll(155.5,-23,43000),ll(153,-10,0),ll(151,-10.2,0)),['map']],
[9,18,'map',38,dolly(ll(150.5,-21,30000),ll(153.5,-19.5,27000),ll(153,-9.6,0),ll(155.2,-8.6,0)),['map','m_inv','m_shh','m_mo5','m_tlg']],
[18,28,'map',38,dolly(ll(158,-22.4,21000),ll(159.4,-20.4,15000),ll(159,-13.4,0),ll(159.4,-12.6,0)),['m_t17','m_t11','m_tlg','m_mo5','map']],
[28,34.2,'tul',42,orb([-500,1700,0],4300,3100,-128,-96,1300,900),['tul','KIK','OKI','KOE','YUZ']],
[34.2,38.6,'tul',44,dolly([-1700,900,420],[-1250,1050,330],[-500,2250,40],[-300,2250,20]),['OKI','KOE','YUZ','KIK']],
[38.6,44.4,'tul',38,dolly([-330,1500,110],[-260,1610,80],[-620,1930,12],[-580,1930,10]),['KIK','YUZ']],
[44.4,49,'tul',42,dolly([1700,900,210],[1300,850,170],[300,1900,0],[100,2050,0]),['WA1','KOE','OKI']],
[49,54,'tul',42,orb([-300,2050,0],1800,2300,-60,-88,420,680),['tul','KIK','OKI','KOE']],
[54,66,'map',38,dolly(ll(166,-20.5,26000),ll(163.5,-20.5,21000),ll(159.8,-9.8,0),ll(159.2,-12,0)),['map','m_t17','m_t11','m_mo5']],
[66,78,'map',36,dolly(ll(161.4,-19.6,15000),ll(159.4,-18.7,12500),ll(158.6,-13.2,0),ll(157.7,-13.4,0)),['m_t17','m_t11','m_mo5','m_nsh','m_shh','m_inv','NEAR']],
[78,83.4,'gas',38,dolly([-1500,-900,1350],[-1000,-700,1120],[100,150,0],[150,180,0]),['NEO','SIM']],
[83.4,88.2,'gas',42,(k,T)=>{const p=planeAt(GV[1],T).p.clone();return[p.clone().add(M(mix(120,190,k),mix(-190,-120,k),mix(46,80,k))),p.add(M(-70,60,-30))]},[]],
[88.2,95,'gas',38,chs('SIM',-62,-96,310,250,70,46,8),['SIM']],
[95,101,'gas',38,chs('NEO',-128,-92,420,340,95,70,14),['NEO']],
[101,106,'gas',38,orb([330,90,10],520,640,-150,-120,130,210),['NEO']],
[106,111.6,'shoho',40,orb([0,-50,0],2300,1700,-160,-132,700,460),['SHO','E0','E1','E2','E3','E4']],
[111.6,116,'shoho',46,tail(()=>flights.find(f=>f.set===S.shoho&&f.ty==='sbd'&&Math.abs(f.t0-(115.6-7.1))<.01),58,44,20,13,12,320),['SHO']],
[116,120.2,'shoho',36,chs('SHO',-70,-88,420,360,75,60,16),['SHO']],
[120.2,125,'shoho',42,chs('SHO',52,74,520,430,120,95,10),['SHO']],
[125,130.4,'shoho',42,chs('SHO',150,120,620,520,420,300,20),['SHO']],
[130.4,138,'shoho',38,(k,T)=>{const q=at(SH,134);return[q.clone().add(M(mix(-420,-520,k),mix(-330,-380,k),mix(90,150,k))),q.clone().setY(mix(20,40,k))]},['SHO','E1']],
[138,143.2,'crace',42,dolly([-420,-330,60],[-260,-300,48],[160,120,30],[200,60,26]),['AUS','CHI','HOB']],
[143.2,148,'crace',40,chs('AUS',-140,-112,900,760,300,240,20),['AUS','CHI','HOB']],
[148,153.6,'dusk',42,tail(()=>DK,150,120,26,18,52,60),[]],
[153.6,158.8,'dusk',42,dolly([600,1500,560],[100,1350,480],[-100,2150,560],[-600,1900,330]),[]],
[158.8,162.6,'dusk',44,tail(()=>DV,170,120,30,22,34,520,40),['LX1','YK1']],
[162.6,166,'dusk',40,chs('LX1',-150,-138,460,520,60,70,46),['LX1']],
[166,175,'map',36,dolly(ll(156.6,-20,14500),ll(156.2,-19,11500),ll(155.4,-13.4,0),ll(155.4,-13.2,0)),['m_t17','m_t11','m_mo5','m_crc','m_inv','map']],
[175,186,'map',34,dolly(ll(158.8,-17.6,9500),ll(158,-17,8000),ll(155.4,-13.2,0),ll(155.45,-13.2,0)),['m_t17','m_t11','m_mo5','GAP']],
[186,191.4,'jp',40,dolly([-1150,-900,360],[-900,-1000,290],[300,500,60],[500,560,60]),['SK','ZK','J0']],
[191.4,194.9,'jp',46,tail(()=>DV2,60,42,18,12,11,330),['SK']],
[194.9,199,'jp',37,chs('SK',62,40,470,400,90,80,20),['SK']],
[199,204.6,'jp',42,chs('SK',-104,-74,700,560,190,150,0),['SK','J0']],
[204.6,209.4,'jp',38,chs('SK',-150,-128,470,430,110,95,20),['SK']],
[209.4,216,'jp',38,chs('SK',28,58,620,700,70,160,40),['SK','J1']],
[216,219,'us',40,orb([-100,500,0],2900,2300,-140,-118,1050,760),['LX','YK','U0','U1','U2','U5']],
[219,222.6,'us',48,(k,T)=>{const p=planeAt(TF,Math.min(T,TF.drop+2)).p.clone(),q=poseAt(LX,T),s=loc(q,30,0,14),d=p.clone().sub(s).setY(0).normalize();return[p.clone().addScaledVector(d,mix(84,62,k)).add(new THREE.Vector3(d.z*17,mix(26,15,k),-d.x*17)),s.clone().lerp(p,.25).setY(mix(24,16,k))]},['LX']],
[222.6,228.8,'us',38,(k,T)=>chs('LX',86,72,400,380,70,62,14)(k,T),['LX']],
[228.8,232.4,'us',40,chs('LX',150,128,520,470,270,210,20),['LX']],
[232.4,234.1,'us',46,tail(()=>YV,58,46,16,11,10,300),['YK']],
[234.1,239.6,'us',37,chs('YK',-58,-84,430,400,120,95,18),['YK']],
[239.6,250,'us',38,chs('LX',-150,-112,560,470,85,120,24),['LX','YK','U0']],
[250,256.2,'lex',36,chs('LX2',112,92,470,400,60,54,18),['LX2']],
[256.2,264,'lex',38,chs('LX2',58,26,560,640,95,170,34),['LX2','YK2']],
[264,272.4,'sink',38,orb([10,0,26],640,520,-62,-28,60,95),['LX3']],
[272.4,277.4,'sink',40,dolly([930,-1230,44],[900,-1200,40],[150,-150,26],[110,-110,30]),['PHE','LX3']],
[277.4,284,'sink',38,orb([0,0,16],520,680,-20,8,70,130),['LX3']],
[284,295,'map',38,dolly(ll(158.4,-20.6,17000),ll(156.4,-20.8,21000),ll(155.6,-12.6,0),ll(154,-10.6,0)),['map','m_t17','m_mo5','m_inv','m_t11','m_shh']],
[295,306,'map',38,dolly(ll(156.4,-22.4,30000),ll(154.4,-24,43000),ll(153.4,-11,0),ll(152.4,-11,0)),['map','m_t11','m_shh'],1]];
