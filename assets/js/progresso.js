/* Progresso do aluno, guardado só neste navegador. */
(function () {
  'use strict';
  const CHAVE = 'videolab:v1';
  function ler() {
    try { const d = JSON.parse(localStorage.getItem(CHAVE)); if (d && d.vistos) return d; } catch (e) {}
    return { vistos: {}, ultimo: null };
  }
  function gravar(d) { try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {} }

  window.Progresso = {
    marcar(aula, cap) {
      const d = ler(), v = d.vistos[aula] || (d.vistos[aula] = []);
      if (!v.includes(cap)) v.push(cap);
      gravar(d);
    },
    posicao(aula, cap) { const d = ler(); d.ultimo = { aula, cap }; gravar(d); },
    ultimo() { return ler().ultimo; },
    vistos(aula) { return ler().vistos[aula] || []; },
    fracao(aula) {
      const v = ler().vistos[aula.n] || [];
      return aula.capitulos.filter(c => v.includes(c.id)).length / aula.capitulos.length;
    },
    limpar() { try { localStorage.removeItem(CHAVE); } catch (e) {} }
  };
})();
