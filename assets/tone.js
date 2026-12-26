/* Цвет шапки по фотографиям. Работает само для любых загруженных снимков:
   флакон на белом фоне: берём главный цвет духов (подложка кадра уже окрашена в него);
   обычное фото: берём цвет верхнего края, и шапка продолжает снимок без шва.
   Пока листают фото, цвет плавно перетекает от одного к другому. */
window.Tone = (() => {
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }), meta = document.querySelector('meta[name=theme-color]');
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const css = c => `rgb(${c.map(Math.round).join(' ')})`;
  const flat = value => { cv.width = cv.height = 1; cx.fillStyle = '#fff'; cx.fillStyle = value; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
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
    const shots = [...reel.children], base = flat(getComputedStyle(shots[0]).getPropertyValue('--stage').trim() || '#fff'), tones = shots.map(() => base);
    const upd = () => {
      if (!reel.isConnected) return; const x = Math.max(0, Math.min(shots.length - 1, reel.scrollLeft / (reel.clientWidth || 1))), i = Math.floor(x), t = x - i, a = tones[i], b = tones[Math.min(i + 1, shots.length - 1)];
      paint(a.map((v, n) => v + (b[n] - v) * t));
    };
    shots.forEach((s, i) => { const img = s.querySelector('img'); if (s.querySelector('.pack') || !img) return; img.decode().then(() => { tones[i] = edge(img); s.style.setProperty('--edge', css(tones[i])); upd(); }).catch(() => { }); });
    reel.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); upd();
  }
  return { follow, clear };
})();
