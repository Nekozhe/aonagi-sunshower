import {T,group,box,block,ball,cyl,ring,rod,ground,face,cable,label,bake,ticks,cream,white,ink,red,teal,wood,gold,metal,dark,pi,tau} from '../kit.js'
import {market,paving,slopePole,town,west,railway as line,vergeColor,ballastColor} from '../layout.js'
import {makeRng} from '../market.js'
import {buildPath,cutL,cutR} from './hillsidePath.js'
import {roof} from '../village.js'
import {masonry,runningRails,overhead} from '../railway.js'

const {west:left,coast,crossing}=town,{deck,head,track,north}=line
const {pavement:street}=market,mid=(left+west)/2,span=west-left
const beam=0x664737,cedar=0xc9905e,slate=0x3f5766,jade=0x277462,scarlet=0xe83824
const glow=new T.MeshBasicMaterial({color:0xffe4a0})

function shrub(p,r,x,y,z,size,flowers=false){
 // Reserve the original seed draws where the new crossing beds take over.
 const heights=Array.from({length:8},()=>r(.15,.3))
 const color=flowers?[0x9fa3e4,0x76b6e9,0xf2a5c8][Math.floor(r(0,3))]:null
 if(!p)return
 const g=group(p,x,y,z)
 g.scale.setScalar(size)
 for(let i=0;i<8;i++){
  const a=tau*i/8
  const leaf=ball(g,[0x427857,0x68a44d,0x92be56][i%3],.22*Math.sin(a),.19,.21*Math.cos(a),.14,heights[i],.17,0)
  leaf.rotation.set(0,a,-.7*Math.sin(a))
 }
 if(!flowers)return
 for(let i=0;i<4;i++){
  const a=i*2.4,b=i===0?0:.21
  ball(g,color,b*Math.cos(a),i===0?.52:.39,b*Math.sin(a),.159,.165,.158,0)
 }
}

function tree(p,r,x,y,z,size){
 const g=group(p,x,y,z)
 g.scale.setScalar(size)
 cyl(g,beam,0,.88,0,.16,1.76,.095,7)
 for(let i=-1;i<=1;i++){
  rod(g,beam,[0,.78,0],[i*.5,1.73,.1],.092,.062)
  ball(g,[0x4b8649,0x8cb944,0x689f45][i+1],i*.48,i?1.84:2.48,r(-.14,.14),.77,r(.82,1.06),.76,0)
 }
 ball(g,0xa2c84c,-.33,2.38,.46,.54,.52,.48,0)
}

function waterfront(p,r,back){
 // Meet the market's west face exactly. Keep grout below the finished paving.
 block(p,0x506d73,mid,-.615,(coast-9)/2,span,3.09,9+coast,'east')
 for(let row=0;row<7;row++){
  const z=row<5?-8.2+row*1.6:row-5.5,d=row<5?1.6:1
  for(let i=0;i<8;i++){
   const x=left+.75+1.5*i
   const tile=i>=6&&row<4?back:p
   box(tile,paving[Math.floor(r(0,4))],x,.85,z,1.485,.2,d-.015,.018)
   for(let j=0;j<3;j++)ball(tile,j?0xece5d3:0xc2bead,x+r(-.62,.62),.948,z+r(-.41,.41),r(.025,.085),.021,.024,0)
  }
 }
 masonry(p,r,mid,coast,span,-2.14,1.115)
 masonry(p,r,left,(coast-9)/2,coast+9,-2.14,street,-pi/2)
 for(let i=0;i<=10;i++){
  const x=left+.25+1.15*i
  box(p,0xabae9d,x,1.37,.958,.164,.54,.164,.019)
  box(p,0xe1d8bc,x,1.654,.958,.194,.057,.194,.015)
  if(i)for(const y of [1.38,1.57])cable(p,ink,[[x-1.15,y,.958],[x-.575,y-.109,.958],[x,y,.958]],.017,10)
 }
 for(let i=0;i<8;i++){
  const x=left+.75+1.5*i
  box(p,0xbab8a8,x,.972,-.925,1.483,.06,.137)
  if(i%3!==1||i===4)continue
  box(p,ink,x,.967,-.65,.57,.027,.3)
  for(let j=-3;j<=3;j++)box(p,metal,x+j*.073,.992,-.65,.039,.026,.281)
 }
 for(let i=0;i<21;i++){
  const x=r(left+.65,west-.72),s=r(.16,.53)
  ball(p,[0x716f64,0x939385,0x547274][i%3],x,-.27,coast+r(.24,.9),s*1.32,s*1.5,s,0).rotation.y=r(0,pi)
 }
}

const laneY=head-.02,lip=-9.16,landing=-11.92,farBank=-15.33
const mix=T.MathUtils.lerp, smooth=T.MathUtils.smoothstep
const stoneColors=[0xa6aea5,0xc7c7b5,0xb1b6ad,0x929d99,0xc3bda9]
const dirt=0xdabb86

function trail(z){
 const t=(farBank-z)/(farBank-north)
 return crossing-.39*smooth(t,0,1)+.22*Math.sin(pi*t*2)*Math.sin(pi*t)
}

