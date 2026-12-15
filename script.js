(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var WA = 'https://wa.me/77074922269?text=';
  var body = document.body, hdr = $('#hdr');
  var lenis = null;

  /* плавная прокрутка */
  if (gsap && ST) gsap.registerPlugin(ST);
  if (window.Lenis && gsap && ST && !RM) {
    lenis = new window.Lenis({ lerp: 0.11 });
    lenis.on('scroll', ST.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* шапка и меню */
  var onScroll = function () { hdr.classList.toggle('is-solid', window.scrollY > 24); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menu = $('#menu'), burger = $('.burger');
  function setMenu(open) {
    menu.hidden = !open;
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(menu.hidden); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1340 && !menu.hidden) setMenu(false); });

  /* якоря: цель - сам блок, с учётом шапки */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href');
    var el = id.length > 1 ? document.getElementById(id.slice(1)) : null;
    if (!el) return;
    e.preventDefault();
    if (!menu.hidden) setMenu(false);
    var top = id === '#top' ? 0 : Math.max(0, el.getBoundingClientRect().top + window.scrollY - hdr.offsetHeight + 1);
    if (lenis) lenis.scrollTo(top, { duration: 1.1 });
    else window.scrollTo({ top: top, behavior: RM ? 'auto' : 'smooth' });
    if (history.replaceState) history.replaceState(null, '', id === '#top' ? location.pathname + location.search : id);
  });

  /* ---------- сцена героя: тяга ---------- */
  var hero = $('.hero'), scene = $('#scene'), noz = $('#noz');
  var hose = $('#hose'), hose2 = $('#hose2'), bitsBox = $('#bits'), shot = $('#shot');
  var ORDER = ['goat', 'bear', 'sofa', 'conv', 'pav', 'floor'];
  var K = {
    goat: { tip: [236, 438], rot: 38, box: [130, 330, 270, 500] },
    bear: { tip: [566, 458], rot: -112, box: [492, 456, 690, 630] },
    sofa: { tip: [250, 552], rot: -22, box: [130, 526, 424, 626] },
    conv: { tip: [356, 642], rot: -78, box: [254, 640, 456, 654] },
    pav: { tip: [806, 634], rot: -160, box: [764, 534, 972, 686] },
    floor: { tip: [480, 650], rot: -58, box: [96, 600, 690, 658] }
  };
  var REST = { x: 420, y: 562, r: -40 };
  var P = { x: REST.x, y: REST.y, r: REST.r };
  var veil = {}, hot = {};
  ORDER.forEach(function (k) {
    veil[k] = $('.veil[data-k="' + k + '"]', scene);
    hot[k] = $('.hot[data-k="' + k + '"]', scene);
    veil[k].style.transformOrigin = (K[k].tip[0] / 10) + '% ' + (K[k].tip[1] / 7.6) + '%';
  });

  function render() {
    noz.style.transform = 'translate(' + (P.x / 10) + '%,' + (P.y / 7.6) + '%) rotate(' + P.r + 'deg)';
    var a = P.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    var hx = P.x + 112 * c, hy = P.y + 112 * s;
    var d = 'M462 586C462 530 ' + (hx + 64 * c).toFixed(1) + ' ' + (hy + 64 * s).toFixed(1) + ' ' + hx.toFixed(1) + ' ' + hy.toFixed(1);
    hose.setAttribute('d', d); hose2.setAttribute('d', d);
  }

  var shotNow = '';
  function setShot(k) {
    if (k === shotNow) return;
    shotNow = k;
    var picsOn = getComputedStyle($('.shot-pics', shot)).display !== 'none';
    $$('[data-k]', shot).forEach(function (el) {
      var on = el.getAttribute('data-k') === k;
      if (on && picsOn && el.tagName === 'IMG' && !el.getAttribute('src')) el.src = el.getAttribute('data-src');
      el.classList.toggle('is-on', on);
    });
  }

  /* пылинки, которые уходят в насадку */
  var seed = 11;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  ORDER.forEach(function (k) {
    var b = K[k].box; K[k].bits = [];
    for (var i = 0; i < 6; i++) {
      var el = document.createElement('i');
      var px = b[0] + rnd() * (b[2] - b[0]), py = b[1] + rnd() * (b[3] - b[1]);
      el.style.left = (px / 10) + '%'; el.style.top = (py / 7.6) + '%';
      bitsBox.appendChild(el);
      K[k].bits.push({ el: el, x: px, y: py });
    }
  });

  function addStep(tl, k, at, from, marks) {
    var s = K[k];
    tl.fromTo(P, { x: from.x, y: from.y, r: from.r }, { x: s.tip[0], y: s.tip[1], r: s.rot, duration: 0.45, ease: 'power2.inOut', immediateRender: false }, at);
    tl.to(veil[k], { scale: 0.02, duration: 0.5, ease: 'power2.in' }, at + 0.42);
    tl.to(veil[k], { opacity: 0, duration: 0.16, ease: 'none' }, at + 0.78);
    s.bits.forEach(function (b, i) {
      var t = at + 0.46 + i * 0.05;
      tl.fromTo(b.el, { opacity: 0 }, { opacity: 0.95, duration: 0.05, ease: 'none' }, t);
      tl.fromTo(b.el, { x: 0, y: 0, scale: 1 }, {
        x: function () { return (s.tip[0] - b.x) / 1000 * scene.offsetWidth; },
        y: function () { return (s.tip[1] - b.y) / 1000 * scene.offsetWidth; },
        scale: 0.35, duration: 0.3, ease: 'power2.in'
      }, t);
      tl.to(b.el, { opacity: 0, duration: 0.05, ease: 'none' }, t + 0.27);
    });
    tl.fromTo(hot[k], { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.22, ease: 'back.out(2.2)' }, at + 0.86);
    marks.push([at + 0.6, k]);
    return { x: s.tip[0], y: s.tip[1], r: s.rot };
  }
  function syncShot(tl, marks, base) {
    var t = tl.time(), k = base;
    for (var i = 0; i < marks.length; i++) if (t >= marks[i][0]) k = marks[i][1];
    if (k && !hovering) setShot(k);
    lastK = k;
  }
  var hovering = false, lastK = 'goat';
  ORDER.forEach(function (k) {
    var on = function () { hovering = true; setShot(k); };
    var off = function () { hovering = false; if (lastK) setShot(lastK); };
    hot[k].addEventListener('mouseenter', on); hot[k].addEventListener('focus', on);
    hot[k].addEventListener('mouseleave', off); hot[k].addEventListener('blur', off);
  });

  function sceneStatic() {
    ORDER.forEach(function (k) {
      veil[k].style.opacity = 0;
      hot[k].style.opacity = 1; hot[k].style.visibility = 'visible'; hot[k].style.transform = 'none';
    });
    render(); setShot('goat');
  }

  render();
  setShot('goat');

  function startScene() {
    if (!gsap || !ST || RM) { sceneStatic(); return; }
    var mm = gsap.matchMedia();

    /* широкий экран: козёл чистится на загрузке, остальное - прокруткой закреплённого героя */
    mm.add('(min-width: 1000px)', function () {
      P.x = REST.x; P.y = REST.y; P.r = REST.r; render(); shotNow = ''; setShot('goat');
      var m0 = [], loadDone = false;
      var loadTl = gsap.timeline({ delay: 0.9, onUpdate: function () { render(); }, onComplete: function () { loadDone = true; } });
      var pos = addStep(loadTl, 'goat', 0, REST, m0);
      var marks = [], at = 0.1;
      var tl = gsap.timeline({
        onUpdate: function () { render(); syncShot(tl, marks, 'goat'); },
        scrollTrigger: {
          trigger: hero, start: 'top top', end: '+=240%', pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (self) { if (!loadDone && self.progress > 0.002) { loadDone = true; loadTl.progress(1); } }
        }
      });
      ORDER.slice(1).forEach(function (k) { pos = addStep(tl, k, at, pos, marks); at += 1.1; });
      tl.to({}, { duration: 0.25 });
    });

    /* телефон и планшет: вся последовательность играет сама один раз */
    mm.add('(max-width: 999px)', function () {
      P.x = REST.x; P.y = REST.y; P.r = REST.r; render(); shotNow = ''; setShot('goat');
      var marks = [], at = 0, pos = REST;
      var tl = gsap.timeline({ delay: 0.8, onUpdate: function () { render(); syncShot(tl, marks, 'goat'); } });
      ORDER.forEach(function (k) { pos = addStep(tl, k, at, pos, marks); at += 1.5; });
      tl.to(P, { x: REST.x, y: REST.y, r: REST.r, duration: 0.6, ease: 'power2.inOut' }, at);
    });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      hero.classList.toggle('is-off', !en[0].isIntersecting);
    }).observe(hero);
  }

  /* ---------- появление блоков ---------- */
  var groups = [];
  $$('.rv, .frame, .steps-grid').forEach(function (el) {
    if (el.closest('.hero')) return;
    var p = el.parentElement, g = null;
    for (var i = 0; i < groups.length; i++) if (groups[i][0] === p) g = groups[i];
    if (!g) { g = [p, 0]; groups.push(g); }
    el.style.setProperty('--d', Math.min(g[1] * 0.08, 0.4) + 's');
    g[1]++;
  });
  function countUp(el) {
    var to = +el.getAttribute('data-to'), t0 = null;
    if (RM) { el.textContent = to; return; }
    var step = function (ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / 1400, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        $$('.cnt', e.target).forEach(countUp);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    $$('.rv, .frame, .steps-grid').forEach(function (el) { if (!el.closest('.hero')) io.observe(el); });

    /* ролики играют только в видимости */
    var vio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.src = v.getAttribute('data-src');
          var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
        } else if (!v.paused) v.pause();
      });
    }, { threshold: 0.35 });
    /* постер подгружается заранее, на подходе к ролику */
    var pio = new IntersectionObserver(function (en) {
      en.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.poster = e.target.getAttribute('data-poster');
        pio.unobserve(e.target);
      });
    }, { rootMargin: '900px 0px' });
    $$('video.loop').forEach(function (v) {
      pio.observe(v);
      if (!RM) vio.observe(v);
      else { v.controls = true; v.src = v.getAttribute('data-src'); }
    });
  } else {
    $$('.rv, .frame, .steps-grid').forEach(function (el) { el.classList.add('in'); });
    $$('video.loop').forEach(function (v) { v.poster = v.getAttribute('data-poster'); v.controls = true; v.src = v.getAttribute('data-src'); });
  }

  /* шланг вдоль блока сложных работ */
  if (gsap && ST && !RM && $('.hoseline path')) {
    gsap.to('.hoseline path', { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.works', start: 'top 75%', end: 'bottom 70%', scrub: 0.5 } });
  }

  /* ---------- форма: заявка уходит в WhatsApp ---------- */
  var form = $('#lead');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, phone = f.phone.value.trim();
      if (phone.replace(/\D/g, '').length < 10) { f.phone.classList.add('is-bad'); f.phone.focus(); return; }
      f.phone.classList.remove('is-bad');
      var text = 'Здравствуйте! Заявка с сайта. Имя: ' + (f.name.value.trim() || '-') + '. Телефон: ' + phone + '. Услуга: ' + f.service.value + '.';
      var c = f.comment.value.trim();
      if (c) text += ' Комментарий: ' + c + '.';
      window.open(WA + encodeURIComponent(text), '_blank');
      $('.form-ok', form).hidden = false;
    });
    form.elements.phone.addEventListener('input', function () { this.classList.remove('is-bad'); });
  }

  /* старт */
  function ready() {
    body.classList.add('ready');
    startScene();
    if (ST) window.addEventListener('load', function () { ST.refresh(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
