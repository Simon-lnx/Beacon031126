/* =========================================================
   sidebar.js: левая панель.
   - раскрывающаяся группа «Полезные ископаемые»
   - переключатели слоёв и выбор ископаемых
   - выезжающая панель на телефоне

   Главное: при любом изменении панель отправляет событие
   'beacon:layers' с текущим выбором. Карта потом просто подпишется на него,
   и сама панель переделываться не будет.
   ========================================================= */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var sidebar = document.getElementById('sidebar');
  var stage = document.getElementById('stage');
  var menuBtn = document.getElementById('menu-btn');
  var scrim = document.getElementById('scrim');

  var switches = Array.prototype.slice.call(sidebar.querySelectorAll('[data-layer-switch]'));
  var mineralBtns = Array.prototype.slice.call(sidebar.querySelectorAll('.mineral'));

  /* ---------- Состояние ---------- */
  var state = {
    layers: { minerals: true, regions: true, districts: false, rivers: false },
    minerals: new Set(mineralBtns.map(function (b) { return b.dataset.mineral; }))
  };

  function render() {
    switches.forEach(function (sw) {
      var on = !!state.layers[sw.dataset.layerSwitch];
      sw.setAttribute('aria-checked', String(on));
      var row = sw.closest('.layer-row');
      if (row) row.classList.toggle('is-on', on);
    });
    mineralBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(state.minerals.has(b.dataset.mineral)));
    });
  }

  function emit() {
    render();
    document.dispatchEvent(new CustomEvent('beacon:layers', {
      detail: {
        layers: Object.assign({}, state.layers),
        minerals: Array.from(state.minerals),
        mineralsTotal: mineralBtns.length
      }
    }));
  }

  /* ---------- Переключатели слоёв ---------- */
  switches.forEach(function (sw) {
    sw.addEventListener('click', function () {
      var key = sw.dataset.layerSwitch;
      state.layers[key] = !state.layers[key];
      emit();
    });
  });

  /* ---------- Выбор ископаемых ---------- */
  mineralBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.dataset.mineral;
      if (state.minerals.has(id)) state.minerals.delete(id); else state.minerals.add(id);
      // Выбрал ископаемое при выключенном слое: логично включить слой
      if (state.minerals.size > 0) state.layers.minerals = true;
      emit();
    });
  });

  sidebar.querySelector('[data-minerals-all]').addEventListener('click', function () {
    mineralBtns.forEach(function (b) { state.minerals.add(b.dataset.mineral); });
    state.layers.minerals = true;
    emit();
  });
  sidebar.querySelector('[data-minerals-none]').addEventListener('click', function () {
    state.minerals.clear();
    emit();
  });

  /* ---------- Раскрывающиеся группы ---------- */
  function setOpen(trigger, open) {
    var layer = trigger.closest('.layer');
    var body = document.getElementById(trigger.getAttribute('aria-controls'));
    trigger.setAttribute('aria-expanded', String(open));
    layer.classList.toggle('is-open', open);
    // inert: пока группа закрыта, в её кнопки нельзя попасть клавишей Tab
    if (body) body.inert = !open;
  }

  Array.prototype.forEach.call(sidebar.querySelectorAll('[data-accordion]'), function (t) {
    setOpen(t, t.getAttribute('aria-expanded') === 'true');
    t.addEventListener('click', function () {
      setOpen(t, t.getAttribute('aria-expanded') !== 'true');
    });
  });

  /* ---------- Выезжающая панель на телефоне ---------- */
  var narrow = window.matchMedia('(max-width: 820px)');

  function syncInert() {
    // На телефоне закрытая панель спрятана за экраном, в неё нельзя попасть Tab-ом
    sidebar.inert = narrow.matches && !app.classList.contains('sidebar-open');
  }

  function openDrawer() {
    app.classList.add('sidebar-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Закрыть слои карты');
    stage.inert = true;
    syncInert();
    var first = sidebar.querySelector('button:not([inert])');
    if (first) first.focus();
  }

  function closeDrawer(returnFocus) {
    app.classList.remove('sidebar-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Открыть слои карты');
    stage.inert = false;
    syncInert();
    if (returnFocus) menuBtn.focus();
  }

  menuBtn.addEventListener('click', function () {
    if (app.classList.contains('sidebar-open')) closeDrawer(true); else openDrawer();
  });
  scrim.addEventListener('click', function () { closeDrawer(true); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && app.classList.contains('sidebar-open')) closeDrawer(true);
  });
  narrow.addEventListener('change', function () {
    if (!narrow.matches) closeDrawer(false); else syncInert();
  });
  syncInert();

  /* ---------- Старт ---------- */
  emit();
})();
