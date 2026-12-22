// Todo lo que vais a cambiar está aquí.
export const CONFIG = {
  video: {
    fotogramas: 80,
    ruta: (n) => `assets/video/frame${String(n - 1).padStart(2, "0")}.webp`,
    foco: { x: 0.5, y: 0.42 },
  },
  // Cuánto scroll dura cada tramo, en alturas de pantalla
  duracion: { intro: 6.5, dias: 2.6, mundo: 5.5 },
  // Fuerza del temblor general: 0 lo apaga, 1 es lo normal
  temblor: 1,
  // Música. Con "pista" vacía suena la base sintetizada.
  // Para usar un tema vuestro: pista: 'assets/audio/yoshi.mp3' y su bpm exacto (un bucle que empiece en el primer bombo).
  musica: {
    bano: { bpm: 128, pista: "" },
    yoshi: { bpm: 122, pista: "" },
    luigi: { bpm: 138, pista: "" },
    mario: { bpm: 150, pista: "" },
  },
};
