const CACHE_NAME='almuafy-design-shell-v3';
const SHELL=[
  '/', '/index.html', '/admin.html', '/manifest.webmanifest',
  '/fonts.css', '/styles.css', '/brand.css', '/workspace.css', '/admin.css',
  '/app.js', '/pwa.js', '/tools-ui.js', '/tools-ui.js?v=premium-results-v1', '/tools-catalog.js', '/tools-engine.js', '/tools-engine.js?v=premium-results-v1',
  '/tools-images.js', '/tools-images.js?v=oppo-install-download-png-v2', '/tools-graphics.js', '/tool-documents.js',
  '/advanced-settings.js', '/admin.js', '/portfolio-admin.js',
  '/firebase-config.js', '/assets/almuafy-logo.jpg', '/assets/almuafy-banner.jpg',
  '/assets/abdullah-profile.jpg', '/assets/fonts/Bornomala.ttf', '/assets/fonts/Inter.ttf',
  '/assets/icons/app-192.png', '/assets/icons/app-512.png'
];
self.addEventListener('install',event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE_NAME);await Promise.all(SHELL.map(async url=>{try{const response=await fetch(url,{cache:'reload'});if(response.ok)await cache.put(url,response)}catch{}}));await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(key=>key.startsWith('almuafy-design-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const request=event.request;if(request.method!=='GET')return;const url=new URL(request.url);if(url.origin!==self.location.origin)return;if(request.mode==='navigate'){event.respondWith((async()=>{try{const response=await fetch(request);if(response.ok){const cache=await caches.open(CACHE_NAME);await cache.put('/index.html',response.clone())}return response}catch{return (await caches.match(request))||(await caches.match('/index.html'))||Response.error()}})());return}event.respondWith((async()=>{const cached=await caches.match(request);const update=fetch(request).then(async response=>{if(response.ok){const cache=await caches.open(CACHE_NAME);await cache.put(request,response.clone())}return response}).catch(()=>null);return cached||await update||Response.error()})())});
