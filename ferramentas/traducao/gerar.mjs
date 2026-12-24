/* Gera a versão em inglês das aulas a partir do original em português e da memória de tradução.

   Preparar (uma vez):  cd ferramentas/traducao && npm install
   Gerar todas:         node ferramentas/traducao/gerar.mjs
   Gerar uma:           node ferramentas/traducao/gerar.mjs 9

   Trechos novos ou alterados saem em faltando.json, como { "texto em português": "" }.
   Preencha o inglês, rode de novo, e eles passam para memoria.json. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';
import * as walk from 'acorn-walk';
import { parse } from 'parse5';
import { TROCAS, PARES, POR_AULA } from './ajustes.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.join(AQUI, '../..');
const arqMem = path.join(AQUI, 'memoria.json'), arqFalta = path.join(AQUI, 'faltando.json');
const memoria = JSON.parse(fs.readFileSync(arqMem, 'utf8'));
if (fs.existsSync(arqFalta)) {
  const f = JSON.parse(fs.readFileSync(arqFalta, 'utf8')); let n = 0;
  for (const k in f) if (f[k]) { memoria[k] = f[k]; n++; }
  if (n) { fs.writeFileSync(arqMem, JSON.stringify(memoria, null, 1)); console.log(n, 'traduções novas guardadas na memória'); }
  fs.unlinkSync(arqFalta);
}
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(RAIZ, 'dados/catalogo.js'), 'utf8'), ctx);
const aulas = ctx.window.CATALOGO.aulas.filter(a => !process.argv[2] || a.n === +process.argv[2]);

const EM_LINHA = new Set('b,strong,i,em,a,sup,sub,span,small,br,code,#text,abbr,u,s,wbr,var,q'.split(',')), LETRA = /[A-Za-zÀ-ú]/;

/* Trechos de texto do arquivo, com a posição de cada um */
function trechos(src) {
  const out = [];
  const add = (a, b, k) => {
    const t = src.slice(a, b);
    if (LETRA.test(t)) out.push({ a, b, k, t });
    else if ((k === 'html' || k === 'text') && /\d[.,]\d/.test(t)) out.push({ a, b, k: 'num', t });
  };
  const soLinha = e => (e.childNodes || []).every(c => EM_LINHA.has(c.nodeName) && soLinha(c));
  function js(a, b) {
    walk.full(acorn.parse(src.slice(a, b), { ecmaVersion: 'latest' }), x => {
      if (x.type === 'Literal' && typeof x.value === 'string') add(a + x.start + 1, a + x.end - 1, 'js');
      if (x.type === 'TemplateLiteral') add(a + x.start + 1, a + x.end - 1, 'tpl');
    });
  }
  (function v(e) {
    const loc = e.sourceCodeLocation;
    if (e.attrs && loc?.attrs) for (const at of e.attrs) if (/^(aria-label|alt|title|placeholder|data-l|content)$/.test(at.name) && !(at.name === 'content' && /width=/.test(at.value)) && LETRA.test(at.value)) {
      const q = loc.attrs[at.name], t = src.slice(q.startOffset, q.endOffset), i = t.indexOf('=') + 1, asp = /["']/.test(t[i]) ? 1 : 0;
      add(q.startOffset + i + asp, q.endOffset - asp, 'attr');
    }
    if (e.nodeName === 'style') return;
    if (e.nodeName === 'script') { const c = e.childNodes[0]; if (c) js(c.sourceCodeLocation.startOffset, c.sourceCodeLocation.endOffset); return; }
    const ch = e.childNodes || []; if (!ch.length) return;
    if (!['#document', 'html', 'head', 'body'].includes(e.nodeName) && ch.some(c => c.nodeName === '#text' && c.value.trim()) && soLinha(e)) {
      add(loc.startTag.endOffset, loc.endTag ? loc.endTag.startOffset : loc.endOffset, 'html'); return;
    }
    for (const c of ch) if (c.nodeName === '#text') { if (c.sourceCodeLocation) add(c.sourceCodeLocation.startOffset, c.sourceCodeLocation.endOffset, 'text'); } else v(c);
  })(parse(src, { sourceCodeLocationInfo: true }));
  out.sort((x, y) => x.a - y.a || y.b - x.b);
  const r = []; let fim = -1; for (const s of out) if (s.a >= fim) { r.push(s); fim = s.b; }
  return r;
}
/* É texto para gente, ou seletor, cor, nome de classe? */
function eTexto(s) {
  const t = s.t; if (s.k === 'num') return false; if (s.k !== 'js' && s.k !== 'tpl') return true;
  if (/^data:|^[#.][\w-]+( [#.\w>*\[\]=:"-]+)*$|^[a-z][\w-]*$|^var\(|^rgba?\(|^#[0-9a-f]{3,8}$|^https?:|^\d*\.?\d+(px|em|%|fr)?$/i.test(t) && !/[À-ú]/.test(t) && !/^[A-Z][a-zà-ú]{2,}$/.test(t)) return false;
  return /[A-Za-zÀ-ú]{2,}/.test(t.replace(/<[^>]*>/g, ' ').replace(/\$\{[^}]*\}/g, ' ')) || /aria-label|title=|alt=/.test(t);
}
const PT = /[À-ú]|\b(de|do|da|em|um|uma|com|sem|por|para|que|os|as|ou|mais|menos|cada|bloco|quadro|taxa|passo|erro)\b/i;
const decimal = t => t.replace(/[.,](?=\d)/g, c => c === ',' ? '.' : ',');
const falta = {};

for (const aula of aulas) {
  const pasta = path.join(RAIZ, 'conteudo/aulas', aula.pasta), src = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
  const local = POR_AULA[aula.n] || {}; let out = '', p = 0, n = 0;
  for (const s of trechos(src)) {
    const k = s.t.trim(), en = s.k === 'num' ? undefined : local[k] ?? (eTexto(s) ? memoria[k] : undefined);
    if (s.k === 'num' || (/^(html|text)$/.test(s.k) && en === undefined && /^[\d.,\s]+/.test(s.t))) { out += src.slice(p, s.a) + decimal(s.t); p = s.b; continue; }
    if (en === undefined) { if (eTexto(s) && PT.test(k)) { falta[k] = ''; n++; } continue; }
    let r = s.t.replace(k, () => en);
    if (s.k === 'js' && src[s.a - 1] === "'") r = r.replace(/(\\?)'/g, (m, b) => b ? m : '’');
    out += src.slice(p, s.a) + r; p = s.b;
  }
  out += src.slice(p);
  for (const [a, b] of TROCAS) out = out.replaceAll(a, b);
  for (const [a, b, c, d] of PARES) out = out.replace(new RegExp(`(<text[^>]*>)${a}(</text>\\s*<text[^>]*>)${b}(?=</text>)`, 'g'), (m, x, y) => x + c + y + d);
  out = out.replace(/(data-t="[^"]*\d),(\d)/g, '$1.$2').replace('<html lang="pt-BR"', '<html lang="en"').replaceAll("'pt-BR'", "'en-US'")
    // leitura das respostas digitadas: vírgula separa milhar, ponto separa decimal
    .replace(/if\(t\.includes\(','\)\)t=t\.replace\(\/\\\.\/g,''\)\.replace\(',','\.'\);else if\(\/\^\\d\{1,3\}\(\\\.\\d\{3\}\)\+\$\/\.test\(t\)\)t=t\.replace\(\/\\\.\/g,''\)/g, () => "t=t.replace(/,(?=\\d{3}(\\D|$))/g,'').replace(',','.')");
  for (const m of out.matchAll(/<script>([\s\S]*?)<\/script>/g)) acorn.parse(m[1], { ecmaVersion: 'latest' });
  fs.mkdirSync(path.join(pasta, 'en'), { recursive: true }); fs.writeFileSync(path.join(pasta, 'en/index.html'), out);
  console.log(`Aula ${aula.n}: pronta${n ? `, com ${n} trechos ainda em português` : ''}`);
}
if (Object.keys(falta).length) { fs.writeFileSync(arqFalta, JSON.stringify(falta, null, 1)); console.log('Preencha ferramentas/traducao/faltando.json e rode de novo.'); }
