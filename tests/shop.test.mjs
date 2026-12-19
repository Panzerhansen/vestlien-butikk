import test from 'node:test'
import assert from 'node:assert'
import {Readable} from 'node:stream'
import h from '../api/shop.mjs'
import {priceCart} from '../catalog.mjs'
async function call(url,{method='GET',headers={},body}={}){
 const req=Readable.from(body?[Buffer.from(body)]:[]);Object.assign(req,{url,method,headers})
 let out;const res={statusCode:200,setHeader(){},end(b){out={code:this.statusCode,json:JSON.parse(b||'{}')}}}
 await h(req,res);return out
}
test('config i demomodus',async()=>{const r=await call('/api/shop?a=config');assert.equal(r.code,200);assert.equal(r.json.enabled,false)})
test('kasse avviser fremmed opprinnelse',async()=>{const r=await call('/api/shop?a=checkout',{method:'POST',headers:{origin:'https://nettbutikk.trendfyr.no'},body:'{}'});assert.equal(r.code,403)})
test('kasse er stengt uten nøkkel',async()=>{const r=await call('/api/shop?a=checkout',{method:'POST',headers:{origin:'https://nettbutikk.vestlien.no'},body:'{}'});assert.equal(r.code,503)})
test('usignert webhook avvises',async()=>{const r=await call('/api/shop?a=webhook',{method:'POST',body:'{}'});assert.equal(r.code,400)})
test('pris fra katalogen',()=>{const c=priceCart('no',[{id:'it-depends',c:'hvit',s:'M',q:2},{id:'ctr-caps',c:'svart',s:'One size',q:1}]);assert.equal(c.subtotal,997);assert.equal(c.shipping,0)})
test('ukjent vare avvises',()=>{assert.throws(()=>priceCart('no',[{id:'kjop-dippen',c:'navy',s:'M',q:1}]))})
test('kopp prises og har Gelato-produkt',async()=>{const {gelatoUid,printUrl,catalogReady}=await import('../catalog.mjs');const c=priceCart('no',[{id:'zero-tap-coffee',c:'svart',s:'325 ml',q:2}]);assert.equal(c.subtotal,498);assert.equal(gelatoUid('kopper','svart','325 ml'),'mug_product_msz_11-oz_mmat_ceramic-black_cl_4-0');assert.ok(printUrl('no','zerotap','svart').endsWith('zerotap-dark.png'));assert.ok(catalogReady())})
