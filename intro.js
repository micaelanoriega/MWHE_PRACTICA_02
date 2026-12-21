// Intro: fotogramas en canvas, salida a través de la estrella de la O y logo hasta la navbar.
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
  const copia = document.importNode(svg, true); copia.querySelectorAll('[id]').forEach(e => { if (e.id === 'estrella') e.id = 'tmp-estrella'; else e.removeAttribute('id'); });
  document.body.append(copia); const b = copia.querySelector('#tmp-estrella').getBBox(); copia.remove();
  logo = { w, h, silueta: new Path2D(p('silueta').getAttribute('d')), color: new Path2D(p('color').getAttribute('d')), estrella: new Path2D(p('estrella').getAttribute('d')), tinta: p('color').getAttribute('fill'), x: b.x + b.width / 2, y: b.y + b.height * .54, r: b.width * .17 };
}

export function medir() {
  const d = Math.min(devicePixelRatio || 1, innerWidth < 768 ? 1.5 : 2);
  W = lienzo.clientWidth; H = lienzo.clientHeight;
  lienzo.width = W * d; lienzo.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); lienzo.d = d; sucio = true;
}

export const repintar = () => { sucio = true; };

