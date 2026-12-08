/* O caminho da energia: quadros do Tony num canvas guiado pelo scroll, rotulos HTML presos as ancoras.
   Sem JS, com movimento reduzido ou com a chave "animacao:false" no caminho.json, fica a versao parada. */
(function () {
  var sec = document.querySelector('.cm'); if (!sec || !window.fetch || !window.IntersectionObserver) return;
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduz.matches) return;
  var base = sec.getAttribute('data-base'), larga = window.matchMedia('(min-width:834px)');
  var pad = function (n) { return ('00' + n).slice(-3); };
  /* trabalho nao urgente vai para o tempo ocioso do navegador */
  var ocioso = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 1500 }); } : function (f) { setTimeout(f, 60); };
  var atos = [], pedido = 0;
  function quadro() { pedido = 0; atos.forEach(function (a) { if (a.perto) desenha(a); }); }
  function agenda() { if (!pedido) pedido = requestAnimationFrame(quadro); }

  fetch(sec.getAttribute('data-json')).then(function (r) { return r.json(); }).then(function (cfg) {
    if (!cfg.animacao) return;
    atos = cfg.atos.map(monta).filter(Boolean);
    sec.classList.add('cm-vivo');
    addEventListener('scroll', agenda, { passive: true });
    addEventListener('resize', function () { atos.forEach(function (a) { a.mede = true; }); agenda(); });
    larga.addEventListener && larga.addEventListener('change', function () { atos.forEach(function (a) { a.imgs = null; a.mede = true; if (a.perto) carrega(a); }); agenda(); });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var a = e.target._cm; a.perto = e.isIntersecting; if (a.perto) { carrega(a); a.mede = true; agenda(); } });
    }, { rootMargin: '100% 0px' });
    atos.forEach(function (a) { io.observe(a.el); });
    /* sem clique direito nem arrastar */
    sec.addEventListener('contextmenu', function (e) { if (e.target.closest('canvas,img')) e.preventDefault(); });
  }).catch(function () { /* fica a versao parada */ });

  function monta(c) {
    var el = document.getElementById('ato-' + c.n); if (!el) return null;
    var a = { c: c, el: el, obj: el.querySelector('.cm-obj'), cv: el.querySelector('canvas'), cam: el.querySelector('.cm-rotulos'), visto: false };
    a.ctx = a.cv.getContext('2d'); el._cm = a; el.classList.add('cm-espera');
    var lista = el.querySelectorAll('.cm-lista li');
    a.rots = c.rotulos.map(function (r, i) {
      var li = lista[i], b = document.createElement('button'); b.type = 'button'; b.className = 'cm-rot'; b.tabIndex = -1;
      var txt = li.querySelector('b').textContent, mais = li.textContent.slice(txt.length).trim();
      b.textContent = txt;
      if (mais) { var s = document.createElement('span'); s.className = 'cm-mais'; s.textContent = mais; b.appendChild(s); b.setAttribute('aria-expanded', 'false');
        b.addEventListener('click', function (e) { e.stopPropagation(); var abre = b.getAttribute('aria-expanded') !== 'true'; fechaTodos(); b.setAttribute('aria-expanded', String(abre)); a.mede = true; desenha(a); }); }
      a.cam.appendChild(b); return { r: r, b: b, w: 0, h: 0 };
    });
    document.addEventListener('click', function () { if (a.rots.some(function (x) { return x.b.getAttribute('aria-expanded') === 'true'; })) { fechaTodos(); a.mede = true; desenha(a); } });
    function fechaTodos() { a.rots.forEach(function (x) { if (x.b.hasAttribute('aria-expanded')) x.b.setAttribute('aria-expanded', 'false'); }); }
    return a;
  }

  function carrega(a) {
    if (a.imgs) return;
    var f = larga.matches ? 'd' : 'm', n = a.c.total; a.fmt = f; a.imgs = new Array(n); a.ok = new Array(n);
    var ordem = [], i, passo = 8; /* primeiro um quadro a cada 8 (a cena responde logo), depois o resto */
    for (i = 0; i < n; i += passo) ordem.push(i);
    if (ordem[ordem.length - 1] !== n - 1) ordem.push(n - 1);
    for (i = 0; i < n; i++) if (ordem.indexOf(i) < 0) ordem.push(i);
    /* decodifica fora da thread principal (img.decode) e redesenha no proximo quadro, nunca no onload */
    function pede(k) {
      var im = new Image(); im.decoding = 'async'; a.imgs[k] = im;
      im.src = base + 'ato' + a.c.n + '/' + f + '/' + pad(k) + '.webp';
      var pronto = function () { if (a.imgs !== null && a.fmt === f) { a.ok[k] = true; if (!a.pronto) { a.pronto = true; a.el.classList.remove('cm-espera'); } if (a.perto) agenda(); } };
      (im.decode ? im.decode() : new Promise(function (ok) { im.onload = ok; })).then(pronto, function () {});
    }
    var primeiros = Math.ceil(n / passo) + 1;
    ordem.slice(0, primeiros).forEach(pede);
    var resto = ordem.slice(primeiros);
    (function lote() { if (!resto.length || a.fmt !== f) return; resto.splice(0, 4).forEach(pede); ocioso(lote); })();
  }

  function progresso(a) { var r = a.el.getBoundingClientRect(), t = r.height - innerHeight; return Math.min(1, Math.max(0, -r.top / Math.max(1, t))); }

  function desenha(a) {
    if (!a.imgs) return;
    if (a.mede) {
      a.mede = false; var dpr = Math.min(2, devicePixelRatio || 1); a.W = a.obj.clientWidth; a.H = a.obj.clientHeight;
      a.cv.width = Math.round(a.W * dpr); a.cv.height = Math.round(a.H * dpr); a.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); a.ultimo = -1;
      a.rots.forEach(function (x) { x.w = x.b.offsetWidth; x.h = x.b.offsetHeight; });
    }
    var n = a.c.total, p = progresso(a), q = Math.round(p * (n - 1));
    if (p > .5 && !a.visto) { a.visto = true; if (window.gtag) gtag('event', 'caminho_ato', { ato: a.c.n }); }
    /* quadro carregado mais proximo */
    var k = q, d = 0; while (!a.ok[k] && d < n) { d++; if (a.ok[q - d]) { k = q - d; break; } if (a.ok[q + d]) { k = q + d; break; } }
    if (!a.ok[k]) return;
    var W = a.W, H = a.H, ctx = a.ctx;
    ctx.clearRect(0, 0, W, H); ctx.drawImage(a.imgs[k], 0, 0, W, H);
    var f = a.fmt, M = 8;
    ctx.strokeStyle = '#AEB9CB'; ctx.lineWidth = 1;
    a.rots.forEach(function (x) {
      var r = x.r, pt = r['p' + f][k], ent = Math.min(1, (k - r.de + 1) / 2), sai = Math.min(1, (r.ate - k + 1) / 2), op = pt ? Math.max(0, Math.min(ent, sai)) : 0;
      if (op <= 0) { x.b.style.opacity = 0; x.b.style.pointerEvents = 'none'; return; }
      op = 1 - Math.pow(1 - op, 3);
      var ax = pt[0] * W, ay = pt[1] * H, lado = r[f][0], fio = r[f][1], bw = x.w, bh = x.h, bx, by;
      if (lado === 'c') { bx = ax - bw / 2; by = ay - fio - bh; }
      else if (lado === 'b') { bx = ax - bw / 2; by = ay + fio; }
      else if (lado === 'e') { bx = ax - fio - bw; by = ay - bh / 2; }
      else { bx = ax + fio; by = ay - bh / 2; }
      bx = Math.max(M, Math.min(W - bw - M, bx)); by = Math.max(M, Math.min(H - bh - M, by));
      /* fio do ponto ate a borda mais proxima do texto */
      var ex = Math.max(bx, Math.min(bx + bw, ax)), ey = Math.max(by, Math.min(by + bh, ay));
      ctx.globalAlpha = op;
      if (Math.abs(ex - ax) + Math.abs(ey - ay) > 6) { ctx.beginPath(); ctx.moveTo(ax + .5, ay + .5); ctx.lineTo(ex + .5, ey + .5); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(ax, ay, 4, 0, 6.2832); ctx.fillStyle = '#F7F8FA'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#F5A623'; ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = '#AEB9CB';
      ctx.globalAlpha = 1;
      x.b.style.opacity = op; x.b.style.transform = 'translate3d(' + bx + 'px,' + (by + 6 * (1 - op)) + 'px,0)';
      x.b.style.pointerEvents = op > .5 ? 'auto' : 'none';
    });
  }
})();
