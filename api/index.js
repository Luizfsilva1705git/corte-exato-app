'use strict';
/* Servidor do Corte Exato: contas, plano pago e cobrança pelo Mercado Pago (Checkout Pro).
   Dependência única: express. Dados: em data/db.json (servidor comum) ou em Redis/Upstash (Vercel). */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');

/* ---------- configuração (.env) ---------- */
(function carregarEnv() {
  const f = path.join(__dirname, '.env');
  if (!fs.existsSync(f)) return;
  for (const l of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !l.trim().startsWith('#') && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
})();
const E = process.env;
const PORT = +E.PORT || 3000;
const BASE_URL = (E.BASE_URL || (E.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + E.VERCEL_PROJECT_PRODUCTION_URL : `http://localhost:${PORT}`)).replace(/\/+$/, '');
const SECRET = E.SESSION_SECRET || '';
const MP_TOKEN = E.MP_ACCESS_TOKEN || '';
const MP_WEBHOOK_SECRET = E.MP_WEBHOOK_SECRET || '';
const MODO_TESTE = E.MODO_TESTE === '1';
const ADMIN_EMAIL = String(E.ADMIN_EMAIL || '').trim().toLowerCase();
const MP_API = (E.MP_API || 'https://api.mercadopago.com').replace(/\/+$/, '');
const PLANO = {nome:E.PLANO_NOME || 'Pro', preco:+(E.PLANO_PRECO || 49.9), dias:+(E.PLANO_DIAS || 30), limiteGratis:+(E.LIMITE_PROJETOS_GRATIS || 2)};
PLANO.precoTexto = PLANO.preco.toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const PUBLIC = path.join(__dirname, '..', 'public');
const PRIVADO = fs.existsSync(path.join(__dirname, '..', 'private')) ? path.join(__dirname, '..', 'private') : PUBLIC;   // na Vercel: app.js e painel ficam fora do que é público
let EMBUTIDOS = {}; try { EMBUTIDOS = require('./_privado.js'); } catch (e) {}    // Vercel: arquivos privados embutidos no próprio código (a função é empacotada num arquivo só)
const enviarPrivado = (res, nome) => EMBUTIDOS[nome] ? res.type(path.extname(nome)).send(EMBUTIDOS[nome]) : res.sendFile(path.join(PRIVADO, nome));
const DB_FILE = path.join(__dirname, 'data', 'db.json');
const HTTPS = BASE_URL.startsWith('https://');

if (SECRET.length < 16 || SECRET.startsWith('troque')) { const m = 'Defina SESSION_SECRET (mínimo 16 caracteres).'; if (E.VERCEL) throw new Error(m); console.error(m); process.exit(1); }
if (!MP_TOKEN && !MODO_TESTE) console.warn('Aviso: MP_ACCESS_TOKEN vazio e MODO_TESTE=0. Os pagamentos vão falhar até você preencher o .env.');
if (!HTTPS && !MODO_TESTE && !/localhost|127\.0\.0\.1/.test(BASE_URL)) console.warn('Aviso: BASE_URL sem https. O Mercado Pago exige https para retorno e webhook.');

/* ---------- banco de dados ----------
   Servidor comum: um arquivo (data/db.json).
   Vercel (sem disco): Redis do Upstash, via REST. Cada requisição carrega os dados; as que escrevem
   pegam uma trava, e só as linhas que mudaram são gravadas antes da resposta sair. */
const {AsyncLocalStorage} = require('async_hooks');
const REDIS_URL = (E.UPSTASH_REDIS_REST_URL || E.KV_REST_API_URL || '').replace(/\/+$/, '');
const REDIS_TOKEN = E.UPSTASH_REDIS_REST_TOKEN || E.KV_REST_API_TOKEN || '';
const MODO_REDIS = !!(REDIS_URL && REDIS_TOKEN);
if (E.VERCEL && !MODO_REDIS) throw new Error('Na Vercel, conecte um banco Upstash Redis ao projeto (veja o LEIA-ME-VERCEL.md).');

const contexto = new AsyncLocalStorage();
let dbArquivo = {usuarios:{}, pagamentos:{}, log:[]};
const atual = () => { const s = contexto.getStore(); return s ? s.db : dbArquivo; };
const db = new Proxy({}, {get:(_, k) => atual()[k], set:(_, k, v) => { atual()[k] = v; return true; }, has:(_, k) => k in atual(), ownKeys:() => Reflect.ownKeys(atual()), getOwnPropertyDescriptor:(_, k) => Reflect.getOwnPropertyDescriptor(atual(), k)});

if (!MODO_REDIS) try { dbArquivo = Object.assign(dbArquivo, JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))); } catch (e) {}
let gravando = Promise.resolve();
function salvar() {
  if (MODO_REDIS) return Promise.resolve();            // no Redis, a gravação acontece sozinha antes da resposta sair
  const dados = JSON.stringify(dbArquivo);
  gravando = gravando.then(async () => {
    fs.mkdirSync(path.dirname(DB_FILE), {recursive:true});
    const tmp = DB_FILE + '.tmp';
    await fs.promises.writeFile(tmp, dados); await fs.promises.rename(tmp, DB_FILE);
  }).catch(e => console.error('Falha ao gravar o banco:', e.message));
  return gravando;
}

