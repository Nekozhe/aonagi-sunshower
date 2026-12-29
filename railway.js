import {scene,group,bake,block,ground,ticks,box,ball,cyl,rod,rail,face,cable,label,cream,ink,wood,dark,metal,gold,teal,red,pi,tau} from './kit.js'
import {makeRng} from './market.js'
import {roof} from './village.js'
import {market,vergeColor,ballastColor,west,east,center,width,railway as line} from './layout.js'
import {addService} from './tram.js'

const {track,head,wire,deck,platform,hill,north}=line
const cedar=0x89563e,beam=0x60463b,plank=0xc88a54,slate=0x355369
const stones=[0xa2a796,0xaeb1a2,0x89988b,0x98a396,0xb0b09b]
const leaves=[0x488450,0x6caa49,0x98be4d,0x427858,0x84b34b]
const choose=(r,palette)=>palette[Math.floor(r(0,palette.length))]

// Staggered stone courses, in the wall's local frame (+Z out).
export function masonry(g,r,x,z,length,low,high,angle=0){
 const q=group(g,x,0,z,angle),rows=Math.ceil((high-low)/.455)
 const h=(high-low-.12)/rows,n=Math.max(1,Math.round(length/.78)),w=length/n
 block(q,0x697970,0,(high+low-.14)/2,-.086,length-.04,high-low-.14,.152,'bottom')
 for(let j=0;j<rows;j++){
  for(let i=0;i<n+j%2;i++){
   const a=Math.max(0,i-j%2*.5),b=Math.min(n,i+1-j%2*.5)
   box(q,choose(r,stones),((a+b)-n)*w/2,low+h*(j+.5),0,(b-a)*w-.021,h-.022,r(.074,.111),.03)
  }
 }
 // End caps fit between transverse coping stones without overlapping corners.
 const trim=angle===pi/2||angle===-pi/2?.23:0
 box(q,0xc5c3ac,0,high-.05,0,length-.016-trim,.14,.23,.014)
}

function terraces(p,r,end,rim){
 const front=market.exit.z,back=front-.16
 // One continuous terrace and grass skin. Keep the flanking masonry draws
 // stable, with an independently seeded infill between the two old runs.
 block(p,0x718579,center,(deck-2.16)/2,(north+back)/2,width,deck+2.16,back-north,'top east')
 ground(p,vergeColor,west,east,north,back,deck)
 for(const [a,b,rng] of [[west,-20.88,r],[-20.88,-18.62,makeRng(2351)],[-18.62,east,r]]){
  masonry(p,rng,(a+b)/2,front-.115,b-a,market.pavement,deck)
 }
 for(const x of [west,east])masonry(x===east?end:rim,r,x,-14.055,9.89,-2.15,deck,x===west?-pi/2:pi/2)
 masonry(p,r,center,north,width,-2.15,deck,pi)
 // Hill behind the platform, widening on the residential side.
 for(const [a,b,z] of [[west,-7.05,-17.52],[-7.05,east,-15.46]]){
  const w=b-a
  block(p,0x71876b,(a+b)/2,(deck+hill)/2,(z+north)/2,w,hill-deck,z-north,'top bottom east')
  ground(p,0x8aaa52,a,b,north,z,hill)
  masonry(p,r,(a+b)/2,z,w,deck,hill)
 }
 masonry(p,r,-7.05,-16.49,2.06,deck,hill,-pi/2)
 masonry(p,r,center,north,width,deck,hill,pi)
 masonry(rim,r,west,-18.26,1.48,deck,hill,-pi/2)
 masonry(end,r,east,-17.23,3.54,deck,hill,pi/2)
}

// Both districts join their rail heads and contact wire at x = -23.
export function runningRails(p,a,b,omit){
 for(const side of [-1,1]){
  const z=track+side*.525
  block(p,0x865a47,(a+b)/2,head-.074,z,b-a,.116,.077,omit)
  block(p,0xb3b8b1,(a+b)/2,head-.02,z,b-a,.04,.108,omit)
 }
 // Open the end of the new contact wire at the joint.
 if(omit==='east')block(p,ink,(a+b)/2,wire,track,b-a,.034,.034,'east')
 else rod(p,ink,[a,wire,track],[b,wire,track],.017)
}

