import {scene,group,box,ball,cyl,rod,cable,face,bake,ticks,cream,white,gold,orange,ink,dark,teal} from './kit.js'

const butter=0xffd475, skin=0xffcea2, hair=0x593929

function boots(root){
 for(const side of [-1,1]){
  const boot=group(root,side*.102,0,side*.022,side*.14)
  cyl(boot,0x507585,0,.327,0,.066,.245,.078)
  cyl(boot,ink,0,.154,0,.071,.214,.082)
  cyl(boot,teal,0,.245,0,.088,.054)
  cyl(boot,cream,0,.257,0,.089,.014)
  box(boot,dark,0,.026,.032,.166,.052,.251,.023)
  ball(boot,ink,0,.084,.045,.081,.069,.122)
 }
}

function coat(g){
 // Flared hem, round shoulders, and a narrow turned-down collar.
 cyl(g,gold,0,.542,0,.222,.404,.164).scale.z*=.81
 cyl(g,orange,0,.351,0,.225,.024,.224).scale.z*=.81
 ball(g,butter,0,.704,0,.191,.104,.143)
 for(const side of [-1,1]){
  ball(g,cream,side*.068,.754,.102,.094,.038,.074).rotation.z=side*.31
 }
 for(const y of [.43,.533,.636])ball(g,cream,0,y,.18-(y-.34)*.116,.019)

 // One hand at the bag, the other turned palm up to catch the rain.
 rod(g,gold,[-.151,.697,0],[-.249,.501,.042],.079,.071)
 ball(g,gold,-.239,.519,.044,.075)
 rod(g,butter,[-.249,.501,.042],[-.173,.503,.162],.073,.078)
 rod(g,cream,[-.18,.503,.151],[-.165,.503,.175],.067)
 ball(g,skin,-.147,.503,.193,.054)
 rod(g,gold,[.148,.698,0],[.254,.567,.079],.078,.067)
 ball(g,gold,.254,.567,.079,.068)
 rod(g,butter,[.254,.567,.079],[.353,.621,.187],.067,.079)
 rod(g,cream,[.347,.618,.18],[.371,.631,.207],.067)
 ball(g,skin,.399,.643,.255,.067,.038,.061)
 ball(g,skin,.366,.665,.276,.03)
 cable(g,0x935835,[[.139,.763,-.029],[.133,.723,.112],[.031,.613,.162],[-.134,.455,.168]],.015)
 const bag=group(g,-.117,.431,.186,-.32)
 ball(bag,teal,0,0,0,.117,.078,.045)
 face(bag,teal,[[.077,0,0],[.166,.061,0],[.151,0,0],[.166,-.054,0]])
 ball(bag,white,-.055,.014,.04,.021)
 ball(bag,dark,-.058,.016,.052,.011)
}

function hood(g){
 // Measurements are relative to the neck pivot.
 ball(g,butter,0,.218,-.032,.277,.278,.269)
 ball(g,hair,0,.187,.063,.239,.226,.206)
 ball(g,skin,0,.158,.122,.206,.183,.164)
 for(const side of [-1,1]){
  ball(g,hair,side*.193,.177,.173,.039,.116,.052).rotation.z=side*.16
  ball(g,dark,side*.082,.159,.272,.021,.035,.013)
  ball(g,white,side*.082-.004,.172,.284,.006)
  ball(g,0xf18a72,side*.132,.113,.243,.035,.017,.01).rotation.y=side*.56
 }
 cable(g,0x8b4836,[[-.031,.103,.277],[0,.091,.277],[.031,.103,.277]],.007,8)
 for(const [x,y,angle] of [[-.133,.296,-.62],[-.03,.312,-.48],[.093,.308,.62]]){
  ball(g,hair,x,y,.213,.072,.089,.048).rotation.z=angle
 }
 ball(g,gold,0,.341,.133,.252,.066,.173)
 ball(g,butter,0,.362,.101,.244,.084,.16)
}

export function addResident(){
 // Stand behind the eastern edge of the puddle, on the slab at 0.85 + 0.10.
 const root=group(scene,-2.285,.95,-1.985,.085)
 root.name='Aonagi resident'
 boots(root)
 bake(root)
 const torso=group(root)
 coat(torso)
 bake(torso)
 const head=group(torso,0,.804,0)
 hood(head)
 bake(head)
 ticks.push(t=>{
  torso.position.y=.005*Math.sin(1.83*t)
  head.rotation.y=.11*Math.sin(.69*t)
  head.rotation.x=-.046+.026*Math.sin(1.17*t)
  head.rotation.z=.042*Math.sin(.92*t)
 })
 return root
}
