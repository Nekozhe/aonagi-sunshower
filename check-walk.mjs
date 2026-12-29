import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:820},offline:true})
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
 await page.goto(pathToFileURL('青凪港-控制台原型.html').href+'?test')
 page.setDefaultTimeout(5000)
 const wait=ms=>page.waitForTimeout(ms)
 const shot=name=>page.screenshot({path:'walk-'+name+'.jpg',quality:94})
 const pos=()=>page.evaluate(()=>window.stats()[1])
 const key=k=>page.keyboard.press(k)
 const hold=async(k,ms)=>{await page.keyboard.down(k);await wait(ms);await page.keyboard.up(k)}
 await wait(800)
 const start=await pos()
 await page.locator('[data-action="walk"]').click()
 await wait(450)
 await shot('street')
 const spawn=await pos()
 assert.equal(spawn[0],-28.42)
 await hold('w',540)
 assert((await pos())[0]>spawn[0]+.15)
 await page.mouse.move(760,370)
 await page.mouse.down()
 await page.mouse.move(598,323,{steps:4})
 await page.mouse.up()
 await wait(160)
 await shot('post')
 await key('f')
 await hold('Space',850)
 assert((await pos())[1]>4)
 await key('f')
 assert(Math.abs((await pos())[1]-2.38)<.001)
 await key('Escape')
 await wait(180)
 assert((await pos()).every((v,i)=>Math.abs(v-start[i])<.0001))
 assert(await page.locator('[data-action="walk"]').isVisible())
 assert.deepEqual(errors,[])
 console.log('Free camera and orbit restore passed')
 await page.goto(pathToFileURL('青凪港-自由漫游.html').href+'?test')
 await wait(580)
 await page.locator('#place').waitFor()
 await page.mouse.move(600,402)
 await page.mouse.down()
 // Use the actual movement and camera input paths, not camera teleports.
 const route=points=>page.evaluate(async points=>{
  const tick=()=>new Promise(r=>requestAnimationFrame(r))
  const turn=angle=>{
   const dx=Math.atan2(Math.sin(angle-window.heading),Math.cos(angle-window.heading))
   window.heading=angle
   window.pointer+=dx/.0034
   document.querySelector('canvas').dispatchEvent(new PointerEvent('pointermove',{clientX:window.pointer,clientY:402,pointerId:1}))
  }
  const press=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
  window.pointer??=600
  window.heading??=.88
  for(const [x,z,heading] of points){
   let last=performance.now(),previous=Infinity
   for(;;){
    const [a,y,b]=window.stats()[1]
    const left=Math.hypot(x-a,z-b)
    if(left<.081)break
    if(left<previous-.008){previous=left;last=performance.now()}
    if(performance.now()-last>14500)throw Error('blocked at '+[a,y,b]+' heading to '+[x,z])
    turn(Math.atan2(x-a,b-z))
    press('KeyW',true)
    press('ShiftLeft',left>.39)
    await tick()
   }
   press('KeyW',false)
   press('ShiftLeft',false)
   if(heading!==undefined)turn(heading)
  }
  await tick()
  return window.stats()[1]
 },points)
 await route([[-25,-1.85],[-19.54,-2.75,-.35]])
 await shot('slope')
 const top=await route([[-19.46,-4.13],[-20.2,-5.19],[-22,-6.16],[-23.85,-7.57],[-24.57,-9.18],[-25,-11.65,0]])
 assert(top[1]>4.85)
 await shot('crossing')
 const station=await route([[-25,-16.18],[-22,-16.18],[-16.18,-16.23],[-15.84,-15.04],[-13,-15.04]])
 assert(Math.abs(station[1]-5.53)<.01)
 console.log('Hillside, crossing, platform passed')
 await page.mouse.up()
 await key('r')
 await page.mouse.move(600,402)
 await page.mouse.down()
 await page.evaluate(()=>{window.heading=.88;window.pointer=600})
 await route([[-24,-1.83],[-13.3,-2.3],[-13.3,-4.25,0]])
 await shot('door')
 await route([[-13.3,-5.07],[-13.58,-5.07,0]])
 await shot('shop')
 await page.mouse.up()
 await page.setViewportSize({width:390,height:844})
 await key('r')
 await wait(300)
 await shot('mobile')
 await page.locator('#leave').click()
 assert(await page.locator('[data-action="walk"]').isVisible())
 assert.deepEqual(errors,[])
 console.log('Shop, mobile layout and exit passed')
}finally{await browser.close()}
