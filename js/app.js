/* Lury Eventos: navegação, animações e interações */
(() => {
'use strict';
gsap.registerPlugin(ScrollTrigger, Flip);
ScrollTrigger.config({ ignoreMobileResize: true });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CALMO = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MOUSE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const limita = gsap.utils.clamp;
const svgNS = 'http://www.w3.org/2000/svg';
let ultimo = { x: innerWidth / 2, y: innerHeight / 2 };
addEventListener('pointerdown', e => { ultimo = { x: e.clientX, y: e.clientY }; }, true);

/* ---------- seletor: a pílula desliza até a opção escolhida ---------- */
class Seg {
  constructor(el) {
    this.el = el;
    this.ops = $$(':scope>.op', el);
    this.topo = document.createElement('div');
    this.topo.className = 'seg-topo';
    this.topo.setAttribute('aria-hidden', 'true');
    this.clones = this.ops.map(o => {
      const c = document.createElement('span');
      c.className = 'op'; c.innerHTML = o.innerHTML;
      this.topo.append(c); return c;
    });
    el.append(this.topo);
    this.i = Math.max(0, this.ops.findIndex(o => o.getAttribute('aria-pressed') === 'true'));
    this.e = { l: 0, r: 0, p: 5 };
    this.ops.forEach((o, i) => {
      o.addEventListener('click', () => { if (o.dataset.v) this.vai(i, true); });
      if (MOUSE) {
        o.addEventListener('pointerenter', () => this.sobre(i, true));
        o.addEventListener('pointerleave', () => this.sobre(i, false));
      }
    });
    new ResizeObserver(() => this.vai(this.i, false, true)).observe(el);
  }
  sobre(i, on) {
    this.ops[i].classList.toggle('sobre', on);
    this.clones[i].classList.toggle('sobre', on);
    if (i === this.i) gsap.to(this.e, { p: on ? 8 : 5, duration: .35, ease: 'back.out(3)', onUpdate: () => this.pinta(), overwrite: 'auto' });
  }
  pinta() {
    const { l, r, p } = this.e, w = this.el.offsetWidth;
    this.topo.style.clipPath = `inset(${p}px ${w - r + (p - 5)}px ${p}px ${l + (p - 5)}px round 99px)`;
  }
  vai(i, avisa, seco) {
    const o = this.ops[i]; if (!o) return;
    const mudou = i !== this.i, antes = this.e.l;
    this.i = i;
    this.ops.forEach(b => { if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', b === o); });
    const conta = () => { if (avisa && mudou) this.el.dispatchEvent(new CustomEvent('troca', { detail: o.dataset.v })); };
    if (!this.el.offsetWidth) return conta();
    this.ops.forEach((b, k) => { this.clones[k].style.width = b.offsetWidth + 'px'; });
    const l = o.offsetLeft, r = l + o.offsetWidth;
    gsap.killTweensOf(this.e, 'l,r');
    if (seco || CALMO) { this.e.l = l; this.e.r = r; this.pinta(); }
    else {
      const dir = l > antes, rapido = { duration: .34, ease: 'power3.out' }, lento = { duration: .72, ease: 'back.out(1.5)' };
      const up = () => this.pinta();
      gsap.to(this.e, { r, ...(dir ? rapido : lento), onUpdate: up });
      gsap.to(this.e, { l, ...(dir ? lento : rapido), onUpdate: up });
    }
    const cx = this.el.closest('.rola');
    if (cx && !seco) cx.scrollTo({ left: o.offsetLeft - cx.clientWidth / 2 + o.offsetWidth / 2, behavior: CALMO ? 'auto' : 'smooth' });
    conta();
  }
  valor(v) { this.vai(this.ops.findIndex(o => o.dataset.v === v), true); }
}

/* ---------- a bolinha: pêndulo de verdade dentro do U ---------- */
class Bola {
  constructor(svg) {
    this.svg = svg; this.b = $('.bola', svg);
    this.R = 230; this.cx = 360; this.cy = 470;
    this.meio = Math.PI * this.R / 2; this.max = this.meio + 40;
    this.s = -this.max; this.v = 0; this.tilt = 0; this.alvo = 0; this.mexeu = -9; this.t = 0;
    this.pt = null;
    if (CALMO) { this.s = -170; this.poe(); return; }
    this.poe();
    addEventListener('pointermove', e => this.mouse(e), { passive: true });
    this.b.style.cursor = 'pointer';
    this.b.addEventListener('pointerdown', () => this.chuta((this.s > 0 ? -1 : 1) * 1500));
    let y = scrollY;
    addEventListener('scroll', () => { if (this.on) this.v += limita(-90, 90, (scrollY - y) * 2.2); y = scrollY; }, { passive: true });
    new IntersectionObserver(([x]) => { this.on = x.isIntersecting; if (this.on) { this.ant = 0; requestAnimationFrame(t => this.passo(t)); } }).observe(svg);
  }
  pos() {
    const a = Math.abs(this.s), g = Math.sign(this.s);
    if (a <= this.meio) { const o = this.s / this.R; return [this.cx + this.R * Math.sin(o), this.cy + this.R * Math.cos(o), o]; }
    return [this.cx + g * this.R, this.cy - (a - this.meio), g * Math.PI / 2];
  }
  poe() { const [x, y] = this.pos(); this.b.setAttribute('cx', x); this.b.setAttribute('cy', y); }
  chuta(v) { this.v += v; }
  mouse(e) {
    if (!this.on) return;
    this.mexeu = this.t; this.alvo = limita(-.75, .75, (e.clientX / innerWidth - .5) * 1.5);
    const m = this.svg.getScreenCTM(); if (!m) return;
    const x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d, agora = e.timeStamp;
    if (this.pt) {
      const [bx, by, o] = this.pos(), dt = Math.max(8, agora - this.pt[2]) / 1000;
      if (Math.hypot(x - bx, y - by) < 82) this.v = limita(-2100, 2100, this.v * .6 + ((x - this.pt[0]) / dt * Math.cos(o) - (y - this.pt[1]) / dt * Math.sin(o)) * .55);
    }
    this.pt = [x, y, agora];
  }
  passo(t) {
    if (!this.on) return;
    const dt = Math.min(.032, this.ant ? (t - this.ant) / 1000 : .016); this.ant = t; this.t += dt;
    const alvo = this.t - this.mexeu > 2.2 ? .5 * Math.sin(this.t * 1.9) : this.alvo;
    this.tilt += (alvo - this.tilt) * Math.min(1, dt * 4);
    const o = this.pos()[2];
    this.v += -1650 * Math.sin(o - this.tilt) * dt; this.v *= Math.exp(-.55 * dt); this.s += this.v * dt;
    if (Math.abs(this.s) > this.max) { this.s = Math.sign(this.s) * this.max; this.v *= -.45; }
    this.poe();
    requestAnimationFrame(k => this.passo(k));
  }
}

/* ---------- utilidades ---------- */
function palavras(el) {
  if (el._p) return el._p;
  const saida = [];
  (function anda(n) {
    [...n.childNodes].forEach(c => {
      if (c.nodeType === 1) return anda(c);
      if (c.nodeType !== 3) return;
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(p => {
        if (!p.trim()) return f.append(p ? ' ' : '');
        const a = document.createElement('span'), b = document.createElement('span');
        a.className = 'pl'; b.textContent = p; a.append(b); f.append(a); saida.push(b);
      });
      c.replaceWith(f);
    });
  })(el);
  return el._p = saida;
}
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };

/* ---------- monta o que vem de dados.js ---------- */
const evento = id => EVENTOS.find(e => e.id === id);
const fim = $('.trilho-fim');
EVENTOS.filter(e => e.top).forEach(e => fim.before(el(`<button type="button" class="tev" data-ev="${e.id}"><figure><img src="assets/eventos/${e.id}.webp" alt="Equipe Lury: ${e.nome}" loading="lazy" draggable="false"></figure><div><h3>${e.nome}</h3><p>${e.txt.replace('&', '&amp;')}</p></div></button>`)));
const CORES = ['var(--coral)', 'var(--verde)', 'var(--off)'];
EVENTOS.forEach((e, i) => $('.grade').append(el(`<button type="button" class="ev ${e.tam} ${e.cor ? 'cor' : ''}" data-ev="${e.id}" data-flip-id="${e.id}" style="--c:${CORES[i % 3]}"><img src="assets/eventos/${e.id}.webp" alt="" loading="lazy" draggable="false"><span class="ev-tx">${e.nome}</span></button>`)));
$('.grade').append(el('<a class="ev ev-vaga" data-flip-id="vaga" href="#/contato"><span>O próximo é o seu?</span></a>'));
const marcas = $('[data-marcas]');
$$('li', marcas).forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); marcas.append(c); });

