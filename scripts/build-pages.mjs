// Forhåndsrendrer nettbutikken til statiske sider, så Google ser hvert produkt uten JavaScript.
// Lager: public/produkt/<id>.html, public/kategori/<k>.html, public/info/<k>.html, public/404.html,
// produktbilder i public/bilder/, sitemap.xml, og fyller forsiden (public/index.html) med innhold.
// Kjør etter endringer i produktene i index.html:
//   NODE_PATH=<mappe med playwright-core og @fontsource/*> node scripts/build-pages.mjs
// Krever Google Chrome (CHROME=/sti/til/chrome hvis den ikke ligger i /usr/bin/google-chrome).
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {createRequire} from 'node:module'
import path from 'node:path'

const require=createRequire(path.join(process.env.NODE_PATH||process.cwd(),'x.js'))
const {chromium}=require('playwright-core')
const ROOT=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..')
const PUB=path.join(ROOT,'public'),SITE='https://nettbutikk.vestlien.no'
const TODAY=new Date().toISOString().slice(0,10)
const tplPath=path.join(PUB,'index.html')
const tpl=readFileSync(tplPath,'utf8').replace(/<!--prerender-->[\s\S]*?<!--\/prerender-->/,'<!--prerender--><!--/prerender-->')

const font=f=>'data:font/woff2;base64,'+readFileSync(require.resolve('@fontsource/'+f)).toString('base64')
const FONTS=`@font-face{font-family:Geist;font-weight:400;src:url(${font('geist/files/geist-latin-400-normal.woff2')})}
@font-face{font-family:Geist;font-weight:500;src:url(${font('geist/files/geist-latin-500-normal.woff2')})}
@font-face{font-family:Geist;font-weight:600;src:url(${font('geist/files/geist-latin-600-normal.woff2')})}
@font-face{font-family:Geist;font-weight:700;src:url(${font('geist/files/geist-latin-700-normal.woff2')})}
@font-face{font-family:"Geist Mono";font-weight:500;src:url(${font('geist-mono/files/geist-mono-latin-500-normal.woff2')})}
@font-face{font-family:"Instrument Serif";font-weight:400;src:url(${font('instrument-serif/files/instrument-serif-latin-400-normal.woff2')})}
@font-face{font-family:"Instrument Serif";font-style:italic;font-weight:400;src:url(${font('instrument-serif/files/instrument-serif-latin-400-italic.woff2')})}`

const srv=createServer((q,r)=>{
 const u=decodeURIComponent(new URL(q.url,'http://x').pathname)
 const f=path.join(PUB,u)
 if(u!=='/'&&f.startsWith(PUB)&&existsSync(f)&&!f.endsWith('.html')){r.end(readFileSync(f));return}
 r.setHeader('content-type','text/html; charset=utf-8');r.end(tpl)
}).listen(0)
const BASE='http://127.0.0.1:'+srv.address().port