// Stepping stones on the trail north of the crossing.
function flag(p,r,x,z,w,d,height,color,path){
 const rim=[]
 for(let i=0;i<8;i++){
  const a=(i+r(.18,.78))*pi/4,dx=Math.cos(a),dz=Math.sin(a)
  const u=x+w*.5*Math.sign(dx)*Math.pow(Math.abs(dx),.76)*r(.76,1)
  const v=z+d*.5*Math.sign(dz)*Math.pow(Math.abs(dz),.76)*r(.78,1)
  rim.push([path?u+path(v)-path(z):u,height(v)+.02,v])
 }
 face(p,color,[...rim].reverse())
 for(let i=0;i<8;i++){
  const a=rim[i],b=rim[(i+1)%8]
  face(p,0x9d927b,[a,b,[b[0],b[1]-.042,b[2]],[a[0],a[1]-.042,a[2]]])
 }
}
function pavingStones(p,r,from,to,n,height,route){
 const pitch=(from-to)/n
 for(let i=0;i<n;i++){
  const z=from-(i+.5)*pitch
  const offset=r(-.21,.21),wide=i%3===0
  const cuts=wide?[-.76,-.414+offset,.365+offset,.76]:[-.76,offset,.76]
  for(let j=1;j<cuts.length;j++){
   const dx=(cuts[j-1]+cuts[j])/2
   const size=wide&&j!==2?r(.35,.58):r(.66,.938)
   const v=z+r(-.47,.47)*(1-size)*pitch
   flag(p,r,route(v)+dx,v,(cuts[j]-cuts[j-1])*r(.68,.94),pitch*size,height,stoneColors[Math.floor(r(0,5))],route)
  }
  for(const side of [-1,1])for(let j=0;j<4;j++){
   const v=z+r(-.185,.185),u=route(v)+side*r(.75,.868)
   ball(p,j%2?0x988872:0xe4d1aa,u,height(v)+.013,v,r(.013,.041),.018,r(.014,.057),0)
  }
 }
}
function tuft(p,r,x,y,z){
 for(let j=-1;j<=1;j++)rod(p,j?0x699442:0xa5c756,[x,y-.024,z],[x+j*.082,y+r(.078,.214),z+r(-.049,.049)],.029,.004,4)
}

function cycleRack(p){
 const g=group(p,-24.831,street,-3.894)
 box(g,0xcac5b5,0,.008,0,1.325,.041,.693,.014)
 for(const s of [-1,1]){
  for(const side of [-1,1]){
   const leg=box(g,0x966745,s*.559,.346,side*.112,.078,.681,.066,.009)
   leg.rotation.x=-side*.337
   box(g,0x647174,s*.559,.044,side*.217,.084,.051,.091,.005)
  }
  rod(g,metal,[s*.518,.632,.024],[s*.622,.632,.024],.032)
 }
 rod(g,0x805034,[-.596,.635,0],[.596,.635,0],.044)
 for(let i=-1;i<=1;i++){
  const x=i*.346
  ring(g,metal,x,.635,0,.057,.012).rotation.y=pi/2
  for(const side of [-1,1]){
   const u=x+side*.048
   cable(g,0x708489,[[x,.577,0],[u,.482,.151],[u,.214,.218],[u,.11,.028],
    [u,.129,-.111],[u,.377,-.103],[x,.577,0]],.014,18)
  }
 }
}

// Single pedestrian crossing. Flangeways keep both rail heads exposed.
function footCrossing(p,railway){
 const lenses=[-1,1].map(()=>new T.MeshBasicMaterial({color:0x562528}))
 ticks.push(()=>{
  const flash=railway.userData.crossingFlash
  for(let i=0;i<2;i++)lenses[i].color.setHex(flash===2*i-1?0xff3720:0x562528)
 })
 const planks=group(p,crossing,laneY,0)
 for(const [a,b] of [[landing,track+.623],[track+.415,track-.415],[track-.623,farBank]]){
  const count=Math.round((a-b)/.193),d=(a-b)/count
  for(let i=0;i<count;i++){
   const z=a-(i+.5)*d
   block(planks,[0xc4915f,0xd3ab79,0xb68256][i%3],0,-.061,z,2.32,.122,d-.009,'bottom')
   for(const s of [-1,1])cyl(planks,0x665d50,s*1.025,.006,z,.019,.016,.019,7)
  }
  // Recess the backing below the board joints and line the narrow wheel grooves.
  block(planks,beam,0,-.196,(a+b)/2,2.283,.324,a-b,b===farBank?'bottom north':'bottom')
 }
 for(const s of [-1,1]){
  for(const side of [-1,1]){
   const rail=track+s*.525
   const edge=track+s*(side===s?.623:.415)
   const inner=rail+side*.053
   block(planks,0x484a43,0,-.094,(inner+edge)/2,2.296,.084,Math.abs(edge-inner),'bottom north south')
  }
  const x=crossing+s*1.431,z=s>0?landing+.155:farBank-.184
  const g=group(p,x,s>0?deck:laneY,z)
  box(g,0x8e9183,0,.204,0,.271,.416,.261,.042)
  cyl(g,ink,0,1.084,0,.044,1.46)
  for(let j=0;j<5;j++)cyl(g,gold,0,.522+j*.242,0,.052,.122)
  for(const a of [-1,1]){
   const arm=group(g,0,1.759,.055+a*.032)
   arm.rotation.z=a*pi/4
   box(arm,gold,0,0,0,.856,.116,.056)
   for(const t of [-1,1])box(arm,ink,t*.247,0,.002,.117,.121,.063)
  }
  box(g,ink,0,1.759,.137,.127,.127,.035).rotation.z=pi/4
  // Hooded lenses face the street, outside the moving car envelope.
  rod(g,ink,[-.236,1.259,0],[.236,1.259,0],.046)
  for(const side of [-1,1]){
   const u=.181*side
   rod(g,dark,[u,1.248,.008],[u,1.248,.151],.167,.162,12)
   rod(g,lenses[side===s?1:0],[u,1.248,.152],[u,1.248,.176],.113,.108,12)
   box(g,ink,u,1.373,.168,.296,.061,.192,.025).rotation.x=.15
   ball(g,0xffb196,u-.024,1.274,.179,.024,.024,.01,0)
  }
  const bollard=group(p,crossing-s*1.406,s>0?deck:laneY,z)
  box(bollard,ink,0,.404,0,.19,.792,.181,.017)
  for(let j=0;j<3;j++)box(bollard,gold,0,.292+j*.178,.099,.185,.084,.025).rotation.z=.429
 }
}


