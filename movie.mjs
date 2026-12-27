import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-preset','fast','-movflags','+faststart','青凪港.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
const finished=once(ff,'close')
try{
 const p=await browser.newPage({viewport:{width:1440,height:960}})
 p.on('pageerror',console.error)
 await p.goto(pathToFileURL('青凪港.html').href+'?test&capture')
 for(let j=0;j<420;j++){
  const frame=await p.evaluate(j=>{
    const t=j/30, s=t/14, k=.5-.5*Math.cos(2*Math.PI*s)
    const az=.42-1.01*s,el=.403-.167*k,r=40.2-18.5*k
    const at=[-.7+1.5*s-1.07*k,.26+1.978*k,.415*k]
    window.view([at[0]+Math.sin(az)*Math.cos(el)*r,at[1]+Math.sin(el)*r,at[2]+Math.cos(az)*Math.cos(el)*r],at,t+5.8)
    return document.querySelector('canvas').toDataURL('image/jpeg',.972).split(',')[1]
  },j)
  const buf=Buffer.from(frame,'base64')
  if(!ff.stdin.write(buf))await once(ff.stdin,'drain')
  if(j%105===0)console.log(j,buf.length)
  if(j===82)writeFileSync('rainbow.jpg',buf)
 }
} finally {ff.stdin.end();await browser.close()}
console.log(await finished)
