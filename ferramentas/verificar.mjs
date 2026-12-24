// Confere se tudo o que está em dados/catalogo.js existe no repositório.
// Uso, na raiz do repositório: node ferramentas/verificar.mjs
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
for (const f of ['dados/catalogo.js', 'dados/catalogo.en.js']) vm.runInNewContext(fs.readFileSync(f, 'utf8'), ctx);
const E = ctx.window.CATALOGO_EN;
const C = ctx.window.CATALOGO, erros = [], avisos = [], dd = n => String(n).padStart(2, '0');
const nosModulos = C.modulos.flatMap(m => m.aulas);

for (const a of C.aulas) {
  const arq = `conteudo/aulas/${a.pasta}/index.html`;
  if (!nosModulos.includes(a.n)) erros.push(`Aula ${a.n}: não está em nenhum módulo`);
  if (!fs.existsSync(`assets/capas/aulas/${dd(a.n)}.webp`)) avisos.push(`Aula ${a.n}: sem capa`);
  if (a.video && !/^https?:/.test(a.video) && !fs.existsSync(`conteudo/videos/${a.video}`)) erros.push(`Aula ${a.n}: vídeo ${a.video} não encontrado`);
  if (!fs.existsSync(arq)) { erros.push(`Aula ${a.n}: falta ${arq}`); continue; }
  const html = fs.readFileSync(arq, 'utf8'), en = E.aulas[a.n], arqEN = `conteudo/aulas/${a.pasta}/en/index.html`;
  // a versão em inglês é opcional; sem ela, a aula aparece em português
  if (!en) avisos.push(`Aula ${a.n}: sem versão em inglês`);
  else {
    if (!fs.existsSync(arqEN)) erros.push(`Aula ${a.n}: está em catalogo.en.js, mas falta ${arqEN}`);
    for (const c of a.capitulos) if (!en.capitulos[c.id] || (c.lab && !en.capitulos[c.id].lab)) avisos.push(`Aula ${a.n}, "${c.id}": sem texto em inglês`);
  }
  for (const c of a.capitulos) {
    if (c.id !== 'topo' && !html.includes(`id="${c.id}"`)) erros.push(`Aula ${a.n}: a seção "${c.id}" não existe no arquivo`);
    if (c.lab && !fs.existsSync(`assets/capas/labs/${dd(a.n)}-${c.id}.webp`)) avisos.push(`Aula ${a.n}, laboratório "${c.id}": sem capa`);
  }
}
for (const n of nosModulos) if (!C.aulas.some(a => a.n === n)) erros.push(`Módulos citam a aula ${n}, que não está no catálogo`);
for (const x of E.capas) if (!fs.existsSync(`assets/capas/en/${x.length > 2 ? 'labs' : 'aulas'}/${x}.webp`)) erros.push(`Capa em inglês ${x}: arquivo não encontrado`);
for (const l of C.laboratorios) {
  if (l.en && !fs.existsSync(`conteudo/laboratorios/${l.pasta}/en/index.html`)) erros.push(`Laboratório ${l.pasta}: falta en/index.html`);
  if (!fs.existsSync(`conteudo/laboratorios/${l.pasta}/index.html`)) erros.push(`Laboratório ${l.pasta}: falta index.html`);
  if (!C.modulos.some(m => m.id === l.modulo)) erros.push(`Laboratório ${l.pasta}: módulo "${l.modulo}" não existe`);
}
avisos.forEach(x => console.log('Aviso:', x)); erros.forEach(x => console.log('Erro:', x));
console.log(`${C.aulas.length} aulas, ${C.aulas.flatMap(a => a.capitulos).filter(c => c.lab).length + C.laboratorios.length} laboratórios, ${erros.length} erros, ${avisos.length} avisos.`);
process.exit(erros.length ? 1 : 0);
