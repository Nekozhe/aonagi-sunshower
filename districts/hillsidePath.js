import {T,group,face,ground,box,ball,cyl,rod,ring,cable,bake,pi,tau} from '../kit.js'
import {market,railway,town,west,vergeColor} from '../layout.js'
import {hydrangea} from './hydrangea.js'
import {makeRng} from '../market.js'

// Artist's plan coordinates: [world X, distance inland (-Z), elevation].
// The railway notch and the quay are the only fixed boundaries.
export const cutL=-25.997,cutR=-23.32
const street=market.pavement,deck=railway.deck,board=railway.head-.02
const last=town.crossing
const world=([x,d,y])=>[x,y,-d]
const base=([x,d])=>[x,d,street]
const mix=T.MathUtils.lerp
const between=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
const paint=(p,c,pts)=>face(p,c,pts.map(world))

// Hand-set contour lines, running from the stone parapet to the hollow
// below the railway. The level changes across the hill as well as up it.
// Changing the dirt footprint does not change any of these elevations.
const hill=[
 [[-21.09,3.50,.95],[-20.78,3.5,.95],[-19.73,3.50,.95],[-18.51,3.50,.95],[-17.75,3.50,.95]],
 [[-21.24,4.07,1.20],[-20.85,4.23,1.16],[-19.88,4.28,1.12],[-18.72,4.31,1.05],[-17.75,4.36,1.04]],
 [[-21.77,4.38,1.46],[-21.23,4.89,1.41],[-20.32,5.18,1.31],[-19.01,5.37,1.15],[-17.75,5.28,1.12]],
 [[-22.53,4.48,1.72],[-21.94,5.16,1.68],[-21.12,5.84,1.56],[-19.29,6.26,1.22],[-17.75,6.21,1.13]],
 [[-23.35,4.62,1.99],[-22.94,5.35,1.97],[-21.98,6.11,1.83],[-20.13,6.98,1.46],[-17.75,7.15,1.16]],
 [[-24.02,4.84,2.17],[-23.71,5.53,2.18],[-22.88,6.49,2.10],[-21.15,7.44,1.76],[-17.75,8.01,1.17]],
 [[-24.48,5.26,2.33],[-24.04,5.96,2.36],[-23.51,6.89,2.32],[-21.96,7.98,2.03],[-17.762,9.0,1.19]],
 [[-24.67,5.86,2.48],[-24.27,6.48,2.49],[-23.81,7.28,2.46],[-22.52,8.36,2.30],[-20.44,9.0,1.42]],
 [[-24.83,6.63,2.62],[-24.56,7.02,2.62],[-24.02,7.82,2.62],[-22.96,8.69,2.52],[-21.85,9.0,1.76]],
 [[-25.04,7.38,2.78],[-24.91,7.78,2.77],[-24.29,8.40,2.76],[-23.33,8.93,2.75],[-22.81,9.0,2.24]],
 [[-25.52,8.32,2.92],[-25.17,8.57,2.91],[-24.48,8.91,2.90],[-23.66,9.04,2.87],[cutR,9.0,2.84]],
 [[cutL,9.16,deck],[-25.58,9.16,3.02],[-24.61,9.16,2.98],[-23.67,9.16,2.96],[cutR,9.16,deck]],
 [[cutL,9.91,deck],[-25.69,9.91,3.18],[-24.80,9.91,3.20],[-23.80,9.91,3.16],[cutR,9.91,deck]],
 [[cutL,10.86,deck],[-25.85,10.86,3.411],[-24.91,10.86,3.436],[-23.97,10.86,3.395],[cutR,10.86,deck]],
 [[cutL,11.92,deck],[last-.91,11.92,board],[last,11.92,board],[last+.91,11.92,board],[cutR,11.92,deck]]
]

