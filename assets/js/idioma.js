/* Idioma do VideoLab: português ou inglês.
   Ordem: ?lang= no endereço, última escolha neste navegador, idioma do navegador. */
(function () {
  'use strict';
  const CHAVE = 'videolab:idioma', q = new URLSearchParams(location.search).get('lang');
  let salvo = null; try { salvo = localStorage.getItem(CHAVE); } catch (e) {}
  const valido = x => (x === 'pt' || x === 'en') && x;
  const lang = valido(q) || valido(salvo) || (/^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en'), en = lang === 'en';
  if (valido(q)) try { localStorage.setItem(CHAVE, q); } catch (e) {}
  document.documentElement.lang = en ? 'en' : 'pt-BR';

  // textos do catálogo em inglês; o que faltar continua em português
  const C = window.CATALOGO, E = window.CATALOGO_EN;
  if (en && E) {
    C.modulos.forEach(m => { m.titulo = E.modulos[m.id] || m.titulo; });
    C.laboratorios.forEach(l => Object.assign(l, E.laboratorios[l.pasta]));
    C.aulas.forEach(a => {
      const t = E.aulas[a.n]; if (!t) return;
      a.titulo = t.titulo || a.titulo; a.resumo = t.resumo || a.resumo; a.emIngles = true;
      a.capitulos.forEach(c => { const x = (t.capitulos || {})[c.id]; if (!x) return; c.nome = x.nome || c.nome; if (c.lab && x.lab) c.lab = Object.assign({}, c.lab, x.lab); });
    });
  }

  window.Idioma = {
    lang, en,
    /* escolhe o texto do idioma atual */
    t(pt, ing) { return en ? ing : pt; },
    /* mesmo endereço, no outro idioma */
    trocar() { const u = new URL(location.href); u.searchParams.set('lang', en ? 'pt' : 'en'); return u.href; }
  };
  // textos fixos do HTML: <a data-en="Lessons">Aulas</a>, <a data-en-label="...">
  if (en) document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-en]').forEach(e => { e.textContent = e.dataset.en; });
    document.querySelectorAll('[data-en-label]').forEach(e => e.setAttribute('aria-label', e.dataset.enLabel));
  });
})();