// A bamboo fence has an open double gate facing the tracks, and a break on
// its east side connecting the yard to the through path.
function fence(p,x,z,x2,z2){
 const len=Math.hypot(x2-x,z2-z),n=Math.ceil(len/.149)
 const g=group(p,x,0,z,-Math.atan2(z2-z,x2-x))
 for(let j=0;j<=n;j++){
  // The two side runs own the corner posts.
  if(z===z2&&((j===0&&x===-34.859)||(j===n&&x2===-27.113)))continue
  const post=j%5===0||j===n,h=post?.706:.557+.073*Math.sin(j*4.76)
  cyl(g,post?wood:0xc49a5d,len*j/n,h/2,0,post?.046:.028,h,post?.043:.026,7)
 }
 for(const y of [.16,.431])rod(g,0xae804c,[0,y,.033],[len,y,.033],.03)
}

function vegetableBeds(p,r){
 for(let j=0;j<3;j++){
  const z=-16.118-j*.679
  box(p,0x855338,-33.434,.093,z,2.252,.209,.521,.091)
  for(let i=0;i<5;i++){
   const x=-34.324+i*.443
   for(let k=0;k<4;k++)ball(p,k%2?0x996842:0x6f4a34,x+r(-.131,.131),.201,z+r(-.218,.218),.043,.021,.034,0)
   if(j===2){
    const pole=group(p,x,.16,z)
    for(const side of [-1,1])rod(pole,0xd8ad69,[0,0,.242*side],[0,1.46,-.086*side],.023)
    cyl(pole,beam,0,1.094,0,.041,.065)
    rod(pole,jade,[0,0,0],[.014,1.116,-.08],.021,.012)
    for(let k=0;k<6;k++){
     const s=k%2?1:-1,y=.183+k*.174
     ball(pole,k%2?0x56843a:0x80a543,s*.086,y,.053-y*.11,.107,.042,.057,0).rotation.z=s*.56
     if(k%2===0){
      const u=r(-.129,.088)
      rod(pole,0x42854c,[0,y+.163,-.045],[u,y+.128,.098],.015)
      ball(pole,i%3?scarlet:0xf48633,u,y+.092,.098,.073,.079,.071,1)
      ball(pole,0x619134,u,y+.164,.094,.05,.014,.044,0)
     }
    }
   }else{
    const leaf=group(p,x,.212,z,r(0,tau))
    leaf.scale.setScalar(r(.967,1.094))
    const radish=i>2
    ball(leaf,radish?cream:0xc4e479,0,radish?.1:.154,0,radish?.063:.155,.134,.152,1)
    for(let k=0;k<6;k++){
     const q=group(leaf,0,0,0,k*pi/3)
     ball(q,[0x538341,0x91b94b,0x6ba643][k%3],.113,radish?.223:.096,0,.068,radish?.167:.137,.089,0).rotation.z=radish?-.613:-.93
    }
   }
  }
 }
 rod(p,cedar,[-34.516,1.25,-17.476],[-32.336,1.25,-17.476],.031)
}

function barrel(p,x,z){
 const g=group(p,x,0,z)
 cyl(g,0x915536,0,.168,0,.195,.332,.235,12)
 cyl(g,wood,0,.474,0,.234,.28,.203,12)
 for(const y of [.112,.326,.547])cyl(g,slate,0,y,0,y===.326?.243:.224,.042,undefined,12)
 cyl(g,beam,0,.617,0,.184,.015,.184,12)
 for(let i=-2;i<=2;i++)box(g,cedar,i*.068,.631,0,.063,.018,.35-.033*i*i)
}