// [depth, western edge, eastern edge]. The road opens onto a level fan,
// cuts across the raised bench and then straightens before the tracks.
const path=[
 [3.5,-20.72,-18.02],[3.81,-20.8,-18.09],[4.16,-20.89,-18.15],
 [4.58,-21.22,-18.28],[4.94,-21.86,-18.56],[5.26,-22.61,-18.86],
 [5.52,-23.14,-19.24],[5.86,-23.66,-19.78],[6.17,-23.89,-20.32],
 [6.53,-24.09,-20.95],[6.91,-24.25,-21.53],[7.4,-24.57,-22.15],
 [7.94,-24.78,-22.58],[8.47,-25.10,-23.02],[9.16,-25.48,-23.68],
 [9.87,-25.66,-23.87],[10.60,-25.76,-23.96],[11.19,-25.83,-24.08],
 [11.92,last-.91,last+.91]
]

// When the market retracts, the route fits entirely on the west quay.
const localHill=[
 [[-25.36,3.5,street],[-24.25,3.5,street],[-23.02,3.5,street]],
 [[-25.36,5.42,1.53],[-24.15,5.42,1.51],[-23.03,5.42,1.48]],
 [[-25.39,6.98,2.08],[-24.32,6.98,2.12],[-23.06,6.98,2.06]],
 [[-25.71,8.02,2.53],[-24.58,8.02,2.56],[-23.24,8.02,2.44]],
 [[cutL,9.16,deck],[-24.68,9.16,2.98],[cutR,9.16,deck]],
 [[cutL,10.42,deck],[-24.87,10.42,3.316],[cutR,10.42,deck]],
 ].map(([l,m,h])=>[l,between(l,m,.23),m,between(m,h,.71),h])
localHill.push(hill.at(-1))
const localPath=[[3.5,-25.2,-23.21],[5.42,-25.12,-23.27],[6.98,-25.21,-23.39],
 [8.02,-25.47,-23.65],...path.slice(-5)]

// Clip in plan, carrying the exact height of the parent triangle through
// each split. Soil and grass partition the same surface without decals.
function clip(poly,dist){
 const out=[]
 if(!poly.length)return out
 let a=poly.at(-1),da=dist(a)
 for(const b of poly){
  const db=dist(b)
  if((da<0)!==(db<0))out.push(between(a,b,da/(da-db)))
  if(db>=0)out.push(b)
  a=b;da=db
 }
 return out
}
function patch(p,c,poly){
 if(poly.length<3)return
 const area=poly.reduce((sum,a,i)=>i>1?sum+cross(poly[0],poly[i-1],a):sum,0)
 if(Math.abs(area)>1e-8)paint(p,c,area>0?poly:poly.slice().reverse())
}
function shape(p,rows,edges){
 const facets=[]
 function facet(a,b,c){
  if(cross(a,b,c)<=0)throw Error('Folded hill at '+a)
  facets.push([a,b,c])
  for(let i=1;i<edges.length;i++){
   const [d,l,h]=edges[i-1],[end,u,v]=edges[i]
   if(Math.min(a[1],b[1],c[1])>=end||Math.max(a[1],b[1],c[1])<=d)continue
   const band=clip(clip([a,b,c],q=>q[1]-d),q=>end-q[1])
   const left=([x,z])=>x-mix(l,u,(z-d)/(end-d)),right=([x,z])=>mix(h,v,(z-d)/(end-d))-x
   patch(p,vergeColor,clip(band,q=>-left(q)))
   patch(p,vergeColor,clip(band,q=>-right(q)))
   patch(p,0xbaa48a,clip(clip(band,left),right))
  }
 }
 for(let j=1;j<rows.length;j++)for(let i=1;i<rows[j].length;i++){
  const a=rows[j-1][i-1],b=rows[j-1][i],c=rows[j][i],d=rows[j][i-1]
  if(cross(a,b,c)>0&&cross(a,c,d)>0){facet(a,b,c);facet(a,c,d)}
  else{facet(a,b,d);facet(b,c,d)}
 }
 return facets
}

