// 책 목록(books.js)이 바뀌면 브라우저가 알아서 새로 저장해요. 다른 파일을 고칠 때만 버전 이름을 올려요.
importScripts('books.js');
const C='sound-book-v4',F=['./','index.html','books.js','sfx.js','../hymns.js','jua.woff2','manifest.webmanifest','icon-192.png','icon-512.png','heart.webp','sun.webp','dove.webp',...BOOKS.flatMap(bookFiles)].filter((f,i,a)=>a.indexOf(f)===i);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sound-book-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!(e.request.url.startsWith(self.registration.scope)||e.request.url===new URL('../hymns.js',self.registration.scope).href))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
