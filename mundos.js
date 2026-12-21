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

