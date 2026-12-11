// Offline support: keeps the game, the card data and every card image you have seen.
const VER='2026.12.11-2016',APP='mk-app-'+VER,IMG='mk-img-v1',FONT='mk-font-v1';
const CORE=['./','index.html','data/scenarios.json','data/cards.json','data/campaigns.json','manifest.webmanifest','icons/icon-192.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('mk-app-')&&k!==APP).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const timeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  // the page itself: newest version when online, saved copy when offline
  if(req.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))){
    e.respondWith(timeout(fetch(req,{cache:'no-store'}),4000).then(r=>{const cp=r.clone();caches.open(APP).then(c=>c.put('index.html',cp));return r})
      .catch(()=>caches.match('index.html')));return}
  // deck database: always the newest copy when online, the saved one when offline
  if(u.origin===location.origin&&u.pathname.includes('/data/decklists/')){
    e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(APP).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req,{ignoreSearch:true})));return}
  // card data and icons: saved copy first, refreshed in the background
  if(u.origin===location.origin){
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>{const net=fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(APP).then(c=>c.put(req,cp))}return r}).catch(()=>hit);return hit||net}));return}
  // card images and fonts: keep forever once seen
  const store=/amazonaws\.com$/.test(u.hostname)?IMG:/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)?FONT:null;
  if(store)e.respondWith(caches.open(store).then(c=>c.match(req).then(hit=>hit||(store===IMG?fetch(req.url,{mode:'cors',credentials:'omit'}).then(r=>r.ok?r:Promise.reject()).catch(()=>fetch(req)):fetch(req)).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}).catch(()=>hit||Response.error()))));
});
// the page can ask to save the images of a whole game ahead of time
self.addEventListener('message',e=>{
  const d=e.data||{};if(d.type!=='cache-images')return;
  e.waitUntil(caches.open(IMG).then(async c=>{let n=0;for(const url of d.urls){try{if(!(await c.match(url))){const r=await fetch(url,{mode:'cors',credentials:'omit'}).then(x=>x.ok?x:Promise.reject()).catch(()=>fetch(url,{mode:'no-cors'}));if(r.ok||r.type==='opaque'){await c.put(url,r);n++}}}catch(err){}}
    const all=await self.clients.matchAll();for(const cl of all)cl.postMessage({type:'images-cached',n,total:d.urls.length})}))});
