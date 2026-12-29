import {T,land as P,scene,group,box,block,ball,rod,cyl,ring,face,cable,label,rail,lifesaver,cream,white,ink,red,orange,teal,wood,gold,metal,dark,pi,tau,pick,rand,bake,ticks} from './kit.js'
import {village,bush,tree} from './village.js'
import {addResident} from './person.js'
import {center,width,depth,paving,market} from './layout.js'
const grey=0xaaa99d,concrete=0xd6ccba
function pier(edges,x,z,w,d){
 const west=x<0,main=x===0
 // Only the central quay needs a back face where the two fingers attach.
 if(main)box(P,0x536c70,x,-.615,z,w,3.09,d)
 else block(P,0x536c70,x,-.615,z,w,3.09,d,'north')
 const nx=Math.ceil(w/1.85),nz=Math.ceil(d/1.85)
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const u=x-w/2+(i+.5)*w/nx,color=pick(paving)
  // Continue the market's three 1.5 m courses to z=3.5. Reuse the last
  // colour for the two end slabs to preserve the original random stream.
  const a=west?-1+j*1.5:z-d/2+j*d/nz
  const b=west&&j===nz-1?z+d/2:a+(west?1.5:d/nz)
  const count=b-a>2?2:1,h=(b-a)/count
  for(let n=0;n<count;n++)box(P,color,u,.85,a+(n+.5)*h,w/nx-.015,.2,h-.015,.018)
  for(let k=0;k<6;k++)ball(P,pick([0xc7c0ac,0xc7c7be,0xf4ecd8]),u+rand(-.65,.65),.948,a+h/2+rand(-.55,.55),rand(.016,.11),.022,rand(.01,.05),0)
 }
 for(let k=0;k<4;k++){
  const len=k%2?d:w,off=(k%2?w:d)/2,n=Math.round(len/1.22)
  // Partition the original courses in local wall coordinates. Keep random
  // draws even for hidden sections so props and fish retain their seeds.
  let spans=[[P,-len/2,len/2]]
  if(k===0&&main)spans=[[P,-5.52,6.04]]
  if(k===1&&!west)spans=[[edges.mountain,-len/2,len/2]]
  if(k===2)spans=main?[[edges.railway,-len/2,len/2]]:[]
  if(k===3&&main)spans=[[edges.market,-len/2,len/2]]
  if(k===3&&west)spans=[[edges.market,-len/2,market.coast-z],[P,market.coast-z,len/2]]
  const walls=spans.map(([parent,a,b])=>[group(parent,x,0,z,k*pi/2),a,b])
  for(let j=0;j<6;j++)for(let i=0;i<n;i++){
   const u=(i+.5)*len/n-len/2
   const color=pick(j<2?[0x99a19e,0xbcb9a7,0xb3afa2,0xadaea5]:[0x486666,0x57746d,0x45656c])
   for(const [side,a,b] of walls){
    const l=Math.max(u-len/n/2,a),r=Math.min(u+len/n/2,b)
    if(r-l>.05)box(side,color,(l+r)/2,.52-.56*j,off,r-l-.023,.54,.13,.025)
   }
   if(j===1)for(let m=0;m<4;m++){
    const v=u+rand(-.48,.48),size=rand(.05,.23)
    for(const [side,a,b] of walls)if(v>a&&v<b)ball(side,0x648677,v,-.08,off+.073,.12,size,.02,0)
   }
  }
  for(const [side,a,b] of walls){
   const trim=k%2?.105:0
   box(side,concrete,(a+b)/2,.87,off,b-a-2*trim,.20,.21)
  }
 }
}
function moor(x,z){
 box(P,ink,x,1,z,.43,.09,.4)
 cyl(P,dark,x,1.16,z,.13,.29,.105);cyl(P,orange,x,1.32,z,.18,.09)
 for(let i=0;i<2;i++)ring(P,wood,x,1.09+i*.067,z,.15,.032,true)
}
function kerb(x,z,rot=0){
 const g=group(P,x,1.05,z,rot)
 box(g,0xfbb737,0,0,0,1.68,.2,.23)
 for(let j=-2;j<=2;j++){
  const u=j*.32
  face(g,ink,[[u-.12,-.1,.116],[u+.044,-.1,.116],[u+.12,.1,.116],[u-.044,.1,.116]])
  box(g,ink,u+.038,.101,0,.16,.007,.23)
 }
}
function tire(x,z,a=0){
 const g=group(P,x,.41,z,a)
 ring(g,0x222f3b,0,0,0,.266,.105)
 ring(g,0x475056,0,0,.1,.263,.014)
 for(let dx of [-.18,.18])rod(g,wood,[dx,.13,0],[dx*.55,.55,-.16],.029)
}
function tower(playback){
 const g=group(P,7.51,.96,.86)
 cyl(g,grey,0,.08,0,1.16,.17,1.1,12)
 cyl(g,white,0,.39,0,.91,.55,.82,24)
 for(let j=0;j<4;j++)cyl(g,j%2?red:white,0,1.17+j*1.02,0,.82-.082*j,1.02,.738-.082*j,24)
 cyl(g,ink,0,4.78,0,.57,.2,.84,24);cyl(g,cream,0,4.93,0,.87,.12,.87,24)
 for(let i=0;i<12;i++){
  let a=i*tau/12,x=Math.cos(a),z=Math.sin(a)
  rod(g,ink,[x*.81,4.95,z*.81],[x*.81,5.52,z*.81],.025)
  if(i%2===0)rod(g,red,[x*.48,5,z*.48],[x*.48,5.93,z*.48],.043)
 }
 for(let y of [5.19,5.52])ring(g,ink,0,y,0,.81,.028,true)
 cyl(g,red,0,5.11,0,.51,.28)
 cyl(g,new T.MeshBasicMaterial({color:0xffdf89}),0,5.57,0,.44,.65)
 cyl(g,0xbb382b,0,5.92,0,.63,.1);cyl(g,red,0,6.16,0,.66,.4,.09,24)
 cyl(g,ink,0,6.61,0,.027,.68);ball(g,gold,0,6.4,0,.095)
 box(g,ink,0,.72,.819,.53,1.29,.06,.03);box(g,teal,0,.73,.858,.41,1.15,.035)
 ball(g,gold,.14,.64,.9,.05)
 for(let j=0;j<3;j++)box(g,ink,0,1.95+j*.98,.73-j*.08,.21,.31,.068)
 const beam=new T.Mesh(new T.ConeGeometry(1.4,10,28,1,true).translate(0,-5,0).rotateX(-pi/2),new T.MeshBasicMaterial({color:0xffe28b,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}))
 beam.position.set(7.51,6.54,.86);scene.add(beam)
 ticks.push(t=>{
  beam.rotation.y=2.8-t*.66
  const pulse=Math.pow(Math.max(0,Math.cos((t-16)*.19)),8)
  beam.material.opacity=.155*(playback.beam==='auto'?pulse:Number(playback.beam==='on'))
 })
}
function crate(x,y,z,c,fish=false){
 const g=group(P,x,y,z,rand(-.14,.14))
 box(g,c,0,.15,0,.69,.3,.5)
 box(g,c,0,.305,0,.754,.067,.556)
 box(g,fish?white:ink,0,.34,0,.624,.01,.43)
 for(let i=-2;i<=2;i++)box(g,ink,i*.11,.17,.252,.069,.115,.01)
 if(fish)for(let j=-2;j<=2;j++){ball(g,0x6e939e,j*.104,.36,0,.052,.047,.157);ball(g,dark,j*.104,.39,.086,.018)}
}
function bike(x,z){
 const g=group(P,x,.956,z,-.27)
 for(let a of [-.54,.54]){
  ring(g,dark,a,.34,0,.31,.035);ring(g,metal,a,.34,0,.268,.012)
  for(let j=0;j<8;j++)rod(g,metal,[a,.34,0],[a+.27*Math.sin(j*pi/4),.34+.27*Math.cos(j*pi/4),0],.008)
 }
 for(const [a,b] of [[[.54,.34],[.35,1.04]],[[-.54,.34],[-.19,.82]],[[-.54,.34],[-.04,.28]],[[-.04,.28],[-.21,.88]],[[-.04,.28],[.39,.77]],[[-.16,.73],[.4,.82]]])rod(g,red,[...a,0],[...b,0],.034)
 box(g,wood,-.2,.91,0,.27,.085,.16,.035)
 rod(g,ink,[.35,1.04,-.23],[.35,1.04,.23],.028)
 box(g,wood,.602,.859,0,.33,.25,.38)
 for(let j=0;j<3;j++)box(g,0xe5b576,.602,.773+.08*j,0,.344,.04,.39)
 ring(g,metal,-.04,.28,.045,.117,.017)
}
function pole(x,z,h){
 cyl(P,0x666560,x,h/2+.95,z,.098,h,.074)
 for(let y of [h+.07,h+.67]){
  box(P,ink,x,y,z,1.9,.077,.094)
  for(let a of [-.8,0,.8])cyl(P,cream,x+a,y+.12,z,.053,.18)
 }
 for(let a of [-1,1])cyl(P,metal,x+a*.25,h-.6,z,.148,.65)
 for(let j=0;j<5;j++)cyl(P,j%2?ink:gold,x,1.2+j*.17,z,.111,.17)
}
function flowers(x,z){
 cyl(P,0xc35937,x,1.15,z,.23,.4,.297)
 cyl(P,0xd5734a,x,1.33,z,.31,.088)
 bush(x,1.49,z,.35)
 for(let i=0;i<7;i++)ball(P,pick([0xffc833,white,0xff9566]),x+rand(-.21,.21),rand(1.62,1.81),z+rand(-.21,.21),.069,.064,.069,0)
}
export function buildPort(playback,verge,plinth,edges){
 const base=group(P,center)
 box(plinth,0x113348,center,-2.61,0,width+.48,.59,depth+.48,.153)
 box(plinth,0xe8ac53,center,-2.41,0,width+.47,.072,depth+.47,.03)
 box(plinth,0x275566,center,-2.27,0,width+.32,.23,depth+.32,.061)
 box(base,0x986537,0,-2.59,9.26,4.72,.81,.13,.065)
 box(base,0xffd27e,0,-2.555,9.34,4.68,.754,.072,.035)
 box(base,ink,0,-2.55,9.384,4.534,.65,.033)
 label(base,0,-2.45,9.406,2.5,.407,'青  凪  港','#213f52','#ffdd94')
 label(base,0,-2.749,9.41,2.49,.157,'A O N A G I   •   H A R B O R','#213f52','#ffe7ad')
 for(let a of [-1,1]){ball(base,gold,2.07*a,-2.557,9.41,.062);for(let j of [0,1])box(base,gold,1.61*a,-2.48-j*.14,9.417,.47-j*.17,.027,.024)}
 pier(edges,0,-5,18,8)
 pier(edges,-7.26,2.62,3.48,7.24)
 pier(edges,7.52,.83,2.96,3.66)
 for(let j=0;j<5;j++)box(P,concrete,-5.29+j*.26,.54-j*.136,4.37,.36,.76,1.78)
 for(let j=0;j<3;j++)box(P,grey,-7.23,.43-j*.105,6.54+j*.32,2.26,.97-j*.21,.38)
 for(let x of [-4.83,-1.59,1.38,4.78])moor(x,-.65)
 for(let x of [-3.1,.07,3.04])kerb(x,-.72)
 for(let x of [-4.17,-1.14,2.01,4.74])tire(x,-.78)
 for(let z of [0,2.91,5.84]){moor(-5.89,z);tire(-5.3,z,pi/2)}
 for(let z of [1.38,5.05])if(z<5)kerb(-5.78,z,pi/2)
 // A landing ladder and marine hardware on the exposed end of the quay
 for(let a of [-1,1])cable(P,0x616462,[[-8.48+a*.213,1,5.87],[-8.48+a*.213,1.29,6.23],[-8.48+a*.213,.97,6.47],[-8.48+a*.213,-.89,6.47]],.047)
 for(let i=0;i<6;i++)box(P,0x855538,-8.48,.896-i*.301,6.47,.474,.049,.079)
 for(let x of [-8.23,-6.68])cyl(P,wood,x,2.09,1.408,.064,2.28)
 box(P,ink,-7.455,2.703,1.406,2.113,.887,.124,.054)
 label(P,-7.455,2.805,1.482,1.991,.53,'青凪桟橋','#18415a','#fffbdf')
 label(P,-7.455,2.421,1.483,1.991,.203,'A O N A G I    P I E R    →','#f6e6ac','#284158')
 lifesaver(P,-8.23,1.641,1.493,.331)
 for(let a of [-1,1])box(P,cream,-7.455+.864*a,3.208,1.417,.225,.101,.21)
 rail(P,6.22,.96,2.44,2.59,.64,ink)
 lifesaver(P,6.79,1.32,2.54)
 tower(playback)
 for(let i=0;i<20;i++){
  let x=rand(5.8,8.38),z=rand(3.24,4.44)
  const g=group(P,x,rand(-.1,.44),z,rand(0,tau));g.rotation.z=rand(-1,1)
  for(let j=0;j<4;j++)rod(g,pick([0x9caaaa,0xb4c1bc,0x879a98]),[0,0,0],j===3?[0,.74,0]:[Math.cos(j*tau/3)*.71,-.28,Math.sin(j*tau/3)*.71],.232,.157,8)
 }
 for(let i=0;i<4;i++){let x=-8.33+i*.78;crate(x,.96,4.84,i%2?teal:white,true);if(i<2)crate(x,1.302,4.84,orange,true)}
 for(let i=0;i<3;i++)crate(-6.32,.96+i*.346,.15,i%2?white:0x3e8cbb)
 for(let i=0;i<4;i++)crate(3.85+.8*(i%2),.96+Math.floor(i/2)*.346,-2.26,i>1?orange:teal,true)
 bike(-7.48,3.38)
 for(let z of [.1,1.05,2.02,4.04,5.58])flowers(-8.58,z)
 for(let x of [-5.04,-1.48,1.38])flowers(x,-2.31)
 pole(-7.4,-1.54,6.19);pole(3.83,-3,5.58);pole(7.38,-7.76,5.03)
 for(let a of [-.8,0,.8]){
  cable(P,dark,[[-7.4+a,7.03,-1.54],[-2+a,6.12+Math.abs(a)*.23,-1.82],[3.83+a,6.42,-3],[5.6+a,5.78,-5.4],[7.38+a,5.87,-7.76]],.013)
 }
 for(let i=0;i<3;i++)ring(P,0xbf8245,-6.581,1.01+i*.083,5.674,.288-i*.018,.049,true)
 // Small harbour signal pennants
 const start=[-7.39,5.31,-1.517],end=[-8.234,3.22,1.42]
 const pt=t=>start.map((a,i)=>a+t*(end[i]-a)-(i===1?Math.sin(t*pi)*.32:0))
 cable(P,ink,[start,pt(.5),end],.016)
 for(let i=0;i<6;i++){
   const t=i*.153+.06,p=pt(t+.057)
   face(P,[gold,red,teal,white,orange,0x3286b6][i],[pt(t),pt(t+.116),[p[0]+.28,p[1]-.421,p[2]]])
 }
 village(verge)
 return addResident()
}
