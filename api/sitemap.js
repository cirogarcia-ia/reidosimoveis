/* Rei dos Imóveis · mapa do site (/sitemap.xml), montado com o que está publicado. */
const { dados } = require('./_dados.js');
const ReiMeta = require('../meta.js');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

module.exports = async (req, res) => {
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'www.reidosimoveis.com.br');
  const base = /(^|\.)reidosimoveis\.com\.br$/.test(host) ? 'https://www.reidosimoveis.com.br' : 'https://' + host;
  let D = {};
  try { D = await dados(['imoveis', 'bairros', 'produtos', 'construtoras', 'posts', 'materiais', 'corretores']); } catch (e) { D = {}; }
  const dia = (d) => { const x = new Date(d); return isNaN(x) ? '' : x.toISOString().slice(0, 10); };
  const urls = ReiMeta.paginas(D).map(([u, pri, freq, mod]) => `  <url><loc>${esc(base + u)}</loc>${dia(mod) ? `<lastmod>${dia(mod)}</lastmod>` : ''}<changefreq>${freq}</changefreq><priority>${pri.toFixed(1)}</priority></url>`);
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
};
