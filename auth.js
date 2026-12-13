"use strict";
/* Cadastro e login do Corte Exato.
   Com servidor: usa a API (/api/*) e cookie de sessão.
   Modo demo (config.js, demo:true): tudo fica simulado no navegador, só para visualizar. */
(function () {
  const CFG = window.CE_CONFIG || {}, DEMO = !!CFG.demo;
  const $a = id => document.getElementById(id);
  const normEmail = e => String(e || '').trim().toLowerCase();
  const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

  /* ---------- servidor ---------- */
  async function chamar(caminho, corpo) {
    let r;
    try { r = await fetch(caminho, {method:corpo === undefined ? 'GET' : 'POST', credentials:'same-origin', headers:corpo === undefined ? {} : {'content-type':'application/json'}, body:corpo === undefined ? undefined : JSON.stringify(corpo)}); }
    catch (e) { throw new Error('Sem conexão com o servidor. Tente de novo.'); }
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok) { const er = new Error((j && j.erro) || 'Erro no servidor (' + r.status + ').'); er.status = r.status; throw er; }
    return j;
  }
  const Remoto = {
    async me() { try { return await chamar('/api/me'); } catch (e) { if (e.status === 401) return null; throw e; } },
    cadastrar: d => chamar('/api/cadastro', d),
    entrar: d => chamar('/api/login', d),
    sair: () => chamar('/api/logout', {}).catch(() => {}),
    checkout: () => chamar('/api/checkout', {}),
  };

  /* ---------- demonstração (só no navegador) ---------- */
  const K_USR = 'ce-usuarios-v2', K_SES = 'ce-sessao-v2';
  const ler = (k, pad) => { try { return JSON.parse(localStorage.getItem(k)) ?? pad; } catch (e) { return pad; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  async function hash(senha, sal) {
    const dados = new TextEncoder().encode(sal + '|' + senha);
    if (window.crypto && crypto.subtle) {
      try { return 'p' + Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', dados))).map(b => b.toString(16).padStart(2, '0')).join(''); } catch (e) {}
    }
    let h = 5381; for (const b of dados) h = (Math.imul(h, 33) ^ b) >>> 0; return 'f' + h.toString(16);
  }
  const salNovo = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
  const ofertaDemo = () => Object.assign({nome:'Pro', precoTexto:'R$ 49,90', dias:30, limiteGratis:2}, CFG.oferta || {});
  const visao = u => ({papel:normEmail(u.email) === normEmail(CFG.adminEmail) ? 'admin' : 'usuario', nome:u.nome, email:u.email, telefone:u.telefone, plano:{pago:!!u.pagoAte && u.pagoAte > Date.now(), ate:u.pagoAte || null}, oferta:ofertaDemo()});
  const Local = {
    async me() { const s = ler(K_SES, null), us = ler(K_USR, {}); return s && us[s.email] ? visao({email:s.email, ...us[s.email]}) : null; },
    async cadastrar({nome, telefone, email, senha}) {
      const us = ler(K_USR, {});
      if (us[email]) throw new Error('Este e-mail já está cadastrado. Entre com a sua senha.');
      const sal = salNovo(); us[email] = {nome, telefone, sal, hash:await hash(senha, sal), criado:Date.now(), pagoAte:0};
      if (!gravar(K_USR, us)) throw new Error('Não foi possível salvar o cadastro neste navegador.');
      gravar(K_SES, {email}); return visao({email, ...us[email]});
    },
    async entrar({email, senha}) {
      const us = ler(K_USR, {}), u = us[email];
      if (!u || u.hash !== await hash(senha, u.sal)) throw new Error('E-mail ou senha incorretos.');
      gravar(K_SES, {email}); return visao({email, ...u});
    },
    async sair() { try { localStorage.removeItem(K_SES); } catch (e) {} },
    async checkout() {
      const s = ler(K_SES, null), us = ler(K_USR, {}); if (!s || !us[s.email]) throw new Error('Faça login de novo.');
      const base = Math.max(Date.now(), us[s.email].pagoAte || 0); us[s.email].pagoAte = base + ofertaDemo().dias * 86400000; gravar(K_USR, us);
      return {simulado:true};
    },
  };
  const B = DEMO ? Local : Remoto;

  /* ---------- tela ---------- */
  let modo = 'entrar', appCarregado = false;
  function mostrarTela(on) { $a('authTela').hidden = !on; document.body.classList.toggle('auth-aberta', on); }
  function msg(t, ok) { const m = $a('authMsg'); m.textContent = t || ''; m.className = 'auth-msg' + (ok ? ' ok' : ''); m.hidden = !t; }
  function aplicarModo() {
    const cad = modo === 'cadastrar';
    $a('authTitulo').textContent = cad ? 'Criar sua conta' : 'Entrar';
    $a('authSub').textContent = cad ? 'Preencha seus dados para acessar o Corte Exato.' : 'Entre com o seu e-mail e senha.';
    $a('authEnviar').textContent = cad ? 'Cadastrar' : 'Entrar';
    $a('authConf').hidden = !cad; $a('authNomeW').hidden = !cad; $a('authTelW').hidden = !cad;
    $a('authSenha').autocomplete = cad ? 'new-password' : 'current-password';
    $a('authTroca').innerHTML = cad ? 'Já tem conta? <button type="button" id="authLink">Entrar</button>' : 'Ainda não tem conta? <button type="button" id="authLink">Cadastre-se</button>';
    $a('authLink').onclick = () => { modo = cad ? 'entrar' : 'cadastrar'; msg(''); aplicarModo(); };
  }
  function carregarScript(src) { return new Promise((ok, erro) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => erro(new Error('Falha ao carregar ' + src)); document.body.appendChild(s); }); }

  async function entrarNoApp(user) {
    mostrarTela(false);
    CE.definir(user, B);
    if (appCarregado) return;
    appCarregado = true;
    try { await carregarScript('app.js'); }
    catch (e) { appCarregado = false; mostrarTela(true); msg('Não foi possível carregar o app. Entre de novo.'); return; }
    colocarBarra(user);
    confirmarRetornoPagamento();
  }
  function colocarBarra(user) {
    const topo = document.querySelector('header.top'), ref = $a('btnNovoTopo');
    if (!topo || $a('btnSair')) return;
    const plano = document.createElement('button');
    plano.id = 'btnPlano'; plano.type = 'button'; plano.className = 'btn sec peq';
    plano.onclick = () => CE.abrirPaywall('');
    const sair = document.createElement('button');
    sair.id = 'btnSair'; sair.type = 'button'; sair.className = 'btn sec peq'; sair.textContent = 'Sair';
    sair.title = 'Sair da conta ' + (user.nome ? user.nome + ' (' + user.email + ')' : user.email);
    sair.onclick = async () => { await B.sair(); location.href = location.pathname; };
    if (user.papel === 'admin') { const ad = document.createElement('a'); ad.id = 'btnAdmin'; ad.className = 'btn sec peq'; ad.href = DEMO ? 'admin.html' : '/admin'; ad.textContent = 'Admin'; if (DEMO) ad.addEventListener('click', e => { e.preventDefault(); abrirAdminDemo(); }); topo.insertBefore(ad, ref); }
    topo.insertBefore(plano, ref); topo.insertBefore(sair, ref);
    CE.atualizarBadge();
  }
  function abrirAdminDemo() {
    const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;z-index:400;background:#fff';
    f.innerHTML = '<iframe src="admin.html" title="Painel administrativo (demonstração)" style="border:0;width:100%;height:100%"></iframe>';
    document.body.appendChild(f);
    const fim = e => { if (e.data === 'ce-fechar-admin') { f.remove(); window.removeEventListener('message', fim); } };
    window.addEventListener('message', fim);
  }
  /* volta do Mercado Pago: a confirmação chega por webhook e pode demorar alguns segundos */
  async function confirmarRetornoPagamento() {
    if (!/[?&]pago=/.test(location.search)) return;
    history.replaceState(null, '', location.pathname);
    for (let i = 0; i < 12 && !CE.pago(); i++) { await new Promise(r => setTimeout(r, 2500)); await CE.atualizar(); }
    if (CE.pago()) { CE.abrirPaywall(''); }
    else alert('Pagamento ainda não confirmado. Se você pagou com Pix ou boleto, o plano é liberado assim que o banco confirmar. Recarregue a página em alguns minutos.');
  }

  async function enviar(ev) {
    ev.preventDefault();
    const email = normEmail($a('authEmail').value), senha = $a('authSenha').value;
    const nome = $a('authNome').value.trim().replace(/\s+/g, ' '), telefone = $a('authTel').value.trim(), digTel = telefone.replace(/\D/g, '');
    if (modo === 'cadastrar') {
      if (nome.length < 2) return msg('Digite o seu nome.');
      if (digTel.length < 10 || digTel.length > 13) return msg('Digite um telefone válido, com DDD.');
    }
    if (!emailOk(email)) return msg('Digite um e-mail válido.');
    if (senha.length < 6) return msg('A senha precisa ter pelo menos 6 caracteres.');
    if (modo === 'cadastrar' && senha !== $a('authConf').querySelector('input').value) return msg('As senhas não são iguais.');
    $a('authEnviar').disabled = true;
    try {
      const user = modo === 'cadastrar' ? await B.cadastrar({nome, telefone, email, senha}) : await B.entrar({email, senha});
      gravar('ce-ja-entrou', true);
      await entrarNoApp(user);
    } catch (e) { msg(e.message); }
    finally { $a('authEnviar').disabled = false; }
  }

  document.addEventListener('DOMContentLoaded', async () => {
    $a('authForm').addEventListener('submit', enviar);
    $a('authVer').addEventListener('change', e => { $a('authSenha').type = $a('authConf').querySelector('input').type = e.target.checked ? 'text' : 'password'; });
    $a('authTel').addEventListener('input', e => {
      const d = e.target.value.replace(/\D/g, '').slice(0, 11);
      e.target.value = d.length > 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
    });
    let user = null;
    try { user = await B.me(); } catch (e) { modo = 'entrar'; aplicarModo(); mostrarTela(true); return msg(e.message); }
    if (user) return entrarNoApp(user);
    modo = ler('ce-ja-entrou', false) || (DEMO && Object.keys(ler(K_USR, {})).length) ? 'entrar' : 'cadastrar';
    aplicarModo(); mostrarTela(true);
    if (DEMO) { const d = document.createElement('p'); d.className = 'muted small'; d.style.cssText = 'text-align:center;margin:12px 0 0'; d.textContent = 'Demonstração: para ver o painel do administrador, cadastre-se com o e-mail ' + CFG.adminEmail + '.'; $a('authForm').appendChild(d); }
  });
})();
