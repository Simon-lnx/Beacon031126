/* =========================================================
   theme.js: переключение светлой и тёмной темы.
   Тема хранится в атрибуте data-theme у <html> и в localStorage,
   поэтому после перезагрузки выбор сохраняется.
   (Первичная установка темы стоит в <head> index.html, чтобы не мигало.)
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var btn = document.getElementById('theme-toggle');
  if (!btn) return;

  function apply(theme) {
    root.dataset.theme = theme;
    var label = theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему';
    btn.setAttribute('aria-label', label);
    btn.title = label;
  }

  apply(root.dataset.theme === 'dark' ? 'dark' : 'light');

  btn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';

    // Класс на долю секунды включает плавный переход цветов (см. base.css)
    root.classList.add('theme-anim');
    apply(next);
    try { localStorage.setItem('beacon-theme', next); } catch (e) {}
    setTimeout(function () { root.classList.remove('theme-anim'); }, 400);
  });
})();
