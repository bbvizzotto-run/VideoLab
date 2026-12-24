/* Launcher do VideoLab: monta as telas a partir de dados/catalogo.js
   e cuida da navegação por setas, mouse, toque e controle remoto. */
(function () {
  'use strict';
  const C = window.CATALOGO, P = window.Progresso, F = window.Fundo, I = window.Idioma, T = I.t;
  const palco = document.getElementById('palco'), corpo = document.body;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dd = n => String(n).padStart(2, '0');
  const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const fixo = () => corpo.classList.contains('fixo') && matchMedia('(min-width:861px) and (min-height:600px)').matches;

  /* ---------- dados ---------- */
  const aulas = new Map(C.aulas.map(a => [a.n, a]));
  const moduloDe = n => C.modulos.find(m => m.aulas.includes(n)) || { id: '', titulo: '' };
  const capaEN = new Set(I.en ? (window.CATALOGO_EN || {}).capas || [] : []);            // capas que têm versão em inglês
  const capaAula = a => `assets/capas/${capaEN.has(dd(a.n)) ? 'en/' : ''}aulas/${dd(a.n)}.webp`;
  const labs = [];
  for (const a of C.aulas) for (const c of a.capitulos) if (c.lab) labs.push({
    k: `lab-${a.n}-${c.id}`, titulo: c.lab.titulo, resumo: c.lab.resumo, modulo: moduloDe(a.n).id,
    de: `${T('Aula', 'Lesson')} ${a.n}: ${a.titulo}`, aula: a.n, n: a.n,
    capa: `assets/capas/${capaEN.has(dd(a.n) + '-' + c.id) ? 'en/' : ''}labs/${dd(a.n)}-${c.id}.webp`,
    url: `assistir.html?aula=${a.n}&lab=${c.id}`
  });
  for (const l of C.laboratorios) labs.push({
    k: `lab-${l.pasta}`, titulo: l.titulo, resumo: l.resumo, modulo: l.modulo, de: T('Laboratório independente', 'Independent lab'), n: 'Lab',
    capa: `conteudo/laboratorios/${l.pasta}/capa.webp`, url: `assistir.html?lab=${encodeURIComponent(l.pasta)}`
  });
  const porChave = new Map(labs.map(l => [l.k, l]));

  /* ---------- peças ---------- */
  function peca(o) {
    const f = o.fracao ? `<span class="feito"><i style="width:${Math.round(o.fracao * 100)}%"></i></span><span class="oculto">, ${Math.round(o.fracao * 100)}${T('% visto', '% seen')}</span>` : '';
    return `<a class="peca" href="${esc(o.url)}" data-k="${esc(o.k)}"><span class="img" data-n="${esc(o.n)}" style="display:block"><img src="${esc(o.capa)}" alt="" loading="lazy" width="640" height="360">${f}</span><span class="nome">${esc(o.titulo)}</span>${o.de ? `<span class="de">${esc(o.de)}</span>` : ''}</a>`;
  }
  const pecaAula = a => peca({ k: `aula-${a.n}`, url: `#/aula/${a.n}`, n: a.n, capa: capaAula(a), titulo: `${a.n}. ${a.titulo}`, fracao: P.fracao(a) });
  const seta = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
  function fileira(titulo, itens) {
    return `<section class="fileira"><h2>${esc(titulo)}</h2><div class="caixa"><button class="rolar ant" tabindex="-1" aria-hidden="true">${seta('M15 4 7 12l8 8')}</button><ul class="trilho" data-grupo>${itens.map(i => `<li>${i}</li>`).join('')}</ul><button class="rolar prox" tabindex="-1" aria-hidden="true">${seta('m9 4 8 8-8 8')}</button></div></section>`;
  }

  /* ---------- telas ---------- */
  function continuar(a) {
    const u = P.ultimo(), cap = u && u.aula === a.n && a.capitulos.find(c => c.id === u.cap);
    if (cap && cap.id !== 'topo') return { texto: `${T('Continuar em', 'Continue at')} “${cap.nome}”`, url: `assistir.html?aula=${a.n}&cap=${cap.id}` };
    return { texto: T('Abrir a aula', 'Open the lesson'), url: `assistir.html?aula=${a.n}` };
  }
  function textoAula(a, h) {
    return `<p class="linha">${T(`Aula ${a.n} de ${C.aulas.length}`, `Lesson ${a.n} of ${C.aulas.length}`)}, ${esc(moduloDe(a.n).titulo)}</p><h1>${esc(a.titulo)}</h1><p class="resumo">${esc(a.resumo)}</p>${h || ''}`;
  }

  const telas = {
    inicio() {
      const u = P.ultimo(), andamento = C.aulas.filter(a => { const f = P.fracao(a); return f > 0 && f < 1; })
        .sort((x, y) => (u && y.n === u.aula) - (u && x.n === u.aula) || y.n - x.n).slice(0, 6);
      const primeira = andamento[0] || C.aulas[0];
      palco.innerHTML = `<div class="ficha" id="ficha"></div><div class="estantes">` +
        (andamento.length ? fileira(T('Continue de onde parou', 'Pick up where you left off'), andamento.map(pecaAula)) : '') +
        C.modulos.map(m => fileira(m.titulo, m.aulas.map(n => aulas.get(n)).filter(Boolean).map(pecaAula))).join('') + `</div>`;
      return { fixo: true, fundo: true, foco: `aula-${primeira.n}`, titulo: T('VideoLab: codificação de vídeo', 'VideoLab: video coding') };
    },

    aula(n) {
      const a = aulas.get(+n); if (!a) return telas.inicio();
      const c = continuar(a), meus = labs.filter(l => l.aula === a.n), vistos = P.vistos(a.n), prox = aulas.get(a.n + 1);
      palco.innerHTML = `<div class="ficha">` + textoAula(a, `<div class="botoes" data-grupo><a class="botao" data-k="abrir" href="${c.url}">${esc(c.texto)}</a>` +
        (a.video ? `<a class="botao leve" data-k="video" href="assistir.html?aula=${a.n}&video=1">${T('Assistir à videoaula', 'Watch the video lecture')}</a>` : '') +
        (prox ? `<a class="botao leve" data-k="prox" href="#/aula/${prox.n}">${T('Próxima', 'Next')}: ${esc(prox.titulo)}</a>` : '') + `</div>`) + `</div><div class="estantes">` +
        (meus.length ? fileira(T('Laboratórios desta aula', 'Labs in this lesson'), meus.map(l => peca(Object.assign({}, l, { de: '' })))) : '') +
        `<section class="fileira"><h2>${T('Capítulos', 'Chapters')}</h2><ul class="caps" data-grupo data-grade>` +
        a.capitulos.map(x => `<li><a data-k="cap-${x.id}" href="assistir.html?aula=${a.n}&cap=${x.id}">${esc(x.nome)}${vistos.includes(x.id) ? `<small>${T('visto', 'seen')}</small>` : ''}</a></li>`).join('') + `</ul></section></div>`;
      F.ir(capaAula(a));
      return { fixo: true, fundo: true, foco: 'abrir', aula: a, titulo: `${T('Aula', 'Lesson')} ${a.n}: ${a.titulo}` };
    },

    laboratorios(mod) {
      const lista = labs.filter(l => !mod || l.modulo === mod);
      palco.innerHTML = `<div class="tela"><h1>${T('Laboratórios', 'Labs')}</h1><p>${labs.length} ${T('experimentos para mexer com pixels, blocos e bits. Cada um abre sozinho, sem precisar passar pela aula inteira.', 'experiments to play with pixels, blocks and bits. Each one opens on its own, without going through the whole lesson.')}</p>` +
        `<div class="filtros" data-grupo role="group" aria-label="${T('Filtrar por módulo', 'Filter by module')}">` + [{ id: '', titulo: T('Todos', 'All') }].concat(C.modulos).map(m =>
          `<button type="button" data-k="f-${m.id}" data-ir="#/laboratorios${m.id ? '/' + m.id : ''}" aria-pressed="${(mod || '') === m.id}">${esc(m.titulo)}</button>`).join('') + `</div>` +
        `<ul class="grade" data-grupo data-grade>${lista.map(l => `<li>${peca(Object.assign({}, l, { url: l.url + '&de=labs' }))}</li>`).join('')}</ul></div>`;
      return { foco: `f-${mod || ''}`, menu: 1, titulo: T('Laboratórios do VideoLab', 'VideoLab labs') };
    },

    busca() {
      palco.innerHTML = `<div class="tela"><h1>${T('Busca', 'Search')}</h1><div data-grupo><label class="oculto" for="q">${T('O que você procura?', 'What are you looking for?')}</label><input class="busca" id="q" data-k="q" type="search" autocomplete="off" placeholder="${T('Huffman, QP, vetor de movimento', 'Huffman, QP, motion vector')}"></div><div id="achados" class="tela" style="padding:0" aria-live="polite"></div></div>`;
      const q = document.getElementById('q'), saida = document.getElementById('achados');
      function procurar() {
        const t = plano(q.value.trim()); try { sessionStorage.setItem('videolab:q', q.value); } catch (e) {}
        if (t.length < 2) { saida.innerHTML = ''; return; }
        const tem = (...s) => t.split(/\s+/).every(p => plano(s.join(' ')).includes(p));
        const A = C.aulas.filter(a => tem(a.titulo, a.resumo)), L = labs.filter(l => tem(l.titulo, l.resumo)),
          K = C.aulas.flatMap(a => a.capitulos.filter(c => !['topo', 'quiz', 'exercicios'].includes(c.id) && tem(c.nome)).map(c => ({ a, c })));
        saida.innerHTML = (A.length ? `<h2>${T('Aulas', 'Lessons')}</h2><ul class="grade" data-grupo data-grade>${A.map(a => `<li>${pecaAula(a)}</li>`).join('')}</ul>` : '') +
          (L.length ? `<h2>${T('Laboratórios', 'Labs')}</h2><ul class="grade" data-grupo data-grade>${L.map(l => `<li>${peca(l)}</li>`).join('')}</ul>` : '') +
          (K.length ? `<h2>${T('Capítulos', 'Chapters')}</h2><ul class="caps" style="padding:0" data-grupo data-grade>${K.map(({ a, c }) => `<li><a data-k="cap-${a.n}-${c.id}" href="assistir.html?aula=${a.n}&cap=${c.id}">${esc(c.nome)}<small>${T('aula', 'lesson')} ${a.n}</small></a></li>`).join('')}</ul>` : '') ||
          `<p>${T(`Nada com “${esc(q.value)}”. Tente uma palavra só, ou uma sigla como SAD ou DCT.`, `Nothing for “${esc(q.value)}”. Try a single word, or an acronym such as SAD or DCT.`)}</p>`;
      }
      q.addEventListener('input', procurar);
      try { q.value = sessionStorage.getItem('videolab:q') || ''; } catch (e) {} procurar();
      return { foco: 'q', menu: 2, titulo: T('Busca no VideoLab', 'Search VideoLab') };
    },

    sobre() {
      const bbb = '<a href="https://peach.blender.org/" target="_blank" rel="noopener">peach.blender.org</a>';
      palco.innerHTML = I.en ? `<div class="tela"><h1>About VideoLab</h1><div class="sobre">
        <section><h2>The course</h2><p>${C.aulas.length} lessons on video coding, from the basics to mode decision, with ${labs.length} labs that run in the browser. By Prof. Bruno B. Vizzotto, UNIPAMPA Campus Alegrete, Brazil, for his online course and for anyone else who wants to learn.</p></section>
        <section><h2>How to navigate</h2><dl><dt>Arrows</dt><dd>change the selected item</dd><dt>Enter</dt><dd>opens it</dd><dt>Esc</dt><dd>goes back, even from inside a lesson</dd></dl><p>Mouse, touch and the remote control of TVs with a browser also work.</p></section>
        <section><h2>Your progress</h2><p>The parts you have seen are stored only in this browser. Nothing is sent, and the teacher does not receive this information.</p><div data-grupo><button type="button" class="botao leve" data-k="limpar" id="limpar">Erase my progress</button></div></section>
        <section><h2>Licenses</h2><p>Code under the MIT license. The video frames are from Big Buck Bunny, © Blender Foundation, ${bbb}, CC BY 3.0. The other images are credited at the end of each lesson. Barlow typeface, SIL OFL license.</p></section></div></div>`
      : `<div class="tela"><h1>Sobre o VideoLab</h1><div class="sobre">
        <section><h2>O curso</h2><p>${C.aulas.length} aulas de codificação de vídeo, dos conceitos básicos à decisão de modo, com ${labs.length} laboratórios que rodam no navegador. Material do Prof. Bruno B. Vizzotto, UNIPAMPA Campus Alegrete, para a disciplina EAD e para quem mais quiser aprender.</p></section>
        <section><h2>Como navegar</h2><dl><dt>Setas</dt><dd>mudam o item selecionado</dd><dt>Enter</dt><dd>abre</dd><dt>Esc</dt><dd>volta, inclusive de dentro da aula</dd></dl><p>Mouse, toque e o controle remoto de TVs com navegador também funcionam.</p></section>
        <section><h2>Seu progresso</h2><p>As partes vistas ficam guardadas só neste navegador. Nada é enviado, e o professor não recebe essa informação.</p><div data-grupo><button type="button" class="botao leve" data-k="limpar" id="limpar">Apagar meu progresso</button></div></section>
        <section><h2>Licenças</h2><p>Código sob licença MIT. Os quadros de vídeo são de Big Buck Bunny, © Blender Foundation, ${bbb}, CC BY 3.0. As outras imagens têm crédito no fim de cada aula. Fonte Barlow, licença SIL OFL.</p></section></div></div>`;
      document.getElementById('limpar').addEventListener('click', e => {
        const b = e.target;
        if (!b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = T('Apagar mesmo? Aperte de novo', 'Sure? Press again to erase'); return; }
        P.limpar(); delete b.dataset.certeza; b.textContent = T('Progresso apagado', 'Progress erased');
      });
      return { menu: 3, titulo: T('Sobre o VideoLab', 'About VideoLab') };
    }
  };

  /* ---------- rotas ---------- */
  let rota = '', tela = {};
  const guardaFoco = k => { try { const o = JSON.parse(sessionStorage.getItem('videolab:foco') || '{}'); o[rota] = k; sessionStorage.setItem('videolab:foco', JSON.stringify(o)); } catch (e) {} };
  const lembraFoco = () => { try { return JSON.parse(sessionStorage.getItem('videolab:foco') || '{}')[rota]; } catch (e) { return null; } };
  const acha = k => k && [...palco.querySelectorAll('[data-k]')].find(e => e.dataset.k === k);

  function desenhar() {
    const [nome, arg] = location.hash.replace(/^#\/?/, '').split('/');
    const trocouFiltro = nome === 'laboratorios' && rota.startsWith('laboratorios');
    rota = [nome || 'inicio', arg || ''].join('/');
    tela = (telas[nome === 'inicio' ? '' : nome] || telas.inicio)(arg);
    corpo.classList.toggle('fixo', !!tela.fixo); corpo.classList.toggle('com-fundo', !!tela.fundo);
    if (!tela.fundo) F.ir('');
    document.title = tela.titulo;
    document.querySelectorAll('.topo nav a').forEach((a, i) => i === (tela.menu || 0) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    scrollTo(0, 0);
    const alvo = (!trocouFiltro && acha(lembraFoco())) || acha(tela.foco);
    if (alvo) {
      mostrar(alvo, 0); revelar(alvo, true);
      if (matchMedia('(hover:hover)').matches) alvo.focus({ preventScroll: true });
    }
    setas();
  }
  addEventListener('hashchange', desenhar);

  /* ---------- palco acompanha o item em foco ---------- */
  let espera = 0;
  function mostrar(el, ms) {
    if (!tela.fundo || !el.classList.contains('peca')) return;
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (!el.isConnected) return;
      palco.querySelectorAll('.ativo').forEach(x => x.classList.remove('ativo'));
      const k = el.dataset.k, a = k.startsWith('aula-') && aulas.get(+k.slice(5));
      if (a) { el.classList.add('ativo'); const f = document.getElementById('ficha'); if (f) f.innerHTML = textoAula(a); F.ir(capaAula(a)); }
      else if (porChave.has(k)) F.ir(porChave.get(k).capa);
    }, ms);
  }
  function revelar(el, ja) {
    const modo = ja ? 'instant' : 'auto', est = el.closest('.estantes'), fil = el.closest('.fileira'), tri = el.closest('.trilho');
    if (est && fixo()) {
      const caps = el.closest('.caps');
      let y = fil.offsetTop;
      if (caps) y = Math.max(y, y + el.offsetTop - fil.offsetTop - est.clientHeight + el.offsetHeight + 24);
      est.scrollTo({ top: y, behavior: modo });
    } else if (!ja) el.scrollIntoView({ block: 'center', inline: 'nearest' });
    if (tri) {
      const li = el.parentElement, m = parseFloat(getComputedStyle(tri).paddingLeft), e = li.offsetLeft - m, d = li.offsetLeft + li.offsetWidth + m - tri.clientWidth;
      if (e < tri.scrollLeft || d > tri.scrollLeft) tri.scrollTo({ left: e < tri.scrollLeft ? e : d, behavior: modo });
    }
  }
  palco.addEventListener('focusin', e => {
    const el = e.target.closest('[data-k]'); if (!el) return;
    guardaFoco(el.dataset.k); mostrar(el, 140);
    if (tela.aula && !el.classList.contains('peca')) F.ir(capaAula(tela.aula), 140);
  });
  palco.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    corpo.classList.add('usa-mouse');
    const el = e.target.closest('.peca'); if (el) mostrar(el, 260); else clearTimeout(espera);
  });
  palco.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.parentElement.classList.add('sem'); }, true);

  /* ---------- botões de rolagem para mouse ---------- */
  function setas() {
    palco.querySelectorAll('.caixa').forEach(c => {
      const t = c.querySelector('.trilho'), ver = () => {
        c.classList.toggle('tem-ant', t.scrollLeft > 8);
        c.classList.toggle('tem-prox', t.scrollLeft + t.clientWidth < t.scrollWidth - 8);
      };
      t.addEventListener('scroll', ver, { passive: true }); ver();
    });
  }
  addEventListener('resize', () => palco.querySelectorAll('.trilho').forEach(t => t.dispatchEvent(new Event('scroll'))));
  palco.addEventListener('click', e => {
    const r = e.target.closest('.rolar');
    if (r) { const t = r.parentElement.querySelector('.trilho'); t.scrollBy({ left: (r.classList.contains('ant') ? -1 : 1) * t.clientWidth * .8 }); return; }
    const f = e.target.closest('[data-ir]'); if (f) location.hash = f.dataset.ir;
  });
  let ultimaRoda = 0;
  palco.addEventListener('wheel', e => {
    const est = palco.querySelector('.estantes');
    if (!est || !fixo() || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return;
    e.preventDefault();
    if (Math.abs(e.deltaY) < 8 || e.timeStamp - ultimaRoda < 320) return;
    ultimaRoda = e.timeStamp;
    const fs = [...est.querySelectorAll('.fileira')], topo = est.scrollTop, fim = est.scrollHeight - est.clientHeight;
    const alvo = e.deltaY > 0 ? fs.find(f => f.offsetTop > topo + 8) : fs.reverse().find(f => f.offsetTop < topo - 8);
    if (alvo) est.scrollTo({ top: Math.min(alvo.offsetTop, fim) }); else if (e.deltaY > 0) est.scrollTo({ top: fim });
  }, { passive: false });

  /* ---------- setas do teclado e do controle remoto ---------- */
  const DIR = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const itens = g => [...g.querySelectorAll('a[href],button:not(.rolar),input')].filter(e => e.offsetParent);
  const meio = r => r.left + r.width / 2;
  const perto = (lista, x) => lista.reduce((m, e) => { const d = Math.abs(meio(e.getBoundingClientRect()) - x); return !m || d < m.d ? { e, d } : m; }, null);
  function vizinho(el, dx, dy) {
    const g = el.closest('[data-grupo]'), grupos = [...document.querySelectorAll('[data-grupo]')].filter(x => itens(x).length);
    if (!g) return itens(grupos[0])[0];
    const l = itens(g), i = l.indexOf(el), r = el.getBoundingClientRect(), x = el.tagName === 'INPUT' ? r.left : meio(r);
    if (dx) return l[i + dx];
    if (g.hasAttribute('data-grade') || g.classList.contains('filtros')) {
      const tops = l.map(e => ({ e, t: e.getBoundingClientRect().top })).filter(o => dy > 0 ? o.t > r.top + 6 : o.t < r.top - 6);
      if (tops.length) { const t = dy > 0 ? Math.min(...tops.map(o => o.t)) : Math.max(...tops.map(o => o.t)); return perto(tops.filter(o => Math.abs(o.t - t) < 6).map(o => o.e), x).e; }
    }
    const prox = grupos[grupos.indexOf(g) + dy]; if (!prox) return null;
    let c = itens(prox);
    if (prox.classList.contains('topo')) return prox.querySelector('[aria-current]');
    if (prox.hasAttribute('data-grade')) { const t = c.map(e => e.getBoundingClientRect().top), b = dy > 0 ? Math.min(...t) : Math.max(...t); c = c.filter((e, j) => Math.abs(t[j] - b) < 6); }
    if (prox.classList.contains('trilho')) { const w = prox.getBoundingClientRect(); c = c.filter(e => { const q = e.getBoundingClientRect(); return q.right > w.left + 20 && q.left < w.right - 20; }); }
    return perto(c, x).e;
  }
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const campo = e.target.tagName === 'INPUT', d = DIR[e.key];
    if (d) {
      if (campo && d[0]) return;
      e.preventDefault(); corpo.classList.remove('usa-mouse');
      const de = document.activeElement !== corpo && document.activeElement || acha(lembraFoco()) || acha(tela.foco);
      const p = de && vizinho(de, d[0], d[1]);
      if (p) { p.focus({ preventScroll: true }); revelar(p); }
      return;
    }
    const volta = e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack' || e.keyCode === 461 || e.keyCode === 10009 || (e.key === 'Backspace' && !campo);
    if (volta && !rota.startsWith('inicio')) { e.preventDefault(); location.hash = '#/'; }
  });

  /* ---------- idioma ---------- */
  const lang = document.getElementById('lang');
  lang.textContent = T('English', 'Português'); lang.lang = lang.hreflang = T('en', 'pt-BR');
  lang.addEventListener('click', e => { e.preventDefault(); location.href = I.trocar(); });

  /* ---------- relógio ---------- */
  const hora = document.getElementById('hora');
  (function tique() { const d = new Date(); hora.textContent = dd(d.getHours()) + ':' + dd(d.getMinutes()); setTimeout(tique, 60500 - d.getSeconds() * 1000); })();

  // ao voltar pelo botão do navegador, o progresso pode ter mudado
  addEventListener('pageshow', e => { if (e.persisted) desenhar(); });
  desenhar();
})();
