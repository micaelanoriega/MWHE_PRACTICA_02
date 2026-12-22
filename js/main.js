import { CONFIG } from './config.js';
import { golpe, iniciarRitmo, sonido } from './sonido.js';
import { cargarFotogramas, cargarLogo, medir, pintar, estado, animarIntro, repintar } from './intro.js';
import { animarDias, animarMundos, posicionMundo } from './mundos.js';
import { iniciarEstrella } from './estrella.js';
import { prepararFotos, medirFotos, iniciarVisor } from './fotos.js';
import { avanceCarga, esperarEntrada, iniciarNav, iniciarEntradas, iniciarPie } from './interfaz.js';

const raiz = document.documentElement; raiz.classList.add('js');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
history.scrollRestoration = 'manual';
gsap.registerPlugin(ScrollTrigger, SplitText);
let lenis = null;

document.querySelectorAll('model-viewer').forEach(m => m.addEventListener('load', () => m.classList.add('cargado')));
// Calidad de los modelos: model-viewer baja la resolución si el ordenador va justo; así nunca baja de la nativa
customElements.whenDefined('model-viewer').then(() => { customElements.get('model-viewer').minimumRenderScale = 1; });

/* Ir a una sección: con Lenis si hay animaciones, salto directo si no */
function irA(id) {
  const el = document.getElementById(id);
  if (!lenis) return el.scrollIntoView();
  const y = id === 'inicio' ? 0 : ['yoshi', 'luigi', 'mario'].includes(id) ? posicionMundo(id) : el;
  lenis.scrollTo(y, { duration: 2.2, easing: t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2 });
}

/* Temblor: todo lo que tenga la clase .tiembla vibra con cada bombo */
function iniciarTemblor() {
  const vivos = new Set();
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? vivos.add(e.target) : vivos.delete(e.target)), { rootMargin: '10%' });
  document.querySelectorAll('.tiembla').forEach((el, i) => { el.f = +(el.dataset.fuerza || .8); el.i = i; io.observe(el); });
  let parado = false; const caja = document.getElementById('estrella');
  gsap.ticker.add(t => {
    const g = golpe() * CONFIG.temblor * (.75 + .6 * sonido.apertura);
    caja.style.setProperty('--golpe', g.toFixed(3));
    if (g < .01 && parado) return; parado = g < .01;
    vivos.forEach(el => { const k = g * el.f; el.style.transform = parado ? '' : `translate(${(Math.sin(t * 91 + el.i * 2) * k * 2.4).toFixed(2)}px,${(Math.cos(t * 79 + el.i) * k * 2.4).toFixed(2)}px) rotate(${(Math.sin(t * 67 + el.i * 3) * k * .35).toFixed(3)}deg) scale(${(1 + k * .028).toFixed(4)})`; });
  });
}

/* Barra de recorrido propia, fina y del color del mundo en el que estás (sustituye a la barra del navegador) */
function iniciarProgreso() {
  const barra = document.createElement('div'); barra.className = 'progreso'; barra.setAttribute('aria-hidden', 'true'); barra.innerHTML = '<span></span>';
  document.body.append(barra); const relleno = barra.firstChild;
  const pinta = () => { const max = document.documentElement.scrollHeight - innerHeight; relleno.style.transform = `scaleY(${max > 0 ? Math.min(1, scrollY / max) : 0})`; };
  addEventListener('scroll', pinta, { passive: true }); addEventListener('resize', pinta); pinta();
}

async function empezar() {
  iniciarProgreso();
  prepararFotos(); iniciarVisor(() => lenis);
  iniciarNav(irA); iniciarEntradas(() => lenis); iniciarPie(); iniciarEstrella(quieto);
  iniciarRitmo(); if (!quieto) iniciarTemblor();
  await Promise.all([cargarLogo(), document.fonts.ready, cargarFotogramas(avanceCarga)]);

  if (quieto) { Object.assign(estado, { foto: CONFIG.video.fotogramas - 1, zoom: 1, relleno: 1 }); medir(); pintar(true); addEventListener('resize', () => { medir(); pintar(true); }); await esperarEntrada(true); return; }

  raiz.classList.add('con-scroll');
  lenis = new Lenis({ lerp: .1 }); lenis.stop(); scrollTo(0, 0);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  ScrollTrigger.config({ ignoreMobileResize: true });
  medir(); gsap.ticker.add(() => { if (ScrollTrigger.isInViewport(lienzo)) pintar(); });
  ScrollTrigger.addEventListener('refresh', () => { medir(); repintar(); medirFotos(); });

  gsap.matchMedia().add({ movil: '(max-width: 767px)', grande: '(min-width: 768px)' }, c => {
    const { movil } = c.conditions, fin = [animarIntro(), animarDias(movil), animarMundos(movil)];
    gsap.utils.toArray('.aparece').forEach(el => gsap.from(el, { y: 80, opacity: 0, duration: .8, ease: 'back.out(1.6)', scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } }));
    return () => fin.forEach(f => f && f());
  });
  await esperarEntrada(false); lenis.start(); ScrollTrigger.refresh();
}
const lienzo = document.getElementById('lienzo');
empezar();
