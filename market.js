import {V,scene,group,ticks,bake,box,block,ball,cyl,rod,ring,face,cable,label,rail,lifesaver,cream,white,ink,red,orange,teal,wood,gold,metal,dark,pi,tau} from './kit.js'
import {market,paving,slopePole} from './layout.js'
import {roof} from './village.js'
import {fitShop} from './shop.js'

const beam=0x714535, cedar=0xc68a57, straw=0xe6b773, ocean=0x235775, slate=0x36576a
const leaf=[0x327557,0x589557,0x82b64a,0xa8c75a]

// Each district and its effects have their own repeatable sequence.
export function makeRng(seed){
 return (a=0,b=1)=>{
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  return a+(b-a)*seed/4294967296
 }
}

// The base group uses sea level. Everything on the street uses pavement level.
function quay(g,r,railway,westTown,corner){
 const {width:w,coast}=market,d=coast+9
 block(g,0x506d73,0,-.615,coast-d/2,w,3.09,d,'east')
 // Match the first five tile rows of the original harbour exactly.
 for(let j=0;j<8;j++){
  const h=j<5?1.6:1.5,z=j<5?-8.2+j*h:-.25+(j-5)*h
  for(let i=0;i<8;i++){
   const x=-6.125+1.75*i
   const tile=i<3&&j<4?corner:g
   box(tile,paving[Math.floor(r(0,4))],x,.85,z,1.735,.2,h-.015,.018)
   for(let k=0;k<4;k++)ball(tile,k%2?0xc4bfae:0xf5ebd6,x+r(-.7,.7),.948,z+r(-.65,.65),r(.02,.092),.022,.031,0)
  }
 }
 // Keep the old back wall only when the railway is absent.
 const rear=group(g),rim=group(g)
 for(const [x,z,angle,len,count] of [[0,coast,0,w,12],[-7,coast-d/2,-pi/2,d,11],[0,-9,pi,w,12]]){
  const side=group(angle===pi?rear:angle===-pi/2?rim:g,x,0,z,angle),span=len/count
  for(let j=0;j<5;j++)for(let i=0;i<count;i++){
   const u=-len/2+span*(i+.5)
   box(side,[0xa7aba2,0x899894,0x617c73,0x557175,0x4f686a][j],u,.545-j*.566,0,span-.021,.539,.116,.018)
   if(j===1)for(let n=0;n<4;n++)ball(side,0x658275,u+r(-.4,.4),-.07,.06,.114,r(.06,.187),.021,0)
  }
  // The west end of the front coping is now exposed beside the short seawall.
  // Leave a 0.02 overhang past the foundation, keeping the east joint fixed.
  if(angle===pi)block(side,0xd3ccbb,-.01,.87,0,len-.02,.20,.174,'west')
  if(angle===0)block(side,0xd3ccbb,-.01,.87,0,len+.02,.20,.174,'east')
  if(angle===-pi/2)box(side,0xd3ccbb,0,.87,0,len-.19,.20,.174)
 }
 bake(rear)
 bake(rim)
 ticks.push(()=>rim.visible=!westTown.visible)
 ticks.push(()=>rear.visible=!railway.visible)
 // Vertical rubbing strakes, rubber fenders and iron eyes.
 for(const x of [-6.28,-3.38,-.34,2.42,5.6]){
  const q=group(g,x,0,coast)
  for(const a of [-1,1]){
   box(q,beam,a*.437,.12,.098,.112,1.52,.125)
   rod(q,cedar,[a*.174,.903,.079],[a*.214,.468,.205],.023)
  }
  ring(q,dark,0,.393,.2,.267,.092)
  ring(q,0x46565d,0,.393,.282,.268,.012)
  box(q,ink,0,.984,-.206,.384,.076,.33)
  cyl(q,ink,0,1.123,-.206,.097,.217,.084)
  cyl(q,gold,0,1.25,-.206,.146,.065)
 }
 for(const x of [-4.78,4.03]){
  for(const a of [-1,1])cable(g,metal,[[x+a*.222,.96,3.217],[x+a*.222,1.18,3.51],[x+a*.222,.845,3.726],[x+a*.222,-.806,3.726]],.037)
  for(let j=0;j<6;j++)box(g,0x906d4c,x,.851-j*.285,3.72,.44,.049,.082)
 }
 rail(g,-2.78,.95,3.376,1.93,.575,teal,3)
 lifesaver(g,-1.84,1.265,3.454,.252)
}

