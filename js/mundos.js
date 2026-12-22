MUNDOS.forEach((id, n) => {
    const $ = s => document.querySelector(`#${id} ${s}`), $$ = s => gsap.utils.toArray(`#${id} ${s}`);
    const t0 = INICIO[id], lado = document.getElementById(id).dataset.lado, dir = lado === 'derecha' ? -1 : 1; // el modelo va al lado contrario del texto
    const mv = $('model-viewer'), giro = { a: dir * -110 }, modelo = $('.mundo-modelo'), texto = $('.mundo-texto'), cartel = $('.mundo-cartel'), fotos = $$('.foto');
    const girar = () => { mv.cameraOrbit = `${giro.a}deg 82deg 105%`; };
    const alLado = movil ? { x: 0, y: () => -innerHeight * .225, scale: .8 } : { x: () => dir * innerWidth * .245, y: 36, scale: 1 };
    const palabras = new SplitText($('.parrafo'), { type: 'words' }); limpiar.push(() => palabras.revert());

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