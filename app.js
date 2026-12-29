/* Rei dos Imóveis · site */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const APP = $('#app');
  const CIDADES = ['Balneário Camboriú', 'Itajaí', 'Itapema', 'Porto Belo', 'Tijucas'];
  const ROT_CIDADE = { 'Itajaí': 'Praia Brava' };
  const TIPOS = ['Residencial', 'Comercial', 'Misto'];
  const catDe = (e) => { const t = String(e.tipo || '').toLowerCase(); return /lote|terreno/.test(t) ? 'Terreno' : /misto/.test(t) ? 'Misto' : /comercial|loja|sala/.test(t) ? 'Comercial' : 'Residencial'; };
  const CIDADES_BUSCA_BASE = [['Itajaí', 'Praia Brava'], ['Balneário Camboriú', 'Balneário Camboriú'], ['Itapema', 'Itapema'], ['Porto Belo', 'Porto Belo'], ['Camboriú', 'Camboriú'], ['Tijucas', 'Tijucas']];
  const cidadesBusca = () => CIDADES_BUSCA_BASE.filter(([c]) => FIXAS_MENU.includes(c) || temNaCidade(c));
  const FASES = [['Pré-lançamento', 'Pré-lançamento'], ['Lançamento', 'Lançamento'], ['Em obras', 'Em obra'], ['Pronto', 'Pronto']];
  const ESTAGIOS = ['Pré-lançamento', 'Lançamento', 'Em obras', 'Pronto'];
  const OBJETIVOS = ['Investimento', 'Moradia', 'Prefiro conversar antes'];
  const FAIXAS = ['Até R$ 3 milhões', 'De R$ 3 a 5 milhões', 'De R$ 5 a 10 milhões', 'Acima de R$ 10 milhões', 'Prefiro conversar antes'];

  const I = {
    seta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    cor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 8V3h10v5M7 17H4v-7a2 2 0 012-2h12a2 2 0 012 2v7h-3"/><path d="M7 14h10v7H7z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    li: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v5.36h-4v-4.75c0-1.13-.02-2.59-1.58-2.59-1.58 0-1.82 1.24-1.82 2.5v4.84h-4z"/></svg>',
    yt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="currentColor"/></svg>',
    fb: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.5-1.3 1.3-1.3H17V2.3h-2.6C11.6 2.3 10.5 4 10.5 6.5v2H8V12h2.5v9.7H14V12h2.7l.4-3.5z"/></svg>',
    tt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 2.5c.4 2.3 1.8 3.8 4.1 4v3.3a8 8 0 01-4-1.2v6.6c0 4-3 6.8-6.6 6.8a6.6 6.6 0 01-1-13.1V12a3.2 3.2 0 102.3 3.1V2.5z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.4 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.8-1.1-4.6-4-4.8-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.2-.3.6-.4.8-.4h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.3.5-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.6.3.1.2.1.7-.1 1.3z"/></svg>',
    ant: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 5l-7 7 7 7"/></svg>',
    prox: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 5l7 7-7 7"/></svg>'
  };

  /* ---------- dados ---------- */
  const cfg = () => Rei.db.config;
  const brl = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const CIDADES_TODAS = [['Balneário Camboriú', 'Balneário Camboriú'], ['Itajaí', 'Praia Brava · Itajaí'], ['Itapema', 'Itapema'], ['Porto Belo', 'Porto Belo'], ['Camboriú', 'Camboriú'], ['Tijucas', 'Tijucas']];
  // só entram nos menus, abas e filtros as cidades que têm algo publicado (imóvel ou bairro); as quatro principais sempre aparecem
  const FIXAS_MENU = ['Balneário Camboriú', 'Itajaí', 'Itapema', 'Porto Belo'];
  const temNaCidade = (c) => emps().some((e) => e.cidade === c) || bairros().some((b) => b.cidade === c);
  const cidadesMenu = () => CIDADES_TODAS.filter(([c]) => FIXAS_MENU.includes(c) || temNaCidade(c));
  function cadParaEmp(m) {
    const specs = [m.area ? m.area + ' m²' : '', m.quartos ? m.quartos + (m.quartos == 1 ? ' quarto' : ' quartos') : '', m.suites ? m.suites + (m.suites == 1 ? ' suíte' : ' suítes') : '', m.vagas ? m.vagas + (m.vagas == 1 ? ' vaga' : ' vagas') : ''].filter(Boolean);
    const ag = agregados(m);
    if (ag) { const sp = [ag.area && ag.area + ' m²', ag.suites ? ag.suites + (ag.suites === '1' ? ' suíte' : ' suítes') : ag.quartos && ag.quartos + ' dorm.', ag.vagas && ag.vagas + (ag.vagas === '1' ? ' vaga' : ' vagas')].filter(Boolean); if (sp.length) specs.splice(0, specs.length, ...sp); }
    return { slug: 'i-' + m.id, codigo: m.codigo, nome: m.titulo, local: semRepetir([m.bairro, m.cidade]), resumoCard: m.resumo || specs.join(' · ') || (m.descricao || '').slice(0, 140),
      capa: (m.fotos && m.fotos[0]) || 'coroa.png', cidade: m.cidade, bairro: m.bairro, tipo: m.tipo || 'Apartamento', estagio: m.situacao || 'Pronto', modelo: 'cad', grupo: m.construtora || '',
      precoTxt: ag && ag.min ? 'a partir de ' + brl(ag.min) : m.valor ? (m.aPartir ? 'a partir de ' : '') + brl(m.valor) : 'Valor sob consulta', specs, cad: m, ag, destaque: !!m.destaque, ativo: true };
  }
  /* ---------- tipologias e unidades do empreendimento ---------- */
  const numFmt = (v) => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  const faixaTxt = (vs, fmt = numFmt) => { if (!vs.length) return ''; const a = Math.min(...vs), b = Math.max(...vs); return a === b ? fmt(a) : fmt(a) + ' a ' + fmt(b); };
  function itensPub(m) { return (m.itens || []).filter((i) => i && i.visivel !== false && !['vendida', 'bloqueada'].includes(i.disp || 'disponivel')); }
  function agregados(m) {
    const vis = itensPub(m); if (!vis.length) return null;
    const disp = vis.filter((i) => (i.disp || 'disponivel') === 'disponivel'); const base = disp.length ? disp : vis;
    const nums = (k) => base.map((i) => Number(i[k])).filter((n) => isFinite(n) && n > 0);
    const vals = nums('valor');
    return { total: vis.length, disponiveis: disp.length, min: vals.length ? Math.min(...vals) : null, area: faixaTxt(nums('area')), suites: faixaTxt(nums('suites')), quartos: faixaTxt(nums('quartos')), vagas: faixaTxt(nums('vagas')) };
  }
  const itemNomePub = (it) => it.nome || (it.unidade ? 'Unidade ' + it.unidade : 'Planta');
  function itemLocal(it) { return [it.torre && 'Torre ' + it.torre, it.unidade && 'Unidade ' + it.unidade, it.andar && (/^\d+$/.test(String(it.andar)) ? it.andar + 'º andar' : it.andar), it.posicaoSolar && 'Sol ' + String(it.posicaoSolar).toLowerCase()].filter(Boolean).join(' · '); }
  function itemSpecs(it) { return [it.area && numFmt(it.area) + ' m²', it.suites && it.suites + (it.suites == 1 ? ' suíte' : ' suítes'), !it.suites && it.quartos && it.quartos + (it.quartos == 1 ? ' dormitório' : ' dormitórios'), it.vagas && it.vagas + (it.vagas == 1 ? ' vaga' : ' vagas')].filter(Boolean); }
  function itemMsg(e, it) {
    const det = itemSpecs(it).slice(0, 2).join(', ');
    const qual = (it.tipoItem === 'unidade' ? 'unidade ' : 'planta ') + itemNomePub(it) + (it.tipoItem === 'unidade' && itemLocal(it) ? ' (' + itemLocal(it) + ')' : '');
    return `Olá, tenho interesse no ${e.nome}, ${qual}${det ? ', ' + det : ''}. Pode me passar mais informações?`;
  }
  const itemRotulo = (it) => [itemNomePub(it), itemLocal(it), itemSpecs(it).join(', '), it.valor ? (it.aPartir ? 'a partir de ' : '') + brl(it.valor) : ''].filter(Boolean).join(' · ');
  function secUnidades(e) {
    const L = itensPub(e.cad); if (!L.length) return '';
    const plantas = L.filter((i) => i.planta);
    const card = (it) => {
      const reservada = it.disp === 'reservada', idx = plantas.indexOf(it), sp = [['Área privativa', it.area && numFmt(it.area) + ' m²'], ['Área total', it.areaTotal && numFmt(it.areaTotal) + ' m²'], ['Dormitórios', it.quartos], ['Suítes', it.suites], ['Banheiros', it.banheiros], ['Vagas', it.vagas]].filter(([, v]) => v);
      return `<article class="un-card${reservada ? ' res' : ''}" data-r>
        ${it.planta ? `<button class="un-pl" data-unpl="${idx}" aria-label="Ampliar a planta ${esc(itemNomePub(it))}"><img src="${esc(it.planta)}" alt="Planta ${esc(itemNomePub(it))}" loading="lazy"><span>Ampliar planta</span></button>` : `<div class="un-pl sem"><span>Planta sob consulta</span></div>`}
        <div class="un-tx"><div class="un-tags"><span class="un-st ${reservada ? 'r' : 'd'}">${reservada ? 'Reservada' : 'Disponível'}</span>${it.aPartir && it.valor ? '<span class="un-ap">A partir de</span>' : ''}</div>
          <h3>${esc(itemNomePub(it))}</h3>${itemLocal(it) ? `<p class="un-loc">${esc(itemLocal(it))}</p>` : ''}
          ${sp.length ? `<dl class="un-sp">${sp.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(String(v))}</dd></div>`).join('')}</dl>` : ''}
          <div class="un-preco"><small>${it.valor ? (it.aPartir ? 'A partir de' : 'Valor') : 'Valor'}</small><b>${it.valor ? brl(it.valor) : 'Sob consulta'}</b>${it.condicoes ? `<p>${esc(it.condicoes)}</p>` : ''}</div>
          <div class="un-bts">${reservada ? `<button class="btn btn-borda" data-unf="${L.indexOf(it)}" data-res="1">Avise-me se liberar</button>` : `<a class="btn btn-wa" href="${waLink(itemMsg(e, it))}" target="_blank" rel="noopener">${I.wa} WhatsApp</a><button class="btn btn-borda" data-unf="${L.indexOf(it)}">Quero mais informações</button>`}</div>
        </div></article>`;
    };
    return `<section class="det-sec un-sec" id="unidades"><div class="wrap"><span class="kick">Plantas e unidades</span><h2 class="h2">Plantas e unidades <em>disponíveis</em></h2>
      <p class="lead un-lead">${L.length} ${L.length === 1 ? 'opção' : 'opções'} no ${esc(e.nome)}. Valores e disponibilidade sujeitos a confirmação com a Rei dos Imóveis.</p>
      <div class="un-grade">${L.map(card).join('')}</div></div></section>`;
  }
  function ligarUnidades(e) {
    const L = itensPub(e.cad), plantas = L.filter((i) => i.planta);
    $$('[data-unpl]', APP).forEach((b) => b.addEventListener('click', () => lightbox(plantas.map((i) => ({ src: i.planta, legenda: 'Planta · ' + itemNomePub(i) })), +b.dataset.unpl)));
    $$('[data-unf]', APP).forEach((b) => b.addEventListener('click', () => { const it = L[+b.dataset.unf]; const res = !!b.dataset.res;
      abrirModal({ titulo: (res ? 'Avise-me: ' : 'Quero mais informações: ') + esc(itemNomePub(it)), dica: esc(e.nome) + ' · ' + esc(itemRotulo(it)), tipo: res ? 'lista-espera' : 'contato', botao: res ? 'Quero ser avisado' : 'Enviar', extra: { empreendimento: e.nome + ' (' + e.codigo + ')', slug: e.slug, tipologia: itemRotulo(it), item_id: it.id || '' } }); }));
  }
  const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  // junta partes do endereço sem repetir o que já está escrito (ex.: bairro dentro do endereço)
  function semRepetir(partes) {
    const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    const ok = []; partes.forEach((p) => { p = String(p || '').trim(); if (p && !ok.some((x) => norm(x).includes(norm(p)))) ok.push(p); }); return ok.join(' · ');
  }
  function emps() {
    const cads = (Rei.db.imoveis || []).filter((m) => !m.excluido && (m.estado ? m.estado === 'publicado' : m.publicado !== false) && !['reservado', 'vendido', 'bloqueado'].includes(m.disp)).sort((a, b) => (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0)).map(cadParaEmp);
    return cads;
  }
  /* endereços dos antigos Lançamentos parceiros (removidos em 23/12/2026): levam ao imóvel cadastrado equivalente, ao bairro planejado ou à lista */
  const ANTIGOS = { 'vitra-by-pininfarina': 'imovel/rdi-027', 'yachthouse-by-pininfarina': 'imovel/rdi-026', 'gt-home-la-citta': 'imovel/rdi-028', 'lagom-pereque': 'imovel/rdi-029', 'scenarium-brava-norte': 'imovel/rdi-006',
    'vista-jardins-vivapark': 'imovel/rdi-015', 'vertice-vivapark': 'imovel/rdi-022', 'ventura-vivapark': 'imovel/rdi-024', 'videiras-residence-vivapark': 'imovel/rdi-021', 'veleiros-residence-vivapark': 'imovel/rdi-025',
    'golf-view-all-resort': 'all-resort-porto-belo', 'terra-all-resort': 'all-resort-porto-belo', 'porto-belo-golf': 'all-resort-porto-belo', 'porto-belo-tennis': 'all-resort-porto-belo', 'flores-de-sal': 'empreendimentos', 'shard-tower-3501': 'empreendimentos' };
  const acharDireto = (slug) => { const s = String(slug || ''), l = s.toLowerCase(); return emps().find((e) => e.slug === s) || emps().find((e) => e.modelo === 'cad' && (slugify(e.cad.titulo) === l || slugify(e.codigo) === l)); };
  const achar = (slug) => { const e = acharDireto(slug); if (e) return e; const a = ANTIGOS[String(slug || '').toLowerCase()]; return a && a.startsWith('imovel/') ? acharDireto(a.slice(7)) : undefined; };
  /* construtoras: cadastro no painel; os imóveis entram pela escolha da construtora no imóvel */
  const construtoras = () => (Rei.db.construtoras || []).filter((c) => c && c.nome && c.ativo !== false).sort((a, b) => (a.ordem || 99) - (b.ordem || 99) || String(a.nome).localeCompare(b.nome, 'pt-BR'));
  const slugCon = (c) => c.slug || slugify(c.nome);
  const acharConstrutora = (n) => { const x = slugify(String(n || '')); return x ? construtoras().find((c) => slugCon(c) === x) || null : null; };
  const daConstrutora = (c) => emps().filter((e) => e.modelo === 'cad' && [e.cad.construtora, e.cad.construtora2].some((x) => x && slugify(String(x)) === slugCon(c)));
  const linkConstrutoras = (m) => [m.construtora, m.construtora2].filter(Boolean).map((n) => { const c = acharConstrutora(n); return c ? `<a href="/construtora/${esc(slugCon(c))}">${esc(n)}</a>` : esc(n); }).join(' e ');
  /* bairros planejados: cadastro no painel (VivaPark e ALL WERT migrados do antigo dados.js) */
  const bairros = () => (Rei.db.bairros || []).filter((b) => b && b.nome && b.ativo !== false).sort((a, b) => (a.ordem || 99) - (b.ordem || 99) || String(a.nome).localeCompare(b.nome, 'pt-BR'));
  const slugBairro = (b) => b.slug || slugify(b.nome);
  const acharBairro = (n) => { const x = slugify(String(n || '')); return x ? bairros().find((b) => slugBairro(b) === x) || null : null; };
  const doBairro = (b) => { const ids = (b.imoveis || []).map(String); const E = emps(); return ids.map((id) => E.find((e) => e.cad && String(e.cad.id) === id)).filter(Boolean); };
  const BAIRROS_ANTIGOS = ['vivapark-porto-belo', 'all-resort-porto-belo'];
  /* construtoras que saíram da seção e ficam só como bairro planejado: o link antigo leva ao bairro */
  const CON_PARA_BAIRRO = { vokkan: 'vivapark-porto-belo', 'all-wert-empreendimentos': 'all-wert-porto-belo', 'all-wert': 'all-wert-porto-belo' };
  const ehApto = (e) => /apartamento|cobertura|studio|garden|duplex|loft/i.test(String(e.tipo || ''));
  const GRUPOS_BP = ['VivaPark', 'ALL WERT'];
  const ABAS_PORT = [['ap', 'Apartamentos', ehApto], ['bp', 'Bairros planejados', (e) => GRUPOS_BP.includes(e.grupo) || bairros().some((b) => (b.imoveis || []).map(String).includes(String(e.cad && e.cad.id)))], ['pr', 'Pronto para morar', (e) => e.estagio === 'Pronto']];
  const rotaDe = (e) => '/imovel/' + (e.modelo === 'cad' ? (slugify(e.cad.titulo) || slugify(e.codigo) || e.slug) : e.slug);
  const regiao = (c) => ROT_CIDADE[c] || c;

  /* ---------- favoritos ---------- */
  function favs() { try { return JSON.parse(localStorage.getItem('rei_favs') || '[]'); } catch (e) { return MEMFAV; } }
  let MEMFAV = [];
  function setFavs(a) { MEMFAV = a; try { localStorage.setItem('rei_favs', JSON.stringify(a)); } catch (e) {} contaFav(); }
  function toggleFav(slug) { const f = favs(); const i = f.indexOf(slug); if (i >= 0) f.splice(i, 1); else f.push(slug); setFavs(f); toast(i >= 0 ? 'Removido dos favoritos' : 'Salvo nos favoritos'); return i < 0; }
  function contaFav() { const n = favs().length; const b = $('#favN'); if (!b) return; b.hidden = !n; b.textContent = n; }

  /* ---------- utilidades ---------- */
  let tt;
  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }
  const WA_PADRAO = '5547996392360';
  const WA_MSG = 'Olá! Vim pelo site da Rei dos Imóveis e quero informações sobre ';
  function waNum() { return WA_PADRAO; } // todas as mensagens prontas vão para o WhatsApp oficial (47) 99639-2360
  function waLink(msg) { return 'https://wa.me/' + waNum() + '?text=' + encodeURIComponent(msg || WA_MSG); }
  const VIDEO_HERO = 'qE2Sh48yUgQ'; // vídeo do YouTube pedido pelo cliente
  function videoHero() {
    const box = $('#heroVideo'); if (!box || matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return;
    box.innerHTML = `<iframe src="https://www.youtube.com/embed/${VIDEO_HERO}?autoplay=1&mute=1&loop=1&playlist=${VIDEO_HERO}&controls=0&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}" title="" tabindex="-1" aria-hidden="true" allow="autoplay; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    // só mostra o vídeo quando o YouTube avisar que começou a tocar (evita aparecer tela de erro ou botão de play)
    const ifr = $('iframe', box);
    const ouvir = (e) => { if (!/^https:\/\/(www\.)?youtube\.com$/.test(e.origin)) return; let d; try { d = JSON.parse(e.data); } catch (er) { return; }
      const st = d && d.info && (d.info.playerState ?? (d.event === 'onStateChange' ? d.info : null));
      if (st === 1) { box.classList.add('on'); removeEventListener('message', ouvir); } };
    addEventListener('message', ouvir);
    ifr.addEventListener('load', () => { const cmd = (o) => ifr.contentWindow && ifr.contentWindow.postMessage(JSON.stringify(o), '*'); cmd({ event: 'listening', id: 1, channel: 'widget' }); cmd({ event: 'command', func: 'playVideo', args: [] }); });
  }
  function copiar(txt, msg) {
    const fim = () => toast(msg || 'Link copiado');
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(fim, () => { velho(txt); fim(); }); else { velho(txt); fim(); }
  }
  function velho(t) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  // link limpo para compartilhar imóveis cadastrados: /imovel/<nome-do-empreendimento> (gera a prévia com foto no WhatsApp)
  const slugify = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const linkLimpo = (e) => location.origin + '/imovel/' + (slugify(e.cad.titulo) || slugify(e.codigo));
  function urlAtual() { const r = location.pathname.match(/^\/imovel\/([^/?#]+)/); const e = r && achar(decodeURIComponent(r[1])); return e && e.modelo === 'cad' ? linkLimpo(e) : location.origin + location.pathname + location.search; }
  /* ---------- endereços sem # : /empreendimentos, /bairro/x … (os links antigos com #/ continuam valendo) ---------- */
  const paginaAtual = () => location.pathname + location.search;
  function ir(url, trocar) {
    url = String(url || '/'); if (url.startsWith('#/')) url = url.slice(1); if (!url.startsWith('/')) url = '/' + url;
    if (url === paginaAtual() && !trocar) { window.scrollTo(0, 0); return; }
    try { history[trocar ? 'replaceState' : 'pushState'](null, '', url); } catch (e) { location.href = url; return; }
    render();
  }
  /* ---------- corretores (equipe com página no site) ---------- */
  const corretores = () => (Rei.db.corretores || []).filter((c) => c.slug && c.nome);
  // acha pelo endereço atual ou por um endereço antigo (quando o nome foi corrigido no painel)
  const acharCorretor = (slug) => corretores().find((c) => c.slug === slug) || corretores().find((c) => (c.slugsAntigos || []).includes(slug));
  const iniciais = (n) => String(n || '?').trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
  function redeUrl(tipo, v) {
    v = String(v || '').trim(); if (!v) return '';
    if (tipo === 'whatsapp') { const d = v.replace(/\D/g, ''); return d ? 'https://wa.me/' + (d.length <= 11 ? '55' + d : d) : ''; }
    if (/^https?:\/\//i.test(v)) return v;
    const h = v.replace(/^@/, '');
    return { instagram: 'https://www.instagram.com/', tiktok: 'https://www.tiktok.com/@', youtube: 'https://www.youtube.com/@', facebook: 'https://www.facebook.com/', linkedin: 'https://www.linkedin.com/in/' }[tipo] + h;
  }
  const REDES = [['instagram', 'Instagram', 'ig'], ['facebook', 'Facebook', 'fb'], ['linkedin', 'LinkedIn', 'li'], ['tiktok', 'TikTok', 'tt'], ['youtube', 'YouTube', 'yt'], ['whatsapp', 'WhatsApp', 'wa']];
  const redesHtml = (c) => REDES.filter(([k]) => c[k]).map(([k, n, ic]) => `<a href="${esc(redeUrl(k, c[k]))}" target="_blank" rel="noopener" aria-label="${n}">${I[ic]}</a>`).join('');
  const fotoAv = (a, cls) => a.foto ? `<img class="${cls}" src="${esc(a.foto)}" alt="${esc(a.nome)}" loading="lazy" crossorigin="anonymous" data-pessoa="${esc(iniciais(a.nome))}">` : `<span class="${cls} sem">${esc(iniciais(a.nome))}</span>`;
  // foto de pessoa: se a imagem não for um retrato (logo, fundo xadrez de transparência, imagem quase toda cinza), mostra as iniciais
  const fotoPessoa = (c, lazy) => c.foto ? `<img src="${esc(c.foto)}" alt="${esc(c.nome)}" ${lazy ? 'loading="lazy"' : ''} crossorigin="anonymous" data-pessoa="${esc(iniciais(c.nome))}">` : `<span class="sem">${esc(iniciais(c.nome))}</span>`;
  function naoEhRetrato(img) {
    try {
      const cv = document.createElement('canvas'); cv.width = cv.height = 48; const x = cv.getContext('2d'); x.drawImage(img, 0, 0, 48, 48);
      const d = x.getImageData(0, 0, 48, 48).data; let tr = 0, cinza = 0, xadrez = 0; const n = d.length / 4;
      for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (d[i + 3] < 200) tr++; if (mx - mn < 12) cinza++; if (mx - mn < 6 && (Math.abs(d[i] - 204) < 12 || d[i] > 240 || Math.abs(d[i] - 153) < 12)) xadrez++; }
      return tr / n > 0.2 || (cinza / n > 0.8 && xadrez / n > 0.3);
    } catch (e) { return false; }
  }
  function conferirFotos(raiz) {
    $$('img[data-pessoa]', raiz || document).forEach((img) => {
      const troca = () => { if (!img.isConnected) return; const s = document.createElement('span'); s.className = (img.className ? img.className + ' ' : '') + 'sem'; s.textContent = img.dataset.pessoa; img.replaceWith(s); };
      const ver = () => { if (naoEhRetrato(img)) troca(); };
      img.addEventListener('error', troca, { once: true });
      if (img.complete && img.naturalWidth) ver(); else img.addEventListener('load', ver, { once: true });
    });
  }
  function autorDe(p) {
    const a = p.autor || {};
    const c = a.slug && acharCorretor(a.slug);
    if (c) return { nome: c.nome, foto: c.foto || a.foto, cargo: [c.cargo, c.creci ? 'CRECI ' + c.creci : ''].filter(Boolean).join(' · '), slug: c.slug };
    if (a.nome) return { nome: a.nome, foto: a.foto, cargo: a.cargo || '' };
    const cf = cfg(); return { nome: cf.corretor === 'Ciro' ? 'Ciro Garcia' : (cf.corretor || 'Rei dos Imóveis'), foto: cf.foto, cargo: 'Fundador da Rei dos Imóveis' };
  }
  function dataBR(s) { const d = new Date(s + (s.length === 10 ? 'T12:00:00' : '')); return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }); }
  const telMask = (v) => { const d = v.replace(/\D/g, '').slice(0, 11); if (d.length <= 2) return d; if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`; if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`; return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`; };

  /* ---------- formulários ---------- */
  const opts = (arr, ph) => `<option value="">${ph || 'Selecione'}</option>` + arr.map((o) => `<option>${esc(o)}</option>`).join('');
  // faixas de valor compatíveis com o preço do empreendimento (imóveis do painel)
  // data de entrega num formato único: "Junho de 2027"; aceita "junho/2027", "06/2027", "Dezembro de 2027"
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  function entregaFmt(v) {
    const t = String(v || '').trim(); if (!t) return '';
    const n = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const ano = (n.match(/(19|20)\d{2}/) || [])[0];
    let mes = MESES.findIndex((m) => n.includes(m.normalize('NFD').replace(/[\u0300-\u036f]/g, '').slice(0, 3)));
    if (mes < 0) { const mm = n.match(/^(\d{1,2})\s*[\/.-]\s*(19|20)\d{2}/); if (mm && +mm[1] >= 1 && +mm[1] <= 12) mes = +mm[1] - 1; }
    if (ano && mes >= 0) return MESES[mes][0].toUpperCase() + MESES[mes].slice(1) + ' de ' + ano;
    return t[0].toUpperCase() + t.slice(1);
  }
  const rotEntrega = (e) => (e.estagio === 'Pronto' ? 'Entregue em' : 'Entrega prevista');
  function faixasPara(p) {
    p = Number(p) || 0; if (!p) return FAIXAS;
    const L = p < 1.5e6 ? ['Até R$ 1 milhão', 'De R$ 1 a 3 milhões', 'De R$ 3 a 5 milhões', 'Acima de R$ 5 milhões']
      : p <= 5e6 ? ['De R$ 1 a 3 milhões', 'De R$ 3 a 5 milhões', 'De R$ 5 a 10 milhões', 'Acima de R$ 10 milhões']
      : p <= 10e6 ? ['De R$ 3 a 5 milhões', 'De R$ 5 a 10 milhões', 'De R$ 10 a 20 milhões', 'Acima de R$ 20 milhões']
      : ['De R$ 5 a 10 milhões', 'De R$ 10 a 20 milhões', 'De R$ 20 a 30 milhões', 'Acima de R$ 30 milhões'];
    return L.concat('Prefiro conversar antes');
  }
  function camposForm(tipo, faixas) {
    const base = `<div class="cp-f"><label>Nome</label><input name="nome" autocomplete="name" required></div>
      <div class="g2"><div class="cp-f"><label>E-mail</label><input name="email" type="email" autocomplete="email" required></div>
      <div class="cp-f"><label>WhatsApp</label><input name="telefone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000" required></div></div>`;
    return base + `<div class="g2"><div class="cp-f"><label>Objetivo</label><select name="objetivo">${opts(OBJETIVOS)}</select></div>
      <div class="cp-f"><label>Faixa de valor</label><select name="faixa">${opts(faixas || FAIXAS)}</select></div></div>
      <div class="cp-f"><label>Observações (opcional)</label><textarea name="mensagem" placeholder="Conte o que você procura ou deixe sua dúvida"></textarea></div>`;
  }
  function htmlForm({ titulo, dica, tipo, botao, campos, faixas }) {
    return `<form class="form js-form" data-tipo="${tipo}" novalidate>
      ${titulo ? `<h3>${titulo}</h3>` : ''}${dica ? `<p class="dica">${dica}</p>` : ''}
      <div class="erro-f" hidden></div>${camposForm(campos, faixas)}
      <button class="btn btn-escuro" type="submit">${botao}</button>
      <p class="priv">Seus dados ficam só com a Rei dos Imóveis e não são compartilhados com terceiros.</p></form>`;
  }
  function ligarForms(root, extra) {
    $$('.js-form', root).forEach((f) => {
      const tel = $('[name=telefone]', f); if (tel) tel.addEventListener('input', () => (tel.value = telMask(tel.value)));
      f.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const d = Object.fromEntries(new FormData(f).entries()); const er = $('.erro-f', f);
        const falha = (m) => { er.hidden = false; er.textContent = m; };
        if (!d.nome || d.nome.trim().length < 2) return falha('Informe seu nome.');
        if (d.email !== undefined && !/^\S+@\S+\.\S+$/.test(d.email)) return falha('Informe um e-mail válido.');
        if (d.telefone !== undefined && d.telefone.replace(/\D/g, '').length < 10) return falha('Informe seu WhatsApp com DDD.');
        er.hidden = true;
        const b = $('button[type=submit]', f); b.disabled = true; b.textContent = 'Enviando...';
        const info = Object.assign({ tipo: f.dataset.tipo, pagina: paginaAtual() }, typeof extra === 'function' ? extra(f) : extra || {}, d);
        try { await Rei.enviarLead(info); } catch (er) { b.disabled = false; b.textContent = 'Tentar de novo'; return falha('Não conseguimos enviar agora. Tente de novo ou fale com a gente no WhatsApp.'); }
        const sucesso = f.dataset.ok || 'Recebemos seus dados. A Rei dos Imóveis vai falar com você em breve.';
        const depois = f.dataset.depois ? `<a class="btn btn-ouro" style="margin-top:20px" href="${esc(f.dataset.depois)}" target="_blank" rel="noopener">${I.doc} Abrir o material</a>` : '';
        f.innerHTML = `<div class="ok-msg"><div class="ic">${I.ok}</div><h3>Tudo certo, ${esc(d.nome.trim().split(' ')[0])}!</h3><p>${esc(sucesso)}</p>${depois}</div>`;
      });
    });
  }
  function abrirModal({ titulo, dica, tipo, botao, campos = 'curto', extra, ok, depois, faixas }) {
    const m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = htmlForm({ titulo, dica, tipo, botao, campos, faixas });
    const f = $('form', m); f.insertAdjacentHTML('afterbegin', `<button type="button" class="x" aria-label="Fechar">${I.x}</button>`);
    if (ok) f.dataset.ok = ok; if (depois) f.dataset.depois = depois;
    document.body.appendChild(m); requestAnimationFrame(() => m.classList.add('on'));
    const fechar = () => { m.classList.remove('on'); setTimeout(() => m.remove(), 300); document.removeEventListener('keydown', esc1); };
    const esc1 = (e) => { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', esc1);
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('.x')) fechar(); });
    ligarForms(m, extra); setTimeout(() => $('input', m)?.focus(), 200);
  }

  /* ---------- fotos leves ----------
     Cada foto enviada ao painel ganha uma cópia de até 960 px (".m.webp") ao lado da original.
     Miniaturas, cartões e galerias usam a cópia; a abertura da home usa a cópia só no celular.
     Se a cópia não existir, o navegador volta para a original sozinho (ver o ouvinte de erro abaixo). */
  const FOTO_RE = /(https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/fotos\/[^"'\s]+?\.(?:jpe?g|png|webp))(?=")/i;
  const leve = (u) => u + '.m.webp';
  function fotosLeves(html) {
    return String(html).replace(/<img\b[^>]*>/gi, (tag) => {
      const m = tag.match(new RegExp('src="' + FOTO_RE.source, 'i')); if (!m || /\.m\.webp"/.test(tag) || /data-orig=/.test(tag)) return tag;
      const u = m[1];
      if (/class="(sd-img|hero-foto)"/.test(tag)) return `<picture><source media="(max-width: 700px)" srcset="${leve(u)}">${tag}</picture>`;
      if (/loading="lazy"/.test(tag)) return tag.replace('src="' + u + '"', `src="${leve(u)}" data-orig="${u}"`);
      return tag;
    });
  }
  document.addEventListener('error', (ev) => {
    const t = ev.target; if (!t || t.tagName !== 'IMG') return;
    if (t.dataset.orig) { const o = t.dataset.orig; delete t.dataset.orig; t.src = o; return; }
    const pic = t.parentElement && t.parentElement.tagName === 'PICTURE' ? t.parentElement : null;
    if (pic && pic.querySelector('source')) { pic.querySelectorAll('source').forEach((x) => x.remove()); const o = t.getAttribute('src'); t.src = ''; t.src = o; }
  }, true);
  /* ---------- lightbox ---------- */
  function lightbox(fotos, i) {
    const lb = document.createElement('div'); lb.className = 'lb';
    lb.innerHTML = `<button class="x" aria-label="Fechar">${I.x}</button><button class="ant" aria-label="Anterior">${I.ant}</button><button class="prox" aria-label="Próxima">${I.prox}</button><img alt=""><p></p>`;
    document.body.appendChild(lb); document.body.style.overflow = 'hidden';
    const mostra = () => { const f = fotos[i]; $('img', lb).src = f.src; $('img', lb).alt = f.legenda || ''; $('p', lb).textContent = (f.legenda || '') + (fotos.length > 1 ? `  ·  ${i + 1} de ${fotos.length}` : ''); };
    const fecha = () => { lb.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', k); };
    const k = (e) => { if (e.key === 'Escape') fecha(); if (e.key === 'ArrowRight') { i = (i + 1) % fotos.length; mostra(); } if (e.key === 'ArrowLeft') { i = (i - 1 + fotos.length) % fotos.length; mostra(); } };
    $('.x', lb).onclick = fecha; $('.ant', lb).onclick = () => { i = (i - 1 + fotos.length) % fotos.length; mostra(); }; $('.prox', lb).onclick = () => { i = (i + 1) % fotos.length; mostra(); };
    lb.addEventListener('click', (e) => { if (e.target === lb) fecha(); });
    let x0 = null; lb.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX)); lb.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) { i = (i + (dx < 0 ? 1 : -1) + fotos.length) % fotos.length; mostra(); } x0 = null; });
    if (fotos.length < 2) { $('.ant', lb).hidden = true; $('.prox', lb).hidden = true; }
    document.addEventListener('keydown', k); mostra();
  }

  /* ---------- peças ---------- */
  function cardEmp(e) { return fotosLeves(cardEmp_(e)); }
  function cardEmp_(e) {
    const on = favs().includes(e.slug);
    return `<a class="card-e" href="${rotaDe(e)}" data-slug="${esc(e.slug)}" data-r>
      <div class="ft"><img src="${esc(e.capa)}" alt="${esc(e.nome)}" loading="lazy"><span class="selo fase ${e.estagio === 'Pronto' ? 'ouro' : ''}">${esc(e.estagio === 'Pronto' ? 'Pronto para morar' : e.estagio)}</span>
      <button class="coracao ${on ? 'on' : ''}" data-fav="${e.slug}" aria-label="Favoritar ${esc(e.nome)}">${I.cor}</button></div>
      <div class="tx"><span class="loc">${esc(e.local)}</span><h3>${esc(e.nome)}</h3><p>${esc(e.resumoCard)}</p>${e.ag && e.specs.length ? `<p class="card-un">${esc(e.specs.join(' · '))}${e.ag.disponiveis ? ` · ${e.ag.disponiveis} ${e.ag.disponiveis === 1 ? 'opção disponível' : 'opções disponíveis'}` : ''}</p>` : ''}
      <div class="rod"><span>${esc(e.tipo === 'Lote' ? 'Lotes' : e.tipo)}${e.precoTxt ? ' · ' + esc(e.precoTxt) : e.aPartirDe ? ' · a partir de ' + esc(e.aPartirDe) : ''}</span><b>Conhecer ${I.seta.replace('<svg', '<svg width="16" height="16"')}</b></div></div></a>`;
  }
  function ligarFavs(root) {
    $$('[data-fav]', root).forEach((b) => !b.dataset.lf && (b.dataset.lf = 1) && b.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); const on = toggleFav(b.dataset.fav); b.classList.toggle('on', on); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (paginaAtual() === '/favoritos') render(); }));
  }
  function cabecalho(titulo, sub, img, kick) {
    return `<section class="cab-pg">${img ? `<img src="${esc(img)}" alt="">` : ''}<div class="wrap"><span class="kick claro">${esc(kick || 'Rei dos Imóveis')}</span><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ''}</div></section>`;
  }
  function cardPost(p) {
    return `<a class="card-b" href="/blog/${esc(p.slug)}" target="_blank" rel="noopener" data-r><div class="ft"><img src="${esc(p.capa)}" alt="" loading="lazy"></div><div class="tx"><small>${esc(p.categoria)} · ${dataBR(p.data)}</small><h3>${esc(p.titulo)}</h3><p>${esc(p.resumo)}</p></div></a>`;
  }
  function cardMat(m) {
    return `<a class="card-m" href="/materiais/${esc(m.slug)}" data-r><div class="cp">${m.capa ? `<img src="${esc(m.capa)}" alt="">` : ''}<i></i><b>${esc(m.titulo)}</b></div><div><small>Material gratuito</small><h3>${esc(m.titulo)}</h3><p>${esc(m.resumo)}</p><span class="link-seta" style="margin-top:12px">Baixar grátis ${I.seta.replace('<svg', '<svg width="16" height="16"')}</span></div></a>`;
  }
  function blocoAtendimento(titulo) {
    return `<section class="sec escuro" id="atendimento"><div class="wrap atend">
      <div data-r><span class="kick">Atendimento personalizado</span><h2 class="h2">${titulo || 'O imóvel certo começa por <em>uma boa conversa</em>'}</h2>
        <p class="lead" style="margin-top:18px">Trabalhamos para entregar valorização, segurança, rentabilidade e oportunidades. Conte o que você procura e a Rei dos Imóveis prepara as opções certas para você.</p>
        <div class="passos">
          <div class="passo"><i>1</i><div><b>Você conta o seu objetivo</b><span>Investir, morar ou veranear, a faixa de valor e as regiões que te interessam.</span></div></div>
          <div class="passo"><i>2</i><div><b>Selecionamos as oportunidades</b><span>Empreendimentos no litoral catarinense que fazem sentido para o seu momento.</span></div></div>
          <div class="passo"><i>3</i><div><b>Você decide com informação</b><span>Material completo, condições de pagamento e visita, com acompanhamento até o fim.</span></div></div>
        </div></div>
      <div data-r>${htmlForm({ titulo: 'Agende seu atendimento', dica: 'Responda em menos de 1 minuto. Entramos em contato no horário que você preferir.', tipo: 'atendimento', botao: 'Quero meu atendimento', campos: 'atendimento' })}</div>
    </div></section>`;
  }

  /* ---------- páginas ---------- */
  /* vitrine da home: Super destaques (abertura) e Destaques (seção do portfólio), na ordem definida no painel.
     Sem marcação, usa os publicados mais recentes como reserva. */
  const exibDe = (m) => (m && m.exibicao) || (m && m.destaque ? 'destaque' : 'normal');
  const recente = (a, b) => String((b.cad && b.cad.criado_em) || '').localeCompare(String((a.cad && a.cad.criado_em) || ''));
  const porOrdem = (a, b) => { const oa = a.cad.ordemExib, ob = b.cad.ordemExib; const na = oa == null || oa === '' ? 1e9 : +oa, nb = ob == null || ob === '' ? 1e9 : +ob; return na - nb || recente(a, b); };
  function vitrine() {
    const E = emps();
    const sup = E.filter((e) => exibDe(e.cad) === 'super').sort(porOrdem).slice(0, 3);
    const des = E.filter((e) => exibDe(e.cad) === 'destaque').sort(porOrdem).slice(0, 9);
    return { E, sup: sup.length ? sup : E.slice().sort(recente).slice(0, 3), des: des.length ? des : E.slice().sort(recente).slice(0, 9) };
  }
  const precoHero = (e) => { const m = e.cad || {}, ag = e.ag; return ag && ag.min ? ['A partir de', brl(ag.min)] : m.valor ? [m.aPartir ? 'A partir de' : 'Valor', brl(m.valor)] : ['Valor', 'Sob consulta']; };
  function heroSuper(sup) {
    if (!sup.length) return `<section class="hero hero-sd vazio-sd" id="hero"><img class="sd-img" src="img/midia_mw6xtaj7-a8b2313eb6907175.webp" alt=""><div class="wrap sd-tx"><span class="kick claro">Rei dos Imóveis</span><h1>O imóvel é o último passo. <em>Tudo que importa acontece antes.</em></h1><a class="btn btn-ouro" href="/empreendimentos">Ver portfólio ${I.seta}</a></div></section>`;
    return `<section class="hero hero-sd" id="hero" aria-roledescription="carrossel" aria-label="Super destaques">
      ${sup.map((e, i) => { const [rot, val] = precoHero(e); const T = i ? 'h2' : 'h1'; return `<article class="sd${i ? '' : ' on'}" data-sd="${i}" aria-hidden="${i ? 'true' : 'false'}"${i ? ' inert' : ''}>
        <img class="sd-img" src="${esc(e.capa)}" alt="" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>
        <div class="wrap sd-tx"><span class="kick claro">${esc(e.estagio || 'Destaque')}</span><${T} class="sd-nome">${esc(e.nome)}</${T}>${e.local ? `<p class="sd-loc">${esc(e.local)}</p>` : ''}
          <div class="sd-pe"><div class="sd-preco"><small>${esc(rot)}</small><b>${esc(val)}</b></div><a class="btn btn-ouro" href="${rotaDe(e)}">Conhecer o empreendimento ${I.seta}</a></div></div></article>`; }).join('')}
      ${sup.length > 1 ? `<div class="sd-dots" role="tablist" aria-label="Escolher destaque">${sup.map((e, i) => `<button type="button" role="tab" class="${i ? '' : 'on'}" data-sdi="${i}" aria-label="${esc(e.nome)}" aria-selected="${i ? 'false' : 'true'}"><span>${esc(e.nome)}</span><i></i></button>`).join('')}</div>` : ''}
    </section>`;
  }
  function pgHome() {
    const V = vitrine(); const E = V.E; const c = cfg();
    const dest = achar(c.destaque) || E[0] || null;
    const destNums = ((dest && dest.ficha) || []).filter(([k]) => /Área|Suítes|Pavimentos|Dormitórios|Unidades|Lotes/.test(k)).slice(0, 3);
    return `
    ${heroSuper(V.sup)}
    <section class="busca"><div class="wrap"><form class="busca-box busca-3" id="buscaHome">
      <label class="campo-b"><span>Tipo</span><select name="tipo"><option value="">Todos</option>${TIPOS.map((t) => `<option>${t}</option>`).join('')}</select></label>
      <label class="campo-b"><span>Cidade</span><select name="cidade"><option value="">Todas</option>${cidadesBusca().map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
      <label class="campo-b"><span>Fase</span><select name="estagio"><option value="">Todas</option>${FASES.map(([v, n]) => `<option value="${v}">${n}</option>`).join('')}</select></label>
      <button class="btn btn-escuro" type="submit">Buscar ${I.seta}</button></form></div></section>

    <section class="sec" style="padding-top:20px"><div class="wrap">
      <div data-r style="margin-bottom:40px"><span class="kick">Empreendimento em destaque</span></div>
      ${dest ? `<a class="destaque" href="${rotaDe(dest)}" data-r>
        <div class="ft"><img src="${esc(dest.capa)}" alt="${esc(dest.nome)}"></div>
        <div class="tx"><span class="loc">${esc(dest.local)} · ${esc(dest.estagio)}</span><h2>${esc(dest.nome)}</h2>
          ${dest.slogan ? `<div class="serif" style="font-style:italic;font-size:22px;color:var(--gold2)">${esc(dest.slogan)}</div>` : ''}
          <p>${esc(dest.resumo || dest.resumoCard)}</p>
          ${destNums.length ? `<dl class="nums">${destNums.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '<div style="height:30px"></div>'}
          <span class="btn btn-ouro" style="align-self:flex-start">Conhecer o ${esc(dest.nome)} ${I.seta}</span></div></a>` : ''}
    </div></section>

    <section class="sec" style="padding-top:0"><div class="wrap">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:44px" data-r>
        <div><span class="kick">Portfólio</span><h2 class="h2">Empreendimentos <em>selecionados</em></h2></div>
      </div>
      <div class="grade" id="gradeHome">${V.des.map(cardEmp).join('') || '<div class="vazio" style="grid-column:1/-1"><h3>Em breve</h3><p>Novos empreendimentos em breve.</p></div>'}</div>
      <div class="ver-port" data-r><a class="btn btn-escuro" href="/empreendimentos">Ver portfólio completo ${I.seta}</a></div>
    </div></section>

${secBairrosHome()}
${secConstrutorasHome()}

    <section class="sec"><div class="wrap">
      <div class="duas-col" style="align-items:end;margin-bottom:40px" data-r><div><span class="kick">Materiais gratuitos</span><h2 class="h2">Conhecimento <em>antes</em> do investimento</h2></div><div style="text-align:right"><a class="link-seta" href="/materiais">Ver todos os materiais ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></div></div>
      <div class="duas-col">${Rei.db.materiais.filter((m) => m.ativo !== false).slice(0, 2).map(cardMat).join('')}</div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin:100px 0 40px" data-r><div><span class="kick">Blog</span><h2 class="h2">Últimos <em>artigos</em></h2></div><a class="link-seta" href="/blog">Ver o blog ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></div>
      <div class="grade">${Rei.db.posts.slice(0, 3).map(cardPost).join('')}</div>
    </div></section>
    ${blocoAtendimento()}`;
  }
  function secEncontre(E) {
    const img = { 'Balneário Camboriú': 'img/midia_mw6xtaj7-a8b2313eb6907175.webp', 'Itajaí': 'img/imagens_scenarium_hero.webp', 'Itapema': 'img/midia_muyzyurr-94cfe888b2be5693.webp', 'Porto Belo': 'img/midia_mw6xu2hh-524798b2017bd5d8.webp', 'Tijucas': 'img/midia_muyvd4fh-d3b34addfa8c3498.webp' };
    const painel = (c, n, i) => {
      const L = E.filter((e) => e.cidade === c); const bairros = {}; L.forEach((e) => { const b = e.bairro || 'Outros bairros'; bairros[b] = (bairros[b] || 0) + 1; });
      const pr = L.filter((e) => e.estagio === 'Pronto').length, pl = L.length - pr;
      return `<div class="enc-pn ${i ? '' : 'on'}" data-pn="${i}" role="tabpanel"><div class="enc-ft"><img src="${img[c]}" alt="" loading="lazy"><b>${n}</b></div>
        <div class="enc-tx"><h3>Apartamentos ${c === 'Itajaí' ? 'na Praia Brava e em Itajaí' : 'em ' + n}</h3>
          <ul>${Object.entries(bairros).map(([b, q]) => `<li><a href="/na-planta?cidade=${encodeURIComponent(c)}&q=${encodeURIComponent(b === 'Outros bairros' ? '' : b)}">${esc(b)} <small>${q}</small></a></li>`).join('') || '<li class="vz">Novas oportunidades em breve. Fale com a assessoria.</li>'}</ul>
          <div class="enc-bt"><a class="btn btn-escuro" href="/na-planta?cidade=${encodeURIComponent(c)}">Lançamentos · ${pl}</a><a class="btn btn-borda" href="/pronto-para-morar?cidade=${encodeURIComponent(c)}">Prontos para morar · ${pr}</a></div></div></div>`;
    };
    return `<section class="sec encontre"><div class="wrap">
      <div data-r class="enc-cab"><span class="kick">Por cidade e bairro</span><h2 class="h2">Encontre o seu <em>apartamento ideal</em></h2></div>
      <div class="enc-tabs" role="tablist" data-r>${cidadesMenu().map(([c, n], i) => `<button role="tab" class="${i ? '' : 'on'}" data-enc="${i}">${n}</button>`).join('')}</div>
      <div class="enc-box" data-r>${cidadesMenu().map(([c, n], i) => painel(c, n, i)).join('')}</div></div></section>`;
  }
  function ligarEncontre() { $$('[data-enc]').forEach((b) => b.addEventListener('click', () => { $$('[data-enc]').forEach((x) => x.classList.toggle('on', x === b)); $$('[data-pn]').forEach((p) => p.classList.toggle('on', p.dataset.pn === b.dataset.enc)); })); }
  function menusCidade() {
    const E = emps();
    const lista = (modo) => cidadesMenu().map(([c, n]) => { const q = E.filter((e) => e.cidade === c && (modo === 'pronto' ? e.estagio === 'Pronto' : e.estagio !== 'Pronto')).length;
      return `<a href="${modo === 'pronto' ? '/pronto-para-morar' : '/na-planta'}?cidade=${encodeURIComponent(c)}">${modo === 'pronto' ? 'Prontos em ' : 'Lançamentos em '}${n}<small>${q ? q + (q === 1 ? ' opção' : ' opções') : 'Consulte a assessoria'}</small></a>`; }).join('');
    if (!$('#ddPronto')) return;
    $('#ddPronto').innerHTML = lista('pronto') + `<a class="todos" href="/pronto-para-morar">Ver todos os prontos ${I.seta}</a>`;
    $('#ddPlanta').innerHTML = lista('planta') + `<a class="todos" href="/na-planta">Ver todos os lançamentos ${I.seta}</a>`;
  }
  /* ---------- página premium dos imóveis cadastrados no painel ---------- */
  const LAZER_RE = /piscina|academia|fitness|sal[aã]o|gourmet|churrasq|playground|brinquedo|jogos|spa|sauna|quadra|cinema|rooftop|pet|coworking|bicicl|beach|deck|solarium|solário|lounge|hidro|jacuzzi|ofur[oô]|kids|teen|festa|esport|squash|t[eê]nis|pilates|yoga|massagem|sky|bar\b|adega|jardim|horta|trilha/i;
  function cadDetalhes(m) {
    const car = (m.caracteristicas || []).map((x) => String(x).trim()).filter(Boolean);
    const texto = String(m.diferenciais || '').split(/\n+/).map((x) => x.replace(/^[\s•\-–*]+/, '').trim()).filter(Boolean);
    const lazer = car.filter((x) => LAZER_RE.test(x));
    const dif = texto.concat(car.filter((x) => !LAZER_RE.test(x) && !texto.some((t) => t.toLowerCase() === x.toLowerCase())));
    return { dif, lazer };
  }
  function cadSelos(m, e) {
    const s = [m.selo1, m.selo2, m.selo3].map((x) => String(x || '').trim()).filter(Boolean).slice(0, 3);
    if (s.length) return s;
    return [e.estagio === 'Pronto' ? 'Pronto para morar' : e.estagio, m.construtora && 'por ' + m.construtora, m.entrega && (e.estagio === 'Pronto' ? 'Entregue em ' : 'Entrega ') + entregaFmt(m.entrega)].filter(Boolean).slice(0, 3);
  }
  const primeiraFrase = (t) => (String(t || '').replace(/\s+/g, ' ').match(/^.{20,220}?[.!?](\s|$)/) || [String(t || '').slice(0, 180)])[0].trim();
  function pgCad(e) {
    const m = e.cad, F = (m.fotos || []).length ? m.fotos : [e.capa];
    const ag = e.ag;
    // link do material completo (hotsite externo): só endereços http(s)
    const material = (() => { try { const u = new URL(String(m.hotsite || '').trim()); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch (er) { return ''; } })();
    const pv = ag && ag.min ? { rot: 'A partir de', val: brl(ag.min) } : { rot: m.valor ? (m.aPartir ? 'A partir de' : 'Valor de venda') : 'Valor', val: m.valor ? brl(m.valor) : 'Sob consulta' };
    const valores = [['Condomínio', m.condominio && brl(m.condominio) + '/mês'], ['IPTU', m.iptu && brl(m.iptu) + '/ano']].filter(([, v]) => v);
    const msg = `Olá! Tenho interesse no imóvel ${m.titulo} (${m.codigo}) que vi no site da Rei dos Imóveis.`;
    const chamada = m.resumo || primeiraFrase(m.descricao);
    const selos = cadSelos(m, e);
    const { dif, lazer } = cadDetalhes(m);
    const local = semRepetir([m.endereco, m.bairro, m.cidade]);
    const ficha = [['Endereço', m.endereco], ['Bairro', m.bairro && !norm(m.endereco).includes(norm(m.bairro)) ? m.bairro : (m.endereco ? '' : m.bairro)], ['Cidade', m.cidade], ['Fase', e.estagio === 'Pronto' ? 'Pronto para morar' : e.estagio], ['Tipo', m.tipo], ['Construtora', [m.construtora, m.construtora2].filter(Boolean).join(' e ')], [rotEntrega(e), entregaFmt(m.entrega)],
      ...(ag ? [['Área privativa', ag.area && ag.area + ' m²'], ['Dormitórios', ag.quartos], ['Suítes', ag.suites], ['Vagas', ag.vagas], [ag.disponiveis === 1 ? 'Opção disponível' : 'Opções disponíveis', ag.disponiveis || '']]
        : [['Área privativa', m.area && numFmt(m.area) + ' m²'], ['Área total', m.areaTotal && numFmt(m.areaTotal) + ' m²'], ['Dormitórios', m.quartos], ['Suítes', m.suites], ['Banheiros', m.banheiros], ['Vagas', m.vagas], ['Andar', m.andar], ['Posição solar', m.posicaoSolar]]),
      ['Código', m.codigo]].filter(([, v]) => v);
    // itens que a equipe marcou como "sob consulta" no painel entram na ficha com esse texto
    const SC = m.sobConsulta || [];
    [['area', 'Área privativa'], ['suites', 'Suítes'], ['vagas', 'Vagas'], ['entrega', rotEntrega(e)]].forEach(([k, rot]) => { if (SC.includes(k) && !ficha.some(([r]) => r === rot || (k === 'suites' && r === 'Dormitórios'))) ficha.splice(Math.max(0, ficha.length - 1), 0, [rot, 'Sob consulta']); });
    const corr = m.corretor && acharCorretor(m.corretor);
    const nums = (ag ? [['Área privativa', ag.area && ag.area + ' m²'], ['Suítes', ag.suites || ag.quartos && ag.quartos], ['Vagas', ag.vagas]] : [['Área privativa', m.area && numFmt(m.area) + ' m²'], ['Suítes', m.suites || m.quartos], ['Vagas', m.vagas]]).filter(([, v]) => v).slice(0, 3);
    const fotos = F.map((src, i) => ({ src, legenda: m.titulo + (F.length > 1 ? ' · ' + (i + 1) : '') }));
    const yt = m.video ? ytId(m.video) : '';
    const temUn = itensPub(m).length, temDif = dif.length || lazer.length;
    const sub = [['empreendimento', 'Sobre'], F.length > 1 && ['galeria', 'Galeria'], temDif && ['diferenciais', 'Diferenciais'], yt && ['video', 'Vídeo'], temUn && ['unidades', 'Plantas'], local && ['localizacao', 'Localização'], ['contato', 'Contato']].filter(Boolean);
    const btnMat = (cls) => material ? `<a class="${cls}" href="${esc(material)}" target="_blank" rel="noopener">${I.doc} Ver material completo e andamento da obra</a>` : '';
    return `
    <section class="det-hero cad-hero"><img class="hero-foto" src="${esc(F[0])}" alt="${esc(m.titulo)}" fetchpriority="high"><div class="wrap">
      <nav class="migalha"><a href="/">Início</a> / <a href="${e.estagio === 'Pronto' ? '/pronto-para-morar' : '/na-planta'}">${e.estagio === 'Pronto' ? 'Pronto para morar' : 'Lançamentos'}</a> / <span>${esc(m.codigo)}</span></nav>
      ${selos.length ? `<div class="chips-h">${selos.map((s) => { const c = m.construtora && s === 'por ' + m.construtora && acharConstrutora(m.construtora); return c ? `<a href="/construtora/${esc(slugCon(c))}">${esc(s)}</a>` : `<span>${esc(s)}</span>`; }).join('')}</div>` : ''}
      <h1>${esc(m.titulo)}</h1>${chamada ? `<p class="res">${esc(chamada)}</p>` : ''}
      <p class="cad-hero-loc">${esc(semRepetir([m.bairro, m.cidade]))}${m.bairro || m.cidade ? ' · ' : ''}Cód. ${esc(m.codigo)}</p>
      ${nums.length ? `<dl class="nums">${nums.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(String(v))}</dd></div>`).join('')}<div class="cad-hero-preco"><dt>${pv.rot}</dt><dd>${pv.val}</dd></div></dl>` : `<dl class="nums"><div class="cad-hero-preco"><dt>${pv.rot}</dt><dd>${pv.val}</dd></div></dl>`}
      ${btnMat('cad-material cad-material-m')}
    </div></section>
    <nav class="subnav cad-barra"><div class="wrap"><div class="cad-barra-sec">${sub.map(([id, t], i) => `<a href="#sec-${id}" data-sub="${id}" class="${i ? '' : 'on'}">${t}</a>`).join('')}</div>
      <div class="cad-barra-com"><span class="cad-barra-preco"><small>${pv.rot}</small><b>${pv.val}</b></span>
      ${material ? `<a class="cad-barra-mat" href="${esc(material)}" target="_blank" rel="noopener" title="Ver material completo e andamento da obra">${I.doc}<span>Material</span></a>` : ''}
      <button class="btn btn-borda" data-info>Quero informações</button><a class="btn btn-wa" href="${waLink(msg)}" target="_blank" rel="noopener">${I.wa} WhatsApp</a></div></div></nav>
    <section class="det-sec" id="empreendimento"><div class="wrap sobre cad-sobre">
      <div class="txt" data-r><span class="kick">O empreendimento</span><h2 class="h2">${esc(m.titulo)}</h2>
        ${m.descricao ? m.descricao.split(/\n+/).map((t, i) => `<p${!i && t.length <= 240 ? ' class="abre"' : ''}>${esc(t)}</p>`).join('') : `<p class="abre">${esc(chamada || '')}</p>`}
        <dl class="ficha-tec">${ficha.map(([k, v]) => `<div><dt>${k}</dt><dd>${k === 'Construtora' ? linkConstrutoras(m) : esc(String(v))}</dd></div>`).join('')}</dl></div>
      <aside class="cad-lado" data-r><div class="cad-preco"><span>${pv.rot}</span><b>${pv.val}</b>${ag ? `<a class="cad-ver-un" href="#unidades" data-ir-un>Ver ${ag.total === 1 ? 'a planta' : 'as ' + ag.total + ' plantas e unidades'}</a>` : ''}${valores.map(([k, v]) => `<small>${k}: ${v}</small>`).join('')}${m.condicoes ? `<p class="cad-cond">${esc(m.condicoes)}</p>` : SC.includes('condicoes') ? '<p class="cad-cond">Condições de pagamento: sob consulta</p>' : ''}${m.financiamento || m.permuta ? `<div class="cad-aceita">${m.financiamento ? '<i>Aceita financiamento</i>' : ''}${m.permuta ? '<i>Aceita permuta</i>' : ''}</div>` : ''}
          <a class="btn btn-wa" href="${waLink(msg)}" target="_blank" rel="noopener">Falar no WhatsApp</a>${btnMat('cad-material')}<button class="cad-compart" data-compart>${I.share} Compartilhar este imóvel</button></div>
        <p class="cad-cod">Código do imóvel <b>${esc(m.codigo)}</b></p>
        ${corr ? `<a class="cad-corr" href="/corretor/${esc(corr.slug)}" data-r>${fotoPessoa(corr, 'lazy')}<span><small>Corretor responsável</small><b>${esc(corr.nome)}</b>${corr.creci ? `<em>CRECI ${esc(corr.creci)}</em>` : ''}</span></a>` : ''}</aside>
    </div></section>
    ${F.length > 1 ? secGaleria(fotos) : ''}
    ${temDif ? `<section class="det-sec ${F.length > 1 ? '' : 'alt'}" id="diferenciais"><div class="wrap"><span class="kick">Diferenciais e lazer</span><h2 class="h2">O que faz dele <em>único</em></h2>
      ${dif.length && lazer.length ? `<div class="tabs"><button class="tab on" data-dl="dif">Diferenciais</button><button class="tab" data-dl="laz">Lazer</button></div>` : ''}
      <ul class="lista-dif" id="difLista">${(dif.length ? dif : lazer).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></section>` : ''}
    ${yt ? `<section class="det-sec alt" id="video"><div class="wrap"><span class="kick">Vídeo</span><h2 class="h2">Conheça por <em>dentro</em></h2><div class="cad-video-g"><div class="cad-video16"><iframe src="https://www.youtube-nocookie.com/embed/${esc(yt)}" title="Vídeo do ${esc(m.titulo)}" allowfullscreen loading="lazy"></iframe></div></div></div></section>` : ''}
    ${secUnidades(e)}
    ${local ? `<section class="det-sec" id="localizacao"><div class="wrap"><span class="kick">Localização</span><h2 class="h2">Onde <em>fica</em></h2><p class="lead" style="margin-top:14px">${esc(local)}</p>
      <div class="cad-mapa"><iframe src="https://www.google.com/maps?q=${encodeURIComponent(local)}&output=embed" title="Mapa: ${esc(m.titulo)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
      <a class="link-seta" style="margin-top:16px" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(local)}">Abrir no Google Maps ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></div></section>` : ''}
    ${secContato(e)}${conhecaTambem(e)}
    <div class="cad-fixa"><span><small>${pv.rot}</small><b>${pv.val}</b></span><button class="btn btn-borda" data-info>Informações</button><a class="btn btn-wa" href="${waLink(msg)}" target="_blank" rel="noopener">${I.wa} WhatsApp</a></div>`;
  }
  const ytId = (u) => (String(u).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/) || [, String(u).trim()])[1];
  // barra de âncoras dos imóveis do painel: fica logo abaixo do cabeçalho real e para cada seção abaixo das duas barras
  const alturaFixas = () => { const t = $('.topo'), b = $('.cad-barra'); return (t ? t.getBoundingClientRect().height : 70) + (b ? b.getBoundingClientRect().height : 0); };
  // mede pela seção (que não tem animação de entrada): o título começa no recuo superior dela
  function irPara(id) { const el = document.getElementById(id); if (!el) return; const pad = parseFloat(getComputedStyle(el).paddingTop) || 0; window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + scrollY + Math.max(0, pad - 32) - alturaFixas()), behavior: 'smooth' }); }
  function ligarBarraCad() {
    const barra = $('.cad-barra', APP), t = $('.topo'); if (!barra) return;
    const ajusta = () => { if (t) barra.style.top = Math.round(t.getBoundingClientRect().height) + 'px'; };
    ajusta(); let raf = 0; const agenda = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; ajusta(); }); };
    addEventListener('scroll', agenda, { passive: true }); addEventListener('resize', agenda); t && t.addEventListener('transitionend', ajusta);
    observadores.push({ disconnect() { removeEventListener('scroll', agenda); removeEventListener('resize', agenda); t && t.removeEventListener('transitionend', ajusta); } });
    const links = $$('[data-sub]', barra);
    links.forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); irPara(a.dataset.sub); }));
    const marca = () => { const lim = alturaFixas() + 40; let atual = links[0]; links.forEach((a) => { const el = document.getElementById(a.dataset.sub); if (el && el.getBoundingClientRect().top <= lim) atual = a; }); links.forEach((a) => a.classList.toggle('on', a === atual)); };
    let raf2 = 0; const agenda2 = () => { if (!raf2) raf2 = requestAnimationFrame(() => { raf2 = 0; marca(); }); };
    addEventListener('scroll', agenda2, { passive: true }); observadores.push({ disconnect() { removeEventListener('scroll', agenda2); } }); marca();
  }
  function ligarCad(e) {
    const m = e.cad, F = (m.fotos || []).length ? m.fotos : [e.capa];
    ligarGaleria(F.map((src, i) => ({ src, legenda: m.titulo + (F.length > 1 ? ' · ' + (i + 1) : '') })), APP);
    ligarForms(APP, { empreendimento: e.nome + ' (' + e.codigo + ')', slug: e.slug });
    ligarUnidades(e);
    $$('[data-info]', APP).forEach((b) => b.addEventListener('click', () => abrirModal({ titulo: 'Quero informações: ' + esc(e.nome), dica: 'Tabela atualizada, unidades disponíveis, condições e visita. Deixe seus dados e a Rei dos Imóveis fala com você.', tipo: 'contato', botao: 'Enviar', faixas: faixasPara((e.ag && e.ag.min) || m.valor), extra: { empreendimento: e.nome + ' (' + e.codigo + ')', slug: e.slug } })));
    $$('[data-compart]', APP).forEach((b) => b.addEventListener('click', () => { const u = linkLimpo(e); if (navigator.share) navigator.share({ title: e.nome + ' · Rei dos Imóveis', url: u }).catch(() => {}); else copiar(u, 'Link copiado para compartilhar'); }));
    $$('[data-ir-un]', APP).forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); irPara('unidades'); }));
    const { dif, lazer } = cadDetalhes(m), lista = { dif, laz: lazer };
    $$('[data-dl]', APP).forEach((b) => (b.onclick = () => { $('#difLista').innerHTML = lista[b.dataset.dl].map((x) => `<li>${esc(x)}</li>`).join(''); $$('[data-dl]', APP).forEach((x) => x.classList.toggle('on', x === b)); }));
    ligarBarraCad();
    // barra fixa do celular: aparece depois do topo
    const fixa = $('.cad-fixa', APP), hero = $('.cad-hero', APP);
    if (fixa && hero) { const ob = new IntersectionObserver(([en]) => fixa.classList.toggle('on', !en.isIntersecting), { threshold: 0.05 }); ob.observe(hero); observadores.push(ob); }
  }
  function retrato() {
    const c = cfg();
    return `<div class="retrato">${c.foto ? `<img class="foto" src="${esc(c.foto)}" alt="${esc(c.corretor)}">` : `<img class="emblema" src="coroa.png" alt="">`}
      <div class="assin"><b>${esc(c.corretor || 'Rei dos Imóveis')}</b><span>Creci 41.418 | CNAI 4978</span></div></div>`;
  }
  /* abertura: troca a cada 10 s; indicadores trocam na hora; pausa com o mouse em cima ou ao tocar */
  const TEMPO_SD = 10000;
  function ligarHeroSuper() {
    const hero = $('#hero.hero-sd'); if (!hero) return; const S = $$('.sd', hero), D = $$('[data-sdi]', hero); if (S.length < 2) return;
    let idx = 0, resta = TEMPO_SD, ini = performance.now(), t = null, pausa = false, toque = null;
    const mostra = (n) => { idx = (n + S.length) % S.length; S.forEach((x, i) => { const on = i === idx; x.classList.toggle('on', on); x.setAttribute('aria-hidden', on ? 'false' : 'true'); x.inert = !on; });
      D.forEach((b, i) => { b.classList.toggle('on', i === idx); b.setAttribute('aria-selected', i === idx ? 'true' : 'false'); const bar = $('i', b); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = ''; }); hero.dataset.idx = idx; };
    const agenda = (ms) => { clearTimeout(t); resta = ms; ini = performance.now(); t = setTimeout(() => { if (!document.body.contains(hero)) return; mostra(idx + 1); agenda(TEMPO_SD); }, ms); };
    const parar = () => { if (pausa) return; pausa = true; clearTimeout(t); resta = Math.max(400, resta - (performance.now() - ini)); hero.classList.add('pausa'); };
    const seguir = () => { if (!pausa) return; pausa = false; hero.classList.remove('pausa'); agenda(resta); };
    D.forEach((b, i) => b.addEventListener('click', (ev) => { ev.stopPropagation(); mostra(i); resta = TEMPO_SD; ini = performance.now(); if (!pausa) agenda(TEMPO_SD); }));
    hero.addEventListener('mouseenter', parar); hero.addEventListener('mouseleave', seguir);
    hero.addEventListener('touchstart', () => { parar(); clearTimeout(toque); }, { passive: true });
    hero.addEventListener('touchend', () => { clearTimeout(toque); toque = setTimeout(seguir, 4000); }, { passive: true });
    hero.dataset.idx = 0; agenda(TEMPO_SD);
    observadores.push({ disconnect: () => { clearTimeout(t); clearTimeout(toque); } });
  }
  function ligarHome() {
    const E0 = emps(); const dest = achar(cfg().destaque) || E0[0];
    ligarHeroSuper();
    microHome(E0, dest); ligarEncontre();
    $('#buscaHome').addEventListener('submit', (e) => { e.preventDefault(); const p = new URLSearchParams(Object.entries(Object.fromEntries(new FormData(e.target))).filter(([, v]) => v)); ir('/empreendimentos' + (p.toString() ? '?' + p : '')); });
  }


  /* ---------- microinterações da home ---------- */
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function contar(el) {
    const alvo = +el.dataset.conta; if (calmo) { el.textContent = alvo; return; }
    const t0 = performance.now(), dur = 1400;
    const passo = (t) => { const p = Math.min(1, (t - t0) / dur); el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  }
  function tilt(el, max = 5) {
    if (!fino || calmo) return;
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1100px) rotateY(${x * max}deg) rotateX(${-y * max}deg) translateY(-4px)`; el.style.setProperty('--mx', (x + 0.5) * 100 + '%'); el.style.setProperty('--my', (y + 0.5) * 100 + '%'); });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
  function ima(el) {
    if (!fino || calmo) return;
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.28}px)`; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }
  function microHome(E, dest) {
    document.body.classList.add('home-on');
    // números contando
    const io2 = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { contar(en.target); io2.unobserve(en.target); } }), { threshold: 0.6 });
    $$('[data-conta]').forEach((el) => io2.observe(el)); observadores.push(io2);
    // destaque, bairros e regiões com inclinação leve e brilho seguindo o mouse
    $$('.destaque, .bp').forEach((el) => tilt(el, 3)); $$('.reg').forEach((el) => tilt(el, 6));
    $$('.hero .btn, .destaque .btn-ouro').forEach(ima);
    // filtro rápido do portfólio
    const ind = $('.tab-ind'); const moveInd = (b) => { if (!ind || !b) return; ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`; };
    const btns = $$('[data-hf]'); if (btns.length) requestAnimationFrame(() => moveInd(btns[0]));
    btns.forEach((b) => b.addEventListener('click', () => {
      btns.forEach((x) => x.classList.toggle('on', x === b)); moveInd(b);
      const v = b.dataset.hf; const g = $('#gradeHome');
      const aba = ABAS_PORT.find((a) => a[0] === v) || ABAS_PORT[0]; const L = E.filter(aba[2]).slice(0, 6);
      g.classList.add('saindo');
      setTimeout(() => { g.innerHTML = L.length ? L.map(cardEmp).join('') : '<div class="vazio" style="grid-column:1/-1"><h3>Em breve</h3></div>'; ligarFavs(g); $$('.card-e', g).forEach((c, i) => { c.classList.add('vis'); c.style.setProperty('--i', i); tilt(c, 4); }); g.classList.remove('saindo'); g.classList.add('entrando'); setTimeout(() => g.classList.remove('entrando'), 700); }, 260);
    }));
    $$('#gradeHome .card-e').forEach((c) => tilt(c, 4));
  }
  // barra de progresso de leitura
  const barra = document.createElement('i'); barra.className = 'progresso'; document.body.appendChild(barra);
  addEventListener('scroll', () => { const h = document.documentElement.scrollHeight - innerHeight; barra.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; }, { passive: true });

  // fases oferecidas no filtro: só as que existem nos imóveis publicados (em Lançamentos fica de fora o Pronto)
  const fasesDe = (modo) => FASES.filter(([t]) => (modo !== 'planta' || t !== 'Pronto') && emps().some((e) => e.estagio === t));
  // filtros de preço, suítes e área: valem para o imóvel ou para a melhor tipologia publicada dele
  const FAIXAS_F = [['0-1', 'Até R$ 1 milhão'], ['1-3', 'R$ 1 a 3 milhões'], ['3-5', 'R$ 3 a 5 milhões'], ['5-10', 'R$ 5 a 10 milhões'], ['10-', 'Acima de R$ 10 milhões']];
  const ORDENS = [['menor', 'Menor preço'], ['maior', 'Maior preço'], ['entrega', 'Entrega mais próxima'], ['recentes', 'Mais recentes']];
  const numsDe = (e, k) => { const m = e.cad || {}; return [m[k]].concat(itensPub(m).map((i) => i[k])).map(Number).filter((n) => isFinite(n) && n > 0); };
  const precoDe = (e) => (e.ag && e.ag.min) || Number((e.cad || {}).valor) || 0;
  const maxDe = (e, k) => { const L = numsDe(e, k); return L.length ? Math.max(...L) : 0; };
  const suitesDe = (e) => maxDe(e, 'suites') || maxDe(e, 'quartos');
  function entregaNum(e) { const t = entregaFmt((e.cad || {}).entrega); if (e.estagio === 'Pronto') return 0; const a = (t.match(/(19|20)\d{2}/) || [])[0]; if (!a) return 1e9; const mi = MESES.findIndex((m) => t.toLowerCase().startsWith(m)); return +a * 12 + Math.max(0, mi); }
  const codNum = (e) => Number(String(e.codigo || '').replace(/\D/g, '')) || 0;
  function pgLista(params, cab, modo) {
    cab = cab || ['Empreendimentos', 'Lançamentos e imóveis prontos para morar na Praia Brava, em Balneário Camboriú, Itapema, Porto Belo e Itajaí: o portfólio completo da Rei dos Imóveis no litoral catarinense.', 'img/midia_mw6xtaj7-a8b2313eb6907175.webp', 'Empreendimentos'];
    return cabecalho(cab[0], cab[1], cab[2], cab[3]) +
    `<section class="sec compacta"><div class="wrap">
      <div class="filtros">
        <input class="busca-txt" id="fQ" placeholder="Buscar por nome ou bairro" value="${esc(params.get('q') || '')}">
        <select class="sel-f" id="fCidade"><option value="">Todas as cidades</option>${cidadesBusca().concat(params.get('cidade') && !cidadesBusca().some(([v]) => v === params.get('cidade')) ? [[params.get('cidade'), params.get('cidade')]] : []).map(([c, n]) => `<option value="${esc(c)}" ${params.get('cidade') === c ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
        <select class="sel-f" id="fTipo"><option value="">Todos os tipos</option>${TIPOS.map((t) => `<option ${params.get('tipo') === t ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <select class="sel-f" id="fEst" ${modo === 'pronto' || fasesDe(modo).length < 2 ? 'hidden' : ''}><option value="">${modo === 'planta' ? 'Todos os lançamentos' : 'Todas as fases'}</option>${fasesDe(modo).map(([t, n]) => `<option value="${t}" ${params.get('estagio') === t ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <select class="sel-f" id="fPreco"><option value="">Qualquer preço</option>${FAIXAS_F.map(([v, n]) => `<option value="${v}" ${params.get('preco') === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <select class="sel-f" id="fSuites"><option value="">Suítes</option>${[1, 2, 3, 4].map((n) => `<option value="${n}" ${params.get('suites') === String(n) ? 'selected' : ''}>${n}+ suíte${n > 1 ? 's' : ''}</option>`).join('')}</select>
        <select class="sel-f" id="fArea"><option value="">Área mínima</option>${[50, 80, 120, 200, 300].map((n) => `<option value="${n}" ${params.get('area') === String(n) ? 'selected' : ''}>A partir de ${n} m²</option>`).join('')}</select>
        <select class="sel-f" id="fOrdem" aria-label="Ordenar"><option value="">Ordenar: destaques</option>${ORDENS.map(([v, n]) => `<option value="${v}" ${params.get('ordem') === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
        <button class="chip" id="fLimpar">Limpar</button>
      </div>
      <div class="contagem" id="fCont"></div><div class="grade" id="fGrade"></div>
    </div></section>` + blocoAtendimento('Não achou o que procura? <em>A gente encontra</em>');
  }
  function ligarLista(modo) {
    const base = modo === 'pronto' ? '/pronto-para-morar' : modo === 'planta' ? '/na-planta' : '/empreendimentos';
    const run = () => {
      const q = $('#fQ').value.trim().toLowerCase(), c = $('#fCidade').value, t = $('#fTipo').value, s = $('#fEst').value;
      const pr = $('#fPreco').value, su = +$('#fSuites').value || 0, ar = +$('#fArea').value || 0, ord = $('#fOrdem').value;
      const [pmin, pmax] = pr ? pr.split('-').map((x) => (x === '' ? Infinity : +x * 1e6)) : [0, Infinity];
      const extra = !!(pr || su || ar);
      let L = emps().filter((e) => (!pr || (precoDe(e) && precoDe(e) >= pmin && precoDe(e) <= pmax)) && (!su || suitesDe(e) >= su) && (!ar || maxDe(e, 'area') >= ar)).filter((e) => (modo !== 'pronto' || e.estagio === 'Pronto') && (modo !== 'planta' || e.estagio !== 'Pronto') && (!c || e.cidade === c) && (!t || catDe(e) === t) && (!s || e.estagio === s) && (!q || [e.nome, e.local, e.bairro, e.cidade, e.grupo, e.codigo].join(' ').toLowerCase().includes(q)));
      if (ord === 'menor' || ord === 'maior') { const sem = L.filter((e) => !precoDe(e)); L = L.filter(precoDe).sort((a, b) => (ord === 'menor' ? precoDe(a) - precoDe(b) : precoDe(b) - precoDe(a))).concat(sem); }
      else if (ord === 'entrega') L = L.slice().sort((a, b) => entregaNum(a) - entregaNum(b));
      else if (ord === 'recentes') L = L.slice().sort((a, b) => codNum(b) - codNum(a));
      const PRd = modo || s || extra ? [] : produtosPub().filter((p) => { const b = bairroDe(p); return b && (!c || b.cidade === c) && (!t || catProduto(p) === t) && (!q || [p.nome, p.rotulo, p.descricao, (p.itens || []).join(' '), b.nome, b.cidade].join(' ').toLowerCase().includes(q)); });
      const BAd = modo || s || t || extra ? [] : bairros().filter((b) => (!c || b.cidade === c) && (!q || [b.nome, b.frase, b.resumo, b.cidade, b.texto].join(' ').toLowerCase().includes(q)) && (q || c));
      $('#fCont').textContent = L.length + (L.length === 1 ? ' empreendimento encontrado' : ' empreendimentos encontrados') + (BAd.length ? ' · ' + BAd.length + (BAd.length === 1 ? ' bairro planejado' : ' bairros planejados') : '') + (PRd.length ? ' · ' + PRd.length + (PRd.length === 1 ? ' produto' : ' produtos') + ' em bairros planejados' : '');
      $('#fGrade').innerHTML = (L.length || PRd.length || BAd.length ? L.map(cardEmp).join('') + BAd.map(cardBairroBusca).join('') : `<div class="vazio" style="grid-column:1/-1"><h3>Nenhum empreendimento com esses filtros</h3><p>Tente outra combinação, ou fale com a gente: temos oportunidades que nem sempre estão no site.</p></div>`) + PRd.map((p) => cardProduto(bairroDe(p), p, true)).join('');
      ligarFavs($('#fGrade')); revelar();
      const p = new URLSearchParams(); if (q) p.set('q', q); if (c) p.set('cidade', c); if (t) p.set('tipo', t); if (s) p.set('estagio', s); if (pr) p.set('preco', pr); if (su) p.set('suites', su); if (ar) p.set('area', ar); if (ord) p.set('ordem', ord);
      history.replaceState && tentar(() => history.replaceState(null, '', base + (p.toString() ? '?' + p : '')));
    };
    ['#fQ', '#fCidade', '#fTipo', '#fEst', '#fPreco', '#fSuites', '#fArea', '#fOrdem'].forEach((s) => $(s).addEventListener(s === '#fQ' ? 'input' : 'change', run));
    $('#fLimpar').onclick = () => { ['#fQ', '#fCidade', '#fTipo', '#fEst', '#fPreco', '#fSuites', '#fArea', '#fOrdem'].forEach((x) => ($(x).value = '')); run(); };
    run();
  }
  const tentar = (f) => { try { f(); } catch (e) {} };

  function ferramentas(e) {
    const on = favs().includes(e.slug);
    return `<div class="ferr"><button data-a="share">${I.share} Compartilhar</button><button data-a="fav" class="${on ? 'on' : ''}">${I.cor} <span>${on ? 'Favoritado' : 'Favoritar'}</span></button><button data-a="print">${I.print} Imprimir resumo</button><button data-a="copy">${I.link} Copiar link</button></div>`;
  }
  function ligarFerr(e, root) {
    $$('.ferr button', root).forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.a;
      if (a === 'share') { if (navigator.share) navigator.share({ title: e.nome + ' · Rei dos Imóveis', url: urlAtual() }).catch(() => {}); else copiar(urlAtual(), 'Link copiado para compartilhar'); }
      if (a === 'fav') { const on = toggleFav(e.slug); b.classList.toggle('on', on); $('span', b).textContent = on ? 'Favoritado' : 'Favoritar'; }
      if (a === 'print') window.print();
      if (a === 'copy') copiar(urlAtual());
    }));
  }
  function secMapa(e, titulo, texto, endereco) {
    if (!e.geo && !(e.entorno || []).length && !endereco) return '';
    const pts = e.entorno || [];
    return `<section class="det-sec" id="localizacao"><div class="wrap">
      <span class="kick">Localização</span><h2 class="h2">${esc(titulo || 'Onde fica')}</h2>
      ${texto ? `<p class="lead" style="margin-top:14px">${esc(texto)}</p>` : ''}
      <div class="mapa-wrap ${e.geo || (e.entorno || []).some((p) => p.lat != null && p.lng != null) ? '' : 'sem-mapa'}">${e.geo || (e.entorno || []).some((p) => p.lat != null && p.lng != null) ? '<div class="mapa" id="mapa"></div>' : ''}
      <div><ul class="pontos">${pts.map((p, i) => `<li data-p="${p.n || i + 1}"><i>${p.n || i + 1}</i><div><b>${esc(p.nome)}</b>${p.desc ? `<small>${esc(p.desc)}</small>` : ''}</div><em>${esc(p.dist)}</em></li>`).join('')}</ul>
      ${endereco ? `<p style="margin-top:18px;font-size:14.5px;color:var(--muted)">${esc(endereco)}</p>` : ''}
      ${e.mapsLink || e.geo || endereco ? `<a class="link-seta" style="margin-top:14px" target="_blank" rel="noopener" href="${esc(e.mapsLink || (e.geo ? `https://www.google.com/maps/search/?api=1&query=${e.geo[0]},${e.geo[1]}` : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(endereco)))}">Abrir no Google Maps ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a>` : ''}
      ${pts.length ? '<p style="font-size:12.5px;color:var(--muted2);margin-top:12px">Distâncias aproximadas, em linha reta.</p>' : ''}</div></div></div></section>`;
  }
  let mapaAtual = null;
  // a biblioteca do mapa só é baixada nas páginas que têm mapa
  let mapaLib = null;
  function carregarMapa() {
    if (window.L) return Promise.resolve();
    return mapaLib || (mapaLib = new Promise((ok, falha) => {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
      const js = document.createElement('script'); js.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; js.onload = ok; js.onerror = falha; document.head.appendChild(js);
    }));
  }
  function ligarMapa(e) {
    const el = $('#mapa'); if (!el) return;
    if (!window.L) { carregarMapa().then(() => { if (el.isConnected && window.L) ligarMapa(e); }).catch(() => {}); return; }
    const pts = (e.entorno || []).map((p, i) => Object.assign({ n: i + 1 }, p, { n: p.n || i + 1 })).filter((p) => p.lat != null && p.lng != null && !isNaN(+p.lat) && !isNaN(+p.lng)); const centro = e.geo || (pts[0] ? [+pts[0].lat, +pts[0].lng] : null); if (!centro) return;
    mapaAtual = L.map(el, { scrollWheelZoom: false, attributionControl: true }).setView(centro, 14);
    const camada = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 19 }).addTo(mapaAtual);
    let falhou = false;
    camada.on('tileerror', () => { if (falhou) return; falhou = true; const m = mapaAtual; mapaAtual = null; tentar(() => m.remove());
      el.className = 'mapa-off'; el.style.setProperty('--bgimg', `url('${(e.capa || e.bg || '').replace(/'/g, '')}')`);
      el.innerHTML = `<span class="kick claro">Localização</span><b>${esc(e.nome)}</b><a class="btn btn-ouro" style="align-self:flex-start" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${centro[0]},${centro[1]}">Ver no Google Maps</a>`; });
    const grupo = [];
    if (e.geo) { const m = L.marker(e.geo, { icon: L.divIcon({ className: '', html: '<div class="pin principal"><img src="coroa.png" alt=""></div>', iconSize: [54, 54], iconAnchor: [27, 27] }) }).addTo(mapaAtual).bindPopup('<b>' + esc(e.nome) + '</b>'); grupo.push(m.getLatLng()); }
    const mk = {};
    pts.forEach((p) => { const m = L.marker([+p.lat, +p.lng], { icon: L.divIcon({ className: '', html: `<div class="pin">${p.n}</div>`, iconSize: [34, 34], iconAnchor: [17, 17] }) }).addTo(mapaAtual).bindPopup(`<b>${esc(p.nome)}</b><br>${esc(p.dist)}`); mk[p.n] = m; grupo.push(m.getLatLng()); });
    if (grupo.length > 1) mapaAtual.fitBounds(L.latLngBounds(grupo), { padding: [40, 40], maxZoom: 15 });
    $$('.pontos li').forEach((li) => li.addEventListener('click', () => { const m = mk[li.dataset.p]; if (m) { mapaAtual.setView(m.getLatLng(), 15); m.openPopup(); } }));
  }
  function secVideo(v, capa) {
    if (!v || !v.yt) return '';
    return `<div class="video" data-r><img src="${esc(capa || '')}" alt=""><a class="vbtn" href="https://www.youtube.com/watch?v=${esc(v.yt)}" target="_blank" rel="noopener"><span><i>${I.play}</i>${esc(v.titulo || 'Assista ao vídeo')}</span></a></div>`;
  }
  function ligarVideo() {}
  function secGaleria(fotos, id = 'galeria', titulo) {
    if (!fotos || !fotos.length) return '';
    const vis = fotos.slice(0, 12);
    return `<section class="det-sec alt" id="${id}"><div class="wrap"><span class="kick">Galeria</span><h2 class="h2">${titulo || 'Imagens do <em>empreendimento</em>'}</h2>
      <div class="galeria">${vis.map((f, i) => `<button data-g="${i}" aria-label="Ampliar imagem: ${esc(f.legenda)}"><img src="${esc(f.src)}" alt="${esc(f.legenda)}" loading="lazy"><span>${esc(f.legenda)}</span></button>`).join('')}</div>
      ${fotos.length > 12 ? `<div class="mais-fotos"><button class="btn btn-borda" data-g="12">Ver todas as ${fotos.length} imagens</button></div>` : ''}
      <p class="aviso-ilustr">Imagens meramente ilustrativas. Informações sujeitas a alteração pela incorporadora.</p></div></section>`;
  }
  function ligarGaleria(fotos, root) { $$('[data-g]', root).forEach((b) => b.addEventListener('click', () => lightbox(fotos, +b.dataset.g))); }
  function secContato(e) {
    return `<section class="det-sec escuro" id="contato"><div class="wrap contato-final">
      <div data-r><span class="kick">Fale com a Rei dos Imóveis</span><h2 class="h2">Quer saber mais sobre o <em>${esc(e.nome)}</em>?</h2>
      <p class="lead" style="margin-top:16px">Tabela atualizada, unidades disponíveis, condições de pagamento e visita. Deixe seus dados e a gente prepara a conversa certa antes de falar com você.</p>
      <div class="passos"><div class="passo"><i>${I.ok.replace('<svg', '<svg width="22" height="22"')}</i><div><b>Tabela e disponibilidade</b><span>As unidades e condições do momento.</span></div></div><div class="passo"><i>${I.ok.replace('<svg', '<svg width="22" height="22"')}</i><div><b>Atendimento sem compromisso</b><span>Tire todas as suas dúvidas antes de decidir.</span></div></div></div></div>
      <div data-r>${htmlForm({ titulo: 'Fale com a gente sobre o ' + esc(e.nome), dica: 'Os campos de objetivo e faixa de valor nos ajudam a preparar o atendimento certo.', tipo: 'contato', botao: 'Quero conversar sobre o ' + esc(e.nome), campos: 'completo', faixas: e.modelo === 'cad' ? faixasPara((e.ag && e.ag.min) || e.cad.valor) : undefined })}</div>
    </div></section>`;
  }
  function conhecaTambem(e) {
    const E = emps().filter((x) => x.slug !== e.slug);
    const prox = E.filter((x) => x.cidade === e.cidade).concat(E.filter((x) => x.cidade !== e.cidade)).slice(0, 3);
    return `<section class="det-sec"><div class="wrap"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;margin-bottom:40px"><div><span class="kick">Conheça também</span><h2 class="h2">Outros <em>empreendimentos</em></h2></div><a class="link-seta" href="/empreendimentos">Ver todos ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></div><div class="grade">${prox.map(cardEmp).join('')}</div></div></section>`;
  }

  function ligarSubnav() {
    const links = $$('.subnav [data-sub]'); if (!links.length) return;
    links.forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); const el = document.getElementById(a.dataset.sub); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 128, behavior: 'smooth' }); }));
    const obs = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.dataset.sub === en.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
    links.forEach((a) => { const el = document.getElementById(a.dataset.sub); if (el) obs.observe(el); });
    observadores.push(obs);
  }

  /* complexos (lotes e bairros planejados) */
  /* seções detalhadas dos bairros planejados (estrutura, produtos, masterplan, galeria, localização, cidade, dúvidas) */



  /* onde atuamos: regiões com a contagem de imóveis publicados (página Sobre) */
  /* onde atuamos: regiões com foto da paisagem (Wikimedia Commons, com crédito), sem imóveis, preços ou contagens */
  const WM = (cam, arq) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${cam}/${arq}/1280px-${arq}`;
  const REGIOES = [
    { nome: 'Praia Brava', cid: 'Itajaí', frase: 'Mar aberto, faixa de areia preservada e natureza entre Itajaí e Balneário Camboriú.', foto: WM('6/6d', 'Praia_Brava_Itaja%C3%AD.jpg'), autor: 'Eduardo Marquetti', lic: 'CC BY-SA 4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Praia_Brava_Itaja%C3%AD.jpg', pos: '62% 85%' },
    { nome: 'Balneário Camboriú', cid: 'Balneário Camboriú', frase: 'O skyline mais conhecido do país, com vida urbana à beira-mar e o pôr do sol sobre a orla.', foto: WM('d/da', 'Balne%C3%A1rio_Camburi%C3%BA_SC_Brasil_-_Por_do_Sol_visto_da_Via_Interpraias_-_panoramio.jpg'), autor: 'Josue Marinho', lic: 'CC BY 3.0', fonte: 'https://commons.wikimedia.org/wiki/File:Balne%C3%A1rio_Camburi%C3%BA_SC_Brasil_-_Por_do_Sol_visto_da_Via_Interpraias_-_panoramio.jpg', pos: '55% 50%' },
    { nome: 'Itapema', cid: 'Itapema', frase: 'Orla extensa e mar calmo, com a tranquilidade de uma enseada protegida.', foto: WM('7/7c', 'Praia_de_Itapema_-_Orla.jpg'), autor: 'Rodrigo de Oliveira Santos', lic: 'CC BY-SA 4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Praia_de_Itapema_-_Orla.jpg', pos: '50% 50%' },
    { nome: 'Porto Belo', cid: 'Porto Belo', frase: 'Baía abrigada, barcos ancorados e qualidade de vida entre praias e natureza.', foto: WM('8/8a', 'Porto_Belo_boats_sunset.jpg'), autor: 'Rachmaninoff', lic: 'CC BY-SA 4.0', fonte: 'https://commons.wikimedia.org/wiki/File:Porto_Belo_boats_sunset.jpg', pos: '50% 55%' },
  ];
  function secOndeAtuamos() {
    return `<section class="sec escuro" id="onde-atuamos"><div class="wrap">
      <div data-r><span class="kick">Onde atuamos</span><h2 class="h2">O melhor do <em>litoral catarinense</em></h2><p class="lead" style="margin-top:16px">Da Praia Brava a Porto Belo: as cidades que mais se valorizam no litoral de Santa Catarina.</p></div>
      <div class="regioes-f">${REGIOES.map((r) => `<article class="reg-f" data-r>
        <img src="${r.foto}" alt="${esc(r.nome)}" loading="lazy" referrerpolicy="no-referrer" style="object-position:${r.pos}">
        <div class="reg-tx"><h3>${esc(r.nome)}</h3><p>${esc(r.frase)}</p><a class="reg-link" href="/empreendimentos?cidade=${encodeURIComponent(r.cid)}">Ver empreendimentos ${I.seta.replace('<svg', '<svg width="14" height="14"')}</a></div>
        <a class="reg-cred" href="${r.fonte}" target="_blank" rel="noopener">Foto: ${esc(r.autor)} · ${esc(r.lic)}</a>
      </article>`).join('')}</div>
    </div></section>`;
  }
  function cardBairro(b) {
    const L = doBairro(b);
    return `<a class="bp" href="/bairro/${esc(slugBairro(b))}" data-r>${(b.capa || (L[0] && L[0].capa)) ? `<img class="bg" src="${esc(b.capa || L[0].capa)}" alt="" loading="lazy">` : ''}${b.logo ? `<img class="lg" src="${esc(b.logo)}" alt="${esc(b.nome)}">` : ''}<h3>${esc(b.nome)}</h3><p>${esc(b.resumo || b.frase || '')}</p>${L.length ? `<p class="bp-n">${L.length} ${L.length === 1 ? 'empreendimento' : 'empreendimentos'} com a Rei</p>` : ''}<span class="link-seta" style="color:var(--gold2)">Conhecer ${I.seta.replace('<svg', '<svg width="16" height="16"')}</span></a>`;
  }
  function cardBairroBusca(b) { return fotosLeves(cardBairroBusca_(b)); }
  function cardBairroBusca_(b) {
    const n = doBairro(b).length;
    return `<a class="card-e card-bairro" data-r href="/bairro/${esc(slugBairro(b))}"><div class="ft">${b.capa ? `<img src="${esc(b.capa)}" alt="${esc(b.nome)}" loading="lazy" decoding="async">` : `<span class="ft-vazia">${esc(b.nome)}</span>`}<span class="selo">Bairro planejado</span></div>
      <div class="tx"><span class="loc">${esc(b.cidade || '')}</span><h3>${esc(b.nome)}</h3><p>${esc(b.resumo || b.frase || '')}</p><div class="rod"><span>${n ? n + (n === 1 ? ' empreendimento' : ' empreendimentos') : ''}</span><b>Conhecer ${I.seta.replace('<svg', '<svg width="16" height="16"')}</b></div></div></a>`;
  }
  function secBairros(lista) { return `<div class="bairros n${Math.min(lista.length, 3)}">${lista.map(cardBairro).join('')}</div>`; }
  function secBairrosHome() {
    const T = bairros(); if (!T.length) return '';
    const PD = produtosPub().filter((p) => p.destaque).sort((a, c) => (a.ordem || 99) - (c.ordem || 99)).slice(0, 6);
    const D = T.filter((b) => b.destaque); const V = (D.length ? D : T).slice(0, 4);
    return `<section class="sec cream" style="background:var(--cream)"><div class="wrap">
      <div class="duas-col" style="align-items:end" data-r><div><span class="kick">Bairros planejados</span><h2 class="h2">Bairros que estão <em>mudando o litoral</em></h2></div><div style="text-align:right"><a class="link-seta" href="/bairros-planejados">Ver todos os bairros planejados ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></div></div>
      ${secBairros(V)}
      ${PD.length ? `<div class="prod-home"><span class="kick" data-r>Em destaque nos bairros planejados</span><div class="grade" style="margin-top:22px">${PD.map((p) => cardProduto(bairroDe(p), p, true)).join('')}</div></div>` : ''}
    </div></section>`;
  }
  function pgBairros() {
    const T = bairros();
    return cabecalho('Bairros planejados', 'Complexos planejados com estrutura completa para morar, investir e viver o litoral catarinense.', (T.find((x) => x.capa) || {}).capa || '', 'Bairros planejados') +
      `<section class="sec compacta"><div class="wrap">${T.length ? secBairros(T) : '<div class="vazio"><h3>Em breve</h3><p>Os bairros planejados vão aparecer aqui.</p></div>'}</div></section>`;
  }
  /* página do bairro planejado: genérica para qualquer bairro (meta.js lê também o formato antigo importado) */
  const bairroC = (b) => ReiMeta.bairroCompleto(b);
  const ytThumb = (id) => id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : '';
  const iframeYT = (id, titulo) => `<div class="con-video16"><iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?rel=0" title="${esc(titulo)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  const temasVis = (B) => B.secoesTema.filter((t) => t && t.visivel !== false && (t.titulo || t.texto || (t.itens || []).length || t.capa || (t.galeria || []).length || ytCon(t.video)));
  const fasesVis = (B) => B.fases.filter((f) => f && f.visivel !== false && (f.nome || f.texto || f.foto));
  const faqVis = (B) => B.faq.filter((f) => f && f.visivel !== false && f.pergunta && f.resposta);
  const localDe = (B) => { const L = B.local; if (!L || L.visivel === false) return null; const pts = (L.pontos || []).filter((p) => p && p.nome); if (!(L.geo && L.geo.length === 2) && !pts.length && !L.endereco) return null; return { geo: L.geo && L.geo.length === 2 ? L.geo : null, entorno: pts, texto: L.texto, endereco: L.endereco, mapsLink: L.mapsLink, capa: B.capa, nome: B.nome }; };
  const cidadeDe = (B) => { const C = B.cidadeSec; return C && C.visivel !== false && String(C.texto || '').trim() ? C : null; };
  const fotosG = (arr, nome) => (arr || []).filter((f) => f && f.src).map((f) => ({ src: f.src, legenda: f.legenda || nome }));
  const galeriaBairro = (B) => { const G = fotosG(B.galeria, B.nome); const k = B.galeria.findIndex((f) => f && f.capa); return k > 0 ? [G[k]].concat(G.filter((_, i) => i !== k)) : G; };
  function waBairro(B) { return waLink(`Olá! Quero saber mais sobre o ${B.nome}${B.cidade ? ' (' + B.cidade + ')' : ''}.`); }
  function secTema(t, i, B) {
    const yt = ytCon(t.video); const par = String(t.texto || '').split(/\n+/).map((x) => x.trim()).filter(Boolean); const it = (t.itens || []).filter(Boolean);
    const G = fotosG(t.galeria, t.titulo || B.nome);
    const midia = yt ? `<figure class="con-midia video" data-r>${iframeYT(yt, t.titulo || B.nome)}</figure>` : t.capa ? `<figure class="tema-img" data-r><img src="${esc(t.capa)}" alt="${esc(t.titulo || '')}" loading="lazy" decoding="async"></figure>` : '';
    const tx = `<div class="txt" data-r>${t.menu && t.menu !== t.titulo ? `<span class="kick">${esc(t.menu)}</span>` : ''}${t.titulo ? `<h2 class="h2">${esc(t.titulo)}</h2>` : ''}${par.map((x) => `<p>${esc(x)}</p>`).join('')}${it.length ? `<ul class="lista-dif tema-lista ${!midia && it.length > 4 ? 'duas' : ''}">${it.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
    return `<section class="det-sec ${i % 2 ? 'alt' : ''} tema" id="tema-${esc(t.id || i)}"><div class="wrap">
      <div class="${midia ? 'tema-grid' + (i % 2 ? ' inv' : '') : 'tema-so'}">${tx}${midia}</div>
      ${G.length ? `<div class="tema-gal" data-r>${G.map((f, k) => `<button type="button" class="tema-ft" data-tg="${esc(t.id || i)}" data-k="${k}" aria-label="Ampliar ${esc(f.legenda)}"><img src="${esc(f.src)}" alt="${esc(f.legenda)}" loading="lazy" decoding="async">${f.legenda ? `<span>${esc(f.legenda)}</span>` : ''}</button>`).join('')}</div>` : ''}
    </div></section>`;
  }
  function secFases(F, B) {
    if (!F.length) return '';
    return `<section class="det-sec" id="fases"><div class="wrap"><span class="kick">Etapas</span><h2 class="h2">Fases do <em>${esc(B.nome)}</em></h2>
      <div class="fases n${Math.min(F.length, 3)}">${F.map((f, i) => { const N = (f.numeros || []).filter((n) => n && n.valor && n.legenda); return `<article class="fase" data-r>${f.foto ? `<img src="${esc(f.foto)}" alt="${esc(f.nome || '')}" loading="lazy" decoding="async">` : ''}<div class="in"><span class="fase-n">${String(i + 1).padStart(2, '0')}</span>${f.nome ? `<h3>${esc(f.nome)}</h3>` : ''}${String(f.texto || '').split(/\n+/).filter((x) => x.trim()).map((x) => `<p>${esc(x.trim())}</p>`).join('')}${N.length ? `<dl class="fase-nums">${N.map((n) => `<div><dt>${esc(n.valor)}</dt><dd>${esc(n.legenda)}</dd></div>`).join('')}</dl>` : ''}</div></article>`; }).join('')}</div></div></section>`;
  }
  function secFaq(Q, titulo) {
    if (!Q.length) return '';
    return `<section class="det-sec" id="duvidas"><div class="wrap" style="max-width:900px"><span class="kick">Dúvidas</span><h2 class="h2">Perguntas <em>frequentes</em></h2><div class="faq" style="margin-top:30px">${Q.map((f) => `<details><summary>${esc(f.pergunta)}</summary>${String(f.resposta).split(/\n+/).filter((x) => x.trim()).map((x) => `<p>${esc(x.trim())}</p>`).join('')}</details>`).join('')}</div></div>
      <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: Q.map((f) => ({ '@type': 'Question', name: f.pergunta, acceptedAnswer: { '@type': 'Answer', text: f.resposta } })) }).replace(/</g, '\\u003c')}</script></section>`;
  }
  function secCidade(C) {
    if (!C) return '';
    return `<section class="det-sec alt" id="cidade"><div class="wrap sobre"><div class="txt" data-r><span class="kick">A cidade</span>${C.titulo ? `<h2 class="h2">${esc(C.titulo)}</h2>` : ''}${String(C.texto).split(/\n+/).filter((x) => x.trim()).map((x) => `<p>${esc(x.trim())}</p>`).join('')}</div></div></section>`;
  }
  function secProdutosDoBairro(B, PR) {
    const imp = B.produtosImportados; const C = imp ? imp.cards : [];
    if (!PR.length && !C.length) return '';
    return `<section class="det-sec" id="produtos"><div class="wrap"><span class="kick">${esc((imp && imp.kicker) || 'Produtos')}</span><h2 class="h2">${imp && imp.titulo ? esc(imp.titulo) : `No <em>${esc(B.nome)}</em>`}</h2><div class="grade" style="margin-top:40px">${PR.map((x) => cardProduto(B, x)).join('')}${C.map((c) => {
      const alvo = achar(c.link);
      const inner = `<div class="ft"><img src="${esc(c.img)}" alt="" loading="lazy">${c.kicker ? `<span class="selo">${esc(c.kicker)}</span>` : ''}</div><div class="tx"><h3>${esc(c.titulo)}</h3><p>${esc(c.texto || '')}</p>${(c.itens || []).length ? `<ul class="lista-dif" style="columns:1;margin-top:12px">${c.itens.map((x) => `<li style="font-size:14px;padding:9px 0 9px 26px">${esc(x)}</li>`).join('')}</ul>` : ''}<div class="rod"><span></span><b>${alvo ? 'Conhecer' : 'Receber o material'} ${I.seta.replace('<svg', '<svg width="16" height="16"')}</b></div></div>`;
      return alvo ? `<a class="card-e" data-r href="${rotaDe(alvo)}">${inner}</a>` : `<button class="card-e" data-r style="text-align:left" data-matcx="${esc(c.titulo)}">${inner}</button>`;
    }).join('')}</div></div></section>`;
  }
  function pgBairro(b) {
    const B = bairroC(b); const L = doBairro(b);
    const txt = String(B.texto || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
    const nums = B.numeros;
    const yt = ytCon(B.midiaVideo), img = !yt && B.midiaImg ? B.midiaImg : '';
    const leg = String(B.midiaLegenda || '').trim();
    const ct = B.conteudo || {}; const fichaSobre = (ct.dadosSobre || []).filter(([k, v]) => k && v);
    const G = galeriaBairro(B);
    const bg = B.capa || ytThumb(yt) || (G[0] && G[0].src) || (L[0] && L[0].capa) || '';
    const T = temasVis(B), F = fasesVis(B), Q = faqVis(B), LOC = localDe(B), CID = cidadeDe(B), PR = produtosDoBairro(b);
    const lado = yt ? `<figure class="con-midia video" data-r id="video-bairro">${iframeYT(yt, leg || 'Vídeo ' + B.nome)}${leg ? `<figcaption>${esc(leg)}</figcaption>` : ''}</figure>`
      : img ? `<figure class="con-midia imagem" data-r><div class="con-img"><img src="${esc(img)}" alt="${esc(leg || B.nome)}" loading="lazy"></div>${leg ? `<figcaption>${esc(leg)}</figcaption>` : ''}</figure>` : '';
    const temSobre = txt.length || lado || fichaSobre.length;
    const prod = secProdutosDoBairro(B, PR);
    const ancoras = [temSobre && ['sobre-con', 'Sobre']].concat(T.map((t, i) => [`tema-${t.id || i}`, t.menu || t.titulo || 'Seção']), [F.length && ['fases', 'Fases'], G.length && ['galeria', 'Galeria'], prod && ['produtos', 'Produtos'], L.length && ['imoveis-con', 'Empreendimentos'], LOC && ['localizacao', 'Localização'], CID && ['cidade', 'A cidade'], Q.length && ['duvidas', 'Dúvidas']]).filter(Boolean);
    const primeiro = ancoras[0] ? ancoras[0][0] : '';
    return `<section class="cab-pg con-hero ${!B.capa && yt ? 'hero-video' : ''}">${bg ? `<img src="${esc(bg)}" alt="" fetchpriority="high">` : ''}<div class="wrap">
        <nav class="migalha claro"><a href="/">Início</a> / <a href="/bairros-planejados">Bairros planejados</a> / <span>${esc(B.nome)}</span></nav>
        ${B.logo ? `<span class="con-lg grande bp-lg"><img src="${esc(B.logo)}" alt="${esc(B.nome)}"></span>` : '<span class="kick claro">Bairro planejado</span>'}
        <h1>${esc(B.nome)}</h1>${B.frase ? `<p>${esc(B.frase)}</p>` : ''}
        <div class="con-hero-bt">${!B.capa && yt ? `<a class="btn btn-ouro" href="#video-bairro" data-ir-con="sobre-con">${I.play || ''} Assistir ao vídeo</a>` : primeiro ? `<a class="btn btn-ouro" href="#${primeiro}" data-ir-con="${primeiro}">Conhecer o bairro</a>` : ''}${L.length ? `<a class="btn btn-borda claro" href="#imoveis-con" data-ir-con="imoveis-con">Ver empreendimentos</a>` : ''}<a class="btn btn-borda claro wa-bairro" href="${waBairro(B)}" target="_blank" rel="noopener">${I.wa} WhatsApp</a></div></div></section>
      ${ancoras.length > 1 ? `<nav class="subnav cad-barra bairro-barra"><div class="wrap"><div class="cad-barra-sec">${ancoras.map(([id, t], i) => `<a href="#${id}" data-sub="${id}" class="${i ? '' : 'on'}">${esc(t)}</a>`).join('')}</div><div class="cad-barra-com"><a class="btn btn-wa wa-bairro" href="${waBairro(B)}" target="_blank" rel="noopener">${I.wa} WhatsApp</a></div></div></nav>` : ''}
      ${temSobre ? `<section class="det-sec" id="sobre-con"><div class="wrap ${lado ? 'con-sobre' : 'con-sobre so-txt'}"><div class="txt" data-r><span class="kick">${esc(ct.kickerSobre || 'Sobre o bairro planejado')}</span><h2 class="h2">Conheça o <em>${esc(B.nome)}</em></h2>${B.cidade ? `<p class="con-meta">${esc(B.cidade)}</p>` : ''}${txt.map((t) => `<p>${esc(t)}</p>`).join('')}
        ${fichaSobre.length ? `<dl class="bp-ficha">${fichaSobre.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}</div>
        ${lado}</div></section>` : ''}
      ${nums.length ? `<section class="con-nums-s" id="numeros"><div class="wrap"><div class="con-nums n${nums.length}">${nums.map((n) => `<div><b>${esc(n.valor)}</b><span>${esc(n.legenda)}</span></div>`).join('')}</div></div></section>` : ''}
      ${T.map((t, i) => secTema(t, i, B)).join('')}
      ${secFases(F, B)}
      ${G.length ? secGaleria(G, 'galeria', 'Conheça em <em>imagens</em>') : ''}
      ${prod}
      ${L.length ? `<section class="det-sec alt" id="imoveis-con"><div class="wrap"><span class="kick">Empreendimentos com a Rei dos Imóveis</span><h2 class="h2">Empreendimentos no <em>${esc(B.nome)}</em></h2>
        <p class="con-conta">${L.length} ${L.length === 1 ? 'empreendimento disponível' : 'empreendimentos disponíveis'} com a Rei dos Imóveis</p><div class="grade" style="margin-top:34px">${L.map(cardEmp).join('')}</div></div></section>` : ''}
      ${LOC ? secMapa(LOC, 'Onde fica', LOC.texto, LOC.endereco) : ''}
      ${secCidade(CID)}
      ${secFaq(Q)}
      <section class="det-sec escuro" id="contato"><div class="wrap contato-final">
        <div data-r><span class="kick">Fale com a Rei dos Imóveis</span><h2 class="h2">Quer conhecer o <em>${esc(B.nome)}</em>?</h2>
        <p class="lead" style="margin-top:16px">Tabela atualizada, unidades disponíveis, lançamentos e condições de pagamento. Deixe seus dados e a gente prepara a conversa certa antes de falar com você.</p>
        <p style="margin-top:22px"><a class="link-seta claro wa-bairro" href="${waBairro(B)}" target="_blank" rel="noopener">Falar no WhatsApp ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></p></div>
        <div data-r>${htmlForm({ titulo: 'Fale com a gente sobre o ' + esc(B.nome), dica: 'Os campos de objetivo e faixa de valor nos ajudam a preparar o atendimento certo.', tipo: 'contato', botao: 'Quero conversar', campos: 'completo' })}</div>
      </div></section>`;
  }
  function ligarBairro(b) {
    const root = APP; const B = bairroC(b);
    ligarForms(root, { empreendimento: 'Bairro planejado ' + B.nome, bairro: B.nome, bairroId: String(B.id) });
    ligarFavs(root);
    $$('[data-matcx]', root).forEach((x) => x.addEventListener('click', () => abrirModal({ titulo: 'Receber o material: ' + esc(x.dataset.matcx), dica: B.nome + '. Deixe seus dados e enviamos o material e a tabela.', tipo: 'book', botao: 'Receber o material', extra: { empreendimento: 'Bairro planejado ' + B.nome, bairro: B.nome, bairroId: String(B.id) } })));
    ligarGaleria(galeriaBairro(B), root);
    temasVis(B).forEach((t, i) => { const G = fotosG(t.galeria, t.titulo || B.nome); $$(`[data-tg="${t.id || i}"]`, root).forEach((x) => x.addEventListener('click', () => lightbox(G, +x.dataset.k))); });
    const LOC = localDe(B); if (LOC) ligarMapa(LOC);
    ligarBarraCad();
    $$('[data-ir-con]', root).forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); irPara(a.dataset.irCon); }));
  }
  /* ---------- produtos de bairro planejado (cadastro próprio no painel): cartão, destaque na home, página /bairro/<bairro>/<produto> ---------- */
  const produtosPub = () => (Rei.db.produtos || []).filter((p) => p && p.nome && p.slug && p.publicado !== false && bairros().some((b) => String(b.id) === String(p.bairro)));
  const bairroDe = (p) => bairros().find((b) => String(b.id) === String(p.bairro)) || null;
  const produtosDoBairro = (b) => produtosPub().filter((p) => String(p.bairro) === String(b.id)).sort((a, c) => (a.ordem || 99) - (c.ordem || 99) || String(a.nome).localeCompare(c.nome));
  const rotaProduto = (b, p) => '/bairro/' + slugBairro(b) + '/' + p.slug;
  const paragrafos = (t) => String(t || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
  const catProduto = (p) => catDe({ tipo: [p.rotulo, p.nome].join(' ') });
  const IMG_PADRAO = '';
  function cardProduto(b, p, comBairro) { return fotosLeves(cardProduto_(b, p, comBairro)); }
  function cardProduto_(b, p, comBairro) {
    if (!b) return '';
    const capa = p.capa || (p.galeria || []).map((f) => f && f.src).find(Boolean) || b.capa || '';
    const txt = paragrafos(p.descricao)[0] || '';
    const itens = (p.itens || []).slice(0, 4);
    return `<a class="card-e card-prod" data-r href="${rotaProduto(b, p)}" data-prod="${esc(p.id)}"><div class="ft">${capa ? `<img src="${esc(capa)}" alt="${esc(p.nome)}" loading="lazy" decoding="async">` : `<span class="ft-vazia">${esc(p.nome)}</span>`}${p.rotulo ? `<span class="selo">${esc(p.rotulo)}</span>` : ''}</div>
      <div class="tx">${comBairro ? `<span class="loc">${esc(b.nome)}${b.cidade ? ' · ' + esc(b.cidade) : ''}</span>` : ''}<h3>${esc(p.nome)}</h3>${txt ? `<p>${esc(txt.length > 160 ? txt.slice(0, 157).replace(/\s+\S*$/, '') + '…' : txt)}</p>` : ''}${itens.length ? `<ul class="lista-dif" style="columns:1;margin-top:12px">${itens.map((x) => `<li style="font-size:14px;padding:9px 0 9px 26px">${esc(x)}</li>`).join('')}</ul>` : ''}
      <div class="rod"><span>${comBairro ? 'Bairro planejado' : ''}</span><b>Conhecer ${I.seta.replace('<svg', '<svg width="16" height="16"')}</b></div></div></a>`;
  }
  /* produtos fora da seção importada (bairros novos ou sem conteúdo importado) */
  function secProdutosBairro(b, P) {
    if (!P.length) return '';
    return `<section class="det-sec" id="produtos"><div class="wrap"><span class="kick">Produtos</span><h2 class="h2">No <em>${esc(b.nome)}</em></h2><div class="grade" style="margin-top:40px">${P.map((p) => cardProduto(b, p)).join('')}</div></div></section>`;
  }
  function acharProduto(b, slug) { return produtosDoBairro(b).find((p) => p.slug === slug) || null; }
  function fotosProduto(p) { return (p.galeria || []).filter((f) => f && f.src).map((f) => ({ src: f.src, legenda: f.legenda || p.nome })); }
  function localProduto(b, p) {
    const L = p.local || {};
    if (L.usarBairro === false) return L.geo && L.geo.length === 2 ? { geo: L.geo, entorno: [], texto: L.texto, endereco: L.endereco, capa: p.capa } : (L.endereco ? { semMapa: true, endereco: L.endereco, texto: L.texto } : null);
    return localDe(bairroC(b));
  }
  /* estrutura do bairro em cartões (página do produto): as seções temáticas do bairro com seus itens */
  function secEstruturaResumo(B) {
    const T = temasVis(B).filter((t) => (t.itens || []).length); if (!T.length) return '';
    return `<section class="det-sec alt" id="pilares"><div class="wrap"><span class="kick">Estrutura</span><h2 class="h2">O que o <em>${esc(B.nome)}</em> oferece</h2><div class="grupos">${T.map((t) => `<div class="grupo" data-r>${t.capa ? `<img src="${esc(t.capa)}" alt="" loading="lazy">` : ''}<div class="in"><h3>${esc(t.titulo || t.menu)}</h3><ul>${t.itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`).join('')}</div></div></section>`;
  }
  function waProduto(b, p) { return waLink(`Olá! Tenho interesse em ${p.nome}, no ${b.nome}${b.cidade ? ' (' + b.cidade + ')' : ''}. Pode me enviar o material?`); }
  function pgBairroProduto(b, p) {
    const ct = b.conteudo || {}; const e = Object.assign({}, ct, { nome: b.nome, slug: slugBairro(b), hub: true, bairro: b, produtos: [] });
    const desc = paragrafos(p.descricao); const itens = (p.itens || []).filter(Boolean);
    const nums = (p.numeros || []).filter((n) => n && n.valor && n.legenda).slice(0, 4);
    const yt = ytCon(p.video); const fotos = fotosProduto(p);
    const capa = p.capa || (fotos[0] && fotos[0].src) || b.capa || IMG_PADRAO;
    const sub = nums[0] ? nums[0].valor + ' ' + nums[0].legenda : itens[0] || b.frase || '';
    const numsHtml = (cls) => `<div class="${cls} n${nums.length}">${nums.map((n) => `<div><b>${esc(n.valor)}</b><span>${esc(n.legenda)}</span></div>`).join('')}</div>`;
    const lado = yt ? `<figure class="con-midia video" data-r><div class="con-video16"><iframe src="https://www.youtube-nocookie.com/embed/${esc(yt)}?rel=0" title="${esc('Vídeo · ' + p.nome)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div></figure>`
      : nums.length ? `<aside class="con-painel" data-r><span class="kick claro">${esc(p.nome)}</span>${numsHtml('con-painel-n')}</aside>` : '';
    const bTxt = paragrafos(b.texto); const bNums = (b.numeros || []).filter((n) => n && n.valor && n.legenda && !/empreendimento/i.test(n.legenda)).slice(0, 3);
    const BC = bairroC(b);
    const loc = localProduto(b, p);
    const mapa = !loc ? '' : loc.semMapa ? `<section class="det-sec" id="localizacao"><div class="wrap"><span class="kick">Localização</span><h2 class="h2">Onde fica</h2><p class="lead" style="margin-top:14px">${esc(loc.endereco)}</p>${loc.texto ? `<p style="margin-top:10px;color:var(--muted)">${esc(loc.texto)}</p>` : ''}<a class="link-seta" style="margin-top:14px" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc.endereco + ' ' + (b.cidade || ''))}">Abrir no Google Maps ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></div></section>`
      : secMapa({ geo: loc.geo, entorno: loc.entorno, nome: p.nome }, 'Onde fica', loc.texto, loc.endereco);
    const V = (p.imoveis || []).map((id) => emps().find((x) => x.modelo === 'cad' && String(x.cad.id) === String(id))).filter(Boolean);
    return `<section class="cab-pg con-hero">${capa ? `<img src="${esc(capa)}" alt="" fetchpriority="high">` : ''}<div class="wrap">
        <nav class="migalha claro"><a href="/">Início</a> / <a href="/bairros-planejados">Bairros planejados</a> / <a href="/bairro/${esc(e.slug)}">${esc(b.nome)}</a> / <span>${esc(p.nome)}</span></nav>
        <span class="kick claro">${p.rotulo ? esc(p.rotulo) + ' · ' : ''}${esc(b.nome)}</span>
        <h1>${esc(p.nome)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}
        <div class="con-hero-bt"><a class="btn btn-ouro" href="#sobre-con" data-ir-con="sobre-con">Conhecer</a><a class="btn btn-borda claro wa-prod" href="${waProduto(b, p)}" target="_blank" rel="noopener">${I.wa || ''} WhatsApp</a></div></div></section>
      <section class="det-sec" id="sobre-con"><div class="wrap ${lado ? 'con-sobre' : 'con-sobre so-txt'}"><div class="txt" data-r><span class="kick">${esc(p.rotulo || 'O produto')}</span><h2 class="h2">${esc(p.nome)} no <em>${esc(b.nome)}</em></h2>${b.cidade ? `<p class="con-meta">${esc(b.cidade)}</p>` : ''}
        ${desc.map((t) => `<p>${esc(t)}</p>`).join('')}${!desc.length && !itens.length ? `<p>Peça o material completo de ${esc(p.nome.toLowerCase())} no ${esc(b.nome)} e receba as informações atualizadas.</p>` : ''}
        ${itens.length ? `<ul class="lista-dif" style="columns:1;margin-top:18px">${itens.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>${lado}</div></section>
      ${yt && nums.length ? `<section class="con-nums-s"><div class="wrap">${numsHtml('con-nums')}</div></section>` : ''}
      ${fotos.length ? secGaleria(fotos, 'galeria', 'Conheça em <em>imagens</em>') : ''}
      <section class="det-sec alt" id="o-bairro"><div class="wrap ${bNums.length ? 'con-sobre' : 'con-sobre so-txt'}"><div class="txt" data-r><span class="kick">O bairro planejado</span><h2 class="h2">Conheça o <em>${esc(b.nome)}</em></h2>${bTxt.length ? bTxt.map((t) => `<p>${esc(t)}</p>`).join('') : b.resumo ? `<p>${esc(b.resumo)}</p>` : ''}
        <p style="margin-top:20px"><a class="link-seta" href="/bairro/${esc(e.slug)}">Ver o ${esc(b.nome)} completo ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></p></div>
        ${bNums.length ? `<aside class="con-painel" data-r><span class="kick claro">${esc(b.nome)} em números</span><div class="con-painel-n n${bNums.length}">${bNums.map((n) => `<div><b>${esc(n.valor)}</b><span>${esc(n.legenda)}</span></div>`).join('')}</div></aside>` : ''}</div></section>
      ${secEstruturaResumo(BC)}
      ${mapa}
      ${V.length ? `<section class="det-sec alt" id="imoveis-con"><div class="wrap"><span class="kick">Empreendimentos</span><h2 class="h2">Empreendimentos <em>relacionados</em></h2><div class="grade" style="margin-top:34px">${V.map(cardEmp).join('')}</div></div></section>` : ''}
      ${secCidade(cidadeDe(BC))}
      <section class="det-sec escuro" id="material"><div class="wrap contato-final">
        <div data-r><span class="kick">Material completo</span><h2 class="h2">Receba o material de <em>${esc(p.nome.toLowerCase())}</em></h2>
        <p class="lead" style="margin-top:16px">Informações, condições e disponibilidade de ${esc(p.nome.toLowerCase())} no ${esc(b.nome)}. Deixe seus dados e enviamos o material.</p>
        <p style="margin-top:22px;display:flex;gap:18px;flex-wrap:wrap"><a class="link-seta wa-prod" href="${waProduto(b, p)}" target="_blank" rel="noopener">Falar no WhatsApp ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a><a class="link-seta" href="/bairro/${esc(e.slug)}">Ver o ${esc(b.nome)} ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></p></div>
        <div data-r>${htmlForm({ titulo: 'Receber o material: ' + esc(p.nome), dica: esc(b.nome) + '. Deixe seus dados e enviamos o material e a tabela.', tipo: 'book', botao: 'Receber o material', campos: 'completo' })}</div>
      </div></section>`;
  }
  function ligarBairroProduto(b, p) {
    const root = APP;
    ligarForms(root, { empreendimento: 'Bairro planejado ' + b.nome + ' · ' + p.nome, bairro: b.nome, bairroId: String(b.id), produto: p.nome, produtoId: String(p.id) });
    ligarFavs(root); ligarGaleria(fotosProduto(p), root);
    const loc = localProduto(b, p); if (loc && !loc.semMapa) ligarMapa(Object.assign({}, loc, { nome: p.nome }));
    $$('[data-ir-con]', root).forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); const el = document.getElementById(a.dataset.irCon); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - (($('.topo') || {}).offsetHeight || 70) + 1, behavior: 'smooth' }); }));
  }
  function pgQuem() {
    const princ = [['Clareza', 'Informações transparentes e acessíveis para que cada decisão seja tomada com consciência.'], ['Estratégia', 'Oportunidades analisadas de acordo com os objetivos, as necessidades e o momento de cada comprador.'], ['Proximidade', 'Relações construídas com atenção, disponibilidade e respeito às particularidades de cada cliente.'], ['Conhecimento', 'Estudo contínuo do mercado, das regiões e dos empreendimentos para oferecer orientação consistente.'], ['Responsabilidade', 'A confiança do cliente está acima de qualquer negociação. Cada recomendação deve refletir esse compromisso.']];
    return cabecalho('Sobre nós', 'Mais contexto para decisões mais seguras.', 'img/midia_mw6xu2hh-524798b2017bd5d8.webp', 'Quem somos') +
    `<section class="sec"><div class="wrap sobre-intro" data-r><span class="kick">Quem somos</span><h2 class="h2">Rei dos Imóveis: <em>o litoral</em> que a gente conhece de perto</h2>
        <p class="lead" style="margin-top:18px">Somos especialistas em imóveis de alto padrão no litoral catarinense. Acompanhamos de perto os lançamentos da Praia Brava, de Balneário Camboriú, Itapema e Porto Belo para apresentar a você as melhores oportunidades para investir no litoral.</p>
        <div class="pilares"><div class="pil"><b>Valorização</b><span>Empreendimentos nas regiões que mais crescem.</span></div><div class="pil"><b>Segurança</b><span>Incorporadoras sólidas e documentação conferida.</span></div><div class="pil"><b>Rentabilidade</b><span>Imóveis pensados também como investimento.</span></div><div class="pil"><b>Oportunidades</b><span>Pré-lançamentos e condições especiais.</span></div></div></div></section>` +
    `<section class="sec"><div class="wrap sobre-txt">
      <div class="lado" data-r>${retrato()}
        <span class="kick" style="margin-top:34px">Onde atuamos</span>
        <div class="cidades-at">${['Praia Brava', 'Balneário Camboriú', 'Itajaí', 'Navegantes', 'Itapema', 'Porto Belo'].map((c) => `<span>${c}</span>`).join('')}</div></div>
      <div class="col" data-r>
        <p>Fundada por Ciro Garcia, a Rei dos Imóveis nasceu com uma maneira diferente de pensar e conduzir negócios imobiliários.</p>
        <p>Somos uma operação comercial coordenada, formada por corretores associados, que combina conhecimento de mercado, orientação estratégica e intermediação imobiliária. Não somos uma imobiliária convencional. Nossa atuação vai além da apresentação de empreendimentos: buscamos compreender o que cada comprador procura para conectar seus objetivos às oportunidades certas.</p>
        <p>Com mais de duas décadas de experiência no setor imobiliário, Ciro Garcia reúne conhecimentos em corretagem, construção civil, gestão comercial e desenvolvimento de equipes. Essa trajetória contribui para uma visão ampla do mercado, das regiões e dos diferentes aspectos que envolvem uma decisão imobiliária.</p>
        <p>Atuamos no segmento de alto padrão no litoral norte de Santa Catarina, Praia Brava, Balneário Camboriú, Itajaí, Navegantes, Itapema e Porto Belo, regiões que concentram alguns dos mercados imobiliários mais valorizados do país.</p>
        <p>Acreditamos que conhecer o mercado é fundamental, mas compreender quem está comprando é o que direciona uma boa escolha. Por isso, nosso trabalho começa antes da apresentação de qualquer imóvel: entendemos necessidades, preferências, expectativas e objetivos para selecionar alternativas coerentes com cada decisão.</p>
        <p>A partir daí, nossa estrutura comercial conduz a intermediação, conectando compradores, empreendimentos e profissionais para transformar escolhas bem orientadas em negócios.</p>
      </div></div>
      <div class="wrap"><blockquote class="citacao" data-r><q>O imóvel é o último passo. Tudo que importa acontece antes.</q><cite>— Ciro Garcia, fundador da Rei dos Imóveis</cite></blockquote></div></section>
    <section class="sec escuro"><div class="wrap jeito">
      <div data-r><span class="kick">Nosso jeito de atender</span><h2 class="h2">O ponto de partida é entender <em>o que você quer construir.</em></h2>
        <a class="btn btn-ouro" style="margin-top:34px" href="${waLink('Olá! Vim pela página Sobre nós da Rei dos Imóveis e gostaria de falar com a assessoria.')}" target="_blank" rel="noopener">Fale com nossa assessoria ${I.seta}</a></div>
      <div data-r>
        <p>Cada compra tem uma razão. Pode ser uma decisão patrimonial, um investimento, uma mudança de vida ou a busca por um lugar para aproveitar bons momentos.</p>
        <p>Antes de apresentar empreendimentos, procuramos compreender o que realmente importa para você. Com esse contexto, analisamos as alternativas disponíveis e direcionamos a busca para oportunidades que façam sentido para seus objetivos.</p>
        <p>Nosso papel é oferecer conhecimento, perspectiva e orientação durante a escolha, além de conduzir a intermediação comercial com proximidade, clareza e responsabilidade.</p>
        <p class="fecho">Porque uma boa decisão não depende de quantos imóveis você conhece, mas de encontrar aqueles que realmente fazem sentido.</p>
      </div></div></section>
    <section class="sec"><div class="wrap">
      <div data-r><span class="kick">Direção e princípios</span><h2 class="h2">O que orienta <em>cada recomendação.</em></h2></div>
      <div class="mv">
        <div data-r><h3>Missão</h3><p>Compreender objetivos, conectar pessoas a oportunidades imobiliárias e conduzir negócios por meio de conhecimento de mercado, orientação estratégica e intermediação responsável.</p></div>
        <div data-r><h3>Visão</h3><p>Ser referência em inteligência imobiliária, atendimento consultivo e desenvolvimento de negócios no litoral catarinense.</p></div>
      </div>
      <span class="kick" style="margin-top:80px" data-r>Nossos princípios</span>
      <ol class="princ">${princ.map(([t, d], i) => `<li data-r><i>0${i + 1}</i><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
    </div></section>` + secOndeAtuamos() + secEquipe() + secContatoSobre() + blocoAtendimento();
  }
  function pgMateriais() {
    const M = Rei.db.materiais.filter((m) => m.ativo !== false);
    return cabecalho('Materiais gratuitos', 'Estudos e projetos que ajudam a entender para onde o litoral catarinense está crescendo.', 'img/midia_mv91lfpj-0b4e79c565fe3e46.webp', 'Conhecimento antes do investimento') +
      `<section class="sec compacta"><div class="wrap"><div class="duas-col">${M.map(cardMat).join('') || '<div class="vazio"><h3>Novos materiais em breve</h3></div>'}</div></div></section>` + blocoAtendimento();
  }
  function pgMaterial(m) {
    return cabecalho(esc(m.titulo), esc(m.resumo), m.capa, 'Material gratuito') +
      `<section class="sec compacta"><div class="wrap atend" style="align-items:center"><div data-r><div class="card-m" style="grid-template-columns:1fr;max-width:340px;padding:14px"><div class="cp" style="aspect-ratio:3/4"><img src="${esc(m.capa)}" alt=""><i></i><b style="font-size:24px">${esc(m.titulo)}</b></div></div></div>
      <div data-r>${htmlForm({ titulo: 'Acesse o material', dica: 'Preencha seus dados para liberar o acesso. É gratuito.', tipo: 'material', botao: 'Liberar o material', campos: 'curto' })}</div></div></section>`;
  }
  function pgBlog() {
    const P = Rei.db.posts;
    const cats = [...new Set(P.map((p) => p.categoria))];
    return cabecalho('Blog', 'Mercado, investimento e as cidades do litoral catarinense: o que você precisa saber antes de decidir.', 'img/midia_mw6xu0xl-1b55785fef08dd23.webp', 'Conteúdos') +
      `<section class="sec compacta"><div class="wrap"><div class="filtros"><button class="chip on" data-cat="">Todos</button>${cats.map((c) => `<button class="chip" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div><div class="contagem">${P.length} artigo${P.length === 1 ? '' : 's'}</div><div class="grade" id="gBlog">${P.map(cardPost).join('')}</div></div></section>
      <section class="sec escuro compacta"><div class="wrap atend" style="align-items:center"><div data-r><span class="kick">Newsletter</span><h2 class="h2">Receba os novos artigos e os <em>pré-lançamentos</em></h2><p class="lead" style="margin-top:14px">Conteúdo sobre o litoral catarinense no seu e-mail, antes de todo mundo. Você pode cancelar quando quiser.</p></div>
      <div data-r><form class="form js-form" data-tipo="newsletter" data-ok="Inscrição confirmada. Você vai receber as novidades no seu e-mail." novalidate><div class="erro-f" hidden></div><div class="cp-f"><label>Nome</label><input name="nome" required></div><div class="cp-f"><label>E-mail</label><input name="email" type="email" required></div><button class="btn btn-escuro" type="submit">Assinar a newsletter</button></form></div></div></section>`;
  }
  function ligarBlog() {
    $$('[data-cat]').forEach((b) => b.addEventListener('click', () => { $$('[data-cat]').forEach((x) => x.classList.toggle('on', x === b)); const P = Rei.db.posts.filter((p) => !b.dataset.cat || p.categoria === b.dataset.cat); $('#gBlog').innerHTML = P.map(cardPost).join(''); revelar(); }));
    ligarForms(APP);
  }
  function pgPost(p) {
    const corpo = (p.corpo || []).map((b) => (b.startsWith('## ') ? `<h2>${esc(b.slice(3))}</h2>` : `<p>${esc(b)}</p>`)).join('');
    const outros = Rei.db.posts.filter((x) => x.id !== p.id).slice(0, 3); const au = autorDe(p);
    return `<section class="cab-pg" style="padding-bottom:120px"><img src="${esc(p.capa)}" alt=""><div class="wrap" style="max-width:860px"><span class="kick claro">${esc(p.categoria)} · ${dataBR(p.data)}</span><h1 style="font-size:clamp(40px,5vw,64px)">${esc(p.titulo)}</h1><p>${esc(p.resumo)}</p><div class="por">${fotoAv(au, 'mini')}<span>Por <b>${esc(au.nome)}</b></span></div></div></section>
      <section class="sec compacta"><div class="wrap"><article class="artigo"><div class="capa"><img src="${esc(p.capa)}" alt=""></div>${corpo}
      <aside class="autor-box"><div class="ft">${fotoAv(au, 'rosto')}</div><div><small>Escrito por</small><b>${esc(au.nome)}</b>${au.cargo ? `<span>${esc(au.cargo)}</span>` : ''}${au.slug ? `<a class="link-seta" href="/corretor/${esc(au.slug)}">Conhecer ${esc(au.nome.split(' ')[0])} ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a>` : ''}</div></aside>
      <div style="margin-top:40px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-escuro" href="/atendimento">Falar com a Rei dos Imóveis</a><button class="btn btn-borda" id="copPost">${I.link} Copiar link</button></div></article></div></section>
      ${outros.length ? `<section class="sec" style="padding-top:0"><div class="wrap"><span class="kick">Continue lendo</span><div class="grade" style="margin-top:30px">${outros.map(cardPost).join('')}</div></div></section>` : ''}`;
  }
  /* ---------- construtoras ---------- */
  function cardCon(c) {
    const L = daConstrutora(c); const bg = c.capa || (L[0] && L[0].capa) || 'img/midia_mw6xu99x-055e81dc089d503f.webp';
    return `<a class="bp con" href="/construtora/${esc(slugCon(c))}" data-r><img class="bg" src="${esc(bg)}" alt="" loading="lazy">${c.logo ? `<span class="con-lg"><img src="${esc(c.logo)}" alt="${esc(c.nome)}"></span>` : ''}<h3>${esc(c.nome)}</h3><p>${L.length ? `${L.length} ${L.length === 1 ? 'imóvel' : 'imóveis'} com a Rei dos Imóveis` : 'Em breve novos lançamentos'}${c.cidade ? ' · ' + esc(c.cidade) : ''}</p><span class="link-seta" style="color:var(--gold2)">Conhecer ${I.seta.replace('<svg', '<svg width="16" height="16"')}</span></a>`;
  }
  function secConstrutorasHome() {
    const T = construtoras(); if (!T.length) return '';
    const D = T.filter((c) => c.destaque); const V = (D.length ? D : T).slice(0, 4);
    return `<section class="sec"><div class="wrap">
      <div class="duas-col" style="align-items:end" data-r><div><span class="kick">Construtoras parceiras</span><h2 class="h2">Quem <em>constrói</em> os imóveis que oferecemos</h2></div><div style="text-align:right"><a class="link-seta" href="/construtoras">Ver todas as construtoras ${I.seta.replace('<svg', '<svg width="16" height="16"')}</a></div></div>
      <div class="bairros con-g n${V.length}">${V.map(cardCon).join('')}</div>
    </div></section>`;
  }
  function pgConstrutoras() {
    const T = construtoras();
    return cabecalho('Construtoras parceiras', 'As construtoras e incorporadoras dos imóveis que a Rei dos Imóveis oferece no litoral catarinense.', 'img/midia_mw6xtaj7-a8b2313eb6907175.webp', 'Construtoras') +
      `<section class="sec compacta"><div class="wrap">${T.length ? `<div class="bairros con-g n${Math.min(T.length, 3)}">${T.map(cardCon).join('')}</div>` : '<div class="vazio"><h3>Em breve</h3><p>As construtoras parceiras vão aparecer aqui.</p></div>'}</div></section>`;
  }
  /* vídeo do destaque: só links do YouTube; devolve o código do vídeo ou '' */
  const ytCon = (u) => { const t = String(u || '').trim(); if (!/^(https?:\/\/)?([\w-]+\.)?(youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(t)) return ''; const m = t.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/); return m ? m[1] : ''; };
  function pgConstrutora(c) {
    const L = daConstrutora(c);
    const txt = String(c.texto || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
    const nums = (c.numeros || []).filter((n) => n && n.valor && n.legenda).slice(0, 3);
    const bg = c.capa || (L[0] && L[0].capa) || 'img/midia_mw6xu99x-055e81dc089d503f.webp';
    const meta = [c.cidade, c.fundacao && 'desde ' + c.fundacao].filter(Boolean).join(' · ');
    const yt = ytCon(c.midiaVideo), img = !yt && c.midiaImg ? c.midiaImg : '';
    const leg = String(c.midiaLegenda || '').trim();
    const numsHtml = (cls) => `<div class="${cls} n${nums.length}">${nums.map((n) => `<div><b>${esc(n.valor)}</b><span>${esc(n.legenda)}</span></div>`).join('')}</div>`;
    // espaço de destaque ao lado do texto: vídeo > imagem > números
    const lado = yt ? `<figure class="con-midia video" data-r><div class="con-video16"><iframe src="https://www.youtube-nocookie.com/embed/${esc(yt)}?rel=0" title="${esc(leg || 'Vídeo ' + c.nome)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>${leg ? `<figcaption>${esc(leg)}</figcaption>` : ''}</figure>`
      : img ? `<figure class="con-midia imagem" data-r><div class="con-img"><img src="${esc(img)}" alt="${esc(leg || c.nome)}" loading="lazy"></div>${leg ? `<figcaption>${esc(leg)}</figcaption>` : ''}</figure>`
      : nums.length ? `<aside class="con-painel" data-r><span class="kick claro">${esc(c.nome)} em números</span>${numsHtml('con-painel-n')}${leg ? `<p class="con-painel-leg">${esc(leg)}</p>` : ''}</aside>` : '';
    const faixaNums = (yt || img) && nums.length;
    return `<section class="cab-pg con-hero"><img src="${esc(bg)}" alt=""><div class="wrap">
        <nav class="migalha claro"><a href="/">Início</a> / <a href="/construtoras">Construtoras</a> / <span>${esc(c.nome)}</span></nav>
        ${c.logo ? `<span class="con-lg grande"><img src="${esc(c.logo)}" alt="${esc(c.nome)}"></span>` : '<span class="kick claro">Construtora parceira</span>'}
        <h1>${esc(c.nome)}</h1>${c.frase ? `<p>${esc(c.frase)}</p>` : ''}
        <div class="con-hero-bt"><a class="btn btn-ouro" href="#imoveis-con" data-ir-con="imoveis-con">Ver imóveis</a><a class="btn btn-borda claro" href="#contato" data-ir-con="contato">Falar com a Rei</a></div></div></section>
      <section class="det-sec" id="sobre-con"><div class="wrap ${lado ? 'con-sobre' : 'con-sobre so-txt'}"><div class="txt" data-r><span class="kick">Sobre a construtora</span><h2 class="h2">Conheça a <em>${esc(c.nome)}</em></h2>${meta ? `<p class="con-meta">${esc(meta)}</p>` : ''}${txt.length ? txt.map((t) => `<p>${esc(t)}</p>`).join('') : '<p>Em breve mais informações sobre a construtora.</p>'}</div>
        ${lado}</div></section>
      ${faixaNums ? `<section class="con-nums-s"><div class="wrap">${numsHtml('con-nums')}</div></section>` : ''}
      <section class="det-sec alt" id="imoveis-con"><div class="wrap"><span class="kick">Imóveis com a Rei dos Imóveis</span><h2 class="h2">${L.length ? `Empreendimentos da <em>${esc(c.nome)}</em>` : 'Em breve <em>novos lançamentos</em>'}</h2>
        ${L.length ? `<p class="con-conta">${L.length} ${L.length === 1 ? 'imóvel disponível' : 'imóveis disponíveis'} com a Rei dos Imóveis</p><div class="grade" style="margin-top:34px">${L.map(cardEmp).join('')}</div>` : `<p class="lead" style="margin-top:16px;max-width:640px">Estamos preparando os próximos empreendimentos da ${esc(c.nome)} com a Rei dos Imóveis. Deixe seus dados abaixo e avisamos você antes de todo mundo.</p>`}</div></section>
      <section class="det-sec escuro" id="contato"><div class="wrap contato-final">
        <div data-r><span class="kick">Fale com a Rei dos Imóveis</span><h2 class="h2">Quer conhecer os imóveis da <em>${esc(c.nome)}</em>?</h2>
        <p class="lead" style="margin-top:16px">Tabela atualizada, unidades disponíveis, lançamentos e condições de pagamento. Deixe seus dados e a gente prepara a conversa certa antes de falar com você.</p></div>
        <div data-r>${htmlForm({ titulo: 'Fale com a gente sobre a ' + esc(c.nome), dica: 'Os campos de objetivo e faixa de valor nos ajudam a preparar o atendimento certo.', tipo: 'contato', botao: 'Quero conversar', campos: 'completo' })}</div>
      </div></section>`;
  }
  function ligarConstrutora(c) {
    ligarForms(APP, { empreendimento: 'Construtora ' + c.nome });
    $$('[data-ir-con]', APP).forEach((a) => a.addEventListener('click', (ev) => { ev.preventDefault(); const el = document.getElementById(a.dataset.irCon); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - (($('.topo') || {}).offsetHeight || 70) + 1, behavior: 'smooth' }); }));
  }
  function pgCorretor(c) {
    const bio = String(c.bio || '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
    const arts = Rei.db.posts.filter((p) => p.autor && p.autor.slug === c.slug);
    const msg = `Olá, ${c.nome.split(' ')[0]}! Vi o seu perfil no site da Rei dos Imóveis e gostaria de conversar.`;
    const wa = c.whatsapp ? redeUrl('whatsapp', c.whatsapp) + '?text=' + encodeURIComponent(msg) : waLink(msg);
    return `<section class="corretor-pg"><div class="wrap">
      <nav class="migalha"><a href="/">Início</a> / <a href="/sobre-nos">Sobre nós</a> / <span>${esc(c.nome)}</span></nav>
      <div class="corr-grid">
        <div class="corr-ft" data-r>${fotoPessoa(c)}</div>
        <div data-r><span class="kick">${esc(c.cargo || 'Corretor associado')}</span><h1 class="h2">${esc(c.nome)}</h1>
          ${c.creci ? `<p class="creci">CRECI ${esc(c.creci)}</p>` : ''}
          ${bio.map((t) => `<p class="bio">${esc(t)}</p>`).join('')}
          ${redesHtml(c) ? `<div class="corr-redes">${redesHtml(c)}</div>` : ''}
          <a class="btn btn-ouro" style="margin-top:30px" href="${esc(wa)}" target="_blank" rel="noopener">Falar com ${esc(c.nome.split(' ')[0])} ${I.seta}</a></div>
      </div></div></section>
      ${arts.length ? `<section class="sec" style="padding-top:0"><div class="wrap"><span class="kick">Artigos de ${esc(c.nome.split(' ')[0])}</span><div class="grade" style="margin-top:30px">${arts.slice(0, 6).map(cardPost).join('')}</div></div></section>` : ''}` + blocoAtendimento();
  }
  function secContatoSobre() {
    return `<section class="sec contato-sobre"><div class="wrap"><div data-r><span class="kick">Contato</span><h2 class="h2">Fale com a <em>Rei dos Imóveis</em></h2></div>
      <div data-r>${contatoHtml('contato-of grande')}<p class="empresa-s">REI DOS IMOVEIS GESTAO DE VENDAS LTDA · CNPJ 41.815.607/0001-07 · CRECI PJ 7475</p></div></div></section>`;
  }
  function secEquipe() {
    const C = corretores(); if (!C.length) return '';
    return `<section class="sec cream" style="background:var(--cream)"><div class="wrap">
      <div data-r><span class="kick">Nossa equipe</span><h2 class="h2">Quem vai <em>cuidar de você</em></h2></div>
      <div class="equipe-g">${C.map((c) => `<a class="corr-card" href="/corretor/${esc(c.slug)}" data-r><div class="ft">${fotoPessoa(c, 'lazy')}</div><b>${esc(c.nome)}</b><small>${esc(c.cargo || 'Corretor associado')}${c.creci ? ' · CRECI ' + esc(c.creci) : ''}</small></a>`).join('')}</div>
    </div></section>`;
  }
  function pgFavoritos() {
    const F = favs(); const L = emps().filter((e) => F.includes(e.slug));
    return cabecalho('Favoritos', 'Os empreendimentos que você salvou ficam aqui, neste aparelho.', 'img/midia_mw6xu99x-055e81dc089d503f.webp', 'Sua seleção') +
      `<section class="sec compacta"><div class="wrap">${L.length ? `<div class="contagem">${L.length} salvo${L.length === 1 ? '' : 's'}</div><div class="grade">${L.map(cardEmp).join('')}</div>
      <div style="text-align:center;margin-top:40px"><button class="btn btn-ouro" id="enviarFavs">Receber informações dos meus favoritos</button></div>` : `<div class="vazio"><h3>Nenhum favorito ainda</h3><p>Toque no coração dos empreendimentos para salvar e comparar depois.</p><a class="btn btn-escuro" style="margin-top:22px" href="/empreendimentos">Ver empreendimentos</a></div>`}</div></section>`;
  }
  function pgAtendimento() { return cabecalho('Atendimento personalizado', 'Conte o que você procura. A Rei dos Imóveis prepara as opções certas para o seu objetivo.', 'img/imagens_scenarium_hero.webp', 'Fale com a gente') + blocoAtendimento('Vamos encontrar <em>o seu imóvel</em>'); }
  function pgLegal(tipo) {
    const T = {
      privacidade: ['Política de Privacidade', `<p>Esta política explica como a Rei dos Imóveis trata os dados pessoais enviados por este site, em conformidade com a Lei Geral de Proteção de Dados (Lei 13.709/2018).</p>
        <h2>Quais dados coletamos</h2><p>Coletamos apenas os dados que você informa nos formulários: nome, e-mail, telefone e, quando preenchidos, cidade, objetivo, faixa de valor e mensagem. Os favoritos ficam salvos apenas no seu navegador.</p>
        <h2>Para que usamos</h2><p>Usamos os dados para responder ao seu pedido: enviar materiais, tabelas e informações sobre empreendimentos, agendar atendimentos e, se você assinar, enviar a newsletter.</p>
        <h2>Compartilhamento</h2><p>Seus dados não são vendidos nem compartilhados com terceiros para fins de marketing. Eles podem ser tratados por fornecedores de tecnologia que mantêm o site funcionando, sob dever de confidencialidade.</p>
        <h2>Seus direitos</h2><p>Você pode pedir a qualquer momento acesso, correção ou exclusão dos seus dados, e cancelar o recebimento de comunicações. Basta entrar em contato pelos nossos canais.</p>`],
      termos: ['Termos de Uso', `<p>Ao usar este site, você concorda com estes termos.</p><h2>Informações dos empreendimentos</h2><p>As informações, imagens e plantas são divulgadas pelas incorporadoras e têm caráter ilustrativo. Valores, disponibilidade e condições podem mudar sem aviso prévio e devem ser confirmados no atendimento e no memorial de incorporação.</p><h2>Conteúdo</h2><p>Os textos do blog e os materiais têm caráter informativo e não substituem uma análise individual do seu caso.</p><h2>Uso do site</h2><p>É proibido usar o site para fins ilícitos ou para enviar informações falsas nos formulários.</p>`],
      cookies: ['Política de Cookies', `<p>Este site usa o armazenamento do seu navegador para lembrar os empreendimentos que você favoritou. Não usamos cookies de publicidade.</p><h2>Como gerenciar</h2><p>Você pode apagar esses dados a qualquer momento nas configurações do seu navegador. Os favoritos salvos serão perdidos.</p>`]
    }[tipo];
    return cabecalho(T[0], '', null, 'Rei dos Imóveis') + `<section class="sec compacta"><div class="wrap legal" style="max-width:820px">${T[1]}</div></section>`;
  }

  /* ---------- contato oficial (rodapé e Sobre) ---------- */
  function contatoOficial() {
    const c = cfg() || {};
    const tel = c.telefone || '(47) 99639-2360', email = c.email || 'contato@reidosimoveis.com.br';
    return { tel, telHref: 'https://wa.me/' + (('55' + tel.replace(/\D/g, '')).replace(/^5555/, '55')), email, endereco: c.endereco || '' };
  }
  function contatoHtml(cls) {
    const k = contatoOficial();
    return `<address class="${cls || 'contato-of'}">${k.endereco ? `<span>${esc(k.endereco)}</span>` : ''}<a href="${esc(k.telHref)}" target="_blank" rel="noopener">WhatsApp ${esc(k.tel)}</a><a href="mailto:${esc(k.email)}">${esc(k.email)}</a></address>`;
  }
  /* ---------- rodapé ---------- */
  function rodape() {
    const c = cfg();
    $('#rodape').innerHTML = `<div class="wrap"><div class="cols">
      <div><a href="/" class="marca"><img src="logo-claro.png" alt="Rei dos Imóveis" width="520" height="214" loading="lazy"></a><p style="margin-top:18px;max-width:340px">Cada escolha começa com seus objetivos.<br>Nós ajudamos você a encontrar o caminho.</p>
        ${contatoHtml('contato-of')}<p class="empresa">REI DOS IMOVEIS GESTAO DE VENDAS LTDA<br>CNPJ 41.815.607/0001-07 · CRECI PJ 7475</p>
        <div class="redes"><a href="${esc(c.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${I.ig}</a><a href="${esc(c.youtube)}" target="_blank" rel="noopener" aria-label="YouTube">${I.yt}</a><a href="${esc(c.linkedin || 'https://www.linkedin.com/company/reidosim%C3%B3veis/home/')}" target="_blank" rel="noopener" aria-label="LinkedIn">${I.li}</a></div></div>
      <div><h4>Navegue</h4><a href="/empreendimentos">Portfólio</a><a href="/pronto-para-morar">Prontos</a><a href="/na-planta">Lançamentos</a><a href="/construtoras">Construtoras</a><a href="/bairros-planejados">Bairros planejados</a><a href="/blog">Blog</a><a href="/materiais">Materiais</a><a href="/sobre-nos">Sobre nós</a><a href="/favoritos">Favoritos</a><a href="/atendimento">Atendimento</a></div>
      <div><h4>Links úteis</h4><a href="/materiais/masterplan-de-porto-belo">Masterplan de Porto Belo</a><a href="/materiais/projeto-itajai-2040">Projeto Itajaí 2040</a></div>
      <div><h4>Newsletter</h4><p>Receba informações exclusivas e os pré-lançamentos antes de todo mundo.</p>
        <form class="news js-news" novalidate><input name="nome" placeholder="Seu nome" aria-label="Seu nome"><input name="email" type="email" placeholder="Seu e-mail" aria-label="Seu e-mail"><button class="btn btn-ouro" type="submit">Assinar</button></form></div>
    </div><div class="base"><span>© ${new Date().getFullYear()} Rei dos Imóveis · Litoral SC</span><nav><a href="admin.html">Área do corretor</a><a href="/privacidade">Privacidade</a><a href="/termos">Termos de uso</a><a href="/cookies">Cookies</a></nav></div></div>`;
    $('.js-news').addEventListener('submit', async (e) => {
      e.preventDefault(); const f = e.target; const d = Object.fromEntries(new FormData(f));
      if (!d.nome || !/^\S+@\S+\.\S+$/.test(d.email || '')) return toast('Preencha seu nome e um e-mail válido');
      await Rei.enviarLead({ tipo: 'newsletter', pagina: paginaAtual(), nome: d.nome, email: d.email }); f.reset(); toast('Inscrição confirmada. Obrigado!');
    });
  }

  /* ---------- reveal + topo ---------- */
  const observadores = [];
  let io;
  function revelar() {
    if (!io) io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('vis'); en.target.classList.remove('pre'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    const h = innerHeight;
    $$('[data-r]:not(.vis)').forEach((el) => { if (el.getBoundingClientRect().top > h * 0.92 && !el.classList.contains('pre')) el.classList.add('pre'); io.observe(el); });
  }
  function topo() { $('#topo').classList.toggle('solido', scrollY > 40); }
  addEventListener('scroll', topo, { passive: true });

  /* ---------- roteador ---------- */
  function render() {
    observadores.splice(0).forEach((o) => o.disconnect()); document.body.classList.remove('home-on'); $$('.modal,.lb').forEach((x) => x.remove()); document.body.style.overflow = '';
    if (mapaAtual) { tentar(() => mapaAtual.remove()); mapaAtual = null; }
    if (/\/index\.html$/.test(location.pathname)) { try { history.replaceState(null, '', '/' + location.search + location.hash); } catch (e) {} }
    if (/^#\//.test(location.hash)) { try { history.replaceState(null, '', location.hash.slice(1) || '/'); } catch (e) {} }
    renderizada = paginaAtual();
    const path = decodeURIComponent(location.pathname); const params = new URLSearchParams(location.search);
    const parts = path.split('/').filter(Boolean);
    let html = '', depois = null, nav = '';
    // enquanto o banco não responde, nada de contagem/portfólio antigo nem "Página não encontrada"
    const semDados = ['quem-somos', 'sobre-nos', 'privacidade', 'termos', 'cookies', 'atendimento'].includes(parts[0]);
    if (Rei.carregado === false && !esperaVencida && !semDados) {
      APP.innerHTML = `<section class="carregando" aria-busy="true" aria-live="polite"><div class="wrap"><img src="coroa.png" alt="" width="44" height="44"><p>${parts.length ? 'Carregando o empreendimento…' : 'Carregando os empreendimentos…'}</p><i></i></div></section>`;
      $('#gaveta').classList.remove('aberta'); window.scrollTo(0, 0); topo(); return;
    }
    if (!parts.length) { html = pgHome(); depois = ligarHome; nav = 'inicio'; }
    else if (parts[0] === 'empreendimentos' && !parts[1]) { html = pgLista(params); depois = ligarLista; nav = 'portfolio'; }
    else if (parts[0] === 'bairros-planejados') { html = pgBairros(); nav = 'bairros'; }
    else if (parts[0] === 'na-planta') { html = pgLista(params, ['Lançamentos', 'Empreendimentos na planta e em obras no litoral catarinense: escolha a unidade antes da entrega.', 'img/midia_mw6xtaj7-a8b2313eb6907175.webp', 'Na planta'], 'planta'); depois = () => ligarLista('planta'); nav = 'planta'; }
    else if (parts[0] === 'pronto-para-morar') { html = pgLista(params, ['Pronto para morar', 'Imóveis entregues para você visitar, mudar logo ou alugar, no litoral catarinense.', 'img/midia_mw6xu2hh-524798b2017bd5d8.webp', 'Imóveis prontos'], 'pronto'); depois = () => ligarLista('pronto'); nav = 'pronto'; }
    else if ((parts[0] === 'imovel' || parts[0] === 'empreendimentos') && parts[1]) { const e = achar(parts[1]); if (e && parts[0] !== 'imovel') { ir(rotaDe(e) + location.search, true); return; } if (e) { html = pgCad(e); depois = () => ligarCad(e); } else if (ANTIGOS[parts[1].toLowerCase()]) { ir('/' + ANTIGOS[parts[1].toLowerCase()], true); return; } }
    else if (parts[0] === 'bairro' && parts[1] && parts[2]) { const b = acharBairro(parts[1]); const p = b && acharProduto(b, parts[2]); if (p) { html = pgBairroProduto(b, p); depois = () => ligarBairroProduto(b, p); nav = 'bairros'; } else { ir(b ? '/bairro/' + slugBairro(b) : '/bairros-planejados', true); return; } }
    else if (parts[0] === 'bairro' && parts[1]) { const b = acharBairro(parts[1]); if (b) { html = pgBairro(b); depois = () => ligarBairro(b); nav = 'bairros'; } else { ir('/bairros-planejados', true); return; } }
    else if (acharBairro(parts[0]) && !parts[1]) { ir('/bairro/' + slugBairro(acharBairro(parts[0])), true); return; }
    else if (BAIRROS_ANTIGOS.includes(parts[0]) && !parts[1]) { ir('/bairros-planejados', true); return; }
    else if (achar(parts[0]) && !parts[1]) { ir(rotaDe(achar(parts[0])) + location.search, true); return; }
    else if (ANTIGOS[String(parts[0] || '').toLowerCase()]) { ir('/' + ANTIGOS[parts[0].toLowerCase()], true); return; }
    else if (parts[0] === 'quem-somos' || parts[0] === 'sobre-nos') { html = pgQuem(); nav = 'sobre'; }
    else if (parts[0] === 'materiais' && parts[1]) { const m = Rei.db.materiais.find((x) => x.slug === parts[1]); if (m) { html = pgMaterial(m); depois = () => { const f = $('.js-form', APP); f.dataset.depois = m.link; f.dataset.ok = 'Acesso liberado. Bom proveito!'; ligarForms(APP, { material: m.titulo }); }; nav = 'conteudos'; } }
    else if (parts[0] === 'materiais') { html = pgMateriais(); nav = 'conteudos'; }
    else if (parts[0] === 'blog' && parts[1]) { const p = Rei.db.posts.find((x) => x.slug === parts[1]); if (p) { html = pgPost(p); depois = () => $('#copPost').addEventListener('click', () => copiar(urlAtual())); nav = 'conteudos'; } }
    else if (parts[0] === 'blog') { html = pgBlog(); depois = ligarBlog; nav = 'conteudos'; }
    else if (parts[0] === 'favoritos') { html = pgFavoritos(); depois = () => { const b = $('#enviarFavs'); if (b) b.onclick = () => abrirModal({ titulo: 'Receber informações dos favoritos', dica: favs().map((s) => achar(s)?.nome).filter(Boolean).join(', '), tipo: 'favoritos', botao: 'Enviar', campos: 'curto', extra: { empreendimento: favs().map((s) => achar(s)?.nome).filter(Boolean).join(', ') } }); }; }
    else if (parts[0] === 'atendimento') { html = pgAtendimento(); }
    else if (parts[0] === 'construtoras' && !parts[1]) { html = pgConstrutoras(); nav = 'construtoras'; }
    else if (parts[0] === 'construtora' && parts[1]) { const c = acharConstrutora(parts[1]); if (c) { html = pgConstrutora(c); depois = () => ligarConstrutora(c); nav = 'construtoras'; } else if (CON_PARA_BAIRRO[parts[1]]) { const b = acharBairro(CON_PARA_BAIRRO[parts[1]]); ir(b ? '/bairro/' + slugBairro(b) : '/bairros-planejados', true); return; } }
    else if (parts[0] === 'corretor' && parts[1]) { const c = acharCorretor(parts[1]); if (c && c.slug !== parts[1]) { ir('/corretor/' + c.slug, true); return; } if (c) { html = pgCorretor(c); nav = 'sobre'; } }
    else if (['privacidade', 'termos', 'cookies'].includes(parts[0])) { html = pgLegal(parts[0]); }
    const naoAchou = !html;
    if (!html) { html = cabecalho('Página não encontrada', 'O endereço pode ter mudado. Veja os empreendimentos ou volte ao início.', null, 'Erro 404') + `<section class="sec compacta"><div class="wrap" style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn btn-escuro" href="/">Ir para o início</a><a class="btn btn-borda" href="/empreendimentos">Ver empreendimentos</a></div></section>`; }
    APP.innerHTML = fotosLeves(html);
    $$('#nav [data-nav]').forEach((a) => a.classList.toggle('ativo', a.dataset.nav === nav)); $$('.gav-nav a').forEach((a) => a.classList.toggle('ativo', (a.getAttribute('href') || '') === '/' + parts.join('/'))); $$('.js-wa').forEach((a) => (a.href = waLink())); menusCidade();
    $('#gaveta').classList.remove('aberta');
    window.scrollTo(0, 0); topo();
    if (depois) depois(); ligarFavs(APP); ligarForms(APP); revelar(); conferirFotos(APP);
    const t = $('h1', APP); document.title = (parts.length && t ? t.textContent + ' | ' : '') + 'Rei dos Imóveis | Litoral SC';
    tentar(() => atualizarMeta(path, params, naoAchou));
  }
  /* título, descrição e endereço oficial da página (meta.js), também ao navegar dentro do site */
  function atualizarMeta(path, params, naoAchou) {
    if (!window.ReiMeta) return;
    const m = ReiMeta.meta(path, params, Rei.db, /(^|\.)reidosimoveis\.com\.br$/.test(location.hostname) ? 'https://www.reidosimoveis.com.br' : location.origin);
    if (naoAchou) { m.indexar = false; m.titulo = 'Página não encontrada | Rei dos Imóveis'; }
    document.title = m.titulo;
    const tag = (sel, criar) => { let el = document.head.querySelector(sel); if (!el && criar) { el = criar(); document.head.appendChild(el); } return el; };
    const setM = (attr, nome, v) => { const el = tag(`meta[${attr}="${nome}"]`, () => { const e = document.createElement('meta'); e.setAttribute(attr, nome); return e; }); el.setAttribute('content', v); };
    setM('name', 'description', m.descricao); setM('property', 'og:title', m.titulo); setM('property', 'og:description', m.descricao); setM('property', 'og:url', m.url); setM('property', 'og:image', m.imagem);
    const can = tag('link[rel="canonical"]', () => { const e = document.createElement('link'); e.rel = 'canonical'; return e; }); can.href = m.url;
    const rob = document.head.querySelector('meta[name="robots"]');
    if (m.indexar) { if (rob) rob.remove(); } else setM('name', 'robots', 'noindex, follow');
  }
  // evita ligar formulários duas vezes
  const _lf = ligarForms;
  ligarForms = function (root, extra) { $$('.js-form', root).forEach((f) => { if (f.dataset.ligado) return; f.dataset.ligado = '1'; _lf({ querySelectorAll: () => [f] }, extra); }); };

  ['#buscaTopo', '#buscaGav'].filter((sel) => $(sel)).forEach((sel) => $(sel).addEventListener('submit', (e) => { e.preventDefault(); const q = e.target.q.value.trim(); ir('/empreendimentos' + (q ? '?q=' + encodeURIComponent(q) : '')); e.target.reset(); e.target.q.blur(); }));
  $('#burger').onclick = () => $('#gaveta').classList.add('aberta');
  $('#fecharG').onclick = () => $('#gaveta').classList.remove('aberta');
  let renderizada = null;
  // voltar/avançar do navegador; ignora quando só muda o #âncora da mesma página
  addEventListener('popstate', () => { if (paginaAtual() !== renderizada || /^#\//.test(location.hash)) render(); });
  addEventListener('hashchange', () => { if (/^#\//.test(location.hash)) render(); });
  // links internos abrem sem recarregar; "#/..." antigos (em textos do painel) também
  document.addEventListener('click', (ev) => {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
    const a = ev.target.closest && ev.target.closest('a[href]'); if (!a || a.hasAttribute('download')) return;
    const h = a.getAttribute('href') || '';
    if (/^#[^/]/.test(h)) { ev.preventDefault(); const el = document.getElementById(h.slice(1)); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 128, behavior: 'smooth' }); return; }
    if (a.target && a.target !== '_self') return;
    let u; try { u = new URL(h.startsWith('#/') ? h.slice(1) : h, location.origin); } catch (e) { return; }
    if (u.origin !== location.origin || /\.[a-z0-9]{2,5}$/i.test(u.pathname) || u.pathname.startsWith('/api/')) return;
    ev.preventDefault(); if (u.hash && u.pathname + u.search === paginaAtual()) { const el = document.getElementById(u.hash.slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
    ir(u.pathname + u.search);
  });
  let esperaVencida = false;
  rodape(); contaFav(); render();
  if (Rei.carregado === false) {
    Rei.pronto.then(() => { rodape(); contaFav(); render(); });
    // se o banco demorar demais, mostra o que houver em vez de ficar carregando para sempre
    setTimeout(() => { if (Rei.carregado === false) { esperaVencida = true; render(); } }, 12000);
  }
})();
