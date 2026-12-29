import {T,group,bake,box,block,ground,ball,cyl,rod,face,label,cream,ink,dark,metal,wood,gold,pi,tau,ticks} from './kit.js'
import {makeRng} from './market.js'
import {east,market,vergeColor,ballastColor,railway as line,mountain as m} from './layout.js'

const {track,head,deck}=line
const {portal,skew,opening,spring,rise}=m
const cliff=[0xb8a789,0xa79982,0xc7b699,0x968d80,0x827e73,0xac9b84]
const stone=[0x86918a,0xaab09e,0x9fa593,0x919c92]
const turf=[0x96b959,0xa3bf63,0x94b657,0x8cb352]
const leaves=[0x366f50,0x4d8744,0x68a33e,0x8bb543,0xabca49]
const cedar=0x795039,pale=0xdbcdb3
const sample=(r,p)=>p[Math.floor(r(0,p.length))]
const shore=[[9,2.66],[10.32,2.28],[11.61,2.58],[13.28,3.05],[14.56,3.94],[15.8,5.22],[16.28,6.66],[17.56,9]]

// Each bench has a triangulated grass cap, a turf lip and two bands of rock.
// The footprint can be concave to leave space for the path and the railway.
function bench(g,r,poly,low,top){
 const points=poly.map(([x,z])=>new T.Vector2(x,z))
 for(const tri of T.ShapeUtils.triangulateShape(points,[])){
  const color=sample(r,turf)
  face(g,top===line.hill?0x8aaa52:color,tri.reverse().map(i=>[poly[i][0],top,poly[i][1]]))
 }
 const edge=poly.map(([x,z])=>{
  const fixed=x===east||x===m.east||z===line.north||z===9||z===-9
  const dx=fixed?0:r(-.11,.11),dz=fixed?0:r(-.14,.14)
  return [[x,top,z],[x,top-.112,z],[x+dx,low+(top-low)*r(.28,.64),z+dz],[x,low,z]]
 })
 edge.forEach((a,i)=>{
  const b=edge[(i+1)%edge.length]
  const colors=Array.from({length:4},()=>sample(r,cliff))
  if(a[0][0]===east&&b[0][0]===east)return // port or railway closes the inside edge
  face(g,0x73984b,[a[0],a[1],b[1],b[0]])
  if(low===deck&&a[0][2]===-9&&b[0][2]===-9){
   // Only the cliff above the switchback is exposed at the common boundary.
   face(g,colors[0],[a[1],b[1],[b[0][0],4.451,-9],[a[0][0],4.451,-9]])
   return
  }
  for(let j=1;j<3;j++){
   face(g,colors[2*j-2],[a[j],b[j],a[j+1]])
   face(g,colors[2*j-1],[a[j+1],b[j],b[j+1]])
  }
 })
}

