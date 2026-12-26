/* =========================================================
   INTERACTIONS — custom cursor, magnetic buttons, parallax
========================================================= */
(() => {
  const isTouch = window.matchMedia('(hover:none), (pointer:coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Ambient cursor-follow glow ---------- */
  const glow = document.getElementById('cursor-glow');
  if (glow && !isTouch){
    let gx = window.innerWidth/2, gy = window.innerHeight/2;
    let gtx = gx, gty = gy;
    let shown = false;

    window.addEventListener('mousemove', (e) => {
      gtx = e.clientX; gty = e.clientY;
      if (!shown){ glow.classList.add('active'); shown = true; }
    }, { passive: true });

    if (!reducedMotion){
      (function glowLoop(){
        gx += (gtx - gx) * 0.08;
        gy += (gty - gy) * 0.08;
        glow.style.transform = `translate(${gx}px, ${gy}px)`;
        requestAnimationFrame(glowLoop);
      })();
    }
  }

  /* ---------- Custom cursor ---------- */
  const cursor = document.getElementById('cursor');
  if (cursor && !isTouch){
    let cx = window.innerWidth/2, cy = window.innerHeight/2;
    let tx = cx, ty = cy;
    const label = cursor.querySelector('.cursor-label');

    window.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });

    function loop(){
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    }
    loop();

    document.querySelectorAll('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hovering');
        label.textContent = el.getAttribute('data-cursor');
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hovering');
        label.textContent = '';
      });
    });

    document.querySelectorAll('a, button').forEach(el => {
      if (el.hasAttribute('data-cursor')) return;
      el.addEventListener('mouseenter', () => {
        cursor.classList.add('hovering');
        label.textContent = 'VIEW';
      });
      el.addEventListener('mouseleave', () => {
        cursor.classList.remove('hovering');
        label.textContent = '';
      });
    });
  } else if (cursor) {
    cursor.remove();
  }

  /* ---------- Magnetic buttons ---------- */
  if (!isTouch && !reducedMotion){
    document.querySelectorAll('.magnetic').forEach(btn => {
      let bx = 0, by = 0;
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const relX = e.clientX - r.left - r.width/2;
        const relY = e.clientY - r.top - r.height/2;
        bx = relX * 0.25; by = relY * 0.25;
        btn.style.transform = `translate(${bx}px, ${by}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0,0)';
      });
    });
  }

  /* ---------- Portrait parallax ---------- */
  const frame = document.getElementById('portrait-frame');
  if (frame && !isTouch && !reducedMotion){
    window.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      frame.style.transform = `translate3d(${nx*8}px, ${ny*8}px, 0) rotateX(${-ny*3}deg) rotateY(${nx*3}deg)`;
    });
  }

  /* ---------- Profile image loading ---------- */
  const img = document.getElementById('profile-img');
  const placeholder = document.getElementById('portrait-placeholder');
  if (img){
    img.addEventListener('load', () => {
      if (img.naturalWidth > 1){
        img.setAttribute('data-loaded', 'true');
        if (placeholder) placeholder.style.display = 'none';
      }
    });
    img.addEventListener('error', () => {
      img.style.display = 'none';
    });
  }
})();
