// Сначала свежая версия из сети, без сети сохранённая копия. В копии тексты тоже зашифрованы.
var NAME='ice-1',FILES=['./','app.css','app.js','logo.png','keys.json','songs.ice','edits.ice','share.ice'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(NAME).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(NAME).then(function(c){
    var net=fetch(e.request).then(function(r){if(r.ok&&!new URL(e.request.url).search)c.put(e.request,r.clone());return r;});
    net.catch(function(){});
    var slow=new Promise(function(ok){setTimeout(function(){c.match(e.request).then(function(r){ok(r||net);});},5000);});
    return Promise.race([net,slow]).catch(function(){return c.match(e.request).then(function(r){return r||Response.error();});});
  }));
});