function grove(g,r){
 function tree(x,y,z,s,pine=false){
  const q=group(g,x,y,z)
  q.scale.setScalar(s)
  cyl(q,cedar,0,.99,0,.143,2.03,.071,8)
  if(pine){
   for(let i=0;i<4;i++){
    const level=1.24+i*.515
    cyl(q,leaves[i],0,level,0,1.045-.134*i,1.42,.058,8).rotation.y=i*.61
    cyl(q,leaves[i+1],0,level+.243,0,.719-.093*i,.977,.011,8).rotation.y=i*.61
   }
   return
  }
  for(let i=0;i<11;i++){
   const a=i*2.4,u=Math.cos(a)*Math.sqrt(i)*.269,v=Math.sin(a)*Math.sqrt(i)*.251,h=2.89-i*.117
   if(i>6)rod(q,wood,[0,1,0],[u,h,v],.066,.035)
   const c=Math.floor(r(0,i>6?3:4))
   ball(q,leaves[c],u,h,v,.764,.739,.707,1).rotation.y=a
   ball(q,leaves[c+1],u-.125,h+.461,v+.102,.589,.529,.553,0).rotation.y=a+.64
  }
 }
 function shrub(x,y,z,s,bloom=false){
  const q=group(g,x,y,z)
  q.scale.setScalar(s)
  const tone=sample(r,[0x83b6ee,0xc1a2e8,0x97a0ec,0xf5c2da])
  for(let i=0;i<10;i++){
   const a=i*2.4,u=Math.cos(a)*.111*Math.sqrt(i),v=Math.sin(a)*.097*Math.sqrt(i)
   ball(q,sample(r,leaves),u,.322-i*.014,v,.284,.285,.246,0).rotation.y=a
   if(!bloom||i>6)continue
   const h=.656-i*.029
   ball(q,tone,u,h,v,.153,.145,.15,1)
   for(let j=0;j<4;j++)ball(q,j?0xd6d7ff:cream,u+.092*Math.cos(1.57*j),h+.08,v+.097*Math.sin(1.57*j),.042,.046,.042,0)
  }
 }
 function scatter(x,y,z,n,span){
  for(let j=0;j<n;j++){
   const u=x+r(-span,span),v=z+r(-.36,.36)
   for(const a of [-1,0,1])rod(g,sample(r,leaves),[u,y-.01,v],[u+.081*a,y+r(.071,.179),v+r(-.1,.1)],.027,.002,4)
  }
 }
 return {tree,shrub,scatter}
}

