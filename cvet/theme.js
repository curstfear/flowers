/* Цвет: каждый аромат живёт в своём цвете, взятом с фотографии. Крупные буквы, плитка разной высоты. */
window.Theme = {
  id: 'cvet', tab: [['Все духи', 'grid']],
  card: p => `<article class="tile" style="${Kit.tint(p)}"><a href="${Kit.href(p)}"><b>${p.name}</b>${Kit.photo(p)}<span>${Kit.price(p)}</span></a>${Kit.heart(p)}</article>`,
  home() {
    const K = Kit, face = { fresh: 'limonnaya-roshcha', floral: 'roza-v-shyolke', warm: 'yantar', woody: 'imbirnyy-dym' };
    return `<h1 class="sr">Духи по характеру</h1><nav class="bands">${Object.entries(K.groups).map(([k, g]) => `<a href="#/" data-to="${k}" style="--h:${g.h};--k:1"><b>${g.t}</b><span>${g.d}</span>${K.photo(K.get(face[k]), '', 1)}</a>`).join('')}</nav>
    ${Object.entries(K.groups).map(([k, g]) => `<section class="set" id="g-${k}"><h2>${g.t}</h2><div class="wall">${K.all.filter(p => p.group === k).map(this.card).join('')}</div></section>`).join('')}`;
  },
  jump(k) { document.getElementById('g-' + k).scrollIntoView({ behavior: 'smooth' }); },
  product(p) {
    const K = Kit;
    return `<article class="prod"><div class="stage"><h1>${p.name}</h1>${K.photo(p, '', 1)}${K.heart(p)}</div><div class="info"><p class="feel">${p.feel}</p>${K.volumes(p)}<p class="txt">${p.text}</p><ol class="pyramid">${K.pyramid(p)}</ol>${K.facts(p)}</div></article><div class="wrap">${K.similar(p)}</div>`;
  },
};
