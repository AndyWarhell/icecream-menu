/**
 * Ice Cream Menu — отправка выбора песен менеджеру на почту.
 * Google Apps Script → Развернуть → Веб-приложение (доступ: «Все»).
 * Подробная инструкция — в README.md репозитория.
 */

// ▼▼▼ НАСТРОЙКИ ▼▼▼
var MANAGER_EMAIL = 'icecreamband@yandex.kz';   // ← почта менеджера (можно несколько через запятую)
var BAND = 'Ice Cream Band';
var SITE = 'icecreamband.kz';
// ▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲▲

var C = { cream: '#FFF8E6', pink: '#F48FC0', pinkD: '#E2589A', yellow: '#FFDA3D', green: '#1E9A4F', ink: '#16301F', rule: '#A9C9B3', hl: '#FFF0A6' };

function doPost(e) {
  try {
    var p = JSON.parse(e.postData.contents);
    if (!p || !p.client || p.client.website) return json({ ok: false });        // спам-ловушка
    var c = p.client;
    var name = clip(c.name, 80), phone = clip(c.phone, 40);
    if (!name || !phone) return json({ ok: false, error: 'no contact' });

    var subject = '🎤 Выбор песен — ' + name + (c.date ? ' — ' + fmtDate(c.date) : '') + (c.event ? ' (' + clip(c.event, 60) + ')' : '');
    var opts = { to: MANAGER_EMAIL, subject: subject, htmlBody: buildHtml(p), body: buildText(p), name: BAND + ' · Меню песен' };
    if (isEmail(c.email)) opts.replyTo = c.email;
    MailApp.sendEmail(opts);

    // копия клиенту (если указал e-mail)
    if (isEmail(c.email)) {
      MailApp.sendEmail({ to: c.email, subject: 'Ваш выбор песен — ' + BAND, htmlBody: buildHtml(p, true), body: buildText(p), name: BAND, replyTo: MANAGER_EMAIL.split(',')[0] });
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function doGet() { return ContentService.createTextOutput('Ice Cream Menu: OK'); }

// ── письмо в стиле меню ──
function buildHtml(p, forClient) {
  var c = p.client, t = p.totals || {};
  var rows = function (groups, no) {
    if (!groups || !groups.length) return '<tr><td style="padding:6px 0;color:#7a8a80;font-size:14px">' + (no ? 'Нет песен, которые нужно исключить.' : 'Ничего не отмечено.') + '</td></tr>';
    var h = '';
    groups.forEach(function (g) {
      h += '<tr><td style="padding:14px 0 4px;font:800 11px Arial,sans-serif;letter-spacing:2px;text-transform:uppercase;color:' + C.ink + ';opacity:.6">' + esc(g.icon || '') + ' ' + esc(g.section) + '</td></tr>';
      (g.items || []).forEach(function (i) {
        var deco = no ? 'text-decoration:line-through;' : '';
        h += '<tr><td style="padding:5px 8px;border-bottom:1px dashed #e4e4e4;' + (no ? '' : 'background:' + C.hl + ';') + '">' +
          '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' +
          '<td style="font:700 15px Arial,sans-serif;color:' + C.green + ';' + deco + 'white-space:nowrap;padding-right:8px" valign="top">' + esc(i.a || '') + '</td>' +
          '<td style="font:600 15px Arial,sans-serif;color:' + C.pinkD + ';text-align:right;' + deco + '" valign="top">' + esc(i.t) + '</td>' +
          '</tr></table></td></tr>';
      });
    });
    return h;
  };
  var info = [['Имя', c.name], ['Телефон', c.phone], ['Мероприятие', c.event], ['Дата', c.date ? fmtDate(c.date) : ''], ['E-mail', c.email], ['Ссылка', p.link]]
    .filter(function (r) { return r[1]; })
    .map(function (r) { return '<tr><td style="padding:4px 12px 4px 0;font:700 13px Arial,sans-serif;color:' + C.ink + ';opacity:.6;white-space:nowrap">' + r[0] + '</td><td style="padding:4px 0;font:700 15px Arial,sans-serif;color:' + C.ink + '">' + esc(clip(r[1], 200)) + '</td></tr>'; }).join('');

  var badge = function (txt, bg, fg) { return '<span style="display:inline-block;background:' + bg + ';color:' + (fg || '#fff') + ';border:2px solid ' + C.ink + ';border-radius:99px;padding:3px 12px;font:800 13px Arial,sans-serif">' + txt + '</span>'; };

  return '' +
  '<div style="background:' + C.pink + ';padding:24px 0;background-image:repeating-linear-gradient(45deg,' + C.pink + ' 0 10px,' + C.yellow + ' 10px 20px)">' +
  '<table role="presentation" align="center" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:' + C.cream + ';border:2px solid ' + C.ink + ';border-radius:16px;overflow:hidden">' +
  // шапка
  '<tr><td style="background:' + C.green + ';padding:22px 26px;border-bottom:2px solid ' + C.ink + '">' +
    '<div style="font:800 12px Arial,sans-serif;letter-spacing:3px;color:' + C.yellow + ';text-transform:uppercase">' + BAND + ' · Live</div>' +
    '<div style="font:900 44px \'Arial Black\',Impact,sans-serif;line-height:1;color:' + C.pink + ';margin-top:8px;text-shadow:3px 3px 0 ' + C.ink + '">МЕНЮ <span style="font:italic 700 34px Georgia,serif;color:' + C.yellow + '">песен</span></div>' +
    '<div style="font:600 15px Arial,sans-serif;color:#E3F7E8;margin-top:8px">' + (forClient ? 'Спасибо! Вот ваш выбор — менеджер свяжется с вами.' : 'Новый выбор песен от клиента') + '</div>' +
  '</td></tr>' +
  // контакты
  '<tr><td style="padding:20px 26px 6px"><table role="presentation" cellpadding="0" cellspacing="0">' + info + '</table>' +
    (c.comment ? '<div style="margin-top:12px;background:#fff;border:2px solid ' + C.ink + ';border-radius:10px;padding:10px 14px;font:500 15px Arial,sans-serif;color:' + C.ink + '"><b>Комментарий:</b> ' + esc(clip(c.comment, 2000)).replace(/\n/g, '<br>') + '</div>' : '') +
    '<div style="margin-top:14px">' + badge('✓ Хотим: ' + (t.yes || 0), C.green) + ' &nbsp;' + badge('✕ Не играть: ' + (t.no || 0), C.pinkD) + '</div>' +
  '</td></tr>' +
  // хотим
  '<tr><td style="padding:18px 26px 4px"><div style="font:900 20px Arial,sans-serif;color:' + C.green + ';text-transform:uppercase;border-bottom:2px dashed ' + C.rule + ';padding-bottom:6px">✓ Хотим услышать</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + rows(p.yes, false) + '</table></td></tr>' +
  // не играть
  '<tr><td style="padding:22px 26px 10px"><div style="font:900 20px Arial,sans-serif;color:' + C.pinkD + ';text-transform:uppercase;border-bottom:2px dashed ' + C.rule + ';padding-bottom:6px">✕ Не играть</div>' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + rows(p.no, true) + '</table></td></tr>' +
  '<tr><td style="padding:14px 26px 22px;font:500 13px Arial,sans-serif;color:' + C.ink + ';opacity:.7">Остальные песни из меню (' + ((t.all || 0) - (t.yes || 0) - (t.no || 0)) + ') — на усмотрение группы.</td></tr>' +
  // подвал
  '<tr><td style="background:' + C.green + ';border-top:2px solid ' + C.ink + ';padding:14px 26px;font:700 13px Arial,sans-serif;color:#fff">' + BAND + ' · <span style="color:' + C.yellow + '">' + SITE + '</span></td></tr>' +
  '</table></div>';
}

function buildText(p) {
  var c = p.client, L = [BAND + ' — выбор песен', '', 'Имя: ' + c.name, 'Телефон: ' + c.phone];
  if (c.event) L.push('Мероприятие: ' + c.event);
  if (c.date) L.push('Дата: ' + fmtDate(c.date));
  if (c.email) L.push('E-mail: ' + c.email);
  if (c.comment) L.push('Комментарий: ' + c.comment);
  L.push('', '✓ ХОТИМ УСЛЫШАТЬ');
  (p.yes || []).forEach(function (g) { L.push('— ' + g.section); g.items.forEach(function (i) { L.push('   ' + (i.a ? i.a + ' — ' : '') + i.t); }); });
  L.push('', '✕ НЕ ИГРАТЬ');
  (p.no || []).forEach(function (g) { L.push('— ' + g.section); g.items.forEach(function (i) { L.push('   ' + (i.a ? i.a + ' — ' : '') + i.t); }); });
  return L.join('\n');
}

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; }); }
function clip(s, n) { return String(s == null ? '' : s).trim().slice(0, n); }
function isEmail(s) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '')); }
function fmtDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : s; }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

// Для проверки из редактора: Выполнить → testSend (придёт тестовое письмо менеджеру)
function testSend() {
  doPost({ postData: { contents: JSON.stringify({
    client: { name: 'Тест', phone: '+7 700 000 00 00', event: 'Новый год, Дубай', date: '2026-12-31', comment: 'Первый танец — Perfect' },
    yes: [{ section: 'Современные хиты', icon: '★', items: [{ a: 'Bruno Mars', t: 'Uptown Funk' }, { a: 'Dua Lipa', t: 'Levitating' }] }],
    no: [{ section: 'Рок', icon: '⚡', items: [{ a: 'Linkin Park', t: 'Numb' }] }],
    totals: { yes: 2, no: 1, all: 738 }, link: 'test'
  }) } });
}
