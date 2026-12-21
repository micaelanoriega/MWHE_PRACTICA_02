
0001 | // Intro: fotogramas en canvas, salida a través de la estrella de la O y logo hasta la navbar.
0002 | import { CONFIG } from './config.js';
0003 | import { golpe } from './sonido.js';
0004 | 
0005 | const lienzo = document.getElementById('lienzo'), c = lienzo.getContext('2d');
0006 | const V = CONFIG.video, imagenes = [];
0007 | let logo, W = 0, H = 0, sucio = true;
0008 | export const estado = { foto: 0, zoom: 0, relleno: 0, subir: 0 };
0009 | 
0010 | export function cargarFotogramas(avance) {
0011 |   let n = 0;
0012 |   return Promise.all(Array.from({ length: V.fotogramas }, (_, i) => new Promise(ok => {
0013 |     const im = new Image(); imagenes[i] = im;
0014 |     im.onload = im.onerror = () => { avance(++n / V.fotogramas); ok(); };
0015 |     im.src = V.ruta(i + 1);
0016 |   })));
0017 | }
0018 | // El SVG necesita tres trazados con id: silueta, color y estrella
0019 | export async function cargarLogo() {
0020 |   const svg = new DOMParser().parseFromString(await (await fetch('assets/logos/festival.svg')).text(), 'image/svg+xml').documentElement;
0021 |   const [, , w, h] = svg.getAttribute('viewBox').split(/[\s,]+/).map(Number);
0022 |   const p = id => svg.querySelector('#' + id);
0023 |   Object.assign(svg.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', left: 0, top: 0 });
0024 |   const copia = document.importNode(svg, true); copia.querySelectorAll('[id]').forEach(e => { if (e.id === 'estrella') e.id = 'tmp-estrella'; else e.removeAttribute('id'); });
0025 |   document.body.append(copia); const b = copia.querySelector('#tmp-estrella').getBBox(); copia.remove();
0026 |   logo = { w, h, silueta: new Path2D(p('silueta').getAttribute('d')), color: new Path2D(p('color').getAttribute('d')), estrella: new Path2D(p('estrella').getAttribute('d')), tinta: p('color').getAttribute('fill'), x: b.x + b.width / 2, y: b.y + b.height * .54, r: b.width * .17 };
0027 | }
0028 | export function medir() {
0029 |   const d = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2);
0030 |   W = lienzo.clientWidth; H = lienzo.clientHeight;
0031 |   lienzo.width = W * d; lienzo.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); lienzo.d = d; sucio = true;
0032 | }
0033 | export const repintar = () => { sucio = true; };
0034 | 
0035 | function foto(x, y, k, fx, fy) { // k = 1 cubre la pantalla; fx,fy = punto de la imagen que cae en x,y
0036 |   let i = Math.round(estado.foto), im = imagenes[i]; while (i > 0 && !(im && im.naturalWidth)) im = imagenes[--i];
0037 |   if (!im || !im.naturalWidth) return;
0038 |   const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * k, w = im.naturalWidth * s, h = im.naturalHeight * s;
0039 |   c.drawImage(im, x - w * fx, y - h * fy, w, h);
0040 | }
0041 | export function pintar(quieto = false) {
0042 |   if (!logo || !W) return;
0043 |   const g = quieto ? 0 : golpe() * CONFIG.temblor, z = estado.zoom;
0044 |   if (!sucio && (z === 0 || g < .004)) return; sucio = false;
0045 |   const noche = getComputedStyle(document.documentElement).getPropertyValue('--color-noche') || '#05050f';
0046 |   c.setTransform(lienzo.d, 0, 0, lienzo.d, 0, 0);
0047 |   c.fillStyle = noche; c.fillRect(0, 0, W, H);
0048 |   if (z <= 0) { foto(W / 2, H / 2, 1 + g * .012, .5, .5); return; }
0049 |   if (estado.subir >= .999) return;
0050 | 
0051 |   // zoom con velocidad constante (interpolación exponencial) alrededor de un punto fijo
0052 |   const s1 = Math.min(W * .86 / logo.w, H * .74 / logo.h), s0 = Math.hypot(W, H) / 2 / logo.r;
0053 |   let s = Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * z);
0054 |   const fin = { x: W / 2 + (logo.x - logo.w / 2) * s1, y: H / 2 + (logo.y - logo.h / 2) * s1 }, q = 1 - (s - s1) / (s0 - s1);
0055 |   let x = W / 2 + (fin.x - W / 2) * q, y = H / 2 + (fin.y - H / 2) * q;
0056 |   if (estado.subir > 0) {
0057 |     const r = document.getElementById('nav-logo').getBoundingClientRect(), u = estado.subir, s2 = r.width / logo.w;
0058 |     const cx = W / 2 + (r.left + r.width / 2 - W / 2) * u, cy = H / 2 + (r.top + r.height / 2 - H / 2) * u; s = s1 + (s2 - s1) * u;
0059 |     x = cx + (logo.x - logo.w / 2) * s; y = cy + (logo.y - logo.h / 2) * s;
0060 |   }
0061 |   const t = performance.now() / 1000, f = g * z * (1 - estado.subir);
0062 |   c.save();
0063 |   c.translate(x + Math.sin(t * 97) * f * 3, y + Math.cos(t * 83) * f * 3); c.scale(s * (1 + f * .025), s * (1 + f * .025)); c.translate(-logo.x, -logo.y);
0064 |   c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = c.fillStyle = '#fff'; c.stroke(logo.silueta); c.fill(logo.silueta);
0065 |   c.fillStyle = logo.tinta; c.fill(logo.color, 'evenodd');
0066 |   if (estado.relleno < 1) {
0067 |     c.save(); c.clip(logo.estrella); c.setTransform(lienzo.d, 0, 0, lienzo.d, 0, 0);
0068 |     foto(x, y, Math.max(.3, (s / s0) ** .3), .5 + (V.foco.x - .5) * q, .5 + (V.foco.y - .5) * q); c.restore();
0069 |   }
0070 |   c.globalAlpha = estado.relleno; c.fillStyle = logo.tinta; c.fill(logo.estrella); c.restore();
0071 | }
0072 | 
0073 | export function animarIntro() {
0074 |   const navLogo = document.getElementById('nav-logo'), pista = '#pista-scroll';
0075 |   const palabras = new SplitText('.texto-intro', { type: 'words' });
0076 |   const tl = gsap.timeline({
0077 |     defaults: { ease: 'none' },
0078 |     onUpdate() { sucio = true; navLogo.style.visibility = estado.subir >= .999 ? 'visible' : 'hidden'; },
0079 |     scrollTrigger: { trigger: '#inicio', start: 'top top', end: () => '+=' + innerHeight * CONFIG.duracion.intro, pin: true, scrub: .6, invalidateOnRefresh: true },
0080 |   });
0081 |   navLogo.style.visibility = 'hidden';
0082 |   tl.to(estado, { foto: V.fotogramas - 1, duration: 4 })
0083 |     .to(pista, { autoAlpha: 0, duration: .3 }, .2)
0084 |     .to(estado, { zoom: 1, duration: 2.4, ease: 'power1.out' }, 3.6)
0085 |     .to(estado, { relleno: 1, duration: .6 }, 5.6)
0086 |     .from('.nav-grupo', { autoAlpha: 0, y: -60, duration: .5, ease: 'power2.out' }, 6.3)
0087 |     .to(estado, { subir: 1, duration: 1.2, ease: 'power2.inOut' }, 7)
0088 |     .to('#que-es', { autoAlpha: 1, duration: .01 }, 7.8)
0089 |     .from('#que-es h2', { yPercent: 120, opacity: 0, duration: .6, ease: 'power3.out' }, 7.8)
0090 |     .from(palabras.words, { opacity: 0, y: 40, rotate: 8, stagger: .03, duration: .4, ease: 'back.out(2)' }, 8.1)
0091 |     .to('#que-es', { yPercent: -25, autoAlpha: 0, duration: .9, ease: 'power1.in' }, 11.4);
0092 |   return () => { palabras.revert(); navLogo.style.visibility = ''; };
0093 | }

