/* Цвет шапки по фотографиям. Работает само для любых загруженных снимков:
   флакон на белом фоне: находим главный цвет духов, им красятся подложка, шапка и страница;
   обычное фото: берём цвет верхнего края, и шапка продолжает снимок без шва.
   Ничего задавать руками не нужно: магазин только загружает картинки.
   Не совсем белый фон (обычное фото с телефона) выравнивается до белого через --lift.
   Пока листают фото, цвет плавно перетекает от одного к другому. */
window.Tone = (() => {
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }), meta = document.querySelector('meta[name=theme-color]');
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const css = c => `rgb(${c.map(Math.round).join(' ')})`;
  const flat = value => { cv.width = cv.height = 1; cx.fillStyle = '#fff'; cx.fillStyle = value; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const okl = (r, g, b) => {
    const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; r = f(r); g = f(g); b = f(b);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360];
  };
  const known = new Map(), key = src => new URL(src, location.href).href; let refresh = null;
  function read(img) {                                    // главный цвет снимка и проверка, белый ли у него фон
    const id = key(img.currentSrc || img.src); if (known.has(id)) return known.get(id);
    const w = 72, h = Math.max(1, Math.round(w * img.naturalHeight / img.naturalWidth)); cv.width = w; cv.height = h; cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(img, 0, 0, w, h);
    const d = cx.getImageData(0, 0, w, h).data, bins = Array.from({ length: 36 }, () => [0, 0, 0]); let total = 0, rim = 0, light = 0; const whites = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, [L, C, H] = okl(d[i], d[i + 1], d[i + 2]);
      if (y < 2 || ((x < 2 || x >= w - 2) && y < h * .7)) { rim++; if (L > .9 && C < .02) { light++; whites.push(Math.min(d[i], d[i + 1], d[i + 2])); } }
      const u = x / w - .5, v = y / h - .55, wt = Math.exp(-(u * u + v * v) * 9); total += wt; if (C < .025 || L < .16 || L > .985) continue;
      const b = bins[H / 10 | 0], z = wt * C, r = H * Math.PI / 180; b[0] += z; b[1] += Math.cos(r) * z; b[2] += Math.sin(r) * z;
    }
    const sum = i => bins[i][0] + .6 * (bins[(i + 1) % 36][0] + bins[(i + 35) % 36][0]), n = bins.reduce((m, _, i) => sum(i) > sum(m) ? i : m, 0), near = [n, (n + 1) % 36, (n + 35) % 36].map(i => bins[i]);
    const hue = (Math.atan2(near.reduce((s, b) => s + b[2], 0), near.reduce((s, b) => s + b[1], 0)) * 180 / Math.PI + 360) % 360, power = sum(n) / total;
    const tone = { hue: Math.round(hue), k: +Math.max(.08, Math.min(1, power / .03)).toFixed(2), white: light / rim > .92, lift: +Math.min(1.35, 257 / (whites.sort((a, b) => a - b)[whites.length * .04 | 0] || 255)).toFixed(3), power: +power.toFixed(4) }; known.set(id, tone); return tone;
  }
  const vars = src => { const t = known.get(key(src)); return t ? `--h:${t.hue};--k:${t.k};--hd:${t.hue > 72 && t.hue < 116 ? 62 : t.hue};--lift:${t.white ? t.lift : 1}` : '--h:300;--k:.05;--hd:300'; };
  const full = src => { const t = known.get(key(src)); return !!t && !t.white; };
  function learn(img) {                                   // вызывается сама, когда на странице загрузился любой снимок
    const box = img.closest('.pack,.camp'); if (!box || !img.naturalWidth) return; const src = img.currentSrc || img.src, fresh = !known.has(key(src)), t = read(img);
    const put = el => vars(src).split(';').forEach(v => el.style.setProperty(...v.split(':'))); put(box);
    if (box.matches('.pack')) box.classList.toggle('full', !t.white);
    if (box.closest('.gal')) { put(document.body); refresh?.(); }
  }
  document.addEventListener('load', e => e.target.tagName === 'IMG' && learn(e.target), true);
  function edge(img) {                                    // средний цвет верхней полосы той части фото, что видна на экране
    const w = img.naturalWidth, h = img.naturalHeight, k = Math.max(img.clientWidth / w, img.clientHeight / h), pos = parseFloat(getComputedStyle(img).objectPosition.split(' ')[1]) / 100, y = Math.max(0, (h - img.clientHeight / k) * (isNaN(pos) ? .5 : pos));
    cv.width = 24; cv.height = 2; cx.drawImage(img, 0, y, w, h * .04, 0, 0, 24, 2);
    const d = cx.getImageData(0, 0, 24, 2).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let n = 0; n < 3; n++) s[n] += d[i + n]; return s.map(v => v / (d.length / 4));
  }
  function paint(c) {
    const l = lum(c), st = document.body.style; st.setProperty('--bar', css(c)); st.setProperty('--bar-ink', 1.05 / (l + .05) > (l + .05) / .057 ? '#fff' : '#17121a'); if (meta) meta.content = css(c);
  }
  function clear() { ['--bar', '--bar-ink'].forEach(v => document.body.style.removeProperty(v)); if (meta) meta.content = '#ffffff'; }
  function follow(reel) {
    const shots = [...reel.children], first = shots[0].querySelector('.pack'), stage = () => { if (!first) return flat(getComputedStyle(shots[0]).backgroundColor); const im = first.querySelector('img'); return first.matches('.full') ? edge(im) : flat(getComputedStyle(shots[0]).getPropertyValue('--stage').trim() || '#fff'); }, tones = shots.map(stage);
    refresh = () => { if (first) tones[0] = stage(); if (first?.matches('.full')) shots[0].style.setProperty('--edge', css(tones[0])); upd(); };
    const upd = () => {
      if (!reel.isConnected) return; const x = Math.max(0, Math.min(shots.length - 1, reel.scrollLeft / (reel.clientWidth || 1))), i = Math.floor(x), t = x - i, a = tones[i], b = tones[Math.min(i + 1, shots.length - 1)];
      paint(a.map((v, n) => v + (b[n] - v) * t));
    };
    shots.forEach((s, i) => { const img = s.querySelector('img'); if (s.querySelector('.pack') || !img) return; img.decode().then(() => { tones[i] = edge(img); s.style.setProperty('--edge', css(tones[i])); upd(); }).catch(() => { }); });
    reel.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); refresh();
  }
  return { follow, clear, vars, full, known };
})();
