/* Imagem de fundo. Ela chega como num decodificador: primeiro blocos de 64×64
   com a cor média, depois a árvore de partição divide só onde há detalhe. */
(function () {
  'use strict';
  const cv = document.querySelector('#fundo canvas'), cx = cv.getContext('2d');
  const W = 1280, H = 720, U = 8, MW = W / U, MH = H / U;      // mapa reduzido, 1 ponto = 8×8 pixels
  const mini = document.createElement('canvas'); mini.width = MW; mini.height = MH;
  const mx = mini.getContext('2d', { willReadFrequently: true });
  const calmo = matchMedia('(prefers-reduced-motion:reduce)');
  const cache = new Map();
  let vez = 0, atual = '', espera = 0;

  function carregar(src) {
    if (!cache.has(src)) cache.set(src, new Promise((ok, no) => {
      const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src;
    }));
    return cache.get(src);
  }

  function arvore(im) {
    mx.drawImage(im, 0, 0, MW, MH);
    const d = mx.getImageData(0, 0, MW, MH).data, niveis = [[], [], [], []];
    function visita(x, y, t, n) {
      if (x >= MW || y >= MH) return;
      let r = 0, g = 0, b = 0, q = 0, k = 0;
      for (let j = y; j < Math.min(y + t, MH); j++) for (let i = x; i < Math.min(x + t, MW); i++) {
        const p = (j * MW + i) * 4, l = d[p] * .3 + d[p + 1] * .6 + d[p + 2] * .1;
        r += d[p]; g += d[p + 1]; b += d[p + 2]; q += l * l; k++;
      }
      const m = (r * .3 + g * .6 + b * .1) / k, v = q / k - m * m;
      niveis[n].push([x * U, y * U, t * U, `rgb(${r / k | 0},${g / k | 0},${b / k | 0})`]);
      if (t > 1 && v > 60) { const h = t / 2; visita(x, y, h, n + 1); visita(x + h, y, h, n + 1); visita(x, y + h, h, n + 1); visita(x + h, y + h, h, n + 1); }
    }
    for (let y = 0; y < MH; y += 8) for (let x = 0; x < MW; x += 8) visita(x, y, 8, 0);
    return niveis;
  }

  function mostrar(src) {
    if (src === atual) return;
    atual = src; const id = ++vez;
    if (!src) { cx.clearRect(0, 0, W, H); return; }
    carregar(src).then(im => {
      if (id !== vez) return;
      let niveis = null;
      if (!calmo.matches) try { niveis = arvore(im); } catch (e) {}   // aberto como arquivo local, o canvas não deixa ler
      if (!niveis) { cx.globalAlpha = 1; cx.drawImage(im, 0, 0, W, H); return; }
      const PASSO = 90, FIM = PASSO * 4, FUSAO = 260; let t0 = 0, feito = -1;
      (function quadro(t) {
        if (id !== vez) return;
        if (!t0) t0 = t;
        const dt = t - t0, n = Math.min(3, Math.floor(dt / PASSO));
        while (feito < n) {
          feito++; cx.globalAlpha = 1;
          for (const [x, y, l, c] of niveis[feito]) {
            cx.fillStyle = c; cx.fillRect(x, y, l, l);
            cx.strokeStyle = 'rgba(255,255,255,.16)'; cx.lineWidth = 1; cx.strokeRect(x + .5, y + .5, l, l);
          }
        }
        if (dt > FIM) { cx.globalAlpha = Math.min(1, .12 + (dt - FIM) / FUSAO); cx.drawImage(im, 0, 0, W, H); cx.globalAlpha = 1; }
        if (dt < FIM + FUSAO) requestAnimationFrame(quadro);
      })(performance.now());
    }, () => { if (id === vez) cx.clearRect(0, 0, W, H); });
  }

  window.Fundo = {
    ir(src, ms) { clearTimeout(espera); espera = setTimeout(mostrar, ms || 0, src); }
  };
})();
