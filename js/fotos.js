// Fotos curvas y visor en grande.
// La curvatura es barata: cada foto se corta en tiras (div con la misma imagen de fondo)
// y cada tira se gira un poco sobre un cilindro con CSS 3D. Sin WebGL ni librerías.
const TIRAS = innerWidth < 768 ? 6 : 8, ARCO = 52; // grados de curva total

export function prepararFotos() {
  document.querySelectorAll('.foto-boton').forEach(b => {
    const img = b.querySelector('img'), curva = document.createElement('span');
    curva.className = 'curva tiembla'; curva.dataset.fuerza = '.6'; curva.setAttribute('aria-hidden', 'true');
    curva.style.setProperty('--img', `url("${img.src}")`); curva.style.setProperty('--n', TIRAS);
    for (let i = 0; i < TIRAS; i++) {
      const t = document.createElement('span'); t.className = 'tira'; t.style.setProperty('--i', i);
      t.style.setProperty('--a', ((i - (TIRAS - 1) / 2) * ARCO / TIRAS).toFixed(2) + 'deg'); curva.append(t);
    }
    b.prepend(curva);
  });
  addEventListener('resize', medirFotos); medirFotos();
}

// Calcula, para cada foto, el tamaño de la tarjeta y cómo recortar la imagen (como object-fit: cover)
export function medirFotos() {
  document.querySelectorAll('.curva').forEach(async c => {
    const img = c.nextElementSibling; await img.decode().catch(() => {});
    const W = c.clientWidth, H = c.clientHeight; if (!W || !img.naturalWidth) return;
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight), bw = img.naturalWidth * s, bh = img.naturalHeight * s;
    const r = W / (ARCO * Math.PI / 180);
    Object.entries({ '--w': W, '--r': r, '--bw': bw, '--bh': bh, '--ox': (W - bw) / 2, '--oy': (H - bh) / 2 }).forEach(([k, v]) => c.style.setProperty(k, v.toFixed(1) + 'px'));
  });
}

export function iniciarVisor(lenis) {
  const d = document.getElementById('visor'), im = document.getElementById('visor-img'), num = document.getElementById('visor-num');
  let lista = [], n = 0, origen = null;
  const pinta = () => { im.src = lista[n].querySelector('img').getAttribute('src'); num.textContent = `${n + 1} / ${lista.length}`; };
  const mover = k => { n = (n + k + lista.length) % lista.length; pinta(); };
  document.querySelectorAll('.foto-boton').forEach(b => b.addEventListener('click', () => {
    lista = [...b.closest('.fotos').querySelectorAll('.foto-boton')]; n = lista.indexOf(b); origen = b; pinta();
    d.showModal(); lenis()?.stop();
  }));
  d.addEventListener('close', () => { lenis()?.start(); origen?.focus({ preventScroll: true }); });
  d.addEventListener('click', e => { if (e.target === d || e.target === im) d.close(); });
  document.getElementById('visor-cerrar').addEventListener('click', () => d.close());
  document.getElementById('visor-ant').addEventListener('click', () => mover(-1));
  document.getElementById('visor-sig').addEventListener('click', () => mover(1));
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mover(-1); if (e.key === 'ArrowRight') mover(1); });
}
