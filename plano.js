"use strict";
/* Plano e paywall. window.CE é usado pelo app.js para liberar ou bloquear recursos. */
window.CE = (function () {
  let user = null, backend = null;
  const oferta = () => (user && user.oferta) || (window.CE_CONFIG && window.CE_CONFIG.oferta) || {nome:'Pro', precoTexto:'', dias:30, limiteGratis:2};
  const pago = () => !!(user && user.plano && user.plano.pago && (!user.plano.ate || user.plano.ate > Date.now()));
  const limiteProjetos = () => pago() ? Infinity : (oferta().limiteGratis || 2);
  const fmtData = ts => new Date(ts).toLocaleDateString('pt-BR');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const demo = () => !!(window.CE_CONFIG && window.CE_CONFIG.demo);

  function definir(u, b) { user = u; backend = b; atualizarBadge(); }
  function atualizarBadge() {
    const b = document.getElementById('btnPlano');
    if (!b) return;
    b.textContent = pago() ? `Plano ${oferta().nome}${user.plano.ate ? ' até ' + fmtData(user.plano.ate) : ''}` : 'Plano Grátis · Assinar';
    b.classList.toggle('plano-pago', pago());
  }
  async function atualizar() {
    if (!backend) return;
    try { const u = await backend.me(); if (u) { user = u; atualizarBadge(); } } catch (e) {}
    return user;
  }
  function fechar() { const m = document.getElementById('pwFundo'); if (m) m.remove(); }
  function abrirPaywall(motivo) {
    fechar();
    const o = oferta(), ativo = pago();
    const itens = ['Orçamento completo e todos os PDFs', 'Visualização 3D e Ambiente 3D', 'Projetos ilimitados (grátis: até ' + (o.limiteGratis || 2) + ')', 'Claude dentro do app'];
    const el = document.createElement('div');
    el.id = 'pwFundo'; el.className = 'pw-fundo';
    el.innerHTML = `<div class="pw-modal" role="dialog" aria-modal="true" aria-labelledby="pwTit">
      <button class="pw-x" type="button" aria-label="Fechar" id="pwX">×</button>
      <h2 id="pwTit">${ativo ? `Seu plano ${esc(o.nome)} está ativo` : `Libere o plano ${esc(o.nome)}`}</h2>
      ${motivo && !ativo ? `<p class="pw-motivo">${esc(motivo)} faz parte do plano ${esc(o.nome)}.</p>` : ''}
      ${ativo ? `<p class="pw-motivo">Acesso liberado${user.plano.ate ? ' até ' + fmtData(user.plano.ate) : ''}. Renovar soma +${o.dias} dias ao que você já tem.</p>` : ''}
      <ul class="pw-lista">${itens.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <p class="pw-preco"><b>${esc(o.precoTexto)}</b> <span>por ${o.dias} dias · Pix, cartão ou boleto</span></p>
      <p id="pwMsg" class="pw-msg" hidden></p>
      <button class="btn blk" type="button" id="pwComprar">${demo() ? 'Simular compra (demonstração)' : ativo ? 'Renovar plano' : `Assinar plano ${esc(o.nome)}`}</button>
      <button class="btn sec blk" type="button" id="pwFechar" style="margin-top:8px">${ativo ? 'Fechar' : 'Agora não'}</button>
      ${demo() ? '<p class="pw-demo">Modo demonstração: nenhum pagamento real é feito.</p>' : '<p class="pw-demo">Pagamento seguro pelo Mercado Pago. O acesso é liberado assim que o pagamento é confirmado.</p>'}
    </div>`;
    document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el) fechar(); });
    el.querySelector('#pwX').onclick = el.querySelector('#pwFechar').onclick = fechar;
    el.querySelector('#pwComprar').onclick = assinar;
    el.querySelector('#pwComprar').focus();
  }
  async function assinar() {
    const msg = document.getElementById('pwMsg'), btn = document.getElementById('pwComprar');
    const aviso = (t, ok) => { if (msg) { msg.textContent = t; msg.className = 'pw-msg' + (ok ? ' ok' : ''); msg.hidden = !t; } };
    if (btn) btn.disabled = true;
    try {
      const r = await backend.checkout();
      if (r && r.simulado) { await atualizar(); aviso('Compra simulada! Plano liberado.', true); setTimeout(() => { fechar(); location.reload(); }, 900); return; }
      if (r && r.url) { aviso('Abrindo o Mercado Pago…', true); location.href = r.url; return; }
      throw new Error('Resposta inesperada do servidor.');
    } catch (e) { aviso(e.message || 'Não foi possível iniciar o pagamento. Tente de novo.'); if (btn) btn.disabled = false; }
  }
  function libera(recurso) { if (pago()) return true; abrirPaywall(recurso); return false; }
  return {definir, atualizar, pago, libera, limiteProjetos, abrirPaywall, atualizarBadge, get user() { return user; }};
})();