function permanentWay(p,r){
 block(p,ballastColor,center,deck+.07,track,width,.14,2.32,'bottom')
 const infill=makeRng(73519)
 for(let i=0;i<1050;i++){
  const x=r(west+.07,east-.07),off=r(-1.09,1.09)
  const gravel=Math.abs(x+19.75)<1.19?infill:r
  const s=gravel(.03,.087)
  ball(p,choose(gravel,[0x736e66,0xc4bfa9,0x686e6e,0xb6a892]),x,deck+.14,track+off,s,.04,s*.77,0)
 }
 for(let i=0;i<82;i++){
  const x=west+.16+i*(width-.32)/81
  box(p,i%4?beam:cedar,x,deck+.197,track,.203,.115,1.734,.012)
  for(const s of [-1,1])box(p,0x545858,x,deck+.268,track+s*.525,.165,.041,.264)
 }
 runningRails(p,west,9.5,'')
 // Close both sides of the track. The short steps beyond it only serve
 // the platform from the rear walk, reached from the western trail.
 const start=west+.052
 const n=10,span=-16.54-start
 for(let i=0;i<=n;i++)box(p,beam,start+span*i/n,deck+.334,-12.068,.081,.67,.083)
 for(const h of [.21,.51])box(p,wood,west+(span+.052)/2,deck+h,-12.015,span+.052,.079,.047)
 const approach=-17.92,walk=head-.02
 block(p,0xcac5ad,(west+approach)/2,(walk+deck)/2,-16.4075,approach-west,walk-deck,2.155,'bottom')
 fence(p,west+.085,walk,-15.408,approach-west-.163)
 const h=platform-walk
 for(let i=0;i<4;i++){
  const y=walk+(i+1)*h/4
  block(p,0xcac7b8,approach+(i+.5)*.33,(y+deck)/2,-16.3025,.33,y-deck,1.945,
   i===0?'bottom west east':'bottom east')
 }
 // Tensioned contact wire below a sagging messenger with vertical droppers.
 overhead(p,[-22.46,-16.97,-7.48,1.18,8.68])
}

export function overhead(p,supports,join=false){
 for(const [i,x] of supports.entries()){
  const side=x===-16.97||x===-7.48?1:-1,z=track+side*1.61
  if(!join||i<supports.length-1){
   cyl(p,0x888879,x,(deck+wire+.92)/2,z,.088,wire+.92-deck,.067)
   cyl(p,ink,x,deck+.31,z,.13,.62)
   for(const h of [.14,.63,.87])cyl(p,dark,x,wire+h,z,.102,.067)
   rod(p,metal,[x,wire+.64,z],[x,wire+.64,track-side*.26],.044)
   rod(p,metal,[x,wire+.08,z],[x,wire+.64,track+side*.15],.033)
   rod(p,metal,[x,wire+.16,z],[x,wire,track],.021)
   for(let j=0;j<4;j++)cyl(p,cream,x,wire+.69+.064*j,track,.075,.04)
  }
  if(!i)continue
  const a=supports[i-1],mid=(a+x)/2
  cable(p,dark,[[a,wire+.88,track],[mid,wire+.36,track],[x,wire+.88,track]],.014)
  for(const f of [.25,.5,.75])rod(p,metal,[a+(x-a)*f,wire,track],[a+(x-a)*f,wire+(f===.5?.36:.555),track],.009)
 }
}

function fence(p,x,y,z,w){
 const n=Math.ceil(w/.52)
 for(let i=0;i<=n;i++){
  const u=x+w*i/n
  box(p,cedar,u,y+.405,z,.096,.81,.096)
  cyl(p,plank,u,y+.85,z,.075,.08,0,4).rotation.y=pi/4
 }
 for(const h of [.28,.62])box(p,wood,x+w/2,y+h,z+.058,w,.086,.068)
}

