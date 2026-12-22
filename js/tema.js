// Sistema de diseño de Tailwind (@theme): colores y tipografías con nombres propios.
// Se inserta desde aquí, antes de cargar Tailwind, para que el HTML pase el validador del W3C
// (el validador no reconoce <style type="text/tailwindcss"> ni la regla @theme).
document.head.insertAdjacentHTML(
  'beforeend',
  `<style type="text/tailwindcss">
      @theme static {
        --color-noche: #05050f;
        --color-festival: #0000b4;
        --color-estrella: #ffd000;
        --color-yoshi: #4ccc1c;
        --color-yoshi-oscuro: #00391f;
        --color-luigi: #8f52ff;
        --color-luigi-oscuro: #1d0740;
        --color-mario: #dd0000;
        --color-mario-oscuro: #3d0000;
        --font-titulo: "SuperMario256", "Arial Black", sans-serif;
        --font-texto: "Ad Lib", "Trebuchet MS", sans-serif;
      }
    </style>`
);
