/* Jacqueline Barcelos Interiores — interações leves (sem bibliotecas) */
(function () {
  var page = document.querySelector('.jb-page');
  if (!page) return;
  page.classList.add('jb-js');
  var hasIO = 'IntersectionObserver' in window;

  // 1) Animação de entrada ao rolar
  var reveals = page.querySelectorAll('.jb-reveal');
  if (hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // 2) Cabeçalho fica sólido depois do topo
  var nav = page.querySelector('.jb-nav');
  var onScroll = function () { if (nav) nav.classList.toggle('is-solid', window.scrollY > 80); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3) Contadores animados (+4, +60)
  page.querySelectorAll('[data-count]').forEach(function (el) {
    var alvo = parseInt(el.getAttribute('data-count'), 10);
    var animar = function () {
      var ini = null;
      var passo = function (t) {
        if (!ini) ini = t;
        var p = Math.min((t - ini) / 1400, 1);
        el.textContent = '+' + Math.round(alvo * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(passo);
      };
      requestAnimationFrame(passo);
    };
    if (hasIO) {
      var o = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { animar(); o.disconnect(); }
      }, { threshold: .6 });
      o.observe(el);
    }
  });

  // 4) Galeria: "Ver mais projetos"
  var more = page.querySelector('[data-more]');
  if (more) {
    more.addEventListener('click', function () {
      page.querySelectorAll('.jb-gallery__item.is-hidden').forEach(function (b) { b.classList.remove('is-hidden'); });
      more.style.display = 'none';
    });
  }

  // 5) Visualizador em tela cheia
  var lb = page.querySelector('.jb-lightbox');
  var items = Array.prototype.slice.call(page.querySelectorAll('[data-full]'));
  if (lb && items.length) {
    var img = lb.querySelector('img');
    var count = lb.querySelector('.jb-lb-count');
    var atual = 0;
    var mostrar = function (i) {
      atual = (i + items.length) % items.length;
      img.src = items[atual].getAttribute('data-full');
      img.alt = items[atual].querySelector('img').alt;
      count.textContent = (atual + 1) + ' / ' + items.length;
    };
    var abrir = function (i) { mostrar(i); lb.classList.add('is-open'); document.body.style.overflow = 'hidden'; };
    var fechar = function () { lb.classList.remove('is-open'); document.body.style.overflow = ''; img.removeAttribute('src'); };
    items.forEach(function (b, i) { b.addEventListener('click', function () { abrir(i); }); });
    lb.querySelector('.jb-lb-close').addEventListener('click', fechar);
    lb.querySelector('.jb-lb-prev').addEventListener('click', function () { mostrar(atual - 1); });
    lb.querySelector('.jb-lb-next').addEventListener('click', function () { mostrar(atual + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowLeft') mostrar(atual - 1);
      if (e.key === 'ArrowRight') mostrar(atual + 1);
    });
    // Arrastar para o lado no celular
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) mostrar(atual + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  // 6) Barra fixa de compra (página Paleta Perfeita): aparece depois do topo
  var sticky = page.querySelector('[data-sticky]');
  if (sticky) {
    var onStick = function () {
      var fim = document.body.scrollHeight - window.innerHeight - 400;
      sticky.classList.toggle('is-on', window.scrollY > 700 && window.scrollY < fim);
    };
    window.addEventListener('scroll', onStick, { passive: true });
    onStick();
  }

  // 7) Vídeo de vendas (YouTube): a página mostra só a miniatura (leve).
  //    O player do YouTube só é carregado quando a pessoa toca, e já começa com som.
  var vbox = page.querySelector('.pp-video[data-video]');
  if (vbox) {
    var vplay = vbox.querySelector('.pp-video__play');
    var aquecer = function () {
      // Adianta a conexão com o YouTube quando o dedo/mouse chega no vídeo
      if (aquecer.feito) return; aquecer.feito = true;
      ['https://www.youtube.com', 'https://www.google.com'].forEach(function (u) {
        var l = document.createElement('link'); l.rel = 'preconnect'; l.href = u; document.head.appendChild(l);
      });
    };
    if (vplay) {
      vplay.addEventListener('pointerenter', aquecer, { once: true });
      vplay.addEventListener('touchstart', aquecer, { once: true, passive: true });
      vplay.addEventListener('click', function () {
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube.com/embed/' + vbox.getAttribute('data-video') +
          '?autoplay=1&playsinline=1&rel=0&modestbranding=1';
        f.title = 'Vídeo do curso Paleta Perfeita';
        f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        f.allowFullscreen = true;
        vplay.replaceWith(f);
      });
    }
  }

  // 12) Aviso de cookies (plugin do WordPress): quando ele está na tela, a barra de compra
  //     sobe para não ficar por cima, e o fim da página ganha espaço para nada ficar escondido.
  var ajustarCookies = function () {
    var cb = document.querySelector('.cookieadmin_law_container');
    var h = 0;
    if (cb && getComputedStyle(cb).display !== 'none' && getComputedStyle(cb).visibility !== 'hidden') {
      h = Math.round(cb.getBoundingClientRect().height);
    }
    if (sticky) sticky.style.bottom = h ? (h + 16) + 'px' : '';
    document.body.style.paddingBottom = h ? h + 'px' : '';
    return h;
  };
  var voltas = 0;
  var cookieTimer = setInterval(function () {
    voltas++;
    var h = ajustarCookies();
    if ((!h && voltas > 40) || voltas > 600) clearInterval(cookieTimer); // para de verificar quando o aviso some
  }, 500);
  document.addEventListener('click', function () { setTimeout(ajustarCookies, 50); });

  // 8) Botão "Solicitar orçamento": fecha as opções ao clicar fora ou apertar Esc
  var dds = page.querySelectorAll('.jb-dd');
  if (dds.length) {
    document.addEventListener('click', function (e) {
      dds.forEach(function (d) { if (d.open && !d.contains(e.target)) d.open = false; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') dds.forEach(function (d) { d.open = false; });
    });
  }

  // 10) Temporizador regressivo no topo (Paleta Perfeita).
  //     Conta a partir da primeira visita na aba (não reinicia ao recarregar a página).
  var tbox = page.querySelector('[data-timer]');
  if (tbox) {
    var clock = tbox.querySelector('[data-timer-clock]');
    var ttxt = tbox.querySelector('[data-timer-txt]');
    var duracao = (parseFloat(tbox.getAttribute('data-timer')) || 8) * 60000;
    var chave = 'pp-timer-fim';
    var fimT = null;
    try { fimT = parseInt(sessionStorage.getItem(chave), 10); } catch (e) {}
    if (!fimT || fimT < Date.now() - 3600000) {
      fimT = Date.now() + duracao;
      try { sessionStorage.setItem(chave, String(fimT)); } catch (e) {}
    }
    var dois = function (n) { return (n < 10 ? '0' : '') + n; };
    var tick = function () {
      var rest = Math.max(0, fimT - Date.now());
      var seg = Math.ceil(rest / 1000);
      clock.textContent = dois(Math.floor(seg / 60)) + ':' + dois(seg % 60);
      tbox.classList.toggle('is-low', seg > 0 && seg <= 60);
      if (seg <= 0) {
        if (ttxt) ttxt.textContent = 'Últimos instantes: a oferta pode sair do ar a qualquer momento';
        clock.style.display = 'none';
        clearInterval(timerId);
      }
    };
    var timerId = setInterval(tick, 250);
    tick();
  }

  // 11) Meta Pixel: registra "InitiateCheckout" quando alguém clica num botão de compra (Kiwify).
  //     Só funciona nas páginas que têm o código do pixel (hoje, a do Paleta Perfeita).
  page.querySelectorAll('a[href*="pay.kiwify.com.br"]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'InitiateCheckout', { value: 47, currency: 'BRL', content_name: 'Paleta Perfeita' });
      }
    });
  });

  // 9) Rolagem suave nos links internos (#sobre, #projetos...)
  page.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var alvo = document.querySelector(a.getAttribute('href'));
      if (!alvo) return;
      ev.preventDefault();
      alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();
