import {T,group,box,cyl,rod,ring,ball,bake,cream,ink,metal,pi} from './kit.js'

// Local y is measured from the rail head. The seat backs sit inside z = ±.75.
const brass=0xc39255, chrome=0xb3c4bf, leather=0xc7663d, piping=0xffb262
const walnut=0x955531, enamel=0x437269

function bench(g,s){
 const row=group(g,0,0,s*.544,s>0?0:pi)
 for(const x of [-1.29,-.43,.43,1.29]){
  box(row,metal,x,.683,0,.064,.292,.293,.012)
  box(row,ink,x,.558,0,.124,.038,.326)
 }
 box(row,enamel,0,.84,0,3.06,.13,.36,.026)
 box(row,brass,0,.867,-.184,3.05,.024,.021)
 const back=group(row,0,1.151,.113)
 back.rotation.x=.124
 for(let j=-2;j<=2;j++){
  const x=j*.602
  box(row,leather,x,.953,-.033,.599,.142,.397,.046)
  box(row,piping,x,.954,-.231,.54,.013,.009)
  box(back,0xb75633,x,0,0,.599,.421,.108,.043)
  box(back,leather,x,.132,-.029,.595,.186,.084,.034)
  box(back,piping,x,.06,-.072,.546,.014,.009)
  box(back,walnut,x,.011,.055,.555,.018,.012)
  for(const dx of [-.139,.139])ball(back,walnut,x+dx,-.025,-.052,.014,.014,.007)
 }
 for(const x of [-1.537,1.537]){
  box(row,cream,x,1.01,-.012,.046,.397,.386,.021)
  box(row,walnut,x,1.209,-.012,.059,.051,.404,.024)
  rod(row,chrome,[x,1.207,.15],[x,1.401,.104],.021)
  rod(row,chrome,[x,1.401,.104],[x,1.401,-.224],.021)
 }
}

function cab(g,s){
 const end=group(g,2.55*s,0,0,s*pi/2)
 // Half-height bulkhead with an opening between the two sections.
 for(const a of [-1,1]){
  box(end,cream,a*.506,.892,0,.454,.704,.05,.018)
  box(end,walnut,a*.506,1.253,0,.468,.055,.073,.017)
 }
 const seat=group(end,-.269,0,.205)
 cyl(seat,ink,0,.722,0,.051,.37)
 cyl(seat,metal,0,.555,0,.139,.037)
 box(seat,enamel,0,.951,0,.376,.126,.305,.042)
 box(seat,enamel,0,1.158,-.117,.354,.434,.091,.039).rotation.x=-.08
 box(seat,walnut,0,1.365,-.132,.296,.037,.082,.015)

 box(end,enamel,0,.847,.531,1.388,.61,.213,.025)
 box(end,walnut,0,1.147,.485,1.413,.069,.315,.021)
 const desk=group(end,-.173,1.209,.496)
 desk.rotation.x=-.46
 box(desk,ink,0,0,0,.637,.081,.221,.023)
 for(const x of [-.188,0,.188]){
  cyl(desk,brass,x,.051,0,.077,.024,.077,24)
  cyl(desk,cream,x,.065,0,.061,.01,.061,24)
  for(let i=-4;i<=4;i++){
   const a=i*.479
   rod(desk,i===-4?0xb83322:ink,[x+.046*Math.sin(a),.072,.046*Math.cos(a)],[x+.055*Math.sin(a),.072,.055*Math.cos(a)],.002)
  }
  const angle=x*5.8+.226
  rod(desk,ink,[x,.076,0],[x+.043*Math.sin(angle),.076,.043*Math.cos(angle)],.004)
  cyl(desk,brass,x,.081,0,.009,.011)
 }
 for(const [i,c] of [0xed5b37,0xffc448,0x5cca95].entries())cyl(end,c,.211+i*.089,1.198,.499,.026,.041)
 cyl(end,ink,.508,1.217,.461,.082,.075)
 rod(end,chrome,[.508,1.24,.461],[.446,1.371,.365],.015)
 ball(end,0xbd4826,.446,1.371,.365,.047,.038,.035)
}

export function buildInterior(car){
 const g=group(car)
 // Floor strips and brass threshold markers.
 for(let i=-5;i<=5;i++)box(g,i%2?0xdba76e:0xe4b77e,0,.528,i*.136,6.39,.024,.133)
 for(const x of [-2.11,2.11])for(const s of [-1,1]){
  box(g,brass,x,.543,s*.692,.87,.008,.095)
  for(let j=-1;j<=1;j++)box(g,ink,x,.549,s*.692+j*.027,.83,.005,.009)
 }
 const lamp=new T.MeshBasicMaterial({color:0xffe397})
 box(g,cream,0,2.27,0,6.39,.046,1.5)
 for(const x of [-1.95,0,1.95]){
  box(g,brass,x,2.205,0,1.414,.09,.198,.024)
  box(g,lamp,x,2.126,0,1.339,.082,.161,.037)
 }
 const straps=[],batches=[]
 for(const s of [-1,1]){
  bench(g,s)
  cab(g,s)
  const z=s*.32
  rod(g,chrome,[-2.51,2.095,z],[2.51,2.095,z],.019)
  for(const x of [-1.537,0,1.537]){
   cyl(g,chrome,x,1.393,z,.02,1.706)
   for(const h of [.572,1.386,2.095])cyl(g,brass,x,h,z,.033,.055)
  }
  for(const x of [-2.482,2.482])cyl(g,chrome,x,2.166,z,.024,.163)
  for(const x of [-2.11,-1.247,-.767,-.287,.287,.767,1.247,2.11]){
   const pivot=group(car,x,2.095,z)
   cyl(pivot,brass,0,0,0,.033,.063).rotation.z=pi/2
   box(pivot,walnut,0,-.089,0,.039,.145,.019)
   box(pivot,brass,0,-.151,0,.054,.038,.031,.009)
   ring(pivot,0xffdc83,0,-.223,0,.073,.016)
   batches.push(bake(pivot))
   straps.push(pivot)
  }
 }
 // Local warm fill from the ceiling lights, layered onto the shared toon shading.
 // Keep the rest of the scene untouched. The bore shader attenuates this too.
 const cabin=bake(g),source=cabin.material,lit=source.clone()
 lit.customProgramCacheKey=()=>source.customProgramCacheKey()+'-interior'
 lit.onBeforeCompile=shader=>{
  source.onBeforeCompile(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight+=diffuseColor.rgb*vec3(.51,.31,.14);
   #include <opaque_fragment>`)
 }
 cabin.material=lit
 for(const mesh of batches)mesh.material=lit
 return straps
}