function apron(p,rows,joined){
 const end=joined?market.exit.east:west
 ground(p,0xd8d0bd,-26,end,-3.5,-2.6,street)
 for(const side of [0,-1]){
  const x=side===0?-26:end
  for(let i=1;i<rows.length;i++){
   const a=rows[i-1].at(side),b=rows[i].at(side)
   if(a[1]>=9.16)break
   paint(p,side===0?0x838873:0x828572,[a,b,base(b),base(a)])
   if(side===0||!joined){
    const far=q=>[x,q[1],street]
    patch(p,side===0?0x9cb363:0xc1baa4,clip([base(a),base(b),far(b),far(a)],q=>9-q[1]))
   }
  }
 }
}

// Split granite with a broad, slightly pitched cap and a broken bevel.
// Consecutive courses have different bed joints, sizes and bonds.
function granite(p,r,x,d,y,w,h,depth,heading,tint){
 const g=group(p,x,y,-d,heading+r(-.064,.064))
 g.rotation.x=r(-.113,.11)
 g.rotation.z=r(-.076,.076)
 const shade=tint??[0xacb1a4,0x9fa99e,0xb3b39f,0x9ca29a,0xbabbaa,0x8d968e][Math.floor(r(0,6))]
 const plan=[[-.48,-.29],[-.22,-.49],[.32,-.47],[.49,-.23],[.49,.28],[.27,.48],[-.30,.49],[-.49,.27]]
 const bands=[[-.51,.75],[-.28,1],[.23,1],[.51,r(.64,.82)]].map(([v,k])=>
  plan.map(([a,b])=>[(a*k+r(-.066,.066))*w,(v+r(-.068,.068))*h,(b*k+r(-.067,.067))*depth]))
 for(let j=1;j<bands.length;j++)for(let i=0;i<8;i++){
  const k=(i+1)%8
  face(g,shade,[bands[j-1][i],bands[j][i],bands[j][k],bands[j-1][k]])
 }
 face(g,shade,bands[0])
 face(g,shade,bands[3].reverse())
}

function retainingWall(p){
 const r=makeRng(35411),wall=group(p)
 // Seaward face. Each stone is seated in actual world coordinates.
 for(const q of [
  [-21.36,4.06,1.084,.52,.34,.42,-.71],[-21.79,4.21,1.10,.54,.36,.45,-.23],
  [-22.41,4.30,1.132,.78,.406,.522,-.14],[-23.12,4.43,1.119,.699,.388,.482,-.212],
  [-23.88,4.60,1.165,.922,.506,.607,-.32],[-24.44,4.97,1.208,.632,.555,.618,-.84],
  [-21.94,4.292,1.412,.614,.273,.41,-.25],[-22.57,4.382,1.504,.671,.396,.434,-.133],
  [-23.356,4.55,1.516,.899,.452,.483,-.139],[-24.054,4.78,1.627,.635,.472,.487,-.49],
  [-24.485,5.193,1.693,.65,.471,.517,-.985],
  [-22.849,4.49,1.804,.483,.248,.372,-.23],[-23.399,4.597,1.905,.648,.361,.41,-.23],
  [-23.981,4.816,2.023,.682,.39,.427,-.354],[-24.419,5.117,2.135,.542,.418,.456,-.735],
  // Long return beside the post office.
  [-24.721,5.588,1.184,.762,.54,.512,-1.25],[-24.876,6.321,1.182,.784,.559,.512,-1.39],
  [-24.739,5.829,1.67,.768,.531,.426,-1.38],[-24.903,6.51,1.62,.698,.454,.45,-1.36],
  [-24.631,5.608,2.087,.596,.426,.437,-1.16],[-24.778,6.223,2.086,.719,.521,.422,-1.425],
  [-24.602,5.681,2.413,.558,.314,.359,-1.286],[-24.75,6.246,2.464,.607,.351,.361,-1.33]
 ])granite(wall,r,...q)
 // Return courses climb into the existing abutment.
 for(let j=0;j<6;j++){
  const count=j%2?4:5
  for(let i=0;i<count;i++){
   const d=mix(j%2?6.76:6.632,9.045,(i+.5)/count)
   const a=hill.findIndex(line=>line[0][1]>=d)
   const m=hill[a-1][0],n=hill[a][0]
   const [x,,y]=between(m,n,(d-m[1])/(n[1]-m[1]))
   const dy=(y+.073-street)/6
   granite(wall,r,x-.106+.024*j,d,street+(j+.5)*dy,2.657/count,dy+.074,.392,-1.19)
  }
 }
 // Boulders half sunk in the grass, including the large rounded corner stone.
 for(const [x,d,y,a,b,c,k] of [[-24.219,4.44,1.116,.412,.399,.348,.32],[-23.845,4.218,1.087,.292,.315,.285,.51],
  [-24.658,4.997,1.089,.286,.31,.347,.8],[-23.41,4.20,1.012,.31,.19,.28,.33],[-21.812,3.978,1.032,.257,.182,.195,.43]]){
  ball(wall,0xa4a997,x,y,-d,a,b,c,0).rotation.set(.12,k,.16)
 }
 bake(wall)
}