async function redis(cmds, rota) {
  const r = await fetch(REDIS_URL + (rota || '/pipeline'), {method:'POST', headers:{authorization:'Bearer ' + REDIS_TOKEN, 'content-type':'application/json'}, body:JSON.stringify(cmds)});
  if (!r.ok) throw new Error('Redis respondeu ' + r.status);
  return (await r.json()).map(x => { if (x.error) throw new Error('Redis: ' + x.error); return x.result; });
}
const K_USR = 'ce:usuarios', K_PAG = 'ce:pagamentos', K_LOG = 'ce:log', K_TRAVA = 'ce:trava';
async function carregarRedis() {
  const [u, p, l] = await redis([['HGETALL', K_USR], ['HGETALL', K_PAG], ['GET', K_LOG]]);
  const par = x => { const o = {}, s = {}; for (const [k, v] of Array.isArray(x) ? Array.from({length:Math.floor(x.length / 2)}, (_, i) => [x[2 * i], x[2 * i + 1]]) : Object.entries(x || {})) { s[k] = typeof v === 'string' ? v : JSON.stringify(v); o[k] = JSON.parse(s[k]); } return [o, s]; };
  const [usuarios, su] = par(u), [pagamentos, sp] = par(p);
  return {db:{usuarios, pagamentos, log:l ? JSON.parse(l) : []}, snap:{u:su, p:sp, l:l || '[]'}};
}
async function gravarRedis(c) {
  const cmds = [];
  for (const [chave, obj, s] of [[K_USR, c.db.usuarios, c.snap.u], [K_PAG, c.db.pagamentos, c.snap.p]]) {
    const set = []; for (const [id, v] of Object.entries(obj)) { const j = JSON.stringify(v); if (s[id] !== j) set.push(id, j); }
    const del = Object.keys(s).filter(id => !(id in obj));
    if (set.length) cmds.push(['HSET', chave, ...set]);
    if (del.length) cmds.push(['HDEL', chave, ...del]);
  }
  const l = JSON.stringify(c.db.log || []); if (l !== c.snap.l) cmds.push(['SET', K_LOG, l]);
  if (cmds.length) await redis(cmds, '/multi-exec');
}
async function pegarTrava() {
  const tok = crypto.randomUUID(), fim = Date.now() + 8000;
  for (;;) {
    const [r] = await redis([['SET', K_TRAVA, tok, 'NX', 'PX', 20000]]);
    if (r === 'OK') return tok;
    if (Date.now() > fim) throw Object.assign(new Error('ocupado'), {status:503});
    await new Promise(ok => setTimeout(ok, 60 + Math.random() * 100));
  }
}
const soltarTrava = tok => redis([['EVAL', "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end", 1, K_TRAVA, tok]]).catch(() => {});

