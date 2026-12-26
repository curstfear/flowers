/* Вечер: один аромат на весь экран, листаете вверх. Цвет экрана берётся из самой фотографии. */
window.Theme = {
  id: 'vecher', tab: [['Листать', 'cards']],
  card: p => `<article class="card" style="${Kit.tint(p)}"><a href="${Kit.href(p)}">${Kit.photo(p)}<b>${p.name}</b><span>${Kit.price(p)}</span></a></article>`,
  home() {
    const K = Kit, l = K.all;
    return `<div class="feed" data-scroll>${l.map((p, i) => `<section class="slide" id="s-${p.id}" style="${K.tint(p)}"><a class="pic" href="${K.href(p)}" tabindex="-1" aria-hidden="true">${K.photo(p, '', i < 2)}</a><div class="cap"><h2>${p.name}</h2><p>${p.feel}</p><div class="go"><a class="btn" href="${K.href(p)}">Подробнее<span>${K.price(p)}</span></a>${K.heart(p)}</div></div></section>`).join('')}</div>
    <nav class="jump" aria-label="Виды ароматов">${Object.entries(K.groups).map(([k, g]) => `<a href="#/" data-to="${k}">${g.t}</a>`).join('')}</nav>`;
  },
  jump(k) { document.getElementById('s-' + Kit.all.find(p => p.group === k).id).scrollIntoView({ behavior: 'smooth' }); },
  after(p) {
    if (p) return; const nav = [...document.querySelectorAll('.jump a')], feed = document.querySelector('.feed');
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const q = Kit.get(e.target.id.slice(2)); document.body.style.cssText = Kit.tint(q); nav.forEach(a => a.toggleAttribute('aria-current', a.dataset.to === q.group)); nav.find(a => a.dataset.to === q.group).scrollIntoView({ inline: 'center', block: 'nearest' }); }), { root: feed, threshold: .6 });
    feed.querySelectorAll('.slide').forEach(s => io.observe(s));
  },
  product(p) {
    const K = Kit;
    return `<article class="prod"><div class="stage">${K.photo(p, '', 1)}</div><div class="info"><h1>${p.name}</h1><p class="feel">${p.feel}</p>${K.volumes(p)}<p class="txt">${p.text}</p><h2>Как меняется за день</h2><ol class="pyramid">${K.pyramid(p)}</ol>${K.facts(p)}</div></article><div class="wrap">${K.similar(p)}</div>`;
  },
};
