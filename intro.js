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

