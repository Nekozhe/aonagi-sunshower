import {build} from 'esbuild'
import fs from 'node:fs'
const {outputFiles} = await build({entryPoints:['main.js'],minify:true,bundle:true,write:false,format:'iife',target:'es2020'})
fs.writeFileSync('青凪港.html',`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no"><title>青凪港 · 午后太阳雨</title>
<style>body{margin:0;overflow:hidden;background:#d5f5f5}canvas{display:block;touch-action:none;cursor:grab}canvas:active{cursor:grabbing}</style>
<body><!--${fs.readFileSync('node_modules/three/LICENSE','utf8')}--><script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body></html>`)