function fish(g,x,y,z,color,angle,size=1){
 const f=group(g,x,y,z,angle)
 f.scale.setScalar(size)
 ball(f,color,0,0,0,.164,.051,.061,0)
 ball(f,0xe7e4ca,.018,-.018,.018,.124,.034,.045,0)
 face(f,color,[[-.103,0,0],[-.218,0,-.065],[-.199,.022,.004],[-.218,0,.069]])
 ball(f,dark,.102,.031,.012,.014,.012,.014,0)
}

function fishBox(p,r,x,y,z,c,species,angle=0){
 const g=group(p,x,y,z,angle)
 box(g,c,0,.118,0,.694,.236,.528)
 box(g,0xb9d7d5,0,.233,0,.665,.03,.48)
 for(const a of [-1,1]){
  box(g,c,0,.252,a*.258,.734,.08,.046)
  box(g,c,a*.345,.25,0,.042,.082,.521)
  box(g,ink,0,.158,a*.265,.184,.036,.006)
  for(let i of [-3,-2,2,3])box(g,c,i*.095,.118,a*.274,.03,.19,.019)
 }
 for(let i=0;i<15;i++)ball(g,i%3?white:0xe3f7fc,r(-.298,.298),.266,r(-.2,.2),.054,r(.024,.048),.045,0)
 for(let i=-1;i<=1;i++)fish(g,i*.192,.316,0,species,1.31+r(-.12,.12),1.04)
}

function bucket(g,x,z,c){
 cyl(g,c,x,.166,z,.151,.33,.205)
 ring(g,c,x,.332,z,.204,.021,true)
 cyl(g,0x417785,x,.333,z,.183,.009)
 cable(g,metal,[[x-.206,.273,z],[x-.157,.194,z+.124],[x,.151,z+.166],[x+.157,.194,z+.124],[x+.206,.273,z]],.012)
}
function stand(g,x,z,w,d,h){
 for(const a of [-1,1])for(const b of [-1,1])box(g,beam,x+a*(w/2-.078),(h-.06)/2,z+b*(d/2-.062),.082,h-.06,.084)
 box(g,wood,x,h-.12,z,w-.05,.132,d-.04)
 for(let i=-1;i<=1;i++)box(g,i?cedar:0xb67c4e,x,h-.032,z+i*d/3,w,.064,d/3-.01)
}
function coils(g,x,z){
 for(let i=0;i<4;i++)ring(g,straw,x,.031+i*.052,z,.204-i*.012,.029,true,16)
}
function scale(g,x,y,z){
 box(g,teal,x,y+.071,z,.39,.142,.331,.026)
 cyl(g,metal,x,y+.183,z,.169,.086,.242)
 box(g,ink,x,y+.081,z+.173,.239,.076,.026)
 box(g,0xbce18d,x,y+.082,z+.191,.167,.047,.007)
}
function lantern(g,x,y,z,c){
 cyl(g,ink,x,y+.419,z,.016,.437)
 ball(g,c,x,y,z,.16,.224,.16)
 for(let j of [-1,1])cyl(g,dark,x,y+.207*j,z,.11,.047)
 for(let j=-2;j<=2;j++)ring(g,0xbd512f,x,y+j*.056,z,.16-j*j*.005,.008,true,12)
}

