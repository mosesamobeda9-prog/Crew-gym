/* Crew gym log service worker: offline shell, cached media, push notifications. */
const V='v11-1';
const SHELL=['./','index.html','app.js','lib.js','sb.js','supabase.js','exercises.json','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open('shell-'+V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('shell-')&&k!=='shell-'+V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skipWaiting')self.skipWaiting()});
const same=u=>new URL(u).origin===self.location.origin;
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||!same(r.url))return;
 const p=new URL(r.url).pathname;
 if(/\/(img|vid)\//.test(p)){e.respondWith(caches.open('media-'+V).then(async c=>{const h=await c.match(r);if(h)return h;const n=await fetch(r);if(n.ok&&n.status===200)c.put(r,n.clone());return n}));return}
 /* app shell: network first so updates land, cache when offline */
 e.respondWith(fetch(r).then(n=>{if(n.ok){const cp=n.clone();caches.open('shell-'+V).then(c=>c.put(r,cp))}return n}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||(r.mode==='navigate'?caches.match('index.html'):Response.error()))))});
self.addEventListener('push',e=>{
 let d={};try{d=e.data?e.data.json():{}}catch{d={title:'Crew gym log',body:e.data?e.data.text():''}}
 const title=d.title||'Crew gym log',opt={body:d.body||'',tag:d.tag||'gym',renotify:!!d.renotify,icon:'icon-192.png',badge:'icon-192.png',data:{url:d.url||'./'}};
 e.waitUntil((async()=>{
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const visible=cs.some(c=>c.visibilityState==='visible');
  if(visible&&d.tag==='rest')cs.forEach(c=>c.postMessage({kind:'push',data:d}));
  await self.registration.showNotification(title,opt);
  if(d.badge!=null&&navigator.setAppBadge){try{await navigator.setAppBadge(d.badge)}catch{}}
 })())});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL(e.notification.data?.url||'./',self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{const c=cs.find(c=>c.url.startsWith(self.registration.scope));if(c){c.postMessage({kind:'open',url});return c.focus()}return self.clients.openWindow(url)}))});
