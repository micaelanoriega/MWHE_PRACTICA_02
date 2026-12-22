
import { CONFIG } from './config.js';
import { golpe } from './sonido.js';

const lienzo = document.getElementById('lienzo'), c = lienzo.getContext('2d');
const V = CONFIG.video, imagenes = [];
let logo, W = 0, H = 0, sucio = true;
export const estado = { foto: 0, zoom: 0, relleno: 0, subir: 0 };

export function cargarFotogramas(avance) {
  let n = 0;
  return Promise.all(Array.from({ length: V.fotogramas }, (_, i) => new Promise(ok => {
    const im = new Image(); imagenes[i] = im;
    im.onload = im.onerror = () => { avance(++n / V.fotogramas); ok(); };
    im.src = V.ruta(i + 1);
  })));
}

export async function cargarLogo() {
  const svg = new DOMParser().parseFromString(await (await fetch('assets/logos/festival.svg')).text(), 'image/svg+xml').documentElement;
  const [, , w, h] = svg.getAttribute('viewBox').split(/[\s,]+/).map(Number);
  const p = id => svg.querySelector('#' + id);
  Object.assign(svg.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', left: 0, top: 0 });
  
  const copia = document.importNode(svg, true); copia.querySelectorAll('[id]').forEach(e => { e.id = 'tmp-' + e.id; });
  document.body.append(copia);
  const b = copia.querySelector('#tmp-estrella').getBBox();
  const colorDe = id => { const e = copia.querySelector('#tmp-' + id); return e.getAttribute('fill') || getComputedStyle(e).fill || '#000'; };
  const tinta = colorDe('color'), tintaEstrella = colorDe('estrella'), reglaColor = getComputedStyle(copia.querySelector('#tmp-color')).fillRule || 'evenodd';
  copia.remove();
  logo = { w, h, silueta: new Path2D(p('silueta').getAttribute('d')), color: new Path2D(p('color').getAttribute('d')), estrella: new Path2D(p('estrella').getAttribute('d')), tinta, tintaEstrella, reglaColor, x: b.x + b.width / 2, y: b.y + b.height * .54, r: b.width * .17 };
}
export function medir() {
  const d = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2);
  W = lienzo.clientWidth; H = lienzo.clientHeight;
  lienzo.width = W * d; lienzo.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); lienzo.d = d; sucio = true;
}
export const repintar = () => { sucio = true; };

function foto(x, y, k, fx, fy) { // k = 1 cubre la pantalla; fx,fy = punto de la imagen que cae en x,y
  let i = Math.round(estado.foto), im = imagenes[i]; while (i > 0 && !(im && im.naturalWidth)) im = imagenes[--i];
  if (!im || !im.naturalWidth) return;
  const s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * k, w = im.naturalWidth * s, h = im.naturalHeight * s;
  c.drawImage(im, x - w * fx, y - h * fy, w, h);
}
export function pintar(quieto = false) {
  if (!logo || !W) return;
  const g = quieto ? 0 : golpe() * CONFIG.temblor, z = estado.zoom;
  if (!sucio && (z === 0 || g < .004)) return; sucio = false;
  const noche = getComputedStyle(document.documentElement).getPropertyValue('--color-noche') || '#05050f';
  c.setTransform(lienzo.d, 0, 0, lienzo.d, 0, 0);
  c.fillStyle = noche; c.fillRect(0, 0, W, H);
  if (z <= 0) { foto(W / 2, H / 2, 1 + g * .012, .5, .5); return; }
  if (estado.subir >= .999) return;

  
  const s1 = Math.min(W * .86 / logo.w, H * .74 / logo.h), s0 = Math.hypot(W, H) / 2 / logo.r;
  let s = Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * z);
  const fin = { x: W / 2 + (logo.x - logo.w / 2) * s1, y: H / 2 + (logo.y - logo.h / 2) * s1 }, q = 1 - (s - s1) / (s0 - s1);
  let x = W / 2 + (fin.x - W / 2) * q, y = H / 2 + (fin.y - H / 2) * q;
  if (estado.subir > 0) {
    const r = document.getElementById('nav-logo').getBoundingClientRect(), u = estado.subir, s2 = r.width / logo.w;
    const cx = W / 2 + (r.left + r.width / 2 - W / 2) * u, cy = H / 2 + (r.top + r.height / 2 - H / 2) * u; s = s1 + (s2 - s1) * u;
    x = cx + (logo.x - logo.w / 2) * s; y = cy + (logo.y - logo.h / 2) * s;
  }
  const t = performance.now() / 1000, f = g * z * (1 - estado.subir);
  c.save();
  c.translate(x + Math.sin(t * 97) * f * 3, y + Math.cos(t * 83) * f * 3); c.scale(s * (1 + f * .025), s * (1 + f * .025)); c.translate(-logo.x, -logo.y);
  c.lineJoin = 'round'; c.lineWidth = 16; c.strokeStyle = c.fillStyle = '#fff'; c.stroke(logo.silueta); c.fill(logo.silueta);
  c.fillStyle = logo.tinta; c.fill(logo.color, logo.reglaColor === 'nonzero' ? 'nonzero' : 'evenodd');
  if (estado.relleno < 1) {
    c.save(); c.clip(logo.estrella); c.setTransform(lienzo.d, 0, 0, lienzo.d, 0, 0);
    foto(x, y, Math.max(.3, (s / s0) ** .3), .5 + (V.foco.x - .5) * q, .5 + (V.foco.y - .5) * q); c.restore();
  }
  c.globalAlpha = estado.relleno; c.fillStyle = logo.tintaEstrella; c.fill(logo.estrella); c.restore();
}

export function animarIntro() {
  const navLogo = document.getElementById('nav-logo'), pista = '#pista-scroll';
  const palabras = new SplitText('.texto-intro', { type: 'words' });
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    onUpdate() { sucio = true; navLogo.style.visibility = estado.subir >= .999 ? 'visible' : 'hidden'; },
    scrollTrigger: { trigger: '#inicio', start: 'top top', end: () => '+=' + innerHeight * CONFIG.duracion.intro, pin: true, scrub: .6, invalidateOnRefresh: true },
  });
  navLogo.style.visibility = 'hidden';
  tl.to(estado, { foto: V.fotogramas - 1, duration: 4 })
    .to(pista, { autoAlpha: 0, duration: .3 }, .2)
    .to(estado, { zoom: 1, duration: 2.4, ease: 'power1.out' }, 3.6)
    .to(estado, { relleno: 1, duration: .6 }, 5.6)
    .from('.nav-grupo', { autoAlpha: 0, y: -60, duration: .5, ease: 'power2.out' }, 6.3)
    .to(estado, { subir: 1, duration: 1.2, ease: 'power2.inOut' }, 7)
    .to('#que-es', { autoAlpha: 1, duration: .01 }, 7.8)
    .from('#que-es h2', { yPercent: 120, opacity: 0, duration: .6, ease: 'power3.out' }, 7.8)
    .from(palabras.words, { opacity: 0, y: 40, rotate: 8, stagger: .03, duration: .4, ease: 'back.out(2)' }, 8.1)
    .to('#que-es', { yPercent: -25, autoAlpha: 0, duration: .9, ease: 'power1.in' }, 11.4);
  return () => { palabras.revert(); navLogo.style.visibility = ''; };
}
