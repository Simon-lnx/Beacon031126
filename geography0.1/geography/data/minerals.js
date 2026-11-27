
window.BEACON_DATA = window.BEACON_DATA || {};

window.BEACON_DATA.minerals = [
  // ===== Золото =====
  {
    id: 'kumtor',
    lon: 78.19530,
    lat: 41.85976,
    type: 'gold',
    icon: 'gold',
    title: 'Кумтор'
  },
  {
    id: 'makmal',
    lon: 73.97972,
    lat: 41.17722,
    type: 'gold',
    icon: 'gold',
    title: 'Макмал'
  },
  {
    id: 'jeruy',
    lon: 72.73333,
    lat: 42.30000,
    type: 'gold',
    icon: 'gold',
    title: 'Джеруй'
  },
  {
    id: 'taldy-bulak',
    lon: 75.57941,
    lat: 42.66527,
    type: 'gold',
    icon: 'gold',
    title: 'Талды-Булак Левобережный'
  },

  // ===== Медь и железо =====
  {
    id: 'bozymchak',
    lon: 71.04996,
    lat: 41.25865,
    type: 'copper',
    icon: 'metal',
    title: 'Бозымчак'
  },
  {
    id: 'jetim',
    lon: 76.65000,
    lat: 41.60000,
    type: 'iron',
    icon: 'metal',
    title: 'Джетимское'
  },

  // ===== Уголь =====
  {
    id: 'kara-keche',
    lon: 74.793377,
    lat: 41.723924,
    type: 'coal',
    icon: 'coal',
    title: 'Кара-Кече'
  },
  {
    id: 'sulukta',
    lon: 69.57056,
    lat: 39.92694,
    type: 'brown-coal',
    icon: 'lignite',
    title: 'Сулюкта'
  },

  // ===== Сурьма =====
  {
    id: 'kadamjay',
    lon: 71.70889,
    lat: 40.11389,
    type: 'antimony',
    icon: 'antimony',
    title: 'Кадамжай'
  },
  {
    id: 'terek-say',
    lon: 71.14694,
    lat: 41.50667,
    type: 'antimony',
    icon: 'antimony',
    title: 'Терек-Сай'
  },

  // ===== Ртуть =====
  {
    id: 'khaidarkan',
    lon: 71.35000,
    lat: 39.95000,
    type: 'mercury',
    icon: 'mercury',
    title: 'Хайдаркан'
  },

  // ===== Алюминий =====
  {
    id: 'sandyk',
    lon: 74.75000,
    lat: 41.90000,
    type: 'aluminum',
    icon: 'aluminium',
    title: 'Сандыкское'
  },

  // ===== Вольфрам =====
  {
    id: 'kensu',
    lon: 79.21667,
    lat: 42.40000,
    type: 'tungsten',
    icon: 'tungsten',
    title: 'Кенсу'
  },

  // ===== Мрамор =====
  {
    id: 'akart',
    lon: 72.45000,
    lat: 40.03333,
    type: 'marble',
    icon: 'marble',
    title: 'Акарт'
  },

  // ===== Цементное сырьё =====
  {
    id: 'kurmenty',
    lon: 78.23944,
    lat: 42.81667,
    type: 'cement',
    icon: 'cement',
    title: 'Курментинское'
  },

  // ===== Нефть =====
  {
    id: 'maili-say',
    lon: 72.49156,
    lat: 41.31755,
    type: 'oil',
    icon: 'oil',
    title: 'Майли-Сай'
  },

  // ===== Газ =====
  {
    id: 'suzak-gas',
    lon: 72.90000,
    lat: 40.90000,
    type: 'gas',
    icon: 'gas',
    title: 'Сузакское'
  }
];

// Подключаем месторождения к карте
window.BEACON_DATA.minerals.forEach(function (mineral) {
  window.BeaconMap.addMarker('minerals', mineral);
});
