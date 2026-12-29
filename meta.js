/* Rei dos Imóveis · título, descrição, imagem e endereço oficial de cada página.
   O mesmo arquivo serve ao site (window.ReiMeta, atualiza a aba ao navegar) e às funções da
   Vercel (api/pagina.js e api/sitemap.js), que entregam essas informações já no HTML para o
   Google e para a prévia do WhatsApp. */
(function (raiz) {
  const SITE = 'Rei dos Imóveis';
  const PADRAO = {
    titulo: 'Rei dos Imóveis | Litoral SC',
    descricao: 'Rei dos Imóveis: empreendimentos de alto padrão em Balneário Camboriú, Praia Brava, Itapema e Porto Belo. Atendimento personalizado para investir, morar ou veranear no litoral de Santa Catarina.',
    imagem: '/og-rei-dos-imoveis.jpg',
  };
  const slugify = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const limpo = (t) => String(t || '').replace(/<[^>]*>/g, ' ').replace(/[#*_>`]+/g, ' ').replace(/\s+/g, ' ').trim();
  function curto(t, n) { t = limpo(t); n = n || 160; return t.length > n ? t.slice(0, n - 3).replace(/\s+\S*$/, '') + '…' : t; }
  // descrição de imóvel sem preço nem condições de pagamento (igual à prévia do WhatsApp)
  function descImovel(m) {
    const sem = (t) => !/R\$|\d[\d.]*\s*mil\b|entrada|parcel|financ|condi[çc][õo]es|valor|pre[çc]o/i.test(t);
    const frases = limpo(m.descricao).split(/(?<=[.!?])\s+/).filter((f) => f && sem(f));
    let d = [m.resumo && sem(m.resumo) ? limpo(m.resumo).replace(/[.\s]+$/, '') + '.' : '', ...frases].filter(Boolean).join(' ');
    if (!d) d = [m.tipo, [m.bairro, m.cidade].filter(Boolean).join(', ')].filter(Boolean).join(' em ') + '. Conheça com a Rei dos Imóveis.';
    return curto(d);
  }
  const produtosDe = (x, D) => (D.produtos || []).filter((p) => p && p.nome && p.slug && p.publicado !== false && String(p.bairro) === String(x.id));
  const ativos = (l) => (l || []).filter((x) => x && x.nome && x.ativo !== false);
  const slugB = (b) => b.slug || slugify(b.nome);
  const slugImovel = (m) => slugify(m.titulo) || slugify(m.codigo) || 'i-' + m.id;
  const publicados = (l) => (l || []).filter((m) => m && !m.excluido && (m.estado || 'publicado') === 'publicado');
  const acharImovel = (l, s) => { s = String(s || '').toLowerCase(); const P = publicados(l); return P.find((m) => slugify(m.titulo) === s) || P.find((m) => slugify(m.codigo) === s) || P.find((m) => 'i-' + m.id === s) || null; };
  const LISTAS = {
    empreendimentos: ['Empreendimentos no litoral de SC', 'Portfólio da Rei dos Imóveis: lançamentos e imóveis prontos em Balneário Camboriú, Praia Brava, Itapema, Porto Belo e Itajaí.', 'Empreendimentos em '],
    'na-planta': ['Lançamentos e apartamentos na planta no litoral de SC', 'Empreendimentos na planta e em obras no litoral catarinense: escolha a unidade antes da entrega, com a Rei dos Imóveis.', 'Lançamentos na planta em '],
    'pronto-para-morar': ['Imóveis prontos para morar no litoral de SC', 'Imóveis entregues para você visitar, mudar logo ou alugar no litoral catarinense, com atendimento da Rei dos Imóveis.', 'Imóveis prontos para morar em '],
  };
  const FIXAS = {
    'bairros-planejados': ['Bairros planejados no litoral de SC', 'Conheça os bairros planejados do litoral catarinense e os empreendimentos que a Rei dos Imóveis oferece em cada um.'],
    construtoras: ['Construtoras parceiras', 'As construtoras e incorporadoras dos empreendimentos que a Rei dos Imóveis oferece no litoral de Santa Catarina.'],
    blog: ['Blog: mercado imobiliário no litoral de SC', 'Artigos da Rei dos Imóveis sobre investimento, lançamentos, bairros e o mercado imobiliário do litoral catarinense.'],
    materiais: ['Materiais gratuitos', 'Guias e materiais gratuitos da Rei dos Imóveis para quem quer investir ou morar no litoral de Santa Catarina.'],
    'sobre-nos': ['Sobre nós', 'Conheça a Rei dos Imóveis: atendimento personalizado em Balneário Camboriú, Praia Brava, Itapema e Porto Belo.'],
    atendimento: ['Atendimento', 'Fale com a Rei dos Imóveis e receba atendimento personalizado para comprar, investir ou morar no litoral de SC.'],
    privacidade: ['Política de Privacidade', 'Como a Rei dos Imóveis trata os dados pessoais enviados pelo site.'],
    termos: ['Termos de Uso', 'Termos de uso do site da Rei dos Imóveis.'],
    cookies: ['Política de Cookies', 'Como o site da Rei dos Imóveis usa o armazenamento do navegador.'],
  };

  /* caminho: '/bairro/vivapark'; busca: URLSearchParams ou objeto; D: { imoveis, bairros, construtoras, posts, materiais, corretores } */
  function meta(caminho, busca, D, base) {
    D = D || {}; base = String(base || '').replace(/\/+$/, '');
    const q = busca && typeof busca.get === 'function' ? busca : new URLSearchParams(busca || {});
    const partes = String(caminho || '/').split('?')[0].split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch (e) { return p; } });
    const r = { titulo: PADRAO.titulo, descricao: PADRAO.descricao, imagem: PADRAO.imagem, caminho: '/', indexar: true, achou: true };
    const t = (x) => x + ' | ' + SITE;
    const [a, b] = partes;
    if (!a) { /* página inicial */ }
    else if (LISTAS[a] && !b) {
      const L = LISTAS[a]; const cid = String(q.get('cidade') || '').trim();
      r.titulo = t(cid ? L[2] + cid : L[0]);
      r.descricao = cid ? curto(L[1].replace(/ em Balneário Camboriú, Praia Brava, Itapema e Porto Belo| no litoral catarinense| no litoral de SC/, ' em ' + cid)) : L[1];
      r.caminho = '/' + a + (cid ? '?cidade=' + encodeURIComponent(cid) : '');
    }
    else if (FIXAS[a] && !b) { r.titulo = t(FIXAS[a][0]); r.descricao = FIXAS[a][1]; r.caminho = '/' + a; }
    else if (a === 'quem-somos' && !b) { r.titulo = t(FIXAS['sobre-nos'][0]); r.descricao = FIXAS['sobre-nos'][1]; r.caminho = '/sobre-nos'; }
    else if (a === 'favoritos' && !b) { r.titulo = t('Meus favoritos'); r.caminho = '/favoritos'; r.indexar = false; }
    else if (a === 'bairro' && b && partes[2]) {
      const x = ativos(D.bairros).find((y) => slugB(y) === b); const c = x && produtosDe(x, D).find((y) => y.slug === partes[2]);
      if (c) {
        const n = (c.numeros || []).find((z) => z && z.valor && z.legenda); const med = n ? n.valor + ' ' + n.legenda : (c.itens || [])[0];
        r.titulo = t(c.nome + ' – ' + x.nome);
        r.descricao = curto([String(c.descricao || '').split(/\n+/)[0], med, x.frase || (x.cidade ? 'Bairro planejado em ' + x.cidade : ''), 'Receba o material com a Rei dos Imóveis'].map((z) => limpo(z).replace(/[.\s]+$/, '')).filter(Boolean).join('. ') + '.');
        r.imagem = c.capa || ((c.galeria || []).find((f) => f && f.src) || {}).src || x.capa || r.imagem; r.caminho = '/bairro/' + slugB(x) + '/' + c.slug;
      }
      else r.achou = false;
    }
    else if (a === 'bairro' && b) {
      const x = ativos(D.bairros).find((y) => slugB(y) === b);
      if (x) { r.titulo = t(x.nome + (x.cidade ? ' | Bairro planejado em ' + x.cidade : ' | Bairro planejado')); r.descricao = curto(x.resumo || x.frase || x.texto || ('Conheça o ' + x.nome + ' e os empreendimentos que a Rei dos Imóveis oferece no bairro.')); r.imagem = x.capa || r.imagem; r.caminho = '/bairro/' + slugB(x); }
      else r.achou = false;
    }
    else if (a === 'construtora' && b) {
      const x = ativos(D.construtoras).find((y) => slugB(y) === b);
      if (x) { r.titulo = t(x.nome + (x.cidade ? ' | Construtora em ' + x.cidade : ' | Construtora')); r.descricao = curto(x.frase || x.texto || ('Conheça a ' + x.nome + ' e os imóveis que a Rei dos Imóveis oferece da construtora.')); r.imagem = x.capa || x.logo || r.imagem; r.caminho = '/construtora/' + slugB(x); }
      else r.achou = false;
    }
    else if (a === 'blog' && b) {
      const x = (D.posts || []).find((y) => y && y.slug === b);
      if (x) { r.titulo = t(x.titulo); r.descricao = curto(x.resumo || x.corpo); r.imagem = x.capa || r.imagem; r.caminho = '/blog/' + x.slug; r.tipo = 'article'; }
      else r.achou = false;
    }
    else if (a === 'materiais' && b) {
      const x = (D.materiais || []).find((y) => y && y.slug === b && y.ativo !== false);
      if (x) { r.titulo = t(x.titulo); r.descricao = curto(x.resumo || ('Material gratuito da Rei dos Imóveis: ' + x.titulo + '.')); r.imagem = x.capa || r.imagem; r.caminho = '/materiais/' + x.slug; }
      else r.achou = false;
    }
    else if (a === 'corretor' && b) {
      // endereço antigo (nome corrigido): a página responde pelo endereço novo
      const x = (D.corretores || []).find((y) => y && y.slug === b) || (D.corretores || []).find((y) => y && (y.slugsAntigos || []).includes(b));
      if (x && x.slug !== b) r.redirecionar = '/corretor/' + x.slug;
      if (x) { r.titulo = t(x.nome + (x.cargo ? ' | ' + x.cargo : ' | Corretor')); r.descricao = curto(x.bio || ('Fale com ' + x.nome + ', da Rei dos Imóveis, sobre imóveis no litoral de SC.')); r.imagem = x.foto || r.imagem; r.caminho = '/corretor/' + x.slug; }
      else r.achou = false;
    }
    else if ((a === 'imovel' || a === 'empreendimentos') && b) {
      const m = acharImovel(D.imoveis, b);
      if (m) { const loc = [m.bairro, m.cidade].filter(Boolean).join(', '); r.titulo = t(m.titulo + (loc ? ' · ' + loc : '')); r.descricao = descImovel(m); r.imagem = (m.fotos || []).find(Boolean) || r.imagem; r.caminho = '/imovel/' + slugImovel(m); }
      else r.achou = false;
    }
    else r.achou = false;
    if (!r.achou) { r.titulo = t('Página não encontrada'); r.indexar = false; r.caminho = '/' + partes.join('/'); }
    if (!/^https?:\/\//.test(r.imagem)) r.imagem = base + '/' + String(r.imagem).replace(/^\/+/, '');
    r.url = base + r.caminho;
    return r;
  }

  /* lista de endereços para o mapa do site */
  function paginas(D) {
    D = D || {};
    const L = [['/', 1.0, 'daily'], ['/empreendimentos', 0.9, 'daily'], ['/na-planta', 0.9, 'daily'], ['/pronto-para-morar', 0.9, 'daily'], ['/bairros-planejados', 0.8, 'weekly'], ['/construtoras', 0.7, 'weekly'], ['/blog', 0.7, 'weekly'], ['/materiais', 0.5, 'monthly'], ['/sobre-nos', 0.5, 'monthly']];
    const cidades = [...new Set(publicados(D.imoveis).map((m) => String(m.cidade || '').trim()).filter(Boolean))].sort();
    cidades.forEach((c) => L.push(['/empreendimentos?cidade=' + encodeURIComponent(c), 0.7, 'weekly']));
    const vistos = new Set();
    publicados(D.imoveis).forEach((m) => { const s = slugImovel(m); if (!vistos.has(s)) { vistos.add(s); L.push(['/imovel/' + s, 0.8, 'weekly', m.atualizado_em]); } });
    ativos(D.bairros).forEach((x) => { L.push(['/bairro/' + slugB(x), 0.8, 'weekly']); produtosDe(x, D).forEach((c) => L.push(['/bairro/' + slugB(x) + '/' + c.slug, 0.7, 'weekly'])); });
    ativos(D.construtoras).forEach((x) => L.push(['/construtora/' + slugB(x), 0.6, 'weekly']));
    (D.posts || []).filter((x) => x && x.slug).forEach((x) => L.push(['/blog/' + x.slug, 0.6, 'monthly', x.data]));
    (D.materiais || []).filter((x) => x && x.slug && x.ativo !== false).forEach((x) => L.push(['/materiais/' + x.slug, 0.4, 'monthly']));
    (D.corretores || []).filter((x) => x && x.slug).forEach((x) => L.push(['/corretor/' + x.slug, 0.3, 'monthly']));
    return L;
  }

  /* bairro planejado no formato completo (versão 2). Bairros ainda no formato antigo (conteúdo importado:
     estrutura, localização, cidade, galeria, dúvidas) são lidos aqui do mesmo jeito, sem perder nada. */
  function bairroCompleto(b) {
    if (!b) return b;
    const o = Object.assign({}, b); const ct = b.conteudo || {}; const secs = ct.secoes || []; const ver = !(b.mostrarConteudo === false);
    const arr = (x) => (Array.isArray(x) ? x : []);
    const txt = (t) => (Array.isArray(t) ? t.join('\n') : String(t || ''));
    if (!(b.versao >= 2)) {
      const T = [];
      secs.forEach((x) => {
        if (x.id === 'pilares') arr(x.grupos).forEach((g) => T.push({ id: 't-' + slugify(g.titulo), menu: g.titulo || '', titulo: g.titulo || '', texto: '', itens: arr(g.itens), capa: g.img || '', galeria: [], video: '', visivel: ver }));
        if (x.id === 'o-bairro') T.push({ id: 't-o-bairro', menu: x.kicker || 'O complexo', titulo: x.titulo || '', texto: txt(x.texto), itens: [], capa: x.img || '', galeria: [], video: '', visivel: ver });
        if (x.id === 'masterplan') T.push({ id: 't-masterplan', menu: 'Masterplan', titulo: 'Masterplan', texto: '', itens: arr(x.itens), capa: x.img || '', galeria: [], video: '', visivel: ver });
      });
      o.secoesTema = T; o.fases = [];
      const g = secs.find((x) => x.id === 'galeria'); o.galeria = g ? arr(g.fotos).map((f) => ({ src: f.src, legenda: f.legenda || '' })) : [];
      const d = secs.find((x) => x.id === 'duvidas'); o.faq = d ? arr(d.faq).map((f) => ({ pergunta: f.q || f.pergunta || '', resposta: f.a || f.resposta || '', visivel: ver })) : [];
      const l = secs.find((x) => x.id === 'localizacao');
      o.local = (l || ct.geo || arr(ct.entorno).length) ? { endereco: (l && l.endereco) || '', geo: ct.geo || null, texto: (l && l.texto) || '', mapsLink: '', pontos: arr(ct.entorno).map((p) => ({ nome: p.nome || '', dist: p.dist || '', desc: p.desc || '', lat: p.lat, lng: p.lng })), visivel: ver } : null;
      const c = secs.find((x) => x.id === 'cidade'); o.cidadeSec = c ? { titulo: c.titulo || '', texto: txt(c.texto), visivel: ver } : null;
    }
    o.numeros = arr(o.numeros).filter((n) => n && n.valor && n.legenda).slice(0, 6);
    o.secoesTema = arr(o.secoesTema); o.fases = arr(o.fases); o.galeria = arr(o.galeria).filter((f) => f && f.src); o.faq = arr(o.faq);
    // cartões importados que levam a imóveis continuam na seção de produtos
    const pr = secs.find((x) => x.id === 'produtos'); o.produtosImportados = pr ? { kicker: pr.kicker || '', titulo: pr.titulo || '', cards: arr(pr.cards).filter((c) => c && c.link) } : null;
    return o;
  }
  /* para gravar: o bairro passa ao formato completo e o conteúdo importado guarda só os cartões de produtos */
  function bairroParaGravar(b) {
    const o = Object.assign({}, b, { versao: 2 }); delete o.mostrarConteudo; delete o.produtosImportados;
    const ct = Object.assign({}, b.conteudo || {}); const pr = (ct.secoes || []).filter((x) => x.id === 'produtos');
    delete ct.geo; delete ct.entorno;
    if (pr.length || ct.kickerSobre || (ct.dadosSobre || []).length) o.conteudo = Object.assign(ct, { secoes: pr }); else delete o.conteudo;
    return o;
  }

  const ReiMeta = { meta, paginas, slugify, PADRAO, bairroCompleto, bairroParaGravar };
  if (typeof module !== 'undefined' && module.exports) module.exports = ReiMeta; else raiz.ReiMeta = ReiMeta;
})(typeof window !== 'undefined' ? window : globalThis);