// Local +Z is the sales counter. Short valances leave the stock visible from the quay.
function stall(p,r,i,x,z,color,fishColor,name,price){
 const g=group(p,x,0,z), h=[2.04,1.94,2.22,1.97,2.078][i]
 const ridge=i%2===0, slope=ridge?.39:.25
 for(const a of [-1,1]){
  for(const b of [-1,1]){
   const top=h+(ridge?.094:-b*.579*Math.tan(slope))
   box(g,beam,a*.982,top/2,b*.579,.083,top,.083)
   rod(g,cedar,[a*.982,top-.39,b*.579],[a*.662,top-.058,b*.579],.036)
  }
  box(g,wood,0,h-.054+(ridge?.089:-a*.579*Math.tan(slope)),a*.579,2.21,.104,.102)
 }
 for(let j=-4;j<=4;j++){
  const u=j*.263,c=(j%2 && i!==2)?cream:color
  for(const s of [-1,1]){
   const tilt=ridge?s*slope:slope
   const q=group(g,u,h+.066+(ridge?.398:-s*.398)*Math.tan(slope),s*.398)
   q.rotation.x=tilt
   box(q,c,0,0,0,.264,.056,.8/Math.cos(slope))
  }
  const lip=h+.058-(ridge?0:.798*Math.tan(slope))
  box(g,c,u,lip-.082,.79,.263,.189,.055)
  ball(g,c,u,lip-.171,.79,.132,.064,.029)
 }
 // Timber backboard and side shelves, table, price plaque and hanging lights.
 for(let j=0;j<5;j++)box(g,j%2?wood:cedar,0,.159+j*.171,-.56,1.877,.161,.045)
 box(g,beam,0,.976,-.561,2.071,.074,.33)
 for(let j=-2;j<=2;j++){
  const c=[teal,0xbd5535,cream,0xecac40,ink][(j+2+i)%5]
  cyl(g,c,j*.298,1.148,-.553,.085,.27,.076,10)
  cyl(g,cream,j*.298,1.136,-.553,.087,.097,.077,10)
  cyl(g,ink,j*.298,1.311,-.553,.061,.055)
 }
 stand(g,0,.411,1.918,.737,.687)
 for(let j=0;j<2;j++)fishBox(g,r,-.574+j*.737,.687,.431,j?white:0x4693a8,fishColor)
 if(i%2)scale(g,.739,.687,.445)
 else{
  cyl(g,straw,.725,.785,.412,.166,.197,.196)
  for(let k=-1;k<=1;k++)ball(g,orange,.739+k*.084,.914,.413,.067,.073,.082,0)
 }
 box(g,beam,0,.503,.799,1.923,.206,.048)
 label(g,.36,.51,.829,.887,.201,price,'#fff4d4','#763122')
 if(i===2){
  box(g,beam,0,2.005,.867,1.751,.371,.074)
  label(g,0,2.005,.912,1.68,.304,'青 凪 朝 市','#194e57','#fff2be')
 }else{
  const y=h-(ridge?.177:.34)
  box(g,beam,-.63,y,.84,.674,.292,.058)
  label(g,-.63,y,.875,.639,.246,name,'#fff2cc','#264357')
 }
 const lampX=i%2?-.686:.734
 cyl(g,dark,lampX,h-.254,.066,.013,.472)
 cyl(g,color,lampX,h-.477,.066,.165,.115,.066)
 ball(g,0xffe9a4,lampX,h-.564,.066,.077)
 if(i===1||i===4)baskets(g,.136,1.87)
 if(i===2)for(let s of [-1,1])lantern(g,s*.937,1.588,.663,red)
 const side=i%2?1:-1
 fishBox(g,r,side*.59,0,1.257,i%2?orange:white,fishColor,r(-.15,.15))
 bucket(g,-side*.805,1.193,i%2?0x458eaa:0xe47e3b)
 if(i%2===0)stand(g,.161,1.28,.416,.374,.325)
 else coils(g,-.185,1.22)
}

