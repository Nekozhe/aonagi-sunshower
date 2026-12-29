// Shared world coordinates. Local market X runs from -7 to +7, +Z faces the sea.
export const market = {
  x:-16, width:14, coast:3.5, pavement:.95,
  street:{north:-3.5,south:-1},
  exit:{east:-17.75,z:-9}
}
// Shared by the market pole and the span coming from the post office.
export const slopePole={x:-21.543,height:4.399,spread:.416}
export const paving=[0xded8c7,0xd9d5cc,0xd3cfc1,0xded8ca]
export const vergeColor=0x89ac54, ballastColor=0x908f83
export const west=market.x-market.width/2, east=9
export const width=east-west, center=(east+west)/2
export const railway={
 north:-19,track:-13.48,deck:3.22,head:3.60,platform:4.10,hill:4.76,wire:7.19
}
// The original east edge stays at 9 so existing piers and station keep their coordinates.
export const mountain={
 east:19.5,portal:11.65,skew:.68,wire:6.60,stop:15.94,opening:1.43,spring:5.78,rise:1.08
}
// west remains the old market seam. Keep the original local origins intact.
export const town={west:-35,coast:1,stop:-30.98,crossing:-25.02}
export const totalWidth=mountain.east-town.west,midX=(town.west+mountain.east)/2
export const depth=9-railway.north,midZ=(9+railway.north)/2
