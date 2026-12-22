import { CONFIG } from './config.js';
import { sonido, ponerMundo } from './sonido.js';

const MUNDOS = ['yoshi', 'luigi', 'mario'], INICIO = { yoshi: 0, luigi: 9.6, mario: 19.2 }, LARGO = 9.6;
let escena;
export const posicionMundo = id => escena.scrollTrigger.labelToScroll(id);

const estrella = r => 'polygon(' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = r * (i % 2 ? .45 : 1); return `calc(50% + ${(Math.sin(a) * q).toFixed(2)}vmax) calc(50% + ${(-Math.cos(a) * q).toFixed(2)}vmax)`; }).join(',') + ')';

// Cada panel empieza a oscuras y una luz redonda y difuminada se va abriendo desde su centro,
// descubriendo al personaje; después aparecen el logo, la fecha y el día. Va ligado al scroll.
export function animarDias(movil) {
  const p = gsap.utils.toArray('.panel');
  p.forEach(el => { if (!el.querySelector('.foco')) el.insertAdjacentHTML('beforeend', '<div class="foco" aria-hidden="true"></div>'); });
  const tl = gsap.timeline({ defaults: { ease: 'power1.inOut' }, scrollTrigger: { trigger: '#dias', start: 'top top', end: () => '+=' + innerHeight * CONFIG.duracion.dias, pin: true, scrub: .8 } });
  p.forEach((el, i) => {
    const t = .1 + i * .75;
    tl.fromTo(el.querySelector('.foco'), { '--r': '-24vmax' }, { '--r': '120vmax', duration: 1.5 }, t)
      .fromTo(el.querySelector('.panel-foto'), { scale: 1.12 }, { scale: 1, duration: 1.5, ease: 'power2.out' }, t)
      .fromTo(el.querySelectorAll('.panel-info > *'), { opacity: 0 }, { opacity: 1, stagger: .1, duration: .45 }, t + .55);
  });
  // el panel de Yoshi se come a los otros dos y se convierte en su mundo
  tl.to(p.slice(1), { flexGrow: 0, duration: 1, ease: 'power2.inOut' }, 3.3).to(p[0].querySelector('.panel-foto'), { opacity: 0, duration: .7 }, 3.5).to('.panel-info', { autoAlpha: 0, scale: .7, duration: .5 }, 3.3).to({}, { duration: .1 });
  return () => document.querySelectorAll('.foco').forEach(e => e.remove());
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
    ponerMundo(id || 'bano'); document.documentElement.style.setProperty('--acento', id ? `var(--color-${id === 'mario' ? 'mario' : id})` : 'var(--color-estrella)'); if (!dentro) sonido.apertura = 0;
    document.querySelectorAll('.icono').forEach(a => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  }

  MUNDOS.forEach((id, n) => {
    const $ = s => document.querySelector(`#${id} ${s}`), $$ = s => gsap.utils.toArray(`#${id} ${s}`);
    const t0 = INICIO[id], lado = document.getElementById(id).dataset.lado, dir = lado === 'derecha' ? -1 : 1; // el modelo va al lado contrario del texto
    const mv = $('model-viewer'), giro = { a: dir * -110 }, modelo = $('.mundo-modelo'), texto = $('.mundo-texto'), cartel = $('.mundo-cartel'), fotos = $$('.foto');
    const girar = () => { mv.cameraOrbit = `${giro.a}deg 82deg 105%`; };
    // En móvil el personaje se coloca en el hueco libre entre la barra de arriba y el bloque de texto,
    // y se encoge lo necesario para no quedar nunca debajo del texto.
    const hueco = el => { const arriba = 112, abajo = el.offsetTop - 14, lado = modelo.offsetHeight || 1;
      return { y: (arriba + abajo) / 2 - innerHeight / 2, scale: Math.min(.9, Math.max(.4, (abajo - arriba) / lado)) }; };
    const enHueco = el => ({ x: 0, y: () => hueco(el).y, scale: () => hueco(el).scale });
    const alLado = movil ? enHueco(texto) : { x: () => dir * innerWidth * .245, y: 36, scale: 1 };
    const alCartel = movil ? enHueco(cartel) : alLado;
    const palabras = new SplitText($('.parrafo'), { type: 'words' }); limpiar.push(() => palabras.revert());

    escena.addLabel(id, t0 + .75);
    // entrada: iris redondo como una linterna para Luigi, estrella para Mario
    if (n) escena.set('#' + id, { visibility: 'visible' }, t0 - .7).fromTo('#' + id, { clipPath: n === 1 ? 'circle(0vmax at 50% 50%)' : estrella(0) }, { clipPath: n === 1 ? 'circle(75vmax at 50% 50%)' : estrella(170), duration: 1.2, ease: 'power2.in' }, t0 - .7).set('#' + MUNDOS[n - 1], { visibility: 'hidden' }, t0 + .55);
    // la puerta se abre y se cierra con el scroll
    escena.fromTo(sonido, { apertura: n ? .12 : 0 }, { apertura: 1, duration: 1.6, immediateRender: false }, t0 + .4).to(sonido, { apertura: n === 2 ? 0 : .12, duration: 1 }, t0 + LARGO - 1.5);
    // 0. Transición suave desde los tres días: el mundo de Yoshi entra tapado por un velo del mismo verde
    //    que el panel de Yoshi (así no se nota el borde al hacer scroll) y el velo se disuelve poco a poco.
    if (n === 0) {
      const panel = document.querySelector('.panel[data-panel="yoshi"]'), velo = document.createElement('div');
      velo.className = 'velo'; velo.setAttribute('aria-hidden', 'true'); velo.style.background = getComputedStyle(panel).backgroundColor;
      document.getElementById(id).querySelector('.fondo').after(velo); limpiar.push(() => velo.remove());
      escena.fromTo(velo, { opacity: 1 }, { opacity: 0, duration: 1.5, ease: 'power1.inOut' }, t0 + .15);
    }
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
    // 4. Órbita: el personaje se queda en el centro y las seis fotos suben en espiral a su alrededor,
    //    pasando por delante y por detrás (referencia: la grabación de journey.zajno.com).
    //    Todo sale de una sola variable (orb.p, de 0 a 1), así al subir y bajar el scroll nunca se desordena.
    //    Toque de cada mundo: Luigi gira más lento y con el fondo más oscuro; Mario más rápido.
    const tf = t0 + 4.7, orb = { p: 0 }, yb = movil ? 0 : 36;
    const giroTotal = { yoshi: 420, luigi: 360, mario: 500 }[id], sombraMax = id === 'luigi' ? .72 : .55;
    const RETRASO = .085, VIDA = 1 - RETRASO * 5, acota = x => Math.min(1, Math.max(0, x));
    const colocar = () => {
      fotos.forEach((f, i) => {
        const q = (orb.p - i * RETRASO) / VIDA, v = acota(q / .1) * acota((1 - q) / .1);
        if (v <= 0) { gsap.set(f, { autoAlpha: 0 }); return; }
        const a = (-dir * giroTotal * (q - .5)) * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
        f.style.setProperty('--sombra', ((1 - (c + 1) / 2) * sombraMax).toFixed(3));
        gsap.set(f, {
          xPercent: -50, yPercent: -50, transformPerspective: 1300,
          x: s * innerWidth * (movil ? .24 : .32), y: yb + (.62 - 1.24 * q) * innerHeight, z: c * (movil ? 150 : 360),
          rotationY: 42 * s, rotationZ: (i % 2 ? 4 : -4), scale: 1 + (movil ? .22 : .32) * Math.max(0, c) ** 3, autoAlpha: v, zIndex: c > 0 ? 51 + Math.round(c * 48) : 1 + Math.round((c + 1) * 48),
        });
      });
    };
    colocar();
    escena.fromTo(orb, { p: 0 }, { p: 1, duration: 2.7, ease: 'none', onUpdate: colocar }, tf);
    // 5. cartel de artistas
    escena.to(modelo, { ...alCartel, duration: .9 }, t0 + 7.2).to(giro, { a: dir * 335, duration: .9, onUpdate: girar }, t0 + 7.2)
      .set(cartel, { autoAlpha: 1 }, t0 + 7.4)
      .from($$('.mundo-cartel > h3, .mundo-cartel > p'), { opacity: 0, y: 30, duration: .4 }, t0 + 7.5)
      .from($$('.artista'), { x: -dir * 300, opacity: 0, stagger: .07, duration: .5, ease: 'back.out(1.5)' }, t0 + 7.5)
      .to(giro, { a: dir * 385, duration: 1.2, ease: 'none', onUpdate: girar }, t0 + 8.1);
    gsap.set(cartel, { autoAlpha: 0 });
  });
  escena.to({}, { duration: .3 });

  return () => { limpiar.forEach(f => f()); document.querySelectorAll('.mundo model-viewer').forEach(m => { m.cameraOrbit = '0deg 82deg 105%'; }); };
}