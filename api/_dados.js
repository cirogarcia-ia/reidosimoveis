/* Leitura dos dados públicos do site (mesmas tabelas que o site lê com a chave pública). */
const fs = require('fs');
const path = require('path');

const ler = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');
function config() {
  const c = ler('config.js');
  return { url: (c.match(/url:\s*'([^']+)'/) || [])[1], anonKey: (c.match(/anonKey:\s*'([^']+)'/) || [])[1] };
}
const TABELAS = { imoveis: 'imoveis_publicos', bairros: 'bairros', produtos: 'produtos_bairro', construtoras: 'construtoras', posts: 'posts', materiais: 'materiais' };

/* quais: lista de chaves de TABELAS e/ou 'corretores' */
async function dados(quais) {
  const { url, anonKey } = config(); const D = {};
  if (!url || !anonKey) return D;
  const h = { apikey: anonKey, Authorization: 'Bearer ' + anonKey, Accept: 'application/json' };
  await Promise.all(quais.map(async (k) => {
    try {
      if (k === 'corretores') {
        const r = await fetch(`${url}/rest/v1/rpc/corretores_site`, { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, h), body: '{}', signal: AbortSignal.timeout(4000) });
        D[k] = r.ok ? (await r.json()) : [];
        return;
      }
      const r = await fetch(`${url}/rest/v1/${TABELAS[k]}?select=id,dados${k === 'imoveis' ? ',atualizado_em' : ''}`, { headers: h, signal: AbortSignal.timeout(4000) });
      D[k] = r.ok ? (await r.json()).map((x) => Object.assign({}, x.dados, { id: (x.dados && x.dados.id) || x.id }, x.atualizado_em ? { atualizado_em: x.atualizado_em } : {})) : [];
    } catch (e) { D[k] = []; }
  }));
  return D;
}
module.exports = { ler, dados };