function station(p){
 const g=group(p,-11.85,platform,-15.94)
 block(g,0x767f7d,0,(deck-platform-.135)/2,0,9.5,platform-deck-.135,2.91,'bottom')
 for(let i=0;i<10;i++){
  const x=-4.275+i*.95
  box(g,0xd6d4c7,x,-.085,0,.943,.17,2.942,.009)
  box(g,0x999f96,x,-.37,1.45,.928,.352,.049)
  box(g,gold,x,.014,1.158,.939,.028,.193)
  for(const j of [-1,0,1])box(g,0xffde79,x,.035,1.158+j*.05,.89,.022,.018)
 }
 fence(g,-4.689,0,-1.356,9.302)
 const hut=group(g,-.89,0,-.32)
 box(hut,beam,0,1,-.841,4.44,2,.105)
 for(let i=0;i<29;i++)box(hut,i%3?cedar:wood,(i-14)*.15,.67,-.778,.14,1.34,.056)
 box(hut,0xe9d9b6,0,1.682,-.77,4.3,.633,.082)
 for(const x of [-2.139,2.139])for(const z of [-.764,.72]){
  box(hut,beam,x,1.08,z,.137,2.16,.137)
  box(hut,0x8b908b,x,.125,z,.228,.25,.228)
  rod(hut,cedar,[x,1.62,z],[x*.787,2.077,z],.05)
 }
 box(hut,wood,0,2.019,.71,4.75,.166,.142)
 roof(hut,2.135,4.995,2.183,.503,slate)
 box(hut,beam,0,1.906,1.203,1.904,.751,.137,.033)
 label(hut,0,1.995,1.278,1.788,.454,'青 凪 駅','#fff7de','#163a4a')
 label(hut,0,1.667,1.278,1.788,.196,'A O N A G I','#215460','#fffbe9')
 for(const x of [-1.565,.227]){
  box(hut,ink,x,.224,-.302,.094,.448,.546)
  box(hut,ink,x,.644,-.535,.085,.583,.066)
 }
 for(let j=0;j<4;j++)box(hut,plank,-.667,.456,-.464+j*.131,2.373,.066,.118)
 for(let j=0;j<3;j++)box(hut,plank,-.667,.638+j*.143,-.529,2.373,.12,.064)
 // Printed departures, a coin ticket machine and a public phone box.
 box(hut,cream,.875,1.128,-.681,.577,.886,.07)
 label(hut,.875,1.448,-.641,.558,.168,'時 刻 表','#18606b','#fffadd')
 for(let j=0;j<7;j++)box(hut,j%3?metal:red,.877,1.27-j*.083,-.64,.459,.024,.01)
 const ticket=group(hut,1.62,0,-.397)
 box(ticket,0xdad8ca,0,.753,0,.649,1.506,.568,.048)
 box(ticket,ink,0,1.06,.291,.535,.588,.032)
 label(ticket,0,1.4,.29,.592,.173,'きっぷ','#284658','#fffbe3')
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)box(ticket,j===2?gold:cream,(i-1.5)*.112,1.249-j*.087,.311,.084,.06,.018)
 box(ticket,0x7bb5ac,-.071,.894,.316,.289,.155,.02)
 box(ticket,ink,0,.463,.29,.363,.094,.031)
 const booth=group(g,2.46,0,-.543)
 box(booth,0x5d919b,0,.989,-.286,.797,1.941,.188)
 for(const s of [-1,1])for(const v of [-1,1])box(booth,0xffcf74,.377*s,.954,v*.361,.066,1.908,.065)
 for(const s of [-1,1])box(booth,0x86b7bb,.373*s,1,0,.034,1.82,.685)
 box(booth,0xe69a50,0,1.968,0,.929,.229,.877,.041)
 label(booth,0,1.963,.447,.741,.162,'電  話','#dc6944','#fff2ce')
 box(booth,cream,0,.143,0,.786,.286,.749)
 box(booth,teal,0,1.045,0,.429,.512,.359,.047)
 box(booth,ink,-.132,1.056,.205,.085,.393,.085,.032)
 for(const i of [-1,0,1])box(booth,cream,.06,1.069+i*.082,.189,.147,.037,.019)
 // A second enamel sign remains visible when the train covers the shelter.
 for(const x of [-4.423,-3.158])cyl(g,ink,x,.728,.281,.036,1.456)
 box(g,ink,-3.79,1.408,.28,1.53,.609,.106)
 label(g,-3.79,1.485,.337,1.466,.384,'あ お な ぎ','#fffce5','#18364a')
 label(g,-3.79,1.217,.337,1.466,.15,'潮見  ◀  AONAGI  ▶  岬','#26766c','#fffce1')
}