const segs = new Map($$('[data-seg]').map(s => [s, new Seg(s)]));
const nav = segs.get($('.nav'));

/* ---------- botões: onda sai de onde o mouse entrou ---------- */
$$('.btn').forEach(b => b.addEventListener('pointerenter', e => {
  const r = b.getBoundingClientRect();
  b.style.setProperty('--mx', e.clientX - r.left + 'px'); b.style.setProperty('--my', e.clientY - r.top + 'px');
}));

/* ---------- figurinhas: balançam e podem ser arrastadas ---------- */
$$('.fig').forEach(f => {
  f.draggable = false;
  if (CALMO) return;
  const treme = () => { if (!f._t?.isActive() && !f.classList.contains('pega')) f._t = gsap.timeline().to(f, { rotation: 5, scale: 1.03, duration: .14 }).to(f, { rotation: 0, scale: 1, duration: 1.1, ease: 'elastic.out(1.1,.32)' }); };
  f.addEventListener(MOUSE ? 'pointerenter' : 'click', treme);
  if (!MOUSE || !('solta' in f.dataset)) return;
  f.addEventListener('pointerdown', e => {
    e.preventDefault(); f.setPointerCapture(e.pointerId); f.classList.add('pega'); f._t?.kill();
    const x0 = e.clientX - gsap.getProperty(f, 'x'), y0 = e.clientY - gsap.getProperty(f, 'y');
    const gira = gsap.quickTo(f, 'rotation', { duration: .3 });
    gsap.to(f, { scale: 1.08, duration: .25 });
    const move = v => { gsap.set(f, { x: v.clientX - x0, y: v.clientY - y0 }); gira(limita(-22, 22, v.movementX * 1.6)); };
    const larga = () => {
      f.removeEventListener('pointermove', move); f.classList.remove('pega');
      gsap.to(f, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.3, ease: 'elastic.out(1,.45)', overwrite: true });
    };
    f.addEventListener('pointermove', move);
    f.addEventListener('lostpointercapture', larga, { once: true });
  });
});