/* ---------- senhas e sessão ---------- */
const scrypt = (senha, sal) => new Promise((ok, erro) => crypto.scrypt(senha, sal, 64, (e, k) => e ? erro(e) : ok(k.toString('hex'))));
const b64 = b => Buffer.from(b).toString('base64url');
function assinar(payload) { const p = b64(JSON.stringify(payload)); return p + '.' + crypto.createHmac('sha256', SECRET).update(p).digest('base64url'); }
function verificar(tok) {
  if (!tok || !tok.includes('.')) return null;
  const [p, s] = tok.split('.'), esperado = crypto.createHmac('sha256', SECRET).update(p).digest('base64url');
  const a = Buffer.from(s), b = Buffer.from(esperado);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { const d = JSON.parse(Buffer.from(p, 'base64url').toString()); return d.exp > Date.now() ? d : null; } catch (e) { return null; }
}
const cookies = req => Object.fromEntries((req.headers.cookie || '').split(';').map(c => c.trim().split(/=(.*)/s)).filter(x => x[0]).map(x => [x[0], decodeURIComponent(x[1] || '')]));
const SESSAO_DIAS = 30;
function abrirSessao(res, id) {
  const tok = assinar({id, exp:Date.now() + SESSAO_DIAS * 864e5});
  res.setHeader('Set-Cookie', `ce_sessao=${encodeURIComponent(tok)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSAO_DIAS * 86400}${HTTPS ? '; Secure' : ''}`);
}
const usuarioDe = req => { const d = verificar(cookies(req).ce_sessao); const u = d && db.usuarios[d.id]; return u && !u.bloqueado ? u : null; };
const ehAdmin = u => !!u && (u.papel === 'admin' || (ADMIN_EMAIL && u.email === ADMIN_EMAIL));
const ehPrincipal = u => !!u && !!ADMIN_EMAIL && u.email === ADMIN_EMAIL;   // dono do sistema: único que promove/remove administradores
const exigeAdmin = (req, res, next) => { const u = usuarioDe(req); if (!ehAdmin(u)) return res.status(403).json({erro:'Acesso restrito a administradores.'}); req.usuario = u; next(); };
const exigeLogin = (req, res, next) => { const u = usuarioDe(req); if (!u) return res.status(401).json({erro:'Faça login para continuar.'}); req.usuario = u; next(); };
const visao = u => ({papel:ehAdmin(u) ? 'admin' : 'usuario', principal:ehPrincipal(u), nome:u.nome, email:u.email, telefone:u.telefone, plano:{pago:!!u.pagoAte && u.pagoAte > Date.now(), ate:u.pagoAte || null}, oferta:{nome:PLANO.nome, precoTexto:PLANO.precoTexto, dias:PLANO.dias, limiteGratis:PLANO.limiteGratis}});

/* limite simples de tentativas por IP (em memória; no Redis quando disponível) */
const tentativas = new Map();
function limite(maxPorJanela, janelaMs) {
  return async (req, res, next) => {
    const k = req.ip + req.path;
    if (MODO_REDIS) {
      try {
        const chave = 'ce:rl:' + k, [n] = await redis([['INCR', chave]]);
        if (n === 1) await redis([['PEXPIRE', chave, janelaMs]]);
        if (n > maxPorJanela) return res.status(429).json({erro:'Muitas tentativas. Aguarde alguns minutos.'});
      } catch (e) { console.error('Limite de tentativas indisponível:', e.message); }
      return next();
    }
    const agora = Date.now(), l = (tentativas.get(k) || []).filter(t => agora - t < janelaMs);
    if (l.length >= maxPorJanela) return res.status(429).json({erro:'Muitas tentativas. Aguarde alguns minutos.'});
    l.push(agora); tentativas.set(k, l); next();
  };
}
setInterval(() => { const agora = Date.now(); for (const [k, l] of tentativas) if (!l.some(t => agora - t < 3600e3)) tentativas.delete(k); }, 600e3).unref();

/* ---------- liberar plano ---------- */
function liberarPlano(userId, dias, idPagamento, extra) {
  const u = db.usuarios[userId];
  if (!u) return false;
  if (idPagamento) { if (db.pagamentos[idPagamento]) return false; db.pagamentos[idPagamento] = {userId, em:Date.now(), dias, valor:0, origem:'mercadopago', ...(extra || {})}; }
  u.pagoAte = Math.max(Date.now(), u.pagoAte || 0) + dias * 864e5;
  salvar();
  return true;
}

/* ---------- app ---------- */
const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((req, res, next) => { res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'same-origin'); next(); });
app.use(express.json({limit:'20kb'}));
app.use(async (req, res, next) => {                      // Redis: abre os dados desta requisição
  if (!MODO_REDIS || !/^\/(api(\/|$)|admin|app\.js)/.test(req.path)) return next();
  const escreve = !/^(GET|HEAD|OPTIONS)$/.test(req.method);
  let trava = null;
  try {
    if (escreve) trava = await pegarTrava();
    const c = await carregarRedis();
    if (escreve) {
      const fim = res.end; let feito = false;
      res.end = function (...args) {                      // grava só o que mudou ANTES de responder
        if (feito) return fim.apply(res, args);
        feito = true;
        gravarRedis(c).then(() => fim.apply(res, args), e => { console.error('Falha ao gravar no Redis:', e.message); res.statusCode = 500; res.setHeader('content-type', 'application/json'); fim.call(res, JSON.stringify({erro:'Não foi possível salvar. Tente de novo.'})); });
        return res;
      };
      res.once('close', () => soltarTrava(trava));
    }
    contexto.run(c, () => next());
  } catch (e) {
    if (trava) soltarTrava(trava);
    console.error('Erro ao abrir os dados:', e.message);
    res.status(e.status || 500).json({erro:e.status === 503 ? 'Servidor ocupado. Tente de novo em instantes.' : 'Erro ao acessar os dados.'});
  }
});

