import {T,group,mesh,box,block,cyl,ball,ring,rod,face,label,tex,put,cream,ink,metal,wood,gold,pi} from './kit.js'

const beam=0x714535,cedar=0xc68a57,walnut=0x58352a,oak=0xb57444,brass=0xe4ad58
const navy=0x254864,rust=0xa53b2b,jade=0x387374,flax=0xf1cf91,plaster=0xffedcc
const glass=new T.MeshBasicMaterial({
 color:0x638592,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide
})
glass.forceSinglePass=true
const opal=new T.MeshBasicMaterial({color:0xffe59b})

// Wall coordinates face outwards, with z=0 at the old plaster surface.
// Divide each storey at the opening edges, including the gap in the siding.
function wall(p,half,low,high,openings,side=false){
 function section(a,b,y0,y1){
  if(y1<=y0||b<=a)return
  const h=y1-y0,w=b-a,x=(a+b)/2
  const omit=(side?'east west ':'')+(y0===low?'bottom ':'')+(y1===high?'top':'')
  block(p,plaster,x,y0+h/2,-.0725,w,h,.145,omit)
  if(y0!==0)return
  const base=side ? .0195 : .0255,outer=side ? .0315 : .042
  block(p,0x927158,x,.364,base/2,w,.728,base,'north bottom')
  for(let i=0;i<8;i++){
   const bottom=.0605+.147*i,top=Math.min(bottom+.131,y1)
   const inner=bottom<.728?base:0
   if(top>bottom)block(p,0xac704a,x,(top+bottom)/2,(outer+inner)/2,w,top-bottom,outer-inner,'north')
  }
 }
 let edge=-half
 for(const [x,w,y,h] of openings){
  const a=x-w/2,b=x+w/2
  section(edge,a,low,high)
  section(a,b,low,y-h/2)
  section(a,b,y+h/2,high)
  edge=b
 }
 section(edge,half,low,high)
}

function lattice(p,x,w,y,h,n,z,sliding=false){
 const g=group(p,x,y,z)
 const kick=sliding ? .237 : 0
 mesh(g,new T.PlaneGeometry(w-.028,h-kick),glass,0,kick/2,0)
 for(let j=0;j<=n;j++){
  const u=-w/2+j*w/n
  box(g,beam,u,0,.066,.042,h-.04,.055)
 }
 for(const a of [-1,0,1])box(g,wood,0,a*h/2,.078,w+(sliding ? .042 : .08),.056,.092)
 // Timber rebates close the depth between each opening and its outer grille.
 const d=sliding ? .044 : z+.145
 for(const a of [-1,1]){
  box(g,beam,a*(w/2-.014),0,-d/2+.013,.028,h,d+.026)
  box(g,oak,0,a*(h/2-.015),-d/2+.013,w-.056,.03,d+.026)
 }
}

function upstairs(p,x,w,y,h,n,z){
 lattice(p,x,w,y,h,n,z)
 const q=group(p,x,y,-.183)
 const paper=box(q,0xffdb94,0,0,0,w+.045,h+.035,.037)
 paper.tint.multiplyScalar(2.1)
 for(let i=-1;i<=1;i++)box(q,cedar,0,i*h*.29,.033,w,.016,.022)
 for(let i=1;i<2*n;i++)box(q,cedar,w*(i/(2*n)-.5),0,.049,.012,h,.014)
 // Paired linen curtains, gathered at the sill.
 for(const s of [-1,1])for(let j=0;j<3;j++){
  const a=w*(.5-j*.081),b=a-w*.081
  const curtain=face(q,j%2?0xe7b883:0xfff4d7,[[s*a,h/2,.083],[s*b,h/2,.083],
   [s*(b+.036*j),-h/2,.094],[s*(a+.036*(j-1)),-h/2,.094]])
  curtain.tint.multiplyScalar(1.6)
 }
}

