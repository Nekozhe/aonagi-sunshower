import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import {west,market,railway,town} from './layout.js'

// At fixed time a subpixel camera shift should affect edges, not patches of
// solid colour. Compare the raw canvas before JPEG encoding or browser scaling.
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:864,height:560},offline:true})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
 await page.goto(pathToFileURL('青凪港.html').href+'?test&capture')
 for(const [name,y,z,radius,x=west] of [
  ['street',market.pavement,-2,7],['seawall',.87,town.coast-.1,5],
  ['track',railway.head+.02,railway.track,6],['retaining wall',3,market.exit.z,6],
  ['flower bank',1.87,-7.07,5,-19.98],['restored fence',3.62,-12.04,4,-19.75],
  ['slope entrance',1.06,-4.18,4,-19.58],['incline',2.32,-7.64,5,-23.47],['foot crossing',railway.head,railway.track,4,town.crossing],
  ['curved stone wall',1.65,-4.82,3.8,-23.4],['hillside bend',2.18,-6.42,4.5,-23.45],
  ['plank joint',3.48,-11.8,3.8,-25],['market street approach',1,-3.85,4,-19.64],
  ['farm',3.92,-16.8,5,-32.46],['forest path',3.58,-17.3,4,town.crossing-.18]
 ]){
  const peak=await page.evaluate(([x,y,z,radius])=>{
   const {width,height}=document.querySelector('canvas')
   const ctx=new OffscreenCanvas(width,height).getContext('2d',{willReadFrequently:true})
   const columns=Math.ceil(width/10),bins=new Uint8Array(columns*Math.ceil(height/10))
   function draw(a,dx){
    const r=radius*(1+.14*Math.sin(a*3))
    window.view([x+r*Math.sin(a)+dx,y+r*(.74+Math.cos(a)*.46),z+r*Math.cos(a)],[x,y,z],37)
    ctx.drawImage(document.querySelector('canvas'),0,0)
    return ctx.getImageData(0,0,width,height).data
   }
   let max=0
   for(let i=0;i<20;i++){
    const angle=(i/19-.5)*2.4
    const a=draw(angle,0),b=draw(angle,.000025)
    bins.fill(0)
    for(let j=0;j<a.length;j+=4){
     if(Math.abs(a[j]-b[j])+Math.abs(a[j+1]-b[j+1])+Math.abs(a[j+2]-b[j+2])<=98)continue
     const tile=Math.floor(j/4%width/10)+columns*Math.floor(j/(4*width*10))
     max=Math.max(max,++bins[tile])
    }
   }
   return max
  },[x,y,z,radius])
  console.log(name,'peak changed pixels in any 10 x 10 tile:',peak)
  assert(peak<40,name+' has a large unstable patch at the western seam')
 }
 assert.deepEqual(issues,[])
}finally{await browser.close()}
