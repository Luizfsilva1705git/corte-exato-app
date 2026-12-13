/* Configuração do site. No servidor próprio deixe demo:false.
   Com demo:true o site funciona sem servidor (só para visualizar): cadastro e "compra" ficam simulados no navegador. */
window.CE_CONFIG = {
  demo: false,
  adminEmail: 'admin@demo.com',   // só no modo demo: quem se cadastrar com este e-mail vê o botão Admin
  oferta: {nome:'Pro', precoTexto:'R$ 49,90', dias:30, limiteGratis:2}   // só usado no modo demo; no servidor vale o que está no .env
};
