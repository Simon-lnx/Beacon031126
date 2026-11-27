/* =========================================================
   icons.js: спрайт иконок Beacon.

   Почему JS, а не обычный .svg-файл: если открыть index.html двойным кликом,
   браузер не даёт подгрузить внешний .svg-файл с иконками. Скрипт кладёт
   спрайт прямо в страницу, поэтому иконки видны и без сервера.

   Правила, чтобы все иконки выглядели одинаково:
   - Размер 24x24, только контур, без фона и без кружков.
   - Цветов и толщины линии здесь нет. Их задаёт CSS (components.css):
     цвет через color, толщина через --icon-stroke в tokens.css.
   - Использование в HTML:
       <svg class="icon" aria-hidden="true"><use href="#gold"/></svg>
   - Чтобы заменить иконку, поменяй содержимое <symbol> с тем же id.
   ========================================================= */
(function () {
  var sprite = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" ' +
    'style="position:absolute" aria-hidden="true" focusable="false">' +
    `
  <!-- ===== Интерфейс ===== -->
  <symbol id="beacon" viewBox="0 0 24 24">
    <path d="M8 21l1.6-11h4.8L16 21"/>
    <path d="M6.5 21h11"/>
    <path d="M9 15.5h6"/>
    <path d="M9.6 10V7.6a2.4 2.4 0 0 1 4.8 0V10"/>
    <path d="M4.2 5.2l2.4 1.2"/>
    <path d="M19.8 5.2l-2.4 1.2"/>
    <path d="M3.5 9.2h2.6"/>
    <path d="M20.5 9.2h-2.6"/>
  </symbol>

  <symbol id="sun" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
  </symbol>

  <symbol id="moon" viewBox="0 0 24 24">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>
  </symbol>

  <symbol id="menu" viewBox="0 0 24 24">
    <path d="M4 7h16M4 12h16M4 17h16"/>
  </symbol>

  <symbol id="close" viewBox="0 0 24 24">
    <path d="M6 6l12 12M18 6L6 18"/>
  </symbol>

  <symbol id="chevron-down" viewBox="0 0 24 24">
    <path d="M6 9l6 6 6-6"/>
  </symbol>

  <!-- ===== Слои карты ===== -->
  <symbol id="gem" viewBox="0 0 24 24">
    <path d="M6 3h12l4 6-10 12L2 9z"/>
    <path d="M2 9h20"/>
    <path d="M10.5 3L8 9l4 12 4-12-2.5-6"/>
  </symbol>

  <symbol id="borders" viewBox="0 0 24 24">
    <path d="M3 6.5L9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z"/>
    <path d="M9 4v13.5M15 6.5V20"/>
  </symbol>

  <symbol id="districts" viewBox="0 0 24 24">
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/>
    <rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/>
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/>
    <rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>
  </symbol>

  <!-- ===== Полезные ископаемые ===== -->
  <symbol id="gold" viewBox="0 0 24 24">
    <path d="M4.5 19l2.2-7.5h10.6L19.5 19z"/>
    <path d="M8 15.3h8"/>
    <path d="M12 3.5v3M7 5l1.6 2.2M17 5l-1.6 2.2"/>
  </symbol>

  <symbol id="metal" viewBox="0 0 24 24">
    <path d="M5 5h14M5 19h14M12 5v14"/>
  </symbol>

  <symbol id="coal" viewBox="0 0 24 24">
    <path d="M5 11l3-5.5L13 4l5 2.5 1.5 5-2.5 6-6 2-5.5-3z"/>
    <path d="M8 5.5l2.5 5L18 6.5"/>
    <path d="M10.5 10.5l.5 9"/>
  </symbol>

  <symbol id="lignite" viewBox="0 0 24 24">
    <rect x="3.5" y="5.5" width="17" height="13" rx="3.5"/>
    <path d="M4 10.5c2.7-1.3 5.3 1.3 8 0s5.3-1.3 8 0"/>
    <path d="M4 14.5c2.7-1.3 5.3 1.3 8 0s5.3-1.3 8 0"/>
  </symbol>

  <symbol id="cement" viewBox="0 0 24 24">
    <rect x="3" y="5" width="18" height="14" rx="2"/>
    <path d="M3 9.7h18M3 14.3h18M9 5v4.7M15 9.7v4.6M9 14.3V19"/>
  </symbol>

  <symbol id="antimony" viewBox="0 0 24 24">
    <path d="M12 3l2.5 3.5V20h-5V6.5z"/>
    <path d="M5.5 9l2 2.5V20h-4v-8.5z"/>
    <path d="M18.5 9l2 2.5V20h-4v-8.5z"/>
  </symbol>

  <symbol id="mercury" viewBox="0 0 24 24">
    <path d="M12 3c3.6 4.2 6 7.2 6 10.5a6 6 0 0 1-12 0C6 10.2 8.4 7.2 12 3z"/>
    <path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>
  </symbol>

  <symbol id="aluminium" viewBox="0 0 24 24">
    <ellipse cx="12" cy="6" rx="5" ry="2"/>
    <path d="M7 6v12c0 1.1 2.2 2 5 2s5-.9 5-2V6"/>
    <path d="M7 11.5c0 1.1 2.2 2 5 2s5-.9 5-2"/>
  </symbol>

  <symbol id="oil" viewBox="0 0 24 24">
    <path d="M12 3L7 21M12 3l5 18"/>
    <path d="M10.2 3h3.6"/>
    <path d="M10.6 9h2.8M9 14.5h6M8 18h8"/>
    <path d="M4.5 21h15"/>
  </symbol>

  <symbol id="gas" viewBox="0 0 24 24">
    <path d="M12 3c.8 3.2 5 5.2 5 10a5 5 0 0 1-10 0c0-2.2 1-3.7 2.4-5 .2 1.6.9 2.5 1.9 3C11 8.2 10.7 5.5 12 3z"/>
    <path d="M12 18a2 2 0 0 0 2-2c0-1-.8-1.7-2-3-1.2 1.3-2 2-2 3a2 2 0 0 0 2 2z"/>
  </symbol>

  <symbol id="tungsten" viewBox="0 0 24 24">
    <path d="M12 3a6 6 0 0 0-3.6 10.8c.9.7 1.1 1.4 1.1 2.2v1h5v-1c0-.8.2-1.5 1.1-2.2A6 6 0 0 0 12 3z"/>
    <path d="M10 21h4"/>
    <path d="M10 14.2l1-3.2 1 3.2 1-3.2 1 3.2"/>
  </symbol>

  <symbol id="marble" viewBox="0 0 24 24">
    <path d="M3.5 9L12 4l8.5 5z"/>
    <path d="M5 11.5h14"/>
    <path d="M7.5 11.5V20M12 11.5V20M16.5 11.5V20"/>
    <path d="M4.5 20h15"/>
  </symbol>

  <!-- ===== Управление картой ===== -->
  <symbol id="plus" viewBox="0 0 24 24">
    <path d="M12 5v14M5 12h14"/>
  </symbol>

  <symbol id="minus" viewBox="0 0 24 24">
    <path d="M5 12h14"/>
  </symbol>

  <symbol id="expand" viewBox="0 0 24 24">
    <path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/>
  </symbol>` +
    '</svg>';
  document.body.insertAdjacentHTML('afterbegin', sprite);
})();
