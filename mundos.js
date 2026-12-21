REFERENCIA DEL CÓDIGO EXISTENTE — js/mundos.js
Numeración del ZIP original. Los fragmentos no son archivos ejecutables ni sustituyen el archivo compartido.

--- Líneas 1–80 ---
0001 | // Tres paneles y los tres mundos encadenados en una sola escena fija.
0002 | import { CONFIG } from './config.js';
0003 | import { sonido, ponerMundo } from './sonido.js';
0004 | 
0005 | const MUNDOS = ['yoshi', 'luigi', 'mario'], INICIO = { yoshi: 0, luigi: 9.6, mario: 19.2 }, LARGO = 9.6;
0006 | let escena;
0007 | export const posicionMundo = id => escena.scrollTrigger.labelToScroll(id);
0008 | 
0009 | const estrella = r => 'polygon(' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = r * (i % 2 ? .45 : 1); return `calc(50% + ${(Math.sin(a) * q).toFixed(2)}vmax) calc(50% + ${(-Math.cos(a) * q).toFixed(2)}vmax)`; }).join(',') + ')';
0010 | 
0011 | export function animarDias(movil) {
0012 |   const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: '#dias', start: 'top top', end: () => '+=' + innerHeight * CONFIG.duracion.dias, pin: true, scrub: .6 } });
0013 |   const p = gsap.utils.toArray('.panel');
0014 |   p.forEach((el, i) => {
0015 |     const t = i * .7;
0016 |     if (i) tl.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: .8 }, t);
0017 |     tl.from(el.querySelector('.panel-info'), { y: 160, opacity: i ? 0 : 1, duration: .8, ease: 'back.out(1.6)' }, t).from(el.querySelector('.panel-foto'), { scale: 1.5, duration: 1 }, t);
0018 |   });
0019 |   // el panel de Yoshi se come a los otros dos y se convierte en su mundo
0020 |   tl.to(p.slice(1), { flexGrow: 0, duration: 1, ease: 'power2.inOut' }, 3.1).to(p[0].querySelector('.panel-foto'), { opacity: 0, duration: .7 }, 3.3).to('.panel-info', { autoAlpha: 0, scale: .7, duration: .5 }, 3.1).to({}, { duration: .1 });
0021 | }
0022 | 
0023 | export function animarMundos(movil) {
0024 |   const limpiar = [];
0025 |   escena = gsap.timeline({
0026 |     defaults: { ease: 'power2.inOut' }, onUpdate: avisar,
0027 |     scrollTrigger: { trigger: '#mundos', start: 'top top', end: () => '+=' + innerHeight * CONFIG.duracion.mundo * 3, pin: true, scrub: .6, invalidateOnRefresh: true, onToggle: avisar },
0028 |   });
0029 |   function avisar() {
0030 |     const st = escena.scrollTrigger, dentro = st && st.isActive, t = escena.time();
0031 |     const id = dentro ? MUNDOS[Math.min(2, Math.floor((t + .4) / LARGO))] : null;
0032 |     ponerMundo(id || 'bano'); if (!dentro) sonido.apertura = 0;
0033 |     document.querySelectorAll('.icono').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
0034 |   }
0035 | 
0036 |   MUNDOS.forEach((id, n) => {
0037 |     const $ = s => document.querySelector(`#${id} ${s}`), $$ = s => gsap.utils.toArray(`#${id} ${s}`);
0038 |     const t0 = INICIO[id], lado = document.getElementById(id).dataset.lado, dir = lado === 'derecha' ? -1 : 1; // el modelo va al lado contrario del texto
0039 |     const mv = $('model-viewer'), giro = { a: dir * -110 }, modelo = $('.mundo-modelo'), texto = $('.mundo-texto'), cartel = $('.mundo-cartel'), fotos = $$('.foto');
0040 |     const girar = () => { mv.cameraOrbit = `${giro.a}deg 82deg 105%`; };
0041 |     const alLado = movil ? { x: 0, y: () => -innerHeight * .225, scale: .8 } : { x: () => dir * innerWidth * .245, y: 36, scale: 1 };
0042 |     const palabras = new SplitText($('.parrafo'), { type: 'words' }); limpiar.push(() => palabras.revert());
0043 | 
0044 |     escena.addLabel(id, t0 + .75);
0045 |     // entrada: iris redondo como una linterna para Luigi, estrella para Mario
0046 |     if (n) escena.set('#' + id, { visibility: 'visible' }, t0 - .7).fromTo('#' + id, { clipPath: n === 1 ? 'circle(0vmax at 50% 50%)' : estrella(0) }, { clipPath: n === 1 ? 'circle(75vmax at 50% 50%)' : estrella(170), duration: 1.2, ease: 'power2.in' }, t0 - .7).set('#' + MUNDOS[n - 1], { visibility: 'hidden' }, t0 + .55);
0047 |     // la puerta se abre y se cierra con el scroll
0048 |     escena.fromTo(sonido, { apertura: n ? .12 : 0 }, { apertura: 1, duration: 1.6, immediateRender: false }, t0 + .4).to(sonido, { apertura: n === 2 ? 0 : .12, duration: 1 }, t0 + LARGO - 1.5);
0049 |     // 1. logo
0050 |     escena.from($('.mundo-logo'), { scale: n ? .3 : .7, opacity: 0, duration: .7, ease: 'back.out(1.8)' }, t0 + (n ? .1 : 0)).to($('.mundo-logo'), { yPercent: -70, scale: .5, autoAlpha: 0, duration: .7, ease: 'power2.in' }, t0 + 1.3);
0051 |     // 2. párrafo a un lado, modelo al otro
0052 |     escena.fromTo(modelo, { x: () => movil ? 0 : dir * innerWidth * .8, y: () => movil ? -innerHeight : 0, scale: .6 }, { ...alLado, duration: 1.1, ease: 'power3.out' }, t0 + 1.6)
0053 |       .fromTo(giro, { a: dir * -200 }, { a: dir * -25, duration: 1.1, ease: 'power3.out', onUpdate: girar }, t0 + 1.6)
0054 |       .from($$('.mundo-texto > :not(.parrafo)'), { x: -dir * 160, opacity: 0, stagger: .12, duration: .7, ease: 'power3.out' }, t0 + 1.8)
0055 |       .from(palabras.words, { opacity: 0, y: 24, stagger: .012, duration: .3, ease: 'power2.out' }, t0 + 2.1)
0056 |       .to(giro, { a: dir * 25, duration: 1.2, ease: 'none', onUpdate: girar }, t0 + 2.7)
0057 |       .to(texto, { x: () => -dir * innerWidth * .7, autoAlpha: 0, duration: .8, ease: 'power2.in' }, t0 + 3.9)
0058 |     // 3. el modelo cruza al centro dando una vuelta
0059 |       .to(modelo, { x: 0, y: () => movil ? 0 : 36, scale: movil ? 1 : 1.08, duration: 1 }, t0 + 4.1)
0060 |       .to(giro, { a: dir * 360, duration: 1, onUpdate: girar }, t0 + 4.1);
0061 |     // 4. fotos alrededor, distintas en cada mundo
0062 |     const tf = t0 + 4.8;
0063 |     if (id === 'yoshi') escena.fromTo(fotos, { y: () => innerHeight * 1.1, rotate: i => i % 2 ? 24 : -24 }, { y: 0, rotate: i => [-7, 5, -4, 6, -5, 8][i], stagger: .13, duration: .9, ease: 'power2.out' }, tf).to(fotos, { y: () => -innerHeight * 1.2, rotate: i => i % 2 ? -14 : 14, stagger: .06, duration: .8, ease: 'power2.in' }, t0 + 6.8);
0064 |     if (id === 'luigi') escena.fromTo(fotos, { clipPath: 'circle(0% at 50% 50%)', rotate: i => [4, -5, 3, -4, 6, -6][i] }, { clipPath: 'circle(75% at 50% 50%)', stagger: { each: .16, from: 'random' }, duration: .5, ease: 'power3.out' }, tf).to(fotos, { clipPath: 'circle(0% at 50% 50%)', stagger: .06, duration: .4 }, t0 + 7);
0065 |     if (id === 'mario') escena.fromTo(fotos, { scale: 3, autoAlpha: 0, rotate: i => i % 2 ? 40 : -40 }, { scale: 1, autoAlpha: 1, rotate: i => [-8, 7, -5, 9, -6, 5][i], stagger: .18, duration: .4, ease: 'bounce.out' }, tf).to(fotos, { x: i => [-1, 1, 1, -1, -1, 1][i] * innerWidth * .9, y: i => [-1, -1, 0, 0, 1, 1][i] * innerHeight * .7, rotate: i => i % 2 ? 90 : -90, duration: .7, ease: 'power2.in' }, t0 + 7);
0066 |     // 5. cartel de artistas
0067 |     escena.to(modelo, { ...alLado, duration: .9 }, t0 + 7.2).to(giro, { a: dir * 335, duration: .9, onUpdate: girar }, t0 + 7.2)
0068 |       .set(cartel, { autoAlpha: 1 }, t0 + 7.4)
0069 |       .from($$('.mundo-cartel > h3, .mundo-cartel > p'), { opacity: 0, y: 30, duration: .4 }, t0 + 7.5)
0070 |       .from($$('.artista'), { x: -dir * 300, opacity: 0, stagger: .07, duration: .5, ease: 'back.out(1.5)' }, t0 + 7.5)
0071 |       .to(giro, { a: dir * 385, duration: 1.2, ease: 'none', onUpdate: girar }, t0 + 8.1);
0072 |     gsap.set(cartel, { autoAlpha: 0 });
0073 |   });
0074 |   escena.to({}, { duration: .3 });
0075 | 
0076 |   const luz = document.querySelector('.mundo-luigi .fondo');
0077 |   const mover = e => { luz.style.setProperty('--lx', e.clientX + 'px'); luz.style.setProperty('--ly', e.clientY + 'px'); };
0078 |   addEventListener('pointermove', mover, { passive: true });
0079 |   return () => { limpiar.forEach(f => f()); removeEventListener('pointermove', mover); document.querySelectorAll('.mundo model-viewer').forEach(m => { m.cameraOrbit = '0deg 82deg 105%'; }); };
0080 | }