function tunnel(g,r){
 // A skew portal cut through a straight bore. Local u runs across the track.
 const point=(u,y,dx=0)=>[portal+skew*u+dx,y,track+u]
 const arc=(a,dr=0,dx=0)=>point((opening+dr)*Math.cos(a),spring+(rise+dr)*Math.sin(a),dx)
 const cap=7.62,w=2.036
 const voussoirs=[0xc7bea6,0xd9cdb2,0xc3b69a,0xd0c3aa]
 function lining(a,b){
  const back=v=>[19.46,v[1],v[2]]
  const mid=v=>[v[0]+.534,v[1],v[2]]
  face(g,0x444b47,[a,b,mid(b),mid(a)])
  face(g,0x101922,[mid(a),mid(b),back(b),back(a)])
 }
 for(let i=0;i<17;i++){
  const a=i*pi/17,b=(i+1)*pi/17
  const A=arc(a),B=arc(b)
  lining(A,B)
  face(g,0xa09884,[[A[0],cap,A[2]],[B[0],cap,B[2]],B,A])
  face(g,0x65645a,[A,B,arc(b,0,-.14),arc(a,0,-.14)])
  const out=i===8?.293:.216
  face(g,sample(r,voussoirs),[arc(a+.006,0,-.14),arc(b-.006,0,-.14),arc(b-.006,out,-.14),arc(a+.006,out,-.14)])
  face(g,0x928771,[arc(a,out,-.14),arc(b,out,-.14),arc(b,out),arc(a,out)])
 }
 for(const s of [-1,1]){
  const inner=s*opening,outer=s*w
  lining(point(inner,deck),point(inner,spring))
  const panel=[point(inner,deck),point(inner,cap),point(outer,cap),point(outer,deck)]
  face(g,0xb2aa95,s>0?panel.reverse():panel)
  const h=(spring-deck)/7
  for(let j=0;j<7;j++){
   const bottom=deck+h*j,top=bottom+h-.01
   face(g,sample(r,voussoirs),[point(inner,bottom,-.14),point(inner,top,-.14),point(inner+s*.216,top,-.14),point(inner+s*.216,bottom,-.14)])
   face(g,0x655f54,[point(inner,bottom),point(inner,top),point(inner,top,-.14),point(inner,bottom,-.14)])
  }
  // Fill the shoulders from the end of the arch to the cut face.
  face(g,0x8c897b,[point(outer,deck),point(outer,cap),[19.5,cap,track+outer],[19.5,deck,track+outer]])
  const z=track+inner
  face(g,0xa8bb62,[point(inner,cap),point(outer,cap),[19.5,cap,track+outer],[19.5,cap,z]])
 }
 // The stone lintel and name plate sit on the same diagonal as the arch.
 const trim=group(g,portal,0,track,-Math.atan2(1,skew))
 box(trim,0x827c6c,0,cap-.097,.025,w*2*Math.hypot(1,skew)+.17,.215,.213)
 box(trim,pale,0,cap+.013,.057,w*2*Math.hypot(1,skew)+.257,.132,.319,.026)
 box(trim,0x615440,0,7.292,.051,1.907,.422,.103,.019)
 label(trim,0,7.292,.108,1.799,.344,'青 凪 隧 道','#214449','#f7dd9b')
 face(g,0x8daf51,[point(-opening,cap),point(opening,cap),[19.5,cap,track+opening],[19.5,cap,track-opening]])
 box(g,0x101922,19.46,5.395,track,.052,4.445,4.071)
 // The far cut face must read as rock even when orbiting behind the bore.
 box(g,0x928979,19.493,5.418,track,.014,4.41,4.075)
 box(g,0x83a64d,19.49,7.565,track,.03,.125,4.078)
 face(g,0x242b29,[point(-opening,deck+.023),point(opening,deck+.023),[19.46,deck+.023,track+opening],[19.46,deck+.023,track-opening]])
 // Sleeper centres and running surfaces continue the original gauge at x=9.5.
 for(const [a,b,c] of [[east,11.97,ballastColor],[11.97,12.526,0x504f49],[12.526,13.28,0x282c2d],[13.28,19.43,0x101922]]){
  block(g,c,(a+b)/2,deck+.07,track,b-a,.14,2.32,'west bottom')
 }
 const gravel=makeRng(7629)
 for(let i=0;i<96;i++){
  const s=gravel(.03,.087)
  ball(g,sample(gravel,[0x736e66,0xc4bfa9,0x686e6e,0xb6a892]),gravel(9.08,11.89),deck+.14,track+gravel(-1.09,1.09),s,.04,s*.77,0)
 }
 for(let i=0;i<27;i++){
  const x=9.23+i*.391
  box(g,x>13.25?0x11171c:x>12.35?0x312b25:wood,x,deck+.197,track,.203,.115,1.734)
  for(const s of [-1,1])box(g,x>12.5?0x192123:metal,x,deck+.268,track+s*.525,.165,.041,.264)
 }
 for(const s of [-1,1]){
  const z=track+s*.525
  const cut=portal+skew*(z-track)
  for(const [a,b,c] of [[9.5,cut,0xb3b8b1],[cut,cut+.45,0x676f70],[cut+.45,cut+1.02,0x3b4b50],[cut+1.02,19.43,0x172328]]){
   block(g,a===9.5?0x865a47:0x211d19,(a+b)/2,head-.074,z,b-a,.116,.077,'west')
   block(g,c,(a+b)/2,head-.02,z,b-a,.04,.108,'west')
  }
 }
 rod(g,ink,[9.5,line.wire,track],[11.47,m.wire,track],.017)
 rod(g,ink,[11.47,m.wire,track],[19.45,m.wire,track],.017)
 rod(g,dark,[8.68,line.wire+.88,track],[10.61,7.096,track],.014)
 rod(g,dark,[10.61,7.096,track],[portal,7.065,track],.014)
 rod(g,ink,[portal,7.07,track],[portal,6.6,track],.032)
}

