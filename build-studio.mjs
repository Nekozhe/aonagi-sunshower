import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'

// Prototype-only entry and batch boundaries. Fail loudly if a source anchor moves.
const hooks={
 'main.js':[
  ["from './ui.js'","from './studio.js'"],
  ['if(!capture)mountConsole({camera,','const studio=!capture&&mountConsole({camera,home,renderer,'],
  ['const near=T.MathUtils.clamp','const near=camera.userData.walking ? .055 : T.MathUtils.clamp'],
  [' views.reset()\n}', ' if(!camera.userData.walking)views.reset()\n}'],
  [' controls.target.clamp(', ' if(!studio?.walk?.update(elapsed)){\n controls.target.clamp('],
  [' controls.update()\n fitDepth()', ' controls.update()\n }\n fitDepth()'],
  ['renderer.render(scene,camera)','studio?.before?.();renderer.render(scene,camera);studio?.after?.()']
 ],
 'ui.js':[['const paths={','export const paths={']],
 'shop.js':[
  ['  const leaf=group(g,s*.557,0,1.338)',`  piece(g,s<0?'leftDoor':'rightDoor',panel=>{
  const leaf=group(panel,s*.557,0,1.338)`],
  ['  box(leaf,brass,-s*.300,.924,.119,.018,.143,.016)','  box(leaf,brass,-s*.300,.924,.119,.018,.143,.016)\n  })']
 ],
 'westTown.js':[
  [' cafe(p,r)\n'," piece(p,'cafe',g=>cafe(g,r))\n"],
  [' postOffice(p,r)\n'," piece(p,'post',g=>postOffice(g,r))\n"],
  [' homestead(yard,makeRng(7945))'," piece(yard,'farm',g=>homestead(g,makeRng(7945)))"],
  [' vegetableBeds(p,r)\n'," piece(p,'vegetables',g=>vegetableBeds(g,r))\n"],
  [' footCrossing(p,railway)\n'," piece(p,'crossing',g=>footCrossing(g,railway))\n"],
  [' buildPath(approach,true)\n cycleRack(approach)',` piece(approach,'hillside',g=>{
  buildPath(g,true)
  piece(g,'rack',q=>cycleRack(q))
 })`]
 ],
 'market.js':[
  ['shop(town,r).getWorldPosition',"piece(town,'shop',g=>shop(g,r)).getWorldPosition"],
  ['catchFlags(pennant,-5.426,-3.76,.608)',"piece(pennant,'carp',g=>catchFlags(g,-5.426,-3.76,.608))"],
  ['stalls.forEach((args,i)=>stall(town,r,i,...args))',"piece(town,'stalls',g=>stalls.forEach((args,i)=>stall(g,r,i,...args)))"]
 ],
 'hillsidePath.js':[
  [' const facets=shape(p,rows,wornEdges(joined?path:localPath))',` const facets=shape(p,rows,wornEdges(joined?path:localPath))
 if(joined)p.userData.walkSurface=(x,z)=>{
  const [l,r]=bounds(path,-z)
  return x>=l+.115 && x<=r-.115 ? height(facets,x,-z) : null
 }`],
  [' // A pair of bushes',' function verge(p){\n // A pair of bushes'],
  [' grass(p,r,x,d,deck,r(.681,1.114))\n }',` grass(p,r,x,d,deck,r(.681,1.114))
 }
 }
 if(joined)piece(p,'bank',verge)
 else verge(p)`],
  [' tread(p,facets,joined)\n'," if(joined)piece(p,'stones',g=>tread(g,facets,true))\n else tread(p,facets,false)\n"],
  ['if(joined)retainingWall(p)',"if(joined)piece(p,'wall',retainingWall)"],
  [' rails(p,facets,joined)\n planting(p,facets,joined)',` if(joined){
  piece(p,'ropes',g=>rails(g,facets,true))
  piece(p,'flowers',g=>planting(g,facets,true))
 }else{
  rails(p,facets,false)
  planting(p,facets,false)
 }`]
 ]
}
const prototype={name:'studio',setup(builder){
 builder.onLoad({filter:/\.js$/},({path:file})=>{
  const name=path.basename(file)
  if(!Object.hasOwn(hooks,name)||file.includes('node_modules'))return
  let contents=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
  for(const [anchor,value] of hooks[name]){
   if(contents.split(anchor).length!==2)throw Error(name+' — check '+anchor)
   contents=contents.replace(anchor,value)
  }
  if(contents.includes('piece(')){
   const dir=path.basename(path.dirname(file))==='districts'?'..':'.'
   contents="import {piece} from '"+dir+"/studio-parts.js'\n"+contents
  }
  return {contents}
 })
}}
const {outputFiles}=await build({entryPoints:['main.js'],bundle:true,minify:true,write:false,
 format:'iife',target:'es2020',plugins:[prototype],loader:{'.css':'text'}})
const html=`<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>青凪港 · 场景控制台</title><style>body{margin:0;overflow:hidden;background:#d5f5f5}
canvas{display:block;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}</style>
<body><!--${fs.readFileSync('node_modules/three/LICENSE','utf8')}--><script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`
fs.writeFileSync('青凪港-控制台原型.html',html)
fs.writeFileSync('青凪港-自由漫游.html',html.replace('<body>','<body data-walk>').replace('· 场景控制台','· 自由漫游'))
