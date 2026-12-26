/* Каркас: данные, шапка, меню, переходы между экранами. Сами экраны лежат в pages.js. */
(() => {
  const ROOT = '', V = document.currentScript.src.split('?')[1] || '', T = window.Theme, app = document.getElementById('app');
  const groups = {
    fresh: { t: 'Свежие', one: 'Свежий', d: 'Цитрусы, зелень и вода', h: 215 }, floral: { t: 'Цветочные', one: 'Цветочный', d: 'Роза, жасмин и лаванда', h: 355 },
    warm: { t: 'Тёплые', one: 'Тёплый', d: 'Ваниль, кофе и янтарь', h: 65 }, woody: { t: 'Древесные', one: 'Древесный', d: 'Кедр, мох и имбирь', h: 145 },
  };
  const who = { her: 'Для неё', him: 'Для него', any: 'Для всех' }, power = { 1: 'Лёгкий, слышно вблизи', 2: 'Средний, на каждый день', 3: 'Насыщенный, заметен сразу' };
  const notes = { lemon: 'Лимон', pear: 'Груша', lychee: 'Личи', pomegranate: 'Гранат', rose: 'Роза', jasmine: 'Жасмин', lavender: 'Лаванда', vanilla: 'Ваниль', coffee: 'Кофе', amber: 'Янтарь', cedar: 'Кедр', moss: 'Мох', ginger: 'Имбирь', salt: 'Морская соль' };
  const rub = n => n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₽';
  const I = (d, f) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${f ? ' data-fill' : ''}>${d}</svg>`;
  const icon = {
    search: I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'), heart: I('<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.500 15.400 12 20 12 20Z"/>'),
    bag: I('<path d="M5 8.500h14l-1 11.500H6L5 8.500Z"/><path d="M8.500 8.500V7a3.500 3.500 0 0 1 7 0v1.500"/>'), help: I('<path d="M4 5h16v11.500h-8L7.500 20v-3.500H4V5Z"/><path d="M10 9a2 2 0 1 1 2.600 1.900c-.4.150-.6.400-.6.800v.3M12 14v.1"/>'),
    back: I('<path d="m14.500 5-7 7 7 7"/>'), close: I('<path d="m6 6 12 12M18 6 6 18"/>'), plus: I('<path d="M12 5v14M5 12h14"/>'), minus: I('<path d="M5 12h14"/>'), check: I('<path d="m5 12.500 4.500 4.500L19 7.500"/>'),
    tune: I('<path d="M4 8h9M18 8h2M4 16h2M11 16h9"/><circle cx="15.500" cy="8" r="2.300"/><circle cx="8.500" cy="16" r="2.300"/>'), phone: I('<path d="M6 4h3.500l1.500 4.500-2 1.500a11 11 0 0 0 5 5l1.500-2 4.500 1.500V18a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z"/>'),
    home: I('<path d="M4 11.500 12 4.500l8 7V20h-5.500v-5.500h-5V20H4v-8.500Z"/>'),
    shelf: I('<path d="M4 4v16M20 4v16M4 11h16M4 19h16M8 11V7h3v4M14 19v-5h3v5"/>'), flower: I('<circle cx="12" cy="12" r="2.500"/><path d="M12 9.500c-3-3-1.500-6 0-6s3 3 0 6ZM12 14.500c-3 3-1.500 6 0 6s3-3 0-6ZM9.500 12c-3-3-6-1.500-6 0s3 3 6 0ZM14.500 12c3-3 6-1.500 6 0s-3 3-6 0Z"/>'),
    cards: I('<rect x="6" y="3.500" width="12" height="17" rx="2"/><path d="m9 15 3 3 3-3"/>'), grid: I('<path d="M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z"/>'), list: I('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  };

  let all = [], big = false, last = null, forward = false, homeHash = '#/'; const pos = {};
  const get = id => all.find(p => p.id === id), tint = p => `--h:${p.hue};--k:${p.k};--hd:${p.hue > 72 && p.hue < 116 ? 62 : p.hue}`, href = p => '#/p/' + p.id;
  const allNotes = p => [...p.top, ...p.heart, ...p.base];
  const photo = (p, cls = '', eager) => `<span class="ph ${p.white ? 'ph-white' : 'ph-full'} ${cls}" data-ph="${p.id}" style="${tint(p)}"><img src="${ROOT + p.photo}?${V}" alt="${p.name}" ${eager ? '' : 'loading="lazy"'} decoding="async"></span>`;
  const heart = p => `<button class="heart" type="button" aria-pressed="false" aria-label="${p.name}: в избранное">${icon.heart}</button>`;
  const price = p => 'от ' + rub(p.volumes[0].price);
  const noteImg = n => `<img src="${ROOT}data/notes/${n}.webp" alt="" loading="lazy" width="200" height="200">`;
  const pyramid = p => [['top', 'Сразу'], ['heart', 'Через полчаса'], ['base', 'К вечеру']].map(([k, t]) => `<li><h3>${t}</h3><div class="pyr">${p[k].map(n => `<span class="note">${noteImg(n)}<span>${notes[n]}</span></span>`).join('')}</div></li>`).join('');
  const facts = p => `<dl class="facts"><div><dt>Кому</dt><dd>${who[p.who]}</dd></div><div><dt>Характер</dt><dd>${groups[p.group].one}</dd></div><div><dt>Насколько слышно</dt><dd>${power[p.power]}</dd></div></dl>`;
  const volumes = p => `<fieldset class="vols"><legend>Объём флакона</legend>${p.volumes.map((v, i) => `<label class="vol"><input type="radio" name="vol" ${i === 1 ? 'checked' : ''}><span class="vol-in"><b>${v.ml} мл</b><span>${rub(v.price)}</span></span></label>`).join('')}</fieldset>`;
  const similar = p => { const n = allNotes(p), l = all.filter(x => x !== p).map(x => [x, (x.group === p.group ? 2 : 0) + allNotes(x).filter(k => n.includes(k)).length]).sort((a, b) => b[1] - a[1]).slice(0, 4); return `<section class="similar"><h2>Похожие ароматы</h2><div class="grid">${l.map(x => T.card(x[0])).join('')}</div></section>`; };
  const tabs = [['home', 'Главная', 'home'], ['help', 'Подобрать', 'help'], ['fav', 'Избранное', 'heart'], ['cart', 'Корзина', 'bag']];
  const page = () => (location.hash.match(/^#\/(feed|help|fav|cart|search)$/) || [])[1] || 'home';

  const parse = () => { const m = location.hash.match(/^#\/p\/(.+)/); return m && get(m[1]); };
  const scroller = () => document.querySelector('[data-scroll]') || document.scrollingElement;
  function draw() {
    const p = parse(); if (!p) homeHash = location.hash || '#/'; const pg = page(); document.body.className = p ? 'v-p' : pg === 'feed' ? 'v-home v-feed' : 'v-' + pg; document.body.style.cssText = p ? tint(p) : ''; document.title = p ? p.name + '. Флёр' : 'Флёр. Магазин духов';
    document.documentElement.classList.toggle('big', big);
    app.innerHTML = `<header class="top">${p ? `<a class="ib back" href="${homeHash}" data-back aria-label="Назад">${icon.back}</a>` : ''}<a class="logo" href="#/">Флёр</a>
      <nav class="tabs" aria-label="Разделы">${tabs.map(([k, t, i]) => `<a href="#/${k === 'home' ? '' : k}" ${!p && (pg === k || (k === 'home' && pg === 'feed')) ? 'aria-current="page"' : ''}>${icon[i]}<span>${t}</span></a>`).join('')}</nav>
      <div class="tools"><button class="ib aa" type="button" aria-pressed="${big}" aria-label="Крупный текст"><span aria-hidden="true">А<b>А</b></span></button><a class="ib" href="#/search" aria-label="Поиск">${icon.search}</a></div></header>
      <main id="main">${p ? T.product(p) + `<div class="buy">${T.sum ? T.sum(p) : ''}<a class="btn" href="#/cart">Положить в корзину</a></div>` : T[pg]()}${pg === 'feed' && !p ? '' : T.footer()}</main>`;
    T.after(p, pg);
  }
  function mark(id, hero) {
    const l = [...document.querySelectorAll('[data-ph]')]; l.forEach(e => e.style.viewTransitionName = ''); if (!id) return;
    const e = l.filter(e => e.dataset.ph === id).find(e => { const b = e.getBoundingClientRect(); return hero || (b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth); }); if (e) e.style.viewTransitionName = 'hero';
  }
  function go() {
    const h = location.hash, from = last && last.p, to = parse(), first = !last, back = !forward; if (last) pos[last.h] = scroller().scrollTop; last = { h, p: to }; forward = false;
    const id = (to || from)?.id, swap = () => { draw(); scroller().scrollTop = back ? pos[h] || 0 : 0; T.arrive?.(); mark(id, !!to); };
    if (!first && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { mark(id, !!from); document.startViewTransition(swap).finished.catch(() => { }).finally(() => mark()); } else swap();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a,button'); if (!a) return;
    if (a.dataset.mock !== undefined) return e.preventDefault();
    if (a.matches('.heart')) a.setAttribute('aria-pressed', a.getAttribute('aria-pressed') !== 'true');
    if (a.matches('.aa')) { big = !big; const y = scroller().scrollTop; draw(); scroller().scrollTop = y; }
    if (a.matches('a[href^="#"]')) forward = a.dataset.back === undefined;
  });
  addEventListener('hashchange', go);
  window.Kit = { photo, heart, price, rub, noteImg, notes, pyramid, facts, volumes, similar, groups, icon, href, tint, allNotes, who, power, get all() { return all; }, get };
  fetch(ROOT + 'data/products.json?' + V).then(r => r.json()).then(l => { all = l; go(); });
})();
