// Katalog for nettbutikk.vestlien.no. Prisene her er fasit; kurven i nettleseren stoles aldri på.
export const MARKETS={
 no:{currency:'nok',locale:'nb',country:'NO',prices:{'t-skjorter':349,hoodies:699,capser:299},free:799,ship:79,home:60,base:'/'}
}
export const SIZES={'t-skjorter':['XS','S','M','L','XL','XXL'],hoodies:['S','M','L','XL','XXL'],capser:['One size']}
export const DARK=new Set(['navy','svart','skog'])
// id: [kategori, motiv, farger, navn]
export const PRODUCTS={
 'it-depends':['t-skjorter','depends',['hvit','navy','svart'],{no:'It depends.'}],
 'last-click-lyver':['t-skjorter','lastclick',['navy','hvit','gra'],{no:'Last click lyver'}],
 'rabatt-er-ikke-en-strategi':['t-skjorter','rabatt',['sand','hvit','svart'],{no:'Rabatt er ikke en strategi'}],
 'seo-er-ikke-dodt':['hoodies','seo',['navy','svart','skog'],{no:'SEO er ikke dødt'}],
 'nar-himmelen-stopper':['hoodies','himmel',['navy','svart','gra'],{no:'Når himmelen stopper'}],
 'ctr-caps':['capser','ctr',['navy','hvit','skog'],{no:'CTR caps'}]
}
export const COLOR_NAMES={navy:'navy',svart:'black',hvit:'white',gra:'heather grey',skog:'forest green',sand:'sand'}
// Gelato productUid per kategori og farge. {size} byttes med størrelsen (små bokstaver).
// Samme Gelato-konto som Trendfyr, så verdiene kan kopieres derfra. Tom verdi = ordren stoppes og logges.
export const GELATO_UID={'t-skjorter':{},hoodies:{},capser:{}}
export const PRINT_BASE='https://nettbutikk.vestlien.no/print/'
export function printUrl(lang,art,color){return PRINT_BASE+art+'-'+(DARK.has(color)?'dark':'light')+'.png'}
export function gelatoUid(cat,color,size){
 const t=GELATO_UID[cat]?.[color];if(!t)return ''
 return t.replace('{size}',size==='One size'?'one-size':size.toLowerCase())
}
export function priceCart(lang,items){
 const m=MARKETS[lang];if(!m)throw Error('Ukjent marked')
 if(!Array.isArray(items)||!items.length||items.length>20)throw Error('Tom eller ugyldig kurv')
 const lines=items.map(i=>{
  const p=PRODUCTS[i?.id],q=Math.floor(+i?.q)
  if(!p||!p[2].includes(i.c)||!SIZES[p[0]].includes(i.s)||!(q>=1&&q<=9))throw Error('Ugyldig vare')
  return {id:i.id,cat:p[0],art:p[1],color:i.c,size:i.s,q,name:p[3][lang],unit:m.prices[p[0]]}
 })
 const subtotal=lines.reduce((t,l)=>t+l.unit*l.q,0)
 return {m,lines,subtotal,shipping:subtotal>=m.free?0:m.ship}
}
export function catalogReady(){return Object.values(PRODUCTS).every(([cat,,colors])=>colors.every(c=>!!GELATO_UID[cat]?.[c]))}
