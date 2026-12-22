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
var $=function(i){return document.getElementById(i);},songs={},all=[],sets=[],active=0,tab='set',at=-1,cur=null,shown=80,size=30,miss=false,mine={};
function mem(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;}
size=Number(mem('iceSize'))||30;
function say(t){$('startText').textContent=t;}
function el(tag,text,cls){var e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
function bytes(s){s=atob(s.replace(/-/g,'+').replace(/_/g,'/'));var a=new Uint8Array(s.length);for(var i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a;}
function open(key,box){ // box: 12 байт вектора, затем шифртекст AES-GCM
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
  $('start').hidden=true;$('home').hidden=false;$('pick').hidden=tab!=='set';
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
  if(s.own&&has(s))t.appendChild(paste(s,'Изменить мой текст','soft'));
  t.scrollTop=0;$('nav').hidden=i<0;
  if(i>=0){var n=songs[sets[active].set[i+1]];$('prev').disabled=i===0;$('next').disabled=!n;$('next').textContent=n?'Дальше: '+n.title:'Конец сета';}
  if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(function(){});
}
var target=null;
function paste(s,label,cls){var b=el('button',label,cls+' wide');b.style.fontSize='18px';b.onclick=function(){target=s;$('eName').textContent=s.title;$('eBody').value=s.body;$('edit').hidden=false;$('eBody').focus();};return b;}
$('cancel').onclick=function(){if($('eBody').value!==target.body&&!confirm('Закрыть без сохранения?'))return;$('edit').hidden=true;};
$('save').onclick=function(){
  var v=$('eBody').value.replace(/\r\n?/g,'\n'),old=mine[target.id];
  if(v.trim())mine[target.id]=v;else delete mine[target.id];
  try{localStorage.setItem('iceMine',JSON.stringify(mine));}catch(e){if(old===undefined)delete mine[target.id];else mine[target.id]=old;alert('Телефон не дал сохранить текст. Выключи частный режим браузера и попробуй ещё раз.');return;}
  target.body=v;target.own=true;$('edit').hidden=true;read(target.id,at);draw();
};
function step(d){var id=at>=0&&sets[active].set[at+d];if(id)read(id,at+d);}
function zoom(d){size=Math.max(18,Math.min(64,size+d));mem('iceSize',size);var t=$('text'),k=t.scrollTop/t.scrollHeight;t.style.fontSize=size+'px';t.scrollTop=k*t.scrollHeight;}
$('tabSet').onclick=function(){tab='set';shown=80;draw();};$('tabAll').onclick=function(){tab='all';shown=80;draw();};
$('miss').onclick=function(){miss=!miss;shown=80;draw();};
$('q').oninput=function(){shown=80;draw();};
$('sets').onchange=function(){active=Number($('sets').value);mem('iceSet',sets[active].title);shown=80;draw();};
$('close').onclick=function(){$('read').hidden=true;document.body.style.overflow='';cur=null;};
$('prev').onclick=function(){step(-1);};$('next').onclick=function(){step(1);};
$('less').onclick=function(){zoom(-3);};$('more').onclick=function(){zoom(3);};
document.addEventListener('keydown',function(e){if(!cur||!$('edit').hidden)return;if(e.key==='Escape')$('close').onclick();else if(e.key==='ArrowRight')step(1);else if(e.key==='ArrowLeft')step(-1);});
var x=null,y;
$('text').addEventListener('touchstart',function(e){x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY;});
$('text').addEventListener('touchend',function(e){if(x===null)return;var dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;x=null;if(Math.abs(dx)>90&&Math.abs(dy)<40)step(dx<0?1:-1);});

function get(u,type){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw Error('net');return r[type]();});}
function start(){
  var m=/^#([A-Za-z0-9_-]{6})\.([A-Za-z0-9_-]{43})$/.exec(location.hash),saved=mem('iceKey');
  if(!m&&saved)m=/^#(.{6})\.(.{43})$/.exec(saved);
  if(!m){say('Эта страница открывается только по полной ссылке от группы. Попроси её у Андрея.');return;}
  if(!window.crypto||!crypto.subtle||!window.fetch){say('Этот браузер слишком старый. Попроси у Андрея PDF.');return;}
  Promise.all([get('keys.json','json'),get('songs.ice','arrayBuffer')]).then(function(r){
    var box=r[0][m[1]];
    if(!box)throw Error('key');
    return open(bytes(m[2]),bytes(box)).then(function(k){return open(k,new Uint8Array(r[1]));},function(){throw Error('key');});
  }).then(function(raw){
    var b=JSON.parse(new TextDecoder().decode(raw));
    all=b.songs;sets=b.sets;all.forEach(function(s){songs[s.id]=s;if(!has(s)&&mine[s.id]){s.body=mine[s.id];s.own=true;}});
    mem('iceKey','#'+m[1]+'.'+m[2]);
    var want=mem('iceSet');
    sets.forEach(function(p,i){if(p.title===want)active=i;var o=el('option',p.title+' · '+p.set.length);o.value=i;$('sets').appendChild(o);});
    $('sets').value=active;draw();
    if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
  }).catch(function(e){
    if(e.message==='key'){try{localStorage.removeItem('iceKey');}catch(x){}say('Ссылка больше не действует. Попроси новую у Андрея.');}
    else say('Не удалось загрузить тексты. Проверь интернет и обнови страницу.');
  });
}
window.addEventListener('hashchange',function(){location.reload();});
start();
})();
