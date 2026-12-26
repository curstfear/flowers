/* Экраны магазина. Это дизайн: заказ не оформляется, данные берутся из data/products.json. */
window.Pages = {
  last: 'roza-v-shyolke', vol: 1,
  news: ['roza-v-shyolke', 'tikhaya-voda', 'moh-posle-dozhdya', 'yantar', 'granat', 'imbirnyy-dym'],
  campaigns: [
    { id: 'rose', t: 'Время роз', d: 'Сочная роза с личи и тёмная с гранатом', q: { n: 'rose' }, items: ['roza-v-shyolke', 'granat'] },
    { id: 'forest', t: 'После дождя', d: 'Мох, кедр и холодный воздух', q: { g: 'woody' }, items: ['moh-posle-dozhdya', 'staryy-kedr'] },
    { id: 'amber', t: 'Тёплый свет', d: 'Янтарь, ваниль и немного кофе', q: { g: 'warm' }, items: ['yantar', 'vanil-i-kofe'] },
  ],

  card(p) {
    const K = Kit;
    return `<article class="card"><a href="${K.href(p)}">${K.pack(p)}${this.news.includes(p.id) ? '<i class="new">Новинка</i>' : ''}<span class="cx"><small>${p.brand}</small><b>${p.name}</b><em>${p.feel}</em><strong>от ${K.rub(p.volumes[0].price)}</strong><span class="rate">${K.star}<b>${K.dec(p.rate)}</b><span aria-hidden="true">${p.votes}</span><span class="sr">, ${K.plural(p.votes, 'оценка', 'оценки', 'оценок')}</span></span></span></a>${K.heart(p)}</article>`;
  },
  shelf(t, list, to) { return `<section class="shelf"><header class="sh"><h2>${t}</h2>${to ? `<a href="${to}">Смотреть все</a>` : ''}</header><div class="rail">${list.map(p => this.card(p)).join('')}</div></section>`; },
  banner(c, eager, hero) { const K = Kit; return `<a class="camp" href="${K.link('catalog', c.q)}" style="${Tone.vars(`data/campaign/${c.id}${innerWidth < 900 && !hero ? '-m' : ''}.webp?${K.V}`)}"><picture>${hero ? '' : `<source media="(max-width:899px)" srcset="data/campaign/${c.id}-m.webp?${K.V}">`}${K.img('campaign', c.id, '', eager)}</picture><span class="ct"><b>${c.t}</b><span>${c.d}</span><i class="btn">Смотреть ароматы</i></span></a>`; },
  look(c) { const K = Kit; return `<section class="look">${this.banner(c)}<div class="pair">${c.items.map(i => this.card(K.get(i))).join('')}</div></section>`; },

  home() {
    const K = Kit, C = this.campaigns, brands = [...new Set(K.all.map(p => p.brand))];
    return `<h1 class="sr">Магазин духов</h1>
    <section class="hero" aria-label="Подборки"><div class="reel">${C.map((c, i) => this.banner(c, i < 1, 1)).join('')}</div><div class="ctl"><span aria-hidden="true">${C.map((_, i) => `<i ${i ? '' : 'class="on"'}></i>`).join('')}</span><button class="ib" type="button" data-step="-1" aria-label="Предыдущая подборка">${K.icon.back}</button><button class="ib next" type="button" data-step="1" aria-label="Следующая подборка">${K.icon.back}</button></div></section>
    <nav class="cats" aria-label="Виды ароматов">${Object.entries(K.groups).map(([k, g]) => `<a href="${K.link('catalog', { g: k })}">${K.pack(K.get(g.face), 1).replace(/data-ph="[^"]*"/, '')}<b>${g.t}</b></a>`).join('')}${[['her', 'granat'], ['him', 'staryy-kedr']].map(([w, id]) => `<a href="${K.link('catalog', { w })}">${K.pack(K.get(id), 1).replace(/data-ph="[^"]*"/, '')}<b>${K.who[w]}</b></a>`).join('')}</nav>
    ${this.shelf('Новинки', this.news.map(K.get), '#/catalog')}
    <section class="smell"><header class="sh"><h2>Выбрать по запаху</h2></header><div class="rail">${Object.entries(K.notes).map(([k, t]) => `<a href="${K.link('catalog', { n: k })}">${K.img('notes', k)}${t}</a>`).join('')}</div></section>
    ${this.look(C[1])}
    ${this.shelf('До 3 000 ₽', K.all.filter(p => p.volumes[0].price <= 3000), K.link('catalog', { s: 'cheap' }))}
    ${this.look(C[2])}
    <section class="quiz"><div><h2>Не знаете, что выбрать?</h2><p>Скажите, какие запахи вам приятны, и мы покажем подходящие духи.</p><a class="btn" href="#/help">Подобрать аромат</a></div></section>
    <section class="brands"><h2>Бренды</h2>${brands.map(b => `<a href="${K.link('catalog', { b })}"><b>${b}</b><span>${K.count(K.all.filter(p => p.brand === b).length)}</span></a>`).join('')}</section>`;
  },

  catalog({ q }) {
    const K = Kit, go = o => K.link('catalog', { ...q, ...o }), min = p => p.volumes[0].price;
    let l = K.all.filter(p => (!q.g || p.group === q.g) && (!q.n || K.allNotes(p).includes(q.n)) && (!q.b || p.brand === q.b) && (!q.w || p.who === q.w || p.who === 'any'));
    if (q.s) l.sort((a, b) => q.s === 'cheap' ? min(a) - min(b) : min(b) - min(a));
    const sel = (k, t, o) => `<label class="pick"><select data-k="${k}" aria-label="${t}">${o.map(([v, x]) => `<option value="${v}" ${(q[k] || '') === v ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`;
    const c = this.campaigns.find(c => c.q.g && c.q.g === q.g) || (!q.g && !q.n && !q.b && !q.w && !q.s && this.campaigns[0]);
    const cards = l.map(p => this.card(p)); if (c && l.length > 2) cards.splice(l.length > 6 ? 6 : 2, 0, this.banner(c));
    return `<header class="ch"><h1>${q.b || (q.n ? 'С нотой: ' + K.notes[q.n].toLowerCase() : q.g ? K.groups[q.g].t + ' ароматы' : 'Все ароматы')}</h1><p>${K.count(l.length)}</p></header>
    <div class="bar"><nav class="chips" aria-label="Виды ароматов"><a href="${K.link('catalog', { w: q.w, s: q.s })}" ${!q.g && !q.n && !q.b ? 'aria-current="true"' : ''}>Все</a>${Object.entries(K.groups).map(([k, g]) => `<a href="${go({ g: k, n: '', b: '' })}" ${q.g === k ? 'aria-current="true"' : ''}>${g.t}</a>`).join('')}</nav>
    <div class="sels">${sel('w', 'Кому', [['', 'Для всех'], ['her', 'Для неё'], ['him', 'Для него']])}${sel('s', 'Порядок', [['', 'Сначала популярные'], ['cheap', 'Сначала дешевле'], ['dear', 'Сначала дороже']])}</div></div>
    ${l.length ? `<div class="grid">${cards.join('')}</div>` : `<div class="none"><h2>Таких пока нет</h2><a class="btn" href="#/catalog">Показать все ароматы</a></div>`}`;
  },

  product({ p }) {
    const K = Kit, c = this.campaigns.find(c => c.items.includes(p.id)), shots = [K.pack(p, 1), K.img('photos', p.id, p.name, 1), ...(c ? [K.img('campaign', c.id + '-m', c.t)] : [])];
    return `<article class="prod"><div class="gal"><div class="reel">${shots.map(s => `<div class="shot">${s}</div>`).join('')}</div><div class="ctl"><span aria-hidden="true">${shots.map((_, i) => `<i ${i ? '' : 'class="on"'}></i>`).join('')}</span></div></div>
    <div class="info"><a class="brand" href="${K.link('catalog', { b: p.brand })}">${p.brand}</a><h1>${p.name}</h1><p class="feel">${p.feel}</p><button class="torev" type="button">${K.star}<b>${K.dec(p.rate)}</b><span>${K.plural(p.votes, 'оценка', 'оценки', 'оценок')}</span></button><p class="tags"><span>${K.groups[p.group].one}</span><span>${K.who[p.who]}</span><span>${K.power[p.power].split(',')[0]}</span></p>
      <fieldset class="vols"><legend>Объём</legend>${p.volumes.map((v, i) => `<label><input type="radio" name="vol" ${i === 1 ? 'checked' : ''}><span><b>${v.ml} мл</b>${K.rub(v.price)}</span></label>`).join('')}</fieldset>
      <div class="buy"><a class="btn" href="#/cart">В корзину<span class="sum"></span></a>${K.heart(p)}</div>
      <details open><summary>Описание</summary><p>${p.text}</p></details><details><summary>Характеристики</summary><dl><div><dt>Бренд</dt><dd>${p.brand}</dd></div><div><dt>Кому</dt><dd>${K.who[p.who]}</dd></div><div><dt>Характер</dt><dd>${K.groups[p.group].one}</dd></div><div><dt>Насколько слышно</dt><dd>${K.power[p.power]}</dd></div></dl></details></div></article>
    <section class="open"><h2>Как раскрывается</h2><ol>${[['top', 'Сразу'], ['heart', 'Через полчаса'], ['base', 'К вечеру']].map(([k, t]) => `<li>${K.img('notes', p[k][0])}<span>${t}</span><b>${p[k].map(n => K.notes[n]).join(' и ')}</b></li>`).join('')}</ol></section>
    ${this.reviews(p)}
    ${this.shelf('Похожие ароматы', K.similar(p), K.link('catalog', { g: p.group }))}`;
  },

  reviews(p) {
    const K = Kit, scale = (t, n, w) => `<div><dt>${t}</dt><dd><span class="sc" aria-hidden="true">${[1, 2, 3].map(i => `<i ${i <= n ? 'class="on"' : ''}></i>`).join('')}</span>${w}</dd></div>`;
    return `<section class="revs" id="revs"><h2>Отзывы</h2>
      <div class="rsum"><div class="big"><b>${K.dec(p.rate)}</b><span>${K.stars(Math.round(p.rate))}<small>${K.plural(p.votes, 'оценка', 'оценки', 'оценок')}</small></span></div>
        <dl>${scale('Держится', p.power, ['', 'Несколько часов', 'До вечера', 'Весь день'][p.power])}${scale('Слышно', p.power, ['', 'Только рядом', 'На расстоянии руки', 'По всей комнате'][p.power])}</dl></div>
      <ul>${p.reviews.map(r => `<li><header><b>${r.name}</b><time>${r.date}</time></header>${K.stars(r.stars)}<p>${r.text}</p><small>Объём ${r.size}</small></li>`).join('')}</ul>
      <button class="btn btn-2 write" type="button">Написать отзыв</button>
      <dialog class="sheet" aria-labelledby="wt"><form method="dialog"><header><h2 id="wt">Ваш отзыв</h2><button class="ib" type="button" data-close aria-label="Закрыть">${K.icon.plus}</button></header>
        <div class="who">${K.pack(p).replace(/data-ph="[^"]*"/, '')}<span><small>${p.brand}</small><b>${p.name}</b></span></div>
        <fieldset class="give"><legend>Как вам аромат?</legend><div>${[5, 4, 3, 2, 1].map(i => `<input type="radio" name="st" id="st${i}" value="${i}"><label for="st${i}">${K.star}<span class="sr">${K.plural(i, 'звезда', 'звезды', 'звёзд')}</span></label>`).join('')}</div></fieldset>
        <label class="say">Что понравилось или нет<textarea rows="4" placeholder="Чем пахнет, сколько держится, куда носите"></textarea></label>
        <button class="btn" type="button" data-send>Отправить</button></form><div class="done" hidden><h2>Спасибо!</h2><p>Отзыв появится после проверки.</p><button class="btn" type="button" data-close>Готово</button></div></dialog></section>`;
  },

  cart() {
    const K = Kit, items = [this.last, this.last === 'staryy-kedr' ? 'yantar' : 'staryy-kedr'].map(K.get), v = p => p.volumes[p.id === this.last ? this.vol : 1];
    return `<div class="bag"><h1>Корзина</h1><ul>${items.map(p => `<li><a href="${K.href(p)}">${K.pack(p)}</a><div><small>${p.brand}</small><a class="nm" href="${K.href(p)}">${p.name}</a><span>${v(p).ml} мл</span><div class="qty"><button type="button" data-q="-1" aria-label="Убрать один">${K.icon.minus}</button><output>1</output><button type="button" data-q="1" aria-label="Добавить ещё один">${K.icon.plus}</button></div></div><b data-p="${v(p).price}"></b></li>`).join('')}</ul>
      <div class="total"><p><span>Итого</span><b></b></p><button class="btn" type="button">Оформить заказ</button></div></div>${this.shelf('Вам может понравиться', K.similar(items[0]).filter(p => !items.includes(p)))}`;
  },
  fav() { const K = Kit, l = [...K.fav].map(K.get); return `<header class="ch"><h1>Избранное</h1>${l.length ? `<p>${K.count(l.length)}</p>` : ''}</header>${l.length ? `<div class="grid">${l.map(p => this.card(p)).join('')}</div>` : `<div class="none"><h2>Здесь пока пусто</h2><p>Нажмите на сердечко у аромата, и он появится здесь.</p><a class="btn" href="#/catalog">Посмотреть ароматы</a></div>`}`; },
  profile() {
    const K = Kit, l = [...K.fav].map(K.get);
    return `<div class="me"><h1>Профиль</h1>
      <a class="favs" href="#/fav"><span class="fh">${K.icon.heart}<b>Избранное</b><em>${l.length ? K.count(l.length) : 'Пока пусто'}</em></span>${l.length ? `<span class="fp">${l.slice(0, 4).map(p => K.pack(p)).join('')}</span>` : ''}</a>
      <nav class="rows" aria-label="Профиль">${['Мои заказы', 'Адреса доставки', 'Личные данные', 'Помощь'].map(t => `<a href="#/profile" data-mock>${t}${K.icon.back}</a>`).join('')}</nav></div>`;
  },
  help() {
    const K = Kit;
    return `<header class="ch"><h1>Что вам приятнее?</h1><p>Выберите характер, и мы покажем подходящие духи</p></header><div class="moods">${Object.entries(K.groups).map(([k, g]) => `<a href="${K.link('catalog', { g: k })}">${K.img('photos', k === 'floral' ? 'lavandovyy-vecher' : g.face, '', 1)}<span><b>${g.t}</b>${g.d}</span></a>`).join('')}</div><p class="any"><a class="btn btn-2" href="#/catalog">Не знаю, покажите всё</a></p>`;
  },
  search() { return `<header class="ch"><h1>Поиск</h1></header><label class="find">${Kit.icon.search}<input type="search" placeholder="Название, бренд или запах" aria-label="Название, бренд или запах" autocomplete="off"></label><div id="res">${this.found('')}</div>`; },
  found(q) {
    const K = Kit, s = q.trim().toLowerCase(), l = K.all.filter(p => [p.name, p.brand, p.feel, K.groups[p.group].t, ...K.allNotes(p).map(n => K.notes[n])].join(' ').toLowerCase().includes(s));
    if (!s) return `<h2>По запаху</h2><div class="smells">${Object.entries(K.notes).map(([k, t]) => `<button type="button" data-n="${t}">${K.img('notes', k)}${t}</button>`).join('')}</div>`;
    return l.length ? `<div class="grid">${l.map(p => this.card(p)).join('')}</div>` : `<div class="none"><h2>Ничего не нашлось</h2><p>Проверьте, нет ли опечатки, или выберите запах.</p><button class="btn" type="button" data-n="">Показать запахи</button></div>`;
  },
  footer: () => `<footer class="foot"><b>Дом Парфюм</b><nav aria-label="Покупателям">${[['Покупателям', ['Доставка и оплата', 'Возврат', 'Подарочные карты']], ['Магазин', ['О нас', 'Бренды', 'Контакты']]].map(([h, l]) => `<div><h3>${h}</h3>${l.map(t => `<a href="#/" data-mock>${t}</a>`).join('')}</div>`).join('')}</nav></footer>`,

  after({ name, p }) {
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], K = Kit;
    const reel = $('.hero .reel, .gal .reel');
    if (reel) {
      const s = [...reel.children], d = $$('.ctl i'); let at = 0; const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { at = s.indexOf(e.target); d.forEach((x, i) => x.classList.toggle('on', i === at)); } }), { root: reel, threshold: .6 }); s.forEach(e => io.observe(e));
      $('.ctl').onclick = e => { const b = e.target.closest('button'); if (b) reel.scrollTo({ left: ((at + +b.dataset.step + s.length) % s.length) * reel.clientWidth, behavior: 'smooth' }); };
    }
    if (p || (reel && innerWidth < 900)) Tone.follow(reel); else Tone.clear();
    if (p) {
      const d = $('.sheet'); $('.torev').onclick = () => $('#revs').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      $('.write').onclick = () => { d.querySelector('form').hidden = false; d.querySelector('.done').hidden = true; d.showModal(); };
      d.onclick = e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); if (e.target.closest('[data-send]')) { d.querySelector('form').reset(); d.querySelector('form').hidden = true; d.querySelector('.done').hidden = false; d.querySelector('.done .btn').focus(); } };
    }
    if (p) { const upd = () => { const i = $$('[name=vol]').findIndex(r => r.checked); this.last = p.id; this.vol = i; $('.sum').textContent = K.rub(p.volumes[i].price); }; $('.vols').onchange = upd; upd(); }
    if (name === 'catalog') { $('.sels').onchange = e => { const q = Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] || '')); q[e.target.dataset.k] = e.target.value; location.hash = K.link('catalog', q); }; const c = $('.chips [aria-current]'); if (c) c.parentNode.scrollLeft = c.offsetLeft - 20; }
    if (name === 'cart') {
      const upd = () => { let s = 0; $$('.bag li').forEach(l => { const n = +l.querySelector('output').textContent, b = l.querySelector('[data-p]'); b.textContent = K.rub(b.dataset.p * n); s += b.dataset.p * n; }); $('.total b').textContent = K.rub(s); };
      $('.bag ul').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; const o = b.parentNode.querySelector('output'); o.textContent = Math.max(1, +o.textContent + +b.dataset.q); upd(); }; upd();
    }
    if (name === 'search') { const i = $('.find input'), res = $('#res'); i.oninput = () => res.innerHTML = this.found(i.value); res.onclick = e => { const b = e.target.closest('[data-n]'); if (b) { i.value = b.dataset.n; i.oninput(); scrollTo(0, 0); } }; }
  },
};
