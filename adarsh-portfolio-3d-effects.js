/* effects3d.js — 3D effects for Adarsh's portfolio (no libraries, works offline, free) */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- CSS ---------- */
  var css = '\
  .hero{position:relative}\
  .hero>*:not(.scene3d){position:relative;z-index:1}\
  .scene3d{position:absolute;right:5%;top:50%;margin-top:-130px;width:260px;height:260px;perspective:900px;pointer-events:none;z-index:0}\
  .par{width:100%;height:100%;display:grid;place-items:center;transform-style:preserve-3d;transition:transform .2s ease-out;\
       transform:rotateX(calc(var(--my,0)*-14deg)) rotateY(calc(var(--mx,0)*18deg))}\
  .bob{transform-style:preserve-3d;animation:bob 6s ease-in-out infinite}\
  @keyframes bob{50%{transform:translateY(-18px)}}\
  .cube{width:150px;height:150px;position:relative;transform-style:preserve-3d;animation:spin3d 22s linear infinite}\
  @keyframes spin3d{from{transform:rotateX(-20deg) rotateY(0)}to{transform:rotateX(-20deg) rotateY(360deg)}}\
  .face{position:absolute;inset:0;display:grid;place-items:center;font-size:2.6rem;border-radius:22px;\
        background:linear-gradient(135deg,rgba(232,200,138,.30),rgba(127,143,176,.20));\
        border:1px solid var(--border);box-shadow:inset 0 0 34px rgba(255,255,255,.10),0 0 22px rgba(0,0,0,.25)}\
  .f1{transform:translateZ(75px)}.f2{transform:rotateY(180deg) translateZ(75px)}\
  .f3{transform:rotateY(90deg) translateZ(75px)}.f4{transform:rotateY(-90deg) translateZ(75px)}\
  .f5{transform:rotateX(90deg) translateZ(75px)}.f6{transform:rotateX(-90deg) translateZ(75px)}\
  .ring{position:absolute;left:50%;top:50%;border-radius:50%;border:2px solid var(--a);opacity:.45;transform-style:preserve-3d}\
  .r1{width:230px;height:230px;margin:-115px 0 0 -115px;animation:ring1 14s linear infinite}\
  .r2{width:190px;height:190px;margin:-95px 0 0 -95px;border-color:var(--c);animation:ring2 18s linear infinite}\
  @keyframes ring1{from{transform:rotateX(72deg) rotateZ(0)}to{transform:rotateX(72deg) rotateZ(360deg)}}\
  @keyframes ring2{from{transform:rotateY(72deg) rotateZ(360deg)}to{transform:rotateY(72deg) rotateZ(0)}}\
  .glare{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .25s}\
  .tilting>.glare{opacity:1}\
  .r3d{opacity:0;transform:perspective(900px) rotateX(22deg) translateY(50px) scale(.96);transition:opacity .8s ease,transform .8s cubic-bezier(.2,.8,.2,1)!important}\
  .r3d.in{opacity:1;transform:none}\
  @media(max-width:700px){.scene3d{right:-40px;top:90px;margin-top:0;transform:scale(.7);opacity:.5}}\
  @media(prefers-reduced-motion:reduce){.cube,.bob,.ring{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- Hero 3D scene ---------- */
  var hero = document.querySelector('.hero');
  if (hero) {
    var icons = ['💻', '🖼️', '▶️', '✒️', '🏷️', '✨'];
    var faces = icons.map(function (ic, i) { return '<div class="face f' + (i + 1) + '">' + ic + '</div>'; }).join('');
    var sc = document.createElement('div');
    sc.className = 'scene3d';
    sc.setAttribute('aria-hidden', 'true');
    sc.innerHTML = '<div class="par"><div class="bob"><div class="ring r1"></div><div class="ring r2"></div><div class="cube">' + faces + '</div></div></div>';
    hero.appendChild(sc);
  }

  if (reduce) return;

  /* ---------- Mouse parallax for the 3D scene ---------- */
  var root = document.documentElement;
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    root.style.setProperty('--mx', ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
    root.style.setProperty('--my', ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
  }, { passive: true });

  /* ---------- 3D tilt + glare on cards ---------- */
  var tiltEls = document.querySelectorAll('.card, .av, .contact');
  tiltEls.forEach(function (el) {
    var g = document.createElement('div');
    g.className = 'glare';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(g);
    var lift = el.classList.contains('card') ? ' translateY(-6px)' : '';
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('tilting');
      el.style.transition = 'transform .08s linear, box-shadow .3s';
      el.style.transform = 'perspective(800px) rotateX(' + ((0.5 - y) * 14).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 16).toFixed(2) + 'deg)' + lift + ' scale(1.02)';
      g.style.background = 'radial-gradient(circle at ' + (x * 100) + '% ' + (y * 100) + '%, rgba(255,255,255,.22), transparent 55%)';
    });
    el.addEventListener('pointerleave', function () {
      el.classList.remove('tilting');
      el.style.transition = 'transform .5s ease, box-shadow .3s';
      el.style.transform = '';
    });
  });

  /* ---------- 3D scroll reveal ---------- */
  var targets = document.querySelectorAll('.card, .about, .contact, h2');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = (sibs % 5) * 90 + 'ms';
        requestAnimationFrame(function () { el.classList.add('in'); });
        setTimeout(function () {
          el.classList.remove('r3d', 'in');
          el.style.transitionDelay = '';
        }, 1200 + (sibs % 5) * 90);
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { el.classList.add('r3d'); io.observe(el); });
  }
})();
