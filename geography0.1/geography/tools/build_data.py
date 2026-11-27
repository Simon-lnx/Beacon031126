"""
Готовит данные для карты из geoBoundaries-KGZ-ADM1_simplified.geojson.
Запуск из папки geography:  python3 tools/build_data.py data/source/geoBoundaries-KGZ-ADM1_simplified.geojson
Результат: data/kg-regions.js (обычный GeoJSON, обёрнутый в JS, чтобы работало без сервера).

Что делает:
1. Округляет координаты до 4 знаков (~11 м), убирает повторяющиеся точки: файл становится меньше.
2. Добавляет русские названия.
3. Находит для каждой области точку подписи (самое «просторное» место внутри области)
   и запас места вокруг неё (room). Карта по room решает, помещается ли подпись при текущем масштабе.
   Поиск идёт в той же проекции (Меркатор), что и на карте, иначе подписи «поплывут».
4. Для некоторых областей положение подписи по долготе задано вручную (LABEL_AT_LON),
   потому что узкие вытянутые области выглядят лучше, когда подпись стоит по центру полосы.
"""
import json, sys, math, os

src = sys.argv[1]
RU = {
    'Batken Region':     ('batken',     'Баткенская область',     'Баткенская'),
    'Osh Region':        ('osh',        'Ошская область',         'Ошская'),
    'Talas Region':      ('talas',      'Таласская область',      'Таласская'),
    'Jalal-Abad Region': ('jalal-abad', 'Джалал-Абадская область', 'Джалал-Абадская'),
    'Issyk-Kul Region':  ('issyk-kul',  'Иссык-Кульская область',  'Иссык-Кульская'),
    'Chuy Region':       ('chuy',       'Чуйская область',        'Чуйская'),
    'Naryn Region':      ('naryn',      'Нарынская область',      'Нарынская'),
}
# Где поставить подпись по долготе (широта подбирается автоматически по середине области в этом месте)
LABEL_AT_LON = {'batken': 70.6, 'jalal-abad': 72.4}


def merc_y(lat):
    """Широта -> «меркаторская» координата в градусах (та же формула, что в js/map.js)."""
    return math.degrees(math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))


def merc_lat(y):
    return math.degrees(2 * math.atan(math.exp(math.radians(y))) - math.pi / 2)


def rnd(ring):
    out = []
    for x, y in ring:
        p = (round(x, 4), round(y, 4))
        if not out or out[-1] != p:
            out.append(p)
    if out[0] != out[-1]:
        out.append(out[0])
    return out


def polys(geom):
    return [geom['coordinates']] if geom['type'] == 'Polygon' else geom['coordinates']


def to_merc(multi):
    return [[[(x, merc_y(y)) for x, y in ring] for ring in poly] for poly in multi]


def inside(px, py, ring):
    c = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]; xj, yj = ring[j]
        if (yi > py) != (yj > py) and px < (xj - xi) * (py - yi) / (yj - yi) + xi:
            c = not c
        j = i
    return c


def in_poly(px, py, poly):
    if not inside(px, py, poly[0]): return False
    return not any(inside(px, py, h) for h in poly[1:])


def dist_to_rings(px, py, poly):
    best = 1e9
    for ring in poly:
        for i in range(len(ring) - 1):
            x1, y1 = ring[i]; x2, y2 = ring[i + 1]
            dx, dy = x2 - x1, y2 - y1
            t = 0 if dx == dy == 0 else max(0, min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)))
            d = math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
            if d < best: best = d
    return best


def biggest(multi):
    def area(p):
        r = p[0]
        return abs(sum(r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1] for i in range(len(r) - 1))) / 2
    return max(multi, key=area)


def pole(poly):
    """Точка внутри полигона, самая далёкая от его границы, и это расстояние (перебор по сетке + уточнение)."""
    xs = [p[0] for p in poly[0]]; ys = [p[1] for p in poly[0]]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    best, bd = None, -1
    N = 40
    for i in range(N + 1):
        for j in range(N + 1):
            px = x0 + (x1 - x0) * i / N; py = y0 + (y1 - y0) * j / N
            if in_poly(px, py, poly):
                d = dist_to_rings(px, py, poly)
                if d > bd: best, bd = (px, py), d
    step = max(x1 - x0, y1 - y0) / N
    for _ in range(6):
        cx, cy = best; step /= 2
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                px, py = cx + dx * step, cy + dy * step
                if in_poly(px, py, poly):
                    d = dist_to_rings(px, py, poly)
                    if d > bd: best, bd = (px, py), d
    return best, bd


def middle_at_x(poly, x):
    """Середина самого длинного отрезка внутри полигона на вертикальной линии x."""
    ys = []
    for ring in poly:
        for i in range(len(ring) - 1):
            (x1, y1), (x2, y2) = ring[i], ring[i + 1]
            if (x1 > x) != (x2 > x):
                ys.append(y1 + (x - x1) * (y2 - y1) / (x2 - x1))
    ys.sort()
    spans = [(ys[i], ys[i + 1]) for i in range(0, len(ys) - 1, 2)]
    a, b = max(spans, key=lambda s: s[1] - s[0])
    return (a + b) / 2


data = json.load(open(src, encoding='utf-8'))
feats = []
for f in data['features']:
    name = f['properties']['shapeName']
    rid, full, short = RU[name]
    multi = [[rnd(r) for r in poly] for poly in polys(f['geometry'])]
    mm = to_merc(multi)
    big = biggest(mm)
    (px, py), room = pole(big)
    if rid in LABEL_AT_LON:
        px = LABEL_AT_LON[rid]
        py = middle_at_x(big, px)
    feats.append({
        'type': 'Feature',
        'properties': {
            'id': rid, 'name': full, 'short': short, 'name_en': name,
            'label': [round(px, 3), round(merc_lat(py), 3)],
            'room': round(room, 3),     # запас места вокруг подписи, в градусах долготы
        },
        'geometry': {'type': 'MultiPolygon', 'coordinates': multi},
    })
fc = {'type': 'FeatureCollection', 'features': feats}

js = ("/* Границы областей Кыргызстана.\n"
      "   Источник: geoBoundaries (KGZ ADM1, simplified) на основе OpenStreetMap. Лицензия: ODbL 1.0 / CC BY 4.0.\n"
      "   Файл собран скриптом tools/build_data.py, руками не править. */\n"
      "window.BEACON_DATA = window.BEACON_DATA || {};\n"
      "window.BEACON_DATA.regions = " + json.dumps(fc, ensure_ascii=False, separators=(',', ':')) + ";\n")
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'kg-regions.js')
open(out, 'w', encoding='utf-8').write(js)
print(len(js) // 1024, 'KB')
for f in feats:
    p = f['properties']
    print(p['name'], p['label'], 'room', p['room'])
