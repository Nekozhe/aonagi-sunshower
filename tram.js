import {T,group,box,cyl,rod,bake,ticks,ink,dark,metal,pi} from './kit.js'
import {railway as line,mountain as m,town} from './layout.js'
import {buildBody,slide} from './tram-body.js'
import {buildInterior} from './tram-interior.js'

const {head,track,wire}=line
const steel=0x576469

// Arrival, departure and stop position. The last point closes the loop.
// Open at departure from the tunnel. Station and western cues use this same clock.
const station=-11.85,phase=-1.4,ramp=1.2
function timetable(turn,arrival){
 const period=2*arrival
 return [[0,1.4,m.stop],[21,23.6,station],[arrival,arrival+1.4,turn],[period-22.2,period-19.6,station],[period,period,m.stop]]
}
const longLine=timetable(town.stop,38),shortLine=timetable(-19.56,30)
export const period=longLine[4][0]
const stopX=(x,mountain)=>!mountain&&x===m.stop?5.36:x
// Damped response to a step in longitudinal acceleration. Superpose the
// four edges of the trapezoidal speed profile so seeking is deterministic.
function response(t){
 if(t<=0)return 0
 return 1-Math.exp(-3.8*t)*(Math.cos(9*t)+3.8/9*Math.sin(9*t))
}
function sway(t,mountain,service){
 const period=service[4][0]
 let angle=0
 for(let i=0;i<service.length-1;i++){
  const [,leave,a]=service[i],[end,,b]=service[i+1]
  const u=T.MathUtils.euclideanModulo(t-leave,period),d=end-leave
  // Carry the previous braking impulse across arrival and the loop boundary.
  if(u>d+3)continue
  const acceleration=(stopX(b,mountain)-stopX(a,mountain))/((d-ramp)*ramp)
  angle-=acceleration/12*(response(u)-response(u-ramp)-response(u-d+ramp)+response(u-d))
 }
 return angle
}
export function runAt(seconds,mountain=true,extended=true){
 const service=extended?longLine:shortLine,period=service[4][0]
 const t=T.MathUtils.euclideanModulo(seconds-phase,period)
 const next=service.findIndex(([arrive])=>arrive>t)
 const [start,leave,a]=service[next-1],[end,,b]=service[next]
 // Trapezoidal speed profile with a 1.2 s ramp at both ends.
 const d=end-leave,u=Math.max(0,t-leave)
 const travel=u<ramp?u*u/(2*ramp):u>d-ramp?d-ramp-(d-u)**2/(2*ramp):u-ramp/2
 // With the extension disabled terminate on the old viaduct, at the same phase.
 const left=stopX(a,mountain),right=stopX(b,mountain)
 const x=left+(right-left)*travel/(d-ramp)
 const warning=extended&&Math.abs(x-town.crossing)<5.84
 const flash=warning?Math.sin(7*seconds)>0?1:-1:0
 const pantograph=1-(line.wire-m.wire)/(line.wire-head-2.54)*T.MathUtils.clamp((x+1.954-9.5)/(11.47-9.5),0,1)
 const atStation=a===station
 const doors=atStation?T.MathUtils.smoothstep(t-start,.14,.68)*(1-T.MathUtils.smoothstep(t-leave,-.8,-.2)):0
 const swing=sway(t,mountain,service)
 return {x,doors,swing,flash,pantograph,hidden:x>=15.77,warning,forward:b>a,stopped:t>=start&&t<=leave}
}

function bogie(g,x){
 const truck=group(g,x,0,0)
 box(truck,dark,0,.287,0,1.384,.243,1.184,.049)
 for(const s of [-1,1]){
  box(truck,steel,0,.276,s*.637,1.256,.179,.065,.039)
  for(const u of [-.433,.433]){
   cyl(truck,ink,u,.208,s*.525,.208,.149,.208,16).rotation.x=pi/2
   cyl(truck,metal,u,.208,s*.678,.112,.076).rotation.x=pi/2
   cyl(truck,dark,u,.208,s*.726,.072,.036).rotation.x=pi/2
   cyl(truck,steel,u,.208,s*.751,.044,.02,.044,6).rotation.x=pi/2
   for(let i=0;i<6;i++){
    const a=i*pi/3
    cyl(truck,ink,u+.091*Math.cos(a),.208+.091*Math.sin(a),s*.722,.009,.018,.009,6).rotation.x=pi/2
   }
   rod(truck,metal,[u*.72,.315,s*.689],[u*.49,.178,s*.689],.021)
  }
  for(const u of [-.118,.118]){
   cyl(truck,dark,u,.265,s*.674,.049,.21)
   for(let j=0;j<4;j++)cyl(truck,steel,u,.19+j*.048,s*.674,.074,.024)
  }
  box(truck,ink,0,.161,s*.672,.424,.045,.167,.011)
 }
}

