/* =========================================================
   ALESSANDROPICCIONE.NET — JS GLOBALE (leggero, senza librerie)
   - navbar: stato "scrolled" + menu mobile
   - hero: parallax al movimento del mouse e allo scroll
   - reveal allo scroll
   - form contatti: invio via email (mailto) o WhatsApp
   ========================================================= */
(function () {
  'use strict';
  var ready = function (fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  };

  ready(function () {
    var root = document.querySelector('.ip');
    if (!root) return;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- NAVBAR ---------- */
    var nav = root.querySelector('.ip-nav');
    if (nav) {
      var onScrollNav = function () { nav.classList.toggle('is-scrolled', window.scrollY > 8); };
      onScrollNav();
      window.addEventListener('scroll', onScrollNav, { passive: true });
      var burger = nav.querySelector('.ip-burger');
      if (burger) {
        burger.addEventListener('click', function () {
          var open = nav.classList.toggle('is-open');
          burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      }
    }

    /* ---------- HERO PARALLAX ---------- */
    var hero = root.querySelector('.ip-hero');
    if (hero) {
      // lunghezza reale dei tracciati per l'animazione "disegno a mano"
      hero.querySelectorAll('.ip-draw').forEach(function (p, i) {
        if (p.getTotalLength) {
          var len = Math.ceil(p.getTotalLength());
          p.style.setProperty('--len', len);
          p.style.animationDelay = (0.15 * i) + 's';
        }
      });

      var layers = hero.querySelectorAll('.ip-layer');
      if (!reduced && layers.length) {
        var mx = 0, my = 0, cx = 0, cy = 0, sy = 0, ticking = false;
        hero.addEventListener('pointermove', function (e) {
          var r = hero.getBoundingClientRect();
          mx = (e.clientX - r.left) / r.width - 0.5;   // -0.5 → 0.5
          my = (e.clientY - r.top) / r.height - 0.5;
          request();
        });
        hero.addEventListener('pointerleave', function () { mx = 0; my = 0; request(); });
        window.addEventListener('scroll', function () { sy = window.scrollY; request(); }, { passive: true });

        var request = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
        var update = function () {
          ticking = false;
          cx += (mx - cx) * 0.12;
          cy += (my - cy) * 0.12;
          layers.forEach(function (l) {
            var d = parseFloat(l.getAttribute('data-depth')) || 0.2;
            var x = -cx * 80 * d;
            var y = -cy * 60 * d + sy * d * 0.5;
            l.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
          });
          if (Math.abs(mx - cx) > 0.001 || Math.abs(my - cy) > 0.001) request();
        };
      }
    }

    /* ---------- REVEAL ---------- */
    var rev = root.querySelectorAll('[data-ip-reveal]');
    if (reduced || !('IntersectionObserver' in window)) {
      root.classList.add('ip-noanim');
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      rev.forEach(function (el) { io.observe(el); });
    }

    /* ---------- FORM CONTATTI ----------
       Nessun plugin necessario: il form compone una mail precompilata
       (oppure un messaggio WhatsApp se si clicca "Invia su WhatsApp").
       Se in futuro usi un plugin (Contact Form 7, WPForms, Fluent Forms)
       sostituisci il <form> con lo shortcode: gli stili .ip-field restano validi. */
    var form = root.querySelector('#ip-contact-form');
    if (form) {
      var build = function () {
        var f = new FormData(form);
        return 'Nome: ' + (f.get('nome') || '') +
          '\nAgenzia / Struttura / Azienda: ' + (f.get('azienda') || '') +
          '\nAmbito: ' + (f.get('ambito') || '') +
          '\nTelefono / WhatsApp: ' + (f.get('telefono') || '') +
          '\n\n' + (f.get('messaggio') || '');
      };
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!form.reportValidity()) return;
        var to = form.getAttribute('data-email');
        var subj = 'Richiesta dal sito — ' + (new FormData(form).get('ambito') || 'Contatto');
        window.location.href = 'mailto:' + to + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(build());
        form.classList.add('is-sent');
      });
      var wa = form.querySelector('[data-ip-wa]');
      if (wa) {
        wa.addEventListener('click', function () {
          if (!form.reportValidity()) return;
          var num = form.getAttribute('data-whatsapp');
          window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(build()), '_blank', 'noopener');
          form.classList.add('is-sent');
        });
      }
    }

    /* anno nel footer */
    root.querySelectorAll('[data-ip-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  });
})();
