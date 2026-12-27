import {T,scene,group,box,ball,rod,cyl,ring,face,cable,cream,white,ink,red,orange,teal,wood,gold,metal,dark,pi,tau,pick,rand,bake,ticks,V,mesh,tex} from './kit.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
const noise=`
float hash(vec2 uv){return fract(sin(dot(uv,vec2(74.71,183.31)))*43758.54);}
float noise(vec2 p){
 vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
 return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
}
`
function surface(){
 const shader={...Reflector.ReflectorShader,uniforms:{...Reflector.ReflectorShader.uniforms,time:{value:0}},
 vertexShader:Reflector.ReflectorShader.vertexShader.replace('void main()', 'varying vec2 p; void main()').replace('vUv =','p=position.xy;vUv ='),
 fragmentShader:`uniform sampler2D tDiffuse;uniform float time;
 varying vec2 p;varying vec4 vUv;
 ${noise}
 void main(){
 float t=time*.52;
 vec2 u=vec2(p.x,-p.y);
 float swell=noise(u*vec2(.79,2.97)+vec2(.17,-.53)*t);
 float ripple=noise(u*vec2(2.64,10.61)+vec2(.8,1.1)*t);
 float f=swell*.64+ripple*.36;
 vec2 st=vUv.xy/vUv.w;
 vec2 uv=st+vec2((ripple-.5)*.012,(f-.49)*.077);
 vec4 rec=texture2D(tDiffuse,uv);
 float shade=step(.17,rec.a);
 vec3 c=mix(vec3(.026,.47,.53),vec3(.135,.794,.712),smoothstep(-1.,9.,u.y));
 c+=.04*(step(.42,f)+step(.64,f)-1.);
 c+=vec3(.025,.117,.122)*step(.737,f);
 vec3 v=rec.rgb;
 float l=dot(v,vec3(.3,.6,.1));
 vec3 shadow=mix(vec3(.014,.139,.233),vec3(.016,.302,.379),step(.174,l));
 shadow=mix(shadow,vec3(.406,.791,.761),step(.48,l));
 if(v.r>v.g*1.6)shadow=mix(shadow,vec3(.86,.274,.102),.82);
 c=mix(c,shadow,shade*(.82-.16*ripple));
 float edge=min(abs(u.y+1.),min(max(0.,u.x+5.49)+max(0.,u.y-6.24),max(0.,6.04-u.x)+max(0.,u.y-2.62)));
 float foam=smoothstep(.49,.69,f+max(.0,.22-edge))*(1.-smoothstep(0.,.47,edge));
 c=mix(c,vec3(.82,1.,.93),foam);
 float gleam=noise(u*vec2(3.3,19.6)+t*vec2(.24,1.1));
 c=mix(c,vec3(1.,1.,.92),smoothstep(.78,.87,gleam)*smoothstep(.45,.61,f));
 gl_FragColor=vec4(c,1.);
 }`}
 const water=new Reflector(new T.PlaneGeometry(18,18),{textureWidth:768,textureHeight:768,shader,multisample:0,clipBias:.003})
 water.rotation.x=-pi/2;scene.add(water)
 ticks.push(t=>water.material.uniforms.time.value=t)
 // Reproject the mirrored harbour for the small wet patches at quay level.
 const puddles=new T.ShaderMaterial({
  uniforms:water.material.uniforms,transparent:true,depthWrite:false,
  vertexShader:`uniform mat4 textureMatrix;varying vec4 mirror;varying vec2 v;
  void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   mirror=textureMatrix*vec4(world.x,-world.z,world.y,1.);
   v=position.xy;
   gl_Position=projectionMatrix*viewMatrix*world;
  }`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time;varying vec4 mirror;varying vec2 v;
  ${noise}
  void main(){
    float n=noise(v*vec2(5.,7.));
    float r=length(v)+.26*n;
    if(r>.97)discard;
    vec2 st=mirror.xy/mirror.w;
    vec4 color=texture2D(tDiffuse,st+vec2(0.,.002*sin(v.y*31.+time*5.)));
    vec3 c=mix(vec3(.73,.953,1.),color.rgb,color.a*.85);
    c+=.25*step(.914,r);
    gl_FragColor=vec4(c,.48);
  }`
 })
 const wet=group(scene)
 for(let [x,z,w,d] of [[-7.53,3.55,1.24,.61],[-7.81,.284,.768,.779],[.48,-1.797,1.096,.598],[-3.36,-1.48,1.27,.483],[4.936,-1.571,.882,.357],[7.45,-1.47,1.41,.753],[-6.01,-2.83,.794,.376]]){
  const puddle=mesh(wet,new T.PlaneGeometry(2,2),puddles,x,.961,z)
  puddle.rotation.x=-pi/2;puddle.scale.set(w,d,1)
 }
 const reflect=water.onBeforeRender
 water.onBeforeRender=function(...args){wet.visible=false;reflect.apply(this,args);wet.visible=true}
 // Tiny sun glitter anchored in the moving water
 const star=tex(96,96,(ctx,w,h)=>{
  const light=ctx.createRadialGradient(48,48,1,48,48,46)
  light.addColorStop(0,'#fff4bc');light.addColorStop(.24,'#ffde7970');light.addColorStop(1,'#ffc04e00')
  ctx.fillStyle=light;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='white';ctx.beginPath()
  for(let j=0;j<8;j++){const r=j%2===0?46:6;ctx.lineTo(48+Math.cos(j*pi/4)*r,48+Math.sin(j*pi/4)*r)}
  ctx.closePath();ctx.fill()
 })
 const mat=new T.SpriteMaterial({map:star,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 for(let i=0;i<56;i++){
  const glint=new T.Sprite(mat)
  glint.position.set(Math.sin(i*11.725)*6,.068,4.56+(i*1.386)%4.41)
  scene.add(glint)
  ticks.push(t=>{const r=Math.max(0,Math.sin(1.92*t+i*77.187));glint.scale.setScalar(.43*Math.pow(r,24));glint.visible=r>.86})
 }
 const sideMat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{t:{value:0}},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float t;${noise}
 void main(){
 float f=noise(vec2(v.x*38.+v.y*1.3,v.y*1.8+t*.36));
 vec3 c=mix(vec3(.0,.124,.218),vec3(.014,.602,.619),v.y);
 c+=.117*step(.68,f)*v.y;
 if(v.y>.972+.021*f)c=vec3(.56,.98,.916);
 gl_FragColor=vec4(c,.52+.16*(1.-v.y));
 }`
 })
 ticks.push(t=>sideMat.uniforms.t.value=t)
 for(let j=0;j<4;j++){const g=group(scene,0,-1.081,0,j*pi/2);mesh(g,new T.PlaneGeometry(18,2.163),sideMat,0,0,9.007)}
}
function underwater(){
 const g=group(scene)
 box(g,0x447d7b,0,-2.085,0,18,.174,18)
 for(let i=0;i<368;i++){
  const x=rand(-8.68,8.68),z=rand(.3,8.817),r=rand(.061,.391)
  ball(g,pick([0x33505b,0x4a7677,0x577876,0x93a486,0x88aba1]),x,-1.989,z,r,r*rand(.45,1.23),r*.65,0)
 }
 for(let i=0;i<39;i++){
  let x=rand(-8.59,8.59),z=rand(7.16,8.71)
  if(i%4===0){z=rand(3,8);x=8.52}
  for(let j=0;j<9;j++){
   let a=rand(-.24,.24),b=rand(-.28,.28)
   ball(g,pick([0x1f6560,0x297d66,0x77a944]),x+a,-1.763,z+b,.058,rand(.24,.728),.036,0).rotation.z=-a*2.1
  }
 }
 ring(g,dark,3.41,-1.796,8.07,.442,.132).rotation.y=.331
 for(let j=0;j<23;j++)ring(g,0x4e665c,3.711+j*.131,-1.852+.01*Math.sin(j),8.14-.087*j,.106,.024,j%2===1,10)
 bake(g)
 for(let i=0;i<31;i++){
  const g=group(scene),s=rand(.53,1.07),z=rand(6.48,8.69),y=rand(-1.487,-.39)
  g.scale.setScalar(s)
  const c=pick([0xffb539,0xade7d8,0xb9edec,0x245570])
  ball(g,c,0,0,0,.224,.093,.065)
  face(g,c,[[-.154,0,0],[-.332,.11,0],[-.326,-.09,0]])
  ball(g,dark,.139,.013,.04,.019)
  bake(g)
  ticks.push(t=>{const a=t*.224+i*2.413;g.position.set(Math.sin(a)*7.66,y+.085*Math.cos(t*1.8+i),z);g.rotation.y=Math.cos(a)>0?.09:pi-.09})
 }
 for(let i=0;i<39;i++)ball(g,white,pick([-5.2,.7,5.7])+rand(-.266,.266),rand(-1.78,-.17),8.664,rand(.012,.041),.032,.016,0)
 bake(g)
}
function weather(){
 let a=[],info=[]
 for(let i=0;i<1550;i++){
  let x=rand(-9,9),y=rand(0,10),z=rand(-9,9)
  for(let j=0;j<2;j++){a.push(x,y,z);info.push(j,rand(.62,1.34))}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3))
 geo.setAttribute('data',new T.Float32BufferAttribute(info,2))
 const rain=new T.LineSegments(geo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{t:{value:0}},blending:T.AdditiveBlending,
 vertexShader:`uniform float t;attribute vec2 data;varying float alpha;
 void main(){
 vec3 p=position;p.y=mod(p.y-t*5.9,10.);p.x+=.2*p.y-1.;
 alpha=.44*smoothstep(0.,.6,p.y)*(1.-smoothstep(5.,9.5,p.y))*(1.-data.x);
 p+=data.x*vec3(.053,.265,0.)*data.y;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:'varying float alpha;void main(){gl_FragColor=vec4(1.,.86,.56,alpha);}'
 }))
 scene.add(rain);ticks.push(t=>rain.material.uniforms.t.value=t)
 const circles=new T.InstancedMesh(new T.RingGeometry(.915,1,18).rotateX(-pi/2),new T.MeshBasicMaterial({color:0xbfffea,transparent:true,opacity:.69,depthWrite:false}),144)
 scene.add(circles)
 let dots=Array.from({length:circles.count},()=>[rand(-8.91,8.91),rand(-.82,8.91),rand(0,20)])
 const obj=new T.Object3D()
 ticks.push(t=>{
  dots.forEach(([x,z,r],i)=>{
   let f=(t*1.34+r)%1
   obj.position.set(x,.014,z);obj.scale.setScalar(.021+.141*f)
   obj.updateMatrix();circles.setMatrixAt(i,obj.matrix)
  })
  circles.instanceMatrix.needsUpdate=true
 })
 for(let i=0;i<7;i++){
  const g=group(scene)
  ball(g,white,0,0,0,.093,.086,.291)
  ball(g,white,0,.073,.188,.106)
  rod(g,gold,[0,.05,.235],[0,.046,.385],.05,.011)
  for(let a of [-1,1]){
   face(g,cream,[[0,0,-.126],[.408*a,.201,-.14],[.431*a,.219,.061],[0,0,.139]])
   face(g,white,[[.408*a,.201,-.14],[.431*a,.219,.061],[.735*a,.115,-.124]])
   face(g,ink,[[.735*a,.115,-.124],[.625*a,.144,-.069],[.639*a,.147,-.128],[.826*a,.054,-.187]])
  }
  g.scale.setScalar(rand(.557,.846));bake(g)
  if(i<5)ticks.push(t=>{
   let a=.313*t+i*1.146
   g.position.set(Math.sin(a)*8.29,5.87+.49*i+.31*Math.sin(t*1.426+i),Math.cos(a)*5.293-1.171)
   g.rotation.set(.08*Math.sin(t*2),a+pi*.5,-.274)
  })
  else g.position.set(i===5?-5.89:4.78,1.445,i===5?5.84:-.65)
 }
}
export function ocean(){surface();underwater();weather()}