function cottage(p,x,z,w,h,angle,tiles){
 const g=group(p,x,hill,z,angle),d=2.09
 box(g,0xffeac7,0,h/2,0,w,h,d)
 box(g,0x828780,0,.124,0,w+.083,.248,d+.1)
 roof(g,h,w+.515,d+.49,.797,tiles)
 for(const side of [-1,1]){
  const wall=group(g,0,0,side*d/2,side<0?pi:0)
  for(const j of [-1,1])box(wall,beam,j*(w/2-.055),h/2,0,.104,h,.106)
  for(const y of [.29,1.55,h-.078])box(wall,cedar,0,y,.037,w,.114,.102)
  for(const i of [-1,1])for(const level of [0,1]){
   const win=group(wall,i*w*.225,level?h-.626:.91,.082)
   const width=w*.349
   box(win,ink,0,0,0,width,.816,.073)
   for(const s of [-1,1]){
    box(win,level?0x57808a:0x45646c,s*width*.241,0,.047,width*.436,.73,.028)
    box(win,wood,0,s*.408,.04,width+.101,.078,.121)
   }
   box(win,cedar,0,0,.073,.049,.81,.063)
   box(win,beam,0,.196,.081,width,.041,.049)
   if(level&&side===1){
    box(win,wood,0,-.414,.155,width+.126,.064,.29)
    for(let k=0;k<7;k++)box(win,cedar,(k/6-.5)*width,-.25,.274,.039,.362,.042)
    box(win,beam,0,-.086,.274,width+.134,.051,.06)
   }
  }
  const end=group(g,side*w/2,h-.715,.09,side*pi/2)
  box(end,cedar,0,0,0,.89,.812,.071)
  for(const a of [-1,1])box(end,0x427285,a*.193,0,.039,.34,.666,.04)
 }
 const awning=group(g,0,1.643,1.253)
 awning.rotation.x=.277
 box(awning,tiles,0,0,0,w+.231,.095,.765)
 for(let i=0;i<15;i++)box(awning,ink,(i/14-.5)*w,.053,0,.03,.039,.762)
 for(const s of [-1,1])box(g,beam,s*(w/2-.069),.834,1.517,.088,1.668,.091)
 box(g,wood,-w*.2,.805,1.213,.867,1.59,.102)
 for(let i=0;i<6;i++)box(g,plank,-w*.2+(i-2.5)*.128,.809,1.274,.048,1.434,.035)
}