function dryingTrays(g,x){
 stand(g,x,2.053,1.808,.665,.717)
 for(let i=-1;i<=1;i++){
  const q=group(g,x+i*.56,.888,2.011)
  q.rotation.x=.531
  cyl(q,straw,0,0,0,.261,.046,.265)
  ring(q,0xbb7943,0,.041,0,.251,.023,true)
  for(let a=-2;a<=2;a++)box(q,cedar,0,.025,.079*a,.466-.028*a*a,.009,.017)
  for(let j=-1;j<=1;j++)fish(q,j*.123,.071,0,0xcc6b33,pi/2,j?.772:1.002)
 }
 for(let a of [-1,1])box(g,beam,x+a*.878,1.025,1.837,.046,.738,.05)
 box(g,wood,x,1.38,1.837,1.825,.04,.053)
 for(let j=-3;j<=3;j++){
  const u=x+j*.215
  box(g,j%2?0x405a39:0x657348,u,1.227,1.853,.16,.244,.067,.018)
  box(g,cream,u,1.233,1.893,.122,.094,.016)
  box(g,cedar,u,1.38,1.883,.082,.088,.024)
 }
 label(g,x,.596,2.399,.883,.171,'天 日 干 し','#fff5d2','#723527')
}
function produce(g,r,x,z,kind){
 // Stamped crates and tied bundles of kelp tucked under the two display tables.
 const q=group(g,x,.006,z,r(-.065,.065))
 for(let s of [-1,1]){
  for(let t of [-1,1])box(q,beam,s*.322,.184,t*.193,.046,.368,.046)
  for(let i=0;i<3;i++){
   box(q,cedar,0,.063+i*.117,s*.224,.711,.102,.037)
   box(q,straw,s*.36,.063+i*.117,0,.028,.102,.487)
  }
 }
 box(q,wood,0,.174,0,.675,.057,.439)
 if(kind){
  for(let j=0;j<6;j++){
   const k=group(q,-.256+.101*j,.292,r(-.022,.022))
   k.rotation.z=r(-.13,.13)
   box(k,j%2?0x526338:0x364936,0,0,0,.095,.227,.318)
   box(k,straw,0,.017,0,.099,.241,.052)
  }
 }else{
  for(let i=-1;i<=1;i++)fish(q,i*.191,.282,0,0xc38352,1.54,.858)
 }
 label(q,0,.182,.245,.322,.106,kind?'昆 布':'青 凪','#ebc78d','#533724')
}

function baskets(g,x,z){
 const q=group(g,x,0,z)
 cyl(q,cedar,0,.144,0,.178,.289,.283)
 for(let i=0;i<5;i++)ring(q,i%2?wood:straw,0,.082+i*.053,0,.213+.02*i,.019,true,14)
 for(let i=-2;i<=2;i++){
  const bundle=group(q,i*.079,.36,.026*i)
  bundle.rotation.z=-i*.186
  for(let j=-1;j<=1;j++)box(bundle,j===1?0x678353:0x3c5b3d,0,j*.041,j*.048,.073,.253,.047)
  box(bundle,cream,0,.033,0,.083,.066,.163)
 }
}

function dryingLine(g,x,z){
 const q=group(g,x,0,z,pi*.5)
 for(let s of [-1,1]){
  box(q,beam,s*.793,.825,0,.063,1.65,.069)
  box(q,wood,s*.793,.044,0,.116,.088,.538)
 }
 for(let j=0;j<2;j++){
  const h=1.592-j*.656
  rod(q,cedar,[-.951,h,0],[.951,h,0],.036)
  for(let k=-3;k<=3;k++){
   const fillet=group(q,k*.204,h-.28,0)
   fillet.rotation.z=Math.sin(k*3.81+j)*.12
   ball(fillet,0xc88249,0,-.017,0,.087,.177,.048,0)
   ball(fillet,0xefba75,0,-.027,.021,.067,.12,.036,0)
   face(fillet,0x8e5739,[[0,.092,0],[-.069,.204,0],[.062,.204,0]])
   rod(fillet,cream,[0,.183,0],[0,.31,0],.009)
  }
 }
}

