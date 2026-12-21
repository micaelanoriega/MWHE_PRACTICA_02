// La estrella se comporta como una peonza: el ratón (o el dedo) le da impulso, el rozamiento la frena y un muelle la coloca.
export function iniciarEstrella(quieto) {
  const caja = document.getElementById('estrella'), mv = caja.querySelector('model-viewer');
  if (quieto) return;
  let a = 0, v = 0, inc = 0, vi = 0, x = null, y = null, antes = 0, visible = false;
  caja.addEventListener('pointermove', e => {
    if (x !== null) { v = Math.max(-1500, Math.min(1500, v - (e.clientX - x) * 7)); vi = Math.max(-220, Math.min(220, vi - (e.clientY - y) * 2)); }
    x = e.clientX; y = e.clientY;
  });
  const soltar = () => { x = y = null; };
  ['pointerleave', 'pointerup', 'pointercancel'].forEach(t => caja.addEventListener(t, soltar));
  function paso(t) {
    if (!visible) return;
    const d = Math.min(.04, (t - antes) / 1000 || .016); antes = t;
    v *= Math.exp(-1.1 * d);
    const meta = Math.round(a / 360) * 360, suave = Math.max(0, 1 - Math.abs(v) / 260); // el muelle solo actúa cuando ya va lenta
    v += ((meta - a) * 14 - v * 2.4) * suave * d; a += v * d;
    vi += (-inc * 30 - vi * 4) * d; inc += vi * d;
    mv.cameraOrbit = `${a.toFixed(2)}deg ${Math.max(40, Math.min(136, 88 + inc)).toFixed(2)}deg 105%`;
    requestAnimationFrame(paso);
  }
  new IntersectionObserver(([e]) => { const antesVisible = visible; visible = e.isIntersecting; if (visible && !antesVisible) { antes = performance.now(); v += 620; requestAnimationFrame(paso); } }).observe(caja);
}
