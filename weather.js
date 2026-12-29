// Cover runs from clear (-1) through the original sunshower (0) to rain (1).
export const forecasts={
 clear:{label:'晴天',cover:-1,rain:0,bow:0},
 shower:{label:'太阳雨',cover:0,rain:1,bow:1},
 cloudy:{label:'多云',cover:.63,rain:0,bow:0},
 rain:{label:'阴雨',cover:1,rain:1.75,bow:0}
}

// Weather transitions follow the controls' clock, even when the scene is paused.
export function createWeather(sun,sky,fill){
 const current={...forecasts.shower}
 const from={}
 let selected='shower',elapsed=1
 function update(id,dt){
  if(selected!==id){
   Object.assign(from,current)
   selected=id
   elapsed=0
  }
  if(elapsed>=1)return
  elapsed=Math.min(1,elapsed+dt/.55)
  const k=elapsed*elapsed*(3-2*elapsed)
  for(const key of ['cover','rain','bow']){
   current[key]=elapsed===1?forecasts[id][key]:from[key]+(forecasts[id][key]-from[key])*k
  }
  const cloud=Math.max(0,current.cover),clear=Math.max(0,-current.cover)
  sun.intensity=2.73-2.19*cloud+.34*clear
  sky.intensity=1.86+.47*cloud
  fill.intensity=.56-.29*cloud
 }
 return {current,update}
}
