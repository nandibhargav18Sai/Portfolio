/* =========================================================
   SCROLL — Lenis smooth scroll + GSAP ScrollTrigger choreography
========================================================= */
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lenis;
  if (typeof Lenis !== 'undefined' && !reducedMotion){
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    function raf(time){ lenis.raf(time); requestAnimationFrame(raf); }
    if (typeof gsap === 'undefined') requestAnimationFrame(raf);

    // An in-progress glide would override a nav link's jump, so stop it first.
    document.addEventListener('click', (e) => {
      if (e.target.closest('a[href^="#"]')) lenis.reset();
    });
  }

  if (!reducedMotion && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined'){
    gsap.registerPlugin(ScrollTrigger);

    if (lenis){
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    }

    // Overall scroll progress drives the background camera dolly
    ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        if (typeof NeuralBackground !== 'undefined' && NeuralBackground.setScrollProgress){
          NeuralBackground.setScrollProgress(self.progress);
        }
      }
    });

    // Hero text reveal — one orchestrated entrance
    gsap.set('.reveal-line span', { yPercent: 110, opacity: 0 });
    gsap.set('.hero-status-strip, .hero-kicker, .hero-sub, .hero-actions', { opacity: 0, y: 16 });
    gsap.set('.hero-portrait', { opacity: 0, y: 24 });

    window.playHeroIntro = () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to('.hero-status-strip', { opacity: 1, y: 0, duration: 0.5 })
        .to('.hero-kicker', { opacity: 1, y: 0, duration: 0.6 }, '-=0.25')
        .to('.reveal-line span', { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, '-=0.35')
        .to('.hero-sub', { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
        .to('.hero-actions', { opacity: 1, y: 0, duration: 0.6 }, '-=0.45')
        .to('.hero-portrait', { opacity: 1, y: 0, duration: 0.8 }, '-=0.5');
    };

    // Editorial heading + section content fade-up on scroll (kept minimal/deliberate)
    gsap.utils.toArray('.section:not(#hero)').forEach((section) => {
      const targets = section.querySelectorAll('.eyebrow, .editorial-heading, .section-heading, .section-lede');
      if (!targets.length) return;
      gsap.from(targets, {
        opacity: 0,
        y: 24,
        duration: 0.8,
        ease: 'power2.out',
        stagger: 0.06,
        scrollTrigger: { trigger: section, start: 'top 75%' }
      });
    });

    // Timeline dots light up as they enter view
    document.querySelectorAll('.timeline-item').forEach((item) => {
      ScrollTrigger.create({
        trigger: item,
        start: 'top 80%',
        onEnter: () => item.classList.add('in-view'),
      });
    });

    // Project rows: subtle depth entrance
    gsap.utils.toArray('.project-row').forEach((row, i) => {
      gsap.from(row, {
        opacity: 0,
        y: 40,
        duration: 0.7,
        ease: 'power2.out',
        scrollTrigger: { trigger: row, start: 'top 85%' }
      });
    });

  } else {
    // Fallback: reveal hero immediately if GSAP unavailable
    document.querySelectorAll('.reveal-line span').forEach(el => { el.style.opacity = 1; });
  }
})();
