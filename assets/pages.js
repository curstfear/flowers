/* Экраны магазина. Цвет страницы берётся из фотографии духов. Главная обычная: герой, категории, сетка с ценами.
   Полноэкранное листание по одному аромату живёт отдельно, на #/feed. */
window.Theme = {
  g: '', last: 'roza-v-shyolke', vol: 1,
  heroes: ['roza-v-shyolke', 'tikhaya-voda', 'yantar', 'moh-posle-dozhdya'],
  faces: { fresh: 'grushevyy-sad', floral: 'lavandovyy-vecher', warm: 'yantar', woody: 'moh-posle-dozhdya' },
  card: p => `<article class="card" style="${Kit.tint(p)}"><a href="${Kit.href(p)}">${Kit.photo(p)}<b>${p.name}</b><span class="say">${p.feel}</span><span class="pr">${Kit.price(p)}</span></a>${Kit.heart(p)}</article>`,

  home() {
    const K = Kit, hs = this.heroes.map(K.get);
    return `<h1 class="sr">Магазин духов</h1>
    <section class="hero" aria-label="Советуем посмотреть"><div class="reel">${hs.map((p, i) => `<article class="act" data-id="${p.id}" style="${K.tint(p)}"><a class="pic" href="${K.href(p)}" tabindex="-1" aria-hidden="true">${K.photo(p, '', i < 2)}</a><div class="cap"><h2>${p.name}</h2><p>${p.feel}</p><a class="btn" href="${K.href(p)}">Подробнее<span>${K.price(p)}</span></a></div></article>`).join('')}</div>
      <div class="dots"><button class="ib" type="button" data-step="-1" aria-label="Предыдущий">${K.icon.back}</button><span aria-hidden="true">${hs.map(() => '<i></i>').join('')}</span><button class="ib next" type="button" data-step="1" aria-label="Следующий">${K.icon.back}</button></div></section>
    <nav class="cats" aria-label="Виды ароматов"><button type="button" data-g=""><span class="all">${K.icon.grid}</span>Все</button>${Object.entries(K.groups).map(([k, g]) => `<button type="button" data-g="${k}">${K.photo(K.get(this.faces[k]), '', 1).replace(/data-ph="[^"]*"/, '')}${g.t}</button>`).join('')}</nav>
    <section class="wrap list" id="list">${this.list()}</section>`;
  },
  list() {
    const K = Kit, l = K.all.filter(p => !this.g || p.group === this.g), g = K.groups[this.g];
    return `<header><h2>${g ? g.t : 'Все ароматы'}</h2>${g ? `<p>${g.d}</p>` : ''}</header><div class="grid">${l.map(this.card).join('')}</div>
    <a class="one" href="#/feed">${K.icon.cards}<span><b>Смотреть по одному</b>Каждый аромат на весь экран</span></a>`;
  },
  feed() {
    const K = Kit, l = K.all;
    return `<div class="feed" data-scroll>${l.map((p, i) => `<section class="slide" id="s-${p.id}" style="${K.tint(p)}"><a class="pic" href="${K.href(p)}" tabindex="-1" aria-hidden="true">${K.photo(p, '', i < 2)}</a><div class="cap"><h2>${p.name}</h2><p>${p.feel}</p><div class="go"><a class="btn" href="${K.href(p)}">Подробнее<span>${K.price(p)}</span></a>${K.heart(p)}</div></div></section>`).join('')}</div>
    <div class="mode"><a class="btn btn-s" href="#/">${K.icon.grid}Показать плиткой</a><span class="n"></span></div>
    <div class="ud"><button class="ib" type="button" data-step="-1" aria-label="Предыдущий аромат">${K.icon.back}</button><button class="ib" type="button" data-step="1" aria-label="Следующий аромат">${K.icon.back}</button></div>`;
  },

  /* нарисованные экраны: показывают вид, заказ не оформляют */
  cart() {
    const K = Kit, items = [this.last, this.last === 'staryy-kedr' ? 'yantar' : 'staryy-kedr'].map(K.get), v = p => p.volumes[p.id === this.last ? this.vol : 1];
    return `<div class="wrap narrow"><h1>Корзина</h1><ul class="cart">${items.map(p => `<li style="${K.tint(p)}"><a href="${K.href(p)}">${K.photo(p)}</a><div><a class="nm" href="${K.href(p)}">${p.name}</a><span class="say">${v(p).ml} мл</span><b data-p="${v(p).price}">${K.rub(v(p).price)}</b></div><div class="qty"><button type="button" data-q="1" aria-label="Добавить ещё один">${K.icon.plus}</button><output>1</output><button type="button" data-q="-1" aria-label="Убрать один">${K.icon.minus}</button></div></li>`).join('')}</ul>
      <div class="total"><p><span>Итого</span><b></b></p><button class="btn" type="button">Оформить заказ</button><p class="say">Доставка рассчитывается после выбора адреса</p></div></div>`;
  },
  fav() { return `<div class="wrap"><h1>Избранное</h1><div class="grid">${['granat', 'tikhaya-voda', 'vanil-i-kofe', 'lavandovyy-vecher'].map(i => this.card(Kit.get(i)).replace('aria-pressed="false"', 'aria-pressed="true"')).join('')}</div></div>`; },
  help() {
    const K = Kit;
    return `<div class="wrap"><h1>Что вам приятнее?</h1><p class="lead">Выберите характер, и мы покажем подходящие духи.</p><div class="moods">${Object.entries(K.groups).map(([k, g]) => `<a href="#/" data-mood="${k}" style="${K.tint(K.get(this.faces[k]))}">${K.photo(K.get(this.faces[k]), '', 1).replace(/data-ph="[^"]*"/, '')}<span><b>${g.t}</b>${g.d}</span></a>`).join('')}</div><a class="btn btn-2 any" href="#/" data-mood="">Не знаю, покажите всё</a></div>`;
  },
  search() { return `<div class="wrap"><h1>Поиск</h1><label class="find">${Kit.icon.search}<input type="search" placeholder="Название или запах" aria-label="Название или запах" autocomplete="off"></label><div id="res">${this.found('')}</div></div>`; },
  found(q) {
    const K = Kit, s = q.trim().toLowerCase(), l = K.all.filter(p => [p.name, p.feel, K.groups[p.group].t, ...K.allNotes(p).map(n => K.notes[n])].join(' ').toLowerCase().includes(s));
    if (!s) return `<h2>По запаху</h2><div class="smells">${Object.entries(K.notes).map(([k, t]) => `<button type="button" data-n="${t}">${K.noteImg(k)}${t}</button>`).join('')}</div>`;
    return l.length ? `<div class="grid">${l.map(this.card).join('')}</div>` : `<h2>Ничего не нашлось</h2><p class="lead">Проверьте, нет ли опечатки, или выберите запах.</p><button class="btn" type="button" data-n="">Показать запахи</button>`;
  },
  footer: () => `<footer class="foot"><b>Флёр</b><p>Духи, которые легко выбрать по описанию.</p><nav aria-label="Покупателям">${['Доставка и оплата', 'Возврат', 'О магазине', 'Контакты'].map(t => `<a href="#/" data-mock>${t}</a>`).join('')}</nav></footer>`,
  arrive() { if (this.jump) { this.jump = false; const l = document.getElementById('list'); if (l) scrollTo(0, l.offsetTop - document.querySelector('.cats').offsetHeight); } },

  sum: p => `<p class="sum"><b></b><span></span></p>`,
  product(p) {
    const K = Kit;
    return `<article class="prod"><div class="stage">${K.photo(p, '', 1)}${K.heart(p)}</div><div class="info"><h1>${p.name}</h1><p class="feel">${p.feel}</p>${K.volumes(p)}<h2>Как меняется за день</h2><ol class="pyramid">${K.pyramid(p)}</ol><p class="txt">${p.text}</p>${K.facts(p)}</div></article><div class="wrap">${K.similar(p)}</div>`;
  },

  after(p, pg) {
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], K = Kit;
    const paint = q => { document.body.style.cssText = typeof q === 'string' ? `--h:${K.groups[q].h};--hd:${K.groups[q].h};--k:1` : K.tint(q); };
    const watch = (root, sel, fn) => { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && fn(e.target)), { root, threshold: .6 }); $$(sel).forEach(e => io.observe(e)); };
    if (p) {
      this.last = p.id;
      const upd = () => { const i = $$('[name=vol]').findIndex(r => r.checked), v = p.volumes[i]; this.vol = i; $('.sum b').textContent = K.rub(v.price); $('.sum span').textContent = v.ml + ' мл'; };
      $('.vols').onchange = upd; upd(); return;
    }
    if (pg === 'cart') {
      paint(K.get(this.last)); const upd = () => { let s = 0; $$('.cart li').forEach(l => { const n = +l.querySelector('output').textContent, b = l.querySelector('[data-p]'); b.textContent = K.rub(b.dataset.p * n); s += b.dataset.p * n; }); $('.total b').textContent = K.rub(s); };
      $('.cart').onclick = e => { const b = e.target.closest('[data-q]'); if (!b) return; const o = b.parentNode.querySelector('output'); o.textContent = Math.max(1, +o.textContent + +b.dataset.q); upd(); }; upd(); return;
    }
    if (pg === 'help') { $('.wrap').onclick = e => { const a = e.target.closest('[data-mood]'); if (a) { this.g = a.dataset.mood; this.jump = true; } }; return; }
    if (pg === 'search') { const i = $('.find input'), res = $('#res'); i.oninput = () => res.innerHTML = this.found(i.value); res.onclick = e => { const b = e.target.closest('[data-n]'); if (b) { i.value = b.dataset.n; i.oninput(); scrollTo(0, 0); } }; return; }
    if (pg === 'fav') return;
    if (pg === 'feed') {
      const f = $('.feed'), s = $$('.slide'); let at = 0;
      watch(f, '.slide', e => { at = s.indexOf(e); paint(K.all[at]); $('.n').textContent = `${at + 1} из ${s.length}`; $$('.ud button').forEach((b, i) => b.disabled = i ? at === s.length - 1 : !at); });
      $('.ud').onclick = e => { const b = e.target.closest('button'); if (b) s[at + +b.dataset.step]?.scrollIntoView({ behavior: 'smooth' }); }; return;
    }
    const reel = $('.reel'), acts = $$('.act'), dots = $$('.dots i'), cats = $$('.cats button'); let at = 0;
    const color = () => paint(this.g || K.get(acts[at].dataset.id));
    watch(reel, '.act', e => { at = acts.indexOf(e); dots.forEach((d, i) => d.classList.toggle('on', i === at)); if (!this.g || scrollY < innerHeight / 2) paint(K.get(e.dataset.id)); });
    $('.dots').onclick = e => { const b = e.target.closest('button'); if (b) reel.scrollTo({ left: ((at + +b.dataset.step + acts.length) % acts.length) * reel.clientWidth, behavior: 'smooth' }); };
    const sel = () => cats.forEach(b => b.setAttribute('aria-pressed', b.dataset.g === this.g)); sel(); if (this.jump) color();
    $('.cats').onclick = e => { const b = e.target.closest('button'); if (!b) return; this.g = b.dataset.g; sel(); $('#list').innerHTML = this.list(); color(); const y = $('#list').offsetTop - $('.cats').offsetHeight; if (Math.abs(scrollY - y) > 4) scrollTo({ top: y, behavior: 'smooth' }); };
  },
};
