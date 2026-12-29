import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
const tunnel=process.argv.includes('tunnel')
const west=process.argv.includes('west')
const fps=tunnel||west?24:30
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-preset','fast','-movflags','+faststart',west?'west-301.mp4':tunnel?'翠岗隧道.mp4':'青凪港.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
const finished=once(ff,'close')
try{
 const p=await browser.newPage({viewport:tunnel||west?{width:1152,height:720}:{width:1440,height:960}})
 p.on('pageerror',console.error)
 await p.goto(pathToFileURL('青凪港.html').href+'?test&capture')
 for(let j=0;j<(west?16*fps:tunnel?15*fps:420);j++){
  const frame=await p.evaluate(([j,tunnel,fps,west])=>{
    if(west){
     // Follow the approach from the east, pull out across the quay, then rise over the roofs.
     const t=j/fps
     const ease=s=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,s)))
     const u=ease(t/7.1),v=ease((t-7.9)/5.2),w=ease((t-12.3)/3.7)
     window.view([-20.9-9.3*u-6.4*v+6.9*w,7.8+1.67*u+3.5*v-1.9*w,9.4+6.36*u-18.1*v+.55*w],
                 [-22.51-6.29*u-1.1*v+6*w,2.56+.66*u+1.27*v+.12*w,-4.35-.25*u-8.7*v],26.2+t)
     return document.querySelector('canvas').toDataURL('image/jpeg',.965).split(',')[1]
    }
    if(tunnel){
     const time=j/fps
     const ease=s=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,s)))
     const u=ease(time/6.1),v=ease((time-8)/7)
     window.view([5.06-5.91*u-3.7*v,14.47-6.47*u+4*v,20.54-29.84*u+8.4*v],
                 [12.84-2.06*u-2.43*v,4.11+1.05*u-.27*v,-6.28-7.12*u+.94*v],time+67.4)
     return document.querySelector('canvas').toDataURL('image/jpeg',.965).split(',')[1]
    }
    const t=j/30, s=t/14, k=.5-.5*Math.cos(2*Math.PI*s)
    const az=.42-1.01*s,el=.403-.167*k,r=40.2-18.5*k
    const at=[-.7+1.5*s-1.07*k,.26+1.978*k,.415*k]
    window.view([at[0]+Math.sin(az)*Math.cos(el)*r,at[1]+Math.sin(el)*r,at[2]+Math.cos(az)*Math.cos(el)*r],at,t+5.8)
    return document.querySelector('canvas').toDataURL('image/jpeg',.972).split(',')[1]
  },[j,tunnel,fps,west])
  const buf=Buffer.from(frame,'base64')
  if(!ff.stdin.write(buf))await once(ff.stdin,'drain')
  if(j%105===0)console.log(j,buf.length)
  if(!west&&!tunnel&&j===82)writeFileSync('rainbow.jpg',buf)
 }
} finally {ff.stdin.end();await browser.close()}
console.log(await finished)