// Walkable surface sampler. Each planted root, timber post and stone
// follows the actual triangle below it, including the bend's crossfall.
function height(facets,x,d){
 const q=[x,d]
 for(const [a,b,c] of facets){
  const A=cross(b,c,q),B=cross(c,a,q),C=cross(a,b,q)
  if(Math.min(A,B,C)>=-1e-7)return (a[2]*A+b[2]*B+c[2]*C)/(A+B+C)
 }
 return street
}

function railLine(p,facets,stations,baseHeight=.73){
 let previous
 for(const [i,[x,d]] of stations.entries()){
  const y=height(facets,x,d),h=baseHeight+[.033,-.02,.016,0][i%4]
  cyl(p,0x825136,x,y+h*.5-.072,-d,.081,h+.144,.072,9)
  cyl(p,0xd4a06b,x,y+h+.009,-d,.071,.019,.068,9)
  for(const offset of [.12,.427])ring(p,0x61432c,x,y+h-offset,-d,.074,.014,true)
  const next=[x,y+h,-d]
  if(previous){
   const [u,v,w]=previous
   for(const offset of [.12,.427]){
    const mid=(y+h+v)*.5-offset
    cable(p,0xb89059,[[u,v-offset,w],[mix(u,x,.24),mix(v,y+h,.24)-offset-.044,mix(w,-d,.24)],
     [(x+u)/2,mid-.072,(w-d)/2],[mix(u,x,.76),mix(v,y+h,.76)-offset-.044,mix(w,-d,.76)],[x,y+h-offset,-d]],.021,10)
   }
  }
  previous=next
 }
}
function rails(p,facets,joined){
 if(joined){
  railLine(p,facets,[[-20.991,3.942],[-21.716,4.694],[-22.859,4.927],
   [-23.824,5.413],[-24.483,6.666],[-25.109,7.933],[-25.696,9.39]])
  railLine(p,facets,[[-22.406,8.135],[-21.306,7.372],[-20.337,7.119]],.685)
 }else railLine(p,facets,[[-25.24,3.983],[-25.247,5.59],[-25.31,6.91],[-25.675,8.32],[-25.762,9.75]])
}
// The same plan edges cut each dirt/gravel facet and each piece of slate.
// Internal splits share vertices. Only the exposed rim gets a vertical face.
function inlay(p,facets,outline,tint,lift){
 const raised=([x,d,y])=>[x,d,y+lift]
 for(const tri of facets){
  let poly=tri
  for(let j=0;j<outline.length&&poly.length>=3;j++){
   const a=outline[j],b=outline[(j+1)%outline.length]
   poly=clip(poly,q=>cross(a,b,q))
  }
  if(poly.length<3)continue
  patch(p,tint,poly.map(raised))
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length]
   if(outline.some((v,j)=>{
    const w=outline[(j+1)%outline.length]
    return Math.abs(cross(v,w,a))+Math.abs(cross(v,w,b))<1e-9
   }))paint(p,tint,[a,b,raised(b),raised(a)])
  }
 }
}

