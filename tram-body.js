import {T,group,box,cyl,ring,ball,rod,mesh,label,bake,cream,ink,white,metal,dark,pi} from './kit.js'

const green=0x28715b,deep=0x194c46,ivory=0xffe2a0,trim=0xcaab70,gold=0xffcf74
const seal=0x274748,silver=0xd0d9cf
const glass=new T.MeshBasicMaterial({
 color:0x688993,transparent:true,opacity:.28,depthWrite:false,side:T.DoubleSide
})
glass.forceSinglePass=true

// All wall sections face local +Z. Sills, lintels and posts bound an empty
// opening. Two nested frames step down to one recessed, double-sided pane.
function windowFrame(p,x,bottom,top,width,door=false){
 const h=top-bottom,q=group(p,x,(top+bottom)/2,0)
 const rim=door ? .014 : .022,depth=door ? .046 : .092
 function surround(color,w,h,t,z,d){
  for(const a of [-1,1]){
   box(q,color,a*(w-t)/2,0,z,t,h,d)
   box(q,color,0,a*(h-t)/2,z,w-2*t,t,d)
  }
 }
 surround(trim,width,h,rim,0,depth)
 surround(seal,width-2*rim,h-2*rim,.014,-.004,depth*.59)
 const inner=width-2*rim-.028
 mesh(q,new T.PlaneGeometry(inner,h-2*rim-.028),glass,0,0,-.008)
 box(q,trim,0,h*.28,.014,inner,.022,.022)
}

function skirt(p,x,w,top,end=false){
 const h=top-.516,y=top-h/2
 box(p,green,x,y,.012,w,h,.076)
 box(p,cream,x,y,-.038,end?w-.2:w,h,.024)
 if(end)for(const a of [-1,1])box(p,green,a*(w-.1)/2,y,-.038,.1,h,.024)
 box(p,deep,x,.581,.057,w,.058,.014)
 box(p,gold,x,1.103,.057,w,.034,.014)
}

// Travel takes place outside the wall and inside the platform edge.
// |z|: jambs <= .869, moving seals >= .872, handles <= .968, platform .989.
const halfLeaf=.228
export const slide=.452
function doorway(p,x,doors){
 box(p,metal,x,.508,.047,.917,.046,.219,.009)
 box(p,deep,x,2.227,.092,1.844,.068,.084,.015)
 for(const a of [-1,1]){
  box(p,deep,x+a*.461,1.362,.059,.036,1.658,.02)
  const closed=x+a*halfLeaf,leaf=group(p,closed,0,.114)
  const w=halfLeaf*2-.004
  box(leaf,green,0,.85,0,w,.606,.06)
  box(leaf,ivory,0,1.177,0,w,.048,.06)
  box(leaf,gold,0,1.103,.035,w,.034,.01)
  box(leaf,ivory,0,2.133,0,w,.11,.06)
  for(const b of [-1,1])box(leaf,ivory,b*(w-.064)/2,1.6395,0,.064,.877,.06)
  windowFrame(leaf,0,1.201,2.078,w-.128,true)
  box(leaf,seal,-a*.216,1.367,.035,.019,1.638,.012)
  if(a===1)box(leaf,seal,-halfLeaf,1.367,-.036,.022,1.638,.012)
  box(leaf,deep,-a*.155,.958,.036,.054,.164,.018,.009)
  box(leaf,silver,-a*.155,.958,.049,.019,.128,.01)
  box(leaf,deep,0,.596,.035,w,.043,.011)
  bake(leaf)
  doors.push({leaf,closed,direction:a})
 }
}

function sideWall(p,s,doors){
 const side=group(p,0,0,s*.8,s>0?0:pi)
 box(side,ivory,0,2.245,0,6.39,.11,.10)
 skirt(side,0,3.32,1.16)
 const step=.644,w=.584
 for(let i=-2;i<=2;i++)windowFrame(side,i*step,1.16,2.19,w)
 for(let i=-2;i<2;i++)box(side,ivory,(i+.5)*step,1.675,0,step-w,1.03,.1)
 for(const a of [-1,1]){
  box(side,ivory,a*1.62,1.675,0,.08,1.03,.1)
  // Cab-side windows between the door pockets and the end caps.
  skirt(side,a*2.8775,.635,1.16)
  for(const b of [-1,1])box(side,ivory,a*2.8775+b*.275,1.675,0,.085,1.03,.1)
  windowFrame(side,a*2.8775,1.16,2.19,.465)
  doorway(side,a*2.11,doors)
 }
 box(side,deep,0,.845,.057,.832,.266,.014,.006)
 label(side,0,.845,.068,.789,.238,'◆  ３０１  ◆','#22644e','#ffdf95')
}

function windscreen(p,x){
 windowFrame(p,x,1.16,2.012,.458)
 const wiper=group(p,x,1.159,.078)
 cyl(wiper,metal,0,0,0,.027,.059).rotation.x=pi/2
 rod(wiper,ink,[0,0,.026],[-.128,.27,.026],.009)
 rod(wiper,dark,[-.166,.15,.034],[-.043,.518,.034],.012)
}

function endWall(p,s,headlights){
 const end=group(p,s*3.245,0,0,s*pi/2)
 skirt(end,0,1.7,1.16,true)
 box(end,ivory,0,2.156,0,1.7,.288,.1)
 for(const a of [-1,0,1])windscreen(end,a*.515)
 for(const a of [-1,1]){
  box(end,ivory,a*.2575,1.586,0,.057,.852,.1)
  box(end,ivory,a*.797,1.586,0,.106,.852,.1)
  const lamp=group(end,a*.538,.902,.05)
  cyl(lamp,deep,0,0,.026,.144,.065,.131,24).rotation.x=pi/2
  ring(lamp,silver,0,0,.062,.109,.018)
  ring(lamp,trim,0,0,.078,.093,.009)
  const lens=ball(lamp,new T.MeshBasicMaterial({color:white}),0,0,.074,.092,.092,.043)
  headlights.push({lamp:lens,s})
  ball(lamp,new T.MeshBasicMaterial({color:0xfffbe1}),-.028,.036,.113,.019,.013,.006)
  box(end,cream,a*.548,1.122,.074,.389,.029,.018)
 }
 box(end,ink,0,2.148,.074,.922,.237,.079,.024)
 label(end,0,2.149,.119,.867,.2,'青 凪 港','#203637','#ffefb8')
 box(end,deep,0,.562,.083,1.559,.097,.112,.022)
 box(end,dark,0,.291,.047,.3,.205,.263,.026)
 cyl(end,deep,0,.86,.082,.206,.069,.206,32).rotation.x=pi/2
 mesh(end,new T.CircleGeometry(.16,32),new T.MeshBasicMaterial({color:0x21575a}),0,.86,.12)
 ring(end,trim,0,.86,.119,.188,.019)
 ring(end,cream,0,.86,.124,.159,.007)
 label(end,0,.86,.128,.238,.184,'海','#21575a','#ffecaf')
}

export function buildBody(car){
 const body=group(car),doors=[],headlights=[]
 box(body,dark,0,.444,0,6.47,.144,1.569,.058)
 box(body,green,0,2.375,0,6.613,.19,1.756,.088)
 box(body,0xaab0a1,0,2.465,0,6.405,.14,1.59,.065)
 for(const s of [-1,1]){
  sideWall(body,s,doors)
  endWall(body,s,headlights)
 }
 bake(body)
 return {doors,headlights}
}