const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome'})
const page=await browser.newPage({viewport:{width:1400,height:900}})
await page.route(/fonts\.(googleapis|gstatic)\.com|\/api\//,r=>r.abort())
await page.goto(BASE+'/')
await page.addStyleTag({content:FONTS})
await page.evaluate(()=>document.fonts.ready)

const data=await page.evaluate(()=>({P,CAT,ENTALL,FREE,CN,MAT,SIZES}))
const {P,CAT,ENTALL,FREE,CN,MAT,SIZES}=data
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
const cut=(s,n=158)=>{s=s.replace(/\s+/g,' ').trim();if(s.length<=n)return s;s=s.slice(0,n);return s.slice(0,s.lastIndexOf(' ')).replace(/[,.:;]$/,'')+'.'}
const first=s=>s.split(/(?<=[.!?])\s/)[0]

// Produktbilder: ett per farge, 1200x1200 på lys bakgrunn
mkdirSync(path.join(PUB,'bilder'),{recursive:true})
await page.setViewportSize({width:1200,height:1200})
const images={}
for(const p of P){
 images[p.id]=[]
 for(const c of p.c){
  await page.evaluate(([id,c])=>{let el=document.getElementById('__shot');if(!el){el=document.createElement('div');el.id='__shot';el.style.cssText='position:fixed;inset:0;z-index:99999;background:#f4f5f7;display:grid;place-items:center';document.body.appendChild(el)}el.innerHTML=`<div style="width:1000px">${img(find(id),c)}</div>`;el.querySelector('svg').style.cssText='width:100%;height:auto;display:block'},[p.id,c])
  const file=`bilder/${p.id}-${c}.jpg`
  await page.locator('#__shot').screenshot({path:path.join(PUB,file),type:'jpeg',quality:86})
  images[p.id].push(SITE+'/'+file)
 }
}
await page.evaluate(()=>document.getElementById('__shot').remove())
await page.setViewportSize({width:1400,height:900})

async function render(route){
 await page.evaluate(r=>{history.replaceState(null,'',r);route()},route)
 return page.evaluate(()=>({html:document.getElementById('app').innerHTML,title:document.title}))
}
const STORE={'@id':SITE+'/#store'}
const crumb=items=>({'@type':'BreadcrumbList',itemListElement:items.map(([name,url],i)=>({'@type':'ListItem',position:i+1,name,item:url}))})
const SHIPPING={'@type':'OfferShippingDetails',shippingDestination:{'@type':'DefinedRegion',addressCountry:'NO'},shippingRate:{'@type':'MonetaryAmount',value:79,currency:'NOK'},deliveryTime:{'@type':'ShippingDeliveryTime',handlingTime:{'@type':'QuantitativeValue',minValue:2,maxValue:4,unitCode:'DAY'},transitTime:{'@type':'QuantitativeValue',minValue:3,maxValue:5,unitCode:'DAY'}}}
const RETURNS={'@type':'MerchantReturnPolicy',applicableCountry:'NO',returnPolicyCategory:'https://schema.org/MerchantReturnFiniteReturnWindow',merchantReturnDays:14,returnMethod:'https://schema.org/ReturnByMail',returnFees:'https://schema.org/ReturnFeesCustomerResponsibility'}

function page_({route,title,desc,image,imageAlt,ld,html,robots='index,follow,max-image-preview:large'}){
 const url=SITE+route
 let s=tpl
 const set=(re,val)=>{if(!re.test(s))throw new Error('Fant ikke '+re);s=s.replace(re,val)}
 set(/<title>[\s\S]*?<\/title>/,`<title>${esc(title)}</title>`)
 set(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(desc)}">`)
 set(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${url}">`)
 set(/<meta name="robots" content="[^"]*">/,`<meta name="robots" content="${robots}">`)
 set(/<meta property="og:type" content="[^"]*">/,`<meta property="og:type" content="${route.startsWith('/produkt/')?'product':'website'}">`)
 set(/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${url}">`)
 set(/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${esc(title)}">`)
 set(/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${esc(desc)}">`)
 set(/<meta name="twitter:title" content="[^"]*">/,`<meta name="twitter:title" content="${esc(title)}">`)
 set(/<meta name="twitter:description" content="[^"]*">/,`<meta name="twitter:description" content="${esc(desc)}">`)
 if(image){
  set(/<meta property="og:image" content="[^"]*">\n<meta property="og:image:width" content="\d+">\n<meta property="og:image:height" content="\d+">\n<meta property="og:image:alt" content="[^"]*">/,`<meta property="og:image" content="${image}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="1200">\n<meta property="og:image:alt" content="${esc(imageAlt)}">`)
  set(/<meta name="twitter:image" content="[^"]*">/,`<meta name="twitter:image" content="${image}">`)
 }
 set(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,ld?`<script type="application/ld+json">\n${JSON.stringify({'@context':'https://schema.org','@graph':ld})}\n</script>`:'')
 s=s.replace('<!--prerender--><!--/prerender-->',`<!--prerender-->${html}<!--/prerender-->`)
 const file=path.join(PUB,route==='/'?'index.html':route.slice(1)+'.html')
 mkdirSync(path.dirname(file),{recursive:true});writeFileSync(file,s)
}

const urls=[]
// Produkter
for(const p of P){
 const route='/produkt/'+p.id,url=SITE+route,r=await render(route),price=CAT[p.k][3],type=ENTALL[p.k]
 const desc=cut(`${type[0].toUpperCase()+type.slice(1)} «${p.n}» til ${price} kr. ${first(p.d)} Trykkes på bestilling, fri frakt over ${FREE} kr.`)
 page_({route,title:r.title,desc,image:images[p.id][0],imageAlt:`${type[0].toUpperCase()+type.slice(1)} med motivet ${p.n}`,html:r.html,ld:[
  crumb([['Butikk',SITE+'/'],[CAT[p.k][0],SITE+'/kategori/'+p.k],[p.n,url]]),
  {'@type':'Product','@id':url+'#product',name:`${p.n} - ${type}`,description:p.d,url,sku:p.id,image:images[p.id],category:CAT[p.k][0],color:p.c.map(c=>CN[c]).join(', '),
   brand:{'@type':'Brand',name:'Vestlien Marketing Merch'},
   offers:{'@type':'Offer',url,price,priceCurrency:'NOK',priceValidUntil:'2027-12-31',availability:'https://schema.org/InStock',itemCondition:'https://schema.org/NewCondition',seller:STORE,shippingDetails:SHIPPING,hasMerchantReturnPolicy:RETURNS}}
 ]})
 urls.push({loc:url,images:images[p.id],titles:p.c.map(c=>`${p.n} - ${type}, ${CN[c].toLowerCase()}`)})
}
// Kategorier
for(const k of ['alle',...Object.keys(CAT)]){
 const route='/kategori/'+k,url=SITE+route,r=await render(route),items=k==='alle'?P:P.filter(p=>p.k===k)
 const name=CAT[k]?.[0]||'Alle produkter'
 const desc=cut(k==='alle'?`Hele kolleksjonen: ${P.length} t-skjorter, hoodies, caps og kaffekopper med fagvitser for markedsførere. Trykkes på bestilling, fri frakt over ${FREE} kr.`:`${name} for markedsførere: ${items.map(p=>'«'+p.n+'»').join(', ')}. ${CAT[k][3]} kr, trykkes på bestilling.`)
 page_({route,title:r.title,desc,image:images[items[0].id][0],imageAlt:name+' fra Vestlien Marketing Merch',html:r.html,ld:[
  crumb([['Butikk',SITE+'/'],[name,url]]),
  {'@type':'CollectionPage','@id':url,name,url,inLanguage:'nb-NO',isPartOf:{'@id':SITE+'/#website'},mainEntity:{'@type':'ItemList',numberOfItems:items.length,itemListElement:items.map((p,i)=>({'@type':'ListItem',position:i+1,url:SITE+'/produkt/'+p.id,name:p.n}))}}
 ]})
 urls.push({loc:url})
}
// Infosider
for(const k of ['frakt','retur','storrelser','vilkar','personvern','kontakt']){
 const route='/info/'+k,url=SITE+route,r=await render(route)
 const text=await page.evaluate(()=>document.querySelector('#app p')?.textContent||'')
 page_({route,title:r.title,desc:cut(text),html:r.html,ld:[crumb([['Butikk',SITE+'/'],[r.title.split(' - ').slice(0,-1).join(' - '),url]])]})
 urls.push({loc:url})
}
// 404
{const r=await render('/finnes-ikke');page_({route:'/404',title:'Fant ikke siden - Vestlien Marketing Merch',desc:'Siden finnes ikke. Se hele kolleksjonen av klær og kopper for markedsførere.',html:r.html,ld:null,robots:'noindex,follow'})}
// Kassen (statisk kopi av malen, noindex)
writeFileSync(path.join(PUB,'kasse.html'),tpl.replace('<meta name="robots" content="index,follow,max-image-preview:large">','<meta name="robots" content="noindex,follow">').replace(/<title>[\s\S]*?<\/title>/,'<title>Kasse - Vestlien Marketing Merch</title>').replace('<link rel="canonical" href="https://nettbutikk.vestlien.no/">','<link rel="canonical" href="https://nettbutikk.vestlien.no/kasse">'))
// Forsiden (beholder head og schema fra malen, fyller bare innholdet)
{const r=await render('/');writeFileSync(tplPath,tpl.replace('<!--prerender--><!--/prerender-->',`<!--prerender-->${r.html}<!--/prerender-->`))}
urls.unshift({loc:SITE+'/'})

const sm=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(u=>`  <url>
    <loc>${u.loc}</loc>
    <lastmod>${TODAY}</lastmod>${(u.images||[]).map(i=>`
    <image:image><image:loc>${i}</image:loc></image:image>`).join('')}
  </url>`).join('\n')}
</urlset>
`
writeFileSync(path.join(PUB,'sitemap.xml'),sm)
// Produktfeed til Google Merchant Center: én vare per farge og størrelse.
// Frakt og retur ligger på kontoen i Merchant Center, ikke her.
const GCAT={'t-skjorter':212,hoodies:212,capser:173,kopper:2169}
const items=P.flatMap(p=>p.c.flatMap(c=>SIZES[p.k].map(s=>{
 const e=ENTALL[p.k],klar=p.k!=='kopper',flere=SIZES[p.k].length>1,sid=flere?'-'+s.toLowerCase():''
 const link=`${SITE}/produkt/${p.id}?farge=${c}${flere?'&str='+s:''}`
 return `<item>
<g:id>${p.id}-${c}${sid}</g:id>
<g:item_group_id>${p.id}</g:item_group_id>
<g:title>${esc(`${e[0].toUpperCase()+e.slice(1)} «${p.n}», ${CN[c].toLowerCase()}${flere?', '+s:''}`)}</g:title>
<g:description>${esc(p.d+' '+MAT[p.k])}</g:description>
<g:link>${esc(link)}</g:link>
<g:canonical_link>${SITE}/produkt/${p.id}</g:canonical_link>
<g:image_link>${SITE}/bilder/${p.id}-${c}.jpg</g:image_link>
<g:availability>in_stock</g:availability>
<g:price>${CAT[p.k][3]}.00 NOK</g:price>
<g:condition>new</g:condition>
<g:brand>Vestlien Marketing Merch</g:brand>
<g:identifier_exists>no</g:identifier_exists>
<g:google_product_category>${GCAT[p.k]}</g:google_product_category>
<g:product_type>${esc(CAT[p.k][0])}</g:product_type>
<g:color>${CN[c]}</g:color>${klar?`
<g:size>${flere?s:'Én størrelse'}</g:size>
<g:gender>unisex</g:gender>
<g:age_group>adult</g:age_group>`:''}
</item>`})))
writeFileSync(path.join(PUB,'merchant-feed.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel>
<title>Vestlien Marketing Merch</title>
<link>${SITE}/</link>
<description>Klær og kopper for markedsførere</description>
${items.join('\n')}
</channel></rss>
`)
await browser.close();srv.close()
console.log(`Ferdig: ${P.length} produkter, ${Object.values(images).flat().length} bilder, ${urls.length} URL-er i sitemap, ${items.length} varer i feeden`)
