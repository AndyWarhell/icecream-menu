// Листы басиста. Синтаксис простой: страница работает и на старых iPad.
(function(){
'use strict';
var $=function(i){return document.getElementById(i);},sets=[],active=0,cur=-1,page=0,miss=false,key=null,wide=mem('bassFit')!=='page',ready={},busy=0;
function mem(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
function norm(t){return String(t||'').toLowerCase().replace(/ё/g,'е').replace(/[^0-9a-zа-яәғқңөұүһіÀ-ž\u0400-\u04ff]/gi,'');}
function say(t){$('startText').textContent=t;}
function el(tag,text,cls){var e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
function bytes(s){s=atob(s.replace(/-/g,'+').replace(/_/g,'/'));var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
var modern=!!(window.crypto&&crypto.subtle&&window.fetch&&window.TextDecoder&&window.TextEncoder&&Uint8Array.prototype.slice);
var aes=(function(){
  var S=[],T=[[],[],[],[]],p=1,q=1,x,i,s,v;
  do{p=(p^(p<<1)^(p&128?27:0))&255;q^=q<<1;q^=q<<2;q^=q<<4;q&=255;if(q&128)q^=9;
    x=q^(q<<1|q>>7)^(q<<2|q>>6)^(q<<3|q>>5)^(q<<4|q>>4);S[p]=(x^99)&255;}while(p!==1);
  S[0]=99;
  for(i=0;i<256;i++){s=S[i];v=(s<<1)^(s&128?283:0);v=(v<<24|s<<16|s<<8|(v^s));T[0][i]=v;T[1][i]=v>>>8|v<<24;T[2][i]=v>>>16|v<<16;T[3][i]=v>>>24|v<<8;}
  function sub(w){return S[w>>>24]<<24|S[w>>>16&255]<<16|S[w>>>8&255]<<8|S[w&255];}
  return function(key,box,first){
    var W=new Int32Array(60),i,t,r=1,n=box.length-28,out=new Uint8Array(n),A=T[0],B=T[1],C=T[2],D=T[3];
    for(i=0;i<8;i++)W[i]=key[4*i]<<24|key[4*i+1]<<16|key[4*i+2]<<8|key[4*i+3];
    for(i=8;i<60;i++){t=W[i-1];if(i%8===0){t=sub(t<<8|t>>>24)^(r<<24);r<<=1;}else if(i%8===4)t=sub(t);W[i]=W[i-8]^t;}
    function word(k){return box[k]<<24|box[k+1]<<16|box[k+2]<<8|box[k+3];}
    var n0=word(0),n1=word(4),n2=word(8),at,ctr=first===undefined?2:first,a,b,c,d,e,f,g,h,k,j,ks=new Uint8Array(16);
    function put(o,w){ks[o]=w>>>24;ks[o+1]=w>>>16;ks[o+2]=w>>>8;ks[o+3]=w;}
    for(at=0;at<n;at+=16,ctr++){
      a=n0^W[0];b=n1^W[1];c=n2^W[2];d=ctr^W[3];
      for(k=4;k<56;k+=4){
        e=A[a>>>24]^B[b>>>16&255]^C[c>>>8&255]^D[d&255]^W[k];f=A[b>>>24]^B[c>>>16&255]^C[d>>>8&255]^D[a&255]^W[k+1];
        g=A[c>>>24]^B[d>>>16&255]^C[a>>>8&255]^D[b&255]^W[k+2];h=A[d>>>24]^B[a>>>16&255]^C[b>>>8&255]^D[c&255]^W[k+3];
        a=e;b=f;c=g;d=h;
      }
      put(0,(S[a>>>24]<<24|S[b>>>16&255]<<16|S[c>>>8&255]<<8|S[d&255])^W[56]);put(4,(S[b>>>24]<<24|S[c>>>16&255]<<16|S[d>>>8&255]<<8|S[a&255])^W[57]);
      put(8,(S[c>>>24]<<24|S[d>>>16&255]<<16|S[a>>>8&255]<<8|S[b&255])^W[58]);put(12,(S[d>>>24]<<24|S[a>>>16&255]<<16|S[b>>>8&255]<<8|S[c&255])^W[59]);
      for(j=0;j<16&&at+j<n;j++)out[at+j]=box[12+at+j]^ks[j];
    }
    return out;
  };
})();
// Шифрование AES-GCM для старых iPad: шифртекст и контрольная метка, как у crypto.subtle.
function gcm(key,iv,data){
  var n=data.length,box=new Uint8Array(n+28),z=new Uint8Array(44),H,E,c,out=new Uint8Array(n+16),y=[0,0,0,0],h,i,j,k;
  box.set(iv,0);box.set(data,12);c=aes(key,box);H=aes(key,z,0);z.set(iv,0);E=aes(key,z,1);out.set(c,0);
  function word(a,o){return (a[o]||0)<<24|(a[o+1]||0)<<16|(a[o+2]||0)<<8|(a[o+3]||0);}
  h=[word(H,0),word(H,4),word(H,8),word(H,12)];
  function mix(w){
    var a=[0,0,0,0],v=h.slice(),bit,low;for(j=0;j<4;j++)w[j]^=y[j];
    for(k=0;k<128;k++){
      bit=w[k>>5]>>>(31-(k&31))&1;if(bit)for(j=0;j<4;j++)a[j]^=v[j];
      low=v[3]&1;v[3]=v[3]>>>1|v[2]<<31;v[2]=v[2]>>>1|v[1]<<31;v[1]=v[1]>>>1|v[0]<<31;v[0]>>>=1;if(low)v[0]^=0xe1000000;
    }
    y=a;
  }
  for(i=0;i<n;i+=16)mix([word(c,i),word(c,i+4),word(c,i+8),word(c,i+12)]);
  mix([0,0,0,n*8]);
  for(i=0;i<16;i++)out[n+i]=(y[i>>2]>>>(24-8*(i&3))&255)^E[i];
  return out;
}
function coded(s){s=unescape(encodeURIComponent(s));var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
// Шифрование AES-GCM для старых iPad: шифртекст и контрольная метка, как у crypto.subtle.
function gcm(key,iv,data){
  var n=data.length,box=new Uint8Array(n+28),z=new Uint8Array(44),H,E,c,out=new Uint8Array(n+16),y=[0,0,0,0],h,i,j,k;
  box.set(iv,0);box.set(data,12);c=aes(key,box);H=aes(key,z,0);z.set(iv,0);E=aes(key,z,1);out.set(c,0);
  function word(a,o){return (a[o]||0)<<24|(a[o+1]||0)<<16|(a[o+2]||0)<<8|(a[o+3]||0);}
  h=[word(H,0),word(H,4),word(H,8),word(H,12)];
  function mix(w){
    var a=[0,0,0,0],v=h.slice(),bit,low;for(j=0;j<4;j++)w[j]^=y[j];
    for(k=0;k<128;k++){
      bit=w[k>>5]>>>(31-(k&31))&1;if(bit)for(j=0;j<4;j++)a[j]^=v[j];
      low=v[3]&1;v[3]=v[3]>>>1|v[2]<<31;v[2]=v[2]>>>1|v[1]<<31;v[1]=v[1]>>>1|v[0]<<31;v[0]>>>=1;if(low)v[0]^=0xe1000000;
    }
    y=a;
  }
  for(i=0;i<n;i+=16)mix([word(c,i),word(c,i+4),word(c,i+8),word(c,i+12)]);
  mix([0,0,0,n*8]);
  for(i=0;i<16;i++)out[n+i]=(y[i>>2]>>>(24-8*(i&3))&255)^E[i];
  return out;
}
function coded(s){s=unescape(encodeURIComponent(s));var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
function utf8(b){
  if(modern)return new TextDecoder().decode(b);
  var parts=[],s='',i=0,c;
  while(i<b.length){
    c=b[i++];
    if(c>239){c=(c&7)<<18|(b[i++]&63)<<12|(b[i++]&63)<<6|b[i++]&63;c-=65536;s+=String.fromCharCode(55296+(c>>10),56320+(c&1023));}
    else{if(c>223)c=(c&15)<<12|(b[i++]&63)<<6|b[i++]&63;else if(c>127)c=(c&31)<<6|b[i++]&63;s+=String.fromCharCode(c);}
    if(s.length>8000){parts.push(s);s='';}
  }
  parts.push(s);return parts.join('');
}
function open(key,box){
  if(!modern)return Promise.resolve(aes(key,box)); // box: 12 байт вектора, затем шифртекст AES-GCM
  return crypto.subtle.importKey('raw',key,'AES-GCM',false,['decrypt']).then(function(k){
    return crypto.subtle.decrypt({name:'AES-GCM',iv:box.slice(0,12)},k,box.slice(12));
  }).then(function(r){return new Uint8Array(r);});
}
function get(u,type){
  if(!modern)return new Promise(function(ok,no){
    var x=new XMLHttpRequest();x.open('GET',u+(u.indexOf('?')<0?'?':'&')+'n='+Date.now());
    if(type==='arrayBuffer')x.responseType='arraybuffer';
    x.onload=function(){if(x.status!==200)return no(Error('net'));try{ok(type==='arrayBuffer'?x.response:type==='json'?JSON.parse(x.responseText):x.responseText);}catch(e){no(e);}};
    x.onerror=function(){no(Error('net'));};x.send();
  });
  return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw Error('net');return r[type]();});}

function sheet(name){ // одна картинка: скачать, расшифровать, оставить в памяти
  if(!ready[name])ready[name]=compose(name).catch(function(e){delete ready[name];throw e;});
  return ready[name];
}
function tidy(keep){Object.keys(ready).forEach(function(n){if(keep.indexOf(n)<0){ready[n].then(function(u){URL.revokeObjectURL(u);},function(){});delete ready[n];}});}
function tiles(){
  $('pick').textContent='';
  sets.forEach(function(p,i){
    var m=/^(\d+)\s*[·.)\-]\s*(.+)$/.exec(p.title),b=el('button',null,'tile'+(m?'':' small')+(i===active?' on':'')),n=el('span',null,'tname'),have=p.items.filter(function(s){return leaves(s).length||s.u;}).length;
    if(p.rest&&!(sets[i-1]||{}).rest)$('pick').appendChild(el('p','Остальные песни','split'));
    if(m)b.appendChild(el('span',m[1],'tnum'));
    n.appendChild(el('b',m?m[2]:p.title));n.appendChild(el('small','Листов: '+have+' из '+p.items.length));b.appendChild(n);
    b.setAttribute('aria-pressed',i===active);
    b.onclick=function(){if(i!==active)$('q').value='';active=i;miss=false;mem('bassSet',p.title);tiles();draw();};
    $('pick').appendChild(b);
  });
}
function row(s,si,i,far){
  var lv=leaves(s),r=el('div',null,'row'+(s.r?' red':'')+(lv.length||s.u?'':' no')),o=el(s.u?'a':'button',null,'open'),n=el('span'),note=(s.u?'с Диска':!lv.length?'нет листа':lv.length>1?'листов: '+lv.length:'')+(marked(s)?(lv.length>1?' · ':'')+'есть пометки':'');
  o.appendChild(el('i',i+1));n.appendChild(el('b',s.t));
  n.appendChild(el('small',(far?(sets[si].rest?sets[si].title:'Блок '+(si+1))+' · ':'')+(s.a||'Ice Cream Band')+(note?' · '+note:'')));
  if(s.c)n.appendChild(el('small',sets[si].rest?'проверить, тот ли лист':'в попурри, проверить','chk'));
  o.appendChild(n);if(s.u){o.href=s.u;o.target='_blank';o.rel='noopener noreferrer';}else o.onclick=function(){if(si!==active){active=si;tiles();}show(i,0);};r.appendChild(o);return r;
}
function draw(){
  var q=norm($('q').value),list=$('list'),n=0,lack=sets[active].items.filter(function(s){return !leaves(s).length&&!s.u;}).length;
  $('start').hidden=true;$('home').hidden=false;$('clear').hidden=!$('q').value;list.textContent='';
  $('miss').hidden=!lack||!!q;$('miss').setAttribute('aria-pressed',miss);$('miss').textContent=miss?'Показать все песни':'Нет листа: '+lack;
  sets.forEach(function(p,si){ // поиск идёт по всем блокам
    if(!q&&si!==active)return;
    p.items.forEach(function(s,i){if(q?norm(s.a+' '+s.t+' '+s.q+' '+s.t).indexOf(q)<0:miss&&(leaves(s).length||s.u))return;n++;list.appendChild(row(s,si,i,!!q));});
  });
  $('info').textContent=q?(n?'Найдено: '+n:'Ничего не нашлось.'):'';$('info').hidden=!q;
}
function show(i,p,stay){
  var L=sets[active].items,s=L[i],nx=L[i+1],f=leaves(s),top=$('view').scrollTop,img=$('img'),want=f[p],keep;
  if(cur<0)document.body.style.overflow='hidden';
  cur=i;page=p;$('read').hidden=false;
  $('title').textContent=s.t;$('artist').textContent=(i+1)+' из '+L.length+' · '+(s.a||'Ice Cream Band')+(s.c?' · проверить':'');
  $('count').textContent=f.length>1?(p+1)+' / '+f.length:'';$('count').hidden=f.length<2;
  $('prev').disabled=i===0;$('next').disabled=!nx;$('next').textContent=nx?'Дальше: '+nx.t:'Конец блока';
  $('view').className=wide?'wide':'';$('fitT').textContent=wide?'Целиком':'По ширине';$('fit').setAttribute('aria-label',wide?'Показать лист целиком':'Показать по ширине');$('fit').hidden=!f.length;$('pen').hidden=!f.length;$('view').scrollTop=0;
  img.hidden=true;$('msg').hidden=false;$('msg').textContent=f.length?'Открываю…':s.u?'':'Листа пока нет';
  if(!f.length&&!s.u){var nb=el('button','Нарисовать свой лист','main');nb.onclick=function(e){e.stopPropagation();fresh1();};$('msg').appendChild(el('br'));$('msg').appendChild(nb);}
  if(s.u){var a=el('a','Открыть лист с Диска');a.href=s.u;a.target='_blank';a.rel='noopener noreferrer';a.onclick=function(e){e.stopPropagation();};$('msg').appendChild(a);}
  if(want)sheet(want).then(function(u){if(cur!==i||page!==p)return;img.onload=function(){if(cur===i&&page===p){img.hidden=false;$('msg').hidden=true;if(stay)$('view').scrollTop=top;}};img.src=u;},function(){if(cur===i&&page===p)$('msg').textContent='Лист не загрузился. Проверь интернет и открой песню ещё раз.';});
  keep=f.concat(nx?leaves(nx):[]);tidy(keep);keep.forEach(function(n){sheet(n).catch(function(){});}); // соседние листы готовим заранее
  if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(function(){});
}
function turn(d){var f=leaves(sets[active].items[cur]);if(f[page+d])show(cur,page+d);}
// Лист длиннее экрана: касание сначала докручивает его до края и только потом листает.
function tap(d){
  var v=$('view'),max=v.scrollHeight-v.clientHeight,to;
  if(wide&&!$('img').hidden&&max>12&&(d>0?v.scrollTop<max-12:v.scrollTop>12)){
    to=Math.max(0,Math.min(max,v.scrollTop+d*v.clientHeight*0.85));
    try{v.scrollTo({top:to,behavior:'smooth'});}catch(e){v.scrollTop=to;}return;
  }
  turn(d);
}
function song(d){if(sets[active].items[cur+d])show(cur+d,0);}
$('again').onclick=function(){location.reload();};
$('close').onclick=function(){$('read').hidden=true;document.body.style.overflow='';cur=-1;tidy([]);};
$('prev').onclick=function(){song(-1);};$('next').onclick=function(){song(1);};
$('fit').onclick=function(){wide=!wide;mem('bassFit',wide?'width':'page');show(cur,page);};
$('miss').onclick=function(){miss=!miss;draw();};$('q').oninput=draw;$('clear').onclick=function(){$('q').value='';$('q').oninput();$('q').focus();};
document.addEventListener('keydown',function(e){if(cur<0||ed)return;if(e.key==='Escape')$('close').onclick();else if(e.key==='ArrowRight'||e.key==='PageDown')turn(1);else if(e.key==='ArrowLeft'||e.key==='PageUp')turn(-1);});
var x=null,y,swiped=0;
function big(){return window.visualViewport&&visualViewport.scale>1.05;}
$('view').addEventListener('touchstart',function(e){x=e.touches.length===1&&!big()?e.touches[0].clientX:null;y=e.touches[0].clientY;});
$('view').addEventListener('touchend',function(e){if(x===null)return;var dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;x=null;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){swiped=Date.now();turn(dx<0?1:-1);}});
$('view').onclick=function(e){if(Date.now()-swiped<500||big())return;tap(e.clientX<window.innerWidth*0.35?-1:1);};
// Все листы заранее в память устройства, чтобы на сцене работало без интернета.
var saving=false,saveT=null;
function store(){
  var names=[],have={},setN=0,box,out=$('off'),fails=0;
  if(!('caches' in window)||!modern||!('serviceWorker' in navigator)){$('offbox').hidden=true;return;}
  sets.forEach(function(p){p.items.forEach(function(s){(s.f||[]).forEach(function(n){if(names.indexOf(n)<0)names.push(n);if(!p.rest)setN=Math.max(setN,names.indexOf(n)+1);});});});
  function url(n){return new URL('p/'+n+'.ice',location.href.split('#')[0]).href;}
  function count(){return Object.keys(have).length;}
  function tell(extra){
    var d=count(),ok=d===names.length,i,setOk=true;for(i=0;i<setN;i++)if(!have[names[i]])setOk=false;
    out.textContent=ok?'Все листы сохранены на устройстве: работает без интернета':(extra||'Сохраняю листы на устройство')+': '+d+' из '+names.length+'. '+(setOk?'Сет-лист уже сохранён.':'Не закрывай страницу и не гаси экран.');
    $('meter').hidden=ok;$('meter').firstChild.style.width=(100*d/names.length)+'%';$('more').hidden=ok||saving;
  }
  function load(u){ // зависшую загрузку обрываем через 40 секунд
    var c=window.AbortController?new AbortController():null,t;
    var stop=new Promise(function(x,no){t=setTimeout(function(){no(Error('slow'));if(c)c.abort();},40000);});
    var go=fetch(u,c?{cache:'no-store',signal:c.signal}:{cache:'no-store'}).then(function(r){if(!r.ok)throw Error('net');return r.arrayBuffer();}).then(function(b){if(!b.byteLength)throw Error('net');return box.put(u,new Response(b,{headers:{'Content-Type':'application/octet-stream'}}));});
    go.catch(function(){});
    return Promise.race([go,stop]).then(function(){clearTimeout(t);},function(e){clearTimeout(t);throw e;});
  }
  function run(){ // продолжаем с того места, где остановились
    clearTimeout(saveT);if(saving||count()===names.length)return;
    if(document.hidden)return;
    saving=true;tell();var left=names.filter(function(n){return !have[n];}),i=0,bad=0,full=false,was=count();
    if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(function(){});
    function next(){
      if(i>=left.length||bad>5||full||document.hidden)return;
      var n=left[i++];
      return load(url(n)).then(function(){have[n]=1;},function(e){bad++;if(e&&e.name==='QuotaExceededError')full=true;}).then(function(){tell();}).then(next);
    }
    Promise.all([next(),next(),next()]).then(function(){
      saving=false;if(count()===names.length){tell();return;}
      if(full){tell('На устройстве не хватает места, сохранено');return;}
      fails=count()>was?0:fails+1;tell('Жду интернет, продолжу сам. Сохранено');
      saveT=setTimeout(run,Math.min(60000,3000*Math.pow(2,fails)));
    });
  }
  $('more').onclick=function(){fails=0;run();};
  window.addEventListener('online',function(){fails=0;run();});
  document.addEventListener('visibilitychange',function(){if(!document.hidden){fails=0;run();}});
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
  caches.open('bass-p').then(function(c){box=c;return c.keys();}).then(function(k){
    var by={};names.forEach(function(n){by[url(n)]=n;});
    k.forEach(function(r){if(by[r.url])have[by[r.url]]=1;else box.delete(r);});tell();run();
  }).catch(function(){out.textContent='Сохранить листы не получилось. Открой страницу не в частном режиме.';});
}
// ===== Пометки поверх листов и свои пустые листы =====
// Координаты: ширина любого листа = 1400. Ключ записи: имя картинки или b_<песня>_<время> для своего листа.
var W=1400,BH=1980,notes={},db=null,cloud=null,pushing=false,noteT;
var API='https://api.github.com/repos/AndyWarhell/icecream-menu/contents/d',BR='bass-notes';
var canSend=!!(window.crypto&&crypto.getRandomValues&&window.Promise);
function toast(m){clearTimeout(noteT);$('note').textContent=m;$('note').hidden=false;noteT=setTimeout(function(){$('note').hidden=true;},5000);}
var idN=0;function uid(){idN=(idN+1)%1296;return ('00'+Date.now().toString(36)).slice(-9)+('0'+idN.toString(36)).slice(-2)+Math.floor(Math.random()*1296).toString(36);}
function blankOf(id){return Object.keys(notes).filter(function(k){return k.indexOf('b_'+id+'_')===0&&!notes[k].doc.del;}).sort();}
function leaves(s){return (s.f||[]).concat(blankOf(s.id));}
function marked(s){return (s.f||[]).some(function(n){return notes[n]&&notes[n].doc.o.length;});}
// --- память устройства
function dbOpen(){return new Promise(function(ok){
  try{var r=indexedDB.open('bass-notes',1);r.onupgradeneeded=function(){r.result.createObjectStore('n');};r.onsuccess=function(){db=r.result;ok();};r.onerror=r.onblocked=function(){ok();};}catch(e){ok();}
});}
function dbAll(){return new Promise(function(ok){
  if(!db)return ok();
  var c=db.transaction('n').objectStore('n').openCursor();c.onerror=function(){ok();};
  c.onsuccess=function(){var k=c.result;if(!k)return ok();notes[k.key]=k.value;k.continue();};
});}
function dbPut(k,v){return new Promise(function(ok,no){
  if(!db)return no(Error('db'));
  try{var t=db.transaction('n','readwrite');if(v)t.objectStore('n').put(v,k);else t.objectStore('n').delete(k);t.oncomplete=function(){ok();};t.onerror=t.onabort=function(){no(t.error||Error('db'));};}catch(e){no(e);}
});}
// --- рисование
function ink(c,s){
  var p=s.p,i;c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=s.c||'#000';c.lineWidth=s.w;
  if(s.k==='e'){c.globalCompositeOperation='destination-out';c.strokeStyle='#000';}
  if(s.k==='m')c.globalAlpha=.4;
  if(s.k==='t'){c.font='600 '+s.w+'px -apple-system,BlinkMacSystemFont,Roboto,Arial,sans-serif';c.textBaseline='top';s.s.split('\n').forEach(function(l,n){c.fillText(l,p[0],p[1]+n*s.w*1.2);});c.restore();return;}
  c.beginPath();c.moveTo(p[0],p[1]);
  if(p.length<4)c.lineTo(p[0]+.1,p[1]);
  else if(p.length===4)c.lineTo(p[2],p[3]);
  else{for(i=2;i<p.length-2;i+=2)c.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);c.lineTo(p[p.length-2],p[p.length-1]);}
  c.stroke();c.restore();
}
function layer(w,h,list){var c=document.createElement('canvas'),x;c.width=w;c.height=h;x=c.getContext('2d');x.scale(w/W,w/W);list.forEach(function(s){ink(x,s);});return c;}
function picture(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i);};i.onerror=no;i.src=u;});}
function raw(n){return get('p/'+n+'.ice','arrayBuffer').then(function(b){return open(key,new Uint8Array(b));}).then(function(b){return URL.createObjectURL(new Blob([b],{type:'image/jpeg'}));});}
function low(list){var m=0;list.forEach(function(s){if(s.k==='e')return;if(s.k==='t'){m=Math.max(m,s.p[1]+s.s.split('\n').length*s.w*1.2);return;}for(var i=1;i<s.p.length;i+=2)m=Math.max(m,s.p[i]+s.w/2);});return m;} // докуда дописано ниже листа
function compose(n){ // лист вместе с пометками одной картинкой
  var own=n.indexOf('b_')===0,list=notes[n]?notes[n].doc.o:[];
  if(!own&&!list.length)return raw(n);
  return (own?Promise.resolve(null):raw(n).then(function(u){return picture(u).then(function(i){URL.revokeObjectURL(u);return i;});})).then(function(i){
    var w=i?Math.max(W,i.naturalWidth):W,ih=i?Math.round(w*i.naturalHeight/i.naturalWidth):BH,h=Math.max(ih,Math.round(Math.min(BH,low(list)+30)*w/W)),c=document.createElement('canvas'),x;
    c.width=w;c.height=h;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);if(i)x.drawImage(i,0,0,w,ih);x.drawImage(layer(w,h,list),0,0);
    return new Promise(function(ok){if(c.toBlob)c.toBlob(function(b){ok(URL.createObjectURL(b));},'image/jpeg',.9);else ok(c.toDataURL('image/jpeg',.9));});
  });
}
function forget(n){if(ready[n]){ready[n].then(function(u){URL.revokeObjectURL(u);},function(){});delete ready[n];}}
// --- редактор
var TOOLS={p:{c:'#e0202b',w:1},m:{c:'#ffd400',w:1},l:{c:'#e0202b',w:1},t:{c:'#e0202b',w:1},e:{c:'',w:1}},SIZE={p:[4,8,14,26],l:[4,8,14,26],m:[22,38,60,90],e:[26,54,90,150],t:[38,58,86,130]};
var COL=[['#111111','Чёрный'],['#e0202b','Красный'],['#1769e0','Синий'],['#128a3e','Зелёный'],['#f07800','Оранжевый'],['#8b35c9','Фиолетовый'],['#ffd400','Жёлтый'],['#ffffff','Белый, закрасить']];
var ed=null,tool='p',pen=false,g=null;
try{var tt=JSON.parse(mem('bassTools')||'null');if(tt&&tt.p&&tt.t)TOOLS=tt;}catch(e){}
function same(a,b){return a.length===b.length&&a.every(function(s,i){return s.id===b[i].id;});}
function dirty(){return ed&&(!same(ed.o,ed.base)||!!ed.typing&&!!$('word').value.trim());}
function edit(n,song){
  var own=n.indexOf('b_')===0,d=notes[n],E={n:n,song:song,own:own,isNew:own&&!d,base:d?d.doc.o.slice():[],o:d?d.doc.o.slice():[],undo:[],redo:[],h:BH,z:1,x:0,y:0};
  ed=E;$('draw').hidden=false;$('dName').textContent=sets[active].items[cur].t+(own?' · свой лист':'');$('under').hidden=true;$('wait').hidden=own;$('wait').textContent='Открываю лист…';
  $('kill').setAttribute('aria-label',own?'Удалить этот лист':'Убрать все пометки');endText();setTool(tool);
  function begin(){
    if(ed!==E)return;
    [$('ink'),$('live')].forEach(function(c){c.width=W;c.height=E.h;});place();paint();E.ok=true;$('wait').hidden=true;
    var dr=null;try{dr=JSON.parse(mem('bassDraft')||'null');}catch(e){}
    if(dr&&(dr.n===n||own&&E.isNew&&dr.isNew&&dr.song===song)){if(!same(dr.o,E.o)){E.undo.push(E.o);E.o=dr.o;paint();toast('Вернул пометки, которые ты не успел сохранить.');}}
  }
  if(own){begin();return;}
  raw(n).then(function(u){if(ed!==E){URL.revokeObjectURL(u);return;}E.url=u;$('under').onload=function(){if(ed!==E)return;E.ih=Math.round(W*this.naturalHeight/this.naturalWidth);E.h=Math.max(E.ih,BH);$('under').hidden=false;begin();};$('under').src=u;},function(){if(ed===E)$('wait').textContent='Лист не загрузился. Проверь интернет и открой ещё раз.';});
}
function place(){ // положение и масштаб листа
  var b=$('paper'),bw=b.clientWidth,bh=b.clientHeight,w,h;ed.s=Math.min(bw,900)/W*ed.z;w=W*ed.s;h=ed.h*ed.s;
  ed.x=w<=bw?(bw-w)/2:Math.min(0,Math.max(bw-w,ed.x));ed.y=h<=bh?0:Math.min(0,Math.max(bh-h,ed.y));
  var st=$('leaf').style;$('under').style.height=ed.ih?ed.ih*ed.s+'px':'';st.width=w+'px';st.height=h+'px';st.left=ed.x+'px';st.top=ed.y+'px';
}
function paint(){
  var c=$('ink').getContext('2d');c.clearRect(0,0,W,ed.h);ed.o.forEach(function(s){if(s!==ed.hide)ink(c,s);});
  $('undo').disabled=!ed.undo.length;$('redo').disabled=!ed.redo.length;$('kill').disabled=!ed.own&&!ed.o.length;
}
function clearLive(){$('live').getContext('2d').clearRect(0,0,W,ed.h);$('live').style.opacity=1;}
function put(o){ed.undo.push(ed.o);ed.redo=[];ed.o=o;paint();}
function setTool(t){
  if(t!==tool)commit();tool=t;['p','m','l','t','e'].forEach(function(k){$('t_'+k).setAttribute('aria-pressed',k===t);});
  $('colors').hidden=t==='e';$('colors').textContent='';
  COL.forEach(function(c){var b=el('button',null,'dot');b.setAttribute('aria-label',c[1]);b.setAttribute('aria-pressed',c[0]===TOOLS[t].c);var i=el('i');i.style.background=c[0];b.appendChild(i);b.onclick=function(){TOOLS[t].c=c[0];mem('bassTools',JSON.stringify(TOOLS));setTool(t);typed();};$('colors').appendChild(b);});
  $('sizes').textContent='';
  [0,1,2,3].forEach(function(n){var b=el('button',null,'dot');b.setAttribute('aria-label','Размер '+(n+1));b.setAttribute('aria-pressed',n===TOOLS[t].w);var i=el('i',t==='t'?'А':null,t==='t'?'let':'');if(t==='t')i.style.fontSize=13+n*4+'px';else i.style.width=i.style.height=6+n*6+'px';b.appendChild(i);b.onclick=function(){TOOLS[t].w=n;mem('bassTools',JSON.stringify(TOOLS));setTool(t);typed();};$('sizes').appendChild(b);});
}
// текст
function box(s){var c=$('ink').getContext('2d'),w=0,L=s.s.split('\n');c.save();c.font='600 '+s.w+'px -apple-system,BlinkMacSystemFont,Roboto,Arial,sans-serif';L.forEach(function(l){w=Math.max(w,c.measureText(l).width);});c.restore();return [s.p[0],s.p[1],w,L.length*s.w*1.2];}
function hit(x,y){for(var i=ed.o.length-1;i>=0;i--){var s=ed.o[i];if(s.k!=='t')continue;var b=box(s),m=16;if(x>b[0]-m&&x<b[0]+b[2]+m&&y>b[1]-m&&y<b[1]+b[3]+m)return s;}return null;}
function type(x,y,old){
  commit();ed.typing={p:old?old.p:[Math.round(x),Math.round(y-SIZE.t[TOOLS.t.w]/2)],old:old||null};
  if(old){TOOLS.t.c=old.c;var n=SIZE.t.indexOf(old.w);if(n>=0)TOOLS.t.w=n;setTool('t');}
  ed.hide=old;$('word').value=old?old.s:'';$('words').hidden=false;$('word').focus();paint();typed();
}
function typed(){
  if(!ed||!ed.typing)return;clearLive();var v=$('word').value,s={k:'t',c:TOOLS.t.c,w:SIZE.t[TOOLS.t.w],p:ed.typing.p,s:v||'|'},c=$('live').getContext('2d'),b=box(s);
  c.save();c.strokeStyle='#1769e0';c.lineWidth=3;c.setLineDash&&c.setLineDash([12,8]);c.strokeRect(b[0]-10,b[1]-8,b[2]+20,b[3]+12);c.restore();ink(c,s);
}
function endText(){if(ed){ed.typing=null;ed.hide=null;}$('words').hidden=true;$('word').value='';$('word').blur();}
function commit(){ // введённый текст становится частью листа
  if(!ed||!ed.typing)return;var t=ed.typing,v=$('word').value.replace(/\s+$/,''),o=ed.o,c=TOOLS.t.c,w=SIZE.t[TOOLS.t.w];endText();clearLive();
  if(t.old&&t.old.s===v&&t.old.c===c&&t.old.w===w){paint();return;}
  if(!t.old&&!v.trim())return;
  o=o.filter(function(s){return s!==t.old;});if(v.trim())o=o.concat({id:uid(),k:'t',c:c,w:w,p:t.p,s:v});put(o);
}
// касания: один палец или карандаш рисует, два пальца двигают и увеличивают лист
function at(e){var r=$('paper').getBoundingClientRect();return [(e.clientX-r.left-ed.x)/ed.s,(e.clientY-r.top-ed.y)/ed.s];}
function down(e){
  if(!ed||!ed.ok)return;var q=at(e),T=TOOLS[tool];
  if(tool==='t'){var s=hit(q[0],q[1]);g={t:'t',q:q,s:s,cx:e.clientX,cy:e.clientY};return;}
  g={t:'d',s:{id:uid(),k:tool==='l'?'p':tool,c:T.c,w:SIZE[tool][T.w],p:[Math.round(q[0]),Math.round(q[1])]}};
  $('live').style.opacity=tool==='m'?.4:1;seg();
}
function seg(){ // дорисовываем только новый кусочек
  var s=g.s,p=s.p,c=$(s.k==='e'?'ink':'live').getContext('2d'),n=p.length;
  if(tool==='l'){clearLive();ink(c,s);return;}
  ink(c,{k:s.k==='e'?'e':'p',c:s.c,w:s.w,p:n<4?p:p.slice(n-4)});
}
function move(e){
  if(!g||!ed)return;var q=at(e);
  if(g.t==='d'){
    var p=g.s.p,x=Math.round(q[0]),y=Math.round(q[1]),n=p.length;
    if(tool==='l'){p[2]=x;p[3]=y;seg();}
    else if(Math.abs(x-p[n-2])+Math.abs(y-p[n-1])>=3){p.push(x,y);seg();}
  }else if(g.t==='t'&&g.s){
    if(!g.go&&Math.abs(e.clientX-g.cx)+Math.abs(e.clientY-g.cy)<8)return;
    if(!g.go){commit();if(ed.o.indexOf(g.s)<0){g=null;return;}g.go=true;ed.hide=g.s;paint();}
    clearLive();g.n={id:uid(),k:'t',c:g.s.c,w:g.s.w,s:g.s.s,p:[Math.round(g.s.p[0]+q[0]-g.q[0]),Math.round(g.s.p[1]+q[1]-g.q[1])]};ink($('live').getContext('2d'),g.n);
  }
}
function up(){
  if(!g||!ed)return;var h=g;g=null;
  if(h.t==='d'){clearLive();put(ed.o.concat(h.s));}
  else if(h.t==='t'){if(h.go){ed.hide=null;clearLive();put(ed.o.filter(function(s){return s!==h.s;}).concat(h.n));}else if(ed.typing&&!h.s&&!$('word').value.trim()){ed.typing.p=[Math.round(h.q[0]),Math.round(h.q[1]-SIZE.t[TOOLS.t.w]/2)];$('word').focus();typed();}else if(ed.typing&&!h.s)commit();else type(h.q[0],h.q[1],h.s);}
}
function drop(){if(g&&ed){ed.hide=null;g=null;clearLive();paint();}}
function pair(e){var a=e.touches[0],b=e.touches[1]||a,r=$('paper').getBoundingClientRect();return {x:(a.clientX+b.clientX)/2-r.left,y:(a.clientY+b.clientY)/2-r.top,d:Math.sqrt(Math.pow(a.clientX-b.clientX,2)+Math.pow(a.clientY-b.clientY,2))};}
var two=null,lastTouch=0,HOLD={passive:false};
function pencil(e){for(var i=0;i<e.touches.length;i++)if(e.touches[i].touchType==='stylus')return e.touches[i];return null;}
$('paper').addEventListener('touchstart',function(e){
  e.preventDefault();lastTouch=Date.now();if(!ed||!ed.ok)return;var s=pencil(e);
  if(s){if(!pen){pen=true;}two=null;if(!g||!g.pen){drop();down(s);if(g)g.pen=true;}return;}
  if(g&&g.pen)return; // ладонь рядом с карандашом
  if(e.touches.length>1||pen){drop();two=pair(e);two.z=ed.z;two.lx=(two.x-ed.x)/ed.s;two.ly=(two.y-ed.y)/ed.s;two.tap=pen&&tool==='t'&&e.touches.length===1?e.touches[0]:null;return;}
  down(e.touches[0]);
},HOLD);
$('paper').addEventListener('touchmove',function(e){
  e.preventDefault();if(!ed||!ed.ok)return;
  if(g){move(g.pen?pencil(e)||e.touches[0]:e.touches[0]);return;}
  if(two){var p=pair(e);if(two.tap&&Math.abs(p.x-two.x)+Math.abs(p.y-two.y)>8)two.tap=null;if(p.d>20&&two.d>20)ed.z=Math.max(1,Math.min(5,two.z*p.d/two.d));place();ed.x=p.x-two.lx*ed.s;ed.y=p.y-two.ly*ed.s;place();}
},HOLD);
$('paper').addEventListener('touchend',function(e){
  e.preventDefault();lastTouch=Date.now();
  if(g){if(g.pen&&pencil(e))return;up();return;}
  if(two&&two.tap&&!e.touches.length){var t=two.tap;two=null;down(t);up();return;}
  if(e.touches.length&&ed&&ed.ok&&two){two=pair(e);two.z=ed.z;two.lx=(two.x-ed.x)/ed.s;two.ly=(two.y-ed.y)/ed.s;}else two=null;
},HOLD);
$('paper').addEventListener('touchcancel',function(){drop();two=null;});
$('paper').addEventListener('mousedown',function(e){if(Date.now()-lastTouch<900||e.button)return;e.preventDefault();down(e);});
document.addEventListener('mousemove',function(e){if(g&&Date.now()-lastTouch>900){if(!e.buttons)up();else move(e);}});
document.addEventListener('mouseup',function(){if(g&&Date.now()-lastTouch>900)up();});
$('paper').addEventListener('wheel',function(e){if(!ed||!ed.ok)return;e.preventDefault();ed.y-=e.deltaY;ed.x-=e.deltaX;place();},HOLD);
document.addEventListener('gesturestart',function(e){if(ed)e.preventDefault();});
window.addEventListener('resize',function(){if(ed&&ed.ok)place();});
['p','m','l','t','e'].forEach(function(k){$('t_'+k).onclick=function(){setTool(k);};});
$('word').oninput=typed;$('wordOk').onclick=commit;
$('undo').onclick=function(){if(ed.typing){endText();clearLive();paint();return;}if(!ed.undo.length)return;ed.redo.push(ed.o);ed.o=ed.undo.pop();paint();};
$('redo').onclick=function(){commit();if(!ed.redo.length)return;ed.undo.push(ed.o);ed.o=ed.redo.pop();paint();};
$('kill').onclick=function(){
  if(!ed.own){if(ed.typing){endText();clearLive();}if(ed.o.length){put([]);toast('Пометки убраны. Вернуть можно стрелкой назад.');}return;}
  if(!confirm('Удалить этот лист совсем?'))return;
  if(ed.isNew){leave();return;}
  var n=ed.n,d=notes[n].doc;keepNote(n,{o:[],x:d.x.concat(d.o.map(function(s){return s.id;})),del:1}).then(function(){leave();page=0;after(n);toast('Лист удалён.');});
};
$('dCancel').onclick=function(){if(dirty()&&!confirm('Закрыть без сохранения?'))return;leave();};
$('dSave').onclick=function(){
  if(!ed.ok)return;commit();var E=ed,old=notes[E.n]?notes[E.n].doc:{o:[],x:[]},have={};
  if(!E.isNew&&same(E.o,E.base)){leave();return;}
  E.o.forEach(function(s){have[s.id]=1;});$('dSave').disabled=true;
  var fresh=old.o.filter(function(s){return !have[s.id]&&!E.base.some(function(b){return b.id===s.id;});}); // пришло с другого устройства, пока рисовали
  keepNote(E.n,{o:order(E.o.concat(fresh)),x:old.x.concat(E.base.filter(function(s){return !have[s.id];}).map(function(s){return s.id;})).filter(function(i){return !have[i];})}).then(function(ok){
    $('dSave').disabled=false;leave();after(E.n);toast(!ok?'Устройство не даёт сохранить. Выключи частный режим.':cloud?'Сохранено. Отправляю копию в облако.':'Сохранено на этом устройстве.');
  });
};
function leave(){if(ed&&ed.url)URL.revokeObjectURL(ed.url);ed=null;g=two=null;endText();$('draw').hidden=true;mem('bassDraft','');}
function after(n){forget(n);var s=sets[active].items[cur],i;if(s){i=leaves(s).indexOf(n);show(cur,i<0?Math.min(page,Math.max(0,leaves(s).length-1)):i,true);}tiles();draw();flush();}
function draft(){if(dirty()&&!ed.typing)mem('bassDraft',JSON.stringify({n:ed.n,song:ed.song,isNew:ed.isNew,o:ed.o}));}
document.addEventListener('visibilitychange',function(){if(document.hidden){if(ed&&ed.typing&&$('word').value.trim())commit();draft();}else if(!ed)pull();});
window.addEventListener('pagehide',draft);
document.addEventListener('keydown',function(e){if(ed&&(e.ctrlKey||e.metaKey)&&e.key==='z'&&!ed.typing){e.preventDefault();$(e.shiftKey?'redo':'undo').click();}});
$('pen').onclick=function(){var s=sets[active].items[cur],n=leaves(s)[page];if(n)edit(n,s.id);else fresh1();};
function fresh1(){var s=sets[active].items[cur];edit('b_'+s.id+'_'+uid(),s.id);}
$('plus').onclick=fresh1;
// --- хранение и облако
function order(o){return o.slice().sort(function(a,b){return a.id<b.id?-1:a.id>b.id?1:0;});}
function join2(a,b){ // правки с двух устройств складываем, удалённое остаётся удалённым
  var x={},seen={},o=[];a.x.concat(b.x).forEach(function(i){x[i]=1;});
  a.o.concat(b.o).forEach(function(s){if(!x[s.id]&&!seen[s.id]){seen[s.id]=1;o.push(s);}});
  var r={o:order(o),x:Object.keys(x)};if(a.del||b.del)r.del=1;return r;
}
function keepNote(n,doc){var e=notes[n]||{sha:null};notes[n]={doc:doc,sha:e.sha,todo:(e.todo||0)+1};return dbPut(n,notes[n]).then(function(){return true;},function(){return false;});}
function call(method,path,body,plain){
  return new Promise(function(ok,no){
    var x=new XMLHttpRequest();x.open(method,API+path+(method==='GET'?'?ref='+BR+'&t='+Date.now():''));x.timeout=40000;
    if(cloud)x.setRequestHeader('Authorization','Bearer '+cloud);x.setRequestHeader('Accept',plain?'application/vnd.github.raw+json':'application/vnd.github+json');
    x.onload=function(){if(x.status<200||x.status>299){var e=Error('api');e.status=x.status;return no(e);}try{ok(plain?x.responseText:JSON.parse(x.responseText));}catch(e){no(e);}};
    x.onerror=x.ontimeout=function(){no(Error('net'));};x.send(body?JSON.stringify(body):null);
  });
}
function lock(doc){ // шифруем ключом страницы: в открытом виде пометок в репозитории нет
  var iv=crypto.getRandomValues(new Uint8Array(12)),d=coded(JSON.stringify(doc));
  return (modern?crypto.subtle.importKey('raw',key,'AES-GCM',false,['encrypt']).then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,d);}):Promise.resolve(gcm(key,iv,d))).then(function(c){
    c=new Uint8Array(c);var s='',i;for(i=0;i<12;i++)s+=String.fromCharCode(iv[i]);for(i=0;i<c.length;i++)s+=String.fromCharCode(c[i]);return btoa(s);
  });
}
function unlock(t){return open(key,bytes(t.trim())).then(function(b){var d=JSON.parse(utf8(b));if(!d.o||!d.x)throw Error('doc');return d;});}
function grab(f){return call('GET','/'+f+'.ice',null,true).then(unlock);}
function sig(d){return d?d.o.map(function(s){return s.id;}).join()+!!d.del:'';}
var pulling=false,seen='';
function pull(){ // забираем пометки, сделанные на другом устройстве
  if(pulling||!key||!sets.length)return Promise.resolve();pulling=true;
  return call('GET','').then(function(list){
    var need=list.filter(function(f){var m=/^([\w-]+)\.ice$/.exec(f.name);f.n=m&&m[1];return m&&(!notes[f.n]||notes[f.n].sha!==f.sha);}),i=0,changed=[];
    function next(){
      var f=need[i++];if(!f)return;
      return grab(f.n).then(function(d){
        var e=notes[f.n],was=sig(e&&e.doc);
        notes[f.n]=e&&e.todo?{doc:join2(e.doc,d),sha:f.sha,todo:e.todo+1}:{doc:d,sha:f.sha,todo:0};
        if(sig(notes[f.n].doc)!==was){changed.push(f.n);forget(f.n);}
        return dbPut(f.n,notes[f.n]).catch(function(){});
      },function(){}).then(next);
    }
    return Promise.all([next(),next(),next()]).then(function(){
      if(!changed.length)return;tiles();draw();
      if(cur>=0&&!ed){var s=sets[active].items[cur],L=leaves(s);if(changed.some(function(n){return L.indexOf(n)>=0||n.indexOf('b_'+s.id+'_')===0;}))show(cur,Math.min(page,Math.max(0,L.length-1)),true);}
    });
  }).catch(function(){}).then(function(){pulling=false;return flush();});
}
function waiting(){return Object.keys(notes).filter(function(n){return notes[n].todo;});}
var retryT;
function flush(){
  cloudLabel();clearTimeout(retryT);if(!cloud||pushing||!waiting().length)return Promise.resolve();
  pushing=true;var list=waiting(),i=0,bad=null;
  function one(n,again){
    var e=notes[n],rev=e.todo;
    return lock(e.doc).then(function(t){var b={message:'Update bass notes',branch:BR,content:btoa(t)};if(e.sha)b.sha=e.sha;return call('PUT','/'+n+'.ice',b);}).then(function(r){
      var now=notes[n];now.sha=r.content.sha;if(now.todo===rev)now.todo=0;return dbPut(n,now).catch(function(){});
    },function(x){
      if((x.status===409||x.status===422)&&again<4)return call('GET','/'+n+'.ice').then(function(f){return unlock(atob(f.content.replace(/\s/g,''))).then(function(d){
        var now=notes[n];if(now.sha!==f.sha){now.doc=join2(now.doc,d);now.sha=f.sha;now.todo++;forget(n);}return one(n,again+1);
      });},function(y){if(y.status===404){notes[n].sha=null;return one(n,again+1);}throw y;});
      throw x;
    });
  }
  function next(){var n=list[i++];return n&&!bad?one(n,0).catch(function(e){bad=e;}).then(next):null;}
  return Promise.resolve(next()).then(function(){pushing=false;cloudLabel(bad);if(waiting().length)retryT=setTimeout(flush,bad?60000:300);});
}
// Право записи в облако даёт ссылка группы, та же, что у вокалистов.
function connect(link){
  var m=/#([A-Za-z0-9_-]{6})\.([A-Za-z0-9_-]{43})/.exec(link||'');if(!m)return Promise.reject(Error('link'));
  return get('../prompter/keys.json','json').then(function(k){if(!k[m[1]])throw Error('link');return open(bytes(m[2]),bytes(k[m[1]])).catch(function(){throw Error('link');});}).then(function(master){
    return get('../prompter/share.ice','text').then(function(t){if(t.trim().length<41)throw Error('off');return open(master,bytes(t.trim()));});
  }).then(function(b){var d=JSON.parse(utf8(b));if(!d.token)throw Error('off');cloud=d.token;mem('bassGroup',m[0]);});
}
function cloudLabel(bad){
  var n=waiting().length,any=Object.keys(notes).length;
  $('cloud').hidden=!canSend;$('cloudOn').hidden=!!cloud;
  $('cloudTxt').textContent=!cloud?'Пометки сохраняются только на этом устройстве.':n?(bad?(bad.status===401||bad.status===403?'Ключ GitHub истёк, скажи Андрею. ':'Нет связи с облаком. ')+'Пометки целы на устройстве, отправлю позже: '+n:'Отправляю пометки в облако: '+n):any?'Пометки сохранены на устройстве и в облаке.':'Копия пометок в облаке включена.';
}
$('cloudOn').onclick=function(){$('linkMsg').textContent='';$('linkBox').hidden=false;};
$('linkClose').onclick=function(){$('linkBox').hidden=true;};
$('linkForm').onsubmit=function(e){
  e.preventDefault();$('linkOk').disabled=true;$('linkMsg').textContent='Проверяю…';
  connect($('link').value).then(function(){$('link').value='';$('linkBox').hidden=true;toast('Готово. Пометки будут храниться и в облаке.');return pull();},function(x){
    $('linkMsg').textContent=x.message==='link'?'Это не ссылка группы. Нужна та, по которой открываются тексты для вокалистов.':x.message==='off'?'Правка для всей группы сейчас выключена. Скажи Андрею.':'Не получилось. Проверь интернет и попробуй ещё раз.';
  }).then(function(){$('linkOk').disabled=false;});
};
function wakeCloud(){if(cloud||!canSend)return Promise.resolve();return connect(mem('bassGroup')||mem('iceKey')).catch(function(){});}
window.addEventListener('online',function(){wakeCloud().then(function(){if(!ed)pull();});});
function notesStart(){return dbOpen().then(dbAll).catch(function(){}).then(function(){cloudLabel();});}
function start(){
  var m=/^#([A-Za-z0-9_-]{43})$/.exec(location.hash),saved=mem('bassKey');
  if(!m&&saved)m=/^#(.{43})$/.exec(saved);
  if(!m){say('Эта страница открывается только по полной ссылке. Попроси её у Андрея.');return;}
  if(!window.Promise||!window.Uint8Array){say('Этот браузер слишком старый. Обнови iPad.');return;}
  key=bytes(m[1]);
  get('list.ice','text').then(function(t){return open(key,bytes(t.trim())).then(function(b){return JSON.parse(utf8(b));}).catch(function(){throw Error('key');});}).then(function(d){
    sets=d.sets;mem('bassKey','#'+m[1]);var want=mem('bassSet');
    sets.forEach(function(p,i){if(p.title===want)active=i;});
    return notesStart();
  }).then(function(){
    tiles();draw();wakeCloud().then(pull);
    if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
    store();
  }).catch(function(e){
    if(e.message==='key'){try{localStorage.removeItem('bassKey');}catch(x){}say('Ссылка не подходит. Попроси новую у Андрея.');}
    else say('Не удалось загрузить листы. Проверь интернет и обнови страницу.');
  });
}
window.addEventListener('hashchange',function(){location.reload();});
start();
})();
