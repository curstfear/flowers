/* Вечер: цвет страницы берётся из фотографии. Главная обычная: герой, категории, сетка с ценами.
   Полноэкранное листание по одному аромату живёт отдельно, на #/feed. */
window.Theme = {
  id: 'vecher', tab: [['Главная', 'home']], g: '',
  heroes: ['roza-v-shyolke', 'tikhaya-voda', 'yantar', 'moh-posle-dozhdya'],
  faces: { fresh: 'grushevyy-sad', floral: 'lavandovyy-vecher', warm: 'yantar', woody: 'moh-posle-dozhdya' },
  card: p => `<article class="card" style="${Kit.tint(p)}"><a href="${Kit.href(p)}">${Kit.photo(p)}<b>${p.name}</b><span class="say">${p.feel}</span><span class="pr">${Kit.price(p)}</span></a>${Kit.heart(p)}</article>`,

  home() { return location.hash === '#/feed' ? this.feed() : this.main(); },
  main() {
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

  sum: p => `<p class="sum"><b></b><span></span></p>`,
  product(p) {
    const K = Kit;
    return `<article class="prod"><div class="stage">${K.photo(p, '', 1)}${K.heart(p)}</div><div class="info"><h1>${p.name}</h1><p class="feel">${p.feel}</p>${K.volumes(p)}<h2>Как меняется за день</h2><ol class="pyramid">${K.pyramid(p)}</ol><p class="txt">${p.text}</p>${K.facts(p)}</div></article><div class="wrap">${K.similar(p)}</div>`;
  },

  after(p) {
    const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], K = Kit;
    const paint = q => { document.body.style.cssText = typeof q === 'string' ? `--h:${K.groups[q].h};--hd:${K.groups[q].h};--k:1` : K.tint(q); };
    const watch = (root, sel, fn) => { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && fn(e.target)), { root, threshold: .6 }); $$(sel).forEach(e => io.observe(e)); };
    if (p) {
      const upd = () => { const i = $$('[name=vol]').findIndex(r => r.checked), v = p.volumes[i]; $('.sum b').textContent = K.rub(v.price); $('.sum span').textContent = v.ml + ' мл'; };
      $('.vols').onchange = upd; upd(); return;
    }
    if (location.hash === '#/feed') {
      document.body.classList.add('v-feed'); const f = $('.feed'), s = $$('.slide'); let at = 0;
      watch(f, '.slide', e => { at = s.indexOf(e); paint(K.all[at]); $('.n').textContent = `${at + 1} из ${s.length}`; $$('.ud button').forEach((b, i) => b.disabled = i ? at === s.length - 1 : !at); });
      $('.ud').onclick = e => { const b = e.target.closest('button'); if (b) s[at + +b.dataset.step]?.scrollIntoView({ behavior: 'smooth' }); }; return;
    }
    const reel = $('.reel'), acts = $$('.act'), dots = $$('.dots i'), cats = $$('.cats button'); let at = 0;
    const color = () => paint(this.g || K.get(acts[at].dataset.id));
    watch(reel, '.act', e => { at = acts.indexOf(e); dots.forEach((d, i) => d.classList.toggle('on', i === at)); if (!this.g || scrollY < innerHeight / 2) paint(K.get(e.dataset.id)); });
    $('.dots').onclick = e => { const b = e.target.closest('button'); if (b) reel.scrollTo({ left: ((at + +b.dataset.step + acts.length) % acts.length) * reel.clientWidth, behavior: 'smooth' }); };
    const sel = () => cats.forEach(b => b.setAttribute('aria-pressed', b.dataset.g === this.g)); sel();
    $('.cats').onclick = e => { const b = e.target.closest('button'); if (!b) return; this.g = b.dataset.g; sel(); $('#list').innerHTML = this.list(); color(); const y = $('#list').offsetTop - $('.cats').offsetHeight; if (Math.abs(scrollY - y) > 4) scrollTo({ top: y, behavior: 'smooth' }); };
  },
};
