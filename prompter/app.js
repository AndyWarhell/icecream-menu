// Синтаксис простой: страницу открывают и на старых iPad.
(function(){
'use strict';
function norm(t){return String(t||'').toLowerCase().replace(/ё/g,'е').replace(/[^0-9a-zа-яәғқңөұүһіÀ-ž\u0400-\u04ff]/gi,'');}
function cue(line){
    var t=line.trim();
    if(/^(?:вст\.|проигр\.|проигрышь|инстр\.|мод\.|модуляция|оутро|аутро|коротк вст\.|бриндж|сразу|привев|он|она)(?=$|[\s.:!\-–—0-9])/i.test(t)&&t.length<46&&(!/^(он|она|сразу)/i.test(t)||/^(он|она|сразу)[.!…]?$/i.test(t)))return true;
    if(/^\[.*\]$/.test(t)||/^\{.*\}$/.test(t))return true;
    return /^(?:интро|вступление|куплет|припев|переход|соло|проигрыш|бридж|финал|кода|пауза|стоп|ям[аы]|часть|песня|verse|chorus|solo|break|intro|outro|bridge|interlude|pre-chorus)(?=$|[\s.:!\-–—0-9])/i.test(t)&&t.length<88;
  }
var $=function(i){return document.getElementById(i);},songs={},all=[],sets=[],active=0,tab='set',at=-1,cur=null,shown=80,size=30,miss=false,mine={},edits={},master=null,token=mem('iceToken'),noteT,link=null;
if(!window.crypto||!crypto.subtle||!window.fetch)token=null;
var API='https://api.github.com/repos/AndyWarhell/icecream-menu/contents/prompter/',shared=false;
function mem(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
size=Number(mem('iceSize'))||30;
function say(t){$('startText').textContent=t;}
function el(tag,text,cls){var e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
function bytes(s){s=atob(s.replace(/-/g,'+').replace(/_/g,'/'));var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
var modern=!!(window.crypto&&crypto.subtle&&window.fetch&&window.TextDecoder&&window.TextEncoder&&Uint8Array.prototype.slice);
// Расшифровка AES-256 для старых iPad, где нет crypto.subtle. Верность ключа видна по содержимому.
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
try{mine=JSON.parse(mem('iceMine')||'{}');}catch(e){}
function has(s){return !!s.body.trim();}
function row(s,i){
  var inSet=i>=0,r=el('div',null,'row'+(inSet&&(sets[active].marks||[]).indexOf(s.id)>=0?' red':'')),o=el('button',null,'open'),n=el('span');
  if(inSet)o.appendChild(el('i',i+1));
  n.appendChild(el('b',s.title));n.appendChild(el('small',(s.artist||'Ice Cream Band')+(has(s)?'':' · текста нет')));
  o.appendChild(n);o.onclick=function(){read(s.id,i);};r.appendChild(o);return r;
}
function draw(){
  var q=norm($('q').value),out=[],withText=0;
  $('start').hidden=true;$('home').hidden=false;$('clear').hidden=!$('q').value;$('pick').hidden=tab!=='set';
  $('tabSet').className=tab==='set'?'on':'';$('tabAll').className=tab==='all'?'on':'';
  var lack=0;
  (tab==='set'?sets[active].set.map(function(k){return songs[k];}):all).forEach(function(s){if(s&&!has(s))lack++;});
  if(!lack)miss=false;$('miss').hidden=!lack;$('miss').setAttribute('aria-pressed',miss);$('miss').textContent=miss?'Показать все песни':'Без текста: '+lack+' · вставить';
  function add(s,i){if(s&&(!miss||!has(s))&&(!q||norm(s.artist+' '+s.title+' '+s.aliases+' '+s.title).indexOf(q)>=0)){out.push([s,i]);if(has(s))withText++;}}
  if(tab==='set')sets[active].set.forEach(function(id,i){add(songs[id],i);});else all.forEach(function(s){add(s,-1);});
  $('info').textContent=out.length?'Песен: '+out.length+' · с текстом '+withText:'Ничего не нашлось.';
  $('list').textContent='';
  out.slice(0,shown).forEach(function(x){$('list').appendChild(row(x[0],x[1]));});
  if(out.length>shown){var b=el('button','Показать ещё','soft wide');b.onclick=function(){shown+=150;draw();};$('list').appendChild(b);}
}
function read(id,i){
  var s=songs[id];if(!s)return;cur=id;at=i;
  $('read').hidden=false;document.body.style.overflow='hidden';
  $('title').textContent=s.title;$('artist').textContent=(i>=0?(i+1)+' из '+sets[active].set.length+' · ':'')+(s.artist||'Ice Cream Band');
  var t=$('text');t.textContent='';t.style.fontSize=size+'px';
  if(!has(s)){t.appendChild(el('p','Текста пока нет.','none'));t.appendChild(paste(s,'Вставить текст','main'));}
  else s.body.split('\n').forEach(function(l){t.appendChild(el('div',l.trim()?l:'',cue(l)?'c'+(/припев|chorus/i.test(l)?' p':''):''));});
  if(has(s)&&(s.own||token))t.appendChild(paste(s,s.own?'Изменить мой текст':'Изменить текст','soft'));
  // Текст, который вставляли на этом телефоне до общей правки и который не попал к группе.
  var spare={};try{spare=JSON.parse(mem('iceOld')||'{}');}catch(e){}
  if(spare[s.id]&&spare[s.id].trim()!==s.body.trim())t.appendChild(paste(s,'Мой прежний вариант текста','soft',spare[s.id]));
  t.scrollTop=0;$('nav').hidden=i<0;
  if(i>=0){var n=songs[sets[active].set[i+1]];$('prev').disabled=i===0;$('next').disabled=!n;$('next').textContent=n?'Дальше: '+n.title:'Конец сета';}
  if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(function(){});
}
var target=null;
function paste(s,label,cls,text){var b=el('button',label,cls+' wide');b.style.fontSize='18px';b.onclick=function(){target=s;$('eName').textContent=s.title;$('eBody').value=text===undefined?s.body:text;$('where').textContent=token?'Текст сохранится для всей группы.':!modern?'Текст сохранится только на этом устройстве.':'Текст сохранится только на этом телефоне. Для всех: кнопка «Включить правку для всей группы» под списком.';$('edit').hidden=false;$('eBody').focus();};return b;}
$('cancel').onclick=function(){if($('eBody').value!==target.body&&!confirm('Закрыть без сохранения?'))return;$('edit').hidden=true;};
function note(m){clearTimeout(noteT);$('note').textContent=m;$('note').hidden=false;noteT=setTimeout(function(){$('note').hidden=true;},5000);}
function keep(id,v){
  var old=mine[id];if(v.trim())mine[id]=v;else delete mine[id];
  try{localStorage.setItem('iceMine',JSON.stringify(mine));return true;}
  catch(e){if(old===undefined)delete mine[id];else mine[id]=old;return false;}
}
$('save').onclick=function(){
  var s=target,v=$('eBody').value.replace(/\r\n?/g,'\n'),kept=keep(s.id,v),one={};
  function shown2(){s.body=v;$('edit').hidden=true;read(s.id,at);draw();}
  if(!token){
    if(!kept){alert('Телефон не дал сохранить текст. Выключи частный режим браузера и попробуй ещё раз.');return;}
    s.own=true;shown2();return;
  }
  one[s.id]=v;$('save').disabled=true;$('save').textContent='Отправляю…';
  push(one).then(function(){keep(s.id,'');s.own=false;shown2();note('Сохранено. У группы появится через пару минут.');},function(e){
    if(kept){s.own=true;shown2();}
    note((kept?'Текст сохранён на этом телефоне, но группе не отправлен. ':'Текст не отправлен. ')+why(e));
  }).then(function(){$('save').disabled=false;$('save').textContent='Сохранить';});
};
// Общие правки: один зашифрованный файл в репозитории, накладывается поверх базы.
function why(e){return e.step==='net'?'Нет ответа от GitHub. Проверь интернет, выключи VPN или блокировщик и попробуй ещё раз. ['+e.info+']':e.step?'Не открылся файл правок. Обнови страницу и попробуй ещё раз. ['+e.info+']':e.status===401?'Ключ GitHub не подошёл или истёк.':e.status===403||e.status===404?'У ключа нет права записи в icecream-menu.':'Ошибка '+(e.status||'')+' ['+(e.name||'')+' '+(e.message||'')+']. Пришли этот текст Claude.';}
function mark(step){return function(e){if(!e.status&&!e.step){e=Object.assign(Error(step),{step:step,info:(e.name||'')+' '+(e.message||'')});}throw e;};}
function api(method,body,file){
  return fetch(API+(file||'edits.ice')+(method==='GET'?'?ref=main&t='+Date.now():''),{method:method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'},body:body?JSON.stringify(body):undefined}).catch(mark('net')).then(function(r){
    if(!r.ok){var e=Error('api');e.status=r.status;throw e;}return r.json();
  });
}
// Файл правок хранится как base64: двоичный GitHub принимает за текст и портит.
function unpack(text){return Promise.resolve().then(function(){return open(master,bytes(text.trim()));}).then(function(r){return JSON.parse(utf8(r));});}
// Телефон мог взять ключ базы из старой копии страницы: берём свежий и пробуем ещё раз.
function renew(){return get('keys.json?t='+Date.now(),'json').then(function(k){return open(bytes(link[2]),bytes(k[link[1]]));}).then(function(m){master=m;});}
function remote(){return api('GET').then(function(r){var box=atob(r.content.replace(/\s/g,''));return unpack(box).catch(function(){return renew().then(function(){return unpack(box);});}).catch(mark('file')).then(function(d){return {sha:r.sha,data:d};});});}
function seal(d){
  var iv=crypto.getRandomValues(new Uint8Array(12));
  return crypto.subtle.importKey('raw',master,'AES-GCM',false,['encrypt']).then(function(k){
    return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,new TextEncoder().encode(JSON.stringify(d)));
  }).then(function(c){
    c=new Uint8Array(c);var s='',i;
    for(i=0;i<12;i++)s+=String.fromCharCode(iv[i]);
    for(i=0;i<c.length;i++)s+=String.fromCharCode(c[i]);
    return btoa(s);
  });
}
// Правка для всех: ключ GitHub лежит в share.ice, зашифрован ключом базы.
function setShare(on){
  var b=on?'allow':'deny';$(b).disabled=true;$('allowMsg').textContent='Сохраняю…';
  return api('GET',null,'share.ice').then(function(r){
    return (on?seal({token:token}):Promise.resolve('-')).then(function(text){
      return api('PUT',{message:'Update band page',branch:'main',sha:r.sha,content:btoa(text)},'share.ice');
    });
  }).then(function(){$('allowMsg').textContent=on?'Готово. Через пару минут пусть ребята обновят страницу и вставляют тексты.':'Выключено. Чтобы ключ точно перестал работать у всех, удали его на GitHub.';},
    function(e){$('allowMsg').textContent='Не получилось. '+why(e);}).then(function(){$(b).disabled=false;});
}
$('allow').onclick=function(){setShare(true);};$('deny').onclick=function(){setShare(false);};
function join(){
  if(token||!modern)return Promise.resolve();
  return get('share.ice','text').then(function(x){return x.trim().length>40?unpack(x):null;}).then(function(d){if(d&&d.token){token=d.token;shared=true;}}).catch(function(){});
}
// Тексты, вставленные раньше только на этом телефоне: недостающие отправляем всем, остальные убираем в запас.
function deliver(){
  var one={},n=0,left={},moved=false;
  if(!shared)return;
  all.forEach(function(s){
    if(typeof mine[s.id]!=='string')return;
    var base=typeof edits[s.id]==='string'?edits[s.id]:s.first;
    if(!base.trim()){one[s.id]=mine[s.id];n++;}else{left[s.id]=mine[s.id];moved=true;}
  });
  if(moved&&!mem('iceJoined')){mem('iceOld',JSON.stringify(left));mine=one;mem('iceMine',JSON.stringify(mine));lay(edits);draw();}
  mem('iceJoined','1');
  if(n)push(one).then(function(){Object.keys(one).forEach(function(id){keep(id,'');});lay(edits);draw();note('Твои тексты отправлены группе: '+n);},function(){});
}
function push(one,again){
  return remote().then(function(r){
    var d=r.data;
    Object.keys(one).forEach(function(id){d[id]=one[id];});
    return seal(d).then(function(text){
      return api('PUT',{message:'Update band page',branch:'main',sha:r.sha,content:btoa(text)});
    }).then(function(){lay(d);});
  }).catch(function(e){ // кто-то сохранил раньше: перечитываем и повторяем
    if((e.status===409||e.status===422)&&(again||0)<3)return push(one,(again||0)+1);
    throw e;
  });
}
function lay(d){
  edits=d;mem('iceEdits',JSON.stringify(d));
  all.forEach(function(s){
    s.body=typeof d[s.id]==='string'?d[s.id]:s.first;
    s.own=false;
    if(typeof mine[s.id]==='string'&&(token||!has(s))){s.body=mine[s.id];s.own=true;}
  });
}
function fresh(){
  var page=function(){return get('edits.ice','text').then(unpack);};
  return token?remote().then(function(r){return r.data;}).catch(page):page();
}
// Вернулся на страницу: подтянуть тексты, которые добавили за это время.
document.addEventListener('visibilitychange',function(){
  if(document.hidden||!all.length||!$('edit').hidden||!$('setup').hidden)return;
  var was=JSON.stringify(edits);
  fresh().then(function(d){if(JSON.stringify(d)===was||!$('edit').hidden)return;var y=$('text').scrollTop;lay(d);draw();if(cur){read(cur,at);$('text').scrollTop=y;}}).catch(function(){});
});
function shareLabel(){$('everyone').hidden=!token||shared;$('share').textContent=shared?'Правка включена: тексты сохраняются для всех':token?'Правка для всей группы включена':'Включить правку для всей группы';$('forget').hidden=!token||shared;$('share').hidden=!modern;}
$('share').onclick=function(){if(shared)return note('Открой песню, вставь или измени текст. Его увидит вся группа.');$('setupMsg').textContent='';$('setup').hidden=false;};
$('setupClose').onclick=function(){$('setup').hidden=true;};
$('forget').onclick=function(){token=null;try{localStorage.removeItem('iceToken');}catch(e){}shareLabel();$('setup').hidden=true;note('Отключено на этом телефоне');};
$('setupForm').onsubmit=function(e){
  e.preventDefault();var old=token,v=$('token').value,found=/(github_pat_|gh[a-z]_)[A-Za-z0-9_]+/.exec(v);if(!v)return;
  if(!found){$('setupMsg').textContent='Это не ключ GitHub: он начинается с github_pat_. Возможно, телефон подставил сохранённый пароль. Очисти поле и вставь ключ заново.';return;}
  v=found[0];
  token=v;shared=false;$('connect').disabled=true;$('setupMsg').textContent='Проверяю…';
  var n=Object.keys(mine).length;
  push(mine).then(function(){ // проверяем запись и сразу отправляем то, что лежало на телефоне
    mem('iceToken',v);$('token').value='';mine={};mem('iceMine','{}');lay(edits);shareLabel();draw();$('setup').hidden=true;
    note(n?'Готово. Тексты с телефона отправлены группе: '+n:'Готово. Теперь тексты сохраняются для всех.');
  },function(x){token=old;$('setupMsg').textContent='Не получилось. '+why(x);}).then(function(){$('connect').disabled=false;});
};
function step(d){var id=at>=0&&sets[active].set[at+d];if(id)read(id,at+d);}
function zoom(d){size=Math.max(18,Math.min(110,size+d));mem('iceSize',size);var t=$('text'),k=t.scrollTop/t.scrollHeight;t.style.fontSize=size+'px';t.scrollTop=k*t.scrollHeight;}
$('tabSet').onclick=function(){tab='set';shown=80;draw();};$('tabAll').onclick=function(){tab='all';shown=80;draw();};
$('miss').onclick=function(){miss=!miss;shown=80;draw();};
$('q').oninput=function(){shown=80;draw();};
$('clear').onclick=function(){$('q').value='';$('q').oninput();$('q').focus();};
// Подборки блоками. «1 · Название» показываем с крупным номером, остальные блоком пониже.
function tiles(){
  $('pick').textContent='';
  sets.forEach(function(p,i){
    var m=/^(\d+)\s*[·.)\-]\s*(.+)$/.exec(p.title),b=el('button',null,'tile'+(m?'':' small')+(i===active?' on':'')),n=el('span',null,'tname');
    if(m)b.appendChild(el('span',m[1],'tnum'));
    n.appendChild(el('b',m?m[2]:p.title));n.appendChild(el('small','Песен: '+p.set.length));b.appendChild(n);
    b.setAttribute('aria-pressed',i===active);
    b.onclick=function(){if(i!==active)$('q').value='';active=i;miss=false;mem('iceSet',p.title);shown=80;tiles();draw();};
    $('pick').appendChild(b);
  });
}
$('close').onclick=function(){$('read').hidden=true;document.body.style.overflow='';cur=null;};
$('prev').onclick=function(){step(-1);};$('next').onclick=function(){step(1);};
$('less').onclick=function(){zoom(-3);};$('more').onclick=function(){zoom(3);};
document.addEventListener('keydown',function(e){if(!cur||!$('edit').hidden)return;if(e.key==='Escape')$('close').onclick();else if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);});
var x=null,y;
$('text').addEventListener('touchstart',function(e){x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY;});
$('text').addEventListener('touchend',function(e){if(x===null)return;var dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;x=null;if(Math.abs(dx)>90&&Math.abs(dy)<40)step(dx<0?1:-1);});

function get(u,type){
  if(!modern)return new Promise(function(ok,no){
    var x=new XMLHttpRequest();x.open('GET',u+(u.indexOf('?')<0?'?':'&')+'n='+Date.now());
    if(type==='arrayBuffer')x.responseType='arraybuffer';
    x.onload=function(){if(x.status!==200)return no(Error('net'));try{ok(type==='arrayBuffer'?x.response:type==='json'?JSON.parse(x.responseText):x.responseText);}catch(e){no(e);}};
    x.onerror=function(){no(Error('net'));};x.send();
  });
  return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw Error('net');return r[type]();});}
