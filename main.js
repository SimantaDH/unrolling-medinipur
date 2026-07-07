/* Unrolling Medinipur — vanilla JS only, no external dependencies. */
(function(){
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- GATE ---------------- */
  var gate = document.getElementById('gate');
  var gateCheck = document.getElementById('gateCheck');
  var gateLabel = document.getElementById('gateLabel');
  var gateHint = document.getElementById('gateHint');
  var site = document.getElementById('site');

  function openSite(){
    gateCheck.setAttribute('aria-pressed','true');
    gateLabel.textContent = 'Yes — let\'s walk in.';
    gateHint.textContent = 'unrolling…';
    document.body.style.overflow = '';
    setTimeout(function(){
      gate.classList.add('is-hidden');
      site.removeAttribute('aria-hidden');
      site.setAttribute('tabindex','-1');
    }, 450);
  }

  if (gate){
    document.body.style.overflow = 'hidden';
    gateCheck.addEventListener('click', openSite);
    gateCheck.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openSite(); }
    });
    // allow Escape to skip, for accessibility / repeat visitors
    window.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && !gate.classList.contains('is-hidden')) openSite();
    });
  }

  /* ---------------- NAV ---------------- */
  var burger = document.getElementById('navBurger');
  var navLinks = document.getElementById('navLinks');
  if (burger){
    burger.addEventListener('click', function(){
      var open = navLinks.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){
        navLinks.classList.remove('is-open');
        burger.setAttribute('aria-expanded','false');
      });
    });
  }

  // active-section highlighting
  var navAnchors = document.querySelectorAll('[data-nav]');
  var sections = Array.prototype.map.call(navAnchors, function(a){
    return document.getElementById(a.getAttribute('href').slice(1));
  }).filter(Boolean);

  function highlightNav(){
    var y = window.scrollY + window.innerHeight * 0.3;
    var current = null;
    sections.forEach(function(sec){
      if (sec.offsetTop <= y) current = sec.id;
    });
    navAnchors.forEach(function(a){
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });
  }

  /* ---------------- SCROLL PROGRESS ROD ---------------- */
  var scrollFill = document.getElementById('scrollFill');
  function updateScrollRod(){
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    if (scrollFill) scrollFill.style.height = pct + '%';
  }

  var ticking = false;
  window.addEventListener('scroll', function(){
    if (!ticking){
      window.requestAnimationFrame(function(){
        updateScrollRod();
        highlightNav();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
  updateScrollRod();
  highlightNav();

  /* ---------------- REVEAL ON SCROLL ---------------- */
  var revealables = document.querySelectorAll('.wrap > *, .quote, .info-card, .model-card, .ritual-card, .team-card, .fact');
  revealables.forEach(function(el){ el.classList.add('reveal'); });

  if ('IntersectionObserver' in window && !reduceMotion){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    revealables.forEach(function(el){ io.observe(el); });
  } else {
    revealables.forEach(function(el){ el.classList.add('is-visible'); });
  }

  /* ---------------- ACCORDIONS (questionnaire + bibliography) ---------------- */
  document.querySelectorAll('[data-acc]').forEach(function(btn){
    var body = btn.nextElementSibling;
    btn.setAttribute('aria-expanded','false');
    btn.addEventListener('click', function(){
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
      body.style.maxHeight = isOpen ? '0px' : (body.scrollHeight + 20) + 'px';
    });
  });

  /* ---------------- TABS ---------------- */
  var tabButtons = document.querySelectorAll('.tabs__btn');
  tabButtons.forEach(function(btn){
    btn.addEventListener('click', function(){
      var target = btn.getAttribute('data-tab');
      tabButtons.forEach(function(b){ b.classList.remove('is-active'); b.setAttribute('aria-selected','false'); });
      document.querySelectorAll('.tabs__panel').forEach(function(p){ p.classList.remove('is-active'); });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected','true');
      var panel = document.getElementById(target);
      if (panel) panel.classList.add('is-active');
    });
  });

  /* ---------------- PIGMENTS ---------------- */
  var pigmentRow = document.getElementById('pigmentRow');
  var pigmentReveal = document.getElementById('pigmentReveal');
  if (pigmentRow){
    pigmentRow.addEventListener('click', function(e){
      var btn = e.target.closest('.pig');
      if (!btn) return;
      pigmentReveal.textContent = btn.dataset.name + ' — ' + btn.dataset.source + '.';
    });
  }

  /* ---------------- FIELD MAP TOOLTIPS ---------------- */
  var mapTip = document.getElementById('mapTip');
  var mapTipTitle = document.getElementById('mapTipTitle');
  var mapTipDesc = document.getElementById('mapTipDesc');
  document.querySelectorAll('.fieldmap__pin').forEach(function(pin){
    pin.addEventListener('click', function(e){
      var place = pin.getAttribute('data-place');
      var desc = pin.getAttribute('data-desc');
      mapTipTitle.textContent = place;
      mapTipDesc.textContent = desc;
      mapTip.hidden = false;
      var rect = pin.getBoundingClientRect();
      var parentRect = pin.closest('.fieldmap').getBoundingClientRect();
      var left = rect.left - parentRect.left;
      var top = rect.top - parentRect.top;
      // keep tooltip inside container
      var maxLeft = parentRect.width - 280;
      mapTip.style.left = Math.max(0, Math.min(left, maxLeft)) + 'px';
      mapTip.style.top = Math.max(0, top - 90) + 'px';
    });
  });
  document.addEventListener('click', function(e){
    if (mapTip && !mapTip.hidden && !e.target.closest('.fieldmap__pin') && !e.target.closest('.fieldmap__tooltip')){
      mapTip.hidden = true;
    }
  });

  /* ---------------- FOOTER YEAR ---------------- */
  var footYear = document.getElementById('footYear');
  if (footYear) footYear.textContent = new Date().getFullYear();

  /* ---------------- EMBER PARTICLE CANVASES ---------------- */
  function initEmbers(canvasId, density){
    var canvas = document.getElementById(canvasId);
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext('2d');
    var parent = canvas.parentElement;
    var particles = [];
    var w, h;

    function resize(){
      w = canvas.width = parent.clientWidth;
      h = canvas.height = parent.clientHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function makeParticle(){
      return {
        x: Math.random() * w,
        y: h + Math.random() * 40,
        r: 1 + Math.random() * 2.2,
        speed: 0.3 + Math.random() * 0.9,
        drift: (Math.random() - 0.5) * 0.6,
        life: Math.random(),
        hue: Math.random() > 0.5 ? '227,165,48' : '232,98,58'
      };
    }
    var count = Math.max(18, Math.floor((w * h) / (density || 26000)));
    for (var i=0;i<count;i++){ particles.push(makeParticle()); }

    var lastT = 0;
    function frame(t){
      if (!lastT) lastT = t;
      var dt = Math.min(32, t - lastT);
      lastT = t;
      ctx.clearRect(0,0,w,h);
      particles.forEach(function(p){
        p.y -= p.speed * (dt/16);
        p.x += p.drift * (dt/16);
        p.life += 0.002 * (dt/16);
        var alpha = 0.55 * (1 - Math.min(1, p.y / h < 0 ? 1 : 0)) ;
        alpha = Math.max(0, Math.min(0.7, (p.y / h)));
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.hue + ',' + alpha.toFixed(2) + ')';
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fill();
        if (p.y < -10){
          Object.assign(p, makeParticle(), { y: h + 10 });
        }
      });
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  initEmbers('emberCanvas', 22000);
  initEmbers('gajanEmbers', 16000);

})();
