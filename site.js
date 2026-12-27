/* Everything is visible without this file; it adds the theme switch, the menu and the scroll effects. */
const root = document.documentElement;
const nav = document.querySelector('.nav');
const menu = document.querySelector('.menu');
const openMenu = (on) => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); };
menu.addEventListener('click', () => openMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (e) => e.target.closest('a') && openMenu(false));

const themeButton = document.querySelector('.theme');
const setTheme = (t) => {
  root.dataset.theme = t;
  themeButton.setAttribute('aria-pressed', t === 'dark');
  document.querySelector('meta[name="theme-color"]').content = t === 'dark' ? '#131118' : '#fffaf0';
};
setTheme(root.dataset.theme);
themeButton.addEventListener('click', () => {
  const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  try { localStorage.setItem('portfolioTheme', t); } catch (e) {}
});

// Projects without a saved screenshot show their name; a fresh one replaces it if the service answers
document.querySelectorAll('[data-shot]').forEach((box) => {
  const img = new Image();
  img.alt = '';
  img.onload = () => img.naturalWidth >= 1000 && box.append(img);
  img.src = `https://s.wordpress.com/mshots/v1/${encodeURIComponent(box.dataset.shot)}?w=1400`;
});

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  // Wrap words so they can move one at a time, leaving highlighted ones whole
  const words = (el) => {
    [...el.childNodes].forEach((n) => {
      if (n.nodeType === 1) return n.classList.contains('mark') && n.classList.add('w');
      if (!n.textContent.trim()) return;
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((t) => {
        if (!t.trim()) return f.append(t);
        const s = document.createElement('span');
        s.className = 'w';
        s.textContent = t;
        f.append(s);
      });
      n.replaceWith(f);
    });
    return el.querySelectorAll('.w');
  };
  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.to('.bar', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

    gsap.from('h1 .row', { yPercent: 60, opacity: 0, rotate: 3, duration: 0.7, ease: 'back.out(1.6)', stagger: 0.12 });
    gsap.fromTo('.hero .mark', { '--grow': 0 }, { '--grow': 1, duration: 0.6, ease: 'power3.out', stagger: 0.12, delay: 0.45 });
    gsap.from('.photo', { scale: 0.85, rotate: 8, opacity: 0, duration: 0.8, ease: 'back.out(1.5)', delay: 0.15 });
    gsap.from('.tag', { scale: 0, duration: 0.5, ease: 'back.out(2.2)', stagger: 0.12, delay: 0.7 });
    gsap.to('.photo', { yPercent: 14, rotate: -5, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.strip div', { xPercent: 0 }, { xPercent: -35, ease: 'none', scrollTrigger: { trigger: '.strip', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });

    document.querySelectorAll('h2').forEach((h) =>
      gsap.from(words(h), { yPercent: 70, opacity: 0, rotate: 5, duration: 0.6, ease: 'back.out(1.7)', stagger: 0.07, scrollTrigger: { trigger: h, start: 'top 86%' } }));
    gsap.fromTo(words(document.querySelector('.say')), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 80%', end: 'bottom 48%', scrub: true } });

    const cards = gsap.utils.toArray('.pillar');
    cards.slice(0, -1).forEach((c, i) =>
      gsap.to(c, { scale: 0.93 + i * 0.03, rotate: i ? 1 : -1.2, ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top 85%', end: 'top 20%', scrub: true } }));

    gsap.from('.jobs .draw', { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '.jobs', start: 'top 65%', end: 'bottom 60%', scrub: 0.4 } });
    gsap.utils.toArray('.job').forEach((j, i) =>
      gsap.from(j, { x: 90, rotate: i % 2 ? -2.5 : 2.5, opacity: 0, duration: 0.7, ease: 'back.out(1.3)', scrollTrigger: { trigger: j, start: 'top 84%' } }));

    gsap.from('.win', { scale: 0.7, y: 60, rotate: (i) => (i % 2 ? 7 : -7), opacity: 0, duration: 0.65, ease: 'back.out(1.8)', stagger: 0.12, scrollTrigger: { trigger: '.wins', start: 'top 78%' } });
    document.querySelectorAll('[data-count]').forEach((el) => {
      const end = +el.dataset.count;
      const v = { n: 0 };
      gsap.to(v, { n: end, duration: 1.2, ease: 'power2.out', onUpdate: () => (el.textContent = Math.round(v.n).toLocaleString('en-IN')), scrollTrigger: { trigger: el, start: 'top 88%' } });
    });
    gsap.from('.kit .chip', { scale: 0, duration: 0.45, ease: 'back.out(2)', stagger: 0.035, scrollTrigger: { trigger: '.kit', start: 'top 80%' } });
    gsap.from('.talk', { scale: 0.88, rotate: -2, ease: 'none', scrollTrigger: { trigger: '.talk', start: 'top 100%', end: 'top 45%', scrub: 0.4 } });
  });
  // Wide screens: projects slide sideways while the section is held. Phones: they pop in one by one
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1000px) and (min-height: 600px)', () => {
    const pin = document.querySelector('#projects');
    const rail = document.querySelector('.rail');
    pin.classList.add('is-rail');
    const far = () => rail.scrollWidth - innerWidth;
    gsap.to(rail, { x: () => -far(), ease: 'none', scrollTrigger: { trigger: pin, start: 'top top', end: () => `+=${far()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, refreshPriority: 1 } });
    return () => pin.classList.remove('is-rail');
  });
  mm.add('(prefers-reduced-motion: no-preference) and (max-width: 999px)', () => {
    gsap.utils.toArray('.proj').forEach((c, i) =>
      gsap.from(c, { y: 80, rotate: i % 2 ? 4 : -4, opacity: 0, duration: 0.6, ease: 'back.out(1.4)', scrollTrigger: { trigger: c, start: 'top 88%' } }));
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}
