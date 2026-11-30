// ─────────────────────────────────────────────────────────────
//  Настройки сайта «Ice Cream Menu»
// ─────────────────────────────────────────────────────────────
window.ICB_CONFIG = {
  // Адрес веб-приложения Google Apps Script, которое отправляет письмо менеджеру.
  // Как получить — см. README.md, раздел «Отправка на почту».
  // Пока поле пустое, кнопка «Отправить» открывает почтовую программу клиента (запасной вариант).
  ENDPOINT: "https://script.google.com/macros/s/AKfycbyOIImVxranRDdR3v6X-rdwZyI0PuMP3xVgG52qEfvp7kEUVlrCif5wtMH7ArKATl_1rA/exec",

  // Почта менеджера — используется только в запасном варианте (mailto), если ENDPOINT пустой.
  MANAGER_EMAIL: "icecreamband@yandex.ru",

  // Сайт группы (показывается в подвале и в письме).
  SITE: "icecreamband.kz",

  // Цветовая тема по умолчанию: "summer", "berry" или "citrus".
  // Можно менять и ссылкой: ...?theme=berry
  THEME: "summer"
};
