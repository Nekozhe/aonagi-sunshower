import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export const scene=new T.Scene(), land=new T.Group(), ticks=[], pi=Math.PI, tau=pi*2, V=(...a)=>new T.Vector3(...a)
scene.add(land)
let seed=1516
export const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export const pick=a=>a[Math.floor(rand(0,a.length))]
export const cream=0xfff4d7,white=0xfffcf2,ink=0x213f52,red=0xe9442c,orange=0xff832f,teal=0x297e87,wood=0xa56b45,gold=0xffc155,metal=0x83a2ac,dark=0x17364a
export function put(p,o,x,y,z){o.position.set(x,y,z);p.add(o);return o}
export function group(p,x=0,y=0,z=0,ry=0){const o=put(p,new T.Group(),x,y,z);o.rotation.y=ry;return o}
const batchMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
batchMat.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <lights_lambert_pars_fragment>',T.ShaderChunk.lights_lambert_pars_fragment.replace('dotNL * directLight.color','(dotNL*0.5+0.31* smoothstep(0.03,0.08,dotNL)+0.19*smoothstep(0.67,0.7,dotNL))*directLight.color'))
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,8),rocks=[0,1,2].map(i=>new T.DodecahedronGeometry(1,i))
const cache=new Map()
function cached(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
export function mesh(p,g,c,x=0,y=0,z=0){
 const o=put(p,new T.Mesh(g,c.isMaterial?c:batchMat),x,y,z)
 if(!c.isMaterial)o.tint=new T.Color(c)
 return o
}
export function box(p,c,x,y,z,w,h,d,r=0){
 if(r)return mesh(p,cached([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)),c,x,y,z)
 const o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);return o
}
// A closed neighbour already supplies the interface. Drop the matching faces
// before baking (BoxGeometry material groups are ordered +X,-X,+Y,-Y,+Z,-Z).
export function block(p,c,x,y,z,w,h,d,omit){
 const geometry=cached('block:'+omit,()=>{
  const g=cube.clone(),indices=[]
  for(const [i,side] of ['east','west','top','bottom','south','north'].entries()){
   if(omit.includes(side))continue
   const {start,count}=g.groups[i]
   indices.push(...g.index.array.slice(start,start+count))
  }
  g.clearGroups()
  g.setIndex(indices)
  return g
 })
 const o=mesh(p,geometry,c,x,y,z)
 o.scale.set(w,h,d)
 return o
}
export function ground(p,c,x0,x1,z0,z1,y){
 return face(p,c,[[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]])
}
export function ball(p,c,x,y,z,w,h=w,d=w,detail=-1){
 const o=mesh(p,detail<0?sphere:rocks[detail],c,x,y,z);o.scale.set(w,h,d);return o
}
export function cyl(p,c,x,y,z,r,h,top=r,n=16){
 const o=mesh(p,cached('c'+[top/r,n].join(),()=>new T.CylinderGeometry(top/r,1,1,n)),c,x,y,z);o.scale.set(r,h,r);return o
}
export function ring(p,c,x,y,z,r,t,flat=false,n=24){
 const o=mesh(p,cached('t'+[r,t,n].join(),()=>new T.TorusGeometry(r,t,6,n)),c,x,y,z);if(flat)o.rotation.x=pi/2;return o
}
export function rod(p,c,a,b,r,r2=r,n=7){
 const v=V(...a),u=V(...b).sub(v),mid=v.addScaledVector(u,.5)
 const o=cyl(p,c,...mid.toArray(),r,u.length(),r2,n)
 o.quaternion.setFromUnitVectors(V(0,1,0),u.normalize());return o
}
export function cable(p,c,pts,r,n=16){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),n,r,5,false),c)}
export function face(p,c,pts){
 const g=new T.BufferGeometry(),arr=[]
 for(let i=2;i<pts.length;i++)arr.push(...pts[0],...pts[i-1],...pts[i])
 g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals()
 return mesh(p,g,c)
}
export function tex(w,h,paint){const a=document.createElement('canvas');a.width=w;a.height=h;paint(a.getContext('2d'),w,h)
 const t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function label(p,x,y,z,w,h,msg,bg,fg,angle=0){
 const t=tex(768,Math.min(1536,Math.round(768*h/w)),(ctx,W,H)=>{
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
 const lines=msg.split('|')
 lines.forEach((l,i)=>{ctx.font='bold '+Math.floor(H*.77/lines.length)+'px "Yu Gothic","Microsoft YaHei",sans-serif';ctx.fillText(l,W/2,H*(i+.53)/lines.length,W*.93)})
 })
 const o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),x,y,z);o.rotation.y=angle;return o
}
// Bake rigid pieces to one indexed mesh. Keep signs, glass and animated parts separate.
export function bake(p){
 p.updateWorldMatrix(true,true)
 const inv=p.matrixWorld.clone().invert(), a=[],vertices=[],normals=[],colors=[],indices=[]
 const m=new T.Matrix4(),normal=new T.Matrix3(),v=V()
 p.traverse(o=>{if(o.tint)a.push(o)})
 for(const o of a){
  m.multiplyMatrices(inv,o.matrixWorld);normal.getNormalMatrix(m)
  const {attributes:b,index}=o.geometry,k=vertices.length/3
  for(let i=0;i<b.position.count;i++){
   v.fromBufferAttribute(b.position,i).applyMatrix4(m);vertices.push(v.x,v.y,v.z)
   v.fromBufferAttribute(b.normal,i).applyNormalMatrix(normal);normals.push(v.x,v.y,v.z)
   colors.push(o.tint.r,o.tint.g,o.tint.b)
  }
  if(index)for(let i=0;i<index.count;i++)indices.push(k+index.getX(i))
  else for(let i=0;i<b.position.count;i++)indices.push(k+i)
  o.removeFromParent()
 }
 if(!a.length)return
 const g=new T.BufferGeometry()
 for(const [key,data] of Object.entries({position:vertices,normal:normals,color:colors}))g.setAttribute(key,new T.Float32BufferAttribute(data,3))
 g.setIndex(indices)
 const obj=mesh(p,g,batchMat);obj.castShadow=obj.receiveShadow=true
 return obj
}
export function lifesaver(p,x,y,z,r=.25){
 ring(p,red,x,y,z,r,r*.235)
 for(let j=0;j<4;j++){let a=j*pi/2;box(p,white,x+Math.sin(a)*r,y+Math.cos(a)*r,z,r*.4,r*.49,r*.49).rotation.z=-a}
}
export function rail(p,x,y,z,len,h=0.64,c=cream,n=5){
 for(let i=0;i<=n;i++)cyl(p,c,x+i*len/n,y+h*.5,z,.034,h)
 for(let k of [0.5,1])rod(p,c,[x,y+k*h,z],[x+len,y+k*h,z],.03)
}
