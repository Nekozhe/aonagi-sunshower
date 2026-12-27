import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--allow-file-access-from-files']})
try{
const page=await browser.newPage({viewport:{width:1280,height:900}})
page.on('console',msg=>console.log(msg.text().slice(0,2000)))
page.on('pageerror',err=>console.log(err.stack))
await page.goto(pathToFileURL('青凪港.html').href+'?test',{timeout:60000})
await page.waitForFunction(()=>!!window.stats,null,{timeout:12000})
console.log(await page.evaluate(()=>window.stats()))
async function snap(name,pos,at){
 if(pos)await page.evaluate(([p,a])=>window.view(p,a),[pos,at])
 await page.screenshot({path:name+'.jpg',quality:94,timeout:60000})
 console.log(name,await page.evaluate(()=>window.stats()))
}
await snap('harbor')
if(process.argv.includes('more')){
 await snap('quay',[-9,4.5,10],[-2.9,2.6,-2.6])
 await snap('back',[12,16,-31],[0,1,0])
 await snap('dive',[3,0,17],[1,-.55,6])
 await snap('east',[-23,13,28],[0,.35,0])
 await page.setViewportSize({width:390,height:844})
 await snap('mobile')
}
} finally {await browser.close()}