function shell(g){
 const front=group(g,0,0,1.635),back=group(g,0,0,-1.635,pi)
 const downstairs=[-1.862,1.966,1.631,1.364],upper=[-2.326,1.028,3.293,.723]
 const mirror=([x,...rest])=>[-x,...rest]
 wall(front,2.986,0,2.623,[downstairs,[0,1.444,1.099,2.198],mirror(downstairs)])
 wall(front,2.986,2.737,3.727,[upper,mirror(upper)])
 const rear=Array.from({length:5},(_,j)=>[(j-2)*1.083,.949,1.93,1.16])
 wall(back,2.986,0,2.623,rear)
 wall(back,2.986,2.737,3.727,[])
 for(const window of rear)lattice(back,...window,3,.021)
 for(const s of [-1,1]){
  const side=group(g,s*2.986,0,0,s*pi/2)
  const lower=[0,1.954,1.74,1.149],high=[0,1.393,3.29,.58]
  wall(side,1.49,0,2.623,[lower],true)
  wall(side,1.49,2.737,3.727,[high],true)
  lattice(side,...lower,6,.059)
  upstairs(side,...high,5,.062)
  lattice(front,s*1.862,1.966,1.631,1.364,6,.04)
  upstairs(front,s*2.326,1.028,3.293,.723,4,.055)
  // Sliding leaves run behind the original jambs, clear of the trays outside.
  // .557 - .671/2 - .021 = .2005 on each side of the centre line.
  const leaf=group(g,s*.557,0,1.338)
  lattice(leaf,0,.671,1.16,2.02,3,0,true)
  box(leaf,beam,0,.278,.021,.628,.218,.055)
  box(leaf,cedar,0,.278,.057,.557,.159,.019)
  box(leaf,walnut,-s*.300,.924,.101,.043,.203,.021)
  box(leaf,brass,-s*.300,.924,.119,.018,.143,.016)
 }
 box(g,beam,0,2.236,1.44,1.922,.074,.251)
 block(g,wood,0,.061,1.586,1.444,.122,.192,'east west south north bottom')
 block(g,walnut,0,.056,0,5.682,.112,2.98,'east west north south bottom')
 for(let j=-10;j<=10;j++)block(g,j%2?0xe2b680:0xeabf8d,j*.27,.117,0,.267,.01,2.98,'bottom north south')
 for(const x of [-2.746,-1.33,0,1.33,2.746])box(g,beam,x,2.556,0,.104,.134,2.98)
 block(g,0xe5b77d,0,2.609,0,5.682,.028,2.98,'top east west north south')
 block(g,plaster,0,3.8525,0,5.972,.023,3.27,'bottom')
 // Small hanging plaque fits between the noren and the right drying stand.
 for(const x of [.738,.838])rod(g,walnut,[x,1.546,1.785],[x,1.367,1.829],.007)
 box(g,beam,.788,1.109,1.83,.166,.537,.041,.009)
 label(g,.788,1.109,1.858,.137,.49,'営|業|中','#a85630','#fff3cd')
}

function bottle(p,x,h,color){
 const g=group(p,x,0,0)
 cyl(g,color,0,h*.325,0,.068,h*.65,.068,10)
 cyl(g,color,0,h*.717,0,.068,h*.134,.033,10)
 cyl(g,color,0,h*.884,0,.033,h*.2,.033,10)
 cyl(g,rust,0,h-.018,0,.038,.036,.038,10)
 cyl(g,flax,0,h*.35,0,.071,h*.32,.071,10)
 box(g,navy,0,h*.35,.069,.039,h*.248,.011)
 box(g,brass,0,h*.792,0,.079,.019,.076)
 for(const y of [.312,.392])box(g,cream,0,h*y,.078,.017,.013,.007)
}

