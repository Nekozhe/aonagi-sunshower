import {T,scene,land} from './kit.js'
import {parts} from './studio-parts.js'
import {createWalk} from './walk.js'
import {presets} from './views.js'
import {forecasts} from './weather.js'
import {paths} from './ui.js'
import styles from './studio.css'

const art=`<svg id="scene" aria-hidden="true" viewBox="0 0 184 90">
 <circle cx="116" cy="49" r="26" fill="#ffd48a"/>
 <path d="M3 79Q37 47 64 57T118 58L184 45V90H4" fill="#397774"/>
 <path d="M10 83Q63 52 100 65T184 54V90H10" fill="#1b5059"/>
 <path d="M12 90Q56 63 108 72T184 64V90" fill="#22777b"/>
 <path d="M84 82l15-11 11-2 5-8h12l9 8 17 2 15 11" fill="#143e49"/>
 <path d="M111 65l5-31h9l5 31Z" fill="#fff8da"/>
 <path d="M114.5 45h12l1.5 10h-15ZM112 29l8.5-8 8.5 8Z" fill="#dc6946"/>
 <path d="M116 29h9v7h-9z" fill="#ffeabc"/>
 <path d="M113 36h15m-12-7v7m9-7v7m-4-15v-4m-1 47v-5" stroke="#173d49" stroke-width="2"/>
 <path d="M22 87q25-9 57-4t66 0l39-6v13H22" fill="#359590"/>
 <path d="M68 24q5-2 8 3 2-6 7-6m-34 16q4-1 7 2 1-4 5-5M36 77h22m8-3h12m58 3h16m-46 8h17" stroke="#fcf2cd" stroke-width="1.4"/>
</svg>`
const symbols={...paths,
 walk:'M15 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM5 13l2-4 5-1 4 5 4 1m-8-6-2 7 5 3 1 4m-6-7-2 4-4 2',
 fly:'M2 10 22 2l-8 20-3-9-9-3ZM11 13 22 2',
 eye:'M2 12q10-16 20 0-10 16-20 0ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 build:'M12 3 2 8l10 5 10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 movie:'M3 9h18v11H3zM3 9 2 5l18-3 1 4ZM7 4l3 4m4-5 3 4',
 cafe:'M3 8h14v6q0 5-7 5t-7-5ZM17 9h2a3 3 0 0 1 0 6h-2M2 22h18M6 5V2m5 3V2',
 path:'M9 3Q0 9 11 13t-5 8M15 3q-8 5 2 9t-1 9',
 down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',
 reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',
 solo:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10',
 focus:'M3 9V4h5m8 0h5v5M3 15v5h5m13-5v5h-5M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 top:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',
 leaf:'M4 20Q1 6 20 3 21 23 4 20ZM2 22 14 10',
 cross:'M6 3l12 12M18 3 6 15m6-6v13m-4-1h8',
 bounds:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M8 8h8v8H8Z'
}
const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[id]}"/></svg>`
const entries={
 westTown:['西侧老街','alley',['post','cafe','hillside','crossing','farm']],
 post:['青凪郵便局','post'],cafe:['喫茶・海風','cafe'],hillside:['紫阳花坂道','path'],
 crossing:['平交道口','cross'],farm:['农家小院','home'],
 market:['海滨早市','shop',['shop','stalls']],shop:['潮風干物店','shop'],stalls:['早市摊位','market'],
 railway:['青凪駅与铁道','train'],mountain:['翠岗与隧道','mountain'],
 quay:['港口与灯塔','tower'],boats:['渔船与浮标','boat']
}
const options={
 hillside:{stones:'踏步石板',wall:'乱石墙',ropes:'木桩绳栏',flowers:'花草与收边',carp:'鲤鱼旗',rack:'停车架'},
 farm:{vegetables:'菜园'},quay:{person:'雨衣小人',section:'海床剖面'},
 westTown:{post:'邮局',cafe:'喫茶店'},market:{stalls:'早市摊位',shop:'干物店'}
}
const extra={
 post:[[-25,5.1,3],[-26.964,2.43,-4.9]],cafe:[[-30.8,5,3.5],[-30.032,2.4,-4.9]],
 farm:[[-29.2,9.9,-9],[-30.9,4.59,-17.2]],crossing:[[-23.9,8.1,-7],[-25.02,4.05,-13.48]],
 boats:[[4.5,5.3,12],[.2,1,2.3]],shop:[[-16.25,4.55,2.5],[-14.9,2.55,-4.15]],
 stalls:[[-15.4,6.6,10],[-16,1.77,.4]]
}
const cameras=Object.fromEntries(presets.map(p=>[p.id,p]))
for(const [id,[position,target]] of Object.entries(extra))cameras[id]={id,position,target,fit:1.43}
const needs={
 hillside:['westTown','railway','market'],farm:['westTown','railway'],crossing:['westTown','railway'],
 cafe:['westTown'],post:['westTown'],shop:['market'],stalls:['market'],tram:['railway'],
 alley:['market'],tower:[],dive:['section']
}

