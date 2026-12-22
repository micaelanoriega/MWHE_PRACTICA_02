// Puerta de entrada, navegación, pop-up de entradas y pantalla de CONTINUE?
import { alternar } from "./sonido.js";
const $ = (s) => document.querySelector(s);

export function avanceCarga(p) {
  const n = Math.round(p * 100);
  $("#carga-barra").style.width = n + "%";
  $("#carga-num").textContent = n;
}
export function esperarEntrada(quieto) {
  $("#carga").hidden = true;
  $("#entrar").hidden = false;
  $('[data-entrar="si"]').focus({ preventScroll: true });
  return new Promise((ok) =>
    document.querySelectorAll("[data-entrar]").forEach((b) =>
      b.addEventListener(
        "click",
        () => {
          alternar(b.dataset.entrar === "si").catch(() => {});
          const fin = () => {
            $("#puerta").remove();
          };
          if (quieto) fin();
          else
            gsap
              .timeline({ onComplete: fin })
              .to(".puerta-hoja", {
                rotateY: -105,
                duration: 1.1,
                ease: "power2.in",
              })
              .to("#puerta", { autoAlpha: 0, duration: 0.45 }, "-=.35");
          ok();
        },
        { once: true }
      )
    )
  );
}
export function iniciarNav(irA) {
  const boton = $("#hamburguesa"),
    menu = $("#menu-movil");
  const cerrar = () => {
    menu.hidden = true;
    boton.setAttribute("aria-expanded", "false");
  };
  boton.addEventListener("click", () => {
    const abrir = menu.hidden;
    menu.hidden = !abrir;
    boton.setAttribute("aria-expanded", abrir);
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      cerrar();
      boton.focus();
    }
  });
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      cerrar();
      irA(a.getAttribute("href").slice(1));
    })
  );
  document
    .querySelectorAll("[data-sonido]")
    .forEach((b) => b.addEventListener("click", () => alternar()));
}
export function iniciarEntradas(lenis) {
  const d = $("#popup"),
    f = $("#form-entradas"),
    cant = $("#cantidad");
  const num = () => Math.max(1, Math.min(6, Math.round(+cant.value) || 1));
  const tipo = () => f.querySelector("[name=tipo]:checked");
  const total = () => {
    $("#total").textContent = tipo().value * num() + " EUR";
    $("#campo-noche").hidden = tipo().value !== "45";
  };
  const paso = (hecho) => {
    $("#paso-elegir").hidden = hecho;
    $("#paso-hecho").hidden = !hecho;
  };
  $("#abrir-entradas").addEventListener("click", () => {
    paso(false);
    total();
    d.showModal();
    lenis()?.stop();
  });
  d.addEventListener("close", () => lenis()?.start());
  $("#cerrar-popup").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => {
    if (e.target === d) d.close();
  });
  f.addEventListener("input", total);
  cant.addEventListener("change", () => {
    cant.value = num();
    total();
  });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    cant.value = num();
    total();
    $("#resumen").textContent = `${num()} x ${
      tipo().closest("label").querySelector("b").textContent
    }${tipo().value === "45" ? ", " + $("#noche").value : ""}. Habrían sido ${
      $("#total").textContent
    }.`;
    paso(true);
    $("#otra").focus();
  });
  $("#otra").addEventListener("click", () => paso(false));
}
// "Volver al baño": vuelve arriba y recarga la web, así se empieza de cero desde la puerta
export function iniciarPie() {
  $("#volver-bano").addEventListener("click", () => {
    scrollTo(0, 0);
    location.reload();
  });
}
