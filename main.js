import {T,V,scene,land,bake,ticks,put,mesh} from './kit.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {buildPort} from './port.js'
import {fleet} from './boats.js'
import {ocean} from './sea.js'

const renderer=new T.WebGLRenderer({antialias:false,alpha:true,powerPreference:'high-performance'})
document.body.appendChild(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.setClearColor(0x000000,0)
const camera=new T.PerspectiveCamera(31,1,.5,145)
const controls=new OrbitControls(camera,renderer.domElement)
controls.maxPolarAngle=Math.PI*.493
controls.minDistance=3;controls.maxDistance=160;controls.enableDamping=true
controls.zoomSpeed=.85;controls.rotateSpeed=.57
const light=put(scene,new T.DirectionalLight(0xffefce,2.73),-10,17,8)
Object.assign(light.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.1,far:52})
light.shadow.mapSize.set(2048,2048);light.shadow.bias=-.00024;light.shadow.normalBias=.023;light.castShadow=true
scene.add(new T.HemisphereLight(0xc9edff,0xa2c3df,1.86))
put(scene,new T.DirectionalLight(0xfff7df,.56),4,4,-6)
buildPort()
bake(land)
fleet()
ocean()
const shadow=mesh(scene,new T.PlaneGeometry(42,42),new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 v;void main(){float d=length(max(abs(v)-vec2(7.4),0.));gl_FragColor=vec4(.034,.21,.27,.32*exp(-.082*d*d)+.24*exp(-.56*d*d));}'
}),.4,-2.97,-.2)
shadow.rotation.x=-Math.PI/2
const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:2})
const pass=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
const shader=new T.ShaderMaterial({
 uniforms:{clock:{value:0},pic:{value:rt.texture},dep:{value:rt.depthTexture},stepUV:{value:new T.Vector2()}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform float clock;uniform sampler2D pic,dep;uniform vec2 stepUV;
 float depth(vec2 p){return .5/(1.-.996551724*texture2D(dep,p).r);}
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
 // A passing bow, behind the miniature
 float ratio=stepUV.y/stepUV.x;
 vec2 q=(v-vec2(.54,.29))*vec2(ratio,1.);
 float band=(length(q)-.681)*17.;
 float fade=pow(max(0.,cos((clock-9.)*.18)),6.);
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
 col+=(light*.056+.09*rays*smoothstep(.14,.97,v.y))*vec3(1.,.765,.354);
 col=mix(col,vec3(.014,.08,.108),edge*.34);
 col=pow(col,vec3(.96))*.98+vec3(.008,.012,.016);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 gl_FragColor=vec4(col+(grain-.5)*.009,1.);
 #include <colorspace_fragment>
 }`
})
mesh(pass,new T.PlaneGeometry(2,2),shader)
let home=V(),target=V(-.72,.23,0),reset=true
function resize(){
 const w=innerWidth,h=innerHeight
 const ratio=Math.min(2,Math.max(1.25,devicePixelRatio),Math.sqrt(3700000/(w*h)))
 camera.aspect=w/h;camera.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3700000/(w*h))));renderer.setSize(w,h);rt.setSize(Math.round(w*ratio),Math.round(h*ratio))
 shader.uniforms.stepUV.value.set(1/rt.width,1/rt.height)
 home=V(10,12,26).normalize().multiplyScalar(Math.max(39.8,49.4/camera.aspect)).add(target)
 if(reset){controls.target.copy(target);camera.position.copy(home);controls.update()}
}
resize()
window.addEventListener('resize',()=>{reset=true;resize()})
renderer.domElement.addEventListener('dblclick',()=>reset=true)
controls.addEventListener('start',()=>reset=false)
let t=0,last=performance.now(),i=0
function draw(now){
 const dt=Math.min(.08,(now-last)/1000);last=now;t+=dt
 if(reset){camera.position.lerp(home,.16);controls.target.lerp(target,.16)}
 controls.target.clamp(V(-9,-2,-9),V(9,7,9))
 controls.update()
 for(const fn of ticks)fn(t,dt)
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=i++%4===0
 shader.uniforms.clock.value=t;renderer.setRenderTarget(rt);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.render(pass,flat)
}
if(location.search.includes('test')){
 window.view=(pos,look,time=5)=>{reset=false;camera.position.set(...pos);controls.target.set(...look);t=time;i=0;draw(last)}
 window.stats=()=>[t,camera.position.toArray(),controls.target.toArray()]
}
if(!location.search.includes('capture'))renderer.setAnimationLoop(draw)
