// Tres paneles y los tres mundos encadenados en una sola escena fija.
import { CONFIG } from './config.js';
import { sonido, ponerMundo } from './sonido.js';

const MUNDOS = ['yoshi', 'luigi', 'mario'], INICIO = { yoshi: 0, luigi: 9.6, mario: 19.2 }, LARGO = 9.6;
let escena;
export const posicionMundo = id => escena.scrollTrigger.labelToScroll(id);

const estrella = r => 'polygon(' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = r * (i % 2 ? .45 : 1); return `calc(50% + ${(Math.sin(a) * q).toFixed(2)}vmax) calc(50% + ${(-Math.cos(a) * q).toFixed(2)}vmax)`; }).join(',') + ')';

export function animarDias(movil) {
  const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: '#dias', start: 'top top', end: () => '+=' + innerHeight * CONFIG.duracion.dias, pin: true, scrub: .6 } });
  const p = gsap.utils.toArray('.panel');
  p.forEach((el, i) => {
    const t = i * .7;
    if (i) tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .8 }, t);
    tl.from(el.querySelector('.panel-info'), { y: 160, opacity: i ? 0 : 1, duration: .8, ease: 'back.out(1.6)' }, t).from(el.querySelector('.panel-foto'), { scale: 1.5, duration: 1 }, t);
  });
  // el panel de Yoshi se come a los otros dos y se convierte en su mundo
  tl.to(p.slice(1), { flexGrow: 0, duration: 1, ease: 'power2.inOut' }, 3.1).to(p[0].querySelector('.panel-foto'), { opacity: 0, duration: .7 }, 3.3).to('.panel-info', { autoAlpha: 0, scale: .7, duration: .5 }, 3.1).to({}, { duration: .1 });
}