function catchFlags(p,x=-6.565,z=-5.667,scale=1){
 // A single sea bream streamer above the west garden.
 const g=group(p,x,0,z)
 const offset=3.95*(1-scale)
 cyl(g,wood,0,1.975*scale,0,.039,3.95*scale,.029)
 ball(g,gold,0,3.991-offset,0,.07)
 const f=group(g,.627,3.386-offset,0,scale===1?-.835:-.281)
 f.rotation.z=-.18
 for(const s of [-1,1]){
  const loop=V(-.492,s*.144,0).applyEuler(f.rotation).add(f.position)
  rod(g,cream,[0,3.866-offset,0],loop.toArray(),.012)
 }
 // The open mouth, eye rings and swept tail read from either side.
 const bands=[[-.49,.149,.126],[-.303,.223,.152],[.029,.232,.166],[.309,.162,.104],[.5,.071,.054]]
 const contour=bands.map(([u,h,w])=>Array.from({length:16},(_,i)=>[u,h*Math.cos(tau*i/16),w*Math.sin(tau*i/16)]))
 for(let j=1;j<contour.length;j++)for(let i=0;i<16;i++){
  const k=(i+1)%16
  face(f,i===7||i===8?0xf88457:0xed492e,[contour[j-1][i],contour[j-1][k],contour[j][k],contour[j][i]])
 }
 face(f,0x9c3725,contour[0].slice().reverse())
 face(f,red,contour.at(-1))
 ring(f,cream,-.492,0,0,.144,.021).rotation.y=pi/2
 for(const s of [-1,1]){
  ball(f,cream,-.314,.043,s*.144,.086,.088,.022)
  ball(f,dark,-.314,.043,s*.158,.062,.067,.019)
  ball(f,cream,-.336,.071,s*.177,.016,.019,.006)
  for(let j=0;j<3;j++){
   const x=-.127+j*.152,z=s*[.166,.167,.146][j]
   cable(f,cream,[[x,.084,z*.935],[x-.022,.025,z],[x+.016,-.025,z],[x+.016,-.086,z*.929]],.012,9)
  }
  const tail=[[.427,s*.081,0],[.783,s*.227,-.066],[.701,s*.056,-.031],[.696,0,-.027],[.48,0,0]]
  face(f,red,tail)
  rod(f,0xff8050,tail[0],tail[1],.012,.004,4)
  rod(f,0xee6044,[.494,s*.023,0],tail[2],.012,.006,4)
 }
}

function mooringNet(g){
 const cord=[]
 for(let i=0;i<=14;i++){
  const x=-6.52+i*.452,z=4.131+1.38*Math.sin(pi*i/14)
  cord.push([x,.036,z])
  ball(g,i%3===0?orange:white,x,.043,z,.098,.109,.098)
 }
 cable(g,wood,cord,.021,32)
 for(let j=0;j<2;j++){
  const [x,,z]=cord[j*14]
  const post=j?-.34:-6.28
  cable(g,wood,[[x,.04,z],[post,.975,3.728],[post,1.148,3.295]],.022)
 }
}

function shop(p,r){
 const g=group(p,2.42,0,-6.065)
 // Keep the original stock and planting sequence intact.
 fitShop(g,makeRng(74521))
 for(let s of [-1,1]){
  for(let a of [-1,1])box(g,beam,s*2.979,1.968,a*1.622,.133,3.936,.146)
  box(g,beam,s*.785,1.345,1.712,.126,2.71,.112)
  lantern(g,s*2.742,1.978,2.019,red)
  dryingTrays(g,s*1.782)
  produce(g,r,s*1.395,2.057,s<0)
  produce(g,r,s*2.173,2.081,s>0)
  if(s<0)baskets(g,s*2.967,2.161)
 }
 box(g,0xa5a196,0,.061,1.922,1.589,.122,.48)
 for(let y of [2.68,3.784])box(g,beam,0,y,0,6.191,.114,3.482)
 for(let i=0;i<15;i++){
  const x=(i-7)*.408
  box(g,i%2?0xb85735:0xc56538,x,2.556,2.122,.41,.071,1.007).rotation.x=.316
  box(g,0x783e2e,x,2.35,2.592,.414,.121,.089)
 }
 rod(g,wood,[-.846,2.275,2.155],[.846,2.275,2.155],.032)
 for(let j=-1;j<=1;j++){
  box(g,ocean,j*.493,1.902,2.155,.475,.751,.026)
  box(g,wood,j*.493,2.385,2.155,.048,.232,.045)
  label(g,j*.493,1.954,2.178,.441,.425,['ひ','も','の'][j+1],'#235775','#ffedc3')
  box(g,cream,j*.493,1.597,2.172,.475,.022,.006)
 }
 box(g,beam,0,3.244,1.815,3.456,.961,.238,.049)
 box(g,straw,0,3.244,1.941,3.332,.853,.042)
 label(g,0,3.244,1.968,3.241,.766,'潮 風 干 物 店','#244656','#ffefc2')
 roof(g,3.913,6.544,3.951,1.058,slate)
 // A small rooftop ventilator and a timber trade sign at the alley end.
 box(g,beam,.957,4.956,-.19,1.375,.596,.801)
 for(let j=0;j<3;j++)box(g,cedar,.957,4.887+.124*j,.229,1.282,.047,.056)
 box(g,slate,.957,5.289,-.19,1.652,.137,.967)
 box(g,beam,-3.173,3.313,1.699,.904,.078,.087)
 box(g,cedar,-3.357,2.555,1.698,.497,1.438,.122)
 label(g,-3.357,2.555,1.769,.446,1.343,'干|物|雑|貨','#983f26','#fff2ce')
 return g
}

