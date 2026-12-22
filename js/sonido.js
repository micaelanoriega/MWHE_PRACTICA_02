// Sonido "desde el baño": toda la música pasa por un filtro que solo deja oír los graves.
// "apertura" (0 a 1) es la puerta: 0 cerrada, 1 dentro de la sala. La mueve el scroll.
import { CONFIG } from "./config.js";

let ctx, filtro, bus, eco, maestro, ruido, curva;
let nombre = "bano",
  siguiente = null,
  paso = 0,
  compas = 0,
  tiempoPaso = 0;
let golpes = [],
  ultimo = -9,
  activo = false;
const pistas = {};
let fuente = null;
export const sonido = { apertura: 0 };

const reloj = () =>
  ctx && ctx.state === "running" ? ctx.currentTime : performance.now() / 1000;
let relojAudio = false;
const nota = (n) => 440 * 2 ** ((n - 69) / 12);

/* ---------- instrumentos ---------- */
function env(t, v, d, destino = bus) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  g.connect(destino);
  return g;
}
function osc(tipo, f, t, d, destino) {
  const o = ctx.createOscillator();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  o.connect(destino);
  o.start(t);
  o.stop(t + d + 0.02);
  return o;
}
function bombo(t, v = 1, d = 0.32, sucio = false) {
  let sal = bus;
  if (sucio) {
    sal = ctx.createWaveShaper();
    sal.curve = curva;
    const g = ctx.createGain();
    g.gain.value = 0.55;
    sal.connect(g).connect(bus);
  }
  const o = osc("sine", 165, t, d, env(t, v, d, sal));
  o.frequency.exponentialRampToValueAtTime(46, t + 0.09);
}
function soplo(t, v, d, tipo, f, q = 1) {
  const s = ctx.createBufferSource();
  s.buffer = ruido;
  const b = ctx.createBiquadFilter();
  b.type = tipo;
  b.frequency.value = f;
  b.Q.value = q;
  s.connect(b).connect(env(t, v, d));
  s.start(t, Math.random());
  s.stop(t + d + 0.02);
}
const plato = (t, v = 0.12, d = 0.05) => soplo(t, v, d, "highpass", 8000);
const palma = (t, v = 0.3) => soplo(t, v, 0.16, "bandpass", 1700, 0.9);
function conga(t, f, v = 0.35) {
  const o = osc("sine", f * 1.35, t, 0.2, env(t, v, 0.2));
  o.frequency.exponentialRampToValueAtTime(f, t + 0.04);
}
function bajo(t, n, d, v = 0.4, tipo = "triangle") {
  osc(tipo, nota(n), t, d, env(t, v, d));
}
function tecla(t, n, v = 0.1, d = 0.5) {
  osc("sine", nota(n), t, d, env(t, v, d));
  osc("sine", nota(n) * 4, t, 0.08, env(t, v * 0.35, 0.08));
}
function sierra(t, n, d, v, corte, q = 4) {
  const b = ctx.createBiquadFilter();
  b.type = "lowpass";
  b.Q.value = q;
  b.frequency.setValueAtTime(corte, t);
  b.frequency.exponentialRampToValueAtTime(Math.max(180, corte * 0.12), t + d);
  b.connect(env(t, v, d * 1.2));
  osc("sawtooth", nota(n), t, d, b);
  return b;
}

/* ---------- patrones de 16 pasos, originales ---------- */
const ACIDO = [33, 0, 45, 33, 34, 0, 33, 40, 0, 33, 45, 0, 34, 33, 0, 43];
const RIFF = [57, 0, 0, 57, 0, 0, 60, 0, 0, 56, 0, 0, 57, 0, 64, 0];
const ACORDES = [
  [57, 60, 64, 67],
  [53, 57, 60, 64],
];
const patrones = {
  bano(t, p) {
    if (p % 4 === 0) bombo(t, 1);
    if (p % 4 === 2) bajo(t, 33, 0.2, 0.55);
  },
  yoshi(t, p, c) {
    if (p % 4 === 0) bombo(t, 0.85, 0.26);
    plato(t, p % 4 === 2 ? 0.11 : 0.035, 0.04);
    if ([3, 6, 11, 14].includes(p)) conga(t, p === 6 || p === 14 ? 290 : 205);
    if ([0, 3, 10].includes(p)) bajo(t, c % 2 ? 29 : 33, 0.28, 0.5);
    if (p === 0 || p === 7)
      ACORDES[c % 2].forEach((n) => tecla(t, n, 0.075, 0.9));
    const m = [76, 0, 0, 72, 0, 74, 0, 0, 69, 0, 0, 72, 0, 0, 67, 0][
      (p + (c % 4 === 3 ? 3 : 0)) % 16
    ];
    if (m && c % 4 > 0) tecla(t, m, 0.09, 0.3);
    if (p === 4 || p === 12) palma(t, 0.16);
  },
  luigi(t, p, c) {
    if (p % 4 === 0) bombo(t, 1, 0.3);
    else bajo(t, 28, 0.11, 0.42, "sine");
    if (p % 4 === 2) plato(t, 0.15, 0.07);
    if (ACIDO[p])
      sierra(
        t,
        ACIDO[p],
        0.13,
        0.12,
        700 + (1700 * (1 + Math.sin(c * 0.8 + p * 0.1))) / 2,
        13
      );
    if (p === 0 && c % 4 === 2) {
      const o = osc("sine", nota(69), t, 2.4, env(t, 0.07, 2.4));
      o.frequency.linearRampToValueAtTime(nota(76), t + 0.9);
      o.frequency.linearRampToValueAtTime(nota(68), t + 2.3);
    }
  },
  mario(t, p, c) {
    if (p % 4 === 0) bombo(t, 1.5, 0.27, true);
    if (p % 4 === 2) {
      bajo(t, 33, 0.12, 0.5, "square");
      plato(t, 0.17, 0.06);
    }
    if (p === 4 || p === 12) palma(t, 0.28);
    if (RIFF[p] && c % 8 > 1) {
      sierra(t, RIFF[p], 0.17, 0.1, 4200, 3);
      sierra(t, RIFF[p] + 12.1, 0.17, 0.06, 5200, 3);
    }
    if (c % 8 === 7 && p % 2 === 0 && p > 7) palma(t, 0.12 + p * 0.012);
  },
};

