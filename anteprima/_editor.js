/* =========================================================
   EDITOR DELL'ANTEPRIMA — solo per le pagine in /anteprima.
   NON va caricato su WordPress.
   - "Modifica": clicca su un testo e riscrivilo
   - le modifiche restano salvate in questo browser
   - "Copia codice": copia il blocco HTML aggiornato da incollare
     in WordPress (o da mandare a Claude)
   - "Ripristina": torna alla versione originale
   ========================================================= */
(function () {
  'use strict';
  var root = document.querySelector('.ip');
  if (!root) return;
  // la bozza è legata a questa versione: se Claude pubblica una versione nuova, la vecchia bozza non la copre
  var h = 0, src = root.innerHTML;
  for (var i = 0; i < src.length; i++) { h = (h * 31 + src.charCodeAt(i)) | 0; }
  var KEY = 'ip-anteprima:' + (document.title || '') + ':' + h;
  var EDIT_SEL = 'h1,h2,h3,p,li strong,li span:not(.ip-list__n),.ip-eyebrow,.ip-card__num,.ip-card__cta,' +
    '.ip-btn,.ip-link,.ip-item__title,.ip-item__tag,.ip-manifesto__line,.ip-marquee__track span,' +
    '.ip-footer li,.ip-footer__claim,.ip-menu a,.ip-embed__ph b,.ip-timeline b,.ip-pillar h3,.ip-pillar p,.ip-quote-big small,.ip-jump a,.ip-chips li,.ip-compare li,.ip-level__tag,.ip-channel__value';
  /* --- ripristina una bozza salvata --- */
  try {
    var saved = localStorage.getItem(KEY);
    if (saved) root.innerHTML = saved;
  } catch (e) {}

  /* --- barra --- */
  var css = document.createElement('style');
  css.textContent =
    '#ipx{position:fixed;right:16px;bottom:16px;z-index:9999;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;max-width:calc(100vw - 32px);font:600 12px/1 Montserrat,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase}' +
    '#ipx button{min-height:44px;padding:0 14px;border:2px solid #FF6B00;background:#111;color:#F7F7EF;cursor:pointer;font:inherit;letter-spacing:inherit;border-radius:2px}' +
    '#ipx button.on{background:#FF6B00;color:#111}' +
    '@media(max-width:560px){#ipx{right:8px;left:8px;bottom:8px;max-width:none;justify-content:stretch;flex-wrap:nowrap;font-size:10px;letter-spacing:.06em}#ipx button{flex:1;padding:0 6px}}' +
    '#ipx-msg{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9999;background:#F7F7EF;color:#111;padding:12px 18px;font:600 14px Montserrat,Arial,sans-serif;display:none;max-width:90vw;text-align:center}' +
    '.ipx-on [data-ipx]{outline:1px dashed rgba(255,107,0,.55);outline-offset:3px;cursor:text}' +
    '.ipx-on [data-ipx]:focus{outline:2px solid #FF6B00;background:rgba(255,107,0,.08)}' +
    '.ipx-on .ip-marquee__track{animation-play-state:paused!important}' +
    '.ipx-on [data-ip-px]{transform:none!important}' +
    '#ipx-box{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.8);display:none;align-items:center;justify-content:center;padding:16px}' +
    '#ipx-box div{background:#111;border:2px solid #FF6B00;padding:16px;width:min(900px,100%);display:flex;flex-direction:column;gap:12px}' +
    '#ipx-box textarea{width:100%;height:60vh;background:#1A1A1A;color:#F7F7EF;border:1px solid #444;font:13px/1.4 monospace;padding:10px}' +
    '#ipx-box p{color:#F7F7EF;font:14px Montserrat,Arial,sans-serif;margin:0}';
  document.head.appendChild(css);

  var bar = document.createElement('div');
  bar.id = 'ipx';
  bar.innerHTML = '<button type="button" data-a="edit">Modifica</button>' +
    '<button type="button" data-a="copy">Copia codice</button>' +
    '<button type="button" data-a="reset">Ripristina</button>';
  document.body.appendChild(bar);
  var msg = document.createElement('div'); msg.id = 'ipx-msg'; document.body.appendChild(msg);
  var box = document.createElement('div'); box.id = 'ipx-box';
  box.innerHTML = '<div><p>Seleziona tutto e copia questo codice (blocco HTML per WordPress).</p><textarea readonly></textarea><button type="button" style="min-height:44px;border:2px solid #FF6B00;background:#FF6B00;color:#111;font:700 12px Montserrat;letter-spacing:.12em;text-transform:uppercase;cursor:pointer">Chiudi</button></div>';
  document.body.appendChild(box);
  box.querySelector('button').addEventListener('click', function () { box.style.display = 'none'; });

  var say = function (t) { msg.textContent = t; msg.style.display = 'block'; clearTimeout(say.t); say.t = setTimeout(function () { msg.style.display = 'none'; }, 2600); };
  var editing = false;

  var setEdit = function (on) {
    editing = on;
    document.documentElement.classList.toggle('ipx-on', on);
    bar.querySelector('[data-a="edit"]').classList.toggle('on', on);
    bar.querySelector('[data-a="edit"]').textContent = on ? 'Fine modifica' : 'Modifica';
    root.querySelectorAll(EDIT_SEL).forEach(function (el) {
      // modifica solo l'elemento più interno, per non rompere la struttura
      if (on && !el.querySelector(EDIT_SEL)) { el.setAttribute('contenteditable', 'true'); el.setAttribute('data-ipx', ''); }
      if (!on) { el.removeAttribute('contenteditable'); el.removeAttribute('data-ipx'); }
    });
    if (on) {
      root.querySelectorAll('[data-ip-reveal]').forEach(function (el) { el.classList.add('is-in'); });
      say('Clicca su un testo e riscrivilo. Le modifiche si salvano da sole.');
    } else save();
  };

  var clean = function () {
    var c = root.cloneNode(true);
    c.querySelectorAll('[spellcheck]').forEach(function (el) { el.removeAttribute('spellcheck'); });
    c.querySelectorAll('[contenteditable],[data-ipx]').forEach(function (el) { el.removeAttribute('contenteditable'); el.removeAttribute('data-ipx'); el.removeAttribute('spellcheck'); });
    c.querySelectorAll('[data-ip-px],.ip-layer').forEach(function (el) { el.style.transform = ''; if (!el.getAttribute('style')) el.removeAttribute('style'); });
    c.querySelectorAll('.is-in').forEach(function (el) { el.classList.remove('is-in'); });
    c.querySelectorAll('.is-scrolled,.is-open').forEach(function (el) { el.classList.remove('is-scrolled', 'is-open'); });
    c.querySelectorAll('.ip-draw').forEach(function (el) { el.style.removeProperty('--len'); el.style.animationDelay = ''; if (!el.getAttribute('style')) el.removeAttribute('style'); });
    c.querySelectorAll('[class=""]').forEach(function (el) { el.removeAttribute('class'); });
    c.classList.remove('ip-noanim');
    // nell'anteprima il modulo è finto e i link puntano ai file: nel codice tornano quelli per WordPress
    c.querySelectorAll('[data-ip-shortcode]').forEach(function (el) { el.replaceWith(document.createTextNode(el.getAttribute('data-ip-shortcode'))); });
    c.querySelectorAll('img[src="alessandro-piccione.jpg"]').forEach(function (i) { i.setAttribute('src', 'https://alessandropiccione.net/wp-content/uploads/2026/12/alessandro-piccione.jpg'); });
    c.querySelectorAll('a[href]').forEach(function (a) {
      var map = { 'index.html': '/', 'scrivimi.html': '/scrivimi/', 'chi-sono.html': '/chi-sono/' };
      var h = a.getAttribute('href'); if (map[h]) a.setAttribute('href', map[h]);
      else if (h.indexOf('cosa-faccio.html') === 0) a.setAttribute('href', '/cosa-faccio/' + h.slice(16));
    });
    return c;
  };
  var save = function () { try { localStorage.setItem(KEY, clean().innerHTML); } catch (e) {} };

  root.addEventListener('input', function () { save(); });
  // Invio va a capo con <br> (WordPress non accetta <div> dentro i paragrafi)
  root.addEventListener('keydown', function (e) {
    if (editing && e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); }
  });
  // in modifica i link non portano altrove
  root.addEventListener('click', function (e) { if (editing && e.target.closest('a')) e.preventDefault(); }, true);
  // incolla solo testo semplice
  root.addEventListener('paste', function (e) {
    if (!editing) return;
    e.preventDefault();
    var t = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, t);
  });

  bar.addEventListener('click', function (e) {
    var a = e.target.getAttribute('data-a');
    if (a === 'edit') setEdit(!editing);
    if (a === 'copy') {
      if (editing) setEdit(false);
      var code = clean().outerHTML;
      var show = function () { box.querySelector('textarea').value = code; box.style.display = 'flex'; box.querySelector('textarea').select(); };
      try {
        navigator.clipboard.writeText(code).then(function () { say('Codice copiato. Incollalo nel blocco HTML della pagina.'); }, show);
      } catch (err) { show(); }
    }
    if (a === 'reset') {
      if (editing) setEdit(false);
      try { localStorage.removeItem(KEY); } catch (err) {}
      location.reload();
    }
  });
})();