export function mountConsole({camera,controls,views,layers,playback,home,renderer}){
 const nodes={...layers,...parts,quay:land}
 const host=document.createElement('div')
 host.id='aonagi-studio'
 const root=host.attachShadow({mode:'open'})
 document.body.append(host)
 const find=q=>root.querySelector(q)
 const button=(key,label,symbol,active=false)=>`<button data-action="${key}" class="${active?'active':''}" aria-pressed="${active}">${symbol?icon(symbol):''}${label}</button>`
 root.innerHTML=`<style>${styles}</style>
 <aside aria-label="场景控制台">
  <header>${art}<strong>青凪港</strong><small>AONAGI STUDIO</small>
   <button data-action="hide" aria-label="收起控制台" title="收起控制台 · Esc">${icon('close')}</button>
  </header>
  <nav>${button('hide','观赏','eye')}${button('direct','导演','movie')}${button('build','建造','build')}</nav>
  <main></main>
 </aside>
 <div id="top" class="bar"></div><div id="bottom" class="bar"></div>
 <button id="open" hidden data-action="open">${icon('sliders')} 控制台</button>`
 const open=new Set(['westTown'])
 let current='hillside',mode='build',solo=false,hidden=false,view=current
 const main=find('main')
 const all=(id)=>[...(needs[id]||[]),id]
 const visible=id=>all(id).every(k=>nodes[k]?.visible!==false)
 const show=id=>all(id).forEach(k=>{if(nodes[k])nodes[k].visible=true})
 const isSmall=()=>matchMedia('(max-width:800px)').matches
 const initial=home.clone(),origin=controls.target.clone()
 const bounds=new T.Box3Helper(new T.Box3(),0xffa530)
 bounds.visible=false
 bounds.material.depthTest=false
 bounds.material.transparent=true
 bounds.renderOrder=100
 scene.add(bounds)
 function measure(){
  bounds.box.setFromObject(nodes[current])
  if(current==='hillside')bounds.box.expandByObject(parts.carp)
  bounds.box.expandByScalar(.025)
  const {x,y,z}=bounds.box.getSize(new T.Vector3())
  return [x,y,z].map(n=>n.toFixed(2)).join(' × ')
 }
 function frame(){
  camera.clearViewOffset()
  home.copy(initial)
  if(hidden||host.hidden)return
  const box=find('aside').getBoundingClientRect()
  if(!isSmall())home.sub(origin).multiplyScalar(innerWidth/(innerWidth-box.right)).add(origin)
  camera.setViewOffset(innerWidth,innerHeight,isSmall()?0:-box.right/2,isSmall()?(innerHeight-box.top+50)/2:0,innerWidth,innerHeight)
 }
 function go(id){
  let p=cameras[id]
  if(solo&&id==='hillside')p={...p,position:[-20.65,9,4.2],target:[-22.45,2.05,-7.1]}
  if(solo&&id==='quay')p={...p,position:[-4,14,24],target:[0,2,-1]}
  if(id==='hillside'||id==='hilltop')layers.railway.userData.cueHillside()
  if(id==='tram')layers.railway.userData.cueArrival()
  if(id==='westTown')layers.railway.userData.cueWest()
  const available=hidden||isSmall()?innerWidth:innerWidth-find('aside').getBoundingClientRect().right
  views.go({...p,fit:(p.fit??1.27)*innerWidth/available})
 }
 function choose(id){
  current=id
  show(id)
  go(id)
 }
 function row(id,child=false,last=false){
  const [label,symbol,kids]=entries[id],on=visible(id)
  const eye=id==='quay'||id==='hillside'
   ?`<button class="eye" data-action="select-${id}" aria-label="聚焦${label}" title="聚焦${label}">${icon('focus')}</button>`
   :`<button class="eye" data-action="toggle-${id}" aria-label="${on?'隐藏':'显示'}${label}" title="${on?'隐藏':'显示'}${label}">${icon(on?'eye':'hide')}</button>`
  return `<div class="row${child?' child':''}${last?' last':''}${current===id?' selected':''}${on?'':' off'}">
  ${kids?`<button class="caret" data-action="expand-${id}" aria-label="展开或收起${label}" aria-expanded="${open.has(id)}">${icon(open.has(id)?'down':'right')}</button>`:child?'':'<span class="space"></span>'}
  <button class="name" data-action="select-${id}">${icon(symbol)}${label}</button>${eye}</div>`+
  (kids&&open.has(id)?kids.map((k,i)=>row(k,true,i===kids.length-1)).join(''):'')
 }
 function switches(items){
  return '<div class="grid">'+Object.entries(items).map(([k,v])=>{
   const on=visible(k)
   return `<button role="switch" aria-checked="${on}" class="toggle ${on?'active':''}" data-action="toggle-${k}">${v}<i></i></button>`
  }).join('')+'</div>'
 }
 function builder(){
  return `<h3>场景分区<button data-action="restore">${icon('reset')}恢复显示</button></h3>
  ${['westTown','market','railway','mountain','quay','boats'].map(id=>row(id)).join('')}
  <footer><div class="info"><b>${entries[current][0]}</b><span class="badge">${!visible(current)?'已隐藏':solo?'单独查看':'已选中'}</span></div>
   ${visible(current)?switches(options[current]||{}):''}
   ${bounds.visible?'<div class="size">X / Y / Z　'+measure()+'</div>':''}
   <div class="actions"><button class="primary" data-action="focus">${icon('focus')}${visible(current)?'聚焦':'显示并聚焦'}</button>
    ${button('solo',solo?'退出单独查看':'单独查看','solo',solo)}
    <button class="bound ${bounds.visible?'active':''}" aria-label="显示分区边界与尺寸" title="显示分区边界与尺寸" data-action="bounds" aria-pressed="${bounds.visible}">${icon('bounds')}</button>
   </div>
  </footer>`
 }

 function director(){
  return `<h3>镜头预设</h3>
  <div class="options">${presets.map(p=>button('view-'+p.id,p.title.replace('翠岗隧道与登山道','翠岗登山道').replace('西侧老街与铁道','西侧老街'),p.icon,p.id===view)).join('')}</div>
  <h3>天气</h3><div class="options">${Object.entries(forecasts).map(([k,v])=>button('weather-'+k,v.label,k,k===playback.weather)).join('')}</div>
  <h3>动画速度</h3><div class="options compact">${[.5,1,2].map(n=>button('speed-'+n,n+' ×',null,n===playback.speed)).join('')}</div>
  <h3>场景动态</h3><div class="options">${button('train',playback.trainPaused?'继续电车':'暂停电车','train',playback.trainPaused)}
  ${button('pause',playback.paused?'继续动画':'暂停动画',playback.paused?'play':'pause',playback.paused)}</div>
  ${switches({sky:'雨丝海鸥',section:'水下剖面',person:'雨衣小人',boats:'渔船浮标'})}`
 }
 function bars(){
  const w=playback.weather
  find('#top').innerHTML=button('walk','第一视角','walk',true)+'<span></span>'+button('cycle',forecasts[w].label,w)+'<span></span>'+button('pause',playback.paused?'播放':'暂停',playback.paused?'play':'pause')
  find('#bottom').innerHTML=button('view-home','全景','panorama',view==='home')+
   button('view-hillside','坂道近景','path',view==='hillside')+button('view-hilltop','俯视','top',view==='hilltop')
 }
 function render(){
  for(const b of root.querySelectorAll('nav button')){
   const active=b.dataset.action===mode
   b.classList.toggle('active',active)
   b.setAttribute('aria-pressed',active)
  }
  const pos=main.scrollTop
  main.innerHTML=mode==='build'?builder():director()
  main.scrollTop=pos
  bars()
 }
 function collapse(value){
  hidden=value
  find('#open').hidden=!value
  for(const k of ['aside','#top','#bottom'])find(k).hidden=value
  frame()
 }
 function switchView(id){
  if(!['hilltop','hillside'].includes(id)||current!=='hillside')solo=false
  if(id==='hilltop'||id==='hillside'){
   current='hillside'
   show(current)
   open.add('westTown')
  }else if(entries[id]){
   current=id
   show(id)
  }else if(id!=='home')show(id)
  go(id)
 }
 let previousMode
 const walk=createWalk({root,icon,camera,controls,views,playback,layers,parts,leave(){
  solo=previousMode.solo
  bounds.visible=previousMode.bounds
  view=previousMode.view
  collapse(previousMode.hidden)
  render()
 }})
 function enterWalk(){
  if(walk.active)return
  previousMode={solo,bounds:bounds.visible,view,hidden}
  solo=false
  bounds.visible=false
  collapse(true)
  find('#open').hidden=true
  walk.enter()
 }
 function act(action){
  const [key,id]=action.split('-')
  switch(key){
   case 'walk':enterWalk();return
   case 'hide': collapse(true);break
   case 'open':collapse(false);break
   case 'build':case 'direct':
    mode=key;main.scrollTop=0;solo=false;bounds.visible=false;break
   case 'expand':if(open.has(id))open.delete(id);else open.add(id);break
   case 'select':choose(id);break
   case 'focus':choose(current);break
   case 'toggle':
    if(visible(id))nodes[id].visible=false
    else show(id)
    if(!visible(current)){solo=false;bounds.visible=false}
    break
   case 'restore':
    solo=false;bounds.visible=false
    for(const k of [...Object.keys(entries),...Object.keys(parts),'sky','person','section'])nodes[k].visible=true
    break
   case 'solo':
    solo=!solo
    if(solo)choose(current)
    break
   case 'bounds':
    show(current)
    bounds.visible=!bounds.visible
    break
   case 'view':switchView(id);break
   case 'pause':playback.paused=!playback.paused;break
   case 'train':playback.trainPaused=!playback.trainPaused;break
   case 'speed':playback.speed=Number(id);break
   case 'cycle':{
    const keys=Object.keys(forecasts)
    playback.weather=keys[(keys.indexOf(playback.weather)+1)%keys.length]
    break
   }
   case 'weather':playback.weather=id;break
  }
  render()
  if(['select','bounds'].includes(key)&&!hidden)main.scrollTop=main.scrollHeight
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]')
  if(!b)return
  const key=b.dataset.action,byKeyboard=e.detail===0
  act(key)
  if(byKeyboard)find('[data-action="'+key+'"]')?.focus()
 })
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.defaultPrevented||walk.active)return
  if(e.code==='KeyV'&&!host.hidden){enterWalk();return}
  if(e.code==='KeyH')host.hidden=!host.hidden
  if(e.key==='Escape'){
   if(host.hidden)host.hidden=false
   else if(solo)act('solo')
   else collapse(!hidden)
  }
  if(e.code==='KeyH'||e.key==='Escape')frame()
 })
 window.addEventListener('resize',()=>{
  if(walk.active){initial.copy(home);return}
  initial.copy(camera.position)
  origin.copy(controls.target)
  frame()
  if(!hidden)go('home')
 })
 views.onSelect=id=>{
  view=id
  if(id==='home'){solo=false;bounds.visible=false}
  if(mode==='direct'||id==='home')render()
  else bars()
 }
 playback.paused=true
 frame()
 render()
 choose(current)
 views.update(1)
 controls.update()
 if(document.body.hasAttribute('data-walk')||location.hash==='#walk')enterWalk()

 // Hide sibling branches during both shadow and color passes. Restore before
 // the next tick so train timing and adjoining terrain see the actual layers.
 const muted=[]
 let previous=''
 return {
  walk,
  before(){
   const key=solo?current:''
   if(key!==previous){
    renderer.shadowMap.needsUpdate=true
    previous=key
   }
   if(!solo)return
   const keep=new Set([nodes[current],bounds])
   if(current==='hillside'){
    keep.add(parts.carp)
    // These plants are rooted on the neighboring railway deck.
    if(parts.bank.visible){muted.push(parts.bank);parts.bank.visible=false}
   }
   const ancestors=new Set()
   for(const node of keep)for(let p=node.parent;p;p=p.parent)ancestors.add(p)
   function prune(branch){
    for(const o of branch.children){
     if(!o.visible||o.isLight||keep.has(o))continue
     if(ancestors.has(o))prune(o)
     else{muted.push(o);o.visible=false}
    }
   }
   prune(scene)
  },
  after(){
   for(const o of muted)o.visible=true
   muted.length=0
  }
 }
}