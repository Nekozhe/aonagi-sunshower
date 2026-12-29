import {presets} from './views.js'
import {forecasts} from './weather.js'

const layerOptions=[
 ['market','露天渔市与杂货店'],
 ['westTown','西侧日常街区'],
 ['railway','海滨铁道与小电车'],
 ['mountain','右侧山体与隧道'],
 ['person','港边小人'],
 ['boats','船只与浮标'],
 ['sky','降雨与海鸥'],
 ['section','水下剖面与鱼群']
]
const modes=[['rainbow','彩虹','常显'],['beam','灯塔光束','常亮']]
const paths={
 mountain:'M2 19 9 5l5 10 3-6 5 10H2ZM6 11l3 1 2-2m5 9v-2a2 2 0 0 1 4 0v2',
 post:'M2 5h20v14H2zM2 5l10 8L22 5M2 19l7-8m6 0 7 8',
 train:'M5 14V5q0-2 2-2h10q2 0 2 2v9q0 3-3 3H8q-3 0-3-3ZM5 10h14M12 4v6M8 14h1m6 0h1M8 17l-4 5m12-5 4 5M6 20h12',
 clear:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 shower:'M4 12a4 4 0 1 1 7-4M7 1v1M1 4l1 1m10-1 1-1M5 16a3 3 0 1 1 1-6 6 6 0 0 1 11 1 3 3 0 1 1 1 6H6m3 2-1 2m7-2-1 2',
 cloudy:'M5 13a5 5 0 1 1 8-6M6 19a4 4 0 1 1 1-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7Z',
 rain:'M6 14a4 4 0 1 1 1-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7ZM8 17l-2 4m7-4-2 4m7-4-2 4',
 sliders:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10M9 4v4m7 2v4M8 16v4',
 panorama:'M3 5q9 3 18 0v14q-9-3-18 0zM4 15l5-5 5 5 3-3 4 4M16 9h.1',
 shop:'M4 10v10h16V10M3 9l2-5h14l2 5q-2 4-6 1-3 3-6 0-4 3-6-1M9 20v-6h6v6',
 market:'M2 9l10-6 10 6H2zm3 1v10m14-10v10M3 15h18v5H3zM12 3 9 9m3-6 3 6',
 alley:'M2 17V7l4-3 3 3v6m13 4V7l-4-3-3 3v6M6 20l5-8h2l5 8M6 9v2m12-2v2',
 fish:'M5 12q7-11 17 0-10 11-17 0Zm0 0L2 8v8l3-4zm10-5q-3 5 0 10m2-6h.2',
 tower:'M5 21h14M8 21l2-11h4l2 11M7 10h10M9 9V5l3-3 3 3v4M3 5l3 1m12 0 3-1M9 16l6-2',
 close:'m6 6 12 12M6 18 18 6',
 play:'M7 4v16l13-8Z',pause:'M8 5v14m8-14v14',
 hide:'m3 3 18 18M9 5q9-1 13 7l-3 4M5 7l-3 5q6 10 15 6M9 9a4 4 0 0 0 6 6',
 export:'M5 9H3v11h18V9h-2M12 15V3m-4 4 4-4 4 4',
 home:'M3 11l9-8 9 8m-16-1v10h5v-6h4v6h5V10',
 boat:'M2 15h20l-4 4H6zM11 2v10H4zM14 5v7h6zM3 22q2-2 5 0 2-2 5 0 2-2 5 0'
}
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`

const styles=`
:host{all:initial;position:fixed;z-index:10;top:max(16px,env(safe-area-inset-top));right:max(16px,env(safe-area-inset-right));font:13px/1.4 "Microsoft YaHei UI","PingFang SC",sans-serif;color:#faf5df;--gold:#ffda89;--foam:#bcd9d7;--line:#dfefed26;--ink:#133944;-webkit-tap-highlight-color:transparent;user-select:none;color-scheme:dark}
:host([hidden]),[hidden]{display:none!important}
*{box-sizing:border-box}
button,input{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
button{display:inline-flex;align-items:center;justify-content:center;gap:5px;background:none;border:0;padding:0;border-radius:8px;white-space:nowrap;transition:background .16s,color .16s}
button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
#open,#panel{backdrop-filter:blur(17px) saturate(125%);-webkit-backdrop-filter:blur(17px) saturate(125%);box-shadow:0 8px 28px #0c343925,inset 0 1px #ffffff22;border:1px solid #ffffff40}
#open{display:flex;height:34px;border-radius:18px;padding:0 13px 0 11px;gap:6px;background:#143f4bb5;color:#fffbe9;font-size:12px;letter-spacing:.07em}
#open svg{color:var(--gold);width:17px;height:17px}
#panel{width:256px;max-width:calc(100vw - 24px);background:linear-gradient(155deg,#174d57ed,#0e313eef);border-radius:18px;overflow:auto;max-height:calc(100dvh - 38px);overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#86aba9 transparent;animation:reveal .16s ease-out}
@keyframes reveal{from{opacity:.4;transform:translateY(-4px)}}
header,footer,.row,.speed,nav{display:flex;align-items:center}
header{padding:12px 12px 10px 15px;gap:9px}
header strong{letter-spacing:.12em;font-size:16px;font-weight:600}
header small{color:var(--foam);letter-spacing:.1em;font-size:11px}
header>svg{width:24px;height:24px;color:var(--gold);stroke-width:1.45}
#close{width:30px;height:30px;margin-left:auto;color:var(--foam);background:#ffffff0c;border-radius:50%}
nav{display:none}
section{border-top:1px solid var(--line);margin:0 14px;padding:11px 0}
h2{font-size:11px;font-weight:600;letter-spacing:.16em;color:var(--gold);margin:0 0 7px}
[data-view=mountain]{font-size:11px;gap:3px}
[data-view=mountain] svg{width:13px}
#places{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.place{border:1px solid #e0f5f314;font-size:12px;height:33px;background:#e2f5f10c}
#train{grid-column:1/-1;height:30px;color:var(--gold);background:#ffdc8612;gap:4px;font-size:12px}
#places button:disabled{opacity:.48;cursor:default}
[data-view=tram]{font-size:11px;gap:3px}
#train svg{width:13px}
.place svg{color:var(--foam)}
.place[aria-pressed=true]{background:#ffda891a;border-color:#ffda897a;color:var(--gold)}
.place[aria-pressed=true] svg{color:inherit}
.row{width:100%;min-height:29px;justify-content:space-between;gap:6px}
label.row{cursor:pointer}
input[type=checkbox]{appearance:none;margin:0;width:30px;height:17px;padding:3px;background:#ffffff2c;border-radius:16px;transition:background .15s}
input[type=checkbox]:before{display:block;content:"";width:11px;height:11px;background:#d5e4e1;border-radius:50%;transition:transform .16s}
input[type=checkbox]:checked{background:var(--gold)}
input[type=checkbox]:checked:before{transform:translateX(13px);background:var(--ink)}
.modes{display:flex;gap:7px;flex-direction:column}
.segment{display:flex;padding:3px;border-radius:8px;background:#041d263f}
.segment button{width:43px;height:24px;font-size:12px;color:var(--foam);border-radius:6px}
.segment button[aria-pressed=true],nav button[aria-pressed=true]{background:#fff5d921;color:var(--gold);font-weight:600}
[data-mode=weather]{flex:1;margin-left:8px}
[data-mode=weather] button{flex:1;flex-direction:column;gap:2px;height:44px}
.speed{gap:10px;margin-top:11px;min-height:31px}
#play{flex:none;color:var(--gold);background:#ffffff12;width:65px;height:30px;font-size:12px}
#play svg{width:14px;height:14px;stroke-width:2.5}
#rate{margin:0;min-width:0;flex:1;height:20px;accent-color:var(--gold);touch-action:none}
output{width:37px;text-align:right;font:12px ui-monospace,Consolas,monospace;color:var(--gold)}
footer{padding:9px 10px;gap:4px;border-top:1px solid var(--line);background:#071e242e;justify-content:space-between}
footer button{height:30px;font-size:12px;color:#d3e5df;padding:0 5px}
footer svg{width:14px;height:14px}
kbd{font:10px/14px monospace;border:1px solid #d3e5df66;border-radius:4px;padding:0 3px}
#params{padding:0 13px 12px;color:var(--foam);font-size:11px}
textarea{font:11px/1.6 Consolas,monospace;width:100%;height:77px;color:#fff6da;background:#04232c70;border:1px solid var(--line);resize:none;user-select:text;border-radius:8px;padding:6px;margin:4px 0 0}
@media(hover:hover){
 button:hover{background-color:#e9fff119;color:var(--gold)}
 #open:hover{background-color:#154653ed}
 label:hover{color:var(--gold)}
}
@media(min-width:681px) and (max-height:807px){
 section{padding:7px 0}
 .row{min-height:27px}
 .modes{gap:5px}
 .place{height:31px}
 header{padding-block:7px}
}
@media(max-width:680px),(max-height:590px){
 :host{right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top))}
 #panel{width:340px;max-height:min(43dvh,340px);border-radius:16px}
 header{padding:6px 10px 5px 14px}
 header strong{font-size:15px}
 #close{width:32px;height:32px}
 nav{display:flex;gap:3px;margin:0 12px 2px;background:#06293580;border-radius:9px;padding:3px}
 nav button{flex:1;min-height:30px;color:var(--foam)}
 section{margin:0 12px;padding:8px 0;border:0}
 section:not(.selected),h2,kbd{display:none}
 #places{grid-template-columns:repeat(3,1fr)}
 #train{grid-column:1/-1;height:37px}
 [data-view=mountain] svg,[data-view=westTown] svg,[data-view=tram] svg{display:none}
 .place{height:37px;gap:4px;font-size:12px}
 .row{min-height:33px}
 .segment button{height:29px;width:47px}
 [data-mode=weather] button{height:44px}
 footer{padding:5px 11px}
 footer button{min-height:33px}
}
@media(max-width:365px){.place svg{display:none}}
@media(max-width:354px){#places{grid-template-columns:1fr 1fr}#train{grid-column:1/-1;height:36px}.place{height:36px}}
@media(max-height:590px){#panel{max-height:calc(100dvh - 30px)}}
@media(prefers-reduced-motion:reduce){#panel{animation:none}*{transition:none!important}}
`

export function mountConsole({camera,controls,views,layers,playback}){
 const host=document.createElement('div')
 host.id='aonagi-console'
 const root=host.attachShadow({mode:'open'})
 const tabs=['视角','图层','氛围']
 root.innerHTML=`<style>${styles}</style>
 <button id="open" aria-controls="panel" aria-expanded="false" title="打开总控制台 · H 隐藏">${icon('sliders')}控制台</button>
 <aside id="panel" aria-label="总控制台" hidden>
  <header>${icon('boat')}<strong>青凪港</strong><small>总控制台</small>
   <button id="close" title="收起控制台 · Esc" aria-label="收起控制台">${icon('close')}</button>
  </header>
  <nav aria-label="控制台分区">${tabs.map((name,i)=>`<button aria-pressed="${i===0}">${name}</button>`).join('')}</nav>
  <section class="selected">
   <h2>视角预设</h2>
   <div id="places">${presets.map(p=>`<button class="place" data-view="${p.id}">${icon(p.icon)}${p.title}</button>`).join('')}
    <button id="train" title="单独控制电车与道口"></button>
   </div>
  </section>
  <section>
   <h2>场景图层</h2>
   ${layerOptions.map(([id,name])=>`<label class="row">${name}<input type="checkbox" role="switch" data-layer="${id}"></label>`).join('')}
  </section>
  <section>
   <h2>氛围与时间</h2>
   <div class="modes">
    <div class="row">天气
     <div class="segment" role="group" aria-label="天气" data-mode="weather">
      ${Object.entries(forecasts).map(([id,mode])=>`<button data-value="${id}">${icon(id)}${mode.label}</button>`).join('')}
     </div>
    </div>
    ${modes.map(([id,name,on])=>`<div class="row">${name}
    <div class="segment" role="group" aria-label="${name}" data-mode="${id}">
    ${['自动',on,'隐藏'].map((label,i)=>`<button data-value="${['auto','on','off'][i]}">${label}</button>`).join('')}
    </div></div>`).join('')}</div>
   <div class="speed"><button id="play"></button>
    <input id="rate" type="range" min="0.5" max="2" step="0.1" value="1" aria-label="动画速度">
    <output for="rate">1.0×</output>
   </div>
  </section>
  <footer>
   <button id="home" title="回到全景">${icon('home')}全景</button>
   <button id="export" aria-expanded="false" aria-controls="params">${icon('export')}导出视角</button>
   <button id="hide" title="按 H 或轻点画面恢复">${icon('hide')}隐藏<kbd>H</kbd></button>
  </footer>
  <div id="params" hidden>已输出到控制台，点选下方参数可复制<textarea readonly aria-label="当前视角参数"></textarea></div>
 </aside>`
 document.body.append(host)
 const find=s=>root.querySelector(s)
 const all=s=>[...root.querySelectorAll(s)]
 const compact=matchMedia('(max-width:680px),(max-height:590px)')
 const panel=find('#panel'),open=find('#open'),close=find('#close')
 const pressed=(button,active)=>button.setAttribute('aria-pressed',String(active))
 function expand(active){
  panel.hidden=!active
  open.hidden=active
  open.setAttribute('aria-expanded',String(active))
  if(active)panel.scrollTop=0
  ;(active?close:open).focus({preventScroll:true})
 }
 open.onclick=()=>expand(true)
 close.onclick=()=>expand(false)
 // The host is a sibling of the render canvas. Keep scrolling native inside it.
 for(const type of ['pointerdown','pointermove','pointerup','click','dblclick','wheel','touchstart','touchmove','touchend']){
  host.addEventListener(type,event=>event.stopPropagation(),{passive:true})
 }
 const tabsUI=all('nav button'),sections=all('section')
 tabsUI.forEach((tab,i)=>tab.onclick=()=>{
  tabsUI.forEach((button,j)=>pressed(button,j===i))
  sections.forEach((section,j)=>section.classList.toggle('selected',j===i))
 })
 const places=all('[data-view]')
 const params=find('#params'),exportView=find('#export'),area=find('textarea')
 function showParams(show){
  params.hidden=!show
  exportView.setAttribute('aria-expanded',String(show))
 }
 views.onSelect=id=>{
  showParams(false)
  places.forEach(button=>pressed(button,button.dataset.view===id))
 }
 views.onSelect('home')
 function visit(preset){
  if(preset.id==='tram')layers.railway.userData.cueArrival()
  if(preset.id==='westTown'&&layers.railway.visible)layers.railway.userData.cueWest()
  if(preset.id==='hillside'||preset.id==='hilltop')layers.railway.userData.cueHillside()
  views.go(preset)
  if(compact.matches)expand(false)
 }
 places.forEach((button,i)=>button.onclick=()=>visit(presets[i]))
 find('#home').onclick=()=>visit(presets[0])
 const train=find('#train')
 const closeup=find('[data-view=tram]')
 closeup.title='定位到青凪駅进站时刻，暂停时展示打开的车门'
 function updateTrain(){
  find('[data-view=westTown]').disabled=!layers.westTown.visible
  const hasPath=layers.westTown.visible&&layers.railway.visible&&layers.market.visible
  find('[data-view=hillside]').disabled=find('[data-view=hilltop]').disabled=!hasPath
  closeup.disabled=train.disabled=!layers.railway.visible
  train.innerHTML=playback.trainPaused?icon('play')+'继续电车':icon('pause')+'暂停电车'
 }
 updateTrain()
 train.onclick=()=>{playback.trainPaused=!playback.trainPaused;updateTrain()}
 for(const input of all('[data-layer]')){
  const layer=layers[input.dataset.layer]
  input.checked=layer.visible
  input.onchange=()=>{layer.visible=input.checked;updateTrain()}
 }
 for(const segment of all('[data-mode]')){
  const key=segment.dataset.mode
  const options=[...segment.children]
  const select=value=>{
   playback[key]=value
   options.forEach(button=>pressed(button,value===button.dataset.value))
  }
  select(playback[key])
  options.forEach(button=>button.onclick=()=>select(button.dataset.value))
 }
 const play=find('#play'),rate=find('#rate')
 function updatePlay(){
  play.innerHTML=playback.paused?icon('play')+'继续':icon('pause')+'暂停'
 }
 updatePlay()
 play.onclick=()=>{playback.paused=!playback.paused;updatePlay()}
 rate.oninput=()=>{
  playback.speed=rate.valueAsNumber
  find('output').value=playback.speed.toFixed(1)+'×'
 }
 area.onclick=()=>area.select()
 exportView.onclick=()=>{
  const position=camera.position.toArray(),target=controls.target.toArray()
  console.log('青凪港视角',{ 'camera.position':position,'controls.target':target,fov:camera.fov })
  const format=v=>v.map(n=>Number(n.toFixed(5))).join(', ')
  const values='position: ['+format(position)+'],\ntarget: ['+format(target)+'],\nfov: '+Number(camera.fov.toFixed(5))
  showParams(params.hidden||area.value!==values)
  area.value=values
  if(params.hidden)return
  params.scrollIntoView({block:'nearest'})
 }
 function hide(){host.hidden=!host.hidden}
 find('#hide').onclick=hide
 window.addEventListener('keydown',event=>{
  if(event.repeat||event.isComposing||event.metaKey||event.ctrlKey||event.altKey)return
  if(event.key.toLowerCase()==='h')hide()
  if(event.key==='Escape'&&!host.hidden&&!panel.hidden)expand(false)
 })
 // Touch users can restore a completely clean screen without a permanent handle.
 const canvas=controls.domElement
 let tap
 canvas.addEventListener('pointerdown',e=>{
  tap=host.hidden&&e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
 })
 canvas.addEventListener('pointermove',e=>{
  if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>5)tap=null
 })
 canvas.addEventListener('pointercancel',()=>tap=null)
 canvas.addEventListener('pointerup',e=>{
  if(host.hidden&&tap?.id===e.pointerId)hide()
  tap=null
 })
}