function jar(p,x,h,color){
 cyl(p,color,x,h*.46,0,.104,h*.92,.105,12)
 cyl(p,brass,x,h-.024,0,.112,.048,.112,12)
 cyl(p,walnut,x,h-.053,0,.107,.01,.107,12)
 box(p,cream,x,h*.46,.103,.128,.118,.017)
 ball(p,rust,x,h*.46,.115,.035,.036,.007)
 for(let j=0;j<3;j++)box(p,flax,x-.024+j*.022,h*.46,.124,.009,.031,.004)
}

function packet(p,x,h,color){
 const g=group(p,x,0,0)
 box(g,color,0,h*.435,0,.19,h*.87,.129,.009)
 box(g,color,0,h*.905,0,.182,h*.135,.073)
 box(g,cedar,0,h-.017,.019,.195,.034,.066)
 box(g,flax,0,h-.022,.058,.053,.043,.012)
 box(g,color===cream?rust:cream,0,h*.493,.071,.086,h*.533,.014)
 for(let i=-1;i<=1;i++)box(g,color===cream?flax:navy,0,h*.493+i*.046,.081,.034,.021,.008)
}

function hamper(p,x,kelp){
 const g=group(p,x,0,0)
 cyl(g,cedar,0,.096,0,.143,.192,.202,14)
 for(let j=0;j<4;j++)ring(g,j%2?flax:oak,0,.045+j*.048,0,.16+j*.016,.014,true,14)
 for(let j=-2;j<=2;j++){
  const a=j*.548
  rod(g,wood,[.147*Math.sin(a),.015,.147*Math.cos(a)],[.21*Math.sin(a),.19,.21*Math.cos(a)],.009)
  if(kelp){
   const bunch=group(g,j*.055,.264,0)
   bunch.rotation.z=-j*.175
   for(let i=-1;i<=1;i++)box(bunch,i?0x334937:0x566238,0,i*.022,i*.045,.052,.252,.038)
   box(bunch,flax,0,.023,0,.059,.047,.149)
  }else{
   for(let i=-1;i<=1;i++)ball(g,i?0xe19838:0xb65328,j*.057,.213+.013*Math.cos(j),i*.064,.041,.045,.036,0)
  }
 }
}

function stockroom(g,r){
 const rack=group(g,0,0,-1.215)
 // Five bays follow the mullions of the alley windows. Keep the transoms clear.
 for(let i=0;i<=5;i++)box(rack,walnut,(i-2.5)*1.083,1.19,0,.065,2.136,.467)
 for(let i=-2;i<=2;i++){
  const bay=group(rack,i*1.083,0,0)
  box(bay,beam,0,.393,0,1.018,.542,.407)
  for(const s of [-1,1]){
   box(bay,oak,s*.249,.399,.218,.483,.453,.029,.01)
   box(bay,brass,s*.249,.45,.249,.148,.033,.038)
  }
  for(let j=0;j<3;j++){
   const y=.723+j*.51
   box(bay,beam,0,y-.033,0,1.018,.066,.491)
   box(bay,cedar,0,y-.038,.253,1.016,.021,.015)
   const row=group(bay,0,y,.012)
   const kind=[[0,1,3,0,1],[2,3,1,2,0],[1,2,0,3,1]][j][i+2]
   if(kind===0){
    hamper(row,-.24,true)
    hamper(row,.24,false)
   }else if(kind===1){
    for(let k=-2;k<=2;k++)packet(row,k*.199,r(.281,.419),[navy,rust,cream][(k+5+j)%3])
   }else if(kind===2){
    for(let k=0;k<4;k++)jar(row,(k-1.5)*.247,r(.264,.387),[jade,0xae5b2a,0xd89f42,navy][k])
   }else{
    for(let k=0;k<6;k++)bottle(row,(k-2.5)*.159,r(.307,.419),[0x514234,0x753929,0x32524a][k%3])
   }
  }
  box(bay,walnut,0,2.24,0,1.018,.057,.495)
  box(bay,flax,0,1.684,.27,.323,.099,.022)
  label(bay,0,1.684,.289,.303,.085,['醤 油','昆 布','煮 干','調 味','佃 煮'][i+2],'#ffebbc','#5c3125')
 }
}