/* ---------- secuenciador: marca el ritmo aunque no haya sonido ---------- */
function programar() {
  const audio = !!ctx && ctx.state === "running";
  const ahora = reloj();
  if (audio !== relojAudio || ahora - tiempoPaso > 0.5) {
    relojAudio = audio;
    tiempoPaso = ahora + 0.05;
    paso = 0;
    golpes = [];
    ultimo = -9;
    if (audio) arrancarPista(tiempoPaso);
  }
  while (tiempoPaso < ahora + 0.14) {
    if (paso === 0 && siguiente) {
      nombre = siguiente;
      siguiente = null;
      compas = 0;
      if (audio) arrancarPista(tiempoPaso);
    }
    if (paso % 4 === 0) golpes.push(tiempoPaso);
    if (audio && !pistas[nombre]) patrones[nombre](tiempoPaso, paso, compas);
    tiempoPaso += 60 / CONFIG.musica[nombre].bpm / 4;
    if (++paso === 16) {
      paso = 0;
      compas++;
    }
  }
  if (audio) {
    const a = sonido.apertura,
      t = ctx.currentTime;
    filtro.frequency.setTargetAtTime(150 * 75 ** a, t, 0.12);
    bus.gain.setTargetAtTime(1.15 - 0.5 * a, t, 0.15);
    eco.gain.setTargetAtTime(0.5 * (1 - a) + 0.05, t, 0.2);
    if (a < 0.1 && Math.random() < 0.006) {
      // gota del grifo
      const g = ctx.createGain(),
        tt = t + 0.05,
        f = 1300 + Math.random() * 900;
      g.gain.setValueAtTime(0.05, tt);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.12);
      g.connect(maestro);
      g.connect(eco);
      const o = osc("sine", f, tt, 0.12, g);
      o.frequency.exponentialRampToValueAtTime(f * 1.7, tt + 0.05);
    }
  }
}
function arrancarPista(t) {
  if (fuente) {
    fuente.stop(t);
    fuente = null;
  }
  if (!pistas[nombre]) return;
  fuente = ctx.createBufferSource();
  fuente.buffer = pistas[nombre];
  fuente.loop = true;
  fuente.connect(bus);
  fuente.start(t);
}

/* Intensidad del golpe ahora mismo, de 0 a 1 */
export function golpe() {
  const t = reloj() - (relojAudio ? ctx.outputLatency || 0 : 0);
  while (golpes.length && golpes[0] <= t) ultimo = golpes.shift();
  return Math.exp(-Math.max(0, t - ultimo) * 9);
}
export function ponerMundo(n) {
  if (n !== (siguiente || nombre)) siguiente = n === nombre ? null : n;
}
export const suena = () => activo;

export async function alternar(si = !activo) {
  if (si && !ctx) crear();
  activo = si;
  if (ctx) {
    if (si) await ctx.resume();
    maestro.gain.setTargetAtTime(si ? 0.8 : 0, ctx.currentTime, 0.08);
  }
  document.querySelectorAll("[data-sonido]").forEach((b) => {
    b.setAttribute("aria-pressed", si);
  });
}
function crear() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const n = ctx.sampleRate;
  ruido = ctx.createBuffer(1, n * 2, n);
  ruido.getChannelData(0).forEach((_, i, d) => {
    d[i] = Math.random() * 2 - 1;
  });
  curva = Float32Array.from({ length: 512 }, (_, i) =>
    Math.tanh((i / 256 - 1) * 4)
  );
  const azulejos = ctx.createBuffer(2, n * 1.1, n);
  for (const c of [0, 1]) {
    const d = azulejos.getChannelData(c);
    for (let i = 0; i < d.length; i++)
      d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4;
  }
  bus = ctx.createGain();
  filtro = ctx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = 150;
  filtro.Q.value = 0.8;
  eco = ctx.createGain();
  eco.gain.value = 0.5;
  const reverb = ctx.createConvolver();
  reverb.buffer = azulejos;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.ratio.value = 5;
  maestro = ctx.createGain();
  maestro.gain.value = 0;
  bus.connect(filtro);
  filtro.connect(comp);
  filtro.connect(eco);
  eco.connect(reverb).connect(comp);
  comp.connect(maestro).connect(ctx.destination);
  for (const [k, m] of Object.entries(CONFIG.musica))
    if (m.pista)
      fetch(m.pista)
        .then((r) => r.arrayBuffer())
        .then((b) => ctx.decodeAudioData(b))
        .then((b) => {
          pistas[k] = b;
          if (k === nombre) siguiente = k;
        })
        .catch(() => console.warn("No se pudo cargar", m.pista));
}
export function iniciarRitmo() {
  setInterval(programar, 25);
  programar();
  document.addEventListener("visibilitychange", () => {
    if (ctx && activo) document.hidden ? ctx.suspend() : ctx.resume();
  });
}
