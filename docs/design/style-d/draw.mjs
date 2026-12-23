// Deco Rocket • all coordinates in the local space of a 600 × 720 costume plate.
// Run with node draw.mjs from anywhere. Only the used swatches go into each plate.
import {writeFileSync} from 'node:fs'
import { BONES as B, GROUND, skeleton, faults, limb, on } from './rig.mjs'
const flat=process.argv.includes('--flat')
const names = ['1-scrap','2-missile','3-iron','4-rook','5-juno','6-nix','7-scene','8-wings']
let flying, file, rank, scrap, ace, race, night, beyond, final, defs, colors
const n = x => +x.toFixed(2)
const many = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('')
const group = (t,s,a='') => `<g transform="${t}" ${a}>${s}</g>\n`
const at = (x,y,s,angle=0,sx=1,sy=sx) => group(`translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${n(sx)} ${n(sy)})`,s)
const part = (name,s) => `<g id="${name}">${s}</g>\n`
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
  grad('contact','030615:0:.85 060923:.6:.55 0b1023:1:0','cx=".5"')
  grad('wool','e49955 f3cd90 eccfa4 d8b28c b08870 997967 695365 3d354a 64556a')
  grad('cool','f6af6c d8bd9b bda28b 96807e 756176 534765 32314c 312a45 48506c')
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
    jet(0,224,43,race?89:flying?215:final?159:102)+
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
  return at(0,0,
    many(3,i=>at(-49+i*37,10-i*14,
      box('navy',-19,-51,38,113,5)+at(0,-95,rocket(0,0,.92),-90)+
      box('metal',-20,-59,40,9,2)+
      p('shell','M-17 -50H17V12H-17Z')+box('metal',-17,-37,34,4),-11+i*6))+
    p('navy','M-74 -9L46 -16 37 88 -46 85Z')+
    p('metal','M-77 -6L49 -23 50 -6 -74 13Z')+
    many(3,i=>p('metal',`M${-70+i*3} ${20+i*11}l100 -14 -3 6 -95 15Z`)),-5)
}
function turbine(){
  return at(0,0,e('goldD',0,0,106)+e('navyB',0,0,97)+e('goldD',0,0,94)+
    many(18,i=>at(0,0,p(night?'goldD':'chromeD','M-6 -27Q-7 -54 24 -88L-3 -91Q-28 -66 -14 -27Z')+
      p('shellD','M-6 -27Q-7 -54 24 -88L15 -90Q-20 -55 -6 -27Z'),20*i))+
    e('halo',0,0,94)+e('goldD',0,0,46)+e('navy',0,0,39)+e('shellB',0,0,32)+
    e('metalD',0,0,17)+e('amber',0,0,12),-12,.8,1)
}
function wing(side){
  return at(0,0,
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
  return at(0,0,
    p('gold','M-38 0Q-19 -40 0 -47Q36 -22 39 0L20 170 -23 170Z')+
    p('navy','M-36 1H37L29 53H-28Z')+
    many(5,i=>box('chrome',-37+i,2+i*10,74-i*2,6,2))+
    p('shell','M-34 51H34L20 146 -21 146Z')+
    p('cream','M-28 52L0 75 27 52 1 120Z')+
    many(3,i=>box('gold',-22-i*2,140+i*9,44+i*4,6,2))+jet(0,163,48,135),0)
}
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
function helmet(){
  const crown=scrap?'tin':rank===1?'chrome':final?'shell':'gold'
  const jaw=scrap?'tin':rank===1?'chrome':beyond?'mirror':'gold'
  const filter=e('navy',-28,17,17,16)+e(beyond?'mirror':jaw+'D',-30,16,15,15)+
    e('navyB',-31,16,11)+e('chromeD',-32,16,8)+e(ink,-32,16,6)+
    many(6,i=>at(-32,16,e('gold',0,-4,1.1),i*60))+e('amber',-32,16,2.4)
  return (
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
    comb()+filter+(rank>=2?glint(-33,-24,.65):''))
}

function patch(x,y,angle,s=1){
  return at(x,y,box('leatherD',-20,-14,40,28,4)+
    l('#edaf69',1.6,'M-18 -11H17V11H-17Z',1,'stroke-dasharray="3 3"')+
    p('shade','M-14 5L4 -7 -3 1 12 -5 0 5Z'),angle,s)
}
function laces(){
  return p('hide','M-14 24L8 23 8 115 -13 119Z')+
    many(7,i=>at(-2,28+i*12,
      e('gold',-9,0,2.6)+e('gold',9,0,2.6)+
      l('#241322',4,'M-9 0L9 11M9 0L-9 11')+
      l('#c89265',2.2,'M-9 0L9 11M9 0L-9 11')+
      l('#ffe5ac',1,'M-9 0L9 11')))
}
function gauge(){
  return at(-4,62,
    e('navy',0,2,20)+e('metalD',0,0,19)+e('glass',0,0,15)+
    e(final?'amber':'creamB',0,0,12)+
    many(7,i=>at(0,0,p(ink,'M-1 -12H1V-8H-1Z'),i*35-105))+
    p('#870925','M-4 5L7 -9 0 4Z')+bolt(0,0,2.2)+
    (final?e('halo',0,0,29,29,.52)+glint(10,-12,.48):''))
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
  const y=-32+(i-(rank-1)/2)*30
  const length=rank===1?202:222
  return at(0,y,
    box('navyY',110,-15,length-110,30,6)+
    box('chromeY',length-42,-15,26,30)+box('metalY',length-14,-16,16,32,3)+
    e('metalY',length+3,0,7,16)+e(ink,length+4,0,5,14)+
    at(length+35,0,rocket(0,0,.75),0,1.12,1)+
    p('metalY',`M136 -15H${length-42}L${length-46} -11H136Z`)+
    many(4,j=>box('metalY',153+7*j,-8,4,16,2)))
}
function bearing(x,y,r){
  return at(x,y,
    e('navyD',0,0,34)+e('metalD',0,0,30)+e('navyB',0,0,23)+
    e('shellB',0,0,18)+(final?star(0,0,14):bolt(0,0,8))+
    many(6,i=>at(0,0,bolt(0,26,1.8),60*i))+(rank>=2?glint(-15,-23,.82):''),0,r/34)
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
  if(scrap)return box('tinY',-37,-70,88,45,8)+box('chromeY',47,-60,53,25)+
    many(4,i=>box('copperY',51+i*10,-66,6,37,2))+
    box('copperY',88,-71,24,47,5)+e(ink,112,-47,8,21)+e('heart',114,-47,5,14)+
    box('leatherY',-19,-80,21,13,4)+box('tinY',-50,-57,24,19,2)+
    e('chromeD',-5,-48,18)+e('navy',-5,-48,13)+bolt(-5,-48,7)+scuffs(26,-52,.5)
  if(race)return at(0,-8,lance()+
    box('shellY',-20,-72,145,51,14)+p('creamY','M-18 -41L83 -73V-35Z')+
    box('metalY',90,-83,61,68,7)+many(3,i=>box('navyY',113+i*9,-82,5,66,2)),0,.7,.53)+
    bearing(57,-36,20)
  // Leave a shallow comb behind the trigger to clear the fire port. The
  // shroud widens towards the muzzles, independently of the grip spacing.
  const twin=rank===2
  return box('chromeY',-76,-43,138,17,5)+box('leatherY',-82,-48,19,29,5)+
    box('navyY',98,-31,74,24,5)+many(rank,barrel)+
    p('navyY','M-61 -26L-47 -40 33 -43 98 -58 153 -53 146 -5 73 -8 38 -26Z')+
    p(twin?'shellY':'tinY','M-64 -26L-60 -36Q-41 -42 13 -41Q56 -41 98 -59L109 -13 62 -13 39 -26Z')+
    p('rim','M-60 -36Q-41 -42 13 -41Q56 -41 98 -59L97 -55Q63 -40 10 -39Q-38 -40 -60 -36Z')+
    p('metalY','M-64 -29L36 -30 69 -17H110V-12H64L37 -25H-64Z')+
    (twin?p('navyY','M5 -34L95 -52 94 -16Z')+
      many(3,i=>p('metalY',`M${-28+25*i} ${-34+i*3}L100 ${-53+13*i}v5Z`)):scuffs(-3,-33,.52))+
    box('metalY',97,twin?-64:-54,53,twin?65:45,6)+
    many(3,i=>box('navyY',114+i*10,twin?-63:-53,5,twin?63:43,2))+
    bearing(89,-33,twin?27:24)+bolt(-48,-33,2.7)
}
// Local frames: x across a bone, y along it. Only the skeleton supplies world anchors.
let rig
const pos = (o,s,a=0,sx=1,sy=sx)=>at(o.x,o.y,s,a,sx,sy)
const direction = (u,v)=>Math.atan2(u.x-v.x,v.y-u.y)*180/Math.PI
const along = (u,v,s)=>pos(u,s,direction(u,v))
const pt = q=>n(q.x)+' '+n(q.y)
const local = (q,o,a)=>on({x:0,y:0},-a,q.x-o.x,q.y-o.y)
const cut = (name,d,content)=>{
  const key=file+'-'+name
  return '<clipPath id="'+key+'"><path d="'+d+'"/></clipPath><g clip-path="url(#'+key+')">'+content+'</g>'
}
const dark='#222333', rust='#a34e2b', pale='#efd3a1', accent=()=>night?'#813b98':race?'#a61722':'#ff8324'
function headLayer(){
  const {head,pose}=rig
  const d='M-40 -6Q-39 -40 -3 -43L26 -53 19 -39Q52 -22 41 22L26 43 2 43 -31 26Z'
  const art=p('#dfae5a',d)+p(dark,'M-27 -12Q6 -21 45 -12L44 10Q23 21 -19 12Z')
  return pos(head,flat?art:helmet(),pose.lean/2+pose.look,B.head/88)
}
function packLayer(){
  const {pose,chest,near}=rig
  const shoulder=local(near.shoulder,chest,pose.lean)
  const tank=box('#586377',-27,-17,54,169,23)+box(dark,-19,143,38,27,3)
  if(!flat){
    // All pack measurements are relative to the near shoulder in the spine frame.
    // The crossbars run all the way from the outside cradle to the belt.
    const pair=rank===1?[-120,-68,.76]:rank===2?[-134,-84,.89]:[-128,-82,1.01]
    const [x,y,scale]=pair
    const mate=x+scale*67
    const rail=(w,h)=>at(w,h,
      box('navyY',0,0,43-w,19,6)+box('metalY',0,2,43-w,6,2)+
      many(4,i=>bolt(12+i*32,10,2.4)))
    const mount=box('hide',-36,-7,98,139,14)+
      (scrap?rail(-65,74):
        p('navy',`M${x} 0H-20L38 94 27 124 ${x} 92Z`)+
        rail(x,-10)+rail(x,86)+l('metal',8,`M${mate} -7L24 104`))
    const tanks=scrap?bottle(-49,-24,0,.79):
      bottle(mate,y+16,0,scale*.94,true)+bottle(x,y,0,scale)
    const gear=night?at(-102,-6,turbine(),0,.88):
      race?at(-103,-51,fin(),0,.86)+at(-91,-29,engine(),0,.92):
      ace?at(-97,-33,rack(),0,.89)+at(-93,38,fin(),0,.68):
      rank===2?at(x+33,-12,turbine(),0,.49):''
    const wings=beyond?at(-56,26,wing(-1),0,.96,.75)+at(5,21,wing(1),-24,.78,.86):''
    return pos(chest,wings+at(shoulder.x,shoulder.y,mount+tanks+
      (beyond?at(-106,6,fin(),0,.68):gear)),pose.lean)
  }
  return pos(chest,at(shoulder.x,shoulder.y,
    box(dark,-21,14,72,104,13)+(scrap?'':at(-5,-3,tank))+
    at(scrap?-25:-42,-2,tank,0,scrap?1.16:1)),pose.lean)
}
function core(){
  return at(race?-15:14,race?35:rig.pose.hands[1]==='front'?27:37,
    e(ink,0,3,35)+e('metalD',0,0,34)+e('navyD',0,0,29)+e('gold',0,0,26)+e('heart',0,0,24)+
    p('#ffae00','M-5 22Q-24 12 -14 -7Q-14 4 -8 3Q3 -7 -3 -22Q10 -17 10 0L15 -8Q24 12 5 22Z')+
    p(light,'M-3 21Q-15 15 -10 5L-6 12Q4 3 4 -8Q17 17 2 21Z')+e('halo',0,2,52,52,.55)+many(8,i=>at(0,0,bolt(0,31.4,1.45),i*45))+
    p(snow,'M0 20Q-8 15 2 5Q12 20 0 20'),0,race?.63:.79,race?.7:.84)
}
function strap(x,y,a,length){
  return at(x,y,
    box('leather',-10,0,20,length,6)+l('#ffce76',1,`M-7 3v${length-9}M7 3v${length-9}`,.7,'stroke-dasharray="3 3"')+
    box('metalD',-13,29,26,26,4)+box('leather',-9,33,18,18,2)+box('goldY',-9,39,18,4)+
    many(3,i=>bolt(0,64+i*9,1.7)),a)
}
function holster(){
  const pistol=rank>=2&&!night
  return at(-14,12,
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
    p('leatherD','M-23 10L1 32 27 10 24 25 2 43 -21 31Z')+bolt(1,35,4),0,.84)
}
function flyingCoat(d,m,f,h,j,collar){
  const {chest,pelvis,pose,near}=rig
  const strapOver=(start,end)=>strap(start.x,start.y,direction(start,end),Math.hypot(start.x-end.x,start.y-end.y))
  const facing=final?p(beyond?'mirror':race?'cream':'navy','M-58 -6L9 15 57 -11 59 39 13 90 -47 41Z')+
    many(3,i=>at(11,45+i*10,p('metal','M-55 -32L0 3 45 -31 36 -15 0 12 -52 -17Z'))):''
  const coat=p('coat',d)+cut('tailoring',d,
    p('coatB','M-80 -28H73V34Q12 64 -65 48Z')+
    p('shade','M-66 12Q-24 57 57 37L28 74 -65 64Z')+
    p('coatD','M-64 45Q-24 81 44 52L18 69 39 64Q-17 94 -50 68Z')+
    p('coatD','M-62 76L-8 94 57 68 18 95 44 89 -20 112Z')+
    p('shade','M-51 90L-5 107 56 80 37 121 -43 128Z')+
    p('coatD','M-67 99L-33 99 -3 121 49 101 64 128 -55 144Z')+
    l(ink,7,'M34 -6L-20 142')+l('gold',3,'M34 -6L-20 142',1,'stroke-dasharray="1.5 1"')+
    at(-13,118,box('gold',-3,-6,6,16,2),23)+facing+
    strapOver(on(m,0,18,-19),on(h,0,1,-19))+
    strapOver(on(f,0,-5,-18),on(j,0,10,-18))+
    (rank<2?patch(-11,85,-12,.72):'')+
    p('shade','M-64 -8H64L20 42 -53 19Z'))
  const collarArt=p('leather',collar)+p('hide','M-44 -41Q-3 -64 45 -42L26 -13 0 -10Z')+
    p(rank>=2?'creamD':'coatD','M-48 -45Q-29 -24 6 -21L15 3 -4 7 -36 -9Z M45 -42L44 -12 21 4 17 -22Z')+
    p('metal','M-48 -45Q-32 -31 6 -23L9 -17 -42 -34Z M17 -22L45 -43 44 -35 17 -16Z')+
    l('#fbc687',1.1,'M-41 -30L-31 -11 -5 3 10 1M23 -1L39 -14 42 -29',.86,'stroke-dasharray="3 2"')+bolt(-21,-11)
  const belt=p('leather','M-54 -32Q-2 -21 52 -32L56 -4Q8 8 -55 -4Z')+
    p('metal','M-54 -32Q-2 -21 52 -32V-29Q3 -18 -54 -29Z')+
    many(3,i=>bolt(-37+i*12,-17,2.5))+box('metalD',-3,-29,40,29,4)+
    box('navy',2,-24,30,19,2)+star(17,-15,8)
  return pos(chest,coat+collarArt+core(),pose.lean)+pos(pelvis,belt,pose.hips)+
    pos(near.hip,holster(),direction(near.hip,near.knee))
}
function torsoLayer(){
  const {chest,near,far,pelvis,pose}=rig
  const c=q=>local(q,chest,pose.lean), m=c(near.shoulder), f=c(far.shoulder)
  const h=c(near.hip), j=c(far.hip), height=B.spine
  const jacket='M'+pt(on(m,0,-3,-18))+'Q0 -34 '+pt(on(f,0,8,-16))+
    'Q'+pt(on(f,0,29,36))+' '+pt(on(j,0,22,-55))+
    'L'+pt(on(j,0,29,3))+'Q0 '+(height+18)+' '+pt(on(h,0,-27,4))+
    'L'+pt(on(h,0,-19,-55))+'Q'+pt(on(m,0,-17,45))+' '+pt(on(m,0,-3,-18))+'Z'
  const collar='M-47 -45Q-18 -27 11 -24L46 -43 43 -7 16 6 -37 -12Z'
  const pelvisShape=pos(pelvis,p(flat?'#d8b886':'cool','M-43 -20H42L36 3Q11 6 6 17Q-2 8 -30 6Z'),pose.hips)
  if(!flat)return pelvisShape+flyingCoat(jacket,m,f,h,j,collar)
  return pelvisShape+pos(chest,p(rust,jacket)+p('#582529',collar)+e('#f6ac3d',race?-16:14,race?32:36,24),pose.lean)+
    pos(pelvis,p(dark,'M-52 -31Q0 -21 52 -31L56 -5Q1 5 -56 -6Z'),pose.hips)
}
function foot(a,near){
  const path='M-16 -16Q1 -23 15 -16Q24 3 42 7Q57 10 53 28Q26 34 2 28H-20Q-23 15 -16 -16Z'
  if(!flat){
    const depth=near?.94:1
    const resting=!a.sole
    const jetLength=race&&near?30:flying?132:beyond?78:near?42:69
    const shadow=resting?e('contact',a.ankle.x+16,GROUND[near?'near':'far'],59,11):''
    const art=(!resting?jet(-8,29,23,jetLength):'')+
      p('hide',path)+p('leatherD','M-19 13Q13 12 20 -5L29 2Q19 16 5 27L-21 28Z')+
      p(near?'leatherY':'navyY','M-13 -16Q-4 -6 17 -15L15 -9 21 0 -4 -2 11 1 -9 4Z')+
      p('metal','M4 23Q15 6 29 2L35 5 13 26Z')+
      p(final?'shellB':rank===2?'chromeB':'leatherB','M12 26Q20 5 36 6Q56 9 53 26Z')+
      p('rim','M21 14Q36 -2 50 15Q36 5 21 14')+
      e('metalD',-7,5,13)+e('navyB',-7,5,9)+e('amber',-7,5,4.5)+
      p('navyY','M-21 22Q23 28 54 23L53 34H6L1 31 -2 34H-21Z')+
      p('metal','M-21 23Q18 27 54 22V26Q17 31 -21 26Z')+
      (!near?p('#141d38',path,.22):'')+
      (scrap&&near?many(7,i=>at(-18,21,p(i%2?light:hot,'M-1 4L1 14 -1 36Z'),60+20*i,.44+i%3*.19)):'')+
      (final||near?e('halo',-10,29,26,14)+e(light,-10,28,9,1.5):'')
    return shadow+pos(a.ankle,art,a.sole,depth,1)
  }
  return pos(a.ankle,p(near?dark:'#141628',path)+p('#101126','M-20 25H54L53 34H-20Z'),a.sole)
}
// Use the rig's continuous envelope, rounding the two sides of its joint.
// The inside seam meets before the joint, the outside travels around it.
function tailored(a,b,c,leg){
  const radii=leg?[33,22,16]:[21,16,11.5]
  const base=limb(a,b,c,radii)
  const first=direction(a,b), second=direction(b,c)
  const turn=((second-first+540)%360)-180
  if(Math.abs(turn)<2)return base
  const [top,r,end]=radii
  const side=(sign)=>{
    const upper=(x,y)=>pt(on(a,first,x*sign,y))
    const lower=(x,y)=>pt(on(b,second,x*sign,y))
    const elbow=(x,y)=>pt(on(b,first,x*sign,y))
    const inside=turn*sign<0
    const sweep=turn>0?1:0
    const inset=inside?Math.min(58,r*Math.tan(Math.abs(turn)*Math.PI/360)):0
    const joint=inside?'Q'+elbow(r,-inset)+' '+lower(r,inset+7):
      'A'+r+' '+r+' 0 0 '+sweep+' '+lower(r,0)
    const start=inside?elbow(r,-inset-7):elbow(r,0)
    const startLower=inside?lower(r,inset+7):lower(r,0)
    const width=leg?38:20.5
    // Tight elbows need room for the forearm on the inside of a bend.
    const run=(leg?B.thigh:B.upperArm)-inset-(inside?7:0)
    const high=[upper(top,0),upper(width+2,run*.18),upper(width,run*.31),upper(width-3,run*.49)]
    const mid=leg?[upper(35,run*.69),upper(31,run*.77),start]:[upper(18,run*.67),upper(16,run*.87),start]
    const low=leg?[lower(26,inset+36),lower(27,65+inset*.42),lower(22,91)]:[lower(18,inset+14),lower(17,61+inset*.36),lower(13,86)]
    const cuff=[lower(end,leg?126:94),pt(on(c,second,sign*end,0))]
    if(sign===-1)return 'M'+high[0]+'C'+high.slice(1).join(' ')+'C'+mid.join(' ')+joint+'C'+low.join(' ')+'Q'+cuff.join(' ')
    const back=inside?'Q'+elbow(r,-inset)+' '+start:'A'+r+' '+r+' 0 0 '+(1-sweep)+' '+start
    return 'A'+end+' '+end+' 0 0 0 '+cuff[1]+'Q'+cuff[0]+' '+low[2]+'C'+low[1]+' '+low[0]+' '+startLower+back+
      'C'+mid[1]+' '+mid[0]+' '+high[3]+'C'+high[2]+' '+high[1]+' '+high[0]
  }
  return side(-1)+side(1)+'A'+top+' '+top+' 0 0 0 '+pt(on(a,first,-top,0))+'Z'
}
function bootShaft(near){
  const guard=rank===2?'chrome':beyond?'mirror':'shell'
  return p('hide','M-33 14Q1 4 34 15V166H-33Z')+
    p('leather','M-32 14Q2 3 31 13L28 30Q-4 20 -29 31Z')+
    p('metal','M-32 13Q-3 2 32 13V16Q0 7 -32 17Z')+
    p('shade','M-27 28Q-6 20 24 28L14 97 -18 94Z')+
    pos({x:near?3:7,y:6},laces(),0,near?.85:.69,1.02)+
    (rank>=2?p('metal','M-28 1L0 -13 26 1 22 47 13 78 12 24 -12 24 -16 74 -27 55Z')+
      p(guard,'M-26 4L1 -10 26 5 21 31 16 45 12 19 -10 19 -18 42Z')+
      p('shade','M-22 3Q-2 13 18 3L11 19 -10 19Z',.65)+
      many(3,i=>at(0,i*4,p('metal','M-14 3L2 7 17 2 2 10Z')))+
      p(guard,'M-24 32L-16 90 -18 121 -27 108Z'):'')+
    p('rim','M-23 10L-19 11 -23 68 -14 127 -28 82Z',.72)+
    box('leather',-22,118,44,14,3)+box('metal',-21,120,12,10,2)+box('hide',-18,122,7,6,1)+
    p('leatherY','M-20 132L18 136 22 145 -12 141 18 150 -18 150Z')+
    (scrap?p(near?'tin':'copper','M-26 2L20 -3 29 29 -28 47Z')+scuffs(-2,18,.54)+bolt(-15,11)+bolt(14,24):'')
}
function suitLeg(a,near,d){
  const upper=along(a.hip,a.knee,
    box(near?'wool':'cool',-41,-43,82,239)+
    p('shade','M-45 -9H41V34L13 65 -32 78Z',.78)+
    p('clothD','M-37 24Q-9 25 31 9Q14 27 -16 40L9 43 -28 52Z',.82)+
    p('shade','M-25 39Q2 44 38 11L35 35 7 60 23 39 -18 51Z',.76)+
    p('rim','M-36 27L-25 40Q-33 61 -21 94L-37 77Z',.52)+
    l('#76504a',1.5,'M-24 -8Q-33 65 -18 119',.65)+
    l('#ffe0a0',1.5,'M-26 -8Q-35 65 -20 119',.8)+
    p('clothD','M-37 69Q-5 107 29 89Q17 102 -2 104L26 116 -15 123 -30 105Z')+
    p('shade','M-30 89Q-9 106 29 97L6 112 -13 104Z')+
    p('clothD','M-32 113Q-4 131 25 113L12 130 21 138 -18 151 -28 132Z')+
    p('shade','M-26 119Q5 133 25 116L9 135 -21 129Z')+
    p('rim','M-28 100Q-21 112 -5 116L-22 113Z M-15 138L16 130 -12 143Z',.62)+
    (scrap&&!near?patch(4,79,12,.78):''))
  const lower=along(a.knee,a.ankle,
    p(near?'wool':'cool','M-25 -14Q-6 -21 24 -8L33 29 -32 32Z')+
    p('shade','M-33 -17L4 -1 24 -5 17 11 -27 17Z',.72)+bootShaft(near))
  return p(near?'wool':'cool',d)+cut(near?'nearTrouser':'farTrouser',d,upper+lower)+
    (!near?p('#112044',d,.21):'')+
    (final?along(a.knee,a.ankle,at(-21,60,p('metal','M-9 0L0 -21Q13 0 7 50H-5Z')+
      p('shell','M-9 1L-16 -25 -8 30Z')+many(3,i=>box('chrome',-7,36+i*6,14,4,1))+
      e('halo',0,53,20,28)+e(light,0,53,7,2),0,.86)):'')
}
function legLayer(a,near){
  const d=tailored(a.hip,a.knee,a.ankle,true)
  if(!flat)return suitLeg(a,near,d)+foot(a,near)
  const boot=along(a.knee,a.ankle,p(near?dark:'#141628','M-35 17Q0 6 35 15V176H-35Z'))
  return p(near?pale:'#aa998c',d)+cut(near?'frontBoot':'backBoot',d,boot)+foot(a,near)
}
function jacketSleeve(a,near,d){
  const inside=Math.sign(Math.sin((direction(a.elbow,a.wrist)-direction(a.shoulder,a.elbow))*Math.PI/180))
  const upper=along(a.shoulder,a.elbow,
    box('coat',-23,-28,46,157)+
    p('shade','M-29 12Q-3 -3 30 15V52L-28 66Z')+
    p('rim','M-19 20Q-18 49 -10 74L-20 57Z',.54)+
    l('#fcaf63',1.1,'M-13 9Q-12 38 -8 61',.58,'stroke-dasharray="3 2"')+
    at(0,68,p('coatD','M-21 -12Q1 -3 21 -7L17 9 -10 17 8 21 -20 30Z')+
      p('shade','M-20 3Q-9 13 18 8L-12 19Z'),0,inside,1)+
    (rank<2?patch(-6,34,17,.64):''))
  const forearm=along(a.elbow,a.wrist,
    p('coat','M-19 9Q-15 -16 -3 -17Q11 -16 17 8V115H-18Z')+
    p('rim','M-15 -7Q-4 -18 7 -11Q-6 -12 -15 -1Z',.46)+
    p('coatD','M-18 1Q-5 12 18 8L-5 20 16 22Q5 34 -19 28Z')+
    p('shade','M-19 9Q4 17 18 11L-1 23 -14 19Z')+
    p('leather','M-24 36Q0 49 24 36V114H-22Z')+
    p('metal','M-24 37Q0 49 24 37V42Q0 55 -24 42Z')+
    (rank>1?p(beyond?'mirror':race?'cream':'shell','M-21 46Q0 53 22 45L14 84 -16 92Z')+
      p('metal','M-18 46L-12 49 -9 87 -16 92Z'):'')+
    box('navy',-22,90,44,13,2)+box('metal',-21,92,42,4)+
    (rank>1||rank===1&&near?at(2.5,20,gauge(),0,.73):''))
  const cap=along(a.shoulder,a.elbow,at(0,0,
    p(rank===2?'chromeB':rank<2?'coatB':ace?'goldB':'shellB','M-28 18Q-32 -25 -4 -29Q27 -33 29 16Q-1 -1 -28 18Z')+
    p('rim','M-28 16Q-33 -20 -5 -29Q-29 -15 -28 16Z')+
    p(rank<2?'leather':'metal','M-28 16Q0 -1 29 14V20Q2 6 -28 22Z')+
    (rank>1?many(3,i=>p('metal',`M-22 ${6-i*5}q17 -12 ${42-i*6} -3q-20 -5 -40 6`))+glint(-21,-14,.49):bolt(-8,0,3)),0,.85))
  return p('coat',d)+cut(near?'sleeveNear':'sleeveFar',d,upper+forearm)+cap+(!near?p('#121b3b',d,.28):'')
}
function armLayer(a,near){
  const d=tailored(a.shoulder,a.elbow,a.wrist,false)
  if(!flat)return jacketSleeve(a,near,d)
  return p(near?'#bf6333':'#653338',d)+
    cut(near?'frontCuff':'backCuff',d,along(a.elbow,a.wrist,box(dark,-28,59,56,65)))+
    along(a.shoulder,a.elbow,p(near?accent():'#683e38','M-28 19Q-35 -23 -5 -29Q27 -33 29 16Q-1 0 -28 19Z'))
}
function handleAngle(a){
  if(night)return direction(a.wrist,a.palm)+180
  return rig.weapon.angle
}
function role(a){return night?'blade':rig.pose.hands[a===rig.near?0:1]}
function holding(a){return ['blade','rear','front'].includes(role(a))}
// At a forward station the palm is under the load. The four fingertips turn up
// on the visible side of a steel saddle that bolts to the lower barrel.
function cradle(){
  return p('leatherB','M-23 -4Q-32 -12 -27 -27Q-25 -33 -18 -24L-8 -14 18 -16 22 5Q12 22 -12 16Z')+
    box('navyY',-25,-37,50,33,7)+box('metalY',-25,-12,50,9,3)+
    p('leatherD','M-23 -9Q-18 0 22 -10Q20 22 -10 16L-24 7Z')+
    many(4,i=>at(-16+i*10,-2,
      p('leather','M-5 6V-22Q-4 -28 2 -27L6 -23V-4Q6 2 2 6Z')+
      p('coatB','M-5 -18V-26Q0 -32 5 -26V-18Q1 -21 -5 -18Z')+
      p('rim','M-5 -22Q-6 -33 4 -27Q-3 -29 -5 -22Z')+
      l(ink,1.4,'M-4 -9L5 -10M-3 -18H5',.8),-12+3*i,1,[.89,1.13,1.04,.78][i]))+
    p('rim','M-19 6Q6 9 18 0Q8 13 -19 6',.6)
}
function gripShaft(trigger){
  return (trigger?l('metal',3.6,'M9 1Q36 5 31 -33')+p('gold','M15 -32L22 -32 18 -14 24 -9 15 -12Z'):'')+
    p('hide','M-13 -46H13L9 -4 12 24 -10 24 -8 -7Z')+
    box('metalY',-12,20,25,6,2)+box(ink,-13,-37,26,15,2)+
    box('metalY',-14,-35,28,4,1)+box('#ce8748',-8,-31,3,10)+
    box('metalY',-13,-23,26,3,1)+
    p('metal','M-8 -21H-4L-6 20H-10Z')
}
function pointingHand(a){
  // Align the index knuckle with the raised forearm.
  return pos(a.palm,
    p('redB','M-13 19L-18 8Q-24 -5 -13 -17L9 -22Q21 -17 17 5L10 21Z')+
    p('red','M2 -12L6 -46Q9 -54 15 -48L15 -30 13 -9Z')+
    l('#6d132a',1.6,'M5 -32L14 -30M5 -40L14 -39')+
    p('rim','M5 -35L7 -47Q10 -54 14 -48L9 -46Z')+
    many(3,i=>at(-13+i*8,-11-i*2,box('red',-5,-8,10,15,4)+p('rim','M-4 -3Q-1 -12 4 -5Z')))+
    p('redD','M9 4Q28 -9 25 -17Q21 -21 16 -13L8 -10Z')+
    at(-2,1,box('#ae1426',-12,-10,24,21,2)+
      l(light,1.2,'M-10 -9H10V9H-10Z',1,'stroke-dasharray="2 2"')+star(0,0,9),-8),
    direction(a.wrist,a.palm)+180)
}
function handLayer(a,near){
  const angle=holding(a)?handleAngle(a):direction(a.wrist,a.palm)
  const color=near?'#ce2530':'#382030'
  if(!flat){
    const c=near?'red':'leather'
    const wrist=along(a.wrist,a.palm,p(c,'M-11 -8Q0 -3 11 -8L16 18 -15 19Z'))
    if(near&&(beyond||flying))return wrist+pointingHand(a)
    if(role(a)==='front')return wrist+pos(a.palm,cradle(),angle)
    const palm=p(c+'B','M-22 -10Q-16 -23 3 -18Q17 -16 19 1L13 14Q-2 26 -17 14Z')
    const digits=many(4,i=>at(near?0:-9,-13+i*8.3,
      p(c+'Y','M-3 -3Q0 -6 6 -5L21 -4Q27 -1 21 5L3 5Q-4 5 -3 -3Z')+
      p(c+'B','M13 -4Q20 -6 23 -1Q24 6 15 4Z')+
      p('rim','M-1 -2Q3 -7 17 -4L10 -2Z',.82)+
      l(ink,1.1,'M12 -3L14 3',.76),
      -6+i*4,near?.87:1.1-i*.054,1))
    const thumb=p(c+'D','M-19 3Q-24 -8 -13 -17L1 -19Q9 -18 11 -11Q10 -7 4 -7L-5 -10 -10 2Z')+
      p('rim','M-18 -8Q-10 -25 7 -16Q-7 -18 -18 -8Z')+
      p(c+'B','M-2 -18Q7 -19 10 -12Q11 -7 4 -8L-4 -12Z')
    const badge=near?at(-8,1,box('#a61127',-11,-11,22,22,3)+l('#ffc279',1.3,'M-10 -10H10V10H-10Z',1,'stroke-dasharray="3 2"')+star(0,0,9),5):''
    // The tang is drawn between the palm and curled fingers. Its exposed
    // ends meet the receiver and pommel in the weapon group.
    const shaft=holding(a)?box('hide',-8,-20,17,41,2):''
    if(near&&ace){
      const web=box('leather',-7,-28,15,55)+l(light,1,'M-5 -28V27M5 -28V27',.72,'stroke-dasharray="2 3"')
      return wrist+pos(a.palm,palm+web+digits+thumb+badge,-4)
    }
    return wrist+pos(a.palm,palm+shaft+digits+thumb+badge,angle)
  }
  const fingers=box(color,-17,-17,35,35,10)+at(-9,-12,box(color,-11,-7,26,14,7),-12)
  return along(a.wrist,a.palm,p(color,'M-14 -6H14L19 20H-18Z'))+pos(a.palm,fingers,angle)
}
function handle(a){
  if(!flat){
    if(role(a)==='front')return pos(a.palm,box('navyY',-24,-39,48,32,5),handleAngle(a))
    return pos(a.palm,gripShaft(role(a)==='rear'),handleAngle(a))
  }
  return pos(a.palm,box('#382430',-8,-38,16,67,4)+box('#db9646',-11,24,22,5,2),handleAngle(a))
}
// Short raised receiver, with circular bearings and the same barrel cluster as the long gun.
function shoulderGun(){
  const count=ace?3:2
  const len=ace&&!beyond?135:165
  return box('leatherY',-53,-79,36,50,9)+box('goldY',-50,-80,11,54,3)+
    many(count,i=>{
      const length=len-(count===3&&i!==1?21:0)
      return at(0,-54+(i-(count-1)/2)*29,
        box('navyY',5,-15,length-53,30,5)+
        box('chromeY',length-78,-16,18,32,2)+
        box('goldY',length-59,-16,10,32,3)+
        e('metalY',length-49,0,7,16)+e(ink,length-48,0,5,14)+
        at(length-32,0,rocket(0,0,.69),0,.8,1))
    })+
    p('shellY','M-48 -33V-75L4 -92 31 -88V-23L8 -14 -25 -17Z')+
    p('metalY','M-47 -75L-37 -85 20 -84 34 -96V-14L11 -9 -37 -19 -37 -24 17 -19 17 -78Z')+
    many(3,i=>box('metalY',30+i*5,-86,3,68,1))+
    p('navyY','M-41 -69L9 -81 9 -34 -41 -46Z')+
    many(3,i=>p('goldY',`M-42 ${i*6-65}L7 ${i*11-72}v6Z`))+
    e('metalD',4,-53,27)+e('navyB',4,-53,22)+e('shellB',4,-53,17)+
    (ace?star(4,-53,13):bolt(4,-53,7))+glint(-12,-73,.76)
}
function weaponLayer(){
  const {near,far,weapon:w}=rig
  if(!flat){
    if(night)return [near,far].map(a=>handle(a)+pos(a.palm,
      box('metalY',-25,-39,50,12,4)+at(0,-53,rotor(),a===near?12:32,a===near?.69:.52),handleAngle(a))).join('')
    const origin=role(near)==='rear'?near.palm:far.palm
    const casing=ace||flying?at(14,-16,shoulderGun()):scrap?at(0,-9,gun(),0,.9,.83):gun()
    return [near,far].filter(holding).map(handle).join('')+pos(origin,casing,w.angle)
  }
  if(night)return [near,far].map(a=>handle(a)+pos(a.palm,
    at(0,-57,many(3,i=>at(0,0,p(accent(),'M-6 2Q-31 -62 23 -95L9 4Z'),i*120))+e(dark,0,0,20)),handleAngle(a))).join('')
  const origin={x:w.at[0],y:w.at[1]}
  const length=scrap?86:race?264:beyond||flying?176:ace?143:278
  const width=scrap?26:race?28:ace?74:43
  const housing=box(accent(),race?-11:-40,-width-(race?12:16),length+(race?11:40),width,10)
  return pos(origin,housing,w.angle)+[far,near].filter(holding).map(handle).join('')
}
function figure(){
  const {near,far}=rig
  return part('pack',packLayer())+part('farArm',armLayer(far,false))+
    part('farLeg',legLayer(far,false))+part('nearLeg',legLayer(near,true))+
    part('torso',torsoLayer())+part('head',headLayer())+part('weapon',weaponLayer())+
    part('farHand',handLayer(far,false))+part('nearArm',armLayer(near,true))+part('nearHand',handLayer(near,true))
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
    blimp(110,157,.82)+blimp(538,158,.32)+
    falling(403,186,32,1.12)+falling(478,136,32,.68)+falling(392,237,32,.82)
  const skyline=many(32,i=>box('#bd5866',i*20,504+i*53%141,17+i%12,405))+
    many(16,i=>tower(10+i*40,539+i*113%150,22+i*7%40,i%2,i<7))+
    box('haze',0,455,600,364)+
    many(10,i=>tower(i*72,610+i*59%130,62+i*3%37,i%2,i<5))+
    tower(546,462,72,2)+tower(33,472,85,3,true)+
    box('haze',0,500,600,435)
  const searchlights=many(3,i=>at([69,521,561][i],[704,733,843][i],
    p('beam','M-65 -740H70L4 0H-4Z')+e('shine',0,0,38),[40,-37,-54][i]))
  const front=tower(91,745,92,2,true)+tower(589,704,127,3)+tower(501,821,95,2)+tower(-16,626,116,2,true)+car(461,600,.78)+car(523,629,.49)+car(34,544,.54)
  return part('sunset',sky)+part('city',skyline+front+box('dusk',0,503,600,564)+searchlights)+foreground()+at(5,166,figure(),0,.96)
}
for(const [i,name] of names.entries()){
  flying=i===6
  file=name
  rank=i===7?3:i===6?2:i
  scrap=!rank; race=rank===4; night=rank===5; ace=rank===3; beyond=i===7; final=rank>2
  rig=skeleton(flying?'8-wings':name)
  const errors=faults(rig)
  if(errors.length)throw Error(name+' '+errors.join(', '))
  defs=new Set()
  palette()
  const body=flying&&!flat?scene():figure()
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 ${flying&&!flat?1067:720}">\n<defs>\n${[...defs].map(k=>colors[k]).join('')}</defs>\n${body}</svg>\n`
  writeFileSync(new URL(file+'.svg',import.meta.url),svg)
}