function homestead(p,r){
 // A worn earth patch and stepping stones lead to the farmhouse threshold.
 for(const [x,z,w,d] of [[-31.34,-16.02,.807,.631],[-30.544,-16.051,.682,.423],[-29.034,-16.554,2.1,.947]]){
  ball(p,0xc4b177,x,-.078,z,w,.101,d,1)
 }
 for(let j=0;j<3;j++)flag(p,r,-31.349,-15.61-j*.327,.59,.298,()=>.021,stoneColors[(j+1)%5])
 const hut=house(p,-30.663,0,-17.49,2.81,1.69,2.17,0x66594f,true)
 box(hut,0x85887e,0,.091,.036,2.98,.178,.253,.037)
 // Pair of shoji doors with a timber apron and raised veranda.
 for(const s of [-1,1]){
  const panel=group(hut,s*.406,0,s*.018)
  box(panel,wood,0,1.041,.092,.802,1.504,.081)
  windowFrame(panel,0,1.218,.118,.717,1.028,4,true)
  for(const y of [.94,1.192])box(panel,beam,0,y,.229,.726,.044,.068)
  for(let i=-2;i<=2;i++)box(panel,cedar,i*.148,.513,.144,.135,.272,.049)
  box(panel,ink,-s*.32,.806,.259,.036,.216,.032)
 }
 box(hut,slate,0,1.966,.261,2.121,.101,.536).rotation.x=.235
 pot(hut,r,1.176,.372,.96)
 for(const x of [-.734,0,.734])box(hut,beam,x,.142,.332,.084,.284,.436)
 for(let i=-6;i<=6;i++)box(hut,cedar,i*.14,.31,.353,.132,.081,.451)
 box(hut,wood,-.304,.106,.689,1.258,.211,.221,.022)
 barrel(p,-31.934,-16.347)
 barrel(p,-27.641,-17.533)
 barrel(p,-28.122,-18.051)
 pot(p,r,-27.601,-18.172,.97)
 pot(p,r,-28.031,-17.245,.88)
 // Two pegged garments visible through the gap west of the gable.
 for(const x of [-33.745,-32.149])cyl(p,beam,x,.967,-18.187,.032,1.934)
 cable(p,cream,[[-33.745,1.872,-18.187],[-32.947,1.81,-18.187],[-32.149,1.872,-18.187]],.014)
 for(const s of [-1,1]){
  const cloth=group(p,-32.947+s*.326,1.822,-18.187)
  const color=s>0?0xace2ec:white
  box(cloth,color,0,-.289,0,.377,.571,.044,.021).rotation.x=.094
  for(const a of [-1,1]){
   box(cloth,wood,a*.132,.001,0,.028,.094,.067)
   box(cloth,color,a*.225,-.097,0,.134,.19,.038).rotation.z=a*.438
  }
 }
 const bucket=group(p,-32.143,0,-15.896)
 cyl(bucket,0x658c97,0,.18,0,.16,.348,.206)
 cyl(bucket,0x386377,0,.357,0,.178,.017)
 ring(bucket,metal,0,.359,0,.202,.018,true)
 cable(bucket,metal,[[-.198,.28,0],[-.135,.51,0],[.127,.51,0],[.198,.28,0]],.012)
 const broom=group(hut,1.537,0,.286)
 broom.rotation.z=.199
 cyl(broom,wood,0,.817,0,.023,1.192)
 cyl(broom,0xc59a52,0,.204,0,.142,.37,.049,9)
 cyl(broom,beam,0,.294,0,.082,.042)
 vegetableBeds(p,r)
 for(const [x,z,u,v] of [
  [-34.859,-15.548,-31.936,-15.548],[-30.758,-15.548,-27.113,-15.548],
  [-34.859,-15.548,-34.859,-18.728],[-34.859,-18.728,-27.113,-18.728],
  [-27.113,-18.728,-27.113,-17.219],[-27.113,-16.136,-27.113,-15.548]
 ])fence(p,x,z,u,v)
 for(const s of [-1,1]){
  const gate=group(p,-31.347+s*.595,0,-15.556,-s*1.526)
  for(let i=0;i<3;i++)box(gate,i%2?cedar:wood,-s*(i+.5)*.106,.342,0,.094,.621,.051)
  for(const y of [.175,.555])box(gate,beam,-s*.159,y,.041,.319,.059,.043)
 }
 for(let i=0;i<6;i++)flag(p,r,-29.251+i*.607,-16.546,.535,.426,()=>.015,stoneColors[i%5])
 for(const [x,z] of [[-28.864,-17.204],[-28.524,-17.799],[-28.856,-18.315]]){
  const crate=group(p,x,0,z,.063)
  for(const s of [-1,1])for(let i=0;i<3;i++){
   box(crate,cedar,0,.089+i*.149,s*.217,.489,.115,.038)
   box(crate,wood,s*.258,.089+i*.149,0,.048,.116,.466)
  }
  for(let i=-1;i<2;i++)for(let j of [-1,1])ball(crate,i?gold:0xff883b,i*.151,.351,j*.084,.083,.089,.087,0)
 }
 for(const x of [-29.251,-28.517,-27.782])shrub(p,r,x,0,-15.928,.892,true)
 for(const x of [-34.34,-28.806,-27.337])tree(p,r,x,0,-18.472,r(.782,1.017))
}

function backTrail(p,r){
 // Replace the old raised strip with a continuous lane at crossing height.
 // Both the grass and the dirt stop at the same open map edge.
 block(p,0x7d915d,mid,(deck+laneY)/2,(north+farBank)/2,span,laneY-deck,farBank-north,'bottom top east')
 // The gate opens onto a narrow walk connected to the planked crossing.
 const end=crossing-1.16,start=-34.407
 block(p,0xa89e85,(start+end)/2,(laneY+deck)/2,-15.024,end-start,laneY-deck,.612,'north bottom')
 const yard=group(p,0,laneY,0)
 for(let i=0;i<15;i++){
  const u=(end-start)/15
  box(yard,i%4?0xcfc2a1:0xb6b29a,start+(i+.5)*u,.004,-15.013,u-.015,.032,.556,.012)
 }
 const gardenEnd=-27.041
 ground(yard,0x93ac5b,left,gardenEnd,north,farBank,0)
 homestead(yard,makeRng(7945))
 const rim=(z,s)=>[trail(z)+s*(.992+.047*Math.sin(z*4)),0,z]
 for(let i=0;i<16;i++){
  const a=mix(farBank,north,i/16),b=mix(farBank,north,(i+1)/16)
  face(yard,dirt,[rim(b,-1),rim(a,-1),rim(a,1),rim(b,1)])
  for(const s of [-1,1]){
   const x=s<0?gardenEnd:west
   const strip=[rim(b,s),rim(a,s),[x,0,a],[x,0,b]]
   face(yard,vergeColor,s<0?strip.reverse():strip)
   if(i%2===1){
    if(a>-17.27&&a<-15.98)continue
    const u=trail(a)+s*r(1.092,1.19)
    ball(yard,stoneColors[i%5],u,.065,a,.115,.116,.136,0)
    tuft(yard,r,u+s*.127,0,a)
   }
  }
 }
 pavingStones(yard,r,farBank,north,7,()=>0,trail)
 for(const [x,z,size] of [[-26.942,-18.443,.433],[-23.398,-18.398,.846],[-23.401,-17.867,.65]])tree(yard,r,x,0,z,size)
 for(const [x,z] of [[-26.879,-17.797],[-23.334,-17.434],[-23.927,-18.58],[-26.859,-18.513]])shrub(yard,r,x,0,z,1.05,true)
 // The station is reached from the far side of the sole crossing.
 for(const [i,x] of [-23.906,-23.34].entries())flag(yard,r,x,-16.384,.522,.657,()=>0,stoneColors[i])
 fence(yard,-23.15,-16.998,-23.15,-17.385)
 const sign=group(yard,-23.615,0,-17.065,-.15)
 cyl(sign,beam,0,.691,0,.054,1.397)
 for(const [y,msg] of [[1.234,'↑  山道'],[.884,'駅  →']]){
  box(sign,wood,0,y,.054,.868,.26,.076,.025)
  label(sign,0,y,.111,.784,.202,msg,'#955f37','#fff4d7')
 }
}