function ridge(g,r){
 const {tree,shrub,scatter}=grove(g,r)
 block(g,0x697870,14.25,(deck-2.16)/2,-14,10.5,deck+2.16,10,'top south')
 ground(g,vergeColor,east,m.east,line.north,-9,deck)
 face(g,0x697870,[[9,deck,-9],[9.12,deck,-9],[9.12,2.205,-9],[9,2.205,-9]])
 face(g,0x697870,[[9,2.205,-9],[9.024,2.205,-9],[9.024,.95,-9],[9,.95,-9]])
 tunnel(g,r)
 bench(g,r,[[9,-19],[19.5,-19],[19.5,-15.46],[10.32,-15.46],[9,-15.46]],deck,line.hill)
 bench(g,r,[[10.27,-19],[19.5,-19],[19.5,-15.49],[10.32,-15.49],[10.15,-16.26],[9.61,-17.59]],line.hill,6.94)
 bench(g,r,[[13.05,-11.47],[19.5,-11.47],[19.5,-9],[14.07,-9],[13.24,-9.84]],deck,6.27)
 for(let i=0;i<18;i++){
  const s=i%2?1:-1,x=portal+skew*s*2.12+r(.11,1.61),z=track+s*r(2.28,2.997)
  ball(g,sample(r,cliff),x,r(3.6,5.56),z,r(.43,.82),r(.72,1.366),.614,0)
 }
 for(const [x,z,s] of [[10.784,-18.04,.784],[12.327,-18.06,.964],[13.94,-17.588,1.132],[15.717,-17.923,1.207],[17.064,-17.252,1.04],[18.416,-17.88,.879]])tree(x,6.94,z,s)
 for(const [x,z,s] of [[13.18,-14.814,.685],[14.723,-14.075,.894],[16.54,-14.436,1.067],[18.31,-13.794,.886],[17.44,-12.321,.85]])tree(x,7.62,z,s)
 tree(15.88,7.62,-12.544,.995,true)
 tree(18.54,6.27,-10.572,.94,true)
 tree(17.24,6.27,-10.036,.646)
 for(let j=0;j<10;j++)shrub(10.71+j*.873,6.94,r(-16.46,-15.94),r(.621,.966),j%4===0)
 for(let j=0;j<6;j++)shrub(14.22+j*.846,6.27,r(-10.44,-9.77),r(.64,.955),j%3===0)
 shrub(9.66,4.76,-15.952,.88,true)
 for(const [x,z] of [[9.723,-11.61],[11.91,-11.731],[10.763,-10.157]])shrub(x,deck,z,.6,true)
 scatter(10.83,deck,-10.93,21,1.62)
 scatter(15.56,6.27,-10.16,20,1.58)
 scatter(13.453,7.62,-13.81,19,.696)
 for(const [x,z,y] of [[13.124,-11.114,3.82],[13.276,-10.889,4.988],[13.755,-10.052,3.959],[13.961,-10.32,5.288],[13.61,-9.608,3.66]]){
  ball(g,sample(r,cliff),x,y,z,.772,.941,.616,0)
 }
 shrub(12.506,deck,-10.452,.842,true)
 shrub(13.317,deck,-9.622,.744,false)
 // Weathered shoulders around the concrete cut, clear of the swept train profile.
 for(let j=0;j<12;j++){
  const x=13.832+j*.455
  ball(g,sample(r,cliff),x,r(6.493,6.867),-11.295,r(.453,.754),r(.586,.973),.499,0)
  shrub(x,7.62,-11.911,r(.45,.799),j%4===2)
 }
 for(const [x,z,s] of [[11.674,-14.804,.637],[12.234,-14.178,.57],[13.356,-13.075,.788],[13.875,-12.45,.633]])
  shrub(x,7.62,z,s,false)
 for(let i=0;i<6;i++){
  ball(g,sample(r,cliff),9.42+i*.224,r(3.81,4.23),-15.549,.487,r(.774,1.248),.511,0)
 }
}

