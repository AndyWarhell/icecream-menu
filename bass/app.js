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
  return function(key,box){
    var W=new Int32Array(60),i,t,r=1,n=box.length-28,out=new Uint8Array(n),A=T[0],B=T[1],C=T[2],D=T[3];
    for(i=0;i<8;i++)W[i]=key[4*i]<<24|key[4*i+1]<<16|key[4*i+2]<<8|key[4*i+3];
    for(i=8;i<60;i++){t=W[i-1];if(i%8===0){t=sub(t<<8|t>>>24)^(r<<24);r<<=1;}else if(i%8===4)t=sub(t);W[i]=W[i-8]^t;}
    function word(k){return box[k]<<24|box[k+1]<<16|box[k+2]<<8|box[k+3];}
    var n0=word(0),n1=word(4),n2=word(8),at,ctr=2,a,b,c,d,e,f,g,h,k,j,ks=new Uint8Array(16);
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
  if(!ready[name])ready[name]=get('p/'+name+'.ice','arrayBuffer').then(function(b){return open(key,new Uint8Array(b));}).then(function(b){return URL.createObjectURL(new Blob([b],{type:'image/jpeg'}));}).catch(function(e){delete ready[name];throw e;});
  return ready[name];
}
function tidy(keep){Object.keys(ready).forEach(function(n){if(keep.indexOf(n)<0){ready[n].then(function(u){URL.revokeObjectURL(u);},function(){});delete ready[n];}});}
function tiles(){
  $('pick').textContent='';
  sets.forEach(function(p,i){
    var m=/^(\d+)\s*[·.)\-]\s*(.+)$/.exec(p.title),b=el('button',null,'tile'+(m?'':' small')+(i===active?' on':'')),n=el('span',null,'tname'),have=p.items.filter(function(s){return s.f||s.u;}).length;
    if(p.rest&&!(sets[i-1]||{}).rest)$('pick').appendChild(el('p','Остальные песни','split'));
    if(m)b.appendChild(el('span',m[1],'tnum'));
    n.appendChild(el('b',m?m[2]:p.title));n.appendChild(el('small','Листов: '+have+' из '+p.items.length));b.appendChild(n);
    b.setAttribute('aria-pressed',i===active);
    b.onclick=function(){if(i!==active)$('q').value='';active=i;miss=false;mem('bassSet',p.title);tiles();draw();};
    $('pick').appendChild(b);
  });
}
function row(s,si,i,far){
  var r=el('div',null,'row'+(s.r?' red':'')+(s.f||s.u?'':' no')),o=el(s.u?'a':'button',null,'open'),n=el('span'),note=s.u?'с Диска':!s.f?'нет листа':s.f.length>1?'листов: '+s.f.length:'';
  o.appendChild(el('i',i+1));n.appendChild(el('b',s.t));
  n.appendChild(el('small',(far?(sets[si].rest?sets[si].title:'Блок '+(si+1))+' · ':'')+(s.a||'Ice Cream Band')+(note?' · '+note:'')));
  if(s.c)n.appendChild(el('small',sets[si].rest?'проверить, тот ли лист':'в попурри, проверить','chk'));
  o.appendChild(n);if(s.u){o.href=s.u;o.target='_blank';o.rel='noopener noreferrer';}else o.onclick=function(){if(si!==active){active=si;tiles();}show(i,0);};r.appendChild(o);return r;
}
function draw(){
  var q=norm($('q').value),list=$('list'),n=0,lack=sets[active].items.filter(function(s){return !s.f&&!s.u;}).length;
  $('start').hidden=true;$('home').hidden=false;$('clear').hidden=!$('q').value;list.textContent='';
  $('miss').hidden=!lack||!!q;$('miss').setAttribute('aria-pressed',miss);$('miss').textContent=miss?'Показать все песни':'Нет листа: '+lack;
  sets.forEach(function(p,si){ // поиск идёт по всем блокам
    if(!q&&si!==active)return;
    p.items.forEach(function(s,i){if(q?norm(s.a+' '+s.t+' '+s.q+' '+s.t).indexOf(q)<0:miss&&(s.f||s.u))return;n++;list.appendChild(row(s,si,i,!!q));});
  });
  $('info').textContent=q?(n?'Найдено: '+n:'Ничего не нашлось.'):'';$('info').hidden=!q;
}
function show(i,p){
  var L=sets[active].items,s=L[i],nx=L[i+1],f=s.f||[],img=$('img'),want=f[p],keep;
  if(cur<0)document.body.style.overflow='hidden';
  cur=i;page=p;$('read').hidden=false;
  $('title').textContent=s.t;$('artist').textContent=(i+1)+' из '+L.length+' · '+(s.a||'Ice Cream Band')+(s.c?' · проверить':'');
  $('count').textContent=f.length>1?(p+1)+' / '+f.length:'';$('count').hidden=f.length<2;
  $('prev').disabled=i===0;$('next').disabled=!nx;$('next').textContent=nx?'Дальше: '+nx.t:'Конец блока';
  $('view').className=wide?'wide':'';$('fit').textContent=wide?'Целиком':'По ширине';$('fit').hidden=!f.length;$('view').scrollTop=0;
  img.hidden=true;$('msg').hidden=false;$('msg').textContent=f.length?'Открываю…':s.u?'':'Листа пока нет';
  if(s.u){var a=el('a','Открыть лист с Диска');a.href=s.u;a.target='_blank';a.rel='noopener noreferrer';a.onclick=function(e){e.stopPropagation();};$('msg').appendChild(a);}
  if(want)sheet(want).then(function(u){if(cur!==i||page!==p)return;img.onload=function(){if(cur===i&&page===p){img.hidden=false;$('msg').hidden=true;}};img.src=u;},function(){if(cur===i&&page===p)$('msg').textContent='Лист не загрузился. Проверь интернет и открой песню ещё раз.';});
  keep=f.concat(nx&&nx.f||[]);tidy(keep);keep.forEach(function(n){sheet(n).catch(function(){});}); // соседние листы готовим заранее
  if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(function(){});
}
function turn(d){var f=sets[active].items[cur].f||[];if(f[page+d])show(cur,page+d);}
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
document.addEventListener('keydown',function(e){if(cur<0)return;if(e.key==='Escape')$('close').onclick();else if(e.key==='ArrowRight'||e.key==='PageDown')turn(1);else if(e.key==='ArrowLeft'||e.key==='PageUp')turn(-1);});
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
function start(){
  var m=/^#([A-Za-z0-9_-]{43})$/.exec(location.hash),saved=mem('bassKey');
  if(!m&&saved)m=/^#(.{43})$/.exec(saved);
  if(!m){say('Эта страница открывается только по полной ссылке. Попроси её у Андрея.');return;}
  if(!window.Promise||!window.Uint8Array){say('Этот браузер слишком старый. Обнови iPad.');return;}
  key=bytes(m[1]);
  get('list.ice','text').then(function(t){return open(key,bytes(t.trim())).then(function(b){return JSON.parse(utf8(b));}).catch(function(){throw Error('key');});}).then(function(d){
    sets=d.sets;mem('bassKey','#'+m[1]);var want=mem('bassSet');
    sets.forEach(function(p,i){if(p.title===want)active=i;});
    tiles();draw();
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