function start(){
  var m=/^#([A-Za-z0-9_-]{6})\.([A-Za-z0-9_-]{43})$/.exec(location.hash),saved=mem('iceKey');
  if(!m&&saved)m=/^#(.{6})\.(.{43})$/.exec(saved);
  if(!m){say('Эта страница открывается только по полной ссылке от группы. Попроси её у Андрея.');return;}
  link=m;
  if(!window.Promise||!window.Uint8Array){say('Этот браузер слишком старый. Попроси у Андрея PDF.');return;}
  Promise.all([get('keys.json','json'),get('songs.ice','arrayBuffer')]).then(function(r){
    var box=r[0][m[1]];
    if(!box)throw Error('key');
    return open(bytes(m[2]),bytes(box)).then(function(k){master=k;return open(k,new Uint8Array(r[1]));},function(){throw Error('key');});
  }).then(function(raw){
    var b;try{b=JSON.parse(utf8(raw));}catch(e){throw Error('key');}
    all=b.songs;sets=b.sets;all.forEach(function(s){songs[s.id]=s;s.first=s.body;});
    mem('iceKey','#'+m[1]+'.'+m[2]);
    var want=mem('iceSet');
    sets.forEach(function(p,i){if(p.title===want)active=i;});
    tiles();
    return join().then(fresh).catch(function(){try{return JSON.parse(mem('iceEdits')||'{}');}catch(e){return {};}});
  }).then(function(d){
    lay(d);shareLabel();draw();deliver();
    if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
  }).catch(function(e){
    if(e.message==='key'){try{localStorage.removeItem('iceKey');}catch(x){}say('Ссылка больше не действует. Попроси новую у Андрея.');}
    else say('Не удалось загрузить тексты. Проверь интернет и обнови страницу.');
  });
}
window.addEventListener('hashchange',function(){location.reload();});
start();
})();