function hillside(p,r,railway){
 // Notch the top and both stone courses around the incline. Only the original
 // railway supplies faces at X = -23. The extension supplies the open west end.
 block(p,0x627470,mid,(deck-2.16)/2,(north+landing)/2,span,deck+2.16,landing-north,'top east')
 ground(p,vergeColor,left,west,north,landing,deck)
 for(const [a,b] of [[left,cutL],[cutR,west]]){
  block(p,0x718579,(a+b)/2,(deck-2.16)/2,(landing+lip)/2,b-a,deck+2.16,lip-landing,
    b===west?'top north east':'top north')
  ground(p,vergeColor,a,b,landing,lip,deck)
  masonry(p,r,(a+b)/2,-9.115,b-a,street,deck)
 }
 block(p,0x718579,(cutL+cutR)/2,(street-2.16)/2,(landing-9)/2,cutR-cutL,street+2.16,-9-landing,'top east west north south')
 masonry(p,r,left,-14.055,9.89,-2.15,deck,-pi/2)
 masonry(p,r,mid,north,span,-2.15,laneY-.064,pi)
 // Front edge of the crossing rises above the grass, following the crown of the road.
 for(const s of [-1,1]){
  const x=s<0?cutL:cutR
  face(p,0x7c9051,[[x,deck,landing],[crossing+s*.91,laneY,landing],[crossing+s*.91,deck,landing]])
 }
 block(p,ballastColor,mid,deck+.07,track,span,.14,2.32,'bottom east')
 for(let i=0;i<380;i++){
  const x=r(left+.08,west-.08),z=track+r(-1.09,1.09)
  ball(p,[0xc4bfa9,0x686e6e,0xb6a892][i%3],x,deck+.14,z,r(.035,.079),.04,.054,0)
 }
 for(let i=0;i<31;i++){
  const x=left+.18+i*(span-.41)/30
  box(p,i%4?beam:wood,x,deck+.197,track,.203,.115,1.734,.012)
  for(const s of [-1,1])box(p,0x545858,x,deck+.268,track+s*.525,.165,.041,.264)
 }
 runningRails(p,left,west,'east')
 overhead(p,[left+.36,-28.5,-22.46],true)
 // Keep the west coupler clear of the boundary marker, even during turnaround.
 for(const s of [-1,1])box(p,red,left+.19,head+.045,track+s*.525,.19,.11,.166)

 footCrossing(p,railway)
 backTrail(p,makeRng(5187))
 for(let i=0;i<12;i++)shrub(i<9?p:null,r,left+.41+i*.69,deck,-9.59,r(.62,1.07),i%3===1)
 for(const x of [-33.4,-30.8,-27.14,-26.53,-23.622])shrub(x<-28?p:null,r,x,deck,-10.32,1.18,true)
 tree(p,r,-34.41,deck,-9.962,.636)
 for(let i=0;i<39;i++)tuft(p,r,r(-34.792,-26.49),deck,r(-10.96,-9.344))
 for(const [a,b] of [[left+.171,crossing-1.49],[crossing+1.515,west-.112]]){
  const n=Math.ceil((b-a)/.686)
  for(let i=0;i<=n;i++)box(p,beam,mix(a,b,i/n),deck+.334,-12.068,.081,.67,.083)
  const finish=a>crossing?west:b
  for(const h of [.21,.51])block(p,wood,(a+finish)/2,deck+h,-12.015,finish-a,.079,.047,a>crossing?'east':'')
  if(n>1)for(let i=0;i<n;i++)box(p,0xc9c3a9,mix(a,b,(i+.5)/n),deck+.016,-11.498,(b-a)/n-.016,.039,.83,.011)
 }
}

// Timber walls, tiled gables and deep wooden window casings.
function house(p,x,y,z,w,d,h,tiles,gable=false){
 const q=group(p,x,y,z)
 box(q,0xa8a79a,0,.115,0,w+.09,.219,d+.09)
 box(q,0xf0ddba,0,(h+.21)/2,0,w,h-.21,d)
 for(const s of [-1,1]){
  for(const a of [-1,1])box(q,beam,s*w/2,h/2,a*d/2,.098,h,.108)
  for(const a of [.28,h-.18]){
   box(q,beam,0,a,s*d/2,w+.14,.116,.078)
   box(q,beam,s*w/2,a,0,.078,.116,d-.06)
  }
  const side=group(q,s*w/2,0,0,s*pi/2)
  windowFrame(side,0,1.19,0,d*.59,.92,4)
  for(let i=0;i<12;i++)box(side,i%3?wood:cedar,(i-5.5)*d/12,.493,.025,d/12-.016,.368,.047)
 }
 if(gable){
  const tileset=group(q,0,0,0,pi/2)
  roof(tileset,h,d+.5,w+.38,.849,tiles)
  for(const s of [-1,1])rod(q,beam,[s*(w*.5+.13),h,d/2+.049],[0,h+.805,d/2+.049],.054)
  box(q,wood,0,h+.225,d/2+.032,.109,.74,.09)
 }else roof(q,h,w+.31,d+.45,.775,tiles)
 return group(q,0,0,d/2)
}

