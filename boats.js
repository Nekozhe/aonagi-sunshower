import {T,scene,group,box,ball,rod,cyl,ring,face,cable,label,lifesaver,cream,white,ink,red,orange,teal,wood,gold,metal,dark,pi,tau,pick,rand,bake,ticks,V,mesh} from './kit.js'
function fishingBoat(layer,x,z,ry,s,trim,name,mooring){
 const g=group(layer,x,0,z,ry)
 g.scale.setScalar(s)
 const rows=[[-2.58,.763,.675],[-1.85,.986,.676],[-.36,1.014,.704],[.94,.914,.764],[1.67,.766,.879],[2.3,.481,1.042],[2.96,.018,1.23]]
 for(let sign of [-1,1]){
  const ribs=rows.map(([u,w,h],i)=>[[u*.73,-.26,sign*w*.43],[u*.911,.101,sign*w*.81],[u*.941,.227,sign*w*.87],[u*.99,h-.114,sign*w*.98],[u,h-.021,sign*w],[u,h+.045,sign*w]])
  for(let i=0;i<ribs.length-1;i++){
   const a=ribs[i],b=ribs[i+1]
   for(let j=0;j<5;j++)face(g,[red,trim,white,ink,cream][j],[a[j],b[j],b[j+1],a[j+1]])
   rod(g,white,a[5],b[5],.054)
   face(g,0xe2cda8,[a[4],b[4],[b[4][0],b[4][1],0],[a[4][0],a[4][1],0]])
   if(i>=3){
    const A=a[5].slice(),B=b[5].slice()
    A[1]+=.41;B[1]+=.41
    rod(g,white,A,B,.026);rod(g,white,a[5],A,.025)
   }
  }
  for(let i of [-1.91,-.58,.92]){
   cable(g,wood,[[i-.24,.827,sign*.86],[i,.51,sign*1.08],[i+.24,.83,sign*.86]],.021)
   ring(g,dark,i,.478,sign*1.035,.191,.073)
  }
  const badge=group(g,1.706,.591,sign*.768,sign*.31+(sign<0?pi:0))
  label(badge,0,0,.025,1.13,.261,name,'#faf4e5','#18415c')
 }
 for(let sign of [-1,1]){
  face(g,cream,[[-2.58,.72,0],[-2.58,.72,.763*sign],[-2.35,.09,.61*sign],[-2.35,.09,0]])
  face(g,red,[[-2.35,.1,0],[-2.35,.1,.61*sign],[-1.88,-.26,.326*sign],[-1.88,-.26,0]])
 }
 rod(g,cream,[2.96,1.27,0],[2.65,.04,0],.039)
 box(g,white,-.31,.971,0,2.06,.682,1.476,.048)
 box(g,trim,-.328,1.227,0,2.136,.16,1.538)
 const glass=new T.MeshBasicMaterial({color:0x49788e,transparent:true,opacity:.28,depthWrite:false})
 box(g,ink,-.29,1.296,0,2.02,.089,1.391)
 box(g,wood,.447,1.43,0,.423,.26,1.37)
 box(g,ink,.433,1.667,-.287,.184,.271,.352)
 box(g,0x61e8ba,.337,1.67,-.287,.017,.197,.287)
 ring(g,wood,.17,1.641,.26,.183,.024).rotation.y=pi/2
 for(let j=0;j<3;j++)rod(g,metal,[.17,1.64,.26],[.17,1.64+.182*Math.sin(j*tau/3),.26+.182*Math.cos(j*tau/3)],.014)
 rod(g,metal,[.17,1.64,.26],[.41,1.482,.26],.036)
 box(g,0xc67339,-.47,1.474,.216,.451,.131,.459)
 box(g,wood,-.691,1.613,.216,.076,.391,.454)
 box(g,0xf9b329,-1.181,1.711,-.293,.13,.549,.312,.064)
 box(g,ink,-1.157,1.957,-.286,.157,.07,.341)
 for(let a of [-1,1]){
  box(g,glass,-.3,1.743,a*.697,1.969,.844,.052)
  box(g,0x345c6a,-.3,2.043,a*.729,1.947,.156,.042)
  for(let i=0;i<4;i++)box(g,white,-1.291+i*.665,1.733,a*.727,.071,.903,.101)
  box(g,glass,a*1.004-.304,1.724,0,.068,.839,1.343)
  for(let b of [-1,1])box(g,cream,a*1.004-.304,1.731,b*.216,.099,.928,.052)
 }
 box(g,white,-.29,2.19,0,2.344,.147,1.797,.048)
 box(g,trim,-.29,2.278,0,2.379,.077,1.822,.032)
 lifesaver(g,-.883,1.513,.799,.282)
 box(g,cream,-.876,2.394,0,.591,.21,.512)
 cyl(g,metal,-.876,2.674,0,.059,.48)
 cyl(g,white,-.876,2.882,0,.26,.183,.236)
 box(g,cream,-.876,3.029,0,.839,.103,.146)
 cyl(g,white,.067,3.32,0,.05,2.14,.028)
 cyl(g,ink,-1.2,3.24,-.404,.02,1.971,.012)
 ball(g,red,.067,4.414,0,.069)
 for(let y of [3.02,3.57])rod(g,white,[.067,y,-.67],[.067,y,.67],.031)
 for(let a of [-1,1]){
  rod(g,dark,[.067,4.085,0],[-2.35,1.92,a*.76],.012)
  rod(g,cream,[-2.35,.683,a*.76],[-2.35,1.931,a*.76],.036)
  box(g,a<0?teal:red,.067,3.115,a*.589,.125,.135,.122)
  rod(g,ink,[.067,3.873,0],[1.987,1.39,a*.601],.012)
 }
 face(g,orange,[[.067,4.19,0],[.067,3.783,0],[-.782,3.873,.148]])
 box(g,trim,-1.89,1.952,0,1.171,.079,1.65)
 for(let j=0;j<3;j++)box(g,j===2?gold:teal,-1.837,.791+j*.207,.196,.542,.199,.626)
 for(let j=0;j<4;j++)ball(g,j%2?white:orange,-2.432,.804,-.61+j*.39,.153)
 box(g,white,1.382,.898,0,.73,.146,.769)
 box(g,trim,1.382,.977,0,.674,.033,.686)
 cyl(g,metal,2.347,1.149,0,.113,.261)
 ring(g,wood,2.347,1.165,0,.163,.053,true)
 bake(g)
 const start=V(-2.47,.738,.4),end=V(...mooring)
 const rope=mesh(layer,new T.CylinderGeometry(.021,.021,1,7),new T.MeshLambertMaterial({color:wood}))
 ticks.push(t=>{
  g.position.y=.04*Math.sin(t*1.68+x)
  g.rotation.set(.031*Math.sin(1.55*t),ry+.012*Math.cos(t*.89),.023*Math.sin(t*1.4+z),'YXZ')
  const a=g.localToWorld(start.clone()),v=end.clone().sub(a)
  rope.position.lerpVectors(a,end,.5);rope.scale.y=v.length()
  rope.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
 })
}
export function fleet(){
 const layer=group(scene)
 fishingBoat(layer,-1.431,2.947,-.489,1.047,0x1785a6,'青 凪 丸',[-5.89,1.16,2.91])
 fishingBoat(layer,2.471,.429,.073,.774,0xdd4334,'日 和 丸',[1.38,1.17,-.65])
 for(let [x,z] of [[3,6.71],[4.67,5.537],[-3.987,7.217]]){
  let g=group(layer,x,0,z)
  ball(g,red,0,.055,0,.17,.19,.17)
  cyl(g,white,0,.093,0,.172,.075)
  ring(g,ink,0,.272,0,.049,.016)
  bake(g)
  ticks.push(t=>g.position.y=.04*Math.cos(1.5*t+x))
 }
 return layer
}