/* ---------- abertura: contratar ou trabalhar ---------- */
const hero = $('.hero'), cena = $('.cena svg'), bola = new Bola(cena);
let modo = 'contratar';
function textoHero(m) {
  const d = ABERTURA[m];
  $('h1', hero).innerHTML = d.linhas.map(l => `<span class="l"><span>${l}</span></span> `).join('');
  $('.lead', hero).textContent = d.txt;
  [['[data-cta1]', d.c1], ['[data-cta2]', d.c2]].forEach(([s, [t, h]]) => { const a = $(s, hero); a.textContent = t; a.href = h; });
}
function pessoaHero(m, seco) {
  $$('.pessoa', cena).forEach(p => {
    const on = p.dataset.m === m;
    gsap.killTweensOf(p);
    if (seco || CALMO) gsap.set(p, { y: on ? 0 : 760, autoAlpha: on ? 1 : 0 });
    else if (on) gsap.fromTo(p, { y: 760, autoAlpha: 1 }, { y: 0, duration: .95, delay: .22, ease: 'back.out(1.25)' });
    else gsap.to(p, { y: 760, duration: .38, ease: 'power2.in', onComplete: () => gsap.set(p, { autoAlpha: 0 }) });
  });
}
textoHero(modo); pessoaHero(modo, true);
$('[data-seg-hero]').addEventListener('troca', e => {
  modo = e.detail; hero.dataset.modo = modo;
  segForm.valor(modo);
  pessoaHero(modo);
  if (CALMO) return textoHero(modo);
  bola.chuta(modo === 'trabalhar' ? 1500 : -1500);
  gsap.to('.cena-linhas', { stroke: modo === 'trabalhar' ? '#FF785B' : '#78D9CC', duration: .6 });
  gsap.to('.cena .bola', { fill: modo === 'trabalhar' ? '#78D9CC' : '#FF785B', duration: .6 });
  gsap.to('.hero h1 .l>span', { yPercent: -110, duration: .3, stagger: .035, ease: 'power2.in', overwrite: true, onComplete() {
    textoHero(modo);
    gsap.from('.hero h1 .l>span', { yPercent: 115, duration: .75, stagger: .06, ease: 'power4.out' });
    gsap.from('.hero .lead', { opacity: 0, duration: .5 });
  } });
});

/* ---------- colunas que abrem ---------- */
$$('.cols--abre').forEach(c => {
  const cs = $$('.col', c), abre = x => cs.forEach(k => { k.classList.toggle('on', k === x); k.setAttribute('aria-expanded', k === x); });
  cs.forEach(k => { k.addEventListener('click', () => abre(k)); k.addEventListener('focus', () => k.matches(':focus-visible') && abre(k)); if (MOUSE) k.addEventListener('pointerenter', () => abre(k)); });
});

/* ---------- looks ---------- */
const lk = $('[data-looks]'), palco = $('.palco', lk);
let genero = 'f', lookAtual, lookPedido = '';
function poeLook(i) {
  lookAtual = LOOKS[genero][i];
  $$('.look', palco).forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
  $('.look-pe h3', lk).textContent = lookAtual.nome; $('.look-pe p', lk).textContent = lookAtual.txt;
}
function montaLooks(i = 0) {
  palco.replaceChildren(...LOOKS[genero].map((l, k) => {
    const b = el(`<button type="button" class="look ${l.c}" aria-label="${l.nome}"><img src="assets/looks/${l.img}.webp" alt="" draggable="false"></button>`);
    b.addEventListener('click', () => poeLook(k));
    if (MOUSE) b.addEventListener('pointerenter', () => poeLook(k));
    return b;
  }));
  poeLook(i);
}
montaLooks(1);
$('[data-seg]', lk).addEventListener('troca', e => {
  const i = LOOKS[genero].indexOf(lookAtual);
  if (CALMO) { genero = e.detail; return montaLooks(i); }
  gsap.to($$('.look img', palco), { y: 60, autoAlpha: 0, duration: .22, stagger: .03, ease: 'power2.in', onComplete() {
    genero = e.detail; montaLooks(i);
    gsap.from($$('.look img', palco), { y: 160, autoAlpha: 0, duration: .8, stagger: .06, ease: 'back.out(1.5)', clearProps: 'transform,opacity,visibility' });
  } });
});
$('[data-look-cta]').addEventListener('click', () => { lookPedido = `${lookAtual.nome} (${genero === 'f' ? 'feminino' : 'masculino'})`; modoForm('contratar'); papel(); });

/* ---------- dúvidas ---------- */
const dv = $('[data-duvidas]'), boca = $('.duv-boca .fig');
$$('.perg>button', dv).forEach((b, i) => {
  const r = b.nextElementSibling; r.id = 'resp-' + i; b.setAttribute('aria-controls', r.id);
  b.addEventListener('click', () => {
    const abre = b.getAttribute('aria-expanded') !== 'true';
    $$('.perg>button', dv).forEach(x => x.setAttribute('aria-expanded', x === b && abre));
    if (abre && !CALMO) gsap.timeline({ overwrite: true }).to(boca, { scaleY: .72, scaleX: 1.05, duration: .1, repeat: 7, yoyo: true, ease: 'sine.inOut' }).to(boca, { scaleX: 1, scaleY: 1, duration: .6, ease: 'elastic.out(1,.4)' });
  });
});
$('input', dv).addEventListener('input', e => {
  const q = semAcento(e.target.value.trim()); let n = 0;
  $$('.perg', dv).forEach(p => { const ok = semAcento(p.textContent).includes(q); p.hidden = !ok; n += ok; });
  $('.pergs-nada', dv).hidden = n > 0;
  ScrollTrigger.refresh();
});