function wall(p,x,z,length,low,high){
 const n=Math.ceil(length/.604),width=length/n,rows=Math.ceil((high-low)/.317)
 const h=(high-low-.086)/rows
 box(p,0x6a786e,x,(high+low-.106)/2,z-.064,length-.04,high-low-.106,.124)
 for(let j=0;j<rows;j++)for(let i=0;i<n+j%2;i++){
  const a=Math.max(0,i-j%2*.5),b=Math.min(n,i+1-j%2*.5)
  box(p,stone[(i+3*j)%4],x+((a+b)-n)*width/2,low+(j+.5)*h,z,width*(b-a)-.015,h-.015,.061,.013)
 }
 box(p,0xc3c1ad,x,high-.033,z,length,.106,.174,.014)
}

function guard(g,a,b,steps){
 const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z
 for(let j=0;j<=steps;j++){
  const t=j/steps,u=x+t*dx,v=y+t*dy,w=z+t*dz
  box(g,cedar,u,v+.309,w,.082,.699,.082)
  box(g,0xe2bc82,u,v+.661,w,.105,.043,.105)
 }
 for(const h of [.305,.592])rod(g,wood,[x,y+h,z],[b[0],b[1]+h,b[2]],.036,.036,6)
}

// All coordinates are measured at the finished walking surface.
function flight(g,x,z,y,next,length,angle){
 const q=group(g,x,0,z,angle),n=7,d=length/n,rise=(next-y)/n
 for(let i=0;i<n;i++){
  const h=y+rise*(i+1),v=-(i+.5)*d
  block(q,stone[i%4],0,(h+.83)/2,v,1.44,h-.998,d,'north')
  box(q,i%3?pale:0xcec7b4,0,h-.052,v,1.483,.104,d-.004,.01)
 }
 for(const s of [-1,1])guard(q,[s*.684,y+rise,-d/2],[s*.684,next,-length+d/2],2)
}
function landing(g,x,z,y,w=1.48,d=1.5){
 box(g,0x8b9082,x,(y+.815)/2,z,w,y-1.009,d)
 box(g,0xd7cdb6,x,y-.053,z,w,.106,d,.008)
}

function lamp(g,x,y,z){
 const q=group(g,x,y,z)
 cyl(q,metal,0,.188,0,.115,.376,.092,8)
 cyl(q,ink,0,1.117,0,.046,2.204,.032,8)
 cyl(q,ink,0,2.182,0,.178,.099,.12,6)
 cyl(q,0xffdc91,0,2.373,0,.125,.341,.174,6)
 for(let i=0;i<4;i++){
  const s=Math.cos(i*pi/2),c=Math.sin(i*pi/2)
  rod(q,ink,[.124*s,2.218,.124*c],[.174*s,2.535,.174*c],.016)
 }
 cyl(q,ink,0,2.607,0,.257,.173,.05,6)
 ball(q,gold,0,2.739,0,.054,.079,.054,0)
}
function sign(g,x,y,z,msg){
 box(g,wood,x,y+.63,z,.088,1.27,.089)
 box(g,cedar,x,y+1.099,z,1.036,.351,.094,.019)
 label(g,x,y+1.102,z+.052,.981,.289,msg,'#765039','#fff2c5')
}
function path(g){
 const start=group(g,9.566,1.033,.023)
 start.rotation.z=Math.atan2(.166,1.044)
 box(start,0xb8b29f,0,-.082,0,1.104,.159,1.5)
 for(let j=0;j<4;j++)box(start,pale,(j-1.5)*.261,0,0,.249,.02,1.471)
 landing(g,10.82,.03,1.116)
 flight(g,10.82,-.72,1.116,2.22,1.93,0)
 landing(g,10.82,-3.4,2.22)
 guard(g,[10.15,2.22,-2.784],[10.15,2.22,-4.064],2)
 guard(g,[10.32,2.22,-4.076],[11.426,2.22,-4.076],1)
 flight(g,11.56,-3.4,2.22,3.34,2.16,-pi/2)
 landing(g,14.46,-3.4,3.34)
 wall(g,14.46,-2.644,1.462,1.61,3.34)
 guard(g,[13.824,3.34,-2.728],[15.134,3.34,-2.728],2)
 guard(g,[15.136,3.34,-2.935],[15.136,3.34,-4.034],1)
 flight(g,14.46,-4.15,3.34,4.48,2.03,0)
 landing(g,14.46,-6.93,4.48)
 guard(g,[15.134,4.48,-6.291],[15.134,4.48,-7.591],2)
 guard(g,[14.996,4.48,-7.603],[13.843,4.48,-7.603],1)
 flight(g,13.72,-6.93,4.48,5.6,2.16,pi/2)
 // Timber lookout with a stone bench, open towards the upper flight.
 landing(g,10.555,-7.263,5.49,2.01,2.803)
 for(let j=0;j<16;j++)box(g,j%3?0xc8925d:0xb47e4f,10.518,5.544,-8.597+j*.178,2.084,.112,.17)
 wall(g,10.523,-5.838,2.083,2.356,5.514)
 guard(g,[9.556,5.6,-5.947],[9.556,5.6,-8.59],3)
 guard(g,[9.734,5.6,-8.59],[11.466,5.6,-8.59],2)
 guard(g,[9.731,5.6,-5.946],[11.466,5.6,-5.946],2)
 for(const x of [9.977,10.809])box(g,stone[2],x,5.761,-8.136,.156,.322,.342)
 box(g,0xd5c8ab,10.397,5.994,-8.136,1.35,.156,.464,.04)
 sign(g,10.268,.95,1.162,'登 山 道 ↗')
 sign(g,15.635,3.288,-4.372,'← 見 晴 台')
 lamp(g,9.585,.95,-1.35)
 lamp(g,16.926,3.288,-2.716)
 lamp(g,11.28,5.6,-6.14)
}