const emailOk = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 160;

app.post('/api/cadastro', limite(10, 3600e3), async (req, res) => {
  const b = req.body || {}, email = String(b.email || '').trim().toLowerCase(), nome = String(b.nome || '').trim().replace(/\s+/g, ' ').slice(0, 100), telefone = String(b.telefone || '').trim().slice(0, 30), senha = String(b.senha || '');
  if (nome.length < 2) return res.status(400).json({erro:'Digite o seu nome.'});
  const dig = telefone.replace(/\D/g, ''); if (dig.length < 10 || dig.length > 13) return res.status(400).json({erro:'Digite um telefone válido, com DDD.'});
  if (!emailOk(email)) return res.status(400).json({erro:'Digite um e-mail válido.'});
  if (senha.length < 6 || senha.length > 200) return res.status(400).json({erro:'A senha precisa ter pelo menos 6 caracteres.'});
  if (Object.values(db.usuarios).some(u => u.email === email)) return res.status(409).json({erro:'Este e-mail já está cadastrado. Entre com a sua senha.'});
  const id = crypto.randomUUID(), sal = crypto.randomBytes(16).toString('hex');
  db.usuarios[id] = {id, nome, telefone, email, sal, hash:await scrypt(senha, sal), criado:Date.now(), ultimoLogin:Date.now(), pagoAte:0, papel:ADMIN_EMAIL && email === ADMIN_EMAIL ? 'admin' : 'usuario'};
  await salvar(); abrirSessao(res, id);
  res.json(visao(db.usuarios[id]));
});

app.post('/api/login', limite(15, 15 * 60e3), async (req, res) => {
  const b = req.body || {}, email = String(b.email || '').trim().toLowerCase(), senha = String(b.senha || '');
  const u = Object.values(db.usuarios).find(x => x.email === email);
  const hash = await scrypt(senha.slice(0, 200), u ? u.sal : 'sal-falso-para-igualar-o-tempo');
  const ok = u && crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(u.hash));
  if (!ok) return res.status(401).json({erro:'E-mail ou senha incorretos.'});
  if (u.bloqueado) return res.status(403).json({erro:'Esta conta está bloqueada. Fale com o suporte.'});
  u.ultimoLogin = Date.now(); salvar();
  abrirSessao(res, u.id); res.json(visao(u));
});

app.post('/api/logout', (req, res) => { res.setHeader('Set-Cookie', `ce_sessao=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${HTTPS ? '; Secure' : ''}`); res.json({ok:true}); });
app.get('/api/me', exigeLogin, (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.json(visao(req.usuario)); });

/* cria a cobrança no Mercado Pago e devolve o link de pagamento */
app.post('/api/checkout', exigeLogin, limite(20, 3600e3), async (req, res) => {
  const u = req.usuario;
  if (MODO_TESTE) return res.json({url:`${BASE_URL}/api/teste/pagar`});
  if (!MP_TOKEN) return res.status(500).json({erro:'Pagamento ainda não configurado no servidor.'});
  try {
    const r = await fetch(MP_API + '/checkout/preferences', {
      method:'POST', headers:{'content-type':'application/json', authorization:`Bearer ${MP_TOKEN}`},
      body:JSON.stringify({
        items:[{id:'plano-pro', title:`Corte Exato - Plano ${PLANO.nome} (${PLANO.dias} dias)`, quantity:1, currency_id:'BRL', unit_price:PLANO.preco}],
        payer:{email:u.email, name:u.nome},
        external_reference:u.id,
        notification_url:`${BASE_URL}/api/mp/webhook`,
        back_urls:{success:`${BASE_URL}/?pago=ok`, pending:`${BASE_URL}/?pago=pendente`, failure:`${BASE_URL}/?pago=falhou`},
        auto_return:'approved',
        statement_descriptor:'CORTE EXATO',
      }),
    });
    const j = await r.json();
    if (!r.ok || !j.init_point) { console.error('Mercado Pago recusou a preferência:', r.status, JSON.stringify(j).slice(0, 400)); return res.status(502).json({erro:'O Mercado Pago não aceitou o pedido. Tente de novo em instantes.'}); }
    res.json({url:MP_TOKEN.startsWith('TEST-') && j.sandbox_init_point ? j.sandbox_init_point : j.init_point});
  } catch (e) { console.error('Erro no checkout:', e.message); res.status(502).json({erro:'Não foi possível falar com o Mercado Pago.'}); }
});