function balance(p){
 const g=group(p,-.774,0,.021)
 box(g,jade,0,.037,0,.375,.074,.317,.021)
 box(g,jade,0,.17,-.039,.239,.237,.183,.039)
 cyl(g,brass,0,.183,.083,.143,.063,.143,24).rotation.x=pi/2
 cyl(g,cream,0,.183,.118,.125,.014,.125,24).rotation.x=pi/2
 for(let i=-5;i<=5;i++){
  const a=i*.42
  rod(g,ink,[.089*Math.sin(a),.183+.089*Math.cos(a),.129],[.109*Math.sin(a),.183+.109*Math.cos(a),.129],.004)
 }
 rod(g,rust,[0,.183,.134],[-.042,.258,.134],.007)
 ball(g,brass,0,.183,.139,.017)
 cyl(g,metal,0,.327,-.016,.095,.069,.217)
 ring(g,cream,0,.362,-.016,.213,.009,true,20)
}

function luckyCat(p){
 const g=group(p,0,0,.111)
 box(g,rust,0,.023,0,.323,.046,.231,.022)
 ball(g,cream,0,.157,0,.107,.131,.082)
 for(const a of [-1,1]){
  ball(g,cream,a*.068,.071,.057,.054,.037,.047)
  cyl(g,cream,a*.077,.374,-.003,.053,.107,.006,8).rotation.z=-a*.21
  ball(g,0xf18669,a*.079,.375,.028,.021,.029,.009)
 }
 ball(g,cream,0,.301,0,.13,.112,.093)
 for(const s of [-1,1]){
  rod(g,ink,[s*.025,.305,.092],[s*.046,.319,.09],.005)
  rod(g,ink,[s*.046,.319,.09],[s*.067,.305,.082],.005)
  ball(g,0xf7855a,s*.077,.278,.077,.018,.011,.006)
  for(const a of [-1,1])rod(g,walnut,[s*.085,.28+a*.008,.066],[s*.116,.279+a*.016,.046],.0023)
 }
 ball(g,rust,0,.285,.094,.011,.007,.005)
 ring(g,rust,0,.222,0,.084,.013,true)
 ball(g,gold,0,.21,.096,.026)
 ball(g,cream,-.122,.231,.004,.042,.104,.044)
 ball(g,cream,-.131,.317,.023,.046,.049,.052)
 ball(g,0xf58657,-.131,.317,.073,.025,.027,.007)
 ball(g,brass,.054,.133,.084,.049,.067,.021)
 label(g,.054,.133,.108,.055,.085,'福','#e4ad58','#904323')
}

function checkout(p){
 const g=group(p,0,.122,.038)
 box(g,walnut,0,.359,0,2.634,.718,.643,.019)
 box(g,beam,0,.681,.352,2.659,.049,.066,.009)
 for(let i=-2;i<=2;i++){
  box(g,i%2?oak:wood,i*.513,.37,.331,.489,.57,.024)
  box(g,cedar,i*.513,.37,.354,.429,.502,.022)
  box(g,brass,i*.513,.563,.377,.129,.023,.025)
 }
 box(g,cedar,0,.763,0,2.776,.09,.824,.026)
 const top=group(g,0,.808,0)
 balance(top)
 luckyCat(top)
 for(let i=0;i<5;i++)box(top,i%2?flax:cream,.983,.017+i*.034,-.039,.422,.032,.32,.009).rotation.y=.077*i
 for(let i=0;i<2;i++){
  box(top,i?rust:navy,.507,.065+i*.131,-.081,.316,.127,.288,.009)
  box(top,flax,.507,.065+i*.131,.066,.116,.094,.011)
  box(top,cream,.507,.065+i*.131,.074,.047,.076,.009)
  box(top,flax,.507,.065+i*.131,-.228,.035,.124,.01)
 }
 box(top,flax,.507,.264,-.081,.035,.009,.306)
 box(top,beam,.531,.119,.269,.354,.219,.028)
 label(top,.531,.119,.289,.327,.187,'干 物|380 円','#fff1cb','#943b21')
 box(top,walnut,.531,.024,.259,.392,.048,.132)
 box(top,navy,-.355,.021,.239,.253,.042,.173,.021)
 for(const x of [-.4,-.337])cyl(top,brass,x,.049,.238,.029,.014)
}