/* ---------- filtro dos eventos ---------- */
const grade = $('.grade'), conta = $('.filtros .cont');
const contaEv = n => { conta.textContent = n + (n === 1 ? ' evento' : ' eventos'); };
contaEv(EVENTOS.length);
$('[data-filtro]').addEventListener('troca', e => {
  const cs = $$('.ev[data-ev]', grade), est = Flip.getState($$('.ev', grade)); let n = 0;
  cs.forEach(c => { const ok = e.detail === 'todos' || evento(c.dataset.ev).cat === e.detail; c.style.display = ok ? '' : 'none'; n += ok; });
  contaEv(n);
  const topo = grade.getBoundingClientRect().top;
  if (topo < 0) scrollTo({ top: scrollY + topo - 110 });
  if (!CALMO) Flip.from(est, { duration: .7, ease: 'power3.inOut', stagger: .015, absoluteOnLeave: true,
    onEnter: x => gsap.fromTo(x, { scale: .6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .55, ease: 'back.out(1.6)', clearProps: 'transform,opacity,visibility' }),
    onLeave: x => gsap.to(x, { scale: .6, autoAlpha: 0, duration: .3, onComplete: () => gsap.set(x, { clearProps: 'transform,opacity,visibility' }) }),
    onComplete: () => ScrollTrigger.refresh() });
  else ScrollTrigger.refresh();
});

/* ---------- detalhe do evento ---------- */
const dlg = $('dialog'), dentro = $('.dlg', dlg);
let volta;
function abreEv(b) {
  const e = evento(b.dataset.ev); volta = b;
  const im = $('img', dlg); im.src = `assets/eventos/${e.id}.webp`; im.alt = 'Equipe da Lury em ' + e.nome;
  $('h2', dlg).textContent = e.nome; $('.lead', dlg).textContent = e.txt;
  $('ul', dlg).replaceChildren(...e.serv.map(s => Object.assign(document.createElement('li'), { textContent: s })));
  dlg.showModal(); $('.cursor').classList.remove('on');
  if (CALMO) return;
  const r = dentro.getBoundingClientRect(), p = `${ultimo.x - r.left}px ${ultimo.y - r.top}px`;
  gsap.fromTo(dentro, { clipPath: `circle(0px at ${p})` }, { clipPath: `circle(${Math.hypot(r.width, r.height) * 1.1}px at ${p})`, duration: .75, ease: 'power3.inOut', clearProps: 'clipPath' });
  gsap.from($$('.dlg-tx>*', dlg), { y: 26, opacity: 0, duration: .5, stagger: .06, delay: .35, ease: 'power3.out', clearProps: 'transform,opacity' });
}
function fechaEv() {
  if (!dlg.open) return;
  const f = () => { dlg.close(); gsap.set(dentro, { clearProps: 'clipPath' }); volta?.focus({ preventScroll: true }); };
  if (CALMO) return f();
  const r = dentro.getBoundingClientRect(), p = `${r.width / 2}px ${r.height / 2}px`;
  gsap.fromTo(dentro, { clipPath: `circle(${r.width * .75}px at ${p})` }, { clipPath: `circle(0px at ${p})`, duration: .35, ease: 'power3.in', onComplete: f });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ev]'); if (b) abreEv(b); });
$('.fecha', dlg).addEventListener('click', fechaEv);
dlg.addEventListener('cancel', e => { e.preventDefault(); fechaEv(); });
dlg.addEventListener('click', e => { if (e.target === dlg) fechaEv(); });
$('.btn', dlg).addEventListener('click', () => { volta = null; modoForm('contratar'); dlg.close(); });

if (MOUSE && !CALMO) {
  const c = $('.cursor'), x = gsap.quickTo(c, 'x', { duration: .35, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: .35, ease: 'power3' });
  addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); c.classList.toggle('on', !dlg.open && !!e.target.closest?.('[data-ev]')); }, { passive: true });
}

/* ---------- guia de fotos ---------- */
const guia = $('[data-guia]');
gsap.set($('img[data-g=evite]', guia), { autoAlpha: 0 });
$('[data-seg]', guia).addEventListener('troca', e => {
  $$('ul[data-g]', guia).forEach(u => u.classList.toggle('on', u.dataset.g === e.detail));
  $$('img[data-g]', guia).forEach(i => {
    const on = i.dataset.g === e.detail;
    if (CALMO) return gsap.set(i, { autoAlpha: on ? 1 : 0 });
    gsap.to(i, on ? { autoAlpha: 1, rotation: 0, scale: 1, duration: .8, ease: 'back.out(1.8)', startAt: { rotation: e.detail === 'pode' ? 120 : -120, scale: .6 }, overwrite: true } : { autoAlpha: 0, rotation: e.detail === 'pode' ? -60 : 60, scale: .6, duration: .25, overwrite: true });
  });
  if (!CALMO) gsap.from($$('ul.on li', guia), { x: 70, opacity: 0, duration: .55, stagger: .09, ease: 'power3.out', clearProps: 'transform,opacity' });
});

