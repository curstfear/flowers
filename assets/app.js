/* Каркас: данные, шапка, меню, переходы между экранами. Сами экраны лежат в pages.js. */
(() => {
  const V = document.currentScript.src.split('?')[1] || '', T = window.Pages, app = document.getElementById('app'), $ = s => document.querySelector(s);
  const groups = {
    fresh: { t: 'Свежие', one: 'Свежий', d: 'Цитрусы, зелень и вода', face: 'tikhaya-voda' }, floral: { t: 'Цветочные', one: 'Цветочный', d: 'Роза, жасмин и лаванда', face: 'roza-v-shyolke' },
    warm: { t: 'Тёплые', one: 'Тёплый', d: 'Ваниль, кофе и янтарь', face: 'yantar' }, woody: { t: 'Древесные', one: 'Древесный', d: 'Кедр, мох и имбирь', face: 'moh-posle-dozhdya' },
  };
  const who = { her: 'Для неё', him: 'Для него', any: 'Для всех' }, power = { 1: 'Лёгкий, слышно вблизи', 2: 'Средний, на каждый день', 3: 'Насыщенный, заметен сразу' };
  const notes = { lemon: 'Лимон', pear: 'Груша', lychee: 'Личи', pomegranate: 'Гранат', rose: 'Роза', jasmine: 'Жасмин', lavender: 'Лаванда', vanilla: 'Ваниль', coffee: 'Кофе', amber: 'Янтарь', cedar: 'Кедр', moss: 'Мох', ginger: 'Имбирь', salt: 'Морская соль' };
  const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₽';
  const count = n => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? 'аромат' : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? 'аромата' : 'ароматов');
  const I = (d, f) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${f ? ' data-fill' : ''}>${d}</svg>`;
  const icon = {
    search: I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'), heart: I('<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.500 15.400 12 20 12 20Z"/>'),
    bag: I('<path d="M5 8.500h14l-1 11.500H6L5 8.500Z"/><path d="M8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/>'), 
    back: I('<path d="m14.500 5-7 7 7 7"/>'),  plus: I('<path d="M12 5v14M5 12h14"/>'), minus: I('<path d="M5 12h14"/>'), check: I('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
    home: I('<path d="M4 11.500 12 4.500l8 7V20h-5.500v-5.500h-5V20H4v-8.500Z"/>'),
     grid: I('<path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z"/>'), 
    user: I('<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.5-4.200 3.500-6.500 7.500-6.500s7 2.300 7.500 6.500"/>'),
  };

  const plural = (n, a, b, c) => n + ' ' + (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c);
  const star = '<svg class="st" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.600 2.900 6.100 6.700.8-5 4.600 1.300 6.600-5.900-3.300-5.900 3.300 1.300-6.600-5-4.600 6.700-.8z"/></svg>', dec = n => n.toFixed(1).replace('.', ',');
  const stars = n => `<span class="stars" role="img" aria-label="${plural(n, 'звезда', 'звезды', 'звёзд')} из 5">${[1, 2, 3, 4, 5].map(i => i <= n ? star : star.replace('"st"', '"st off"')).join('')}</span>`;
  let all = [], big = false, last = null, forward = false; const pos = {}, fav = new Set(['granat', 'tikhaya-voda', 'vanil-i-kofe', 'lavandovyy-vecher']);
  const get = id => all.find(p => p.id === id), allNotes = p => [...p.top, ...p.heart, ...p.base], href = p => '#/p/' + p.id;
  const packSrc = p => `data/pack/${p.id}.webp?${V}`, tint = p => Tone.vars(packSrc(p));   // цвет берётся из самого снимка, см. tone.js
  const link = (name, q = {}) => { const s = new URLSearchParams(Object.entries(q).filter(([, v]) => v)).toString(); return `#/${name}${s ? '?' + s : ''}`; };
  const img = (dir, id, alt = '', eager) => `<img src="data/${dir}/${id}.webp?${V}" alt="${alt}" ${eager ? '' : 'loading="lazy"'} decoding="async">`;
  const pack = (p, eager) => `<span class="pack${Tone.full(packSrc(p)) ? ' full' : ''}" data-ph="${p.id}" style="${tint(p)}">${img('pack', p.id, p.name, eager)}</span>`;
  const heart = p => `<button class="heart" type="button" data-id="${p.id}" aria-pressed="${fav.has(p.id)}" aria-label="${p.name}: в избранное">${icon.heart}</button>`;
  const similar = p => { const n = allNotes(p); return all.filter(x => x !== p).map(x => [x, (x.group === p.group ? 2 : 0) + allNotes(x).filter(k => n.includes(k)).length]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(x => x[0]); };

  const tabs = [['home', 'Главная', 'home'], ['catalog', 'Каталог', 'grid'], ['cart', 'Корзина', 'bag'], ['profile', 'Профиль', 'user']];
  const route = () => { const m = location.hash.match(/^#\/([a-z]+)(?:\/([\w-]+))?(?:\?(.*))?$/) || [], q = Object.fromEntries(new URLSearchParams(m[3] || '')); return m[1] === 'p' && get(m[2]) ? { name: 'product', p: get(m[2]), q } : { name: ['catalog', 'help', 'fav', 'cart', 'profile', 'search'].includes(m[1]) ? m[1] : 'home', q }; };
  const top = () => document.body.classList.toggle('scrolled', scrollY > 40);

  function draw() {
    const r = route(), { p, name } = r;
    document.body.className = 'v-' + name; document.body.style.cssText = p ? tint(p) : ''; document.title = p ? `${p.name}. Дом Парфюм` : 'Дом Парфюм. Магазин духов'; document.documentElement.classList.toggle('big', big);
    app.innerHTML = `<header class="top">${p ? `<a class="ib back" href="${last?.from || '#/catalog'}" data-back aria-label="Назад">${icon.back}</a>` : name === 'fav' ? `<a class="ib back" href="#/profile" data-back aria-label="Назад в профиль">${icon.back}</a>` : ''}<a class="logo" href="#/">Дом Парфюм</a>
      <nav class="tabs" aria-label="Разделы">${tabs.map(([k, t, i]) => `<a href="#/${k === 'home' ? '' : k}" ${name === k ? 'aria-current="page"' : name === 'fav' && k === 'profile' ? 'aria-current="true"' : ''}>${icon[i]}<span>${t}</span>${k === 'cart' ? '<sup><span class="sr">товаров: </span>2</sup>' : ''}</a>`).join('')}</nav>
      <div class="tools"><button class="ib aa" type="button" aria-pressed="${big}" aria-label="Крупный текст"><span aria-hidden="true">А<b>А</b></span></button><a class="ib" href="#/search" aria-label="Поиск">${icon.search}</a></div>${name === 'home' ? `<a class="seek" href="#/search">${icon.search}<span>Название, бренд или запах</span></a>` : ''}</header>
      <main id="main">${T[name](r)}</main>${T.footer()}`;
    T.after(r); top();
  }
  function mark(id, hero) {
    const l = [...document.querySelectorAll('[data-ph]')]; l.forEach(e => e.style.viewTransitionName = ''); if (!id) return;
    const e = l.filter(e => e.dataset.ph === id).find(e => { const b = e.getBoundingClientRect(); return hero || (b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth); }); if (e) e.style.viewTransitionName = 'hero';
  }
  function go() {
    const h = location.hash, prev = last, to = route(), back = !forward; if (prev) pos[prev.h] = scrollY; forward = false;
    last = { h, p: to.p, from: to.p ? (prev && !prev.p ? prev.h || '#/' : prev?.from) : null };
    const id = (to.p || prev?.p)?.id, swap = () => { draw(); scrollTo(0, back ? pos[h] || 0 : 0); mark(id, !!to.p); };
    if (prev && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { mark(id, !!prev.p); document.startViewTransition(swap).finished.catch(() => { }).finally(() => mark()); } else { swap(); mark(); }
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a,button'); if (!a) return;
    if (a.dataset.mock !== undefined) return e.preventDefault();
    if (a.matches('.heart')) { const id = a.dataset.id, on = !fav.has(id); on ? fav.add(id) : fav.delete(id); document.querySelectorAll('.heart').forEach(h => h.dataset.id === id && h.setAttribute('aria-pressed', on)); }
    if (a.matches('.aa')) { big = !big; const y = scrollY; draw(); scrollTo(0, y); }
    if (a.matches('a[href^="#"]')) forward = a.dataset.back === undefined;
  });
  addEventListener('hashchange', go); addEventListener('scroll', top, { passive: true });
  window.Kit = { V, plural, star, stars, dec, groups, who, power, notes, rub, count, icon, fav, get, allNotes, href, tint, link, img, pack, heart, similar, get all() { return all; } };
  fetch('data/products.json?' + V).then(r => r.json()).then(l => { all = l; go(); });
})();
