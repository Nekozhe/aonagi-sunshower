import {T,scene,group,block,ball,rod,cyl,ring,face,cable,cream,white,ink,red,orange,teal,wood,gold,metal,dark,pi,tau,pick,rand,bake,ticks,V,mesh,tex} from './kit.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {rockPool} from './mountain.js'
import {market,town,west,east,center,width,railway as line,totalWidth,midX} from './layout.js'
import {makeRng} from './market.js'
const noise=`
float hash(vec2 uv){return fract(sin(dot(uv,vec2(74.71,183.31)))*43758.54);}
float noise(vec2 p){
 vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
 return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);
}
`
function surface(marketLayer,section,climate,mountain,westTown){
 const shader={...Reflector.ReflectorShader,uniforms:{...Reflector.ReflectorShader.uniforms,time:{value:0},showTown:{value:true},showMarket:{value:true},showHill:{value:true},cover:{value:0},wetness:{value:1}},
 vertexShader:Reflector.ReflectorShader.vertexShader.replace('void main()', 'varying vec2 p; void main()').replace('vUv =','p=position.xy;vUv ='),
 fragmentShader:`uniform sampler2D tDiffuse;uniform bool showTown,showMarket,showHill;uniform float cover;uniform float time;
 varying vec2 p;varying vec4 vUv;
 ${noise}
 void main(){
 float t=time*.52;
 vec2 u=vec2(p.x,-p.y);
 if(!showTown&&u.x<${west.toFixed(1)})discard;
 if(!showHill&&u.x>9.)discard;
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
 // Distance to the joined shoreline segments (including the old pier's west face).
 float edge=min(abs(u.y+1.),min(length(max(vec2(-9.-u.x,u.y-6.24),0.)+vec2(max(0.,u.x+5.49),0.)),length(max(vec2(6.04-u.x,u.y-2.62),0.))));
 if(showMarket)edge=min(edge,length(max(vec2(max(${west.toFixed(1)}-u.x,u.x+9.),u.y-${market.coast}),0.)));
 else if(u.x < -9.)edge=length(max(vec2(-9.-u.x,u.y-6.24),0.));
 if(showTown)edge=min(edge,length(max(vec2(u.x-(${west.toFixed(1)}),u.y-${town.coast.toFixed(1)}),0.)));
 if(u.x>9.){
  float shore=2.41+.09*max(u.x-10.,0.)+.528*max(u.x-12.,0.)+.822*max(u.x-14.7,0.);
  edge=max(0.,(u.y-shore)*.74);
  c=mix(c,vec3(.30,.834,.766),.26*(1.-smoothstep(0.,1.7,edge)));
 }
 float foam=smoothstep(.49,.69,f+max(.0,.22-edge))*(1.-smoothstep(0.,.47,edge));
 if(u.x>9.){
  float breaking=abs(edge-.51-.185*sin(t*2.4+u.x*2.8)-.21*(f-.5));
  foam=max(foam,(1.-smoothstep(.028,.164,breaking))*smoothstep(.35,.64,f));
 }
 c=mix(c,vec3(.82,1.,.93),foam);
 float gleam=noise(u*vec2(3.3,19.6)+t*vec2(.24,1.1));
 c=mix(c,vec3(1.,1.,.92),smoothstep(.78,.87,gleam)*smoothstep(.45,.61,f));
 c=mix(c,c*vec3(.54,.63,.82)+vec3(.032,.082,.116),max(cover,0.));
 gl_FragColor=vec4(c,1.);
 }`}
 // The surface and foam share one opaque pass. Keep depth writes for occlusion.
 // Keep the mirror transform at the origin so original wave and puddle coordinates stay fixed.
 const water=new Reflector(new T.PlaneGeometry(totalWidth,18).translate(midX,0,0),{textureWidth:1152,textureHeight:768,shader,multisample:0,clipBias:.003})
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
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time,wetness;varying vec4 mirror;varying vec2 v;
  ${noise}
  void main(){
    float n=noise(v*vec2(5.,7.));
    float r=length(v)+.26*n;
    if(r>.97)discard;
    vec2 st=mirror.xy/mirror.w;
    vec4 color=texture2D(tDiffuse,st+vec2(0.,.002*sin(v.y*31.+time*5.)));
    vec3 c=mix(vec3(.73,.953,1.),color.rgb,color.a*.85);
    c+=.25*step(.914,r);
    gl_FragColor=vec4(c,.48*wetness);
  }`
 })
 const wet=group(scene),westWet=group(wet),townWet=group(wet)
 for(let [x,z,w,d] of [[-31.2,-2.3,.87,.31],[-25.5,-1.57,.62,.28],[-28.5,.07,.52,.26],[-7.53,3.55,1.24,.61],[-7.81,.284,.768,.779],[.48,-1.797,1.096,.598],[-3.36,-1.48,1.27,.483],[4.936,-1.571,.882,.357],[7.45,-1.47,1.41,.753],[-12.9,-2.1,.99,.4],[-18.41,-2.79,1.04,.32],[-21.38,2.56,.63,.36],[-6.01,-2.83,.794,.376]]){
  const puddle=mesh(x<west?townWet:x < -9?westWet:wet,new T.PlaneGeometry(2,2),puddles,x,.974,z)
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
 ticks.push(()=>{
  mat.opacity=1-Math.max(0,climate.cover)*.96
  water.material.uniforms.cover.value=climate.cover
  water.material.uniforms.wetness.value=Math.min(1,climate.rain)
 })
 const glitter=group(scene)
 for(let i=0;i<123;i++){
  const glint=new T.Sprite(mat)
  glint.position.set(i<56?Math.sin(i*11.725)*6:market.x+Math.sin(i*11.725)*6.65,.068,4.56+(i*1.386)%4.41)
  if(i>=92)glint.position.set((town.west+west)/2+Math.sin(i*11.725)*5.7,.068,2.21+(i*1.386)%6.59)
  const parent=i>=92?glitter:scene
  parent.add(glint)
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
 // One continuous front pane. No internal pane at the former west edge.
 const front=mesh(section,new T.PlaneGeometry(width,2.163),sideMat,center,-1.081,9.02)
 function side(x,z){
  const pane=mesh(section,new T.PlaneGeometry(9-z,2.163),sideMat,x-.02,-1.081,(z+9)/2)
  pane.rotation.y=-pi/2
  return pane
 }
 const marketSide=side(west,market.coast),townSide=side(town.west,town.coast)
 const end=mesh(section,new T.PlaneGeometry(9-2.66,2.163),sideMat,east+.02,-1.081,(2.66+9)/2)
 end.rotation.y=pi/2
 ticks.push(()=>{
  water.material.uniforms.showHill.value=mountain.visible
  end.visible=!mountain.visible
  townSide.visible=townWet.visible=glitter.visible=water.material.uniforms.showTown.value=westTown.visible
  marketSide.visible=!westTown.visible
  const left=westTown.visible?town.west:west
  const span=(mountain.visible?17.56:east)-left
  front.scale.x=span/width
  front.position.x=left+span/2
 })
 // When the market is off, close the west and rear edges of the exposed water.
 const extra=group(section)
 mesh(extra,new T.PlaneGeometry(market.width,2.163),sideMat,market.x,-1.081,-9.02).rotation.y=pi
 const baySide=mesh(extra,new T.PlaneGeometry(9+market.coast,2.163),sideMat,west-.02,-1.081,(market.coast-9)/2)
 baySide.rotation.y=-pi/2
 ticks.push(()=>{
  water.material.uniforms.showMarket.value=marketLayer.visible
  westWet.visible=marketLayer.visible
  baySide.visible=!westTown.visible
  extra.visible=!marketLayer.visible
 })
}
function underwater(section,marketLayer,mountain,westTown){
 const g=group(section)
 // End the seabed at each quay, without duplicate faces inside its foundation.
 function bed(parent,a,b,z0,z1,omit){
  block(parent,0x447d7b,(a+b)/2,-2.085,(z0+z1)/2,b-a,.174,z1-z0,omit)
 }
 const coast=group(section),oldEnd=group(section)
 bed(coast,town.west,west,town.coast,9,'north east')
 const tide=makeRng(417)
 for(let i=0;i<208;i++){
  const x=tide(town.west+.27,west-.27),z=tide(town.coast+.3,8.78),r=tide(.05,.27)
  ball(coast,[0x395964,0x4d7779,0x779790,0xb6ac86][i%4],x,-1.97,z,r,r*tide(.51,1.2),r*.7,0)
  if(i%8===0)for(let j=-2;j<=2;j++){
   ball(coast,[0x286759,0x428e6a,0x94bb55][(j+2)>>1],x+j*.086,-1.75,z,.073,tide(.31,.7),.043,0).rotation.z=-j*.22
  }
 }
 bake(coast)
 face(oldEnd,0x447d7b,[[west,-2.172,market.coast],[west,-2.172,9],[west,-1.998,9],[west,-1.998,market.coast]])
 bake(oldEnd)
 ticks.push(()=>{coast.visible=westTown.visible;oldEnd.visible=!westTown.visible})
 bed(g,west,-9,market.coast,9,'north east west')
 bed(g,-9,-5.52,6.24,9,'north east')
 bed(g,-5.52,6.04,-1,9,'north east west')
 bed(g,6.04,east,2.66,9,'north east west')
 const bay=group(section),end=group(section)
 bed(bay,west,-9,-9,market.coast,'east')
 face(end,0x447d7b,[[east,-2.172,2.66],[east,-2.172,9],[east,-1.998,9],[east,-1.998,2.66]])
 bake(bay)
 bake(end)
 ticks.push(()=>{
  bay.visible=!marketLayer.visible
  end.visible=!mountain.visible
 })
 const r=makeRng(810)
 for(let i=0;i<238;i++){
  const x=r(west+.32,-9.22),z=r(market.coast+.3,8.8),s=r(.06,.31)
  ball(g,[0x355560,0x4d7779,0x779790,0xb6ac86][i%4],x,-1.984,z,s,s*r(.6,1.3),s*.6,0)
  if(i%9===0){
   for(let j=0;j<7;j++){
    const a=r(-.2,.2)
    ball(g,[0x286759,0x428e6a,0x94bb55][j%3],x+a,-1.733,z+r(-.12,.12),.063,r(.25,.72),.04,0).rotation.z=-a*2
   }
  }
 }
 for(let i=0;i<25;i++){
  const x=market.x+Math.cos(i*2.14)*5.6,z=r(8.12,8.75)
  ball(g,0xb2e7da,x+r(-.13,.12),r(-1.8,-.22),z,.025,.034,.023,0)
 }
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
  const g=group(section),s=rand(.53,1.07),z=rand(6.48,8.69),y=rand(-1.487,-.39)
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
function weather(layer,climate,railway,mountain,marketLayer,westTown){
 let a=[],info=[]
 for(let i=0;i<1550;i++){
  let x=rand(-9,9),y=rand(0,10),z=rand(-9,9)
  for(let j=0;j<2;j++){a.push(x,y,z);info.push(j,rand(.62,1.34))}
 }
 const local=makeRng(451)
 for(let i=0;i<1190;i++){
  const x=local(west,-9),y=local(0,10),z=local(-9,9)
  for(let j=0;j<2;j++){a.push(x,y,z);info.push(j,local(.62,1.34))}
 }
 // Extra streaks use a separate sequence so existing drops, rings and gulls stay put.
 const original=a.length/3,additional=1820
 const extra=makeRng(937)
 for(let i=0;i<additional;i++){
  const x=extra(west,east),y=extra(0,10),z=extra(-9,9)
  for(let j=0;j<2;j++){a.push(x,y,z);info.push(j,extra(.62,1.34))}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(a,3))
 geo.setAttribute('data',new T.Float32BufferAttribute(info,2))
 const rain=new T.LineSegments(geo,new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{t:{value:0},amount:{value:1},tram:{value:railway.userData.carPosition},
  shop:{value:marketLayer.userData.shopOrigin},showShop:{value:true}},
 vertexShader:`uniform float t,amount;attribute vec2 data;varying float alpha;varying vec3 world;
 void main(){
 vec3 p=position;p.y=mod(p.y-t*5.9,10.);p.x+=.2*p.y-1.;
 alpha=.44*smoothstep(0.,.6,p.y)*(1.-smoothstep(5.,9.5,p.y))*(1.-data.x);
 float heavy=max(0.,amount-1.);
 alpha*=min(1.,amount);
 p+=data.x*vec3(.053,.265,0.)*data.y*(1.+heavy*.92);
 world=(modelMatrix*vec4(p,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`uniform float amount;varying float alpha;varying vec3 world;uniform vec3 tram;
 uniform vec3 shop;uniform bool showShop;
 void main(){
  // The hollow car's roof shelters the aisle, even with open doors.
  if(all(lessThan(abs(world-tram-vec3(0.,1.41,0.)),vec3(3.29,.91,.86))))discard;
  vec3 local=world-shop;
  if(showShop && abs(local.x)<2.986 && local.y>0. && local.y<3.86 && abs(local.z)<1.635)discard;
  vec3 tint=mix(vec3(1.,.86,.56),vec3(.56,.82,1.),smoothstep(1.,1.75,amount));
  gl_FragColor=vec4(tint,alpha);
 }`
 }))
 layer.add(rain)
 // Extend the storm above the raised track without consuming the original sequence.
 const north=new T.BufferGeometry(),points=[],data=[],drizzle=makeRng(3209)
 for(let i=0;i<2540;i++){
  const x=drizzle(west,east),y=drizzle(0,10),z=drizzle(line.north,market.exit.z)
  for(const j of [0,1]){points.push(x,y,z);data.push(j,drizzle(.62,1.34))}
 }
 north.setAttribute('position',new T.Float32BufferAttribute(points,3))
 north.setAttribute('data',new T.Float32BufferAttribute(data,2))
 const hillRain=new T.LineSegments(north,rain.material)
 hillRain.position.y=line.deck
 layer.add(hillRain)
 const mist=new T.LineSegments(north,rain.material)
 mist.scale.set(10.5/32,1,2.8)
 mist.position.set(9+23*mist.scale.x,1.74,34.2)
 layer.add(mist)
 const streetRain=new T.LineSegments(north,rain.material)
 streetRain.scale.x=(west-town.west)/width
 streetRain.position.x=town.west-west*streetRain.scale.x
 layer.add(streetRain)
 const circles=new T.InstancedMesh(new T.RingGeometry(.915,1,18).rotateX(-pi/2),new T.MeshBasicMaterial({color:0xbfffea,transparent:true,opacity:.69,depthWrite:false}),296)
 layer.add(circles)
 let dots=Array.from({length:144},()=>[rand(-8.91,8.91),rand(-.82,8.91),rand(0,20)])
 const oldCount=232
 while(dots.length<oldCount)dots.push([local(west+.17,-9),local(market.coast+.1,8.88),local(0,20)])
 while(dots.length<circles.count)dots.push([local(town.west+.2,west-.17),local(town.coast+.2,8.88),local(0,20)])
 const obj=new T.Object3D()
 ticks.push(t=>{
  const amount=climate.rain
  rain.visible=circles.visible=amount>0
  hillRain.visible=rain.visible&&railway.visible
  mist.visible=rain.visible&&mountain.visible
  mist.scale.z=railway.visible?2.8:1.8
  mist.position.z=9+9*mist.scale.z
  streetRain.visible=rain.visible&&westTown.visible
  streetRain.scale.z=mist.scale.z
  streetRain.position.z=mist.position.z
  circles.count=westTown.visible?dots.length:oldCount
  if(!rain.visible)return
  rain.material.uniforms.t.value=t
  rain.material.uniforms.showShop.value=marketLayer.visible
  rain.material.uniforms.amount.value=amount
  const heavy=Math.max(0,amount-1)/.75
  north.setDrawRange(0,2*Math.round(1522+1018*heavy))
  geo.setDrawRange(0,original+2*Math.round(additional*heavy))
  circles.material.opacity=.69*Math.min(1,amount)
  dots.forEach(([x,z,r],i)=>{
   let f=(t*1.34+r)%1
   obj.position.set(x,.022,z);obj.scale.setScalar((.021+.141*f)*(1+.36*heavy))
   obj.updateMatrix();circles.setMatrixAt(i,obj.matrix)
  })
  circles.instanceMatrix.needsUpdate=true
 })
 for(let i=0;i<7;i++){
  const g=group(layer)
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
export function ocean(marketLayer,climate,railway,mountain,westTown){
 const section=group(scene),sky=group(scene)
 surface(marketLayer,section,climate,mountain,westTown)
 rockPool(section,mountain)
 underwater(section,marketLayer,mountain,westTown)
 weather(sky,climate,railway,mountain,marketLayer,westTown)
 return {section,sky}
}
