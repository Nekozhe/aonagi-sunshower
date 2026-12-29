import {V,group,face,ball,rod,tau} from '../kit.js'

const leaves=[
 [0x366d40,0x488538],[0x538e37,0x71a33c],[0x659f41,0x8abb49],[0x7cad42,0x9ec851]
]
const petals={
 blue:[0x7b96db,0x84a4f3,0x99bafa,0xb6cefa],
 violet:[0x9976c4,0xaa90e1,0xbf9ceb,0xd1b0f9],
 pink:[0xd884ad,0xef95b5,0xf9a5d2,0xffc5de]
}

// The central fold and downward tip give each leaf a distinct silhouette.
function leaf(p,r,angle,upper){
 const g=group(p,0,upper?.123:0,0,angle)
 const [shade,light]=leaves[Math.floor(r(0,2))+(upper?2:0)]
 const length=upper?r(.276,.314):r(.334,.373)
 const root=[0,.121,.025],mid=[0,.193,length*.42],fold=[0,.152,length*.73]
 const tip=[r(-.037,.037),r(.015,.074),length]
 for(const side of [-1,1]){
  const a=[side*.08,.157,length*.28],b=[side*.098,.143,length*.54]
  const c=[side*.058,.09,length*.811]
  const color=side===1?light:shade
  face(g,color,[root,a,b,mid])
  face(g,color,[mid,b,c,fold])
  face(g,color,[fold,c,tip])
 }
}

function bloom(p,r,x,y,z,palette){
 const head=group(p,x,y,z)
 rod(head,0x56843a,[-x*.64,.128-y,-z*.64],[0,0,0],.013,.009,4)
 ball(head,palette[0],0,0,0,.098,.096,.098,0)
 // Offset rings of florets wrap over the top and around the visible sides.
 for(const [count,h,shift] of [[9,-.405,0],[10,.119,.5],[8,.624,.125],[3,.944,.3]]){
  for(let i=0;i<count;i++){
   const a=(i+shift)*tau/count,radial=Math.sqrt(1-h*h)
   const n=V(radial*Math.sin(a),h,radial*Math.cos(a))
   const u=V(Math.cos(a),0,-Math.sin(a)),v=n.clone().cross(u)
   const turn=r(0,tau/4)
   const point=(theta,d,depth)=>n.clone().multiplyScalar(depth)
    .addScaledVector(u,d*Math.cos(theta)).addScaledVector(v,d*Math.sin(theta)).toArray()
   const color=palette[Math.floor(r(1,4))]
   for(let j=0;j<4;j++){
    const t=turn+j*tau/4
    face(head,color,[point(t,.002,.099),point(t-.658,.022,.099),point(t-.35,.033,.102),
     point(t,r(.033,.039),.104),point(t+.36,.032,.102),point(t+.67,.023,.099)])
   }
   face(head,0xffefbe,[0,1,2].map(j=>point(turn+j*tau/3,.009,.105)))
  }
 }
}

// Ground-level origin. The district supplies a local RNG and bakes the group.
export function hydrangea(p,r,x,y,z,size=1,tone='blue'){
 const g=group(p,x,y,z,r(-.21,.21)),palette=petals[tone]
 g.scale.set(size,size,size*.91)
 ball(g,0x3c7132,0,.118,0,.223,.14,.201,0)
 for(let i=0;i<10;i++)leaf(g,r,tau*i/10+r(-.12,.12),false)
 for(let i=0;i<7;i++)leaf(g,r,tau*(i+.44)/7+r(-.11,.11),true)
 bloom(g,r,r(-.022,.022),.445,-.108,palette)
 bloom(g,r,-.156,r(.318,.354),.087,palette)
 bloom(g,r,.16,r(.311,.347),.074,palette)
 return g
}
