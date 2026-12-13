"use strict";
/* Painel admin em modo DEMONSTRAÇÃO: simula /api/admin/* no navegador, com dados de exemplo. Só ativa se config.js tiver demo:true. */
(function () {
  if (!(window.CE_CONFIG && window.CE_CONFIG.demo)) return;
  const K = 'ce-demo-admin-v1', DIA = 864e5, PRECO = 49.9, DIAS = 30;
  const agora = () => Date.now();
  function semente() {
    const n = agora(), u = (id, nome, tel, cad, ate, login) => ({id, nome, email:id + '@exemplo.com', telefone:tel, criado:n - cad * DIA, ultimoLogin:n - login * DIA, pagoAte:ate ? n + ate * DIA : 0, bloqueado:false, papel:'usuario'});
    const us = [u('ana', 'Ana Beatriz Lima', '(87) 99911-2233', 62, 21, 1), u('bruno', 'Bruno Carvalho', '(87) 98877-6655', 48, 3, 2), u('carla', 'Carla Menezes', '(81) 99123-4567', 75, -9, 12), u('davi', 'Davi Nascimento', '(87) 99000-1122', 6, 0, 5), u('elisa', 'Elisa Ferraz', '(83) 98765-4321', 33, 24, 0), u('fabio', 'Fábio Albuquerque', '(87) 99654-3210', 90, -40, 40), u('gisele', 'Gisele Torres', '(81) 98888-1234', 2, 0, 2), u('hugo', 'Hugo Pereira', '(87) 99777-8899', 20, 9, 3)];
    const pg = {}, add = (id, uid, ant, origem, valor, motivo) => pg[id] = {userId:uid, em:n - ant * DIA, dias:DIAS, valor, origem, ...(motivo ? {motivo, admin:'admin@demo.com'} : {})};
    add('MP-1001', 'ana', 9, 'mercadopago', PRECO); add('MP-1002', 'bruno', 27, 'mercadopago', PRECO); add('MP-1003', 'carla', 39, 'mercadopago', PRECO); add('MP-1004', 'carla', 69, 'mercadopago', PRECO);
    add('MP-1005', 'elisa', 6, 'mercadopago', PRECO); add('MP-1006', 'fabio', 70, 'mercadopago', PRECO); add('manual-1', 'hugo', 21, 'manual', 30, 'Pix direto'); add('cortesia-1', 'ana', 40, 'cortesia', 0, 'cliente parceiro');
    return {usuarios:Object.fromEntries(us.map(x => [x.id, x])), pagamentos:pg, log:[{em:n - 21 * DIA, admin:'admin@demo.com', acao:'Pagamento manual', alvo:'hugo@exemplo.com', detalhe:'30 dias · R$ 30,00 · Pix direto'}]};
  }
  let S; try { S = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  if (!S || !S.usuarios) S = semente();
  const salvar = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} };
  const conta = p => p.origem === 'mercadopago' || p.origem === 'manual';
  const ultimoPag = id => Object.values(S.pagamentos).filter(p => p.userId === id && conta(p)).sort((x, y) => y.em - x.em)[0] || null;
  const situacaoDe = u => { if (!u.pagoAte) return 'nunca'; if (u.pagoAte > agora()) return u.pagoAte - agora() < 7 * DIA ? 'vencendo' : 'emdia'; return 'atrasado'; };
  const res = u => ({situacao:situacaoDe(u), diasRestantes:u.pagoAte ? Math.ceil((u.pagoAte - agora()) / DIA) : null, ultimoPagamento:(ultimoPag(u.id) || {}).em || null, ultimoValor:(ultimoPag(u.id) || {}).valor || 0, id:u.id, nome:u.nome, email:u.email, telefone:u.telefone, criado:u.criado, ultimoLogin:u.ultimoLogin || null, pagoAte:u.pagoAte || 0, pago:u.pagoAte > agora(), bloqueado:!!u.bloqueado, papel:u.papel, principal:false});
  const pagsDe = id => Object.entries(S.pagamentos).filter(([, p]) => p.userId === id).map(([pid, p]) => ({id:pid, ...p})).sort((x, y) => y.em - x.em);
  const det = u => ({...res(u), pagamentos:pagsDe(u.id)});
  const erro = m => { const e = new Error(m); throw e; };
  const reg = (acao, u, detalhe) => { S.log.push({em:agora(), admin:'admin@demo.com', acao, alvo:u.email, detalhe:detalhe || ''}); };

  window.CE_DEMO_ADMIN = async function (caminho, metodo, corpo) {
    metodo = metodo || 'GET'; corpo = corpo || {};
    const [rota, qs] = caminho.split('?'), q = new URLSearchParams(qs || ''), us = Object.values(S.usuarios), ps = Object.values(S.pagamentos);
    let m;
    if (rota === '/resumo') {
      const ini = new Date(); ini.setDate(1); ini.setHours(0, 0, 0, 0); const n = agora();
      const pagos = us.filter(u => u.pagoAte > n), jaCompraram = new Set(ps.filter(conta).map(p => p.userId)).size;
      const semanas = Array.from({length:8}, (_, i) => { const fim = n - (7 - i) * 7 * DIA, com = fim - 7 * DIA, v = ps.filter(p => conta(p) && p.em > com && p.em <= fim); return {ate:fim, cadastros:us.filter(u => u.criado > com && u.criado <= fim).length, vendas:v.length, receita:v.reduce((s, p) => s + p.valor, 0)}; });
      return {usuarios:us.length, pagos:pagos.length, gratis:us.length - pagos.length, bloqueados:us.filter(u => u.bloqueado).length, vencendo7:us.filter(u => situacaoDe(u) === 'vencendo').length, vencidos:us.filter(u => situacaoDe(u) === 'atrasado').length,
        receitaMes:ps.filter(p => conta(p) && p.em >= ini.getTime()).reduce((s, p) => s + p.valor, 0), receitaTotal:ps.filter(conta).reduce((s, p) => s + p.valor, 0), vendasTotal:ps.filter(conta).length, conversao:us.length ? jaCompraram / us.length : 0,
        cadastros7:us.filter(u => n - u.criado < 7 * DIA).length, semanas, oferta:{nome:'Pro', precoTexto:'R$ 49,90', dias:DIAS}};
    }
    if (rota === '/usuarios' && metodo === 'GET') {
      const b = (q.get('busca') || '').trim().toLowerCase(), f = q.get('filtro') || 'todos', bd = b.replace(/\D/g, '');
      let l = us.filter(u => !b || u.nome.toLowerCase().includes(b) || u.email.includes(b) || (bd.length >= 3 && u.telefone.replace(/\D/g, '').includes(bd)));
      if (f === 'emdia') l = l.filter(u => u.pagoAte > agora()); else if (f === 'vencendo' || f === 'atrasados' || f === 'nunca') l = l.filter(u => situacaoDe(u) === ({vencendo:'vencendo', atrasados:'atrasado', nunca:'nunca'})[f]); else if (f === 'bloqueados') l = l.filter(u => u.bloqueado);
      l.sort((x, y) => y.criado - x.criado);
      const por = 25, pagina = Math.max(1, +q.get('pagina') || 1);
      return {total:l.length, pagina, paginas:Math.max(1, Math.ceil(l.length / por)), itens:l.slice((pagina - 1) * por, pagina * por).map(res)};
    }
    if (rota === '/pagamentos') {
      const b = (q.get('busca') || '').trim().toLowerCase(), o = q.get('origem') || 'todos';
      let l = Object.entries(S.pagamentos).map(([id, p]) => { const u = S.usuarios[p.userId]; return {id, ...p, usuario:u ? u.nome : '(conta excluída)', email:u ? u.email : ''}; });
      if (o !== 'todos') l = l.filter(p => p.origem === o);
      if (b) l = l.filter(p => p.usuario.toLowerCase().includes(b) || p.email.includes(b) || p.id.toLowerCase().includes(b));
      l.sort((x, y) => y.em - x.em);
      return {total:l.length, itens:l.slice(0, 300), somaReceita:l.filter(conta).reduce((s, p) => s + p.valor, 0)};
    }
    if (rota === '/log') return {itens:S.log.slice(-300).reverse()};
    if (!(m = rota.match(/^\/usuarios\/([^/]+)(?:\/(plano|cancelar-plano|bloquear|senha|admin))?$/))) erro('Não encontrado.');
    const u = S.usuarios[decodeURIComponent(m[1])]; if (!u) erro('Usuário não encontrado.');
    const acao = m[2];
    if (!acao && metodo === 'GET') return det(u);
    if (!acao && metodo === 'DELETE') { reg('Excluiu a conta', u, u.nome); delete S.usuarios[u.id]; salvar(); return {ok:true}; }
    if (acao === 'plano') {
      const dias = Math.round(+corpo.dias), tipo = corpo.tipo === 'manual' ? 'manual' : 'cortesia', motivo = String(corpo.motivo || '').trim(), valor = tipo === 'manual' ? Math.max(0, +corpo.valor || 0) : 0;
      if (!(dias >= 1 && dias <= 3650)) erro('Informe de 1 a 3650 dias.'); if (!motivo) erro('Informe o motivo.'); if (tipo === 'manual' && !(valor > 0)) erro('Informe o valor recebido.');
      S.pagamentos[tipo + '-' + Math.random().toString(36).slice(2, 8)] = {userId:u.id, em:agora(), dias, valor, origem:tipo, motivo, admin:'admin@demo.com'};
      u.pagoAte = Math.max(agora(), u.pagoAte || 0) + dias * DIA;
      reg(tipo === 'manual' ? 'Pagamento manual' : 'Cortesia', u, `${dias} dias${valor ? ' · ' + valor.toLocaleString('pt-BR', {style:'currency', currency:'BRL'}) : ''} · ${motivo}`); salvar(); return det(u);
    }
    if (acao === 'admin') {
      const quer = !!corpo.admin;
      if (quer && u.bloqueado) erro('Desbloqueie a conta antes de torná-la administradora.');
      if (quer === (u.papel === 'admin')) erro(quer ? 'Esta conta já é administradora.' : 'Esta conta não é administradora.');
      u.papel = quer ? 'admin' : 'usuario'; reg(quer ? 'Promoveu a administrador' : 'Removeu de administrador', u); salvar(); return det(u);
    }
    if (acao === 'cancelar-plano') { u.pagoAte = 0; reg('Cancelou o plano', u); salvar(); return det(u); }
    if (acao === 'bloquear') { u.bloqueado = !!corpo.bloqueado; reg(u.bloqueado ? 'Bloqueou a conta' : 'Desbloqueou a conta', u); salvar(); return det(u); }
    if (acao === 'senha') { reg('Redefiniu a senha', u); salvar(); return {senhaProvisoria:'Demo' + Math.random().toString(36).slice(2, 8)}; }
  };
  window.CE_DEMO_ADMIN.reiniciar = () => { try { localStorage.removeItem(K); } catch (e) {} };
})();