/* aviso de pagamento: confirma consultando o pagamento direto na API do Mercado Pago */
function assinaturaValida(req, idPag) {
  if (!MP_WEBHOOK_SECRET) return true;
  const h = String(req.headers['x-signature'] || ''), ts = (h.match(/ts=([^,]+)/) || [])[1], v1 = (h.match(/v1=([^,]+)/) || [])[1];
  if (!ts || !v1) return false;
  const manifesto = `id:${String(idPag).toLowerCase()};request-id:${req.headers['x-request-id'] || ''};ts:${ts};`;
  const esperado = crypto.createHmac('sha256', MP_WEBHOOK_SECRET).update(manifesto).digest('hex');
  return v1.length === esperado.length && crypto.timingSafeEqual(Buffer.from(v1), Buffer.from(esperado));
}
app.post('/api/mp/webhook', async (req, res) => {
  const idPag = (req.body && req.body.data && req.body.data.id) || req.query['data.id'] || req.query.id;
  const tipo = (req.body && req.body.type) || req.query.type || req.query.topic;
  if (!idPag || (tipo && tipo !== 'payment') || !MP_TOKEN) return res.sendStatus(200);
  if (!assinaturaValida(req, idPag)) { console.warn('Webhook com assinatura inválida, ignorado.'); return res.sendStatus(200); }
  try {
    const r = await fetch(`${MP_API}/v1/payments/${encodeURIComponent(idPag)}`, {headers:{authorization:`Bearer ${MP_TOKEN}`}});
    if (!r.ok) { console.warn('Pagamento', idPag, 'não encontrado:', r.status); return res.sendStatus(200); }
    const p = await r.json();
    if (p.status !== 'approved') return res.sendStatus(200);
    if (Number(p.transaction_amount) + 0.001 < PLANO.preco) { console.warn('Valor menor que o do plano, ignorado:', idPag); return res.sendStatus(200); }
    if (liberarPlano(p.external_reference, PLANO.dias, String(p.id), {valor:Number(p.transaction_amount) || 0, origem:'mercadopago', metodo:p.payment_type_id || ''})) console.log('Plano liberado: pagamento', p.id, 'usuário', p.external_reference);
    res.sendStatus(200);
  } catch (e) { console.error('Erro no webhook:', e.message); res.sendStatus(500); }      // 500: o Mercado Pago tenta de novo
});

/* página de pagamento simulado (MODO_TESTE=1) */
if (MODO_TESTE) {
  app.get('/api/teste/pagar', exigeLogin, (req, res) => res.type('html').send(`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Pagamento de teste</title>
<body style="font:16px system-ui;max-width:420px;margin:12vh auto;padding:0 16px"><h2>Pagamento de teste</h2><p>Plano ${PLANO.nome}: <b>${PLANO.precoTexto}</b> por ${PLANO.dias} dias. Nenhum valor é cobrado.</p>
<button id=ok style="font:inherit;padding:12px 18px">Aprovar pagamento de teste</button> <a href="/">Cancelar</a>
<script>ok.onclick=async()=>{ok.disabled=true;const r=await fetch('/api/teste/aprovar',{method:'POST',credentials:'same-origin'});location.href=r.ok?'/?pago=ok':'/?pago=falhou'}</script>`));
  app.post('/api/teste/aprovar', exigeLogin, (req, res) => { liberarPlano(req.usuario.id, PLANO.dias, 'teste-' + crypto.randomUUID(), {valor:PLANO.preco, origem:'teste'}); res.json({ok:true}); });
}


