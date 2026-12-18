(function () {
  'use strict';
  var CFG = window.ICB_CONFIG || {};
  var SONGS = window.SONGS || [];
  var KEY = 'icb-menu-v1';
  var params = new URLSearchParams(location.search);
  // короткая ссылка: …/svadba-anny  (404.html перенаправляет сюда с ?go=svadba-anny)
  var BASE = location.pathname.indexOf('/icecream-menu/') === 0 ? '/icecream-menu/' : '/';
  var GO = (params.get('go') || '').trim().slice(0, 80);
  var EVENT = (params.get('event') || (GO ? (function (s) { s = decodeURIComponent(s).replace(/[-_]+/g, ' ').trim(); return s.charAt(0).toUpperCase() + s.slice(1); })(GO) : '')).trim().slice(0, 80);
  if (GO) {
    params.delete('go');
    var rest = params.toString();
    history.replaceState(null, '', BASE + encodeURI(GO) + (rest ? '?' + rest : '') + location.hash);
  }

  // ── тема ──
  var theme = params.get('theme') || CFG.THEME || 'summer';
  if (theme !== 'summer') document.documentElement.setAttribute('data-theme', theme);

  // ── состояние (сохраняется в браузере) ──
  var state = { yes: {}, no: {}, form: {} };
  var storageKey = KEY + (EVENT ? ':' + EVENT : '');
  try {
    var saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (saved && saved.yes) state = { yes: saved.yes || {}, no: saved.no || {}, form: saved.form || {} };
  } catch (e) { /* хранилище недоступно — работаем без сохранения */ }
  function save() { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch (e) {} }

  var byId = {}, secOf = {};
  SONGS.forEach(function (s) { s.items.forEach(function (it) { byId[it.id] = it; secOf[it.id] = s; }); });
  // убираем из сохранённого то, чего больше нет в репертуаре
  ['yes', 'no'].forEach(function (k) { Object.keys(state[k]).forEach(function (id) { if (!byId[id]) delete state[k][id]; }); });

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function plural(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c); }

  // ── звёздочки ──
  function star(n, ro, ri, fill, ry, stroke, sw) {
    var p = [];
    for (var i = 0; i < 2 * n; i++) { var r = i % 2 ? ri : ro, a = Math.PI * i / n - Math.PI / 2; p.push((r * Math.cos(a)).toFixed(2) + ',' + (r * Math.sin(a) * (ry || 1)).toFixed(2)); }
    return '<polygon points="' + p.join(' ') + '" style="fill:' + fill + ';stroke:' + (stroke || 'var(--ink)') + ';stroke-width:' + (sw || 2.6) + ';stroke-linejoin:round"/>';
  }
  function scallop(n, R, amp, fill, stroke, sw) { var p = []; for (var k = 0; k <= 720; k++) { var a = 2 * Math.PI * k / 720, r = R * (1 + amp * Math.cos(n * a)); p.push((r * Math.cos(a)).toFixed(2) + ',' + (r * Math.sin(a)).toFixed(2)); } return '<polygon points="' + p.join(' ') + '" style="fill:' + fill + ';stroke:' + stroke + ';stroke-width:' + sw + ';stroke-linejoin:round"/>'; }
  document.querySelectorAll('svg.star18').forEach(function (s) { s.innerHTML = scallop(14, 44, .09, 'var(--c1)', 'var(--ink)', 2.8) + scallop(14, 37, .09, 'none', '#fff', 1.4); });
  document.querySelectorAll('svg.softburst').forEach(function (s) {
    var p = [], N = 22;
    for (var k = 0; k <= N * 30; k++) { var a = 2 * Math.PI * k / (N * 30), r = 50 * (1 + .14 * Math.pow(Math.cos(N * a), 3)); p.push((r * Math.cos(a)).toFixed(2) + ',' + (r * Math.sin(a) * .72).toFixed(2)); }
    s.innerHTML = '<polygon points="' + p.join(' ') + '" style="fill:var(--soft);stroke:var(--ink);stroke-width:3;stroke-linejoin:round"/>';
  });

  // ── шапка ──
  var total = SONGS.reduce(function (n, s) { return n + s.items.length; }, 0);
  $('#totalCount').textContent = total;
  if (EVENT) { var ep = $('#eventPill'); ep.textContent = EVENT; ep.hidden = false; }
  var site = CFG.SITE || 'icecreamband.kz';
  document.querySelectorAll('.foot .site').forEach(function (e) { e.textContent = site; });

  // ── отрисовка меню ──
  var cats = $('#cats'), wrap = $('#sections');
  var html = '', chtml = '';
  SONGS.forEach(function (s) {
    chtml += '<a class="cat" href="#sec-' + s.id + '"><i>' + s.icon + '</i>' + esc(s.name.split(' · ')[0]) + '</a>';
    html += '<section class="sec" id="sec-' + s.id + '"><div class="sh"><span class="ic">' + s.icon + '</span><div class="st"><h2>' + esc(s.name) + '</h2><p>' + esc(s.sub) +
      '</p></div><span class="cnt" data-cnt="' + s.id + '"></span></div><div class="list">';
    s.items.forEach(function (it) {
      html += '<div class="row' + (it.a ? '' : ' noa') + '" data-id="' + esc(it.id) + '"><span class="bx">' +
        '<button class="tg y" aria-label="Хочу услышать: ' + esc(it.a + ' — ' + it.t) + '">✓</button>' +
        '<button class="tg n" aria-label="Не играть: ' + esc(it.a + ' — ' + it.t) + '">✕</button></span>' +
        '<span class="txt">' + (it.a ? '<span class="a">' + esc(it.a) + '</span><i></i><span class="t">' + esc(it.t) + '</span>' : '<span class="t">' + esc(it.t) + '</span><i></i>') + '</span></div>';
    });
    html += '</div></section>';
  });
  wrap.innerHTML = html; cats.innerHTML = chtml;

  // переход к разделу по чипу: плавная прокрутка с учётом липкой панели, без смены адреса
  cats.addEventListener('click', function (e) {
    var a = e.target.closest('a.cat'); if (!a) return;
    e.preventDefault();
    var sec = document.getElementById(a.getAttribute('href').slice(1));
    if (!sec) return;
    if (sec.hidden) {            // раздел скрыт поиском/фильтром — сбрасываем их
      q = ''; $('#q').value = ''; filter = 'all';
      document.querySelectorAll('.fchip').forEach(function (x) { x.classList.toggle('on', x.dataset.f === 'all'); });
      applyFilter();
    }
    var bar = document.getElementById('toolbar');
    var y = sec.getBoundingClientRect().top + window.pageYOffset - bar.offsetHeight - 12;
    window.scrollTo({ top: y, behavior: 'smooth' });
    cats.querySelectorAll('a.cat').forEach(function (x) { x.classList.toggle('on', x === a); });
  });

  var rows = {};
  wrap.querySelectorAll('.row').forEach(function (r) {
    rows[r.dataset.id] = r;
    var it = byId[r.dataset.id];
    r._a = it.a; r._t = it.t; r._hay = (it.a + ' ' + it.t).toLowerCase().replace(/ё/g, 'е');
  });

  function paintRow(id) {
    var r = rows[id]; if (!r) return;
    r.classList.toggle('yes', !!state.yes[id]);
    r.classList.toggle('no', !!state.no[id]);
  }
  function counts() {
    var y = Object.keys(state.yes).length, n = Object.keys(state.no).length;
    $('#cYes').textContent = y; $('#cNo').textContent = n;
    SONGS.forEach(function (s) {
      var sy = 0, sn = 0;
      s.items.forEach(function (it) { if (state.yes[it.id]) sy++; if (state.no[it.id]) sn++; });
      var el = document.querySelector('[data-cnt="' + s.id + '"]');
      el.innerHTML = s.items.length + ' ' + plural(s.items.length, 'песня', 'песни', 'песен') + (sy ? ' · <span class="y">✓' + sy + '</span>' : '') + (sn ? ' · ✕' + sn : '');
    });
  }
  Object.keys(rows).forEach(paintRow); counts();

  function setMark(id, kind) {
    var other = kind === 'yes' ? 'no' : 'yes';
    if (state[kind][id]) delete state[kind][id];
    else { state[kind][id] = 1; delete state[other][id]; }
    paintRow(id); counts(); save();
    var b = $(kind === 'yes' ? '#cYes' : '#cNo'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    if (filter !== 'all') applyFilter();
  }
  wrap.addEventListener('click', function (e) {
    var r = e.target.closest('.row'); if (!r) return;
    var id = r.dataset.id;
    if (e.target.closest('.tg.y')) setMark(id, 'yes');
    else if (e.target.closest('.tg.n')) setMark(id, 'no');
    else if (e.target.closest('.txt')) setMark(id, state.no[id] ? 'no' : 'yes');
  });

  // ── поиск и фильтры ──
  var filter = 'all', q = '';
  function hl(text, needle) {
    if (!needle) return esc(text);
    var low = text.toLowerCase().replace(/ё/g, 'е'), i = low.indexOf(needle);
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + needle.length)) + '</mark>' + esc(text.slice(i + needle.length));
  }
  function applyFilter() {
    var any = false;
    SONGS.forEach(function (s) {
      var vis = 0;
      s.items.forEach(function (it) {
        var r = rows[it.id];
        var ok = (!q || r._hay.indexOf(q) >= 0) && (filter === 'all' || (filter === 'yes' && state.yes[it.id]) || (filter === 'no' && state.no[it.id]));
        r.hidden = !ok; if (ok) vis++;
        var a = r.querySelector('.a'), t = r.querySelector('.t');
        if (a) a.innerHTML = hl(r._a, q); t.innerHTML = hl(r._t, q);
      });
      document.getElementById('sec-' + s.id).hidden = !vis; if (vis) any = true;
    });
    $('#empty').hidden = any;
    $('#empty').textContent = filter === 'all' ? 'Ничего не нашлось. Попробуйте другой запрос.' : (filter === 'yes' ? 'Вы пока не отметили ни одной песни.' : 'Пока нет песен с пометкой «Не играть».');
  }
  var qt;
  $('#q').addEventListener('input', function (e) {
    clearTimeout(qt);
    qt = setTimeout(function () { q = e.target.value.trim().toLowerCase().replace(/ё/g, 'е'); applyFilter(); }, 120);
  });
  document.querySelectorAll('.fchip').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.fchip').forEach(function (x) { x.classList.toggle('on', x === b); });
      filter = b.dataset.f; applyFilter();
      document.getElementById('toolbar').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // ── экраны ──
  function show(view) {
    $('#menuView').hidden = view !== 'menu';
    $('#orderView').hidden = view !== 'order';
    $('#doneView').hidden = view !== 'done';
    document.body.classList.toggle('order-open', view !== 'menu');
    window.scrollTo(0, 0);
  }
  function groupList(kind) {
    var out = '', n = 0;
    SONGS.forEach(function (s) {
      var items = s.items.filter(function (it) { return state[kind][it.id]; });
      if (!items.length) return;
      n += items.length;
      out += '<div class="rc-grp"><h4>' + s.icon + ' ' + esc(s.name) + '</h4><div class="rc-items">' + items.map(function (it) {
        return '<div class="ri">' + (it.a ? '<span class="a">' + esc(it.a) + '</span><i></i>' : '') + '<span class="t">' + esc(it.t) + '</span>' + (it.a ? '' : '<i></i>') +
          '<button class="x" data-k="' + kind + '" data-id="' + esc(it.id) + '" aria-label="Убрать">✕</button></div>';
      }).join('') + '</div></div>';
    });
    return { html: out, n: n };
  }
  function renderOrder() {
    var y = groupList('yes'), n = groupList('no');
    $('#listYes').innerHTML = y.n ? y.html : '<p class="rc-empty">Пока ничего не выбрано — вернитесь к меню и отметьте ✓ песни, которые хотите услышать.</p>';
    $('#listNo').innerHTML = n.n ? n.html : '<p class="rc-empty">Нет песен, которые нужно исключить.</p>';
    $('#sumYes').textContent = y.n; $('#sumNo').textContent = n.n;
    $('#rcEvent').textContent = EVENT || '';
  }
  $('#orderView').addEventListener('click', function (e) {
    var x = e.target.closest('.x'); if (!x) return;
    delete state[x.dataset.k][x.dataset.id]; paintRow(x.dataset.id); counts(); save(); renderOrder();
  });
  $('#toOrder').addEventListener('click', function () { renderOrder(); show('order'); history.pushState({ v: 'order' }, '', '#order'); });
  $('#back').addEventListener('click', function () { history.back(); });
  window.addEventListener('popstate', function () {
    var wantOrder = location.hash === '#order';
    var inOrder = !$('#orderView').hidden;
    if (wantOrder === inOrder) return;          // смена якоря внутри меню — экран не трогаем
    show(wantOrder ? 'order' : 'menu'); if (wantOrder) renderOrder();
  });
  if (location.hash === '#order') { renderOrder(); show('order'); }

  // ── форма: автосохранение ──
  var form = $('#sendForm');
  Object.keys(state.form).forEach(function (k) { if (form.elements[k]) form.elements[k].value = state.form[k]; });
  if (EVENT && !state.form.event) form.elements.event.value = EVENT;
  form.addEventListener('input', function (e) {
    if (!e.target.name || e.target.name === 'website') return;
    state.form[e.target.name] = e.target.value; e.target.classList.remove('bad'); save();
  });

  function payload() {
    var f = {};
    ['name', 'phone', 'event', 'date', 'email', 'comment', 'website'].forEach(function (k) { f[k] = (form.elements[k].value || '').trim(); });
    function pack(kind) {
      return SONGS.map(function (s) {
        return { section: s.name, icon: s.icon, items: s.items.filter(function (it) { return state[kind][it.id]; }).map(function (it) { return { a: it.a, t: it.t }; }) };
      }).filter(function (g) { return g.items.length; });
    }
    return { client: f, link: EVENT, yes: pack('yes'), no: pack('no'), totals: { yes: Object.keys(state.yes).length, no: Object.keys(state.no).length, all: total }, sentAt: new Date().toISOString(), page: location.href.split('#')[0] };
  }
  function plainText(p) {
    var L = ['Ice Cream Band — выбор песен', ''];
    L.push('Имя: ' + p.client.name, 'Телефон: ' + p.client.phone);
    if (p.client.event) L.push('Мероприятие: ' + p.client.event);
    if (p.client.date) L.push('Дата: ' + p.client.date);
    if (p.client.email) L.push('E-mail: ' + p.client.email);
    if (p.client.comment) L.push('Комментарий: ' + p.client.comment);
    L.push('', '✓ ХОТИМ УСЛЫШАТЬ (' + p.totals.yes + ')');
    p.yes.forEach(function (g) { L.push('— ' + g.section); g.items.forEach(function (i) { L.push('  ' + (i.a ? i.a + ' — ' : '') + i.t); }); });
    L.push('', '✕ НЕ ИГРАТЬ (' + p.totals.no + ')');
    p.no.forEach(function (g) { L.push('— ' + g.section); g.items.forEach(function (i) { L.push('  ' + (i.a ? i.a + ' — ' : '') + i.t); }); });
    return L.join('\n');
  }
  function toast(msg) { var t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2600); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#formErr'); err.hidden = true;
    var bad = [];
    ['name', 'phone'].forEach(function (k) { if (!form.elements[k].value.trim()) { form.elements[k].classList.add('bad'); bad.push(k); } });
    if (bad.length) { err.textContent = 'Пожалуйста, укажите имя и телефон — менеджер свяжется с вами.'; err.hidden = false; form.elements[bad[0]].focus(); return; }
    var p = payload();
    if (!p.totals.yes && !p.totals.no && !p.client.comment) { err.textContent = 'Отметьте хотя бы одну песню или напишите комментарий.'; err.hidden = false; return; }
    if (p.client.website) return; // защита от спам-ботов

    var btn = $('#sendBtn'); btn.disabled = true; btn.textContent = 'Отправляем…';
    function done(viaMail) {
      btn.disabled = false; btn.textContent = 'Отправить менеджеру';
      state.sentAt = p.sentAt; save();
      $('#doneText').textContent = viaMail
        ? 'Мы открыли письмо в вашей почтовой программе — нажмите в нём «Отправить». Список также скопирован в буфер обмена.'
        : 'Ваш выбор отправлен менеджеру. Мы свяжемся с вами, чтобы обсудить программу.';
      show('done');
    }
    if (CFG.ENDPOINT) {
      fetch(CFG.ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p) })
        .then(function () { done(false); })
        .catch(function () {
          btn.disabled = false; btn.textContent = 'Отправить менеджеру';
          err.textContent = 'Не получилось отправить — проверьте интернет и попробуйте ещё раз. Ваш выбор сохранён.'; err.hidden = false;
        });
    } else {
      var text = plainText(p);
      try { navigator.clipboard && navigator.clipboard.writeText(text); } catch (x) {}
      var subj = 'Выбор песен — ' + p.client.name + (p.client.date ? ' — ' + p.client.date : '');
      location.href = 'mailto:' + encodeURIComponent(CFG.MANAGER_EMAIL || '') + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(text.slice(0, 1800) + (text.length > 1800 ? '\n…(полный список в буфере обмена — вставьте его сюда)' : ''));
      done(true);
    }
  });

  $('#doneBack').addEventListener('click', function () { show('menu'); history.replaceState(null, '', location.pathname + location.search); });
  $('#doneReset').addEventListener('click', function () {
    if (!confirmReset()) return;
    state = { yes: {}, no: {}, form: {} }; save(); form.reset();
    Object.keys(rows).forEach(paintRow); counts(); applyFilter(); show('menu');
    history.replaceState(null, '', location.pathname + location.search);
    toast('Выбор очищен');
  });
  function confirmReset() { return window.confirm ? window.confirm('Очистить все отметки и начать заново?') : true; }
})();