export function animarMundos(movil) {
  const limpiar = [];
  escena = gsap.timeline({
    defaults: { ease: 'power2.inOut' }, onUpdate: avisar,
    scrollTrigger: { trigger: '#mundos', start: 'top top', end: () => '+=' + innerHeight * CONFIG.duracion.mundo * 3, pin: true, scrub: .6, invalidateOnRefresh: true, onToggle: avisar },
  });
  function avisar() {
    const st = escena.scrollTrigger, dentro = st && st.isActive, t = escena.time();
    const id = dentro ? MUNDOS[Math.min(2, Math.floor((t + .4) / LARGO))] : null;
    ponerMundo(id || 'bano'); if (!dentro) sonido.apertura = 0;
    document.querySelectorAll('.icono').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }

  MUNDOS.forEach((id, n) => {
    const $ = s => document.querySelector(`#${id} ${s}`), $$ = s => gsap.utils.toArray(`#${id} ${s}`);
    const t0 = INICIO[id], lado = document.getElementById(id).dataset.lado, dir = lado === 'derecha' ? -1 : 1; // el modelo va al lado contrario del texto
    const mv = $('model-viewer'), giro = { a: dir * -110 }, modelo = $('.mundo-modelo'), texto = $('.mundo-texto'), cartel = $('.mundo-cartel'), fotos = $$('.foto');
    const girar = () => { mv.cameraOrbit = `${giro.a}deg 82deg 105%`; };
    const alLado = movil ? { x: 0, y: () => -innerHeight * .225, scale: .8 } : { x: () => dir * innerWidth * .245, y: 36, scale: 1 };
    const palabras = new SplitText($('.parrafo'), { type: 'words' }); limpiar.push(() => palabras.revert());

    escena.addLabel(id, t0 + .75);
    // entrada: iris redondo como una linterna para Luigi, estrella para Mario
    if (n) escena.set('#' + id, { visibility: 'visible' }, t0 - .7).fromTo('#' + id, { clipPath: n === 1 ? 'circle(0vmax at 50% 50%)' : estrella(0) }, { clipPath: n === 1 ? 'circle(75vmax at 50% 50%)' : estrella(170), duration: 1.2, ease: 'power2.in' }, t0 - .7).set('#' + MUNDOS[n - 1], { visibility: 'hidden' }, t0 + .55);
    // la puerta se abre y se cierra con el scroll
    escena.fromTo(sonido, { apertura: n ? .12 : 0 }, { apertura: 1, duration: 1.6, immediateRender: false }, t0 + .4).to(sonido, { apertura: n === 2 ? 0 : .12, duration: 1 }, t0 + LARGO - 1.5);
    // 1. logo
    escena.from($('.mundo-logo'), { scale: n ? .3 : .7, opacity: 0, duration: .7, ease: 'back.out(1.8)' }, t0 + (n ? .1 : 0)).to($('.mundo-logo'), { yPercent: -70, scale: .5, autoAlpha: 0, duration: .7, ease: 'power2.in' }, t0 + 1.3);
    // 2. párrafo a un lado, modelo al otro
    escena.fromTo(modelo, { x: () => movil ? 0 : dir * innerWidth * .8, y: () => movil ? -innerHeight : 0, scale: .6 }, { ...alLado, duration: 1.1, ease: 'power3.out' }, t0 + 1.6)
      .fromTo(giro, { a: dir * -200 }, { a: dir * -25, duration: 1.1, ease: 'power3.out', onUpdate: girar }, t0 + 1.6)
      .from($$('.mundo-texto > :not(.parrafo)'), { x: -dir * 160, opacity: 0, stagger: .12, duration: .7, ease: 'power3.out' }, t0 + 1.8)
      .from(palabras.words, { opacity: 0, y: 24, stagger: .012, duration: .3, ease: 'power2.out' }, t0 + 2.1)
      .to(giro, { a: dir * 25, duration: 1.2, ease: 'none', onUpdate: girar }, t0 + 2.7)
      .to(texto, { x: () => -dir * innerWidth * .7, autoAlpha: 0, duration: .8, ease: 'power2.in' }, t0 + 3.9)
    // 3. el modelo cruza al centro dando una vuelta
      .to(modelo, { x: 0, y: () => movil ? 0 : 36, scale: movil ? 1 : 1.08, duration: 1 }, t0 + 4.1)
      .to(giro, { a: dir * 360, duration: 1, onUpdate: girar }, t0 + 4.1);
    // 4. fotos alrededor, distintas en cada mundo
    const tf = t0 + 4.8;
    if (id === 'yoshi') escena.fromTo(fotos, { y: () => innerHeight * 1.1, rotate: i => i % 2 ? 24 : -24 }, { y: 0, rotate: i => [-7, 5, -4, 6, -5, 8][i], stagger: .13, duration: .9, ease: 'power2.out' }, tf).to(fotos, { y: () => -innerHeight * 1.2, rotate: i => i % 2 ? -14 : 14, stagger: .06, duration: .8, ease: 'power2.in' }, t0 + 6.8);
    if (id === 'luigi') escena.fromTo(fotos, { clipPath: 'circle(0% at 50% 50%)', rotate: i => [4, -5, 3, -4, 6, -6][i] }, { clipPath: 'circle(75% at 50% 50%)', stagger: { each: .16, from: 'random' }, duration: .5, ease: 'power3.out' }, tf).to(fotos, { clipPath: 'circle(0% at 50% 50%)', stagger: .06, duration: .4 }, t0 + 7);
    if (id === 'mario') escena.fromTo(fotos, { scale: 3, autoAlpha: 0, rotate: i => i % 2 ? 40 : -40 }, { scale: 1, autoAlpha: 1, rotate: i => [-8, 7, -5, 9, -6, 5][i], stagger: .18, duration: .4, ease: 'bounce.out' }, tf).to(fotos, { x: i => [-1, 1, 1, -1, -1, 1][i] * innerWidth * .9, y: i => [-1, -1, 0, 0, 1, 1][i] * innerHeight * .7, rotate: i => i % 2 ? 90 : -90, duration: .7, ease: 'power2.in' }, t0 + 7);
    // 5. cartel de artistas
    escena.to(modelo, { ...alLado, duration: .9 }, t0 + 7.2).to(giro, { a: dir * 335, duration: .9, onUpdate: girar }, t0 + 7.2)
      .set(cartel, { autoAlpha: 1 }, t0 + 7.4)
      .from($$('.mundo-cartel > h3, .mundo-cartel > p'), { opacity: 0, y: 30, duration: .4 }, t0 + 7.5)
      .from($$('.artista'), { x: -dir * 300, opacity: 0, stagger: .07, duration: .5, ease: 'back.out(1.5)' }, t0 + 7.5)
      .to(giro, { a: dir * 385, duration: 1.2, ease: 'none', onUpdate: girar }, t0 + 8.1);
    gsap.set(cartel, { autoAlpha: 0 });
  });
  escena.to({}, { duration: .3 });

  const luz = document.querySelector('.mundo-luigi .fondo');
  const mover = e => { luz.style.setProperty('--lx', e.clientX + 'px'); luz.style.setProperty('--ly', e.clientY + 'px'); };
  addEventListener('pointermove', mover, { passive: true });
  return () => { limpiar.forEach(f => f()); removeEventListener('pointermove', mover); document.querySelectorAll('.mundo model-viewer').forEach(m => { m.cameraOrbit = '0deg 82deg 105%'; }); };
}