/* ---------- contato: o pedido se escreve sozinho no papel ---------- */
const segForm = segs.get($('[data-seg-form]')), dl = $('.papel dl'), feito = $('.feito');
const forms = Object.fromEntries($$('[data-form]').map(f => [f.dataset.form, f]));
let modoF = 'contratar', qtd = 4;
const dataBR = v => v ? v.split('-').reverse().join('/') : '';
function linhasPedido() {
  const f = new FormData(forms[modoF]), g = k => (f.get(k) || '').trim(), t = k => f.getAll(k).join(', ');
  return modoF === 'contratar'
    ? [['Nome', g('Nome')], ['Empresa', g('Empresa')], ['E-mail', g('E-mail')], ['Data', dataBR(g('Data'))], ['Cidade', g('Cidade')], ['Serviços', t('Serviços')], ['Equipe', qtd + (qtd === 1 ? ' pessoa' : ' pessoas')], ...(lookPedido ? [['Look', lookPedido]] : []), ['Detalhes', g('Detalhes')]]
    : [['Nome', g('Nome')], ['Cidade', g('Cidade')], ['E-mail', g('E-mail')], ['Instagram', g('Instagram')], ['Funções', t('Funções')], ['Idiomas', ['Português', ...f.getAll('Idiomas')].join(', ')], ['Experiência', g('Experiência')]];
}
let caneta;
function papel(anima) {
  dl.replaceChildren(...linhasPedido().map(([k, v]) => { const d = el('<div><dt></dt><dd></dd></div>'); d.firstChild.textContent = k; d.lastChild.textContent = v; return d; }));
  if (anima && !CALMO && !caneta?.isActive()) caneta = gsap.timeline().to('.papel .caneta', { x: -16, y: -9, rotation: -5, duration: .09, repeat: 3, yoyo: true }).to('.papel .caneta', { x: 0, y: 0, rotation: 0, duration: .2 });
}
function modoForm(m) { segForm.valor(m); if (modoF !== m) trocaForm(m); }
function trocaForm(m) {
  modoF = m;
  Object.entries(forms).forEach(([k, f]) => { f.hidden = k !== m; });
  $('[data-papel-t]').textContent = m === 'contratar' ? 'Pedido de orçamento' : 'Meu perfil';
  feito.classList.remove('on'); papel();
  if (!CALMO && atual === 'contato') {
    gsap.from($$('.cp', forms[m]), { y: 34, opacity: 0, duration: .5, stagger: .035, ease: 'power3.out', clearProps: 'transform,opacity' });
    gsap.fromTo('.papel', { rotation: -7 }, { rotation: 0, duration: 1.1, ease: 'elastic.out(1,.4)' });
  }
}
$('[data-seg-form]').addEventListener('troca', e => trocaForm(e.detail));
$$('[data-modo-ir]').forEach(a => a.addEventListener('click', () => modoForm(a.dataset.modoIr)));
$$('[data-p]').forEach(b => b.addEventListener('click', () => {
  qtd = limita(1, 500, qtd + +b.dataset.p); const o = $('[data-qtd]'); o.textContent = qtd;
  if (!CALMO) gsap.fromTo(o, { y: -8 * b.dataset.p, opacity: .3 }, { y: 0, opacity: 1, duration: .3, ease: 'back.out(3)' });
  papel(true);
}));
const certo = i => i.checkValidity() && (i.type !== 'email' || /\S+@\S+\.\S{2,}/.test(i.value));
Object.values(forms).forEach(f => {
  $$('[required]', f).forEach((i, n) => { const er = i.parentElement.querySelector('.erro'); er.id = i.id + '-erro'; });
  f.addEventListener('input', e => { const c = e.target.closest('.cp.ruim'); if (c && certo(e.target)) { c.classList.remove('ruim'); e.target.removeAttribute('aria-invalid'); } feito.classList.remove('on'); papel(true); });
  f.addEventListener('submit', e => {
    e.preventDefault();
    const ruins = $$('[required]', f).filter(i => !certo(i));
    $$('[required]', f).forEach(i => { const r = ruins.includes(i); i.closest('.cp').classList.toggle('ruim', r); if (r) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', i.id + '-erro'); } });
    if (ruins.length) return ruins[0].focus();
    const corpo = linhasPedido().filter(l => l[1]).map(l => l.join(': ')).join('\n');
    const assunto = modoF === 'contratar' ? 'Pedido de orçamento pelo site' : 'Quero entrar no casting';
    $('[data-mail]').href = `mailto:contato@luryeventos.com.br?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
    feito._txt = corpo; feito.classList.add('on'); feito.focus({ preventScroll: true });
    feito.scrollIntoView({ block: 'center', behavior: CALMO ? 'auto' : 'smooth' });
    if (!CALMO) { gsap.from(feito, { scale: .9, opacity: 0, duration: .6, ease: 'back.out(2)' }); gsap.timeline().to('.papel', { y: -26, rotation: 5, duration: .25 }).to('.papel', { y: 0, rotation: 0, duration: 1, ease: 'elastic.out(1,.4)' }); }
  });
});
$('[data-copia]').addEventListener('click', async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(feito._txt); }
  catch { const t = document.createElement('textarea'); t.value = feito._txt; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
  b.textContent = 'Texto copiado'; setTimeout(() => { b.textContent = 'Copiar texto'; }, 2200);
});
papel();

/* ---------- animações de rolagem, por página ---------- */
let ctx;
const mm = () => gsap.matchMedia();
function comum(pg) {
  $$('h2', pg).forEach(h => {
    if (h.classList.contains('sr')) return;
    gsap.from(palavras(h), { yPercent: 112, rotation: 6, duration: .85, stagger: .035, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
  $$('svg.linhas-abs', pg).forEach(s => {
    if (!$('[data-traco]', s)) return;
    if (s.closest('.ab')) gsap.fromTo(s, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'power2.inOut' });
    else gsap.fromTo(s, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: s.parentElement, start: 'top 70%', end: 'bottom 90%', scrub: .5 } });
  });
  $$('.fecho .fig-w', pg).forEach(f => gsap.from(f, { yPercent: 62, ease: 'none', scrollTrigger: { trigger: f.closest('.fecho'), start: 'top 80%', end: 'bottom 98%', scrub: .5 } }));
  $$('.cols', pg).forEach(c => mm().add({ g: '(min-width:901px)', p: '(max-width:900px)' }, k => {
    $$('.col', c).forEach((x, i) => gsap.from(x, k.conditions.g
      ? { yPercent: i % 2 ? -101 : 101, ease: 'none', scrollTrigger: { trigger: c, start: 'top 100%', end: `top ${64 - i * 4}%`, scrub: .5 } }
      : { xPercent: i % 2 ? 40 : -40, ease: 'none', scrollTrigger: { trigger: x, start: 'top 100%', end: 'top 74%', scrub: .5 } }));
  }));
  const ab = $('.ab', pg);
  if (ab) {
    gsap.from(palavras($('h1', ab)), { yPercent: 115, rotation: 6, duration: .9, stagger: .04, delay: .12, ease: 'power4.out' });
    gsap.from($$('.ab-tx .lead,.ab-tx .btn', ab), { opacity: 0, y: 20, duration: .6, stagger: .08, delay: .5 });
    gsap.from($('.fig-w', ab), { yPercent: 70, rotation: 14, duration: 1.1, delay: .2, ease: 'back.out(1.3)' });
    gsap.to($('.ab-tx', ab), { y: 90, ease: 'none', scrollTrigger: { trigger: ab, start: 'top top', end: 'bottom top', scrub: true } });
  }
}
const PAG = {
  inicio(pg) {
    gsap.from('.hero h1 .l>span', { yPercent: 115, duration: .95, stagger: .08, delay: .1, ease: 'power4.out' });
    $$('.cena-linhas path').forEach((p, i) => { const n = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: n, strokeDashoffset: n }, { strokeDashoffset: 0, duration: 1.7, delay: i * .09, ease: 'power2.inOut' }); });
    const u = $('.cena .u'), n = u.getTotalLength();
    gsap.fromTo(u, { strokeDasharray: n + 2, strokeDashoffset: n + 2 }, { strokeDashoffset: 0, duration: .9, ease: 'power3.inOut', clearProps: 'strokeDasharray,strokeDashoffset' });
    gsap.fromTo('.cena .bola', { attr: { r: 0 } }, { attr: { r: 47 }, duration: .5, delay: .7, ease: 'back.out(2)', onStart() { bola.s = -bola.max; bola.v = 0; } });
    const p = $(`.pessoa[data-m=${modo}]`); gsap.fromTo(p, { y: 760 }, { y: 0, duration: 1.05, delay: .55, ease: 'back.out(1.2)' });
    gsap.to('.hero-txt', { y: -70, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    if (MOUSE) {
      const l = $('.cena-linhas'), qx = gsap.quickTo(l, 'x', { duration: .9, ease: 'power3' }), qy = gsap.quickTo(l, 'y', { duration: .9, ease: 'power3' });
      const f = e => { qx((e.clientX / innerWidth - .5) * -46); qy((e.clientY / innerHeight - .5) * -26); };
      hero.addEventListener('pointermove', f); ctx.add(() => () => hero.removeEventListener('pointermove', f));
    }
    // manifesto
    const mt = { trigger: '.manif', start: 'top 90%', end: 'top 45%', scrub: .5 };
    gsap.from('.manif-pl', { xPercent: -78, ease: 'none', scrollTrigger: mt });
    gsap.from(palavras($('[data-palavras]')), { opacity: .12, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.manif', start: 'top 52%', end: 'top -8%', scrub: .4 } });
    const c = $('[data-conta]'), o = { v: 1 };
    gsap.to(o, { v: 27, duration: 1.4, ease: 'power2.out', onUpdate: () => { c.textContent = Math.round(o.v); }, scrollTrigger: { trigger: c, start: 'top 85%' } });
    // trilho
    mm().add('(min-width:901px)', () => {
      const fila = $('.trilho-fila'), d = () => Math.max(0, fila.scrollWidth - innerWidth);
      gsap.to(fila, { x: () => -d(), ease: 'none', scrollTrigger: { trigger: '.trilho-pin', start: 'top top', end: () => '+=' + d(), pin: true, scrub: .5, invalidateOnRefresh: true, anticipatePin: 1 } });
      gsap.fromTo('.trilho-linhas', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.trilho', start: 'top 60%', end: () => '+=' + (d() + innerHeight * .6), scrub: .5 } });
      const g = gsap.quickTo('.tev', 'rotation', { duration: .5, ease: 'power3' });
      ScrollTrigger.create({ trigger: '.trilho-pin', start: 'top top', end: () => '+=' + d(), onUpdate: s => { g(limita(-3.5, 3.5, s.getVelocity() / -700)); clearTimeout(g.t); g.t = setTimeout(() => g(0), 90); } });
    });
    gsap.from('.fita', { scaleX: 0, transformOrigin: '0 50%', duration: .5, ease: 'power3.inOut', scrollTrigger: { trigger: '.fita', start: 'top 85%' } });
    // passos
    const ps = $$('.passo');
    ps.forEach((x, i) => {
      gsap.from($('.num', x), { yPercent: 60, opacity: 0, duration: .8, ease: 'back.out(1.6)', scrollTrigger: { trigger: x, start: 'top 72%' } });
      if (i < ps.length - 1) gsap.to(x, { scale: .9 + i * .025, ease: 'none', scrollTrigger: { trigger: ps[i + 1], start: 'top 85%', end: 'top 20%', scrub: true } });
    });
    gsap.from($$('.look'), { yPercent: 100, duration: .9, stagger: .07, ease: 'power4.out', clearProps: 'transform', scrollTrigger: { trigger: palco, start: 'top 82%' } });
    // depoimentos pendurados
    $$('.fala').forEach((x, i) => {
      gsap.from(x, { rotation: i % 2 ? 16 : -16, y: -120, opacity: 0, duration: 1.7, ease: 'elastic.out(1,.42)', scrollTrigger: { trigger: x, start: 'top 82%' } });
      const q = gsap.quickTo($('blockquote', x), 'rotation', { duration: .8, ease: 'power3' });
      ScrollTrigger.create({ trigger: x, start: 'top bottom', end: 'bottom top', onUpdate: s => { q(limita(-3, 3, s.getVelocity() / 900 * (i % 2 ? -1 : 1))); clearTimeout(q.t); q.t = setTimeout(() => q(0), 100); } });
    });
    gsap.from(boca, { scaleY: .1, duration: 1, ease: 'elastic.out(1,.45)', scrollTrigger: { trigger: boca, start: 'top 80%' } });
    gsap.timeline({ repeat: -1, repeatDelay: 2.2, scrollTrigger: { trigger: '.fecho-in', start: 'top 60%', end: 'bottom top', toggleActions: 'play pause resume pause' } })
      .to('[data-telefone]', { rotation: 1.8, x: 5, duration: .055, repeat: 11, yoyo: true, ease: 'none' }).to('[data-telefone]', { rotation: 0, x: 0, duration: .15 });
  },
  eventos(pg) {
    ScrollTrigger.batch($$('.ev', pg), { start: 'top 94%', once: true, onEnter: b => gsap.fromTo(b, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .9, stagger: .07, ease: 'power4.out', clearProps: 'clipPath' }) });
    const t = gsap.to(marcas, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ trigger: marcas, start: 'top bottom', end: 'bottom top', onUpdate: s => { gsap.to(t, { timeScale: 1 + Math.min(5, Math.abs(s.getVelocity()) / 500), duration: .2, overwrite: true }); gsap.to(t, { timeScale: 1, duration: 1.2, delay: .25 }); } });
  },
  lury(pg) {
    const o = $('[data-orbita]'), e = { a: -130 };
    const poe = () => { const s = e.a, m = Math.PI * 95; let x, y; if (Math.abs(s) <= m) { const t = s / 190; x = 260 + 190 * Math.sin(t); y = 330 + 190 * Math.cos(t); } else { x = 260 + Math.sign(s) * 190; y = 330 - (Math.abs(s) - m); } o.setAttribute('cx', x); o.setAttribute('cy', y); };
    e.a = -680; poe();
    gsap.to(e, { a: -110, duration: 1.8, delay: .2, ease: 'bounce.out', onUpdate: poe, onComplete() { gsap.to(e, { a: 700, ease: 'none', onUpdate: poe, scrollTrigger: { trigger: '.ab', start: 'top top', end: 'bottom 20%', scrub: .6 } }); } });
    gsap.fromTo('[data-hist]', { scaleY: 0, transformOrigin: '50% 0%' }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.hist-ln', start: 'top 62%', end: 'bottom 62%', scrub: .4 } });
    $$('.hist-ln>div', pg).forEach(d => gsap.from(d, { x: 70, opacity: .15, ease: 'none', scrollTrigger: { trigger: d, start: 'top 82%', end: 'top 55%', scrub: .4 } }));
    gsap.from($$('.gente img', pg), { yPercent: 105, duration: .95, stagger: .09, ease: 'back.out(1.25)', clearProps: 'transform', scrollTrigger: { trigger: '.equipe', start: 'top 72%' } });
    $$('.pilar', pg).forEach((p, i) => gsap.from(p, { xPercent: i % 2 ? 24 : -24, rotation: i % 2 ? 4 : -4, ease: 'none', scrollTrigger: { trigger: p, start: 'top 100%', end: 'top 66%', scrub: .5 } }));
  },
  vagas(pg) {
    $$('.cartao', pg).forEach((c, i) => {
      gsap.from(c, { y: 140, rotation: i % 2 ? 7 : -7, duration: .9, delay: (i % 4) * .08, ease: 'back.out(1.5)', scrollTrigger: { trigger: '.cartoes', start: 'top 82%' } });
      gsap.from($('.num', c), { opacity: 0, x: -30, duration: .6, delay: .35 + i * .08, scrollTrigger: { trigger: '.cartoes', start: 'top 82%' } });
    });
    $$('.faixa', pg).forEach((f, i) => gsap.from(f.children, { x: i % 2 ? 110 : -110, opacity: 0, stagger: .12, ease: 'none', scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 55%', scrub: .5 } }));
    gsap.from('.pag .fig', { xPercent: 60, rotation: 12, ease: 'none', scrollTrigger: { trigger: '.pag', start: 'top 95%', end: 'top 35%', scrub: .5 } });
    gsap.from('.pag strong', { scale: .5, transformOrigin: '0 100%', ease: 'none', scrollTrigger: { trigger: '.pag', start: 'top 95%', end: 'top 45%', scrub: .5 } });
  },
  contato(pg) {
    gsap.from(palavras($('h1', pg)), { yPercent: 115, rotation: 6, duration: .9, stagger: .06, delay: .1, ease: 'power4.out' });
    gsap.from($$('.cp', forms[modoF]), { y: 34, opacity: 0, duration: .55, stagger: .04, delay: .25, ease: 'power3.out', clearProps: 'transform,opacity' });
    gsap.from('.papel', { yPercent: -120, rotation: -14, duration: 1.4, delay: .15, ease: 'elastic.out(1,.6)' });
  }
};

/* ---------- rotas e troca de página ---------- */
const ROTAS = ['inicio', 'eventos', 'lury', 'vagas', 'contato'];
const TIT = { inicio: 'Lury Eventos | Casting, A&B e produção para eventos', eventos: 'Eventos realizados | Lury Eventos', lury: 'A Lury | Lury Eventos', vagas: 'Vagas e casting | Lury Eventos', contato: 'Contato | Lury Eventos' };
const lerRota = () => { const r = location.hash.replace(/^#\/?/, '') || 'inicio'; return ROTAS.includes(r) ? r : 'inicio'; };
const rolagens = {};
let atual, trocando = false, clicou = false;
history.scrollRestoration = 'manual';
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#/"]'); if (!a) return;
  clicou = true;
  if (a.getAttribute('href').replace(/^#\/?/, '') === (location.hash.replace(/^#\/?/, ''))) { clicou = false; e.preventDefault(); scrollTo({ top: 0, behavior: CALMO ? 'auto' : 'smooth' }); }
});
function mostra(r, y = 0) {
  ctx?.revert();
  $$('main').forEach(m => m.classList.toggle('ativa', m.dataset.pagina === r));
  atual = r; document.title = TIT[r];
  scrollTo(0, y);
  const pg = $(`main[data-pagina=${r}]`);
  if (!CALMO) { ctx = gsap.context(() => {}); ctx.add(() => { comum(pg); PAG[r](pg); }); }
  ScrollTrigger.refresh();
  if (y) scrollTo(0, y);
}
function marcaNav(r, seco) {
  nav.vai(ROTAS.indexOf(r), false, seco);
  nav.ops.forEach(o => o.dataset.rota === r ? o.setAttribute('aria-current', 'page') : o.removeAttribute('aria-current'));
}
function navega() {
  if (location.hash && !location.hash.startsWith('#/')) return;
  const r = lerRota(); if (r === atual || trocando) return;
  if (dlg.open) dlg.close();
  const y = clicou ? 0 : rolagens[r] || 0;
  rolagens[atual] = scrollY;
  marcaNav(r);
  const foca = () => $(`main[data-pagina=${r}]`).focus({ preventScroll: true });
  if (CALMO) { mostra(r, y); clicou = false; return foca(); }
  trocando = true;
  const [a, b] = $$('.cortina i'), nome = $('.cortina b');
  const { x, y: py } = clicou ? ultimo : { x: innerWidth / 2, y: innerHeight };
  const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(py, innerHeight - py)) + 40;
  const x2 = innerWidth - x, y2 = innerHeight;
  const raio2 = Math.hypot(Math.max(x2, innerWidth - x2), y2) + 40;
  nome.textContent = $(`main[data-pagina=${r}]`).dataset.nome;
  clicou = false;
  const c0 = `circle(0px at ${x}px ${py}px)`, c1 = `circle(${raio}px at ${x}px ${py}px)`;
  gsap.set('.cortina', { visibility: 'visible' });
  gsap.timeline()
    .fromTo(a, { clipPath: c0 }, { clipPath: c1, duration: .55, ease: 'power3.inOut' })
    .fromTo(b, { clipPath: c0 }, { clipPath: c1, duration: .55, ease: 'power3.inOut' }, .1)
    .fromTo(nome, { opacity: 0, scale: .7, rotation: -5 }, { opacity: 1, scale: 1, rotation: 0, duration: .4, ease: 'back.out(2)' }, .32)
    .add(() => { mostra(r, y); })
    .to(nome, { opacity: 0, scale: 1.12, duration: .2 }, '+=.12')
    .fromTo(b, { clipPath: `circle(${raio2}px at ${x2}px ${y2}px)` }, { clipPath: `circle(0px at ${x2}px ${y2}px)`, duration: .55, ease: 'power3.inOut', immediateRender: false }, '<')
    .fromTo(a, { clipPath: `circle(${raio2}px at ${x2}px ${y2}px)` }, { clipPath: `circle(0px at ${x2}px ${y2}px)`, duration: .55, ease: 'power3.inOut', immediateRender: false }, '<.09')
    .add(() => { gsap.set('.cortina', { visibility: 'hidden' }); trocando = false; foca(); navega(); });
}
addEventListener('hashchange', navega);
addEventListener('scroll', () => { document.body.classList.toggle('desce', scrollY > 120); }, { passive: true });
marcaNav(lerRota(), true);
mostra(lerRota());
document.fonts?.ready.then(() => { ScrollTrigger.refresh(); });
addEventListener('load', () => ScrollTrigger.refresh());
})();
