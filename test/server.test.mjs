import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../server.mjs';

test('local API and pages',async(t)=>{
 const server=createApp();await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 t.after(()=>new Promise(r=>server.close(r)));
 const fetchPath=(path,opts)=>fetch(base+path,opts);
 await t.test('homepage and assets',async()=>{
   for(const path of ['/','/style.css','/app.js'])assert.equal((await fetchPath(path)).status,200);
   const r=await fetchPath('/');assert.ok(r.headers.get('content-security-policy'));assert.match(await r.text(),/Учебная версия/);
 });
 await t.test('catalog demo and valid relations',async()=>{
   const r=await fetchPath('/api/catalog');const d=await r.json();assert.equal(d.demo,true);assert.equal(d.clinics.length,3);assert.equal(d.doctors.length,6);
   assert.ok(d.doctors.every(x=>d.clinics.some(c=>c.id===x.clinicId)));
 });
 await t.test('city and specialty filters',async()=>{
   const r=await fetchPath('/api/catalog?'+new URLSearchParams({city:'Ош',specialty:'Терапия'}));const d=await r.json();assert.equal(d.doctors.length,1);assert.equal(d.clinics.length,1);
 });
 await t.test('query and empty result',async()=>{
   let r=await fetchPath('/api/catalog?'+new URLSearchParams({q:'стоматология'}));assert.equal((await r.json()).doctors.length,1);
   r=await fetchPath('/api/catalog?q=unlikely');assert.equal((await r.json()).doctors.length,0);
 });
 await t.test('unknown API and unsupported method',async()=>{
   assert.equal((await fetchPath('/api/unknown')).status,404);assert.equal((await fetchPath('/api/catalog',{method:'POST'})).status,405);assert.equal((await fetchPath('/data/catalog.json')).status,404);
 });
});