/* ---------- área do administrador ---------- */
const registrar = (adm, acao, alvo, detalhe) => { db.log = db.log || []; db.log.push({em:Date.now(), admin:adm.email, acao, alvo:alvo ? alvo.email : '', detalhe:detalhe || ''}); if (db.log.length > 3000) db.log.splice(0, db.log.length - 3000); };
const ultimoPag = id => Object.values(db.pagamentos).filter(p => p.userId === id && (p.origem === 'mercadopago' || p.origem === 'manual')).sort((x, y) => y.em - x.em)[0] || null;
const situacaoDe = u => { const agora = Date.now(); if (!u.pagoAte) return 'nunca'; if (u.pagoAte > agora) return u.pagoAte - agora < 7 * 864e5 ? 'vencendo' : 'emdia'; return 'atrasado'; };
const resumoUsuario = u => ({situacao:situacaoDe(u), diasRestantes:u.pagoAte ? Math.ceil((u.pagoAte - Date.now()) / 864e5) : null, ultimoPagamento:(ultimoPag(u.id) || {}).em || null, ultimoValor:(ultimoPag(u.id) || {}).valor || 0, id:u.id, nome:u.nome, email:u.email, telefone:u.telefone, criado:u.criado, ultimoLogin:u.ultimoLogin || null, pagoAte:u.pagoAte || 0, pago:!!u.pagoAte && u.pagoAte > Date.now(), bloqueado:!!u.bloqueado, papel:ehAdmin(u) ? 'admin' : 'usuario', principal:ehPrincipal(u)});
const pagamentosDe = id => Object.entries(db.pagamentos).filter(([, p]) => p.userId === id).map(([pid, p]) => ({id:pid, ...p})).sort((x, y) => y.em - x.em);
const conta = p => p.origem === 'mercadopago' || p.origem === 'manual';        // entra na receita (teste e cortesia não)
const A = express.Router();
A.use(exigeAdmin);
A.use((req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });

A.get('/resumo', (req, res) => {
  const us = Object.values(db.usuarios), agora = Date.now(), DIA = 864e5, ps = Object.values(db.pagamentos);
  const ini = new Date(); ini.setDate(1); ini.setHours(0, 0, 0, 0);
  const pagos = us.filter(u => u.pagoAte > agora), venceram = us.filter(u => u.pagoAte && u.pagoAte <= agora);
  const semanas = Array.from({length:8}, (_, i) => { const fim = agora - (7 - i) * 7 * DIA, comeco = fim - 7 * DIA; return {ate:fim, cadastros:us.filter(u => u.criado > comeco && u.criado <= fim).length, vendas:ps.filter(p => conta(p) && p.em > comeco && p.em <= fim).length, receita:ps.filter(p => conta(p) && p.em > comeco && p.em <= fim).reduce((s, p) => s + (p.valor || 0), 0)}; });
  const jaCompraram = new Set(ps.filter(conta).map(p => p.userId)).size;
  res.json({
    usuarios:us.length, pagos:pagos.length, gratis:us.length - pagos.length, bloqueados:us.filter(u => u.bloqueado).length,
    vencendo7:pagos.filter(u => u.pagoAte - agora < 7 * DIA).length, vencidos:venceram.length,
    receitaMes:ps.filter(p => conta(p) && p.em >= ini.getTime()).reduce((s, p) => s + (p.valor || 0), 0),
    receitaTotal:ps.filter(conta).reduce((s, p) => s + (p.valor || 0), 0),
    vendasTotal:ps.filter(conta).length,
    conversao:us.length ? jaCompraram / us.length : 0,
    cadastros7:us.filter(u => agora - u.criado < 7 * DIA).length,
    semanas, oferta:{nome:PLANO.nome, precoTexto:PLANO.precoTexto, dias:PLANO.dias},
  });
});

A.get('/usuarios', (req, res) => {
  const q = String(req.query.busca || '').trim().toLowerCase(), f = String(req.query.filtro || 'todos'), agora = Date.now();
  const qd = q.replace(/\D/g, '');
  let l = Object.values(db.usuarios).filter(u => !q || u.nome.toLowerCase().includes(q) || u.email.includes(q) || (qd.length >= 3 && String(u.telefone || '').replace(/\D/g, '').includes(qd)));
  if (f === 'emdia') l = l.filter(u => u.pagoAte > agora);                                  // plano válido (inclui os que vencem logo)
  else if (f === 'vencendo') l = l.filter(u => situacaoDe(u) === 'vencendo');
  else if (f === 'atrasados') l = l.filter(u => situacaoDe(u) === 'atrasado');
  else if (f === 'nunca') l = l.filter(u => situacaoDe(u) === 'nunca');
  else if (f === 'bloqueados') l = l.filter(u => u.bloqueado);
  l.sort((x, y) => y.criado - x.criado);
  const por = 25, pagina = Math.max(1, +req.query.pagina || 1), total = l.length;
  res.json({total, pagina, paginas:Math.max(1, Math.ceil(total / por)), itens:l.slice((pagina - 1) * por, pagina * por).map(resumoUsuario)});
});