function windowFrame(g,x,y,z,w,h,n,lit=false){
 const p=group(g,x,y,z)
 box(p,lit?glow:0x416375,0,0,.037,w,h,.043)
 if(!lit)face(p,0x75969b,[[-w/2,h/2,.068],[w*.38,h/2,.068],[-w*.19,-h/2,.068],[-w/2,-h/2,.068]])
 for(let i=0;i<=n;i++)box(p,beam,w*(i/n-.5),0,.098,.047,h,.07)
 for(const v of [-.5,.213,.5])box(p,beam,0,h*v,.101,w+.097,.059,.091)
 box(p,wood,0,-h/2-.049,.107,w+.156,.073,.203)
}

function door(p,x,w){
 box(p,wood,x,1.007,.052,w,1.951,.07)
 windowFrame(p,x,1.312,.074,w-.142,.948,3)
 for(const s of [-1,1])box(p,beam,x+s*w/2,.999,.11,.081,1.982,.093)
 for(let i=-2;i<=2;i++)box(p,cedar,x+i*w/5,.494,.108,w/5-.022,.486,.061)
 rod(p,gold,[x+w*.316,.728,.17],[x+w*.316,1.034,.17],.022)
 box(p,0xb3afa0,x,.056,.206,w+.192,.116,.476,.025)
}

function pot(p,r,x,z,size){
 const q=group(p,x,0,z)
 q.scale.setScalar(size)
 cyl(q,0xba6444,0,.144,0,.131,.287,.192,10)
 cyl(q,0xdf9561,0,.268,0,.211,.068,.211,10)
 shrub(q,r,0,.236,0,.72,true)
}

function postOffice(p,r){
 const g=house(p,-26.964,0,-5.56,2.59,2.89,2.49,slate,true)
 door(g,-.515,.886)
 windowFrame(g,.665,1.306,0,.992,.944,4)
 for(let i=0;i<6;i++)box(g,wood,.245+i*.165,.535,.043,.144,.42,.065)
 box(g,beam,0,2.519,.29,2.41,.562,.101)
 label(g,0,2.519,.357,2.292,.449,'青凪郵便局','#fff1c8','#583c2c')
 for(const s of [-1,1])box(g,wood,s*.96,2.425,.162,.063,.294,.242)
 const shade=group(g,0,2.107,.294)
 shade.rotation.x=.296
 box(shade,0xbb4527,0,0,0,2.32,.091,.703)
 for(let i=-6;i<=6;i++)box(shade,0xda5b34,i*.18,.06,0,.025,.04,.698)
 box(shade,cream,0,-.051,.334,2.355,.054,.064)
 label(g,.743,1.037,.167,.469,.239,'〒  窓口','#fffae6','#b43424')
 pot(g,r,1.239,.394,.72)
 // Round 〒 pillar box, with raised lip, mail slot, collection times and hatch.
 const m=group(g,-1.179,0,.892,.18)
 cyl(m,0x63534b,0,.06,0,.293,.12,.292)
 cyl(m,scarlet,0,.693,0,.227,1.175)
 for(const v of [.176,.764,1.255])cyl(m,0xbe271a,0,v,0,.257,.061)
 ball(m,scarlet,0,1.289,0,.264,.128,.264)
 box(m,dark,0,1.104,.224,.275,.086,.049)
 box(m,scarlet,0,1.174,.241,.333,.049,.126,.018)
 label(m,0,.933,.247,.228,.173,'〒','#e83824','#ffffff')
 box(m,0xaf2a22,0,.439,.217,.215,.365,.036,.02)
 label(m,0,.566,.241,.185,.135,'郵便|10:00 15:30','#fff2d7','#363540')
 ball(m,gold,.066,.376,.252,.022)
 bicycle(g,.584,.861)
}

function bicycle(p,x,z){
 const g=group(p,x,0,z,-.17)
 const hub=[-.479,.283,0],rear=[.479,.283,0],crank=[.09,.246,0],seat=[.17,.696,0],stem=[-.374,.722,0]
 for(const a of [-.479,.479]){
  ring(g,dark,a,.284,0,.257,.028)
  ring(g,metal,a,.284,0,.23,.012)
  for(let i=0;i<8;i++)rod(g,metal,[a,.284,0],[a+.228*Math.cos(i*pi/4),.284+.228*Math.sin(i*pi/4),0],.006)
 }
 for(const [a,b] of [[hub,stem],[stem,crank],[crank,seat],[seat,rear],[rear,crank],[stem,seat]])rod(g,scarlet,a,b,.025)
 rod(g,metal,stem,[-.41,.881,0],.017)
 rod(g,dark,[-.41,.88,-.187],[-.41,.88,.187],.019)
 ball(g,beam,.158,.726,0,.126,.046,.081)
 ring(g,ink,.09,.246,.032,.103,.016)
 for(const s of [-1,1])rod(g,metal,rear,[.66,.606,s*.117],.011)
 box(g,ink,.534,.61,0,.45,.045,.316)
 box(g,red,.568,.776,0,.338,.284,.278,.029)
 box(g,0xbd3524,.568,.922,0,.366,.05,.3)
 label(g,.57,.79,.155,.174,.142,'〒','#e9442c','#fff7e4')
}

