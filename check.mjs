import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const br=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await br.newPage({viewport:{width:1366,height:768}})
 const issues=[]
 page.on('pageerror',err=>issues.push(err.message))
 page.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
 page.on('request',r=>{if(!r.url().startsWith('file:'))issues.push(r.url())})
 await page.goto(pathToFileURL('青凪港.html').href+'?test')
 const read=()=>page.evaluate(()=>window.stats())
 const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]))
 const [,start,origin]=await read()
 const m=page.mouse
 await m.move(580,414);await m.down();await m.move(760,341,{steps:12});await m.up()
 await page.waitForTimeout(480)
 const [,rotated]=await read()
 assert(dist(rotated,start)>4)
 await m.wheel(0,-390);await page.waitForTimeout(300)
 const [,closer]=await read()
 assert(dist(closer,origin)<dist(rotated,origin))
 await m.down({button:'right'});await m.move(640,408,{steps:5});await m.up({button:'right'})
 await page.waitForTimeout(275)
 assert(dist((await read())[2],origin)>.1)
 await m.dblclick(660,378)
 await page.waitForFunction(([s,o])=>{
  const [,p,t]=window.stats()
  return Math.hypot(...s.map((a,i)=>a-p[i]))<.09 && Math.hypot(...o.map((a,i)=>a-t[i]))<.04
 },[start,origin],{timeout:12000})
 await page.setViewportSize({width:1680,height:1180})
 await page.evaluate(()=>{let [,p,t]=window.stats();window.view(p,t,8.8)})
 await page.keyboard.press('h')
 await page.waitForSelector('#aonagi-console',{state:'hidden'})
 await page.screenshot({path:'青凪港.jpg',quality:96})
 assert.deepEqual(issues,[])
 console.log('Offline, rotation, zoom, pan, reset, resize passed. No console errors.')
}finally{await br.close()}
