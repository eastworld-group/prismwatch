// Deco Rocket • all coordinates in the local space of a 600 × 720 costume plate.
// Run with node draw.mjs from anywhere. Only the used swatches go into each plate.
import {writeFileSync} from 'node:fs'
const names = ['1-scrap','2-missile','3-iron','4-rook','5-juno','6-nix','7-scene','8-wings']
let flying, file, rank, scrap, ace, race, night, beyond, final, defs, colors
const n = x => +x.toFixed(2)
const many = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('')
const group = (t,s,a='') => `<g transform="${t}" ${a}>${s}</g>\n`
const at = (x,y,s,angle=0,sx=1,sy=sx) => group(`translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${n(sx)} ${n(sy)})`,s)
const part = (name,s) => `<g id="${file}-${name}">${s}</g>\n`
const paint = key => {
  if(key==='none'||key.startsWith('#')) return key
  if(!colors[key]) throw Error(key)
  defs.add(key)
  return 'url(#'+file+'-'+key+')'
}
const fill = (c,a) => `fill="${paint(c)}"`+(a==null?'':` opacity="${a}"`)
const p = (c,d,a) => `<path ${fill(c,a)} d="${d}"/>`
const l = (c,w,d,a=1,extra='') => `<path fill="none" stroke="${paint(c)}" stroke-width="${w}" opacity="${a}" d="${d}" ${extra}/>`
const e = (c,x,y,r,h=r,a) => `<ellipse ${fill(c,a)} cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(h)}"/>`
const box = (c,x,y,w,h,r=0) => `<rect ${fill(c)} x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`
const ink='#0b1023', light='#fff1b5', hot='#ffad52', snow='#fffdea'
const brass='8d421e ffac4b fff6b8 f9b747 b85b25 59213a 301b31 c56735 ffe288'
const steel='71405a ffac69 fff4cb a2bfd2 496080 1b2843 121930 6c86a0 d8ffff'
const copper='82354b ff8251 ffd897 f99258 a73935 521936 271c39 a94c52 ffcd78'
const orange='ffbb57 ff7213 ffaf37 ff6410 df3805 a5220a 631629 31203b b74a38'
const cream='ffc276 fff5c3 fffdef ffdba4 eba971 865069 392f4d 818ca9 ffe0ba'
const wine='ff9048 e72827 ff5431 c11217 97071c 650826 330e28 27172f 95405a'
const violet='ff9266 b556ad e288e3 8c409e 651c83 411357 211434 201c43 78569f'
const navy='e38c51 684051 243256 395477 1e3256 101b36 090f23 151936 495a80'
const tin='bc754b ffb672 dfdbab 90a8a0 59767a 3c505d 222b3f 394159 8ba899'
function palette(){
  colors={}
  const grad=(id,values,params='')=>{
    const tag=params.startsWith('cx')?'radialGradient':'linearGradient'
    const stops=values.split(' ')
    colors[id]=`<${tag} id="${file}-${id}" ${params}>`+
      stops.map((q,i)=>{
        let [rgb,x=n(i/(stops.length-1)),alpha]=q.split(':')
        return `<stop offset="${x}" stop-color="#${rgb}"`+(alpha?` stop-opacity="${alpha}"`:'')+'/>'
      }).join('')+`</${tag}>\n`
  }
  const vert='x2="0" y2="1"', diag='x1=".16" x2=".8" y2="1"'
  const ball='cx=".32" cy=".18" r=".85"'
  const shell=scrap?tin:race?wine:night?violet:orange
  const trim=race?steel:night?copper:brass
  const cloth='ffc778 fff4cd f7dfb5 e9cb9d c6a17f 957773 614f5c 576180'
  const leather='e69d52 9c4922 6b291b 451825 291425 1b1427 553042'
  const coat=scrap?leather:'ffb660 b55023 81331c 552021 401626 201327 683744'
  for(const [key,s] of Object.entries({metal:trim,gold:brass,chrome:steel,navy,leather,coat,cloth,shell,tin,red:wine,cream,copper})){
    grad(key,s)
    grad(key+'Y',s,vert)
    grad(key+'D',s,diag)
    grad(key+'B',s.split(' ').filter((_,i)=>i!==1).join(' '),ball)
  }
  grad('glass','f9bd70 60475f 0b142e 020718 192e4b 706382',ball)
  grad('amber','ffffff fffcb5 ffd236 ff8600 c33706','cx=".55" cy=".42" r=".6"')
  grad('heart','ffffdc fffc6a ffb20b ff4d00 960c08 370c1b','cx=".5" cy=".68" r=".74"')
  grad('halo','ffb934:0:.85 ff7404:.34:.42 ff3f00:1:0','cx=".5"')
  grad('shine','fffffa:0:1 fff6bc:.25:.72 ffa95e:1:0','cx=".5"')
  grad('exhaust','ffffec fff575 ff8926:.55:.88 ff3107:1:0',vert)
  grad('hide','d78545 59323a 2e2231 221c2a 151325 212039 52313a')
  grad('visor','3c314d:0 18223e:.26 07132a:.53 1b141f:.75 7b351e:.94 ff9800:1',vert)
  grad('edge','ed6222 ffb019 fff4a3 ffc129 ff6800')
  grad('mirror','8b4120 ffbc3f fff6b4 ffffed eba548 903c1d 392034 712a22 f4af40 fff5a9')
  grad('feather','fffad9 ffd866 efa339 8e3a21 49243b b76529 ffe996',vert)
  grad('sky','10193b:0 343061:.13 9d5279:.25 fa8168:.38 ffd274:.5 ffb465:.6 9f5177:.74 152344:.95 080e22:1',vert)
  grad('blaze','fffee1:0:1 ffff98:.28:.96 ffca4e:.54:.72 ff6741:1:0','cx=".5"')
  grad('beam','fff9c2:0:0 fff6c0:1:.56',vert)
  grad('ray','fff4b6:0:.27 ffffbd:1:0',vert)
  grad('sun','fffbb4 fffff3 fffdd7 ffea70',vert)
  grad('wisp','461f54:0:0 883459:.55:.45 ff9f6a:.94:.9 fff6aa:1:.95',vert)
  grad('haze','ff9058:0:0 ff9968:.5:.68 ffbb63:1:.17',vert)
  grad('dusk','361d4e:0:0 512e5c:.3:.42 172342:.78:.83 091736:1:1',vert)
  grad('stone','d98063 673854 362a4d 152447 0b1733 08132d 24365b')
  grad('ledge','ffe993 fea25d 8c495b 453255 1f2949',vert)
  grad('smoke','ffdcb1:0:0 ffaa73:.6:.48 fffdd0:1:1',vert)
  grad('shade','070d24:0:.86 0a0b21:1:0',vert)
  grad('rim','fffed7 ffd16f ff6b15:1:0',vert)
}
function bolt(x,y,r=2.5){return e(ink,x,y+1,r)+e('chromeB',x,y,r)}
const star=(x,y,r)=>at(x,y,p(light,'M0 -12L3 -4 12 -4 5 2 7 11 0 6 -7 11 -5 2 -12 -4 -3 -4Z'),0,r/12)
function link(x,y,u,v,size,s,width=1){
  return at(x,y,s,-Math.atan2(u-x,v-y)*180/Math.PI,width,Math.hypot(u-x,v-y)/size)
}
function glint(x,y,s){
  return at(x,y,e('shine',0,0,21)+p(snow,'M-24 0L-2 -2 0 -17 2 -2 24 0 2 2 0 17 -2 2Z'),-21,s)
}
function jet(x,y,w,h){
  return at(x,y,(flying?many(11,i=>at((i%2?-1:1)*(12+i%6*2),i*9+4,
      p(i%2?hot:light,'M-1 0H1L0 13Z'),(i%3-1)*4,.56+i%4*.12)):'')+
    e('halo',0,5,42,48)+p('exhaust','M-17 0Q-11 38 0 110Q10 32 17 0Z')+
    p(snow,'M-12 0L0 49 12 0Z')+e('shine',0,1,36,9),0,w/34,h/110)
}
function scuffs(x,y,s=1){
  return at(x,y,p('#50201e','M-22 5L-7 -5 -9 0 3 -7 0 -2 15 -7 3 3 4 0 -7 7 -6 2 -16 7Z M11 4l5 -5 6 3 -8 1 -7 6Z')+
    l('#ffe3a1',1.3,'M-17 8L-7 3 -8 8 2 1 3 5 15 -6M12 7L23 2')+
    many(9,i=>e('#63292b',i*5-20,(i*17)%21-10,1+i%2)),0,s)
}
function bottle(x,y,angle,scale,back=false){
  const casing=scrap?'tin':rank===1?'chrome':beyond?'mirror':'gold'
  const cap=scrap?'copper':rank===1?'chrome':rank===2?'gold':beyond?'mirror':'shell'
  return at(x,y,
    jet(0,224,43,flying?288:final?185:112)+
    p('navy','M-19 176H19L26 224Q0 233 -26 224Z')+
    many(5,i=>box(i===4?'metal':'chrome',-21-i,188+i*8,42+i*2,5,2))+
    p(casing,'M-33 39Q-33 12 0 -9Q33 15 33 45V162Q32 184 9 193H-9Q-33 184 -33 162Z')+
    (scrap?p('tinB','M-33 46V17L-23 8 -24 -3 4 -7 27 -3 33 10V46Z')+
      p('navyD','M-32 17L-13 21 -5 12 20 -1 -5 19 -8 25Z')+
      scuffs(9,35,.65)+scuffs(-7,65)+scuffs(11,174,.5):
      p(cap,'M-33 46Q-33 4 0 -16Q34 5 33 46Q14 37 -33 46')+
      p('shade','M-33 37Q-28 8 0 -16Q33 6 33 44Q2 25 -33 37Z',.58)+
      p('rim','M-33 45Q-35 7 0 -16Q-28 11 -27 45Z')+
      p(snow,'M-23 30Q-23 11 -3 -10Q-15 6 -16 27Z',.84)+
      many(3,i=>box('navy',-32-i,28+6*i,64+2*i,4,2)+box('metal',-32-i,28+6*i,64+2*i,2,1)))+
    box(cap,-34,45,68,7,3)+
    p('shade','M-33 52H33V95H-33Z')+
    p('rim','M-33 49L-30 50 -28 161 -31 159Z')+
    p(snow,'M-22 53L-14 53 -18 131 -22 147Z',.42)+
    many(2,i=>at(0,i?149:75,
      box('leather',-34,0,68,17,2)+box(cap,-35,0,70,3,1)+box(cap,-35,14,70,3,1)+
      many(4,j=>bolt(-29+17*j,8,2))))+
    (scrap?at(0,116,box('copper',-24,-18,48,42,3)+many(4,i=>bolt(i%2?-19:19,i>1?-12:18))+scuffs(4,4,.65),-7):
      p('metal','M-29 93L-7 109 17 93 0 140 -9 148 -15 139Z')+
      p('navy','M-25 96L-7 113 13 96 -8 132Z')+
      e('metalD',-7,108,14)+e('navyB',-7,108,10)+e('amber',-7,108,5)+
      many(3,i=>box('metal',-30+i,169+i*4,60-i*2,2,1)))+
    (scrap?ropes():rank>1?many(3,i=>box('shell',-33,54+i*6,66,4,2)):'')+
    (back?p('shade','M-30 55H33V216H-25Z',.72):''),angle,scale)
}
function ropes(){
  const twine=d=>l('#381622',8,d)+l('#cd8842',6,d)+l('#ffde92',5,d,.86,'stroke-dasharray="2 3"')
  return twine('M-35 69Q12 79 65 56')+twine('M-35 76Q17 90 68 59')+
    twine('M-34 145Q6 150 58 120')+twine('M-34 151Q13 154 62 127')+
    twine('M-4 80L40 136M38 75L-20 147')+
    e('leatherB',12,106,9)+twine('M6 100L19 111')
}
function fin(){
  return p('shellD','M-19 151Q-45 59 -78 -28Q-30 -4 -3 76L20 150Z')+
    p('metalD','M-78 -28Q-37 -8 0 75L-11 86Q-35 5 -78 -28Z')+
    p('rim','M-78 -28Q-39 74 -19 151L-33 126Z')+
    many(3,i=>at(0,i*14,p('metalD','M-52 60L-2 101 7 116 -49 69Z')))
}
function rack(){
  return at(110,171,
    many(3,i=>at(-49+i*37,10-i*14,
      box('navy',-19,-51,38,113,5)+at(0,-95,rocket(0,0,.92),-90)+
      box('metal',-20,-59,40,9,2)+
      p('shell','M-17 -50H17V12H-17Z')+box('metal',-17,-37,34,4),-11+i*6))+
    p('navy','M-74 -9L46 -16 37 88 -46 85Z')+
    p('metal','M-77 -6L49 -23 50 -6 -74 13Z')+
    many(3,i=>p('metal',`M${-70+i*3} ${20+i*11}l100 -14 -3 6 -95 15Z`)),-5)
}
function turbine(){
  return at(118,204,e('goldD',0,0,106)+e('navyB',0,0,97)+e('goldD',0,0,94)+
    many(18,i=>at(0,0,p(night?'goldD':'chromeD','M-6 -27Q-7 -54 24 -88L-3 -91Q-28 -66 -14 -27Z')+
      p('shellD','M-6 -27Q-7 -54 24 -88L15 -90Q-20 -55 -6 -27Z'),20*i))+
    e('halo',0,0,94)+e('goldD',0,0,46)+e('navy',0,0,39)+e('shellB',0,0,32)+
    e('metalD',0,0,17)+e('amber',0,0,12),-12,.8,1)
}
function wing(side){
  return at(side<0?195:286,217,
    many(6,j=>{
      const i=5-j
      return at(-6*i,10*i,
        p('mirror','M-6 12Q34 -74 127 -123L262 -207Q227 -112 160 -80L20 22Z')+
        p('feather','M20 -12L236 -176Q213 -122 152 -92L28 2Z')+
        p('navyD','M27 1L179 -105 143 -71 20 19Z')+
        p('edge','M19 12L155 -90 140 -73 24 17Z')+
        p('mirror','M53 -61L140 -118 195 -151 110 -85 74 -50Z')+
        p('navy','M52 -54L131 -103 57 -45Z')+
        p(light,'M68 -48L181 -131 118 -79Z')+
        at(123,-89,e('navyB',0,0,9)+e('goldD',0,0,7)+e('amber',0,0,4))+
        p('rim','M110 -104L258 -205 138 -112Z')+
        (i%2===0?glint(230,-184,1):'')+
        p(snow,'M10 -20Q46 -82 126 -123L262 -207 246 -192 123 -114Q50 -72 10 -20Z'),
        i*7.8,1-i*.065,1-i*.05)
    })+
    p('mirror','M3 9L90 -54 143 -106Q127 -24 17 31Z')+
    p('navyD','M32 11L118 -63Q93 -17 32 11Z')+
    e('mirror',2,0,41)+e('navyB',2,0,32)+e('amber',2,0,22)+e('halo',2,0,55),0,side,1)
}
function engine(){
  return at(105,139,
    p('gold','M-38 0Q-19 -40 0 -47Q36 -22 39 0L20 170 -23 170Z')+
    p('navy','M-36 1H37L29 53H-28Z')+
    many(5,i=>box('chrome',-37+i,2+i*10,74-i*2,6,2))+
    p('shell','M-34 51H34L20 146 -21 146Z')+
    p('cream','M-28 52L0 75 27 52 1 120Z')+
    many(3,i=>box('gold',-22-i*2,140+i*9,44+i*4,6,2))+jet(0,163,48,173),9)
}
function pack(){
  let mount=box('navy',116,192,118,80,24)
  if(beyond)mount=wing(-1)+wing(1)+mount
  else if(ace) mount+=rack()
  if(race) mount+=at(111,117,fin(),-6,1.18,1.46)+at(156,109,fin(),7,.88,1.32)
  if(scrap)return part('backpack',mount+bottle(119,110,7,1.29))
  if(rank===1)return part('backpack',mount+bottle(166,135,2,.92,true)+bottle(111,130,7,1)+
    l('leather',10,'M90 214Q47 206 81 279')+l('gold',2,'M90 212Q47 205 81 277'))
  if(rank===2)return part('backpack',mount+bottle(164,113,3,.95,true)+bottle(90,122,6,1.04)+
    at(121,220,at(-118,-204,turbine()),0,.49,.52))
  const twins=bottle(166,120,2,.92,true)+bottle(107,ace?200:147,6,ace?.91:1)
  const vent=night?turbine():race?engine():at(108,166,fin(),-4,.94,.96)
  return part('backpack',mount+twins+vent)
}
// The same windscreen and jaw tooling is used from Scrap through Beyond.
function comb(){
  return many(3,j=>{
    const i=2-j
    return at(-17+i*12,-32-i*8,
      p('navy','M-19 13Q-8 -3 20 -7L16 4 12 7 -6 12Z')+
      p(scrap?'tin':rank===1?'chrome':beyond?'mirror':'gold','M-19 11Q-9 -5 21 -7L16 0Q-7 1 -19 11Z')+
      p(beyond?snow:light,'M-18 10Q-10 -5 21 -7L20 -4Q-5 -4 -18 10Z')+p('navyD','M20 -4L18 1 8 2 9 0Z')+
      (beyond?e('shine',12,-4,18,6)+p(snow,'M-12 5Q-1 -4 22 -7L18 -3Z'):''))
  })
}
function head(){
  const crown=scrap?'tin':rank===1?'chrome':final?'shell':'gold'
  const jaw=scrap?'tin':rank===1?'chrome':beyond?'mirror':'gold'
  const filter=e('navy',-28,17,17,16)+e(beyond?'mirror':jaw+'D',-30,16,15,15)+
    e('navyB',-31,16,11)+e('chromeD',-32,16,8)+e(ink,-32,16,6)+
    many(6,i=>at(-32,16,e('gold',0,-4,1.1),i*60))+e('amber',-32,16,2.4)
  return part('helmet',at(254,94,
    p(jaw,'M-40 -5Q-36 -39 4 -40Q45 -39 44 -4L42 23 30 41 4 44 -32 28Z')+
    p('navyD','M-36 13L-11 19 8 40 30 40 23 45 2 44 -31 29Z')+
    p(jaw,'M-20 9L43 6 43 25Q38 39 28 41L11 41Q2 39 -20 9Z')+
    p('shade','M-15 10H43L40 21 13 29 -1 24Z')+
    p('rim','M0 27Q15 35 42 24L37 30Q12 37 0 27Z',.65)+
    p('navy','M-35 -17Q2 -26 43 -16L47 -6 45 15Q24 27 -17 17L-34 4Z')+
    p('visor','M-31 -15Q10 -27 42 -15Q47 -9 43 11Q27 20 -15 13L-31 1Z')+
    p('#93b7ea','M-24 -12Q5 -19 43 -13L43 -6Q26 -2 16 -3L12 1 -5 -2Z',.33)+
    p('#ffdb98','M-16 -12L-4 -14 -11 5 -20 0Z M1 -14L5 -14 -2 5 -5 4Z',.44)+
    e('halo',16,12,47,13,.78)+
    p('edge','M-28 1Q7 20 44 7L43 14Q13 27 -17 13Z')+
    p(light,'M-14 12Q19 20 42 11Q21 22 -14 12Z')+
    (scrap?l('#ffdbb2',1.15,'M8 -15L11 -7 2 -3 7 4 4 10M2 -3L-4 -6M7 4L14 2'):'')+
    p(crown+'B','M-43 9Q-45 -37 -10 -43Q27 -49 45 -15Q-3 -19 -25 -9L-29 8Z')+
    p('rim','M-43 2Q-42 -40 -10 -43Q20 -48 38 -24Q-6 -60 -31 -16L-39 4Z')+
    p(jaw,'M-39 -9Q-5 -29 45 -18L48 -11Q11 -19 -30 -6L-38 8Z')+
    p(light,'M-33 -12Q-6 -26 45 -18L46 -16Q6 -22 -33 -12Z')+
    (scrap?scuffs(-12,-26,.52)+p('navyD','M-37 -20L-25 -14 -14 -20 -26 -18Z'):
      many(3,i=>at(-25+i*8,-19,p('gold','M-5 0L8 -15 12 -14 2 0Z'))))+
    comb()+filter+(rank>=2?glint(-33,-24,.65):''),
    flying?-22:[-15,-12,-4,-1,-9,-1][rank],.94,.94))
}
function core(){
  return part('core',at(267,213,
    e(ink,0,3,35)+e('metalD',0,0,34)+e('navyD',0,0,29)+e('gold',0,0,26)+e('heart',0,0,24)+
    p('#ffae00','M-5 22Q-24 12 -14 -7Q-14 4 -8 3Q3 -7 -3 -22Q10 -17 10 0L15 -8Q24 12 5 22Z')+
    p(light,'M-3 21Q-15 15 -10 5L-6 12Q4 3 4 -8Q17 17 2 21Z')+e('halo',0,2,52,52,.55)+many(8,i=>at(0,0,bolt(0,31.4,1.45),i*45))+
    p(snow,'M0 20Q-8 15 2 5Q12 20 0 20'),0,.94,1))
}
function strap(x,y,a,length){
  return at(x,y,
    box('leather',-10,0,20,length,6)+l('#ffce76',1,`M-7 3v${length-9}M7 3v${length-9}`,.7,'stroke-dasharray="3 3"')+
    box('metalD',-13,29,26,26,4)+box('leather',-9,33,18,18,2)+box('goldY',-9,39,18,4)+
    many(3,i=>bolt(0,64+i*9,1.7)),a)
}
function patch(x,y,angle,s=1){
  return at(x,y,box('leatherD',-20,-14,40,28,4)+
    l('#edaf69',1.6,'M-18 -11H17V11H-17Z',1,'stroke-dasharray="3 3"')+
    p('shade','M-14 5L4 -7 -3 1 12 -5 0 5Z'),angle,s)
}
function facing(){
  if(ace)return p('gold','M195 155L262 178 298 146 324 157 308 227 260 280 202 233Z')+
    p(beyond?'mirror':'navy','M201 154L262 181 297 149 319 159 304 221 260 273 207 229Z')+
    many(4,i=>at(265,211,p('metal','M0 10L-12 -74 -2 -65 0 -44 6 -59Z'),-65+18*i))+
    p('metal','M222 220L260 252 302 222 260 269Z')
  if(race)return p('cream','M189 172L210 155 263 189 305 150 325 161 307 203 253 282Z')+
    p('shell','M214 192L259 230 306 190 254 268Z')
  if(night)return p('navy','M189 172L210 155 265 180 305 150 325 161 307 216 258 293Z')+
    many(3,i=>at(265,220+i*12,p('metal','M-45 -18Q-28 8 0 9Q24 9 39 -19Q21 13 -1 24Z')))
  if(rank===2)return p('creamD','M193 163L245 182 263 216 301 159 314 168 305 215 265 251Z')
  return ''
}
function jacket(){
  return part('armour',
    p('coat','M169 187Q177 161 218 150L279 144Q337 152 332 192Q334 220 310 244L304 259 300 260 302 272 295 280 297 294 291 303Q245 322 185 303L182 291 192 278 188 266 190 250Q168 222 169 187')+
    p('coatB','M187 171Q219 159 257 176L292 154Q329 163 330 199L322 221Q300 208 272 229L215 210Z')+
    p('shade','M191 212Q200 227 241 230L294 224Q249 253 201 237L221 248 188 239Z')+
    p('coatD','M206 224Q238 249 298 230L238 258 262 254 294 242Q254 270 223 261L248 278 196 262Z')+
    p('shade','M199 259Q228 271 245 272L217 273 233 284Q209 269 191 267Z M294 244L269 264 304 253 286 272 298 270 280 290 282 267 262 275Z')+
    p('coatD','M185 281L220 270 199 281Q219 294 257 295L289 286 295 300Q249 322 185 303L182 291 213 296Z')+
    p('leather','M185 296Q240 315 293 294V310Q253 329 185 309Z')+
    p('metal','M184 295Q241 314 293 293V296Q232 316 184 298Z')+
    l(ink,7,'M283 165L221 302')+l('gold',3.5,'M283 165L221 302',1,'stroke-dasharray="1.8 1"')+
    at(239,262,box('metal',-3,-2,6,16,2)+box(ink,-1,6,2,5),24)+facing()+
    strap(203,155,scrap?1:-11,134)+strap(307,155,11,133)+
    p('shade','M193 146L297 141 295 167 250 209 211 192Z')+
    p(race?'cream':'leather','M195 124Q240 112 296 127L289 159 250 179 206 160Z')+
    p('navy','M200 125Q251 119 292 129L271 150 221 150Z')+
    box('navy',232,112,42,49,4)+p('shade','M219 118L287 113 279 167 252 173 215 144Z')+
    p(rank===2||ace?'creamD':'coatD','M191 122Q205 141 253 155L262 179 244 183 207 166Z M294 123L299 157 271 179 266 155Z')+
    p(race?'cream':'metal','M191 122Q216 140 252 151L256 160Q218 146 194 131Z M268 151L294 123 293 133 268 158Z')+
    p('shade','M205 150L247 169 257 161 263 179 244 182Z')+
    l('#ffeea0',1.15,'M201 138L211 162 244 179 257 176M271 174L295 155 294 144',.7,'stroke-dasharray="3 2"')+
    bolt(229,160,3)+(scrap?patch(222,247,19,.7):'')+core())
}
function holster(){
  const pistol=rank>=2&&!night
  return part('holster',at(181,356,
    box('leather',-7,-33,28,52,4)+box('metal',-5,-12,25,9,2)+
    p('leather','M-24 6Q8 -9 29 1L20 75Q-12 91 -17 67Z')+
    (pistol?at(0,10,
      p('leatherD','M-6 7Q-26 -13 -44 -13L-43 -28 -7 -20 8 -4Z')+
      box('metalY',-48,-30,10,21,3)+box('navy',-13,-27,26,69,7)+
      box('shell',-15,-20,30,20,6)+e('metalD',0,-9,8)+e('amber',0,-10,4)+
      many(3,i=>box('metal',-13+i,61+i*7,26-i*2,4,2))+e('amber',0,83,7,6),3):'')+
    p('leather','M-24 5Q-6 23 29 2L21 63Q-9 80 -17 62Z')+
    l('#ffc485',1.4,'M-20 14L-14 59Q-3 73 17 60L23 14',.76,'stroke-dasharray="3 3"')+
    p('metal','M-25 5Q-7 20 29 1V7Q0 24 -24 10Z')+
    p('leatherD','M-23 10L1 32 27 10 24 25 2 43 -21 31Z')+bolt(1,35,4),12))
}
function boot(x,y,side){
  const lifted=flying||ace||(race&&side<0)
  const spark=scrap&&side<0
  return at(x,y,
    (lifted?jet(-14,30,32,flying?193:90):'')+
    p(ink,'M-28 19L-21 -26 21 -18Q30 -1 55 6Q76 12 69 35Q44 42 15 36L4 32 0 38H-28Z')+
    p('leather','M-27 20L-21 -32 20 -31Q26 -4 58 8L67 25Q42 32 11 24L-27 24Z')+
    p('navyD','M-25 -28Q-1 -13 26 -19L20 -12 32 -5 18 -3 34 5Q10 17 -10 -4L-26 -3Z')+
    p('leatherY','M-13 -27Q4 -14 24 -21Q20 -13 9 -15L-5 -16 19 -10 29 -12Q22 -4 0 -8Z')+
    p('metalD','M5 22Q8 3 25 -4L34 0Q20 6 17 25Z')+
    p(final?'shellB':rank===2?'chromeB':'leatherB','M15 25Q26 2 47 4Q73 5 69 28Q43 34 15 25Z')+
    p('rim','M24 15Q46 -6 67 15Q50 1 24 15')+
    p('navyY','M-29 2Q-9 3 10 20L11 27 -29 25Z')+
    box('metal',-29,19,32,6,2)+box('chrome',-29,27,32,3,1)+
    e('metalD',-10,0,16)+e('navyB',-10,0,11)+e('amber',-10,0,6)+
    p('metal','M2 22Q32 33 70 24L70 29Q46 37 3 27Z')+
    (scrap&&!spark?'':e('halo',-12,34,42,19)+e(light,-12,34,15,2))+
    (spark?many(9,i=>at(-13,30,p(i%2?light:hot,'M0 13L3 24 0 47Z'),55+i*10,.4+(i%4)*.22)):''),
    lifted?(side<0?41:27):0,side<0?(lifted?.93:-.84):1,1)
}
function laces(){
  return p('hide','M-14 24L8 23 8 115 -13 119Z')+
    many(7,i=>at(-2,28+i*12,
      e('gold',-9,0,2.6)+e('gold',9,0,2.6)+
      l('#241322',4,'M-9 0L9 11M9 0L-9 11')+
      l('#c89265',2.2,'M-9 0L9 11M9 0L-9 11')+
      l('#ffe5ac',1,'M-9 0L9 11')))
}
function gaiter(front){
  if(scrap)return p('leather','M-24 -8H26Q30 59 19 129H-23Q-17 82 -27 41Z')+
    p(front?'tin':'copper','M-30 -8L26 -21 30 28 -24 45Z')+
    many(4,i=>bolt(i%2?-19:19,i<2?-3:22))+
    scuffs(0,10,.8)+box('leather',-23,60,46,14,3)+box('tin',-24,70,48,5,1)+
    p('leatherD','M-22 83L19 93 25 84 21 102 24 117 -18 105 -20 94 12 97Z')

  const guards=rank>1?
    p('metal','M-31 12L-13 -24 24 -10 32 6 20 47 13 29 -11 27 -22 44Z')+
    p(rank===2?'chrome':beyond?'mirror':'shell','M-29 11L-12 -19 23 -6 27 5 18 34 12 23 -11 21 -22 33Z')+
    p('rim','M-30 8L-13 -24 17 -13 -10 -18Z')+
    p(rank===2?'chrome':'metal','M-28 26L-14 19 -16 113 -22 99Z M11 22L26 43 16 106 12 109Z')+
    (final?many(3,i=>at(-3,i*5-4,p('metal','M-16 -3L1 1 20 -3 1 5Z'))):''):''
  return p('hide','M-21 -15L22 -19Q35 21 26 54Q16 101 23 135L-23 141Q-18 94 -28 62Q-38 28 -21 -15Z')+
    p('hide','M-25 -12L13 -13Q24 15 18 50L6 117 -20 125Q-19 90 -27 60Q-34 25 -25 -12Z')+
    p('leather','M-32 -15Q0 -2 32 -17L30 12Q1 23 -32 14Z')+
    p('metal','M-32 -16Q0 -5 32 -18V-12Q0 2 -32 -11Z')+
    p('shade','M-25 20Q0 10 26 20L19 83 -18 89Z')+laces()+guards+
    p('rim','M-30 11L-24 13 -24 62 -18 94Q-32 50 -30 11')+
    p('leather','M-25 111L20 101 22 116 -25 128Z')+
    box('metalD',-19,112,17,12,2)+box('leather',-15,114,10,7,1)+
    (final?
      at(-24,35,
        p('metal','M-11 -5Q-8 -18 0 -26Q10 -20 11 -5L7 65H-6Z')+
        p('shell','M-11 -5L-20 -32Q-21 9 -6 52Z')+
        many(4,i=>box('chrome',-8,49+i*6,16,4,1))+e('halo',0,73,20,26)+e(light,0,72,7,2),-4):'')
}
function breeches(front){
  return p('cloth','M-31 -20Q-46 0 -49 31Q-52 51 -39 65L-35 76 -26 88 -27 99 -21 108 -25 114 -19 142Q3 156 23 145L24 123 29 117 23 109Q34 81 34 55L39 25Q31 -13 23 -20Z')+
    p('shade','M-30 -18L28 -24 37 7Q28 36 0 38L20 19Q-6 38 -40 56L-10 21 -46 29Z',.63)+
    p('clothD','M-35 61Q-6 45 24 24Q7 46 -10 53L13 48 -14 61Z',.6)+
    p('rim','M-24 15L-30 43 -13 28 -24 47 -34 50Z',.42)+
    p('clothD','M-45 53Q-33 77 -4 88L25 93Q0 94 -17 90L6 102Q-28 102 -36 72Z')+
    p('clothD','M-23 90Q0 106 25 99L18 109 29 117 9 125 17 120 -19 128 -23 118 8 110 -22 106Z')+
    p('shade','M-19 106Q9 112 23 102L7 114 -16 116 11 115 -19 127Z')+
    p('rim','M-42 57L-23 82 -7 88 -26 82Z M-22 106L2 109 -14 111Z',.54)+
    (scrap&&!front?patch(3,61,13):'')+
    (race?p('cream','M-20 -10Q-39 42 -11 87L-3 94Q-22 50 -6 -6Z')+l(hot,2,'M-4 10Q-15 59 4 91'):'')+
    (front?p('rim','M-27 -21Q-63 31 -33 70L-12 98 -40 70Q-67 33 -27 -21Z')+
      l(hot,1.6,'M-23 -9Q-51 40 -28 66L-8 90',.54):'')
}
function leg(side,kx,ky,x,y){
  const front=side===-1
  return part(front?'near-hip':'far-hip',
    link(front?213:270,357,kx,ky,150,breeches(front))+
    link(kx,ky,x,y,146,at(0,0,gaiter(front),0,side<0?1:-1,1))+
    boot(x,y,side))
}
function legs(){
  const poses=[
    [137,499,180,652,358,498,331,650],[189,501,88,652,382,465,408,625],
    [178,501,132,652,341,487,363,628],[177,492,119,621,399,413,325,535],
    [162,482,123,590,377,483,397,652],[219,488,160,652,367,485,405,622]]
  const [a,b,c,d,f,g,h,i]=beyond?[219,478,154,606,374,456,324,582]:flying?[214,504,154,633,403,414,337,550]:poses[rank]
  return leg(1,f,g,h,i)+p('clothD','M185 312L296 311 310 364Q268 408 230 390L178 370Z')+
    leg(-1,a,b,c,d)+part('belt',p('leather','M186 300Q232 311 293 300L298 334Q252 350 181 333Z')+
    l('#fbc278',1.2,'M184 328Q247 340 296 329',.8,'stroke-dasharray="3 3"')+many(3,i=>bolt(205+12*i,319+i,1.8))+
    box('metalD',240,308,43,32,5)+box('navy',245,313,33,22,3)+star(261,323,10))+holster()
}
function sleeve(x,y,u,v){
  return link(x,y,u,v,120,
    p('coat','M-24 -18Q0 -46 23 -16Q31 9 24 46L21 57 26 66 20 76 24 84 18 101 21 113Q5 147 -23 119L-27 99 -25 94 -33 76 -30 69Q-38 17 -24 -18Z')+
    p('shade','M-30 21Q-7 2 28 6L23 51 -7 40 -22 54Z')+
    p('coatD','M-30 44Q-9 66 23 51Q11 66 -8 63L18 73 -15 74 -31 65Z')+
    p('shade','M-30 55Q-17 69 12 71L-10 76 17 83 -18 83 -30 68Z')+
    p('coatD','M-31 68L-15 74 -24 73Q-13 89 16 86L-6 95 17 102 -3 119 -23 111 -26 99 -24 95 -30 85Z')+
    p('rim','M-27 4Q-34 47 -26 65L-14 73 -28 68 -17 83 -29 74 -24 89 -33 76 -30 66Q-38 41 -30 9Z')+
    p('rim','M-24 36Q-26 47 -13 57L-21 42Z M-20 84L-6 89 -23 87Z',.5)+
    p('coatD','M18 18Q9 44 -13 50L9 45 17 41 4 55 21 45Z')+
    p('rim','M-26 60L-10 69 -24 64Z M-23 78L-9 85 -18 83Z M-25 97L-8 104 -20 103Z')+
    l('#fda155',1,'M-16 14Q-25 31 -15 51M-13 76L-7 84 -9 93',.56,'stroke-dasharray="3 2"')+
    (scrap?patch(-11,48,10,.77):race?p('cream','M-26 11L-13 5 -8 50 -15 65 -10 75 -16 84 -21 68Z'): '')+
    p(rank===2?'chromeB':ace?'metalB':race?'creamB':'shellB','M-32 24Q-33 -35 1 -32Q27 -32 27 10Q-2 -1 -32 24Z')+
    p('metal','M-32 21Q-8 -4 27 7V14Q0 5 -32 29Z')+
    (rank===1?patch(-14,48,-16,.55):'')+(rank>1?glint(-21,-20,.56):'')+p('rim','M-32 24Q-34 -32 -1 -32Q-27 -25 -32 24')+
    (scrap?scuffs(-4,-8,.53)+bolt(-21,4)+bolt(7,-16):many(3,i=>p(race||ace?'shell':'metal',`M${-22+i*3} ${6-i*6}q14 -11 ${42-i*7} -10q-21 2 -41 14`))))
}
function gauge(){
  return at(-4,62,
    e('navy',0,2,20)+e('metalD',0,0,19)+e('glass',0,0,15)+
    e(final?'amber':'creamB',0,0,12)+
    many(7,i=>at(0,0,p(ink,'M-1 -12H1V-8H-1Z'),i*35-105))+
    p('#870925','M-4 5L7 -9 0 4Z')+bolt(0,0,2.2)+
    (final?e('halo',0,0,29,29,.52)+glint(10,-12,.48):''))
}
function fore(x,y,u,v,near=false){
  return link(x,y,u,v,110,
    e('coatB',0,4,24)+p('coat','M-23 -5Q-16 -10 22 -4L26 10 22 22 25 32 17 86 -18 86 -27 19Z')+
    p('coatD','M-24 -1L-12 9 21 21 -9 18 25 32 -17 37 -26 18 -7 23Z')+
    p('leather','M-30 26Q0 46 30 26L20 96 -19 96Z')+
    p('metal','M-30 26Q0 46 30 26V33Q1 55 -30 33Z')+
    p(race?'cream':rank>=2?'shell':'leather','M-25 38Q-6 48 19 39L5 77 -18 84Z')+
    (final?p('metal','M-24 38L-14 44 -11 78Z M-10 45L-2 45 -5 75Z M1 44L13 42 0 72Z'):'')+
    box('navy',-22,79,44,13,3)+box('metal',-22,82,44,5)+bolt(-11,53,3)+((rank===1&&near)||rank>1?gauge():''))
}
function glove(red){
  const color=red?'red':'leather'
  return p(color+'B','M-28 -12Q-24 -33 -4 -27L22 -22 26 11Q9 31 -20 20L-26 10Z')+
    p(color+'D','M-20 -18Q-12 -40 3 -35L18 -29Q24 -20 9 -19L1 -22 -7 -10Z')+
    p('rim','M-16 -25Q-8 -45 13 -32Q-6 -35 -9 -20Z')+
    many(4,i=>at(9-i,-20+i*11,box(color+'Y',0,0,22-i*1.4,12,5)+
      p('shade','M9 1L13 1 15 9 11 9Z')+l(light,1,'M4 2H10',.7),i*3-7))+
    (red?at(-7,-3,box('#b50d27',-16,-15,32,30,4)+l('#ffbe89',1.6,'M-14 -13H14V13H-14Z',1,'stroke-dasharray="3 3"')+star(0,0,12),8):'')
}
function palm(){
  return p('leatherB','M-34 5Q-24 -12 -25 -25L-17 -33 24 -26Q31 13 1 18L-25 24Z')+
    many(4,i=>at(-20+i*12,-40+Math.abs(2-i)*4,
      box('leather',0,0,13,36,6)+p('rim','M1 7Q3 -4 10 2Q5 2 2 16Z')+
      p('shade','M0 12Q5 15 13 11V20H1Z')+p('gold','M1 12Q5 14 12 11V13Q8 15 1 13Z'),-7+i*3))
}
function rocket(x,y,s){
  return at(x,y,box('chromeY',-46,-17,47,34)+
    p('redY','M0 -17Q30 -16 58 0Q31 16 0 17Z')+
    p('rim','M0 -17Q29 -17 58 0Q27 -13 0 -13Z')+
    p(light,'M5 -10Q28 -9 42 -4L6 -6Z')+
    box('metalY',-5,-18,6,36)+box('navyY',-15,-17,5,34),0,s)
}
function rotor(){
  return many(3,i=>at(0,0,
    p('shellD','M-11 6Q-51 -97 52 -149Q17 -82 27 -28L4 8Z')+
    p('chromeD','M-11 6Q-51 -97 52 -149Q-34 -70 -1 5Z')+
    p('metalD','M27 -28Q17 -82 52 -149Q9 -73 14 -39Z')+
    p('rim','M-22 -39Q-33 -99 52 -149Q-15 -102 -22 -39Z')+
    p('metal','M-14 -51L3 -38 20 -51 21 -45 2 -29 -12 -44Z')+
    bolt(1,-50,3),120*i))+
    e('metalD',0,0,35)+e('navy',0,0,29)+e('shellB',0,0,21)+e('amber',0,0,10)+
    e('halo',0,0,47)+many(6,i=>at(0,0,bolt(0,25,2.1),60*i))
}
function barrel(i){
  const y=-55+(i-(rank-1)/2)*(ace?39:42)
  const length=rank===1?64:ace&&i===1?108:80
  return at(130,y,
    box('navyY',-49,-22,50+length,44,8)+
    box('chromeY',length-38,-22,19,44)+box('metalY',length-14,-24,16,48,3)+
    e('metalY',length+3,0,10,24)+e(ink,length+4,0,8,20)+
    rocket(length+45,0,.97)+
    p('metalY',`M-7 -22H${length-36}L${length-42} -16H-7Z`)+
    many(4,j=>box('metalY',length-70+7*j,-10,4,20,2)))
}
function lensRing(x,r){
  return at(x,-50,e('navy',0,0,14,r)+e('metalY',3,0,13,r)+e('redY',8,0,11,r-3)+
    e('chromeY',10,0,10,r-6)+e(ink,13,0,7,r-10)+e('#ffc243',13,0,5,r-16))
}
function lance(){
  return box('redY',120,-63,189,26,9)+many(4,i=>lensRing(177+i*36,58-9*i))+
    box('goldY',155,-56,171,12,5)+box(light,160,-54,170,3,1)+
    e('halo',327,-50,62)+e('amber',327,-50,22)+e('shine',327,-50,32)+
    p(snow,'M295 -50L322 -54 327 -85 331 -54 383 -50 331 -47 327 -18 323 -46Z')+
    p('creamY','M59 -80Q142 -140 199 -141L147 -99 139 -79Z M105 -21L151 -11 193 31Q129 18 105 -21Z')+
    p('shellY','M86 -86L199 -141 147 -110 111 -74Z')
}
function gun(){
  const grip=box('leather',-11,-47,25,86,5)+box('metalY',-13,29,30,9,4)
  if(night) return grip+box('metalY',-37,-30,74,12,6)+at(0,-67,rotor(),15,.91)
  if(scrap)return grip+box('tinY',-37,-70,88,45,8)+box('chromeY',47,-60,53,25)+
    many(4,i=>box('copperY',51+i*10,-66,6,37,2))+
    box('copperY',88,-71,24,47,5)+e(ink,112,-47,8,21)+e('heart',114,-47,5,14)+
    box('leatherY',-19,-80,21,13,4)+box('tinY',-50,-57,24,19,2)+
    e('chromeD',-5,-48,18)+e('navy',-5,-48,13)+bolt(-5,-48,7)+scuffs(26,-52,.5)
  const nose=race?lance():many(rank,barrel)
  const body=rank===1?'tin':'shell'
  return grip+box('navyY',95,-32,71,29,7)+
    box('chromeY',-80,-71,201,48,12)+box('leatherY',-86,-77,25,58,7)+
    nose+
    p('navyY','M-57 -23L-42 -72 48 -87 161 -85 142 -13 56 -12 32 -23Z')+
    p(body+'Y','M-61 -22L-53 -60Q-11 -85 90 -87L105 -22Z')+
    p('rim','M-53 -60Q0 -89 94 -87L98 -81Q6 -85 -53 -60Z')+
    p('metalY','M-61 -27L105 -32V-22H-61Z')+
    (rank===1?scuffs(2,-48,.85):
      p('navyY','M-46 -45Q-3 -70 96 -74L96 -39Z')+
      many(3,i=>p(race?'creamY':'metalY',`M${-40+15*i} ${-51+4*i}L76 ${-72+12*i}v7Z`)))+
    (ace?p('metalY','M-35 -69L-85 -126Q-6 -114 65 -75Z')+
      p('shellY','M-30 -71L-85 -126 15 -79Z')+
      p('metalY','M110 -112L58 -79V-15L99 6 161 -1V-113Z'):'')+
    box('metalY',90,-83,61,68,7)+
    many(3,i=>box('navyY',113+i*9,-82,5,66,2))+
    e('navyD',81,-55,34)+e('metalD',81,-55,30)+e('navyB',81,-55,23)+
    e('shellB',81,-55,18)+(final?star(81,-55,14):bolt(81,-55,8))+
    many(6,i=>at(81,-55,bolt(0,26,1.8),60*i))+
    bolt(-41,-34)+bolt(-39,-57)+(rank>=2?glint(66,-78,.82):'')
}
function arms(){
  const [x,y,a]=beyond?[247,355,6]:flying?[288,362,-42]:[[220,329,-10],[246,347,-5],[272,348,-31],[301,354,-44],[268,356,-35],[112,403,165]][rank]
  const reach=beyond?117:133
  const u=night?413:scrap?413:x+reach*Math.cos(a*Math.PI/180)
  const v=night?310:scrap?222:y+reach*Math.sin(a*Math.PI/180)
  const ax=beyond?145:night?156:scrap?121:ace?182:rank===1?134:149,ay=night?295:scrap?297:rank===1?293:310
  const bx=night?368:ace?349:351,by=beyond?321:night||scrap?297:ace?306:318
  const far=part('far-shoulder',sleeve(314,190,bx,by)+fore(bx,by,u,v)+
    (night?at(u,v,gun(),25)+at(u,v,glove(false),25,-1,1):scrap?part('weapon',at(u,v,gun(),-61))+at(u,v,glove(false),-61):''))
  const near=(scrap?'':part('weapon',at(x,y,gun(),a,beyond?.88:1,1)))+(night||scrap?'':at(u,v,palm(),a))+
    part('near-shoulder',sleeve(183,193,ax,ay)+fore(ax,ay,x,y,true)+part('glove',at(x,y,glove(true),night?5:a)))
  return {near,far}
}
function scarf(){
  if(!final)return ''
  if(night)return p('shellY','M245 143C134 143 168 58 42 64Q95 75 102 108L80 102Q128 154 201 158Z')+
    p('metalY','M225 152Q156 154 142 116Q177 147 225 152Z M46 64Q137 68 155 119Q105 67 46 64Z')
  if(ace)return p('navyY','M220 131Q175 111 160 163L175 195Q193 157 232 151Z')+
    p('metalY','M171 148L178 142 190 168 183 175Z')
  return p('creamY','M236 141C179 156 173 -4 34 40L81 54 62 71C136 35 152 169 221 156Z')+
    p('shellY','M39 40C167 8 162 140 214 143C151 142 165 24 53 45Z')+
    p('creamD','M63 70Q118 16 170 121Q119 47 63 70Z')
}
function figure(){
  const {near,far}=arms()
  const upper=pack()+scarf()+far+jacket()+head()+near
  const size=[.78,.87,1,1,.96,1][rank]
  return at(beyond?302:[275,255,245,247,227,256][rank],690,
    at(-245,-690,legs()+at(244,322,at(-244,-322,upper),beyond?0:flying?3:[13,14,0,-4,11,5][rank])),0,beyond?.91:size)
}
// Layer the skyline from the hazy horizon to the nearest elevated roadway.
function blimp(x,y,s){
  return at(x,y,
    p('stone','M-87 -4L-106 -31 -85 -29 -55 -10 -73 1 -56 8 -87 23 -102 21Z')+
    p('navyY','M-89 0C-53 -39 86 -43 99 -2C97 31 -26 41 -89 0')+
    p('wisp','M-89 0Q-14 25 99 -2C97 31 -26 41 -89 0')+
    p('metalY','M-92 0Q-16 8 99 -2Q8 16 -92 0')+
    p('stone','M-22 24H45L32 33H-12Z')+
    many(9,i=>box(light,-12+i*5,26,3,3))+
    l(hot,1,'M-92 -1Q30 -14 98 -2M-84 -4Q49 -35 99 -2',.7)+
    e('halo',92,5,21)+e(light,92,5,3),-8,s)
}
function falling(x,y,angle,s){
  return at(x,y,p('smoke','M-22 -267Q-2 -214 -6 -170T-2 -11L2 -11Q1 -68 8 -131Q18 -191 5 -267Z')+
    p('smoke','M-2 -213L2 -216 1 -10H-1Z')+e('halo',0,-11,23,45)+
    p(snow,'M-3 -12L0 -41 3 -12Z')+
    p(ink,'M-3 -10L-7 -16 -7 -4 -4 -3Q-6 6 0 16Q6 6 4 -3L8 -5 6 -16 3 -10Z')+
    p(hot,'M-4 -7H-2L0 16Q-5 9 -4 -7'),angle,s)
}
function windows(count,cols,x,y,dx,dy,w,h){
  let grids=['','']
  for(let j=0;j<count;j++)for(let i=0;i<cols;i++){
    const hash=(19*j+31*i+i*j*3+count)%23
    if(hash<6) continue
    grids[+(hash<12)]+=`M${x+i*dx} ${y+j*dy}h${w}v${h}h-${w}Z`
  }
  return p(light,grids[0],.85)+p('#ef8345',grids[1],.64)
}
function tower(x,top,w,type,flip=false){
  // Unit tower is 100 wide. Vertical reveals catch light from the sun.
  const roof=type%2?
    p('ledge','M-32 0Q-30 -26 0 -42Q32 -25 32 0Z')+
    many(5,i=>l('stone',2,`M0 -41 Q${i*12-24} -22 ${i*13-26} 0`)):
    p('stone','M-32 2V-19L-19 -30V-44L-9 -56 0 -79 11 -56 11 -41 23 -36V-20L32 -13V2Z')+
    many(5,i=>box('ledge',-18+i*8,-25-(2-Math.abs(i-2))*12,3,51))
  const bright=type>=2
  return at(x,top,
    roof+box('stone',-2,-115,4,119)+e('halo',0,-114,21)+e(light,0,-114,3)+
    p('stone','M-50 150L-42 121V63L-34 51V0H34V51L42 63V120L50 150V1700H-50Z')+
    box('ledge',-36,0,72,7)+box('stone',-39,6,78,6)+
    many(5,i=>box(i<3?'#111c3a':'#07142e',-31+i*13,14,9,460))+
    windows(bright?32:15,5,-30,18,13,12,7,6)+
    many(4,i=>box('stone',-22+i*13,7,6,421)+box('ledge',-22+i*13,7,2,310))+
    p('ledge','M-50 610V125L-42 62V51L-35 39V9H-33V609Z')+
    (bright?
      p('stone','M-50 167L-37 130 -19 120 0 90 22 128 42 139 50 165V548H-50Z')+
      many(7,i=>box('ledge',-43+i*14,100+Math.abs(3-i)*17,5,410))+
      p('metal','M-50 163L0 92 50 163 0 105Z')+
      windows(26,6,-36,171,14,15,6,8):''),0,(flip?-1:1)*w/100,w/100)
}
function foreground(){
  return tower(35,940,153,3,true)+tower(214,1000,150,2,true)+
    p('stone','M-10 916Q316 1027 610 832V869Q347 1025 112 1087H-10Z')+
    l('gold',6,'M-10 916Q316 1027 610 832')+
    l(light,4,'M-10 927Q316 1038 610 843',1,'stroke-dasharray="8 7"')+
    tower(584,891,168,2)+tower(404,1029,106,3)+car(382,881,1.3)
}
function car(x,y,s){
  return at(x,y,p('smoke','M-132 1L12 -2V1Z')+
    p('#301f42','M-24 -12L-7 -4Q10 -16 29 -2L13 3 -18 3Z')+
    e('halo',-20,0,28,10)+e(light,-20,0,8,1)+e(light,24,-3,4,2),-12,s)
}
function cloud(x,y,s,side){
  return at(x,y,p('wisp','M-16 -38Q14 -61 38 -47Q77 -56 88 -33Q130 -43 168 -16L292 -4 240 -2 396 0 -16 3Z')+
    p('wisp','M-10 -17Q16 -39 60 -20Q80 -31 129 -13L226 -5 -10 -8Z')+
    p('#ffdb8a','M0 4L327 1 113 5 195 9 0 6Z',.65),-7,side*s,s)
}
function scene(){
  const sky=box('sky',0,0,600,1067)+
    many(62,i=>e(light,(i*137)%600,(i*i*27+13*i)%261,i%7?.95:1.6,1,.6))+
    cloud(0,288,.97,1)+cloud(600,211,.55,-1)+cloud(0,416,.78,1)+cloud(600,409,1.27,-1)+cloud(600,341,.86,-1)+
    e('blaze',276,501,419)+
    many(17,i=>at(276,465,p('ray','M0 0L-26 670H47Z'),i*21))+
    e('sun',276,465,173)+e('shine',276,465,265)+
    blimp(110,157,.82)+blimp(522,263,.32)+
    falling(403,186,32,1.12)+falling(478,136,32,.68)+falling(459,238,32,.82)
  const skyline=many(32,i=>box('#bd5866',i*20,504+i*53%141,17+i%12,405))+
    many(16,i=>tower(10+i*40,539+i*113%150,22+i*7%40,i%2,i<7))+
    box('haze',0,455,600,364)+
    many(10,i=>tower(i*72,610+i*59%130,62+i*3%37,i%2,i<5))+
    tower(546,462,72,2)+tower(33,472,85,3,true)+
    box('haze',0,500,600,435)
  const searchlights=many(3,i=>at([69,521,561][i],[704,733,843][i],
    p('beam','M-65 -740H70L4 0H-4Z')+e('shine',0,0,38),[40,-37,-54][i]))
  const front=tower(91,745,92,2,true)+tower(589,704,127,3)+tower(501,821,95,2)+tower(-16,626,116,2,true)+car(461,600,.78)+car(523,629,.49)+car(34,544,.54)
  return part('sunset',sky)+part('city',skyline+front+box('dusk',0,503,600,564)+searchlights)+foreground()+at(277,466,at(-245,-322,figure()),13,.89)
}
for(const [i,name] of names.entries()){
  flying=i===6
  file=name
  rank=i===7?3:i===6?2:i
  scrap=!rank; race=rank===4; night=rank===5; ace=rank===3; beyond=i===7; final=rank>2
  defs=new Set()
  palette()
  const body=i===6?scene():figure()
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${i===6?1067:720}">\n<defs>\n${[...defs].map(k=>colors[k]).join('')}</defs>\n${body}</svg>\n`
  writeFileSync(new URL(file+'.svg',import.meta.url),svg)
}