A.get('/usuarios.csv', (req, res) => {
  const cel = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const SIT = {emdia:'Em dia', vencendo:'Em dia (vence em breve)', atrasado:'Em atraso', nunca:'Nunca pagou'};
  const linhas = [['Nome', 'E-mail', 'Telefone', 'Cadastro', 'Situação', 'Último pagamento', 'Válido até', 'Bloqueado'].map(cel).join(';')];
  const d = t => t ? new Date(t).toLocaleDateString('pt-BR') : '';
  Object.values(db.usuarios).sort((x, y) => y.criado - x.criado).forEach(u => linhas.push([u.nome, u.email, u.telefone, d(u.criado), SIT[situacaoDe(u)], d((ultimoPag(u.id) || {}).em), d(u.pagoAte), u.bloqueado ? 'sim' : 'não'].map(cel).join(';')));
  res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Content-Disposition', 'attachment; filename="usuarios.csv"');
  res.send('﻿' + linhas.join('\r\n'));
});

const alvoDe = (req, res) => { const u = db.usuarios[req.params.id]; if (!u) { res.status(404).json({erro:'Usuário não encontrado.'}); return null; } return u; };
A.get('/usuarios/:id', (req, res) => { const u = alvoDe(req, res); if (u) res.json({...resumoUsuario(u), pagamentos:pagamentosDe(u.id)}); });

/* libera dias de plano: cortesia (sem valor) ou pagamento manual (com valor, entra na receita) */
A.post('/usuarios/:id/plano', async (req, res) => {
  const u = alvoDe(req, res); if (!u) return;
  const dias = Math.round(+req.body.dias), tipo = req.body.tipo === 'manual' ? 'manual' : 'cortesia', motivo = String(req.body.motivo || '').trim().slice(0, 200);
  const valor = tipo === 'manual' ? Math.max(0, +req.body.valor || 0) : 0;
  if (!(dias >= 1 && dias <= 3650)) return res.status(400).json({erro:'Informe de 1 a 3650 dias.'});
  if (!motivo) return res.status(400).json({erro:'Informe o motivo.'});
  if (tipo === 'manual' && !(valor > 0)) return res.status(400).json({erro:'Informe o valor recebido.'});
  liberarPlano(u.id, dias, `${tipo}-${crypto.randomUUID()}`, {valor, origem:tipo, motivo, admin:req.usuario.email});
  registrar(req.usuario, tipo === 'manual' ? 'Pagamento manual' : 'Cortesia', u, `${dias} dias${valor ? ' · ' + valor.toLocaleString('pt-BR', {style:'currency', currency:'BRL'}) : ''} · ${motivo}`);
  await salvar(); res.json({...resumoUsuario(u), pagamentos:pagamentosDe(u.id)});
});
A.post('/usuarios/:id/cancelar-plano', async (req, res) => {
  const u = alvoDe(req, res); if (!u) return;
  u.pagoAte = 0; registrar(req.usuario, 'Cancelou o plano', u, String(req.body.motivo || '').slice(0, 200));
  await salvar(); res.json({...resumoUsuario(u), pagamentos:pagamentosDe(u.id)});
});
A.post('/usuarios/:id/bloquear', async (req, res) => {
  const u = alvoDe(req, res); if (!u) return;
  const bloq = !!req.body.bloqueado;
  if (bloq && u.id === req.usuario.id) return res.status(400).json({erro:'Você não pode bloquear a si mesmo.'});
  if (bloq && ehAdmin(u)) return res.status(400).json({erro:'Remova o papel de administrador antes de bloquear.'});
  u.bloqueado = bloq; registrar(req.usuario, bloq ? 'Bloqueou a conta' : 'Desbloqueou a conta', u);
  await salvar(); res.json({...resumoUsuario(u), pagamentos:pagamentosDe(u.id)});
});
A.post('/usuarios/:id/admin', async (req, res) => {              // promover / remover administrador (só o administrador principal)
  if (!ehPrincipal(req.usuario)) return res.status(403).json({erro:'Só o administrador principal (ADMIN_EMAIL) pode promover ou remover administradores.'});
  const u = alvoDe(req, res); if (!u) return;
  const quer = !!req.body.admin;
  if (u.id === req.usuario.id || ehPrincipal(u)) return res.status(400).json({erro:'A conta do administrador principal não pode ser alterada.'});
  if (quer && u.bloqueado) return res.status(400).json({erro:'Desbloqueie a conta antes de torná-la administradora.'});
  if (quer === ehAdmin(u)) return res.status(400).json({erro: quer ? 'Esta conta já é administradora.' : 'Esta conta não é administradora.'});
  u.papel = quer ? 'admin' : 'usuario';
  registrar(req.usuario, quer ? 'Promoveu a administrador' : 'Removeu de administrador', u);
  await salvar(); res.json({...resumoUsuario(u), pagamentos:pagamentosDe(u.id)});
});
A.post('/usuarios/:id/senha', async (req, res) => {              // gera uma senha provisória, mostrada uma única vez
  const u = alvoDe(req, res); if (!u) return;
  if (ehAdmin(u) && u.id !== req.usuario.id) return res.status(400).json({erro:'Não é possível redefinir a senha de outro administrador.'});
  const prov = crypto.randomBytes(6).toString('base64url');
  u.sal = crypto.randomBytes(16).toString('hex'); u.hash = await scrypt(prov, u.sal);
  registrar(req.usuario, 'Redefiniu a senha', u); await salvar(); res.json({senhaProvisoria:prov});
});
A.delete('/usuarios/:id', async (req, res) => {
  const u = alvoDe(req, res); if (!u) return;
  if (u.id === req.usuario.id) return res.status(400).json({erro:'Você não pode excluir a própria conta.'});
  if (ehAdmin(u)) return res.status(400).json({erro:'Não é possível excluir um administrador.'});
  registrar(req.usuario, 'Excluiu a conta', u, `${u.nome}`); delete db.usuarios[u.id];   // os pagamentos ficam no histórico
  await salvar(); res.json({ok:true});
});