function garden(p,r){
 function tree(x,y,z,s){
  const g=group(p,x,y,z)
  g.scale.setScalar(s)
  cyl(g,wood,0,1.19,0,.155,2.38,.088)
  for(let j=0;j<9;j++){
   const a=j*2.4,u=Math.cos(a)*Math.sqrt(j)*.299,v=Math.sin(a)*Math.sqrt(j)*.258
   if(j%2)rod(g,wood,[0,1.14,0],[u,2.18,v],.065)
   const h=3.01-j*.115
   ball(g,choose(r,leaves),u,h,v,.793,.849,.706,1)
   for(let k=0;k<3;k++)ball(g,choose(r,leaves),u+r(-.41,.41),h+.56,v+r(-.34,.34),.461,.436,.464,0)
  }
 }
 function flowers(x,y,z,s){
  // Preserve the east end of the line when thinning the bank above the slope.
  const c=choose(r,[0x83a5ee,0xc698e6,0xecaddb,0xa8a2ed])
  const lobes=Array.from({length:7},()=>[choose(r,leaves),r(-.043,.083)])
  if(y===deck&&x<market.exit.east)return
  const g=group(p,x,y,z)
  g.scale.setScalar(s)
  for(let j=0;j<7;j++){
   const a=j*tau/7,u=Math.cos(a)*.237,v=Math.sin(a)*.177
   // Opposite lobes otherwise share flat facets on the sides of each clump.
   ball(g,lobes[j][0],u,.276,v,.236,.284,.241,0).rotation.y=a
   ball(g,c,u,.507+lobes[j][1],v,.136,.129,.136,1)
   ball(g,0xe3ddf7,u+.041,.601,v+.048,.055,.054,.055,0)
  }
 }
 cottage(p,-5.164,-17.495,2.857,2.965,-.044,slate)
 cottage(p,.567,-17.594,2.693,2.693,.085,0x925749)
 cottage(p,6.133,-17.433,2.669,3.194,-.09,0x315064)
 for(const [x,z,s] of [[-21.77,-18.213,.934],[-18.21,-18.14,.778],[-17.046,-18.16,.615],[-9.548,-18.09,.776],[-7.93,-18.12,.648],[-2.716,-17.473,1.308],[-1.434,-17.978,.743],[2.839,-17.827,.805],[3.909,-17.608,1.297],[8.205,-17.57,.849]])tree(x,hill,z,s)
 for(const [a,b] of [[-22.74,-19.961],[-18.746,-16.92],[-10.145,-7.44],[-3.632,-.911],[1.932,4.566],[7.635,8.65]]){
  for(let x=a;x<b;x+=.25){
   const z=r(-18.63,-18.39)
   ball(p,choose(r,leaves),x,hill+.363,z,.413,r(.43,.877),.421,1)
  }
 }
 fence(p,-22.83,head,-17.345,4.94)
 for(const x of [-22.45,-21.713,-18.403])flowers(x,head,-16.95,1.034)
 for(const x of [-6.693,-5.984,-3.411,-2.64,-1.858,1.983,2.673,3.512,4.325,7.58,8.339])flowers(x,hill,-15.85,r(.77,1.16))
 for(const x of [-22.28,-21.675,-17.824,-16.84,-15.886,-9.285,-8.55,-7.582,-5.346,-3.351,2.647,6.785,7.718])flowers(x,deck,r(-10.24,-9.64),r(.72,1.017))
 for(const [x,z,size] of [[-20.71,-10.58,.78],[-19.75,-9.61,.71],[-19.13,-9.88,.978]])flowers(x,deck,z,size)
 for(let j=0;j<87;j++){
  const x=r(west+.15,east-.15)
  const z=r(-11.869,-9.339)
  for(const s of [-1,0,1])rod(p,choose(r,leaves),[x,deck,z],[x+s*.095,deck+r(.088,.238),z+r(-.1,.1)],.031,.006,4)
 }
 rail(p,-16.426,deck,-9.314,6.672,.48,metal,11)
 rail(p,-8.89,deck,-9.314,17.5,.48,metal,28)
}

export function buildRailway(playback,mountain,westTown){
 const r=makeRng(60918),district=group(scene),land=group(district)
 const end=group(district),rim=group(district)
 terraces(land,r,end,rim)
 bake(rim)
 ticks.push(()=>rim.visible=!westTown.visible)
 bake(end)
 ticks.push(()=>end.visible=!mountain.visible)
 permanentWay(land,r)
 station(land)
 garden(land,r)
 addService(district,playback,mountain,westTown)
 bake(land)
 return district
}