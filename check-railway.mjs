import assert from 'node:assert/strict'
import {runAt,period} from './tram.js'
import {railway as line,town,west,east,mountain as m} from './layout.js'

// Sample at 100 Hz over a round trip, including the cycle boundary.
let previous=runAt(0),stops=[],dwell=0,occupied=false,advance=false,phases=new Set()
for(let i=1;i<=period*100;i++){
 const state=runAt(i/100)
 const {x,flash,stopped}=state
 assert(x-3.43>=town.west&&x+3.43<=m.east,'coupler beyond the base')
 const short=runAt(i/100,false)
 assert(short.x+3.43<=east&&!short.hidden)
 if(state.hidden)assert(x-3.43>m.portal+m.skew*.993,'rear still outside')
 if(x+1.954>=m.portal-m.skew*.59){
  const height=line.head+2.54+state.pantograph*(line.wire-line.head-2.54)
  assert(height<m.spring+m.rise*Math.sqrt(1-(.59/m.opening)**2),'pantograph collision')
 }
 assert(Math.abs(x-previous.x)<.016,'jump in position')
 assert.equal(state.warning,flash!==0)
 for(const train of [state,short]){
  assert(train.doors>=0&&train.doors<=1)
  if(train.doors>0)assert(train.stopped&&train.x===-11.85,'open doors off platform')
  assert(Math.abs(train.swing)<.16,'excessive sway')
 }
 assert(Math.abs(state.doors-previous.doors)<.03,'door travel jumped')
 assert(Math.abs(state.swing-previous.swing)<.011,'strap jumped')
 if(Math.abs(x-town.crossing)<=3.43+1.16){
  assert(state.warning,'west crossing occupied without warning')
  occupied=true
  phases.add(flash)
 }else if(state.warning)advance=true
 if(stopped&&Math.abs(x+11.85)<1e-6)dwell++
 else if(dwell){stops.push(dwell/100);dwell=0}
 previous=state
}
assert.equal(stops.length,2)
assert(stops.every(seconds=>Math.abs(seconds-2.6)<.02))
assert(occupied&&advance)
assert.deepEqual(phases,new Set([-1,1]))
assert(runAt(0).hidden&&runAt(4).x<runAt(2).x)
assert(runAt(35).x>runAt(37).x&&runAt(39).x>runAt(37).x)
assert(runAt(37).x-3.43>town.west+.285,'west end stop collision')
assert.equal(runAt(37).x,town.stop)
assert.equal(runAt(37).flash,0)
for(let i=0;i<=6000;i++){
 const local=runAt(i/100,true,false)
 assert(local.x-3.43>=west)
 assert.equal(local.flash,0)
 assert(Math.abs(local.x-runAt(i/100+60,true,false).x)<1e-8)
}
assert(Math.abs(previous.x-runAt(0).x)<1e-7)
assert(runAt(75).hidden&&runAt(75).stopped)
for(const arrival of [19.6,52.4]){
 const at=dt=>runAt(arrival+dt)
 assert.deepEqual([0,.1,.7,1.3,1.8,2.41,2.6].map(t=>at(t).doors),[0,0,1,1,1,0,0])
 assert(Math.abs(at(.41).doors-.5)<1e-6&&Math.abs(at(2.1).doors-.5)<1e-6)
 assert(Math.abs(at(1.3).swing)<.002)
 assert(at(-.25).swing*at(2.95).swing<0,'braking and starting should tilt opposite ways')
}
console.log('Both door cycles and damped strap motion passed.')
console.log(period,'s round trip, dwell times, west crossing lights and tunnel clearances passed.',stops)
