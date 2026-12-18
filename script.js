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

  /* ---------- герой: насадка стирает пыль с комнаты, курсор или палец ведут её вручную ---------- */
  function startRoom() {
    var box = $('#room'), dirty = $('.room-d', box), cv = $('.room-cv', box), noz = $('#noz'), btn = $('#scPlay');
    if (!gsap || RM || !cv.getContext) { box.classList.add('is-live'); return; }
    var ctx = cv.getContext('2d'), W = 0, H = 0, R = 0, dpr = 1, brush = null;
    var pos = { x: 0.2, y: 0.7, o: 0, r: 14 }, last = null, held = false, paused = false, seen = true, dusty = true, tl, idle = 0;
    function size() {
      W = box.clientWidth; H = box.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      R = Math.max(H * 0.19, W * 0.1);
      box.style.setProperty('--rh', H + 'px');
      brush = document.createElement('canvas'); brush.width = brush.height = Math.ceil(R * 2 * dpr);
      var b = brush.getContext('2d'), c = brush.width / 2, g = b.createRadialGradient(c, c, 0, c, c, c);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.6, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      b.fillStyle = g; b.fillRect(0, 0, brush.width, brush.height);
    }
    function soil() {
      /* тот же кадр и та же точка, что у object-fit: cover */
      var iw = dirty.naturalWidth, ih = dirty.naturalHeight, k = Math.max(cv.width / iw, cv.height / ih);
      var op = getComputedStyle(cv).objectPosition.split(' ');
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(dirty, (cv.width - iw * k) * parseFloat(op[0]) / 100, (cv.height - ih * k) * parseFloat(op[1]) / 100, iw * k, ih * k);
      last = null;
    }
    function wipe(x, y) {
      if (!dusty) { last = null; return; }
      ctx.globalCompositeOperation = 'destination-out';
      var f = last || [x, y], d = Math.hypot(x - f[0], y - f[1]), n = Math.max(1, Math.ceil(d / (R * 0.2)));
      for (var i = 1; i <= n; i++) ctx.drawImage(brush, (f[0] + (x - f[0]) * i / n - R) * dpr, (f[1] + (y - f[1]) * i / n - R) * dpr);
      last = [x, y];
    }
    function place() {
      noz.style.opacity = pos.o;
      noz.style.transform = 'translate(' + (pos.x * W - noz.clientWidth / 2).toFixed(1) + 'px,' + (pos.y * H).toFixed(1) + 'px) rotate(' + pos.r.toFixed(1) + 'deg)';
    }
    function sync() { if (!tl) return; if (paused || !seen || held) tl.pause(); else tl.resume(); }
    function build() {
      if (tl) tl.kill();
      var work = false, x0 = W > 900 ? 0.16 : 0.02, x1 = 0.98;
      gsap.set(cv, { opacity: 1 }); pos.o = 0; pos.x = x0; pos.y = 0.68; dusty = true; box.classList.remove('is-clean'); soil();
      tl = gsap.timeline({ repeat: -1, delay: 0.7, onUpdate: function () { place(); if (work) wipe(pos.x * W, pos.y * H); } });
      tl.call(function () { work = true; last = null; })
        .fromTo(pos, { o: 0 }, { o: 1, duration: 0.25 }, 0);
      var rows = [0.68, 0.47, 0.88, 0.27, 0.07], right = true;
      rows.forEach(function (y, i) {
        if (i) tl.to(pos, { y: y, duration: 0.32, ease: 'sine.inOut' });
        tl.to(pos, { x: right ? x1 : x0, duration: 1.25, ease: 'sine.inOut' }, i ? '-=0.1' : 0.1);
        tl.to(pos, { r: right ? -16 : 16, duration: 0.5, ease: 'sine.out' }, '<');
        right = !right;
      });
      tl.to(cv, { opacity: 0, duration: 0.45 })
        .to(pos, { o: 0, duration: 0.3 }, '<')
        .call(function () { work = false; dusty = false; box.classList.add('is-clean'); })
        .to({}, { duration: 4 })
        /* пыль оседает обратно */
        .call(function () { box.classList.remove('is-clean'); ctx.clearRect(0, 0, cv.width, cv.height); soil(); pos.x = x0; pos.y = 0.68; })
        .to(cv, { opacity: 1, duration: 1.5, ease: 'sine.inOut' })
        .call(function () { dusty = true; })
        .to({}, { duration: 0.6 });
      sync();
    }
    function hand(e) {
      if (e.pointerType !== 'mouse' && !e.isPrimary) return;
      if (!dusty || paused) return;
      var r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (!held) { held = true; last = null; sync(); gsap.set(noz, { transition: 'none' }); }
      var dx = last ? x - last[0] : 0;
      pos.r += (Math.max(-22, Math.min(22, -dx * 1.4)) - pos.r) * 0.2;
      var keep = [pos.x, pos.y]; hand.back = hand.back || keep;
      pos.x = x / W; pos.y = y / H; pos.o = 1; place(); wipe(x, y);
      clearTimeout(idle); idle = setTimeout(release, 1500);
    }
    function release() {
      if (!held) return;
      var b = hand.back; hand.back = null;
      gsap.to(pos, { x: b[0], y: b[1], duration: 0.5, ease: 'sine.inOut', onUpdate: place, onComplete: function () { held = false; last = null; sync(); } });
    }
    box.addEventListener('pointermove', hand);
    btn.addEventListener('click', function () {
      paused = !paused;
      btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      btn.setAttribute('aria-label', paused ? 'Продолжить анимацию' : 'Остановить анимацию');
      sync();
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; sync(); }).observe(box);
    function go() { size(); build(); box.classList.add('is-live'); btn.hidden = false; }
    (dirty.decode ? dirty.decode() : Promise.resolve()).then(go, function () { box.classList.add('is-live'); });
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { if (box.clientWidth !== W || Math.abs(box.clientHeight - H) > 4) { size(); build(); } }, 180);
    });
  }

  /* ---------- грань «до / после» ходит сама, пальцем или мышью можно вести вручную ---------- */
  var wipes = $$('[data-wipe]'), bPlay = $('#wpPlay');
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
    startRoom();
    startWipes();
    if (ST) window.addEventListener('load', function () { ST.refresh(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