function foothills(g,r){
 const {tree,shrub,scatter}=grove(g,r)
 bench(g,r,[...shore,[19.5,9],[19.5,-9],[9,-9]],-2.16,.95)
 // The nested switchbacks stay clear of the outer rim of each stone bench.
 bench(g,r,[[9.024,-9],[19.5,-9],[19.5,-2.248],[16.41,-2.14],[15.197,-2.628],[13.624,-2.864],[11.735,-2.867],[11.713,-4.173],[9.024,-4.161]],.95,2.205)
 bench(g,r,[[9.12,-9],[19.5,-9],[19.5,-2.58],[17.09,-2.109],[15.204,-2.589],[15.205,-6.222],[13.693,-6.212],[13.678,-4.167],[10.524,-4.176],[9.115,-5.19]],2.205,3.288)
 bench(g,r,[[9.237,-9],[19.5,-9],[19.5,-4.59],[17.64,-4.698],[16.19,-5.127],[15.241,-6.212],[15.238,-7.703],[13.708,-7.716],[13.702,-6.164],[11.597,-6.126],[11.576,-5.399],[9.242,-5.372]],3.288,4.451)
 bench(g,r,[[11.559,-8.966],[19.5,-8.966],[19.5,-5.506],[18.34,-5.272],[16.58,-6.214],[15.542,-7.851],[12.651,-7.936],[11.596,-7.727]],4.451,5.886)
 bench(g,r,[[11.642,-2.49],[15.234,-2.494],[17.26,-2.095],[19.5,-2.21],[19.5,5.714],[18.23,5.457],[17.39,3.924],[16.988,2.76],[15.71,1.537],[13.629,.817],[12.101,.257]],.95,1.84)
 bench(g,r,[[13.11,-2.479],[15.23,-2.488],[17.32,-2.058],[19.5,-2.475],[19.5,2.902],[18.373,2.553],[17.154,1.024],[15.24,.383],[13.822,-.527]],1.84,2.529)
 wall(g,11.994,-4.164,2.89,2.22,3.303)
 wall(g,12.512,-6.157,2.151,3.29,4.447)
 wall(g,16.644,-2.258,2.76,2.518,3.284)
 for(const [x,z,h,s] of [[9.573,-4.723,2.205,.571],[12.451,-5.361,3.288,.738],[17.391,-3.876,3.288,.694],[18.336,-3.239,3.288,.983],[18.638,-.429,2.529,.849],[16.942,-.662,2.529,.73],[18.752,4.02,1.84,.826],[18.58,7.207,.95,.665],[14.332,.342,1.84,.498],[17.227,-7.71,5.886,.818],[18.532,-6.959,5.886,.943],[14.593,-8.365,5.886,.644]])tree(x,h,z,s)
 tree(16.19,5.886,-8.381,.945,true)
 for(const [x,z,h] of [[9.618,1.934,.95],[11.82,1.27,.95],[11.474,1.533,.95],[12.21,1.823,.95],[12.62,-1.04,1.84],[13.203,-1.604,1.84],[13.573,2.103,.95],[14.36,2.566,.95],[16.485,4.332,.95],[18.25,6.078,.95],[18.491,8.342,.95],[9.522,-2.911,.95],[9.596,-3.598,.95],[11.593,-4.725,3.288],[13.177,-4.928,3.288],[16.175,-3.376,3.288],[16.321,-5.817,4.451],[12.495,-8.445,5.886],[13.33,-8.432,5.886],[16.144,-1.455,2.529],[17.76,1.03,2.529],[18.665,2.02,2.529],[17.764,3.075,1.84],[17.927,4.227,1.84]])shrub(x,h,z,r(.636,.932),r()>.26)
// Small patches of turf spilling down the exposed shoulders.
 for(const [x,y,z,w,h] of [[13.208,1.852,.57,.704,.368],[15.89,1.853,1.796,.578,.352],[17.14,2.544,1.19,.731,.428],[17.98,4.465,-4.539,.96,.5],[16.97,5.901,-5.982,.895,.413]]){
  const top=i=>[x+w*(i/2.5-1),y,z-.878]
  const tips=Array.from({length:6},(_,i)=>[top(i)[0],y-h*r(.64,1.09),z+r(.015,.256)])
  const toe=i=>[tips[i][0],y-1.25,tips[i][2]-.085]
  for(let j=0;j<5;j++){
   face(g,sample(r,turf),[top(j),tips[j],tips[j+1],top(j+1)])
   face(g,sample(r,cliff),[tips[j],toe(j),toe(j+1),tips[j+1]])
  }
  for(const i of [0,5])face(g,sample(r,cliff),[top(i),tips[i],toe(i),[top(i)[0],y-1.25,z-.878]])
 }
 scatter(14.995,2.529,-.97,27,1.01)
 scatter(15.571,3.288,-4.812,10,.249)
 scatter(13.821,5.886,-8.395,19,1.39)
 scatter(12.06,.95,1.316,18,.834)
 // Break up the outer edges with loose rock and patches of low scrub.
 for(const [a,b,c,d,y,s] of [
  [12.098,.274,14.708,1.24,1.167,.48],[14.82,1.25,17.379,2.917,1.262,.493],
  [17.776,4.1,18.565,5.379,1.129,.473],[13.67,-.902,16.81,.778,2.033,.404],
  [11.725,-8.158,15.527,-8.179,4.872,.546],[16.505,-6.3,18.817,-5.14,4.973,.686],
  [9.32,-5.376,10.213,-5.236,3.547,.669],[16.24,-5.166,18.818,-4.6,3.61,.481]
 ]){
  const count=Math.ceil(Math.hypot(c-a,d-b)/.448)
  for(let j=0;j<count;j++){
   const f=j/count
   ball(g,sample(r,cliff),a+(c-a)*f,y,b+(d-b)*f,r(.8,1.38)*s,s*r(1.017,1.477),s*r(.722,1.049),0).rotation.y=r(0,pi)
  }
 }
 for(const [x,z,y] of [[10.16,1.916,.95],[12.882,1.843,.95],[14.946,3.447,.95],[15.28,3.781,.95],[17.706,5.257,.95],[18.638,6.524,.95],[17.958,7.665,.95],[13.244,-2.02,1.84],[15.71,-.594,2.529],[16.244,-.259,2.529],[17.945,-.691,2.529],[17.612,-2.886,3.288],[16.051,-3.982,3.288],[17.907,-6.322,5.886],[16.813,-7.338,5.886],[11.876,-8.349,5.886]]){
  shrub(x,y,z,r(.502,.873))
 }
 path(g)
}

