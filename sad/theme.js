/* Сад: выбор по знакомым запахам. Нажимаете на розу или лимон и видите духи, где они есть. */
window.Theme = {
  id: 'sad', tab: [['Запахи', 'flower']], on: ['rose', 'lychee'],
  card: p => `<article class="card"><a href="${Kit.href(p)}">${Kit.photo(p)}<b>${p.name}</b><span class="has">${[p.heart[0], p.top[0], p.base[0]].map(n => Kit.noteImg(n)).join('')}</span><span class="pr">${Kit.price(p)}</span></a>${Kit.heart(p)}</article>`,
  match() { return Kit.all.map(p => [p, Kit.allNotes(p).filter(n => this.on.includes(n)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]); },
  found() { const l = this.on.length ? this.match() : Kit.all; return `<h2>${this.on.length ? 'Подошли вам' : 'Все ароматы'}</h2><div class="grid">${l.map(this.card).join('')}</div>`; },
  bar() { const l = this.match(); return this.on.length && l.length ? `<span class="thumbs">${l.slice(0, 3).map(p => Kit.photo(p)).join('')}</span><span>Показать духи</span><b>${l.length}</b>` : ''; },
  home() {
    const order = ['rose', 'lemon', 'lavender', 'vanilla', 'pomegranate', 'jasmine', 'coffee', 'pear', 'cedar', 'lychee', 'moss', 'amber'];
    return `<section class="wrap pickers"><h1>Какие запахи вы любите?</h1><p class="lead">Выберите один или несколько, а мы найдём духи.</p><div class="garden">${order.map(n => `<button class="pick" type="button" data-n="${n}" aria-pressed="${this.on.includes(n)}"><span>${Kit.noteImg(n)}<i>${Kit.icon.check}</i></span>${Kit.notes[n]}</button>`).join('')}</div></section>
    <section class="wrap found" id="found">${this.found()}</section><a class="float" href="#/" data-to="found">${this.bar()}</a>`;
  },
  jump() { document.getElementById('found').scrollIntoView({ behavior: 'smooth' }); },
  after(p) {
    if (p) return; const f = document.querySelector('.float'), box = document.getElementById('found');
    document.querySelector('.garden').onclick = e => { const b = e.target.closest('.pick'); if (!b) return; const n = b.dataset.n; this.on = this.on.includes(n) ? this.on.filter(x => x !== n) : [...this.on, n]; box.innerHTML = this.found(); f.innerHTML = this.bar(); };
    new IntersectionObserver(([x]) => f.classList.toggle('off', x.isIntersecting || x.boundingClientRect.top < 0), { rootMargin: '0px 0px -30% 0px' }).observe(box);
  },
  product(p) {
    const K = Kit;
    return `<article class="prod"><div class="stage">${K.photo(p, 'petal', 1)}${K.heart(p)}</div><div class="info"><h1>${p.name}</h1><p class="feel">${p.feel}</p><ol class="pyramid">${K.pyramid(p)}</ol>${K.volumes(p)}<p class="txt">${p.text}</p>${K.facts(p)}</div></article><div class="wrap">${K.similar(p)}</div>`;
  },
};
