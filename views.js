import {T,V} from './kit.js'

// Position and orbit target are in world space. Home depends on the viewport.
export const presets=[
 {id:'home',title:'港湾全景',icon:'panorama'},
 {id:'quay',title:'食堂与栈桥',icon:'shop',position:[-10,6.8,16],target:[-4.52,2.24,.37]},
 {id:'market',title:'露天小渔市',icon:'market',position:[-13.66,7.3,20.53],target:[-16,2.5,.217]},
 {id:'alley',title:'干物店与后巷',icon:'alley',position:[-19.72,9.73,7.09],target:[-16.09,2.42,-5.32]},
 {id:'dive',title:'海床剖面',icon:'fish',position:[3,0,17],target:[1,-.55,6],fit:.83},
 {id:'tower',title:'红白灯塔',icon:'tower',position:[14,6.1,14.8],target:[7.355,3.78,1.198],fit:.71},
 {id:'railway',title:'青凪駅与铁道',icon:'train',position:[-11.38,16.4,16.8],target:[-7.96,4.2,-13.15],fit:1.85},
 {id:'mountain',title:'翠岗隧道与登山道',icon:'mountain',position:[5.06,14.47,20.54],target:[12.84,4.11,-6.28],fit:1.45},
 {id:'westTown',title:'西侧老街与铁道',icon:'post',position:[-30.2,9.47,15.76],target:[-28.8,3.22,-4.6],fit:1.43},
 {id:'hillside',title:'紫阳花坂道',icon:'mountain',position:[-21.07,8.035,5.012],target:[-22.853,2.966,-8],fit:1.6,fov:41},
 {id:'hilltop',title:'坂道俯视',icon:'panorama',position:[-22.678,26.95,-9.085],target:[-22.678,2.43,-9.086],fit:1.12},
 {id:'tram',title:'301号电车近景',icon:'train',position:[-6.29,5.51,-6.41],target:[-11.24,5.18,-13.48],fit:.44}
]

export function createViews(camera,controls,home,origin){
 const standardFov=camera.fov
 function setFov(value=standardFov){
  if(camera.fov===value)return
  camera.fov=value
  camera.updateProjectionMatrix()
 }
 let flight=null
 const offset=V(),arc=new T.Spherical()
 function interrupt(){
  flight=null
  views.onSelect?.(null)
 }
 function go(preset=presets[0]){
  // Consume the last orbit inertia once, before taking over the camera.
  const damping=controls.enableDamping
  controls.enableDamping=false
  controls.update()
  controls.enableDamping=damping
  const target=preset.target?V(...preset.target):origin.clone()
  const position=preset.position?V(...preset.position):home.clone()
  if(preset.position){
   position.sub(target).multiplyScalar(Math.max(1,(preset.fit??1.27)/camera.aspect)).add(target)
  }
  const start=new T.Spherical().setFromVector3(offset.subVectors(camera.position,controls.target))
  const end=new T.Spherical().setFromVector3(offset.subVectors(position,target))
  // Use the short arc, even when starting from the back of the model.
  end.theta=start.theta+T.MathUtils.euclideanModulo(end.theta-start.theta+Math.PI,Math.PI*2)-Math.PI
  flight={from:controls.target.clone(),target,start,end,fromFov:camera.fov,toFov:preset.fov??standardFov,elapsed:0}
  views.onSelect?.(preset.id)
 }
 function update(dt){
  if(!flight)return
  const {from,target,start,end}=flight
  flight.elapsed+=dt
  const t=Math.min(1,flight.elapsed/.86),k=t*t*(3-2*t)
  setFov(T.MathUtils.lerp(flight.fromFov,flight.toFov,k))
  controls.target.lerpVectors(from,target,k)
  for(const key of ['radius','theta','phi'])arc[key]=T.MathUtils.lerp(start[key],end[key],k)
  camera.position.setFromSpherical(arc).add(controls.target)
  if(t===1)flight=null
 }
 function reset(){
  flight=null
  setFov()
  controls.target.copy(origin)
  camera.position.copy(home)
  controls.update()
  views.onSelect?.('home')
 }
 const views={go,reset,update,interrupt,setFov}
 controls.addEventListener('start',interrupt)
 controls.domElement.addEventListener('dblclick',()=>go())
 return views
}