function cafe(p,r){
 const g=house(p,-30.032,0,-5.242,2.89,2.74,2.628,0x99473b)
 door(g,-.898,.744)
 windowFrame(g,.456,1.29,0,1.553,1.064,5,true)
 for(let i=0;i<9;i++)box(g,i%2?wood:cedar,-.273+i*.181,.5,.06,.167,.406,.068)
 box(g,beam,0,2.623,.317,2.03,.498,.13)
 label(g,0,2.623,.4,1.92,.411,'喫茶・海風','#fff2d1','#264f48')
 const a=group(g,0,2.145,.473)
 a.rotation.x=.369
 box(a,jade,0,0,0,2.816,.079,1.054)
 for(const x of [-1.34,-.692,0,.692,1.34])box(a,0x65a087,x,.047,0,.026,.023,1.06)
 for(const s of [-1,1])rod(g,metal,[s*1.32,1.54,.089],[s*1.32,1.91,.933],.017)
 box(g,0x24715d,0,1.886,.966,2.831,.157,.065)
 box(g,cream,0,1.829,1.006,2.815,.029,.023)
 // Slatted bench, porcelain cup and A-frame daily menu.
 const b=group(g,.565,0,.562)
 for(const x of [-.531,.531]){
  box(b,ink,x,.216,0,.074,.432,.312)
  box(b,ink,x,.551,-.197,.05,.566,.056).rotation.x=-.13
 }
 for(let i=0;i<3;i++){
  box(b,cedar,0,.454,(i-1)*.123,1.37,.066,.113,.011)
  box(b,i===1?wood:cedar,0,.557+i*.127,-.193-i*.019,1.37,.109,.058,.011)
 }
 cyl(b,cream,.428,.55,0,.057,.124,.072)
 ring(b,cream,.501,.561,0,.035,.009)
 const menu=group(g,-.374,0,1.087,.13)
 for(const s of [-1,1]){
  const panel=group(menu,0,.438,s*.144)
  panel.rotation.x=-s*.307
  box(panel,cedar,0,0,0,.5,.715,.047)
  for(const x of [-.244,.244])box(panel,wood,x,-.039,0,.053,.827,.057)
  if(s===1)label(panel,0,.006,.04,.425,.647,'☕|COFFEE|ブレンド|¥ 350|プリン  ¥ 280','#213c39','#fff3cf')
 }
 pot(g,r,1.34,.915,.81)
 pot(g,r,-1.372,.439,.89)
}

function residence(p,r){
 const h=house(p,-33.365,0,-6.366,2.64,2.303,2.965,0x394f61)
 door(h,-.61,.784)
 windowFrame(h,.555,1.298,0,.958,.854,3)
 windowFrame(h,0,2.421,0,1.95,.508,6)
 box(h,slate,0,2.015,.311,2.685,.114,.717).rotation.x=.246
 for(let i=-5;i<=5;i++)box(h,beam,i*.191,2.294,.278,.045,.325,.044)
 box(h,wood,0,2.471,.278,2.064,.057,.072)
 // The front gate opens into a small kitchen garden.
 box(p,0x8eab57,-33.397,.04,-4.256,2.838,.107,1.725)
 for(let i=0;i<4;i++)box(p,0xcbbda7,-33.96,.119,-4.754+.407*i,.684,.099,.385,.03)
 for(let j=0;j<3;j++){
  const x=-33.23+j*.385
  box(p,0x976340,x,.13,-4.273,.351,.091,1.247,.03)
  for(let i=0;i<4;i++)shrub(p,r,x,.168,-4.71+i*.297,.454)
 }
 for(const s of [-1,1]){
  const x=-33.966+s*.492
  box(p,beam,x,.539,-3.384,.135,1.08,.136)
  box(p,slate,x,1.093,-3.384,.208,.075,.236)
 }
 for(let i=0;i<7;i++)box(p,i%2?wood:cedar,-34.337+i*.123,.498,-3.389,.112,.78,.067)
 for(const y of [.28,.739])box(p,beam,-33.967,y,-3.332,.842,.064,.06)
 for(const [x,w] of [[-34.717,.368],[-32.57,1.684]])masonry(p,r,x,-3.376,w,.018,.644)
 masonry(p,r,-34.835,-4.344,1.837,.016,.697,-pi/2)
 shrub(p,r,-32.039,.1,-3.762,1.139,true)
 pot(p,r,-34.708,-3.011,.854)
 // Laundry behind the shops, visible from the hillside.
 const rack=group(p,-30.25,0,-7.594)
 for(const x of [-1.18,1.18]){
  cyl(rack,metal,x,.869,0,.033,1.738)
  box(rack,0xa8ad9f,x,.084,0,.313,.169,.368)
 }
 rod(rack,wood,[-1.32,1.646,0],[1.32,1.646,0],.03)
 for(const [i,c] of [white,0x5ea3b3,0xffad84,cream].entries()){
  const x=-.855+i*.568
  box(rack,c,x,1.316,0,.399,.673,.069).rotation.x=.101
  for(const s of [-1,1])box(rack,beam,x+s*.132,1.654,0,.037,.12,.1)
 }
 for(const x of [-34.27,-33.19,-32.12,-28.44,-27.51,-26.49])shrub(p,r,x,0,-8.218,1.269,true)
 tree(p,r,-32.274,0,-8.185,.914)
 tree(p,r,-26.811,0,-7.953,.874)
}

