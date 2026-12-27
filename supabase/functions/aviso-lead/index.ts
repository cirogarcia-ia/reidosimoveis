// Aviso de contato novo: o site chama esta função logo depois de gravar um contato.
// Ela relê o contato no banco (não confia no que o navegador manda), avisa por e-mail o
// responsável e a gestão, e registra o envio em leads_avisos (um aviso por contato, no máximo).
// Proteções: só contatos gravados há menos de 15 minutos; nunca dois avisos do mesmo contato.
import { createClient } from 'npm:@supabase/supabase-js@2';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const RESEND = Deno.env.get('RESEND_API_KEY') || '';
const COPIA = (Deno.env.get('AVISO_COPIA') || 'gestao.reidosimoveis@gmail.com').split(',').map((s) => s.trim()).filter(Boolean);
const DE = Deno.env.get('AVISO_DE') || 'Rei dos Imóveis <avisos@reidosimoveis.com.br>';
const SITE = 'https://www.reidosimoveis.com.br';
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const resp = (o: unknown, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { ...CORS, 'Content-Type': 'application/json' } });
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const TIPOS: Record<string, string> = { atendimento: 'Pedido de atendimento', contato: 'Contato pelo site', book: 'Pedido de book do imóvel', material: 'Download de material', favoritos: 'Lista de favoritos' };
// inscrições na newsletter não geram aviso
const SEM_AVISO = ['newsletter'];

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  let id = '';
  try { id = String((await req.json()).id || ''); } catch { /* corpo inválido */ }
  if (!/^[0-9a-f-]{36}$/i.test(id)) return resp({ ok: false, motivo: 'id' }, 400);

  const { data: lead } = await sb.from('leads').select('id, dados, criado_em, corretor').eq('id', id).maybeSingle();
  if (!lead) return resp({ ok: false, motivo: 'nao_encontrado' }, 404);
  if (Date.now() - new Date(lead.criado_em).getTime() > 15 * 60 * 1000) return resp({ ok: false, motivo: 'antigo' });
  if (SEM_AVISO.includes(String((lead.dados || {}).tipo))) return resp({ ok: true, motivo: 'sem_aviso' });

  // reserva o aviso: se já existe registro para este contato, não envia de novo
  const { error: dup } = await sb.from('leads_avisos').insert({ lead_id: id, status: 'enviando' });
  if (dup) return resp({ ok: true, motivo: 'ja_avisado' });

  const d = lead.dados || {};
  const para = new Set<string>(COPIA);
  let nomeResp = '';
  if (lead.corretor) {
    const { data: m } = await sb.from('equipe').select('nome, email, email_aviso, ativo').eq('email', lead.corretor).maybeSingle();
    if (m && m.ativo !== false) {
      nomeResp = m.nome || '';
      const alvo = (m.email_aviso || '').trim() || (/@reidosimoveis\.com\.br$/i.test(m.email) ? '' : m.email);
      if (alvo) para.add(alvo.toLowerCase());
    }
  }
  const lista = [...para];
  if (!RESEND) { await sb.from('leads_avisos').update({ status: 'sem_chave', para: lista.join(', ') }).eq('lead_id', id); return resp({ ok: false, motivo: 'sem_chave' }); }

  const origem = [d.empreendimento, d.produto, d.bairro].filter(Boolean).join(' · ');
  const linhas: [string, unknown][] = [
    ['Nome', d.nome], ['WhatsApp', d.telefone], ['E-mail', d.email], ['Faixa de valor', d.faixa],
    ['Imóvel ou bairro', origem], ['Página', d.pagina ? SITE + d.pagina : ''], ['Responsável', nomeResp || 'Sem responsável (distribua no painel)'],
  ];
  const wa = String(d.telefone || '').replace(/\D/g, '');
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;color:#14202b">
    <p style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#a8894f;margin:0 0 6px">${esc(TIPOS[d.tipo] || 'Contato novo pelo site')}</p>
    <h1 style="font-size:22px;margin:0 0 18px">${esc(d.nome || 'Contato novo')}</h1>
    <table style="border-collapse:collapse;width:100%;font-size:14px">${linhas.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:7px 10px 7px 0;color:#6b7680;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:7px 0">${esc(v)}</td></tr>`).join('')}</table>
    ${d.mensagem ? `<p style="background:#f5f1e8;border-radius:10px;padding:12px 14px;font-size:14px;line-height:1.5;margin:16px 0 0">${esc(d.mensagem)}</p>` : ''}
    <p style="margin:22px 0 0">${wa ? `<a href="https://wa.me/${wa.length <= 11 ? '55' + wa : wa}" style="display:inline-block;background:#1f8f4e;color:#fff;text-decoration:none;padding:10px 16px;border-radius:99px;font-weight:bold;margin-right:8px">Chamar no WhatsApp</a>` : ''}<a href="${SITE}/admin.html" style="display:inline-block;background:#14202b;color:#fff;text-decoration:none;padding:10px 16px;border-radius:99px;font-weight:bold">Abrir no painel</a></p>
    <p style="font-size:12px;color:#8a949c;margin-top:24px">Aviso automático do site reidosimoveis.com.br. O contato já está gravado no painel, em Contatos.</p></div>`;
  const assunto = `${TIPOS[d.tipo] || 'Contato novo'}: ${d.nome || ''}${origem ? ' · ' + origem : ''}`.slice(0, 180);

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${RESEND}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: DE, to: lista, subject: assunto, html, ...(d.email && /^\S+@\S+\.\S+$/.test(d.email) ? { reply_to: d.email } : {}) }),
    });
    const t = await r.text();
    await sb.from('leads_avisos').update({ status: r.ok ? 'enviado' : 'erro', para: lista.join(', '), erro: r.ok ? null : t.slice(0, 500) }).eq('lead_id', id);
    return resp({ ok: r.ok });
  } catch (e) {
    await sb.from('leads_avisos').update({ status: 'erro', para: lista.join(', '), erro: String(e).slice(0, 500) }).eq('lead_id', id);
    return resp({ ok: false, motivo: 'falha' }, 502);
  }
});
