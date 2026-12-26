/* Витрина: застеклённый шкаф бутика. Духи стоят на полках, под каждой ценник. */
window.Theme = {
  id: 'vitrina', tab: [['Витрина', 'shelf']],
  card: p => `<article class="cell"><a href="${Kit.href(p)}">${Kit.photo(p)}<span class="tag"><b>${p.name}</b><span>${Kit.price(p)}</span></span></a>${Kit.heart(p)}</article>`,
  home() {
    const K = Kit, h = K.get('roza-v-shyolke');
    return `<section class="hero"><a href="${K.href(h)}">${K.photo(h, 'arch', 1)}<span class="plaque"><b>${h.name}</b><span>${h.feel}</span></span></a></section>
    <div class="cabinet">${Object.entries(K.groups).map(([k, g]) => `<section class="shelf"><header><h2>${g.t}</h2><p>${g.d}</p></header><div class="row">${K.all.filter(p => p.group === k).map(this.card).join('')}</div></section>`).join('')}</div>
    <section class="ask wrap"><h2>Не знаете, что выбрать?</h2><p>Ответьте на три вопроса, и мы покажем подходящие духи.</p><a class="btn" href="#/" data-mock>Подобрать аромат</a></section>`;
  },
  product(p) {
    const K = Kit;
    return `<article class="prod"><div class="stage">${K.photo(p, 'arch', 1)}${K.heart(p)}</div><div class="info"><p class="brand">${p.brand}</p><h1>${p.name}</h1><p class="feel">${p.feel}</p>${K.volumes(p)}<p class="txt">${p.text}</p>${K.facts(p)}<h2>Как раскрывается</h2><ol class="pyramid">${K.pyramid(p)}</ol></div></article><div class="wrap">${K.similar(p)}</div>`;
  },
};
