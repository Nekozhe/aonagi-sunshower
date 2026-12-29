import {town,market,railway} from './layout.js'

// Walkable footprints in world X/Z. Streets overlap at corners for free diagonal
// movement. Buildings, fixtures and the quay edges leave room for the camera.
const {pavement}=market,board=railway.head-.02
const streets=[
 [-34.64,-22.48,-2.68,.53],      // waterfront
 [-25.41,-9,-3.5,-.56],          // market street
 [-23.61,-22.66,-1.1,2.92],      // around the stall awnings
 [-22.85,-9,2.19,3.14],
 [-9.96,-8.75,-2.95,3.10],
 [-9.62,-5.98,-3.31,-1.24],
 [-8.99,7.96,-2.64,-1.24],       // diner and harbour
 [-8.96,-5.95,-1.79,5.84],
 [1.18,7.72,-4.39,-1.5],
 [6.27,8.42,-2.4,2.15]
]
const obstacles=[
 [-34.78,-31.74,-2.40,-.73],[-29,-28.54,-1.03,-.42],
 [-23.25,-22.71,-.71,-.19],[-21.84,-21.24,-1.04,-.32],
 [-10.31,-9.70,-1.05,-.42],[-9.67,-9.14,2.19,2.84],
 [-19.06,-18.47,2.19,2.84],[-7.68,-7.12,-1.86,-1.24],
 [-8.54,-6.39,1.12,1.69],[-8.46,-6.46,2.82,3.91],
 [-8.96,-5.9,4.33,5.36],[-6.91,-5.9,-.47,.72],
 [-5.52,-4.58,-2.84,-1.85],[-2.71,-1.06,-2.79,-1.54],
 [.96,1.82,-2.84,-1.86],[3.32,5.21,-3.34,-1.69],
 [1.30,2.98,-4.4,-2.82]
]
const inside=(x,z,[l,r,n,s])=>x>=l&&x<=r&&z>=n&&z<=s
export function onTracks(x,z){return Math.abs(x-town.crossing)<1.11&&z < -11.92 && z > -15.33}

export function floorAt(x,z,slope){
 if(z<=-14.73){
  if(inside(x,z,[-34.19,-25,-15.25,-14.95]))return board
  if(inside(x,z,[-16.6,-15.3,-16.66,-14.73])||
     inside(x,z,[-16.6,-7.38,-15.35,-14.73]))return railway.platform
 }
 if(z<=-15.33){
  if(inside(x,z,[-26.02,-24.20,-18.72,-15.33])||
     inside(x,z,[-24.95,-17.92,-16.67,-15.88]))return board
  if(inside(x,z,[-17.92,-16.6,-16.66,-15.73]))
   return board+(railway.platform-board)*(x+17.92)/1.32
  return null
 }
 if(z<=-11.92)return Math.abs(x-town.crossing)<.78?board:null
 if(z<=-3.5){
  // The sliding doors open on approach. Leave clearance at the wooden jambs.
  const dx=Math.abs(x-(market.x+2.42))
  if((dx<.52&&z>=-5.3)||(dx<2.05&&z>=-5.31&&z<=-4.99))
   return pavement+Math.min(.122,Math.max(0,(-z-3.68)*.45))
  return slope(x,z)
 }
 if(!streets.some(rect=>inside(x,z,rect)))return null
 if(obstacles.some(rect=>inside(x,z,rect)))return null
 if(Math.hypot(x-7.51,z-.86)<.926)return null
 return pavement
}

export function placeAt(x,z){
 if(z<=-14.73&&!onTracks(x,z))return x<-26?'农家小院':x<-23?'后山小路':'青凪駅'
 if(z<=-11.92)return '西街道口'
 if(z<=-3.5&&x<-17.7)return '紫阳花坂道'
 if(x<-23)return '西侧老街'
 if(x<-9)return z< -3.5?'潮風干物店':z>.1?'海滨早市':'早市前街'
 if(x>6)return '红白灯塔'
 return z>-.95?'青凪栈桥':'青凪食堂'
}
