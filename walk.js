import {T,ticks} from './kit.js'
import {floorAt,onTracks,placeAt} from './walk-ground.js'
import {town,market} from './layout.js'

const clamp=T.MathUtils.clamp
const eye=1.43
const keys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',
 'ShiftLeft','ShiftRight','KeyF','KeyR','Space','KeyC','KeyQ','KeyE','Escape'])

export function createWalk({root,icon,camera,controls,views,playback,layers,parts,leave}){
 const canvas=controls.domElement
 const hud=document.createElement('div')
 hud.id='walk'
 hud.hidden=true
 hud.innerHTML=`
  <div class="bar" id="place">${icon('walk')}<b></b></div>
  <div id="tools" class="bar">
   <button id="fly" title="切换步行和自由飞行 · F"></button>
   <button id="spawn" title="回到邮局前 · R" aria-label="回到邮局前">${icon('reset')}</button>
   <span></span><button id="leave">${icon('close')}返回沙盘</button>
  </div>
  <div id="notice" role="status" hidden></div>
  <div id="tips" class="bar"></div>
  <div id="joystick" aria-label="移动摇杆"><i></i></div>
  <div id="lift"><button aria-label="上升">↑</button><button aria-label="下降">↓</button></div>`
 root.append(hud)
 const get=q=>hud.querySelector(q),label=get('b'),notice=get('#notice'),stick=get('#joystick')
 const held=new Set(),lastFoot=new T.Vector3()
 const slope=parts.hillside.userData.walkSurface
 const pos=camera.position
 // Distance-based motion also works when the visitor backs out of the shop.
 ticks.push(()=>{
  const distance=Math.hypot(pos.x-market.x-2.42,pos.z+4.72,pos.y-2.43)
  const travel=saved ? .52*(1-T.MathUtils.smoothstep(distance,.92,2.1)) : 0
  parts.leftDoor.position.x=-travel
  parts.rightDoor.position.x=travel
 })
 let saved=null,yaw=0,pitch=0,flying=false,touch=null,drag=null,across=0,ahead=0
 let hintUntil=0,noticeUntil=0,heldTrain=false
 const locked=()=>document.pointerLockElement===canvas
 const down=k=>Number(held.has(k))
 function tips(){
  hintUntil=performance.now()+7800
  get('#tips').innerHTML='<kbd>W A S D</kbd>移动<span></span>'+
   (locked()?'鼠标转向　<kbd>Esc</kbd>释放鼠标':'拖动环视 · 单击锁定鼠标')+
   '<span></span><kbd>Shift</kbd>加速'+(flying?'<span></span><kbd>空格 / C</kbd>升降':'')+
   '<span></span><kbd>F</kbd>'+(flying?'落地':'飞行')
  get('#tips').hidden=false
  get('#fly').innerHTML=flying?icon('walk')+'步行':icon('fly')+'自由飞行'
  hud.classList.toggle('air',flying)
  hud.classList.toggle('locked',locked())
 }
 function say(text){
  noticeUntil=performance.now()+1800
  notice.textContent=text
  notice.hidden=false
 }
 function clear(){
  held.clear()
  drag=touch=null
  across=ahead=0
  stick.firstElementChild.style.transform=''
 }
 function orient(){
  camera.rotation.set(pitch,-yaw,0,'YXZ')
 }
 function spawn(){
  clear()
  flying=false
  pos.set(-28.42,eye+.95,.19)
  lastFoot.copy(pos)
  yaw=.88
  pitch=.015
  orient()
  tips()
 }
 function enter(){
  if(saved)return
  saved={position:pos.clone(),target:controls.target.clone(),fov:camera.fov,
   play:{paused:playback.paused,trainPaused:playback.trainPaused,speed:playback.speed},
   visibility:new Map([layers.market,layers.westTown,layers.railway,parts.crossing].map(n=>[n,n.visible]))}
  views.interrupt()
  controls.enabled=false
  for(const node of saved.visibility.keys())node.visible=true
  Object.assign(playback,{paused:false,trainPaused:false,speed:1})
  camera.userData.walking=true
  camera.clearViewOffset()
  views.setFov(68)
  hud.hidden=false
  canvas.style.cursor='grab'
  spawn()
  update(0)
 }
 function exit(){
  if(!saved)return
  const snapshot=saved
  saved=null
  if(locked())document.exitPointerLock()
  canvas.style.removeProperty('cursor')
  hud.hidden=true
  notice.hidden=true
  clear()
  heldTrain=false
  for(const [node,visible] of snapshot.visibility)node.visible=visible
  Object.assign(playback,snapshot.play)
  camera.userData.walking=false
  views.setFov(snapshot.fov)
  // Clear any residual orbit inertia before restoring the exact view.
  controls.enabled=true
  const damping=controls.enableDamping
  controls.enableDamping=false
  controls.update()
  pos.copy(snapshot.position)
  controls.target.copy(snapshot.target)
  controls.update()
  controls.enableDamping=damping
  leave()
 }
 function trainNear(){
  return Math.abs(layers.railway.userData.carPosition.x-town.crossing)<5.84
 }
 function eyeAt(x,z,floor){
  // Lower the eye slightly to pass under the fabric at the shop entrance.
  const underCurtain=Math.abs(x-market.x-2.42)<.6
  return floor+eye-(underCurtain ? .19*Math.max(0,1-Math.abs(z+3.91)/.46) : 0)
 }
 function toggleFlight(){
  if(flying){
   const floor=floorAt(pos.x,pos.z,slope)
   if(floor===null||onTracks(pos.x,pos.z)){
    pos.copy(lastFoot)
    say('此处无法落脚，已回到上次步行点')
   }else{
    pos.y=eyeAt(pos.x,pos.z,floor)
    lastFoot.copy(pos)
   }
  }
  flying=!flying
  tips()
 }
 function step(x,z){
  const floor=floorAt(x,z,slope)
  if(floor===null||Math.abs(eyeAt(x,z,floor)-pos.y)>.17)return false
  if(onTracks(x,z)&&!onTracks(pos.x,pos.z)&&trainNear()){
   say('电车通过中，请稍候')
   return false
  }
  pos.set(x,eyeAt(x,z,floor),z)
  if(!onTracks(x,z))lastFoot.copy(pos)
  return true
 }
 function update(dt){
  if(!saved)return false
  const now=performance.now()
  if(now>hintUntil)get('#tips').hidden=true
  if(now>noticeUntil)notice.hidden=true
  yaw+=dt*1.86*(down('ArrowRight')-down('ArrowLeft'))
  pitch=clamp(pitch+dt*1.48*(down('ArrowUp')-down('ArrowDown')),-1.54,1.54)
  orient()
  const forward=down('KeyW')-down('KeyS')+ahead,right=down('KeyD')-down('KeyA')+across
  const lift=flying?down('Space')+down('KeyE')-down('KeyC')-down('KeyQ'):0
  const boost=down('ShiftLeft')||down('ShiftRight')
  const distance=dt*(flying?3.7:1.65)*(boost?2.2:1)/Math.max(1,Math.hypot(forward,right,lift))
  const sin=Math.sin(yaw),cos=Math.cos(yaw),stride=forward*(flying?Math.cos(pitch):1)
  const dx=(stride*sin+right*cos)*distance,dz=(right*sin-stride*cos)*distance
  if(flying){
   pos.x+=dx
   pos.z+=dz
   pos.y+=(lift+forward*Math.sin(pitch))*distance
  }else if(dx||dz){
   // Small substeps prevent tunneling at low frame rates. Slide along hard edges.
   const n=Math.ceil(Math.hypot(dx,dz)/.034)
   for(let i=0;i<n;i++){
    const x=pos.x+dx/n,z=pos.z+dz/n
    if(!step(x,z)){
     if(dx)step(x,pos.z)
     if(dz)step(pos.x,z)
    }
   }
  }
  // Keep the tram outside the occupied crossing if the visitor stops on it.
  const hold=!flying&&onTracks(pos.x,pos.z)&&trainNear()
  if(hold!==heldTrain)playback.trainPaused=heldTrain=hold
  const name=flying?'自由飞行':placeAt(pos.x,pos.z)
  if(label.textContent!==name)label.textContent=name
  return true
 }
 function look(mx,my){
  yaw+=mx*.0034
  pitch=clamp(pitch-my*.0034,-1.54,1.54)
 }
 canvas.addEventListener('dblclick',e=>{
  if(saved)e.stopImmediatePropagation()
 },true)
 canvas.addEventListener('pointerdown',e=>{
  if(!saved||locked()||drag||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}
 })
 canvas.addEventListener('pointermove',e=>{
  if(!saved||locked()||drag?.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.d+=Math.abs(dx)+Math.abs(dy)
  drag.x=e.clientX;drag.y=e.clientY
  look(dx,dy)
 })
 canvas.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return
  const click=drag.d<4&&e.pointerType==='mouse'
  drag=null
  if(click&&canvas.requestPointerLock){
   try{canvas.requestPointerLock()?.catch(()=>say('可按住鼠标拖动环视'))}
   catch{say('可按住鼠标拖动环视')}
  }
 })
 canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null})
 document.addEventListener('mousemove',e=>{if(saved&&locked())look(e.movementX,e.movementY)})
 document.addEventListener('pointerlockchange',()=>{
  if(!saved&&locked())document.exitPointerLock()
  if(saved){clear();tips()}
 })
 window.addEventListener('blur',clear)
 window.addEventListener('keydown',e=>{
  if(!saved||e.ctrlKey||e.altKey||e.metaKey||!keys.has(e.code))return
  e.preventDefault()
  if(e.repeat)return
  if(e.code==='Escape'){
   if(locked())document.exitPointerLock()
   else exit()
   return
  }
  if(e.code==='KeyF')toggleFlight()
  if(e.code==='KeyR')spawn()
  held.add(e.code)
 })
 window.addEventListener('keyup',e=>held.delete(e.code))
 get('#leave').onclick=exit
 get('#fly').onclick=toggleFlight
 get('#spawn').onclick=spawn
 function moveStick(e){
  if(touch!==e.pointerId)return
  const box=stick.getBoundingClientRect()
  const x=e.clientX-box.left-box.width/2,y=e.clientY-box.top-box.height/2
  const length=Math.max(32,Math.hypot(x,y))
  across=x/length;ahead=-y/length
  stick.firstElementChild.style.transform='translate('+across*31+'px,'+(-ahead*31)+'px)'
 }
 stick.onpointerdown=e=>{touch=e.pointerId;stick.setPointerCapture(touch);moveStick(e)}
 stick.onpointermove=moveStick
 stick.onlostpointercapture=()=>{touch=null;across=ahead=0;stick.firstElementChild.style.transform=''}
 for(const [i,b] of [...get('#lift').children].entries()){
  const key=i?'KeyC':'Space'
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(key)}
  b.onlostpointercapture=()=>held.delete(key)
 }
 return {enter,update,get active(){return !!saved}}
}