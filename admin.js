"use strict";
/* Painel do administrador do Corte Exato. Todas as regras de acesso ficam no servidor (/api/admin/*). */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const R$ = v => (v || 0).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
  const data = t => t ? new Date(t).toLocaleDateString('pt-BR') : '—';
  const dataHora = t => t ? new Date(t).toLocaleString('pt-BR', {dateStyle:'short', timeStyle:'short'}) : '—';
  const pct = v => (v * 100).toLocaleString('pt-BR', {maximumFractionDigits:1}) + '%';
  const main = $('#admMain');
  let aba = 'resumo', filtros = {usuarios:{busca:'', filtro:'todos', pagina:1}, pagamentos:{busca:'', origem:'todos'}};

  async function api(caminho, metodo, corpo) {
    if (window.CE_DEMO_ADMIN) return window.CE_DEMO_ADMIN(caminho, metodo, corpo);
    let r;
    try { r = await fetch('/api/admin' + caminho, {method:metodo || 'GET', credentials:'same-origin', headers:corpo ? {'content-type':'application/json'} : {}, body:corpo ? JSON.stringify(corpo) : undefined}); }
    catch (e) { throw new Error('Sem conexão com o servidor.'); }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (r.status === 401 || r.status === 403) { location.href = '/'; throw new Error('Acesso negado.'); }
    if (!r.ok) throw new Error((j && j.erro) || 'Erro no servidor (' + r.status + ').');
    return j;
  }
  function aviso(t) { const el = $('#admToast'); el.textContent = t; el.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => el.hidden = true, 3200); }
  const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

  /* ---------- janela ---------- */
  function janela(html) {
    const f = document.createElement('div'); f.className = 'm-fundo';
    f.innerHTML = `<div class="m-caixa" role="dialog" aria-modal="true"><button class="m-x" type="button" aria-label="Fechar">×</button>${html}</div>`;
    document.body.appendChild(f);
    const fechar = () => f.remove();
    f.addEventListener('click', e => { if (e.target === f) fechar(); });
    f.querySelector('.m-x').onclick = fechar;
    f.fechar = fechar; f.erro = t => { let e = f.querySelector('.m-erro'); if (!e) { e = document.createElement('p'); e.className = 'm-erro'; f.querySelector('.m-rod').before(e); } e.textContent = t; };
    return f;
  }
  function confirmar({titulo, texto, rotulo, perigo, digitar}) {
    return new Promise(ok => {
      const j = janela(`<h2>${esc(titulo)}</h2><p>${texto}</p>${digitar ? `<label class="f"><span>Digite <b>${esc(digitar)}</b> para confirmar</span><input id="cfDig" autocomplete="off"></label>` : ''}<div class="m-rod"><button class="btn sec" type="button" id="cfNao">Cancelar</button><button class="btn ${perigo ? 'perigo' : ''}" type="button" id="cfSim" ${digitar ? 'disabled' : ''}>${esc(rotulo)}</button></div>`);
      const fim = v => { j.fechar(); ok(v); };
      j.querySelector('#cfNao').onclick = () => fim(false); j.querySelector('.m-x').onclick = () => fim(false);
      j.querySelector('#cfSim').onclick = () => fim(true);
      if (digitar) j.querySelector('#cfDig').oninput = e => j.querySelector('#cfSim').disabled = e.target.value.trim().toLowerCase() !== digitar.toLowerCase();
    });
  }

  /* ---------- visão geral ---------- */
  function grafico(semanas) {
    const W = 640, H = 200, pad = {l:30, r:8, t:10, b:26}, n = semanas.length, max = Math.max(3, ...semanas.flatMap(s => [s.cadastros, s.vendas]));
    const gw = (W - pad.l - pad.r) / n, bw = Math.min(22, gw / 2 - 3), y = v => pad.t + (H - pad.t - pad.b) * (1 - v / max);
    let g = '';
    for (let i = 0; i <= 3; i++) { const v = Math.round(max * i / 3); g += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${pad.l - 6}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--muted)">${v}</text>`; }
    semanas.forEach((s, i) => {
      const cx = pad.l + gw * i + gw / 2, d = new Date(s.ate).toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit'});
      g += `<rect x="${cx - bw - 1}" y="${y(s.cadastros)}" width="${bw}" height="${H - pad.b - y(s.cadastros)}" rx="2" fill="#5D696F"><title>${s.cadastros} cadastros até ${d}</title></rect>`;
      g += `<rect x="${cx + 1}" y="${y(s.vendas)}" width="${bw}" height="${H - pad.b - y(s.vendas)}" rx="2" fill="#F2B807"><title>${s.vendas} vendas (${R$(s.receita)}) até ${d}</title></rect>`;
      g += `<text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--muted)">${d}</text>`;
    });
    return `<svg class="barras" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cadastros e vendas por semana, últimas 8 semanas">${g}</svg><div class="legenda"><span><i style="background:#5D696F"></i>Cadastros</span><span><i style="background:#F2B807"></i>Vendas</span><span>por semana, até a data indicada</span></div>`;
  }
  async function telaResumo() {
    const r = await api('/resumo');
    main.innerHTML = `<h1>Visão geral</h1>
      <div class="kpis">
        <div class="kpi destaque"><span>Receita do mês</span><b>${R$(r.receitaMes)}</b><small>Total: ${R$(r.receitaTotal)} · ${r.vendasTotal} venda${r.vendasTotal === 1 ? '' : 's'}</small></div>
        <div class="kpi"><span>Usuários</span><b>${r.usuarios}</b><small>${r.cadastros7} nos últimos 7 dias</small></div>
        <div class="kpi"><span>Plano ${esc(r.oferta.nome)} ativo</span><b>${r.pagos}</b><small>${r.gratis} no plano Grátis</small></div>
        <div class="kpi"><span>Conversão</span><b>${pct(r.conversao)}</b><small>cadastros que já compraram</small></div>
        <div class="kpi"><span>Vencendo em 7 dias</span><b>${r.vencendo7}</b><small>${r.vencidos} já venceram</small></div>
        <div class="kpi"><span>Bloqueados</span><b>${r.bloqueados}</b><small>contas sem acesso</small></div>
      </div>
      <section class="painel"><h2>Últimas 8 semanas</h2>${grafico(r.semanas)}</section>
      <p class="muted small">Receita soma pagamentos do Mercado Pago e pagamentos manuais. Testes e cortesias não entram.</p>`;
  }

  /* ---------- usuários ---------- */
  function seloPlano(u) {
    if (u.bloqueado) return '<span class="selo ruim">Bloqueado</span>';
    const d = u.diasRestantes;
    if (u.situacao === 'emdia') return '<span class="selo pro">Em dia</span>';
    if (u.situacao === 'vencendo') return `<span class="selo venc">Vence ${d <= 0 ? 'hoje' : d === 1 ? 'amanhã' : 'em ' + d + ' dias'}</span>`;
    if (u.situacao === 'atrasado') return `<span class="selo ruim">Em atraso há ${-d} dia${-d === 1 ? '' : 's'}</span>`;
    return '<span class="selo">Nunca pagou</span>';
  }
  async function telaUsuarios() {
    const f = filtros.usuarios;
    if (!$('#uBusca')) {
      main.innerHTML = `<h1>Usuários</h1>
        <div class="barra-filtros">
          <input class="in" id="uBusca" type="search" placeholder="Buscar por nome, e-mail ou telefone" value="${esc(f.busca)}">
          <select class="in" id="uFiltro" aria-label="Filtro">${[['todos', 'Todos'], ['emdia', 'Em dia (plano ativo)'], ['vencendo', 'Vencendo em 7 dias'], ['atrasados', 'Em atraso (vencido)'], ['nunca', 'Nunca pagaram'], ['bloqueados', 'Bloqueados']].map(([v, t]) => `<option value="${v}" ${f.filtro === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
          <a class="btn sec peq" href="/api/admin/usuarios.csv">Exportar CSV</a>
        </div><div id="uLista"></div>`;
      $('#uBusca').addEventListener('input', debounce(e => { f.busca = e.target.value; f.pagina = 1; telaUsuarios(); }, 300));
      $('#uFiltro').addEventListener('change', e => { f.filtro = e.target.value; f.pagina = 1; telaUsuarios(); });
    }
    const r = await api(`/usuarios?busca=${encodeURIComponent(f.busca)}&filtro=${f.filtro}&pagina=${f.pagina}`);
    $('#uLista').innerHTML = r.itens.length ? `<div class="tab-wrap"><table><thead><tr><th>Nome</th><th>Telefone</th><th>Cadastro</th><th>Último pagamento</th><th>Situação</th><th>Válido até</th></tr></thead><tbody>${r.itens.map(u => `<tr class="clic" data-id="${esc(u.id)}" tabindex="0"><td class="quebra"><b>${esc(u.nome)}</b>${u.papel === 'admin' ? (u.principal ? ' <span class="selo">admin principal</span>' : ' <span class="selo">admin</span>') : ''}<small>${esc(u.email)}</small></td><td>${esc(u.telefone)}</td><td>${data(u.criado)}</td><td>${u.ultimoPagamento ? data(u.ultimoPagamento) + (u.ultimoValor ? `<small>${R$(u.ultimoValor)}</small>` : '') : '—'}</td><td>${seloPlano(u)}</td><td>${u.pagoAte ? data(u.pagoAte) : '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="pag"><span>${r.total} usuário${r.total === 1 ? '' : 's'}</span><button class="btn sec peq" id="pAnt" ${r.pagina <= 1 ? 'disabled' : ''}>Anterior</button><span>${r.pagina} de ${r.paginas}</span><button class="btn sec peq" id="pProx" ${r.pagina >= r.paginas ? 'disabled' : ''}>Próxima</button></div>` : '<div class="tab-wrap"><p class="vazio-tab">Nenhum usuário encontrado.</p></div>';
    $('#uLista').querySelectorAll('tr.clic').forEach(tr => { const abrir = () => detalhe(tr.dataset.id); tr.onclick = abrir; tr.onkeydown = e => { if (e.key === 'Enter') abrir(); }; });
    const ant = $('#pAnt'), prox = $('#pProx');
    if (ant) ant.onclick = () => { f.pagina--; telaUsuarios(); };
    if (prox) prox.onclick = () => { f.pagina++; telaUsuarios(); };
  }
  let souPrincipal = false;
  const ORIGEM = {mercadopago:'Mercado Pago', manual:'Manual', cortesia:'Cortesia', teste:'Teste'};
  async function detalhe(id) {
    const u = await api('/usuarios/' + encodeURIComponent(id));
    const j = janela(`<h2>${esc(u.nome)}</h2>
      <dl class="m-info"><dt>E-mail</dt><dd>${esc(u.email)}</dd><dt>Telefone</dt><dd>${esc(u.telefone)}</dd><dt>Cadastro</dt><dd>${dataHora(u.criado)}</dd><dt>Último acesso</dt><dd>${dataHora(u.ultimoLogin)}</dd><dt>Situação</dt><dd>${seloPlano(u)}</dd><dt>Válido até</dt><dd>${u.pagoAte ? data(u.pagoAte) : '—'}</dd><dt>Último pagamento</dt><dd>${u.ultimoPagamento ? data(u.ultimoPagamento) + (u.ultimoValor ? ' · ' + R$(u.ultimoValor) : '') : 'Nunca pagou'}</dd></dl>
      <div class="m-acoes">
        <button class="btn" data-a="plano" type="button">Liberar dias de plano</button>
        ${u.pagoAte ? '<button class="btn sec" data-a="cancelar" type="button">Cancelar plano</button>' : ''}
        <button class="btn sec" data-a="senha" type="button">Redefinir senha</button>
        ${souPrincipal && !u.principal ? `<button class="btn sec" data-a="admin" type="button">${u.papel === 'admin' ? 'Remover de administrador' : 'Tornar administrador'}</button>` : ''}
        ${u.papel === 'admin' ? '' : `<button class="btn sec" data-a="bloquear" type="button">${u.bloqueado ? 'Desbloquear conta' : 'Bloquear conta'}</button><button class="btn perigo" data-a="excluir" type="button">Excluir conta</button>`}
      </div>
      <h3>Pagamentos</h3>
      ${u.pagamentos.length ? `<div class="tab-wrap"><table style="min-width:0"><thead><tr><th>Data</th><th>Origem</th><th>Dias</th><th class="n">Valor</th></tr></thead><tbody>${u.pagamentos.map(p => `<tr><td>${data(p.em)}</td><td class="quebra">${esc(ORIGEM[p.origem] || p.origem)}${p.motivo ? `<small>${esc(p.motivo)}</small>` : ''}</td><td>${p.dias}</td><td class="n">${p.valor ? R$(p.valor) : '—'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nenhum pagamento.</p>'}
      <div class="m-rod"></div>`);
    j.querySelectorAll('[data-a]').forEach(b => b.onclick = () => acao(b.dataset.a, u, j));
  }
  async function acao(a, u, j) {
    try {
      if (a === 'plano') return formPlano(u, j);
      if (a === 'cancelar') { if (!await confirmar({titulo:'Cancelar plano', texto:`${esc(u.nome)} volta para o plano Grátis agora.`, rotulo:'Cancelar plano', perigo:true})) return; await api(`/usuarios/${u.id}/cancelar-plano`, 'POST', {}); aviso('Plano cancelado.'); }
      else if (a === 'bloquear') { const b = !u.bloqueado; if (!await confirmar({titulo:b ? 'Bloquear conta' : 'Desbloquear conta', texto:b ? `${esc(u.nome)} não conseguirá mais entrar.` : `${esc(u.nome)} voltará a entrar normalmente.`, rotulo:b ? 'Bloquear' : 'Desbloquear', perigo:b})) return; await api(`/usuarios/${u.id}/bloquear`, 'POST', {bloqueado:b}); aviso(b ? 'Conta bloqueada.' : 'Conta desbloqueada.'); }
      else if (a === 'admin') { const p = u.papel !== 'admin'; if (!await confirmar({titulo:p ? 'Tornar administrador' : 'Remover de administrador', texto:p ? `<b>${esc(u.nome)}</b> terá acesso total a este painel: ver todos os usuários, liberar planos e bloquear contas.` : `${esc(u.nome)} perde o acesso ao painel e volta a ser usuário comum.`, rotulo:p ? 'Tornar administrador' : 'Remover', perigo:!p})) return; await api(`/usuarios/${u.id}/admin`, 'POST', {admin:p}); aviso(p ? 'Agora é administrador.' : 'Não é mais administrador.'); }
      else if (a === 'senha') {
        if (!await confirmar({titulo:'Redefinir senha', texto:`Será criada uma senha provisória para ${esc(u.nome)}. A senha atual deixa de valer.`, rotulo:'Redefinir'})) return;
        const r = await api(`/usuarios/${u.id}/senha`, 'POST', {}); j.fechar();
        const k = janela(`<h2>Senha provisória</h2><p>Envie para ${esc(u.nome)}. Ela aparece só agora; peça para trocar depois.</p><div class="senha-prov">${esc(r.senhaProvisoria)}</div><div class="m-rod"><button class="btn" type="button" id="cp">Copiar</button></div>`);
        k.querySelector('#cp').onclick = async () => { try { await navigator.clipboard.writeText(r.senhaProvisoria); aviso('Copiada.'); } catch (e) { aviso('Selecione e copie manualmente.'); } };
        return;
      }
      else if (a === 'excluir') { if (!await confirmar({titulo:'Excluir conta', texto:`Isso apaga a conta de <b>${esc(u.nome)}</b> (${esc(u.email)}). Não dá para desfazer. O histórico de pagamentos é mantido.`, rotulo:'Excluir conta', perigo:true, digitar:'EXCLUIR'})) return; await api('/usuarios/' + u.id, 'DELETE'); aviso('Conta excluída.'); }
      j.fechar(); telaAtual();
    } catch (e) { aviso(e.message); }
  }
  function formPlano(u, j) {
    j.fechar();
    const k = janela(`<h2>Liberar plano · ${esc(u.nome)}</h2>
      <p class="muted">Os dias são somados à validade atual${u.pago ? ' (' + data(u.pagoAte) + ')' : ''}.</p>
      <div class="g2"><label class="f"><span>Tipo</span><select id="fTipo"><option value="cortesia">Cortesia (não conta como receita)</option><option value="manual">Pagamento recebido por fora</option></select></label>
      <label class="f"><span>Dias</span><input id="fDias" type="number" min="1" max="3650" value="30"></label></div>
      <label class="f" id="fValW" hidden><span>Valor recebido (R$)</span><input id="fVal" type="number" min="0" step="0.01" inputmode="decimal"></label>
      <label class="f"><span>Motivo (fica no registro)</span><input id="fMot" maxlength="200" placeholder="Ex.: cliente parceiro, Pix direto, teste"></label>
      <div class="m-rod"><button class="btn sec" type="button" id="fNao">Cancelar</button><button class="btn" type="button" id="fOk">Liberar</button></div>`);
    k.querySelector('#fTipo').onchange = e => k.querySelector('#fValW').hidden = e.target.value !== 'manual';
    k.querySelector('#fNao').onclick = () => k.fechar();
    k.querySelector('#fOk').onclick = async () => {
      const b = k.querySelector('#fOk'); b.disabled = true;
      try { await api(`/usuarios/${u.id}/plano`, 'POST', {tipo:k.querySelector('#fTipo').value, dias:+k.querySelector('#fDias').value, valor:+k.querySelector('#fVal').value, motivo:k.querySelector('#fMot').value}); k.fechar(); aviso('Plano liberado.'); telaAtual(); }
      catch (e) { k.erro(e.message); b.disabled = false; }
    };
  }

  /* ---------- pagamentos ---------- */
  async function telaPagamentos() {
    const f = filtros.pagamentos;
    if (!$('#pBusca')) {
      main.innerHTML = `<h1>Pagamentos</h1><div class="barra-filtros"><input class="in" id="pBusca" type="search" placeholder="Buscar por usuário, e-mail ou ID" value="${esc(f.busca)}">
        <select class="in" id="pOrigem" aria-label="Origem">${[['todos', 'Todas as origens'], ['mercadopago', 'Mercado Pago'], ['manual', 'Manual'], ['cortesia', 'Cortesia'], ['teste', 'Teste']].map(([v, t]) => `<option value="${v}" ${f.origem === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div><div id="pLista"></div>`;
      $('#pBusca').addEventListener('input', debounce(e => { f.busca = e.target.value; telaPagamentos(); }, 300));
      $('#pOrigem').addEventListener('change', e => { f.origem = e.target.value; telaPagamentos(); });
    }
    const r = await api(`/pagamentos?busca=${encodeURIComponent(f.busca)}&origem=${f.origem}`);
    $('#pLista').innerHTML = r.itens.length ? `<div class="tab-wrap"><table><thead><tr><th>Data</th><th>Usuário</th><th>Origem</th><th>Dias</th><th class="n">Valor</th><th>ID</th></tr></thead><tbody>${r.itens.map(p => `<tr><td>${dataHora(p.em)}</td><td class="quebra"><b>${esc(p.usuario)}</b><small>${esc(p.email)}</small></td><td class="quebra">${esc(ORIGEM[p.origem] || p.origem)}${p.motivo ? `<small>${esc(p.motivo)}${p.admin ? ' · ' + esc(p.admin) : ''}</small>` : ''}</td><td>${p.dias}</td><td class="n">${p.valor ? R$(p.valor) : '—'}</td><td><small>${esc(String(p.id).slice(0, 18))}</small></td></tr>`).join('')}</tbody></table></div><div class="pag"><span>${r.total} pagamento${r.total === 1 ? '' : 's'}${r.total > r.itens.length ? ' (mostrando os ' + r.itens.length + ' mais recentes)' : ''} · receita ${R$(r.somaReceita)}</span></div>` : '<div class="tab-wrap"><p class="vazio-tab">Nenhum pagamento encontrado.</p></div>';
  }

  /* ---------- registro ---------- */
  async function telaLog() {
    const r = await api('/log');
    main.innerHTML = `<h1>Registro de ações</h1>` + (r.itens.length ? `<div class="tab-wrap"><table><thead><tr><th>Quando</th><th>Administrador</th><th>Ação</th><th>Usuário</th><th>Detalhe</th></tr></thead><tbody>${r.itens.map(l => `<tr><td>${dataHora(l.em)}</td><td>${esc(l.admin)}</td><td>${esc(l.acao)}</td><td>${esc(l.alvo)}</td><td class="quebra">${esc(l.detalhe)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="tab-wrap"><p class="vazio-tab">Nenhuma ação registrada ainda.</p></div>');
  }

  /* ---------- navegação ---------- */
  const TELAS = {resumo:telaResumo, usuarios:telaUsuarios, pagamentos:telaPagamentos, log:telaLog};
  async function telaAtual() { try { await TELAS[aba](); } catch (e) { main.innerHTML = `<p class="m-erro">${esc(e.message)}</p>`; } }
  function ir(a) { aba = a; document.querySelectorAll('#admAbas button').forEach(b => b.setAttribute('aria-selected', b.dataset.aba === a)); main.innerHTML = '<p class="muted">Carregando…</p>'; history.replaceState(null, '', '#' + a); telaAtual(); }
  document.querySelectorAll('#admAbas button').forEach(b => b.addEventListener('click', () => ir(b.dataset.aba)));
  if (window.CE_DEMO_ADMIN) { souPrincipal = true; $('#admQuem').textContent = 'admin@demo.com (demonstração)'; const v = document.querySelector('.adm-top a.btn'); if (v) v.addEventListener('click', e => { e.preventDefault(); try { if (parent !== window) return parent.postMessage('ce-fechar-admin', '*'); } catch (x) {} location.href = 'index.html'; }); const cv = () => document.querySelector('a[href="/api/admin/usuarios.csv"]'); document.addEventListener('click', e => { const a = e.target.closest('a[href="/api/admin/usuarios.csv"]'); if (a) { e.preventDefault(); aviso('A exportação em CSV funciona no servidor real.'); } }); }
  else fetch('/api/me', {credentials:'same-origin'}).then(r => r.ok ? r.json() : null).then(u => { if (u) { $('#admQuem').textContent = u.email; souPrincipal = !!u.principal; } }).catch(() => {});
  ir(TELAS[location.hash.slice(1)] ? location.hash.slice(1) : 'resumo');
})();