// Individual footprints in the reference view. Long axes turn across
// the fall line on the steep pitch between the two wider landings.
const stepping=[
 [-25.41,11.47,.573,.437,-.174],[-24.682,11.54,.508,.43,.199],
 [-25.575,10.88,.43,.384,.31],[-24.78,10.91,.567,.432,-.234],
 [-25.137,10.342,.71,.474,-.088],[-24.435,10.183,.195,.216,.165],
 [-24.569,9.807,.586,.434,.25],[-25.157,9.586,.228,.191,-.24],
 [-25.203,9.086,.479,.36,-.372],[-24.267,9.073,.676,.467,.341],
 [-24.669,8.66,.249,.217,.34],[-24.108,8.324,.524,.413,.62],
 [-24.406,7.892,.404,.318,-.14],[-23.663,7.919,.377,.394,.612],
 [-24.096,7.47,.495,.405,.456],[-23.55,7.302,.346,.319,.551],[-23.085,7.575,.34,.394,-.582],
 // Interrupted transverse cobbles on the turn.
 [-23.711,6.906,.523,.276,1.663],[-23.34,6.495,.415,.195,1.715],[-23.397,6.971,.347,.239,1.68],
 [-23.057,6.445,.515,.238,1.636],[-23.107,7.086,.491,.227,1.692],
 [-22.724,6.082,.417,.217,1.69],[-22.765,6.758,.741,.25,1.721],
 [-22.416,5.831,.512,.238,1.838],[-22.442,6.497,.672,.21,1.695],[-22.543,7.028,.272,.179,1.748],
 [-22.063,5.809,.64,.245,1.67],[-22.099,6.537,.605,.237,1.645],
 [-21.71,5.619,.624,.234,1.683],[-21.79,6.406,.763,.229,1.686],
 [-21.388,5.585,.625,.25,1.689],[-21.46,6.189,.437,.271,1.616],
 [-21.056,5.451,.381,.228,1.711],[-21.168,6.056,.55,.208,1.768],
 [-20.804,5.568,.558,.207,1.611],[-20.47,5.909,.408,.341,1.389],
 // Fewer stones where the grade eases onto the shopping street.
 [-20.69,5.127,.357,.217,.225],[-20.193,5.339,.463,.337,.653],[-19.774,5.569,.197,.184,-.05],
 [-20.165,4.687,.473,.327,.146],[-19.55,4.556,.351,.35,-.091],
 [-20.44,4.038,.292,.204,-.091],[-19.031,3.974,.593,.442,-.153]
]

function tread(p,facets,joined){
 const r=makeRng(9353)
 const tints=[0xa5a798,0xb2b0a2,0xafb3a9,0xa3a599,0xb9b6a6,0x969f96]
 const footprints=[]
 function slab(x,d,w,h,a){
  const L=r(.437,.5),R=r(.445,.5)
  const polygon=[[-.5,-r(.046,.27)],[-r(.13,.32),-L],[r(.12,.38),-.5],
   [.5,-r(.09,.273)],[.456,r(.199,.365)],[r(.03,.26),.5],[-r(.21,.371),R],[-.5,r(.03,.209)]]
  const outline=polygon.map(([u,v])=>[x+u*w*Math.cos(a)-v*h*Math.sin(a),d+u*w*Math.sin(a)+v*h*Math.cos(a)])
  footprints.push(outline)
  inlay(p,facets,outline,tints[Math.floor(r(0,tints.length))],r(.017,.023))
 }
 if(joined)for(const stone of stepping)slab(...stone)
 else for(let d=3.9;d<11.85;d+=.584){
  const [l,h]=bounds(localPath,d)
  for(const q of [.255,.72])slab(mix(l,h,q)+r(-.074,.074),d+r(-.038,.038),r(.424,.698),r(.291,.445),r(-.37,.42))
 }
 // Gravel collects in small washes and along the unpaved shoulders.
 const colors=[0xcbb99b,0x9e917d,0xf6e5c4,0xad9675,0x948e80,0xd2bc9a]
 for(let j=0;j<110;j++){
  const v=r(3.622,11.762),t=j%3?r(.075,.925):j%2?.09:.91
  const [l,h]=bounds(joined?path:localPath,v),u=mix(l,h,t)
  for(let k=0;k<3;k++){
   const x=u+r(-.112,.11),d=v+r(-.082,.079)
   if(footprints.some(outline=>outline.every((a,i)=>cross(a,outline[(i+1)%outline.length],[x,d])>-.009)))continue
   const w=r(.018,k?.048:.087)
   const o=ball(p,colors[Math.floor(r(0,6))],x,height(facets,x,d)-.004,-d,w,w*.302+.006,w*.673,0)
   o.rotation.set(.214,r(0,pi),-.113)
  }
 }
}

