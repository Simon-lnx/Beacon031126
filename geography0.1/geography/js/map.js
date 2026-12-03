/* =========================================================
   map.js: карта Кыргызстана.

   Как устроена карта (по слоям, снизу вверх):
   1. <svg>: сама страна и области.
   2. Подписи областей.
   3. Границы районов.
   4. Реки и другие географические объекты.
   5. Маркеры объектов.

   Управление слоями выполняется через событие beacon:layers.
   ========================================================= */

(function () {
  'use strict';

  var host = document.getElementById('map');
  if (!host) return;

  var data = window.BEACON_DATA && window.BEACON_DATA.regions;

  if (!data) {
    host.insertAdjacentHTML('beforeend',
      '<p class="map-error">Не удалось загрузить границы. Проверь, что файл data/kg-regions.js ' +
      'подключён в index.html раньше js/map.js.</p>');
    return;
  }

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAX_ZOOM = 8;
  var LABEL_FIT = 1.25;

  /* ---------- 1. Проекция координат ---------- */

  var SCALE = 100;

  function project(lon, lat) {
    var rad = lat * Math.PI / 180;

    return [
      lon * SCALE,
      -Math.log(Math.tan(Math.PI / 4 + rad / 2)) * (180 / Math.PI) * SCALE
    ];
  }

  /* ---------- 2. GeoJSON -> SVG ---------- */

  function ringToPath(ring) {
    var d = '';

    for (var i = 0; i < ring.length; i++) {
      var p = project(ring[i][0], ring[i][1]);
      d += (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2);
    }

    return d + 'Z';
  }

  // Поддерживает Polygon и MultiPolygon.
  function featureToPath(feature) {
    var geometry = feature && feature.geometry;

    if (!geometry) return '';

    var polygons = geometry.type === 'Polygon'
      ? [geometry.coordinates]
      : geometry.type === 'MultiPolygon'
        ? geometry.coordinates
        : [];

    return polygons.map(function (polygon) {
      return polygon.map(ringToPath).join('');
    }).join('');
  }

  function svgEl(name, attrs) {
    var e = document.createElementNS(SVG_NS, name);

    for (var k in attrs) {
      e.setAttribute(k, attrs[k]);
    }

    return e;
  }

  function htmlEl(tag, cls) {
    var e = document.createElement(tag);

    if (cls) e.className = cls;

    return e;
  }

  /* ---------- 3. Строим SVG ---------- */

  var svg = svgEl('svg', {
    'class': 'kg-svg',
    'aria-hidden': 'true',
    focusable: 'false'
  });

  var world = svgEl('g');

  var gEdge = svgEl('g', { 'class': 'kg-land-edge' });
  var gFill = svgEl('g', { 'class': 'kg-land-fill' });

  var gRegions = svgEl('g', {
    'class': 'kg-layer kg-regions'
  });

  var gDistricts = svgEl('g', {
    'class': 'kg-layer kg-districts'
  });

  var gRivers = svgEl('g', {
    'class': 'kg-layer kg-rivers'
  });

  world.append(
    gEdge,
    gFill,
    gRegions,
    gDistricts,
    gRivers
  );

  svg.append(world);
  host.prepend(svg);

  /* ---------- 4. Границы карты ---------- */

  var bbox = {
    minX: Infinity,
    minY: Infinity,
    maxX: -Infinity,
    maxY: -Infinity
  };

  var labelsBox = htmlEl('div', 'kg-layer kg-labels');
  var markersBox = htmlEl('div', 'kg-markers');

  host.insertBefore(labelsBox, svg.nextSibling);
  host.insertBefore(markersBox, labelsBox.nextSibling);

  var items = [];

  /* ---------- 5. Загружаем области ---------- */

  data.features.forEach(function (f) {
    var d = featureToPath(f);

    gEdge.append(svgEl('path', { d: d }));
    gFill.append(svgEl('path', { d: d }));

    gRegions.append(svgEl('path', {
      d: d,
      'class': 'kg-region',
      'data-id': f.properties.id
    }));

    // Обновляем границы карты по координатам областей.
    var polygons = f.geometry.type === 'Polygon'
      ? [f.geometry.coordinates]
      : f.geometry.coordinates;

    polygons.forEach(function (polygon) {
      polygon[0].forEach(function (c) {
        var p = project(c[0], c[1]);

        bbox.minX = Math.min(bbox.minX, p[0]);
        bbox.maxX = Math.max(bbox.maxX, p[0]);

        bbox.minY = Math.min(bbox.minY, p[1]);
        bbox.maxY = Math.max(bbox.maxY, p[1]);
      });
    });

    var lp = project(
      f.properties.label[0],
      f.properties.label[1]
    );

    var label = htmlEl('span', 'kg-label');

    label.textContent = f.properties.short;
    label.dataset.id = f.properties.id;

    labelsBox.append(label);

    items.push({
      el: label,
      wx: lp[0],
      wy: lp[1],
      roomW: f.properties.room * SCALE,
      isLabel: true
    });
  });

  /* ---------- 6. Положение и масштаб ---------- */

  var W = 0;
  var H = 0;

  var fit = { k: 1, x: 0, y: 0 };
  var view = { k: 1, x: 0, y: 0 };

  var tween = 0;

  function measure() {
    W = host.clientWidth;
    H = host.clientHeight;

    var pad = Math.max(24, Math.min(W, H) * 0.07);

    var bw = bbox.maxX - bbox.minX;
    var bh = bbox.maxY - bbox.minY;

    var k = Math.min(
      (W - 2 * pad) / bw,
      (H - 2 * pad) / bh
    );

    fit = {
      k: k,
      x: (W - bw * k) / 2 - bbox.minX * k,
      y: (H - bh * k) / 2 - bbox.minY * k
    };
  }

  function clamp(v) {
    var k = Math.max(
      fit.k,
      Math.min(fit.k * MAX_ZOOM, v.k)
    );

    var x = v.x;
    var y = v.y;

    var mx = W * 0.25;
    var my = H * 0.25;

    var left = bbox.minX * k + x;
    var right = bbox.maxX * k + x;
    var top = bbox.minY * k + y;
    var bottom = bbox.maxY * k + y;

    if (left > W - mx) x -= left - (W - mx);
    if (right < mx) x += mx - right;
    if (top > H - my) y -= top - (H - my);
    if (bottom < my) y += my - bottom;

    return { k: k, x: x, y: y };
  }

  var btnIn = document.getElementById('zoom-in');
  var btnOut = document.getElementById('zoom-out');
  var btnFit = document.getElementById('zoom-fit');

  function place() {
    world.setAttribute(
      'transform',
      'translate(' + view.x.toFixed(2) + ' ' +
      view.y.toFixed(2) + ') scale(' + view.k + ')'
    );

    for (var i = 0; i < items.length; i++) {
      var it = items[i];

      var sx = it.wx * view.k + view.x;
      var sy = it.wy * view.k + view.y;

      it.el.style.transform =
        'translate(' + sx.toFixed(1) + 'px,' +
        sy.toFixed(1) + 'px) translate(-50%,-50%)';

      if (it.isLabel) {
        it.el.classList.toggle(
          'is-far',
          (it.labelW || 0) > 2 * it.roomW * view.k * LABEL_FIT
        );
      }
    }

    if (btnIn) {
      btnIn.disabled = view.k >= fit.k * MAX_ZOOM * 0.999;
    }

    if (btnOut) {
      btnOut.disabled = view.k <= fit.k * 1.001;
    }

    if (btnFit) {
      btnFit.disabled =
        Math.abs(view.k - fit.k) < 1e-6 &&
        Math.abs(view.x - fit.x) < 1 &&
        Math.abs(view.y - fit.y) < 1;
    }
  }

  function measureLabels() {
    items.forEach(function (it) {
      if (it.isLabel) it.labelW = it.el.offsetWidth;
    });
  }

  /* ---------- 7. Анимация перемещения ---------- */

  function go(target, animate) {
    target = clamp(target);

    cancelAnimationFrame(tween);

    if (!animate || reduceMotion) {
      view = target;
      place();
      return;
    }

    var from = {
      k: view.k,
      cx: (W / 2 - view.x) / view.k,
      cy: (H / 2 - view.y) / view.k
    };

    var to = {
      k: target.k,
      cx: (W / 2 - target.x) / target.k,
      cy: (H / 2 - target.y) / target.k
    };

    var start = performance.now();
    var dur = 260;

    (function step(now) {
      var t = Math.min(1, (now - start) / dur);
      var e = 1 - Math.pow(1 - t, 3);

      var k = from.k * Math.pow(to.k / from.k, e);

      var cx = from.cx + (to.cx - from.cx) * e;
      var cy = from.cy + (to.cy - from.cy) * e;

      view = {
        k: k,
        x: W / 2 - cx * k,
        y: H / 2 - cy * k
      };

      place();

      if (t < 1) {
        tween = requestAnimationFrame(step);
      }
    })(start);
  }

  function zoomAt(factor, px, py, animate) {
    var k = Math.max(
      fit.k,
      Math.min(fit.k * MAX_ZOOM, view.k * factor)
    );

    var r = k / view.k;

    go({
      k: k,
      x: px - (px - view.x) * r,
      y: py - (py - view.y) * r
    }, animate);
  }

  /* ---------- 8. Управление картой ---------- */

  var pointers = {};
  var gesture = null;

  function local(e) {
    var r = host.getBoundingClientRect();

    return {
      x: e.clientX - r.left,
      y: e.clientY - r.top
    };
  }

  function count() {
    return Object.keys(pointers).length;
  }

  host.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button, a, .popup')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    host.setPointerCapture(e.pointerId);

    pointers[e.pointerId] = local(e);

    cancelAnimationFrame(tween);

    host.classList.add('is-dragging');

    gesture = null;
  });

  host.addEventListener('pointermove', function (e) {
    var prev = pointers[e.pointerId];

    if (!prev) return;

    var cur = local(e);

    if (count() === 1) {
      view = clamp({
        k: view.k,
        x: view.x + cur.x - prev.x,
        y: view.y + cur.y - prev.y
      });

      pointers[e.pointerId] = cur;

      place();
      return;
    }

    pointers[e.pointerId] = cur;

    var ids = Object.keys(pointers);

    var a = pointers[ids[0]];
    var b = pointers[ids[1]];

    var mid = {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2
    };

    var dist = Math.hypot(a.x - b.x, a.y - b.y);

    if (gesture && dist > 0) {
      var k = Math.max(
        fit.k,
        Math.min(fit.k * MAX_ZOOM, view.k * dist / gesture.dist)
      );

      var r = k / view.k;

      view = clamp({
        k: k,
        x: mid.x - (gesture.mid.x - view.x) * r,
        y: mid.y - (gesture.mid.y - view.y) * r
      });

      place();
    }

    gesture = {
      dist: dist,
      mid: mid
    };
  });

  function endPointer(e) {
    if (!pointers[e.pointerId]) return;

    delete pointers[e.pointerId];

    gesture = null;

    if (count() === 0) {
      host.classList.remove('is-dragging');
    }
  }

  host.addEventListener('pointerup', endPointer);
  host.addEventListener('pointercancel', endPointer);

  host.addEventListener('wheel', function (e) {
    e.preventDefault();

    var delta = e.deltaY * (e.deltaMode === 1 ? 33 : 1);
    var p = local(e);

    zoomAt(
      Math.exp(-delta * (e.ctrlKey ? 0.01 : 0.0018)),
      p.x,
      p.y,
      false
    );
  }, { passive: false });

  host.addEventListener('dblclick', function (e) {
    if (e.target.closest('button, a, .popup')) return;

    var p = local(e);

    zoomAt(e.shiftKey ? 1 / 1.8 : 1.8, p.x, p.y, true);
  });

  host.addEventListener('keydown', function (e) {
    if (e.target !== host) return;

    var step = 90;
    var handled = true;

    if (e.key === 'ArrowLeft') {
      go({ k: view.k, x: view.x + step, y: view.y }, true);
    } else if (e.key === 'ArrowRight') {
      go({ k: view.k, x: view.x - step, y: view.y }, true);
    } else if (e.key === 'ArrowUp') {
      go({ k: view.k, x: view.x, y: view.y + step }, true);
    } else if (e.key === 'ArrowDown') {
      go({ k: view.k, x: view.x, y: view.y - step }, true);
    } else if (e.key === '+' || e.key === '=') {
      zoomAt(1.6, W / 2, H / 2, true);
    } else if (e.key === '-' || e.key === '_') {
      zoomAt(1 / 1.6, W / 2, H / 2, true);
    } else if (e.key === '0' || e.key === 'Home') {
      go(fit, true);
    } else {
      handled = false;
    }

    if (handled) e.preventDefault();
  });

  if (btnIn) {
    btnIn.addEventListener('click', function () {
      zoomAt(1.7, W / 2, H / 2, true);
    });
  }

  if (btnOut) {
    btnOut.addEventListener('click', function () {
      zoomAt(1 / 1.7, W / 2, H / 2, true);
    });
  }

  if (btnFit) {
    btnFit.addEventListener('click', function () {
      go(fit, true);
    });
  }

  /* ---------- 9. Слои и объекты ---------- */

  var layerEls = {
    regions: [gRegions, labelsBox],
    districts: [gDistricts],
    rivers: [gRivers]
  };

  var markerBoxes = {};
  var lastLayers = null;

  function setLayerVisible(id, on) {
    (layerEls[id] || []).forEach(function (e) {
      e.classList.toggle('off', !on);
    });
  }

  function markerBox(id) {
    if (!markerBoxes[id]) {
      var box = htmlEl('div', 'kg-layer');

      box.dataset.layerId = id;

      markersBox.append(box);

      markerBoxes[id] = box;
      layerEls[id] = [box];

      if (lastLayers) {
        setLayerVisible(id, !!lastLayers.layers[id]);
      }
    }

    return markerBoxes[id];
  }

  function applyMineralFilter(btn) {
    if (!lastLayers) return;

    btn.hidden =
      lastLayers.minerals.indexOf(btn.dataset.mineral) === -1;
  }

  /* ---------- 10. API карты ---------- */

  var api = {
    project: project,

    fit: function () {
      go(fit, true);
    },

    addRiver: function (river) {
      var d = '';

      river.coordinates.forEach(function (coord, i) {
        var p = project(coord[0], coord[1]);

        d += (i ? 'L' : 'M') +
          p[0].toFixed(2) + ' ' +
          p[1].toFixed(2);
      });

      var path = svgEl('path', {
        d: d,
        class: 'kg-river',
        'data-id': river.id || ''
      });

      path.appendChild(svgEl('title', {}));

      path.querySelector('title').textContent =
        river.name || 'Река';

      gRivers.append(path);

      return path;
    },

    addMarker: function (layerId, m) {
      var btn = htmlEl('button', 'map-marker glow-host');

      btn.type = 'button';
      btn.title = m.title || '';

      btn.setAttribute(
        'aria-label',
        m.title || 'Объект на карте'
      );

      if (m.type) btn.dataset.mineral = m.type;
      if (m.id) btn.dataset.id = m.id;

      btn.innerHTML =
        '<span class="icon-glow glow-always"><svg class="icon" aria-hidden="true">' +
        '<use href="#' + (m.icon || m.type) + '"/></svg></span>';

      markerBox(layerId).append(btn);

      var p = project(m.lon, m.lat);

      items.push({
        el: btn,
        wx: p[0],
        wy: p[1]
      });

      applyMineralFilter(btn);
      place();

      return btn;
    },

    clearMarkers: function (layerId) {
      var box = markerBoxes[layerId];

      if (!box) return;

      items = items.filter(function (it) {
        return !box.contains(it.el);
      });

      box.replaceChildren();
    }
  };

  window.BeaconMap = api;

  // Получаем состояние слоёв от боковой панели.
  document.addEventListener('beacon:layers', function (e) {
    lastLayers = e.detail;

    Object.keys(layerEls).forEach(function (id) {
      setLayerVisible(id, !!e.detail.layers[id]);
    });

    var buttons = markersBox.querySelectorAll('[data-mineral]');

    for (var i = 0; i < buttons.length; i++) {
      applyMineralFilter(buttons[i]);
    }
  });

  /* ---------- 11. Загружаем районы ---------- */

  function loadDistricts() {
    if (!window.fetch) {
      console.warn(
        'Beacon: браузер не поддерживает fetch, районы не загружены.'
      );
      return;
    }

    fetch('data/kg-districts.geojson')
      .then(function (response) {
        if (!response.ok) {
          throw new Error('HTTP ' + response.status);
        }

        return response.json();
      })
      .then(function (districtData) {
        if (!districtData || !Array.isArray(districtData.features)) {
          throw new Error(
            'Файл не содержит массив GeoJSON features.'
          );
        }

        districtData.features.forEach(function (feature) {
          var d = featureToPath(feature);

          if (!d) return;

          var name =
            (feature.properties && feature.properties.shapeName) ||
            'Район';

          var path = svgEl('path', {
            d: d,
            'class': 'kg-district',
            'data-name': name,
            fill: 'none',
            stroke: '#7b9bb0',
            'stroke-width': '0.75',
            'stroke-opacity': '0.85',
            'vector-effect': 'non-scaling-stroke',
            'pointer-events': 'none'
          });

          var title = svgEl('title', {});

          title.textContent = name;

          path.appendChild(title);
          gDistricts.append(path);
        });

        // Применяем последнее состояние переключателя.
        if (lastLayers) {
          setLayerVisible(
            'districts',
            !!lastLayers.layers.districts
          );
        }
      })
      .catch(function (error) {
        console.error(
          'Beacon: не удалось загрузить границы районов из data/kg-districts.geojson.',
          error
        );
      });
  }

  loadDistricts();

  /* ---------- 12. Старт и изменение размера окна ---------- */

  var wasFit = true;

  function relayout() {
    var oldW = W;
    var oldH = H;

    wasFit =
      Math.abs(view.k - fit.k) < 1e-6 &&
      Math.abs(view.x - fit.x) < 1 &&
      Math.abs(view.y - fit.y) < 1;

    measure();

    if (wasFit || !oldW) {
      view = fit;
    } else {
      view = clamp({
        k: Math.max(view.k, fit.k),
        x: view.x + (W - oldW) / 2,
        y: view.y + (H - oldH) / 2
      });
    }

    place();
  }

  relayout();
  measureLabels();
  place();

  if (window.ResizeObserver) {
    new ResizeObserver(relayout).observe(host);
  } else {
    window.addEventListener('resize', relayout);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      measureLabels();
      place();
    });
  }

})();