function keiTruck(p){
 const g=group(p,-33.279,0,-1.571)
 box(g,ink,0,.316,0,2.381,.159,1.008)
 box(g,white,0,.502,0,2.557,.298,1.054,.056)
 box(g,cream,-.807,.83,0,.97,.611,1.093,.074)
 box(g,0x416776,-.803,1.123,0,.947,.571,1.024,.089)
 box(g,white,-.791,1.421,0,1.013,.122,1.135,.059)
 box(g,ink,-1.31,.568,0,.059,.147,.663)
 box(g,gold,-1.35,.487,0,.043,.136,.31)
 for(const s of [-1,1]){
  for(const x of [-.85,.826]){
   const z=s*.535
   ring(g,dark,x,.244,z,.179,.068)
   rod(g,metal,[x,.244,z],[x,.244,s*.61],.129,.129,12)
   rod(g,cream,[x,.244,s*.593],[x,.244,s*.625],.073)
  }
  box(g,white,-.366,1.138,s*.49,.103,.489,.094)
  box(g,white,-1.229,1.152,s*.49,.089,.49,.086).rotation.z=-.139
  box(g,metal,-.541,.791,s*.554,.141,.037,.024)
  box(g,glow,-1.302,.686,s*.399,.047,.15,.227)
  box(g,cream,.473,.774,s*.494,1.576,.315,.086)
  for(const x of [-.197,.495,1.131])box(g,metal,x,.751,s*.551,.064,.258,.033)
 }
 box(g,cream,1.239,.763,0,.079,.346,.896)
 for(const x of [.118,.827]){
  box(g,wood,x,.758,0,.608,.30,.719)
  for(let i=0;i<3;i++)box(g,cedar,x,.908,-.282+i*.28,.63,.047,.262)
 }
}

function streetLife(p,link){
 // Crossarms line up with the poles in market.js. Only the last span depends on that layer.
 const poles=[-34.653,-28.786,slopePole.x]
 for(const [i,x] of poles.entries()){
  if(i<2){
   cyl(p,beam,x,2.937,-.739,.088,5.88,.067)
   for(let j=0;j<6;j++)cyl(p,j%2?ink:gold,x,.113+j*.173,-.739,.103,.151)
   for(const h of [4.973,5.606])box(p,ink,x,h,-.739,.107,.083,1.486)
   for(const j of [-1,0,1])cyl(p,cream,x,5.729,-.739+j*.624,.062,.15)
   cyl(p,metal,x+.166,4.36,-.739,.143,.501)
   ring(p,dark,x+.166,4.527,-.739,.144,.021,true)
  }
  if(!i)continue
  const a=poles[i-1]
  for(const j of [-1,0,1]){
   const z=-.739+j*.624
   const h=i===2?slopePole.height:5.792,far=i===2?-.739+j*slopePole.spread:z
   cable(i===2?link:p,dark,[[a,5.792,z],[(a+x)/2,(5.792+h)/2-.268+j*.081,(z+far)/2],[x,h,far]],.011)
  }
 }
 for(const x of [-34.665,-30.66]){
  const z=.444
  cyl(p,ink,x,1.465,z,.049,2.93)
  cyl(p,dark,x,.265,z,.098,.53,.079)
  cable(p,ink,[[x,2.85,z],[x,3.067,z],[x+.292,3.239,z],[x+.51,3.064,z]],.049)
  cyl(p,jade,x+.51,3.006,z,.193,.156,.061)
  ball(p,glow,x+.51,2.921,z,.125,.087,.125)
 }
 const stop=group(p,-31.777,0,-2.877,.14)
 cyl(stop,ink,0,.922,0,.036,1.843)
 cyl(stop,0x99988e,0,.063,0,.168,.126)
 rod(stop,0xe16637,[0,1.822,-.056],[0,1.822,.038],.314,.314,32)
 rod(stop,cream,[0,1.822,.033],[0,1.822,.065],.269,.269,32)
 label(stop,0,1.812,.082,.451,.231,'青凪町|BUS STOP','#fff4d7','#244c62')
 box(stop,teal,0,1.149,0,.38,.54,.1)
 label(stop,0,1.149,.07,.327,.476,'時刻表|07  22  47|08  15  35|09  12  41|10  15  49','#f6efd9','#315462')
}

export function buildWestTown(root,marketLayer,railway){
 const base=group(root),p=group(base,0,street,0),high=group(root)
 const join=group(root),edge=group(root),back=group(root)
 waterfront(base,makeRng(815),back)
 const r=makeRng(1311)
 residence(p,r)
 cafe(p,r)
 postOffice(p,r)
 keiTruck(p)
 streetLife(p,group(join,0,street,0))
 hillside(high,makeRng(829),railway)
 const approach=group(high),shortApproach=group(high)
 buildPath(approach,true)
 cycleRack(approach)
 buildPath(shortApproach,false)
 bake(approach)

 // The market projects farther out to sea. Only its exposed return needs cladding.
 masonry(join,r,west,(market.coast+coast)/2,market.coast-coast-.18,-2.14,street,-pi/2)
 masonry(edge,r,west,(coast-9)/2,9+coast,-2.14,street,pi/2)
 masonry(back,r,mid,-9,span,-2.14,street,pi)
 for(const batch of [base,high,join,edge,back])bake(batch)
 ticks.push(()=>{
  high.visible=railway.visible
  approach.visible=marketLayer.visible
  shortApproach.visible=!marketLayer.visible
  back.visible=!railway.visible
  join.visible=marketLayer.visible
  edge.visible=!marketLayer.visible
 })
}
