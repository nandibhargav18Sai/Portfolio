/* Lightweight 2D canvas network, drawn behind the hero only. */
const NeuralBackground = (() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let canvas, ctx, W, H, nodes = [], frame = 0, visible = true, last = 0;
  const mouse = { x: -999, y: -999 };

  function resize(){
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w === W && h === H) return;
    W = w; H = h;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = Array.from({ length: Math.min(80, Math.round(W * H / 14000)) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3
    }));
    draw(0);
  }
  function line(a, b, alpha){
    ctx.globalAlpha = alpha;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  function draw(step){
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = ctx.fillStyle = '#142B4A';
    ctx.lineWidth = .7;
    nodes.forEach((n, i) => {
      n.x = (n.x + n.vx * step + W) % W; n.y = (n.y + n.vy * step + H) % H;
      for (let j = i + 1; j < nodes.length; j++){
        const d = Math.hypot(n.x - nodes[j].x, n.y - nodes[j].y);
        if (d < 130) line(n, nodes[j], .2 * (1 - d / 130));
      }
      const m = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      if (m < 160) line(n, mouse, .3 * (1 - m / 160));
      ctx.globalAlpha = .35;
      ctx.beginPath(); ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2); ctx.fill();
    });
  }
  function loop(t){
    draw(Math.min((t - last) / 16.7, 3)); last = t;
    frame = requestAnimationFrame(loop);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !reduced.matches){ last = performance.now(); frame = requestAnimationFrame(loop); }
    else draw(0);
  }
  function init(){
    canvas = document.getElementById('bg-canvas');
    ctx = canvas && canvas.getContext('2d');
    if (!ctx) return;
    resize();
    new ResizeObserver(resize).observe(canvas);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    window.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }, { passive: true });
  }
  return { init, setScrollProgress(){} };
})();
document.addEventListener('DOMContentLoaded', () => NeuralBackground.init());
