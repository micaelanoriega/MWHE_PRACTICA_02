import { golpe, iniciarRitmo, sonido } from "./sonido.js";
import {
  avanceCarga,
  esperarEntrada,
  iniciarNav,
  iniciarEntradas,
  iniciarContinue,
} from "./interfaz.js";

/* Ir a una sección: con Lenis si hay animaciones, salto directo si no */
function irA(id) {
  const el = document.getElementById(id);
  if (!lenis) return el.scrollIntoView();
  const y =
    id === "inicio"
      ? 0
      : ["yoshi", "luigi", "mario"].includes(id)
      ? posicionMundo(id)
      : el;
  lenis.scrollTo(y, {
    duration: 2.2,
    easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  });
}

/* Temblor: todo lo que tenga la clase .tiembla vibra con cada bombo */
function iniciarTemblor() {
  const vivos = new Set();
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) =>
        e.isIntersecting ? vivos.add(e.target) : vivos.delete(e.target)
      ),
    { rootMargin: "10%" }
  );
  document.querySelectorAll(".tiembla").forEach((el, i) => {
    el.f = +(el.dataset.fuerza || 0.8);
    el.i = i;
    io.observe(el);
  });
  let parado = false;
  gsap.ticker.add((t) => {
    const g = golpe() * CONFIG.temblor * (0.75 + 0.6 * sonido.apertura);
    if (g < 0.01 && parado) return;
    parado = g < 0.01;
    vivos.forEach((el) => {
      const k = g * el.f;
      el.style.transform = parado
        ? ""
        : `translate(${(Math.sin(t * 91 + el.i * 2) * k * 2.4).toFixed(2)}px,${(
            Math.cos(t * 79 + el.i) *
            k *
            2.4
          ).toFixed(2)}px) rotate(${(
            Math.sin(t * 67 + el.i * 3) *
            k *
            0.35
          ).toFixed(3)}deg) scale(${(1 + k * 0.028).toFixed(4)})`;
    });
  });
}

async function empezar() {
  iniciarNav(irA);
  iniciarEntradas(() => lenis);
  iniciarContinue(irA);
  iniciarEstrella(quieto);
  iniciarRitmo();
  if (!quieto) iniciarTemblor();
  await Promise.all([
    cargarLogo(),
    document.fonts.ready,
    cargarFotogramas(avanceCarga),
  ]);

  if (quieto) {
    Object.assign(estado, {
      foto: CONFIG.video.fotogramas - 1,
      zoom: 1,
      relleno: 1,
    });
    medir();
    pintar(true);
    addEventListener("resize", () => {
      medir();
      pintar(true);
    });
    await esperarEntrada(true);
    return;
  }
  await esperarEntrada(false);
  lenis.start();
  ScrollTrigger.refresh();
}