function hedge(p,r,x,z,rad){
 for(let i=0;i<7;i++){
  const a=i*tau/7,s=rad*r(.48,.806)
  ball(p,leaf[i%4],x+Math.cos(a)*rad*.49,.21+r(.06,.391),z+Math.sin(a)*rad*.49,s,s*.87,s,0).rotation.y=a
 }
 for(let i=0;i<6;i++)ball(p,[0xffb3b5,white,0x9daef8][i%3],x+r(-.32,.32),rad+.293,z+r(-.157,.178),.097,.105,.09,0)
}

function garden(p,r,corner){
 // Continue the rear garden across the old entrance when the bank is off.
 const right=market.exit.east-market.x
 for(const [parent,a,b] of [[corner,-7,right],[p,right,7]]){
  const x=(a+b)/2,w=b-a
  block(parent,0x8f9484,x,.277,-8.758,w,.554,.309,a===-7?'east':'bottom')
  block(parent,0xc4c3ac,x,.584,-8.758,w,.087,.362,a===-7?'east':'bottom')
 }
 const plants=makeRng(7205)
 for(let i=0;i<5;i++)hedge(corner,plants,-5.484+i*.761,-8.14,.418)
 for(let i=0;i<10;i++)hedge(p,r,-1.402+i*.856,-8.208,.428)
 for(let j=0;j<6;j++){
  box(corner,0x91988d,-6.773,.259,-8.331+j*.805,.268,.518,.798)
  if(j!==1 && j!==5)hedge(corner,r,-6.264,-8.324+j*.774,.463)
 }
 for(let j=0;j<4;j++)hedge(p,r,6.359,-7.314+j*.672,.455)
 // A fenced, low kitchen garden and a stone lantern beside the north lane.
 for(let j=0;j<12;j++)cyl(p,cedar,-1.594,.41,-8.43+j*.356,.048,.821)
 for(let y of [.248,.563])rod(p,wood,[-1.594,y,-8.5],[-1.594,y,-4.41],.042)
 hedge(p,r,-1.189,-7.372,.359)
 const lamp=group(corner,-6.23,0,-7.561)
 cyl(lamp,0x91998f,0,.399,0,.21,.798,.132,8)
 box(lamp,slate,0,.807,0,.52,.122,.52)
 box(lamp,cream,0,1.076,0,.325,.422,.325)
 cyl(lamp,slate,0,1.369,0,.511,.223,.153,4).rotation.y=pi/4
 ball(lamp,metal,0,1.574,0,.119)
}

