/* Rei dos Imóveis · páginas do site com título, descrição, prévia e endereço oficial já no HTML.
   Todo endereço sem arquivo (vercel.json) chega aqui: devolve o mesmo index.html do site com as
   informações daquela página (bairro, construtora, artigo, lista…), para o Google e o WhatsApp.
   O site abre normalmente no mesmo endereço. Se algo falhar, entrega o index.html como sempre. */
const { ler, dados } = require('./_dados.js');
const ReiMeta = require('../meta.js');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PRECISA = { bairro: ['bairros', 'produtos'], construtora: ['construtoras'], blog: ['posts'], materiais: ['materiais'], corretor: ['corretores'], imovel: ['imoveis'], empreendimentos: ['imoveis'] };

function aplicar(html, m) {
  const og = `<!--og-->
<meta property="og:type" content="${m.tipo === 'article' ? 'article' : 'website'}">
<meta property="og:site_name" content="Rei dos Imóveis">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(m.titulo)}">
<meta property="og:description" content="${esc(m.descricao)}">
<meta property="og:url" content="${esc(m.url)}">
<meta property="og:image" content="${esc(m.imagem)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(m.titulo)}">
<meta name="twitter:description" content="${esc(m.descricao)}">
<meta name="twitter:image" content="${esc(m.imagem)}">
${m.indexar ? `<link rel="canonical" href="${esc(m.url)}">` : '<meta name="robots" content="noindex, follow">'}
<!--/og-->`;
  return html.replace(/<!--og-->[\s\S]*?<!--\/og-->/, og)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(m.titulo)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(m.descricao)}">`);
}

module.exports = async (req, res) => {
  let html = '';
  try { html = ler('index.html'); } catch (e) { res.status(500).send('Erro ao abrir o site'); return; }
  let ok = true;
  try {
    const q = Object.assign({}, req.query || {}); const caminho = '/' + String(q.caminho || '').replace(/^\/+/, ''); delete q.caminho;
    const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'www.reidosimoveis.com.br');
    const a = caminho.split('/').filter(Boolean)[0] || '';
    const D = PRECISA[a] ? await dados(PRECISA[a]) : {};
    // se o banco não respondeu, não marca a página como inexistente
    const faltou = (PRECISA[a] || []).filter((k) => k !== 'produtos').some((k) => !D[k] || !D[k].length);
    const m = ReiMeta.meta(caminho, q, D, (/(^|\.)reidosimoveis\.com\.br$/.test(host) ? 'https://www.reidosimoveis.com.br' : 'https://' + host));
    if (m.redirecionar) { const qs = new URLSearchParams(q).toString(); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300'); res.redirect(301, m.redirecionar + (qs ? '?' + qs : '')); return; }
    if (!m.achou && faltou) { ok = false; }
    else html = aplicar(html, m);
    if (!m.achou) ok = false;
  } catch (e) { ok = false; }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', ok ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400' : 'public, max-age=0, s-maxage=30');
  res.status(200).send(html);
};
