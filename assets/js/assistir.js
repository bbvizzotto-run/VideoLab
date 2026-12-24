/* Abre uma aula, um capítulo, um laboratório ou uma videoaula dentro do VideoLab.
   Os arquivos das aulas não são alterados: tudo o que é acrescentado entra depois que a página carrega.
     ?aula=9            aula inteira
     ?aula=9&cap=custo  aula, a partir de um capítulo
     ?aula=9&lab=custo  só o laboratório daquele capítulo
     ?aula=9&video=1    videoaula
     ?lab=pasta         laboratório independente                                  */
(function () {
  'use strict';
  const C = window.CATALOGO, P = window.Progresso, $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search), aula = C.aulas.find(a => a.n === +q.get('aula'));
  const cap = aula && aula.capitulos.find(c => c.id === (q.get('lab') || q.get('cap')));
  const soLab = !!(aula && q.get('lab') && cap), avulso = !aula && C.laboratorios.find(l => l.pasta === q.get('lab'));
  const area = $('area'), aviso = $('aviso'), daGrade = q.get('de') === 'labs', extra = daGrade ? '&de=labs' : '';

  const voltar = daGrade || avulso ? 'index.html#/laboratorios' : aula ? `index.html#/aula/${aula.n}` : 'index.html';
  $('voltar').href = voltar;
  const sair = () => { location.href = voltar; };
  const ehVolta = e => e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack' || e.keyCode === 461 || e.keyCode === 10009;
  function tecla(e) { if (ehVolta(e) && !e.defaultPrevented && !document.fullscreenElement) { e.preventDefault(); sair(); } }
  addEventListener('keydown', tecla);

  function ligar(id, texto, url, dica) { const a = $(id); a.textContent = texto; a.href = url; if (dica) a.title = dica; a.hidden = false; }
  function erro(texto) { aviso.innerHTML = ''; aviso.append(texto); const a = document.createElement('a'); a.className = 'botao'; a.href = 'index.html'; a.textContent = 'Ir para o início'; aviso.append(a); }

  $('cheia').addEventListener('click', () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen());
  document.addEventListener('fullscreenchange', () => { $('cheia').textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; });
  if (!document.fullscreenEnabled) $('cheia').hidden = true;

  let nome, url;
  if (aula) {
    nome = soLab ? cap.lab ? cap.lab.titulo : cap.nome : `Aula ${aula.n}: ${aula.titulo}`;
    url = `conteudo/aulas/${aula.pasta}/index.html`;
    if (soLab) {
      ligar('inteira', `Ver na aula ${aula.n}`, `assistir.html?aula=${aula.n}&cap=${cap.id}`);
      const l = aula.capitulos.filter(c => c.lab), i = l.indexOf(cap);
      if (l[i - 1]) ligar('ant', 'Anterior', `assistir.html?aula=${aula.n}&lab=${l[i - 1].id}${extra}`, l[i - 1].lab.titulo);
      if (l[i + 1]) ligar('prox', 'Próximo', `assistir.html?aula=${aula.n}&lab=${l[i + 1].id}${extra}`, l[i + 1].lab.titulo);
    } else {
      const a = C.aulas.find(x => x.n === aula.n - 1), p = C.aulas.find(x => x.n === aula.n + 1);
      if (a) ligar('ant', 'Aula anterior', `assistir.html?aula=${a.n}`, a.titulo);
      if (p) ligar('prox', 'Próxima aula', `assistir.html?aula=${p.n}`, p.titulo);
      if (cap && cap.id !== 'topo') url += '#' + cap.id;
    }
  } else if (avulso) { nome = avulso.titulo; url = `conteudo/laboratorios/${encodeURIComponent(avulso.pasta)}/index.html`; }
  if (!url) { $('titulo').textContent = 'Conteúdo não encontrado'; return erro('Este endereço não corresponde a nenhuma aula ou laboratório do catálogo.'); }
  $('titulo').textContent = nome; document.title = `${nome} | VideoLab`;

  /* videoaula: arquivo em conteudo/videos/ ou link do YouTube */
  if (q.get('video') && aula.video) {
    ligar('inteira', 'Abrir a aula interativa', `assistir.html?aula=${aula.n}`);
    const yt = aula.video.match(/(?:youtu\.be\/|[?&]v=|embed\/)([\w-]{11})/);
    const el = document.createElement(yt ? 'iframe' : 'video');
    if (yt) { el.src = `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`; el.allow = 'fullscreen; picture-in-picture; encrypted-media'; el.allowFullscreen = true; el.title = nome; }
    else { el.src = /^https?:/.test(aula.video) ? aula.video : 'conteudo/videos/' + aula.video; el.controls = true; el.addEventListener('error', () => { el.remove(); erro('O vídeo desta aula não abriu.'); }); }
    area.append(el); return;
  }

  const quadro = document.createElement('iframe');
  quadro.title = nome; quadro.className = 'espera'; quadro.allow = 'fullscreen; autoplay';
  quadro.addEventListener('load', () => {
    let doc = null; try { doc = quadro.contentDocument; } catch (e) {}
    if (doc && doc.body) preparar(doc);       // aberto como arquivo local, o navegador nega o acesso e a aula aparece inteira
    quadro.classList.remove('espera'); quadro.focus(); aviso.hidden = true;
  });
  quadro.src = url; area.append(quadro);

  function preparar(doc) {
    const win = quadro.contentWindow, base = doc.location.pathname;
    if (doc.querySelector('meta[name="videolab"]') === null && doc.title === '404') return erro('O arquivo desta aula não foi encontrado.');
    win.addEventListener('keydown', tecla);
    const parte = id => id === 'topo' ? doc.querySelector('body>header') : doc.getElementById(id);

    if (soLab) {
      const alvo = parte(cap.id);
      if (alvo) {
        alvo.dataset.videolab = 'aqui';
        const s = doc.createElement('style');
        s.textContent = 'body>nav,body>header:not([data-videolab]),body>section:not([data-videolab]),body>footer{display:none!important}body>[data-videolab]{min-height:100vh}';
        doc.head.append(s); win.scrollTo(0, 0);
      }
    }

    doc.addEventListener('click', e => {
      const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      if (a.host && a.host !== doc.location.host) { a.target = '_blank'; a.rel = 'noopener'; return; }
      // no modo laboratório, a referência citada está na aula inteira
      if (soLab && a.hash && a.pathname === base) { e.preventDefault(); location.href = `assistir.html?aula=${aula.n}&cap=${cap.id}`; }
    }, true);

    if (!aula) return;
    if (soLab) { P.marcar(aula.n, cap.id); return; }
    const partes = aula.capitulos.map(c => [c.id, parte(c.id)]).filter(p => p[1]);
    let quando = 0, ultimo = '';
    function ver() {
      quando = 0; const h = win.innerHeight; let atual = 'topo';
      for (const [id, el] of partes) { const r = el.getBoundingClientRect(); if (r.top < h * .5) atual = id; }
      if (atual !== ultimo) { ultimo = atual; P.marcar(aula.n, atual); P.posicao(aula.n, atual); }
    }
    win.addEventListener('scroll', () => { if (!quando) quando = setTimeout(ver, 400); }, { passive: true });
    setTimeout(ver, 300);
  }
})();
