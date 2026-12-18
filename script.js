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

  /* ---------- герой: грань «до / после» ходит сама, пальцем или мышью можно вести вручную ---------- */
  var wipes = $$('[data-wipe]'), bPlay = $('#scPlay');
  var userPaused = false, inView = true, tls = [];
  function applyPlay() { tls.forEach(function (t) { if (userPaused || !inView || t.held) t.pause(); else t.resume(); }); }
  function startWipes() {
    wipes.forEach(function (w, i) {
      var st = { p: 50 };
      var put = function () { w.style.setProperty('--p', st.p.toFixed(2)); };
      var tl = null;
      if (gsap && !RM) {
        st.p = 4; put();
        tl = gsap.timeline({ delay: 0.5 + i * 0.55, repeat: -1, onUpdate: put });
        tl.to(st, { p: 96, duration: 2.6, ease: 'power2.inOut' })
          .to(st, { p: 96, duration: 2.2 })
          .to(st, { p: 4, duration: 1.7, ease: 'power2.inOut' })
          .to(st, { p: 4, duration: 1.1 });
        tls.push(tl);
      } else put();
      var drag = false, back = 0;
      var move = function (e) {
        var r = w.getBoundingClientRect();
        st.p = Math.max(2, Math.min(98, (e.clientX - r.left) / r.width * 100)); put();
      };
      w.addEventListener('pointerdown', function (e) {
        if (e.button) return;
        drag = true; clearTimeout(back);
        if (tl) { tl.held = true; applyPlay(); }
        if (w.setPointerCapture) w.setPointerCapture(e.pointerId);
        move(e);
      });
      w.addEventListener('pointermove', function (e) { if (drag) move(e); });
      var end = function () {
        if (!drag) return;
        drag = false;
        if (tl) back = setTimeout(function () {
          /* плавно вернуться к началу круга и продолжить */
          gsap.to(st, { p: 4, duration: 0.8, ease: 'power2.inOut', onUpdate: function () { if (!drag) put(); }, onComplete: function () { if (drag) return; tl.held = false; tl.restart(); applyPlay(); } });
        }, 2200);
      };
      w.addEventListener('pointerup', end); w.addEventListener('pointercancel', end);
    });
    if (!tls.length) return;
    bPlay.hidden = false;
    bPlay.addEventListener('click', function () {
      userPaused = !userPaused;
      bPlay.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
      bPlay.setAttribute('aria-label', userPaused ? 'Продолжить анимацию' : 'Остановить анимацию');
      applyPlay();
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { inView = en[0].isIntersecting; applyPlay(); }).observe($('#wipes'));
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
    startWipes();
    if (ST) window.addEventListener('load', function () { ST.refresh(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
