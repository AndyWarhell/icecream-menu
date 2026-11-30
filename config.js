// ─────────────────────────────────────────────────────────────
//  Настройки сайта «Ice Cream Menu»
// ─────────────────────────────────────────────────────────────
window.ICB_CONFIG = {
  // Адрес веб-приложения Google Apps Script, которое отправляет письмо менеджеру.
  // Как получить — см. README.md, раздел «Отправка на почту».
  // Пока поле пустое, кнопка «Отправить» открывает почтовую программу клиента (запасной вариант).
  ENDPOINT: "https://script.google.com/macros/s/AKfycbxXHWP32joktn7PDL4PvlrYaszCuvODHS7y4iYRm375vY935eLLXWyxFrp9Nbbz67zBEg/exec",

  // Почта менеджера — используется только в запасном варианте (mailto), если ENDPOINT пустой.
  MANAGER_EMAIL: "icecreamband@yandex.kz",

  // Сайт группы (показывается в подвале и в письме).
  SITE: "icecreamband.kz",

  // Цветовая тема по умолчанию: "summer", "berry" или "citrus".
  // Можно менять и ссылкой: ...?theme=berry
  THEME: "summer"
};