A.get('/pagamentos', (req, res) => {
  const q = String(req.query.busca || '').trim().toLowerCase(), o = String(req.query.origem || 'todos');
  let l = Object.entries(db.pagamentos).map(([id, p]) => { const u = db.usuarios[p.userId]; return {id, ...p, usuario:u ? u.nome : '(conta excluída)', email:u ? u.email : ''}; });
  if (o !== 'todos') l = l.filter(p => p.origem === o);
  if (q) l = l.filter(p => p.usuario.toLowerCase().includes(q) || p.email.includes(q) || String(p.id).toLowerCase().includes(q));
  l.sort((x, y) => y.em - x.em);
  res.json({total:l.length, itens:l.slice(0, 300), somaReceita:l.filter(conta).reduce((s, p) => s + (p.valor || 0), 0)});
});
A.get('/log', (req, res) => res.json({itens:(db.log || []).slice(-300).reverse()}));
app.use('/api/admin', A);
app.get('/admin', (req, res) => { if (!ehAdmin(usuarioDe(req))) return res.redirect('/'); res.setHeader('Cache-Control', 'no-store'); enviarPrivado(res, 'admin.html'); });
app.get(['/admin.js', '/admin.css'], (req, res) => { if (!ehAdmin(usuarioDe(req))) return res.status(403).type('text/plain').send('Acesso restrito.'); res.setHeader('Cache-Control', 'no-store'); enviarPrivado(res, req.path.slice(1)); });
app.get('/admin.html', (req, res) => res.redirect('/admin'));

/* ---------- arquivos do site ---------- */
app.get('/app.js', (req, res) => {                       // o código do app só vai para quem está logado
  if (!usuarioDe(req)) return res.status(401).type('text/plain').send('Faça login.');
  res.setHeader('Cache-Control', 'private, no-cache'); enviarPrivado(res, 'app.js');
});
app.use(express.static(PUBLIC, {index:'index.html', setHeaders:(res, f) => { if (/\.(html|js|css)$/.test(f)) res.setHeader('Cache-Control', 'no-cache'); }}));
app.use('/api', (req, res) => res.status(404).json({erro:'Não encontrado.'}));

if (!ADMIN_EMAIL) console.warn('Aviso: ADMIN_EMAIL vazio. Ninguém terá acesso ao painel /admin.');
else if (!MODO_REDIS) { const ua = Object.values(dbArquivo.usuarios).find(u => u.email === ADMIN_EMAIL); if (ua && ua.papel !== 'admin') { ua.papel = 'admin'; salvar(); } }
if (require.main === module) app.listen(PORT, () => console.log(`Corte Exato em ${BASE_URL} (porta ${PORT})${MODO_TESTE ? ' [MODO TESTE: pagamentos simulados]' : ''}`));
module.exports = app;