0073 | export function animarIntro() {
0074 |   const navLogo = document.getElementById('nav-logo'), pista = '#pista-scroll';
0075 |   const palabras = new SplitText('.texto-intro', { type: 'words' });
0076 |   const tl = gsap.timeline({
0077 |     defaults: { ease: 'none' },
0078 |     onUpdate() { sucio = true; navLogo.style.visibility = estado.subir >= .999 ? 'visible' : 'hidden'; },
0079 |     scrollTrigger: { trigger: '#inicio', start: 'top top', end: () => '+=' + innerHeight * CONFIG.duracion.intro, pin: true, scrub: .6, invalidateOnRefresh: true },
0080 |   });
0081 |   navLogo.style.visibility = 'hidden';
0082 |   tl.to(estado, { foto: V.fotogramas - 1, duration: 4 })
0083 |     .to(pista, { autoAlpha: 0, duration: .3 }, .2)
0084 |     .to(estado, { zoom: 1, duration: 2.4, ease: 'power1.out' }, 3.6)
0085 |     .to(estado, { relleno: 1, duration: .6 }, 5.6)
0086 |     .from('.nav-grupo', { autoAlpha: 0, y: -60, duration: .5, ease: 'power2.out' }, 6.3)
0087 |     .to(estado, { subir: 1, duration: 1.2, ease: 'power2.inOut' }, 7)
0088 |     .to('#que-es', { autoAlpha: 1, duration: .01 }, 7.8)
0089 |     .from('#que-es h2', { yPercent: 120, opacity: 0, duration: .6, ease: 'power3.out' }, 7.8)
0090 |     .from(palabras.words, { opacity: 0, y: 40, rotate: 8, stagger: .03, duration: .4, ease: 'back.out(2)' }, 8.1)
0091 |     .to('#que-es', { yPercent: -25, autoAlpha: 0, duration: .9, ease: 'power1.in' }, 11.4);
0092 |   return () => { palabras.revert(); navLogo.style.visibility = ''; };
0093 | }