function car(p){
 const g=group(p,0,head,track)
 for(const s of [-1,1])bogie(g,s*2.133)
 box(g,steel,0,.29,0,1.961,.333,1.302,.041)
 const {doors,headlights}=buildBody(g)
 const straps=buildInterior(g)
 for(const x of [-2.44,-1.076,.273]){
  box(g,metal,x,2.57,0,.873,.134,.933,.035)
  box(g,0xc4c6b9,x,2.658,0,.828,.104,.852,.024)
  for(let j=0;j<7;j++)box(g,steel,x-.27+j*.091,2.717,0,.033,.016,.651)
 }
 const pan=group(g,1.954,2.54,0)
 for(const x of [-.45,.45])for(const z of [-.391,.391])cyl(pan,dark,x,.067,z,.061,.134)
 box(pan,metal,0,.156,0,1.072,.067,.927)
 const high=wire-head-2.54
 for(const s of [-1,1])for(const a of [-1,1]){
  rod(pan,ink,[0,.19,s*.292],[a*.612,.576,s*.292],.029)
  rod(pan,metal,[a*.612,.576,s*.292],[0,high-.054,s*.292],.027)
 }
 box(pan,dark,0,high-.042,0,.183,.05,1.174)
 bake(pan)
 bake(g)
 // Attenuate each part as it passes the skew mouth, including labels and lamps.
 // Clone materials so the shared toon shader on the rest of the town stays intact.
 const fade={value:1},materials=new Map()
 g.traverse(o=>{
  if(!o.isMesh)return
  if(materials.has(o.material)){o.material=materials.get(o.material);return}
  const source=o.material,mat=source.clone()
  materials.set(source,mat)
  mat.customProgramCacheKey=()=>source.customProgramCacheKey()+'-bore'
  mat.onBeforeCompile=shader=>{
   source.onBeforeCompile(shader)
   shader.uniforms.carLight=fade
   shader.vertexShader='varying float bore;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    vec3 world=(modelMatrix*vec4(transformed,1.)).xyz;
    bore=world.x-${m.portal}-${m.skew}*(world.z-(${track}));
    #include <project_vertex>`)
   shader.fragmentShader='varying float bore;uniform float carLight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight*=mix(1.,.008,smoothstep(-.12,1.32,bore))*carLight;
    #include <opaque_fragment>`)
  }
  o.material=mat
 })
 return {g,headlights,pan,fade,doors,straps}
}

// A layer change alters only the western part of the schedule. Match distance
// on the same leg, clamping to the old terminus if its track is all that remains.
function retime(seconds,extended){
 const from=extended?shortLine:longLine,to=extended?longLine:shortLine
 const t=T.MathUtils.euclideanModulo(seconds-phase,from[4][0])
 if(t<=from[1][1])return t+phase
 if(t>=from[3][0])return t+phase+to[3][0]-from[3][0]
 if(t>=from[2][0]&&t<=from[2][1])return t+phase+to[2][0]-from[2][0]
 const leg=t<from[2][0]?1:2,x=runAt(seconds,true,!extended).x
 let lo=to[leg][1]+phase,hi=to[leg+1][0]+phase
 for(let i=0;i<26;i++){
  const mid=(lo+hi)/2
  if((runAt(mid,true,extended).x<x)===(leg===2))lo=mid
  else hi=mid
 }
 return (lo+hi)/2
}

export function addService(district,playback,mountain,westTown){
 const {g,headlights,pan,fade,doors,straps}=car(district)

 // Use absolute time for deterministic capture. Subtract only locally paused time.
 let offset=0,held=null,cue=false,extended=westTown.visible,previousLine=null
 district.userData.carPosition=g.position
 district.userData.cueArrival=()=>{cue='station'}
 district.userData.cueWest=()=>{cue='west'}
 district.userData.cueHillside=()=>{cue='hillside'}
 ticks.push(t=>{
  if(extended!==westTown.visible){
   extended=westTown.visible
   // Switching back before the train advances must also restore a position
   // beyond the short line, including its braking and strap state.
   const before=held??t-offset
   const time=previousLine&&Math.abs(before-previousLine.after)<1e-8
    ?previousLine.before:retime(before,extended)
   previousLine={before,after:time}
   offset=t-time
   if(held!==null)held=time
  }
  if(cue){
   previousLine=null
   const arrival=(extended?longLine:shortLine)[3][0]+phase
   const travel=playback.paused||playback.trainPaused?0:.86*playback.speed
   let time=arrival+(travel?-travel:1.3)
   if(cue==='west'&&extended)time=phase+longLine[2][0]-4.1
   if(cue==='hillside'&&extended)time=26.87-travel
   offset=t-time
   held=null
   cue=false
  }
  if(playback.trainPaused)held??=t-offset
  else if(held!==null){offset=t-held;held=null}
  const time=held??t-offset,state=runAt(time,mountain.visible,extended)
  g.position.x=state.x
  g.visible=!state.hidden
  pan.scale.y=state.pantograph
  for(const {leaf,closed,direction} of doors)leaf.position.x=closed+direction*slide*state.doors
  for(const strap of straps)strap.rotation.z=state.swing
  fade.value=1-T.MathUtils.smoothstep(state.x,15.32,15.77)
  for(const {lamp,s} of headlights)lamp.material.color.setHex((s>0)===state.forward?0xffedaa:0xc84230)
  district.userData.crossingFlash=state.flash
 })
 district.userData.service=()=>({x:g.position.x,paused:held!==null,hidden:!g.visible,doorTravel:doors[0].closed-doors[0].leaf.position.x,swing:straps[0].rotation.z})
}