function breakers(g,r){
 for(let i=1;i<shore.length;i++){
  const [x,z]=shore[i-1],[u,v]=shore[i]
  for(let j=0;j<5;j++){
   const f=(j+.33)/5,s=r(.283,.677),a=x+(u-x)*f,b=z+(v-z)*f
   ball(g,sample(r,cliff),a-.089,r(-.24,.162),b+.035,s,r(.622,.937),s*.867,0).rotation.y=r(0,tau)
   if(j%2===0)ball(g,sample(r,stone),a-r(.427,.709),-.145,Math.min(8.73,b+r(.25,.872)),.324,.381,.373,0)
  }
 }
 for(let i=0;i<12;i++){
  const q=group(g,9.445+i*.214,r(-.19,.193),r(3.178,4.117),r(0,tau))
  q.rotation.z=r(-1.05,1.05)
  const c=sample(r,[0x909f9f,0xaab8ae,0x869999])
  for(let j=0;j<4;j++)rod(q,c,[0,0,0],j===3?[0,.656,0]:[.636*Math.cos(j*tau/3),-.224,.636*Math.sin(j*tau/3)],.211,.132,7)
 }
 for(let j=0;j<37;j++){
  const x=r(12.36,15.35),z=3.686+(x-12.36)*.647+r(-.25,.7)
  const size=r(.055,.325)
  ball(g,sample(r,cliff),x,-.069,z,size,size*.813,size*.849,0)
 }
}

