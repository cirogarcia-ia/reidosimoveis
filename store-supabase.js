/* Rei dos Imóveis · dados no Supabase do cliente.
   Carregado depois de store.js. Se config.js tiver a URL e a chave pública do Supabase,
   este arquivo substitui o modo de demonstração (dados no navegador) pelo banco de dados. */
(function () {
  const C = window.REI_SUPABASE;
  if (!C || !C.url || !C.anonKey || !window.supabase) return;
  const sb = window.supabase.createClient(C.url, C.anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
  const INI = window.__REI_INICIAIS || { POSTS_INICIAIS: [], MATERIAIS_INICIAIS: [], CONFIG_INICIAL: {} };
  const PRIVADAS = ['iaUrl', 'iaChave'];
  const ehPainel = /admin/i.test(location.pathname) || !!window.REI_PAINEL;
  const agora = () => new Date().toISOString();
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

  let DB = { leads: [], posts: [], materiais: [], construtoras: [], bairros: [], produtos: [], config: Object.assign({}, INI.CONFIG_INICIAL), imoveis: [] };
  let usuario = null, meuPapel = '';
  DB.equipe = []; DB.corretores = [];
  const ouvintes = [];
  const avisa = (ext) => ouvintes.forEach((f) => { try { f(ext); } catch (e) {} });
  const erro = (msg, e) => { console.error(msg, e); window.dispatchEvent(new CustomEvent('rei-erro', { detail: msg })); };

  /* fila: grava uma coisa de cada vez, na ordem em que o painel pediu */
  let fila = Promise.resolve();
  const enfileira = (fn, msg) => { fila = fila.then(fn).catch((e) => erro(msg || 'Não foi possível salvar. Confira a internet e tente de novo.', e)); return fila; };
  const ok = (r) => { if (r && r.error) throw r.error; return r; };

  /* fotos: data URL → arquivo no Storage (bucket "fotos") → link público */
  async function subir(dataUrl, pasta) {
    if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:')) return dataUrl;
    const blob = await (await fetch(dataUrl)).blob();
    const ext = (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
    const caminho = `${pasta}/${uid()}.${ext}`;
    ok(await sb.storage.from('fotos').upload(caminho, blob, { contentType: blob.type, cacheControl: '31536000', upsert: false }));
    try { await subirLeve(blob, caminho); } catch (e) {} // a cópia leve é um extra: se falhar, o site usa a original
    return sb.storage.from('fotos').getPublicUrl(caminho).data.publicUrl;
  }
  /* cópia leve (até 960 px, WebP) ao lado da original: <caminho>.m.webp. O site usa nos cartões, galerias e no celular */
  const LEVE_MAX = 960;
  async function blobLeve(blob) {
    const bm = await createImageBitmap(blob); const k = Math.min(1, LEVE_MAX / bm.width);
    const cv = document.createElement('canvas'); cv.width = Math.round(bm.width * k); cv.height = Math.round(bm.height * k);
    cv.getContext('2d').drawImage(bm, 0, 0, cv.width, cv.height); if (bm.close) bm.close();
    return await new Promise((res) => cv.toBlob(res, 'image/webp', 0.72));
  }
  async function subirLeve(blob, caminho) {
    const b = await blobLeve(blob); if (!b) return;
    const r = await sb.storage.from('fotos').upload(caminho + '.m.webp', b, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
    if (r.error && !/exists|Duplicate/i.test(r.error.message || '')) throw r.error;
  }
  /* gera as cópias leves das fotos que já estavam no site (só cria arquivos novos; não altera nem apaga nada) */
  const RAIZ_FOTOS = C.url.replace(/\/$/, '') + '/storage/v1/object/public/fotos/';
  function fotosDoBanco() {
    const S = new Set();
    const anda = (v) => { if (typeof v === 'string') { if (v.startsWith(RAIZ_FOTOS) && /\.(jpe?g|png|webp)$/i.test(v) && !/\.m\.webp$/i.test(v)) S.add(v); } else if (Array.isArray(v)) v.forEach(anda); else if (v && typeof v === 'object') Object.values(v).forEach(anda); };
    ['imoveis', 'bairros', 'produtos', 'construtoras', 'equipe', 'posts', 'materiais', 'config', 'corretores'].forEach((k) => anda(DB[k]));
    return [...S];
  }
  async function gerarLeves(aoAvancar) {
    const L = fotosDoBanco(); let feitas = 0, jaTinha = 0, falhas = 0;
    for (let i = 0; i < L.length; i++) {
      const u = L[i];
      try {
        const h = await fetch(u + '.m.webp', { method: 'HEAD', cache: 'no-store' });
        if (h.ok) jaTinha++;
        else { const b = await (await fetch(u)).blob(); await subirLeve(b, decodeURIComponent(u.slice(RAIZ_FOTOS.length))); feitas++; }
      } catch (e) { falhas++; }
      if (aoAvancar) aoAvancar({ i: i + 1, total: L.length, feitas, jaTinha, falhas });
    }
    return { total: L.length, feitas, jaTinha, falhas };
  }
  async function subirCampos(obj, campos, pasta) { for (const k of campos) if (obj[k]) obj[k] = await subir(obj[k], pasta); }

  /* o código (id) do registro vem da linha do banco quando não está dentro dos dados */
  const comId = (r) => Object.assign({}, r.dados || {}, { id: (r.dados && r.dados.id != null && r.dados.id !== '') ? r.dados.id : r.id });
  async function carregarPublico() {
    const [cfg, posts, mats, ims, cons, bps, prs] = await Promise.all([
      sb.from('config').select('dados').eq('id', 1).maybeSingle(),
      sb.from('posts').select('id, dados').order('criado_em', { ascending: false }),
      sb.from('materiais').select('id, dados').order('criado_em', { ascending: true }),
      sb.from('imoveis_publicos').select('dados'),
      sb.from('construtoras').select('id, dados').order('criado_em', { ascending: true }),
      sb.from('bairros').select('id, dados').order('criado_em', { ascending: true }),
      sb.from('produtos_bairro').select('id, dados').order('criado_em', { ascending: true }),
    ]);
    const conf = (cfg.data && cfg.data.dados) || {};
    DB.config = Object.assign({}, INI.CONFIG_INICIAL, conf);
    DB.posts = (posts.data || []).length || conf.semeado ? (posts.data || []).map(comId) : INI.POSTS_INICIAIS;
    DB.materiais = (mats.data || []).length || conf.semeado ? (mats.data || []).map(comId) : INI.MATERIAIS_INICIAIS;
    DB.imoveis = (ims.data || []).map((r) => r.dados);
    DB.construtoras = (cons.data || []).map(comId);
    DB.bairros = (bps.data || []).map(comId);
    DB.produtos = (prs.data || []).map(comId);
    try { const c = await sb.rpc('corretores_site'); if (!c.error) DB.corretores = (c.data || []).filter((x) => x && x.slug && x.nome); } catch (e) {}
  }
  async function ehEquipe() { const r = await sb.rpc('e_equipe'); return r.data === true; }
  async function lerPapel() { const r = await sb.rpc('meu_papel'); meuPapel = r.data || 'corretor'; }
  async function lerEquipe() {
    const r = await sb.from('equipe').select('*').order('criado_em'); DB.equipe = r.data || [];
    DB.corretores = DB.equipe.filter((m) => m.ativo !== false && m.perfil && m.perfil.noSite && m.perfil.slug).map((m) => Object.assign({ nome: m.nome }, m.perfil));
  }
  let canal = null;
  async function carregarPainel() {
    const [leads, ims, priv] = await Promise.all([
      sb.from('leads').select('id, dados, criado_em').order('criado_em', { ascending: false }).limit(3000),
      sb.from('imoveis').select('dados').order('atualizado_em', { ascending: false }),
      sb.from('config_privada').select('dados').eq('id', 1).maybeSingle(),
    ]);
    await Promise.all([lerPapel(), lerEquipe()]);
    DB.leads = (leads.data || []).map((r) => Object.assign({ id: r.id, criado_em: r.criado_em }, r.dados));
    DB.imoveis = (ims.data || []).map((r) => r.dados);
    Object.assign(DB.config, (priv.data && priv.data.dados) || {});
    if (!DB.config.semeado && meuPapel === 'administrador') { // primeira entrada: grava os posts e materiais que já estavam no site
      await enfileira(async () => {
        if (DB.posts.length) ok(await sb.from('posts').upsert(DB.posts.map((p) => ({ id: String(p.id), dados: p }))));
        if (DB.materiais.length) ok(await sb.from('materiais').upsert(DB.materiais.map((m) => ({ id: String(m.id), dados: m }))));
        DB.config.semeado = true; ok(await sb.from('config').upsert({ id: 1, dados: publico(DB.config) }));
      });
    }
    if (!canal) canal = sb.channel('leads-novos').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'leads' }, (p) => {
      const r = p.new; if (DB.leads.some((l) => l.id === r.id)) return;
      DB.leads.unshift(Object.assign({ id: r.id, criado_em: r.criado_em }, r.dados)); avisa(true);
    }).subscribe();
  }
  const publico = (c) => { const o = Object.assign({}, c); PRIVADAS.forEach((k) => delete o[k]); return o; };

  const pronto = (async () => {
    await carregarPublico();
    if (ehPainel) {
      const s = await sb.auth.getSession(); const u = s.data.session && s.data.session.user;
      if (u && await ehEquipe()) { usuario = u; await carregarPainel(); }
    }
  })().catch((e) => erro('Não foi possível carregar os dados do site.', e)).then(() => { window.Rei.carregado = true; avisa(false); });

  window.Rei = {
    modo: 'supabase', carregado: false, pronto,
    get db() { return DB; },
    aoMudar(f) { ouvintes.push(f); },
    salvar() {}, uid, gerarLeves, fotosDoBanco,
    sessao: () => !!usuario,
    usuario: () => (usuario ? usuario.email : ''),
    papel: () => meuPapel || 'corretor',
    async cadastrarMembro({ nome, email, papel, telefone, senha }) {
      email = String(email || '').trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) return { erro: 'E-mail inválido.' };
      if (String(senha || '').length < 6) return { erro: 'A senha precisa ter pelo menos 6 caracteres.' };
      const aux = window.supabase.createClient(C.url, C.anonKey, { auth: { persistSession: false, autoRefreshToken: false, storageKey: 'rei-cadastro-' + Date.now() } });
      const su = await aux.auth.signUp({ email, password: senha, options: { data: { nome } } });
      if (su.error && !/already|registered|exists/i.test(su.error.message)) return { erro: 'Não foi possível criar o login: ' + su.error.message };
      const ins = await sb.from('equipe').upsert({ email, nome, papel, telefone: telefone || null, ativo: true });
      if (ins.error) return { erro: ins.error.message };
      await lerEquipe(); avisa(false);
      return { ok: true, jaExistia: !!(su.error) || (su.data && su.data.user && su.data.user.identities && su.data.user.identities.length === 0) };
    },
    async atualizarMembro(email, mud) {
      try {
        mud = Object.assign({}, mud);
        if (mud.perfil) {
          const pf = Object.assign({}, mud.perfil); delete mud.perfil;
          if (pf.foto) pf.foto = await subir(pf.foto, 'equipe');
          const r1 = await sb.rpc('salvar_perfil', { p_email: email, p_perfil: pf });
          if (r1.error) return { erro: r1.error.message };
        }
        if (Object.keys(mud).length) { const r = await sb.from('equipe').update(mud).eq('email', email); if (r.error) return { erro: r.error.message }; }
        await lerEquipe(); avisa(false); return { ok: true };
      } catch (e) { return { erro: (e && e.message) || 'Não foi possível salvar.' }; }
    },
    async entrar(email, senha) {
      const r = await sb.auth.signInWithPassword({ email, password: senha });
      if (r.error) return { erro: /invalid/i.test(r.error.message) ? 'E-mail ou senha incorretos.' : r.error.message };
      if (!(await ehEquipe())) { await sb.auth.signOut(); return { erro: 'Este e-mail não tem acesso ao painel. Peça para o administrador incluir você na equipe.' }; }
      usuario = r.data.user; await carregarPainel(); return { ok: true };
    },
    async sair() { await sb.auth.signOut(); usuario = null; DB.leads = []; },
    async enviarLead(dados) {
      const l = Object.assign({ id: uid(), criado_em: agora(), status: 'novo', lido: false, notas: [] }, dados);
      const d = Object.assign({}, l); delete d.id; delete d.criado_em;
      ok(await sb.from('leads').insert({ id: l.id, dados: d }));
      // aviso por e-mail para o responsável e a gestão; se falhar, o contato já está gravado
      try { fetch(C.url.replace(/\/$/, '') + '/functions/v1/aviso-lead', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', apikey: C.anonKey }, body: JSON.stringify({ id: l.id }) }).catch(() => {}); } catch (e) {}
      return l;
    },
    atualizarLead(id, mud) {
      const l = DB.leads.find((x) => x.id === id); if (!l) return;
      Object.assign(l, mud); avisa(false);
      const d = Object.assign({}, l); delete d.id; delete d.criado_em;
      enfileira(async () => ok(await sb.from('leads').update({ dados: d }).eq('id', id)));
      return l;
    },
    /* várias mudanças de uma vez; espera cada uma e conta quantas deram certo */
    async atualizarLeadsLote(itens) {
      await fila.catch(() => {});
      let ok_ = 0, erros = 0;
      for (const it of itens) {
        const l = DB.leads.find((x) => x.id === it.id); if (!l) { erros++; continue; }
        const d = Object.assign({}, l, it.mud); delete d.id; delete d.criado_em;
        const r = await sb.from('leads').update({ dados: d }).eq('id', it.id).select('id');
        if (r.error || !r.data || !r.data.length) { erros++; continue; }
        Object.assign(l, it.mud); ok_++;
      }
      avisa(false); return { ok: ok_, erros };
    },
    excluirLead(id) { DB.leads = DB.leads.filter((x) => x.id !== id); avisa(false); enfileira(async () => ok(await sb.from('leads').delete().eq('id', id))); },
    async importarLeads(lista) {
      const linhas = lista.map((d) => { const l = Object.assign({ id: uid(), criado_em: agora(), status: 'novo', lido: false, notas: [] }, d); const x = Object.assign({}, l); delete x.id; delete x.criado_em; return { l, row: { id: l.id, dados: x } }; });
      let n = 0;
      for (let i = 0; i < linhas.length; i += 200) {
        const parte = linhas.slice(i, i + 200);
        const r = await sb.from('leads').insert(parte.map((p) => p.row));
        if (r.error) { avisa(false); return { erro: r.error.message, n }; }
        parte.forEach((p) => { if (!DB.leads.some((x) => x.id === p.l.id)) DB.leads.unshift(p.l); }); n += parte.length;
      }
      avisa(false); return { ok: true, n };
    },
    setConfig(mud) {
      Object.assign(DB.config, mud); avisa(false);
      const c = DB.config;
      enfileira(async () => {
        await subirCampos(c, ['foto'], 'config');
        ok(await sb.from('config').upsert({ id: 1, dados: publico(c) }));
        if (PRIVADAS.some((k) => k in mud)) ok(await sb.from('config_privada').upsert({ id: 1, dados: Object.fromEntries(PRIVADAS.map((k) => [k, c[k] || ''])) }));
      });
    },
    salvarPost(p) {
      const i = DB.posts.findIndex((x) => x.id === p.id); if (i >= 0) DB.posts[i] = p; else DB.posts.unshift(p); avisa(false);
      enfileira(async () => { await subirCampos(p, ['capa'], 'blog'); ok(await sb.from('posts').upsert({ id: String(p.id), dados: p })); });
    },
    excluirPost(id) { DB.posts = DB.posts.filter((x) => x.id !== id); avisa(false); enfileira(async () => ok(await sb.from('posts').delete().eq('id', String(id)))); },
    salvarMaterial(m) {
      const i = DB.materiais.findIndex((x) => x.id === m.id); if (i >= 0) DB.materiais[i] = m; else DB.materiais.push(m); avisa(false);
      enfileira(async () => { await subirCampos(m, ['capa'], 'materiais'); ok(await sb.from('materiais').upsert({ id: String(m.id), dados: m })); });
    },
    excluirMaterial(id) { DB.materiais = DB.materiais.filter((x) => x.id !== id); avisa(false); enfileira(async () => ok(await sb.from('materiais').delete().eq('id', String(id)))); },
    salvarConstrutora(c) {
      const i = DB.construtoras.findIndex((x) => x.id === c.id); if (i >= 0) DB.construtoras[i] = c; else DB.construtoras.push(c); avisa(false);
      enfileira(async () => { await subirCampos(c, ['logo', 'capa', 'midiaImg'], 'construtoras'); ok(await sb.from('construtoras').upsert({ id: String(c.id), dados: c })); });
    },
    salvarBairro(c) {
      const i = DB.bairros.findIndex((x) => x.id === c.id); if (i >= 0) DB.bairros[i] = c; else DB.bairros.push(c); avisa(false);
      enfileira(async () => {
        await subirCampos(c, ['logo', 'capa', 'midiaImg'], 'bairros');
        // fotos das seções, fases e galeria sobem para o Storage antes de gravar
        for (const f of (c.galeria || [])) if (f && f.src) f.src = await subir(f.src, 'bairros');
        for (const t of (c.secoesTema || [])) { if (t.capa) t.capa = await subir(t.capa, 'bairros'); for (const f of (t.galeria || [])) if (f && f.src) f.src = await subir(f.src, 'bairros'); }
        for (const x of (c.fases || [])) if (x.foto) x.foto = await subir(x.foto, 'bairros');
        ok(await sb.from('bairros').upsert({ id: String(c.id), dados: c })); avisa(false);
      });
    },
    excluirBairro(id) {
      const P = DB.produtos.filter((x) => String(x.bairro) === String(id)).map((x) => String(x.id));
      DB.bairros = DB.bairros.filter((x) => x.id !== id); DB.produtos = DB.produtos.filter((x) => !P.includes(String(x.id))); avisa(false);
      enfileira(async () => { if (P.length) ok(await sb.from('produtos_bairro').delete().in('id', P)); ok(await sb.from('bairros').delete().eq('id', String(id))); });
    },
    /* produtos de bairro planejado (ex.: lotes residenciais): capa e galeria sobem para o Storage antes de gravar */
    salvarProduto(c) {
      const i = DB.produtos.findIndex((x) => x.id === c.id); if (i >= 0) DB.produtos[i] = c; else DB.produtos.push(c); avisa(false);
      return enfileira(async () => {
        await subirCampos(c, ['capa'], 'produtos');
        for (const f of (c.galeria || [])) if (f && f.src) f.src = await subir(f.src, 'produtos');
        ok(await sb.from('produtos_bairro').upsert({ id: String(c.id), dados: c })); avisa(false);
      });
    },
    excluirProduto(id) { DB.produtos = DB.produtos.filter((x) => x.id !== id); avisa(false); return enfileira(async () => ok(await sb.from('produtos_bairro').delete().eq('id', String(id)))); },
    excluirConstrutora(id) { DB.construtoras = DB.construtoras.filter((x) => x.id !== id); avisa(false); enfileira(async () => ok(await sb.from('construtoras').delete().eq('id', String(id)))); },
    proximoCodigo() { const n = DB.imoveis.reduce((m, i) => Math.max(m, parseInt(String(i.codigo || '').replace(/\D/g, ''), 10) || 0), 0) + 1; return 'RDI-' + String(n).padStart(3, '0'); },
    salvarImovel(im) {
      im.atualizado_em = agora(); if (!im.id) { im.id = uid(); im.criado_em = agora(); }
      const i = DB.imoveis.findIndex((x) => x.id === im.id); if (i >= 0) DB.imoveis[i] = im; else DB.imoveis.unshift(im);
      avisa(false);
      enfileira(async () => {
        for (let k = 0; k < (im.fotos || []).length; k++) im.fotos[k] = await subir(im.fotos[k], 'imoveis/' + im.id);
        for (const it of im.itens || []) if (it && it.planta) it.planta = await subir(it.planta, 'imoveis/' + im.id + '/plantas');
        ok(await sb.from('imoveis').upsert({ id: im.id, dados: im, estado: im.estado || 'conferencia', excluido: !!im.excluido }));
      }, 'Não foi possível salvar o imóvel. Se for uma mudança de etapa, ela pode não ser permitida.');
      return true;
    },
    excluirImovel(id) { const m = DB.imoveis.find((x) => x.id === id); if (m) { m.excluido = true; this.salvarImovel(m); } },
    substituir() {}, resetarDemo() {}
  };
})();
