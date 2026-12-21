import { iniciarEstrella } from './estrella.js';

document.querySelectorAll('model-viewer').forEach(m => m.addEventListener('load', () => m.classList.add('cargado')));

async function empezar() {
  iniciarNav(irA); iniciarEntradas(() => lenis); iniciarContinue(irA); iniciarEstrella(quieto);
  iniciarRitmo(); if (!quieto) iniciarTemblor();
  await Promise.all([cargarLogo(), document.fonts.ready, cargarFotogramas(avanceCarga)]);

  if (quieto) { Object.assign(estado, { foto: CONFIG.video.fotogramas - 1, zoom: 1, relleno: 1 }); medir(); pintar(true); addEventListener('resize', () => { medir(); pintar(true); }); await esperarEntrada(true); return; }

  raiz.classList.add('con-scroll');
  lenis = new Lenis({ lerp: .1 }); lenis.stop(); scrollTo(0, 0);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  ScrollTrigger.config({ ignoreMobileResize: true });
  medir(); gsap.ticker.add(() => { if (ScrollTrigger.isInViewport(lienzo)) pintar(); });
  ScrollTrigger.addEventListener('refresh', () => { medir(); repintar(); });

  gsap.matchMedia().add({ movil: '(max-width: 767px)', grande: '(min-width: 768px)' }, c => {
    const { movil } = c.conditions, fin = [animarIntro(), animarDias(movil), animarMundos(movil)];
    gsap.utils.toArray('.aparece').forEach(el => gsap.from(el, { y: 80, opacity: 0, duration: .8, ease: 'back.out(1.6)', scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' } }));
    return () => fin.forEach(f => f && f());
  });
  await esperarEntrada(false); lenis.start(); ScrollTrigger.refresh();
}