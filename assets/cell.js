import * as T from './engine.js';
export function mount(view,canvas,gl){
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.94;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,4.4,-4.4,.1,65);
 const pm=new T.PMREMGenerator(renderer),studio=new T.RoomEnvironment();
 scene.environment=pm.fromScene(studio,.04,.1,100,64).texture;
 scene.environmentIntensity=.88;pm.dispose();studio.dispose();
 const V=T.Vector3,PI=Math.PI,half=PI/2;
 scene.add(new T.HemisphereLight(0xfffaff,0x927eff,.78));
 function light(color,intensity,x,y,z){
   const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);return l;
 }
 const key=light(0xfffaff,3.38,3,9,5);
 key.castShadow=true;
 Object.assign(key.shadow.camera,{top:6,bottom:-5,left:-5.5,right:5.5,near:.1,far:23});
 key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00038;key.shadow.normalBias=.018;
 light(0x939dff,4.2,-6,4,-3);light(0x9aafff,2,2,4,-7);
 const beam=new T.PointLight(0x4931ff,6,3.7);scene.add(beam);
 const paint=(color,metalness=.35,roughness=.36)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const ink=(color,options={})=>new T.MeshBasicMaterial({color,toneMapped:false,...options});
 const night=paint(0x12101b,.67,.25),carbon=paint(0x232230,.5,.38),seam=paint(0x090811,.18,.55),
  base=paint(0x423e53,.66,.29),alum=paint(0xb7b9d1,.94,.24),chrome=paint(0xebe8ff,1,.14),
  snow=paint(0xe4ddff,.52,.24),shell=paint(0x6539fa,.49,.24),grape=paint(0x5015bd,.55,.31),
  signal=ink(0xb298ff),led=ink(0xfaf6ff),edge=ink(0x8550ff);
 function place(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
 const group=(p,...v)=>place(p,new T.Group(),...v);
 const root=group(scene),stage=group(root),geo=new Map();
 function mesh(p,key,create,mat,x,y,z){
   if(!geo.has(key))geo.set(key,create());
   const m=place(p,new T.Mesh(geo.get(key),mat),x,y,z);
   m.castShadow=m.receiveShadow=!mat.isMeshBasicMaterial;return m
 }
 function box(p,m,x,y,z,w,h,d,r=0){
   return mesh(p,'b'+[w,h,d,r],()=>r?new T.RoundedBoxGeometry(w,h,d,r>.09?3:1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 }
 function cyl(p,m,x,y,z,r,h,axis='y',segments=40,rt=r){
   const c=mesh(p,'c'+[r,h,segments,rt],()=>new T.CylinderGeometry(rt,r,h,segments),m,x,y,z);
   if(axis==='z')c.rotation.x=half;if(axis==='x')c.rotation.z=half;return c;
 }
 const ring=(p,m,x,y,z,r,t)=>mesh(p,'r'+[r,t],()=>new T.TorusGeometry(r,t,10,56),m,x,y,z);
 function pipe(p,m,r,points){
   const curve=new T.CatmullRomCurve3(points.map(t=>new V(...t)));
   place(p,new T.Mesh(new T.TubeGeometry(curve,36,r,10,false),m)).castShadow=true;
 }
 function texture(w,h,draw){
   const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);
   const tx=new T.CanvasTexture(a);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx;
 }
 function decal(p,map,x,y,z,w,h,top=false){
   const d=mesh(p,'d'+[w,h],()=>new T.PlaneGeometry(w,h),ink(0xffffff,{map,transparent:true,depthWrite:false}),x,y,z);
   if(top)d.rotation.x=-half;return d;
 }
 const radial=(a,b,d)=>texture(128,128,c=>{
   let g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,a);g.addColorStop(.42,b);g.addColorStop(1,d);c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const soft=radial('#00000b','#01000cb0','#00000c00'),glowMap=radial('#fff','#ffffff55','#ffffff00');
 const shadow=(x,z,w,d)=>decal(stage,soft,x,.264,z,w,d,true);
 function glow(p,x,y,z,size,color=0x6631ff){
   const g=place(p,new T.Sprite(new T.SpriteMaterial({map:glowMap,color,blending:T.AdditiveBlending,depthWrite:false,transparent:true})),x,y,z);
   g.scale.setScalar(size);
 }
 const mark=texture(256,256,c=>{
   c.fillStyle='#fff';for(const [x,y] of [[128,74],[74,168],[182,168]]){
     c.beginPath();c.arc(x,y,54,0,PI*2);c.fill();
   }
 });
 const type=(label,color='#faf7ff',size=82)=>texture(640,128,(c,w,h)=>{
   c.font='900 '+size+'px Arial';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(label,w/2,h/2+6)
 });
 // Chamfered platen and machined top skin.
 for(const [w,h,d,y,r,m] of [[7.15,.22,4.94,-.39,.11,night],[7.58,.37,5.38,-.2,.17,carbon],[7.47,.085,5.27,-.003,.04,edge],[7.62,.26,5.42,.12,.12,base],[7.39,.048,5.19,.233,.025,night]])box(stage,m,0,y,0,w,h,d,r);
 for(const s of [-1,1]){
   for(let i=0;i<9;i++)box(stage,alum,s*(2.45+i*.115),.263,2.38,.05,.01,.17).rotation.y=-.4;
   for(let i=0;i<32;i++)box(stage,seam,s*3.79,-.193,-1.7+i*.11,.014,.135,.048);
   for(let z of [-2.26,2.26])cyl(stage,alum,s*3.43,.263,z,.05,.012,'y',6);
   box(stage,signal,2.87*s,-.193,2.692,.82,.035,.01);glow(stage,2.9*s,-.19,2.705,.85);
 }
 box(stage,seam,0,-.17,2.693,2,.25,.02,.01);
 decal(stage,type('O P O R A    /    0 1','#ccc3f9',57),0,-.16,2.711,1.35,.27);
 const belt=group(stage,0,0,1.12);
 shadow(0,1.12,8.5,2.4);box(belt,seam,0,.49,0,6.65,.32,1.32,.06);
 for(let i=0;i<34;i++)cyl(belt,alum,-3.18+i*.193,.723,0,.09,1.42,'z',16);
 for(const s of [-1,1]){
   box(belt,base,0,.635,.773*s,6.75,.355,.14,.044);
   box(belt,chrome,0,.816,.773*s,6.72,.03,.15,.014);
   box(belt,seam,0,.617,.848*s,6.42,.09,.013);
   for(let x of [-3.06,-.78,1.47,3.07]){
     box(belt,carbon,x,.48,.774*s,.24,.43,.24,.035);cyl(belt,alum,x,.549,.895*s,.051,.035,'z',6);
   }
   for(let i=0;i<6;i++)box(belt,signal,-2.61+i*1.04,.62,.86*s,.33,.021,.01);
 }
 const px=-1.87,pz=-.96;
 shadow(px,pz,4.6,3.65);
 const stand=group(stage,px,0,pz);
 for(const [y,r,h,m,to] of [[.33,1.16,.14,carbon],[.44,1.07,.099,alum],[.55,.97,.16,night],[.655,.95,.05,signal],[.76,.97,.15,grape],[.91,.96,.16,shell,.84],[1.026,.83,.09,chrome],[1.12,.78,.13,night]])cyl(stand,m,0,y,0,r,h,'y',68,to);
 for(let i=0;i<20;i++)cyl(stand,seam,Math.sin(i*PI/10)*1.018,.492,Math.cos(i*PI/10)*1.018,.035,.025,'y',6);
 const turret=group(stand,0,1.62,0);
 box(turret,shell,0,-.243,0,1.28,.72,1.24,.16);
 function bearing(p,R,mat=shell){
   const n=group(p);n.scale.setScalar(R);
   cyl(n,mat,0,0,0,1,1.88,'z',64);
   for(const s of [-1,1]){
     for(const [z,r,d,m] of [[.939,.994,.12,mat],[1.038,.785,.12,night],[1.105,.59,.061,base],[1.144,.535,.035,night],[1.173,.379,.042,carbon]])cyl(n,m,0,0,s*z,r,d,'z',64);
     ring(n,chrome,0,0,s*1.103,.73,.027);ring(n,signal,0,0,s*1.172,.424,.014);
     for(let j=0;j<8;j++){
       const a=j*PI/4;cyl(n,alum,.656*Math.sin(a),.656*Math.cos(a),s*1.108,.039,.037,'z',6);
     }
   }
   decal(n,mark,0,0,1.202,.57,.57);
 }
 bearing(turret,.683);
 const L=2.84,M=4.02;
 const lower=group(turret);
 box(lower,grape,L*.5,0,0,L,.91,.85,.19);
 for(let s of [-1,1]){
   box(lower,shell,L*.5,0,s*.398,L-.22,.942,.35,.15);
   box(lower,grape,L*.54,0,s*.573,1.38,.438,.03,.015);
   box(lower,night,L*.54,0,s*.59,1.29,.349,.023,.011);
   for(let i=0;i<11;i++)box(lower,base,.988+.11*i,0,s*.605,.04,.305,.028,.012).rotation.z=-.22;
 }
 cyl(lower,chrome,L*.5,.575,0,.083,L-.22,'x');
 cyl(lower,night,L*.27,.575,0,.138,1.18,'x');
 for(let i=0;i<2;i++)pipe(lower,i?carbon:night,.048,[[.09,.57,i*.15],[.39,.85,i*.15],[1.3,.81,i*.15],[L-.1,.85,i*.15],[L+.12,.5,i*.15]]);
 const boom=group(lower,L,0,0);
 box(boom,night,M*.5,0,0,M,.55,.65,.16);
 box(boom,shell,1.8,.045,0,3.9,.78,.94,.17);
 box(boom,grape,1.81,-.31,0,3.62,.18,.78,.063);
 box(boom,carbon,2.23,-.52,0,2.6,.24,.59,.09);
 cyl(boom,alum,2.21,-.57,.302,.038,2.3,'x');
 for(let i=0;i<6;i++)box(boom,night,.845+i*.087,.028,.472,.042,.32,.018,.009).rotation.z=-.26;
 for(let i=0;i<3;i++)box(boom,snow,3.1+i*.12,.028,.472,.066,.329,.017).rotation.z=-.32;
 decal(boom,type('ОПОРА','#ffffff',108),2.174,.047,.481,1.81,.356);
 box(boom,night,1.27,.46,0,.35,.16,.53,.04);
 box(boom,carbon,3.24,.46,0,.32,.188,.47,.04);
 for(let i=0;i<3;i++){
   let z=(i-1)*.142;
   pipe(boom,i===2?alum:night,.058,[[.04,.54,z],[.34,.833,z],[.77,.768,z],[1.25,.51,z]]);
   pipe(boom,night,.059,[[1.31,.47,z],[1.68,.632,z],[2.55,.66,z],[3.22,.5,z]]);
 }
 bearing(boom,.624);
 const wrist=group(boom,M,0,0);bearing(wrist,.49,snow);
 for(const [y,r,h,m] of [[-.43,.359,.25,snow],[-.584,.342,.086,night],[-.666,.29,.098,chrome],[-.74,.35,.054,signal],[-.83,.4,.136,carbon]])cyl(wrist,m,0,y,0,r,h);
 const hand=group(wrist,0,-.92,0);
 box(hand,night,0,0,0,1.402,.195,.38,.051);box(hand,alum,0,0,.193,1.214,.073,.023);
 const fingers=[-1,1].map(s=>{
   const f=group(hand);
   box(f,alum,0,-.247,0,.15,.65,.44,.043);box(f,night,-s*.095,-.404,0,.088,.32,.43,.021);
   box(f,snow,0,.005,0,.267,.29,.521,.063);cyl(f,carbon,0,0,.263,.077,.022,'z',6);return f
 });

const stamp=type('▎▏▎▏▏▍▎▏▎▍','#1e1e32',69);
 function crate(p,x,y,z,s,m=base){
   const a=group(p,x,y,z);a.scale.setScalar(s);
   box(a,m,0,.426,0,1,.85,1,.076);box(a,carbon,0,.81,0,.982,.071,.982,.032);
   box(a,m,0,.891,0,1.034,.137,1.034,.045);
   for(let u of [-.32,.32]){
     box(a,night,u,.483,0,.082,.97,1.044,.02);box(a,chrome,u,.739,.522,.092,.043,.017);
   }
   box(a,snow,0,.476,.503,.451,.235,.018);decal(a,stamp,0,.48,.516,.56,.117);
   for(let s of [-1,1])box(a,night,s*.504,.675,0,.02,.082,.38);
 }
 crate(belt,-2.67,.82,0,.92,snow);crate(belt,-1.33,.82,0,1.03,base);
 const pad=group(stage,1.97,0,-1.196);
 shadow(1.97,-1.196,3.84,2.84);
 for(const [y,h,r,m] of [[.34,.152,2,carbon],[.44,.057,1.866,edge],[.525,.139,1.964,base],[.62,.065,1.73,night]])box(pad,m,0,y,0,r,h,r,.061);
 for(let s of [-1,1]){
   box(pad,edge,s*.79,.658,0,.022,.012,1.6);box(pad,signal,0,.658,s*.79,1.6,.011,.022);
   for(let q of [-1,1])box(pad,chrome,s*.864,.667,q*.862,.168,.132,.168,.026);
 }
 const monitor=group(stage,.1,0,-1.71);
 monitor.rotation.y=.24;shadow(.1,-1.71,1.5,1.21);
 box(monitor,base,0,.329,0,.84,.14,.58,.048);box(monitor,chrome,0,.841,0,.133,1,.122,.025);
 const screen=group(monitor,0,1.24,.1);screen.rotation.x=-.19;
 box(screen,carbon,0,0,0,1.45,.978,.136,.07);box(screen,seam,0,0,.071,1.34,.87,.02,.009);
 for(let i=0;i<8;i++){
   let h=[.121,.24,.186,.242,.325,.28,.412,.52][i];box(screen,i===7?led:edge,-.506+i*.144,-.26+h/2,.095,.102,h,.01);
 }
 box(screen,led,-.37,.274,.093,.379,.046,.017);
 const part=group(root);
 const resin=paint(0x6420ff,.45,.2);
 resin.emissive.set(0x2405ac);resin.emissiveIntensity=.9;
 box(part,resin,0,0,0,1.098,1.098,1.098,.124);
 for(let s of [-1,1]){
   const face=group(part);face.rotation.y=s*half;
   decal(face,mark,0,0,.552,.705,.705);
   decal(part,mark,0,0,.552*s,.705,.705).rotation.y=s<0?PI:0;
   for(let q of [-1,1]){
     box(part,signal,.513*s,.513*q,0,.026,.026,.891,.012);
     box(part,led,.513*s,0,.513*q,.026,.891,.026,.012);
     box(part,signal,0,.513*s,.513*q,.891,.026,.026,.012);
   }
 }
 glow(part,0,0,.6,2.8);glow(part,.46,.113,.44,1.75,0x591eff);
 const shade=decal(root,soft,0,.818,0,1.96,1.96,true);
 // Batch repeated hardware while keeping every joint independent.
 function batch(p) {
   const sets=new Map();
   p.children.forEach(o=>{
     if(!o.isMesh||o.material.transparent)return;
     const k=o.geometry.id+':'+o.material.id;
     if(!sets.has(k))sets.set(k,[]);sets.get(k).push(o);
   });
   for(const list of sets.values()){
     if(list.length<2)continue;
     const a=list[0], b=new T.InstancedMesh(a.geometry,a.material,list.length);
     b.castShadow=a.castShadow;b.receiveShadow=a.receiveShadow;
     list.forEach((v,i)=>{v.updateMatrix();b.setMatrixAt(i,v.matrix);p.remove(v)});
     p.add(b);
   }
 }
 const groups=[];root.traverse(o=>{if(o.isGroup)groups.push(o)});groups.forEach(batch);

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  function pose(t) {
    // Smooth inverse kinematics. Both end stops are level with the load.
    const move=(a,b)=>smooth((t-a)/(b-a));
    const turn=move(2.5,4.8)-move(8,10.6),high=move(.65,2.52)-move(4.79,6.35)+move(6.76,8)-move(10.6,12.4);
    const x=1.475+turn*.495,z=1.12-turn*2.316;
    const floor=1.365-turn*.162;
    const y=floor+high*1.196, v=y+1.57-1.62, h=Math.hypot(x-px,z-pz);
    const b=-Math.acos((h*h+v*v-L*L-M*M)/(2*L*M)),a=Math.atan2(v,h)-Math.atan2(M*Math.sin(b),L+M*Math.cos(b));
    turret.rotation.y=-Math.atan2(z-pz,x-px);
    lower.rotation.z=a;boom.rotation.z=b;wrist.rotation.z=-a-b;
    hand.rotation.y=-turret.rotation.y;
    const gap=.684+.138*(1-move(.17,.61)+move(6.36,6.73));
    fingers[0].position.x=-gap;fingers[1].position.x=gap;
    if(t<6.73)part.position.set(x,y,z);
    else if(t<8.48)part.position.set(1.97,1.203,-1.196);
    else part.position.set(-.18+1.655*move(8.7,11.44),1.365,1.12);
    part.scale.setScalar(1-move(7.7,8.48)+move(8.48,9.24));
    beam.position.copy(part.position);beam.position.y-=.53;
    beam.intensity=part.scale.x*5;
    shade.position.set(part.position.x,t<3.36||t>=8.48?.819:.665,part.position.z);
    shade.material.opacity=part.scale.x*(!turn||turn===1?1:0)*.81;
  }
  let spin=0,pitch=0,aim=0,lift=0,drag=null,angle=0,zoom=1,goal=0,focus=1;
  let step=2,time=2.61,prev=0,frame=0,visible=true,dirty=true;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function size(){
    const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;
    const ratio=w/h,f=Math.max(9.47/ratio,8.64)/2;
    Object.assign(camera,{top:f,bottom:-f,right:f*ratio,left:-f*ratio});
    camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.65,1280/w));
    renderer.setSize(w,h,false);dirty=true;play();
  }
  function draw(){
    camera.position.set(3.65,8.35+pitch,12);camera.lookAt(0,1.842,0);
    camera.zoom=zoom;camera.updateProjectionMatrix();
    root.rotation.y=angle+spin;pose(time);
    renderer.render(scene,camera);
  }
  const paused=()=>view.dataset.play==='off'||reduce.matches&&view.dataset.play!=='on';
  function tick(now){
    frame=0;if(!visible||document.hidden)return;
    if(now-prev<30)return play();
    let dt=Math.min(.12,(now-prev)/1000);prev=now;
    const moving=!paused()&&!drag;
    const q=reduce.matches?1:1-Math.exp(-7*dt);
    if(moving){
      time=(time+dt)%12.6;
      const next=time<.74||time>=11.4?1:time>=8.4?0:2;
      if(step!==next){step=next;view.dispatchEvent(new CustomEvent("progress",{detail:step}))}
    }
    spin+=(aim-spin)*q;pitch+=(lift-pitch)*q;
    angle+=(goal-angle)*q;zoom+=(focus-zoom)*q;
    let active=moving||Math.abs(aim-spin)+Math.abs(lift-pitch)+Math.abs(goal-angle)+Math.abs(focus-zoom)>.001;
    if(dirty||active){draw();dirty=false}
    if(active)play();
  }
  function play(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
  view.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target!==canvas)return;
    drag=[e.clientX,goal];canvas.setPointerCapture(e.pointerId);view.classList.add('grabbing');
  });
  view.addEventListener('pointermove',e=>{
    if(drag){goal=drag[1]+(e.clientX-drag[0])*5/view.clientWidth;dirty=true}
    else if(e.pointerType==='mouse'&&!paused()){
      let rect=view.getBoundingClientRect();
      aim=((e.clientX-rect.x)/rect.width-.5)*.49;lift=((e.clientY-rect.y)/rect.height-.5)*1.99;
    }
    play();
  });
  function reset(){aim=lift=0;play()}
  view.addEventListener('pointerleave',reset);
  canvas.addEventListener('lostpointercapture',()=>{drag=null;view.classList.remove('grabbing');reset()});
  view.addEventListener('viewchange',e=>{
    goal=e.detail.angle;focus=e.detail.zoom;time=e.detail.time;step=-1;dirty=true;reset();
  });
  view.addEventListener('turn',e=>{goal+=e.detail;dirty=true;play()});
  view.addEventListener('motion',play);
  document.addEventListener('visibilitychange',play);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)play()}).observe(view);
  new ResizeObserver(size).observe(view);
  size();draw();view.classList.add('ready');
  canvas.addEventListener('webglcontextlost',()=>{visible=false;view.classList.remove('ready')});
}


