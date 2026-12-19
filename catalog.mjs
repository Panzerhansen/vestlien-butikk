// Katalog for nettbutikk.vestlien.no. Prisene her er fasit; kurven i nettleseren stoles aldri på.
export const MARKETS={
 no:{currency:'nok',locale:'nb',country:'NO',prices:{'t-skjorter':349,hoodies:699,capser:299,kopper:249},free:799,ship:79,home:60,base:'/'}
}
export const SIZES={'t-skjorter':['S','M','L','XL','XXL'],hoodies:['S','M','L','XL','XXL'],capser:['One size'],kopper:['325 ml']}
export const DARK=new Set(['navy','svart','skog'])
// id: [kategori, motiv, farger, navn]
export const PRODUCTS={
 'it-depends':['t-skjorter','depends',['hvit','navy','svart'],{no:'It depends.'}],
 'det-kommer-an-pa':['t-skjorter','kommeran',['hvit','navy','svart'],{no:'Det kommer an på.'}],
 'last-click-lyver':['t-skjorter','lastclick',['navy','hvit','gra'],{no:'Last click lyver'}],
 'rabatt-er-ikke-en-strategi':['t-skjorter','rabatt',['sand','hvit','svart'],{no:'Rabatt er ikke en strategi'}],
 'utm-eller-det-skjedde-ikke':['t-skjorter','utm',['navy','hvit','gra'],{no:'UTM eller det skjedde ikke'}],
 'korrelasjon-er-ikke-kausalitet':['t-skjorter','korr',['hvit','svart','sand'],{no:'Korrelasjon er ikke kausalitet'}],
 'noindex-nofollow-nofun':['t-skjorter','noindex',['svart','navy','gra'],{no:'noindex, nofollow, nofun'}],
 'forutsigbart-irrasjonell':['t-skjorter','irrasjonell',['sand','hvit','navy'],{no:'Forutsigbart irrasjonell'}],
 'seo-er-ikke-dodt':['hoodies','seo',['navy','svart','skog'],{no:'SEO er ikke dødt'}],
 'kan-du-gjore-logoen-storre':['hoodies','logo',['navy','svart','gra'],{no:'Kan du gjøre logoen større?'}],
 'inkrementelt-eller-ingenting':['hoodies','inkr',['svart','skog','navy'],{no:'Inkrementelt eller ingenting'}],
 'organisk-rekkevidde':['hoodies','algo',['gra','navy','svart'],{no:'Organisk rekkevidde: 2 %'}],
 'ctr-caps':['capser','ctr',['navy','hvit','svart'],{no:'CTR caps'}],
 'roas-caps':['capser','roas',['svart','navy','hvit'],{no:'ROAS caps'}],
 'zero-tap-coffee':['kopper','zerotap',['svart','hvit'],{no:'Zero-tap coffee'}],
 'kaffe-forst-sa-attribusjon':['kopper','attr',['svart','hvit'],{no:'Kaffe først. Så attribusjon.'}],
 'bounce-rate-null':['kopper','bounce',['hvit','svart'],{no:'Bounce rate: 0 %'}],
 'ab-testet-kaffe-vant':['kopper','abtest',['svart','hvit'],{no:'A/B-testet. Kaffe vant.'}],
 'sokeintensjon-kaffe':['kopper','intent',['hvit','svart'],{no:'Søkeintensjon: kaffe'}]
}
export const COLOR_NAMES={navy:'Marine',svart:'Svart',hvit:'Hvit',gra:'Gråmelert',skog:'Skoggrønn',sand:'Sand'}
// Gelato productUid per kategori og farge. {size} byttes med størrelsen (små bokstaver).
// Samme Gelato-konto som Trendfyr, så verdiene kan kopieres derfra. Tom verdi = ordren stoppes og logges.
const TEE=c=>'apparel_product_gca_t-shirt_gsc_crewneck_gcu_unisex_gqa_heavy-weight_gsi_{size}_gco_'+c+'_gpr_4-0_gildan_5000'
const HOOD=c=>'apparel_product_gca_hoodie_gsc_pullover_gcu_unisex_gqa_classic_gsi_{size}_gco_'+c+'_gpr_4-0_gildan_18500'
const CAP=c=>'apparel_product_gca_hat_gsc_dad-hat_gcu_unisex_gqa_classic_gsi_onesize_gco_'+c+'_gpr_4-0-emb_yupoong_6245cm'
// Kaffekopp 11 oz (325 ml), helomslag 200 x 96 mm. Svart = svart innside og hank, trykket med mørk bakgrunn.
const MUG=c=>'mug_product_msz_11-oz_mmat_ceramic-'+c+'_cl_4-0'
// Hentet fra Gelatos katalog 19.12.2026: Gildan 5000 (S-5XL), Gildan 18500 (S-5XL), Yupoong 6245CM dad hat (brodert).
export const GELATO_UID={
 't-skjorter':{hvit:TEE('white'),navy:TEE('navy'),svart:TEE('black'),gra:TEE('sport-grey'),sand:TEE('sand')},
 hoodies:{navy:HOOD('navy'),svart:HOOD('black'),skog:HOOD('forest-green'),gra:HOOD('sport-grey')},
 capser:{navy:CAP('navy'),hvit:CAP('white'),svart:CAP('black')},
 kopper:{svart:MUG('black'),hvit:MUG('white')}
}
export const PRINT_BASE='https://nettbutikk.vestlien.no/print/'
export function printUrl(lang,art,color){return PRINT_BASE+art+'-'+(DARK.has(color)?'dark':'light')+'.png'}
export function gelatoUid(cat,color,size){
 const t=GELATO_UID[cat]?.[color];if(!t)return ''
 return t.replace('{size}',size==='XXL'?'2xl':size.toLowerCase())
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