// Underwater detail has two parents logically: the eastern district and the
// existing cutaway toggle. Keep swimmers out of the static bake.
export function rockPool(section,district){
 const r=makeRng(16345),pool=group(section),bottom=group(pool)
 block(bottom,0x447d7b,13.28,-2.085,5.64,8.56,.174,6.72,'west east north')
 for(let i=0;i<156;i++){
  const x=r(9.1,17.55),z=r(3.356,8.862),s=r(.077,.322)
  ball(bottom,sample(r,[0x607a76,0x91a18c,0x35696a,0xb3ad88]),x,-1.95,z,s,s*r(.67,1.46),s*.631,0)
  if(i%11===0)for(let j=-2;j<=2;j++)ball(bottom,0x44866b,x+j*.067,-1.788,z,.063,r(.238,.522),.041,0).rotation.z=-j*.178
 }
 bake(bottom)
 for(let i=0;i<11;i++){
  const q=group(pool),c=sample(r,[0xfbbb52,0xbbefe4,0x3d7f9e]),y=r(-1.411,-.444),z=r(6.784,8.773)
  ball(q,c,0,0,0,.196,.074,.051)
  face(q,c,[[-.139,0,0],[-.312,.102,0],[-.312,-.095,0]])
  ball(q,dark,.122,.012,.04,.018)
  bake(q)
  ticks.push(t=>{
   const a=t*.448+i*1.951
   q.position.set(12.019+2.779*Math.sin(a),y+.12*Math.sin(3*a),z)
   q.rotation.y=Math.cos(a)>0?.056:pi-.056
  })
 }
 ticks.push(()=>pool.visible=district.visible)
}

export function buildMountain(railway,district){
 const r=makeRng(783210)
 const coast=group(district),north=group(district)
 foothills(coast,r)
 breakers(coast,r)
 ridge(north,r)
 bake(coast)
 bake(north)
 ticks.push(()=>north.visible=railway.visible)
 return district
}
