// Листы (папка p) берём из памяти устройства, остальное сначала из сети. Всё сохранённое зашифровано.
var NAME='bass-1',FILES=['./','app.css','app.js','logo.png','list.ice'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(NAME).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
  var u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(/\/p\/[0-9a-f]+\.ice$/.test(u.pathname)){e.respondWith(caches.open('bass-p').then(function(c){return c.match(u.href).then(function(r){return r||fetch(e.request);});}));return;}
  e.respondWith(caches.open(NAME).then(function(c){
    var net=fetch(e.request).then(function(r){if(r.ok&&!u.search)c.put(e.request,r.clone());return r;});
    net.catch(function(){});
    var slow=new Promise(function(ok){setTimeout(function(){c.match(e.request).then(function(r){ok(r||net);});},4000);});
    return Promise.race([net,slow]).catch(function(){return c.match(e.request).then(function(r){return r||Response.error();});});
  }));
});