const lampX=1.34,lampY=2.041,lampZ=.573
function fittings(p){
 const glow=new T.SpriteMaterial({map:tex(96,96,ctx=>{
  const gradient=ctx.createRadialGradient(48,48,0,48,48,48)
  gradient.addColorStop(0,'rgba(255,195,91,.46)')
  gradient.addColorStop(.47,'rgba(255,162,61,.18)')
  gradient.addColorStop(1,'rgba(255,138,40,0)')
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,96,96)
 }),transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 for(const s of [-1,1]){
  const lining=group(p,s*2.841,0,0,-s*pi/2)
  for(let i=-4;i<=4;i++)block(lining,i%2?cedar:oak,i*.257,.578,.015,.25,.912,.03,'north bottom')
  box(lining,beam,0,.17,.042,2.336,.096,.042)
  box(lining,wood,0,1.06,.045,2.365,.074,.09)
  for(const x of [-1.148,1.148])box(lining,beam,x,1.771,.027,.071,1.433,.054)
  const lamp=group(p,s*lampX,lampY,lampZ)
  cyl(lamp,walnut,0,.322,0,.013,.404)
  cyl(lamp,brass,0,.139,0,.053,.091)
  cyl(lamp,jade,0,.073,0,.211,.113,.066,24)
  ring(lamp,brass,0,.016,0,.21,.012,true)
  ball(lamp,opal,0,-.063,0,.186,.094,.186)
  cyl(lamp,opal,0,-.019,0,.178,.074,.199,24)
  const halo=put(lamp,new T.Sprite(glow),0,-.071,0)
  halo.scale.setScalar(1.09)
  halo.renderOrder=-1
  // A drying rail inside each side window.
  const rail=group(p,s*2.329,2.41,.361)
  for(const x of [-.347,.347])cyl(rail,beam,x,.092,0,.014,.184)
  rod(rail,wood,[-.418,0,0],[.418,0,0],.023)
  for(let i=-2;i<=2;i++){
   const fish=group(rail,i*.158,-.207,0)
   fish.rotation.z=.091*i
   rod(fish,flax,[0,.115,0],[0,.209,0],.007)
   face(fish,0xa34e27,[[0,.068,0],[-.054,.143,0],[.051,.143,0]])
   ball(fish,0xc86c37,0,0,0,.059,.116,.043,0)
   ball(fish,flax,.019,-.008,.021,.029,.09,.029,0)
   ball(fish,ink,0,-.066,.039,.009)
  }
 }
}

export function fitShop(shop,r){
 shell(shop)
 const room=group(shop)
 stockroom(room,r)
 checkout(room)
 fittings(room)
 // Bake warm falloff into the stock's vertex colours. No global lights or
 // material changes. buildMarket bakes all opaque parts in one pass.
 room.updateMatrixWorld(true)
 const v=new T.Vector3(),inv=room.matrixWorld.clone().invert()
 room.traverse(o=>{
  if(!o.tint)return
  v.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv)
  const d=Math.hypot(Math.abs(v.x)-lampX,v.y-lampY,v.z-lampZ)
  const gain=2.1/(1+.44*d*d)
  o.tint.r*=1.53+gain
  o.tint.g*=1.19+.64*gain
  o.tint.b*=1+.23*gain
 })
}