function bounds(edges,d){
 const i=edges.findIndex(q=>q[0]>=d)
 if(i<=0)return edges[i<0?edges.length-1:0].slice(1)
 const a=edges[i-1],b=edges[i]
 return between(a,b,(d-a[0])/(b[0]-a[0])).slice(1)
}
function wornEdges(edges){
 const r=makeRng(1363),out=[edges[0]]
 for(let i=1;i<edges.length;i++){
  const a=edges[i-1],b=edges[i],n=Math.ceil((b[0]-a[0])/.091)
  for(let j=1;j<n;j++){
   const [d,l,h]=between(a,b,j/n)
   out.push([d,l+r(-.066,.085),h+r(-.103,.073)])
  }
  out.push(b)
 }
 return out
}

// Folded blades, seed heads and oxeye daisies at the edges of the path.
function grass(p,r,x,d,y,size,daisy=false){
 const g=group(p,x,y,-d,r(0,tau))
 g.scale.setScalar(size)
 for(let i=0;i<8;i++){
  const a=tau*(i+r(-.2,.2))/8,s=Math.sin(a),c=Math.cos(a)
  const h=r(.098,.254),b=r(.018,.108),lean=r(.036,.092)
  const point=(u,v,w)=>[(u+b)*c-w*s,v,(u+b)*s+w*c]
  const base=point(0,-.038,0),tip=point(lean,h,.01)
  const m=point(lean*.21,h*.41,0)
  const light=[0x8eb437,0xb4c84d,0x96b545,0xaccc57][i%4]
  face(g,light,[base,point(.012,h*.18,.039),tip,m])
  face(g,i%3?0x75a23e:0x92b345,[base,m,tip,point(.014,h*.27,-.034)])
 }
 if(daisy){
  rod(g,0x5f9536,[0,-.01,0],[0,.192,0],.009,.006,5)
  for(let j=0;j<7;j++){
   const a=j*tau/7
   ball(g,0xfff9dc,.047*Math.cos(a),.194,.047*Math.sin(a),.046,.015,.024,0).rotation.y=-a
  }
  ball(g,0xffb420,0,.206,0,.031,.017,.031,0)
 }
}

