/* Rei dos Imóveis · prévia de link por empreendimento.
   /imovel/<slug> chega aqui (vercel.json). A função procura o imóvel publicado, devolve o mesmo
   index.html do site com as tags Open Graph do empreendimento e leva o visitante para a rota
   de sempre (#/imovel/i-<id>), então o site funciona exatamente como hoje.
   Imóvel inexistente ou não publicado: devolve a página com a prévia padrão e abre o início. */
const fs = require('fs');
const path = require('path');

const ler = (f) => fs.readFileSync(path.join(process.cwd(), f), 'utf8');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slugify = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function config() {
  const c = ler('config.js');
  const url = (c.match(/url:\s*'([^']+)'/) || [])[1];
  const anonKey = (c.match(/anonKey:\s*'([^']+)'/) || [])[1];
  return { url, anonKey };
}

/* descrição curta e sem preço nem condições de pagamento */
function descricao(m) {
  const sem = (t) => !/R\$|\d[\d.]*\s*mil\b|entrada|parcel|financ|condi[çc][õo]es|valor|pre[çc]o/i.test(t);
  const frases = String(m.descricao || '').replace(/\s+/g, ' ').split(/(?<=[.!?])\s+/).filter((f) => f && sem(f));
  let d = [m.resumo && sem(m.resumo) ? m.resumo.replace(/[.\s]+$/, '') + '.' : '', ...frases].filter(Boolean).join(' ');
  if (!d) d = [m.tipo, [m.bairro, m.cidade].filter(Boolean).join(', ')].filter(Boolean).join(' em ') + '. Conheça com a Rei dos Imóveis.';
  if (d.length > 160) d = d.slice(0, 157).replace(/\s+\S*$/, '') + '…';
  return d;
}

async function buscar(slug) {
  const { url, anonKey } = config();
  if (!url || !anonKey || !slug) return null;
  const r = await fetch(`${url}/rest/v1/imoveis_publicos?select=id,dados`, { headers: { apikey: anonKey, Accept: 'application/json' }, signal: AbortSignal.timeout(5000) });
  if (!r.ok) return null;
  const lista = (await r.json()).map((x) => Object.assign({}, x.dados, { id: x.id }));
  // imoveis_publicos só tem o que está publicado; confere de novo por segurança
  const pub = lista.filter((m) => m && !m.excluido && (m.estado || 'publicado') === 'publicado');
  return pub.find((m) => slugify(m.titulo) === slug) || pub.find((m) => slugify(m.codigo) === slug) || pub.find((m) => 'i-' + m.id === slug) || null;
}

module.exports = async (req, res) => {
  const slug = slugify(decodeURIComponent(String((req.query && req.query.slug) || '')));
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'www.reidosimoveis.com.br');
  const base = 'https://' + host;
  let html = ler('index.html');
  let m = null;
  try { m = await buscar(slug); } catch (e) { m = null; }

  // os arquivos do site são relativos: sem isto, /imovel/<slug>/app.js não existiria
  let topo = '<base href="/">';
  if (m) {
    const titulo = m.titulo + ([m.bairro, m.cidade].filter(Boolean).length ? ' · ' + [m.bairro, m.cidade].filter(Boolean).join(', ') : '');
    const desc = descricao(m);
    let img = (m.fotos || []).find(Boolean) || '/og-rei-dos-imoveis.jpg';
    if (!/^https?:\/\//.test(img)) img = base + '/' + img.replace(/^\/+/, '');
    const urlLimpa = base + '/imovel/' + (slugify(m.titulo) || slugify(m.codigo));
    const og = `<!--og-->
<meta property="og:type" content="website">
<meta property="og:site_name" content="Rei dos Imóveis">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(urlLimpa)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:alt" content="${esc(m.titulo)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
<link rel="canonical" href="${esc(urlLimpa)}">
<!--/og-->`;
    html = html.replace(/<!--og-->[\s\S]*?<!--\/og-->/, og)
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(m.titulo)} | Rei dos Imóveis</title>`)
      .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
    // o visitante abre a página de sempre do empreendimento; o link limpo fica para compartilhar
    topo += `<script>try{history.replaceState(null,'','/'+location.search+'#/imovel/i-${esc(m.id)}')}catch(e){location.replace('/#/imovel/i-${esc(m.id)}')}</script>`;
  } else {
    // não achou agora (ainda não publicado, banco lento…): o próprio site procura pelo nome depois de carregar os dados
    topo += `<script>try{history.replaceState(null,'','/'+location.search+'#/imovel/${slug}')}catch(e){location.replace('/#/imovel/${slug}')}</script>`;
  }
  html = html.replace(/<head>/i, '<head>\n' + topo);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  // resposta de "não encontrado" nunca fica guardada no cache (era o que fazia o link cair na home)
  res.setHeader('Cache-Control', m ? 'public, max-age=0, s-maxage=120, stale-while-revalidate=600' : 'no-store');
  res.status(200).send(html);
};
