import {T,land as P,group,box,ball,rod,cyl,ring,face,cable,label,rail,lifesaver,cream,white,ink,red,orange,teal,wood,gold,metal,dark,pi,tau,pick,rand} from './kit.js'
const slate=0x34546a,beam=0x704432
export function bush(x,y,z,r){
 for(let i=0;i<7;i++){
  let a=i*tau/7,s=r*rand(.43,.8)
  ball(P,pick([0x4a9669,0x7fba58,0xa9c94c,0x478355,0x659d43]),x+Math.cos(a)*r*.53,y+rand(-.1,.27)*r,z+Math.sin(a)*r*.53,s,s*.86,s,0).rotation.y=a
 }
}
export function tree(x,y,z,r,parent=P){
 const h=rand(1.77,2.66)*r
 cyl(parent,wood,x,y+h/2,z,r*.17,h,.082)
 for(let i=0;i<10;i++){
  let a=i*2.4,k=Math.sqrt(i/10),u=x+Math.cos(a)*r*k,v=z+Math.sin(a)*r*k,t=y+h+r*(1-k)*1.53
  if(i%3===0)rod(parent,wood,[x,y+h*.41,z],[u,t,v],.069)
  ball(parent,pick([0x5c9646,0x68a14a,0x407d53,0x2b745b]),u,t-.24*r,v,.81*r,.73*r,.78*r,1)
  for(let j=0;j<4;j++){
   let b=j*1.57,s=rand(.33,.62)*r
   ball(parent,pick(i<6?[0xb2ce50,0x8abd44,0x90be4e,0x669e48]:[0x72af54,0x498c44,0x599549]),u+Math.cos(b)*r*.44,t+r*rand(.02,.49),v+Math.sin(b)*r*.44,s,s*.83,s,0).rotation.y=b
  }
 }
}
export function roof(g,y,w,d,r,c){
 const len=Math.hypot(r,d/2),angle=Math.atan2(r,d*.5)
 for(let sign of [-1,1]){
  const q=group(g,0,y+r/2,sign*d/4)
  q.rotation.x=sign*angle
  box(q,c,0,0,0,w,.165,len)
  box(q,ink,0,-.068,sign*len*.5,w+.04,.14,.114)
  for(let i=-w*.5;i<w*.5+.05;i+=.221)box(q,c,i,.097,0,.042,.067,len+.04)
  for(let j=1;j<len/.42;j++)box(q,0x1c394d,0,.084,j*.42-len*.5,w,.006,.013)
  for(let s of [-1,1])box(q,cream,s*w/2,-.026,0,.066,.15,len+.074)
 }
 rod(g,c,[-w/2-.07,y+r+.08,0],[w/2+.07,y+r+.08,0],.123,.123,10)
 for(let s of [-1,1])face(g,cream,[[s*(w/2-.25),y-.02,-d/2],[s*(w/2-.25),y+r,0],[s*(w/2-.25),y-.02,d/2]])
}
function windowPane(g,x,y,z,w,h,n=3,c=beam,open=false){
 const q=group(g,x,y,z)
 if(!open){
  box(q,pick([0x416477,0x2a5261,0x296274]),0,0,0,w,h,.064)
  face(q,0x779c9f,[[-w*.5,h*.45,.034],[w*.49,h*.45,.034],[-w*.22,-h*.46,.034],[-w*.5,-h*.46,.034]])
 }
 for(let k=0;k<=n;k++)box(q,c,w*(k/n-.5),0,.065,.056,h,.08)
 for(let s of [-1,1])box(q,c,0,s*h*.5,.062,w+.14,.074,.119)
 box(q,c,0,h*.21,.07,w,.038,.056)
}
function cottage(x,y,z,w,d,h,rot,c,wall){
 const g=group(P,x,y,z,rot)
 box(g,wall,0,h/2,0,w,h,d)
 box(g,0x576469,0,.21,0,w+.06,.4,d+.06)
 for(let sign of [-1,1]){
  box(g,wood,sign*(w/2-.06),h*.51,d/2,.084,h,.099)
  for(let j=0;j<(h>2.55?2:1);j++)windowPane(g,sign*w*.222,h-.62-j*1.26,d/2+.018,w*.29,.678,2,ink)
  const s=group(g,w/2,h-.68,d*.16,sign*pi/2)
  if(sign===1)windowPane(s,0,0,0,d*.47,.68,2,ink)
 }
 roof(g,h,w+.48,d+.56,d*.32,c)
 box(g,0xaab4a7,-w*.32,h+.51,-.07,.34,.93,.37)
 box(g,ink,-w*.32,h+.98,-.07,.47,.1,.47)
}
function counter(g){
 box(g,0xe5c9a1,0,.044,.1,5.45,.1,3.29)
 box(g,0xffdeb0,0,1.09,-1.47,5.45,2.17,.12)
 box(g,wood,0,.43,.25,4.8,.78,.7)
 box(g,beam,0,.84,.25,4.93,.09,.78)
 for(let i=0;i<7;i++){
  const x=i*.67-2.08
  cyl(g,beam,x,.34,1,.052,.58);cyl(g,0xd96539,x,.64,1,.196,.096)
  cyl(g,white,x,.94,.41,.073,.135)
  cyl(g,cream,x,.902,.18,.14,.048)
  if(i%2===1){
   cyl(g,ink,x,1.88,.59,.014,.65)
   cyl(g,red,x,1.55,.59,.245,.164,.094)
   ball(g,new T.MeshBasicMaterial({color:0xffd178}),x,1.463,.59,.13,.092,.13)
  }
 }
 for(let j=0;j<2;j++){
  box(g,beam,0,.71+j*.5,-1.24,5,.063,.39)
  for(let i=0;i<22;i++)cyl(g,pick([teal,white,red,orange]),-2.31+i*.221,.87+j*.5,-1.15,.071,rand(.19,.35),.05,7)
 }
 label(g,0,1.82,-1.36,3.82,.48,'刺 身 定 食     •     海 鮮 丼     •     焼 魚','#383f39','#ffedce')
}
function shop(){
 const g=group(P,-3.36,.96,-4.46)
 box(g,0xffedcc,0,3.073,0,5.55,1.85,3.5)
 box(g,0x69aba6,0,2.31,0,5.64,.33,3.6)
 for(let i=0;i<12;i++)box(g,0xe3c8a0,0,2.45+i*.128,0,5.565,.014,3.515)
 counter(g)
 box(g,teal,0,.283,1.7,5.5,.55,.14)
 for(let s of [-1,1]){
  box(g,0x42847c,s*2.717,1.12,-.637,.12,2.24,2.18)
  box(g,teal,s*2.717,.31,.967,.12,.62,1.59)
  const a=group(g,2.775*s,0,1.068,s*pi/2)
  windowPane(a,0,1.354,0,1.31,1.51,3,beam,true)
  windowPane(a,1.037,3.19,0,1.78,.922,4,teal)
  for(let z of [-1.75,1.75])box(g,beam,s*2.73,2,z,.145,4,.141)
 }
 for(let x of [-1.79,0,1.79])windowPane(g,x,3.21,1.76,1.39,1.09,3,teal)
 box(g,wood,0,2.58,1.96,5.61,.12,.552);rail(g,-2.75,2.637,2.182,5.5,.46,teal,20)
 for(let x of [-1.72,1.72])windowPane(g,x,1.32,1.746,1.9,1.55,4,beam,true)
 box(g,0xd7b587,0,.29,1.78,1.42,.66,.215)
 box(g,beam,0,1.09,1.92,1.44,2.17,.081)
 for(let a of [-1,1])windowPane(g,a*.321,1.25,1.985,.541,1.42,2,wood)
 for(let i=0;i<19;i++){
  const x=(i-9)*.31,c=i%2?cream:0xe4472d
  box(g,c,x,2.292,2.184,.31,.076,1.04).rotation.x=.36
  box(g,c,x,1.987,2.65,.31,.26,.063)
  ball(g,c,x,1.864,2.65,.155,.089,.036)
 }
 for(let j=0;j<3;j++){
  box(g,0x175572,(j-1)*.462,1.598,2.19,.442,.59,.045)
  label(g,(j-1)*.462,1.61,2.218,.411,.399,['海','の','家'][j],'#175572','#fffdec')
 }
 roof(g,4,6.05,4.26,1.13,slate)
 box(g,ink,0,3.56,2.016,3.86,.862,.185)
 label(g,0,3.56,2.12,3.73,.76,'青 凪 食 堂','#fff0ce','#174758')
 box(g,red,2.957,3.02,1.94,.636,2.26,.23)
 label(g,2.957,3.02,2.07,.591,2.184,'海|鮮|丼','#d53b20','#fff5df')
 for(let s of [-1,1]){
  const x=s*2.421
  cyl(g,ink,x,1.779,2.483,.013,.719)
  ball(g,red,x,1.406,2.483,.205,.277,.205)
  for(let j of [-1,1])cyl(g,dark,x,1.411+j*.265,2.483,.123,.067)
  for(let j=-2;j<3;j++)ring(g,0xbc3e25,x,1.406+j*.069,2.483,.205-j*j*.006,.009,true)
 }
 cyl(g,ink,-2,5.42,-.39,.021,1.58)
 for(let i=0;i<4;i++)box(g,ink,-2,6.09-i*.15,-.39,.83-.123*i,.017,.022)
}
function vending(x,z){
 const g=group(P,x,.96,z)
 box(g,red,0,1,0,1.15,2,.77,.052)
 box(g,cream,0,1.422,.403,1.03,.944,.035)
 for(let j=0;j<3;j++){
  box(g,ink,0,1.035+j*.285,.447,.99,.069,.065)
  for(let i=0;i<7;i++){
   let x=i*.134-.4
   cyl(g,pick([red,gold,0x2699a7,0x2863b3]),x,1.183+j*.285,.46,.046,.183,.04,8)
   cyl(g,white,x,1.18+j*.285,.46,.047,.064,.047,8)
   ball(g,teal,x,1.042+j*.285,.482,.019)
  }
 }
 label(g,-.139,.778,.4,.742,.281,'ラムネ','#bf2819','#ffebcb')
 box(g,ink,.386,.74,.403,.21,.29,.068);box(g,ink,0,.281,.404,.92,.213,.044)
}
export function village(verge){
 box(P,0x80867e,1.7,1.58,-6.93,14.55,1.38,4.01)
 for(let i=0;i<12;i++)for(let j=0;j<3;j++)box(P,0x989b8d,.054+i*.744,1.143+j*.433,-4.893,.72,.408,.176)
 for(let j=0;j<7;j++)box(P,0xc9bda7,2.151,1+j*.197,-3.072-j*.291,1.27,.22,.306)
 shop();vending(.34,-3.043)
 cottage(4.1,2.27,-6.46,2.78,2.28,2.82,.04,0xad4632,cream)
 cottage(.52,2.27,-6.63,2.22,2.46,1.91,-.13,slate,0xf2ce88)
 cottage(7.41,2.27,-7,2.29,2.289,1.86,.1,0x32637a,white)
 cottage(-7.57,.958,-5.58,2.112,2.36,2.93,-.16,0xa44737,cream)
 for(let x=-8.15;x<8.5;x+=1.164)tree(x,x<-5.5?.96:2.27,-8.107,rand(.68,1.34)*(x < -5.5?.74:.47))
 // Keep the shared random sequence, but bake the west tree with its district.
 tree(-9.45,.95,-5.285,.515,verge)
 for(let [x,y,z,s] of [[6.14,2.26,-5.49,.848],[1.86,2.26,-6.03,.726],[8.15,1,-3.35,.681],[-5.13,2.28,-7.44,.58]])tree(x,y,z,s)
 for(let x=3;x<8.67;x+=.51)bush(x,2.44,-5.05,rand(.26,.53))
 for(let j=0;j<8;j++)bush(8.41,1.14,-4.37+j*.61,.44)
 rail(P,3.05,2.25,-4.913,4.97,.593,ink,9)
 // A green verge and stone retaining wall along the back
 for(let j=0;j<4;j++)for(let i=0;i<22;i++)
  box(P,pick([0x8c9483,0x8b948c,0x9da293]),-5.211+i*.647,1.113+j*.319,-8.888,.631,.301,.174,.02)
 for(let i=0;i<45;i++){
  let x=-8.67+i*.389,y=x<-5.56?.96:2.261
  bush(x,y+.191,-8.601,rand(.279,.438))
 }
 for(let j=0;j<3;j++)for(let i=0;i<7;i++){
  let x=-2.721+j*3.732
  ball(P,pick([0xff7f91,0xe8b4f7,0xc8b1fc]),x+rand(-.286,.285),2.783+rand(-.105,.145),-8.828,rand(.076,.136),.116,.121,0)
 }
}