function planting(p,facets,joined){
 const r=makeRng(4605)
 // A pair of bushes flanks the level crossing, set back from its lights.
 hydrangea(p,r,-26.483,deck,-10.166,1.58)
 hydrangea(p,r,-23.349,deck,-10.246,1.52,'blue')
 for(const [x,d] of [[-26.184,10.93],[-26.568,9.618],[-27.12,9.85],[-27.23,9.984],
  [-23.162,11.033],[-23.467,9.756],[-23.16,9.481]]){
  grass(p,r,x,d,deck,r(.681,1.114))
 }
 for(const s of [-1,1]){
  for(let i=0;i<24;i++){
   const d=r(3.81,11.816),[l,h]=bounds(joined?path:localPath,d)
   const x=s<0?l-r(.04,.164):h+r(.069,.198)
   const y=height(facets,x,d)
   if(y>street)grass(p,r,x,d,y,r(.46,1.086))
  }
 }
 if(!joined)return
 // A sunken bed between the bicycle rack, the seawards stones and the carp.
 for(let i=0;i<8;i++){
  box(p,i%3?0xb5b8a7:0xa9af9d,-23.612+i*.336,street+.073,-3.552,.331,.174,.166,.022)
 }
 for(const [x,d,s,t] of [[-23.44,3.917,1.232,'blue'],[-22.923,3.859,1.036,'pink'],
   [-22.366,3.912,1.12,'blue'],[-21.865,3.825,1.013,'blue']]){
  hydrangea(p,r,x,street+.022,-d,s,t)
 }
 for(const [x,d,s,b] of [[-23.99,3.733,.829,true],[-23.866,3.842,.72,true],[-23.74,3.755,.57,false],
  [-22.733,3.886,.487,false],[-21.629,3.836,1.113,false],[-21.236,3.653,1.036,false],
  [-21.184,3.813,.781,true],[-21.103,3.641,.491,false],[-24.63,4.523,.859,true]]){
  grass(p,r,x,d,street,s,b)
 }
 // The tall shrubs grow out from behind the stones at the bend.
 for(const [x,d,y,w,h] of [[-25.133,5.32,1.224,.465,.451],[-25.21,6.13,1.393,.473,.723],
  [-25.386,6.822,1.24,.399,.504],[-25.552,7.561,1.13,.348,.401]]){
  ball(p,0x457a34,x,y,-d,w,h,w,1)
  for(let j=0;j<7;j++){
   const a=j*2.4
   ball(p,j%2?0x639733:0x74a443,x+.243*Math.cos(a),y+h*r(.206,.691),-d+.279*Math.sin(a),
    .268,r(.182,.369),.257,0).rotation.y=a
  }
 }
 hydrangea(p,r,-25.018,1.138,-4.797,1.45)
 hydrangea(p,r,-25.053,1.628,-5.342,1.125,'violet')
 hydrangea(p,r,-25.212,1.951,-6.105,1.102)
 granite(p,r,-25.18,4.523,1.122,.608,.456,.513,-.168,0x818e76)
 // Short stone edging against the shop. Leave a grassy dip below the tracks.
 for(let i=0;i<12;i++){
  const d=3.728+i*.403,y=height(facets,-17.856,d)
  box(p,i%3?0xbfc1ae:0xb1b6a5,-17.858,y+.03,-d,.223,.322,.394,.031)
 }
 for(const [x,d,sz] of [[-19.873,8.631,.425],[-19.561,8.64,.268],[-18.086,8.37,.363],
   [-23.33,8.979,.397],[-22.99,8.771,.409],[-18.18,5.47,.203]]){
  granite(p,r,x,d,height(facets,x,d)+.032,sz*1.28,sz,sz*.976,r(-1,1))
 }
 for(const [x,d] of [[-23.842,5.246],[-22.374,4.911],[-18.205,4.966],[-18.546,5.739],[-19.211,6.081],[-19.765,6.262],[-20.677,6.981],
  [-21.887,7.851],[-22.69,8.693],[-19.671,8.421],[-18.411,7.836],[-18.71,8.719],[-21.341,8.454]]){
  for(let i=0;i<5;i++){
   const u=x+r(-.28,.245),v=d+r(-.173,.192)
   grass(p,r,u,v,height(facets,u,v),r(.554,1.16),i===1&&d>7.8)
  }
 }
}

export function buildPath(p,joined){
 const rows=joined?hill:localHill
 const facets=shape(p,rows,wornEdges(joined?path:localPath))
 tread(p,facets,joined)
 apron(p,rows,joined)
 if(joined)retainingWall(p)
 rails(p,facets,joined)
 planting(p,facets,joined)
 bake(p)
}