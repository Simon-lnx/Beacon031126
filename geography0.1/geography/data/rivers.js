
/* =========================================================
   Beacon — слой рек Кыргызстана
   Загрузка координат из rivers.geojson
   ========================================================= */

(function () {
  'use strict';

  window.BEACON_DATA = window.BEACON_DATA || {};
  window.BEACON_DATA.rivers = [];

  fetch('data/rivers.geojson')
    .then(function (response) {
      if (!response.ok) {
        throw new Error('Не удалось загрузить rivers.geojson');
      }
      return response.json();
    })
    .then(function (geojson) {

      if (!window.BeaconMap ||
          typeof window.BeaconMap.addRiver !== 'function') {
        throw new Error('BeaconMap.addRiver не найден');
      }

      geojson.features.forEach(function (feature, index) {

        if (!feature.geometry ||
            feature.geometry.type !== 'LineString') {
          return;
        }

        var props = feature.properties || {};
        var coordinates = feature.geometry.coordinates;

        if (!coordinates || coordinates.length < 2) {
          return;
        }

        var river = {
          id: props['@id'] || feature.id || 'river-' + index,
          name: props['name:ru'] ||
                props['name:ky'] ||
                props.name ||
                props['name:en'] ||
                'Река',
          coordinates: coordinates
        };

        window.BEACON_DATA.rivers.push(river);

        window.BeaconMap.addRiver(river);
      });

      console.log(
        'Beacon: реки загружены:',
        window.BEACON_DATA.rivers.length
      );

    })
    .catch(function (error) {
      console.error('Ошибка загрузки рек:', error);
    });

})();