function lampPost(g,x,z){
 cyl(g,ink,x,1.476,z,.067,2.952,.05)
 cyl(g,teal,x,.266,z,.13,.532,.095)
 cable(g,ink,[[x,2.88,z],[x,3.069,z],[x+.333,3.215,z],[x+.591,3.062,z]],.043)
 cyl(g,teal,x+.591,3.013,z,.24,.146,.078)
 ball(g,0xffdf97,x+.591,2.884,z,.122,.133,.122)
}
function banner(g,x,z,c,textColor,msg){
 cyl(g,beam,x,1.422,z,.031,2.844)
 rod(g,wood,[x-.046,2.797,z],[x+.666,2.797,z],.028)
 box(g,ink,x,.075,z,.341,.15,.301)
 label(g,x+.314,1.903,z,.54,1.728,msg,c,textColor)
 for(let j=0;j<4;j++)box(g,cream,x+.029,1.187+j*.481,z,.066,.079,.016)
}
function street(p){
 const bench=group(p,6.06,0,-3.84)
 stand(bench,0,0,1.38,.468,.449)
 for(let a of [-1,1])box(bench,ink,a*.579,.626,-.208,.056,.659,.056)
 for(let j=0;j<2;j++)box(bench,cedar,0,.691+j*.173,-.204,1.407,.143,.069)
 for(let i=0;i<5;i++){
  const x=-5.92+i*2.891,z=market.street.south-.076
  box(p,slate,x,.008,z,.869,.024,.245)
  for(let j=-5;j<=5;j++)box(p,metal,x+j*.076,.026,z,.03,.024,.229)
 }
 lampPost(p,-1.623,-3.788)
 const quayLight=group(p,-6.971,0,-.442)
 quayLight.scale.y=.793
 lampPost(quayLight,0,0)
 banner(p,-6.788,1.937,'#195575','#fff0be','朝|市')
 banner(p,6.268,1.964,'#c7432b','#fff4d2','鮮|魚')
 const anchor=slopePole.x-market.x
 for(const [x,h,spread] of [[anchor,slopePole.height,slopePole.spread],[5.989,5.526,.624]]){
  cyl(p,0x676461,x,(h+.098)/2,-.739,.089,h+.098,.074)
  if(x>0)box(p,ink,x,h-.895,-.739,.083,.08,1.631)
  box(p,ink,x,h-.218,-.739,.083,.08,spread*2+.217)
  for(let j=-1;j<=1;j++)cyl(p,cream,x,h-.097,-.739+j*spread,.053,.197)
  for(let j=0;j<5;j++)cyl(p,j%2?ink:gold,x,.245+j*.167,-.739,.103,.167)
 }
 for(const j of [-1,0,1]){
  const z=-.739+j*.624
  const u=-7.4+.8*j-market.x
  cable(p,dark,[[u,7.03-market.pavement,-1.54],[(u+5.989)/2,5.36,z*.5-.77],[5.989,5.526,z]],.013)
  cable(p,dark,[[5.989,5.526,z],[.34,4.315+.114*j,z],[anchor,slopePole.height,-.739+j*slopePole.spread]],.013)
 }
}

export function buildMarket(verge,railway,westTown){
 const r=makeRng(2837),district=group(scene,market.x,0,0)
 district.name='Aonagi morning market'
 district.attach(verge)
 // The curved west approach replaces the first three paving columns only
 // while both neighbouring layers are present. Preserve every planting draw.
 const corner=group(district),gardenEdge=group(corner,0,market.pavement,0)
 quay(district,r,railway,westTown,corner)
 const town=group(district,0,market.pavement,0)
 garden(town,r,gardenEdge)
 district.userData.shopOrigin=shop(town,r).getWorldPosition(V())
 catchFlags(gardenEdge)
 const pennant=group(town)
 catchFlags(pennant,-5.426,-3.76,.608)
 dryingLine(town,-1.134,-5.98)
 mooringNet(district)
 street(town)
 bake(corner)
 bake(pennant)
 ticks.push(()=>{
  pennant.visible=westTown.visible&&railway.visible
  corner.visible=!pennant.visible
 })
 const stalls=[
  [-5.397,.437,0xd9533c,0xf1875a,'真 鯛','一尾  850円'],
  [-2.734,.641,0x3987ac,0x669399,'鯵','三尾  500円'],
  [0,.329,0x258b80,0xb7c9c7,'朝 市','本日のお勧め'],
  [2.692,.624,0xeab64b,0x7187a0,'鯖','一尾  380円'],
  [5.331,.391,0xef8850,0xe87543,'金 目','一尾  980円']
 ]
 stalls.forEach((args,i)=>stall(town,r,i,...args))
 bake(district)
 return district
}
