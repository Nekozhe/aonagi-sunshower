import {T,V,scene,land,bake,ticks,put,mesh} from './kit.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {buildPort} from './port.js'
import {fleet} from './boats.js'
import {ocean} from './sea.js'
import {buildMarket} from './market.js'
import {buildRailway} from './railway.js'
import {buildMountain} from './mountain.js'
import {buildWestTown} from './districts/westTown.js'
import {west,east,town,width,center,midZ,depth,railway as line,mountain as hill,totalWidth,midX} from './layout.js'

import {createWeather} from './weather.js'
import {createViews} from './views.js'
import {mountConsole} from './ui.js'

const params=new URLSearchParams(location.search)
const capture=params.has('capture')
const playback={paused:false,trainPaused:false,speed:1,weather:'shower',rainbow:'auto',beam:'auto'}
const renderer=new T.WebGLRenderer({antialias:false,alpha:true,powerPreference:'high-performance'})
document.body.appendChild(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.setClearColor(0x000000,0)
const camera=new T.PerspectiveCamera(31,1,.75,140)
const clip=new T.Vector2(camera.near,camera.far)
const worldCenter=V(midX,0,midZ)
// Include the outer shadow plane, even when panning to a corner at max zoom.
const radius=Math.ceil(Math.hypot(totalWidth/2+13,depth/2+13,12))
function fitDepth(){
 const near=T.MathUtils.clamp(.5+(controls.getDistance()-3)*.05,.5,.75)
 const far=Math.ceil(camera.position.distanceTo(worldCenter)+radius)
 if(near===camera.near&&far===camera.far)return
 camera.near=near
 camera.far=far
 camera.updateProjectionMatrix()
 clip.set(near,far)
}
const controls=new OrbitControls(camera,renderer.domElement)
controls.maxPolarAngle=Math.PI*.493
controls.minDistance=3;controls.maxDistance=430;controls.enableDamping=true
controls.zoomSpeed=.85;controls.rotateSpeed=.57
const light=put(scene,new T.DirectionalLight(0xffefce,2.73),midX-17,28.9,midZ+13.6)
light.target.position.set(midX,0,midZ);scene.add(light.target)
Object.assign(light.shadow.camera,{left:-31,right:31,top:33,bottom:-30,near:.1,far:88})
light.shadow.mapSize.set(3072,3072);light.shadow.bias=-.00024;light.shadow.normalBias=.023;light.castShadow=true
const skyLight=new T.HemisphereLight(0xc9edff,0xa2c3df,1.86)
scene.add(skyLight)
const fill=put(scene,new T.DirectionalLight(0xfff7df,.56),4,4,-6)
const weather=createWeather(light,skyLight,fill)
const verge=new T.Group()
const base=new T.Group()
scene.add(base)
const edges={market:new T.Group(),mountain:new T.Group(),railway:new T.Group()}
const person=buildPort(playback,verge,base,edges)
bake(base)
bake(land)
const mountain=new T.Group(),westTown=new T.Group()
scene.add(mountain,westTown)
const railway=buildRailway(playback,mountain,westTown)
const market=buildMarket(verge,railway,westTown)
buildWestTown(westTown,market,railway)
buildMountain(railway,mountain)
const layers={market,westTown,person,railway,mountain,boats:fleet(),...ocean(market,weather.current,railway,mountain,westTown)}
// Expose the old quay walls only when their adjoining district is turned off.
for(const [key,edge] of Object.entries(edges)){
 scene.add(edge)
 bake(edge)
 ticks.push(()=>edge.visible=!layers[key].visible)
}
const shadow=mesh(scene,new T.PlaneGeometry(totalWidth+24,depth+24),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{halfWidth:{value:totalWidth/2-1.6},halfDepth:{value:depth/2-1.6}},
 vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float halfWidth,halfDepth;varying vec2 v;void main(){float d=length(max(abs(v)-vec2(halfWidth,halfDepth),0.));gl_FragColor=vec4(.034,.21,.27,.32*exp(-.082*d*d)+.24*exp(-.56*d*d));}`
}),center+.4,-2.97,midZ-.2)
shadow.rotation.x=-Math.PI/2
ticks.push(()=>{
 const left=westTown.visible?town.west:west
 const span=(mountain.visible?hill.east:east)-left
 base.scale.x=span/width
 base.position.x=left+span/2-center*base.scale.x
 shadow.position.x=left+span/2+.4
 shadow.material.uniforms.halfWidth.value=span/2-1.6
 const length=railway.visible?depth:18
 base.scale.z=length/depth
 base.position.z=9-length/2
 shadow.position.z=base.position.z-.2
 shadow.material.uniforms.halfDepth.value=length/2-1.6
})
const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:2})
const pass=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const shader=new T.ShaderMaterial({
 uniforms:{clip:{value:clip},clock:{value:0},rainbow:{value:-1},cover:{value:0},bowStrength:{value:1},pic:{value:rt.texture},dep:{value:rt.depthTexture},stepUV:{value:new T.Vector2()}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform float clock,rainbow,cover,bowStrength;uniform sampler2D pic,dep;uniform vec2 stepUV,clip;
 float depth(vec2 p){return clip.x/(1.-(1.-clip.x/clip.y)*texture2D(dep,p).r);}
 void main(){
 vec4 src=texture2D(pic,v);
 float z=depth(v);
 vec2 dx=vec2(stepUV.x,0.),dy=vec2(0.,stepUV.y);
 float d=max(max(z-depth(v+dx),z-depth(v-dx)),max(z-depth(v-dy),z-depth(v+dy)));
 float edge=smoothstep(.007,.028,d/z);
 vec3 bg=mix(vec3(.97,.925,.79),vec3(.50,.835,.88),smoothstep(.0,1.15,v.y+.2*v.x));
 bg+=.09*(1.-length(v-.5));
 float light=exp(-5.*length((v-vec2(.115,.90))*vec2(1.,.74)));
 bg=mix(bg,vec3(1.,.971,.814),light*.91);
 float cloud=max(cover,0.),clearSky=max(-cover,0.);
 vec3 overcast=mix(vec3(.74,.806,.824),vec3(.235,.388,.51),smoothstep(.0,1.2,v.y+.24*v.x));
 bg=mix(bg,overcast,cloud);
 bg=mix(bg,vec3(.28,.703,.975),clearSky*.62*smoothstep(.18,1.,v.y));
 // A passing bow, behind the miniature
 float ratio=stepUV.y/stepUV.x;
 vec2 q=(v-vec2(.54,.29))*vec2(ratio,1.);
 float band=(length(q)-.681)*17.;
 float fade=rainbow<0.?bowStrength*pow(max(0.,cos((clock-9.)*.18)),6.):rainbow;
 vec3 bow=.55+.42*cos(4.4*band-vec3(2.5,.48,-1.));
 bg=mix(bg,bow,.31*fade*(1.-smoothstep(.4,1.,abs(band)))*smoothstep(.46,.74,v.y));
 vec3 col=src.rgb+bg*(1.-src.a);
 // Sample pairs along several axes to keep flat walls and roofs clean.
 float occ=0.;
 for(int i=0;i<6;i++){
   float a=float(i)*2.3999;
   vec2 shift=vec2(cos(a),sin(a))*stepUV*(2.5+float(i)*2.);
   float diff=z-depth(v+shift),other=z-depth(v-shift);
   occ+=smoothstep(.018,.14,max(diff,other))*(1.-smoothstep(.24,.98,max(diff,other)))*smoothstep(.004,.08,diff+other);
 }
 col*=1.-.065*occ;
 float shaft=v.x*ratio+v.y*.59+.038*sin(clock*.52);
 float rays=exp(-pow(abs(shaft-.82)*10.,2.))+.55*exp(-pow(abs(shaft-.938)*28.,2.))+.32*exp(-pow(abs(shaft-1.21)*13.,2.));
 col=mix(col,col*vec3(.76,.855,.96)+vec3(.022,.033,.047),cloud*src.a);
 col+=(1.-cloud)*(light*.056+.09*rays*smoothstep(.14,.97,v.y))*vec3(1.,.765,.354);
 col=mix(col,vec3(.014,.08,.108),edge*.34);
 col=pow(col,vec3(.96))*.98+vec3(.008,.012,.016);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 gl_FragColor=vec4(col+(grain-.5)*.009,1.);
 #include <colorspace_fragment>
 }`
})
mesh(pass,new T.PlaneGeometry(2,2),shader)
const home=V(),target=V(midX+.22,.67,midZ+.57)
const views=createViews(camera,controls,home,target)
function resize(){
 const w=innerWidth,h=innerHeight
 const ratio=Math.min(2,Math.max(1.25,devicePixelRatio),Math.sqrt(3700000/(w*h)))
 camera.aspect=w/h;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3700000/(w*h))));renderer.setSize(w,h);rt.setSize(Math.round(w*ratio),Math.round(h*ratio))
 shader.uniforms.stepUV.value.set(1/rt.width,1/rt.height)
 home.set(-2.52,14.15,26).normalize().multiplyScalar(Math.max(58,12+110/camera.aspect)).add(target)
 views.reset()
}
resize()
window.addEventListener('resize',resize)
if(!capture)mountConsole({camera,controls,views,layers,playback})
let t=0,last=performance.now(),i=0
function draw(now){
 const elapsed=Math.max(0,Math.min(.08,(now-last)/1000))
 last=now
 const dt=playback.paused?0:elapsed*playback.speed
 t+=dt
 views.update(elapsed)
 weather.update(playback.weather,elapsed)
 shader.uniforms.cover.value=weather.current.cover
 shader.uniforms.bowStrength.value=weather.current.bow
 controls.target.clamp(V(town.west,-2,line.north),V(hill.east,12,9))
 controls.update()
 fitDepth()
 for(const fn of ticks)fn(t,dt)
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=i++%4===0
 shader.uniforms.rainbow.value=playback.rainbow==='auto'?-1:Number(playback.rainbow==='on')
 shader.uniforms.clock.value=t;renderer.setRenderTarget(rt);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.render(pass,flat)
}
if(params.has('test')){
 window.view=(pos,look,time=5,fov)=>{views.interrupt();views.setFov(fov);camera.position.set(...pos);controls.target.set(...look);t=time;i=0;draw(last)}
 window.railwayStats=railway.userData.service
 window.stats=()=>[t,camera.position.toArray(),controls.target.toArray()]
}
if(!capture)renderer.setAnimationLoop(draw)
